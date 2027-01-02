import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { DatabaseSync } from 'node:sqlite';
import { test } from 'node:test';
import { gunzipSync } from 'node:zlib';
import { createResearch } from '../public/research-aggregate.js';
import { ResearchSchema } from '../public/research-schema.js';
import { handleResearch } from '../worker/research.js';

const origin = 'https://year.example';
const empty = { saved: false, groups: 0, tasks: 0 };
const saved = { saved: true, groups: 1, tasks: 10 };
const conflict = { status: 409, code: 'CONFLICT' };
const chunkSize = 512 * 1024;
const migration = name => readFileSync(new URL('../migrations/' + name + '.sql', import.meta.url), 'utf8');
const sha = text => createHash('sha256').update(text).digest('hex');

function summary(tasks = 10, model = 'gpt', version = 1) {
  const labels = { category: 'coding', difficulty: 'medium', model_label: model };
  const fields = version === 1 ? ResearchSchema.fields.slice(0, ResearchSchema.baseCount) : ResearchSchema.fields;
  const columns = fields.map(({ key, bins }) =>
    Object.hasOwn(labels, key) ? bins.map(label => label === labels[key] ? tasks : 0) : []);
  return { version, basis: 'features', groups: [{ category: 'coding', difficulty: 'medium', model, tasks, columns }] };
}

function setup(t, { legacy = false, temporaryFile = false } = {}) {
  // SQLite cleans up the temporary database on close. Let the large fixture spill to disk.
  const sql = new DatabaseSync(temporaryFile ? '' : ':memory:');
  t.after(() => sql.close());
  for (const name of ['0001', '0002', '0003', '0004', '0005', '0006', '0007', '0008']) sql.exec(migration(name));
  if (!legacy) sql.exec(migration('0009'));
  const env = { DB: {
    prepare(text) {
      const statement = sql.prepare(text);
      return { bind: (...args) => ({
        statement, args: args.map(value => value instanceof ArrayBuffer ? new Uint8Array(value) : value),
      }) };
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
    const expected = options.allowConflict && response.status === 409 ? conflict : options;
    assert.equal(response.status, expected.status ?? 200, JSON.stringify(data));
    if (expected.code) assert.deepEqual(data, { code: expected.code });
    if (response.status === 405) assert.equal(response.headers.get('Allow'), 'GET, POST');
    if (response.status === 429) assert.equal(response.headers.get('Retry-After'), '60');
    return data;
  }
  const post = (key, data = summary(), options) => call('POST', key, { body: JSON.stringify(data), ...options });
  const usage = () => ({ ...sql.prepare('SELECT records, payload_bytes FROM research_usage').get() });
  return { sql, env, call, post, usage };
}

test('每份贡献使用独立凭据，重试不重复入库，查询与榜单、年度对比隔离', async t => {
  const { sql, call, post, usage } = setup(t);
  const key = crypto.randomUUID();
  const other = crypto.randomUUID();
  sql.prepare('INSERT INTO board_2026 (digest,total) VALUES (?,99)').run(sha(key));
  assert.deepEqual(await call('GET', key), empty);
  assert.deepEqual(usage(), { records: 0, payload_bytes: 0 });
  assert.deepEqual(await post(key), saved);
  assert.deepEqual(await call('GET', key.toUpperCase()), saved);
  assert.deepEqual(await call('GET', other), empty);
  const before = { records: 1, payload_bytes: Buffer.byteLength(JSON.stringify(summary())) };
  assert.deepEqual(usage(), before);
  assert.deepEqual(await post(key), saved);
  assert.deepEqual(usage(), before);
  const next = summary(15);
  next.groups.push(summary(20, 'claude').groups[0]);
  await post(key, next, conflict);
  assert.deepEqual(await post(other, next), { saved: true, groups: 2, tasks: 35 });
  const payload = JSON.stringify(next);
  const digest = sha('modelcost:research:v1:' + key);
  assert.notEqual(digest, sha(key));
  assert.notEqual(digest, sha('modelcost:peers:2026:' + key));
  checkStored(sql, key, summary());
  checkStored(sql, other, next);
  assert.deepEqual(usage(), { records: 2, payload_bytes: before.payload_bytes + Buffer.byteLength(payload) });
  assert.deepEqual(await call('GET', key), saved);
  assert.deepEqual(await call('GET', other), { saved: true, groups: 2, tasks: 35 });
  assert.equal(sql.prepare('SELECT total FROM board_2026').get().total, 99);
  assert.equal(sql.prepare('SELECT count(*) n FROM peers_2026').get().n, 0);
});

test('相同计数的 v1 与 v2 内容冲突时返回 409，用新凭据可另存一份', async t => {
  const { sql, post, call, usage } = setup(t);
  const key = crypto.randomUUID(), other = crypto.randomUUID();
  const legacy = summary();
  const updated = summary(10, 'gpt', 2);
  const index = ResearchSchema.fields.findIndex(f => f.key === 'after_adoption');
  assert.ok(index >= ResearchSchema.baseCount);
  updated.groups[0].columns[index] = ResearchSchema.fields[index].bins.map((_, i) => i ? 0 : 5);
  assert.deepEqual(await post(key, legacy), saved);
  await post(key, updated, conflict);
  assert.deepEqual(await post(other, updated), saved);
  await post(other, legacy, conflict);
  assert.deepEqual(await call('GET', key), saved);
  for (const invalid of [{ ...legacy, version: 2 }, { ...updated, version: 1 },
    { ...updated, version: 3 }, { ...legacy, basis: 'settlement' }])
    await post(key, invalid, { status: 400, code: 'INVALID_DATA' });
  for (const n of [-5, 4, 5.1, '5', 15, null]) {
    const invalid = structuredClone(updated);
    invalid.groups[0].columns[index][0] = n;
    await post(key, invalid, { status: 400, code: 'INVALID_DATA' });
  }
  checkStored(sql, key, legacy);
  checkStored(sql, other, updated);
  assert.deepEqual(usage(), { records: 2, payload_bytes: [legacy, updated]
    .reduce((sum, item) => sum + Buffer.byteLength(JSON.stringify(item)), 0) });
});

test('合法的 13 个小组均写入并计入回执，重复分组仍会拒绝', async t => {
  const { sql, post, call } = setup(t);
  const key = crypto.randomUUID(), data = summary(10, 'gpt', 2);
  data.groups = ResearchSchema.models.slice(0, 13).map(model => summary(10, model, 2).groups[0]);
  const receipt = { saved: true, groups: 13, tasks: 130 };
  assert.deepEqual(await post(key, data), receipt);
  assert.deepEqual(await call('GET', key), receipt);
  const invalid = { ...data, groups: [...data.groups, data.groups[0]] };
  await post(crypto.randomUUID(), invalid, { status: 400, code: 'INVALID_DATA' });
  checkStored(sql, key, data);
});

test('单组或多组总任务数超过一百万时，统计和摘要都能原样保存', async t => {
  const { sql, post, call } = setup(t);
  const single = summary(1000005, 'gpt', 2);
  single.briefs = [{ group: 0, text: '保留历史记录并核对导入结果。' }];
  const multiple = summary(600000, 'gpt', 2);
  multiple.groups.push(summary(600000, 'claude', 2).groups[0]);
  for (const [data, groups, tasks] of [[single, 1, 1000005], [multiple, 2, 1200000]]) {
    const key = crypto.randomUUID();
    const receipt = { saved: true, groups, tasks };
    assert.deepEqual(await post(key, data), receipt);
    assert.deepEqual(await call('GET', key), receipt);
    checkStored(sql, key, data);
  }
});

test('仅接受同源操作和 UUIDv4，忽略环境 Cookie，禁止查询参数和 GET 正文', async t => {
  const { call, post } = setup(t);
  const key = crypto.randomUUID();
  await call('GET', null, { headers: { Cookie: 'test=ignored' }, status: 401, code: 'CREDENTIAL' });
  await call('GET', key.slice(0, 14) + '1' + key.slice(15), { status: 401, code: 'CREDENTIAL' });
  await call('GET', key, { path: '/api/peers', status: 404, code: 'NOT_FOUND' });
  await call('GET', key, { path: '/api/research?year=2026', status: 400, code: 'QUERY' });
  await call('PATCH', key, { status: 405, code: 'METHOD' });
  for (const method of ['GET', 'POST']) {
    await call(method, key, { headers: { Origin: 'https://other.example' }, status: 403, code: 'ORIGIN' });
    if (method !== 'GET') await call(method, key, { omitOrigin: true, status: 403, code: 'ORIGIN' });
  }
  await call('GET', key, { headers: { 'Sec-Fetch-Site': 'same-site' }, status: 403, code: 'ORIGIN' });
  await call('GET', key, { headers: { 'Content-Length': '1' }, status: 400, code: 'BODY' });
  assert.deepEqual(await post(key, summary(), { headers: { Cookie: 'test=ignored' } }), saved);
  assert.deepEqual(await call('GET', key), saved);
});

test('DELETE 始终返回 405，不消耗限流配额，也不改变已有统计和文字', async t => {
  const { sql, env, call, post } = setup(t);
  const key = crypto.randomUUID(), data = sizedSummary(300000);
  const receipt = await post(key, data);
  let calls = 0;
  env.LIMITER = { async limit() { calls++; return { success: false }; } };
  for (const options of [{}, { body: 'unexpected' }, { omitOrigin: true },
    { headers: { Origin: 'https://other.example' } }, { path: '/api/research?year=2026' }]) {
    await call('DELETE', key, { ...options, status: 405, code: 'METHOD' });
  }
  await call('DELETE', null, { status: 405, code: 'METHOD' });
  assert.equal(calls, 0);
  delete env.LIMITER;
  assert.deepEqual(await call('GET', key), receipt);
  checkStored(sql, key, data);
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

test('限流按凭据和操作隔离，换 IP 或大小写不重置配额，键中没有明文凭据和 IP', async t => {
  const { call, post, env } = setup(t);
  const key = crypto.randomUUID(), other = crypto.randomUUID();
  const first = { headers: { 'CF-Connecting-IP': '192.0.2.1' } };
  const second = { headers: { 'CF-Connecting-IP': '2001:db8::2' } };
  const calls = [], blocked = new Set();
  env.LIMITER = { async limit(args) {
    calls.push(args);
    return { success: !blocked.has(args.key) };
  } };
  const limited = { ...second, status: 429, code: 'RATE_LIMIT' };
  assert.deepEqual(await post(key, summary(), first), saved);
  blocked.add(calls[0].key);
  await post(key.toUpperCase(), summary(15), limited);
  assert.deepEqual(await post(other, summary(20), first), { ...saved, tasks: 20 });
  assert.deepEqual(await call('GET', key, first), saved);
  blocked.add(calls[3].key);
  await call('GET', key.toUpperCase(), limited);
  assert.deepEqual(await call('GET', other, first), { ...saved, tasks: 20 });
  assert.equal(calls.length, 6);
  for (const [i, args] of calls.entries()) {
    assert.match(args.key, i < 3 ? /^research:v2:POST:.+$/ : /^research:v2:GET:.+$/);
    assert.deepEqual(args, { key: args.key, delta: i < 3 ? 60 : 3 });
    for (const secret of [key, other, '192.0.2.1', '2001:db8::2']) {
      assert.equal(args.key.toLowerCase().includes(secret), false);
    }
  }
  assert.equal(calls[0].key, calls[1].key);
  assert.equal(calls[3].key, calls[4].key);
  assert.equal(new Set(calls.map(args => args.key)).size, 4);
});

test('旧库已有超过 4096 份且正文超过 64 MiB 时，仍可新增和重试压缩存档', async t => {
  const { call, post, sql, usage } = setup(t, { temporaryFile: true });
  const seed = sizedSummary(16 * 1024);
  assert.ok(ResearchSchema.valid(seed));
  sql.prepare(`WITH RECURSIVE seq(n) AS (
      SELECT 1 UNION ALL SELECT n + 1 FROM seq WHERE n < 4097
    )
    INSERT INTO research_contributions (digest, payload, group_count, task_count)
    SELECT printf('%064x', n), ?, 1, 5000 FROM seq`).run(JSON.stringify(seed));
  const before = sql.prepare(`SELECT COUNT(*) AS records, SUM(length(CAST(payload AS BLOB))) AS payload_bytes
    FROM research_contributions`).get();
  assert.ok(before.records > 4096 && before.payload_bytes > 64 * 1024 * 1024);
  assert.deepEqual(usage(), { ...before });
  const expected = { ...before };
  for (const data of [summary(), sizedSummary(1000000)]) {
    const key = crypto.randomUUID();
    const receipt = { ...saved, tasks: data.groups[0].tasks };
    assert.deepEqual(await post(key, data), receipt);
    assert.deepEqual(await post(key, data), receipt);
    assert.deepEqual(await call('GET', key), receipt);
    checkStored(sql, key, data);
    expected.records++;
    expected.payload_bytes += Buffer.byteLength(JSON.stringify(data));
    assert.deepEqual(usage(), expected);
  }
});

test('脱敏文字随研究统计写入，查询和榜单不返回文字，原凭据不能更改正文', async t => {
  const { sql, call, post, usage } = setup(t);
  const key = crypto.randomUUID();
  const data = summary(10, 'gpt', 2);
  const text = '目标是保留迁移前的历史记录，调整接口之后，重新核对导入的总数。';
  const item = { group: 0, text };
  const full = { ...data, briefs: [item] };
  const raw = JSON.stringify(full);
  assert.ok(Buffer.byteLength(raw) > raw.length);
  assert.deepEqual(await post(key, full), saved);
  assert.deepEqual(usage(), { records: 1, payload_bytes: Buffer.byteLength(raw) });
  checkStored(sql, key, full);
  assert.deepEqual(await call('GET', key), saved);
  assert.equal(sql.prepare('SELECT count(*) AS n FROM board_2026').get().n, 0);
  const invalid = { status: 400, code: 'INVALID_DATA' };
  for (const briefs of [[], null, [null], [{ ...item, id: 0 }], [{ group: 1, text }],
    [{ group: '0', text }], [{ group: -1, text }], [{ group: 0, text: '请按文档修复功能，联系 qa@example.org' }],
    [{ group: 0, text: '执行测试之后已完成。'.repeat(110) }],
    [{ ...item, units: [] }], [{ ...item, units: [['initial', 'compare', '联系 qa@example.org']] }],
    Array(15).fill(item)]) {
    await post(key, { ...data, briefs }, invalid);
    checkStored(sql, key, full);
  }
  await post(key, { ...summary(), briefs: [item] }, invalid);
  for (const tasks of [10, 30]) {
    const other = crypto.randomUUID();
    const repeats = { ...summary(tasks, 'gpt', 2), briefs: Array(tasks + 4).fill(item) };
    assert.deepEqual(await post(other, repeats), { ...saved, tasks });
    checkStored(sql, other, repeats);
  }
  await post(key, data, conflict);
  await post(key, { ...data, briefs: [{ group: 0, text: text.replace('目标', '任务') }] }, conflict);
  assert.deepEqual(await post(key, full), saved);
  checkStored(sql, key, full);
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

// Seeded Han characters keep this fixture reproducible and hard to compress.
function variedSummary() {
  let state = 123456;
  const nextChar = () => {
    state = (Math.imul(1664525, state) + 1013904223) >>> 0;
    return 0x6000 + (state >>> 19);
  };
  const briefs = Array.from({ length: 768 }, () => ({
    group: 0, text: String.fromCharCode(...Array.from({ length: 768 }, nextChar)),
  }));
  return { ...summary(5000, 'gpt', 2), briefs };
}

function checkStored(sql, key, expected) {
  const digest = sha('modelcost:research:v1:' + key);
  const { payload, group_count, task_count, payload_bytes, proof } =
    sql.prepare('SELECT * FROM research_archives WHERE digest = ?').get(digest);
  assert.equal(group_count, expected.groups.length);
  assert.equal(task_count, expected.groups.reduce((sum, group) => sum + group.tasks, 0));
  const raw = Buffer.from(JSON.stringify(expected));
  assert.equal(payload_bytes, raw.length);
  assert.ok(proof instanceof Uint8Array && proof.length === 32);
  assert.deepEqual(Buffer.from(proof), createHash('sha256').update(digest).update(raw).digest());
  const parts = sql.prepare('SELECT part, payload FROM research_archive_parts WHERE digest = ? ORDER BY part').all(digest);
  const blocks = [payload, ...parts.map((row, i) => {
    assert.equal(row.part, i + 1);
    return row.payload;
  })];
  blocks.forEach((block, index) => {
    assert.ok(block instanceof Uint8Array && block.length > 0 && block.length <= chunkSize);
    if (index < blocks.length - 1) assert.equal(block.length, chunkSize);
  });
  const compressed = Buffer.concat(blocks);
  assert.ok(gunzipSync(compressed).equals(raw), '解压后的 UTF-8 正文与提交内容不一致');
  assert.equal(sql.prepare('SELECT 1 FROM research_contributions WHERE digest = ?').get(digest), undefined);
  return compressed.length;
}

test('0009 保留旧版统计和多段文字，旧凭据可查询和重试，不产生第二份存档', async t => {
  const { sql, call, post, usage } = setup(t, { legacy: true });
  const key = crypto.randomUUID(), other = crypto.randomUUID();
  const small = summary(), large = sizedSummary(1000000);
  const receipt = { ...saved, tasks: 5000 };
  const { briefs, ...base } = large;
  const digest = sha('modelcost:research:v1:' + other);
  const insert = sql.prepare('INSERT INTO research_contributions (digest, payload, group_count, task_count) VALUES (?, ?, 1, ?)');
  insert.run(sha('modelcost:research:v1:' + key), JSON.stringify(small), 10);
  insert.run(digest, JSON.stringify(base), 5000);
  // The 0008 writer limited each compact briefs array to 256 Ki UTF-16 code units.
  let split = 0, length = 2;
  for (const item of briefs) {
    length += JSON.stringify(item).length + Number(split > 0);
    if (length > 256 * 1024) break;
    split++;
  }
  const part = sql.prepare('INSERT INTO research_brief_parts (digest, part, briefs, payload_bytes) VALUES (?, ?, ?, ?)');
  part.run(digest, 0, JSON.stringify(briefs.slice(0, split)), 1000000);
  part.run(digest, 1, JSON.stringify(briefs.slice(split)), null);
  const snapshot = () => ({
    records: sql.prepare('SELECT * FROM research_contributions ORDER BY digest').all(),
    parts: sql.prepare('SELECT * FROM research_brief_parts ORDER BY part').all(),
    counter: sql.prepare('SELECT * FROM research_capacity').get(),
  });
  const original = snapshot();
  sql.exec('BEGIN');
  sql.exec(migration('0009'));
  sql.exec('COMMIT');
  assert.deepEqual(sql.prepare('PRAGMA foreign_key_check').all(), []);
  assert.throws(() => sql.exec('UPDATE research_usage SET records = 0'), /view/i);
  assert.deepEqual(usage(), { records: 2, payload_bytes: 1000000 + Buffer.byteLength(JSON.stringify(small)) });
  assert.deepEqual(await call('GET', key), saved);
  assert.deepEqual(await call('GET', other), receipt);
  assert.deepEqual(await post(key, small), saved);
  assert.deepEqual(await post(other, large), receipt);
  await post(key, summary(15), conflict);
  await post(other, small, conflict);
  const changed = structuredClone(large);
  changed.briefs.at(-1).text = changed.briefs.at(-1).text.replace('历史', '原有');
  await post(other, changed, conflict);
  await post(other, { ...large, briefs: briefs.slice(0, split) }, conflict);
  assert.equal(sql.prepare('SELECT count(*) n FROM research_archives').get().n, 0);
  assert.deepEqual(usage(), { records: 2, payload_bytes: 1000000 + Buffer.byteLength(JSON.stringify(small)) });
  assert.deepEqual(await post(crypto.randomUUID(), small), saved);
  assert.deepEqual(usage(), { records: 3, payload_bytes: 1000000 + 2 * Buffer.byteLength(JSON.stringify(small)) });
  assert.deepEqual(snapshot(), original);
});

test('切换版本时迟到的旧写入不能重复保存新版凭据', async t => {
  const { sql, post, usage } = setup(t);
  const key = crypto.randomUUID();
  assert.deepEqual(await post(key), saved);
  const before = usage();
  const insert = sql.prepare('INSERT INTO research_contributions (digest, payload, group_count, task_count) VALUES (?, ?, 1, 10)');
  assert.throws(() => insert.run(sha('modelcost:research:v1:' + key), JSON.stringify(summary())), /already archived/);
  assert.deepEqual(usage(), before);
  checkStored(sql, key, summary());
});

test('查询、新增、重试和冲突判断均不依赖统计视图', async t => {
  const { sql, call, post } = setup(t);
  const key = crypto.randomUUID(), data = sizedSummary(300000);
  sql.exec('DROP VIEW research_usage; DROP TABLE research_capacity');
  assert.deepEqual(await post(key, data), { ...saved, tasks: 5000 });
  assert.deepEqual(await post(key, data), { ...saved, tasks: 5000 });
  await post(key, summary(), conflict);
  assert.deepEqual(await call('GET', key), { ...saved, tasks: 5000 });
});

test('数据库已提交但回执丢失时核实原文并返回成功，同内容用新凭据可独立保存', async t => {
  const { sql, env, post, usage } = setup(t);
  const data = sizedSummary(1000000), key = crypto.randomUUID(), other = crypto.randomUUID();
  const receipt = { ...saved, tasks: 5000 };
  const batch = env.DB.batch;
  env.DB.batch = async queries => {
    env.DB.batch = batch;
    await batch(queries);
    throw new Error('lost database response after commit');
  };
  assert.deepEqual(await post(key, data), receipt);
  assert.deepEqual(usage(), { records: 1, payload_bytes: 1000000 });
  assert.deepEqual(await post(other, data), receipt);
  checkStored(sql, key, data);
  checkStored(sql, other, data);
  assert.equal(sql.prepare('SELECT count(DISTINCT proof) n FROM research_archives').get().n, 2);
  assert.deepEqual(usage(), { records: 2, payload_bytes: 2000000 });
});

test('大包保留本机预览的每条摘要、工作项和交叉计数，重复提交原样返回回执', async t => {
  const { sql, post, call, usage } = setup(t);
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
  const receipt = { ...saved, tasks: 330 };
  assert.deepEqual(await call('POST', key, { body: stream, headers: { 'Content-Length': String(body.length) } }), receipt);
  assert.deepEqual(await call('GET', key.toUpperCase()), receipt);
  assert.deepEqual(await post(key.toUpperCase(), preview), receipt);
  const compressed = checkStored(sql, key, preview);
  assert.deepEqual(usage(), { records: 1, payload_bytes: body.length });
  assert.ok(compressed < body.length && compressed <= chunkSize);
  assert.equal(sql.prepare('SELECT count(*) n FROM research_archive_parts').get().n, 0);
});

test('同凭据仅改变末条正文、基础字段或 briefs 键顺序，均返回冲突且不改写原记录', async t => {
  const { sql, post, usage } = setup(t);
  const receipt = { ...saved, tasks: 5000 };
  const small = sizedSummary(262144), split = sizedSummary(262145), large = sizedSummary(1000000);
  const changed = structuredClone(large);
  changed.briefs.at(-1).text = changed.briefs.at(-1).text.replace('历史', '原有');
  assert.notEqual(changed.briefs.at(-1).text, large.briefs.at(-1).text);
  assert.equal(Buffer.byteLength(JSON.stringify(changed)), 1000000);
  const reordered = { briefs: large.briefs, ...large };
  assert.notEqual(JSON.stringify(reordered), JSON.stringify(large));
  for (const [original, alternatives] of [
    [small, [split]], [split, [small, large]],
    [large, [split, changed, { ...large, basis: 'sessions' }, reordered]],
    [reordered, [large]],
  ]) {
    const key = crypto.randomUUID();
    assert.deepEqual(await post(key, original), receipt);
    const before = usage();
    const changes = () => sql.prepare('SELECT total_changes() AS n').get().n;
    const writes = changes();
    for (const item of alternatives) await post(key, item, conflict);
    assert.deepEqual(await post(key, original), receipt);
    assert.equal(changes(), writes);
    checkStored(sql, key, original);
    assert.deepEqual(usage(), before);
  }
});

test('同凭据并发提交两个版本及各自的重试，只保留先写入的完整版本', async t => {
  const { sql, post, call, usage } = setup(t);
  const key = crypto.randomUUID(), first = sizedSummary(1000000);
  const second = structuredClone(first);
  second.briefs.at(-1).text = second.briefs.at(-1).text.replace('历史', '原有');
  const requests = [first, second, first, second];
  const results = await Promise.all(requests.map((data, i) =>
    post(i < 2 ? key : key.toUpperCase(), data, { allowConflict: true })));
  const winner = requests[results.findIndex(result => result.saved)];
  assert.ok(winner);
  const receipt = { ...saved, tasks: 5000 };
  assert.deepEqual(results, requests.map(data => data === winner ? receipt : { code: 'CONFLICT' }));
  assert.deepEqual(await call('GET', key), receipt);
  checkStored(sql, key, winner);
  assert.deepEqual(usage(), { records: 1, payload_bytes: 1000000 });
});

test('UTF-8 正好 8 MiB 可保存，多一字节或末条非法时保留原稿', async t => {
  const { sql, post, call, usage } = setup(t);
  const key = crypto.randomUUID(), limit = 8 * 1024 * 1024;
  const full = sizedSummary(limit);
  assert.deepEqual(await post(key, full), { ...saved, tasks: 5000 });
  await call('POST', key, { body: JSON.stringify(full) + ' ', status: 413, code: 'TOO_LARGE' });
  const malformed = sizedSummary(262145);
  malformed.briefs.at(-1).units = [['initial', 'compare', '请联系 qa@example.org']];
  await post(key, malformed, { status: 400, code: 'INVALID_DATA' });
  checkStored(sql, key, full);
  assert.deepEqual(usage(), { records: 1, payload_bytes: limit });
});

test('gzip 超过 512 KiB 后续块写入失败时整份回滚，重试后各块按序解压还原', async t => {
  const { sql, post, call, usage } = setup(t);
  const key = crypto.randomUUID(), other = crypto.randomUUID();
  const old = sizedSummary(300000), next = variedSummary();
  await post(key, old);
  const before = usage();
  sql.exec(`CREATE TRIGGER fail_part BEFORE INSERT ON research_archive_parts WHEN NEW.part = 1
    BEGIN SELECT RAISE(ABORT,'part failure'); END;`);
  await post(other, next, { status: 503, code: 'UNAVAILABLE' });
  assert.deepEqual(await call('GET', other), empty);
  assert.equal(sql.prepare('SELECT count(*) n FROM research_archive_parts').get().n, 0);
  checkStored(sql, key, old);
  assert.deepEqual(usage(), before);
  sql.exec('DROP TRIGGER fail_part');
  assert.deepEqual(await post(other, next), { ...saved, tasks: 5000 });
  assert.deepEqual(await post(other, next), { ...saved, tasks: 5000 });
  assert.deepEqual(await call('GET', key), { ...saved, tasks: 5000 });
  checkStored(sql, key, old);
  assert.ok(checkStored(sql, other, next) > chunkSize);
  assert.deepEqual(usage(), { records: 2, payload_bytes: before.payload_bytes + Buffer.byteLength(JSON.stringify(next)) });
});

test('提交时交叉计数受两侧统计约束，手写补充仅存于文字，查询不返回原文', async t => {
  const { sql, post, call } = setup(t);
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
  checkStored(sql, key, data);
  assert.equal(sql.prepare('SELECT count(*) n FROM board_2026').get().n, 0);
  assert.deepEqual(await call('GET', key), saved);
});
