import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { exportDeliveryBoards, parseDeliveryBoards } from '../src/delivery-boards.mjs';

const example = readFileSync(new URL('../examples/delivery-boards.json', import.meta.url), 'utf8');
const axes = ['model', 'harness', 'plan'];
function edit(change) {
  const data = JSON.parse(example);
  const group = data.groups[0];
  change(group.rows[0], group, data);
  return JSON.stringify(data);
}

test('三轴独立按验收成本排序，同一批根目标不跨轴加总', () => {
  const report = parseDeliveryBoards('\uFEFF' + example);
  assert.equal(report.year, 2026);
  assert.equal(report.synthetic, true);
  assert.equal(report.tasks, 80);
  assert.equal(report.excluded, 0);
  for (const axis of axes) {
    const groups = report.groups.filter(g => g.axis === axis);
    assert.equal(groups.length, 4);
    const rows = groups.flatMap(g => g.rows);
    assert.equal(rows.reduce((s, r) => s + r.tasks, 0), report.tasks);
    assert.equal(rows.reduce((s, r) => s + r.spendMinor, 0), 37600);
    for (const g of groups) {
      assert.equal(g[axis], null);
      assert.ok(axes.every(k => k === axis || g[k].startsWith(k + '-')));
      assert.deepEqual(g.rows.map(r => r.rank), [1, 2]);
      for (const r of g.rows) {
        assert.equal(r.costPerAcceptedMinor, r.spendMinor / r.accepted);
        assert.equal(r.completion, r.accepted / r.tasks);
        assert.equal(r.firstPassRate, r.firstPass / r.tasks);
        assert.equal(r.smallSample, false);
      }
    }
  }
});

test('拒绝任意附带文本、非白名单、重复键和不一致的投影，错误不回显输入', () => {
  const secret = 'private-secret';
  for (const input of [
    secret, edit(r => { r.name = secret; }), edit((r, g) => { g.plan = secret; }),
    edit((r, g) => { g.harness = [secret]; }), edit((r, g) => { g.prompt = secret; }),
    edit((r, g, d) => { d.path = secret; }), edit(r => { r.name = 'model-01'; }),
    edit(r => { r.rank = 1; }), edit(r => { r.spendMinor++; }),
    edit(r => { r.spendMinor = 1.1; }), edit(r => { r.tokens = 2 ** 53; }),
    edit(r => { r.firstPass = r.accepted + 1; }), edit(r => { r.retries = -1; }),
    edit(r => { r.humanSamples--; }), edit((r, g) => { g.month = '2027-01'; }),
    edit((r, g) => { g.axis = 'unknown'; }), edit((r, g) => { g.rows.push(r); }),
    edit((r, g, d) => { d.synthetic = 1; }), edit((r, g, d) => { d.groups.pop(); }),
    edit((r, g, d) => { d.tasks++; }), edit((r, g, d) => { delete d.excluded; }),
    example.replace('"format":', '"format":"private-secret","format":'),
    example.replace('"tasks": 80', '"tasks": 80.0000000000000001'),
    example.replace('"format":', '"__proto__":"private-secret","format":'),
    ' '.repeat(4 * 1024 * 1024) + example,
  ]) assert.throws(() => parseDeliveryBoards(input), e => !String(e).includes(secret));
});

test('成本完全相同才并列，只有一项有验收时不排名', () => {
  function changeRows(fn) {
    return parseDeliveryBoards(edit((_, __, d) => {
      for (const g of d.groups) for (const r of g.rows) {
        const model = g.model ?? r.name;
        Object.assign(r, fn(model));
      }
    }));
  }
  const ties = changeRows(() => ({ spendMinor: 0, accepted: 8, firstPass: 8, retries: 0 }));
  assert.deepEqual(ties.groups[0].rows.map(r => r.rank), [1, 1]);
  const zero = changeRows(name => name === 'model-1' ? { accepted: 0, firstPass: 0 } : {});
  const [winner, failed] = zero.groups[0].rows;
  assert.equal(winner.rank, null);
  assert.equal(failed.rank, null);
  assert.equal(failed.costPerAcceptedMinor, null);
  assert.ok(failed.spendMinor > 0);
  const exact = changeRows(name => ({
    accepted: 3, firstPass: 3, retries: 0, spendMinor: 9007199254740988 + Number(name === 'model-1'),
  }));
  const [a, b] = exact.groups[0].rows;
  assert.equal(a.costPerAcceptedMinor, b.costPerAcceptedMinor);
  assert.deepEqual([a.rank, b.rank], [1, 2]);
});

async function loadModelCost() {
  const load = file => import(pathToFileURL(resolve(file + '.ts')).href);
  const { sampleEnvelope } = await load('shared/demo');
  const { prepareDraft } = await load('client/sdk');
  const { currentRecord } = await load('tests/evaluation-fixture');
  return { sampleEnvelope, currentRecord, prepareDraft };
}

// A balanced synthetic 2 by 2 by 2 example. Each plan pays a single bill.
// Only task IDs, product identities and task measurements change.
function sampleBills({ sampleEnvelope, currentRecord }) {
  const uuid = n => '00000000-0000-4000-8000-' + String(n).padStart(12, '0');
  return [0, 1].map(p => {
    const e = currentRecord(sampleEnvelope());
    Object.assign(e.period, {
      id: uuid(9000 + p), plan: 'private-plan-' + p, billing: 'subscription',
      allocation: 'tokens', paidMinor: p ? 17600 : 20000, refundMinor: 0,
    });
    const template = e.tasks[0];
    e.tasks = Array.from({ length: 40 }, (_, i) => {
      const t = structuredClone(template);
      const m = Math.floor(i / 20), h = Math.floor(i / 10) % 2, j = i % 10;
      t.id = uuid(1 + 40 * p + i);
      t.requirementClassification = {
        version: 'task-classification-1', workType: 'software.backend', subjects: ['unknown'],
        useContext: 'occupational', basis: 'original_request', coverage: 'complete',
      };
      t.directCostMinor = 0;
      const passed = j < 7 + m + h - p;
      t.status = passed ? 'accepted' : j === 9 ? 'abandoned' : 'failed';
      t.acceptancePassed = passed ? 3 : 0;
      t.attempts = 1 + Number(j % 3 === 1) + Number(j > 7 && !h);
      t.reworkCount = t.attempts - 1;
      t.humanMinutes = 9 - 3 * h - 2 * m + p + j % 3;
      Object.assign(t.models[0], {
        provider: 'private-provider', model: 'private-model-' + m,
        inputTokens: 20000 + 1800 * m - 2500 * h + 200 * j, cachedInputTokens: 5000,
      });
      const identity = { id: 'private-harness-' + h, version: 'demo', surface: 'cli' };
      Object.assign(t.harness, identity);
      t.evaluation.execution.harnesses = [identity];
      return t;
    });
    return e;
  });
}

// Optional integration tests run inside an explicitly trusted ModelCost checkout
// with its original fixtures, source and tsx loader. No network or uploads.
if (process.env.TOKEN_YEAR_TEST_MODELCOST === '1') {
  const sdk = await loadModelCost();
  test('官方结算重算 capture 与 prepare，逐项复现三轴合成示例', async () => {
    const bills = sampleBills(sdk);
    const previews = bills.map(sdk.prepareDraft);
    for (const preview of previews) preview.analysis.costs.fill(0);
    const output = await exportDeliveryBoards(bills);
    assert.equal(await exportDeliveryBoards(previews), output);
    assert.deepEqual(JSON.parse(output), JSON.parse(example));
    assert.ok(!output.includes('private-') && !output.includes(bills[0].tasks[0].id));
    assert.ok(!output.includes(previews[0].digest));
  });

  test('失败与放弃均计费，部分缺失不能填零，单一方案不排位', async () => {
    const [e] = sampleBills(sdk);
    e.period.billing = 'api';
    e.period.allocation = 'direct';
    e.period.paidMinor = 1100;
    e.period.refundMinor = 100;
    e.tasks = e.tasks.slice(0, 10);
    for (const t of e.tasks) t.directCostMinor = 100;
    e.tasks[0].humanMinutes = null;
    e.tasks[1].models[0].inputTokens = null;
    const { groups } = parseDeliveryBoards(await exportDeliveryBoards([e]));
    assert.deepEqual(groups.map(g => g.axis), ['model', 'harness']);
    for (const g of groups) {
      const [r] = g.rows;
      assert.equal(r.spendMinor, 1000);
      assert.equal(r.accepted, 7);
      assert.equal(r.costPerAcceptedMinor, 1000 / 7);
      assert.equal(r.firstPass, 5);
      assert.equal(r.firstPassRate, 0.5);
      assert.equal(r.retries, 5);
      assert.equal(r.humanSamples, 9);
      assert.equal(r.humanMinutes, null);
      assert.equal(r.tokens, null);
      assert.equal(r.rank, null);
    }
  });

  test('即使可见标签相同，仍隔离工作量、配置、验收项数、版本与账期', async () => {
    const [a, b] = sampleBills(sdk);
    a.tasks = a.tasks.slice(0, 6);
    a.tasks[1].harness.reasoning = 'low';
    a.tasks[2].workload.inputUnits = '1';
    a.tasks[3].acceptanceTotal = a.tasks[3].acceptancePassed = 2;
    a.tasks[4].models[0].version = 'different-version';
    a.tasks[5].workload.inputSize.band = 'unknown';
    b.period.month = '2026-11';
    const report = parseDeliveryBoards(await exportDeliveryBoards([a, b]));
    const october = report.groups.filter(g => g.month === '2026-10');
    assert.equal(report.excluded, 1);
    assert.equal(october.filter(g => g.axis === 'model').length, 4);
    assert.equal(october.filter(g => g.axis === 'harness').length, 5);
    assert.ok(report.groups.filter(g => g.axis === 'plan').every(g => g.rows[0].rank === null));
    const models = october.find(g => g.axis === 'model' && g.rows.length > 1);
    assert.equal(new Set(models.rows.map(r => r.name)).size, 2);
    assert.ok(models.rows.every(r => r.smallSample));
  });

  test('套餐同名不代表费用归属一致，逐项费用按规则分组，异币种不排名', async () => {
    const bills = sampleBills(sdk);
    for (const [i, e] of bills.entries()) {
      e.tasks = e.tasks.slice(0, 2);
      const [a, b] = e.tasks;
      e.period.allocation = 'itemized';
      e.period.costAttribution = {
        version: 'cost-attribution-1', coverage: 'complete',
        entries: [
          { id: crypto.randomUUID(), netMinor: 800, allocation: { method: 'direct', taskId: a.id } },
          { id: crypto.randomUUID(), netMinor: e.period.paidMinor - 800,
            allocation: { method: i ? 'equal' : 'tokens', taskIds: [b.id], unassignedWeight: 0 } },
        ],
      };
    }
    const plans = async () => parseDeliveryBoards(await exportDeliveryBoards(bills)).groups
      .filter(g => g.axis === 'plan');
    assert.equal((await plans()).length, 4);
    bills[1].period.costAttribution.entries[1].allocation.method = 'tokens';
    assert.equal((await plans()).length, 2);
    bills[1].period.currency = 'USD';
    assert.ok((await plans()).every(g => g.rows.length === 1 && g.rows[0].rank === null));
  });

  test('配置或工作量未知时只计算排除数，不发布名次', async () => {
    const [e] = sampleBills(sdk);
    e.tasks = e.tasks.slice(0, 4);
    e.tasks[0].models[0].version = 'unknown';
    e.tasks[1].workload.inputUnits = 'unknown';
    delete e.tasks[2].harness.surface;
    delete e.tasks[2].evaluation.execution.harnesses[0].surface;
    e.tasks[3].evaluation.execution.harnesses = null;
    const report = parseDeliveryBoards(await exportDeliveryBoards([e]));
    assert.equal(report.tasks, 4);
    assert.equal(report.excluded, 4);
    assert.deepEqual(report.groups, []);
  });

  test('拒绝伪造预览、重复账期或根目标、未结束、非连续及未完整分摊的账期', async () => {
    const [a] = sampleBills(sdk);
    const preview = sdk.prepareDraft(a);
    await assert.rejects(exportDeliveryBoards([{ ...preview, digest: 'wrong' }]), /摘要/);
    await assert.rejects(exportDeliveryBoards([a, preview]), /重复账期/);
    const duplicate = structuredClone(a);
    duplicate.period.id = crypto.randomUUID();
    await assert.rejects(exportDeliveryBoards([a, duplicate]), /根目标重复/);
    for (const change of [
      e => { e.period.month = '2025-10'; }, e => { e.period.selection = 'selected'; },
      e => { e.period.unassignedWeight = 100000; }, e => { e.tasks[0].status = 'in_progress'; },
      e => { e.tasks[0].evaluation.execution.agentCoverage = 'partial'; },
    ]) {
      const e = structuredClone(a);
      change(e);
      await assert.rejects(exportDeliveryBoards([e]));
    }
  });
}
