import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { join } from 'node:path';
import test from 'node:test';
import { ResearchSchema } from '../public/research-schema.js';

const user = content => ({ role: 'user', content });
const task = (...messages) => ({ messages: messages.map(m => typeof m === 'string' ? user(m) : m) });
const marker = 'UnitPrivateCanary';
const order = '按周汇总订单，绘制折线图。';
const cost = '按月汇总费用，绘制柱状图。';
const first = '按月汇总订单并比较新老用户复购率';
const revise = '把复购率改成退款率，不要图';
const next = '新任务，修复登录';
const many = ['按天', '按周', '按月', '按季度', '按地区', '按渠道', '按模型', '按产品']
  .flatMap(by => ['订单', '交易明细', '销售额', '销量', '费用', '用量', '收支明细', '问卷结果', '工单']
    .map(item => by + '汇总' + item + '。')).join('');
const inputs = {
  left: task(order + cost),
  revisedWithChart: task(first, '把复购率改成退款率，并绘制柱状图。'),
  revisedWithWork: task(first, '把复购率改成退款率，再修复登录。'),
  scoped: task('修复登录，检查文档排版并保留原有配色。'),
  multipleGoals: task('检查文档排版。新任务，修复登录。新任务，修复登录。'),
  revoked: task('检查文档排版。新任务，修复登录。', '取消之前的任务。'),
  continuity: task('先看看这篇论文的背景吧。', '嗯行。', '现在帮我写一份实验报告。', '核对引用来源。'),
  launch: task('帮我给网站做个英文版，打包软件，然后把它部署到网站。'),
  cleanup: task('把表格去重。'),
  right: task('按周汇总订单，绘制柱状图。按月汇总费用，绘制折线图。'),
  single: task('按周汇总订单并绘制折线图，按月汇总费用并绘制柱状图。'),
  english: task('Summarize orders weekly and draw a line chart. Summarize costs monthly and draw a bar chart.'),
  meaning: task('比较新老用户的复购率而非退款率。'),
  later: task(first, revise, next),
  added: task(first, '进度如何？', '补充一下，请增加柱状图。', revise, '再把退款率换成转化率。', next, '再验证登录流程。'),
  changed: task('按周汇总订单。新任务，修复登录。', '改成退款率。'),
  alternate: task(first, '不是复购率，而是退款率。'),
  cancelled: task(order, '不要图了。'),
  revised: task('请修订报告，保留标题层级。'),
  richer: task(order + '按周汇总订单，绘制折线图，并核对图表与原始数据。'),
  unbound: task('比较新老用户的退款率。', '再比较不同渠道的转化率。', '改成留存率。'),
  support: task('查看日志，排查服务启动失败的原因，保留网络设置，提供回滚方案。'),
  conversion: task('把扫描件里的表格提取出来，导出成 Excel，保留原版式和公式。'),
  coding: task('给接口新增分页功能，保持接口向后兼容，为接口补充单元测试，覆盖空输入、非法输入和边界值。'),
  papers: task('检索相关论文，比较文献中的研究方法和结论，写一份综述，并附上原文链接。'),
  office: task('把会议录音整理成会议纪要，提取待办事项，并注明负责人和截止日期。'),
  deployAndCheck: task('请部署网站并检查是否上线。'),
  webCheck: task('检查网站是否部署。'),
  webStatus: task('网站上线了吗？'),
  webPlan: task('请给我一个部署网站的方案。'),
  trainingStatus: task('模型训练完成了吗？'),
  webDeploy: task('请直接部署网站。'),
  cancelMore: task(order, '取消之前的任务。请修复登录。'),
  keep: task(order, '不要取消之前的任务。'),
  skipChart: task(order, '不要图了。请核对引用来源。'),
  rescope: task(order, '改成按月汇总费用。'),
  recompare: task('比较新老用户的复购率。', '改为比较不同渠道的退款率。'),
  general: task('检查文档排版，调整页面交互，改进模型训练。'),
  learning: task('请讲解这道习题。制定一份学习计划。整理课堂笔记。'),
  desktop: task('请清理磁盘空间，整理桌面文件。配置代理设置。安装浏览器插件。'),
  repeated: task(order.repeat(12) + cost, '再按周汇总订单，绘制折线图。'),
  noise: task(order, { role: 'assistant', content: cost }, { role: 'tool', content: cost },
    { ...user(cost), _answer: true }, '继续。', '进度如何？', '请比较不同模型的延迟。'),
  masked: { ...task(order + '项目名称 ' + marker + '，路径 C:\\' + marker + '\\file.csv。' +
    '\n~~~python\nprint("按天汇总费用，绘制柱状图。")\n~~~'), cost_usd: 288.765, status: 'success' },
  cap: task(many, '新任务，修复登录。'),
};
const ignored = [
  null, {}, { messages: [] }, { messages: 'not an array' }, task('你好！', '继续。', '还有吗？'),
  task('我只想知道怎么按周汇总订单，绘制折线图。'), task('不要按周汇总订单，绘制折线图。'),
  task('请用一个例子说明：' + order), task('请解释下面的需求：\n' + order),
  task('请看看这个实例：检查文档排版。'), task('范例说明：\n' + order),
  task({ ...user(order), isForwarded: true }, '再增加柱状图。'),
  task('继续。', '再补充一张折线图。'),
  task('以下是测试样例：' + order), task('请翻译下面的文字：' + order),
  task('客户反馈：' + order), task('用户说：' + order), task('订单号为 123456789，' + order),
  task('输入如下：\n' + order), task('> ' + order), task('~~~python\n' + order + '\n~~~'),
  task({ role: 'assistant', content: order }), task({ ...user(order), _answer: true }),
  task({ ...user(order), isForwarded: true }), task({ ...user(order), isCompactSummary: true }),
  { ...task(order), source: 'automation' }, { ...task(order), settlement: {} },
  task(order + marker.repeat(1800)), task('订单。按周。折线图。退款率。'),
];
const program = [
  'import sys, json, runpy, copy',
  'sys.path.insert(0, ".")',
  'from modelcost_stats.work_units import describe_units',
  'from modelcost_stats import extract_task',
  'cases, ignored = json.load(sys.stdin)',
  'original = copy.deepcopy(cases)',
  'rows = {key: describe_units(raw) for key,raw in cases.items()}',
  'assert original == cases',
  'prepared = runpy.run_path("prepare-stats.py")["prepared"]',
  'for key in ("left", "right", "later", "general"):',
  '    raw = cases[key]',
  '    base = extract_task(raw)',
  '    result = prepared(raw,base,True)',
  '    assert result["units"] == rows[key] and "units" not in result["fields"]',
  '    assert "units" not in prepared(raw,base,False)',
  'for key in ("webStatus", "webCheck", "webPlan", "trainingStatus", "cancelMore"):',
  '    raw = cases[key]',
  '    story = prepared(raw,extract_task(raw),True)["brief"]',
  '    assert all(t not in story for t in ("用户希望部署", "提供可用的软件", "如何部署", "用户希望训练")), story',
  '    if key == "cancelMore": assert "撤销" in story and "汇总订单" not in story',
  'print(json.dumps([rows, [n for n,t in enumerate(ignored) if describe_units(t)]]))',
].join('\n');
const result = spawnSync(process.platform === 'win32' ? 'python' : 'python3',
  ['-X', 'utf8', '-B', '-I', '-S', '-c', program], {
    cwd: join(import.meta.dirname, '../src'), input: JSON.stringify([inputs, ignored]),
    encoding: 'utf8', timeout: 30000, windowsHide: true,
  });
assert.ok(!(result.stdout + result.stderr).includes(marker));
assert.equal(result.status, 0, result.stderr);
const [rows, unexpected] = JSON.parse(result.stdout);

test('每条工作保留自己的对象、分组和图表，交换两张图得到不同结果', () => {
  assert.deepEqual(rows.left, [['initial', 'summarize', order], ['initial', 'summarize', cost]]);
  assert.deepEqual(rows.right, [['initial', 'summarize', '按周汇总订单，绘制柱状图。'],
    ['initial', 'summarize', '按月汇总费用，绘制折线图。']]);
  assert.deepEqual(rows.single, rows.left);
  assert.deepEqual(rows.english, rows.left);
  assert.deepEqual(rows.meaning, [['initial', 'compare', '比较新用户和老用户的复购率。']]);
});

test('保留最初比较指标和更正记录，换题后不沿用旧目标，模糊更正不猜测对象', () => {
  assert.deepEqual(rows.later, [
    ['initial', 'summarize', '按月汇总订单。'], ['initial', 'compare', '比较新用户和老用户的复购率。'],
    ['revision', 'compare', '将新用户和老用户的比较指标由复购率改为退款率，无需绘制图表。'],
    ['new_goal', 'fix', '修复登录功能。'],
  ]);
  assert.deepEqual(rows.added.map(([role]) => role),
    ['initial', 'initial', 'addition', 'revision', 'revision', 'new_goal', 'verification']);
  assert.match(rows.added[4][2], /新用户和老用户.*由退款率改为转化率/);
  assert.deepEqual(rows.changed.map(([role]) => role), ['initial', 'new_goal']);
  assert.match(rows.alternate[2][2], /由复购率改为退款率/);
  assert.deepEqual(rows.cancelled[1], ['revision', 'revise', '取消先前要求的图表。']);
  assert.deepEqual(rows.unbound.map(([role]) => role), ['initial', 'addition']);
});

test('保留输入、约束和验收标准，不将附件和条件拆成无对象操作', () => {
  assert.equal(rows.support.length, 1);
  assert.match(rows.support[0][2], /日志中查找服务故障.*网络设置.*回退途径/);
  assert.equal(rows.conversion.length, 1);
  assert.match(rows.conversion[0][2], /扫描件.*电子表格.*排版.*公式/);
  assert.equal(rows.coding.length, 2);
  assert.match(rows.coding[0][2], /分页查询.*向后兼容/);
  assert.match(rows.coding[1][2], /接口补充单元测试.*边界值.*空输入.*异常输入/);
  assert.deepEqual(rows.papers.map(([, action]) => action), ['search', 'compare', 'create']);
  assert.match(rows.papers[2][2], /综述.*来源链接/);
  assert.equal(rows.office.length, 2);
  assert.match(rows.office[1][2], /待办.*负责人和期限/);
});

test('日常研究、开发、学习和桌面操作的动作与本句对象同时出现', () => {
  assert.deepEqual(rows.general, [['initial', 'review', '检查文档排版。'],
    ['initial', 'revise', '调整页面交互。'], ['initial', 'optimize', '优化模型训练。']]);
  assert.deepEqual(rows.learning.map(([, action]) => action), ['explain', 'plan', 'execute']);
  assert.deepEqual(rows.desktop.map(([, , text]) => text),
    ['清理磁盘空间。', '整理桌面文件。', '配置代理设置。', '安装浏览器插件。']);
});

test('更正不吞掉后半句，交付条件不跨动作，去重和撤销局限在本次目标', () => {
  assert.match(rows.revisedWithChart.at(-1)[2], /由复购率改为退款率，绘制柱状图/);
  assert.deepEqual(rows.revisedWithWork.at(-1), ['addition', 'fix', '修复登录功能。']);
  assert.deepEqual(rows.scoped, [['initial', 'fix', '修复登录功能。'],
    ['initial', 'review', '检查文档排版，保留原有配色。']]);
  assert.deepEqual(rows.multipleGoals.map(([role]) => role), ['initial', 'new_goal', 'new_goal']);
  assert.deepEqual(rows.revoked, [['initial', 'review', '检查文档排版。']]);
  assert.deepEqual(rows.continuity.map(([role]) => role), ['initial', 'addition', 'verification']);
  assert.deepEqual(rows.launch.map(([, , phrase]) => phrase), ['为网站增加英文版。', '打包软件。', '部署网站。']);
  assert.equal(rows.cleanup[0][1], 'revise');
});

test('状态查询、方案和执行请求分别归类，取消及更正后优先使用明确的新对象', () => {
  assert.deepEqual(rows.deployAndCheck.map(([, action]) => action), ['execute', 'review']);
  assert.equal(rows.webDeploy[0][1], 'execute');
  assert.equal(rows.webPlan[0][1], 'plan');
  for (const key of ['webCheck', 'webStatus', 'trainingStatus']) assert.equal(rows[key][0][1], 'review', key);
  assert.deepEqual(rows.cancelMore, [['addition', 'fix', '修复登录功能。']]);
  assert.deepEqual(rows.keep, [rows.left[0]]);
  assert.equal(rows.skipChart.at(-1)[0], 'verification');
  assert.deepEqual(rows.rescope.at(-1), ['revision', 'summarize', '按月汇总费用。']);
  assert.deepEqual(rows.recompare.at(-1), ['revision', 'compare', '比较不同渠道的退款率。']);
});

test('所有工作项均满足协议，不携带私有输入、费用或执行结果，缺证据时留空', () => {
  assert.deepEqual(unexpected, []);
  assert.deepEqual(rows.repeated, rows.left);
  assert.equal(rows.richer.length, 1);
  assert.match(rows.richer[0][2], /核对图表和原始数据/);
  assert.deepEqual(rows.revised, [['initial', 'revise', '修订报告内容，沿用原稿的章节结构。']]);
  assert.deepEqual(rows.masked, [rows.left[0]]);
  // “请比较”是后续真实用户指令。回答、工具和进度询问中的任务不参与。
  assert.deepEqual(rows.noise, [rows.left[0], ['addition', 'compare', '比较不同模型的延迟。']]);
  assert.equal(rows.cap.length, 64);
  assert.ok(rows.cap.some(([role]) => role === 'new_goal'));
  for (const [name, items] of Object.entries(rows)) {
    assert.ok(items.length > 0 && items.length <= 64, name);
    for (const item of items) {
      assert.ok(ResearchSchema.validUnit(item), name);
      assert.doesNotMatch(item[2], /C:\\|file\.csv|288\.765|成功|已完成|print\(/);
    }
  }
});
