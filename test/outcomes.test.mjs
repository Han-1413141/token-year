import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { exportModelCost, parseOutcomes } from '../src/outcomes.mjs';

const example = readFileSync(new URL('../examples/outcomes.json', import.meta.url), 'utf8');
function change(edit) {
  const data = JSON.parse(example);
  edit(data.groups[0], data.groups[0].rows[0], data);
  return JSON.stringify(data);
}

test('验收单位成本与验收率分开统计，失败支出不消失，同值竞争排名', () => {
  const report = parseOutcomes('\uFEFF' + example);
  assert.equal(report.synthetic, true);
  assert.equal(report.year, 2026);
  const { rows } = report.groups[0];
  assert.deepEqual(rows.map(r => r.rank), [1, 1, 3, null]);
  assert.deepEqual(rows.map(r => r.costPerAcceptedMinor), [150, 150, 200, null]);
  assert.deepEqual(rows.map(r => r.smallSample), [false, true, false, true]);
  assert.equal(rows[1].completion, 6 / 8);
  assert.equal(rows[1].retries, 5);
  assert.equal(rows[3].spendMinor, 870);
  assert.equal(rows[3].completion, 0);
});

test('只按组内已验收模型比较，零实付与零验收分开处理', () => {
  const { groups } = parseOutcomes(change((g, r, data) => {
    r.spendMinor = 0;
    data.synthetic = false;
    for (const override of [{}, { currency: 'EUR' }, { month: '2026-12' }, { payment: 'trial' },
      { billing: 'subscription', allocation: 'equal' }, { acceptance: 'human' }, { kind: 'test' }]) {
      data.groups.push({ ...g, ...override, rows: [r, g.rows[3]] });
    }
    data.groups.push({ ...g, rows: [g.rows[3]] });
  }));
  assert.equal(groups.length, 9);
  assert.equal(groups[0].rows[0].costPerAcceptedMinor, 0);
  assert.equal(groups[0].rows[0].rank, 1);
  for (const group of groups.slice(1)) assert.ok(group.rows.every(r => r.rank === null));
});

test('精确比较分数，不能因浮点舍入误判并列', () => {
  const { rows } = parseOutcomes(change(g => {
    g.rows = g.rows.slice(0, 2).map((r, i) => ({
      ...r, tasks: 3, accepted: 3, spendMinor: 9_007_199_254_740_988 + i,
    }));
  })).groups[0];
  assert.equal(rows[0].costPerAcceptedMinor, rows[1].costPerAcceptedMinor);
  assert.deepEqual(rows.map(r => r.rank), [1, 2]);
});

test('非 2026 年、未知或缺失条件、重复模型、不合理的数值整份拒绝', () => {
  for (const edit of [
    (g, r, data) => { data.groups = []; },
    (g, r, data) => { data.synthetic = 0; },
    g => { g.month = '2027-01'; }, g => { g.month = '2026-13'; },
    g => { g.verification = 'unknown'; }, g => { delete g.acceptance; },
    g => { g.payment = 'unknown'; }, g => { g.costCoverage = 'unknown'; },
    g => { g.allocation = 'tokens'; }, g => { g.billing = 'mixed'; },
    g => { g.rows = []; }, (g, r) => { g.rows.push(r); },
    (g, r) => { r.tasks = 0; }, (g, r) => { r.accepted = r.tasks + 1; },
    (g, r) => { r.retries = -1; }, (g, r) => { r.spendMinor = null; },
    (g, r) => { r.spendMinor = 0.2; }, (g, r) => { r.spendMinor = '0'; },
    (g, r) => { r.spendMinor = 2 ** 53; },
  ]) assert.throws(() => parseOutcomes(change(edit)));
  assert.throws(() => parseOutcomes(example.replace('1500', '1500.00000000000000001')));
  assert.throws(() => parseOutcomes(' '.repeat(1024 * 1024) + example));
});

test('只接受脱敏字段，拒绝用户文本和伪装成产品名的标识，错误不回显私密值', () => {
  const secret = 'private-secret';
  for (const text of [
    secret, change((g, r, d) => { d.prompt = secret; }), change(g => { g.path = secret; }),
    change(g => { g.harness = secret; }), change(g => { g.kind = [secret]; }),
    change((g, r) => { r.model = secret; }), change((g, r) => { r.id = secret; }),
    example.replace('"kind":', '"__proto__":"private-secret","kind":'),
  ]) assert.throws(() => parseOutcomes(text), err => !String(err).includes(secret));
});

// Optional cross-project check. Only run in an explicitly selected, trusted
// ModelCost checkout with its test fixtures and TypeScript loader installed.
if (process.env.TOKEN_YEAR_TEST_MODELCOST === '1') {
  test('本地 capture 与 prepare 按相同口径重算，区分隐藏条件并拒绝不完整结算', async () => {
    const load = file => import(pathToFileURL(resolve(file + '.ts')).href);
    const { sampleEnvelope } = await load('shared/demo');
    const { prepareDraft } = await load('client/sdk');
    const { currentRecord } = await load('tests/evaluation-fixture');
    const e = currentRecord(sampleEnvelope());
    for (const t of e.tasks) {
      t.requirementClassification = {
        version: 'task-classification-1', workType: 'software.backend', subjects: ['unknown'],
        useContext: 'occupational', basis: 'original_request', coverage: 'complete',
      };
    }
    e.tasks[1].models[0].model = 'gpt-5.4';
    e.tasks[2].models[0].model = 'private-secret';
    e.tasks[3].status = 'abandoned';
    e.tasks[3].acceptancePassed = 0;
    const preview = prepareDraft(e);
    preview.analysis.costs.fill(0);
    const output = await exportModelCost([e]);
    assert.equal(output, await exportModelCost([preview]));
    assert.ok(!output.includes('private-secret') && !output.includes(e.tasks[0].id));
    const { rows } = parseOutcomes(output).groups[0];
    assert.equal(rows.reduce((s, r) => s + r.spendMinor, 0), e.period.paidMinor);
    const row = rows.find(r => r.model === 'deepseek-v3.2');
    assert.equal(row.accepted, 1);
    assert.equal(row.tasks, 2);
    assert.equal(row.spendMinor, e.tasks[0].directCostMinor + e.tasks[3].directCostMinor);
    assert.equal(rows.find(r => r.model === 'model-3').retries, 1);
    await assert.rejects(exportModelCost([e, preview]), /重复账期/);
    await assert.rejects(exportModelCost([{ ...preview, digest: 'x' }]), /摘要/);
    const duplicate = structuredClone(e);
    duplicate.period.id = crypto.randomUUID();
    await assert.rejects(exportModelCost([e, duplicate]), /根目标重复/);
    e.tasks[0].harness.reasoning = 'low';
    e.tasks[1].workload.inputUnits = '1';
    e.tasks[2].acceptanceTotal = 2;
    e.tasks[2].acceptancePassed = 2;
    const split = parseOutcomes(await exportModelCost([e])).groups;
    assert.equal(split.length, 4);
    assert.ok(split.every(g => g.rows[0].rank === null));
    e.tasks[3].status = 'in_progress';
    await assert.rejects(exportModelCost([e]), /已结束/);
  });
}
