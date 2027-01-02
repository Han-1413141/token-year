import { database } from 'agentrates';
import { benchmarkPrice } from './annual-cost.mjs';

// Reviewed direct text-token IDs in the bundled snapshot. Each list is a
// single family for catalogue comparisons. Keep redirects, reseller prices,
// restricted configurations and non-chat services out, even when priced.
const families = [
  ['gpt-6.3-astra', 'gpt-6.2-astra', 'gpt-6.2-sol', 'gpt-6.1-sol', 'gpt-6.1-terra',
    'gpt-6-astra', 'gpt-6-sol', 'gpt-6-luna'],
  ['gpt-5.6-sol', 'gpt-5.6-terra', 'gpt-5.6-luna', 'gpt-5.5', 'gpt-5.5-pro', 'gpt-5.4',
    'gpt-5.4-pro', 'gpt-5.4-mini', 'gpt-5.4-nano', 'gpt-5.2', 'gpt-5.2-pro', 'gpt-5.1'],
  ['gpt-5.3-codex'],
  ['gpt-4.1', 'gpt-4.1-mini'],
  ['gpt-4o', 'gpt-4o-mini'],
  ['claude-fable-5-2', 'claude-fable-5-1', 'claude-fable-5', 'claude-opus-5-6',
    'claude-opus-5-5', 'claude-opus-5', 'claude-sonnet-5-6', 'claude-sonnet-5-5',
    'claude-sonnet-5', 'claude-haiku-5-5'],
  ['claude-opus-4-8', 'claude-opus-4-7', 'claude-opus-4-6', 'claude-sonnet-4-6', 'claude-haiku-4-5'],
  ['gemini-4-carbon', 'gemini-4-neon', 'gemini-4-hydrogen'],
  ['gemini-3.8-flash', 'gemini-3.6-flash', 'gemini-3.5-flash-lite', 'gemini-3.1-flash-lite'],
  ['gemini-2.5-flash', 'gemini-2.5-flash-lite'],
  ['deepseek-v4-pro', 'deepseek-v4-flash', 'deepseek-v4.1-flash'],
  ['kimi-k3', 'kimi-k3.1-pro', 'kimi-k3.2-flash'],
  ['glm-5.4', 'glm-5.3', 'glm-5.3-flash', 'glm-5.3-flashx', 'glm-5.2', 'glm-5.1', 'glm-5'],
  ['glm-4.7', 'glm-4.7-flashx', 'glm-4.6', 'glm-4.5', 'glm-4.5-air'],
  ['grok-4.7', 'grok-4.6', 'grok-4.5', 'grok-4.3'],
  ['qwen4-max', 'qwen4-35b-a3b'],
  ['qwen3.8-max', 'qwen3.8-flash', 'qwen3.7-max', 'qwen3.7-plus', 'qwen3.6-plus', 'qwen3.5-plus'],
  ['minimax-m3', 'minimax-m3.1-flash'],
  ['hy4', 'hy4-flash'],
  ['mimo-v2.6-pro', 'mimo-v2.6-flash'],
  ['muse-wonder-1.0', 'muse-spark-1.3', 'muse-spark-1.1', 'muse-ember-1.1', 'muse-ember-1.0'],
  ['mistral-5-0-flash', 'mistral-5-0-nano'],
  ['ministral-14b-2512', 'ministral-8b-2512', 'ministral-3b-2512'],
  ['step-5'],
  ['step-3.7-flash', 'step-3.5-flash'],
  ['subq-savant-1.5', 'subq-savant-1.4'],
];
const byModel = new Map(families.flatMap((family) => family.map((model) => [model, family])));
export const feedbackModels = Object.freeze([...byModel.keys()]);

const money = new Intl.NumberFormat('en-US', { useGrouping: false, maximumFractionDigits: 2 });
const count = (n) => Number.isSafeInteger(n) && n >= 0;
function yuan(amount) {
  if (!count(Math.round(amount * 100))) return null;
  return Number(money.format(amount));
}

// This projection stays local. Exact token buckets, arbitrary model labels
// and individual charges are deliberately absent from the return value.
export function feedbackQuote(economy) {
  const { total, covered, cnyPerMillion, ranking, usage } = economy ?? {};
  if (!count(total) || !count(covered) || !covered || covered > total ||
      !Number.isFinite(cnyPerMillion) || cnyPerMillion <= 0 || !Array.isArray(ranking)) return null;
  const { input, cacheRead, cacheWrite, output } = usage ?? {};
  if (![input, cacheRead, cacheWrite, output].every(count) ||
      input + cacheRead + cacheWrite + output !== covered) return null;
  const mix = { input, cacheRead, cacheWrite, output };
  const api = yuan(cnyPerMillion * covered / 1e6);
  if (api === null) return null;

  const used = new Map();
  let primary = null;
  let comparable = 0, classified = 0;
  for (const row of ranking) {
    const model = row?.name;
    if (!byModel.has(model)) continue;
    if (!count(row.covered) || !row.covered || used.has(model) ||
        !count(row.total) || row.total < row.covered) return null;
    const price = benchmarkPrice(model, mix);
    if (!price) continue;
    const common = price.cny * 1e6 / covered;
    if (!Number.isFinite(common) || common <= 0 || common !== row.cnyPerMillion) return null;
    comparable += row.covered;
    classified += row.total;
    if (comparable > covered || classified > total) return null;
    const item = { model, rate: common, provider: price.provider, total: row.total };
    used.set(model, item);
    if (!primary || item.total > primary.total) primary = item;
  }
  if (!primary) return null;
  const estimate = {
    day: database.publishedAt.slice(0, 10),
    api,
    coverage: Number(BigInt(covered) * 100n / BigInt(total)),
  };
  // A model absent from the benchmark may dominate the whole year. Keep
  // the API estimate, but never present a minor model as the primary one.
  if (total - classified > primary.total) return estimate;

  const { model, rate, provider } = primary;
  const cheaper = [...used.values()].filter((item) => item.rate < rate);
  let alternative = null;
  for (const item of cheaper) {
    if (!alternative || item.rate < alternative.rate) {
      alternative = { model: item.model, rate: item.rate, used: true };
    }
  }
  if (!alternative) {
    for (const name of byModel.get(model)) {
      if (used.has(name)) continue;
      const price = benchmarkPrice(name, mix);
      if (price?.provider !== provider) continue;
      const other = price.cny * 1e6 / covered;
      if (other > 0 && other < (alternative?.rate ?? rate)) {
        alternative = { model: name, rate: other, used: false };
      }
    }
  }
  // Compare unrounded prices. Do not send enough decimal places to encode
  // the precise input/cache mix, even for very small per-million rates.
  const unit = n => Number(n.toPrecision(7));
  if (alternative) {
    alternative.rate = unit(alternative.rate);
    if (alternative.rate >= unit(rate)) alternative = null;
  }
  return { ...estimate, model, rate: unit(rate), rank: cheaper.length + 1, count: used.size, alternative };
}
