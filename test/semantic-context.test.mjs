import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { join } from 'node:path';
import test from 'node:test';
import { validBrief } from '../public/brief-privacy.js';

const marker = 'InternalCanaryPrivate';
const user = content => ({ role: 'user', content });
const assistant = content => ({ role: 'assistant', content });
const task = (...messages) => ({ messages: messages.map(m => typeof m === 'string' ? user(m) : m) });
const repeat = '请把近三个月的订单按周汇总，画一张折线图，比较新用户和老用户的复购率。';
const refund = repeat.replace('复购率', '退款率');
const compare = '比较新用户和老用户的复购率';
const fixtures = {
  repeat: task(repeat),
  refund: task(refund),
  orderData: task('把订单数据按月汇总，导出汇总表。'),
  orderCount: task('把订单数量按月汇总，导出汇总表。'),
  anonymous: task('请把近 90 天的订单按周汇总，画一张折线图，比较新用户和老用户的复购率。' +
    '项目名称 ' + marker + '，邮箱 name@example.invalid，路径 C:\\' + marker + '\\sales.csv。' +
    '\n~~~python\nprint("比较新用户和老用户的退款率")\n~~~'),
  english: task('Aggregate the orders by week, plot a line graph and compare repeat purchase rates ' +
    'for new vs. returning customers.'),
  sales: task('按地区汇总销售额，绘制柱状图，并核对图表与原始数据是否一致。'),
  channels: task('请按月汇总销售数据，比较不同渠道的转化率。'),
  models: task('Compare the accuracy and cost of two models. Include a table.'),
  latency: task('对比两个模型的吞吐量和延迟，保留旧配置。'),
  reviews: task('请把用户反馈按主题分类，统计每类的数量及占比，输出汇总表。'),
  tickets: task('请把工单按优先级分类，统计每类的数量。'),
  meeting: task('把会议录音整理成会议纪要，提取待办事项，并注明负责人和截止日期。'),
  evidence: task('检索相关论文，比较文献中的研究方法和结论，写一份综述，并附上原文链接。'),
  writing: task('请润色论文摘要，保持原有章节结构，保留数字和引用。'),
  long: task('请把长文压缩成摘要。原文：' + '不属于任务的内容。'.repeat(400) + refund,
    assistant('我会绘制折线图。'), '下一版请把多轮评审意见整理成一份修改清单。', '再逐条回复审稿意见。'),
  operations: task('查看日志，排查服务启动失败的原因，保留网络设置，提供回滚方案。'),
  backup: task('备份数据库并验证备份可以恢复，检查服务能正常响应。'),
  code: task('给接口新增分页功能，保持接口向后兼容，为接口补充单元测试，覆盖空输入、非法输入和边界值。'),
  regression: task('请修复登录失败的问题并补充回归测试，覆盖非法输入和超时重试。'),
  later: task('按周汇总订单。', assistant(refund), '另外请比较新老用户的复购率。', '再画折线图。',
    '新任务，比较退款率。', '再画饼图。'),
  repeated: task(repeat, '再画折线图，比较新老用户的复购率和退款率。'),
  laterOnly: task('请分析这批数据。', '再画一张柱状图。'),
  limited: task('请按周汇总订单，比较新老用户的复购率但不比较退款率。不画折线图。'),
  constrained: task('不要按周汇总订单，但要比较不同渠道的复购率。'),
  excluded: task('请比较新老用户的复购率而非退款率。'),
  excludedVerb: task('请比较新老用户的复购率，而非比较退款率。'),
  reverse: task('请比较新老用户的退款率而不是复购率。'),
  both: task('请比较新老用户的复购率和退款率。'),
  instead: task('Compare repurchase rates for new and returning users instead of refund rates.'),
  rather: task('Compare repurchase rates for new and returning users rather than comparing refund rates.'),
  before: task('Instead of comparing refund rates, compare repurchase rates for new and returning users.'),
  chartChoice: task('请按周汇总订单而非按天汇总，绘制折线图而不是柱状图。'),
  noCross: task('按周汇总订单。', '补充一下，比较新用户和老用户。', '另一个任务，统计退款率。'),
  changed: task('按周汇总订单。', '另外，请画一张折线图。新任务，迁移历史记录。'),
};
const ignored = [
  task('请只解释如何按周汇总订单，画一张折线图，比较新老用户的复购率。'),
  task('请解释下面的需求：\n' + repeat),
  task('请用一个例子说明：' + refund),
  task('请举例说明：\n' + refund),
  task('—— 例子 ——\n' + refund),
  task('请把这段话翻译成英文：' + repeat),
  task('请查看示例：' + repeat),
  task('只想知道按周汇总订单，画一张折线图，比较新老用户的退款率是什么意思？'),
  task('只审核按周汇总订单的脚本是否正确，别运行。'),
  task('请不要按周汇总订单，画一张折线图，比较新老用户的复购率。'),
  task('不要备份数据库，也不部署服务到测试环境。'),
  task('Explain how to aggregate orders by week, plot a line chart and compare refund rates.'),
  task('Do not compare the accuracy of different models or create a bar chart.'),
  task('用户说：' + repeat), task('客户反馈：' + refund), task('订单号为 9283937，' + repeat),
  task(assistant(refund)), task({ ...user(refund), isCompactSummary: true }),
  task({ ...user(refund), _answer: true }), task({ ...user(refund), isForwarded: true }),
  task('这里是一段代码。\n~~~python\nprint("' + repeat + '")\n~~~'),
  task('输入如下：\n' + repeat),
  task('订单。按周。折线图。复购率。'),
  task('比较新老用户。退款率。'),
];
const program = [
  'import json, sys, runpy',
  'sys.path.insert(0,".")',
  'from modelcost_stats import extract_task',
  'from modelcost_stats.context_story import describe_context, valid_context',
  'prepare = runpy.run_path("prepare-stats.py")["prepared"]',
  'fixtures, ignored = json.load(sys.stdin)',
  'out = {}',
  'for key, raw in fixtures.items():',
  '    context = describe_context(raw)',
  '    assert context and valid_context(context), key',
  '    assert not valid_context(context + "后续要求" + "任意原话。")',
  '    row = extract_task(raw)',
  '    brief = prepare(raw,row,True)["brief"]',
  '    out[key] = [context, brief]',
  'print(json.dumps([out, [index for index,raw in enumerate(ignored) if describe_context(raw)]]))',
].join('\n');
const result = spawnSync(process.platform === 'win32' ? 'python' : 'python3',
  ['-X', 'utf8', '-B', '-I', '-S', '-c', program], {
    cwd: join(import.meta.dirname, '../src'), input: JSON.stringify([fixtures, ignored]),
    encoding: 'utf8', timeout: 30000, windowsHide: true,
  });
assert.ok(!(result.stdout + result.stderr).includes(marker));
assert.equal(result.status, 0, result.stderr);
const [rows, matched] = JSON.parse(result.stdout);
const texts = Object.fromEntries(Object.entries(rows).map(([key, [text]]) => [key, text]));

test('同一种图表和分组也保留不同指标，中文和英文指令等价', () => {
  assert.equal(texts.repeat, '目标是按周汇总订单，同时' + compare + '。交付时需要绘制折线图。');
  assert.equal(texts.refund, texts.repeat.replace('复购率', '退款率'));
  assert.match(texts.orderData, /按月汇总订单。/);
  assert.match(texts.orderCount, /按月汇总订单量。/);
  assert.equal(texts.english, texts.repeat);
  assert.equal(texts.anonymous, texts.repeat);
  assert.match(rows.repeat[1], /按周汇总订单.*新用户和老用户的复购率.*绘制折线图/);
  assert.match(rows.refund[1], /按周汇总订单.*新用户和老用户的退款率.*绘制折线图/);
  assert.match(texts.sales, /按地区汇总销售额.*绘制柱状图.*验收时要核对图表和原始数据/);
  assert.match(texts.channels, /按月汇总销售数据.*比较不同渠道的转化率/);
  assert.match(texts.models, /比较不同模型的准确率和成本.*表格/);
  assert.match(texts.latency, /比较不同模型的延迟和吞吐量.*沿用原来的配置/);
});

test('分类、写作和研究说明材料、产物与保留条件', () => {
  assert.match(texts.reviews, /按主题归类用户反馈.*每个类别的数量和占比.*表格/);
  assert.match(texts.tickets, /按优先级整理工单.*统计每个类别的数量/);
  assert.match(texts.meeting, /会议记录整理纪要.*提取待办事项.*负责人和期限/);
  assert.match(texts.evidence, /检索相关研究并撰写文献综述.*研究方法和结论.*来源链接/);
  assert.match(texts.writing, /润色论文摘要.*保留原文中的引用和数据.*章节结构/);
  assert.match(texts.long, /^目标是把长文压缩成摘要。后续要求/);
  assert.match(texts.long, /多轮反馈合并为修改清单/);
  assert.match(texts.long, /逐条回应评审意见/);
  assert.doesNotMatch(texts.long, /订单|折线图|退款/);
});

test('运维、接口开发、兼容性和验收目标保持可区分', () => {
  assert.match(texts.operations, /日志中查找服务故障.*保留当前网络设置.*回退途径/);
  assert.match(texts.backup, /数据库制作备份.*验收时要验证备份能否成功恢复.*检查服务能否正常响应/);
  assert.match(texts.code, /接口增加分页查询.*接口补充单元测试.*保持接口向后兼容.*验收时要/);
  for (const item of ['边界值', '空输入', '异常输入']) assert.ok(texts.code.includes(item));
  assert.match(texts.regression, /修复登录失败.*补充回归用例.*异常输入.*重试行为/);
});

test('只把可归于同一任务的新增要求放在后面，不把不同消息的对象和指标拼接起来', () => {
  assert.equal(texts.later, '目标是按周汇总订单。后续要求' + compare + '，并绘制折线图。');
  assert.match(rows.later[1], /按周汇总订单。.*后续要求比较新用户和老用户的复购率/);
  assert.equal(texts.repeated, texts.repeat + '后续要求比较新用户和老用户的退款率。');
  assert.equal(texts.laterOnly, '后续要求绘制柱状图。');
  assert.equal(texts.limited, '目标是按周汇总订单，同时' + compare + '。');
  assert.equal(texts.constrained, '目标是比较不同渠道的复购率。');
  assert.equal(texts.noCross, '目标是按周汇总订单。');
  assert.equal(texts.changed, '目标是按周汇总订单。后续要求绘制折线图。');
  assert.deepEqual(matched, [], '忽略的样本被识别为执行要求');
});

test('排除项只在当前分句生效，明确同时比较的指标仍然保留', () => {
  for (const key of ['excluded', 'excludedVerb', 'instead', 'rather', 'before']) {
    assert.equal(texts[key], '目标是' + compare + '。', key);
    assert.doesNotMatch(rows[key][1], /退款率/);
  }
  assert.equal(texts.reverse, '目标是比较新用户和老用户的退款率。');
  assert.equal(texts.both, '目标是' + compare + '和退款率。');
  assert.equal(texts.chartChoice, '目标是按周汇总订单。交付时需要绘制折线图。');
});

test('实际草稿通过提交端过滤，原文、代码、路径和参数不出现在文本中', () => {
  for (const [key, [context, brief]] of Object.entries(rows)) {
    assert.ok(context.length <= 260 && context.endsWith('。'), key);
    assert.ok(validBrief(brief), key);
    assert.doesNotMatch(brief, /name@example|sales\.csv|C:\\|不属于任务|三个月|90 天|print\(/);
  }
});
