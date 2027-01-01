import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { DatabaseSync } from 'node:sqlite';
import { test } from 'node:test';
import worker from '../worker/index.js';

const migration = ['0001', '0002', '0003', '0004', '0005', '0006']
  .map((name) => readFileSync(new URL('../migrations/' + name + '.sql', import.meta.url), 'utf8'))
  .join('\n');
const origin = 'https://board.example';
const empty = { count: 0, leaders: [], me: null };

function setup(t) {
  const sqlite = new DatabaseSync(':memory:');
  t.after(() => sqlite.close());
  sqlite.exec(migration);

  // 只适配 D1 的调用形式，实际语句及事务由 SQLite 执行。
  const env = {
    DB: {
      prepare(sql) {
        const statement = sqlite.prepare(sql);
        return { statement, args: [], bind: (...args) => ({ statement, args }) };
      },
      async batch(queries) {
        sqlite.exec('BEGIN');
        try {
          const answers = queries.map(({ statement, args }) => ({
            success: true,
            results: statement.all(...args),
          }));
          sqlite.exec('COMMIT');
          return answers;
        } catch (error) {
          sqlite.exec('ROLLBACK');
          throw error;
        }
      },
    },
  };

  async function call(method = 'GET', key, options = {}) {
    const route = options.route ?? (method === 'POST' ? '/api/board' : '/api/board?year=2026');
    const headers = new Headers(options.headers);
    if (key) headers.set('Authorization', 'Bearer ' + key);
    if (method !== 'GET' && !headers.has('Origin')) headers.set('Origin', origin);
    if (options.omitOrigin) headers.delete('Origin');
    if (method === 'POST' && !headers.has('Content-Type')) {
      headers.set('Content-Type', 'application/json; charset=UTF-8');
    }
    const request = new Request(origin + route, {
      method,
      headers,
      body: options.body,
      duplex: 'half',
    });
    const response = await worker.fetch(request, env);
    assert.match(response.headers.get('Cache-Control'), /no-store/);
    assert.equal(response.headers.get('Access-Control-Allow-Origin'), null);
    if (response.status === 429) assert.equal(response.headers.get('Retry-After'), '60');
    const data = await response.json();
    assert.equal(response.status, options.status ?? 200, JSON.stringify(data));
    return data;
  }
  function post(key, total) {
    return call('POST', key, { body: JSON.stringify({ year: 2026, total }) });
  }
  return { call, post, env, sqlite };
}

test('首次提交、覆盖、撤回和重复撤回，公榜不含凭据', async (t) => {
  const { call, post, sqlite } = setup(t);
  const key = crypto.randomUUID();
  assert.deepEqual(await call(), empty);
  const first = await post(key, Number.MAX_SAFE_INTEGER);
  const { alias } = first.me;
  assert.match(alias, /^[\p{Script=Han}]{2}·[A-F0-9]{8}$/u);
  const leader = { alias, total: Number.MAX_SAFE_INTEGER, rank: 1 };
  assert.deepEqual(first, { count: 1, leaders: [leader], me: { ...leader, percentile: null } });
  assert.deepEqual(await call('GET', key), first);
  assert.deepEqual(await call(), { ...first, me: null });
  const [row] = sqlite.prepare('SELECT * FROM board_2026').all();
  assert.deepEqual(Object.keys(row), [
    'digest',
    'model',
    'total',
    'model_total',
    'model_name',
    'active_days',
    'codex_minutes',
  ]);
  assert.equal(row.model, null);
  assert.equal(row.model_total, null);
  assert.match(row.digest, /^[a-f0-9]{64}$/);
  assert.ok(!JSON.stringify(first).includes(row.digest));
  assert.ok(!JSON.stringify(row).includes(key));
  const updated = await post(key, 12);
  assert.deepEqual(updated.me, { ...first.me, total: 12 });
  assert.equal(updated.count, 1);
  assert.equal((await call('DELETE', crypto.randomUUID())).count, 1);
  assert.deepEqual(await call('DELETE', key), empty);
  assert.deepEqual(await call('DELETE', key), empty);
  assert.deepEqual(await call('GET', key), empty);
});

test('并列名次按 1、2、2、4 排列，超过比例只算其他人且剔除同分', async (t) => {
  const { call, post } = setup(t);
  const keys = Array.from({ length: 4 }, () => crypto.randomUUID());
  for (const [i, total] of [101, 99, 99, 10].entries()) await post(keys[i], total);
  const { leaders } = await call();
  assert.deepEqual(
    leaders.map((row) => row.rank),
    [1, 2, 2, 4],
  );
  for (const [i, expected] of [100, 100 / 3, 100 / 3, 0].entries()) {
    const { me } = await call('GET', keys[i]);
    assert.equal(me.percentile, expected);
    assert.equal(me.rank, leaders[i].rank);
  }
  assert.deepEqual((await call()).leaders, leaders);
  const changed = await post(keys[0], 1);
  assert.equal(changed.me.rank, 4);
  assert.deepEqual(
    changed.leaders.map((row) => row.rank),
    [1, 1, 3, 4],
  );
  await call('DELETE', keys[0]);
  assert.equal((await call('GET', keys[1])).me.percentile, 50);
});

test('旧版仅提交总量时不公开模型系列，只允许预设值，取消选择后移除', async (t) => {
  const { call, post } = setup(t);
  const key = crypto.randomUUID();
  const share = (model, status = 200) =>
    call('POST', key, { body: JSON.stringify({ year: 2026, total: 42, model }), status });
  for (const bad of ['private-name', 'https://secret.example', '', null, {}, ['GPT']]) await share(bad, 400);
  const result = await share('DeepSeek');
  assert.equal(result.me.model, 'DeepSeek');
  assert.equal(result.leaders[0].model, 'DeepSeek');
  assert.ok(!('model' in (await post(key, 42)).leaders[0]));
});

test('模型系列用量仅按选择公开，旧版请求和只传总量都可收回已公开的数据', async (t) => {
  const { call, post, sqlite } = setup(t);
  const key = crypto.randomUUID();
  const submit = (extra) => call('POST', key, { body: JSON.stringify({ year: 2026, total: 42, ...extra }) });
  const shared = await submit({ model: 'GPT', modelTotal: 19 });
  const { alias } = shared.me;
  const base = { alias, total: 42, rank: 1 };
  const leader = { ...base, model: 'GPT', modelTotal: 19 };
  assert.deepEqual(shared, { count: 1, leaders: [leader], me: { ...leader, percentile: null } });
  assert.deepEqual(await call('GET', key), shared);
  assert.deepEqual(await call(), { ...shared, me: null });

  const legacy = await submit({ model: 'GPT' });
  assert.deepEqual(legacy.leaders, [{ ...base, model: 'GPT' }]);
  assert.deepEqual(legacy.me, { ...base, model: 'GPT', percentile: null });
  assert.equal(sqlite.prepare('SELECT model_total FROM board_2026').get().model_total, null);

  assert.equal((await submit({ model: 'Claude', modelTotal: 42 })).me.modelTotal, 42);
  const reset = await post(key, 42);
  assert.deepEqual(reset, { count: 1, leaders: [base], me: { ...base, percentile: null } });
  assert.deepEqual(await call(), { ...reset, me: null });
  const row = sqlite.prepare('SELECT * FROM board_2026').get();
  assert.equal(row.model, null);
  assert.equal(row.model_total, null);
});

test('拒绝无系列、超量、非法数值和夹带的私人字段，保留原记录', async (t) => {
  const { call } = setup(t);
  const key = crypto.randomUUID();
  const submit = (extra, status = 200) =>
    call('POST', key, { body: JSON.stringify({ year: 2026, total: 42, ...extra }), status });
  const before = await submit({ model: 'GPT', modelTotal: 1 });
  await submit({ modelTotal: 1 }, 400);
  await submit({ model: 'custom', modelTotal: 1 }, 400);
  await submit({ model: 'GPT', modelTotal: 1, path: 'private' }, 400);
  await submit({ model: 'GPT', path: 'private' }, 400);
  for (const modelTotal of [0, -1, 1.5, 43, Number.MAX_SAFE_INTEGER + 1, '2', null, true, {}, []]) {
    await submit({ model: 'GPT', modelTotal }, 400);
  }
  await call('POST', key, {
    body: '{"year":2026,"total":42,"model":"GPT","modelTotal":12,"modelTotal":15}',
    status: 400,
  });
  assert.deepEqual(await call('GET', key), before);
  assert.deepEqual(await call('DELETE', key), empty);
});

test('榜单只显示前 50，本人即使未上榜也有全量排名', async (t) => {
  const { call, post } = setup(t);
  const key = crypto.randomUUID();
  await call('POST', key, { body: JSON.stringify({ year: 2026, total: 1, model: 'Qwen', modelTotal: 1 }) });
  for (let total = 2; total <= 52; total++) await post(crypto.randomUUID(), total);
  const result = await call('GET', key);
  assert.equal(result.count, 52);
  assert.equal(result.leaders.length, 50);
  assert.equal(result.leaders.at(-1).rank, 50);
  assert.equal(result.me.rank, 52);
  assert.equal(result.me.percentile, 0);
  assert.equal(result.me.model, 'Qwen');
  assert.equal(result.me.modelTotal, 1);
  assert.ok(result.leaders.every((row) => !('model' in row) && !('modelTotal' in row)));
});

test('拒绝跨域、错误路径、额外参数、无效凭据和多余的删除内容', async (t) => {
  const { call, post } = setup(t);
  const key = crypto.randomUUID();
  const before = await post(key, 123);
  await call('GET', undefined, { route: '/api/other', status: 404 });
  await call('PUT', key, { status: 405 });
  for (const query of ['', '?year=2027', '?year=2026&name=test', '?year=2026&year=2026']) {
    await call('GET', key, { route: '/api/board' + query, status: 400 });
  }
  for (const method of ['DELETE', 'POST', 'GET']) {
    await call(method, key, { headers: { Origin: 'https://other.example' }, status: 403 });
    await call(method, 'invalid', { status: 401 });
    if (method !== 'GET') {
      await call(method, key, { omitOrigin: true, status: 403 });
      await call(method, undefined, { status: 401 });
    }
  }
  await call('DELETE', key, { body: 'unexpected', status: 400 });
  assert.deepEqual(await call('GET', key), before);
});

test('校验格式、字段、整数范围以及分块请求的实际字节数', async (t) => {
  const { call } = setup(t);
  const key = crypto.randomUUID();
  const valid = '{"year":2026,"total":12}';
  const bad = [
    '',
    'null',
    '[]',
    '{',
    '{}',
    '{"year":2026}',
    '{"year":2025,"total":12}',
    '{"year":2026,"total":1,"alias":"abc"}',
    '{"year":2026,"total":"abc","total":1}',
    '{"year":2026,"total":9007199254740990.9}',
    ...[0, -1, 1.5, Number.MAX_SAFE_INTEGER + 1, '12', true, null].map((total) =>
      JSON.stringify({ year: 2026, total }),
    ),
  ];
  for (const body of bad) await call('POST', key, { body, status: 400 });
  await call('POST', key, { body: valid, headers: { 'Content-Type': 'text/plain' }, status: 415 });
  await call('POST', key, { body: valid, headers: { 'Content-Length': '300' }, status: 413 });
  const stream = new ReadableStream({
    start(controller) {
      controller.enqueue(new TextEncoder().encode(valid));
      controller.enqueue(new TextEncoder().encode(' '.repeat(240)));
      controller.close();
    },
  });
  await call('POST', key, { body: stream, status: 413 });
  assert.deepEqual(await call(), empty);
});

test('只识别 key 的旧限流器仍能拒绝请求，限流不传身份信息，绑定异常不暴露内部错误', async (t) => {
  const { env, call } = setup(t);
  const buckets = [];
  env.LIMITER = {
    async limit({ key }) {
      buckets.push(key);
      return { success: false };
    },
  };
  await call('GET', undefined, { status: 429 });
  await call('GET', crypto.randomUUID(), { status: 429 });
  await call('POST', crypto.randomUUID(), { status: 429 });
  await call('DELETE', crypto.randomUUID(), { status: 429 });
  assert.deepEqual(buckets, ['board-2026:public', 'board-2026:personal', 'board-2026:POST', 'board-2026:DELETE']);
  env.LIMITER.limit = async () => {
    throw new Error('sensitive exception');
  };
  assert.ok(!JSON.stringify(await call('GET', undefined, { status: 503 })).includes('sensitive'));
  delete env.LIMITER;
  env.DB.batch = async () => {
    throw new Error('sensitive exception');
  };
  const data = await call('GET', undefined, { status: 503 });
  assert.ok(!JSON.stringify(data).includes('sensitive'));
});

test('同一节点限流模拟，四类请求分别计费，公榜和提交耗尽后仍可撤回', async (t) => {
  const { env, call, post } = setup(t);
  const key = crypto.randomUUID();
  const used = new Map();
  env.LIMITER = {
    async limit(options) {
      const { key, delta } = options;
      assert.deepEqual(options, { key, delta });
      const current = used.get(key) ?? 0;
      if (current >= 1800) return { success: false };
      used.set(key, current + delta);
      return { success: true };
    },
  };
  // Model Cloudflare's pre-increment check without simulating background propagation.
  for (let i = 0; i < 1800; i++) await call();
  await call('GET', undefined, { status: 429 });
  for (let i = 0; i < 600; i++) await call('GET', crypto.randomUUID());
  await call('GET', key, { status: 429 });
  for (let i = 1; i <= 180; i++) await post(key, i);
  await call('POST', key, { body: JSON.stringify({ year: 2026, total: 181 }), status: 429 });
  assert.deepEqual(await call('DELETE', key), empty);
  for (let i = 1; i < 360; i++) await call('DELETE', key);
  await call('DELETE', key, { status: 429 });
  assert.equal(used.size, 4);
  delete env.LIMITER;
  assert.deepEqual(await call(), empty);
});

test('撤回后的公榜读取独立执行，不复用尚未返回的旧快照', async (t) => {
  const { env, call, post } = setup(t);
  const key = crypto.randomUUID();
  await post(key, 42);
  const batch = env.DB.batch;
  const captured = Promise.withResolvers();
  const release = Promise.withResolvers();
  env.DB.batch = async (queries) => {
    env.DB.batch = batch;
    assert.equal(queries.length, 1);
    const snapshot = await batch(queries);
    captured.resolve();
    await release.promise;
    return snapshot;
  };
  const pending = call();
  await captured.promise;
  assert.deepEqual(await call('DELETE', key), empty);
  assert.deepEqual(await call(), empty);
  release.resolve();
  await pending;
  assert.deepEqual(await call(), empty);
});

test('大榜上下两侧、分界值、并列跨过前 50 和全员同分都按实际人数精确排名', async (t) => {
  const { sqlite, call, post } = setup(t);
  const key = crypto.randomUUID();
  const totals = Array.from({ length: 310 }, (_, i) => 1 + (i % 31));
  const insert = sqlite.prepare('INSERT INTO board_2026 (digest, total) VALUES (?, ?)');
  totals.forEach((total, i) => insert.run(i.toString(16).padStart(64, '0'), total));
  for (const total of [1, 2, 15, 16, 17, 27, 31, Number.MAX_SAFE_INTEGER]) {
    const result = await post(key, total);
    assert.equal(result.me.rank, 1 + totals.filter((n) => n > total).length);
    assert.equal(result.me.percentile, (100 * totals.filter((n) => n < total).length) / totals.length);
    assert.deepEqual(await call('GET', key), result);
    assert.equal(result.leaders.length, 50);
  }
  sqlite.exec('UPDATE board_2026 SET total = 100');
  const ties = await call('GET', key);
  assert.equal(ties.me.rank, 1);
  assert.equal(ties.me.percentile, 0);
  assert.equal(ties.count, 311);
});

test('直接上榜、修改分享范围与撤回只改变本人的公开汇总', async (t) => {
  const { call, post, sqlite } = setup(t);
  const id = crypto.randomUUID();
  const entry = {
    year: 2026,
    total: 9000,
    model: 'GPT',
    modelName: 'gpt-5.2',
    modelTotal: 6000,
    activeDays: 365,
    codexMinutes: 810048,
  };
  const submit = (x) => call('POST', id, { body: JSON.stringify(x) });
  const { year, ...fields } = entry;
  const first = await submit(entry);
  for (const r of [first.me, first.leaders[0], (await call()).leaders[0]]) {
    for (const [k, v] of Object.entries(fields)) assert.equal(r[k], v);
  }
  const next = await submit({ year, total: 8000, activeDays: 2 });
  assert.equal(next.me.activeDays, 2);
  assert.ok(
    !('modelName' in next.me) &&
      !('model' in next.me) &&
      !('modelTotal' in next.me) &&
      !('codexMinutes' in next.me),
  );
  assert.equal(next.me.alias, first.me.alias);
  await submit(entry);
  await post(id, 3500);
  const row = sqlite.prepare('SELECT * FROM board_2026').get();
  for (const k of ['model', 'model_name', 'model_total', 'active_days', 'codex_minutes'])
    assert.equal(row[k], null);
  assert.deepEqual(await call('DELETE', id), empty);
});
test('阻止个人原文、路径、自定义型号、日期和异常时长进入公开榜单', async (t) => {
  const { call } = setup(t),
    id = crypto.randomUUID();
  for (const extra of [
    { dates: { '2026-01-01': 1 } },
    { modelName: 'gpt-5.2' },
    { model: 'Claude', modelName: 'gpt-5.2' },
    { model: 'GPT', modelName: 'my-org/gpt-5.2' },
    { model: 'GPT', modelName: 'gpt-custom' },
    { model: 'GPT', modelName: 'constructor' },
    { model: '__proto__' },
    { task: 'private' },
    { codexMinutes: 50 },
    ...[null, 0, -1, 366, 1.6, true, '3'].map((activeDays) => ({ activeDays })),
    ...[0, -5, 0.1, '5', null, true, 150119987580].map((codexMinutes) => ({ activeDays: 1, codexMinutes })),
  ])
    await call('POST', id, { body: JSON.stringify({ year: 2026, total: 100, ...extra }), status: 400 });
  assert.deepEqual(await call(), empty);
});

test('Worker 提供零字节流时，仍可撤榜、撤回对比和管理署名。非空请求会被拒绝', async (t) => {
  const { call, post } = setup(t);
  const key = crypto.randomUUID();
  await post(key, 7);
  const stream = () => new ReadableStream({ start(c) { c.enqueue(new Uint8Array(0)); c.close(); } });
  const route = '/api/identity?year=2026';
  const issue = await call('POST', key, { route, body: stream() });
  assert.equal(issue.entry.total, 7);
  await call('DELETE', key, { route, body: stream() });
  for (const endpoint of ['board','peers','identity']) {
    await call('DELETE', key, { route: '/api/' + endpoint + '?year=2026', body: 'x', status: 400 });
  }
  for (const fail of [false, true]) {
    const body = new ReadableStream({
      start(controller) {
        controller.enqueue(new Uint8Array(0));
        if (fail) controller.error(new Error('read failed'));
        else controller.enqueue(new Uint8Array([1]));
      },
    });
    await call('DELETE', key, { body, status: 400 });
  }
  assert.equal((await call('GET', key)).me.total, 7);
  const withdrawn = await call('DELETE', key, { route: '/api/peers?year=2026', body: stream() });
  assert.deepEqual(withdrawn, { me: null, comparison: null });
  assert.deepEqual(await call('DELETE', key, { body: stream() }), empty);
});
