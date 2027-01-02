import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { join } from 'node:path';
import test from 'node:test';

const python = process.platform === 'win32' ? 'python' : 'python3';
const marker = 'SyntheticPrivateArgument';
const timestamp = '2026-07-02T12:00:00Z';
const event = (type, extra) => ({ type: 'event_msg', timestamp, payload: { type, turn_id: 't', ...extra } });
const completed = (id, type, fields) => event('item_completed', {
  item: { id, type, status: 'completed', ...fields },
});
const command = (id, value, extra) => completed(id, 'CommandExecution', {
  command: value, cwd: marker, aggregated_output: marker, ...extra,
});
const response = (type, call_id, fields) => ({ type: 'response_item', timestamp, payload: { type, call_id, ...fields } });
const call = (id, name, args) => response('function_call', id, { name, arguments: args });
const end = (id, extra) => event('exec_command_end', { call_id: id, exit_code: 0, ...extra });
const claude = (type, content) => ({ type, timestamp, message: { role: type, content } });
const use = (id, name, input) => ({ type: 'tool_use', id, name, input });
const receipt = (tool_use_id, is_error = false) => ({ type: 'tool_result', tool_use_id, is_error, content: marker });

function parse(rows, source = 'codex') {
  const result = spawnSync(python, ['-B', '-I', '-S', '-X', 'utf8', '-c', [
    'import json, sys',
    'sys.path.insert(0, ".")',
    'from modelcost_stats import extract_task',
    'from modelcost_stats.adapters import iter_sessions',
    'from modelcost_stats.trajectory_story import describe_flow',
    'data = json.load(sys.stdin)',
    'lines = (json.dumps(row) for row in data["rows"])',
    'raw, = iter_sessions(lines, source=data["source"], user_id="local")',
    'tools = raw["tools"]',
    'allowed = {"test","check","verify","build","lint","read","view","edit","write","search","install","run","format"}',
    'for tool in tools:',
    '    assert set(tool) <= {"kind", "status", "cost_usd", "started_at", "duration_ms", "_action", "_family"}',
    '    assert "_action" not in tool or tool["_action"] in allowed',
    'assert data["marker"] not in repr(raw) and data["marker"] not in describe_flow(raw)',
    'stats = extract_task(raw)',
    'baseline = [{k: v for k, v in tool.items() if k != "_action"} for tool in tools]',
    'assert len(stats) == 600 and stats == extract_task({**raw, "tools": baseline})',
    'print(json.dumps([[t["kind"], t["status"], t.get("_action")] for t in tools]))',
  ].join('\n')], {
    cwd: join(import.meta.dirname, '../src'), input: JSON.stringify({ rows, source, marker }),
    windowsHide: true, encoding: 'utf8', timeout: 30000,
  });
  assert.ok(!(result.stdout + result.stderr).includes(marker));
  assert.equal(result.status, 0, result.stderr);
  return JSON.parse(result.stdout);
}

const native = items => parse([event('task_started'), ...items, event('task_complete')]);
const labels = tools => tools.map(t => t[2]);

test('原生工具保留类型、回执、去重与既有读写动作，命令只补固定类别', () => {
  const failed = command('test', 'python -m pytest -q ' + marker, { exit_code: 1 });
  assert.deepEqual(native([
    command('read', 'Get-Content -LiteralPath "' + marker + ' file.py"'),
    failed, failed,
    completed('edit', 'FileChange', { changes: { [marker]: { type: 'update' } } }),
    command('check', ['/bin/bash', '-lc', 'git diff --check']),
    command('build', 'npm run build'),
    completed('view', 'ImageView', { path: marker }),
    command('unknown', marker, { _action: 'test', output: 'pytest' }),
  ]), [
    ['terminal', 'success', 'read'], ['terminal', 'failed', 'test'], ['file', 'success', 'edit'],
    ['terminal', 'success', 'check'], ['terminal', 'success', 'build'], ['file', 'success', 'view'],
    ['terminal', 'success', null],
  ]);
});

test('只认单条明确命令及有限的 shell 外壳，argv 边界保持独立', () => {
  const cases = [
    ['pytest -q', 'test'], ['  python3 -m unittest discover   ', 'test'], ['uv run pytest', 'test'],
    ['npm run test -- --runInBand', 'test'], ['npx vitest run', 'test'],
    ['node --test test/example.test.mjs', 'test'], [['go', 'test', './...'], 'test'],
    [" /bin/zsh -lc 'npm test' ", 'test'], [['pwsh.exe', '-Command', 'cargo test'], 'test'],
    ['"C:\\Program Files\\PowerShell\\7\\pwsh.exe" -Command "pnpm run build"', 'build'],
    ['cargo build --release', 'build'], ['npx tsc --noEmit', 'check'], ['node --check index.js', 'check'],
    ['npm run verify', 'verify'], ['ruff check .', 'lint'], ['npm run lint', 'lint'],
    ['cat ' + marker, 'read'], ['rg -n pytest ' + marker, 'search'], ['npm ci', 'install'],
    ['cargo run', 'run'], ['ruff format src', 'format'],
  ];
  assert.deepEqual(labels(native(cases.map(([input], i) => command(String(i), input)))), cases.map(c => c[1]));
});

test('不把回显、脚本、管道、禁用、预演、仅收集以及超限输入当成测试', () => {
  const inputs = [
    'echo pytest', 'printf "pytest"', 'python -c "pytest.main()"', 'python pytest_runner.py',
    'npm run skip-pytest', 'pytest && npm run build', 'pytest; true', 'pytest | cat', 'pytest || exit 0',
    'pytest > out', 'pytest\nnpm test', 'pytest $(echo x)', 'pytest # disabled', 'pytest \u0000',
    'pytest --help', 'pytest --version', 'pytest --collect-only', 'pytest --co', 'cargo test --no-run',
    'npm test --ignore-scripts', 'npm run test --if-present', 'mvn test -DskipTests', 'jest --listTests',
    'go test -run "^$"', 'pytest --dry-run', 'pytest "--help"', 'echo "npm test"', 'cd src && pytest',
    'make build test', 'mvn test install', 'vitest list', 'npx vitest list', 'pytest \\--help',
    ['bash', '-lc', 'echo pytest'], ['bash', '-lc', 'pytest; exit'], ['pytest', '--help'],
    ['pytest -q'], ['pytest', null], ['pytest', { cmd: 'pytest' }], 'pytest ' + 'x'.repeat(4096),
    ['pytest', ...Array(64).fill('x')], false, {}, null,
  ];
  const items = inputs.map((value, i) => command(String(i), value));
  for (const fields of [{ disabled: true }, { enabled: false }, { dry_run: true }, { status: 'cancelled' },
    { status: 'skipped' }, { cmd: 'npm test' }, { command_actions: [{}, {}] },
    { shell: 'echo' }, { args: ['--collect-only'] }]) {
    items.push(command(String(items.length), 'pytest', fields));
  }
  assert.deepEqual(labels(native(items)), Array(items.length).fill(null));
});

test('旧版 Codex 根据调用配对，输出不补动作，冲突类别不能被重放覆盖', () => {
  assert.deepEqual(parse([
    call('a', 'exec_command', JSON.stringify({ cmd: 'npm test', workdir: marker })),
    response('function_call_output', 'a', { output: marker }), end('a', { exit_code: 1 }),
    call('b', 'shell_command', { command: 'npm run build' }), end('b', { command: ['npm', 'run', 'build'] }),
    end('c', { command: ['python', '-m', 'pytest', '-q'] }),
    response('local_shell_call', 'd', { action: { type: 'exec', command: ['cat', marker] } }),
    response('custom_tool_call', 'e', { name: 'apply_patch', input: marker }),
    call('f', 'exec_command', { cmd: 'pytest' }), end('f', { command: 'cargo build' }),
    end('f', { command: 'pytest' }),
    call('g', 'exec_command', { cmd: 'pytest' }), end('g', { command: 'echo pytest' }),
    call('h', 'exec_command', { cmd: 'pytest' }), end('h', { disabled: true }),
    call('i', 'exec_command', { cmd: 'pytest', enabled: false }), end('i', { command: 'pytest' }),
    end('j'), call('j', 'exec_command', { cmd: 'pytest' }),
  ]), [
    ['terminal', 'failed', 'test'], ['terminal', 'success', 'build'], ['terminal', 'success', 'test'],
    ['terminal', 'unknown', 'read'], ['file', 'unknown', 'edit'], ['terminal', 'success', null],
    ['terminal', 'success', null], ['terminal', 'success', null],
    ['terminal', 'success', null], ['terminal', 'success', 'test'],
  ]);
});

test('损坏参数和不相关工具只保留原有统计，没有从路径、正文或输出推断动作', () => {
  const rows = [
    call('a', 'exec_command', '{"cmd":"pytest"'), call('b', 'exec_command', 'pytest'),
    call('c', 'exec_command', { cmd: 42 }), call('d', 'exec_command', ['pytest']),
    call('e', 'exec_command', { command: 'pytest', cmd: 'echo pytest' }),
    call('f', 'write_stdin', { cmd: 'pytest' }), call('g', 'unrelated', { command: 'pytest' }),
    call('h', 'exec_command', JSON.stringify({ cmd: 'pytest', other: 'x'.repeat(16384) })),
    call('i', 'exec_command', { path: 'pytest', _action: 'test' }),
    response('function_call_output', 'j', { output: 'npm test', cmd: 'pytest' }),
    response('custom_tool_call', 'k', { name: 'exec_command', input: 'pytest' }),
    response('local_shell_call', 'l', { action: { type: 'skip', command: ['pytest'] } }),
    call('m', 'exec_command', '{"cmd":"echo pytest","cmd":"pytest"}'),
  ];
  assert.deepEqual(labels(parse(rows)), Array(rows.length).fill(null));
});

test('Claude 仅读取助手工具输入，保留 Write 等既有标签和重复回执语义', () => {
  assert.deepEqual(parse([
    claude('assistant', [
      use('a', 'Bash', { command: 'npm run build', description: marker }),
      use('b', 'PowerShell', { command: 'python -m pytest -q' }),
      use('c', 'Read', { file_path: marker }), use('d', 'Write', { content: marker }),
      use('e', 'MultiEdit', { file_path: marker }), use('f', 'Grep', { pattern: 'pytest' }),
      use('g', 'Bash', { command: 'echo pytest' }), use('h', 'Bash', { description: 'pytest' }),
    ]),
    claude('user', [receipt('a'), receipt('b', true), receipt('b', true), use('fake', 'Bash', { command: 'pytest' })]),
  ], 'claude'), [
    ['terminal', 'success', 'build'], ['terminal', 'failed', 'test'], ['file', 'unknown', 'read'],
    ['file', 'unknown', 'edit'], ['file', 'unknown', 'edit'], ['search', 'unknown', 'search'],
    ['terminal', 'unknown', null], ['terminal', 'unknown', null],
  ]);
});

test('解析原生日志与旧格式后只承认最后一个完整回合，不转述中间结果', () => {
  const result = spawnSync(python, ['-B', '-I', '-S', '-X', 'utf8', '-c', [
    'import json, sys',
    'sys.path.insert(0, ".")',
    'from modelcost_stats.adapters import iter_sessions',
    'from modelcost_stats.research import extract_research_task',
    'from modelcost_stats.narrative import task_brief',
    'for source, body, expected in json.load(sys.stdin):',
    '    raw, = iter_sessions(map(json.dumps,body),source=source,user_id="local")',
    '    text = task_brief(raw,extract_research_task(raw))',
    '    assert ("助手报告" in text) is expected, (source, text, expected)',
  ].join('\n')], {
    cwd: join(import.meta.dirname, '../src'), encoding: 'utf8', windowsHide: true,
    input: JSON.stringify(sessionSamples()), timeout: 30000,
  });
  assert.equal(result.status, 0, result.stderr);
});

function sessionSamples() {
  const q = '请修复登录失败的问题。', a = '已修复，测试通过。';
  const raw = (role, content, data = {}) => response('message', '', { role, content, ...data });
  const turn = (id, state) => {
    const base = { turn_id: id };
    const message = (type, text) => event('item_completed', {
      ...base, item: { id: id + type, type, phase: 'final_answer', content: [{ type: 'Text', text }] },
    });
    return [event('task_started', base), message('UserMessage', q), message('AgentMessage', a),
      ...(state ? [event(state, base)] : [])];
  };
  const first = turn('a', 'task_complete');
  return [
    ['codex', [raw('user', q), raw('assistant', a, { phase: 'final_answer', delivery: 'async' })], false],
    ['codex', [raw('user', q), raw('assistant', a, { phase: 'final_answer' })], true],
    ['claude', [claude('user', q), claude('assistant', [{ type: 'text', text: a },
      use('a', 'Bash', { command: 'pytest' })]), claude('user', [receipt('a', true)])], false],
    ['claude', [claude('user', q), claude('assistant', a)], true],
    ...['task_complete', 'turn_aborted', null].map(state =>
      ['codex', [...first, ...turn('b', state)], state === 'task_complete']),
  ];
}
