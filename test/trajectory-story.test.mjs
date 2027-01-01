import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { join } from 'node:path';
import test from 'node:test';
import { validBrief } from '../public/brief-privacy.js';

const python = process.platform === 'win32' ? 'python' : 'python3';
const secret = 'Synthetic_Marker_张三_内测项目_1234';
const at = ms => new Date(Date.UTC(2026, 6, 1) + ms).toISOString();
const tool = (kind, start, end, status = 'success', _action) => ({
  kind, started_at: at(start), duration_ms: end - start, status, _action,
  path: secret, command: secret, arguments: secret, output: secret,
});

function describe(...raw) {
  const result = spawnSync(python, ['-B', '-I', '-S', '-X', 'utf8', '-c', [
    'import sys, json',
    'sys.path.insert(0, ".")',
    'from modelcost_stats.trajectory_story import describe_flow',
    'print(json.dumps([describe_flow(row) for row in json.load(sys.stdin)], ensure_ascii=False))',
  ].join('\n')], {
    cwd: join(import.meta.dirname, '../src'), input: JSON.stringify(raw),
    encoding: 'utf8', windowsHide: true, timeout: 30000,
  });
  assert.equal(result.status, 0, result.stderr);
  assert.ok(!result.stdout.includes(secret));
  const stories = JSON.parse(result.stdout);
  for (const story of stories) {
    assert.match(story, /^[\u4e00-\u9fff，。]*$/u);
    assert.doesNotMatch(story, /张三|内测项目|已完成|通过验收|解决了|修复成功|次重试|执行了[一二三四五六七八九十]/);
    assert.ok(!story || (story.length <= 130 && story.endsWith('。') && validBrief(story)));
  }
  return stories;
}

test('从真实启动时序描述失败、修改和再次测试，保留执行中插入的反馈', () => {
  const [story] = describe({
    tools: [
      tool('file', 300, 400, 'success', 'edit'), tool('file', 0, 25, 'success', 'read'),
      tool('terminal', 60, 100, 'failed', 'test'), tool('terminal', 500, 550, 'success', 'test'),
    ],
    messages: [
      { role: 'user', timestamp: at(-100), content: secret },
      { role: 'user', timestamp: at(200), content: '这里写错了，请修改。' + secret },
    ],
  });
  assert.match(story, /读取文件.*第一次测试失败.*纠错反馈.*修改了文件.*再次运行测试.*成功状态/);
  assert.equal(story.match(/修改了文件/g).length, 1);
  assert.ok(story.length >= 50);
});

test('并行工具即便较晚返回也不算失败后的下一步，同刻启动不推断重试', () => {
  const pending = tool('browser', 50, 400);
  const failed = tool('code', 100, 160, 'failed');
  const sameTime = tool('database', 160, 190);
  const [story, noNext, tied] = describe(
    { tools: [pending, failed, sameTime, tool('search', 210, 260, 'failed')] },
    { tools: [failed, pending, sameTime] },
    { tools: [tool('web', 0, 10), tool('search', 0, 40)] },
  );
  assert.match(story, /失败后最早启动的是资料检索，工具再次报告失败/);
  assert.match(story, /重叠/);
  assert.match(noNext, /此后没有看到新启动的工具/);
  assert.doesNotMatch(noNext, /失败后最早启动/);
  assert.match(tied, /启动时刻相同/);
});

test('改动前后均有检查时保留顺序，改动未成功或检查提前开始时不推断复查', () => {
  const check = (start, end, status) => tool('code', start, end, status, 'check');
  const edit = status => tool('file', 100, 200, status, 'edit');
  const [repeated, failed, parallel] = describe(
    { tools: [check(0, 80), edit('success'), check(250, 300)] },
    { tools: [check(0, 80), edit('failed'), check(250, 300)] },
    { tools: [check(0, 80), edit('success'), check(180, 300)] },
  );
  assert.match(repeated, /文件改动前后都有核查记录，改动后的工具返回了成功状态/);
  assert.doesNotMatch(failed + parallel, /文件改动前后/);
});

test('缺少计时只描述记录排列，不把文件操作、终端记录猜成改写或测试', () => {
  const [story, mixed] = describe({
    tools: [{ kind: 'terminal', status: 'failed' }, { kind: 'file', status: 'success' }, { kind: 'terminal' }],
    messages: [{ role: 'user', content: '这里写错了' }],
  }, { tools: [tool('file', 0, 40, 'failed'), { kind: 'code', status: 'failed' }] });
  assert.match(story, /按记录顺序.*终端操作.*文件操作.*又出现终端操作/);
  assert.match(story, /下条记录是文件操作/);
  assert.doesNotMatch(story, /纠错|失败后|文件修改|测试|重试/);
  assert.match(mixed, /下条记录是代码运行/);
});

test('时刻和标签只用于选择固定短语，忽略未知动作、标识、输出、注入内容和不完整输入', () => {
  const [story, ...empty] = describe({
    tools: [
      tool('search', 0, 100, 'success', secret), tool(secret, 200, 250, secret),
      { ...tool('other', 400, 500), _family: 'computer' },
    ],
    messages: [
      { role: 'assistant', timestamp: at(4), content: secret },
      { role: 'user', completed_at_ms: Date.parse(at(150)), _answer: true, content: secret },
    ],
  }, null, {}, { tools: 'ignore' }, { tools: [null, null] }, { tools: [{}] },
  { tools: [{ kind: secret }, { kind: ['file'] }] });
  assert.match(story, /资料检索.*未分类操作.*界面操作/);
  assert.match(story, /回答了提问/);
  assert.ok(empty.every(text => text === ''));
});
