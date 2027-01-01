import { readFileSync, statSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

// This is an offline, one-person projection of completed root goals. Nothing
// here creates public records, assigns evidence grades or lifts release limits.
const format = 'token-year-delivery-boards-1';
const MiB = 1024 * 1024;
const axes = ['model', 'harness', 'plan'];
const labels = {
  kind: [
    'feature', 'bugfix', 'refactor', 'test', 'docs', 'tooling', 'writing_draft', 'writing_edit',
    'translation', 'research_search', 'research_synthesis', 'fact_check', 'data_cleaning',
    'data_analysis', 'data_visualization', 'visual_design', 'media_editing', 'product_design',
    'office_document', 'office_workflow', 'content_operation', 'support_case',
    'project_planning', 'learning_material', 'learning_support', 'other_work',
  ],
  currency: ['CNY', 'USD', 'EUR'],
  billing: ['api', 'subscription', 'mixed'],
  payment: ['regular', 'promotion', 'trial', 'grant'],
  allocation: ['direct', 'tokens', 'equal', 'itemized'],
  costCoverage: ['model_only', 'total_execution'],
  acceptance: ['automatic', 'human', 'both'],
  verification: ['test_suite', 'checklist', 'source_crosscheck', 'reconciliation', 'rubric', 'execution', 'mixed'],
};
const products = {
  model: new Set([
    'gpt-6.3-astra', 'gpt-6.2-astra', 'gpt-6.2-sol', 'gpt-6.1-sol', 'gpt-6.1-terra',
    'gpt-6-astra', 'gpt-6-sol', 'gpt-6-luna', 'gpt-5.6-sol', 'gpt-5.6-luna', 'gpt-5.5',
    'gpt-5.4', 'gpt-5.3-codex', 'gpt-5.2-codex', 'gpt-5.2', 'gpt-5.1-codex', 'gpt-5-codex',
    'gpt-5', 'gemini-4-carbon', 'gemini-4-argon', 'gemini-4-neon', 'gemini-4-hydrogen',
    'deepseek-flash', 'deepseek-v4-flash', 'deepseek-v4.1-flash', 'deepseek-v4-pro',
    'deepseek-v3.2', 'qwen3-coder', 'kimi-k2', 'glm-4.5', 'claude-sonnet-4-5',
  ]),
  harness: new Set([
    'codex', 'codex-cli', 'opencode', 'claude-code', 'cursor', 'gemini-cli', 'cline',
    'copilot', 'dsh', 'aider', 'antigravity',
  ]),
  plan: new Set(['pay-as-you-go', 'chatgpt-plus', 'chatgpt-pro', 'claude-pro', 'claude-max']),
};
const dimensions = [...Object.keys(labels), 'month', 'acceptanceTotal'];
const totals = ['tasks', 'accepted', 'firstPass', 'retries', 'spendMinor', 'humanMinutes', 'humanSamples', 'tokens'];

class DeliveryError extends Error {}
function check(valid, message = '交付榜单字段或数值无效') {
  if (!valid) throw new DeliveryError(message);
}
function exact(value, keys) {
  check(value && typeof value === 'object' && !Array.isArray(value) &&
    Object.keys(value).length === keys.length && keys.every(k => Object.hasOwn(value, k)),
    '交付榜单缺少字段或含有未允许的字段');
}
function integer(n, min = 0, max = Number.MAX_SAFE_INTEGER) {
  return Number.isSafeInteger(n) && n >= min && n <= max;
}
function product(axis, name) {
  return typeof name === 'string' &&
    (products[axis].has(name) || (name.startsWith(axis + '-') && /^[1-9]\d{0,4}$/.test(name.slice(axis.length + 1))));
}
function costOrder(a, b) {
  if (!a.accepted || !b.accepted) return Number(!a.accepted) - Number(!b.accepted);
  const diff = BigInt(a.spendMinor) * BigInt(b.accepted) - BigInt(b.spendMinor) * BigInt(a.accepted);
  return diff < 0n ? -1 : diff > 0n ? 1 : 0;
}

function parseGroup(group, cells) {
  exact(group, ['axis', ...dimensions, ...axes, 'rows']);
  const { axis, billing, allocation } = group;
  check(axes.includes(axis) && !(axis === 'plan' && billing === 'api'));
  check(axes.every(k => k === axis ? group[k] === null : product(k, group[k])));
  check(Object.entries(labels).every(([k, options]) => options.includes(group[k])));
  check(typeof group.month === 'string' && /^2026-(0[1-9]|1[0-2])$/.test(group.month));
  check(integer(group.acceptanceTotal, 1, 100));
  check(allocation === 'itemized' || (billing === 'api') === (allocation === 'direct'));
  check(Array.isArray(group.rows) && group.rows.length > 0);
  const seen = new Set();
  const rows = group.rows.map(row => {
    exact(row, ['name', ...totals]);
    const { name, tasks, accepted, firstPass, retries, spendMinor, humanMinutes, humanSamples, tokens } = row;
    check(product(axis, name) && !seen.has(name));
    seen.add(name);
    check(integer(tasks, 1) && integer(accepted, 0, tasks) && integer(firstPass, 0, accepted));
    check(integer(retries, accepted - firstPass, (tasks - firstPass) * 999) && integer(spendMinor));
    check(integer(humanSamples, 0, tasks) &&
      (humanSamples === tasks ? integer(humanMinutes, 0, tasks * 100000) : humanMinutes === null));
    check(tokens === null || integer(tokens, 0, tasks * 2e11));

    // All projections must describe the same observations, even if several
    // private cohorts happen to have identical visible labels. Never merge them.
    const key = JSON.stringify([
      ...dimensions.map(k => group[k]), ...axes.map(k => k === axis ? name : group[k]),
      ...totals.map(k => row[k]),
    ]);
    if (!cells.has(key)) cells.set(key, { model: 0, harness: 0, plan: 0, billing, tasks });
    cells.get(key)[axis]++;
    return {
      ...row, costPerAcceptedMinor: accepted ? spendMinor / accepted : null,
      completion: accepted / tasks, firstPassRate: firstPass / tasks,
      smallSample: tasks < 10, rank: null,
    };
  });
  rows.sort((a, b) => costOrder(a, b) || a.name.localeCompare(b.name, 'en'));
  if (rows[1]?.accepted) {
    for (let i = 0; i < rows.length && rows[i].accepted; i++) {
      rows[i].rank = i > 0 && costOrder(rows[i - 1], rows[i]) === 0 ? rows[i - 1].rank : i + 1;
    }
  }
  return { ...group, rows };
}

// This parser is independent of tsx and ModelCost. It accepts counts, never
// caller-supplied rates, ranks, IDs, paths, descriptions or arbitrary slugs.
export function parseDeliveryBoards(text) {
  check(typeof text === 'string' && Buffer.byteLength(text) <= 4 * MiB, '交付榜单文件须为不超过 4 MiB 的 JSON');
  const source = text.replace(/^\uFEFF/, '');
  let data;
  try {
    data = JSON.parse(source);
    // Every allowed key and value is ASCII without whitespace. A round trip
    // also rejects shadowed duplicate keys and rounded/exponential amounts.
    check(source.replace(/[ \t\r\n]/g, '') === JSON.stringify(data));
  } catch {
    throw new DeliveryError('交付榜单 JSON 无效，请使用导出的原始汇总');
  }
  exact(data, ['format', 'synthetic', 'tasks', 'excluded', 'groups']);
  const { synthetic, tasks, excluded } = data;
  check(data.format === format && typeof synthetic === 'boolean' && Array.isArray(data.groups));
  check(integer(tasks, 1) && integer(excluded, 0, tasks));
  const cells = new Map();
  const groups = data.groups.map(group => parseGroup(group, cells));
  let included = 0;
  for (const cell of cells.values()) {
    check(cell.model === cell.harness && cell.plan === (cell.billing === 'api' ? 0 : cell.model),
      '交付榜单各视图的汇总不一致');
    included += cell.tasks * cell.model;
  }
  check(included === tasks - excluded, '交付榜单根目标总数不符');
  return { year: 2026, synthetic, tasks, excluded, groups };
}

function aliases(axis) {
  const names = new Map(), used = new Set();
  return (id, label) => {
    if (!names.has(id)) {
      const name = products[axis].has(label) && !used.has(label) ? label : axis + '-' + (names.size + 1);
      names.set(id, name);
      used.add(name);
    }
    return names.get(id);
  };
}

function aggregate(observations, summarize) {
  const m = summarize(observations);
  const sum = fn => observations.reduce((total, { task }) => total + fn(task), 0);
  return {
    tasks: m.count, accepted: m.accepted,
    firstPass: sum(t => Number(t.status === 'accepted' && t.attempts === 1)),
    retries: sum(t => t.attempts - 1), spendMinor: m.spendMinor,
    humanMinutes: m.humanSamples === m.count ? sum(t => t.humanMinutes) : null,
    humanSamples: m.humanSamples,
    tokens: m.tokens === null ? null : sum(t => t.models[0].inputTokens + t.models[0].outputTokens),
  };
}

// Only the explicit exporter imports code from the selected, trusted ModelCost
// checkout. Run it there with node --import tsx. Never load paths from inputs.
export async function exportDeliveryBoards(inputs) {
  const load = file => import(pathToFileURL(resolve(file + '.ts')).href);
  const { prepareDraft } = await load('client/sdk');
  const { canonical } = await load('shared/schema');
  const { cohort, hasComparableTaskType, summarize } = await load('shared/analysis');
  const { modelRankingEligible } = await load('shared/ranking');
  const { hasCompleteCostAttribution } = await load('shared/cost-attribution');
  const { requirementHistoryComparisonAllowed } = await load('shared/requirement-history-values');
  const { isTaskEnded } = await load('shared/task-progress');
  const label = Object.fromEntries(axes.map(axis => [axis, aliases(axis)]));
  const periods = new Set(), roots = new Set(), cells = new Map();
  let synthetic, excluded = 0, index = 0;
  for (const input of inputs) {
    const where = '记录 ' + (++index);
    const preview = input?.format === 'opencost-preview-1';
    let draft;
    try {
      draft = prepareDraft(preview ? input.envelope : input);
    } catch {
      throw new DeliveryError(where + ' 不符合 ModelCost 结算格式，请先在原项目检查');
    }
    check(!preview || draft.digest === input.digest, where + ' 预览摘要不匹配');
    const { period, tasks, origin, settlement } = draft.envelope;
    synthetic ??= origin === 'synthetic';
    check(synthetic === (origin === 'synthetic'), '合成与真实记录不得混用');
    check(!settlement && !periods.has(period.id), where + ' 含修订链或重复账期');
    periods.add(period.id);
    check(period.month.startsWith('2026-'), where + ' 不属于 2026 年');
    check(tasks.length > 0 && period.coverage === 'complete' && period.selection === 'continuous' &&
      hasCompleteCostAttribution(period) && period.allocation !== 'unallocated' &&
      draft.analysis.unallocated === 0, where + ' 需要连续完整、已全部归属净支出的账期');
    for (const [i, task] of tasks.entries()) {
      check(!roots.has(task.id), where + ' 根目标重复');
      roots.add(task.id);
      const execution = task.evaluation?.execution;
      check(isTaskEnded(task) && execution?.agentCoverage === 'complete' &&
        execution.costScope === 'lifecycle_complete' && requirementHistoryComparisonAllowed(task),
        where + ' 需要已结束且代理、费用、要求历史完整的根目标');
      const c = cohort(task, period);
      const { provider, model, version } = task.models[0];
      if (c.harnessAttribution !== 'single' || !hasComparableTaskType(task) ||
          !modelRankingEligible({ cohort: c, modelIds: task.models.map(m => m.model) }) ||
          !['original_request', 'approved_change'].includes(c.classificationBasis) ||
          !Object.entries(labels).every(([k, options]) => options.includes(c[k])) ||
          [provider, model, version, c.harness, c.harnessVersion, c.harnessVariant, c.harnessSurface,
            c.plan, c.planVersion, c.context, c.scope, c.workType, c.useContext,
            c.constraintCount, c.dependencies].includes('unknown')) {
        excluded++;
        continue;
      }
      const condition = { ...c, acceptanceTotal: task.acceptanceTotal };
      const id = canonical(condition);
      if (!cells.has(id)) cells.set(id, { condition, observations: [] });
      cells.get(id).observations.push({ task, period, cost: draft.analysis.costs[i], owner: 'local' });
    }
  }
  check(roots.size > 0, '请选择完整结算文件');
  const boards = new Map();
  for (const { condition, observations } of cells.values()) {
    // ModelCost cohort contains the full work, billing and configuration
    // descriptors. Even on the Harness axis fix mode, tools, reasoning and cache.
    const { modelIdentity, models, harness, harnessVersion, harnessVariant, harnessSurface,
      plan, planVersion, ...fixed } = condition;
    const identities = {
      model: { modelIdentity, models },
      harness: { harness, harnessVersion, harnessVariant, harnessSurface },
      plan: { plan, planVersion },
    };
    const names = {
      model: label.model(canonical(identities.model), modelIdentity.members[0].model),
      harness: label.harness(canonical(identities.harness), harness),
      plan: label.plan(canonical(identities.plan), plan),
    };
    const metrics = aggregate(observations, summarize);
    for (const axis of axes) {
      if (axis === 'plan' && condition.billing === 'api') continue;
      const key = canonical({ axis, fixed, ...identities, [axis]: null });
      if (!boards.has(key)) {
        const visible = Object.fromEntries(dimensions.map(k => [k, condition[k]]));
        boards.set(key, { axis, ...visible, ...names, [axis]: null, rows: [] });
      }
      boards.get(key).rows.push({ name: names[axis], ...metrics });
    }
  }
  const groups = [...boards.values()].sort((a, b) => b.rows.length - a.rows.length);
  const json = JSON.stringify({ format, synthetic, tasks: roots.size, excluded, groups });
  parseDeliveryBoards(json);
  return json;
}

if (import.meta.main) {
  const [command, output, ...paths] = process.argv.slice(2);
  function* readInputs() {
    for (const path of paths) {
      const stat = statSync(path);
      check(stat.isFile() && stat.size <= 4 * MiB, '单份结算或预览须为不超过 4 MiB 的文件');
      yield JSON.parse(readFileSync(path, 'utf8').replace(/^\uFEFF/, ''));
    }
  }
  try {
    check(command === '--export' && output && paths.length, '用法：--export OUT.json RECORD.json [...]');
    writeFileSync(output, await exportDeliveryBoards(readInputs()) + '\n', { flag: 'wx', mode: 0o600 });
  } catch (error) {
    console.error(error instanceof DeliveryError ? error.message :
      '交付榜单未导出，请核对 ModelCost 项目目录、输入文件和新的输出路径');
    process.exitCode = 1;
  }
}
