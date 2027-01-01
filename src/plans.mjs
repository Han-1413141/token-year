// Look only at subscription metadata attached to the measured usage. Provider
// names, a live account, model service tiers and "plan" mode don't identify it.
export function planName(value) {
  if (typeof value !== 'string') return '';
  const name = value.trim().toLowerCase();
  if (!/^[\p{L}][\p{L}\p{N}+ _.-]{0,31}$/u.test(name)) return '';
  if (/^(unknown|none|null|undefined|n\/a|default|plan|task|fast|normal|auto|api|api[_ -]key|unspecified)$/.test(name)) return '';
  return name;
}

export function subscriptionPlan(...sources) {
  const labels = new Set();
  for (const row of sources) {
    if (!row || typeof row !== 'object') continue;
    for (const value of [
      row.subscriptionPlan, row.subscription_plan, row.subscriptionType, row.subscription_type,
      row.planType, row.plan_type, row.subscription?.plan, row.subscription?.planType,
      row.subscription?.plan_type, row.subscription?.tier, row.rate_limits?.plan_type,
    ]) {
      const name = planName(value);
      if (name) labels.add(name);
    }
  }
  return labels.size === 1 ? [...labels][0] : '';
}

// Some graph exports omit the subscription label. Reconcile the original
// assistant usage with one matching daily row before adding any label.
export function attachPlans(daily, observations) {
  if (!daily || !observations?.length) return;
  const key = (date, client, model) => JSON.stringify([date, client, model.toLowerCase()]);
  const groups = new Map();
  for (const { date, client, model, tier, total, stamp } of observations) {
    const id = key(date, client, model);
    const group = groups.get(id) || { total: 0, tiers: new Map(), matches: 0 };
    group.total += total;
    const part = group.tiers.get(tier) || { tier, total: 0, first: stamp, last: stamp };
    part.total += total;
    if (stamp < part.first) part.first = stamp;
    if (stamp > part.last) part.last = stamp;
    group.tiers.set(tier, part);
    groups.set(id, group);
  }
  for (const [date, client, model, total, meta] of daily) {
    if (!model || !total) continue;
    const group = groups.get(key(date, client, model));
    if (!group) continue;
    group.matches++;
    if (meta && group.total === total && !subscriptionPlan(meta)) group.meta = meta;
  }
  for (const { tiers, matches, meta } of groups.values()) {
    if (matches === 1 && meta) meta.planParts = [...tiers.values()];
  }
}
