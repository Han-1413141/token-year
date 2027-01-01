import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { join } from 'node:path';
import test from 'node:test';

const marker = 'SyntheticPrivatePatchMarker';
const thread = 'synthetic-main';
const stamp = '2026-07-04T03:00:00Z';
const file = marker + '/secret.py';
const code = 'def add(a, b):\n    return a + b';
const python = process.platform === 'win32' ? 'python' : 'python3';
const check = (source, rows, expected, { limited = false, adapter = false } = {}) => {
  const input = JSON.stringify({ source, rows, expected, limited, adapter });
  const result = spawnSync(python, ['-B', '-I', '-S', '-X', 'utf8', '-c', [
    'import sys, json',
    'sys.path.insert(0, ".")',
    'from modelcost_stats.patch_evidence import PatchCollector, ConfirmedEdits, MAX_BYTES, MAX_SAMPLES',
    'data = json.load(sys.stdin)',
    'collector = PatchCollector(data["source"])',
    'for row in data["rows"]:',
    '    collector.observe(row)',
    'edits = collector.finish()',
    'assert isinstance(edits, ConfirmedEdits) and edits.limited is data["limited"]',
    'assert edits == data["expected"] and len(edits) <= MAX_SAMPLES',
    'assert sum(len(s["text"].encode()) for s in edits) <= MAX_BYTES',
    'assert all(s["text"] not in repr(edits) for s in edits)',
    'if data["adapter"]:',
    '    from modelcost_stats.adapters import iter_sessions',
    '    from modelcost_stats.code_logic import snippets',
    '    lines = [json.dumps(r) for r in data["rows"]]',
    '    def task(capture):',
    '        return next(iter_sessions(lines, source=data["source"], user_id="local", capture_edits=capture))',
    '    assert "_edits" not in task(False)',
    '    raw = task(True)',
    '    assert raw["_edits"] == edits',
    '    samples = [s for s in snippets(raw) if s.source == "edit"]',
    '    assert [(s.language, s.text) for s in samples] == [(s["language"], s["text"]) for s in edits]',
    '    assert not snippets({"_edits": data["expected"]})',
  ].join('\n')], { cwd: join(import.meta.dirname, '../src'), input, encoding: 'utf8', windowsHide: true, timeout: 30000 });
  assert.equal(result.status, 0, result.stderr);
  assert.equal(result.stdout, '');
  assert.ok(!result.stderr.includes(marker));
};

const event = (type, extra) => ({
  type: 'event_msg', timestamp: stamp, payload: { turn_id: 't', type, thread_id: thread, ...extra },
});
const change = (id, changes, status = 'completed') => event('item_completed', {
  item: { id, type: 'FileChange', status, changes },
});
const add = content => ({ type: 'add', content });
const claude = (role, content) => ({
  type: role, sessionId: thread, timestamp: stamp, message: { role, content },
});
const use = (id, name, input) => claude('assistant', [
  { type: 'tool_use', id, name, input: { file_path: file, ...input } },
]);
const receipt = (id, extra = { is_error: false }) => claude('user', [
  { type: 'tool_result', tool_use_id: id, content: marker, ...extra },
]);
const py = text => ({ language: 'python', text });

test('Codex 成功变更只提取连续增加行，保留缩进，排除路径、减行、上下文、删除和跨线程条目', () => {
  const changes = {
    [file]: { type: 'update', unified_diff: [
      '--- a/' + file, '+++ b/' + file, '@@ -2,2 +2,3 @@', ' ' + marker, '-' + marker,
      '+def add(a, b):', '+    return a + b', '@@ -6 +7 @@', '-' + marker, '+enabled = True',
    ].join('\r\n') },
    'discarded.js': { type: 'delete', content: marker },
    'logo.png': add(marker), 'binary.ts': add('a\0b'), 'misleading.py': add('GIT binary patch\n+abc'),
    'README.md': add(marker), 'other.py': { type: 'update', unified_diff: '+++ b/' + file },
    'main.TSX': add('export const square = (v: number) => v * v;\n'),
  };
  const done = change('write', changes);
  const foreign = change('foreign', { [file]: add(marker) });
  foreign.payload.thread_id = 'other';
  check('codex', [
    { type: 'session_meta', timestamp: stamp, payload: { id: thread, model: 'gpt-5' } },
    event('task_started'), event('item_completed', { item: {
      id: 'request', type: 'UserMessage', content: [{ type: 'Text', text: '修改函数' }],
    } }),
    done, done, foreign, change('failed', { [file]: add(marker) }, 'failed'),
    event('patch_apply_end', { call_id: 'alternate', success: true, changes }),
    event('task_complete'),
  ], [py(code), py('enabled = True'), { language: 'typescript', text: 'export const square = (v: number) => v * v;' }],
  { adapter: true });
});

test('Codex 旧版按调用配对，生成工具请求、未知状态和冲突回执不能证明已写入', () => {
  const begin = (id, content) => event('patch_apply_begin', { call_id: id, changes: { [file]: add(content) } });
  const end = (id, success) => event('patch_apply_end', { call_id: id, success });
  check('codex', [
    begin('ok', code), end('ok', true), begin('none', marker), begin('failed', marker), end('failed', false),
    begin('conflict', marker), end('conflict', true), end('conflict', false),
    begin('unknown', marker), end('unknown'), end('other', true),
    { type: 'response_item', payload: { type: 'custom_tool_call', name: 'apply_patch', status: 'completed', input: marker } },
    event('exec_command_end', { exit_code: 0, stdout: marker }),
  ], [py(code)]);
});

test('Claude 仅保留带成功回执的 Write、Edit 和 MultiEdit，忽略旧文本、工具输出和重复片段', () => {
  check('claude', [
    claude('user', '修改函数'), use('a', 'Write', { content: code }), receipt('a'),
    use('b', 'Edit', { old_string: marker, new_string: 'return 12' }), receipt('b'),
    use('c', 'MultiEdit', { file_path: 'util.js', edits: [
      { old_string: marker, new_string: '' }, { old_string: marker, new_string: 'const id = x => x;' },
    ] }), receipt('c'), receipt('c'), use('d', 'Write', { content: code }), receipt('d'),
    use('e', 'Read', { content: marker }), receipt('e'),
  ], [py(code), py('return 12'), { language: 'javascript', text: 'const id = x => x;' }], { adapter: true });
});

test('Claude 缺少明确成功、配对冲突、无关工具、被忽略的消息和非正文载荷均不计', () => {
  const write = id => use(id, 'Write', { content: marker });
  check('claude', [
    write('a'), receipt('a', { is_error: true }), receipt('a'),
    write('b'), receipt('b', {}), write('c'), receipt('another'),
    write('d'), receipt('d'), receipt('d', { is_error: true }),
    write('e'), use('e', 'Write', { content: 'conflict' }), receipt('e'),
    { ...write('f'), isMeta: true }, receipt('f'), { ...write('g'), isSidechain: true }, receipt('g'),
    use('h', 'Write', { file_path: 'private.png', content: marker }), receipt('h'),
    use('i', 'Edit', { old_string: marker, new_string: marker }), receipt('i'),
    receipt('j'), write('j'), write(null), receipt(null), null, [], {}, { message: null },
  ], []);
});

test('代码片段按 UTF-8 字节和数量封顶，超限不截断函数，并把限制告知后续分析', () => {
  const entries = Array.from({ length: 40 }, (_, index) => 'def f' + index + '(): pass');
  check('codex', entries.map((text, i) => change('batch' + i, { [file]: add(text) })),
    entries.slice(0, 32).map(py), { limited: true });
  const blocks = entries.slice(0, 10).map(text => text.padEnd(16384, ' '));
  check('codex', [
    change('large', { [file]: add('界'.repeat(6000)) }),
    ...blocks.map((text, i) => change('block' + i, { [file]: add(text) })),
  ], blocks.slice(0, 8).map(py), { limited: true });
});
