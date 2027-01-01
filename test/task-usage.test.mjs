import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { scanCodex } from '../src/codex.mjs';
import { createTaskUsage } from '../src/task-usage.mjs';
import { annualCost } from '../src/annual-cost.mjs';

const first = '2026-01-01T00:00:00.002';
const model = 'gpt-6.3-astra';
const usage = { input_tokens: 80, output_tokens: 20, cached_input_tokens: 55, total_tokens: 100 };
const parts = { input: 80, output: 20, cached: 55 };
const empty = { tokens: 0, covered: 0, cny: null, models: [] };
const meta = (id, extra) => ({ type: 'session_meta', payload: { id, session_id: 'cluster', ...extra } });
const row = (id, timestamp = first) => ({
  timestamp, type: 'token_usage_record', payload: { response_id: id, model, usage },
});
function fixture(t, files) {
  const home = mkdtempSync(join(fileURLToPath(new URL('.', import.meta.url)), 'usage-'));
  t.after(() => rmSync(home, { recursive: true, force: true }));
  for (const [i, rows] of files.entries()) {
    const dir = join(home, i % 2 ? 'archived_sessions' : 'sessions');
    mkdirSync(dir, { recursive: true });
    writeFileSync(join(dir, i + '.jsonl'), rows.map(r => JSON.stringify(r)).join('\n'));
  }
  return home;
}

test('按首问毫秒截断，按本地日和实际模型计价，未知名称合并且不泄露', () => {
  const stats = createTaskUsage(2026, '2026-01-02');
  const session = 'private-session';
  const add = (at, name = model, detail = parts) =>
    stats.add(session, { at, n: 100, model: name, parts: detail });
  add(+new Date(first) - 1);
  add(+new Date(first), model.toUpperCase());
  add(+new Date(first), model, null);
  add(+new Date(first), 'private-host');
  add(+new Date(first), 'secret-deployment');
  const second = +new Date('2026-01-02T23:59:59.999');
  add(second, 'deepseek-v4-pro');
  add(second + 1);
  assert.deepEqual(stats.get(session), empty);
  stats.start(session, second);
  assert.equal(stats.get(session).tokens, 100);
  stats.start(session, +new Date(first));
  const actual = stats.get(session);
  const expected = annualCost({ year: 2026, asOf: '2026-01-02', rows: [
    { hour: +new Date(first), model, total: 100, parts },
    { hour: second, model: 'deepseek-v4-pro', total: 100, parts },
  ] });
  assert.equal(actual.tokens, 500);
  assert.equal(actual.covered, 200);
  assert.equal(actual.cny, expected.cny);
  assert.equal(actual.models.length, 3);
  assert.deepEqual(actual.models.find(m => m.name === null),
    { name: null, tokens: 200, covered: 0, cny: null });
  assert.doesNotMatch(JSON.stringify(actual), /private|secret/);
});

test('归档去重、子线程、跨线程共享响应及跨年重放不混入任务，原始扫描结果不变', async t => {
  const files = [
    [meta('a'), row('a1'), row('ab'), row('ac'), row('old'), row('new', '2027-01-01T02:00:00')],
    [meta('a'), row('a1'), row('old', '2025-12-31T23:59:00')],
    [meta('b'), row('b1'), row('ab')],
    [meta('child', { parent_thread_id: 'a' }), row('ac'), row('c1')],
  ];
  for (const inputs of [files, files.slice().reverse()]) {
    const home = fixture(t, inputs);
    const stats = createTaskUsage(2026);
    const scan = await scanCodex(home, 2026, undefined, false, undefined, undefined, stats);
    const baseline = await scanCodex(home, 2026, undefined, false);
    assert.equal(scan.errors + scan.invalid, 0);
    assert.equal(scan.events, 7);
    assert.equal(scan.events, baseline.events);
    assert.deepEqual(scan.rows.sort((a, b) => a.hour - b.hour), baseline.rows.sort((a, b) => a.hour - b.hour));
    for (const s of ['a', 'b', 'child']) stats.start(s, +new Date(first));
    assert.equal(stats.get('a').tokens, 100);
    assert.equal(stats.get('b').tokens, 100);
    assert.deepEqual(stats.get('child'), empty);
  }
});

test('旧累计快照跨年恢复只计入新增部分，缺失分项保持未计价', async t => {
  const snapshot = (timestamp, total) => ({
    timestamp, type: 'event_msg', payload: { type: 'token_count',
      info: { total_token_usage: { total_tokens: total }, last_token_usage: { total_tokens: 100 } } },
  });
  const home = fixture(t, [
    [meta('legacy'), snapshot('2025-12-31T23:59:59', 100)],
    [meta('legacy'), snapshot(first, 100), snapshot('2026-01-02T02:00:00', 200)],
  ]);
  const stats = createTaskUsage(2026);
  await scanCodex(home, 2026, undefined, false, undefined, undefined, stats);
  stats.start('legacy', +new Date(first));
  assert.deepEqual(stats.get('legacy'), { tokens: 100, covered: 0, cny: null,
    models: [{ name: null, tokens: 100, covered: 0, cny: null }] });
});

test('实际 JSONL 入口读取工具返回中的结构化证据，但不从正文猜测报错', async t => {
  const { activity } = await import('../src/activity.mjs');
  const { execution } = await import('../src/execution.mjs');
  const tracker = execution(2026);
  const a = activity(2026,null,undefined,{ execution: tracker });
  const make = payload => ({ type:'response_item', timestamp:first, payload });
  const home = fixture(t, [[meta('session'),{type:'turn_context',timestamp:first,payload:{turn_id:'t',model}},
    make({type:'function_call',call_id:'one'}),
    make({type:'function_call_output',call_id:'one',output:'ok',is_error:true}),
    make({type:'custom_tool_call',call_id:'two'}),
    make({type:'custom_tool_call_output',call_id:'two',output:'error',isError:false}),
    make({type:'function_call',call_id:'three'}),
    make({type:'function_call_output',call_id:'three',output:'error'}),
  ]]);
  await scanCodex(home,2026,undefined,false,undefined,a);
  const { total } = tracker.finish();
  assert.deepEqual([total.toolCalls,total.toolResults,total.toolFailures],[3,2,1]);
});

test('同一型号的大小写差异不影响归属和计价', async t => {
  const a = row('case');
  const b = {...a,payload:{...a.payload,model:model.toUpperCase()}};
  for (const [x,y] of [[a,b],[b,a]]) {
    const home = fixture(t,[[meta('s'),x],[meta('s'),y]]);
    const usage = createTaskUsage(2026);
    usage.start('s', +new Date(first));
    await scanCodex(home,2026,undefined,true,undefined,undefined,usage);
    const result = usage.get('s');
    assert.equal(result.models[0].name,model);
    assert.equal(result.covered,100);
  }
});

test('同一响应的模型或分项互相矛盾时不计价，交换归档顺序仍一致', async t => {
  const a = row('conflict');
  for (const patch of [{model:'gpt-5.4'},{usage:{...usage,cached_input_tokens:45}}]) {
    const b = {...a,payload:{...a.payload,...patch}};
    let before;
    for (const [x, y] of [[a,b],[b,a]]) {
      const home = fixture(t,[[meta('s'),x],[meta('s'),y]]);
      const usage = createTaskUsage(2026);
      usage.start('s',+new Date(first));
      const report = await scanCodex(home,2026,undefined,true,undefined,undefined,usage);
      const summary = usage.get('s');
      assert.equal(summary.covered,0);
      assert.equal(summary.tokens,100);
      assert.equal(annualCost({rows:report.rows,year:2026,asOf:'2026-01-01'}).covered,0);
      if (before) assert.deepEqual(summary,before);
      before = summary;
    }
  }
});
