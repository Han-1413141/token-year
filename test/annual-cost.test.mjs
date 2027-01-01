import assert from 'node:assert/strict';
import test from 'node:test';
import { calculateCost, database } from 'agentrates';
import { annualCost } from '../src/annual-cost.mjs';
import { fx } from '../src/pricing.mjs';

const asOf = '2026-12-31';
const hour = +new Date('2026-10-21T23:00:00');
const model = 'gpt-6.3-astra';
const close = (a, b) => assert.ok(Math.abs(a - b) < 1e-8, `${a} != ${b}`);

test('Codex counts cached input and reasoning once and never treats an hour as one long request', () => {
  const parts = { input: 1000000, cached: 900000, output: 50000, reasoning: 20000 };
  const rows = [{ hour, model, parts, total: 1050000, plan: 'fast' }];
  const report = annualCost({ asOf, rows });
  const reference = calculateCost({
    timestamp: database.publishedAt,
    provider: 'openai',
    model,
    usage: { input: 10000, cacheRead: 90000, output: 5000 },
  });
  assert.equal(reference.longContext, false);
  assert.equal(report.version, database.version);
  assert.equal(report.publishedAt, database.publishedAt);
  assert.equal(report.fx, fx);
  assert.equal(report.covered, 1050000);
  assert.equal(report.clients[0].name, 'codex');
  assert.equal(report.days[0].name, '2026-10-21');
  close(report.cny, reference.total * 10 * fx);
  close(report.cny, (0.8 + 0.36 + 2) * fx);
  const charge = Object.fromEntries(report.breakdown.map(({ name, cny }) => [name, cny]));
  close(charge.input, 0.8 * fx);
  close(charge.cacheRead, 0.36 * fx);
  close(charge.output, 2 * fx);
  assert.equal(charge.cacheWrite, 0);
  assert.equal(charge.other, 0);
  assert.equal(database.providers.openai.models[model].longContext.aboveInputTokens, 272000);
});

test('Tokscale buckets are disjoint, with native CNY, standard cache writes and no cost fallback', () => {
  const tokens = { input: 1000000, output: 50000, cacheRead: 750000, cacheWrite: 100000, reasoning: 100000 };
  const daily = [
    ['2026-02-10', 'dsh', model, 2000000, { tokens, source: 'providerReported', cost: 999 }],
    ['2026-01-01', 'dsh', 'deepseek-v4-pro', 1900000, { tokens: { ...tokens, cacheWrite: 0 } }],
    ['2026-01-01', 'dsh', 'proxy/' + model, 2000000, { tokens, source: 'estimated', cost: 999 }],
    ['2026-01-01', 'tool', 'deepseek-v4-pro', 2000000, { tokens, source: 'providerReported', cost: 999 }],
  ];
  const report = annualCost({ asOf, daily });
  const usd = 8 + 0.4 * 0.75 + 10 * 0.1 + 40 * 0.15;
  const cny = 4.5 + 0.15 * 0.75 + 13.5 * 0.15;
  close(report.cny, usd * fx + cny);
  close(report.subtotals.find((s) => s.name === 'CNY').amount, cny);
  close(report.subtotals.find((s) => s.name === 'USD').amount, usd);
  close(report.breakdown.find((s) => s.name === 'cacheWrite').cny, fx);
  assert.equal(report.covered, 3900000);
  assert.equal(report.cacheEstimated, 100000);
  assert.equal(report.unpriced, 4000000);
  assert.equal(report.clients[1].cny, null);
  assert.equal(report.models[1].covered, 1900000);
  assert.equal(report.models[1].total, 3900000);
  assert.deepEqual(
    report.months.map((s) => s.name),
    ['2026-01', '2026-02'],
  );
  for (const group of [report.models, report.clients, report.months, report.days]) {
    assert.equal(
      group.reduce((sum, row) => sum + row.total, 0),
      report.total,
    );
    assert.equal(
      group.reduce((sum, row) => sum + row.covered, 0),
      report.covered,
    );
    close(
      group.reduce((sum, row) => sum + (row.cny ?? 0), 0),
      report.cny,
    );
  }
  close(
    report.breakdown.reduce((sum, row) => sum + row.cny, 0),
    report.cny,
  );
});

test('unknown prices, unavailable details and invalid partitions are distinct from free usage', () => {
  const rows = [
    { hour, model, total: 1, client: 'sclaw' },
    { hour, model, total: 2, parts: { input: 2, cached: 3, output: 0 } },
    { hour, model, total: 3, parts: { input: 2, cached: 0, output: 0 } },
  ];
  const daily = [
    [asOf, 'a', model, 4, { source: 'providerReported', cost: 2 }],
    [asOf, 'a', model, 5, { tokens: { input: 4, output: -1, reasoning: 2 } }],
    [asOf, 'b', 'unknown', 6, { tokens: { input: 6 } }],
    [asOf, 'b', 'gpt-6.3-astra-fast', 7, { tokens: { input: 7 } }],
  ];
  const report = annualCost({ asOf, rows, daily });
  assert.equal(report.total, 28);
  assert.equal(report.missingDetails, 15);
  assert.equal(report.unpriced, 13);
  assert.equal(report.covered, 0);
  assert.equal(report.cny, null);
  assert.ok(report.breakdown.every((s) => s.cny === null));
  assert.ok(report.models.every((s) => s.cny === null));
  assert.deepEqual(report.subtotals, []);
  assert.equal(annualCost({ asOf }).cny, null);
});

test('same local year and inclusive cutoff as the usage report, with safe counters', () => {
  const dates = ['2025-12-31', '2026-01-01', '2026-01-02', '2027-01-01'];
  const daily = dates.map((day) => [day, 'a', model, 1, { tokens: { input: 1 } }]);
  const rows = dates.map((day) => ({ hour: +new Date(day + 'T23:59:59.999'), model, total: 2 }));
  const result = annualCost({ daily, rows, asOf: '2026-01-01' });
  assert.equal(result.total, 3);
  assert.equal(result.covered, 1);
  assert.equal(result.missingDetails, 2);
  assert.equal(annualCost({ daily, rows, asOf: '2027-01-01' }).total, 6);
  assert.equal(annualCost({ daily, rows, year: 2027, asOf: '2027-01-01' }).total, 3);
  assert.throws(() => annualCost({ asOf: '2026-02-30' }), /日期/);
  assert.throws(() => annualCost({ asOf, rows: [{ hour, total: -1 }] }), /整数/);
});

test('multiple SDK batches preserve the first and last records', () => {
  const daily = Array(10001).fill([asOf, 'a', model, 1, { tokens: { input: 1 } }]);
  const result = annualCost({ asOf, daily });
  assert.equal(result.covered, 10001);
  close(result.cny, 10001 * 8e-6 * fx);
  close(result.days[0].cny, result.cny);
});

test('first-party ERNIE is priced but an unlisted cache rate cannot silently use full input price', () => {
  const r = annualCost({
    asOf,
    daily: [
      [asOf, 'tool', 'ernie-5.5-flash-preview', 15000, { tokens: { input: 15000 } }],
      [asOf, 'tool', 'gpt-5.5-pro', 1000000, { tokens: { cacheRead: 1000000 } }],
    ],
  });
  assert.equal(r.covered, 15000);
  assert.equal(r.unpriced, 1000000);
  // Published base price, without the off-peak discount at the snapshot timestamp.
  close(r.cny, (15000 * database.providers.baidu.models['ernie-5.5-flash-preview'].input) / 1e6);
  close(r.days[0].cny, r.cny);
});
