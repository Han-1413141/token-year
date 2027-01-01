import { annualCost } from './annual-cost.mjs';
import { summarize, YEAR, dayKey } from './report.mjs';

// Both documents must use the same priced subset and the same snapshot.
export function equivalentFrom(cost) {
  return {
    engine: 'AgentRates',
    priceDay: cost.publishedAt.slice(0, 10),
    version: cost.version,
    fx: cost.fx,
    fxDay: cost.fxDay,
    covered: cost.covered,
    cny: cost.cny,
    items: cost.models
      .filter((m) => m.covered)
      .map((m) => ({
        model: m.name,
        total: m.covered,
        cny: m.cny,
        source: 'agentrates',
        rate: null,
      })),
  };
}

export function pairedReports(args) {
  const asOf = args.asOf ?? dayKey(new Date());
  const cost = annualCost({ daily: args.daily, rows: args.rows, year: YEAR, asOf });
  const report = summarize({ ...args, asOf, equivalent: equivalentFrom(cost) });
  if (report.demo) cost.demo = true;
  // A plan label identifies usage, not a charge or a period of paid membership.
  if (report.plans.length) cost.plans = report.plans;
  if (report.scan) cost.scan = report.scan;
  cost.timeZone = report.timeZone;
  report.economy = cost.economy;
  if (report.activity?.taskProfile) cost.taskProfile = report.activity.taskProfile;
  if (report.activity?.execution) cost.execution = report.activity.execution;
  if (args.deliveryBoards) report.deliveryBoards = cost.deliveryBoards = args.deliveryBoards;
  if (args.outcomes) report.outcomes = cost.outcomes = args.outcomes;
  const timeline = new Map(report.models.map((m) => [m.name, m]));
  for (const row of cost.models) {
    const { first, last, firstTime, lastTime, days, activeDates } = timeline.get(row.name);
    Object.assign(row, { first, last, firstTime, lastTime, days, activeDates });
  }
  if (report.total !== cost.total) throw Error('两份报告的 Token 总量不一致，已停止写入。');
  return { report, cost };
}
