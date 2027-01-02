import assert from 'node:assert/strict';
import test from 'node:test';
import { database } from 'agentrates';
import { annualCost, benchmarkPrice } from '../src/annual-cost.mjs';
import { feedbackModels, feedbackQuote } from '../src/feedback-quote.mjs';

const day = database.publishedAt.slice(0, 10);
const asOf = '2026-12-31';
const astra = 'gpt-6.3-astra';
const sol = 'gpt-6.2-sol';
const deepseek = 'deepseek-v4-pro';
const entry = (name, tokens) =>
  [asOf, 'dsh', name, Object.values(tokens).reduce((sum, n) => sum + n, 0), { tokens }];
const economy = (...daily) => annualCost({ asOf, daily }).economy;

test('a single model gets an in-series snapshot alternative under the same four-bucket mix', () => {
  const e = economy(entry(astra, { input: 500000, output: 200000, cacheWrite: 100000, cacheRead: 200000 }));
  const original = structuredClone(e);
  assert.deepEqual(feedbackQuote(e), {
    day, api: 87.62, coverage: 100, model: astra, rate: 87.6203, rank: 1, count: 1,
    alternative: { model: 'gpt-6-luna', rate: 1.101953, used: false },
  });
  assert.deepEqual(e, original);
  assert.deepEqual(feedbackQuote(economy(entry(deepseek, { cacheRead: 1000000 }))), {
    day, api: 0.15, coverage: 100, model: deepseek, rate: 0.15, rank: 1, count: 1,
    alternative: { model: 'deepseek-v4-flash', rate: 0.02, used: false },
  });
  assert.equal(feedbackQuote(economy(entry('gpt-6-luna', { input: 1 }))).alternative, null);
  assert.equal(feedbackQuote(economy(entry('deepseek-v4-flash', { input: 1005000 }))).api, 1.01);
});

test('every reviewed ID is reproducible and catalogue alternatives stay with the original provider', () => {
  for (const model of feedbackModels) {
    const e = economy(entry(model, { input: 800000, output: 200000 }));
    const q = feedbackQuote(e);
    assert.equal(q?.model, model, model);
    assert.ok(Math.abs(q.api - q.rate) < 0.00501, model);
    const { provider } = benchmarkPrice(model, e.usage);
    const source = database.providers[provider].models[model];
    assert.equal(source.kind, 'list');
    assert.doesNotMatch(source.sourceUrl, /opencode\.ai/);
    if (q.alternative) {
      assert.ok(feedbackModels.includes(q.alternative.model));
      assert.equal(benchmarkPrice(q.alternative.model, e.usage).provider, provider);
      assert.equal(q.alternative.used, false);
      assert.ok(q.alternative.rate < q.rate);
    }
  }
  for (const [model, alternative] of [
    ['claude-opus-5-6', 'claude-haiku-5-5'], ['gemini-4-carbon', 'gemini-4-hydrogen'],
    ['kimi-k3.1-pro', 'kimi-k3.2-flash'], ['qwen3.8-max', 'qwen3.8-flash'],
    ['glm-5.4', 'glm-5.3-flash'], ['minimax-m3', 'minimax-m3.1-flash'],
  ]) {
    const q = feedbackQuote(economy(entry(model, { input: 800000, output: 200000 })));
    assert.equal(q.alternative.model, alternative);
  }
});

test('select by total activity including unpriced rows but estimate charges only from priced usage', () => {
  const e = economy(
    entry(astra, { input: 500000, output: 100000 }),
    entry(deepseek, { input: 300000, cacheRead: 100000 }),
    entry('private-host/my-model', { output: 333333 }),
    [asOf, 'dsh', deepseek, 2000000, { source: 'providerReported', cost: 99999 }],
  );
  e.ranking[0].session = 'private';
  e.usage.path = 'private';
  // 8 * 0.5 + 40 * 0.1 USD plus 4.5 * 0.3 + 0.15 * 0.1 CNY.
  assert.deepEqual(feedbackQuote(e), {
    day, api: 54.96, coverage: 30, model: deepseek, rate: 4.965, rank: 1, count: 2,
    alternative: { model: 'deepseek-v4-flash', rate: 1.202, used: false },
  });
});

test('ranks tie on a common mix despite different own prices and case variants count once', () => {
  const daily = [
    entry(sol, { output: 80000 }),
    entry(sol.toUpperCase(), { output: 120000 }),
    entry('gpt-6.1-sol', { cacheRead: 300000 }),
  ];
  const tied = feedbackQuote(economy(...daily));
  assert.equal(tied.model, 'gpt-6.1-sol');
  assert.equal(tied.rank, 1);
  assert.equal(tied.count, 2);
  assert.equal(tied.alternative.used, false);
  const third = feedbackQuote(economy(...daily, entry(astra, { input: 500000 })));
  assert.equal(third.rank, 3);
  assert.equal(third.count, 3);
  assert.equal(third.alternative.used, true);
});

test('price percentages use sub-cent rates even for a cache-heavy mix', () => {
  const q = feedbackQuote(economy(entry('gpt-6-luna', { input: 5000, cacheRead: 795000 }),
    entry('deepseek-v4-flash', { cacheRead: 200000 })));
  assert.equal(q.alternative.used, true);
  assert.equal((100 * (1 - q.alternative.rate / q.rate)).toFixed(2), '64.43');
});

test('when the top model cannot price the common mix, keep the estimate without naming a minor model', () => {
  const e = economy(entry(deepseek, { input: Number.MAX_SAFE_INTEGER - 2 }),
    entry(astra, { cacheWrite: 1 }), entry('unknown', { input: 1 }));
  assert.deepEqual(feedbackQuote(e), {
    day, api: 40532396646.33, coverage: 99,
  });
});

test('incomplete records, private IDs, specialty models and invalid amounts cannot supply a quote', () => {
  for (const model of [
    'customer/deployment', 'deepseek-v4-flash-vision-exp', 'text-embedding-3-small', 'glm-4.6v',
    'qwen-audio-3.1-tts-flash', 'gpt-5-search-api', 'gpt-5.3-codex-spark', 'gemini-4-argon',
    'minimax-m3.1-flash-preview', 'mistral-large-latest', 'gpt-6.3-astra-law', 'MiniMax-M4-Highspeed',
  ]) assert.equal(feedbackQuote(economy(entry(model, { input: 10000 }))), null, model);
  const e = economy(entry(astra, { input: 1000000 }));
  const [row] = e.ranking;
  for (const bad of [
    undefined, null, {}, { ...e, covered: 0 }, { ...e, covered: e.total + 1 },
    { ...e, usage: { ...e.usage, output: 1 } }, { ...e, total: Number.MAX_SAFE_INTEGER + 1 },
    { ...e, ranking: [] }, { ...e, ranking: [row, row] },
    { ...e, ranking: [{ ...row, name: 'gpt-6.3-astra-private' }] },
    { ...e, ranking: [{ ...row, cnyPerMillion: 9 }] },
    ...[NaN, Infinity, -1, Number.MAX_VALUE].map((cnyPerMillion) => ({ ...e, cnyPerMillion })),
  ]) assert.equal(feedbackQuote(bad), null);
});
