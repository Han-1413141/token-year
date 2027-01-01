#!/usr/bin/env node
import { homedir } from 'node:os';
import { readFileSync, writeFileSync, mkdirSync, existsSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { parseArgs } from 'node:util';
import { YEAR, dayKey, previous, readClients, summarize, customRows } from './src/report.mjs';
import { scanCodex } from './src/codex.mjs';
import { scanDsh } from './src/dsh.mjs';
import { scanExtra } from './src/extra.mjs';
import { activity } from './src/activity.mjs';
import { requestStats } from './src/request-stats.mjs';
import { YearEntry } from './public/entry.js';
import { offline } from './src/offline.mjs';
import { parseNotes } from './src/memories.mjs';

const log = (msg) => process.stderr.write(msg + '\n');

async function main() {
  const { values: v } = parseArgs({
    options: {
      home: { type: 'string' },
      out: { type: 'string' },
      extra: { type: 'string' },
      'extra-only': { type: 'boolean' },
      'no-text': { type: 'boolean' },
      memories: { type: 'string' },
      help: { type: 'boolean', short: 'h' },
    },
  });
  if (v.help) {
    console.log(
      'Token Year · 2026\nnode cli.mjs [--out 输出目录] [--home 用户目录] [--no-text] [--extra 补充记录.json] [--extra-only] [--memories 本地回忆.json]\n默认离线扫描并按可识别的发言生成任务手记。--extra-only 仅使用补充文件，--no-text 跳过字频、常用短句与基于输入的分析。--memories 可补充已核对的本地手记。',
    );
    return;
  }
  const dir = resolve(v.out || 'my-year');
  if (v.memories && v['no-text']) throw Error('--no-text 不读取任务摘要，请勿同时使用 --memories。');
  const html = join(dir, 'token-year-2026.html'),
    json = join(dir, 'token-year-2026.json'),
    entryFile = join(dir, 'token-year-2026.entry.json');
  if (existsSync(html) || existsSync(json) || existsSync(entryFile))
    throw Error('已有报告，请用 --out 指定新目录以保留旧版。');
  const asOf = dayKey(new Date()),
    input = v.extra ? customRows(readFileSync(v.extra, 'utf8').replace(/^\uFEFF/, '')) : [];
  if (v['extra-only'] && !v.extra) throw Error('--extra-only 需要 --extra 文件');
  const args = { rows: input, frequencies: [], asOf, errors: 0 };
  if (v.memories) args.notes = parseNotes(readFileSync(v.memories, 'utf8'));
  if (!v['extra-only']) {
    const home = v.home ? resolve(v.home) : homedir();
    if (!existsSync(home)) throw Error('找不到用户目录');
    try {
      Object.assign(args, readClients({ asOf, home: v.home ? home : undefined, log }));
    } catch {
      throw Error('无法完成 Tokscale 扫描。请检查依赖与当前平台，在本机运行 npm ci 后重试。');
    }
    const yesterday = previous(asOf);
    const requests = v['no-text'] ? null : new Map();
    const profile = activity(YEAR, requests, asOf);
    const codex = await scanCodex(
      (!v.home && process.env.CODEX_HOME) || join(home, '.codex'),
      YEAR,
      log,
      !v['no-text'],
      yesterday,
      profile,
    );
    args.mixedSnapshots = codex.mixedSnapshots;
    const extra = await scanExtra(home, YEAR, !v['no-text'], yesterday, profile);
    const dsh = v['no-text'] ? { errors: 0, chars: {} } : await scanDsh(home, YEAR, profile);
    args.activity = profile.finish();
    const stats = await requestStats(requests, log);
    if (stats) args.activity.requestStats = stats;
    args.rows = [...codex.rows, ...extra.rows, ...input];
    if (!v['no-text']) args.frequencies = [codex.chars, extra.chars, dsh.chars];
    args.errors = codex.errors + codex.invalid + extra.errors + dsh.errors;
  }
  const report = summarize(args);
  if (!report.total) throw Error('未找到 2026 年的有效用量。可指定 --home 或通过 --extra 补充记录。');
  const entry = YearEntry.fromReport(report);
  if (!entry) throw Error('年报汇总数字不在有效范围内。');
  const page = offline(report);
  mkdirSync(dir, { recursive: true });
  writeFileSync(html, page, { encoding: 'utf8', flag: 'wx', mode: 0o600 });
  writeFileSync(json, JSON.stringify(report), { encoding: 'utf8', flag: 'wx', mode: 0o600 });
  writeFileSync(entryFile, JSON.stringify(entry), { encoding: 'utf8', flag: 'wx', mode: 0o600 });
  log(
    `合计 ${report.total.toLocaleString('en-US')} tokens · ${report.clients.length} 个工具。${report.warnings.join(' ')}`,
  );
  log(
    '打开 ' +
      html +
      '\n可在年报内直接上榜，也可单独选择 token-year-2026.entry.json。未上传任何数据。完整 HTML 和 token-year-2026.json 请留在本机。',
  );
}
main().catch((e) => {
  log(e.code || e instanceof SyntaxError ? '读取或写入失败，请检查文件格式、权限和剩余空间。' : e.message);
  process.exitCode = 1;
});
