#!/usr/bin/env node
import { lstatSync, statSync } from 'node:fs';
import { annualResearch } from './scripts/prepare-stats.mjs';
import { parseDeliveryBoards } from './src/delivery-boards.mjs';
import { qualityTrend } from './src/quality.mjs';
import { parseOutcomes } from './src/outcomes.mjs';
import { homedir } from 'node:os';
import { readFileSync, writeFileSync, mkdirSync, existsSync, openSync, closeSync, unlinkSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { parseArgs } from 'node:util';
import { YEAR, dayKey, previous, readClients, customRows } from './src/report.mjs';
import { pairedReports } from './src/pair.mjs';
import { costOffline } from './src/cost-offline.mjs';
import { scanCodex } from './src/codex.mjs';
import { createTaskUsage } from './src/task-usage.mjs';
import { taskProfile } from './src/task-profile.mjs';
import { scanDsh } from './src/dsh.mjs';
import { scanExtra } from './src/extra.mjs';
import { attachPlans } from './src/plans.mjs';
import { activity } from './src/activity.mjs';
import { createDialogueStats } from './src/dialogue-stats.mjs';
import { execution } from './src/execution.mjs';
import { requestStats } from './src/request-stats.mjs';
import { YearEntry } from './public/entry.js';
import { offline } from './src/offline.mjs';
import { parseNotes } from './src/memories.mjs';

const log = (msg) => process.stderr.write(msg + '\n');

// Reserve every pathname exclusively. Never delete a pre-existing report if a
// second generator uses the same destination while the local scan is running.
function writeReports(files) {
  const created = new Map();
  try {
    for (const [path] of files) created.set(path, openSync(path, 'wx', 0o600));
    for (const [path, data] of files) writeFileSync(created.get(path), data, 'utf8');
  } catch (error) {
    for (const [path, fd] of created) {
      closeSync(fd);
      unlinkSync(path);
    }
    throw error;
  }
  for (const fd of created.values()) closeSync(fd);
}

const pending = new AbortController();

async function main() {
  const { values: v } = parseArgs({
    options: {
      home: { type: 'string' },
      out: { type: 'string' },
      extra: { type: 'string' },
      'extra-only': { type: 'boolean' },
      'no-text': { type: 'boolean' },
      outcomes: { type: 'string' },
      'delivery-boards': { type: 'string' },
      timings: { type: 'boolean' },
      memories: { type: 'string' },
      help: { type: 'boolean', short: 'h' },
    },
  });
  let lastPhase = performance.now();
  const mark = label => {
    const now = performance.now();
    if (v.timings) log(`[time] ${label} · ${((now - lastPhase) / 1000).toFixed(3)} s`);
    lastPhase = now;
  };
  if (v.help) {
    console.log('一次本地扫描，生成用量和费用两份 HTML 年报。');
    console.log(`Token Year · 2026
node cli.mjs [--out 输出目录] [--home 用户目录] [--no-text] [--extra 补充记录.json] [--extra-only] [--memories 本地回忆.json] [--outcomes 验收汇总.json] [--delivery-boards 同类任务.json] [--timings]
默认离线生成任务手记。每条合格根会话的脱敏摘要及可识别的工作项保存在 modelcost-summary.local.jsonl，请勿上传此存档。
至少 10 条合格记录且能形成有效分组时，另备 789 项指标的研究摘要 modelcost-summary.json，不自动上传。若整份文件会超过 8 MiB，分享文件只含分组统计。
--extra-only 和 --no-text 均不准备研究摘要或存档。--extra-only 仅使用补充文件，--no-text 跳过字频、常用短句与基于输入的分析。--memories 可补充已核对的本地手记。`);
    return;
  }
  const dir = resolve(v.out || 'my-year');
  if (v.memories && v['no-text']) throw Error('--no-text 不读取任务摘要，请勿同时使用 --memories。');
  const html = join(dir, 'token-year-2026.html'),
    costFile = join(dir, 'cost-year-2026.html'),
    json = join(dir, 'token-year-2026.json'),
    entryFile = join(dir, 'token-year-2026.entry.json'),
    summaryFile = join(dir, 'modelcost-summary.json');
  const withResearch = !v['extra-only'] && !v['no-text'];
  if ([html, costFile, json, entryFile, ...(withResearch ? [summaryFile] : [])]
    .some(file => lstatSync(file, { throwIfNoEntry: false })))
    throw Error('已有报告，请用 --out 指定新目录以保留旧版。');
  const asOf = dayKey(new Date()),
    input = v.extra ? customRows(readFileSync(v.extra, 'utf8').replace(/^\uFEFF/, '')) : [];
  if (v['extra-only'] && !v.extra) throw Error('--extra-only 需要 --extra 文件');
  const args = { rows: input, frequencies: [], asOf, errors: 0 };
  if (v.outcomes) {
    const inputFile = statSync(v.outcomes);
    if (!inputFile.isFile() || inputFile.size > 1024 * 1024)
      throw Error('请指定不超过 1 MiB 的验收汇总 JSON。');
    args.outcomes = parseOutcomes(readFileSync(v.outcomes, 'utf8').replace(/^\uFEFF/, ''));
  }
  if (v['delivery-boards']) {
    const inputFile = statSync(v['delivery-boards']);
    if (!inputFile.isFile() || inputFile.size > 4 * 1024 * 1024)
      throw Error('请指定不超过 4 MiB 的同类任务汇总 JSON。');
    args.deliveryBoards = parseDeliveryBoards(readFileSync(v['delivery-boards'], 'utf8'));
  }
  if (v.memories) args.notes = parseNotes(readFileSync(v.memories, 'utf8'));
  const monitor = { quality: qualityTrend(args.outcomes) };
  let researchJob;
  if (!v['extra-only']) {
    const home = v.home ? resolve(v.home) : homedir();
    if (!existsSync(home)) throw Error('找不到用户目录');
    try {
      Object.assign(args, readClients({ asOf, home: v.home ? home : undefined, log }));
    } catch {
      throw Error('无法完成 Tokscale 扫描。请检查依赖与当前平台，在本机运行 npm ci 后重试。');
    }
    mark('Tokscale');
    const yesterday = previous(asOf);
    const requests = v['no-text'] ? null : new Map();
    const dialogue = requests && createDialogueStats();
    const tracker = execution(YEAR, asOf);
    const taskUsage = requests && createTaskUsage(YEAR, asOf);
    const workloads = requests ? taskProfile() : null;
    const profile = activity(YEAR, requests, asOf, { execution: tracker, dialogue, taskUsage });
    const codexHome = resolve((!v.home && process.env.CODEX_HOME) || join(home, '.codex'));
    if (withResearch) {
      const start = performance.now();
      researchJob = annualResearch({ home, codexHome, year: YEAR, out: summaryFile, signal: pending.signal, log })
        .finally(() => {
          if (v.timings) log('[time] ModelCost fields (concurrent) · ' + ((performance.now() - start) / 1000).toFixed(3) + ' s');
        });
    }
    const codex = await scanCodex(
      codexHome,
      YEAR,
      log,
      !v['no-text'],
      yesterday,
      profile,
      taskUsage,
    );
    mark('Codex');
    if (codex.quota) monitor.quota = codex.quota;
    args.mixedSnapshots = codex.mixedSnapshots;
    const extra = await scanExtra(home, YEAR, !v['no-text'], yesterday, profile);
    attachPlans(args.daily, extra.planUsage);
    const dsh = v['no-text'] ? { errors: 0, chars: {} } : await scanDsh(home, YEAR, profile);
    args.activity = profile.finish();
    mark('Other clients');
    const processStats = tracker.finish(workloads?.main);
    if (processStats.models.length) args.activity.execution = processStats;
    mark('Execution statistics');
    const [stats, followups] = await Promise.all([
      requestStats(requests, log, workloads?.classify), dialogue?.finish(log, workloads?.dialogue),
    ]);
    if (stats) args.activity.taskProfile = workloads.finish(taskUsage);
    if (stats) args.activity.requestStats = stats;
    if (followups) args.activity.dialogue = followups;
    mark('Opening prompts and follow-ups');
    args.rows = [...codex.rows, ...extra.rows, ...input];
    if (!v['no-text']) args.frequencies = [codex.chars, extra.chars, dsh.chars];
    args.errors = codex.errors + codex.invalid + extra.errors + dsh.errors;
  }
  const { report, cost } = pairedReports(args);
  if (!report.total) throw Error('未找到 2026 年的有效用量。可指定 --home 或通过 --extra 补充记录。');
  mark('Usage and costs');
  const entry = YearEntry.fromReport(report);
  if (!entry) throw Error('年报汇总数字不在有效范围内。');
  const research = await researchJob;
  if (withResearch) mark('Waiting for research summary');
  mkdirSync(dir, { recursive: true });
  writeReports([
    [html, offline(report, { research, monitor })],
    [costFile, costOffline(cost, { research, monitor })],
    [json, JSON.stringify(report)],
    [entryFile, JSON.stringify(entry)],
    ...(research ? [[summaryFile, JSON.stringify(research)]] : []),
  ]);
  mark('Report files');
  if (research) log('已在本机准备 789 项指标的分组摘要 modelcost-summary.json，未上传。请在年报中核对后自行决定是否提交。');
  else log('本次未生成可分享的研究摘要，未上传数据。');
  log(
    `合计 ${report.total.toLocaleString('en-US')} tokens · ${report.clients.length} 个工具。${report.warnings.join(' ')}`,
  );
  // One absolute path per line for automation. Diagnostics stay on stderr.
  console.log(html);
  console.log(costFile);
  log('两个 HTML 分别是 Token 年报和费用年报。费用按 AgentRates 标价估算，未计入实付账单。');
  log('想参加年度榜单？打开年报，点「直接上榜」即可预览要分享的数据。');
}
main().catch((e) => {
  pending.abort();
  log(e.code || e instanceof SyntaxError ? '读取或写入失败，请检查文件格式、权限和剩余空间。' : e.message);
  process.exitCode = 1;
});
