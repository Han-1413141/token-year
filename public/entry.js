// An entry is built from scratch. Never serialize the report, a file, or a model alias.
const models = {
  GPT: 'gpt-4o gpt-4o-mini gpt-4.1 gpt-4.1-mini o3 o4-mini gpt-5 gpt-5-mini gpt-5-codex gpt-5.1 gpt-5.1-codex gpt-5.1-codex-max gpt-5.2 gpt-5.2-codex gpt-5.3-codex gpt-5.3-codex-spark gpt-5.4 gpt-5.4-mini gpt-5.5 gpt-5.6-pro gpt-5.6-luna gpt-5.6-sol gpt-6 gpt-6-pro gpt-6-luna gpt-6-sol gpt-6-astra gpt-6.1-sol gpt-6.2-sol gpt-6.2-astra gpt-6.3-astra',
  Claude:
    'claude-opus-4-5 claude-opus-4-6 claude-opus-4-7 claude-opus-4-8 claude-sonnet-4-5 claude-sonnet-4-6 claude-haiku-4-5 claude-opus-5-5 claude-sonnet-5-5',
  Gemini:
    'gemini-2.5-pro gemini-2.5-flash gemini-3-pro gemini-3-flash gemini-3-pro-preview gemini-3.1-pro-preview gemini-3.8-flash gemini-4-neon gemini-4-carbon gemini-4-argon gemini-4-hydrogen',
  DeepSeek:
    'deepseek-chat deepseek-reasoner deepseek-v3.2 deepseek-r1 deepseek-flash deepseek-v4-pro deepseek-v4-flash deepseek-v4.1-flash',
  GLM: 'glm-4.7 glm-5 glm-5.1 glm-5.2 glm-5.3 glm-5.3-flash',
  Kimi: 'kimi-k2 kimi-k2.5 kimi-k3 kimi-k3.1-pro',
  Qwen: 'qwen3-coder qwen3-coder-plus qwen3.5-plus qwen3.6-plus qwen-plus qwen-max',
  Grok: 'grok-code-fast-1 grok-4 grok-4.1',
  MiniMax: 'minimax-m2 minimax-m2.5 minimax-m2.7 minimax-m3',
  MiMo: 'mimo-v2-pro mimo-v2.5-pro mimo-v2.6-pro',
  Doubao: 'doubao-seed-1.6 doubao-seed-2.0-pro',
  Hunyuan: 'hy3 hy4-preview hy4-flash-dev',
  Llama: 'llama-3.3 llama-4',
  Mistral: 'mistral-large mistral-small',
};
const catalog = new Map(
  Object.entries(models).flatMap(([family, list]) => list.split(' ').map((name) => [name, family])),
);
const keys = new Set(['year', 'total', 'model', 'modelName', 'modelTotal', 'activeDays', 'codexMinutes']);
const positive = (n) => Number.isSafeInteger(n) && n > 0;
const family = (s) => typeof s === 'string' && Object.hasOwn(models, s);
const known = (s, model) => family(model) && catalog.get(s) === model;
const maxBytes = 256;
const maxMinutes = Math.floor(Number.MAX_SAFE_INTEGER / 60000);

function valid(x) {
  return (
    x?.year === 2026 &&
    positive(x.total) &&
    Object.keys(x).every((key) => keys.has(key)) &&
    (x.model === undefined || family(x.model)) &&
    (x.modelName === undefined || known(x.modelName, x.model)) &&
    (x.modelTotal === undefined || (family(x.model) && positive(x.modelTotal) && x.modelTotal <= x.total)) &&
    (x.activeDays === undefined || (positive(x.activeDays) && x.activeDays <= 365)) &&
    (x.codexMinutes === undefined ||
      (positive(x.activeDays) && positive(x.codexMinutes) && x.codexMinutes <= maxMinutes))
  );
}

function parse(text) {
  if (typeof text !== 'string' || text.length > maxBytes || new TextEncoder().encode(text).length > maxBytes)
    return null;
  try {
    const x = JSON.parse(text);
    // All permitted strings are plain identifiers. Reject duplicate keys, exponents and rounded decimals.
    return valid(x) && JSON.stringify(x) === text.replace(/\s/g, '') ? x : null;
  } catch {
    return null;
  }
}

function fromReport(report) {
  const x = { year: report.year, total: report.total };
  const top = report.models?.[0];
  const name = String(top?.name || '')
    .split('/')
    .at(-1)
    .toLowerCase();
  const found =
    catalog.get(name) ||
    Object.keys(models).find((s) => new RegExp('^' + s + '(?=$|[-_.0-9])', 'i').test(name)) ||
    (/^hy\d/.test(name) ? 'Hunyuan' : null);
  if (found) {
    x.model = found;
    if (known(name, found)) x.modelName = name;
    if (positive(top.total) && top.total <= x.total) x.modelTotal = top.total;
  }
  const days = Object.values(report.dates || {}).filter(positive).length;
  if (days > 0 && days <= 365) {
    x.activeDays = days;
    const ms = report.activity?.codex?.durationMs;
    if (positive(ms) && ms >= 60000) x.codexMinutes = Math.floor(ms / 60000);
  }
  return valid(x) ? x : null;
}
export const YearEntry = Object.freeze({ fromReport, parse, maxBytes, family, known });
