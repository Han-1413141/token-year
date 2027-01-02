import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { DatabaseSync } from 'node:sqlite';
import { test } from 'node:test';
import { createResearch } from '../public/research-aggregate.js';
import { ResearchSchema } from '../public/research-schema.js';
import { handleResearch } from '../worker/research.js';

const origin = 'https://year.example';
const empty = { saved: false, groups: 0, tasks: 0 };
const saved = { saved: true, groups: 1, tasks: 10 };
const migration = name => readFileSync(new URL('../migrations/' + name + '.sql', import.meta.url), 'utf8');
const sha = text => createHash('sha256').update(text).digest('hex');

function summary(tasks = 10, model = 'gpt', version = 1) {
  const labels = { category: 'coding', difficulty: 'medium', model_label: model };
  const fields = version === 1 ? ResearchSchema.fields.slice(0, ResearchSchema.baseCount) : ResearchSchema.fields;
  const columns = fields.map(({ key, bins }) =>
    Object.hasOwn(labels, key) ? bins.map(label => label === labels[key] ? tasks : 0) : []);
  return { version, basis: 'features', groups: [{ category: 'coding', difficulty: 'medium', model, tasks, columns }] };
}

function setup(t) {
  const sql = new DatabaseSync(':memory:');
  t.after(() => sql.close());
  for (const name of ['0001', '0002', '0003', '0004', '0005', '0006', '0007', '0008']) sql.exec(migration(name));
  const env = { DB: {
    prepare(text) {
      const statement = sql.prepare(text);
      return { bind: (...args) => ({ statement, args }) };
    },
    async batch(queries) {
      sql.exec('BEGIN');
      try {
        const results = queries.map(({ statement, args }) => ({ success: true, results: statement.all(...args) }));
        sql.exec('COMMIT');
        return results;
      } catch (error) {
        sql.exec('ROLLBACK');
        throw error;
      }
    },
  } };
  async function call(method, key, options = {}) {
    const headers = new Headers(options.headers);
    if (key) headers.set('Authorization', 'Bearer ' + key);
    if (method !== 'GET' && !headers.has('Origin') && !options.omitOrigin) headers.set('Origin', origin);
    if (method === 'POST' && !headers.has('Content-Type')) headers.set('Content-Type', 'application/json');
    const request = new Request(origin + (options.path ?? '/api/research'), {
      method, headers, body: options.body, duplex: 'half',
    });
    const response = await handleResearch(request, env);
    assert.match(response.headers.get('Cache-Control'), /no-store/);
    assert.equal(response.headers.get('Cross-Origin-Resource-Policy'), 'same-origin');
    assert.equal(response.headers.get('Access-Control-Allow-Origin'), null);
    assert.equal(response.headers.get('Set-Cookie'), null);
    const data = await response.json();
    assert.equal(response.status, options.status ?? 200, JSON.stringify(data));
    if (options.code) assert.deepEqual(data, { code: options.code });
    if (response.status === 429) assert.equal(response.headers.get('Retry-After'), '60');
    return data;
  }
  const post = (key, data = summary(), options) => call('POST', key, { body: JSON.stringify(data), ...options });
  const budget = () => ({ ...sql.prepare('SELECT records, payload_bytes FROM research_capacity').get() });
  return { sql, env, call, post, budget };
}

test('研究贡献与榜单、年度对比隔离，仅凭独立凭据检查、替换和撤回', async t => {
  const { sql, call, post, budget } = setup(t);
  const key = crypto.randomUUID();
  const other = crypto.randomUUID();
  sql.prepare('INSERT INTO board_2026 (digest,total) VALUES (?,99)').run(sha(key));
  assert.deepEqual(await call('GET', key), empty);
  assert.deepEqual(await post(key), saved);
  sql.exec(migration('0007'));
  sql.exec(migration('0008'));
  assert.deepEqual(await call('GET', key.toUpperCase()), saved);
  assert.deepEqual(await call('GET', other), empty);
  assert.deepEqual(await call('DELETE', other), empty);
  const before = { records: 1, payload_bytes: Buffer.byteLength(JSON.stringify(summary())) };
  assert.deepEqual(budget(), before);
  assert.deepEqual(await post(key), saved);
  assert.deepEqual(budget(), before);
  const replacement = summary(15);
  replacement.groups.push(summary(20, 'claude').groups[0]);
  assert.deepEqual(await post(key, replacement), { saved: true, groups: 2, tasks: 35 });
  const payload = JSON.stringify(replacement);
  const rows = sql.prepare('SELECT * FROM research_contributions').all();
  assert.equal(rows.length, 1);
  const digest = sha('modelcost:research:v1:' + key);
  assert.notEqual(digest, sha(key));
  assert.notEqual(digest, sha('modelcost:peers:2026:' + key));
  assert.deepEqual({ ...rows[0] }, { digest, payload, group_count: 2, task_count: 35 });
  assert.deepEqual(budget(), { records: 1, payload_bytes: Buffer.byteLength(payload) });
  assert.deepEqual(await call('DELETE', key), empty);
  assert.deepEqual(await call('DELETE', key), empty);
  assert.deepEqual(await call('GET', key), empty);
  assert.deepEqual(budget(), { records: 0, payload_bytes: 0 });
  assert.equal(sql.prepare('SELECT count(*) n FROM research_contributions').get().n, 0);
  assert.equal(sql.prepare('SELECT total FROM board_2026').get().total, 99);
  assert.equal(sql.prepare('SELECT count(*) n FROM peers_2026').get().n, 0);
});

test('v1 贡献可以用原凭据替换为 v2，相同计数也会更新内容和容量，撤回只扣一次', async t => {
  const { sql, post, call, budget } = setup(t);
  const key = crypto.randomUUID();
  const legacy = summary();
  const updated = summary(10, 'gpt', 2);
  const index = ResearchSchema.fields.findIndex(f => f.key === 'after_adoption');
  assert.ok(index >= ResearchSchema.baseCount);
  updated.groups[0].columns[index] = ResearchSchema.fields[index].bins.map((_, i) => i ? 0 : 5);
  const record = sql.prepare('SELECT digest, payload FROM research_contributions');
  const snapshot = data => {
    const payload = JSON.stringify(data);
    const rows = record.all();
    assert.equal(rows.length, 1);
    assert.deepEqual({ ...rows[0] }, { digest: sha('modelcost:research:v1:' + key), payload });
    assert.deepEqual(budget(), { records: 1, payload_bytes: Buffer.byteLength(payload) });
  };
  assert.deepEqual(await post(key, legacy), saved);
  snapshot(legacy);
  assert.deepEqual(await post(key, updated), saved);
  snapshot(updated);
  assert.deepEqual(await call('GET', key), saved);
  for (const invalid of [{ ...legacy, version: 2 }, { ...updated, version: 1 },
    { ...updated, version: 3 }, { ...legacy, basis: 'settlement' }])
    await post(key, invalid, { status: 400, code: 'INVALID_DATA' });
  for (const n of [-5, 4, 5.1, '5', 15, null]) {
    const invalid = structuredClone(updated);
    invalid.groups[0].columns[index][0] = n;
    await post(key, invalid, { status: 400, code: 'INVALID_DATA' });
  }
  snapshot(updated);
  assert.deepEqual(await call('DELETE', key), empty);
  assert.deepEqual(await call('DELETE', key), empty);
  assert.deepEqual(record.all(), []);
  assert.deepEqual(budget(), { records: 0, payload_bytes: 0 });
});

test('仅接受同源操作和 UUIDv4，忽略环境 Cookie，禁止查询参数和读删正文', async t => {
  const { call, post } = setup(t);
  const key = crypto.randomUUID();
  await call('GET', null, { headers: { Cookie: 'test=ignored' }, status: 401, code: 'CREDENTIAL' });
  await call('GET', key.slice(0, 14) + '1' + key.slice(15), { status: 401, code: 'CREDENTIAL' });
  await call('GET', key, { path: '/api/peers', status: 404, code: 'NOT_FOUND' });
  await call('GET', key, { path: '/api/research?year=2026', status: 400, code: 'QUERY' });
  await call('PATCH', key, { status: 405, code: 'METHOD' });
  for (const method of ['GET', 'POST', 'DELETE']) {
    await call(method, key, { headers: { Origin: 'https://other.example' }, status: 403, code: 'ORIGIN' });
    if (method !== 'GET') await call(method, key, { omitOrigin: true, status: 403, code: 'ORIGIN' });
  }
  await call('GET', key, { headers: { 'Sec-Fetch-Site': 'same-site' }, status: 403, code: 'ORIGIN' });
  await call('GET', key, { headers: { 'Content-Length': '1' }, status: 400, code: 'BODY' });
  assert.deepEqual(await post(key, summary(), { headers: { Cookie: 'test=ignored' } }), saved);
  await call('DELETE', key, { body: 'unexpected', status: 400, code: 'BODY' });
  assert.deepEqual(await call('GET', key), saved);
  assert.deepEqual(await call('DELETE', key, { body: '' }), empty);
});

test('写入前拒绝非规范 JSON、重复键、额外字段、伪造分组和超限流', async t => {
  const { call, post, env } = setup(t);
  const key = crypto.randomUUID();
  const text = JSON.stringify(summary());
  const long = ResearchSchema.limit + 1;
  const db = env.DB;
  env.DB = null; // An attempt to query D1 during rejection would produce 503.
  for (const body of [
    undefined, 'null', '[]', ' ' + text, '\uFEFF' + text, Uint8Array.of(0xff), text.slice(0, -1),
    text.replace('"version":1', '"version":1,"version":1'),
    text.replace('"tasks":10', '"tasks":10,"tasks":10'),
    text.replace('"tasks":10', '"tasks":1e1'),
    text.replace('"tasks":10', '"tasks":10.0000000000000001'),
    text.replace('"tasks":10', '"tasks":10,"prompt":"omitted"'),
    JSON.stringify(summary(5)), JSON.stringify(summary(11)), JSON.stringify(summary(10, 'private-model')),
  ]) await call('POST', key, { body, status: 400, code: 'INVALID_DATA' });
  for (const headers of [{ 'Content-Type': 'text/plain' }, { 'Content-Encoding': 'gzip' }]) {
    await post(key, summary(), { headers, status: 415, code: 'MEDIA_TYPE' });
  }
  for (const size of ['NaN', '1']) {
    await post(key, summary(), { headers: { 'Content-Length': size }, status: 400, code: 'INVALID_DATA' });
  }
  await call('POST', key, { headers: { 'Content-Length': String(long) }, status: 413, code: 'TOO_LARGE' });
  let cancelled = false;
  const body = new ReadableStream({
    start(controller) {
      controller.enqueue(new Uint8Array(ResearchSchema.limit));
      controller.enqueue(new Uint8Array(1));
    },
    cancel() { cancelled = true; },
  });
  await call('POST', key, { body, status: 413, code: 'TOO_LARGE' });
  assert.equal(cancelled, true);
  env.DB = db;
  const chunks = new ReadableStream({ start(controller) {
    controller.enqueue(Buffer.from(text.slice(0, 11)));
    controller.enqueue(Buffer.from(text.slice(11)));
    controller.close();
  } });
  assert.deepEqual(await call('POST', key, { body: chunks, headers: { 'Content-Length': String(text.length) } }), saved);
});

test('限流按操作隔离，无 IP 或凭据，写入受限时仍可撤回', async t => {
  const { call, post, env } = setup(t);
  const key = crypto.randomUUID();
  await post(key);
  const calls = [];
  env.LIMITER = { async limit(args) {
    calls.push(args);
    return { success: args.key !== 'research:v1:POST' };
  } };
  await post(key, summary(15), { headers: { 'CF-Connecting-IP': '192.0.2.1' }, status: 429, code: 'RATE_LIMIT' });
  assert.deepEqual(await call('GET', key), saved);
  assert.deepEqual(await call('DELETE', key), empty);
  assert.deepEqual(calls, [
    { key: 'research:v1:POST', delta: 60 },
    { key: 'research:v1:GET', delta: 3 },
    { key: 'research:v1:DELETE', delta: 5 },
  ]);
});

test('容量按净增量计费，超额保留原记录，满额可重试和撤回，事务失败回滚', async t => {
  const { call, post, sql, budget } = setup(t);
  const key = crypto.randomUUID();
  const other = crypto.randomUUID();
  const full = { records: 4096, payload_bytes: 64 * 1024 * 1024 };
  const blocked = { status: 503, code: 'CAPACITY' };
  await post(key);
  // Simulate other tenants occupying the remaining allowance without allocating 64 MiB.
  sql.prepare('UPDATE research_capacity SET records = ?').run(full.records);
  await post(other, summary(), blocked);
  sql.prepare('UPDATE research_capacity SET payload_bytes = ?').run(full.payload_bytes);
  assert.deepEqual(await post(key), saved);
  await post(key, summary(10000), blocked);
  await post(key, summary(10, 'gpt', 2), blocked);
  assert.equal(sql.prepare('SELECT payload FROM research_contributions').get().payload, JSON.stringify(summary()));
  assert.deepEqual(await call('GET', key), saved);
  assert.deepEqual(budget(), full);
  assert.deepEqual(await call('DELETE', key), empty);
  await post(other, summary(10000), blocked);
  assert.deepEqual(await post(other), saved);
  assert.deepEqual(budget(), full);
  sql.exec("CREATE TRIGGER fail_delete BEFORE DELETE ON research_contributions BEGIN SELECT RAISE(ABORT,'failure'); END;");
  await call('DELETE', other, { status: 503, code: 'UNAVAILABLE' });
  assert.deepEqual(budget(), full);
  assert.deepEqual(await call('GET', other), saved);
});

test('脱敏文字随研究统计写入、替换与删除，查询和榜单不返回文字', async t => {
  const { sql, call, post, budget } = setup(t);
  const key = crypto.randomUUID();
  const data = summary(10, 'gpt', 2);
  const text = '目标是保留迁移前的历史记录，调整接口之后，重新核对导入的总数。';
  const item = { group: 0, text };
  const full = { ...data, briefs: [item] };
  const raw = JSON.stringify(full);
  assert.ok(Buffer.byteLength(raw) > raw.length);
  assert.deepEqual(await post(key, full), saved);
  assert.deepEqual(budget(), { records: 1, payload_bytes: Buffer.byteLength(raw) });
  const stored = () => sql.prepare('SELECT payload FROM research_contributions').get()?.payload;
  assert.equal(stored(), raw);
  assert.deepEqual(await call('GET', key), saved);
  assert.equal(sql.prepare('SELECT count(*) AS n FROM board_2026').get().n, 0);
  const invalid = { status: 400, code: 'INVALID_DATA' };
  for (const briefs of [[], null, [null], [{ ...item, id: 0 }], [{ group: 1, text }],
    [{ group: '0', text }], [{ group: -1, text }], [{ group: 0, text: '请按文档修复功能，联系 qa@example.org' }],
    [{ group: 0, text: '执行测试之后已完成。'.repeat(110) }],
    [{ ...item, units: [] }], [{ ...item, units: [['initial', 'compare', '联系 qa@example.org']] }],
    Array(15).fill(item)]) {
    await post(key, { ...data, briefs }, invalid);
    assert.equal(stored(), raw);
  }
  await post(key, { ...summary(), briefs: [item] }, invalid);
  for (const tasks of [10, 30]) {
    const repeats = { ...summary(tasks, 'gpt', 2), briefs: Array(tasks + 4).fill(item) };
    assert.deepEqual(await post(key, repeats), { ...saved, tasks });
    assert.equal(stored(), JSON.stringify(repeats));
  }
  assert.deepEqual(await post(key, data), saved);
  assert.equal(stored(), JSON.stringify(data));
  assert.deepEqual(await post(key, full), saved);
  assert.deepEqual(await call('DELETE', key), empty);
  assert.equal(stored(), undefined);
  assert.deepEqual(budget(), { records: 0, payload_bytes: 0 });
});

// Fit a compact document exactly to a UTF-8 boundary. Allocate about 2 KiB
// per entry and distribute any remainder across the first few entries.
function sizedSummary(bytes) {
  const data = { ...summary(5000, 'gpt', 2), briefs: [] };
  const available = bytes - Buffer.byteLength(JSON.stringify(data)) + 1; // no leading comma
  const count = Math.ceil(available / 2048);
  const overhead = Buffer.byteLength(JSON.stringify({ group: 0, text: '' })) + 1;
  const prose = '保留历史记录并核对导入结果。'.repeat(50);
  for (let i = 0; i < count; i++) {
    const length = Math.floor(available / count) + Number(i < available % count) - overhead;
    const text = prose.slice(0, Math.floor(length / 3)) + 'OK'.slice(0, length % 3);
    data.briefs.push({ group: 0, text });
  }
  assert.equal(Buffer.byteLength(JSON.stringify(data)), bytes);
  return data;
}

function checkStored(sql, key, expected) {
  const digest = sha('modelcost:research:v1:' + key);
  const { payload } = sql.prepare('SELECT payload FROM research_contributions WHERE digest = ?').get(digest);
  const rows = sql.prepare('SELECT * FROM research_brief_parts WHERE digest = ? ORDER BY part').all(digest);
  const raw = JSON.stringify(expected), bytes = Buffer.byteLength(raw);
  if (bytes <= 262144) {
    assert.equal(rows.length, 0);
    assert.equal(payload, raw);
    return;
  }
  const restored = JSON.parse(payload);
  assert.ok(!Object.hasOwn(restored, 'briefs'));
  assert.ok(rows.length > 0);
  restored.briefs = rows.flatMap(({ part, briefs, payload_bytes }, index) => {
    assert.equal(part, index);
    assert.equal(payload_bytes, index ? null : bytes);
    assert.ok(Buffer.byteLength(briefs) <= 768 * 1024);
    return JSON.parse(briefs);
  });
  assert.equal(sha(JSON.stringify(restored)), sha(raw));
}

test('大包保留本机预览的每条摘要、工作项和交叉计数，跨大小替换不遗留旧文字', async t => {
  const { sql, post, call, budget } = setup(t);
  const key = crypto.randomUUID(), stats = createResearch('tasks');
  const row = Object.fromEntries(ResearchSchema.fields.map(f => [f.key, null]));
  const units = [['initial', 'compare', '比较新用户和老用户的复购率。'],
    ['verification', 'test', '核对图表和原始数据是否一致。']];
  for (let i = 0; i < 330; i++) {
    stats.add({ ...row, value_billed_review: 'le5_nonpass', after_adoption: 'unused' },
      '保留历史记录并核对导入结果。'.repeat(60), i === 123 ? units : undefined);
  }
  const preview = stats.finish();
  assert.equal(preview.briefs.length, 330);
  assert.deepEqual(preview.groups[0].links, [[0, 5, 3, 330]]);
  assert.deepEqual(preview.briefs.find(b => b.units).units, units);
  preview.briefs[27].text = '补充检查𠮷字及其他生僻字能否完整显示。';
  const body = Buffer.from(JSON.stringify(preview)), cut = body.indexOf('𠮷') + 2;
  const stream = new ReadableStream({ start(controller) {
    controller.enqueue(body.subarray(0, cut));
    controller.enqueue(body.subarray(cut));
    controller.close();
  } });
  const atBoundary = sizedSummary(262144);
  await post(key, atBoundary);
  checkStored(sql, key, atBoundary);
  const receipt = { ...saved, tasks: 330 };
  assert.deepEqual(await call('POST', key, { body: stream, headers: { 'Content-Length': String(body.length) } }), receipt);
  assert.deepEqual(await call('GET', key.toUpperCase()), receipt);
  sql.exec(migration('0008'));
  checkStored(sql, key, preview);
  assert.deepEqual(budget(), { records: 1, payload_bytes: body.length });
  assert.ok(sql.prepare('SELECT count(*) n FROM research_brief_parts').get().n >= 2);
  for (const data of [sizedSummary(262145), summary()]) {
    await post(key, data);
    checkStored(sql, key, data);
    assert.deepEqual(budget(), { records: 1, payload_bytes: Buffer.byteLength(JSON.stringify(data)) });
  }
});

test('UTF-8 正好 8 MiB 可保存，多一字节或末条非法时保留原稿，重复撤回不重复扣费', async t => {
  const { sql, post, call, budget } = setup(t);
  const key = crypto.randomUUID(), limit = 8 * 1024 * 1024;
  const full = sizedSummary(limit);
  assert.deepEqual(await post(key, full), { ...saved, tasks: 5000 });
  await call('POST', key, { body: JSON.stringify(full) + ' ', status: 413, code: 'TOO_LARGE' });
  const malformed = sizedSummary(262145);
  malformed.briefs.at(-1).units = [['initial', 'compare', '请联系 qa@example.org']];
  await post(key, malformed, { status: 400, code: 'INVALID_DATA' });
  checkStored(sql, key, full);
  assert.deepEqual(budget(), { records: 1, payload_bytes: limit });
  assert.deepEqual(await call('DELETE', key), empty);
  assert.deepEqual(await call('DELETE', key), empty);
  assert.equal(sql.prepare('SELECT count(*) n FROM research_brief_parts').get().n, 0);
  assert.deepEqual(budget(), { records: 0, payload_bytes: 0 });
});

test('分段写入超额、插入中断或撤回失败时，统计、文字和容量一起回滚', async t => {
  const { sql, post, call, budget } = setup(t);
  const key = crypto.randomUUID(), other = crypto.randomUUID();
  const old = sizedSummary(300000), next = { ...sizedSummary(1000000), basis: 'tasks' };
  await post(key, old);
  const before = budget();
  const full = { records: 4096, payload_bytes: 64 * 1024 * 1024 };
  const setBudget = ({ records, payload_bytes }) =>
    sql.prepare('UPDATE research_capacity SET records = ?, payload_bytes = ?').run(records, payload_bytes);
  setBudget(full);
  await post(key, old);
  for (const token of [key, other]) await post(token, next, { status: 503, code: 'CAPACITY' });
  assert.deepEqual(await call('GET', other), empty);
  checkStored(sql, key, old);
  assert.deepEqual(budget(), full);
  setBudget(before);
  sql.exec(`CREATE TRIGGER fail_part BEFORE INSERT ON research_brief_parts WHEN NEW.part = 1
    BEGIN SELECT RAISE(ABORT,'part failure'); END;`);
  await post(key, next, { status: 503, code: 'UNAVAILABLE' });
  await post(other, next, { status: 503, code: 'UNAVAILABLE' });
  assert.deepEqual(await call('GET', other), empty);
  assert.equal(sql.prepare('SELECT count(*) n FROM research_brief_parts').get().n, 1);
  checkStored(sql, key, old);
  assert.deepEqual(budget(), before);
  sql.exec(`CREATE TRIGGER fail_clear BEFORE DELETE ON research_brief_parts
    BEGIN SELECT RAISE(ABORT,'delete failure'); END;`);
  await call('DELETE', key, { status: 503, code: 'UNAVAILABLE' });
  checkStored(sql, key, old);
  assert.deepEqual(budget(), before);
});

test('提交时交叉计数受两侧统计约束，手写补充仅存于文字，撤回释放整条贡献', async t => {
  const { sql, post, call, budget } = setup(t);
  const key = crypto.randomUUID(), stats = createResearch('tasks');
  const row = Object.fromEntries(ResearchSchema.fields.map(f => [f.key, null]));
  const text = '【目标】编写兼容性测试。【用户补充】验收通过，修改后采用。';
  for (let j = 0; j < 10; j++) {
    stats.add({ ...row, value_billed_review: 'le5_nonpass', after_adoption: 'unused' }, text);
  }
  const data = stats.finish();
  assert.deepEqual(data.groups[0].links, [[0, 5, 3, 10]]);
  assert.deepEqual(await post(key, data), saved);
  const copy = structuredClone(data);
  copy.groups[0].links[0][1] = 4;
  await post(key, copy, { status: 400, code: 'INVALID_DATA' });
  const db = sql.prepare('SELECT payload FROM research_contributions').get();
  assert.deepEqual(JSON.parse(db.payload), data);
  assert.equal(sql.prepare('SELECT count(*) n FROM board_2026').get().n, 0);
  assert.deepEqual(await call('DELETE', key), empty);
  assert.deepEqual(budget(), { records: 0, payload_bytes: 0 });
});
