import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, mkdirSync, writeFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { YearEntry } from '../public/entry.js';
import { pairedReports } from '../src/pair.mjs';
import { customRows } from '../src/report.mjs';
import { attachPlans, subscriptionPlan } from '../src/plans.mjs';
import { scanExtra } from '../src/extra.mjs';

const hour = +new Date(2026, 1, 4, 10);
const timestamp = new Date(hour).toISOString();
const asOf = '2026-12-31';

test('Each client has its own subscription history outside the public entry', () => {
  const base = { timestamp, client: 'example', model: 'm', total: 50 };
  const rows = customRows(JSON.stringify([
    { ...base, subscriptionPlan: 'Pro' },
    { ...base, subscription_type: 'pro', total: 10 },
    { ...base, plan: 'plan', service_tier: 'standard' },
    { ...base, subscription: { tier: 'none' } },
    { ...base, planType: 'a@b.example' },
  ]));
  rows.push({ hour, model: 'gpt-6', total: 100, plan: 'pro' });
  const daily = [['2026-02-04', 'other', 'm2', 30, { subscriptionPlan: 'Pro' }]];
  const { report, cost } = pairedReports({ rows, daily, asOf });
  assert.equal(report.total, 340);
  assert.equal(cost.total, 340);
  assert.equal(cost.cny, null);
  assert.deepEqual(cost.plans, report.plans);
  assert.deepEqual(report.plans.map((p) => [p.client, p.name, p.total, p.days]),
    [['codex', 'pro', 100, 1], ['example', 'pro', 60, 1], ['other', 'pro', 30, 1]]);
  assert.doesNotMatch(JSON.stringify(YearEntry.fromReport(report)), /subscription|plan|\bpro\b/i);
  assert.equal(subscriptionPlan({ plan_type: 'pro', subscriptionType: 'free' }), '');
  const sample = pairedReports({ demo: true, asOf, rows: [{ hour, model: 'x', total: 10 }] });
  assert.ok(sample.cost.demo);
  assert.equal(sample.cost.plans, undefined);
});

test('Use request metadata only when it reconciles with the daily usage, with no double counting', async (t) => {
  const home = mkdtempSync(join(tmpdir(), 'year-plans-'));
  t.after(() => rmSync(home, { recursive: true, force: true }));
  const claude = { type: 'assistant', timestamp,
    message: { id: 'test', role: 'assistant', model: 'x',
      usage: { input_tokens: 10, output_tokens: 1, cache_read_input_tokens: 3, subscription_type: 'Pro' } } };
  const wb = { type: 'message', role: 'assistant', timestamp, id: 'test',
    providerData: { model: 'y', subscriptionPlan: 'Plus', usage: { totalTokens: 15 }, rawUsage: { total_tokens: 15 } } };
  const sc = { type: 'message', timestamp, id: 'test',
    message: { role: 'assistant', model: 'z', usage: { totalTokens: 16, plan_type: 'team' } } };
  for (const [dir, record] of [['.claude/projects', claude], ['.workbuddy/projects', wb], ['.sclaw/agent/sessions', sc]]) {
    mkdirSync(join(home, dir), { recursive: true });
    writeFileSync(join(home, dir, 'a.jsonl'), [record, record].map((r) => JSON.stringify(r)).join('\n'));
  }
  const { rows, planUsage } = await scanExtra(home, 2026, false);
  assert.equal(planUsage.length, 2);
  const daily = [['2026-02-04', 'claude', 'x', 14, {}], ['2026-02-04', 'workbuddy', 'y', 15, {}]];
  const mismatch = structuredClone(daily);
  mismatch[0][3]++;
  mismatch.push([...mismatch[1].slice(0, 4), {}]);
  attachPlans(mismatch, planUsage);
  assert.ok(mismatch.every((r) => !r[4].planParts));
  attachPlans(daily, planUsage);
  const { report, cost } = pairedReports({ daily, rows, asOf });
  assert.deepEqual(cost.plans.map((p) => p.name), ['team', 'plus', 'pro']);
  assert.equal(report.total, 45);
});

test('Two plans in one day split only the plan totals. Tied models never invent a first version', () => {
  const date = '2026-02-04';
  const daily = [[date, 'claude', 'x', 100, {}]];
  attachPlans(daily, [40, 60].map((total, i) => ({
    date, client: 'claude', model: 'x', tier: i ? 'pro' : 'plus', total, stamp: hour + i,
  })));
  const { cost, report } = pairedReports({ daily, asOf });
  assert.deepEqual(report.plans.map((p) => [p.name, p.total]), [['pro', 60], ['plus', 40]]);
  assert.deepEqual(report.plans, cost.plans);
  assert.equal(cost.total, 100);
  const rows = ['a', 'b'].map((name) => [date, 'other', name, 100, { subscriptionPlan: 'Pro' }]);
  for (const ordered of [rows, [...rows].reverse()]) {
    const [plan] = pairedReports({ daily: ordered, asOf }).report.plans;
    assert.equal(plan.total, 200);
    assert.equal(plan.from, null);
    assert.equal(plan.to, null);
  }
});
