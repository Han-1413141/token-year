import { test } from 'node:test';
import assert from 'node:assert/strict';
import worker from '../worker/index.js';

const base = 'https://year.example/api/community?year=2026';
test('社区榜只发固定的匿名请求，不传个人凭据，缺失和未达到门槛分开处理', async t => {
  const payload = { source:'community', origin:'real', evidence:'verified', ruleVersion:'opencost-1.1',
    threshold:{ tasks:20, sources:5, maxSourceShare:.35 }, rows:[], private:'test', updatedAt:'2026-12-15T12:30:00Z' };
  const spy = t.mock.method(globalThis,'fetch',async (url, init) => {
    assert.equal(url,'https://modelcost-ai.com/api/explore?source=community&evidence=verified');
    assert.equal(init.redirect,'error');
    assert.deepEqual(init.headers,{ Accept:'application/json' });
    return Response.json(payload);
  });
  const fetchYear = (url=base,init) => worker.fetch(new Request(url,init),{});
  for (const [url,init,status] of [[base,{ method:'POST' },405],[base+'&extra=1',{},400],
      [base,{headers:{Origin:'https://other.example'}},403]]) {
    assert.equal((await fetchYear(url,init)).status,status);
  }
  assert.equal(spy.mock.callCount(),0);
  const empty = await fetchYear(base,{headers:{Cookie:'private',Authorization:'private'}});
  assert.equal(empty.status,200);
  const info = await empty.json();
  assert.deepEqual(info.groups,[]);
  assert.equal(info.private, undefined);
  payload.evidence = 'all';
  assert.equal((await fetchYear()).status,503);
  spy.mock.mockImplementation(async () => new Response('<html/>'));
  assert.equal((await fetchYear()).status,502);
  spy.mock.mockImplementation(async () => Response.json('a'.repeat(4*1024*1024)));
  assert.equal((await fetchYear()).status,502);
});
