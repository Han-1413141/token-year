import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { join } from 'node:path';

const root = join(import.meta.dirname, '..');
const fixture = JSON.parse(readFileSync(join(root, 'docs/followup-example.json'), 'utf8'));
const marker = 'PrivateFeedbackMustNotEscape';
const python = process.platform === 'win32' ? 'python' : 'python3';
const program = [
  'import sys, json',
  'sys.path.insert(0, "src")',
  'from modelcost_stats.adapters import iter_sessions',
  'from modelcost_stats import followup_evidence as evidence, feature_dictionary, extract_task',
  'from modelcost_stats.research import extend_features',
  'assert not set(evidence.FIELDS) & set(feature_dictionary()["fields"])',
  'assert len(evidence.FIELDS) == 48',
  'def project(raw, mode):',
  '    if mode == "native":',
  '        raw = next(iter_sessions((json.dumps(event) for event in raw), source="codex", user_id="local"))',
  '    base = extract_task(raw or {})',
  '    row = extend_features(raw, base)',
  '    assert len(base) == 600 and all(row[key] == base[key] for key in base)',
  '    if mode == "verdict":',
  '        return [row[k] for k in ("independent_review", "verified_success", "value_billed_review")]',
  '    return {key: row[key] for key in evidence.FIELDS}',
  'result = []',
  'for mode, raw in json.load(sys.stdin):',
  '    try:',
  '        result.append(project(raw, mode))',
  '    except ValueError as error:',
  '        if mode != "bad": raise',
  '        result.append(str(error))',
  'print(json.dumps(result))',
].join('\n');

function project(mode, ...tasks) {
  const { status, stdout, stderr } = spawnSync(python, ['-I', '-B', '-X', 'utf8', '-c', program], {
    input: JSON.stringify(tasks.map(task => [mode, task])),
    encoding: 'utf8', windowsHide: true, cwd: root, timeout: 30000,
  });
  assert.ok(!(stdout + stderr).includes(marker), 'private text must stay out of evidence and errors');
  assert.equal(status, 0, stderr);
  return JSON.parse(stdout);
}

const meta = { source: 'recorded_log', coverage: 'complete', timing: 'followup', missingReason: null };
test('detailed self-checks, unfinished work and absent checks override a verified flag', () => {
  const withValidation = changes => ({ ...fixture, observations: { validation: {
    ...fixture.observations.validation, ...changes,
  } } });
  const none = { ...withValidation({ criteriaExecuted: 0, criteriaPassed: 0, criticalCriteriaPassed: 0 }),
    status: 'failed', acceptancePassed: 0, checks_total: undefined, checks_passed: undefined };
  const results = project('verdict', fixture, { ...fixture, observations: undefined },
    withValidation({ independence: 'self_check' }), { ...fixture, progress: { phase: 'running' } }, none);
  for (const row of results.slice(0, 2)) assert.deepEqual(row, [true, true, 'le1_pass']);
  for (const row of results.slice(2)) assert.deepEqual(row, [null, null, null]);
});

const withFollowup = followup => ({ observations: { followup: { meta, ...followup } } });
const delivery = overrides => ({ delivery: { meta, ...overrides } });

test('first decision, final check, historical status, adoption and later incidents stay separate', () => {
  const [row] = project('task', fixture);
  assert.equal(row.after_attempts, 2);
  assert.equal(row.after_rework_count, 1);
  assert.equal(row.after_revision_count, 2);
  assert.equal(row.after_manual_takeover_count, 1);
  assert.equal(row.after_rollback_count, 0);
  assert.equal(row.after_first_delivery_ms, 720000);
  assert.equal(row.after_first_acceptance, 'failed');
  assert.equal(row.after_acceptance, 'automatic');
  assert.equal(row.after_acceptance_total, 5);
  assert.equal(row.after_acceptance_passed, 5);
  assert.equal(row.after_validation_independence, 'separate_tool');
  assert.equal(row.after_validation_coverage, 1);
  assert.equal(row.after_critical_pass_share, 1);
  assert.equal(row.after_original_accepted, true);
  assert.equal(row.after_original_verified, true);
  assert.equal(row.after_active_reopen, false);
  assert.equal(row.after_history_reopened_count, 0);
  assert.equal(row.after_followup_window, 'd7');
  assert.equal(row.after_followup_status, 'complete');
  assert.equal(row.after_reopened_count, 1);
  assert.equal(row.after_delayed_defect_count, 1);
  assert.equal(row.after_partial_delayed_defect_count, null);
  assert.equal(row.after_adoption, 'edited');
  assert.equal(row.after_post_delivery_rework_ms, 60000);
  assert.equal(row.after_post_delivery_repair_count, 1);
  assert.equal(row.after_post_delivery_rollback_count, 0);
  assert.equal(row.after_post_delivery_handoff, 'mixed');
  assert.equal(row.after_delivery_source, 'human_report');
});

test('absence of feedback, source, delayed events or verification is never success or zero', () => {
  const [legacy, quiet, declared, model, partial, zero] = project('task', null,
    { messages: [{ role: 'assistant', content: '验收通过 ' + marker }], status: 'success' },
    { delivery: { firstAcceptance: 'accepted' }, observations: { validation: { criteriaExecuted: 1 } } },
    delivery({ meta: { ...meta, source: 'local_model' }, adoption: 'as_is' }),
    delivery({ meta: { ...meta, coverage: 'partial' }, postDeliveryRepairCount: 0 }),
    { ...delivery({ firstDeliveryMs: 0, postDeliveryReworkMs: 0, adoption: 'unused' }), events: [] });
  for (const row of [legacy, quiet, declared, model, partial]) {
    assert.ok(Object.values(row).every(value => value === null));
  }
  assert.equal(zero.after_first_delivery_ms, 0);
  assert.equal(zero.after_post_delivery_rework_ms, 0);
  assert.equal(zero.after_adoption, 'unused');
  assert.equal(zero.after_manual_takeover_count, 0);
});

test('zero events, unknown counts and right-censored follow-up use separate denominators', () => {
  const [complete, partial, missing, estimated] = project('task',
    withFollowup({ windowDays: 30, observedDays: 30, status: 'complete', reopenedCount: 0,
      delayedDefectCount: null, meta: { ...meta, missingReason: 'not_recorded' } }),
    withFollowup({ windowDays: 30, observedDays: 6, status: 'right_censored',
      reopenedCount: 2, delayedDefectCount: 0, meta: { ...meta, coverage: 'partial' } }),
    withFollowup({ windowDays: 7, observedDays: 0, status: 'not_observed',
      meta: { ...meta, source: 'unknown', coverage: 'unknown', missingReason: 'not_consented' } }),
    withFollowup({ windowDays: 7, observedDays: 7, status: 'complete',
      meta: { ...meta, source: 'local_model' }, reopenedCount: 0, delayedDefectCount: 0 }));
  assert.equal(complete.after_followup_window, 'd30');
  assert.equal(complete.after_reopened_count, 0);
  assert.equal(complete.after_delayed_defect_count, null);
  assert.equal(partial.after_followup_coverage, 0.2);
  assert.equal(partial.after_reopened_count, null);
  assert.equal(partial.after_delayed_defect_count, null);
  assert.equal(partial.after_partial_reopened_count, 2);
  assert.equal(partial.after_partial_delayed_defect_count, 0);
  assert.equal(missing.after_followup_status, 'not_observed');
  assert.equal(missing.after_followup_coverage, 0);
  assert.equal(missing.after_reopened_count, null);
  assert.equal(missing.after_delayed_defect_count, null);
  assert.equal(estimated.after_reopened_count, null);
  assert.equal(estimated.after_delayed_defect_count, null);
});

test('planned, performed and passed checks have distinct meanings', () => {
  const validation = { ...fixture.observations.validation, criteriaExecuted: 3,
    criteriaPassed: 2, criticalCriteriaPassed: 1 };
  const from = v => ({ acceptanceTotal: 5, acceptancePassed: 2, observations: { validation: v } });
  const [measured, late, missing, none] = project('task', from(validation),
    from({ ...validation, planBasis: 'retrospective' }),
    from({ ...validation, meta: { ...meta, timing: 'before_execution' } }),
    { observations: { validation: { ...validation, criteriaExecuted: 0,
      criteriaPassed: 0, criticalCriteriaPlanned: 0, criticalCriteriaPassed: 0 } } });
  assert.equal(measured.after_validation_coverage, 0.6);
  assert.equal(measured.after_critical_pass_share, 0.5);
  assert.equal(late.after_critical_pass_share, null);
  assert.equal(late.after_validation_coverage, null);
  assert.equal(late.after_criteria_executed, 3);
  assert.equal(missing.after_validation_independence, null);
  assert.equal(missing.after_criteria_executed, null);
  assert.equal(none.after_validation_independence, null);
  assert.equal(none.after_critical_pass_share, null);
  assert.equal(none.after_validation_coverage, 0);
});

test('malformed explicit observations fail closed without repeating their contents', () => {
  const cases = [
    delivery({ firstAcceptance: marker }), delivery({ firstDeliveryMs: false }),
    { ...delivery({ firstDeliveryMs: 100 }), duration_ms: 10 },
    { acceptanceTotal: 2, acceptancePassed: 3 }, { attempts: 0 }, { revisionCount: true },
    { events: [{ kind: marker, count: 1 }] },
    { events: [{ kind: 'rollback', count: 1 }, { kind: 'rollback', count: 2 }] },
    { observations: { validation: { ...fixture.observations.validation, criteriaExecuted: 6 } } },
    { observations: { history: { ...fixture.observations.history, activeReopen: true } } },
    withFollowup({ windowDays: 7, observedDays: 0, status: 'not_observed', reopenedCount: 0 }),
    withFollowup({ windowDays: 7, observedDays: 8, status: 'right_censored' }),
    withFollowup({ windowDays: 7, observedDays: 6, status: 'complete' }),
    withFollowup({ windowDays: 7, observedDays: 7, status: 'complete', delayedDefectCount: -1 }),
  ];
  assert.ok(project('bad', ...cases).every(value => typeof value === 'string' && value.length));
});

// Complete structured events only. No access to a user's real session files.
function native(turns) {
  const timestamp = seconds => new Date(Date.UTC(2026, 5, 1, 0, 0, seconds)).toISOString();
  const rows = [{ type: 'session_meta', timestamp: timestamp(0), payload: { id: marker, model: 'gpt-6.2-sol' } }];
  turns.forEach(({ text, state = 'task_complete', phase = 'final_answer', start, skipCache, late }, i) => {
    const turn_id = 'turn' + i;
    const at = start ?? i * 10;
    const record = (type, delta, payload = {}) => rows.push({ type: 'event_msg', timestamp: timestamp(at + delta),
      payload: { type, turn_id, ...payload } });
    record('task_started', 0);
    record('item_completed', 1, { item: { id: 'u' + i, type: 'UserMessage',
      content: [{ type: 'Text', text }] } });
    if (phase) record('item_completed', 2, { item: { id: 'a' + i, type: 'AgentMessage',
      phase, content: [{ type: 'Text', text: marker }] } });
    const usage = n => ({ input_tokens: 30 * n, output_tokens: 10 * n,
      ...(!skipCache && { cached_input_tokens: 5 * n }) });
    record('token_count', late ? 6 : 3, { info: { total_token_usage: usage(i + 1), last_token_usage: usage(1) } });
    if (state) record(state, 4, { duration_ms: 4000 });
  });
  return rows;
}

test('adjacent final-answer feedback excludes new goals and mixed requests from correction load', () => {
  const turns = ['先做一张表。', '你漏了主表。请再检查。', '另外增加统计。',
    '上次写错了，顺便加一份表格。', '新任务，结果错了。', '是不是我写错了？', 'Could it be wrong?'];
  const [row, silent] = project('native', native(turns.map(text => ({ text }))), native([{ text: '请作答。' }]));
  assert.equal(row.after_final_n, 7);
  assert.equal(row.after_feedback_n, 6);
  assert.equal(row.after_new_goal_n, 1);
  assert.equal(row.after_combined_n, 1);
  assert.equal(row.after_expansion_only_n, 1);
  assert.equal(row.after_correction_only_n, 1);
  assert.equal(row.after_verify_request_n, 1);
  assert.equal(row.after_correction_replied_n, 1);
  assert.equal(row.after_correction_usage_n, 1);
  assert.equal(row.after_correction_net_tokens, 35);
  assert.equal(row.after_first_acceptance, null);
  assert.equal(silent.after_feedback_n, 0);
  assert.equal(silent.after_correction_only_n, null);
  assert.equal(silent.after_adoption, null);
});

test('open, interrupted, overlapping and truncated turns cannot imply a verified repair', () => {
  const first = { text: '请作答。' };
  const correction = { text: '你写错了。' };
  const [aborted, open, overlapping, short, late, noFinal, cut, answer] = project('native',
    native([first, { ...correction, state: 'turn_aborted', phase: null }]),
    native([first, { ...correction, state: null, phase: null }]),
    native([first, { ...correction, start: 2 }]),
    native([first, { ...correction, skipCache: true }]),
    native([first, { ...correction, late: true }]),
    native([{ ...first, phase: 'commentary' }, correction]),
    native([first, { text: '你写错了。' + 'x'.repeat(17000) }]),
    native([first, { text: '<user_question_reply>[{"question":"选哪种？","answer":"你写错了"}]</user_question_reply>' }]));
  assert.equal(aborted.after_correction_aborted_n, 1);
  assert.equal(aborted.after_correction_replied_n, 0);
  assert.equal(open.after_correction_open_n, 1);
  assert.equal(open.after_correction_net_tokens, null);
  assert.equal(short.after_correction_usage_n, 0);
  assert.equal(short.after_correction_net_tokens, null);
  assert.equal(late.after_correction_usage_n, 0);
  assert.equal(late.after_correction_net_tokens, null);
  for (const row of [overlapping, noFinal, cut, answer]) {
    assert.equal(row.after_correction_only_n, null);
    assert.equal(row.after_correction_net_tokens, null);
  }
});
