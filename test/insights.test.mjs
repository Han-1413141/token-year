import { test } from 'node:test';
import assert from 'node:assert/strict';
import { activity, codexParts } from '../src/activity.mjs';
import { summarize } from '../src/report.mjs';
import { localVbti } from '../src/insights.mjs';
import '../public/journal.js';

const date = '2026-05-06';
const stamp = date + 'T10:30:34';
test('一个短句每条消息只算一次，原文和标识不进入年报与日记', async () => {
  const a = activity(2026);
  a.message('检索文献。再来一次！再来一次！密钥在这里。', stamp, 'private-thread', 'private-turn');
  a.message('再来一次。密钥在这里。', date + 'T10:31:34', 'private-thread', 'private-turn');
  const data = a.finish();
  assert.deepEqual(data.phrases, [['再来一次', 2]]);
  assert.equal(data.codex.userTurns, 1);
  assert.equal(data.codex.taskCount, 1);
  assert.deepEqual(data.codex.tasks, [['检索与研究', 1]]);
  assert(!/private-|密钥在这里|检索文献/.test(JSON.stringify(data)));
  const report = summarize({ activity: data, asOf: date });
  const log = report.activity.journals[0];
  const exported = await YearJournal.exportDay(log);
  assert.equal(exported.consent.store, false);
  assert.equal(exported.consent.publicSummary, false);
  assert.equal(exported.consent.statistics, false);
  assert.deepEqual(exported.tasks, []);
  assert.equal(exported.measurements.userTurns, 1);
  assert(!/再来一次|private-|检索与研究|密钥在这里/.test(JSON.stringify(exported)));
  const selected = await YearJournal.exportDay(log, ['检索与研究', '检索与研究']);
  assert.equal(selected.tasks.length, 1);
  assert.equal(selected.tasks[0].reportedStatus, 'unknown');
  assert.equal(selected.tasks[0].reportedCompleted, null);
  assert.match(selected.collector.digest, /^[a-f0-9]{64}$/);
  await assert.rejects(YearJournal.exportDay(log, ['伪造的文本']));
});
test('按独立轮次统计协作模式与思考强度，快速仅取显式标记，子线程不冲入主线程', () => {
  const a = activity(2026);
  const enter = (t, flags, child = false) =>
    a.event('turn_context', { turn_id: t, ...flags }, stamp, child ? 'worker' : 'main', child, child ? 1 : 0);
  enter('a', { model: 'flash', effort: 'high' });
  enter('a', { effort: 'high' });
  a.event(
    'event_msg',
    { type: 'task_started', turn_id: 'a', collaboration_mode_kind: 'plan' },
    stamp,
    'main',
    false,
    0,
  );
  enter('w', { fast_mode: true, effort: 'low' }, true);
  assert.deepEqual(a.finish().codex.speed, {});
  enter('b', { fast_mode: true, effort: 'xhigh', mode: 'task' });
  for (const [t, duration] of [
    ['a', 1000],
    ['b', 3000],
  ]) {
    a.event(
      'event_msg',
      { type: 'task_complete', turn_id: t, duration_ms: duration },
      stamp,
      'main',
      false,
      0,
    );
    a.event('response_item', { type: 'function_call', call_id: 'same' }, stamp, 'main', false, 0);
  }
  const c = a.finish().codex;
  assert.equal(c.tools, 1);
  assert.equal(c.children, 1);
  assert.equal(c.roots, 1);
  assert.deepEqual(c.effort, { high: 1, xhigh: 1 });
  assert.deepEqual(c.mode, { plan: 1, task: 1 });
  assert.deepEqual(c.speed, { fast: 1 });
  assert.equal(c.completed, 2);
  assert.equal(c.medianMs, 2000);
  assert.equal(c.durationMs, 4000);
});
test('VBTI 沿用 OpenCost 原始公式，没有结构化任务时不凭空生成会话密度角色', () => {
  const v = localVbti({ sessions: 50, roots: 10, depth: 2, tools: 800, userTurns: 100 });
  assert.equal(v.delegation, 80);
  assert.equal(v.toolsPerTurn, 8);
  assert.ok(Math.abs(v.toolIndex - 200 / 3) < 0.00001);
  assert.deepEqual(v.primary, ['BOSS']);
  assert.equal(
    v.roles.some((r) => r.code === 'CHAT'),
    false,
  );
  assert.equal(localVbti({ sessions: 0 }), null);
});
test('计价覆盖剔除混合、未知、越年金额；缓存和推理不被重复相加', () => {
  const parts = codexParts(
    { input_tokens: 20, cached_input_tokens: 8, output_tokens: 6, reasoning_output_tokens: 3 },
    26,
  );
  assert.equal(codexParts({ input_tokens: 30, output_tokens: 6, cached_input_tokens: 8 }, 26), null);
  const m = (source, cost, day = date) => [day, 'test', 'test', 100, { source, cost }];
  const d = summarize({
    asOf: date,
    rows: [{ hour: +new Date(stamp), model: 'gpt', total: 26, parts }],
    daily: [
      m('estimated', 1),
      m('providerReported', 2),
      m('unknown', 0),
      m('mixed', 1000),
      m('estimated', 3, '2025-12-31'),
    ],
  });
  assert.equal(d.total, 426);
  assert.equal(d.cost.covered, 200);
  assert.equal(d.cost.estimated + d.cost.providerReported, 3);
  assert.equal(d.billing[0].input + d.billing[0].output, 26);
  assert.equal(d.months[4], 426);
  assert.equal(d.clock[10], 26);
});

test('成本按单个型号和互斥分项计价，人民币不二次换汇，已有金额只用一次', () => {
  const hour = +new Date(stamp);
  const parts = { input: 900000, cached: 800000, output: 100000, reasoning: 40000, reasoningKnown: 100000 };
  const tokens = { input: 100000, cacheRead: 800000, cacheWrite: 0, output: 60000, reasoning: 40000 };
  const rows = [
    { hour, model: 'gpt-6.3-astra', total: 1000000, parts },
    { hour, model: 'gpt-6.3-astra', total: 1 },
    { hour, model: 'gpt-6.3-astra', total: 10, parts },
    { hour: +new Date('2026-06-01T10:00'), model: 'gpt-6.3-astra', total: 1000000, parts },
  ];
  const daily = [
    [date, 'dsh', 'deepseek-flash', 1000000, { tokens, source: 'estimated', cost: 300 }],
    [date, 'cli', 'other', 1000000, { tokens, source: 'providerReported', cost: 2 }],
    [date, 'cli', 'other', 1000000, { tokens, source: 'mixed', cost: 100 }],
    [date, 'cli', 'my-company/gpt-6.3-astra', 1000000, { tokens, source: 'unknown' }],
  ];
  const x = summarize({ asOf: date, rows, daily }).equivalent;
  assert.equal(x.covered, 3000000);
  assert.equal(x.items.length, 3);
  assert.equal(x.fx, 6.6988);
  assert.ok(
    Math.abs(x.cny - ((0.1 * 8 + 0.8 * 0.4 + 0.1 * 40 + 2) * x.fx + 0.1 + 0.8 * 0.02 + 0.1 * 4)) < 1e-9,
  );
  assert.equal(x.items[0].model, 'gpt-6.3-astra');
  assert.equal(x.items[0].source, 'standard');
  assert.ok(Math.abs(x.items.reduce((v, r) => v + r.cny, 0) - x.cny) < 1e-9);
});
test('写缓存按独立价格计费，不把未知写入价格当零', () => {
  const t = { input: 1000000, cacheWrite: 1000000 };
  const daily = ['gpt-6.3-astra', 'gemini-4-carbon'].map((m) => [date, 'example', m, 2000000, { tokens: t }]);
  const x = summarize({ asOf: date, daily }).equivalent;
  assert.equal(x.covered, 2000000);
  assert.equal(x.cny, 18 * x.fx);
});

test('仅累加有明确时长的主回合，重复、终止、子线程和乱序归档不会增加时长', () => {
  const a = activity(2026);
  const event = (id, type, ms, time, child = false) =>
    a.event(
      'event_msg',
      { type, turn_id: id, duration_ms: ms },
      '2026-05-07T10:00:0' + time + 'Z',
      child ? 'child' : 'main',
      child,
      child ? 1 : 0,
    );
  for (const id of ['a', 'b', 'c', 'd', 'e']) event(id, 'task_started', 0, 0, id === 'e');
  event('a', 'task_complete', 120000, 2);
  event('a', 'task_complete', 120000, 2);
  event('a', 'turn_aborted', 0, 1);
  event('b', 'turn_aborted', 0, 3);
  event('b', 'task_complete', 90000, 2);
  event('c', 'task_complete', 1.1, 1);
  event('d', 'task_complete', undefined, 1);
  event('e', 'task_complete', 500, 1, true);
  const c = a.finish().codex;
  assert.equal(c.durationMs, 120000);
  assert.equal(c.timed, 1);
  assert.equal(c.aborted, 1);
  assert.equal(activity(2026).finish().codex.durationMs, null);
});

test('跨文件分散的主回合在读取结束后再配对，缺少开始记录的回合不计时', () => {
  const events = [
    ['task_started', 'paired', 0, '2026-05-07T10:00:00Z'],
    ['task_complete', 'paired', 120000, '2026-05-07T10:02:00Z'],
    ['turn_aborted', 'paired', 0, '2026-05-07T10:01:00Z'],
    ['turn_complete', 'orphan', 900000, '2026-05-07T11:10:00Z'],
  ];
  for (const records of [events, events.toReversed()]) {
    const a = activity(2026);
    for (const [type, turn_id, duration_ms, stamp] of records)
      a.event('event_msg', { type, turn_id, duration_ms }, stamp, 'main', false, 0);
    const c = a.finish().codex;
    assert.equal(c.turns, 1);
    assert.equal(c.timed, 1);
    assert.equal(c.durationMs, 120000);
    assert.equal(c.completed, 1);
    assert.equal(c.aborted, 0);
  }
});
