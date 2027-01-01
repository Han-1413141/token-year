#!/usr/bin/env node
import { readFileSync, statSync } from 'node:fs';
import { parseArgs } from 'node:util';

const usage = 'node scripts/period-report.mjs [--tokens token-year-2026.json] [--cost cost-year-2026.html] [--daily-tokens N] [--daily-cny N] [--json]';
const date = ms => new Date(ms).toISOString().slice(0, 10);
const shift = (day, n) => date(Date.parse(day) + n * 86400000);
const span = (start, end) => (Date.parse(end) - Date.parse(start)) / 86400000;
const month = (day, offset) => date(Date.UTC(+day.slice(0, 4), +day.slice(5, 7) - 1 + offset, 1));
const validDay = day => typeof day === 'string' && /^\d{4}-\d\d-\d\d$/.test(day) && shift(day, 0) === day;
const count = n => Number.isSafeInteger(n) && n >= 0;
const amount = n => Number.isFinite(n) && n >= 0;
// Ignore numerical noise from summing many fractional list-price estimates.
const overBudget = (cny, limit) => cny - limit > Math.max(cny, limit) * 1e-12;
const sum = (days, key) => days.reduce((acc, day) => acc + day[key], 0);
function check(ok) {
  if (!ok) throw Error();
}

function load(file, cost) {
  check(file && !/^(?:[\\/]{2}|[A-Za-z][\w+.-]+:)/.test(file));
  const stat = statSync(file);
  check(stat.isFile() && stat.size <= 128 * 1024 * 1024);
  const raw = readFileSync(file, 'utf8').trim();
  let data;
  if (cost && raw.startsWith('<')) {
    // Read the inert data block only. Never evaluate the annual report's scripts.
    const marker = '<script id="cost-payload" type="application/json">';
    const pos = raw.indexOf(marker);
    const end = raw.indexOf('</script>', pos);
    check(pos >= 0 && end > pos && raw.lastIndexOf(marker) === pos);
    data = JSON.parse(raw.slice(pos + marker.length, end)).cost;
  } else data = JSON.parse(raw);
  check(data && typeof data === 'object' && !Array.isArray(data));
  return data;
}

function readDays(report, cost) {
  check(report.year === 2026 && validDay(report.asOf) && report.asOf >= '2026-01-01');
  check(report.demo === undefined || typeof report.demo === 'boolean');
  if (cost) check(Array.isArray(report.days));
  else check(report.schema === 'token-year/1' && report.dates && typeof report.dates === 'object' && !Array.isArray(report.dates));
  const rows = cost ? report.days : Object.entries(report.dates).map(([name, total]) => ({ name, total }));
  const seen = new Set();
  const days = rows.map(({ name, total, covered, cny }) => {
    check(validDay(name) && name.startsWith('2026-') && name <= report.asOf && !seen.has(name));
    seen.add(name);
    check(count(total));
    if (cost) {
      check(count(covered) && covered <= total && (covered ? amount(cny) : cny === null));
      return { day: name, tokens: total, covered, cny };
    }
    return { day: name, tokens: total };
  }).sort((a, b) => a.day.localeCompare(b.day));
  check(count(report.total) && sum(days, 'tokens') === report.total);
  if (cost) {
    const total = sum(days, 'cny');
    check(sum(days, 'covered') === report.covered && amount(total));
    check(report.covered ? amount(report.cny) && Math.abs(report.cny - total) <= Math.max(1, total) * 1e-9 : report.cny === null);
  }
  return days;
}

// Use the same lead time and a fresh 28-day training window for every historical target.
function forecast(days, cutoff, key) {
  const next = month(cutoff, cutoff.endsWith('-01') ? 0 : 1);
  const lead = span(cutoff, next);
  function total(start, end) {
    const sample = days.filter(d => d.day >= start && d.day < end);
    if (sample.length !== span(start, end)) return null;
    if (key === 'cny' && sample.some(d => d.cny === null || d.covered !== d.tokens)) return null;
    return sum(sample, key);
  }
  function predict(target) {
    const end = shift(target, -lead);
    const prior = total(shift(end, -28), end);
    if (prior === null) return null;
    const estimate = prior / 28 * span(target, month(target, 1));
    return amount(estimate) ? estimate : null;
  }
  const errors = [];
  for (let start = '2026-02-01'; month(start, 1) <= cutoff; start = month(start, 1)) {
    const actual = total(start, month(start, 1));
    const guess = predict(start);
    if (actual !== null && guess !== null) errors.push(Math.abs(actual - guess));
  }
  const estimate = errors.length >= 2 ? predict(next) : null;
  const mae = errors.length ? errors.reduce((acc, n) => acc + n / errors.length, 0) : null;
  return { month: next.slice(0, 7), estimate, backtests: errors.length, mae, insufficient: estimate === null };
}

export function periodReport({ tokens, cost, dailyTokens, dailyCny }) {
  check(tokens || cost);
  check(dailyTokens === undefined || count(dailyTokens));
  check(dailyCny === undefined || (cost && amount(dailyCny)));
  const usageDays = tokens && readDays(tokens, false);
  const days = cost ? readDays(cost, true) : usageDays;
  if (tokens && cost) {
    check(tokens.asOf === cost.asOf && !!tokens.demo === !!cost.demo && tokens.timeZone === cost.timeZone);
    check(usageDays.length === days.length && days.every((d, i) => d.day === usageDays[i].day && d.tokens === usageDays[i].tokens));
  }
  const { asOf, demo } = cost ?? tokens;
  const cutoff = asOf < '2027-01-01' ? asOf : '2027-01-01';
  const monday = shift(cutoff, -((new Date(cutoff).getUTCDay() + 6) % 7));
  function summarize(start, end) {
    const sample = days.filter(d => d.day >= start && d.day < end);
    const priced = sample.filter(d => d.cny != null);
    const peak = key => {
      const high = sample.reduce((best, day) => day[key] != null && (!best || day[key] > best[key]) ? day : best, null);
      return high && { day: high.day, value: high[key] };
    };
    const tokens = sample.length ? sum(sample, 'tokens') : null;
    return {
      start, end: shift(end, -1), recordedDays: sample.length, calendarDays: span(start, end),
      tokens, meanTokens: sample.length ? tokens / sample.length : null, peakTokens: peak('tokens'),
      ...(dailyTokens !== undefined && { overTokenDays: sample.filter(d => d.tokens > dailyTokens).length }),
      ...(cost && {
        covered: sample.length ? sum(sample, 'covered') : null,
        cny: priced.length ? sum(priced, 'cny') : null, peakCny: peak('cny'),
        ...(dailyCny !== undefined && {
          overCnyDays: priced.filter(d => overBudget(d.cny, dailyCny)).length,
          uncertainCnyDays: sample.filter(d => d.cny === null || (d.covered < d.tokens && !overBudget(d.cny, dailyCny))).length,
        }),
      }),
    };
  }
  const months = [];
  for (let start = '2026-01-01'; start < cutoff; start = month(start, 1)) {
    months.push(summarize(start, month(start, 1) < cutoff ? month(start, 1) : cutoff));
  }
  return {
    asOf, cutoffExclusive: cutoff, demo: !!demo, scanWarning: !!(tokens?.scan || cost?.scan),
    missingDays: 'unknown', ...(cost && { cnyBasis: 'covered-list-price-only' }),
    dailyTokens, dailyCny,
    previousWeek: summarize(shift(monday, -14), shift(monday, -7)),
    latestWeek: summarize(shift(monday, -7), monday),
    months,
    forecast: { tokens: forecast(days, cutoff, 'tokens'), ...(cost && { cny: forecast(days, cutoff, 'cny') }) },
  };
}

function show(report) {
  const fmt = n => n == null ? '—' : n.toLocaleString('zh-CN', { maximumSignificantDigits: Number.isSafeInteger(n) ? 16 : 10 });
  const peak = p => p ? p.day + ' / ' + fmt(p.value) : '—';
  const hasCost = !!report.forecast.cny;
  console.log((report.demo ? '演示数据 · ' : '') + '统计至 ' + report.cutoffExclusive + ' 前一天。缺日未知，均值只按记录日计算。');
  if (report.scanWarning) console.log('源报告含扫描提示，请核对年报中的数据完整性说明。');
  if (hasCost) console.log('人民币金额仅估算有标价的部分，不代表实际账单。');
  if (report.dailyTokens != null) console.log('每日 Token 预算 ' + fmt(report.dailyTokens));
  if (report.dailyCny != null) console.log('每日标价预算 ¥' + fmt(report.dailyCny) + '，待定为有记录但无法判断是否超额的天数。');
  function row(label, s) {
    const fields = [label + ' ' + s.start + ' 至 ' + s.end, '记录 ' + s.recordedDays + '/' + s.calendarDays,
      'Token ' + fmt(s.tokens), '日均 ' + fmt(s.meanTokens), '峰值 ' + peak(s.peakTokens)];
    if (s.overTokenDays != null) fields.push('超额 ' + s.overTokenDays + ' 天');
    if (hasCost) fields.push('已定价 Token ' + fmt(s.covered), '标价 ¥' + fmt(s.cny), '标价峰值 ' + peak(s.peakCny));
    if (s.overCnyDays != null) fields.push('标价超额 ' + s.overCnyDays + ' 天，待定 ' + s.uncertainCnyDays + ' 天');
    console.log(fields.join(' | '));
  }
  row('最近完整周', report.latestWeek);
  row('前一周', report.previousWeek);
  for (const s of report.months) row('月度', s);
  for (const [key, f] of Object.entries(report.forecast)) {
    console.log(f.month, key === 'tokens' ? 'Token' : '标价人民币', '预测', f.insufficient ? '样本不足' : fmt(f.estimate),
      '· 回测', f.backtests, '个月，平均绝对误差', fmt(f.mae));
  }
}

if (import.meta.main) {
  try {
    const str = { type: 'string' }, bool = { type: 'boolean' };
    const { values: v } = parseArgs({ options: { tokens: str, cost: str, 'daily-tokens': str, 'daily-cny': str, json: bool, help: bool } });
    if (v.help) console.log(usage);
    else {
      const budget = value => {
        if (value === undefined) return;
        check(/^\d+(\.\d+)?$/.test(value));
        return Number(value);
      };
      const result = periodReport({
        tokens: v.tokens === undefined ? undefined : load(v.tokens, false),
        cost: v.cost === undefined ? undefined : load(v.cost, true),
        dailyTokens: budget(v['daily-tokens']), dailyCny: budget(v['daily-cny']),
      });
      if (v.json) console.log(JSON.stringify(result, null, 2));
      else show(result);
    }
  } catch {
    console.error('请核对本地年报、日期、逐日合计和预算参数。' + '\n' + usage);
    process.exitCode = 1;
  }
}
