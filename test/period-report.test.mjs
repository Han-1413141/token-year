import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdtempSync, writeFileSync, unlinkSync, rmdirSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { resolve } from 'node:path';
import { periodReport } from '../scripts/period-report.mjs';

function usage(asOf = '2026-02-02', dates = {
  '2026-01-25': 2, '2026-01-27': 4, '2026-01-31': 9, '2026-02-01': 9, '2026-02-02': 99,
}) {
  return { schema: 'token-year/1', year: 2026, asOf, dates,
    total: Object.values(dates).reduce((a, b) => a + b, 0), memories: 'PRIVATE_TEXT' };
}
function fees({ asOf, dates, total }) {
  const days = Object.entries(dates).map(([name, total]) => ({ name, total, covered: total, cny: total / 2 }));
  return { year: 2026, asOf, total, covered: total, cny: total / 2, days, clients: ['PRIVATE_CLIENT'] };
}

test('Monday boundary, month split, partial days, ties and budget comparison', () => {
  const r = periodReport({ tokens: usage(), dailyTokens: 4 });
  assert.deepEqual(r.latestWeek, {
    start: '2026-01-26', end: '2026-02-01', recordedDays: 3, calendarDays: 7,
    tokens: 22, meanTokens: 22 / 3, peakTokens: { day: '2026-01-31', value: 9 }, overTokenDays: 2,
  });
  assert.equal(r.previousWeek.tokens, 2);
  assert.deepEqual(r.months.map(m => [m.tokens, m.calendarDays]), [[15, 31], [9, 1]]);
  assert.equal(r.forecast.tokens.estimate, null);
  assert.equal(r.forecast.cny, undefined);
  assert.doesNotMatch(JSON.stringify(r), /PRIVATE/);
});

test('no data is distinct from zero, including cross-year boundaries', () => {
  const first = periodReport({ tokens: usage('2026-01-05', { '2026-01-01': 0 }) });
  assert.equal(first.latestWeek.start, '2025-12-29');
  assert.equal(first.latestWeek.tokens, 0);
  assert.equal(first.latestWeek.recordedDays, 1);
  assert.equal(first.previousWeek.tokens, null);
  const last = periodReport({ tokens: usage('2027-02-10', { '2026-12-31': 3 }) });
  assert.equal(last.months.length, 12);
  assert.equal(last.months[11].tokens, 3);
  assert.equal(last.forecast.tokens.month, '2027-01');
  assert.equal(last.latestWeek.end, '2026-12-27');
});

test('unpriced rows and partial prices do not certify a day under budget', () => {
  const tokens = usage();
  const cost = fees(tokens);
  Object.assign(cost.days[0], { covered: 0, cny: null });
  Object.assign(cost.days[1], { covered: 1, cny: 0.5 });
  cost.covered -= 5;
  cost.cny -= 2.5;
  const r = periodReport({ tokens, cost, dailyCny: 2 });
  assert.equal(r.previousWeek.cny, null);
  assert.equal(r.previousWeek.uncertainCnyDays, 1);
  assert.equal(r.latestWeek.covered, 19);
  assert.equal(r.latestWeek.cny, 9.5);
  assert.equal(r.latestWeek.overCnyDays, 2);
  assert.equal(r.latestWeek.uncertainCnyDays, 1);
  assert.deepEqual(r.latestWeek.peakCny, { day: '2026-01-31', value: 4.5 });
});

test('summing fractional estimates does not turn a budget tie into an overage', () => {
  const cost = fees(usage('2026-01-05', { '2026-01-04': 100 }));
  cost.cny = cost.days[0].cny = 0.1 + 0.2;
  assert.equal(periodReport({ cost, dailyCny: 0.3 }).latestWeek.overCnyDays, 0);
  assert.equal(periodReport({ cost, dailyCny: 0.2999 }).latestWeek.overCnyDays, 1);
});

test('rolling forecasts respect lead time, missing data and pricing coverage', () => {
  const dates = {};
  for (let i = 0; i < 134; i++) dates[new Date(Date.UTC(2026, 0, 1 + i)).toISOString().slice(0, 10)] = 10;
  const tokens = usage('2026-05-15', dates);
  const cost = fees(tokens);
  const r = periodReport({ cost });
  assert.deepEqual(r.forecast.tokens, { month: '2026-06', estimate: 300, backtests: 2, mae: 0, insufficient: false });
  assert.equal(r.forecast.cny.estimate, 150);
  cost.days.at(-1).covered--;
  cost.covered--;
  assert.equal(periodReport({ cost }).forecast.cny.estimate, null);
  delete dates['2026-05-10'];
  assert.equal(periodReport({ tokens: usage(tokens.asOf, dates) }).forecast.tokens.estimate, null);
  delete dates['2026-04-08'];
  assert.equal(periodReport({ tokens: usage(tokens.asOf, dates) }).forecast.tokens.backtests, 1);
});

test('rolling backtests never use the target month to train its own prediction', () => {
  const dates = {};
  for (let i = 0; i < 90; i++) dates[new Date(Date.UTC(2026, 0, i + 1)).toISOString().slice(0, 10)] = i >= 59 ? 20 : 10;
  const f = periodReport({ tokens: usage('2026-04-01', dates) }).forecast.tokens;
  assert.equal(f.estimate, 600);
  assert.equal(f.mae, 155);
});

test('invalid dates, incompatible reports, duplicate days and impossible amounts fail closed', () => {
  const tokens = usage(), cost = fees(tokens);
  for (const data of [
    { tokens: usage('2026-03-01', { '2026-02-29': 3 }) },
    { tokens: usage('2026-02-01') },
    { tokens: usage('2026-02-03', { '2026-01-01': -4 }) },
    { tokens: { ...tokens, total: 0 } },
    { tokens, dailyCny: 1 },
    { tokens, cost: { ...cost, demo: true } },
    { tokens, cost: { ...cost, asOf: '2026-02-04' } },
    { cost: { ...cost, days: [...cost.days, cost.days[0]] } },
    { cost: { ...cost, days: [{ ...cost.days[0], covered: 100 }] } },
    { cost: { ...cost, cny: 55 } },
  ]) assert.throws(() => periodReport(data));
  cost.days[0].name = '2026-01-24';
  assert.throws(() => periodReport({ tokens, cost }));
});

test('CLI consumes the existing offline HTML as inert JSON and never echoes input text or paths', t => {
  const dir = mkdtempSync(resolve(tmpdir(), 'PRIVATE_PATH '));
  const tokens = usage(), cost = fees(tokens);
  const files = ['token-year-2026.json', 'cost-year-2026.html', 'cost-year-2026.json', 'bad.json'].map(name => resolve(dir, name));
  const payload = '<script id="cost-payload" type="application/json">' + JSON.stringify({ cost }) + '</script>';
  [JSON.stringify(tokens), payload + '<script>throw "PRIVATE_SCRIPT"</script>', JSON.stringify(cost), 'PRIVATE_INVALID']
    .forEach((text, i) => writeFileSync(files[i], text));
  t.after(() => {
    files.forEach(file => unlinkSync(file));
    rmdirSync(dir);
  });
  function run(...args) {
    const out = spawnSync(process.execPath, [resolve(import.meta.dirname, '../scripts/period-report.mjs'), ...args], { encoding: 'utf8' });
    assert.doesNotMatch(out.stdout + out.stderr, /PRIVATE/);
    return out;
  }
  const html = run('--tokens', files[0], '--cost', files[1], '--json');
  assert.equal(html.status, 0, html.stderr);
  assert.equal(html.stdout, run('--cost', files[2], '--json').stdout);
  assert.equal(JSON.parse(html.stdout).latestWeek.tokens, 22);
  assert.match(run('--tokens', files[0], '--cost', files[1]).stdout, /不代表实际账单/);
  assert.equal(run('--cost', files[3]).status, 1);
  assert.equal(run('--tokens', files[0], '--daily-tokens', 'PRIVATE_VALUE').status, 1);
  assert.equal(run('--tokens', 'https://PRIVATE_HOST/file').status, 1);
});
