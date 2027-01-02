import assert from 'node:assert/strict';
import test from 'node:test';
import { createResearch } from '../public/research-aggregate.js';
import { ResearchSchema } from '../public/research-schema.js';
import { createResearchInsights } from '../scripts/research-insights.mjs';

function read(stats) {
  const csv = stats.csv();
  assert.ok(csv.startsWith('\uFEFF分层,组别,交叉组别,组内记录数,可读反馈条数,'));
  const [header, ...lines] = csv.slice(1).trimEnd().split('\r\n');
  const names = header.split(',');
  return lines.map(line => {
    const cells = line.split(',');
    assert.equal(cells.length, names.length);
    assert.ok(cells.every(cell => !/^[=+@-]/.test(cell)));
    return Object.fromEntries(names.map((name, i) => [name, cells[i]]));
  });
}

function metric(rows, what, axis = '总体', label = '全部', cross = '') {
  const matches = rows.filter(row => row.指标 === what && row.分层 === axis && row.组别 === label && row.交叉组别 === cross);
  assert.equal(matches.length, 1, [what, axis, label, cross].join('/'));
  return matches[0];
}

function ratio(rows, ...query) {
  const row = metric(rows, ...query);
  return [row.分子 === '' ? null : Number(row.分子), Number(row.分母)];
}

const blank = width => Object.fromEntries(ResearchSchema.fields.slice(0, width).map(f => [f.key, null]));
const priced = { calls: 1, std_coverage: 1, usage_gap_reported: false };
const fix = ['initial', 'fix', '修复登录功能。'];

test('无记录、旧版 600 字段、未知与明确的零不混淆；比例门槛按指标分母而非总量', () => {
  const stats = createResearchInsights();
  assert.deepEqual(read(stats), []);
  assert.match(stats.markdown(), /暂无记录/);
  const base = { ...blank(ResearchSchema.baseCount), tool_calls: 0, tool_failures: 0, has_correction: true };
  const record = createResearch().add(base, '【记录】现有证据不足以还原任务内容，请在本机核对。');
  for (let i = 0; i < 9; i++) stats.add(base, record);
  assert.doesNotMatch(stats.markdown(), /%|NaN|Infinity/);
  assert.ok(read(stats).every(r => !r['比例（%）']));
  stats.add(null);
  const rows = read(stats);
  assert.deepEqual(ratio(rows, '有工作项', '工作项数', '0 项'), [0, 10]);
  assert.equal(metric(rows, '有工作项')['比例（%）'], '0.0');
  assert.deepEqual(ratio(rows, '有工具调用'), [0, 9]);
  assert.equal(metric(rows, '有工具调用')['比例（%）'], '');
  for (const key of ['工具曾失败', '有可读反馈', '仅纠错', '助手自报检查', '至少部分采用', '超过5分']) {
    assert.deepEqual(ratio(rows, key), [null, 0]);
    assert.equal(metric(rows, key).可读反馈条数, '');
  }
});

test('只用白名单标签，不读正文、模型或工作项内容，不信任原型名、任意字符串及超限尾项', () => {
  const stats = createResearchInsights();
  const marker = '=PrivateCanary,\r\n# 伪造标题';
  const forbidden = () => assert.fail('不应读取原文或模型');
  const unit = Object.defineProperty([...fix], 2, { get: forbidden });
  const record = { category: marker, difficulty: 'constructor', get text() { forbidden(); }, get model() { forbidden(); },
    units: [unit, [marker, 'create', marker], ['__proto__', 'fix', ''], ['addition', 'toString', ''],
      ['initial', marker, ''], ['new_goal', 'create'], {}, null] };
  stats.add({ category: '__proto__', difficulty: marker, after_adoption: marker, after_delivery_source: marker,
    get model_label() { forbidden(); } }, record);
  stats.add({}, { category: marker, units: [...Array(64).fill(unit), ['addition', 'create', marker]] });
  const rows = read(stats);
  assert.deepEqual(ratio(rows, '有工作项', '首问类别', '未知'), [2, 2]);
  assert.deepEqual(ratio(rows, '有工作项', '工作项数', '1 项'), [1, 1]);
  assert.deepEqual(ratio(rows, '有工作项', '工作项动作', '修复'), [2, 2]);
  assert.equal(rows.some(row => row.组别 === '追加' || row.组别 === '新建'), false);
  assert.doesNotMatch(stats.markdown() + stats.csv(), /PrivateCanary|伪造标题|__proto__|constructor|toString|修复登录功能/);
});

test('各角色、动作及交叉只计一次；无项组与有项组的样本份额和积分份额可以不同', () => {
  const stats = createResearchInsights(), research = createResearch();
  const units = [fix, fix, ['addition', 'fix', fix[2]], ['addition', 'review', '检查文档排版。'],
    ['revision', 'revise', '取消先前要求的图表。'], ['verification', 'test', '验证登录流程。'],
    ['new_goal', 'review', '检查文档排版。']];
  for (let i = 0; i < 20; i++) {
    const fields = { ...blank(), ...priced, category: 'coding', difficulty: i % 2 ? 'high' : 'medium',
      std_credits: i < 10 ? 9 : 1, tool_calls: 3, coverage_tool_state: 1, tool_failures: i % 2 };
    const record = research.add(fields, '【记录】现有证据不足以还原任务内容，请在本机核对。', i < 10 ? [] : units);
    if (i >= 10) assert.equal(record.units.length, units.length);
    stats.add(fields, record);
  }
  const rows = read(stats);
  assert.deepEqual(ratio(rows, '超过5分', '工作项覆盖', '零项'), [10, 10]);
  assert.deepEqual(ratio(rows, '超过5分', '类别×工作项覆盖', '编程', '有项'), [0, 10]);
  for (const label of ['首问', '追加', '修改要求', '核验', '新目标']) {
    assert.deepEqual(ratio(rows, '工具曾失败', '工作项角色', label), [5, 10]);
  }
  assert.deepEqual(ratio(rows, '工具曾失败', '工作项动作', '修复'), [5, 10]);
  assert.deepEqual(ratio(rows, '工具曾失败', '角色×动作', '首问', '修复'), [5, 10]);
  const md = stats.markdown();
  assert.match(md, /共 70 项/);
  assert.match(md, /零项占积分可比记录的 10\/20（50\.0%），占这些可比记录积分总量的 90\.0%/);
  assert.match(md, /工作项角色 \| 追加 \| 10 .*5\/10（50.0%）/);
  assert.match(md, /工作项动作 \| 修复 \| 10 /);
  assert.equal(stats.markdown(), md);
  assert.deepEqual(read(stats), rows);
});

test('工具部分状态只贡献可见失败下界；无时序证据不记作没有同类后继', () => {
  const stats = createResearchInsights();
  const tool = { tool_calls: 4, coverage_tool_state: 1, tool_failures: 1 };
  for (const same of [1, 0, null, 2]) stats.add({ ...tool, process_failed_tool_same_kind_later_n: same });
  for (const tool_failures of [0, null, 6]) stats.add({ ...tool, tool_failures });
  for (const visible of [1, 0]) stats.add({ tool_calls: 4, coverage_tool_state: .5, tool_observed_failures: visible });
  stats.add({ tool_calls: 4, coverage_tool_state: 0 });
  stats.add({ tool_calls: 0, tool_failures: 0 });
  stats.add({});
  const rows = read(stats);
  assert.deepEqual(ratio(rows, '有工具调用'), [10, 11]);
  assert.deepEqual(ratio(rows, '见失败迹象（下界）'), [5, 10]);
  assert.deepEqual(ratio(rows, '工具曾失败'), [4, 5]);
  assert.deepEqual(ratio(rows, '失败后另见同类成功'), [1, 2]);
});

test('反馈条数和有反馈的记录数分开；换题、不可读、分型缺失或矛盾均非阴性', () => {
  const stats = createResearchInsights();
  const clear = { after_final_n: 1, after_feedback_n: 1, after_new_goal_n: 0, after_correction_only_n: 0,
    after_expansion_only_n: 0, after_combined_n: 0, after_verify_request_n: 0 };
  stats.add({ after_final_n: 5, after_feedback_n: 4, after_new_goal_n: 1, after_correction_only_n: 1,
    after_expansion_only_n: 1, after_combined_n: 1, after_verify_request_n: 2 });
  stats.add(clear);
  stats.add({ ...clear, after_new_goal_n: 1 });
  stats.add({ ...clear, after_correction_only_n: 1, after_combined_n: 1 });
  stats.add({ ...clear, after_verify_request_n: null });
  stats.add({ ...clear, after_new_goal_n: null });
  stats.add({ after_final_n: 2, after_feedback_n: 0 });
  stats.add({ after_final_n: 0 });
  stats.add({ ...clear, after_feedback_n: 2 });
  stats.add({ has_correction: true });
  const rows = read(stats);
  assert.deepEqual(ratio(rows, '有可读反馈'), [6, 7]);
  assert.equal(metric(rows, '有可读反馈').可读反馈条数, '9');
  assert.match(stats.markdown(), /有可读反馈的记录 6\/7；可读反馈共 9 条/);
  for (const label of ['仅纠错', '仅加项', '同条纠错并加项', '要求复核']) {
    assert.deepEqual(ratio(rows, label), [1, 2]);
  }
});

test('首问核验、助手自报、独立验收与采用分别取证，截断和不完整证据不作否定', () => {
  const stats = createResearchInsights();
  const verify = { has_prompt: true, first_input_form: 'text', first_truncated: false, has_verification_request: true,
    pattern_scan_limited: false, pattern_verify_requests: 1, pattern_verify_final_n: 1, pattern_verify_report: 1,
    pattern_verify_unchecked: 1 };
  stats.add(verify);
  stats.add({ ...verify, pattern_verify_report: 0, pattern_verify_unchecked: 0, independent_review: true,
    evaluation: 'review', after_adoption: 'partial', after_delivery_source: 'human_report' });
  stats.add({ ...verify, has_verification_request: false, pattern_scan_limited: true });
  stats.add({ ...verify, has_verification_request: false, pattern_verify_final_n: 0 });
  stats.add({ ...verify, has_verification_request: false, after_adoption: 'unused', after_delivery_source: 'recorded_log' });
  stats.add({ ...verify, first_truncated: true, pattern_verify_report: null });
  stats.add({ ...verify, first_input_form: 'attachment', pattern_verify_requests: 0 });
  stats.add({ ...verify, has_verification_request: null, pattern_verify_report: 2, independent_review: true,
    evaluation: 'user', after_adoption: 'as_is' });
  const rows = read(stats);
  assert.deepEqual(ratio(rows, '核验终答可判', '首问要求核验', '未命中'), [1, 3]);
  assert.deepEqual(ratio(rows, '核验终答可判', '首问要求核验', '未知'), [0, 3]);
  assert.deepEqual(ratio(rows, '助手自报检查', '首问要求核验', '命中'), [1, 2]);
  assert.deepEqual(ratio(rows, '助手说明未检查'), [2, 3]);
  assert.deepEqual(ratio(rows, '独立验收登记'), [1, 8]);
  assert.deepEqual(ratio(rows, '至少部分采用'), [1, 2]);
});

test('标准积分边界与不可比样本，互斥分层的各指标分子分母均与总体一致', () => {
  const stats = createResearchInsights();
  for (const std_credits of [0, 1, 5, 5.00000001, NaN, Infinity, null, -1, true, '9']) stats.add({ ...priced, std_credits });
  for (const invalid of [{ calls: 0 }, { usage_gap_reported: true }, { usage_gap_reported: null },
    { usage_discontinuities: 1 }, { turns_open: 1 }, { std_coverage: .9 }])
    stats.add({ ...priced, std_credits: 1000, ...invalid }, { units: [fix] });
  const rows = read(stats);
  assert.deepEqual(ratio(rows, '积分可比'), [4, 16]);
  assert.deepEqual(ratio(rows, '超过5分'), [1, 4]);
  for (const label of ['0 分', '大于0至1分', '大于1至5分', '超过5分'])
    assert.deepEqual(ratio(rows, '积分可比', '主线程标准积分', label), [1, 1]);
  for (const r of rows) {
    assert.equal(+r.组内记录数, +r.分母 + +r.未入分母记录数);
    assert.ok(+r.分子 <= +r.分母);
    assert.equal(r['比例（%）'], +r.分母 >= 10 ? (+r.分子 / +r.分母 * 100).toFixed(1) : '');
  }
  for (const axis of ['工作项数', '工作项覆盖', '首问类别', '首问复杂度', '首问要求核验', '主线程标准积分',
    '工具调用量', '类别×工作项覆盖', '复杂度×要求核验', '指令主回合', '首问材料', '工作项来源',
    '首问方式', '末次回复形态', '类别×复杂度', '投入可比性']) {
    for (const total of rows.filter(r => r.分层 === '总体')) {
      const parts = rows.filter(r => r.分层 === axis && r.指标 === total.指标);
      for (const value of ['组内记录数', '分子', '分母']) {
        assert.equal(parts.reduce((sum, r) => sum + Number(r[value]), 0), +total[value], `${axis} ${total.指标} ${value}`);
      }
    }
  }
});

test('工作来源、互斥材料、空缺和去重共现按记录统计，流入表格的原因受白名单约束', () => {
  const stats = createResearchInsights();
  const review = ['addition', 'review', '检查文档排版。'];
  const image = { first_truncated: false, has_prompt: true, first_image: true, context_ref_file: true };
  stats.add({ ...image, turns_user_led: 8 }, { units: [review, review, fix, fix] });
  stats.add({ ...image, first_image: false, turns_user_led: 9 }, { units: [fix, review] });
  stats.add({ ...image, first_truncated: true, turns_user_led: 2 }, { units: [review] }, 'inquiry');
  stats.add({ turns_user_led: 1 }, undefined, 'inquiry');
  stats.add({}, null, '=PrivateCanary');
  const rows = read(stats);
  assert.deepEqual(ratio(rows, '多项工作', '工作项来源', '首问及后续有项'), [2, 2]);
  assert.deepEqual(ratio(rows, '能识别首问工作', '工作项来源', '仅后续有项'), [0, 1]);
  assert.deepEqual(ratio(rows, '能识别后续工作', '首问材料', '未知'), [1, 3]);
  for (const label of ['带图', '文件或路径']) assert.deepEqual(ratio(rows, '有工作项', '首问材料', label), [1, 1]);
  assert.deepEqual(ratio(rows, '多项工作', '指令主回合', '4 至 8 回合'), [1, 1]);
  assert.deepEqual(ratio(rows, '有工作项', '指令主回合', '9 回合及以上'), [1, 1]);
  assert.deepEqual(ratio(rows, '有工作项', '动作共现', '修复', '评审'), [2, 2]);
  assert.equal(rows.filter(r => r.分层 === '动作共现' && r.指标 === '有工作项').length, 1);
  for (const label of ['有询问或方案线索', '其他证据不足']) assert.deepEqual(ratio(rows, '有工作项', '零项线索', label), [0, 1]);
  assert.doesNotMatch(stats.markdown() + stats.csv(), /PrivateCanary/);
});

test('净用量排除缺测、缓存矛盾、开放回合和不完整的原生用量；总量份额也要检查组外分母', () => {
  const stats = createResearchInsights();
  const base = { ...priced, coverage_input: 1, coverage_output: 1, coverage_cache_read: 1,
    input_tokens: 110000, cache_read_tokens: 20000, output_tokens: 10000, std_credits: 4 };
  const native = { ...base, turns_started: 1, turns_open: 0, usage_discontinuities: 0,
    turn_usage_coverage: 1, noncache_plus_output: 100000 };
  for (const bad of [{ calls: 0 }, { usage_gap_reported: true }, { coverage_cache_read: .5 }, { coverage_input: null },
    { coverage_output: .9 }, { cache_read_tokens: 110001 }, { cache_read_tokens: null }, { usage_discontinuities: 1 },
    { turns_open: 1 }, { turns_open: null }, { turn_usage_coverage: .5 }, { turns_started: 2 }, { noncache_plus_output: 100001 }])
    stats.add({ ...native, ...bad, std_coverage: 0 });
  for (let i = 0; i < 10; i++) stats.add(native);
  const other = () => stats.add({ ...base, output_tokens: 210000, std_credits: 1 }, { units: [fix] });
  for (let i = 0; i < 9; i++) other();
  const key = '可比总量份额（%）';
  assert.equal(metric(read(stats), '净用量可比', '工作项覆盖', '零项')[key], '');
  other();
  const rows = read(stats);
  assert.deepEqual(ratio(rows, '净用量可比'), [20, 33]);
  assert.deepEqual(ratio(rows, '净用量超过10万'), [10, 20]);
  assert.equal(metric(rows, '净用量可比', '工作项覆盖', '零项')[key], '25.0');
  assert.equal(metric(rows, '积分可比', '工作项覆盖', '零项')[key], '80.0');
  assert.ok(rows.every(r => !r[key] || ['净用量可比', '积分可比'].includes(r.指标)));
  assert.match(stats.markdown(), /占这些记录净用量的 25.0%/);
});

test('同回合后补和相邻重复分别收紧分母，失败上下界使用同一个工具样本', () => {
  const stats = createResearchInsights();
  const base = { pattern_scan_limited: false, pattern_next_repeat_n: 2, pattern_next_repeat: 1,
    pattern_late_verification_n: 3, pattern_late_verification: 2, pattern_late_format_n: 1, pattern_late_format: 0,
    tool_calls: 4, coverage_tool_state: .5, tool_observed_failures: 1 };
  stats.add(base);
  stats.add({ ...base, pattern_scan_limited: true, tool_observed_failures: 0 });
  stats.add({ ...base, pattern_next_repeat_n: 0, pattern_late_verification: null, coverage_tool_state: 1, tool_failures: 1 });
  stats.add({ ...base, pattern_next_repeat: 0, pattern_late_verification: 4, coverage_tool_state: 1,
    tool_observed_failures: 0, tool_failures: 0 });
  const rows = read(stats);
  assert.deepEqual(ratio(rows, '可观察后补核验要求'), [1, 4]);
  assert.deepEqual(ratio(rows, '回合中后补核验要求'), [1, 1]);
  assert.deepEqual(ratio(rows, '回合中后补格式'), [0, 3]);
  assert.deepEqual(ratio(rows, '回合中后补验收标准'), [null, 0]);
  assert.deepEqual(ratio(rows, '有相邻重复开场'), [1, 2]);
  assert.deepEqual(ratio(rows, '见失败迹象（下界）'), [2, 4]);
  assert.deepEqual(ratio(rows, '不能排除工具失败（上界）'), [3, 4]);
  assert.deepEqual(ratio(rows, '工具曾失败'), [1, 2]);
});

test('子样本构成差距只用完整互斥组；缺测、遮盖和组外人数都纳入判断', () => {
  const stats = createResearchInsights();
  const native = { category: 'coding', difficulty: 'high', has_prompt: true, first_truncated: false,
    ask_form: 'question', dialogue_output_shape: 'table', dialogue_assistant_messages: 1, dialogue_scan_limited: false,
    turns_started: 3, turns_completed: 1, turns_open: 1, turns_aborted: 1, turns_resumed: 1, context_compactions: 0 };
  for (let i = 0; i < 10; i++) stats.add(native, { units: [fix] });
  const extra = i => stats.add({ ...native, category: 'other', difficulty: i % 2 ? 'low' : 'high', first_truncated: true,
    dialogue_scan_limited: true, turns_open: 0, context_compactions: 1 });
  for (let i = 0; i < 9; i++) extra(i);
  assert.match(stats.markdown(), /| 首问类别 | — | — |/);
  extra(9);
  const rows = read(stats);
  assert.ok(stats.markdown().includes('| 首问类别 | 50.0 | 50.0 |'));
  assert.ok(stats.markdown().includes('| 首问复杂度 | 25.0 | 25.0 |'));
  assert.ok(stats.markdown().includes('| 类别×复杂度 | 50.0 | 50.0 |'));
  assert.deepEqual(ratio(rows, '主回合边界可判'), [10, 20]);
  assert.deepEqual(ratio(rows, '有中止回合', '首问方式', '提问'), [10, 10]);
  assert.deepEqual(ratio(rows, '有中断后恢复', '末次回复形态', '表格'), [10, 10]);
  assert.deepEqual(ratio(rows, '有未见结束标记的回合', '末次回复形态', '未知'), [null, 0]);
  assert.deepEqual(ratio(rows, '有上下文压缩'), [0, 10]);
  stats.add({ ...native, turns_resumed: 4, context_compactions: null, ask_form: '__proto__', dialogue_output_shape: '=LeakName' });
  assert.deepEqual(ratio(read(stats), '有中断后恢复'), [10, 10]);
  assert.deepEqual(ratio(read(stats), '有上下文压缩'), [0, 10]);
  assert.doesNotMatch(stats.csv() + stats.markdown(), /LeakName|__proto__/);
});

test('同条可比交集不能从费用、工作项和验收各列的边际计数推断', () => {
  const stats = createResearchInsights();
  const costs = { ...priced, coverage_input: 1, coverage_output: 1, coverage_cache_read: 1,
    input_tokens: 50, cache_read_tokens: 10, output_tokens: 30, std_credits: 1 };
  const reviewed = { independent_review: true, evaluation: 'tests' };
  const follow = { after_final_n: 1, after_feedback_n: 1, after_new_goal_n: 0, after_verify_request_n: 1,
    after_correction_only_n: 0, after_expansion_only_n: 0, after_combined_n: 0 };
  stats.add({ ...costs, ...reviewed });
  stats.add({ ...costs, ...follow }, { units: [fix] });
  stats.add({ ...costs, ...reviewed, std_coverage: 0 }, { units: [fix] });
  stats.add({ ...costs, ...reviewed, coverage_cache_read: 0 }, { units: [fix] });
  const rows = read(stats);
  assert.deepEqual(ratio(rows, '有项且两种投入可比'), [1, 4]);
  assert.deepEqual(ratio(rows, '有工作项', '投入可比性', '两项均可比'), [1, 2]);
  assert.deepEqual(ratio(rows, '同时有可分型反馈'), [1, 1]);
  assert.deepEqual(ratio(rows, '同时有独立验收登记'), [0, 1]);
});
