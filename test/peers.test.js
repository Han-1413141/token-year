import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { DatabaseSync } from 'node:sqlite';
import { test } from 'node:test';
import { handlePeers } from '../worker/peers.js';

const migration = (name) => readFileSync(new URL('../migrations/' + name + '.sql', import.meta.url), 'utf8');
const origin = 'https://year.example';
const path = '/api/peers?year=2026';
const basic = { year: 2026, activeDays: 100, modelCount: 3, topPct: 50, peakPct: 20 };
const cost = { unitMilliCny: 7500, outputPct: 24, coveragePct: 90 };
const prompts = { verifyPct: 0, requestCount: 10 };
const full = { ...basic, cachePct: 0, ...cost, ...prompts };
const empty = { me: null, comparison: null };

function setup(t) {
  const sqlite = new DatabaseSync(':memory:');
  t.after(() => sqlite.close());
  for (const name of ['0001', '0002', '0003', '0004', '0005', '0006']) sqlite.exec(migration(name));
  const batches = [];
  const env = {
    DB: {
      prepare(sql) {
        const statement = sqlite.prepare(sql);
        return { bind: (...args) => ({ statement, args }) };
      },
      async batch(queries) {
        batches.push(queries.length);
        sqlite.exec('BEGIN');
        try {
          const result = queries.map(({ statement, args }) => ({
            success: true,
            results: statement.all(...args),
          }));
          sqlite.exec('COMMIT');
          return result;
        } catch (error) {
          sqlite.exec('ROLLBACK');
          throw error;
        }
      },
    },
  };
  async function call(method, id, options = {}) {
    const headers = new Headers(options.headers);
    if (id) headers.set('Authorization', 'Bearer ' + id);
    if (method !== 'GET' && !headers.has('Origin') && !options.omitOrigin) headers.set('Origin', origin);
    if (method === 'POST' && !headers.has('Content-Type')) headers.set('Content-Type', 'application/json');
    const request = new Request(origin + (options.path ?? path), {
      headers, method, body: options.body, duplex: 'half',
    });
    const response = await handlePeers(request, env);
    assert.match(response.headers.get('Cache-Control'), /no-store/);
    assert.equal(response.headers.get('Cross-Origin-Resource-Policy'), 'same-origin');
    assert.equal(response.headers.get('Access-Control-Allow-Origin'), null);
    const result = await response.json();
    assert.equal(response.status, options.status ?? 200, JSON.stringify(result));
    if (!response.ok) {
      assert.deepEqual(Object.keys(result).sort(), ['code', 'error']);
      assert.match(result.code, /^[A-Z_]+$/);
    }
    return result;
  }
  const post = (id, data = basic, status = 200) => call('POST', id, { body: JSON.stringify(data), status });
  return { call, post, batches, sqlite, env };
}

test('独立凭据和表，重跑迁移保留旧榜，未加入或重复撤回均看不到任何统计', async (t) => {
  const { call, post, batches, sqlite } = setup(t);
  const key = crypto.randomUUID();
  const boardDigest = createHash('sha256').update(key).digest('hex');
  sqlite.prepare('INSERT INTO board_2026 (digest, total) VALUES (?, 99)').run(boardDigest);
  sqlite.exec(migration('0004'));
  assert.deepEqual(await call('GET', key), empty);
  const first = await post(key, full);
  assert.deepEqual(batches, [1, 2]);
  assert.deepEqual(first.me, full);
  assert.deepEqual(Object.keys(first.comparison).sort(), [
    'activeDays', 'cachePct', 'modelCount', 'peakPct', 'topPct', 'unitMilliCny', 'verifyPct',
  ]);
  for (const metric of Object.values(first.comparison)) assert.deepEqual(metric, { n: 0, lowerPct: null });
  assert.deepEqual(await call('GET', key.toUpperCase()), first);
  assert.deepEqual(await call('GET', crypto.randomUUID()), empty);
  assert.deepEqual(await call('DELETE', crypto.randomUUID()), empty);
  const [row] = sqlite.prepare('SELECT * FROM peers_2026').all();
  assert.deepEqual(Object.keys(row), [
    'digest', 'active_days', 'model_count', 'top_pct', 'peak_pct', 'cache_pct',
    'unit_milli_cny', 'output_pct', 'coverage_pct', 'verify_pct', 'request_count', 'high_pct', 'kind_count', 'profile_count',
  ]);
  assert.match(row.digest, /^[a-f0-9]{64}$/);
  assert.notEqual(row.digest, boardDigest);
  assert.ok(!JSON.stringify(row).includes(key));
  assert.ok(!JSON.stringify(first).includes(row.digest));
  const replaced = await post(key, { ...basic, activeDays: 1 });
  assert.deepEqual(replaced.me, { ...basic, activeDays: 1 });
  assert.deepEqual(Object.keys(replaced.comparison).sort(), ['activeDays', 'modelCount', 'peakPct', 'topPct']);
  assert.equal(sqlite.prepare('SELECT count(*) n FROM peers_2026').get().n, 1);
  assert.equal(sqlite.prepare('SELECT request_count FROM peers_2026').get().request_count, null);
  assert.deepEqual(await call('DELETE', key), empty);
  assert.deepEqual(await call('DELETE', key), empty);
  assert.deepEqual(await call('GET', key), empty);
  assert.equal(sqlite.prepare('SELECT count(*) n FROM peers_2026').get().n, 0);
  assert.equal(sqlite.prepare('SELECT total FROM board_2026 WHERE digest=?').get(boardDigest).total, 99);
});

test('逐项剔除本人和缺失值，9 人隐藏，10 人只比较严格低值，撤回立即缩小样本', async (t) => {
  const { call, post } = setup(t);
  const key = crypto.randomUUID();
  const ids = Array.from({ length: 10 }, () => crypto.randomUUID());
  const mine = { ...full, verifyPct: 90 };
  await post(key, mine);
  for (const [i, id] of ids.entries()) {
    const other = {
      ...basic, activeDays: i < 6 ? 99 : 100, modelCount: 1, peakPct: 30,
      ...(i < 9 ? { cachePct: 1 } : {}), ...cost, unitMilliCny: 0, ...prompts,
    };
    await post(id, other);
    if (i === 8) {
      const { comparison } = await call('GET', key);
      for (const metric of Object.values(comparison)) assert.deepEqual(metric, { n: 9, lowerPct: null });
    }
  }
  assert.deepEqual(await call('GET', key), {
    me: mine,
    comparison: {
      activeDays: { n: 10, lowerPct: 60 },
      modelCount: { n: 10, lowerPct: 100 },
      topPct: { n: 10, lowerPct: 0 },
      peakPct: { n: 10, lowerPct: 0 },
      cachePct: { n: 9, lowerPct: null },
      unitMilliCny: { n: 10, lowerPct: 100 },
      verifyPct: { n: 10, lowerPct: 100 },
    },
  });
  await call('DELETE', ids[0]);
  const { comparison } = await call('GET', key);
  assert.deepEqual(comparison.activeDays, { n: 9, lowerPct: null });
  assert.deepEqual(comparison.cachePct, { n: 8, lowerPct: null });
});

test('四档输出占比只影响费用比较，严格低值比例四舍五入到十个百分点', async (t) => {
  const { post } = setup(t);
  const key = crypto.randomUUID();
  for (const [min, max] of [[0, 9], [10, 24], [25, 49], [50, 100]]) {
    for (let i = 0; i < 20; i++) {
      await post(crypto.randomUUID(), {
        ...full, outputPct: i % 2 ? min : max, coveragePct: i % 2 ? 90 : 100,
        unitMilliCny: i < 7 ? 1 : 7500,
      });
    }
  }
  await post(crypto.randomUUID());
  for (const outputPct of [0, 9, 10, 24, 25, 49, 50, 100]) {
    const { comparison } = await post(key, { ...full, outputPct });
    assert.deepEqual(comparison.unitMilliCny, { n: 20, lowerPct: 40 });
    assert.deepEqual(comparison.verifyPct, { n: 80, lowerPct: 0 });
    assert.equal(comparison.activeDays.n, 81);
  }
});

test('拒绝未知字段、重复键、非整数、超界或不完整的可选组，校验失败不覆盖旧数据', async (t) => {
  const { call, post, sqlite } = setup(t);
  const key = crypto.randomUUID();
  const first = await post(key, full);
  for (const field of Object.keys(full)) {
    const { [field]: removed, ...rest } = full;
    if (field !== 'cachePct') await post(key, rest, 400);
    for (const invalid of [null, true, '1', {}, [], 1.25, -1]) await post(key, { ...full, [field]: invalid }, 400);
  }
  for (const extra of [
    { year: 2027 }, { activeDays: 0 }, { activeDays: 366 }, { modelCount: 0 }, { modelCount: 10001 },
    { topPct: 101 }, { peakPct: 0 }, { peakPct: 101 }, { cachePct: 101 }, { outputPct: 101 },
    { coveragePct: 89 }, { coveragePct: 101 }, { unitMilliCny: 1000000001 }, { verifyPct: 101 },
    { requestCount: 9 }, { requestCount: 10000001 }, { alias: 'private' }, { path: '/private' },
    { total: 123456 }, { constructor: 1 }, { ['__proto__']: 1 },
  ]) {
    await post(key, { ...full, ...extra }, 400);
  }
  for (const prefix of ['"year":2026,', '"topPct":1e1,', '"peakPct":1.00000000000000001,']) {
    const body = '{' + prefix + JSON.stringify(basic).slice(1);
    await call('POST', key, { body, status: 400 });
  }
  for (const body of [
    '', 'null', '[]', '{', '{}', JSON.stringify(basic).replace('"topPct":50', '"topPct":5e1'),
    JSON.stringify(basic).replace('"topPct":50', '"topPct":50.0000000000000001'),
    new Uint8Array([0xff, 0xfe]),
  ]) await call('POST', key, { body, status: 400 });
  assert.deepEqual(await call('GET', key), first);
  for (const change of ['coverage_pct = 89', 'output_pct = NULL', 'request_count = NULL', 'top_pct = 1.5']) {
    assert.throws(() => sqlite.exec('UPDATE peers_2026 SET ' + change), /CHECK/);
  }
});

test('按 UTF-8 字节限制 JSON，声明长度与实际分块流都受限', async (t) => {
  const { call } = setup(t);
  const key = crypto.randomUUID();
  const body = JSON.stringify(full, null, 2).padEnd(1024);
  assert.deepEqual((await call('POST', key, { body, headers: { 'Content-Length': '1024' } })).me, full);
  await call('POST', key, { body, headers: { 'Content-Type': 'text/plain' }, status: 415 });
  for (const [length, status] of [['1025', 413], ['1', 400], ['x', 400]]) {
    await call('POST', key, { body, headers: { 'Content-Length': length }, status });
  }
  const stream = new ReadableStream({
    start(controller) {
      controller.enqueue(new TextEncoder().encode(body));
      controller.enqueue(new Uint8Array([32]));
      controller.close();
    },
  });
  await call('POST', key, { body: stream, status: 413 });
});

test('所有方法都鉴权，拒绝错误路径、年份、跨域访问、无来源写入及携带内容的撤回', async (t) => {
  const { call, batches } = setup(t);
  const key = crypto.randomUUID();
  await call('PUT', key, { status: 405 });
  await call('GET', key, { path: '/api/board?year=2026', status: 404 });
  for (const method of ['GET', 'POST', 'DELETE']) {
    for (const query of ['', '?year=2027', '?year=2026&debug=1', '?year=2026&year=2026']) {
      await call(method, key, { path: '/api/peers' + query, status: 400 });
    }
    for (const id of [undefined, 'invalid', '00000000-0000-1000-8000-000000000000']) {
      await call(method, id, { status: 401 });
    }
    await call(method, key, { headers: { Origin: 'https://example.net' }, status: 403 });
    if (method !== 'GET') await call(method, key, { omitOrigin: true, status: 403 });
  }
  await call('DELETE', key, { body: '{}', status: 400 });
  assert.deepEqual(batches, []);
});

test('限流键仅区分方法，服务错误不泄露输入和绑定异常', async (t) => {
  const { call, env, batches } = setup(t);
  const buckets = [];
  env.LIMITER = { async limit({ key }) { buckets.push(key); return { success: false }; } };
  for (const method of ['GET', 'POST', 'DELETE']) await call(method, crypto.randomUUID(), { status: 429 });
  assert.deepEqual(buckets, ['peers-2026:GET', 'peers-2026:POST', 'peers-2026:DELETE']);
  assert.deepEqual(batches, []);
  delete env.LIMITER;
  env.DB.batch = async () => { throw new Error('private exception'); };
  const reply = await call('GET', crypto.randomUUID(), { status: 503 });
  assert.ok(!JSON.stringify(reply).includes('private'));
  env.DB.batch = async () => [{ success: false }];
  await call('DELETE', crypto.randomUUID(), { status: 503 });
});
