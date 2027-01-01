import assert from 'node:assert/strict';
import test from 'node:test';
import { annualCost } from '../src/annual-cost.mjs';
import { fx } from '../src/pricing.mjs';

const asOf = '2026-12-31';
const astra = 'gpt-6.3-astra';
const sol = 'gpt-6.2-sol';
const deepseek = 'deepseek-v4-pro';
const entry = (name, tokens, n = Object.values(tokens).reduce((sum, v) => sum + v, 0)) =>
  [asOf, 'dsh', name, n, { tokens }];
const close = (a, b) => assert.ok(Number.isFinite(a) && Math.abs(a - b) < 1e-8, `${a} != ${b}`);

test('the common mix uses every priced bucket once, with separate native and converted costs', () => {
  const rows = [{
    hour: +new Date('2026-04-10T09:00:00'),
    model: astra,
    parts: { input: 900000, cached: 600000, output: 100000, reasoning: 40000 },
    total: 1000000,
  }];
  const daily = [
    entry(deepseek, { input: 500000, output: 400000, reasoning: 100000 }),
    entry(deepseek, { cacheWrite: 100000 }),
    entry('proxy/' + astra, { input: 1000000 }),
    entry(astra, { input: 20 }, 21),
  ];
  const report = annualCost({ asOf, daily, rows });
  const e = report.economy;
  assert.equal(e.total, 3100021);
  assert.equal(e.covered, 2000000);
  assert.deepEqual(e.usage, { input: 800000, cacheRead: 600000, cacheWrite: 0, output: 600000 });
  close(e.cacheHitRate, 0.6 / 1.4);
  const ownUSD = 8 * 0.3 + 0.4 * 0.6 + 40 * 0.1;
  const ownCNY = 4.5 * 0.5 + 13.5 * 0.5;
  const commonUSD = 8 * 0.4 + 0.4 * 0.3 + 40 * 0.3;
  const commonCNY = 4.5 * 0.4 + 0.15 * 0.3 + 13.5 * 0.3;
  close(report.cny, ownUSD * fx + ownCNY);
  close(e.cnyPerMillion, report.cny / 2);
  close(e.medianCnyPerMillion, (commonUSD * fx + commonCNY) / 2);
  close(e.savingsCny, report.cny - commonCNY * 2);
  assert.deepEqual(e.ranking.map((r) => [r.name, r.covered, r.total]), [
    [deepseek, 1000000, 1100000],
    [astra, 1000000, 1000021],
  ]);
  const [first, second] = e.ranking;
  close(first.cny, ownCNY);
  close(first.ownCnyPerMillion, ownCNY);
  close(first.cnyPerMillion, commonCNY);
  close(second.ownCnyPerMillion, ownUSD * fx);
  close(second.cnyPerMillion, commonUSD * fx);
  close(second.cacheHitRate, 2 / 3);
  assert.equal(first.cacheHitRate, 0);
});

test('published short writes count as input, unsupported writes exclude only the candidate', () => {
  const daily = [
    entry(astra, { input: 100000, cacheRead: 200000, cacheWrite: 300000, output: 100000 }),
    entry(sol, { output: 100000 }),
    entry(deepseek, { input: 200000 }),
  ];
  const e = annualCost({ asOf, daily }).economy;
  assert.equal(e.covered, 1000000);
  assert.deepEqual(e.usage, { input: 300000, cacheRead: 200000, cacheWrite: 300000, output: 200000 });
  close(e.cacheHitRate, 0.25);
  assert.deepEqual(e.ranking.map((r) => r.name), [sol, astra]);
  assert.equal(e.ranking[0].cacheHitRate, null);
  assert.equal(e.ranking[0].cacheWriteTTL, '30m');
  close(e.ranking[0].cnyPerMillion, (0.3 * 2 + 0.2 * 0.1 + 0.3 * 2.5 + 0.2 * 10) * fx);
});

test('equal common prices tie even when own mixes differ, and aliases by case count once', () => {
  const daily = [
    entry(astra, { input: 500000 }),
    entry(sol, { input: 100000 }),
    entry(sol.toUpperCase(), { input: 200000 }),
    entry('gpt-6.1-sol', { output: 200000 }),
  ];
  const e = annualCost({ asOf, daily }).economy;
  assert.deepEqual(e.ranking.map((r) => [r.rank, r.name]), [[1, 'gpt-6.1-sol'], [1, sol], [3, astra]]);
  assert.equal(e.ranking[1].covered, 300000);
  close(e.ranking[1].ownCnyPerMillion, 2 * fx);
  close(e.ranking[0].ownCnyPerMillion, 10 * fx);
  close(e.medianCnyPerMillion, (0.8 * 2 + 0.2 * 10) * fx);
});

test('zero coverage has no comparison and cache read fallback never supplies a candidate', () => {
  const pro = 'gpt-5.5-pro';
  const daily = [
    entry(pro, { cacheRead: 200 }),
    [asOf, 'dsh', sol, 100, { source: 'providerReported', cost: 99 }],
    entry('unknown', { input: 1000 }),
  ];
  assert.equal(annualCost({ asOf, daily }).economy, null);
  assert.equal(annualCost({ asOf }).economy, null);
  daily.push(entry(pro, { input: 1000000 }), entry(astra, { cacheRead: 1 }));
  const e = annualCost({ asOf, daily }).economy;
  assert.equal(e.covered, 1000001);
  assert.deepEqual(e.ranking.map((r) => r.name), [astra]);
  assert.equal(e.usage.cacheRead, 1);
  assert.equal(e.medianCnyPerMillion, e.ranking[0].cnyPerMillion);
});

test('a one-token bucket remains material to eligibility near the safe integer limit', () => {
  const n = Number.MAX_SAFE_INTEGER;
  const daily = [entry(deepseek, { input: n - 1 }), entry(astra, { cacheWrite: 1 })];
  const e = annualCost({ asOf, daily }).economy;
  assert.equal(e.covered, n);
  assert.deepEqual(e.ranking.map((r) => r.name), [astra]);
  close(e.cnyPerMillion, 4.5);
  close(e.ranking[0].cnyPerMillion, 8 * fx);
  assert.equal(e.savingsCny, 0);
  assert.throws(() => annualCost({ asOf, daily: [...daily, entry(sol, { input: 1 })] }), /整数/);
});

test('output-only use across SDK batches has no hit rate or phantom savings', () => {
  const daily = Array(10001).fill(entry(sol, { output: 1 }));
  const e = annualCost({ asOf, daily }).economy;
  assert.equal(e.usage.output, 10001);
  assert.equal(e.cacheHitRate, null);
  assert.equal(e.savingsCny, 0);
  assert.equal(e.ranking.length, 1);
  close(e.ranking[0].cnyPerMillion, 10 * fx);
});
