#!/usr/bin/env node
// Run from a trusted ModelCost checkout. Never import this in the annual CLI.
import { lstatSync, readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { YearEntry } from '../public/entry.js';
import { exportModelCost } from '../src/outcomes.mjs';

const guide = `在可信的 ModelCost 源码根目录运行，需 Node.js 24.2+ 和该项目的 tsx 依赖。
node --import tsx ../token-year/scripts/settlement-tasks.mjs --out .local/tasks.jsonl .local/record.json [...]
只读取指定的 2026 年完整结算或 opencost-preview-1 预览。普通会话日志不能证明验收或实付。
每个根目标一行。文件含精确支出和验收结果，请只保存在本机，勿上传。合成记录仅供本地测试。
在 token-year 根目录用真实记录生成摘要，至少 10 条，不加 --year，结算没有任务开始时间。
node scripts/prepare-stats.mjs --source tasks --input ../ModelCost/.local/tasks.jsonl --out summary.json`;

const categories = {
  feature: 'coding', bugfix: 'coding', refactor: 'coding', test: 'coding', tooling: 'coding',
  docs: 'writing', writing_draft: 'writing', writing_edit: 'writing', translation: 'translation',
  research_search: 'research', research_synthesis: 'research', fact_check: 'research',
  data_cleaning: 'data', data_analysis: 'data', data_visualization: 'data',
  visual_design: 'creative', media_editing: 'creative', product_design: 'creative',
  office_document: 'writing', office_workflow: 'operations', content_operation: 'operations',
  support_case: 'support', project_planning: 'planning', learning_material: 'writing',
  learning_support: 'support', other_work: 'other',
};

// Exact matches only, including the extra public IDs in src/prepare-stats.py.
const families = ['GPT', 'Claude', 'Gemini', 'DeepSeek', 'GLM', 'Kimi', 'Qwen',
  'Grok', 'MiniMax', 'MiMo', 'Doubao', 'Hunyuan', 'Llama', 'Mistral'];
const aliases = new Map([
  ['glm-4.5', 'glm'], ['glm-4.6', 'glm'], ['gpt-5.6-terra', 'gpt'], ['gpt-6.1-terra', 'gpt'],
  ['claude-sonnet-4-5-20250929', 'claude'], ['claude-opus-4-5-20251101', 'claude'],
  ['claude-haiku-4-5-20251001', 'claude'], ['claude-sonnet-4-20250514', 'claude'],
  ['claude-opus-4-20250514', 'claude'], ['deepseek-v4-flash-vision-exp', 'deepseek'],
]);
function modelFamily(name) {
  return aliases.get(name) ?? families.find(f => YearEntry.known(name, f))?.toLowerCase() ?? 'unknown';
}

const evidenceSources = new Set(['recorded_log', 'artifact_parser', 'human_report']);
const externalStops = new Set(['tool_failure', 'environment', 'resource_limit', 'user_cancelled', 'requirement_changed']);

// An acceptance mode or a successful tool invocation alone is not evidence
// that an independent check passed. Keep failed independent checks as well.
function observedChecks(v) {
  if (!v || !evidenceSources.has(v.meta.source) || v.meta.coverage !== 'complete' ||
      !['after_execution', 'retrospective', 'followup'].includes(v.meta.timing)) return false;
  const { criteriaPlanned, criteriaPassed, criticalCriteriaPlanned, criticalCriteriaPassed } = v;
  if ([criteriaPlanned, criteriaPassed, criticalCriteriaPlanned, criticalCriteriaPassed].every(Number.isInteger) &&
      criticalCriteriaPlanned - criticalCriteriaPassed > criteriaPlanned - criteriaPassed)
    throw new Error('未通过的关键验收项数超过全部未通过项数。');
  return v.criteriaExecuted > 0 && criteriaPassed != null;
}

function independentEvaluation(t, v) {
  if (v.criteriaPlanned !== t.acceptanceTotal || v.criteriaExecuted !== t.acceptanceTotal ||
      v.criteriaPassed !== t.acceptancePassed || t.status === 'abandoned' ||
      externalStops.has(t.progress?.reason) || externalStops.has(t.observations?.history?.reason) ||
      (t.status === 'accepted') !== (t.acceptancePassed === t.acceptanceTotal)) return undefined;
  if (v.independence === 'separate_human' && t.acceptance !== 'automatic') return 'review';
  if (v.independence === 'separate_tool' && t.acceptance !== 'human' &&
      t.workload.verification === 'test_suite') return 'tests';
}

// Project only the closed, validated evidence blocks used by followup_evidence.
// Never serialize a preview, task ID, model alias, timestamp or unstructured text.
function project(t, period, netMinor, synthetic) {
  const { validation, history, followup } = t.observations ?? {};
  const checked = observedChecks(validation);
  const evaluation = checked && independentEvaluation(t, validation);
  const wall = t.performance?.wallMs;
  return {
    classificationBasis: t.requirementClassification?.basis,
    ...(t.requirementClassification?.basis === 'original_request' && { category: categories[t.kind] ?? 'unknown' }),
    taskKind: t.kind, // Settlement classification, not an observation of the initial request.
    mode: t.harness.mode === 'agent' ? 'agent' : 'unknown',
    status: t.status === 'accepted' ? 'success' : t.status,
    ...(evaluation && { verified: true, evaluation }),
    ...(checked && { checks_total: validation.criteriaExecuted, checks_passed: validation.criteriaPassed }),
    ...(wall != null && wall <= 366 * 86400000 && { duration_ms: wall }),
    ...(t.humanMinutes != null && { human_ms: t.humanMinutes * 60000 }),
    attempts: t.attempts, reworkCount: t.reworkCount, revisionCount: t.revisionCount,
    events: t.events, progress: t.progress,
    acceptance: t.acceptance, acceptanceTotal: t.acceptanceTotal, acceptancePassed: t.acceptancePassed,
    observations: { validation, history, followup },
    settlement: {
      netMinor, currency: period.currency, costCoverage: period.costCoverage,
      billing: period.billing, allocation: period.allocation,
      status: t.status, modelFamily: modelFamily(t.models[0].model), synthetic,
    },
  };
}

export async function settlementTasks(inputs) {
  const { prepareDraft } = await import(pathToFileURL(resolve('client/sdk.ts')).href);
  const rows = [];
  // Share the batch-level gates with --outcomes, including duplicate periods
  // and roots, digest, complete cost coverage and single-model comparability.
  // Resume after each input passes those gates. Return nothing until the whole
  // batch succeeds. Recompute costs rather than trusting preview.analysis.
  function* records() {
    for (const input of inputs) {
      yield input;
      const { envelope, analysis } = prepareDraft(input.format === 'opencost-preview-1' ? input.envelope : input);
      const { costs, net } = analysis;
      if (!Number.isSafeInteger(net) || costs.length !== envelope.tasks.length ||
          costs.some(n => !Number.isSafeInteger(n) || n < 0) || costs.reduce((s, n) => s + n, 0) !== net)
        throw new Error('请先核对结算净额及各目标的费用归属。');
      for (const [i, task] of envelope.tasks.entries())
        rows.push(project(task, envelope.period, costs[i], envelope.origin === 'synthetic'));
    }
  }
  await exportModelCost(records());
  return rows;
}

function localPath(path) {
  const file = resolve(path);
  if (/^[\\/]{2}/.test(file) || (process.platform === 'win32' && file.slice(2).includes(':')))
    throw new Error('请使用本机文件。');
  return file;
}

// JSON.parse otherwise keeps the last duplicate member and can round a
// fractional minor-unit amount to an integer before the SDK sees it.
function parseRecord(text) {
  let members = 0;
  const data = JSON.parse(text, (key, value, context) => {
    if (value && typeof value === 'object' && !Array.isArray(value)) members += Object.keys(value).length;
    if (typeof value === 'number' && key.endsWith('Minor') && !/^\d+$/.test(context.source))
      throw new Error('金额须为非负整数。');
    return value;
  });
  let quoted = false;
  for (let i = 0; i < text.length; i++) {
    if (text[i] === '\\') i++;
    else if (text[i] === '"') quoted = !quoted;
    else if (!quoted && text[i] === ':') members--;
  }
  if (members !== 0) throw new Error('结算 JSON 中有重复字段。');
  return data;
}

function* readRecords(paths) {
  for (const path of paths) {
    const file = localPath(path);
    const stat = lstatSync(file);
    if (!stat.isFile() || stat.size > 4 * 1024 * 1024) throw new Error('单份结算文件最大 4 MiB。');
    const text = readFileSync(file, 'utf8').replace(/^\uFEFF/, '');
    yield parseRecord(text);
  }
}

if (import.meta.main) {
  const [flag, out, ...paths] = process.argv.slice(2);
  if (flag === '--help') console.log(guide);
  else if (flag !== '--out' || !out?.toLowerCase().endsWith('.jsonl') || !paths.length) {
    console.error(guide);
    process.exitCode = 1;
  } else try {
    const rows = await settlementTasks(readRecords(paths));
    writeFileSync(localPath(out), rows.map(row => JSON.stringify(row) + '\n').join(''), { flag: 'wx', mode: 0o600 });
    console.log(`在本机写入 ${rows.length} 条根目标记录，含精确支出，请勿上传。` +
      (rows[0].settlement.synthetic ? '合成记录仅供自检，不能用于研究贡献。' : ''));
  } catch (error) {
    console.error(error.code === 'EEXIST' ? '输出文件已存在，请改用新路径。' :
      '未完成导出。请在可信的 ModelCost 根目录检查结算格式、预览摘要、账期和任务完整性及本机新文件路径。');
    process.exitCode = 1;
  }
}
