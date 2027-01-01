// Projection of a single anonymous, verified /api/explore snapshot. The
// publisher resolves settlements, source attribution and metric suppression.
// Never feed individual submissions, plan summaries or other snapshots here.
const axes = ['model', 'harness', 'plan'];
const settings = {
  currency: ['USD', 'CNY', 'EUR'],
  billing: ['api', 'subscription', 'mixed'],
  payment: ['regular', 'promotion', 'trial', 'grant'],
  allocation: ['direct', 'equal', 'tokens', 'itemized'],
  costCoverage: ['model_only', 'total_execution'],
  classificationBasis: ['original_request', 'approved_change'],
  useContext: ['occupational', 'education', 'personal'],
  scope: ['component', 'module', 'service', 'single', 'collection', 'cross_system'],
  context: ['existing', 'new'],
  acceptance: ['automatic', 'human', 'both'],
  acceptanceBand: ['1', '2-3', '4+'],
  dependencies: ['0', '1', '2+'],
  inputUnits: ['0', '1', '2-5', '6-20', '21+'],
  outputUnits: ['1', '2-5', '6-20', '21+'],
  constraintCount: ['0', '1-3', '4-7', '8+'],
  verification: ['test_suite', 'checklist', 'source_crosscheck', 'reconciliation', 'rubric', 'execution', 'mixed'],
  inputSizeUnit: ['source_lines', 'characters', 'cells', 'pixels', 'seconds', 'items'],
  inputSizeBand: ['none', 'small', 'medium', 'large', 'very_large'],
  mode: ['agent', 'assisted'],
  tools: ['standard', 'extended'],
  reasoning: ['low', 'medium', 'high', 'auto'],
  cache: ['on', 'off', 'mixed'],
};
const displayed = [...Object.keys(settings), 'month', 'kind', 'domain', 'workType', 'workloadUnit',
  'requirementsLocked', 'subjects'];
const id = s => typeof s === 'string' && s !== 'unknown' && /^[a-z0-9][a-z0-9._:+-]{0,71}$/.test(s);
const integer = (n, low = 0, high = Number.MAX_SAFE_INTEGER) =>
  Number.isSafeInteger(n) && n >= low && n <= high;

function canonical(value) {
  if (value === null || typeof value !== 'object') return JSON.stringify(value);
  if (Array.isArray(value)) return '[' + value.map(canonical).join(',') + ']';
  return '{' + Object.keys(value).sort().map(k => JSON.stringify(k) + ':' + canonical(value[k])).join(',') + '}';
}

function comparable(c) {
  if (!c || typeof c.month !== 'string' || !/^2026-(0[1-9]|1[0-2])$/.test(c.month) ||
      c.evaluation?.version !== 'work-summary-1' || c.evaluation.profile !== null ||
      c.harnessAttribution !== 'single' || c.harnessComposition != null ||
      !['cli', 'desktop', 'ide', 'web', 'api', 'custom'].includes(c.harnessSurface) ||
      ![c.kind, c.domain, c.workType, c.workloadUnit, c.plan, c.planVersion,
        c.harness, c.harnessVersion].every(id) ||
      (c.harnessVariant !== null && !id(c.harnessVariant)) ||
      typeof c.requirementsLocked !== 'boolean' ||
      !Array.isArray(c.subjects) || !c.subjects.every(id) ||
      c.workType === 'mixed' ||
      (c.componentTypes !== null && (!Array.isArray(c.componentTypes) ||
        !c.componentTypes.every(p => id(p?.workType) && integer(p.count, 1, 5000)))) ||
      !Object.entries(settings).every(([key, allowed]) => allowed.includes(c[key]))) return false;
  if (c.allocation !== 'itemized') return (c.billing === 'api') === (c.allocation === 'direct');
  const p = c.costAttributionPolicy;
  return p?.version === 'cost-attribution-1' &&
    Array.isArray(p.methods) && p.methods.length && p.methods.every(m => ['direct', 'equal', 'tokens'].includes(m)) &&
    Array.isArray(p.periodMethods) && p.periodMethods.length &&
    p.periodMethods.every(m => ['direct', 'equal', 'tokens', 'unallocated'].includes(m));
}

// These three public fields are means over integer observations. Recover a
// total only when the inverse is unique and round-trips to the published mean.
function total(mean, count, limit) {
  if (!Number.isFinite(mean) || mean < 0 || mean > limit) return null;
  const n = Math.round(mean * count);
  if (!integer(n) || n / count !== mean || (n + 1) / count === mean || (n - 1) / count === mean) return null;
  return n;
}

function cell(row, threshold) {
  const { cohort: c, modelIds, evidence: e, metrics: m } = row ?? {};
  if (e?.cost !== 'C2' || e.work !== 'W2' || e.coverage !== 'verified' ||
      e.source !== null || e.issuer !== null || !comparable(c)) return null;
  const { modelIdentity, models, harness, harnessVersion, harnessVariant, harnessSurface,
    plan, planVersion, ...fixed } = c;
  const member = modelIdentity?.members?.[0];
  if (modelIdentity?.version !== 'model-identity-1' || !Array.isArray(modelIdentity.members) ||
      modelIdentity.members.length !== 1 || ![member?.provider, member?.model, member?.version].every(id) ||
      !Array.isArray(modelIds) || modelIds.length !== 1 || modelIds[0] !== member.model ||
      models !== member.provider + ':' + member.model + '@' + member.version) return null;
  const { count: tasks, sources, accepted, spendMinor, sourceSupport: support } = m ?? {};
  if (!integer(tasks, threshold.tasks) || !integer(sources, threshold.sources, tasks) ||
      support?.version !== 'source-support-1' || support.sources !== sources ||
      !Number.isFinite(support.maxTaskShare) || support.maxTaskShare < 1 / sources ||
      support.maxTaskShare > threshold.maxSourceShare ||
      !integer(accepted, 0, tasks) || !integer(spendMinor)) return null;

  const names = {
    model: member.provider + ' / ' + member.model + '@' + member.version,
    harness: harness + '@' + harnessVersion + (harnessVariant ? ' / ' + harnessVariant : '') + ' · ' + harnessSurface,
    plan: plan + '@' + planVersion,
  };
  const tokens = total(m.tokens, tasks, 2e11);
  const humanSamples = integer(m.humanSamples, 0, tasks) ? m.humanSamples : null;
  const humanMinutes = humanSamples === tasks ? total(m.humanMinutes, tasks, 100000) : null;
  const stats = {
    tasks, sources, accepted, spendMinor, humanSamples, humanMinutes, tokens,
    retries: total(m.retries, tasks, 999), firstPass: null, firstPassRate: null,
    costPerAcceptedMinor: accepted ? spendMinor / accepted : null,
    completion: accepted / tasks, smallSample: false, rank: null,
  };
  const identities = { model: modelIdentity, harness: [harness, harnessVersion, harnessVariant, harnessSurface],
    plan: [plan, planVersion] };
  // All fields, including future fixed conditions and any extra evidence
  // categories, participate in equality. Only allowlisted fields leave here.
  return { fixedKey: canonical([fixed, e]), identities, names, stats, c };
}

function rank(rows, field, numerator, denominator, direction = 1) {
  const comparable = rows.filter(r => r[numerator] !== null && r[denominator] > 0);
  for (const row of rows) row[field] = null;
  if (comparable.length < 2) return;
  const compare = (a, b) => {
    const difference = BigInt(a[numerator]) * BigInt(b[denominator]) -
      BigInt(b[numerator]) * BigInt(a[denominator]);
    return direction * Math.sign(Number(difference));
  };
  comparable.sort(compare);
  comparable.forEach((row, i) => {
    row[field] = i && compare(row, comparable[i - 1]) === 0 ? comparable[i - 1][field] : i + 1;
  });
}

export function buildFactBoards(payload) {
  const t = payload?.threshold;
  if (payload?.source !== 'community' || payload.origin !== 'real' || payload.evidence !== 'verified' ||
      payload.ruleVersion !== 'opencost-1.1' || !Array.isArray(payload.rows) ||
      !integer(t?.tasks, 20) || !integer(t.sources, 5) ||
      !Number.isFinite(t.maxSourceShare) || t.maxSourceShare <= 0 || t.maxSourceShare > 0.35 ||
      typeof payload.updatedAt !== 'string' || !Number.isFinite(Date.parse(payload.updatedAt))) {
    throw new Error('Invalid public comparison snapshot');
  }
  const threshold = { tasks: t.tasks, sources: t.sources, maxSourceShare: t.maxSourceShare };
  const cells = new Map();
  for (const row of payload.rows) {
    const candidate = cell(row, threshold);
    if (!candidate) continue;
    const key = canonical([candidate.fixedKey, candidate.identities]);
    // Duplicate cells are ambiguous. Do not sum, average or choose a winner.
    cells.set(key, cells.has(key) ? null : candidate);
  }
  const boards = new Map();
  for (const candidate of cells.values()) {
    if (!candidate) continue;
    const { fixedKey, identities, c } = candidate;
    for (const axis of axes) {
      if (axis === 'plan' && c.billing === 'api') continue;
      const key = canonical([axis, fixedKey, { ...identities, [axis]: null }]);
      if (!boards.has(key)) boards.set(key, { axis, members: [] });
      boards.get(key).members.push(candidate);
    }
  }
  const groups = [], used = new Set();
  for (const { axis, members } of boards.values()) {
    if (members.length < 2) continue;
    const { names, c } = members[0];
    const rows = members.map(member => ({ name: member.names[axis], ...member.stats }));
    if (new Set(rows.map(row => row.name)).size !== rows.length) continue;
    members.forEach(member => used.add(member));
    rank(rows, 'rank', 'spendMinor', 'accepted');
    rank(rows, 'completionRank', 'accepted', 'tasks', -1);
    rank(rows, 'tokensRank', 'tokens', 'accepted');
    rank(rows, 'humanRank', 'humanMinutes', 'accepted');
    rows.sort((a, b) => (a.rank ?? Infinity) - (b.rank ?? Infinity) || a.name.localeCompare(b.name, 'en'));
    groups.push({
      axis, ...Object.fromEntries(displayed.map(key => [key, c[key]])),
      ...names, [axis]: null, rows, evidence: { cost: 'C2', work: 'W2', coverage: 'verified' },
    });
  }
  groups.sort((a, b) => b.rows.length - a.rows.length || b.month.localeCompare(a.month));
  let tasks = 0;
  for (const member of used) tasks += member.stats.tasks;
  if (!integer(tasks)) throw new Error('Public comparison count overflow');
  return {
    source: 'community', year: 2026, synthetic: false, evidence: 'verified',
    updatedAt: new Date(payload.updatedAt).toISOString(), threshold, tasks, groups,
  };
}
