#!/usr/bin/env node
// The standalone importer and the annual CLI share one offline extraction path.
import { spawn } from 'node:child_process';
import { lstat, writeFile } from 'node:fs/promises';
import { homedir } from 'node:os';
import { join, resolve } from 'node:path';
import { createInterface } from 'node:readline';
import { pathToFileURL } from 'node:url';
import { parseArgs } from 'node:util';
import { createResearch } from '../public/research-aggregate.js';
import { boardOrigin } from '../public/site.js';
import { ResearchSchema } from '../public/research-schema.js';
import { createResearchArchive } from './research-archive.mjs';

const guide = `本地准备研究摘要，需 Node.js 24 和 Python 3.11 或更高版本。
node scripts/prepare-stats.mjs --year 2026 [--home 用户目录] --out modelcost-summary.json
node scripts/prepare-stats.mjs --features features.jsonl --out modelcost-summary.json
node scripts/prepare-stats.mjs --source tasks --input tasks.jsonl [--year 2026] --out modelcost-summary.json
三种输入任选一种。仅第一种读取本机 Codex 和 Claude Code 会话。
加 --insights 可生成本机分层对照表（同名 .insights.local.md 和 .insights.local.csv），不随分享文件发送。
特征文件须为完整的 ModelCost task-features/1.3，缺少日期和标识，请事先选好时段并去重。
任务文件按行读取。指定年份时按本机时区筛选，缺少开始时间的记录会跳过。
从第 1 条起，同目录的 .local.jsonl 存档逐条保留脱敏摘要和可识别的工作项。请勿上传此存档。
至少 10 条有效记录才生成可分享的 JSON。若整份文件会超过 8 MiB，分享文件只保留分组统计。
不覆盖已有文件，不联网。若本机存档同名，新存档依次加编号 .local.2.jsonl、.local.3.jsonl。`;

class Notice extends Error {}
function options() {
  const names = ['year', 'home', 'features', 'source', 'input', 'out'];
  let v;
  try {
    const specification = Object.fromEntries(names.map(name => [name, { type: 'string' }]));
    specification.insights = { type: 'boolean' };
    const { values, tokens } = parseArgs({ options: specification, tokens: true });
    if (tokens.length !== Object.keys(values).length) throw new Error();
    v = values;
  } catch {
    throw new Notice(guide);
  }
  if (!v.out?.toLowerCase().endsWith('.json') || names.some(name => v[name] !== undefined && !v[name].trim()) ||
      (v.year && !/^\d{4}$/.test(v.year)) || Number(v.year) < 1970 ||
      (v.features && (v.home || v.source || v.input || v.year)) ||
      (!v.features && (v.input || v.source) && (v.source !== 'tasks' || !v.input || v.home)) ||
      (!v.features && !v.input && !v.year)) throw new Notice(guide);
  const mode = v.features ? 'features' : v.source ?? 'sessions';
  const path = resolve(v.features || v.input || v.home || homedir());
  const out = resolve(v.out);
  const codexHome = mode === 'sessions' ? resolve((!v.home && process.env.CODEX_HOME) || join(path, '.codex')) : '';
  localPaths(path, out, codexHome);
  const reports = v.insights ? ['md', 'csv'].map(ext => out.slice(0, -5) + '.insights.local.' + ext) : [];
  return { mode, path, year: v.year || '', out, codexHome, reports };
}

function localPaths(...paths) {
  if (paths.some(s => /^[\\/]{2}/.test(s) || (process.platform === 'win32' && s.slice(2).includes(':'))))
    throw new Notice('请使用本机普通文件和目录。');
}

const reasons = {
  excluded: '转发、自动任务或分支',
  duplicate: '重复副本',
  conflict: '同一会话的副本冲突',
  outside: '跨年或年份不符',
  uncertain: '时间、首问或归属不明',
  unreadable: '损坏、超限或不可读',
  link: '链接或特殊文件',
  compressed: '未处理的 zstd 压缩日志',
};

async function collect({ mode, path, year, codexHome, signal }, stats, archive, log, insights) {
  const child = spawn(process.platform === 'win32' ? 'python' : 'python3',
    ['-B', '-I', '-S', '-X', 'utf8', join(import.meta.dirname, '../src/prepare-stats.py'), mode, path, year, codexHome],
    { signal, windowsHide: true, stdio: ['ignore', 'pipe', 'ignore'] });
  const done = new Promise(resolve => {
    child.once('error', () => resolve(-1));
    child.once('close', resolve);
  });
  let total = 0, detailed = 0, units = 0, summary;
  try {
    for await (const line of createInterface({ input: child.stdout, crlfDelay: Infinity })) {
      if (summary || line.length > 1 << 20) throw new Error();
      const row = JSON.parse(line);
      if (Object.hasOwn(row, 'skipped')) summary = row;
      else {
        const record = stats.add(row.fields, row.brief, row.units);
        if (!record) throw new Error();
        insights?.add(row.fields, record, row.units?.length ? 'filtered' : row.gap);
        archive.append(record);
        if (record.units?.length) {
          detailed++;
          units += record.units.length;
        }
        total++;
      }
    }
    const code = await done;
    if (code === -1 || code === 3) throw new Notice('请安装可在终端启动的 Python 3.11 或更高版本。');
    if (code !== 0 || !summary || total !== summary.rows) throw new Error();
    let skipped = 0;
    const details = [];
    for (const [key, value] of Object.entries(summary.skipped)) {
      if (!Object.hasOwn(reasons, key) || !Number.isSafeInteger(value) || value <= 0) throw new Error();
      skipped += value;
      details.push(reasons[key] + ' ' + value);
    }
    log(`纳入 ${total} 条，跳过 ${skipped} 项${details.length ? '（' + details.join('，') + '）' : ''}。`);
    if (summary.skipped.compressed) log('可使用带有 compression.zstd 的 Python 3.14+，或在当前解释器的系统包目录安装 zstandard 后重试。');
    log(`生成 ${total} 条脱敏任务摘要，从其中 ${detailed} 条任务中识别出 ${units} 个工作项。`);
    return { total, detailed, units, settlement: summary.settlement === true };
  } finally {
    if (child.exitCode === null) child.kill();
  }
}

async function prepare(opts, log) {
  if (opts.mode === 'sessions') {
    log(`按本机时区统计 ${opts.year} 年有用户输入的根会话。一个会话可能含多个目标，不能据此认定独立验收通过。`);
    log('每个会话解压后最多 256 MiB、10 万行，每行最多 8 MiB。');
    log('仅识别有记录的转发和分支。跨年、边界不明、损坏和冲突的会话整条跳过。缺失日志或调用可能导致少计。');
  } else if (opts.mode === 'features') {
    log('仅处理指定的 600 字段文件。文件没有日期和任务标识，请确认时段和去重情况。');
  } else {
    log('仅处理指定任务文件。相同任务标识只计首条，无标识的任务请事先去重。验收和账单取自输入声明。');
  }
  const stats = createResearch(opts.mode + (opts.year === '2026' ? '-2026' : ''));
  const insights = opts.reports?.length ? (await import('./research-insights.mjs')).createResearchInsights() : null;
  const archive = createResearchArchive(opts.out, log, opts.annual);
  let counts;
  try {
    counts = await collect(opts, stats, archive, log, insights);
    opts.signal?.throwIfAborted();
    // Keep complete local records even when the sharing threshold, size or
    // grouping rules prevent the creation of a shareable summary.
    if (!archive.publish(counts.total) && !opts.annual)
      throw new Notice('未能保存本机逐条存档，未生成分享文件。请检查输出目录权限和可用空间后重试。');
  } finally {
    archive.discard();
  }
  const { total, detailed, units, settlement } = counts;
  if (insights && total) {
    const exclusive = { flag: 'wx', mode: 0o600 };
    await writeFile(opts.reports[0], insights.markdown(), exclusive);
    await writeFile(opts.reports[1], insights.csv(), exclusive);
    log('已生成本机分层统计和交叉表（.insights.local.md、.insights.local.csv），请勿上传。');
  }
  if (total < 10) throw new Notice('有效样本不足 10 条，未生成可分享的研究摘要。');
  const data = stats.finish(settlement ? 'settlement' : undefined);
  let sharedDetailed = 0, sharedUnits = 0;
  for (const brief of data.briefs ?? []) {
    if (!brief.units?.length) continue;
    sharedDetailed++;
    sharedUnits += brief.units.length;
  }
  if (data.briefs?.length !== total || sharedDetailed !== detailed || sharedUnits !== units) {
    delete data.briefs;
    log('8 MiB 的分享文件无法容纳全部任务摘要和工作项，已仅保留分组统计。');
  }
  const bytes = Buffer.byteLength(JSON.stringify(data));
  if (bytes > ResearchSchema.limit || ResearchSchema.valid(data, bytes) !== true)
    throw new Notice('研究摘要未通过字段或大小校验，未生成分享文件。');
  if (data.briefs) log(`分享文件含全部 ${total} 条任务摘要和 ${units} 个工作项。提交前请核对内容，可修改、补充或删除。`);
  return data;
}

// The annual CLI owns both reports and their shareable JSON. The independent
// local archive and the Python extractor must never prevent report generation.
export async function annualResearch({ home, codexHome, year, out, signal, log }) {
  try {
    localPaths(home, codexHome, out);
    return await prepare({ mode: 'sessions', path: home, codexHome, year: String(year), out, annual: true, signal }, log);
  } catch (error) {
    if (!signal.aborted) log(error instanceof Notice ? error.message :
      '无法完成 600 项基础字段及扩展摘要，已跳过。请检查 Python 3.11+ 和会话记录。');
    return undefined;
  }
}

async function main() {
  if (process.argv.length === 3 && process.argv[2] === '--help') return console.log(guide);
  const opts = options();
  for (const file of [opts.out, ...opts.reports]) {
    if (await lstat(file).catch(error => {
      if (error.code !== 'ENOENT') throw error;
    })) throw new Notice('输出文件已存在，请换一个新文件名。');
  }

  const data = await prepare(opts, console.log);
  await writeFile(opts.out, JSON.stringify(data), { flag: 'wx', mode: 0o600 });
  const kept = data.groups.reduce((n, g) => n + g.tasks, 0);
  console.log(`已在本机生成 ${data.groups.length} 个分组的摘要，分组计数按 5 向下取整后共 ${kept} 条。标准价不代表实付。`);
  console.log(`未上传。请自行在 ${boardOrigin}/research/ 核对摘要，再决定是否提交。`);
}

if (process.argv[1] && pathToFileURL(process.argv[1]).href === import.meta.url) main().catch(error => {
  console.error(error instanceof Notice ? error.message : error.code === 'EEXIST'
    ? '输出文件已存在，请换一个新文件名。'
    : '未完成摘要。请检查 Python 3.11+、输入格式、字段版本、记录上限和输出目录权限。');
  process.exitCode = 1;
});
