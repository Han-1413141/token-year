import { publicModels } from './public-models.mjs';

const highUse = 90;
const plans = new Set(['free', 'go', 'plus', 'pro', 'prolite', 'pro_lite', 'promax', 'pro_max', 'team', 'business',
  'enterprise', 'edu', 'self_serve_business']);
const pools = new Map([['codex', 'Codex']]);
for (const model of [...publicModels, 'gpt-5.3-codex-spark']) {
  if (!model.startsWith('gpt-')) continue;
  pools.set(model, model);
  pools.set('codex_' + model, model);
}

// Never project a route, account identifier, credit balance or arbitrary label.
// The model selected for a turn is not evidence of a model-specific quota.
function poolName({ limit_id: id, limit_name: name }) {
  if (id == null && name == null) return '未标明';
  const byId = typeof id === 'string' && pools.get(id.toLowerCase());
  const byName = typeof name === 'string' && pools.get(name.toLowerCase());
  if (id != null && !byId) return;
  if (name != null && !byName) return;
  if (byId && byName && byId !== byName && byId !== 'Codex') return;
  return byName || byId;
}

const timestampPattern =
  /^(\d{4}-\d\d-\d\d)T(?:[01]\d|2[0-3]):[0-5]\d:[0-5]\d(?:\.\d{1,9})?(?:Z|[+-](?:(?:0\d|1[0-3]):[0-5]\d|14:00))?$/;
function timestampMs(timestamp) {
  const day = typeof timestamp === 'string' && timestampPattern.exec(timestamp)?.[1];
  if (!day) return NaN;
  const ms = Date.parse(timestamp);
  // Date.parse accepts some non-existent dates by rolling into the next month.
  if (Number.isFinite(ms) && new Date(day + 'T00:00:00Z').toISOString().slice(0, 10) === day) return ms;
  return NaN;
}

// A reset timestamp may drift by seconds between refreshes. Count calendar
// days with evidence, never estimated cycles, costs or accounts.
export function createQuota(year, now = Date.now()) {
  const begin = +new Date(year, 0, 1);
  const end = +new Date(year + 1, 0, 1);
  const groups = new Map();

  function add({ type, payload, timestamp }) {
    if (type !== 'token_usage_record' && !(type === 'event_msg' && payload?.type === 'token_count')) return;
    const limits = payload?.rate_limits;
    if (!limits?.primary && !limits?.secondary) return;
    const observedAt = timestampMs(timestamp);
    if (!(begin <= observedAt && observedAt < end && observedAt <= now)) return;
    const pool = poolName(limits);
    if (!pool) return;
    const tier = typeof limits.plan_type === 'string' ? limits.plan_type.toLowerCase() : '';
    if (limits.plan_type != null && !plans.has(tier)) return;
    const plan = tier === 'promax' || tier === 'pro_max' ? 'Pro Max' : tier === 'pro_lite' ? 'prolite' : tier;
    // Keep explicit accounts separate in memory. Do not infer an account from
    // a thread, email, subscription tier or provider-specific session metadata.
    const account = limits.account_id ?? payload.account_id ?? '';
    if (typeof account !== 'string' || !/^[a-zA-Z0-9_-]{0,128}$/.test(account) ||
        (limits.account_id != null && payload.account_id != null && payload.account_id !== account)) return;

    for (const slot of ['primary', 'secondary']) {
      const window = limits[slot];
      if (!window) continue;
      const { used_percent: used, window_minutes: minutes, window_duration_mins: duration, resets_at: reset } = window;
      const windowMinutes = minutes ?? duration;
      if (minutes != null && duration != null && minutes !== duration) continue;
      if (!Number.isSafeInteger(windowMinutes) || windowMinutes < 1 || windowMinutes > 5259600 ||
          !Number.isFinite(used) || used < 0 || used > 100 || !Number.isSafeInteger(reset)) continue;
      const resetsAt = reset * 1000;
      if (resetsAt <= observedAt || resetsAt - observedAt > windowMinutes * 60000) continue;
      const key = JSON.stringify([account, pool, plan, slot, windowMinutes]);
      let group = groups.get(key);
      if (!group) {
        group = { pool, plan, slot, windowMinutes, high: new Set(), exhausted: new Set() };
        groups.set(key, group);
      }
      if (used >= highUse) {
        const day = new Date(observedAt).setHours(0, 0, 0, 0);
        group.high.add(day);
        if (used === 100) group.exhausted.add(day);
      }
      if (!group.latest || observedAt > group.latest.observedAt) {
        group.latest = { observedAt, resetsAt, used };
        group.conflict = false;
      } else if (observedAt === group.latest.observedAt &&
          (group.latest.used !== used || group.latest.resetsAt !== resetsAt)) {
        // Never choose a contradictory "latest" reading by archive arrival order.
        group.conflict = true;
      }
    }
  }

  function finish() {
    const rows = [];
    for (const { pool, plan, slot, windowMinutes, high, exhausted, latest, conflict } of groups.values()) {
      if (conflict) continue;
      rows.push({
        pool, plan, slot, windowMinutes,
        observedAt: latest.observedAt, resetsAt: latest.resetsAt,
        remainingPercent: Number((100 - latest.used).toPrecision(12)),
        highDays: high.size, exhaustedDays: exhausted.size,
      });
    }
    rows.sort((a, b) => b.observedAt - a.observedAt || a.windowMinutes - b.windowMinutes ||
      a.pool.localeCompare(b.pool, 'en') || a.plan.localeCompare(b.plan, 'en') || a.slot.localeCompare(b.slot, 'en') ||
      a.resetsAt - b.resetsAt || a.remainingPercent - b.remainingPercent ||
      a.highDays - b.highDays || a.exhaustedDays - b.exhaustedDays);
    return rows.length ? { thresholdPercent: highUse, rows } : null;
  }

  return { add, finish };
}
