import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdtempSync, readFileSync, rmdirSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { test } from 'node:test';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { settlementTasks } from '../scripts/settlement-tasks.mjs';

const cli = fileURLToPath(new URL('../scripts/settlement-tasks.mjs', import.meta.url));
const run = (...args) => spawnSync(process.execPath, args, { encoding: 'utf8', windowsHide: true });

test('本地说明区分完整结算、合成自检和普通日志，无效参数不读取文件', () => {
  const help = run(cli, '--help');
  assert.equal(help.status, 0);
  assert.match(help.stdout, /普通会话日志/);
  assert.match(help.stdout, /合成记录仅供本地测试/);
  assert.match(help.stdout, /--source tasks --input/);
  assert.equal(run(cli, '--out', 'invalid.json', 'wrong.json').status, 1);
});

// Run from the trusted ModelCost checkout with TOKEN_YEAR_TEST_MODELCOST=1,
// node --import tsx --test ../token-year/test/settlement-tasks.test.mjs
if (process.env.TOKEN_YEAR_TEST_MODELCOST === '1') {
  test('ModelCost and Token Year use the same extraction rules', () => {
    const files = ['adapters', 'native', 'extractor', 'research', 'task_kind', 'code_logic',
      'patch_evidence', 'code_apis', 'process_evidence', 'followup_evidence', 'value_evidence'];
    const source = name => readFileSync(name, 'utf8').replaceAll('\r\n', '\n');
    for (const file of files) {
      const relative = 'modelcost_stats/' + file + '.py';
      assert.equal(source(resolve('modelcost-stats', relative)),
        source(join(import.meta.dirname, '../src', relative)), relative);
    }
  });
  const load = file => import(pathToFileURL(resolve(file + '.ts')).href);
  const { sampleEnvelope } = await load('shared/demo');
  const { currentRecord } = await load('tests/evaluation-fixture');
  const { prepareDraft } = await load('client/sdk');
  function example() {
    const e = currentRecord(sampleEnvelope());
    for (const t of e.tasks) {
      t.requirementClassification = {
        version: 'task-classification-1', workType: 'software.backend', subjects: ['unknown'],
        useContext: 'occupational', basis: 'original_request', coverage: 'complete',
      };
    }
    return e;
  }
  const meta = {
    source: 'recorded_log', coverage: 'complete', timing: 'after_execution', missingReason: null,
  };
  function observe(task, independence = 'separate_human') {
    const passed = task.acceptancePassed;
    task.observations = {
      version: 'task-observations-1',
      validation: {
        meta: { ...meta }, criteriaPlanned: 3, criteriaExecuted: 3, criteriaPassed: passed,
        criticalCriteriaPlanned: 2, criticalCriteriaPassed: Math.min(2, passed),
        independence, planBasis: 'before_execution',
      },
    };
    return task.observations;
  }

  test('重算净支出，保留失败与放弃，不写入内部标识、预览金额或伪造的明细', async () => {
    const e = example();
    e.period.plan = 'private-secret';
    e.tasks[1].models[0].model = 'gpt-5-private-secret';
    e.tasks[1].status = 'failed';
    e.tasks[1].acceptancePassed = 1;
    e.tasks[2].humanMinutes = null;
    e.tasks[3].status = 'abandoned';
    e.tasks[3].acceptancePassed = 0;
    const preview = prepareDraft(e);
    preview.analysis.costs.fill(0);
    const rows = await settlementTasks([preview]);
    assert.deepEqual(rows, await settlementTasks([e]));
    assert.deepEqual(rows.map(r => r.status), ['success', 'failed', 'success', 'abandoned']);
    assert.deepEqual(rows.map(r => r.settlement.netMinor), e.tasks.map(t => t.directCostMinor));
    assert.equal(rows.reduce((n, r) => n + r.settlement.netMinor, 0), e.period.paidMinor);
    assert.deepEqual(rows[0].settlement, {
      netMinor: e.tasks[0].directCostMinor, currency: 'CNY', costCoverage: 'total_execution',
      billing: 'api', allocation: 'direct', status: 'accepted', modelFamily: 'deepseek', synthetic: true,
    });
    assert.equal(rows[1].settlement.modelFamily, 'unknown');
    assert.equal(rows[0].category, 'coding');
    assert.equal(rows[0].human_ms, 180000);
    assert.equal(rows[2].human_ms, undefined);
    assert.equal(rows[2].attempts, 2);
    assert.equal(rows[2].reworkCount, 1);
    assert.deepEqual(rows[2].events, e.tasks[2].events);
    const text = JSON.stringify(rows);
    assert.ok(!text.includes('private-secret') && !text.includes(preview.digest));
    for (const t of e.tasks) assert.ok(!text.includes(t.id));
    for (const row of rows) for (const key of ['messages', 'calls', 'tools', 'cost_usd', 'delivery',
      'started_at', 'task_id', 'verified', 'evaluation', 'rework_ms', 'checks_total'])
      assert.ok(!Object.hasOwn(row, key), key);
  });

  test('批准变更后的类型不写回首问分类', async () => {
    const e = example();
    e.tasks[0].requirementClassification.basis = 'approved_change';
    const [row] = await settlementTasks([e]);
    assert.equal(row.classificationBasis, 'approved_change');
    assert.equal(row.category, undefined);
    assert.equal(row.taskKind, e.tasks[0].kind);
  });

  test('独立验收保留通过与失败，随访窗口、要求历史和关键检查只来自登记', async () => {
    const e = example();
    const [a, b, c, d] = e.tasks;
    const first = observe(a);
    first.followup = { meta: { ...meta, timing: 'followup' }, windowDays: 7, observedDays: 7,
      status: 'complete', reopenedCount: 0, delayedDefectCount: 1 };
    first.history = {
      meta, version: 'requirement-history-1',
      observed: { events: 5, proposals: 0, changes: 0, reopens: 1, acceptances: 2 },
      baselineRequired: 3, currentRequired: 3, currentPassed: 3, approvedChanges: 0,
      pendingProposals: 0, reopenedCount: 1, acceptanceEvents: 2, originalAcceptedHistorically: true,
      originalVerifiedNow: true, activeReopen: false, phase: 'ended', currentOutcome: 'accepted', reason: 'none',
    };
    b.status = 'failed';
    b.acceptancePassed = 1;
    b.workload.verification = 'test_suite';
    const second = observe(b, 'separate_tool');
    second.followup = { meta: { ...meta, timing: 'followup', coverage: 'partial' },
      windowDays: 30, observedDays: 6, status: 'right_censored', reopenedCount: 1, delayedDefectCount: 0 };
    observe(c, 'self_check');
    observe(d).validation.meta.source = 'local_model';
    const rows = await settlementTasks([e]);
    assert.deepEqual(rows.map(r => r.evaluation), ['review', 'tests', undefined, undefined]);
    assert.deepEqual(rows.map(r => r.verified), [true, true, undefined, undefined]);
    assert.deepEqual(rows[0].observations.history, first.history);
    assert.deepEqual(rows[0].observations.followup, first.followup);
    assert.deepEqual(rows[1].observations.followup, second.followup);
    assert.equal(rows[1].observations.validation.criticalCriteriaPassed, 1);
    assert.equal(rows[1].checks_total, 3);
    assert.equal(rows[1].checks_passed, 1);
    assert.equal(rows[3].checks_total, undefined);
    first.validation.criticalCriteriaPassed = 1;
    await assert.rejects(settlementTasks([e]), /关键验收项/);
  });

  test('不把未执行检查、临时中止、模型推测和工具自检充作独立验收', async () => {
    const e = example();
    const [a, b, c, d] = e.tasks;
    a.status = 'failed';
    a.acceptancePassed = 1;
    observe(a).validation.criteriaExecuted = 1;
    b.status = 'abandoned';
    b.acceptancePassed = 0;
    observe(b);
    c.status = 'failed';
    c.acceptancePassed = 0;
    c.progress = { phase: 'ended', reason: 'resource_limit', basis: 'harness_event' };
    observe(c);
    observe(d).validation.meta.source = 'local_rule';
    const rows = await settlementTasks([e]);
    assert.equal(rows[0].checks_total, 1);
    assert.equal(rows[0].acceptanceTotal, 3);
    assert.ok(rows.every(r => !r.verified && !r.evaluation));
    assert.deepEqual(rows[2].progress, c.progress);
  });

  test('有明确套餐分摊与退款时逐分对齐 ModelCost，并保留原币种和覆盖范围', async () => {
    const e = example();
    Object.assign(e.period, {
      billing: 'subscription', allocation: 'equal', currency: 'EUR', costCoverage: 'model_only',
      paidMinor: 110, refundMinor: 7,
    });
    for (const t of e.tasks) t.directCostMinor = null;
    const rows = await settlementTasks([e]);
    assert.deepEqual(rows.map(r => r.settlement.netMinor), [26, 26, 26, 25]);
    assert.ok(rows.every(({ settlement: s }) => s.currency === 'EUR' && s.costCoverage === 'model_only' &&
      s.billing === 'subscription' && s.allocation === 'equal'));
    e.period.unassignedWeight = 1;
    await assert.rejects(settlementTasks([e]), /净支出已全部归属/);
  });

  test('已知零支出保留原币种，未知实付、重复根、摘要不符及未完结整批拒绝', async () => {
    const e = example();
    e.period.currency = 'USD';
    e.period.refundMinor = e.period.paidMinor;
    for (const t of e.tasks) t.directCostMinor = 0;
    const rows = await settlementTasks([e]);
    assert.ok(rows.every(r => r.settlement.netMinor === 0 && r.settlement.currency === 'USD' && !('cost_usd' in r)));
    const preview = prepareDraft(e);
    await assert.rejects(settlementTasks([e, preview]), /重复账期/);
    await assert.rejects(settlementTasks([{ ...preview, digest: 'bad' }]), /摘要/);
    const duplicate = structuredClone(e);
    duplicate.period.id = crypto.randomUUID();
    await assert.rejects(settlementTasks([e, duplicate]), /根目标重复/);
    for (const edit of [
      x => { x.period.paidMinor = null; }, x => { x.period.refundMinor = null; },
      x => { x.period.selection = 'selected'; }, x => { x.period.month = '2025-09'; },
      x => { x.tasks[0].status = 'in_progress'; }, x => { x.tasks[0].directCostMinor = null; },
      x => { x.tasks[0].evaluation.execution.agentCoverage = 'partial'; },
      x => { x.tasks[0].evaluation.execution.costScope = 'partial'; },
      x => { x.tasks[0].observations = { version: 'task-observations-1', prompt: 'private-secret' }; },
    ]) {
      const broken = example();
      edit(broken);
      await assert.rejects(settlementTasks([broken]), error => !String(error).includes('private-secret'));
    }
  });

  test('命令行只新建本机 JSONL，批次末尾失败时不留下部分结果', async t => {
    const dir = mkdtempSync(join(tmpdir(), 'token-year-settlement-'));
    const input = join(dir, 'sample.json'), out = join(dir, 'rows.jsonl'), bad = join(dir, 'other.jsonl');
    t.after(() => {
      for (const file of [input, out, bad]) rmSync(file, { force: true });
      rmdirSync(dir);
    });
    const e = example();
    writeFileSync(input, '\uFEFF' + JSON.stringify(e, null, 2));
    const invoke = (target, ...paths) => run('--import', 'tsx', cli, '--out', target, ...paths);
    const result = invoke(out, input);
    assert.equal(result.status, 0, result.stderr);
    assert.match(result.stdout, /合成记录/);
    const text = readFileSync(out, 'utf8');
    const rows = text.trimEnd().split('\n').map(line => JSON.parse(line));
    assert.deepEqual(rows, JSON.parse(JSON.stringify(await settlementTasks([e]))));
    assert.equal(invoke(out, input).status, 1);
    assert.equal(readFileSync(out, 'utf8'), text);
    assert.equal(invoke(bad, input, input).status, 1);
    assert.throws(() => readFileSync(bad), { code: 'ENOENT' });
    for (const malformed of [
      JSON.stringify(e).replace('"origin":', '"origin":"private-secret","origin":'),
      JSON.stringify(e).replace('"refundMinor":0', '"refundMinor":0.0000000001e-500'),
    ]) {
      writeFileSync(input, malformed);
      const result = invoke(bad, input);
      assert.equal(result.status, 1);
      assert.ok(!result.stderr.includes('private-secret'));
      assert.throws(() => readFileSync(bad), { code: 'ENOENT' });
    }
  });
}
