import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

import { insights } from './insights.mjs';
import { memories } from './memories.mjs';
import { planName, subscriptionPlan } from './plans.mjs';

export const YEAR = 2026;
const pad = (n) => String(n).padStart(2, '0');
export const dayKey = (date) => [date.getFullYear(), pad(date.getMonth() + 1), pad(date.getDate())].join('-');
const total = (obj) =>
  ['input', 'output', 'reasoning', 'cacheRead', 'cacheWrite'].reduce((sum, k) => sum + (obj[k] ?? 0), 0);
const sorted = (map) => Array.from(map.values()).sort((a, b) => b.total - a.total);
const keyTime = (date, hr) => date + ' ' + pad(hr);
const validDay = (s) => /^\d{4}-\d\d-\d\d$/.test(s) && dayKey(new Date(s + 'T12:00:00')) === s;
const count = (n) => {
  if (!Number.isSafeInteger(n) || n < 0) throw Error('用量必须为非负安全整数');
  return n;
};

export function previous(date) {
  const d = new Date(date + 'T12:00:00');
  d.setDate(d.getDate() - 1);
  return dayKey(d);
}

// The last night continues into January. The separate 24-hour view follows the generation date.
export function includesUsage(date, year, yesterday) {
  const y = date.getFullYear();
  return (
    y === year ||
    (y === year + 1 && date.getMonth() === 0 && date.getDate() === 1 && date.getHours() < 5) ||
    (!!yesterday && dayKey(date) === yesterday)
  );
}

export function readClients({ year = YEAR, home, asOf, log = () => {} }) {
  const cli = fileURLToPath(import.meta.resolve('@tokscale/cli'));
  const run = (...args) =>
    execFileSync(process.execPath, [cli, ...args], {
      encoding: 'utf8',
      maxBuffer: 128 * 1024 * 1024,
      windowsHide: true,
      stdio: ['ignore', 'pipe', 'pipe'],
      env: { ...process.env, RAYON_NUM_THREADS: '2' },
    });
  const options = run('graph', '--help').match(/possible values: ([^\]]+)/);
  if (!options) throw Error('读取 Tokscale 客户端列表失败');
  const clients = options[1]
    .split(',')
    .map((x) => x.trim())
    .filter((x) => !['codex', 'synthetic'].includes(x));
  const last = previous(asOf);
  const start = last.slice(0, 4) < String(year) ? last : year + '-01-01';
  const nightEnd = asOf > year + '-12-31' ? year + 1 + '-01-01' : year + '-12-31';
  const end = last > nightEnd ? last : nightEnd;
  const args = ['--offline', '--no-spinner', '--client', clients.join(','), '--since', start, '--until', end];
  if (home) args.push('--home', home);
  log('离线扫描 · ' + clients.length + ' 种客户端，另读 Codex 和 SClaw');
  const graph = JSON.parse(run('graph', ...args));
  const daily = graph.contributions.flatMap((d) =>
    d.clients.map((c) => [
      d.date,
      c.client,
      c.modelId,
      total(c.tokens),
      { cost: c.cost, source: c.costProvenance?.kind, tokens: c.tokens,
        subscriptionPlan: subscriptionPlan(c, c.tokens) || undefined },
    ]),
  );
  log('校验分时记录…');
  const result = JSON.parse(run('hourly', ...args, '--json'));
  const hourly = result.entries.map((x) => [x.hour, total(x)]);
  return { daily, hourly, clients };
}

export function family(name) {
  const lower = name.toLowerCase().split('/').at(-1);
  const groups = [
    [/^(?:chatgpt|gpt|o[134](?:-|$)|codex)/, 'OpenAI'],
    [/^claude/, 'Anthropic'],
    [/^(gemini|gemma)/, 'Google'],
    [/^deepseek/, 'DeepSeek'],
    [/^(glm|chatglm|zai)/, '智谱'],
    [/^(kimi|moonshot)/, '月之暗面'],
    [/^qw(en|q)/, '通义千问'],
    [/^(hy[0-9]|hunyuan)/, '腾讯混元'],
    [/^mimo/, '小米 MiMo'],
    [/^grok/, 'xAI'],
    [/^m(inimax|ini-max)/, 'MiniMax'],
    [/^(mistral|codestral|devstral)/, 'Mistral'],
    [/^doubao/, '豆包'],
    [/^llama/, 'Meta'],
  ];
  return groups.find(([pattern]) => pattern.test(lower))?.[1] || '其他模型';
}

function track(map, name, date, value, model, first, last, key = name) {
  let r = map.get(key);
  if (!r) {
    r = {
      name,
      total: 0,
      days: new Set(),
      first: date,
      last: date,
      from: model,
      to: model,
      min: first,
      max: last,
    };
    map.set(key, r);
  }
  r.total = count(r.total + value);
  r.days.add(date);
  if (first < r.min) {
    r.min = first;
    r.first = date;
    r.from = model;
  }
  if (last > r.max) {
    r.max = last;
    r.last = date;
    r.to = model;
  }
  return r;
}

const publicStats = (map) => sorted(map).map(({ min, max, days, ...s }) => ({ ...s, days: days.size }));

export function summarize({
  equivalent,
  daily = [],
  hourly = [],
  rows = [],
  frequencies = [],
  mixedSnapshots = false,
  activity = null,
  notes,
  errors = 0,
  asOf = dayKey(new Date()),
  demo = false,
}) {
  if (!validDay(asOf)) throw Error('无效的生成日期');
  const yesterday = previous(asOf),
    dates = {},
    hours = new Map(),
    detail = new Map(),
    hourSources = new Map(),
    messageDayModels = new Map(),
    models = new Map(),
    clients = new Map(),
    plans = new Map(),
    brands = new Map();
  const warnings = [];
  const dateOnly = new Set();
  const timeZone = Intl.DateTimeFormat().resolvedOptions().timeZone;
  function history(model) {
    const clock = (stamp, day) => {
      if (dateOnly.has(day + model.name)) return undefined;
      const d = new Date(stamp);
      if (dayKey(d) !== day) return undefined;
      return pad(d.getHours()) + ':' + pad(d.getMinutes());
    };
    return {
      firstTime: clock(model.min, model.first),
      lastTime: clock(model.max, model.last),
      activeDates: [...model.days].sort(),
    };
  }
  function addTotal(map, name, n) {
    map.set(name, { name, total: count((map.get(name)?.total || 0) + n) });
  }
  function addPlan(date, client, model, { tier, total, first, last }) {
    const name = planName(tier);
    if (!name || !count(total)) return;
    const key = JSON.stringify([client, name]);
    const begin = first ?? +new Date(date + 'T12:00:00');
    const prior = plans.get(key);
    // Day totals have no reliable order. Don't let input order pick a version.
    const fromTied = prior && date === prior.first && prior.from !== model &&
      (prior.firstUnordered || first == null || first === prior.min);
    const toTied = prior && date === prior.last && prior.to !== model &&
      (prior.lastUnordered || last == null || last === prior.max);
    const firstUnordered = !prior || date < prior.first ? first == null
      : prior.firstUnordered || (date === prior.first && first == null);
    const lastUnordered = !prior || date > prior.last ? last == null
      : prior.lastUnordered || (date === prior.last && last == null);
    const item = track(plans, name, date, total, model, begin, last ?? begin, key);
    item.client = client;
    item.firstUnordered = firstUnordered;
    item.lastUnordered = lastUnordered;
    if (fromTied) item.from = null;
    if (toTied) item.to = null;
  }
  function add(date, client, model, n, plan, first, last, planParts) {
    if (!validDay(date)) throw Error('无效的日期');
    if (!date.startsWith(YEAR + '-') || date > asOf || !count(n)) return;
    model = model || 'unknown';
    // A daily total can precede or follow an exact event on the same date.
    // The fallback noon used for ordering is never a recorded usage time.
    if (!Number.isFinite(first) || !Number.isFinite(last)) dateOnly.add(date + model);
    const begin = first ?? +new Date(date + 'T12:00:00');
    const end = last ?? begin;
    dates[date] = count((dates[date] || 0) + n);
    if (!detail.has(date)) detail.set(date, { models: new Map(), clients: new Map() });
    const day = detail.get(date);
    addTotal(clients, client, n);
    addTotal(day.clients, client, n);
    addTotal(day.models, model, n);
    const latest = activity?.latestMessage;
    if (date === latest?.date && client === latest.client) addTotal(messageDayModels, model, n);
    track(models, model, date, n, model, begin, end);
    track(brands, family(model), date, n, model, begin, end);
    if (plan) addPlan(date, client, model, { tier: plan, total: n, first, last });
    else if (planParts?.length && planParts.reduce((sum, x) => sum + x.total, 0) === n)
      for (const part of planParts) addPlan(date, client, model, part);
  }
  function addHour(key, n) {
    const h = key.slice(0, 13);
    if (!validDay(h.slice(0, 10)) || !/^ [01]\d$|^ 2[0-3]$/.test(h.slice(10))) throw Error('无效的小时');
    if (count(n)) hours.set(h, count((hours.get(h) || 0) + n));
  }
  // Compare the two independent scans before adding exact events to either side.
  // Yesterday and the end of the last night can fall outside the report year.
  const dailyTotals = new Map(),
    hourlyTotals = new Map();
  const relevant = (date) =>
    date <= asOf && (date.startsWith(YEAR + '-') || date === yesterday || date === (YEAR + 1) + '-01-01');
  for (const [date, client, model, n, meta] of daily) {
    add(date, client, model, n, subscriptionPlan(meta), undefined, undefined, meta?.planParts);
    if (relevant(date)) {
      count(n);
      dailyTotals.set(date, count((dailyTotals.get(date) || 0) + n));
    }
  }
  for (const [h, n] of hourly) addHour(h, n);
  for (const [key, n] of hours) {
    const date = key.slice(0, 10);
    if (relevant(date)) hourlyTotals.set(date, count((hourlyTotals.get(date) || 0) + n));
  }
  const mismatch = new Set(
    [...dailyTotals.keys(), ...hourlyTotals.keys()].filter(
      (date) => (dailyTotals.get(date) || 0) !== (hourlyTotals.get(date) || 0),
    ),
  );
  // Keep the legacy hourly array, but never infer a day total from unmatched hours.
  const yesterdayHours = Array.from({ length: 24 }, (_, h) => hours.get(keyTime(yesterday, h)) || 0);
  let yesterdayTotal = dailyTotals.get(yesterday) ?? (hourlyTotals.has(yesterday) ? null : 0);
  for (const date of mismatch) {
    for (let h = 0; h < 24; h++) hours.delete(keyTime(date, h));
  }
  for (const r of rows) {
    const d = new Date(r.hour),
      date = dayKey(d);
    const client = r.client || 'codex';
    const tier = client === 'codex' && r.plan ? r.plan : subscriptionPlan(r);
    add(date, client, r.model, r.total, tier, r.first, r.last);
    const hourKey = keyTime(date, d.getHours());
    addHour(hourKey, r.total);
    if (date === yesterday) {
      yesterdayHours[d.getHours()] = count(yesterdayHours[d.getHours()] + r.total);
      if (yesterdayTotal !== null) yesterdayTotal = count(yesterdayTotal + r.total);
    }
    // Several tools contribute only an hourly total. Keep the coverage of each finer statistic.
    if (!r.total || !dates[date]) continue;
    const bucket = hourSources.get(hourKey) || { models: new Map(), covered: 0, exact: 0, last: 0 };
    const name = (r.model || '').trim();
    if (name && !/^unknown$/i.test(name)) {
      bucket.covered += r.total;
      addTotal(bucket.models, name, r.total);
    }
    if (r.last != null) {
      const last = new Date(r.last);
      if (keyTime(dayKey(last), last.getHours()) === hourKey) {
        bucket.exact += r.total;
        bucket.last = Math.max(bucket.last, +last);
      }
    }
    hourSources.set(hourKey, bucket);
  }
  const active = Object.keys(dates).sort();
  const grandTotal = count(active.reduce((a, k) => a + dates[k], 0));
  const nights = new Set();
  for (const key of hours.keys()) {
    const date = key.slice(0, 10),
      h = +key.slice(11);
    if (date > asOf) continue;
    if (h >= 22 || h < 5) {
      const night = h < 5 ? previous(date) : date;
      if (night.startsWith(YEAR + '-')) nights.add(night);
    }
  }
  if (mismatch.size) warnings.push(mismatch.size + ' 天的分时记录与日汇总不一致，年度总量按日汇总。');
  if (errors) warnings.push(errors + ' 项本地记录或文件未能完整解析。');
  if (mixedSnapshots)
    warnings.push(
      '部分 Codex 会话同时有新旧格式。已优先采用逐响应记录，未重复累加旧快照，只有旧快照的片段可能漏计。',
    );
  const dayDetails = {};
  let latestUsage = null,
    latestOrder = -1;
  for (const date of active) {
    const { models: dayModels, clients: dayClients } = detail.get(date);
    const row = { models: sorted(dayModels), clients: sorted(dayClients) };
    if (date === activity?.latestMessage?.date && messageDayModels.size) {
      row.messageClientTop = sorted(messageDayModels)[0];
    }
    dayDetails[date] = row;
    if (mismatch.has(date)) continue;
    row.hours = Array.from({ length: 24 }, (_, h) => hours.get(keyTime(date, h)) || 0);
    for (let h = 0; h < 24; h++) {
      if (!row.hours[h]) continue;
      const tick = hourSources.get(keyTime(date, h));
      if (tick?.covered === row.hours[h]) {
        (row.hourLeaders ??= {})[h] = sorted(tick.models)[0];
      }
      const known = tick?.exact === row.hours[h];
      const minute = h * 60 + (known ? new Date(tick.last).getMinutes() : 0);
      const order = minute + (minute < 300 ? 1440 : 0);
      const bucket = Math.floor(order / 60);
      if (bucket > Math.floor(latestOrder / 60)) {
        latestUsage = { date, minute, precise: known };
        latestOrder = order;
      } else if (bucket === Math.floor(latestOrder / 60)) {
        if (!known || !latestUsage.precise) {
          // A tie with an hour-only source cannot establish the year's latest minute.
          latestUsage = { date, minute: h * 60, precise: false };
          latestOrder = bucket * 60;
        } else if (order >= latestOrder) {
          latestUsage = { date, minute, precise: true };
          latestOrder = order;
        }
      }
    }
  }
  let streak = 0,
    streakEnd = null,
    run = 0,
    prior = '';
  for (const date of active) {
    run = previous(date) === prior ? run + 1 : 1;
    if (run > streak) {
      streak = run;
      streakEnd = date;
    }
    prior = date;
  }
  const all = new Map();
  for (const counts of frequencies)
    for (const [c, n] of Object.entries(counts)) {
      if (/^\p{Script=Han}$/u.test(c)) all.set(c, count(n) + (all.get(c) || 0));
    }
  const word = [...all].sort((a, b) => b[1] - a[1] || a[0].codePointAt(0) - b[0].codePointAt(0))[0] || null;
  const key = active.reduce((k, d) => (dates[k] >= dates[d] ? k : d), active[0]);
  const report = {
    schema: 'token-year/1',
    year: YEAR,
    asOf,
    demo,
    total: grandTotal,
    dates,
    dayDetails,
    latestUsage,
    streakStart: streakEnd ? active[active.indexOf(streakEnd) - streak + 1] : null,
    streakEnd,
    streak,
    peak: key || null,
    nights: nights.size,
    yesterday,
    yesterdayTotal,
    hours: yesterdayHours,
    timeZone,
    models: publicStats(models).map((m) => ({ ...m, brand: family(m.name), ...history(models.get(m.name)) })),
    brands: publicStats(brands),
    plans: publicStats(plans).map(({ firstUnordered, lastUnordered, ...plan }) => plan),
    clients: sorted(clients),
    word,
    warnings,
    ...(warnings.length ? { scan: { errors, mixedSnapshots: !!mixedSnapshots, mismatchDays: mismatch.size } } : {}),
    ...insights({ daily, rows, year: YEAR, asOf, activity, dates, hours, equivalent }),
  };
  const stories = memories(report, notes, activity?.storyHints);
  if (Object.keys(stories).length) report.memories = stories;
  return report;
}

// Validate the date as written, before offset conversion or Date's rollover of e.g. February 30.
const zonedTimestamp = /^(\d{4}-\d\d-\d\d)[Tt ](?:[01]\d|2[0-3]):[0-5]\d(?::[0-5]\d(?:\.\d+)?)?(?:Z|[+-](?:(?:0\d|1[0-3]):[0-5]\d|14:00))$/;

export function customRows(text) {
  const input = JSON.parse(text);
  if (!Array.isArray(input)) throw Error('补充数据应为数组');
  return input.map((record) => {
    const { timestamp, client, model, total, tokens } = record;
    const day = typeof timestamp === 'string' && zonedTimestamp.exec(timestamp)?.[1];
    const d = day && new Date(timestamp);
    if (
      !day ||
      !Number.isFinite(+d) ||
      new Date(day + 'T00:00:00Z').toISOString().slice(0, 10) !== day ||
      typeof client !== 'string' ||
      !/^[\p{L}\p{N} ._-]{1,36}$/u.test(client ?? '') ||
      typeof model !== 'string' ||
      !model.length ||
      model.length > 96
    )
      throw Error('请核对补充记录中的时间、工具和模型');
    const row = { hour: +d, first: +d, last: +d, client, model, total: count(total) };
    const tier = subscriptionPlan(record);
    if (tier) row.subscriptionPlan = tier;
    if (tokens !== undefined) {
      const keys = ['input', 'cacheRead', 'cacheWrite', 'output', 'reasoning'];
      if (!tokens || typeof tokens !== 'object' || Array.isArray(tokens) ||
          Object.keys(tokens).some((k) => !keys.includes(k)) ||
          Object.values(tokens).reduce((sum, value) => sum + count(value), 0) !== total)
        throw Error('补充记录的 tokens 必须是互斥分项，各项相加等于 total。');
      row.tokens = tokens;
    }
    return row;
  });
}
