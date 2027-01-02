import test from 'node:test';
import assert from 'node:assert/strict';
import { createResearch } from '../public/research-aggregate.js';
import { ResearchSchema as schema } from '../public/research-schema.js';

const base = Object.fromEntries(schema.fields.map(f => [f.key, null]));
function group(rows, basis = 'tasks') {
  const stats = createResearch(basis);
  for (const [n, row] of rows) {
    for (let j = 0; j < n; j++) stats.add({ ...base, ...row });
  }
  return stats.finish();
}
const withResult = (after_first_acceptance, after_adoption) => ({ after_first_acceptance, after_adoption });
const ordinary = [
  [5, withResult('accepted', 'as_is')],
  [5, withResult('failed', 'edited')],
];

test('同一任务交叉，不能把两列相同分布拼成假关联', () => {
  const first = group(ordinary);
  const other = group([[5, withResult('failed', 'as_is')], [5, withResult('accepted', 'edited')]]);
  assert.deepEqual(first.groups[0].columns, other.groups[0].columns);
  assert.deepEqual(first.groups[0].links, [[6, 0, 0, 5], [6, 2, 1, 5]]);
  assert.deepEqual(other.groups[0].links, [[6, 0, 1, 5], [6, 2, 0, 5]]);
  assert.equal(schema.pairs.length, 16);
  const disjoint = group([[6, withResult(null, 'as_is')], [6, withResult('accepted', null)]]);
  assert.equal(disjoint.groups[0].links, undefined);
});

test('先合并组内原始计数再向下取整。小组合、缺失和旧记录不补零', () => {
  const data = group([
    [4, { model_label: 'claude', ...withResult('accepted', 'as_is') }],
    [3, { model_label: 'gpt', ...withResult('accepted', 'as_is') }],
    [4, { model_label: 'gpt', ...withResult('failed', 'as_is') }],
    [2, { model_label: 'claude', ...withResult('failed', null) }],
  ]);
  assert.deepEqual(data.groups[0].links, [[6, 0, 0, 5]]);
  const old = structuredClone(data);
  delete old.groups[0].links;
  assert.ok(schema.valid(old));
  const legacy = group([[10, { category: 'coding' }]]);
  legacy.version = 1;
  legacy.groups[0].columns.length = schema.baseCount;
  assert.ok(schema.valid(legacy));
  legacy.groups[0].links = [[6, 0, 0, 5]];
  assert.equal(schema.valid(legacy), false);
});

test('组合固定排序、唯一、无额外数据，并受两侧每档计数约束', () => {
  const data = group(ordinary);
  const [a, b] = data.groups[0].links;
  for (const links of [
    null, [], {}, [a, a], [b, a], [a, [6, 0, 1, 5]], [a, [6, 2, 0, 5]],
    [[6, 0, 0, 10]], [[6, 2, 1, 4]], [[6, 0, 0, 0]], [[6, -0, 0, 5]],
    [[-1, 0, 0, 5]], [[16, 0, 0, 5]], [[6, 9, 0, 5]], [[6, 0, 4, 5]],
    [[6, 0, 0, 5, 'private']], [['6', 0, 0, 5]], [[6, 0.5, 1, 5]], [[6, 0, {}, 5]],
  ]) {
    data.groups[0].links = links;
    assert.equal(schema.valid(data), false);
  }
});

test('结算按币种、次数、验收依据及完整随访分开，防止跨档或跨币种重复归因', () => {
  const data = group([
    [5, { value_goal_usd: 'model_once_accepted_le5', value_goal_assessment: 'once_independent_pass',
      value_goal_followup: 'd7_once_defect' }],
    [5, { value_goal_cny: 'full_once_accepted_gt5', value_goal_assessment: 'once_reported_pass',
      value_goal_followup: 'd30_once_neither' }],
    [5, { value_goal_eur: 'model_retry_other_gt5', value_goal_assessment: 'retry_unrated' }],
  ], 'settlement');
  const { links } = data.groups[0];
  assert.deepEqual(links.map(c => c[0]), [2, 3, 4, 5, 5]);
  for (const [idx, next] of [[1, 0], [2, 2]]) {
    const bad = structuredClone(data);
    bad.groups[0].links[idx][2] = next;
    assert.equal(schema.valid(bad), false);
  }
  const mismatch = structuredClone(data);
  mismatch.groups[0].links[3][1] = 9;
  mismatch.groups[0].links.pop();
  assert.equal(schema.valid(mismatch), false);
});

test('短任务与小组完整保留，改变输入顺序不会影响全部摘要与统计', () => {
  const rows = [];
  for (let i = 0; i < 84; i++) {
    rows.push(['claude', '【目标】核对订单。【过程】助手检查了资料并修订了第' + i + '份汇总报告。']);
  }
  for (let i = 0; i < 12; i++) rows.push(['gpt', '【目标】翻译第' + i + '份文档并保留版式。']);
  rows.push(['claude', '【目标】检查数据里的重复项。']);
  const sample = records => {
    const stats = createResearch();
    for (const [model_label, text] of records) stats.add({ ...base, model_label }, text);
    return stats.finish();
  };
  const normal = sample(rows);
  assert.deepEqual(sample(rows.reverse()), normal);
  assert.equal(normal.briefs.length, rows.length);
  assert.ok(normal.briefs.some(entry => entry.text.includes('重复项')));
  const share = normal.briefs.filter(entry => entry.group === 1).length;
  assert.equal(share, 12);
});

test('公布组合不得低于两个分档强制产生的交集，计入四条取整误差', () => {
  const data = group([[20, withResult('accepted', 'edited')]]);
  const entry = data.groups[0].links[0];
  entry[3] = 15;
  assert.equal(schema.valid(data), true);
  entry[3] = 5;
  assert.equal(schema.valid(data), false);
  const forced = group([[10, withResult('accepted', 'edited')], [10, withResult('accepted', 'unused')]]);
  forced.groups[0].links.pop();
  assert.equal(schema.valid(forced), false);
  delete forced.groups[0].links;
  assert.equal(schema.valid(forced), true);
});

test('分项保留动作和交付物的关系，同文记录互不覆盖，任务费用不重复计入', () => {
  const stats = createResearch('tasks');
  const summary = '【目标】按周汇总订单，按月汇总费用。';
  const make = i => [['initial', 'summarize', i % 2 ? '按周汇总订单，绘制折线图。' : '按周汇总订单，绘制柱状图。'],
    ['initial', 'summarize', i % 2 ? '按月汇总费用，绘制柱状图。' : '按月汇总费用，绘制折线图。']];
  for (let i = 0; i < 44; i++) {
    const local = stats.add({ ...base, value_billed_review: 'le1_pass', after_adoption: 'edited' }, summary, make(i));
    assert.deepEqual(local, { category: 'unknown', difficulty: 'unknown', model: 'unknown', text: summary, units: make(i) });
  }
  const data = stats.finish();
  assert.equal(data.briefs.length, 44);
  assert.deepEqual(data.groups[0].links, [[0, 2, 1, 40]]);
  assert.equal(data.briefs.filter(b => b.units[0][2].includes('柱状图')).length, 22);
  const good = make(1)[0];
  for (const units of [[], ['untrusted'], null, [[...good, 'extra']], Array(65).fill(good),
    [['new_goal', 'create', '联系 alice@example.org 确认变更。']], [['revision', 'review', '不行']],
    [['other', 'fix', good[2]]], [['initial', 'user_defined', good[2]]]]) {
    const invalid = structuredClone(data);
    invalid.briefs.at(-1).units = units;
    assert.equal(schema.valid(invalid), false);
  }
  data.briefs.push(data.briefs[0]);
  assert.equal(schema.valid(data), false);
});

test('整份文字过大时，仍返回每个任务的本机记录，提交只含分组统计', () => {
  const stats = createResearch('tasks');
  const text = '【目标】' + '在原有基础上修改稿件。'.repeat(20);
  const units = Array(64).fill(['initial', 'revise', text]);
  for (let i = 0; i < 210; i++) {
    const item = stats.add({ ...base, category: 'writing' }, text, units);
    assert.equal(item.units.length, 64);
  }
  const data = stats.finish();
  assert.equal(data.groups[0].tasks, 210);
  assert.equal(data.briefs, undefined);
});
