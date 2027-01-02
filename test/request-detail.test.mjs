import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { join } from 'node:path';
import test from 'node:test';
import { ResearchSchema } from '../public/research-schema.js';

const marker = 'RedactionCanaryPrivate';
const user = content => ({ role: 'user', content });
const image = text => user([{ type: 'input_image', url: 'https://example.invalid/' + marker },
  { type: 'input_text', text }]);
const compare = '比较新用户和老用户的复购率。';
const reference = '改成退款率。';
const header = name => '# Files mentioned by the user:\n合并 PR ' + name + '.md\n## My request:\n请翻译这份文档。';
const examples = {
  location: '文档放在哪里？', badScript: '这个脚本为什么运行失败？', symbol: '图标是什么意思？',
  problem: '这道题的解法是什么？', lab: '如何写实验报告？', event: '比赛什么时候报名？',
  volume: '这次用了多少 token？', talk: '为什么会话中断了？', chooseZip: '有什么工具可以打开压缩包？',
  code: 'What does this code do?', progress: '那个文件处理完了吗？', clone: '这句示例：文档放在哪里？',
  repeat: ['讲解课程习题。', '那个文件处理完了吗？'],
  direct: '请帮我在电脑上安装插件。', status: '安装插件成功了吗？', statusEN: 'Is the plugin installed?',
  ability: '能否安装插件？', method: '如何安装插件？', methodEN: 'How do I install the plugin?',
  cause: '这个插件为什么加载失败？', logs: '模型训练的日志在哪里？', capacity: '能训练多大的模型？',
  availability: '检查模型是否可用。', checkSite: '请确认网站是否已经部署。', checkIf: 'Check if the site is deployed.',
  checkPush: '请确认已推送代码。', checkMerge: '确认 PR 已合并。', checkUpload: '请查一下上传数据集是否成功。',
  solve: '怎么修复登录失败？', migration: '怎么迁移数据？', plan: '请制定数据迁移方案。',
  select: '给我推荐一个插件。', learn: '我需要上传哪些文件？', date: '不要搜索，告诉我这个是什么时候发布的。',
  fix: '请修复下载数据集失败的问题。', launch: '请修复打开桌面应用时出现的异常。',
  build: '开发上传文件的功能。', button: '增加下载文件的按钮。', feature: '开发一个用于合并 PR 的插件。',
  script: '请写一个下载数据集的脚本。', analyze: '请分析我上传的数据集。', discussion: '请查找提到合并 PR 的对话记录。',
  issue: '解决所有 issue 和 PR。', review: '请审查修复这个 issue 的 PR。', conflict: '请解决 PR 的合并冲突。',
  paired: '请审查 PR 并合并，不要发版。', get: '请下载数据集并运行脚本。', link: '查看 https://example.invalid/' + marker,
  report: '帮我完成这个实验报告，不要改它的格式。', file: '请把报告.docx转成PDF。',
  title: '附件：合并 PR 说明.md，请审查代码。', first: header(marker), renamed: header('OtherName'),
  web: '制作一个适合在课堂上展示的动态网页，以 HTML 文件形式给出。', search: '帮我找找有没有相关论文。',
  papers: '搜一搜这篇论文。', grade: '点评这份演示文稿。', compress: '压缩图片。', archive: '把文件夹打包。',
  shot: image('这张图是什么意思？'), error: image('解决一下这个问题。'),
  advice: '帮我清理磁盘的空间，先只给我一个清理方案。',
  later: ['你好', '请帮我翻译文档。'], push: ['请审查代码。', '请推送代码。'],
  self: '我自己合并 PR，你审查代码。', clear: [compare, '取消之前的任务。'],
  keep: [compare, '取消之前的任务了吗？'], keep2: [compare, '我自己改成退款率。'], keep3: [compare, '请检查是否改成退款率。'],
  blocked: [compare, '聊天记录：请合并 PR。', reference],
  forwarded: [compare, { ...user('检查文档。'), isForwarded: true }, reference],
  resumed: [compare, { ...user('检查文档。'), isForwarded: true }, '请翻译文档。'],
  cut: [compare, '文'.repeat(18000), reference],
  chat: ['你好', '好的', '继续。'], question: '怎么弄？', vague: '请检查一下。', media: image(''),
  bare: '部署网站.docx', input: '用户输入如下：安装插件', history: '我自己安装插件',
};
const deny = [
  '我准备安装插件。', '我来负责合并 PR。', '我会自己提交改动。', '我来压缩图片。', 'I will push the code.',
  '我自己打开网页。', '我自己备份文件。', '我打开了网页。', '我上传了数据集。', '我处理了 issue。',
  '我之前的要求是下载数据集。', '他要求安装插件。', '用户说要部署网站。', '请用户自己安装插件。',
  '请检查以下聊天记录：\n请上传数据集。', '请检查下面的要求：合并 PR。', '这是一个样例，请上传数据集。',
  '不要下载数据集。', '不要合并 PR。', '安装插件失败的说明。', '网站部署失败了。', '模型训练。',
  '文件名：合并 PR 的步骤.txt', 'src/安装插件.py', '截图快捷键是什么？', 'https://example.invalid/install',
  '~~~text\n请安装插件\n~~~', '“上传数据集”', '系统消息：请安装插件。', '工具返回：请安装插件。',
  header(marker) + '\n## My request:\n安装插件。', '安装插件' + marker.repeat(1200),
  { ...user('下载数据集'), isMeta: true }, { ...user('安装插件'), _answer: true }, { role: 'assistant', content: '合并 PR' },
];
const tasks = entries => entries.map(value => ({ messages: [value].flat().map(
  part => typeof part === 'string' ? user(part) : part) }));
const code = [
  'import json, sys, runpy, copy',
  'p=runpy.run_path("src/prepare-stats.py")["prepared"]',
  'from modelcost_stats import extract_task',
  'def check(raw):',
  '    orig=copy.deepcopy(raw)',
  '    fields=extract_task(raw)',
  '    stats=p(raw, fields, False)',
  '    result=p(raw, fields, True)',
  '    assert raw == orig and result.pop("fields") == stats and len(stats)==789',
  '    return result',
  'print(json.dumps([check(x) for x in json.load(sys.stdin)]))',
].join('\n');
const run = spawnSync(process.platform === 'win32' ? 'python' : 'python3', ['-B', '-I', '-S', '-X', 'utf8', '-c', code], {
  cwd: join(import.meta.dirname, '..'), input: JSON.stringify(tasks([...Object.values(examples), ...deny])),
  encoding: 'utf8', timeout: 30000, windowsHide: true,
});
assert.equal(run.status, 0, run.stderr);
const rows = JSON.parse(run.stdout);
const e = Object.fromEntries(Object.keys(examples).map((name, i) => [name, rows[i]]));
const actions = name => (e[name].units ?? []).map(unit => unit[1]);
function expect(names, ...wanted) { for (const key of names.split(' ')) assert.deepEqual(actions(key), wanted, key); }

test('位置、材料和用量问句保留可核对象，泛进度及样例不作为新工作', () => {
  expect('location', 'search');
  expect('badScript symbol problem lab talk code', 'explain');
  expect('event volume', 'review');
  expect('chooseZip', 'recommend');
  expect('progress clone');
  assert.match(e.progress.brief, /首问询问进展/);
  assert.match(e.lab.brief, /实验报告的编写方法/);
  assert.match(e.badScript.brief, /脚本出现异常的原因/);
  assert.match(e.event.brief, /竞赛时间安排/);
  assert.match(e.code.brief, /代码的作用/);
  assert.ok(!e.repeat.units?.some(unit => unit[0] !== "initial"));
});

test('方法、状态、原因、必要性和方案不等于执行，也不重复计入兜底项', () => {
  expect('direct', 'execute');
  expect('status statusEN ability capacity availability checkSite checkIf checkPush checkMerge checkUpload date', 'review');
  expect('method methodEN cause solve migration learn', 'explain');
  expect('logs', 'search');
  expect('plan advice', 'plan');
  expect('select', 'recommend');
  for (const key of ['select', 'method', 'checkUpload', 'learn', 'checkMerge', 'plan', 'build']) {
    assert.doesNotMatch(e[key].brief, /用户希望|提供可用的软件|提供文件/);
  }
});

test('区分外层修复、开发、分析、检索、审查与被提及的动作，保留独立并列指令', () => {
  expect('fix launch conflict error', 'fix');
  expect('build button feature script report web', 'create');
  expect('analyze', 'analyze');
  expect('discussion papers search', 'search');
  expect('issue', 'execute', 'execute');
  expect('self title link review grade', 'review');
  expect('paired', 'review', 'merge');
  expect('get', 'execute', 'execute');
  expect('shot', 'explain');
  expect('archive', 'execute');
  expect('file compress', 'convert');
  assert.match(e.paired.brief, /暂不发布版本/);
  assert.match(e.web.brief, /动态网页.*网页文件/);
  assert.match(e.report.brief, /实验报告.*保留原有格式/);
});

test('追加有单独来源，撤销询问不改变要求，转发、屏蔽和截断后不借用旧对象', () => {
  expect('later', 'translate');
  expect('push', 'review', 'execute');
  expect('resumed', 'compare', 'translate');
  expect('blocked forwarded cut keep keep2 keep3', 'compare');
  assert.equal(e.later.units[0][0], 'addition');
  assert.match(e.later.brief, /后续追加：翻译文档/);
  assert.doesNotMatch(e.later.brief, /首问涉及|证据不足/);
  assert.match(e.clear.brief, /撤销/);
  assert.doesNotMatch(e.keep.brief, /撤销/);
});

test('零项只附本机受控原因；文件名、引文、转述、主体和代码不反推执行', () => {
  expect('first renamed', 'translate');
  assert.deepEqual(e.first, e.renamed);
  expect('bare input history clear chat question vague media');
  for (const key of ['bare', 'input', 'history']) assert.doesNotMatch(e[key].brief, /部署|安装|配置开发工具|用户希望/);
  assert.equal(e.clear.gap, 'cancelled');
  assert.equal(e.chat.gap, 'interaction');
  assert.equal(e.vague.gap, 'unlinked');
  assert.equal(e.question.gap, 'inquiry');
  assert.equal(e.media.gap, 'no_text');
  assert.deepEqual(rows.slice(Object.keys(examples).length).flatMap((row, i) => row.units ? [i] : []), []);
  assert.doesNotMatch(run.stdout + run.stderr, /RedactionCanary|OtherName|https?:|example.invalid|docx|.md/);
  for (const row of rows) {
    assert.ok(ResearchSchema.validBrief(row.brief));
    assert.ok(Boolean(row.gap) !== Boolean(row.units));
    assert.ok((row.units ?? []).every(ResearchSchema.validUnit));
  }
});
