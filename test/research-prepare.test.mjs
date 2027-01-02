import test from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { zstdCompressSync } from 'node:zlib';
import { dirname, join } from 'node:path';
import { ResearchSchema } from '../public/research-schema.js';

const timestamp = '2026-06-12T10:00:00Z';
const secret = 'NeverExportMe';
const text = '请修改 Python 代码并添加测试 ' + secret;
const model = 'gpt-6.2-sol';
const usage = { input_tokens: 75, output_tokens: 15, cached_input_tokens: 8 };
const script = join(import.meta.dirname, '../scripts/prepare-stats.mjs');
const python = process.platform === 'win32' ? 'python' : 'python3';
const column = (group, name) => group.columns[ResearchSchema.fields.findIndex(f => f.key === name)];
const bin = (group, name, label) => {
  const field = ResearchSchema.fields.find(f => f.key === name);
  assert.ok(field?.bins.includes(label), name + ' / ' + label);
  return column(group, name)[field.bins.indexOf(label)];
};
const repeat = (n, make) => Array.from({ length: n }, (_, i) => make(i));
const task = i => ({
  user_id: secret, task_id: secret + i, started_at: timestamp,
  messages: [{ role: 'user', content: text }], calls: [{ model, ...usage }],
});
function fixture(t) {
  const home = mkdtempSync(join(import.meta.dirname, secret + '-'));
  t.after(() => rmSync(home, { recursive: true, force: true }));
  const out = join(home, 'summary.json');
  function put(name, rows) {
    const path = join(home, name);
    mkdirSync(dirname(path), { recursive: true });
    writeFileSync(path, rows.map(row => typeof row === 'string' ? row : JSON.stringify(row)).join('\n'));
    return path;
  }
  function run(...args) {
    const { stdout, stderr, status } = spawnSync(process.execPath, [script, '--out', out, ...args], {
      encoding: 'utf8', timeout: 30000, cwd: home, windowsHide: true,
      env: { ...process.env, HOME: home, USERPROFILE: home, CODEX_HOME: join(home, '.codex') },
    });
    assert.notEqual(status, null);
    assert.ok(!(stdout + stderr).includes(secret), 'console must not echo user data');
    return { stdout, stderr, status };
  }
  function success(...args) {
    const { stdout, stderr, status } = run(...args);
    assert.equal(status, 0, stdout + stderr);
    assert.match(stdout, /https:\/\/year\.modelcost-ai\.com\/research\//);
    const bytes = readFileSync(out);
    assert.ok(bytes.length <= ResearchSchema.limit);
    assert.ok(!bytes.includes(secret));
    const data = JSON.parse(bytes);
    assert.equal(ResearchSchema.valid(data), true);
    assert.equal(data.version, 2);
    for (const group of data.groups) assert.equal(group.columns.length, ResearchSchema.fields.length);
    return { stdout, groups: data.groups, basis: data.basis };
  }
  return { home, out, put, run, success };
}

const codex = (id, meta = {}) => [
  { type: 'session_meta', timestamp, payload: { id: secret + id, model, ...meta } },
  { type: 'event_msg', timestamp, payload: { type: 'user_message', message: text } },
  { type: 'token_usage_record', timestamp, payload: { response_id: 'response-' + id, model, usage } },
];
const claude = id => [
  { type: 'user', timestamp, sessionId: secret + id, message: { content: text } },
  { type: 'assistant', timestamp, sessionId: secret + id,
    message: { id: 'reply-' + id, content: secret, model: 'claude-sonnet-4-5', usage, cost_usd: 10 } },
];

test('explicit scan keeps only year-bound root sessions and counts identical archive copies once', t => {
  const { home, put, success } = fixture(t);
  const log = (name, rows) => put('.codex/sessions/2026/06/' + name + '.jsonl', rows);
  const archive = (name, rows) => put('.codex/archived_sessions/' + name + '.jsonl', rows);
  const conversation = (name, rows) => put('.claude/projects/project/' + name + '.jsonl', rows);
  for (let i = 0; i < 12; i++) {
    const rows = codex(i);
    log(i, [...rows, rows.at(-1)]);
    conversation(i, claude(i));
  }
  archive(0, [...codex(0), codex(0).at(-1)]);
  archive('conflict', codex(20, { source: 'relay' }));
  log('conflict', codex(20));
  log('subagent', codex(21, { source: { subagent: { thread_spawn: {} } } }));
  log('fork', codex(22, { forked_from_id: secret }));
  log('scheduled', codex(23, { automation_id: secret }));
  log('relay', [...codex(24), { type: 'event_msg', timestamp, payload: {
    type: 'user_message', message: text, source: { forwardedBy: secret },
  } }]);
  log('wrong-year', codex(25).map(row => ({ ...row, timestamp: '2025-08-01T10:00:00Z' })));
  log('cross-year', [...codex(26), { type: 'event_msg', timestamp: '2027-01-12T10:00:00Z', payload: {} }]);
  log('broken', [...codex(27), '{' + secret]);
  log('missing-id', codex(28).slice(1));
  conversation('branch', claude(29).map(row => ({ ...row, isSidechain: true })));
  conversation('subagents/nested', claude(30));
  conversation('relay', [{ ...claude(31)[0], message: { content: '[Forwarded] ' + secret } }]);
  const { stdout, groups } = success('--year', '2026', '--home', home);
  assert.match(stdout, /纳入 24 条，跳过 14 项/);
  assert.match(stdout, /副本冲突 2/);
  assert.match(stdout, /重复副本 1/);
  assert.equal(groups.length, 2);
  assert.deepEqual(groups.map(g => g.model).sort(), ['claude', 'gpt']);
  for (const group of groups) {
    assert.equal(group.tasks, 10);
    assert.equal(column(group, 'calls')[1], 10);
    assert.deepEqual(column(group, 'task_cost_usd'), []);
    assert.deepEqual(column(group, 'independent_review'), []);
    assert.deepEqual(column(group, 'verified_success'), []);
    assert.deepEqual(column(group, 'after_adoption'), []);
    assert.deepEqual(column(group, 'value_retry_review'), []);
    assert.deepEqual(column(group, 'value_goal_assessment'), []);
  }
});

test('same-family versions retain switch counts without exposing raw model labels', t => {
  const { put, success } = fixture(t);
  const path = put('versions.jsonl', repeat(10, i => ({
    ...task(i), calls: [{ model: 'gpt-6.1-sol', ...usage }, { model: 'gpt-6.2-sol', ...usage }],
  })));
  const { groups: [group] } = success('--source', 'tasks', '--input', path);
  assert.equal(group.model, 'gpt');
  assert.equal(column(group, 'known_models')[2], 10);
  assert.equal(column(group, 'call_model_switch_count')[1], 10);
  assert.ok(!JSON.stringify(group).includes('gpt-6.'));
});

test('task import is isolated, filters dates, preserves reported outcomes and refuses overwrite', t => {
  const { out, put, run, success } = fixture(t);
  for (let i = 0; i < 10; i++) put('.codex/sessions/' + i + '.jsonl', codex(i));
  const tasks = repeat(14, i => ({ ...task(i), evaluation: 'tests', verified: true, status: 'success' }));
  const path = put('tasks.jsonl', [...tasks, task(1), { ...task(91), started_at: '2025-01-15T00:00:00Z' },
    { ...task(90), started_at: undefined }]);
  const args = ['--source', 'tasks', '--input', path, '--year', '2026'];
  const { stdout, groups } = success(...args);
  assert.match(stdout, /纳入 14 条，跳过 3 项/);
  assert.equal(groups.length, 1);
  assert.equal(groups[0].model, 'gpt');
  assert.equal(groups[0].tasks, 10);
  assert.deepEqual(column(groups[0], 'verified_success'), [0, 10]);
  const before = readFileSync(out);
  assert.notEqual(run(...args).status, 0);
  assert.deepEqual(readFileSync(out), before);
});

test('feature import accepts genuine 600-field rows and removes aliases before aggregation', t => {
  const { put, success, run, out } = fixture(t);
  const command = 'import json,sys;sys.path.insert(0,"src");from modelcost_stats import extract_task;' +
    'print(json.dumps(extract_task(json.load(sys.stdin))))';
  const result = spawnSync(python, ['-B', '-I', '-S', '-X', 'utf8', '-c', command], {
    encoding: 'utf8', cwd: join(import.meta.dirname, '..'), input: JSON.stringify(task(1)), windowsHide: true,
  });
  assert.equal(result.status, 0);
  const row = { ...JSON.parse(result.stdout), model_label: secret };
  assert.equal(Object.keys(row).length, ResearchSchema.baseCount);
  const rows = repeat(10, () => row);
  const bad = put('wrong.jsonl', [...rows, { ...row, user_id: secret }]);
  const duplicate = put('duplicate.jsonl', [...rows, '{"calls":9,' + JSON.stringify(row).slice(1)]);
  for (const path of [bad, duplicate]) {
    assert.notEqual(run('--features', path).status, 0);
    assert.equal(existsSync(out), false);
  }
  const { groups } = success('--features', put('features.jsonl', rows));
  assert.equal(groups[0].model, 'gpt');
  assert.equal(groups[0].tasks, 10);
  for (const name of ['process_failed_tool_followup_n', 'after_adoption', 'value_goal_assessment'])
    assert.deepEqual(column(groups[0], name), []);
});

test('task evidence joins tool events and review outcomes inside a task, and keeps supporting narrative separate', t => {
  const { put, success } = fixture(t);
  const rows = repeat(10, i => ({
    ...task(i), status: 'success', evaluation: 'tests', verified: true, duration_ms: 5000,
    delivery: {
      meta: { source: 'human_report', coverage: 'complete', timing: 'after_execution' },
      adoption: 'edited', firstDeliveryMs: 3000, postDeliveryRollbackCount: 0,
    },
    calls: [{ model, ...usage, retry: false }, { model, ...usage, retry: true }],
    tools: [
      { kind: 'terminal', started_at: timestamp, duration_ms: 200, status: 'failed' },
      { kind: 'terminal', started_at: '2026-06-12T10:00:01Z', duration_ms: 200, status: 'success' },
    ],
  }));
  const { basis, groups: [group] } = success('--source', 'tasks', '--input', put('retry.jsonl', rows));
  assert.equal(basis, 'tasks');
  assert.equal(column(group, 'process_failed_tool_later_success_n')[1], 10);
  assert.equal(bin(group, 'value_retry_review', 'retry_pass'), 10);
  assert.equal(bin(group, 'value_tool_failure_review', 'failure_pass'), 10);
  assert.equal(bin(group, 'after_adoption', 'edited'), 10);
  assert.equal(column(group, 'after_post_delivery_rollback_count')[0], 10);
  assert.deepEqual(column(group, 'after_post_delivery_repair_count'), []);
});

test('settlement goals stay separate from task logs and cannot create call or payment telemetry', t => {
  const { out, put, run, success } = fixture(t);
  // Locally fabricated rows exercise the declared real-record branch. No API or real bills are used.
  const settlement = { synthetic: false, modelFamily: 'gpt', currency: 'CNY', status: 'accepted',
    netMinor: 1234567, costCoverage: 'total_execution', billing: 'api', allocation: 'direct' };
  const goal = { category: 'coding', mode: 'agent', status: 'success', attempts: 2, settlement,
    acceptance: 'human', acceptanceTotal: 1, acceptancePassed: 1, observations: {} };
  const goals = repeat(10, () => goal);
  const args = ['--source', 'tasks', '--input'];
  for (const last of [task(99), { ...goal, calls: task(99).calls },
    { ...goal, attempts: 0 }, { ...goal, status: 'failed' },
    { ...goal, settlement: { ...settlement, allocation: 'equal' } },
    { ...goal, settlement: { ...settlement, netMinor: false } },
    { ...goal, settlement: { ...settlement, synthetic: true } },
    { ...goal, settlement: { ...settlement, modelFamily: secret } }]) {
    const path = put('mixed.jsonl', [...goals, last]);
    assert.notEqual(run(...args, path).status, 0);
    assert.equal(existsSync(out), false);
  }
  const path = put('goals.jsonl', goals);
  assert.notEqual(run(...args, path, '--year', '2026').status, 0);
  assert.equal(existsSync(out), false);
  const { basis, groups: [group] } = success(...args, path);
  assert.equal(basis, 'settlement');
  assert.deepEqual(column(group, 'category'), []);
  assert.deepEqual(column(group, 'category_origin'), []);
  assert.equal(bin(group, 'value_goal_cny', 'full_retry_accepted_gt5'), 10);
  assert.equal(bin(group, 'value_goal_assessment', 'retry_reported_pass'), 10);
  for (const name of ['value_goal_usd', 'value_goal_eur', 'value_goal_followup', 'verified_success',
    'calls', 'tool_calls', 'task_cost_usd', 'total_tokens', 'value_retry_review'])
    assert.deepEqual(column(group, name), [], name);
  assert.doesNotMatch(readFileSync(out, 'utf8'), /1234567|netMinor|modelFamily/);
});

test('local code preserves public APIs and structure, without private symbols or fabricated editing', t => {
  const { out, put, run, success } = fixture(t);
  const rows = repeat(10, i => ({
    ...task(i), taskKind: 'bugfix',
    code: { language: 'javascript', text: `async function ${secret} (input) {
  if (input) return await Promise.all([JSON.parse(input)]);
}` },
  }));
  const args = ['--source', 'tasks', '--input'];
  const forgery = put('edits.jsonl', rows.map(r => ({ ...r, _edits: [r.code] })));
  assert.notEqual(run(...args, forgery).status, 0);
  const { groups: [group] } = success(...args, put('snippets.jsonl', rows));
  assert.equal(bin(group, 'task_kind_declared', 'bugfix'), 10);
  assert.equal(bin(group, 'code_api_concurrency_top', 'Promise.all'), 10);
  assert.equal(bin(group, 'code_api_conversion_top', 'JSON.parse'), 10);
  assert.ok(column(group, 'logic_async_function_n').some(Boolean));
  assert.deepEqual(column(group, 'logic_edit_functions'), []);
  const raw = readFileSync(out, 'utf8');
  assert.doesNotMatch(raw, /NeverExportMe|function|input/);
  const { groups, briefs } = JSON.parse(raw);
  assert.doesNotMatch(JSON.stringify(groups), /JSON\.parse|Promise\.all/);
  assert.equal(briefs.length, 10);
  assert.match(briefs[0].text, /JSON\.parse|Promise\.all/);
});

test('no automatic scans from invalid flags, no shareable file below threshold, no private model fallback', t => {
  const { home, out, put, run, success } = fixture(t);
  const path = put('tasks.jsonl', repeat(9, task));
  for (const args of [[], ['--home', home], ['--features', path, '--home', home],
    ['--year', '2026', '--features', path], ['--input', path], ['--source', 'tasks'],
    ['--year', '2026', '--year', '2027'], ['--year', '2026', '--source', 'tasks', '--home', home, '--input', path]]) {
    assert.notEqual(run(...args).status, 0);
    assert.equal(existsSync(out), false);
  }
  const args = ['--source', 'tasks', '--input', path];
  assert.match(run(...args).stderr, /不足 10/);
  assert.equal(existsSync(out), false);
  put('tasks.jsonl', repeat(10, i => ({ ...task(i), calls: [{ model: 'gpt-5-' + secret }] })));
  assert.equal(success(...args).groups[0].model, 'unknown');
});
test('native turns keep observable events only and leave dispatched Claude prompts out', t => {
  const { home, put, success } = fixture(t);
  const relayText = '继续执行 ' + secret;
  for (let i = 0; i < 10; i++) {
    const turn_id = 'turn-' + i, id = 'root-' + i;
    const item = (type, content) => ({
      type: 'item_completed', thread_id: id, turn_id,
      item: { id: type + i, type, content: [{ type: 'Text', text: content }] },
    });
    const event = payload => ({ type: 'event_msg', timestamp, payload });
    put('.codex/sessions/' + i + '.jsonl', [
      { type: 'session_meta', timestamp, payload: { id, model } },
      event({ type: 'task_started', turn_id }),
      event(item('UserMessage', text)),
      event(item('AgentMessage', secret)),
      { type: 'response_item', timestamp, payload: {
        type: 'function_call', name: 'exec_command', arguments: JSON.stringify({ cmd: 'claude -p "' + relayText + '"' }),
      } },
      { type: 'token_usage_record', timestamp, payload: { turn_id, response_id: 'resp-' + i, model, usage } },
      event({ type: 'task_complete', turn_id, duration_ms: 500 }),
    ]);
  }
  put('.claude/projects/project/arrival.jsonl',
    [{ ...claude(1)[0], message: { content: relayText } }, claude(1)[1]]);
  const { groups, stdout } = success('--year', '2026', '--home', home);
  assert.match(stdout, /纳入 10 条，跳过 1 项/);
  assert.equal(groups[0].model, 'gpt');
  assert.equal(column(groups[0], 'turns_completed')[1], 10);
  assert.deepEqual(column(groups[0], 'verified_success'), []);
});

function annual(home, destination, flags = [], env = {}) {
  const dir = join(home, destination);
  const { stdout, stderr, status } = spawnSync(process.execPath, [
    join(import.meta.dirname, '../cli.mjs'), '--timings', '--out', dir, ...flags,
  ], {
    cwd: home, encoding: 'utf8', windowsHide: true, timeout: 60000,
    env: { ...process.env, HOME: home, USERPROFILE: home, CODEX_HOME: join(home, 'custom-codex'),
      CLAUDE_CONFIG_DIR: join(home, '.claude'), XDG_CONFIG_HOME: home, XDG_CACHE_HOME: home,
      XDG_DATA_HOME: home, APPDATA: home, LOCALAPPDATA: home, ...env },
  });
  const summary = join(dir, 'modelcost-summary.json');
  const files = ['token-year-2026.html', 'cost-year-2026.html'].map(file => join(dir, file));
  assert.notEqual(status, null);
  if (!status) {
    assert.deepEqual(stdout.trim().split(/\r?\n/), files);
    assert.match(stderr, /未上传/);
    for (const file of files) assert.ok(existsSync(file));
    const report = JSON.parse(readFileSync(join(dir, 'token-year-2026.json')));
    const entry = JSON.parse(readFileSync(join(dir, 'token-year-2026.entry.json')));
    assert.equal(report.research, undefined);
    assert.equal(entry.research, undefined);
  }
  return { status, summary, files, stdout, stderr };
}

function logSessions(put, base, count) {
  for (let i = 0; i < count; i++) {
    const rows = codex(i);
    rows[2].payload.usage = { ...usage, total_tokens: 90 };
    put(join(base, 'sessions/2026/06/12', i + '.jsonl'), rows);
  }
}

test('annual CLI prepares one v2 summary from the explicit home without changing stdout', t => {
  const { home, put } = fixture(t);
  logSessions(put, '.codex', 12);
  logSessions(put, 'custom-codex', 3);
  const { status, stderr, summary } = annual(home, 'ready', ['--home', home]);
  assert.equal(status, 0, stderr);
  assert.match(stderr, /纳入 12 条/);
  assert.match(stderr, /ModelCost fields \(concurrent\)/);
  const raw = readFileSync(summary, 'utf8');
  assert.ok(!raw.includes(secret));
  const data = JSON.parse(raw);
  assert.equal(ResearchSchema.valid(data), true);
  assert.equal(data.version, 2);
  assert.equal(data.basis, 'sessions-2026');
  assert.equal(data.groups[0].tasks, 10);
  assert.equal(data.briefs.length, 12);
  assert.equal(data.groups[0].columns.length, ResearchSchema.fields.length);
  t.diagnostic(stderr.split(/\r?\n/).filter(s => s.startsWith('[time]')).join(' / '));
});

test('annual CLI respects CODEX_HOME and completes both reports when too few sessions qualify', t => {
  const { home, put } = fixture(t);
  logSessions(put, '.codex', 10);
  logSessions(put, 'custom-codex', 3);
  const result = annual(home, 'short');
  assert.equal(result.status, 0, result.stderr);
  assert.match(result.stderr, /纳入 3 条/);
  assert.match(result.stderr, /不足 10 条/);
  assert.equal(existsSync(result.summary), false);
});

test('annual CLI protects prior summaries before scanning and leaves them alone for text-free runs', t => {
  const { home, put } = fixture(t);
  logSessions(put, '.codex', 11);
  const previous = put('previous/modelcost-summary.json', [secret]);
  const blocked = annual(home, 'previous', ['--home', home]);
  assert.notEqual(blocked.status, 0);
  assert.match(blocked.stderr, /已有报告/);
  assert.doesNotMatch(blocked.stderr, /Tokscale|根会话/);
  assert.ok(blocked.files.every(path => !existsSync(path)));
  const noText = annual(home, 'previous', ['--home', home, '--no-text']);
  assert.equal(noText.status, 0, noText.stderr);
  assert.doesNotMatch(noText.stderr, /根会话|(?:600|ModelCost) fields/);
  assert.equal(readFileSync(previous, 'utf8'), secret);
  const extra = put('usage.json', [[{ timestamp, model, client: 'Demo', total: 90 }]]);
  const extraOnly = annual(home, 'custom', ['--home', home, '--extra-only', '--extra', extra]);
  assert.equal(extraOnly.status, 0, extraOnly.stderr);
  assert.doesNotMatch(extraOnly.stderr, /根会话|(?:600|ModelCost) fields/);
  assert.equal(existsSync(extraOnly.summary), false);
});

test('annual CLI still writes both reports when Python is unavailable', t => {
  const { home, put } = fixture(t);
  logSessions(put, '.codex', 10);
  const result = annual(home, 'missing', ['--home', home], { PATH: home, Path: home });
  assert.equal(result.status, 0, result.stderr);
  assert.match(result.stderr, /Python 3\.11/);
  assert.equal(existsSync(result.summary), false);
});

test('zstd sessions are streamed from both suffixes, or give installation guidance', t => {
  const { home, put, run, out } = fixture(t);
  for (let i = 0; i < 10; i++) {
    const path = put('.codex/sessions/' + i + '.jsonl.' + (i % 2 ? 'zst' : 'zstd'), []);
    const frames = codex(i).map(row => zstdCompressSync(Buffer.from(JSON.stringify(row) + '\n')));
    writeFileSync(path, Buffer.concat(frames));
  }
  const oversized = put('.codex/sessions/long.jsonl.zst', []);
  writeFileSync(oversized, zstdCompressSync(Buffer.from(JSON.stringify(codex(11)[0]) + '\n' + ' '.repeat(8 * 1024 * 1024 + 1))));
  const { status, stdout, stderr } = run('--year', '2026', '--home', home);
  assert.match(stdout, /256 MiB/);
  if (stdout.includes('未处理的 zstd 压缩日志')) {
    assert.match(stdout, /系统包目录安装 zstandard/);
    assert.notEqual(status, 0);
    assert.equal(existsSync(out), false);
    t.diagnostic('No local zstd backend. Checked installation guidance.');
    return;
  }
  assert.equal(status, 0, stdout + stderr);
  assert.match(stdout, /纳入 10 条，跳过 1 项/);
  const data = JSON.parse(readFileSync(out, 'utf8'));
  assert.equal(data.groups[0].model, 'gpt');
  assert.equal(data.groups[0].tasks, 10);
});

test('短任务、只要求解释、检查冲突和外部中止均通过真实生成和聚合流程', t => {
  const { out, put, success } = fixture(t);
  const requests = ['请修复这个错误。', '我想让你解释下如何迁移旧数据，保留原有配置，不要执行。',
    '请补充测试并修复程序。', '请编写兼容性测试。', '请总结这份报告。'];
  const rows = repeat(50, i => ({
    ...task(i), messages: [{ role: 'user', content: requests[i % requests.length] }],
    ...(i % 5 === 2 ? { status: 'success', verified: true, evaluation: 'tests', checks_total: 5, checks_passed: 3 }
      : i % 5 === 3 ? { status: 'failed', verified: true, evaluation: 'tests',
        progress: { phase: 'ended', reason: 'environment' } } : {}),
  }));
  success('--source', 'tasks', '--input', put('short.jsonl', rows));
  const { briefs } = JSON.parse(readFileSync(out, 'utf8'));
  const text = briefs.map(b => b.text).join(' ');
  assert.equal(briefs.length, rows.length);
  assert.match(text, /修复软件问题/);
  assert.match(text, /概括报告的主要内容/);
  assert.match(text, /说明如何迁移.*避免实际执行/);
  assert.match(text, /检查记录不一致/);
  assert.match(text, /外部原因中止/);
  assert.doesNotMatch(text, /通过了独立测试|未通过独立测试|用户希望迁移/);
});

test('同样的字段仍能说清不同指标，末次操作失败不会被较早的成功遮住', t => {
  const { out, put, success } = fixture(t);
  const rows = repeat(40, i => {
    const question = '请按周汇总订单，比较新老用户的' + (i % 2 ? '复购率' : '退款率') + '，绘制折线图。';
    const tools = ['terminal', 'web', 'file', 'file', 'terminal'].map((kind, index) => ({
      kind, ...(index === 2 ? { _action: 'edit' } : index === 3 ? { _action: 'read' } : {}),
      started_at: new Date(Date.parse(timestamp) + index * 1000).toISOString(), duration_ms: 100,
      command: secret, path: secret, status: index === 0 || (index === 4 && i % 4 > 1) ? 'failed' : 'success',
    }));
    return { ...task(i), tools, duration_ms: 6000, messages: [{ role: 'user', content: question }] };
  });
  success('--source', 'tasks', '--input', put('stories.jsonl', rows));
  const { briefs } = JSON.parse(readFileSync(out, 'utf8'));
  assert.equal(briefs.length, rows.length);
  for (const word of ['复购率', '退款率']) {
    const selected = briefs.map(b => b.text).filter(text => text.includes(word));
    assert.equal(selected.length, rows.length / 2);
    for (const text of selected) {
      assert.match(text, /【目标】按周汇总订单.*新用户和老用户.*折线图.*【过程】.*终端操作失败.*网页.*修改了文件/);
      assert.doesNotMatch(text, /修复成功|通过验收|已交付|最终答复|【结果】/);
    }
    assert.ok(selected.some(text => /最后一次终端操作失败/.test(text)));
    assert.ok(selected.some(text => /最后一次终端操作返回成功/.test(text)));
  }
});

test('已重开的任务保留费用事实，不计为最终独立通过', t => {
  const { put, out, success } = fixture(t);
  const meta = { source: 'human_report', coverage: 'complete', timing: 'after_execution' };
  const rows = repeat(10, i => ({ ...task(i), status: 'success', verified: true, evaluation: 'tests',
    cost_usd: 1.5, delivery: { meta, adoption: 'as_is' },
    observations: { history: { meta, activeReopen: true, reopenedCount: 1 } } }));
  const { groups: [group] } = success('--source', 'tasks', '--input', put('reopened.jsonl', rows));
  assert.deepEqual(column(group, 'value_billed_review'), []);
  assert.ok(column(group, 'task_cost_usd').includes(10));
  const { briefs } = JSON.parse(readFileSync(out, 'utf8'));
  assert.ok(briefs.every(item => item.text.includes('已重开') && !item.text.includes('通过了独立')));
});
