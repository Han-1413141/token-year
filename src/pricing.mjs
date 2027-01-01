// Quoted prices per million text tokens, fixed snapshot, not a historical invoice.
// Sources and limits are listed in README.md and in the report's cost dialog.
export const fx = 6.6988;
export const fxDay = '2026-12-31';
export const priceDay = '2026-12-31';
const table = new Map();
function rates(names, currency, input, cached, output, write = null) {
  for (const model of names.split(' ')) table.set(model, { currency, input, cached, output, write });
}
rates('gpt-6.3-astra gpt-6.2-astra', 'USD', 8, 0.4, 40, 10);
rates('gpt-6.1-sol gpt-6.2-sol', 'USD', 2, 0.1, 10, 2.5);
rates('gpt-6.1-terra', 'USD', 1, 0.05, 5, 1.25);
rates('gpt-6-astra', 'USD', 10, 1, 50, 12.5);
rates('gpt-6-sol', 'USD', 2, 0.2, 10, 2.5);
rates('gpt-6-luna', 'USD', 0.1, 0.01, 0.5, 0.125);
rates('gpt-5.6-sol', 'USD', 5, 0.5, 30, 6.25);
rates('gpt-5.5', 'USD', 5, 0.5, 30);
rates('gpt-5.4', 'USD', 2.5, 0.25, 15);
rates('gpt-5.6-luna', 'USD', 0.2, 0.02, 1.2);
rates('gpt-5.3-codex gpt-5.2-codex gpt-5.2', 'USD', 1.75, 0.175, 14);
rates('gpt-5 gpt-5-codex gpt-5.1 gpt-5.1-codex', 'USD', 1.25, 0.125, 10);
rates('gemini-4-carbon gemini-4-argon', 'USD', 4, 0.2, 20);
rates('gemini-4-neon', 'USD', 3, 0.15, 15);
rates('gemini-4-hydrogen', 'USD', 1.5, 0.075, 7.5);
rates('deepseek-flash deepseek-v4-flash deepseek-v4.1-flash deepseek-v4-flash-vision-exp', 'CNY', 1, 0.02, 4);
rates('deepseek-v4-pro', 'CNY', 4.5, 0.15, 13.5);

export function estimateCosts({ daily, rows, year, asOf }) {
  const items = new Map();
  let covered = 0,
    cny = 0;
  function charge(model, n, t, meta) {
    if (!Number.isSafeInteger(n) || n <= 0) return;
    const rate = table.get(model?.toLowerCase());
    let amount, source;
    // Confirm the partition before pricing. A cache write has its own rate, when known.
    if (
      t &&
      rate &&
      (!t.write || rate.write !== null) &&
      Object.values(t).every((v) => Number.isSafeInteger(v) && v >= 0) &&
      t.input + t.cached + t.output + t.write === n
    ) {
      const price =
        (t.input * rate.input +
          t.cached * rate.cached +
          t.output * rate.output +
          t.write * (rate.write ?? 0)) /
        1e6;
      amount = price * (rate.currency === 'USD' ? fx : 1);
      source = 'standard';
    } else if (
      ['estimated', 'providerReported'].includes(meta?.source) &&
      Number.isFinite(meta.cost) &&
      meta.cost > 0
    ) {
      amount = meta.cost * fx;
      source = meta.source;
    } else return;
    const key = source + '/' + model;
    const line = items.get(key) || {
      model,
      source,
      total: 0,
      cny: 0,
      rate: source === 'standard' ? rate : null,
    };
    line.total += n;
    line.cny += amount;
    covered += n;
    cny += amount;
    items.set(key, line);
  }
  for (const { hour, model, parts: p, client, total } of rows) {
    if (!p || (client && client !== 'codex')) continue;
    const d = new Date(hour);
    if (d.getFullYear() !== year || +d > +new Date(asOf + 'T23:59:59.999')) continue;
    // Codex already includes cache hits in input and reasoning in output.
    charge(model, total, { input: p.input - p.cached, cached: p.cached, output: p.output, write: 0 });
  }
  for (const [day, , model, n, meta] of daily) {
    if (!day.startsWith(year + '-') || day > asOf) continue;
    const t = meta?.tokens;
    // Tokscale graph reports five mutually exclusive buckets.
    charge(
      model,
      n,
      t && {
        input: t.input ?? 0,
        cached: t.cacheRead ?? 0,
        write: t.cacheWrite ?? 0,
        output: (t.output ?? 0) + (t.reasoning ?? 0),
      },
      meta,
    );
  }
  return { fx, priceDay, covered, cny, items: [...items.values()].sort((a, b) => b.cny - a.cny) };
}
