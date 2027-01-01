import { test } from 'node:test';
import assert from 'node:assert/strict';
import { execution } from '../src/execution.mjs';

const base = +new Date('2026-05-01T10:00:00');
const at = n => new Date(base + n).toISOString();
const context = (i, turn_id, model = 'gpt-5.5') => ['turn_context', { turn_id, model }, at(i)];
const message = (i, type, turn_id, extra) => ['event_msg', { type, turn_id, ...extra }, at(i)];
const tool = (i, type, call_id, extra) => ['response_item', { type, call_id, ...extra }, at(i)];
const call = (i, response_id, turn_id, extra) => ['token_usage_record', { response_id, turn_id, ...extra }, at(i)];

function collect(events, asOf) {
  const x = execution(2026, asOf);
  for (const [kind, p, stamp, session = 's', child = false, active] of events)
    x.event(kind, p, stamp, session, child, +child, active);
  const out = x.finish();
  assert.strictEqual(x.finish(), out);
  return out;
}

test('archived duplicate IDs, out-of-order contexts, results and retry counters', () => {
  const events = [
    message(0, 'task_started', 'a'), context(1, 'a'), call(2, 'x', 'a', { retry_count: 2 }),
    tool(3, 'function_call', 'code', { response_id: 'x', status: 'completed' }),
    message(4, 'exec_command_end', undefined, { call_id: 'code', exit_code: 1 }),
    message(5, 'response_retry', 'a', { response_id: 'x' }),
    message(6, 'tool_call_end', 'a', { call_id: 'unmatched', success: false }),
    message(7, 'turn_aborted', 'a'), message(8, 'task_complete', 'a', { duration_ms: 40 }),
    context(10, 'b', 'gpt-5.4'), message(11, 'turn_complete', 'b', { duration_ms: 10 }),
    context(12, 'c', 'gpt-5.4'), message(14, 'turn_aborted', 'c'),
    message(15, 'turn_complete', 'ghost', { duration_ms: 8000 }),
  ];
  const result = collect(events);
  assert.deepEqual(collect([...events, ...events].reverse()), result);
  assert.deepEqual(result.total, {
    turns: 3, mainTurns: 3, childTurns: 0, completed: 2, aborted: 1, timed: 2,
    durationMs: 50, medianMs: 25, meanMs: 25, comparableTurns: 2, modelSwitches: 1,
    modelCalls: 1, toolCalls: 1, toolResults: 1, toolFailures: 1, retries: 2,
  });
  assert.equal(result.models[0].model, 'gpt-5.4');
  assert.equal(result.models[0].toolCalls, null);
  assert.equal(result.models[0].modelSwitches, 1);
  assert.equal(result.models[1].toolFailures, 1);
  assert.equal(result.models[1].retries, 2);
});

test('same IDs are independent across threads and roles, switches never cross streams', () => {
  const events = [];
  for (const [session, child, model] of [['s', true, 'gpt-5.5'], ['s', false, 'gpt-5.4'], ['t', false, 'gpt-5.5']]) {
    events.push([...context(1, 't', model), session, child], [...call(2, 'r'), session, child, 't'],
      [...tool(3, 'function_call', 'c'), session, child, 't'],
      [...message(4, 'exec_command_end', undefined, { call_id: 'c', exit_code: 0 }), session, child, 'wrong']);
  }
  const { total, models } = collect(events);
  assert.equal(total.mainTurns, 2);
  assert.equal(total.childTurns, 1);
  assert.equal(total.modelCalls, 3);
  assert.equal(total.toolCalls, 3);
  assert.equal(total.modelSwitches, null);
  assert.equal(total.toolFailures, 0);
  assert.equal(models.length, 2);
  assert.equal(models[0].childTurns, 1);
  assert.equal(models[0].toolCalls, 2);
});

test('missing signals are unknown, structured zero remains zero, ignore free text', () => {
  const events = [context(1, 'a'), tool(2, 'function_call', 'c', { turn_id: 'a', status: 'completed' }),
    tool(3, 'function_call_output', 'c', { output: 'exit code 1, failed, retry' }),
    message(4, 'token_count', 'a'), tool(5, 'function_call', null, { turn_id: 'a' })];
  const { total } = collect(events);
  for (const key of ['completed', 'aborted', 'retries', 'meanMs', 'modelCalls', 'toolFailures'])
    assert.equal(total[key], null, key);
  assert.equal(total.toolCalls, 1);
  assert.equal(total.toolResults, 0);
  const observed = collect([...events, call(5, 'r', 'a', { retry: false }),
    message(6, 'task_complete', 'a', { duration_ms: 0 }),
    tool(7, 'function_call_output', 'c', { is_error: false })]).total;
  assert.equal(observed.retries, 0);
  assert.equal(observed.toolFailures, 0);
  assert.equal(observed.aborted, 0);
  assert.equal(observed.meanMs, 0);
  assert.equal(observed.timed, 1);
});

test('filter local dates and suppress conflicting, private and raw fields', () => {
  const events = [
    context(1, 'private-turn', 'gpt-5.4'), context(2, 'private-turn', 'gpt-5.5'),
    context(3, 'a', 'C:/private-name'), context(4, 'b', 'gpt-6.2-sol'),
    tool(5, 'custom_tool_call', 'private-call', { turn_id: 'b', input: 'private-input' }),
    message(6, 'patch_apply_end', 'b', { call_id: 'private-call', success: false, stdout: 'private-body' }),
    ['turn_context', { turn_id: 'next' }, '2026-05-02T00:00:00'],
    ['turn_context', { turn_id: 'last' }, '2025-12-31T23:59:59'],
    ['turn_context', { turn_id: 'bad' }, 'invalid'], context(7, undefined),
  ].map(row => [...row, 'private-session']);
  const result = collect(events, '2026-05-01');
  assert.equal(result.total.turns, 3);
  assert.equal(result.models[0].model, null);
  assert.equal(result.models[1].toolFailures, 1);
  assert.equal(result.total.modelSwitches, null);
  assert.doesNotMatch(JSON.stringify(result), /private|accepted|success|path|session|_id/);
});

test('ambiguous links and simultaneous starts do not manufacture rankings', () => {
  const events = [context(1, 'a'), context(1, 'b', 'gpt-5.4'), context(2, 'c'),
    call(3, 'x', 'a'), call(4, 'x', 'b'), tool(5, 'function_call', 'tool', { turn_id: 'a' }),
    tool(6, 'function_call', 'tool', { turn_id: 'b' })];
  const result = collect(events);
  assert.deepEqual(result, collect(events.reverse()));
  assert.equal(result.total.comparableTurns, 0);
  assert.equal(result.total.toolCalls, 1);
  assert.equal(result.models.find(x => x.model === null).modelCalls, 1);
  assert.equal(result.models.find(x => x.model === null).toolCalls, 1);
});

test('only explicit retry evidence counts and a partial set of false flags is inconclusive', () => {
  const events = [context(1, 'a'), call(2, 'r1', 'a', { retry: false }), call(3, 'r2', 'a')];
  assert.equal(collect(events).total.retries, null);
  const repeated = [
    ...events,
    message(4, 'response_retry', 'a', { response_id: 'r2', retry_id: 'e1' }),
    message(5, 'response_retry', 'a', { response_id: 'r2', retry_id: 'e1' }),
    message(6, 'response_retry', 'a', { response_id: 'r2', retry_id: 'e2' }),
    call(7, 'r2', 'a', { retry_count: 2 }),
  ];
  assert.equal(collect(repeated).total.retries, 2);
  assert.deepEqual(collect(repeated), collect(repeated.reverse()));
});

test('a known response can own a tool without creating an inferred turn', () => {
  const events = [
    message(3, 'mcp_tool_call_end', undefined, { call_id: 'c', result: { Ok: { isError: true } } }),
    tool(2, 'function_call', 'c', { response_id: 'r' }),
    call(1, 'r', undefined, { model: 'GPT-5.5' }),
  ];
  const result = collect(events);
  assert.equal(result.total.turns, 0);
  assert.equal(result.models.length, 1);
  assert.equal(result.models[0].model, 'gpt-5.5');
  assert.equal(result.models[0].toolFailures, 1);
});

test('explicit turn wins over file-local hints for a repeated call regardless of read order', () => {
  const events = [context(1, 'a'), context(2, 'b', 'gpt-5.4'),
    [...tool(3, 'custom_tool_call', 'c'), 's', false, 'b'],
    tool(4, 'custom_tool_call', 'c', { turn_id: 'a' }),
    message(5, 'tool_call_end', undefined, { call_id: 'c', status: 'failed' })];
  const result = collect(events);
  assert.deepEqual(result, collect(events.reverse()));
  assert.equal(result.models.find(row => row.model === 'gpt-5.5').toolFailures, 1);
});
