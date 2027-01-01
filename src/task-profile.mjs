// Local cross-tabulation. Keep transient joins out of the report and network payloads.
const categories = ['coding', 'writing', 'research', 'data', 'math', 'translation', 'planning',
  'creative', 'support', 'operations', 'information', 'other', 'unknown'];
const levels = ['low', 'medium', 'high', 'unknown'];

function addUsage(row, usage) {
  if (!usage?.tokens) return;
  row.active++;
  row.tokens += usage.tokens;
  row.covered += usage.covered;
  if (usage.covered) row.cny = (row.cny ?? 0) + usage.cny;
}
const totals = () => ({ active: 0, tokens: 0, covered: 0, cny: null });

export function taskProfile() {
  const sessions = new Map();
  function item(session) {
    if (!sessions.has(session)) sessions.set(session, { turns: 0, ended: 0, timed: 0, durationMs: 0, aborted: 0 });
    return sessions.get(session);
  }
  function main(session, ms, aborted) {
    const row = item(session);
    row.turns++;
    if (ms != null) {
      row.timed++;
      row.durationMs += ms;
    }
    if (aborted != null) row.ended++;
    if (aborted) row.aborted++;
  }
  function classify(session, category, level) {
    Object.assign(item(session), { category: categories[category], level: levels[level] });
  }
  function dialogue(session, counts, limited) {
    Object.assign(item(session), { counts, limited });
  }
  function finish(usage) {
    const groups = new Map();
    const kinds = new Set();
    let known = 0, high = 0, count = 0;
    for (const [session, d] of sessions) {
      const { category, level } = d;
      if (!category || !level) continue;
      count++;
      if (category !== 'unknown' && level !== 'unknown') {
        kinds.add(category);
        known++;
        if (level === 'high') high++;
      }
      const key = category + ':' + level;
      if (!groups.has(key)) groups.set(key, {
        category, level, count: 0, turns: 0, ended: 0, aborted: 0, timed: 0, durationMs: 0,
        measured: 0, eligible: 0, limited: 0, later: 0, redo: 0, verify: 0, corrections: 0,
        ...totals(), models: new Map(),
      });
      const g = groups.get(key);
      g.count++;
      for (const k of ['turns', 'ended', 'aborted', 'timed', 'durationMs']) g[k] += d[k];
      if (d.counts) {
        g.measured++;
        if (d.limited) g.limited++;
        if (d.counts[1] != null && d.counts[0]) g.eligible++;
        ['later', 'redo', 'verify', 'corrections'].forEach((k, i) => {
          if (d.counts[i]) g[k]++;
        });
      }
      const tokens = usage.get(session);
      addUsage(g, tokens);
      for (const m of tokens.models) {
        if (!g.models.has(m.name)) g.models.set(m.name, { name: m.name, ...totals() });
        addUsage(g.models.get(m.name), m);
      }
    }
    sessions.clear();
    const rows = Array.from(groups.values(), g => ({
      ...g, models: [...g.models.values()].sort((a, b) => b.tokens - a.tokens),
    }));
    return { count, known, high, kinds: kinds.size, rows };
  }
  return { classify, main, dialogue, finish };
}
