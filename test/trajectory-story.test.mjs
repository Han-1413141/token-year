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
    assert.doesNotMatch(story, /张三|内测项目|已完成|通过验收|解决了|修复成功|重试|返工|同一用例|因此|为此|执行了[一二三四五六七八九十]/);
    assert.ok(!story || (story.length <= 230 && story.endsWith('。') && validBrief(story)));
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
  assert.match(story, /读取了文件.*测试失败.*指出了错误或遗漏.*修改了文件.*最后一次测试返回成功/);
  assert.equal(story.match(/修改了文件/g).length, 1);
  assert.doesNotMatch(story, /报告失败.*测试失败|重跑|修复/);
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
  assert.match(repeated, /文件改动前.*核查返回成功.*改动后.*核查.*返回成功/);
  assert.doesNotMatch(failed + parallel, /文件改动前|改动后/);
  assert.match(failed, /文件修改失败/);
  assert.match(parallel, /文件修改和核查.*重叠/);
});

test('缺少计时只描述记录排列，不把文件操作、终端记录猜成改写或测试', () => {
  const [story, mixed] = describe({
    tools: [{ kind: 'terminal', status: 'failed' }, { kind: 'file', status: 'success' }, { kind: 'terminal' }],
    messages: [{ role: 'user', content: '这里写错了' }],
  }, { tools: [tool('file', 0, 40, 'failed'), { kind: 'code', status: 'failed' }] });
  assert.match(story, /按记录顺序.*终端操作失败.*文件操作.*终端操作，未记录结果/);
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
  assert.match(story, /检索了资料.*未分类操作.*界面操作/);
  assert.match(story, /回答了提问/);
  assert.ok(empty.every(text => text === ''));
});

test('中间网页成功不能遮住末次终端结果，文件改动优先于普通读取', () => {
  const run = status => ({
    tools: [
      tool('terminal', 0, 20, 'failed'), tool('web', 50, 90),
      tool('file', 100, 150, 'success', 'edit'), tool('file', 180, 210, 'success', 'read'),
      tool('terminal', 300, 400, status),
    ],
  });
  const [success, failure, pending] = describe(run('success'), run('failed'), run('unknown'));
  for (const text of [success, failure, pending]) {
    assert.match(text, /终端操作失败.*访问了网页.*成功.*修改了文件.*最后一次终端操作/);
    assert.doesNotMatch(text, /文件读取|读取了文件|测试|核查|核验/);
  }
  assert.match(success, /最后一次终端操作返回成功。$/);
  assert.match(failure, /最后一次终端操作失败。$/);
  assert.match(pending, /最后一次终端操作未记录结果。$/);
});

test('更晚的测试或核验结果优先于中间成功，保留检查后发生的不同操作', () => {
  const testRun = (at, status) => tool('terminal', at, at + 4, status, 'test');
  const start = [testRun(0, 'failed'), tool('file', 10, 14, 'success', 'write'), testRun(20, 'success')];
  const [failed, unknown, after, changed] = describe(
    { tools: [...start, testRun(30, 'failed'), tool('file', 40, 44, 'success', 'read')] },
    { tools: [...start, testRun(30, 'unknown'), tool('file', 40, 44, 'success', 'read')] },
    { tools: [...start, tool('terminal', 30, 34, 'failed', 'verify'), tool('terminal', 40, 44)] },
    { tools: [testRun(0, 'success'), tool('file', 10, 14, 'success', 'edit'), testRun(20, 'unknown')] },
  );
  assert.match(failed, /测试失败.*写入了文件.*测试失败.*文件读取返回成功/);
  assert.match(unknown, /测试返回成功.*测试未记录结果.*文件读取返回成功/);
  assert.match(after, /核验失败.*终端操作返回成功/);
  assert.match(changed, /文件改动前.*测试返回成功.*测试未记录结果/);
  assert.doesNotMatch(unknown + changed, /最后一次测试返回成功|均返回成功/);
});

test('取消和中断只陈述记录中的状态，不把并行中的成功操作当成下一步', () => {
  const follow = [
    tool('browser', 10, 300),
    tool('web', 50, 70),
    tool('terminal', 60, 90, 'success', 'install'),
    tool('terminal', 100, 110, 'failed', 'build'),
  ];
  const [cancelled, interrupted, unknown] = describe(
    { tools: [tool('terminal', 20, 50, 'cancelled', 'run'), ...follow] },
    { tools: [...follow, tool('terminal', 20, 50, 'interrupted', 'run')] },
    { tools: [tool('terminal', 20, 50, secret), ...follow] },
  );
  assert.match(cancelled, /程序运行被取消.*取消后最早启动的是依赖安装.*构建失败/);
  assert.match(interrupted, /程序运行中断.*中断后最早启动的是依赖安装.*构建失败/);
  assert.doesNotMatch(cancelled + interrupted, /用户|取消后最早启动的是网页访问|中断后最早启动的是浏览器/);
  assert.doesNotMatch(unknown, /取消|程序运行|中断/);
});

test('重要的澄清、纠错与改向优先于进度消息，不把反问和条件句写成纠错', () => {
  const task = (...contents) => ({
    tools: [
      tool('search', 0, 10), tool('web', 100, 110),
      tool('file', 200, 210, 'success', 'edit'), tool('terminal', 300, 320, 'success', 'verify'),
    ],
    messages: contents.map((content, index) => ({
      role: 'user', timestamp: at(25 + index * 100), content: content + secret,
    })),
  });
  const [correction, expansion, question, changed] = describe(
    task('现在进度怎么样？', '这里写错了，另外加上说明。', '新目标是核验。'),
    task('我的意思是只看结果。', '另外加上图表。'),
    task('如果结果写错了，请检查。', '是不是这里写错了？', '请澄清一下。'),
    task('先不要继续，改为只检查。'),
  );
  assert.match(correction, /用户指出了错误或遗漏并追加了要求.*修改了文件.*用户提出了新的目标.*核验返回成功/);
  assert.match(expansion, /用户进一步说明了要求.*用户追加了要求.*修改了文件/);
  assert.doesNotMatch(correction + expansion, /进度|发来了新消息/);
  assert.doesNotMatch(question, /指出了错误|纠错|说明了要求/);
  assert.match(changed, /用户调整了要求/);
});

test('同刻混合结果不按输入排列编造顺序，时间矛盾降级为记录顺序', () => {
  const simultaneous = [tool('code', 0, 10, 'success', 'test'), tool('code', 0, 10, 'failed', 'test')];
  const [tied, mixed, invalid] = describe(
    { tools: simultaneous },
    { tools: [tool('terminal', 0, 2, 'failed'), tool('code', 5, 8, 'success', 'check'),
      tool('code', 5, 8, 'failed', 'lint')] },
    { tools: [{ ...tool('web', 0, 8, 'failed'), completed_at: at(50) }, tool('file', 20, 24)] },
  );
  assert.match(tied, /启动时刻相同.*测试.*成功.*失败/);
  assert.doesNotMatch(tied, /随后|失败后|第一次|最后一次|均返回成功/);
  assert.match(mixed, /失败后同时启动.*核查返回成功.*静态检查失败/);
  assert.match(invalid, /^按记录顺序.*网页访问失败.*下条记录是文件操作/);
  assert.doesNotMatch(invalid, /失败后|重叠/);
});

test('只识别本地闭集动作，陌生动作退回工具类别，普通重复调用用一句话概括', () => {
  const labels = {
    test: '测试', check: '核查', verify: '核验', build: '构建', lint: '静态检查',
    read: '文件读取', view: '图像查看', edit: '文件修改', write: '文件写入',
    search: '检索', install: '依赖安装', run: '程序运行', format: '代码格式化',
  };
  const rows = [...Object.keys(labels), secret, ['test'], { action: 'test' }].map(action => ({
    tools: [tool('web', 0, 8), tool('terminal', 20, 24, 'failed', action)],
  }));
  const tail = describe(...rows, {
    tools: Array.from({ length: 600 }, (_, i) => tool('file', 10 * i, 10 * i + 8, 'success', 'read')),
  }, { tools: [tool('terminal', 0, 20, 'success', 'build')] }, { tools: [tool('file', 0, 20)] });
  for (const label of Object.values(labels)) {
    assert.ok(tail.shift().includes(label + '失败'));
  }
  for (const text of tail.splice(0, 3)) assert.match(text, /终端操作失败/);
  const [simple, singleton, generic] = tail;
  assert.match(simple, /多次文件读取均返回成功/);
  assert.ok(simple.length < 24);
  assert.match(singleton, /构建返回成功/);
  assert.equal(generic, '');
});

test('同类终端操作按转折合并，用户回答后不重复普通调用，保留末次结果', () => {
  const run = status => ({
    tools: [
      tool('terminal', 0, 40), tool('terminal', 10, 50, 'failed'), tool('terminal', 60, 70),
      tool('terminal', 100, 110), tool('file', 120, 150, 'success', 'edit'),
      tool('terminal', 160, 180, status),
    ],
    messages: [{ role: 'user', timestamp: at(80), _answer: true, content: secret }],
  });
  const [success, failure, missing] = describe(run('success'), run('failed'), {
    tools: [tool('terminal', 0, 10, 'failed'), tool('web', 20, 35, 'unknown'), tool('web', 40, 80, 'unknown')],
  });
  for (const text of [success, failure]) {
    assert.equal(text.match(/终端操作/g).length, 2);
    assert.match(text, /终端操作失败.*同类操作返回成功.*用户回答了提问.*修改了文件.*最后一次终端操作/);
    assert.doesNotMatch(text, /运行时段|接下来启动的是终端操作/);
  }
  assert.match(success, /最后一次终端操作返回成功。$/);
  assert.match(failure, /最后一次终端操作失败。$/);
  assert.match(missing, /多次网页访问均未记录结果/);
  assert.equal(missing.match(/未记录结果/g).length, 1);
});

test('多组同时启动的混合结果占用大量篇幅时保留末次检查和末次操作', () => {
  const group = (start, states, checks = false) => states.flatMap(state => checks
    ? [tool('code', start, start + 4, state, 'lint'), tool('code', start, start + 4, state, 'build')]
    : [tool('database', start, start + 4, state), tool('browser', start, start + 4, state)]);
  const stopped = ['cancelled', 'failed', 'interrupted'];
  const states = [...stopped, 'success', 'unknown'];
  const [text] = describe({
    tools: [...group(0, stopped), ...group(10, states), ...group(20, [...stopped, 'success'], true), ...group(30, states)],
    messages: [
      { role: 'user', timestamp: at(12), content: '这里写错了，另外加上说明。' },
      { role: 'user', timestamp: at(26), content: '新目标是核验。' },
    ],
  });
  assert.match(text, /静态检查和构建.*失败.*最后同时返回的结果.*数据库操作和浏览器操作.*未记录结果/);
});
