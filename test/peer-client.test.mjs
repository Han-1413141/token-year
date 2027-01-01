import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { runInNewContext } from 'node:vm';

const source = readFileSync(new URL('../public/peers.js', import.meta.url), 'utf8');
const origin = 'https://year.modelcost-ai.com';
const file = 'file:///local/report.html';
const landing = origin + '/?lang=zh-TW#from-year-comparison';
const key = 'token-year-2026/peers-key';
const base = { year: 2026, activeDays: 1, modelCount: 1, topPct: 0, peakPct: 1 };
const full = {
  ...base, modelCount: 10000, activeDays: 365, topPct: 100, peakPct: 100, cachePct: 0,
  unitMilliCny: 1000000000, outputPct: 0, coveragePct: 90, verifyPct: 100, requestCount: 10,
};
const empty = { me: null, comparison: null };
const snapshot = (me) => ({
  me,
  comparison: Object.fromEntries(
    ['activeDays', 'modelCount', 'topPct', 'peakPct', 'cachePct', 'unitMilliCny', 'verifyPct']
      .filter((name) => Object.hasOwn(me, name)).map((name) => [name, { n: 0, lowerPct: null }]),
  ),
});

function page(url = origin, storage = new Map()) {
  const timers = new Set(), listeners = new Set(), requests = [];
  const window = {
    navigator: {},
    addEventListener: (event, listener) => listeners.add(listener),
    removeEventListener: (event, listener) => listeners.delete(listener),
  };
  const context = {
    window, URL, AbortSignal, crypto,
    location: new URL(url),
    document: { documentElement: { lang: 'zh-TW' } },
    history: { replaceState: (_, title, path) => { context.location = new URL(path, url); } },
    setTimeout: (callback) => { timers.add(callback); return callback; },
    clearTimeout: (callback) => timers.delete(callback),
    localStorage: {
      getItem: (name) => storage.get(name) ?? null,
      setItem: (name, value) => storage.set(name, value),
      removeItem: (name) => storage.delete(name),
    },
    fetch: async (path, init) => {
      requests.push({ path, ...init });
      return Response.json(init.body ? snapshot(JSON.parse(init.body)) : empty);
    },
  };
  runInNewContext(source, context);
  return {
    api: window.YearPeers, context, window, requests, storage, timers, listeners,
    emit(source, origin, data) {
      for (const listener of listeners) listener({ source, origin, data });
    },
    expire() { for (const fn of timers) fn(); },
  };
}

test('对比只接受 1 KiB 内的十进制整数汇总，选填字段成组，拒绝额外内容', () => {
  const { api } = page(file);
  assert.ok(Object.isFrozen(api));
  const text = JSON.stringify(base);
  for (const x of [base, full, { ...base, cachePct: 100 }, { ...base, verifyPct: 0, requestCount: 10000000 }])
    assert.deepEqual(structuredClone(api.parse(JSON.stringify(x, null, 2))), x);
  assert.ok(api.parse(text.padEnd(1024)));
  for (const value of [
    null, {}, 'null', '[]', text.padEnd(1025), text.replace('2026', '2.026e3'), text.replace('2026', '2026.0'),
    text.replace('2026', '2026,"year":2026'), text.replace('year', '\\u0079ear'),
    text.replace('year', '__proto__'), JSON.stringify({ year: 2026, total: 100 }),
  ]) assert.equal(api.parse(value), null);
  for (const patch of [
    { year: 2027 }, { activeDays: 0 }, { activeDays: 366 }, { modelCount: 10001 }, { modelCount: 0 },
    { topPct: -1 }, { peakPct: 0 }, { peakPct: 101 }, { cachePct: 1.5 }, { cachePct: null },
    { unitMilliCny: 1000000001 }, { coveragePct: 89 }, { outputPct: '1' }, { verifyPct: false },
    { requestCount: 9 }, { requestCount: 10000001 }, { demo: true }, { prompt: 'private' },
  ]) assert.equal(api.parse(JSON.stringify({ ...full, ...patch })), null);
  for (const name of Object.keys(full).filter((name) => name !== 'cachePct'))
    assert.equal(api.parse(JSON.stringify({ ...full, [name]: undefined })), null);
});

test('文件与指定新窗口只传一次预览，忽略其他窗口、来源、年榜消息，不触发网络或存储', () => {
  const report = page(file), site = page(landing);
  const toFile = [], toSite = [], entries = [];
  const opener = { postMessage: (...args) => toFile.push(args) };
  const target = { postMessage: (...args) => toSite.push(args) };
  site.window.opener = opener;
  report.window.open = (url, name) => {
    assert.equal(url, landing);
    assert.equal(name, '_blank');
    return target;
  };
  const data = { ...full };
  report.api.transfer(data, origin, assert.fail);
  data.prompt = 'private';
  assert.ok(site.api.receive((entry) => entries.push(entry)));
  assert.equal(site.context.location.href, origin + '/?lang=zh-TW');
  assert.equal(site.api.receive(assert.fail), false);
  const [[ready, broadcast]] = toFile;
  assert.equal(broadcast, '*');
  assert.notEqual(ready, 'token-year/ready');
  report.emit(target, origin, 'token-year/ready');
  report.emit({}, origin, ready);
  report.emit(target, origin + '.invalid', ready);
  assert.equal(toSite.length, 0);
  report.emit(target, origin, ready);
  report.emit(target, origin, ready);
  assert.equal(toSite.length, 1);
  const [[message, destination]] = toSite;
  assert.equal(destination, origin);
  assert.deepEqual(JSON.parse(message.text), full);
  site.emit(opener, 'null', JSON.stringify(full));
  site.emit({}, 'null', message);
  site.emit(opener, origin, message);
  assert.equal(entries.length, 0);
  site.emit(opener, 'null', message);
  assert.deepEqual(structuredClone(entries), [full]);
  assert.equal(site.window.opener, null);
  assert.equal(toFile.length, 2);
  report.emit(target, origin, toFile[1][0]);
  for (const tab of [report, site]) {
    assert.equal(tab.listeners.size + tab.timers.size + tab.requests.length + tab.storage.size, 0);
    tab.expire();
  }
});

test('弹窗拦截、握手超时、没有 opener 时退回手动导入，其他片段不接管', () => {
  const report = page(file);
  let failures = 0;
  const fail = () => failures++;
  report.window.open = () => null;
  report.api.transfer(base, origin, fail);
  report.window.open = () => ({ postMessage: assert.fail });
  report.api.transfer(base, 'http://localhost:8787', fail);
  report.expire();
  report.expire();
  assert.equal(failures, 2);
  assert.equal(report.listeners.size, 0);
  assert.equal(page(origin + '/#from-report').api.receive(assert.fail), false);
  for (const opener of [null, { postMessage() {} }]) {
    const tab = page(landing), entries = [];
    tab.window.opener = opener;
    tab.api.receive((value) => entries.push(value));
    tab.expire();
    assert.deepEqual(entries, [null]);
    assert.equal(tab.listeners.size + tab.requests.length, 0);
  }
});

test('离线页、仿冒域名或非 HTTPS 正式域均不能调用对比接口，传递前拦截非法目标和完整报告', async () => {
  const report = page(file);
  let opened = false, failed = 0;
  report.window.open = () => { opened = true; };
  for (const url of [file, 'http://year.modelcost-ai.com', origin + '.invalid', origin + ':8888',
    'https://localhost.invalid', 'https://127.0.0.1.invalid', 'https://year.modelcost-ai.com@example.org']) {
    const tab = page(url + '/#from-year-comparison');
    assert.equal(tab.api.receive(assert.fail), false);
    await assert.rejects(tab.api.request('POST', base), { status: 403 });
    assert.equal(tab.requests.length + tab.storage.size, 0);
    report.api.transfer(base, url, () => failed++);
  }
  report.api.transfer({ ...base, messages: [] }, origin, () => failed++);
  assert.equal(failed, 8);
  assert.equal(opened, false);
});

test('无凭据不请求，确认后独立 UUID 仅进授权头，跨页复用，更新可缩减范围，成功撤回后清除', async () => {
  const tab = page('http://127.0.0.1:8787');
  const board = 'token-year-2026/board-key';
  tab.storage.set(board, crypto.randomUUID());
  assert.deepEqual(structuredClone(await tab.api.request()), empty);
  await assert.rejects(tab.api.request('DELETE'), { status: 401 });
  await assert.rejects(tab.api.request('PUT'), { status: 405 });
  await assert.rejects(tab.api.request('GET', base), { status: 400 });
  await assert.rejects(tab.api.request('POST', { ...base, demo: true }), { status: 400 });
  assert.equal(tab.requests.length, 0);
  assert.equal(tab.storage.size, 1);
  assert.deepEqual(await tab.api.request('POST', full), snapshot(full));
  const token = tab.storage.get(key);
  assert.notEqual(token, tab.storage.get(board));
  assert.match(token, /^[a-f0-9-]{36}$/);
  const other = page('http://127.0.0.1:8787', tab.storage);
  await other.api.request();
  await other.api.request('POST', base);
  await other.api.request('DELETE');
  const rows = [...tab.requests, ...other.requests];
  assert.deepEqual(rows.map((row) => row.method), ['POST', 'GET', 'POST', 'DELETE']);
  assert.deepEqual(rows.map((row) => row.body), [JSON.stringify(full), undefined, JSON.stringify(base), undefined]);
  for (const row of rows) {
    assert.equal(row.path, '/api/peers?year=2026');
    assert.equal(row.headers.Authorization, 'Bearer ' + token);
    assert.equal(row.mode, 'same-origin');
    assert.equal(row.redirect, 'error');
    assert.equal(row.credentials, 'omit');
    assert.equal(row.cache, 'no-store');
  }
  assert.deepEqual([...tab.storage.keys()], [board]);
});

test('存储失败或跨页操作冲突时不发送，响应异常和撤回失败时保留重试凭据', async () => {
  const tab = page();
  tab.window.navigator.locks = { request: (name, options, run) => run(null) };
  await assert.rejects(tab.api.request('POST', base), { status: 409 });
  tab.window.navigator.locks = { request: async () => { throw new Error('restricted'); } };
  await assert.rejects(tab.api.request('POST', base), { status: 507 });
  delete tab.window.navigator.locks;
  const local = tab.context.localStorage;
  tab.context.localStorage = { ...local, setItem() {} };
  await assert.rejects(tab.api.request('POST', base), { status: 507 });
  tab.context.localStorage = { getItem() { throw new Error('restricted'); } };
  await assert.rejects(tab.api.request('POST', base), { status: 507 });
  assert.equal(tab.requests.length, 0);
  tab.context.localStorage = local;
  tab.context.fetch = async () => { throw new Error('offline'); };
  await assert.rejects(tab.api.request('POST', base), { status: 0 });
  const token = tab.storage.get(key);
  assert.ok(token);
  tab.context.fetch = async () => new Response('busy', { status: 429 });
  await assert.rejects(tab.api.request('DELETE'), { status: 429 });
  tab.context.fetch = async () => Response.json(snapshot(base));
  await assert.rejects(tab.api.request('DELETE'), { status: 502 });
  await assert.rejects(tab.api.request('POST', full), { status: 502 });
  assert.equal(tab.storage.get(key), token);
  const valid = snapshot(base);
  valid.comparison.activeDays = { n: 10, lowerPct: 40 };
  tab.context.fetch = async () => Response.json(valid);
  assert.deepEqual(await tab.api.request(), valid);
  valid.comparison.activeDays.n = 9;
  await assert.rejects(tab.api.request(), { status: 502 });
});
