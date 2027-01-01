import assert from 'node:assert/strict';
import { test } from 'node:test';
import { buildFactBoards } from '../public/fact-boards.js';

// Synthetic protocol fixtures for isolated tests only. The publisher fields
// below simulate a successful response, never a real publication or receipt.
function sample({ model = 'fixture-model-a', harness = 'fixture-harness-a', plan = 'fixture-plan-a',
  accepted = 16, spendMinor = 3200, tokens = 2500, humanMinutes = 12 } = {}) {
  const member = { provider: 'fixture', model, version: 'v1' };
  return {
    cohort: {
      evaluation: { version: 'work-summary-1', profile: null, difficulty: 'unknown' },
      costCoverage: 'total_execution', harnessAttribution: 'single',
      month: '2026-09', currency: 'CNY', billing: 'subscription', payment: 'regular',
      allocation: 'equal', plan, planVersion: 'v1',
      domain: 'software', kind: 'bugfix', workType: 'software.debugging',
      subjects: ['1.2'], componentTypes: null, useContext: 'occupational',
      classificationBasis: 'original_request', scope: 'component', context: 'existing',
      acceptance: 'both', acceptanceBand: '2-3', dependencies: '1', requirementsLocked: true,
      workloadUnit: 'code_change', inputUnits: '1', outputUnits: '1', constraintCount: '1-3',
      verification: 'test_suite', inputSizeUnit: 'source_lines', inputSizeBand: 'medium',
      models: 'fixture:' + model + '@v1', modelIdentity: { version: 'model-identity-1', members: [member] },
      harness, harnessVersion: 'v1', harnessVariant: 'base', harnessSurface: 'cli',
      mode: 'agent', tools: 'standard', reasoning: 'high', cache: 'on',
    },
    modelIds: [model],
    evidence: { cost: 'C2', work: 'W2', coverage: 'verified', source: null, issuer: null },
    metrics: {
      count: 20, sources: 5, sourceSupport: { version: 'source-support-1', sources: 5, maxTaskShare: 0.35 },
      accepted, spendMinor, tokens, humanMinutes, humanSamples: 20, retries: 0.3,
    },
  };
}

export function fixture() {
  return {
    source: 'community', origin: 'real', evidence: 'verified', ruleVersion: 'opencost-1.1',
    updatedAt: '2026-10-01T00:00:00.000Z', threshold: { tasks: 20, sources: 5, maxSourceShare: 0.35 },
    rows: [
      sample(),
      sample({ model: 'fixture-model-b', accepted: 18, spendMinor: 4500, tokens: 2250, humanMinutes: 9 }),
      sample({ harness: 'fixture-harness-b', accepted: 15, spendMinor: 2700, tokens: 1600, humanMinutes: 14 }),
      sample({ plan: 'fixture-plan-b', accepted: 17, spendMinor: 3400, tokens: 3200, humanMinutes: 11 }),
    ],
  };
}

function pair(mutate) {
  const input = fixture();
  input.rows.length = 2;
  mutate?.(input.rows[1], input.rows[0]);
  return input;
}

if (process.argv[2] === '--fixture' || process.argv[2] === '--boards') {
  const input = fixture();
  const result = process.argv[2] === '--fixture' ? input : { ...buildFactBoards(input), synthetic: true };
  process.stdout.write(JSON.stringify(result) + '\n');
} else {
  test('one change per axis, no triple count, full-cost ratios, ties and independent ranks', () => {
    const input = fixture(), before = structuredClone(input);
    const { groups, tasks, source, synthetic } = buildFactBoards(input);
    assert.deepEqual(input, before);
    assert.deepEqual([tasks, source, synthetic], [80, 'community', false]);
    assert.deepEqual(groups.map(g => g.axis), ['model', 'harness', 'plan']);
    for (const g of groups) {
      assert.equal(g[g.axis], null);
      assert.equal(g.rows.length, 2);
      assert.equal(g.acceptanceBand, '2-3');
      assert.equal(g.acceptanceTotal, undefined);
      assert.deepEqual(g.evidence, { cost: 'C2', work: 'W2', coverage: 'verified' });
    }
    const [a, b] = groups[0].rows;
    assert.deepEqual([a.costPerAcceptedMinor, a.completion, a.tokens, a.humanMinutes, a.retries],
      [200, 0.8, 50000, 240, 6]);
    assert.deepEqual([a.rank, a.completionRank, a.tokensRank, a.humanRank], [1, 2, 2, 2]);
    assert.deepEqual([b.rank, b.completionRank, b.tokensRank, b.humanRank], [2, 1, 1, 1]);
    assert.deepEqual(groups[2].rows.map(r => r.rank), [1, 1]);
    assert.equal(a.firstPass, null);
  });

  test('empty release stays empty, individual schemes never receive ranks', () => {
    for (const rows of [[], [sample()]]) {
      const result = buildFactBoards({ ...fixture(), rows, plans: [sample()], communityStats: { tasks: 99999 } });
      assert.deepEqual([result.tasks, result.groups], [0, []]);
    }
  });

  test('rejects demo, self-reported, unknown protocol and weakened release thresholds', () => {
    for (const change of [{ source: 'demo' }, { origin: 'synthetic' }, { evidence: 'all' },
      { ruleVersion: null }, { rows: null }, { updatedAt: 'invalid' },
      ...[{ tasks: 19 }, { sources: 4 }, { maxSourceShare: 0.36 }].map(p => ({
        threshold: { ...fixture().threshold, ...p },
      }))]) assert.throws(() => buildFactBoards({ ...fixture(), ...change }));
    for (const patch of [{ tasks: 21 }, { sources: 6 }, { maxSourceShare: 0.34 }]) {
      const input = fixture();
      Object.assign(input.threshold, patch);
      assert.equal(buildFactBoards(input).groups.length, 0);
    }
  });

  test('rechecks evidence, size and concentration for each cell', () => {
    for (const mutate of [
      r => { r.evidence.cost = 'C1'; }, r => { r.evidence.work = 'W1'; },
      r => { r.evidence.coverage = 'declared'; }, r => { r.evidence.source = 'source'; },
      r => { r.metrics.count = 19; }, r => { r.metrics.sources = r.metrics.sourceSupport.sources = 4; },
      r => { r.metrics.sourceSupport.maxTaskShare = 0.351; }, r => { delete r.metrics.sourceSupport; },
      r => { r.metrics.accepted = 21; }, r => { r.metrics.spendMinor = Number.MAX_SAFE_INTEGER + 1; },
      r => { r.cohort.month = '2025-09'; }, r => { r.modelIds.push('fixture-b'); },
      r => { r.cohort.modelIdentity.members[0].version = 'unknown'; },
      r => { r.cohort.harnessAttribution = 'mixed'; }, r => { r.cohort.workType = 'mixed'; },
    ]) assert.equal(buildFactBoards(pair(mutate)).groups.length, 0, String(mutate));
  });

  test('fixed fields include hidden conditions, policy, model configuration and future dimensions', () => {
    for (const patch of [
      { scope: 'module' }, { context: 'new' }, { month: '2026-10' }, { harnessVersion: 'v2' },
      { harnessSurface: 'web' }, { planVersion: 'v2' }, { acceptanceBand: '4+' }, { tools: 'extended' },
      { reasoning: 'auto' }, { cache: 'off' }, { subjects: ['1.1'] }, { inputUnits: '2-5' },
      { currency: 'EUR' }, { payment: 'promotion' }, { allocation: 'tokens' }, { newField: 'v2' },
    ]) assert.equal(buildFactBoards(pair(r => Object.assign(r.cohort, patch))).groups.length, 0);
    for (const patch of [{ workloadUnit: 'unknown' }, { harnessVersion: 'unknown' }, { mode: null },
      { classificationBasis: 'human_report' }, { allocation: 'itemized' }, { harnessSurface: 'unknown' }]) {
      const input = pair();
      input.rows.forEach(r => Object.assign(r.cohort, patch));
      assert.equal(buildFactBoards(input).groups.length, 0);
    }
    const input = pair();
    input.rows.forEach(r => Object.assign(r.cohort, { allocation: 'itemized',
      costAttributionPolicy: { version: 'cost-attribution-1', methods: ['tokens'], periodMethods: ['tokens', 'equal'] } }));
    assert.equal(buildFactBoards(input).groups.length, 1);
    input.rows[1].cohort.costAttributionPolicy.methods[0] = 'equal';
    assert.equal(buildFactBoards(input).groups.length, 0);
  });

  test('missing or suppressed measurements stay unknown, zero acceptances still compete on completion', () => {
    const input = pair(r => Object.assign(r.metrics, { humanSamples: 19, tokens: null }));
    const [a, b] = buildFactBoards(input).groups[0].rows;
    assert.deepEqual([a.tokensRank, a.humanRank, b.tokens, b.humanMinutes], [null, null, null, null]);
    Object.assign(input.rows[1].metrics, { accepted: 0, humanSamples: 20, humanMinutes: null, tokens: 0 });
    const rows = buildFactBoards(input).groups[0].rows;
    assert.deepEqual(rows.map(r => r.rank), [null, null]);
    const zero = rows.find(r => !r.accepted);
    assert.deepEqual([zero.completionRank, zero.humanMinutes, zero.tokens, zero.costPerAcceptedMinor],
      [2, null, 0, null]);
  });

  test('no API plan rankings, duplicates, concatenated identity collisions or unintended fields', () => {
    const input = fixture();
    input.rows.forEach(r => Object.assign(r.cohort, { billing: 'api', allocation: 'direct' }));
    assert.deepEqual(buildFactBoards(input).groups.map(g => g.axis), ['model', 'harness']);
    input.rows.push(structuredClone(input.rows[0]));
    assert.deepEqual(buildFactBoards(input).groups, []);
    const collision = pair();
    for (const [i, row] of collision.rows.entries()) {
      const model = i ? 'c' : 'b:c';
      row.modelIds = [model];
      row.cohort.modelIdentity.members = [{ provider: i ? 'a:b' : 'a', model, version: 'v1' }];
      row.cohort.models = 'a:b:c@v1';
      row.id = row.metrics.privateField = row.cohort.extra = 'do-not-forward';
    }
    const boards = buildFactBoards(collision);
    assert.equal(new Set(boards.groups[0].rows.map(r => r.name)).size, 2);
    assert.ok(!JSON.stringify(boards).includes('do-not-forward'));
  });
}
