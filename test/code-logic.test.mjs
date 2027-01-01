import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { join } from 'node:path';
import test from 'node:test';

const python = process.platform === 'win32' ? 'python' : 'python3';
const cwd = join(import.meta.dirname, '../src');
const secret = 'PrivateUnpublishedExample';
const fence = (language, text) => ['~~~' + language, text, '~~~'].join('\n');
const sample = (language, text) => ({ code: { language, text } });

function analyze(tasks) {
  const program = [
    'import json, sys',
    'sys.path.insert(0, ".")',
    'from modelcost_stats import extract_task',
    'from modelcost_stats.adapters import iter_sessions',
    'from modelcost_stats.code_logic import FIELDS, extract',
    'from modelcost_stats.research import extend_features, research_dictionary',
    'spec = research_dictionary()["fields"]',
    'assert len(FIELDS) == 31 and all(not spec[key]["at_request"] for key in FIELDS)',
    'results = []',
    'for task in json.load(sys.stdin):',
    '    if isinstance(task, list):',
    '        task = next(iter_sessions((json.dumps(x) for x in task), source="codex", user_id="local", capture_edits=True))',
    '    base = extract_task(task)',
    '    assert len(base) == 600 and not (FIELDS.keys() & base.keys())',
    '    assert extract(None, base) == dict.fromkeys(FIELDS)',
    '    row = extend_features(task, base)',
    '    results.append({key: row[key] for key in FIELDS})',
    'print(json.dumps(results, allow_nan=False))',
  ].join('\n');
  const result = spawnSync(python, ['-B', '-I', '-S', '-X', 'utf8', '-c', program], {
    cwd, input: JSON.stringify(tasks), encoding: 'utf8', windowsHide: true, timeout: 30000,
  });
  assert.ok(!(result.stdout + result.stderr).includes(secret), 'source marker escaped');
  assert.equal(result.status, 0, result.stderr);
  return JSON.parse(result.stdout);
}

test('Python signatures, nested control flow and self calls come from the AST, without running code', () => {
  const code = [
    'class ' + secret + ':',
    '    async def work(self, n, *args, **kwargs):',
    '        def helper(x=0):',
    '            return x if x > 0 else 0',
    '        for item in args:',
    '            try:',
    '                if n: await send(helper(n))',
    '            except ValueError: raise',
    '        return n',
    'def recurse(n):',
    '    if n <= 0: return 1',
    '    return recurse(n-1) + recurse(n-2)',
    'def gen(items):',
    '    yield from items',
    '# if false: private_call()',
    'msg = "async def hidden(x): return hidden(x)"',
  ].join('\n');
  const [row, inert] = analyze([
    { messages: [{ role: 'user', content: '请解释\n' + fence('py', code) }] },
    sample('python', 'raise SystemExit(64)\nprint("' + secret + '")'),
  ]);
  assert.equal(row.logic_user_snippets, 1);
  assert.equal(row.logic_user_functions, 4);
  assert.equal(row.logic_assistant_functions, null);
  assert.equal(row.logic_edit_functions, null);
  assert.equal(row.logic_language, 'python');
  assert.equal(row.logic_python_parsed_n, 1);
  assert.equal(row.logic_function_n, 4);
  assert.equal(row.logic_async_function_n, 1);
  assert.equal(row.logic_parameter_n, 7);
  assert.equal(row.logic_parameter_peak, 4);
  assert.equal(row.logic_nested_function_n, 1);
  assert.equal(row.logic_branch_n, 3);
  assert.equal(row.logic_loop_n, 1);
  assert.equal(row.logic_call_n, 4);
  assert.equal(row.logic_exception_handler_n, 1);
  assert.equal(row.logic_raise_n, 1);
  assert.equal(row.logic_direct_recursion_n, 1);
  assert.equal(row.logic_await_n, 1);
  assert.equal(row.logic_function_depth_peak, 2);
  assert.equal(row.logic_control_depth_peak, 3);
  assert.equal(row.logic_class_n, 1);
  assert.equal(row.logic_yield_n, 1);
  assert.equal(row.logic_return_n, 4);
  assert.equal(inert.logic_raise_n, 1);
  assert.equal(inert.logic_function_n, 0);
  assert.equal(inert.logic_parameter_peak, null);
});

test('JS and TS lexical cues exclude strings, regexes, comments, method signatures and shadowing scopes', () => {
  const code = [
    '/* function fake(a) { return bogus(); } */',
    'const pat = /function fake\\(x\\) { if(x) call() }/g;',
    'const text = "if (x) while (true) fake()";',
    'const template = \x60hidden() $' + '{alsoHidden()}\x60;',
    'class ' + secret + ' {',
    '  async run(x: number, y = make(1, 2)) {',
    '    const helper = (v: number) => v;',
    '    for (const v of [x]) { if (v) await post(helper(v)); }',
    '    try { return compute(x); } catch (e) { throw e; }',
    '  }',
    '}',
    'async function recurse(n) { return n ? recurse(n-1) : 0; }',
    '// fake()',
  ].join('\n');
  const [row, nested] = analyze([
    { messages: [{ role: 'assistant', content: fence('ts', code) }] },
    sample('js', 'function outer(){ const inner = () => outer(); return inner; }'),
  ]);
  assert.equal(row.logic_assistant_functions, 3);
  assert.equal(row.logic_language, 'typescript');
  assert.equal(row.logic_js_lexed_n, 1);
  assert.equal(row.logic_parameter_n, 4);
  assert.equal(row.logic_function_depth_peak, 2);
  assert.equal(row.logic_nested_function_n, 1);
  assert.equal(row.logic_call_n, 5);
  assert.equal(row.logic_async_function_n, 2);
  assert.equal(row.logic_loop_n, 1);
  assert.equal(row.logic_branch_n, 2);
  assert.equal(row.logic_class_n, 1);
  assert.equal(row.logic_exception_handler_n, 1);
  assert.equal(row.logic_raise_n, 1);
  assert.equal(row.logic_await_n, 1);
  assert.equal(row.logic_return_n, 2);
  assert.equal(row.logic_direct_recursion_n, 1);
  assert.equal(nested.logic_direct_recursion_n, 0);
  assert.equal(nested.logic_function_n, 2);
});

test('only confirmed edits count as writes, independently from suggestions and supplied samples', () => {
  const code = 'def ' + secret + '(x): return x';
  const task = {
    code: [code, { language: 'java', content: 'class ' + secret + ' {}' }],
    _edits: [{ language: 'python', text: code }],
    messages: [
      { role: 'system', content: fence('py', code) },
      { role: 'user', _answer: true, content: fence('py', code) },
      { role: 'assistant', _phase: 'async', content: fence('py', code) },
      { role: 'assistant', content: fence('javascript', 'const fn = () => 3') },
    ],
  };
  const timestamp = '2026-05-04T12:00:00Z';
  const event = payload => ({ type: 'event_msg', timestamp, payload });
  const item = data => event({ type: 'item_completed', turn_id: 't', item: data });
  const change = status => item({
    type: 'FileChange', id: status, status,
    changes: { [secret + '.py']: { type: 'add', content: code + (status === 'failed' ? '\ndef never(): pass' : '') } },
  });
  const [row, written] = analyze([task, [
    { type: 'session_meta', timestamp, payload: { id: 'root' } },
    event({ type: 'task_started', turn_id: 't' }),
    item({ type: 'UserMessage', content: [{ type: 'Text', text: '请修复代码' }] }),
    change('completed'), change('failed'),
    event({ type: 'task_complete', turn_id: 't', duration_ms: 100 }),
  ]]);
  assert.equal(row.logic_edit_snippets, null);
  assert.equal(row.logic_user_snippets, null);
  assert.equal(row.logic_assistant_snippets, 1);
  assert.equal(row.logic_sample_snippets, 2);
  assert.equal(row.logic_function_n, 2);
  assert.equal(row.logic_skipped_n, 1);
  assert.equal(row.logic_language, 'mixed');
  assert.equal(row.logic_parse_coverage, 2 / 3);
  assert.equal(written.logic_edit_snippets, 1);
  assert.equal(written.logic_edit_functions, 1);
  assert.equal(written.logic_assistant_functions, null);
  assert.equal(written.logic_sample_functions, null);
});

test('unsupported, truncated, malformed and deeply nested code stays unknown rather than zero', () => {
  const [nothing, large, openFence, capped, ...skipped] = analyze([
    { messages: [{ role: 'user', content: 'Explain the word function without code' }] },
    sample('python', 'x'.repeat(16385)),
    { messages: [{ role: 'assistant', content: '~~~python\ndef f(): pass' }] },
    { code: Array(33).fill({ language: 'py', text: 'def f(): pass' }) },
    sample('rust', 'fn hello() {}'),
    sample('python', 'def broken(: return 1'),
    sample('py', 'x = ' + '('.repeat(128) + '0' + ')'.repeat(128)),
    sample('py', 'not '.repeat(900) + 'x'),
    sample('ts', 'function broken(a){'),
    sample('js', '/* unclosed'),
    sample('js', 'const x = /abc['),
    sample('js', 'const x = ' + 'a=>'.repeat(128) + '0;'),
    { code: 'function' + ' '.repeat(16000) + '!' },
    { code: 'class Never' + ' '.repeat(16000) + '!' },
  ]);
  assert.ok(Object.values(nothing).every(v => v === null));
  for (const row of [large, openFence]) {
    assert.equal(row.logic_scan_limited, true);
    assert.equal(row.logic_function_n, null);
  }
  assert.equal(capped.logic_scan_limited, true);
  assert.equal(capped.logic_sample_snippets, 32);
  for (const row of skipped) {
    assert.equal(row.logic_skipped_n, 1);
    assert.equal(row.logic_parse_coverage, 0);
    assert.equal(row.logic_sample_functions, null);
    assert.equal(row.logic_call_n, null);
    assert.equal(row.logic_function_n, null);
  }
});
