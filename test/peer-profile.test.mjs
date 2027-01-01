import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { DatabaseSync } from 'node:sqlite';
import { test } from 'node:test';
import { runInNewContext } from 'node:vm';
import { handlePeers } from '../worker/peers.js';

const read = (path) => readFileSync(new URL('../' + path, import.meta.url), 'utf8');
const base = { year: 2026, activeDays: 10, modelCount: 2, topPct: 60, peakPct: 15 };
const mine = { ...base, highPct: 50, kindCount: 6, profileCount: 20 };
const origin = 'https://year.example';
const path = '/api/peers?year=2026';
const empty = { me: null, comparison: null };

function setup(t, beforeMigration) {
  const db = new DatabaseSync(':memory:');
  t.after(() => db.close());
  db.exec(read('migrations/0004.sql'));
  beforeMigration?.(db);
  db.exec(read('migrations/0006.sql'));
  const DB = {
    prepare(sql) {
      const statement = db.prepare(sql);
      return { bind: (...args) => () => ({ results: statement.all(...args) }) };
    },
    async batch(queries) {
      db.exec('BEGIN');
      try {
        const results = queries.map((run) => run());
        db.exec('COMMIT');
        return results;
      } catch (error) {
        db.exec('ROLLBACK');
        throw error;
      }
    },
  };
  const fetch = (route, init) => handlePeers(new Request(origin + route, {
    ...init, headers: { ...init.headers, Origin: origin },
  }), { DB });
  async function post(data, status = 200) {
    const response = await fetch(path, {
      method: 'POST', body: JSON.stringify(data),
      headers: { Authorization: 'Bearer ' + crypto.randomUUID(), 'Content-Type': 'application/json' },
    });
    assert.equal(response.status, status);
  }
  function client() {
    const window = {};
    const localStorage = {
      getItem: (key) => localStorage[key] ?? null,
      setItem: (key, value) => { localStorage[key] = value; },
      removeItem: (key) => { delete localStorage[key]; },
    };
    runInNewContext(read('public/peers.js'), {
      window, location: new URL(origin), document: { currentScript: { dataset: { reportOrigin: origin } } },
      fetch, localStorage, URL, crypto, AbortSignal,
    });
    return window.YearPeers;
  }
  return { db, post, client };
}

test('迁移保留未选择任务对比的旧记录，数据库拒绝残缺或越界的任务组', (t) => {
  const { db } = setup(t, (old) => {
    old.prepare('INSERT INTO peers_2026 (digest, active_days, model_count, top_pct, peak_pct) VALUES (?, 10, 2, 60, 15)')
      .run('a'.repeat(64));
  });
  const row = db.prepare('SELECT * FROM peers_2026').get();
  assert.equal(row.active_days, 10);
  assert.deepEqual([row.high_pct, row.kind_count, row.profile_count], [null, null, null]);
  const update = db.prepare('UPDATE peers_2026 SET high_pct=?, kind_count=?, profile_count=?');
  for (const values of [[0, null, 20], [0, 1, null], [null, 1, 20], [101, 1, 20], [0, 13, 20],
    [0, 1, 19], [1.25, 1, 20], [0, 1.5, 20], [0, 1, 20.5]]) {
    assert.throws(() => update.run(...values), /CHECK/);
  }
  update.run(0, 1, 20);
  assert.throws(() => db.exec('UPDATE peers_2026 SET kind_count = NULL'), /CHECK/);
});

test('浏览器与 Worker 独立拒绝残缺组、错误类型、越界值及类别名，允许两个端点', async (t) => {
  const { client, post, db } = setup(t);
  const api = client();
  for (const change of [
    { highPct: undefined }, { kindCount: undefined }, { profileCount: undefined },
    { highPct: -1 }, { highPct: 101 }, { highPct: '50' }, { kindCount: 0 }, { kindCount: 13 },
    { kindCount: 2.5 }, { profileCount: 19 }, { profileCount: 10000001 }, { profileCount: null },
    { kindName: 'fictional' }, { kinds: ['fictional'] },
  ]) {
    const bad = JSON.parse(JSON.stringify({ ...mine, ...change }));
    assert.equal(api.parse(JSON.stringify(bad)), null);
    await assert.rejects(api.request('POST', bad), { status: 400 });
    await post(bad, 400);
  }
  assert.equal(db.prepare('SELECT count(*) n FROM peers_2026').get().n, 0);
  for (const data of [{ ...base, highPct: 0, kindCount: 1, profileCount: 20 },
    { ...base, highPct: 100, kindCount: 12, profileCount: 10000000 }]) {
    const preview = api.parse(JSON.stringify(data));
    assert.deepEqual(structuredClone(preview), data);
    assert.deepEqual((await api.request('POST', preview)).me, data);
  }
});

test('任务组单独计算其他参与者，排除平值，取消选择或撤回后立即重新隐藏结果', async (t) => {
  const { client, post, db } = setup(t);
  const a = client(), b = client();
  await a.request('POST', mine);
  await post(base);
  for (let i = 0; i < 9; i++) {
    await post({ ...mine, highPct: i < 3 ? 0 : 50, kindCount: i < 7 ? 1 : 6 });
  }
  async function compare(n, high, kinds) {
    const { comparison } = await a.request();
    assert.deepEqual(comparison.highPct, { n, lowerPct: high });
    assert.deepEqual(comparison.kindCount, { n, lowerPct: kinds });
    assert.equal(Object.hasOwn(comparison, 'profileCount'), false);
  }
  await compare(9, null, null);
  const full = { ...mine, verifyPct: 75, requestCount: 100 };
  await b.request('POST', full);
  await compare(10, 30, 70);
  const replacement = { ...base, verifyPct: 75, requestCount: 100 };
  const updated = await b.request('POST', replacement);
  assert.deepEqual(updated.me, replacement);
  assert.deepEqual(await b.request(), updated);
  assert.equal(db.prepare('SELECT count(profile_count) n FROM peers_2026').get().n, 10);
  await compare(9, null, null);
  await b.request('POST', full);
  await compare(10, 30, 70);
  assert.deepEqual(await b.request('DELETE'), empty);
  assert.equal(db.prepare('SELECT count(*) n FROM peers_2026').get().n, 11);
  await compare(9, null, null);
});
