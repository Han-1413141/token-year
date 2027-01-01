import { qualitySeries } from './outcomes.mjs';

const minTasks = 10;
const priority = ['watch', 'observed', 'small', 'synthetic'];

function rates({ month, tasks, accepted, retried }) {
  return { month, tasks, accepted, retried, acceptanceRate: accepted / tasks, retryRate: retried / tasks };
}

// Wilson score bounds stay meaningful for both all-pass and no-pass samples.
function wilson({ tasks: n, acceptanceRate: p }) {
  const z = 1.959963984540054; // two-sided 95%
  const center = p + z * z / (2 * n);
  const margin = z * Math.sqrt((p * (1 - p) + z * z / (4 * n)) / n);
  const scale = 1 + z * z / n;
  return { lower: (center - margin) / scale, upper: (center + margin) / scale };
}

function classify(before, after) {
  if (Math.min(before.tasks, after.tasks) < minTasks) return 'small';
  // Compare the 10 percentage point threshold exactly. Retries are descriptive
  // and can never trigger an alert, even when the retry rate goes to 100%.
  const n = BigInt(before.tasks), m = BigInt(after.tasks);
  const drop = BigInt(before.accepted) * m - BigInt(after.accepted) * n;
  return 10n * drop >= n * m && wilson(before).lower > wilson(after).upper ? 'watch' : 'observed';
}

// Accept only the validated, in-memory output of parseOutcomes. V1 reports
// lack the hidden matching conditions. A watch is a prompt to inspect the
// assessments, never a causal claim about the provider or model.
export function qualityTrend(outcomes) {
  const synthetic = outcomes?.synthetic === true;
  const rows = [];
  for (const { model, harness, kind, months } of qualitySeries(outcomes)) {
    const windows = [...months.values()].filter(w => w.tasks > 0)
      .sort((a, b) => a.month.localeCompare(b.month));
    if (windows.length < 2) continue;
    const [before, after] = windows.slice(-2).map(rates);
    const status = synthetic ? 'synthetic' : classify(before, after);
    rows.push({ model, harness, kind, before, after, status });
  }
  rows.sort((a, b) => priority.indexOf(a.status) - priority.indexOf(b.status) ||
    b.after.month.localeCompare(a.after.month) || b.after.tasks - a.after.tasks ||
    a.model.localeCompare(b.model, 'en'));
  const status = rows[0]?.status ?? (outcomes ? 'unmatched' : 'missing');
  return { status, synthetic, minTasks, rows };
}
