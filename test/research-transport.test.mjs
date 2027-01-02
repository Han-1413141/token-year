import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { test } from 'node:test';
import { ResearchSchema } from '../public/research-schema.js';
import * as transport from '../public/research/transport.js';

const { status, submit } = transport;
const key = 'modelcost/research/v1/withdraw';
const prefix = 'modelcost/research/v2/';
const latestKey = prefix + 'latest';
const pendingKey = prefix + 'pending';
const digest = body => createHash('sha256').update(body).digest('hex');
const saved = { saved: true, groups: 1, tasks: 10 };
const empty = { saved: false, groups: 0, tasks: 0 };

function summary(version = 1, model = 'gpt') {
  const labels = { category: 'coding', difficulty: 'medium', model_label: model };
  const fields = version === 1 ? ResearchSchema.fields.slice(0, ResearchSchema.baseCount) : ResearchSchema.fields;
  const columns = fields.map(({ key, bins }) =>
    Object.hasOwn(labels, key) ? bins.map(label => label === labels[key] ? 10 : 0) : []);
  return { version, basis: 'features', groups: [{
    category: 'coding', difficulty: 'medium', model, tasks: 10, columns,
  }] };
}

function browser(t) {
  const store = new Map(), requests = [];
  const storage = {
    getItem: key => store.get(key) ?? null,
    setItem: (key, value) => store.set(key, value),
    removeItem: key => store.delete(key),
  };
  function replace(object, key, value) {
    const old = Object.getOwnPropertyDescriptor(object, key);
    Object.defineProperty(object, key, { value, configurable: true });
    t.after(() => old ? Object.defineProperty(object, key, old) : delete object[key]);
  }
  const deadlines = [];
  replace(AbortSignal, 'timeout', ms => {
    deadlines.push(ms);
    return new AbortController().signal;
  });
  replace(globalThis, 'localStorage', storage);
  const locks = { request: (name, options, action) => {
    assert.equal(name, key);
    assert.equal(options.ifAvailable, true);
    return action({ name });
  } };
  replace(navigator, 'locks', locks);
  const replies = [];
  replace(globalThis, 'fetch', async (url, options) => {
    requests.push(options);
    assert.equal(url, '/api/research');
    assert.equal(options.credentials, 'omit');
    assert.equal(options.redirect, 'error');
    assert.equal(options.mode, 'same-origin');
    assert.match(options.headers.Authorization, /^Bearer [a-f0-9-]{36}$/);
    assert.equal(options.cache, 'no-store');
    const latest = store.get(latestKey);
    const pending = store.get(pendingKey);
    assert.ok(['GET', 'POST'].includes(options.method));
    if (options.method === 'GET') {
      assert.equal(options.body, undefined);
      assert.deepEqual(Object.keys(options.headers), ['Authorization']);
      const tokens = [store.get(latest ? prefix + latest : key), store.get(prefix + pending)];
      assert.ok(tokens.includes(options.headers.Authorization.slice(7)));
    } else {
      assert.equal(pending, digest(options.body));
      assert.equal(options.headers.Authorization, 'Bearer ' + store.get(prefix + pending));
      assert.deepEqual(Object.keys(options.headers), ['Authorization', 'Content-Type']);
    }
    return replies.length ? replies.shift()() : Response.json(saved);
  });
  return { store, requests, storage, locks, deadlines, replies };
}

test('only the approved body is sent, with a stable credential across lost responses and retries', async t => {
  assert.deepEqual(Object.keys(transport), ['status', 'submit']);
  const { store, requests, deadlines, replies } = browser(t);
  assert.equal((await status()).saved, false);
  await assert.rejects(submit({ ...summary(), prompt: 'private' }), { code: 'invalid' });
  await assert.rejects(submit({ ...summary(), version: 2 }), { code: 'invalid' });
  await assert.rejects(submit({ ...summary(2), version: 1 }), { code: 'invalid' });
  assert.equal(requests.length, 0);
  assert.equal(store.size, 0);
  replies.push(() => { throw Error('lost response'); });
  await assert.rejects(submit(summary()), { code: 'network' });
  assert.equal(store.has(latestKey), false);
  assert.equal(store.get(pendingKey), digest(requests[0].body));
  assert.equal(requests[0].body, JSON.stringify(summary()));
  assert.equal(requests[0].method, 'POST');
  assert.equal(deadlines[0], 20000 + Math.ceil(Buffer.byteLength(requests[0].body) / 125));
  const recovered = await status();
  assert.equal(recovered.saved, true);
  assert.equal(requests[1].method, 'GET');
  assert.equal(deadlines[1], 20000);
  assert.equal(requests[1].headers.Authorization, requests[0].headers.Authorization);
  assert.deepEqual(await submit(summary()), recovered);
  assert.equal(requests[2].headers.Authorization, requests[0].headers.Authorization);
  assert.equal(requests.length, 3);
  assert.equal(store.get(latestKey), digest(requests[0].body));
  assert.equal(store.size, 2);
});

test('an unconfirmed upload preserves the previous receipt and can be confirmed later', async t => {
  const { store, requests, replies } = browser(t);
  const prior = await submit(summary());
  const next = summary(2);
  const fingerprint = digest(JSON.stringify(next));
  replies.push(() => new Response(null, { status: 429 }), () => Response.json(empty));
  await assert.rejects(submit(next), { code: 'limit' });
  assert.equal(store.get(latestKey), prior.fingerprint);
  assert.equal(store.get(pendingKey), fingerprint);
  const reopened = await import('../public/research/transport.js?reopened');
  assert.deepEqual(await reopened.status(), { ...prior, previous: true });
  assert.deepEqual(requests.map(r => r.method), ['POST', 'POST', 'GET', 'GET']);
  assert.equal(requests[2].headers.Authorization, requests[1].headers.Authorization);
  assert.equal(requests[3].headers.Authorization, requests[0].headers.Authorization);
  // The two submissions have identical counts. Only a lookup with the new
  // credential can confirm the second and advance the latest receipt.
  assert.deepEqual(await reopened.status(), { ...saved, fingerprint });
  assert.equal(store.get(latestKey), fingerprint);
  assert.equal(store.has(pendingKey), false);
  assert.equal(requests[4].headers.Authorization, requests[1].headers.Authorization);
});

test('an offline new upload can still fall back to a legacy receipt and retry safely', async t => {
  const { store, requests, replies } = browser(t);
  const legacy = crypto.randomUUID();
  store.set(key, legacy);
  replies.push(() => { throw Error('offline'); }, () => Response.json(empty));
  await assert.rejects(submit(summary()), { code: 'network' });
  assert.deepEqual(await status(), { ...saved, fingerprint: null, previous: true });
  assert.equal(requests[2].headers.Authorization, 'Bearer ' + legacy);
  const retried = await submit(summary());
  assert.equal(requests[3].headers.Authorization, requests[0].headers.Authorization);
  assert.deepEqual(await status(), retried);
  assert.equal(store.get(key), legacy);
});

test('a conflict never attributes a different body to the attempted submission', async t => {
  const { requests, replies } = browser(t);
  const prior = await submit(summary());
  replies.push(() => new Response(null, { status: 409 }));
  await assert.rejects(submit(summary(2)), { code: 'busy' });
  assert.deepEqual(await status(), { ...prior, previous: true });
  assert.equal(requests.length, 3);
  assert.equal(requests[2].headers.Authorization, requests[0].headers.Authorization);
});

test('edits get fresh credentials, including after a failed lookup, without retaining text or prices', async t => {
  const { store, requests, replies } = browser(t);
  const data = summary(2);
  data.briefs = [{ group: 0, text: '修改数据处理流程并复查导出的结果。' }];
  const original = JSON.stringify(data);
  const first = submit(data);
  data.briefs[0].text = '更新统计文件的导入规则并复查汇总结果。';
  await first;
  assert.equal(requests[0].body, original);
  replies.push(() => { throw Error('unavailable'); });
  await assert.rejects(status(), { code: 'network' });
  const second = await submit(data);
  assert.equal(requests[2].body, JSON.stringify(data));
  assert.notEqual(requests[2].headers.Authorization, requests[0].headers.Authorization);
  assert.deepEqual(await status(), second);
  assert.equal(requests[3].headers.Authorization, requests[2].headers.Authorization);
  // An older body can be retried from another tab after a different upload.
  const otherTab = await import('../public/research/transport.js?second');
  await otherTab.submit(JSON.parse(original));
  assert.equal(requests[4].headers.Authorization, requests[0].headers.Authorization);
  assert.deepEqual(store, new Map([
    [latestKey, digest(original)],
    [prefix + digest(original), requests[0].headers.Authorization.slice(7)],
    [prefix + digest(JSON.stringify(data)), requests[2].headers.Authorization.slice(7)],
  ]));
});

test('a valid thirteenth group survives submission and lookup with all count checks intact', async t => {
  const { replies, requests } = browser(t);
  const models = ResearchSchema.fields.find(field => field.key === 'model_label').bins;
  const data = summary(2);
  data.groups = models.slice(0, 13).map(model => summary(2, model).groups[0]);
  const receipt = { saved: true, groups: 13, tasks: 130 };
  replies.push(() => Response.json(receipt), () => Response.json(receipt));
  const submitted = await submit(data);
  assert.equal(requests[0].body, JSON.stringify(data));
  assert.deepEqual(await status(), submitted);
  for (const invalid of [{ groups: 0 }, { groups: 1.5 }, { tasks: 125 }, { tasks: 131 }, { tasks: 10 ** 16 }]) {
    replies.push(() => Response.json({ ...receipt, ...invalid }));
    await assert.rejects(status(), { code: 'network' });
  }
});

test('receipts and submissions accept safe rounded counts above one million', async t => {
  const { replies } = browser(t);
  const tasks = 1_000_005;
  const data = summary(2);
  const group = data.groups[0];
  group.tasks = tasks;
  group.columns = group.columns.map(column => column.map(n => n === 10 ? tasks : n));
  const receipt = { ...saved, tasks };
  replies.push(() => Response.json(receipt), () => Response.json(receipt));
  const submitted = await submit(data);
  assert.equal(submitted.tasks, tasks);
  assert.deepEqual(await status(), submitted);
});

test('legacy credentials are read only for lookup before the first new upload', async t => {
  const { store, requests } = browser(t);
  const token = crypto.randomUUID();
  store.set(key, token);
  const prior = await status();
  assert.deepEqual(prior, { ...saved, fingerprint: null });
  const updated = await submit(summary());
  assert.deepEqual(await status(), updated);
  assert.equal(store.get(key), token);
  assert.deepEqual(requests.map(x => x.method), ['GET', 'POST', 'GET']);
  assert.equal(requests[0].headers.Authorization, 'Bearer ' + token);
  assert.notEqual(requests[1].headers.Authorization, 'Bearer ' + token);
  assert.equal(requests[2].headers.Authorization, requests[1].headers.Authorization);
});

test('missing or occupied locks and failed storage writes cannot trigger an upload', async t => {
  const { locks, storage, requests, store } = browser(t);
  const request = locks.request;
  locks.request = undefined;
  await assert.rejects(status(), { code: 'local' });
  await assert.rejects(submit(summary()), { code: 'local' });
  locks.request = (name, options, action) => action(null);
  await assert.rejects(submit(summary()), { code: 'busy' });
  locks.request = request;
  storage.setItem = () => {};
  await assert.rejects(submit(summary()), { code: 'local' });
  storage.setItem = (k, v) => { if (k !== pendingKey) store.set(k, v); };
  await assert.rejects(submit(summary()), { code: 'local' });
  store.set(key, 'invalid');
  await assert.rejects(status(), { code: 'local' });
  storage.getItem = () => { throw Error('denied'); };
  await assert.rejects(status(), { code: 'local' });
  assert.equal(requests.length, 0);
});

test('conflicts, invalid receipts and server errors never auto-retry or rotate a credential', async t => {
  const { replies, requests } = browser(t);
  const failures = [
    [Response.json(empty), 'network'],
    [Response.json({ ...saved, tasks: 15 }), 'network'],
    [Response.json({ ...saved, extra: true }), 'network'],
    [new Response(null, { status: 409 }), 'busy'],
    [new Response(null, { status: 429 }), 'limit'],
    [new Response(null, { status: 413 }), 'invalid'],
  ];
  for (const [reply, code] of failures) {
    replies.push(() => reply);
    await assert.rejects(submit(summary()), { code });
  }
  await submit(summary());
  assert.equal(requests.length, failures.length + 1);
  assert.equal(new Set(requests.map(x => x.headers.Authorization)).size, 1);
});

test('clearing site data during lookup invalidates the receipt', async t => {
  const { store, replies } = browser(t);
  await submit(summary());
  replies.push(() => {
    store.clear();
    return Response.json(saved);
  });
  await assert.rejects(status(), { code: 'busy' });
});
