import test from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { createResearch } from '../public/research-aggregate.js';
import { ResearchSchema as schema } from '../public/research-schema.js';

const { baseCount, fields, valid } = schema;
const baseFields = fields.slice(0, baseCount);
const additional = fields.slice(baseCount);
const empty = Object.fromEntries(fields.map(f => [f.key, null]));
const row = { ...empty, category: 'coding', difficulty: 'low', model_label: 'gpt-6.2-sol' };
const legacyRow = Object.fromEntries(baseFields.map(({ key }) => [key, row[key]]));
const column = (group, key) => group.columns[fields.findIndex(f => f.key === key)];
const sum = values => values.reduce((a, b) => a + b, 0);
function addMany(research, record, n = 10) {
  for (let i = 0; i < n; i++) research.add(record);
}
function aggregate(record = row, n = 10) {
  const research = createResearch();
  addMany(research, record, n);
  return research.finish();
}

function legacySummary(data) {
  const groups = data.groups.map(group => ({ ...group, columns: group.columns.slice(0, baseCount) }));
  return { ...data, version: 1, groups };
}

test('v2 preserves the 600 v1 positions, bin boundaries and request-time fields', () => {
  assert.equal(baseCount, 600);
  // The wire protocol uses positions, so a swap of two equally shaped columns must fail too.
  const original = baseFields.map(f => [f.key, f.section, f.atRequest, f.kind, f.unit, f.bins, f.cuts]);
  assert.equal(createHash('sha256').update(JSON.stringify(original)).digest('hex'),
    '3d3005df424ab712c69b1fe8edc564de93ab91fe23cdbda149fc9cafa2685376');
  assert.equal(new Set(fields.map(f => f.key)).size, fields.length);
  assert.equal(baseFields.filter(f => f.atRequest).length, 207);
  assert.equal(fields.filter(f => f.atRequest).length, 258);
  assert.equal(new Set(baseFields.map(f => f.section)).size, 25);
  assert.equal(baseFields.filter(f => f.kind === 'enum').length, 42);
  assert.equal(baseFields.filter(f => f.kind === 'boolean').length, 161);
  assert.deepEqual(new Set(additional.map(f => f.section)),
    new Set(['process_evidence', 'followup_evidence', 'value_evidence', 'task_kind', 'code_logic', 'code_apis']));
  assert.ok(additional.every(f => !f.atRequest || f.section === 'task_kind'));
  for (const [key, section, kind] of [
    ['process_failed_tool_later_success_n', 'process_evidence', 'number'],
    ['after_adoption', 'followup_evidence', 'enum'],
    ['value_retry_review', 'value_evidence', 'enum'],
  ]) assert.ok(additional.some(f => f.key === key && f.kind === kind && f.section === section), key);
});

test('the pinned schema can bin every field, including false and zero', () => {
  const full = Object.fromEntries(fields.map(f => [f.key, {
    model: 'claude-sonnet-4-5', enum: f.bins[0], boolean: false, rating: 3, number: 0,
  }[f.kind]]));
  const goal = f => f.key.startsWith('value_goal_');
  const data = aggregate({ ...full, ...Object.fromEntries(fields.filter(goal).map(f => [f.key, null])) }, 14);
  assert.equal(data.version, 2);
  assert.equal(valid(data), true);
  const [group] = data.groups;
  assert.equal(group.columns.length, fields.length);
  assert.equal(group.model, 'claude');
  assert.equal(group.tasks, 10);
  group.columns.forEach((counts, i) => {
    if (goal(fields[i])) return assert.deepEqual(counts, []);
    assert.equal(counts.length, fields[i].bins.length);
    assert.equal(sum(counts), 10);
  });
  assert.deepEqual(column(group, 'has_prompt'), [10, 0]);
  assert.deepEqual(column(group, 'rating'), [0, 0, 10, 0, 0]);
  for (const currency of ['usd', 'eur', 'cny']) {
    const stats = createResearch('settlement');
    const chosen = fields.filter(f => goal(f) && (!/_usd$|_cny$|_eur$/.test(f.key) || f.key.endsWith(currency)));
    addMany(stats, { ...row, ...Object.fromEntries(chosen.map(f => [f.key, full[f.key]])) });
    const receipt = stats.finish();
    for (const f of chosen) assert.equal(sum(column(receipt.groups[0], f.key)), 10);
    assert.equal(valid({ ...receipt, basis: 'tasks' }), false);
    const other = currency === 'usd' ? 'eur' : 'usd';
    column(receipt.groups[0], 'value_goal_' + other).push(...column(receipt.groups[0], 'value_goal_' + currency));
    assert.equal(valid(receipt), false);
  }
});

test('legacy input produces v2, while the wire never infers a version from column count', () => {
  const current = aggregate(legacyRow);
  assert.equal(current.version, 2);
  assert.equal(current.groups[0].columns.length, fields.length);
  assert.equal(valid(current), true);
  const legacy = legacySummary(current);
  assert.equal(valid(legacy), true);
  assert.deepEqual(legacy.groups, legacySummary(aggregate()).groups);
  assert.equal(valid({ ...current, version: 1 }), false);
  assert.equal(valid({ ...legacy, version: 2 }), false);
  assert.equal(valid({ ...current, version: 3 }), false);
  assert.equal(valid({ ...current, basis: 'settlement' }), true);
  assert.equal(valid({ ...legacy, basis: 'settlement' }), false);
  const other = aggregate({ ...row, model_label: 'claude' });
  const mixed = [...legacy.groups, ...other.groups];
  for (const version of [1, 2]) assert.equal(valid({ version, basis: 'features', groups: mixed }), false);
});

test('v2 suppresses four observations, publishes five and keeps unknown evidence out of counts', () => {
  const adoption = additional.find(f => f.key === 'after_adoption');
  const record = { ...row, after_adoption: adoption.bins[0] };
  const research = createResearch();
  addMany(research, record, 4);
  addMany(research, legacyRow, 5);
  assert.throws(research.finish);
  research.add(row);
  assert.deepEqual(column(research.finish().groups[0], adoption.key), []);
  research.add(record);
  const [group] = research.finish().groups;
  assert.equal(group.tasks, 10);
  assert.deepEqual(column(group, adoption.key), adoption.bins.map((_, i) => i === 0 ? 5 : 0));
});

test('partial extensions, unlisted evidence and invalid values cannot affect the next group', () => {
  const research = createResearch();
  const { after_adoption, ...partial } = row;
  for (const record of [partial, { ...legacyRow, after_adoption }, { ...partial, note: 'confidential' },
    { ...row, process_failed_tool_later_success_n: -1 }, { ...row, process_post_steer_noncache_share: 1.01 },
    { ...row, value_retry_review: 'pass' }, { ...row, value_failure_or_retry_billed_share: Infinity },
    { ...row, after_adoption: 'confidential' }, { ...row, after_adoption: false },
    { ...row, after_adoption: ['confidential'] }])
    assert.throws(() => research.add(record), err => !err.message.includes('confidential'));
  addMany(research, row, 9);
  assert.throws(research.finish);
});

test('arbitrary labels, text and precise observations do not leave the aggregator', () => {
  const research = createResearch();
  for (const alias of ['gpt-private', 'custom/gpt-4o', 'private', 'claude-opus-4-6-tenant']) {
    addMany(research, { ...row, model_label: alias, wall_ms: 987654321, has_code: true }, 3);
  }
  addMany(research, { ...row, model_label: 'custom.gpt', has_prompt: false }, 4);
  const result = research.finish();
  const [group] = result.groups;
  assert.equal(group.model, 'unknown');
  assert.equal(group.tasks, 15);
  assert.deepEqual(column(group, 'has_code'), [0, 10]);
  assert.deepEqual(column(group, 'has_prompt'), []);
  assert.equal(sum(column(group, 'wall_ms')), 10);
  assert.doesNotMatch(JSON.stringify(result), /private|custom|tenant|987654321/);
});

test('signed differences, zero and positive bins stay distinct', () => {
  const research = createResearch();
  for (const x of [-1, 0, 1]) addMany(research, { ...row, call_input_net_change_tokens: x }, 6);
  assert.deepEqual(column(research.finish().groups[0], 'call_input_net_change_tokens'),
    [0, 0, 0, 5, 5, 5, 0, 0, 0]);
});

test('invalid local rows are rejected atomically, empty or tiny contributions fail', () => {
  const research = createResearch();
  for (const change of [
    { category: 'pooled' }, { difficulty: 'easy' }, { language: 'confidential' },
    { model_label: 3 }, { has_prompt: 1 }, { wall_ms: -5 }, { rating: 6 },
    { input_tokens: Infinity }, { recent_change: false }, { carry_size_change: 'confidential' },
    { title: 'confidential' },
  ]) assert.throws(() => research.add({ ...row, ...change }), err => !err.message.includes('confidential'));
  assert.throws(() => research.add({}));
  addMany(research, row, 9);
  assert.throws(research.finish);
  assert.throws(() => aggregate(empty));
  research.add(row);
  assert.equal(research.finish().groups[0].tasks, 10);
});

test('residual families are pooled once without corrupting a large exact cohort', () => {
  const research = createResearch();
  addMany(research, row, 15);
  addMany(research, { ...row, model_label: 'claude' }, 6);
  addMany(research, { ...row, model_label: 'glm' }, 4);
  const result = research.finish();
  assert.equal(valid(result), true);
  assert.deepEqual(result.groups.map(({ category, difficulty, model, tasks }) =>
    [category, difficulty, model, tasks]), [['coding', 'low', 'gpt', 15], ['coding', 'low', 'pooled', 10]]);
  assert.deepEqual(result, research.finish());
  const overlap = structuredClone(result);
  column(overlap.groups[1], 'model_label')[schema.models.indexOf('gpt')] = 5;
  assert.equal(valid(overlap), false);
  const mixed = createResearch();
  addMany(mixed, row);
  addMany(mixed, { ...row, category: null, difficulty: 'high' }, 5);
  const [group] = mixed.finish().groups;
  assert.equal(group.category, 'pooled');
  assert.equal(group.difficulty, 'pooled');
  assert.equal(group.tasks, 15);
});

test('sparse cohorts keep every model that fits the statistics budget', () => {
  const research = createResearch();
  for (const model_label of schema.models) addMany(research, { ...row, model_label });
  const result = research.finish();
  assert.equal(valid(result), true);
  assert.ok(schema.models.length > 12);
  assert.equal(result.groups.length, schema.models.length);
  assert.ok(Buffer.byteLength(JSON.stringify(result)) <= schema.baseLimit);
  assert.equal(sum(result.groups.map(g => g.tasks)), 10 * schema.models.length);
});

for (const version of [1, 2]) {
  const columnsForVersion = version === 1 ? baseFields : fields;
  test(`v${version} accepts over a million tasks but rejects unsafe totals or oversized statistics`, () => {
    const groups = schema.models.slice(0, 12).map(model => {
      const tasks = 80000;
      const columns = columnsForVersion.map(field => {
        if (field.key.startsWith('value_goal_')) return [];
        const dim = { category: 'coding', difficulty: 'low', model_label: model }[field.key];
        if (dim) return field.bins.map(name => name === dim ? tasks : 0);
        return field.bins.map(() => Math.min(5000, 5 * Math.floor(tasks / field.bins.length / 5)));
      });
      return { category: 'coding', difficulty: 'low', model, tasks, columns };
    });
    const data = { version, basis: 'features', groups };
    assert.equal(valid({ ...data, groups: groups.slice(0, 2) }), true);
    assert.ok(JSON.stringify(data).length > schema.baseLimit);
    assert.equal(valid(data), false);
    const huge = groups.slice(0, 2).map(group => ({
      ...group, tasks: 500005,
      columns: group.columns.map(column => column.map(n => n === 80000 ? 500005 : n)),
    }));
    assert.equal(valid({ ...data, groups: huge.slice(0, 1) }), true);
    assert.equal(valid({ ...data, groups: huge }), true);
    const unsafe = huge.map(group => ({
      ...group, tasks: 5000000000000000,
      columns: group.columns.map(column => column.map(n => n === 500005 ? 5000000000000000 : n)),
    }));
    assert.equal(valid({ ...data, groups: unsafe.slice(0, 1) }), true);
    assert.equal(valid({ ...data, groups: unsafe }), false);
  });

  test(`v${version} rejects malformed wire objects, extra keys, duplicates and inconsistent labels`, () => {
    const data = version === 1 ? legacySummary(aggregate()) : aggregate();
    assert.equal(valid(data), true);
    const [base] = data.groups;
    for (const candidate of [null, false, 0, {}, { ...data, version: String(version) }, { ...data, id: 'x' },
      { ...data, groups: [] }, { ...data, groups: [base, base] }, { ...data, groups: Array(13).fill(base) }])
      assert.equal(valid(candidate), false);
    for (const patch of [{ id: 'x' }, { tasks: 5 }, { tasks: 11 }, { tasks: 15 }, { tasks: 1000005 },
      { category: 'writing' }, { difficulty: 'high' }, { model: 'unknown' }, { model: 'gpt-6.2-sol' },
      { columns: [] }, { columns: base.columns.slice(1) }, { columns: [...base.columns, []] },
      { columns: columnsForVersion.map(() => []), category: 'pooled', difficulty: 'pooled', model: 'pooled' }])
      assert.equal(valid({ ...data, groups: [{ ...base, ...patch }] }), false);
    for (const bins of [[0, 0], [5], [5, 10], [-5, 5], [1, 0], [5, .5], ['5', 0], [NaN, 0], [5, -0], null]) {
      const copy = structuredClone(data);
      copy.groups[0].columns[fields.findIndex(f => f.key === 'has_code')] = bins;
      assert.equal(valid(copy), false);
    }
  });
}

test('所有纳入的任务均保留一份摘要，同文不丢失，隐藏未通过检查的文字', () => {
  const examples = createResearch();
  const plain = createResearch();
  for (const model of ['gpt-6.2-sol', 'claude']) {
    for (let i = 0; i < 30; i++) {
      const record = { ...row, model_label: model };
      const action = model === 'claude' ? '数据导出' : '界面显示';
      const text = i === 0 ? '联系用户 qa@example.org 核实需求。'
        : '对照已有样例复核' + action + '流程，完成第' + Math.ceil(i / 2) + '个测试。';
      examples.add(record, text);
      plain.add(record);
    }
  }
  const { briefs, ...result } = examples.finish();
  assert.deepEqual(result, plain.finish());
  assert.equal(briefs.length, 60);
  assert.equal(new Set(briefs.map(entry => entry.text)).size, 31);
  assert.equal(briefs.filter(item => item.group === 0).length, 30);
  assert.equal(briefs.filter(item => item.text.includes('证据不足')).length, 2);
  for (const { group, text } of briefs) {
    if (!text.includes('证据不足')) assert.equal(text.includes('数据导出'), result.groups[group].model === 'claude');
    assert.doesNotMatch(text, /example/);
  }
});
