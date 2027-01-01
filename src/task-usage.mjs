import { annualCost } from './annual-cost.mjs';

import { publicModels as labels } from './public-models.mjs';

// Main-thread inputs are reconciled after usage deduplication. Keep just four
// numbers per response until its first personal message is known. Cached input
// is a subset and output can be recovered from n - input for validated parts.
export function createTaskUsage(year, asOf = year + '-12-31') {
  const begin = +new Date(year, 0, 1);
  const end = Math.min(+new Date(year + 1, 0, 1), +new Date(asOf + 'T23:59:59.999') + 1);
  const sessions = new Map();

  function scope(session) {
    let state = sessions.get(session);
    if (!state) {
      state = { first: Infinity, groups: new Map(), result: null };
      sessions.set(session, state);
    }
    return state;
  }

  function start(session, time) {
    if (!session || !Number.isFinite(time) || !(begin <= time && time < end)) return;
    const state = scope(session);
    if (time < state.first) {
      state.first = time;
      state.result = null;
    }
  }

  function add(session, { at, model, n, parts }) {
    if (!session || !(begin <= at && at < end) || !Number.isSafeInteger(n) || n <= 0) return;
    const state = scope(session);
    const key = typeof model === 'string' ? model.toLowerCase() : '';
    let group = state.groups.get(key);
    if (!group) state.groups.set(key, group = []);
    const valid = parts && Number.isSafeInteger(parts.input) && parts.input >= 0 &&
      Number.isSafeInteger(parts.output) && parts.output >= 0 && parts.input + parts.output === n &&
      Number.isSafeInteger(parts.cached) && parts.cached >= 0 && parts.cached <= parts.input;
    group.push(at, n, valid ? parts.input : -1, valid ? parts.cached : 0);
    state.result = null;
  }

  function get(session) {
    const state = sessions.get(session);
    if (!state || state.first === Infinity) return { tokens: 0, covered: 0, cny: null, models: [] };
    if (state.result) return state.result;
    const rows = [];
    for (const [model, group] of state.groups) {
      const daily = new Map();
      for (let i = 0; i < group.length; i += 4) {
        const at = group[i];
        if (at < state.first) continue;
        const n = group[i + 1], input = group[i + 2], cached = group[i + 3];
        const hour = new Date(at).setHours(0, 0, 0, 0);
        // Never let missing details suppress pricing of complete responses.
        const key = input < 0 ? -hour : hour;
        let row = daily.get(key);
        if (!row) {
          row = { hour, model, total: 0 };
          if (input >= 0) row.parts = { input: 0, output: 0, cached: 0 };
          daily.set(key, row);
          rows.push(row);
        }
        row.total += n;
        if (row.parts) {
          row.parts.input += input;
          row.parts.output += n - input;
          row.parts.cached += cached;
        }
      }
    }

    // Price actual model IDs locally, then collapse all non-public labels.
    const { total, covered, cny, models } = annualCost({ rows, year, asOf });
    const publicModels = new Map();
    for (const item of models) {
      const name = labels.has(item.name) ? item.name : null;
      const bucket = publicModels.get(name) || { name, tokens: 0, covered: 0, cny: null };
      bucket.tokens += item.total;
      bucket.covered += item.covered;
      if (item.cny != null) bucket.cny = (bucket.cny ?? 0) + item.cny;
      publicModels.set(name, bucket);
    }
    const ranked = [...publicModels.values()].sort(
      (a, b) => b.tokens - a.tokens || (a.name || '~').localeCompare(b.name || '~', 'en'),
    );
    state.result = { tokens: total, covered, cny, models: ranked };
    return state.result;
  }

  return { start, add, get };
}
