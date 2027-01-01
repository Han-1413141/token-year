import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { test } from 'node:test';
import { pathToFileURL } from 'node:url';
import { YearEntry } from '../public/entry.js';
import { exportModelCost, parseOutcomes } from '../src/outcomes.mjs';
import { qualityTrend } from '../src/quality.mjs';

const example = JSON.parse(readFileSync(new URL('../examples/outcomes.json', import.meta.url), 'utf8'));
const base = example.groups[0];

// Generated fixtures exercise both source flags without reading user records.
function windowOf(month, tasks, accepted, retried = 0, group = 1) {
  return {
    ...base, month: '2026-' + month,
    rows: [{
      model: 'gpt-5.4', tasks, accepted, retries: retried, spendMinor: 0,
      quality: { group, assessed: tasks, retried },
    }],
  };
}
const input = (groups, synthetic = false) => JSON.stringify({ format: 'token-year-outcomes-2', synthetic, groups });
const compare = (...groups) => qualityTrend(parseOutcomes(input(groups)));

test('无验收资料、旧版同名组、缺失条件、单月或不同批次不拼接', () => {
  assert.deepEqual(qualityTrend(), { status: 'missing', synthetic: false, minTasks: 10, rows: [] });
  const legacy = parseOutcomes(JSON.stringify({
    ...example, synthetic: false, groups: [base, { ...base, month: '2026-11' }],
  }));
  assert.equal(qualityTrend(legacy).status, 'unmatched');
  const one = windowOf('10', 30, 30), two = windowOf('11', 30, 0, 0, 2);
  assert.equal(compare(one).status, 'unmatched');
  assert.equal(compare(one, two).status, 'unmatched');
  two.rows[0].quality = null;
  assert.equal(compare(one, two).status, 'unmatched');
  const noAssessment = windowOf('12', 20, 0);
  noAssessment.rows[0].quality.assessed = 0;
  assert.equal(compare(one, noAssessment).status, 'unmatched');
});

test('同条件取最近两个有评定月份，看达到验收的比例和重试过的目标比例', () => {
  const latest = windowOf('12', 30, 8, 13);
  latest.rows[0].quality.assessed = 20;
  latest.rows[0].retries = 42;
  const earlier = windowOf('09', 20, 19, 1);
  const report = parseOutcomes(input([latest, windowOf('01', 1200, 0), earlier]));
  const trend = qualityTrend(report);
  assert.equal(trend.status, 'watch');
  assert.deepEqual(trend.rows, [{
    model: 'gpt-5.4', harness: base.harness, kind: base.kind, status: 'watch',
    before: { month: '2026-09', tasks: 20, accepted: 19, retried: 1, acceptanceRate: 0.95, retryRate: 0.05 },
    after: { month: '2026-12', tasks: 20, accepted: 8, retried: 13, acceptanceRate: 0.4, retryRate: 0.65 },
  }]);
  assert.equal(report.groups[0].rows[0].tasks, 30);
  assert.equal(report.groups[0].rows[0].retries, 42);
  assert.equal(report.groups[0].rows[0].completion, 8 / 30);
  assert.doesNotMatch(JSON.stringify(report), /"quality"|"assessed"|"retried"|"group"/);
  assert.equal(qualityTrend(structuredClone(report)).status, 'unmatched');
  assert.deepEqual(YearEntry.fromReport({ year: 2026, total: 30, outcomes: report, quality: trend }),
    { year: 2026, total: 30 });
});

test('两窗都要达到样本量，Wilson 区间分离且验收率下降至少十个百分点才提示复核', () => {
  const result = (n, a, m, b) => compare(windowOf('01', n, a), windowOf('02', m, b, m)).status;
  assert.equal(result(9, 9, 1000, 0), 'small');
  assert.equal(result(1000, 1000, 9, 0), 'small');
  assert.equal(result(10, 10, 10, 5), 'observed'); // intervals overlap
  assert.equal(result(10, 10, 10, 4), 'watch');
  assert.equal(result(1000, 900, 1000, 800), 'watch');
  assert.equal(result(1000, 900, 1000, 801), 'observed');
  assert.equal(result(30, 0, 30, 0), 'observed');
  assert.equal(result(30, 30, 30, 30), 'observed'); // retry rate 0% -> 100%
  assert.equal(result(30, 0, 30, 30), 'observed');
});

test('同名不同条件各自比较，合成样本不发预警', () => {
  const groups = [windowOf('01', 20, 0), windowOf('03', 30, 30, 0, 2),
    windowOf('09', 30, 0, 0, 2), windowOf('12', 20, 20)];
  assert.deepEqual(compare(...groups).rows.map(x => x.status), ['watch', 'observed']);
  const synthetic = qualityTrend(parseOutcomes(input(groups, true)));
  assert.equal(synthetic.status, 'synthetic');
  assert.ok(synthetic.rows.every(x => x.status === 'synthetic'));
});

test('拒绝跨模型或跨验收条件复用编号、重复月份、无效计数和任意文本', () => {
  for (const edit of [
    g => { g.month = '2026-01'; }, g => { g.acceptanceTotal++; }, g => { g.kind = 'docs'; },
    g => { g.harness = 'codex'; }, g => { g.verification = 'checklist'; },
    (g, r) => { r.model = 'gpt-5'; }, (g, r) => { delete r.quality; },
    (g, r, q) => { q.group = 0; }, (g, r, q) => { q.group = 'private-secret'; },
    (g, r, q) => { q.assessed = 11; }, (g, r, q) => { q.assessed = 7; },
    (g, r, q) => { q.retried = 2; }, (g, r, q) => { q.retried = 0; },
    (g, r, q) => { q.retried = 11; r.retries = 11; },
    (g, r, q) => { q.retried = 1; r.retries = 1000; },
    (g, r, q) => { q.summary = 'private-secret'; },
  ]) {
    const g = windowOf('02', 10, 8, 1);
    edit(g, g.rows[0], g.rows[0].quality);
    assert.throws(() => compare(windowOf('01', 10, 10), g), e => !e.message.includes('private-secret'));
  }
  const text = input([windowOf('01', 10, 10)]);
  assert.throws(() => parseOutcomes(text.replace('"group":', '"group":2,"group":')));
  assert.throws(() => parseOutcomes(text.replace('outcomes-2', 'outcomes-1')));
});

// Run in a trusted ModelCost checkout, with the same opt-in as outcomes.test.mjs.
if (process.env.TOKEN_YEAR_TEST_MODELCOST === '1') {
  test('合成结算按完整条件匹配，重试目标只计一次，外部中止仍进费用表', async () => {
    const load = file => import(pathToFileURL(resolve(file + '.ts')).href);
    const { sampleEnvelope } = await load('shared/demo');
    const { currentRecord } = await load('tests/evaluation-fixture');
    const { prepareDraft } = await load('client/sdk');
    const first = currentRecord(sampleEnvelope());
    for (const task of first.tasks) {
      task.requirementClassification = {
        version: 'task-classification-1', workType: 'software.backend', subjects: ['unknown'],
        useContext: 'occupational', basis: 'original_request', coverage: 'complete',
      };
      task.harness.surface = task.evaluation.execution.harnesses[0].surface = 'cli';
    }
    const next = structuredClone(first);
    next.period.id = crypto.randomUUID();
    next.period.month = '2026-11';
    for (const task of next.tasks) task.id = crypto.randomUUID();
    next.tasks[1].status = 'abandoned';
    next.tasks[1].acceptancePassed = 0;
    next.tasks[2].attempts = 4;
    next.tasks[3].status = 'failed';
    next.tasks[3].acceptancePassed = 0;
    next.tasks[3].progress = { phase: 'ended', reason: 'tool_failure', basis: 'harness_event' };
    const exportPair = () => exportModelCost([first, next], { quality: true });
    const text = await exportPair();
    assert.equal(text, await exportModelCost([prepareDraft(first), next], { quality: true }));
    assert.ok(!text.includes(next.period.id) && !text.includes(first.tasks[0].id) && !text.includes('software.backend'));
    const report = parseOutcomes(text);
    assert.deepEqual(report, parseOutcomes(await exportModelCost([first, next])));
    assert.equal(report.groups[1].rows[0].tasks, 4);
    assert.equal(report.groups[1].rows[0].retries, 3);
    const trend = qualityTrend(report);
    assert.equal(trend.status, 'synthetic');
    assert.deepEqual(trend.rows[0].after, {
      month: '2026-11', tasks: 2, accepted: 2, retried: 1, acceptanceRate: 1, retryRate: 0.5,
    });
    for (const edit of [
      t => { t.harness.reasoning = 'low'; }, t => { t.models[0].version = 'another-version'; },
      t => { t.models[0].provider = 'another-provider'; }, t => { t.workload.inputUnits = '1'; },
      t => { t.harness.surface = t.evaluation.execution.harnesses[0].surface = 'unknown'; },
    ]) {
      const changed = structuredClone(next);
      changed.tasks.forEach(edit);
      const other = await exportModelCost([first, changed], { quality: true });
      assert.equal(qualityTrend(parseOutcomes(other)).status, 'unmatched');
    }
    await assert.rejects(exportModelCost([first, first], { quality: true }), /重复账期/);
  });
}
