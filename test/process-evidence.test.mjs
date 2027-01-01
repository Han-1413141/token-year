import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { join } from 'node:path';
import test from 'node:test';

const cwd = join(import.meta.dirname, '../src');
const python = process.platform === 'win32' ? 'python' : 'python3';
const secret = 'SyntheticPrivateMarker';
const start = Date.parse('2026-06-10T12:00:00Z');
const iso = ms => new Date(start + ms).toISOString();
const data = (type, ms, payload) => ({ type, timestamp: iso(ms), payload });
const event = (type, ms, fields = {}) => data('event_msg', ms, { type, turn_id: 'main', ...fields });
const item = (id, type, a, b, fields = {}) => event('item_completed', b, {
  thread_id: secret, started_at_ms: start + a, completed_at_ms: start + b,
  item: { id, type, ...fields },
});
const body = text => ({ content: [{ type: 'Text', text }] });
const command = (id, a, b, exit_code) => item(id, 'CommandExecution', a, b, { exit_code, command: secret });
const usage = (response_id, ms, input_tokens, cached_input_tokens, output_tokens) =>
  data('token_usage_record', ms, {
    turn_id: 'main', response_id, model: 'gpt-6.2-sol', usage: { input_tokens, cached_input_tokens, output_tokens },
  });

function session() {
  return [
    data('session_meta', 0, { id: secret, model: 'gpt-6.2-sol' }),
    event('task_started', 0),
    item('request', 'UserMessage', 0, 50, body('修改代码 ' + secret)),
    item('news', 'AgentMessage', 500, 800, { phase: 'commentary', ...body(secret) }),
    item('answer', 'UserMessage', 900, 920, body(
      '<user_question_reply>[{"question":"是否继续","answer":"是"}]</user_question_reply>')),
    usage('a', 1000, 200, 50, 10),
    command('failure', 1000, 2000, 1),
    command('parallel', 1500, 2500, 0),
    item('async', 'AgentMessage', 2600, 2800, { delivery: 'async', ...body(secret) }),
    item('compact', 'ContextCompaction', 3000, 3500),
    item('steer', 'UserMessage', 3950, 4000, body('另外增加一个用例')),
    item('file', 'FileChange', 4000, 4100, { status: 'completed' }),
    command('new', 4500, 4600, 0),
    usage('b', 5000, 150, 100, 30),
    usage('b', 5000, 150, 100, 30),
    command('second-failure', 6000, 6800, 1),
    command('second-parallel', 6400, 6900, 0),
    item('final', 'AgentMessage', 8000, 9800, { phase: 'final_answer', ...body(secret) }),
    event('task_complete', 10000, { duration_ms: 10000 }),
  ];
}

function run(source, input) {
  const result = spawnSync(python, ['-B', '-I', '-S', '-X', 'utf8', '-c', source], {
    cwd, input: JSON.stringify(input), encoding: 'utf8', windowsHide: true, timeout: 30000,
  });
  assert.equal(result.status, 0, result.stderr);
  assert.ok(!result.stdout.includes(secret), 'private marker escaped');
  return JSON.parse(result.stdout);
}

const analyze = rows => run(`
import json, sys
sys.path.insert(0, '.')
from modelcost_stats import extract_task
from modelcost_stats.adapters import iter_sessions
from modelcost_stats.process_evidence import extract, FIELDS

results = []
for entry in json.load(sys.stdin):
    if isinstance(entry, list):
        lines = (json.dumps(x) for x in entry)
        entry = next(iter_sessions(lines, source='codex', user_id='local'))
    base = extract_task(entry)
    assert len(base) == 600 and not (base.keys() & FIELDS.keys())
    assert extract(None, base) == dict.fromkeys(FIELDS)
    results.append(extract(entry, base))
print(json.dumps(results, allow_nan=False))
`, rows);

test('native session reaches the private prepare-stats.py path with evidence alongside 600 stable keys', () => {
  const row = run(`
import json, runpy, sys, tempfile
from collections import Counter, defaultdict
from pathlib import Path
prepare = runpy.run_path('prepare-stats.py')
rows = json.load(sys.stdin)
with tempfile.TemporaryDirectory() as folder:
    path = Path(folder) / 'synthetic.jsonl'
    path.write_text(''.join(json.dumps(x) + '\\n' for x in rows), encoding='utf-8')
    skipped = Counter()
    result, = prepare['session'](path, 'codex', rows[0]['payload']['id'], 2026, skipped, defaultdict(list))
    assert not skipped
    print(json.dumps(result, allow_nan=False))
`, session());
  assert.equal(row.calls, 2);
  assert.equal(row.midturn_messages, 1);
  assert.equal(row.answered_items, 1);
  assert.equal(row.tool_failures, 2);
  assert.equal(row.verified_success, null);
  assert.deepEqual(Object.fromEntries(Object.entries(row).filter(([key]) => key.startsWith('process_'))), {
    process_steer_timed_turns: 1,
    process_first_steer_elapsed_share_p50: 0.4,
    process_post_steer_tool_starts: 3,
    process_post_steer_noncache_share: 1 / 3,
    process_failed_tool_followup_n: 1,
    process_failed_tool_later_success_n: 1,
    process_failed_tool_same_kind_later_n: 1,
    process_failure_to_next_success_p50_ms: 2000,
    process_progress_timed_turns: 1,
    process_no_progress_completed_turns: 0,
    process_silent_gap_peak_ms: 5200,
    process_silent_gap_p90_ms: 5200,
    process_compact_pair_n: 1,
    process_compact_input_drop_p50_tokens: 50,
    process_compact_followup_cache_hit_share: 2 / 3,
  });
});

test('uncertain clocks, overlapping compactions, replies and conflicting usage cannot create evidence', () => {
  const without = (...ids) => session().filter(x => !ids.includes(x.payload.item?.id));
  const noClock = session();
  for (const x of noClock) delete x.payload.started_at_ms;
  const duplicate = session();
  duplicate.splice(10, 0, item('also', 'ContextCompaction', 3400, 3600));
  const mismatch = session();
  mismatch.splice(15, 0, usage('b', 5000, 155, 100, 30));
  const switched = session();
  for (const { payload } of switched) if (payload.response_id === 'b') payload.model = 'gpt-6.1-sol';
  const empty = session();
  empty.find(x => x.payload.item?.id === 'final').payload.item.content = [];
  const reversed = session();
  reversed[1].timestamp = iso(20000);
  const [missing, open, answerOnly, compact, gap, quiet, modelChange, noFinal, badOrder] = analyze([
    noClock, session().slice(0, -1), without('steer'), duplicate, mismatch, without('news', 'async'),
    switched, empty, reversed,
  ]);
  for (const row of [missing, open, badOrder]) assert.ok(Object.values(row).every(v => v === null));
  assert.equal(answerOnly.process_first_steer_elapsed_share_p50, null);
  assert.equal(answerOnly.process_post_steer_tool_starts, null);
  assert.equal(compact.process_compact_input_drop_p50_tokens, null);
  assert.equal(compact.process_compact_followup_cache_hit_share, null);
  assert.equal(gap.process_post_steer_noncache_share, null);
  assert.equal(gap.process_compact_pair_n, null);
  assert.equal(gap.process_post_steer_tool_starts, 3);
  assert.equal(quiet.process_no_progress_completed_turns, 1);
  assert.equal(quiet.process_silent_gap_peak_ms, 8000);
  assert.equal(modelChange.process_compact_pair_n, null);
  assert.equal(noFinal.process_silent_gap_peak_ms, null);
});

test('bounded explicit tasks use real tool clocks, never row adjacencies or injected native data', () => {
  const tools = [
    { started_at: iso(100), duration_ms: 400, kind: 'terminal', status: 'failed' },
    { started_at: iso(500), duration_ms: 500, kind: 'terminal', status: 'success' },
    { started_at: iso(800), duration_ms: 80, kind: 'file', status: 'success' },
  ];
  const task = { started_at: iso(0), duration_ms: 2000, status: 'failed', tools,
    _codex: { values: { process_steer_timed_turns: 89 } } };
  const [full, uncertain, unbounded, partial, split, different, parallel] = analyze([
    task,
    { ...task, status: 'unknown' },
    { ...task, duration_ms: 800 },
    { ...task, tools: [...tools, { status: 'unknown' }] },
    { ...task, tools: tools.map((tool, i) => ({ ...tool, turn_id: i })) },
    { ...task, tools: tools.map(tool => ({ ...tool, kind: 'other' })) },
    { ...task, tools: tools.slice(0, 2) },
  ]);
  assert.equal(full.process_steer_timed_turns, null);
  assert.equal(full.process_failed_tool_followup_n, 1);
  assert.equal(full.process_failed_tool_later_success_n, 1);
  assert.equal(full.process_failed_tool_same_kind_later_n, 0);
  assert.equal(full.process_failure_to_next_success_p50_ms, 300);
  assert.equal(different.process_failed_tool_same_kind_later_n, null);
  assert.equal(different.process_failed_tool_later_success_n, 1);
  assert.equal(parallel.process_failed_tool_later_success_n, 0);
  assert.equal(parallel.process_failure_to_next_success_p50_ms, null);
  for (const row of [uncertain, unbounded, partial, split]) assert.ok(Object.values(row).every(v => v === null));
});
