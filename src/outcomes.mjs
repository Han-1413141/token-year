import { readFileSync, statSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

const format = 'token-year-outcomes-1';
const qualityFormat = 'token-year-outcomes-2';
const MiB = 1024 * 1024;

export const outcomeKindLabels = Object.freeze({
  feature: '功能开发', bugfix: '问题修复', refactor: '代码重构', test: '测试编写',
  docs: '文档工作', tooling: '工具配置', writing_draft: '文章起草', writing_edit: '文字编辑',
  translation: '翻译与本地化', research_search: '资料检索', research_synthesis: '研究综合',
  fact_check: '事实与来源核对', data_cleaning: '数据清理', data_analysis: '数据分析',
  data_visualization: '数据可视化', visual_design: '视觉设计', media_editing: '音视频编辑',
  product_design: '产品与交互设计', office_document: '办公文档', office_workflow: '办公流程',
  content_operation: '内容运营', support_case: '支持与事务处理', project_planning: '项目与活动规划',
  learning_material: '教学材料', learning_support: '学习辅导', other_work: '其他工作',
});

// Never accept arbitrary product strings, even if they look like plausible public slugs.
const models = new Set([
  'gpt-6.3-astra', 'gpt-6.2-astra', 'gpt-6.2-sol', 'gpt-6.1-sol', 'gpt-6.1-terra',
  'gpt-6-astra', 'gpt-6-sol', 'gpt-6-luna', 'gpt-5.6-sol', 'gpt-5.6-luna', 'gpt-5.5',
  'gpt-5.4', 'gpt-5.3-codex', 'gpt-5.2-codex', 'gpt-5.2', 'gpt-5.1-codex', 'gpt-5-codex',
  'gpt-5', 'gemini-4-carbon', 'gemini-4-argon', 'gemini-4-neon', 'gemini-4-hydrogen',
  'deepseek-flash', 'deepseek-v4-flash', 'deepseek-v4.1-flash', 'deepseek-v4-pro',
  'deepseek-v3.2', 'qwen3-coder', 'kimi-k2', 'glm-4.5', 'claude-sonnet-4-5',
]);
const harnesses = new Set([
  'codex', 'codex-cli', 'opencode', 'claude-code', 'cursor', 'gemini-cli', 'cline',
  'copilot', 'dsh', 'aider', 'antigravity',
]);
const choices = {
  kind: Object.keys(outcomeKindLabels),
  currency: ['CNY', 'USD', 'EUR'],
  billing: ['api', 'subscription', 'mixed'],
  payment: ['regular', 'promotion', 'trial', 'grant'],
  allocation: ['direct', 'tokens', 'equal', 'itemized'],
  costCoverage: ['model_only', 'total_execution'],
  acceptance: ['automatic', 'human', 'both'],
  verification: ['test_suite', 'checklist', 'source_crosscheck', 'reconciliation', 'rubric', 'execution', 'mixed'],
};

class OutcomeError extends Error {}

function ensure(condition, message) {
  if (!condition) throw new OutcomeError(message);
}

function exact(value, keys, where) {
  ensure(value && typeof value === 'object' && !Array.isArray(value) &&
    Object.keys(value).length === keys.length && keys.every(k => Object.hasOwn(value, k)),
    where + ' 缺少字段或含有未允许的字段');
}

function count(n, min = 0, max = Number.MAX_SAFE_INTEGER) {
  return Number.isSafeInteger(n) && n >= min && n <= max;
}

// Compare fractions before converting to display currency. Even safe JS integers
// can lose precision when multiplied by the other model's acceptance count.
function compareCost(a, b) {
  if (!a.accepted || !b.accepted) return Number(!a.accepted) - Number(!b.accepted);
  const diff = BigInt(a.spendMinor) * BigInt(b.accepted) - BigInt(b.spendMinor) * BigInt(a.accepted);
  return diff < 0n ? -1 : diff > 0n ? 1 : 0;
}

// The comparison numbers are meaningful only within one export. Keep them out
// of the serialized cost tables and never join batches using visible labels.
const comparisons = new WeakMap();
export function qualitySeries(outcomes) {
  return comparisons.get(outcomes)?.values() ?? [];
}

function collectQuality(series, g, row, at) {
  if (row.quality === null) return;
  exact(row.quality, ['group', 'assessed', 'retried'], at + ' 质量统计');
  const { group, assessed, retried } = row.quality;
  const { model, tasks, accepted, retries } = row;
  ensure(count(group, 1) && count(assessed, accepted, tasks) &&
    count(retried, 0, Math.min(assessed, retries)) && retries <= (tasks - assessed + retried) * 999,
    at + ' 请核对比较组、已评定目标数和重试过的目标数');
  const labels = JSON.stringify([model, g.harness, g.acceptanceTotal, ...Object.keys(choices).map(k => g[k])]);
  if (!series.has(group)) {
    series.set(group, { labels, model, kind: g.kind, harness: g.harness, months: new Map() });
  }
  const entry = series.get(group);
  ensure(entry.labels === labels && !entry.months.has(g.month), at + ' 同一比较组条件不符或月份重复');
  entry.months.set(g.month, { month: g.month, tasks: assessed, accepted, retried });
}

function parseGroup(g, index, series) {
  const where = '验收组 ' + (index + 1);
  exact(g, [...Object.keys(choices), 'month', 'acceptanceTotal', 'harness', 'rows'], where);
  for (const [key, values] of Object.entries(choices)) {
    ensure(values.includes(g[key]), where + ' 的 ' + key + ' 未知');
  }
  ensure(typeof g.month === 'string' && /^2026-(0[1-9]|1[0-2])$/.test(g.month), where + ' 仅支持 2026 年月份');
  ensure(count(g.acceptanceTotal, 1, 100), where + ' 验收项数无效');
  ensure(g.allocation === 'itemized' || (g.billing === 'api') === (g.allocation === 'direct'),
    where + ' 计费方式与分摊方式不符');
  ensure(typeof g.harness === 'string' && (harnesses.has(g.harness) || /^harness-[1-9]\d{0,3}$/.test(g.harness)),
    where + ' 仅支持公开 Harness 名或编号别名');
  ensure(Array.isArray(g.rows) && g.rows.length > 0, where + ' 缺少模型数据');

  const seen = new Set();
  const rows = g.rows.map((r, i) => {
    const at = where + ' 第 ' + (i + 1) + ' 行';
    const keys = ['model', 'tasks', 'accepted', 'retries', 'spendMinor'];
    if (series) keys.push('quality');
    exact(r, keys, at);
    const { model, tasks, accepted, retries, spendMinor } = r;
    ensure(typeof model === 'string' && (models.has(model) || /^model-[1-9]\d{0,3}$/.test(model)),
      at + ' 仅支持公开模型名或编号别名');
    ensure(!seen.has(model), at + ' 同组模型重复');
    seen.add(model);
    ensure(count(tasks, 1) && count(accepted, 0, tasks) && count(retries, 0, 999 * tasks) && count(spendMinor),
      at + ' 请核对任务数、验收数、重试次数及净支出（分）');
    if (series) collectQuality(series, g, r, at);
    return {
      model, tasks, accepted, retries, spendMinor,
      costPerAcceptedMinor: accepted ? spendMinor / accepted : null,
      completion: accepted / tasks, rank: null, smallSample: tasks < 10,
    };
  });
  rows.sort((a, b) => compareCost(a, b) || a.model.localeCompare(b.model, 'en'));
  if (rows[1]?.accepted) {
    for (let i = 0; i < rows.length && rows[i].accepted; i++) {
      rows[i].rank = i && !compareCost(rows[i - 1], rows[i]) ? rows[i - 1].rank : i + 1;
    }
  }
  return { ...g, rows };
}

export function parseOutcomes(text) {
  ensure(typeof text === 'string' && Buffer.byteLength(text) <= MiB, '验收汇总须为不超过 1 MiB 的 JSON');
  let data;
  try {
    data = JSON.parse(text.replace(/^\uFEFF/, ''), (_, value, context) => {
      if (typeof value === 'number' && !/^\d+$/.test(context.source)) throw new Error();
      return value;
    });
  } catch {
    throw new OutcomeError('验收汇总 JSON 无效，数值须用非负十进制整数');
  }
  exact(data, ['format', 'synthetic', 'groups'], '验收汇总');
  const series = data.format === qualityFormat ? new Map() : null;
  ensure((data.format === format || series) && typeof data.synthetic === 'boolean', '验收汇总版本或来源标记无效');
  // V2's ASCII labels and decimal counts also permit rejecting duplicate keys.
  if (series) ensure(text.replace(/^\uFEFF/, '').replace(/[ \t\r\n]/g, '') === JSON.stringify(data),
    '质量汇总 JSON 无效，请使用导出的原始汇总');
  ensure(Array.isArray(data.groups) && data.groups.length, '验收汇总没有可用任务组');
  // Each group represents one complete condition. Its visible labels are only a
  // projection. Never join groups by those labels, even if they look identical.
  const result = {
    year: 2026, synthetic: data.synthetic,
    groups: data.groups.map((g, i) => parseGroup(g, i, series)),
  };
  if (series) comparisons.set(result, series);
  return result;
}

// Optional local exporter. Run explicitly from a trusted ModelCost source checkout
// with its own tsx loader. The annual report never imports that project's code.
function productNames(allowed, prefix) {
  const names = new Map();
  const used = new Set();
  return (identity, name) => {
    if (!names.has(identity)) {
      const alias = allowed.has(name) && !used.has(name) ? name : prefix + '-' + (names.size + 1);
      names.set(identity, alias);
      used.add(alias);
    }
    return names.get(identity);
  };
}

// Match every work, configuration and billing condition used above except
// month. Use the structured provider/model/version identity, never a slug.
function comparisonFor(ids, canonical, condition, modelIdentity, acceptanceTotal) {
  const { month, ...fixed } = condition;
  if (!modelIdentity || fixed.harnessVariant === 'unknown' ||
    [fixed.harnessSurface, fixed.useContext, fixed.mode, fixed.tools, fixed.reasoning, fixed.cache]
      .some(value => !value || value === 'unknown')) return null;
  const key = canonical({ ...fixed, modelIdentity, acceptanceTotal });
  if (!ids.has(key)) ids.set(key, ids.size + 1);
  return { group: ids.get(key), assessed: 0, retried: 0 };
}

// An abandoned goal or a run stopped for a known external reason still costs
// money. It does not, by itself, establish a failed model assessment.
const externalStops = new Set(['tool_failure', 'environment', 'resource_limit', 'user_cancelled', 'requirement_changed']);
function hasAssessment(task) {
  return task.status === 'accepted' ||
    (['failed', 'partial'].includes(task.status) && !externalStops.has(task.progress?.reason) &&
      !externalStops.has(task.observations?.history?.reason));
}

export async function exportModelCost(inputs, { quality = false } = {}) {
  const load = file => import(pathToFileURL(resolve(file + '.ts')).href);
  const { prepareDraft } = await load('client/sdk');
  const { canonical } = await load('shared/schema');
  const { cohort, hasComparableTaskType } = await load('shared/analysis');
  const { hasComparableCostAttribution, hasCompleteCostAttribution } = await load('shared/cost-attribution');
  const { requirementHistoryComparisonAllowed } = await load('shared/requirement-history-values');
  const { workloadComparisonEligibility } = await load('shared/comparison-eligibility');
  const { isTaskEnded } = await load('shared/task-progress');
  const identifyModel = productNames(models, 'model');
  const identifyHarness = productNames(harnesses, 'harness');
  const groups = new Map();
  const identities = new Map();
  const periods = new Set(), roots = new Set();
  let synthetic;
  let file = 0;
  for (const input of inputs) {
    const where = '记录 ' + (++file);
    const preview = input?.format === 'opencost-preview-1';
    let draft;
    try {
      draft = prepareDraft(preview ? input.envelope : input);
    } catch {
      throw new OutcomeError(where + ' 不符合 ModelCost 结算格式，请先在原项目检查');
    }
    ensure(!preview || draft.digest === input.digest, where + ' 预览摘要不匹配');
    const { period: p, tasks, origin, settlement } = draft.envelope;
    synthetic ??= origin === 'synthetic';
    ensure(synthetic === (origin === 'synthetic'), '合成与真实记录不得混用');
    ensure(!settlement && !periods.has(p.id), where + ' 含修订链或重复账期，不能重复累计');
    periods.add(p.id);
    ensure(tasks.length && p.coverage === 'complete' && p.selection === 'continuous' &&
      hasCompleteCostAttribution(p) && draft.analysis.unallocated === 0 && p.allocation !== 'unallocated',
      where + ' 需要连续完整、净支出已全部归属的结算');
    for (const [i, t] of tasks.entries()) {
      const at = where + ' 任务 ' + (i + 1);
      ensure(!roots.has(t.id), at + ' 根目标重复，请核对完整结算');
      roots.add(t.id);
      const x = t.evaluation?.execution;
      ensure(isTaskEnded(t) && x?.agentCoverage === 'complete' && x.costScope === 'lifecycle_complete' &&
        requirementHistoryComparisonAllowed(t), at + ' 需要已结束且费用、代理和要求历史完整的根目标');
      const { models: ignored, modelIdentity, ...condition } = cohort(t, p);
      ensure(condition.harnessAttribution === 'single' && t.models.length === 1 &&
        hasComparableCostAttribution(condition), at + ' 需要费用归属明确的单模型、单 Harness 记录');
      const { provider, model, version } = t.models[0];
      ensure(hasComparableTaskType(t) && workloadComparisonEligibility(condition).eligible &&
        ['original_request', 'approved_change'].includes(condition.classificationBasis) &&
        ![provider, model, version, condition.harness, condition.harnessVersion, p.plan, p.planVersion,
          condition.context, condition.scope, condition.workType, condition.constraintCount,
          condition.dependencies].includes('unknown'), at + ' 缺少任务条件、模型或配置资料');

      // Keep every ModelCost cohort field except the model being compared.
      const key = canonical({ ...condition, acceptanceTotal: t.acceptanceTotal });
      if (!groups.has(key)) {
        const labels = Object.fromEntries(Object.keys(choices).map(k => [k, condition[k]]));
        groups.set(key, {
          ...labels, month: p.month, acceptanceTotal: t.acceptanceTotal,
          harness: identifyHarness(condition.harness, condition.harness), rows: new Map(),
        });
      }
      const { rows } = groups.get(key);
      const name = identifyModel(canonical(modelIdentity), model);
      if (!rows.has(name)) {
        const row = { model: name, tasks: 0, accepted: 0, retries: 0, spendMinor: 0 };
        if (quality) row.quality = comparisonFor(identities, canonical, condition, modelIdentity, t.acceptanceTotal);
        rows.set(name, row);
      }
      const row = rows.get(name);
      row.tasks++;
      row.accepted += Number(t.status === 'accepted');
      row.retries += t.attempts - 1;
      row.spendMinor += draft.analysis.costs[i];
      if (row.quality && hasAssessment(t)) {
        row.quality.assessed++;
        row.quality.retried += Number(t.attempts > 1);
      }
    }
  }
  const result = JSON.stringify({
    format: quality ? qualityFormat : format, synthetic,
    groups: Array.from(groups.values(), g => ({ ...g, rows: [...g.rows.values()] })),
  });
  parseOutcomes(result);
  return result;
}

if (import.meta.main) {
  const [command, output, ...paths] = process.argv.slice(2);
  function* readInputs() {
    for (const path of paths) {
      const stat = statSync(path);
      ensure(stat.isFile() && stat.size <= 4 * MiB, '单份结算或预览须为不超过 4 MiB 的文件');
      yield JSON.parse(readFileSync(path, 'utf8').replace(/^\uFEFF/, ''));
    }
  }
  try {
    const quality = command === '--export-quality';
    ensure((quality || command === '--export') && output && paths.length,
      '用法：--export 或 --export-quality OUT.json RECORD.json [...]');
    writeFileSync(output, await exportModelCost(readInputs(), { quality }) + '\n', { flag: 'wx', mode: 0o600 });
  } catch (error) {
    console.error(error instanceof OutcomeError ? error.message :
      '未能导出，请核对 ModelCost 项目目录、输入 JSON 和新的输出文件路径');
    process.exitCode = 1;
  }
}
