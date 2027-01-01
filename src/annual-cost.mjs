import { createAuditor, database } from 'agentrates';
import { fx } from './pricing.mjs';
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

export function annualCost({ daily = [], rows = [], year = 2026, asOf = dayKey(new Date()) }) {
  if (!validDay(asOf)) throw Error('无效的生成日期');
  const models = new Map(),
    clients = new Map(),
    months = new Map(),
    days = new Map();
  const currencies = new Map();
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
  return {
    year,
    asOf,
    version: database.version,
    publishedAt: database.publishedAt,
    fx,
    total,
    covered,
    missingDetails,
    unpriced: total - covered - missingDetails,
    cacheEstimated,
    cny: covered ? subtotals.reduce((sum, item) => sum + item.cny, 0) : null,
    subtotals,
    models: [...models.values()].sort(byCost),
    clients: [...clients.values()].sort(byCost),
    months: [...months.values()].sort(byDate),
    days: [...days.values()].sort(byDate),
    breakdown: Object.entries(charges).map(([name, amount]) => ({ name, cny: covered ? amount : null })),
  };
}
