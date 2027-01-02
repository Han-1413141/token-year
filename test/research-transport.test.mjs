import assert from 'node:assert/strict';
import { test } from 'node:test';
import { ResearchSchema } from '../public/research-schema.js';
import { status, submit, withdraw } from '../public/research/transport.js';

function summary(version = 1) {
  const labels = { category: 'coding', difficulty: 'medium', model_label: 'gpt' };
  const fields = version === 1 ? ResearchSchema.fields.slice(0, ResearchSchema.baseCount) : ResearchSchema.fields;
  const columns = fields.map(({ key, bins }) =>
    Object.hasOwn(labels, key) ? bins.map(label => label === labels[key] ? 10 : 0) : []);
  return { version, basis: 'features', groups: [{
    category: 'coding', difficulty: 'medium', model: 'gpt', tasks: 10, columns,
  }] };
}

test('research transport only sends the preview, survives a lost response and rejects stale writes', async t => {
  const saved = { saved: true, groups: 1, tasks: 10 };
  const empty = { saved: false, groups: 0, tasks: 0 };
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
  replace(navigator, 'locks', { request: (name, options, action) => action({ name }) });
  let lost = true;
  replace(globalThis, 'fetch', async (url, options) => {
    assert.equal(url, '/api/research');
    assert.equal(options.credentials, 'omit');
    assert.equal(options.redirect, 'error');
    assert.equal(options.mode, 'same-origin');
    assert.match(options.headers.Authorization, /^Bearer [a-f0-9-]{36}$/);
    requests.push(options);
    if (lost) throw Error('lost response');
    return Response.json(options.method === 'DELETE' ? empty : saved);
  });
  const initial = await status();
  assert.equal(initial.saved, false);
  await assert.rejects(submit({ ...summary(), prompt: 'private' }, initial), { code: 'invalid' });
  await assert.rejects(submit({ ...summary(), version: 2 }, initial), { code: 'invalid' });
  await assert.rejects(submit({ ...summary(2), version: 1 }, initial), { code: 'invalid' });
  assert.equal(requests.length, 0);
  assert.equal(store.size, 0);
  await assert.rejects(submit(summary(), initial), { code: 'network' });
  assert.equal(requests[0].body, JSON.stringify(summary()));
  assert.equal(requests[0].method, 'POST');
  assert.equal(deadlines[0], 20000 + Math.ceil(Buffer.byteLength(requests[0].body) / 125));
  lost = false;
  const recovered = await status();
  assert.equal(recovered.saved, true);
  assert.equal(deadlines[1], 20000);
  assert.equal(requests[1].headers.Authorization, requests[0].headers.Authorization);
  const next = await submit(summary(2), recovered);
  assert.equal(requests[2].body, JSON.stringify(summary(2)));
  assert.equal(requests[2].headers.Authorization, requests[0].headers.Authorization);
  assert.notEqual(next.revision, recovered.revision);
  await assert.rejects(withdraw(recovered), { code: 'busy' });
  await assert.rejects(submit(summary(), recovered), { code: 'busy' });
  assert.equal(requests.length, 3);
  lost = true;
  await assert.rejects(withdraw(next), { code: 'network' });
  lost = false;
  const retry = await status();
  assert.equal(retry.saved, true);
  assert.equal((await withdraw(retry)).saved, false);
  assert.equal(store.size, 0);
  assert.equal(requests.at(-1).body, undefined);
  assert.equal(requests.at(-1).headers.Authorization, requests[0].headers.Authorization);
});
