import { createAuditor, database } from 'agentrates';
import { fx, fxDay } from './pricing.mjs';
import { dayKey } from './report.mjs';

// Only a manufacturer's own model IDs can supply a list-price benchmark.
// A prefix alone never resolves a model, a reseller, a plan or a service tier.
const families = {
  openai: /^(gpt-|o[134](?:-|$)|text-|davinci-|babbage-)/i,
  anthropic: /^claude-/i,
  google: /^gemini-/i,
  deepseek: /^deepseek-/i,
  moonshot: /^kimi-/i,
  'z-ai': /^glm-/i,
  xai: /^grok-/i,
  alibaba: /^qwen/i,
  minimax: /^minimax-/i,
  tencent: /^hy\d/i,
  xiaomi: /^mimo-/i,
  upstage: /^solar-/i,
  meta: /^muse-/i,
  meituan: /^longcat-/i,
  mistral: /^(mistral|ministral|codestral)-/i,
  stepfun: /^step-/i,
  baidu: /^ernie-/i,
  subq: /^subq-/i,
  volcengine: /^(doubao-|coze-)/i,
  'minimax-cn': /^minimax-/i,
};

function benchmark() {
  const providers = {};
  const routes = new Map();
  for (const [provider, family] of Object.entries(families)) {
    const models = {};
    for (const [model, original] of Object.entries(database.providers[provider].models)) {
      if (!family.test(model) || original.kind !== 'list' || original.historicalOnly) continue;
      // Daily/hourly sums have no per-request context size or time-of-use split.
      // Keep the published base rates, validity periods and currencies intact.
      const entry = structuredClone(original);
      entry.billingMode = 'flat';
      for (const card of [entry, entry.cny]) {
        if (!card) continue;
        for (const period of [card, ...(card.rateHistory || [])]) {
          delete period.longContext;
          delete period.maxInputTokens;
        }
      }
      models[model] = entry;
      const currency = entry.cny ? 'CNY' : (entry.currency ?? 'USD');
      const key = model.toLowerCase();
      routes.set(key, routes.has(key) ? null : { provider, model, currency });
    }
    providers[provider] = { models };
  }
  const auditor = createAuditor({ ...database, providers, aliases: {}, aliasCurrencies: {} });
  return { auditor, routes };
}

const { auditor, routes } = benchmark();
const valid = (n) => Number.isSafeInteger(n) && n >= 0;
const validDay = (s) => /^\d{4}-\d\d-\d\d$/.test(s) && dayKey(new Date(s + 'T12:00:00')) === s;
const convert = (currency, amount) => (currency === 'USD' ? amount * fx : amount);
const byDate = (a, b) => a.name.localeCompare(b.name);
const byCost = (a, b) => (b.cny ?? -1) - (a.cny ?? -1) || b.total - a.total;

function codexUsage(parts) {
  if (!parts || ![parts.input, parts.output, parts.cached].every(valid) || parts.cached > parts.input)
    return null;
  // Both cached input and reasoning output are subsets in Codex.
  return { input: parts.input - parts.cached, cacheRead: parts.cached, cacheWrite: 0, output: parts.output };
}

function graphUsage(tokens) {
  if (!tokens) return null;
  const { input = 0, cacheRead = 0, cacheWrite = 0, output = 0, reasoning = 0 } = tokens;
  if (![input, cacheRead, cacheWrite, output, reasoning].every(valid)) return null;
  return { input, cacheRead, cacheWrite, output: output + reasoning };
}

const emptyUsage = () => ({ input: 0, cacheRead: 0, cacheWrite: 0, output: 0 });
function addUsage(sum, usage) {
  sum.input += usage.input;
  sum.cacheRead += usage.cacheRead;
  sum.cacheWrite += usage.cacheWrite;
  sum.output += usage.output;
}

function hitRate({ input, cacheRead, cacheWrite }) {
  const allInput = input + cacheRead + cacheWrite;
  return allInput ? cacheRead / allInput : null;
}

// Reprice the full partition before scaling. Rounding to a million tokens
// first could erase a small bucket that the candidate cannot actually price.
export function benchmarkPrice(name, usage) {
  const route = routes.get(name.toLowerCase());
  if (!route || route.model !== name) return null;
  const { quote } = auditor.calculateRecord({
    ...route,
    usage,
    timestamp: database.publishedAt,
    serviceTier: 'standard',
  });
  if (!quote.priced || quote.incomplete || quote.simulated || !quote.sourceUrl || !quote.checkedAt) return null;
  if (usage.cacheRead && quote.cacheReadSource !== 'published') return null;
  // A published default short write tariff is usable even when the original
  // TTL was not logged. Never borrow another rate or a reference estimate.
  const card = database.providers[route.provider].models[name];
  const reference = card.cacheWriteReference || card.cny?.cacheWriteReference;
  if (usage.cacheWrite && (quote.rates.cacheWrite == null || reference)) return null;
  return {
    provider: route.provider,
    cny: convert(quote.currency, quote.total),
    cacheWriteTTL: usage.cacheWrite ? quote.cacheWriteTTL ?? null : null,
  };
}

function economy({ priced, models, total, covered, cny }) {
  if (!covered) return null;
  // A model may appear under several casings. Count its catalogue ID only once.
  for (const row of models.values()) {
    if (typeof row.name !== 'string') continue;
    const item = priced.get(routes.get(row.name.toLowerCase())?.model);
    if (!item) continue;
    item.total += row.total;
    item.covered += row.covered;
    item.cny += row.cny ?? 0;
  }
  const usage = emptyUsage();
  for (const item of priced.values()) addUsage(usage, item.usage);
  const ranking = [];
  let cheapest = null;
  for (const [name, item] of priced) {
    const price = benchmarkPrice(name, usage);
    if (!price) continue;
    const amount = price.cny;
    if (cheapest === null || amount < cheapest) cheapest = amount;
    ranking.push({
      name,
      total: item.total,
      covered: item.covered,
      cny: item.cny,
      cnyPerMillion: (amount * 1e6) / covered,
      ownCnyPerMillion: (item.cny * 1e6) / item.covered,
      cacheHitRate: hitRate(item.usage),
      cacheWriteTTL: price.cacheWriteTTL,
    });
  }
  ranking.sort((a, b) => a.cnyPerMillion - b.cnyPerMillion || a.name.localeCompare(b.name, 'en'));
  for (const [i, row] of ranking.entries()) {
    const prev = ranking[i - 1];
    row.rank = prev && prev.cnyPerMillion === row.cnyPerMillion ? prev.rank : i + 1;
  }
  const n = ranking.length;
  const mid = Math.floor(n / 2);
  const median = n ? (ranking[mid].cnyPerMillion + ranking[n - mid - 1].cnyPerMillion) / 2 : null;
  // Comparing a sum of individual charges with one aggregate quote can
  // produce a tiny positive difference even on a single unchanged tariff.
  let savingsCny = null;
  if (cheapest !== null) {
    savingsCny = priced.size > 1 && cny - cheapest > cny * 1e-12 ? cny - cheapest : 0;
  }
  return {
    covered,
    total,
    usage,
    cacheHitRate: hitRate(usage),
    cnyPerMillion: (cny * 1e6) / covered,
    medianCnyPerMillion: median,
    savingsCny,
    ranking,
  };
}

export function annualCost({ daily = [], rows = [], year = 2026, asOf = dayKey(new Date()) }) {
  if (!validDay(asOf)) throw Error('无效的生成日期');
  const models = new Map(),
    clients = new Map(),
    months = new Map(),
    days = new Map();
  const currencies = new Map();
  const priced = new Map();
  const charges = { input: 0, cacheRead: 0, cacheWrite: 0, output: 0, other: 0 };
  let total = 0,
    covered = 0,
    missingDetails = 0,
    cacheEstimated = 0;
  const pending = [];

  function group(map, name, n) {
    if (!map.has(name)) map.set(name, { name, total: 0, covered: 0, cny: null });
    const bucket = map.get(name);
    bucket.total += n;
    return bucket;
  }

  function flush() {
    if (!pending.length) return;
    const batch = auditor.calculateBatch(pending.map((item) => item.record));
    for (const { line, status, quote } of batch.rows) {
      if (status !== 'priced') continue;
      const { n, buckets, record } = pending[line - 1];
      // The SDK can fall back to charging ordinary input for an unknown read
      // rate. A published-rate report must not count that row as fully priced.
      if (record.usage.cacheRead && quote.cacheReadSource === 'input') continue;
      if (!priced.has(record.model)) {
        priced.set(record.model, { usage: emptyUsage(), total: 0, covered: 0, cny: 0 });
      }
      addUsage(priced.get(record.model).usage, record.usage);
      currencies.set(quote.currency, (currencies.get(quote.currency) ?? 0) + quote.total);
      covered += n;
      if (quote.cacheEstimate) cacheEstimated += record.usage.cacheWrite;
      for (const bucket of buckets) {
        bucket.covered += n;
        bucket.cny = (bucket.cny ?? 0) + convert(quote.currency, quote.total);
      }
      for (const [key, amount] of Object.entries(quote.breakdown)) {
        charges[Object.hasOwn(charges, key) ? key : 'other'] += convert(quote.currency, amount);
      }
    }
    pending.length = 0;
  }

  function add(day, client, model, n, usage) {
    if (!validDay(day)) throw Error('无效的日期');
    if (!day.startsWith(year + '-') || day > asOf) return;
    if (!valid(n) || !valid(total + n)) throw Error('用量必须为非负安全整数');
    if (!n) return;
    total += n;
    const buckets = [
      group(models, model || 'unknown', n),
      group(clients, client, n),
      group(months, day.slice(0, 7), n),
      group(days, day, n),
    ];
    if (!usage || usage.input + usage.cacheRead + usage.cacheWrite + usage.output !== n) {
      missingDetails += n;
      return;
    }
    const route = routes.get(model?.toLowerCase());
    if (!route) return;
    // Fixed snapshot equivalent only. Never include reported costs, estimates or plan payments.
    const record = { ...route, usage, timestamp: database.publishedAt, serviceTier: 'standard' };
    pending.push({ n, buckets, record });
    if (pending.length === 10000) flush();
  }

  for (const [day, client, model, n, meta] of daily) add(day, client, model, n, graphUsage(meta?.tokens));
  for (const { hour, client, model, total: n, parts, tokens } of rows) {
    const tool = client || 'codex';
    const usage = tokens ? graphUsage(tokens) : tool === 'codex' ? codexUsage(parts) : null;
    add(dayKey(new Date(hour)), tool, model, n, usage);
  }
  flush();
  const subtotals = [...currencies].map(([name, amount]) => ({ name, amount, cny: convert(name, amount) }));
  const cny = covered ? subtotals.reduce((sum, item) => sum + item.cny, 0) : null;
  return {
    year,
    asOf,
    version: database.version,
    publishedAt: database.publishedAt,
    fx,
    fxDay,
    total,
    covered,
    missingDetails,
    unpriced: total - covered - missingDetails,
    cacheEstimated,
    cny,
    economy: economy({ priced, models, total, covered, cny }),
    subtotals,
    models: [...models.values()].sort(byCost),
    clients: [...clients.values()].sort(byCost),
    months: [...months.values()].sort(byDate),
    days: [...days.values()].sort(byDate),
    breakdown: Object.entries(charges).map(([name, amount]) => ({ name, cny: covered ? amount : null })),
  };
}
