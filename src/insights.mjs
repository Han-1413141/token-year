import { estimateCosts } from './pricing.mjs';
import { feedbackPersonas, dominantPersonas } from './opencost-persona.ts';

// OpenCost scores only the signals supported by this sample. A session isn't a completed task.
export function localVbti(codex) {
  if (!codex?.sessions) return null;
  const { sessions, roots, depth, userTurns, tools } = codex;
  const values = {
    agents: sessions,
    root_agents: roots || null,
    depth,
    turns: userTurns || null,
    tool_calls: tools,
  };
  const metrics = Object.entries(values).map(([id, value]) => ({ id, value }));
  const matches = feedbackPersonas({ metrics, work: [] });
  return {
    primary: dominantPersonas(matches).map((x) => x.code),
    roles: matches
      .filter((r) => r.score !== null)
      .map(({ code, name, sprite, score, strength, line, basis }) => ({
        code,
        name,
        sprite,
        score,
        strength,
        line,
        basis,
      })),
    toolsPerTurn: userTurns ? tools / userTurns : null,
    delegation: roots ? (100 * (sessions - roots)) / sessions : null,
    toolIndex: userTurns ? (100 * tools) / (tools + 4 * userTurns) : null,
  };
}

export function insights({ daily, rows, year, asOf, activity = null, dates, hours, equivalent }) {
  const months = Array(12).fill(0),
    weekdays = Array(7).fill(0),
    clock = Array(24).fill(0);
  for (const [date, total] of Object.entries(dates)) {
    const d = new Date(date + 'T12:00:00');
    months[d.getMonth()] += total;
    weekdays[(d.getDay() + 6) % 7] += total;
  }
  for (const [hour, n] of hours)
    if (hour.startsWith(year + '-') && hour.slice(0, 10) <= asOf) clock[+hour.slice(11)] += n;
  const cost = { estimated: 0, providerReported: 0, covered: 0 };
  for (const [date, , , n, meta] of daily) {
    if (!date.startsWith(year + '-') || date > asOf || !n || !meta) continue;
    if (
      ['estimated', 'providerReported'].includes(meta.source) &&
      Number.isFinite(meta.cost) &&
      meta.cost > 0
    ) {
      cost[meta.source] += meta.cost;
      cost.covered += n;
    }
  }
  const perModel = new Map(),
    totals = { input: 0, cached: 0, output: 0, reasoning: 0, reasoningKnown: 0 };
  for (const { hour, model, parts, client } of rows) {
    if (!parts || (client && client !== 'codex')) continue;
    const d = new Date(hour);
    if (d.getFullYear() !== year || +d > +new Date(asOf + 'T23:59:59.999')) continue;
    const out = perModel.get(model) || {
      model,
      input: 0,
      cached: 0,
      output: 0,
      reasoning: 0,
      reasoningKnown: 0,
    };
    for (const item of [out, totals]) for (const key of Object.keys(totals)) item[key] += parts[key];
    perModel.set(model, out);
  }
  const billing = [...perModel.values()].sort((a, b) => b.input + b.output - a.input - a.output);
  const vbti = localVbti(activity?.codex);
  if (activity) {
    const timeZone = Intl.DateTimeFormat().resolvedOptions().timeZone;
    const now = Date.now();
    const journals = (activity.journals || [])
      .filter((log) => log.date <= asOf && log.agentCount > 0)
      .map((log) => {
        const date = new Date(log.date + 'T00:00:00');
        const end = new Date(date);
        end.setDate(end.getDate() + 1);
        return {
          ...log,
          timeZone,
          startAt: date.toISOString(),
          endAt: new Date(Math.min(now, +end)).toISOString(),
        };
      })
      .filter((x) => x.startAt < x.endAt);
    activity = { ...activity, phrases: activity.phrases.slice(0, 1), journals };
    delete activity.storyHints;
    for (const key of ['latestMessage', 'background']) {
      const item = activity[key];
      if (item && (!item.date.startsWith(year + '-') || item.date > asOf)) activity[key] = null;
    }
  }
  return {
    months,
    weekdays,
    clock,
    equivalent: equivalent ?? estimateCosts({ daily, rows, year, asOf }),
    cost,
    billing,
    totals,
    activity,
    vbti,
  };
}
