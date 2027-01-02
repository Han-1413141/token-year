import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { join } from 'node:path';
import test from 'node:test';
import { validBrief } from '../public/brief-privacy.js';

const python = process.platform === 'win32' ? 'python' : 'python3';
const marker = 'Synthetic_内测项目_123456';
const user = { role: 'user', content: '请整理材料。' + marker };
const reply = { role: 'assistant', content: marker };
const call = { model: marker, input_tokens: 100000, cache_read_tokens: 97000, cache_write_tokens: 2000, output_tokens: 19000 };
const task = { messages: [user, reply], calls: [call] };

function sections(...jobs) {
  const result = spawnSync(python, ['-I', '-B', '-S', '-X', 'utf8', '-c', [
    'import sys, json',
    'sys.path.insert(0, "src")',
    'from modelcost_stats.activity_story import activity_sections',
    'from modelcost_stats.adapters import iter_sessions',
    'from modelcost_stats.research import extract_research_task, research_dictionary',
    'def project(job):',
    '    row = job',
    '    if type(job) is dict and ("raw" in job or "native" in job):',
    '        raw = job.get("raw")',
    '        if "native" in job:',
    '            raw = next(iter_sessions(map(json.dumps, job["native"]), source="codex", user_id="local"))',
    '        row = extract_research_task(raw)',
    '        assert len(row) == 789',
    '        row.update(job.get("override", {}))',
    '    before = row.copy() if type(row) is dict else row',
    '    out = activity_sections(row)',
    '    assert type(out) is tuple and len(out) == 2 and row == before',
    '    return out',
    'keys = [k for k in research_dictionary()["fields"] if not k.startswith("value_goal_")]',
    'for v in (None, True, False, 1.5, -1, 10**50, float("nan"), float("inf"), [], {}, "bogus"):',
    '    assert activity_sections(dict.fromkeys(keys, v)) == ("", "")',
    'print(json.dumps([project(job) for job in json.load(sys.stdin)], ensure_ascii=False))',
  ].join('\n')], { cwd: join(import.meta.dirname, '..'), input: JSON.stringify(jobs),
    encoding: 'utf8', windowsHide: true, timeout: 30000 });
  assert.ok(!(result.stdout + result.stderr).includes(marker));
  assert.equal(result.status, 0, result.stderr || String(result.error));
  const rows = JSON.parse(result.stdout);
  for (const [processText, usage] of rows) {
    const text = processText + usage;
    assert.ok(text.length <= 75, text);
    assert.doesNotMatch(text, /内测项目|成功|验收|完成|返工|节省|费用|支出|积分|账单|并行|重叠/);
    for (const part of [processText, usage, text]) {
      if (!part) continue;
      assert.match(part, /^[\u4e00-\u9fff，。]+。$/u);
      assert.ok(validBrief(part), part);
    }
  }
  return rows;
}

test('回合边界要求同一记录闭合计数一致，末次回复形态在扫描受限时不用', () => {
  const result = spawnSync(python, ['-I', '-B', '-S', '-X', 'utf8', '-c', [
    'import sys',
    'sys.path.insert(0, "src")',
    'from modelcost_stats.activity_story import turn_note',
    'from modelcost_stats.narrative import _last_format',
    'f=dict(turns_started=3, turns_completed=1, turns_aborted=1, turns_open=1, turns_resumed=1, context_compactions=1)',
    'print(turn_note(f, ""))',
    'assert not turn_note(dict(f, turns_started=4), "")',
    'assert not turn_note(dict(f, turns_open=True), "")',
    'assert "恢复" not in turn_note(dict(f, turns_resumed=5), "")',
    'assert "恢复" not in turn_note(f, "中断后恢复")',
    'g=dict(dialogue_scan_limited=False, dialogue_assistant_messages=1, dialogue_output_shape="table")',
    'print(_last_format(g))',
    'assert not _last_format(dict(g, dialogue_scan_limited=True))',
    'assert not _last_format(dict(g, dialogue_output_shape="PrivatePrinter"))',
  ].join('\n')], { cwd: join(import.meta.dirname, '..'), encoding: 'utf8', windowsHide: true, timeout: 30000 });
  assert.equal(result.status, 0, result.stderr);
  assert.match(result.stdout, /未见结束或中止标记.*中断后恢复.*上下文压缩/);
  assert.match(result.stdout, /最后一条助手消息含有表格/);
  assert.doesNotMatch(result.stdout, /PrivatePrinter|验收|通过/);
});

test('仅叙述已记录操作和净用量，保留缓存写入，不把工具结果或账单写入分档', () => {
  const tools = ['file', 'terminal'].map(kind => ({ kind, status: 'success', path: marker, output: marker }));
  const raw = { ...task, tools, task_id: marker, cost_usd: 999.999 };
  const [normal, varied, unknown] = sections({ raw },
    { raw, override: { tool_failures: 2, task_cost_usd: 0, model_label: marker, std_credits: 123 } },
    { raw: { ...raw, tools: [...tools, { kind: 'other' }] } });
  assert.deepEqual(normal, varied);
  assert.match(normal[0], /用户消息数较少，工具调用量较低，涉及多类工具/);
  assert.match(normal[1], /调用净用量中等，缓存读取占输入的比例较高/);
  assert.doesNotMatch(unknown[0], /多类/);
});

test('消息数、工具调用量、净用量和缓存比例沿用公开分箱的右闭边界', () => {
  const cases = [[3, 8, 20000, 2500], [4, 9, 20001, 2501], [8, 50, 100000, 7500], [9, 51, 100001, 7501]];
  const rows = sections(...cases.map(([users, tools, net, cached]) => ({ raw: {
    messages: [...Array(users).fill(user), reply], tools: Array(tools).fill({ kind: 'file' }),
    calls: [{ model: marker, input_tokens: 10000, cache_read_tokens: cached, output_tokens: net - 10000 + cached }],
  } })));
  assert.match(rows[0][0], /用户消息数较少，工具调用量较低。/);
  assert.match(rows[0][1], /净用量较低，缓存读取占输入的比例较低。/);
  assert.match(rows[1][0], /用户消息数中等，工具调用量中等。/);
  assert.match(rows[1][1], /净用量中等，缓存读取占输入的比例中等。/);
  assert.deepEqual(rows[1], rows[2]);
  assert.match(rows[3][0], /用户消息数较多，工具调用量较高。/);
  assert.match(rows[3][1], /净用量较高，缓存读取占输入的比例较高。/);
});

test('无交互和结算记录留空，明确空工具数组与缺失不同，截断不支持低档结论', () => {
  const [absent, zero, cut, high, ...empty] = sections(
    { raw: task }, { raw: { ...task, tools: [] } },
    ...[1, 9].map(n => ({ raw: { messages: [...Array(n).fill(user), { ...reply, content: '甲'.repeat(9000) }] } })),
    null, [], {}, { value_goal_cny: 'full_once_accepted_gt5', after_attempts: 1, outcome: 'success' },
    { raw: task, override: { value_goal_usd: 'model_retry_other_le5' } },
    { raw: { messages: [user], tools: [] } }, { raw: { messages: [reply], calls: [call] } },
    { raw: { calls: [call], tools: [{ kind: 'file' }] } },
    { raw: task, override: { turns_started: 1, turns_user_led: 0 } });
  assert.doesNotMatch(absent[0], /工具/);
  assert.match(zero[0], /未见工具调用/);
  assert.deepEqual(cut, ['', '']);
  assert.match(high[0], /已扫描部分.*较多用户消息/);
  for (const row of empty) assert.deepEqual(row, ['', '']);
});

// 构造完整的原生回合，所有数据只通过标准输入传递。
function native(...turns) {
  const stamp = s => new Date(Date.UTC(2026, 5, 1, 0, 0, s)).toISOString();
  const rows = [{ type: 'session_meta', timestamp: stamp(0), payload: { id: marker, model: 'gpt-6.2-sol' } }];
  const usage = n => ({ input_tokens: 30000 * n, output_tokens: 5000 * n, cached_input_tokens: 22500 * n });
  turns.forEach(({ text, open, late }, i) => {
    const event = (delta, type, payload = {}) => rows.push({ type: 'event_msg', timestamp: stamp(i * 10 + delta),
      payload: { type, turn_id: 't' + i, ...payload } });
    event(0, 'task_started');
    event(1, 'item_completed', { item: { type: 'UserMessage', content: [{ type: 'Text', text }] } });
    if (!open) event(2, 'item_completed', { item: { type: 'AgentMessage', phase: 'final_answer',
      content: [{ type: 'Text', text: marker }] } });
    event(late ? 5 : 3, 'token_count', { info: { total_token_usage: usage(i + 1), last_token_usage: usage(1) } });
    if (!open) event(4, 'task_complete', { duration_ms: 4000 });
  });
  return rows;
}

test('原生回合与消息分开，纠错回合的用量覆盖区分全、部分、无可核及缺失', () => {
  const start = { text: '请生成表格。' }, fix = { text: '你写错了。' };
  const complete = native(start, fix);
  const [full, some, none, missing, mixed, gap] = sections(
    { native: complete, override: { dialogue_scan_limited: true } },
    { native: native(start, fix, { ...fix, late: true }), override: { tool_calls: 55, tool_kind_variety: 5 } },
    { native: native(start, { ...fix, late: true }) },
    { native: complete, override: { after_correction_usage_n: null } },
    { native: native(start, { text: '上次写错了，顺便加一份表格。' }) },
    { native: native(start, { ...fix, open: true }) });
  assert.match(full[0], /含用户指令的主回合数较少/);
  assert.match(full[1], /主线程净用量中等.*以纠错开场且未加项.*均有可核/);
  assert.match(some[1], /只有部分能核对/);
  assert.match(none[1], /缺少可核净用量/);
  assert.equal(mixed[1], missing[1]);
  assert.doesNotMatch(missing[1], /纠错/);
  assert.match(gap[1], /用量可能不全.*缺少可核/);
  assert.doesNotMatch(gap[1], /较低|中等|较高/);
});

test('纠错计数与开场、闭合状态或总用量矛盾时不写可核结论', () => {
  const source = native({ text: '请生成表格。' }, { text: '你写错了。' });
  const rows = sections(...[{ after_feedback_n: 0 }, { after_correction_usage_n: 2 },
    { after_correction_open_n: 1 }, { after_correction_net_tokens: 25001 },
    { after_correction_net_tokens: null }, { after_correction_usage_n: 0 }].map(override => ({ native: source, override })));
  for (const [, usage] of rows) {
    assert.match(usage, /主线程净用量中等/);
    assert.doesNotMatch(usage, /纠错/);
  }
});

test('布尔、伪造数值、矛盾分母和覆盖缺口不产生貌似可信的结论', () => {
  const source = native({ text: '请生成表格。' }, { text: '你写错了。' });
  const [invalid, mismatched, bad, ...partial] = sections(
    { raw: task, override: { tool_calls: true, coverage_cache_read: true, tool_kind_variety: marker } },
    { raw: task, override: { tool_calls: 1, tool_kind_variety: 2, cache_hit_share: 1.1, coverage_output: .5 } },
    { native: source, override: { after_correction_usage_n: 2, turns_user_led: 3 } },
    ...[{ usage_gap_reported: 0 }, { coverage_input: .5 }, { cache_read_tokens: 200000 },
      { turn_usage_coverage: .5 }, { usage_discontinuities: 1 }, { turns_open: 1 }, { calls: 1 }].map(values => ({
      native: source, override: { ...values, after_feedback_n: 0 },
    })));
  assert.doesNotMatch(invalid[0], /工具/);
  assert.doesNotMatch(mismatched[0], /多类/);
  assert.deepEqual(bad, ['', '']);
  for (const [, usage] of [invalid, mismatched, ...partial]) assert.equal(usage, '');
});
