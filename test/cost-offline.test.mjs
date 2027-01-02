import assert from 'node:assert/strict';
import test from 'node:test';
import { spawnSync } from 'node:child_process';
import { mkdtempSync, writeFileSync, readFileSync, readdirSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { resolve } from 'node:path';
import { YearEntry } from '../public/entry.js';
import { customRows } from '../src/report.mjs';
import { pairedReports } from '../src/pair.mjs';
import { costOffline } from '../src/cost-offline.mjs';

const row = {
  timestamp: '2026-01-03T01:02:03+08:00',
  client: 'other',
  model: 'gpt-6.3-astra',
  total: 182900,
  tokens: { input: 10000, cacheRead: 170000, output: 2500, reasoning: 400 },
};
const input = [
  row,
  { ...row, model: '</script><script>boom()</script>', tokens: undefined, prompt: 'DO_NOT_COPY' },
];
const payload = (html, id) =>
  JSON.parse(html.split(`<script id="${id}" type="application/json">`)[1].split('</script>')[0]);

function run(t) {
  const dir = mkdtempSync(resolve(tmpdir(), 'two reports '));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  const file = resolve(dir, 'input.json');
  writeFileSync(file, JSON.stringify(input));
  return {
    dir,
    cli: () =>
      spawnSync(
        process.execPath,
        [resolve(import.meta.dirname, '../cli.mjs'), '--extra-only', '--extra', file, '--out', dir],
        { encoding: 'utf8' },
      ),
  };
}
test('CLI emits two absolute local links from one input and keeps costs out of the public entry', (t) => {
  const { dir, cli } = run(t);
  const result = cli();
  assert.equal(result.status, 0, result.stderr);
  const [usage, fees] = result.stdout.trim().split(/\r?\n/);
  assert.deepEqual(
    [usage, fees],
    [resolve(dir, 'token-year-2026.html'), resolve(dir, 'cost-year-2026.html')],
  );
  const html = readFileSync(fees, 'utf8');
  assert.match(html, /connect-src 'none'/);
  assert.doesNotMatch(html, /DO_NOT_COPY|<script>boom|<script src=|<link rel="stylesheet"/);
  const { cost, strings } = payload(html, 'cost-payload');
  const usageHtml = readFileSync(usage, 'utf8');
  for (const offline of [html, usageHtml]) {
    assert.doesNotMatch(offline, /rel="canonical"|application\/ld\+json|property="og:|name="twitter:|href="\/portraits"/);
  }
  const { report, costLabels } = payload(usageHtml, 'payload');
  assert.equal(cost.fxDay, '2026-12-31');
  assert.equal(report.equivalent.fxDay, cost.fxDay);
  assert.equal(report.equivalent.priceDay, cost.publishedAt.slice(0, 10));
  assert.equal(report.equivalent.version, cost.version);
  assert.equal(report.total, 365800);
  assert.equal(cost.total, report.total);
  assert.equal(cost.covered, 182900);
  assert.equal(cost.missingDetails, 182900);
  assert.equal(cost.cny, report.equivalent.cny);
  assert.ok(Math.abs(cost.cny - 1.7684832) < 1e-9);
  assert.equal(Object.keys(strings).length, 39);
  for (const [code, d] of Object.entries(strings)) {
    assert.deepEqual(Object.keys(d), Object.keys(strings.en), code);
    assert.ok(Object.values(d).every((value) => typeof value === 'string' && value.trim()));
    assert.equal(costLabels[code].title, d.title);
  }
  const entry = JSON.parse(readFileSync(resolve(dir, 'token-year-2026.entry.json'), 'utf8'));
  assert.equal(entry.total, report.total);
  assert.doesNotMatch(JSON.stringify(entry), /cny|cost|agentrates|boom|prompt|amount/i);
  assert.deepEqual(JSON.parse(readFileSync(resolve(dir, 'token-year-2026.json'), 'utf8')), report);
});
test('an existing cost report alone prevents any new writes', (t) => {
  const { dir, cli } = run(t);
  const file = resolve(dir, 'cost-year-2026.html');
  writeFileSync(file, 'keep');
  assert.notEqual(cli().status, 0);
  assert.equal(readFileSync(file, 'utf8'), 'keep');
  assert.deepEqual(readdirSync(dir).sort(), ['cost-year-2026.html', 'input.json']);
});
test('extra counts cannot double-count cached input or reasoning', () => {
  for (const tokens of [
    null,
    {},
    { input: row.total, cacheRead: 1 },
    { input: row.total, unknown: 0 },
    { input: -1, output: row.total + 1 },
  ]) {
    assert.throws(() => customRows(JSON.stringify([{ ...row, tokens }])));
  }
  const rows = customRows(JSON.stringify([{ ...row, tokens: undefined }]));
  const { report, cost } = pairedReports({ rows, asOf: '2026-12-31' });
  assert.equal(cost.cny, null);
  assert.equal(report.equivalent.cny, null);
  assert.equal(cost.total, report.total);
  assert.equal(report.equivalent.covered, 0);
  assert.equal(payload(costOffline(cost), 'cost-payload').cost.cny, null);
});

test('the same per-model timeline, days and costs appear in both reports without false noon timestamps', () => {
  const moments = ['2026-08-05T21:41:55', '2026-08-02T03:17:01', '2026-08-02T04:25:00'];
  const rows = moments.map((s) => {
    const time = +new Date(s);
    return {
      hour: time,
      first: time,
      last: time,
      model: row.model,
      total: 10,
      parts: {
        input: 8,
        cached: 4,
        output: 2,
        reasoning: 1,
        reasoningKnown: 2,
      },
    };
  });
  const args = { rows, errors: 2, mixedSnapshots: true, asOf: '2026-12-31' };
  const { report, cost } = pairedReports(args);
  for (const out of [report, cost]) {
    const m = out.models[0];
    assert.equal(m.total, 30);
    assert.equal(m.first, '2026-08-02');
    assert.equal(m.firstTime, '03:17');
    assert.equal(m.last, '2026-08-05');
    assert.equal(m.lastTime, '21:41');
    assert.deepEqual(m.activeDates, ['2026-08-02', '2026-08-05']);
    assert.equal(m.days, 2);
    assert.equal(out.scan.errors, 2);
    assert.equal(out.scan.mixedSnapshots, true);
  }
  assert.equal(cost.models[0].cny, report.equivalent.items[0].cny);
  assert.equal(cost.timeZone, report.timeZone);
  const daily = [
    ['2026-08-02', 'another', row.model, 10],
    ['2026-08-04', 'any', 'unknown', 20],
  ];
  const mixed = pairedReports({ ...args, daily });
  for (const out of [mixed.report, mixed.cost]) {
    const m = out.models.find((r) => r.name === row.model);
    assert.equal(m.firstTime, undefined);
    assert.equal(m.lastTime, '21:41');
    assert.equal(m.days, 2);
    assert.equal(m.total, 40);
    const other = out.models.find((r) => r.name === 'unknown');
    assert.equal(other.firstTime, undefined);
    assert.equal(other.first, other.last);
  }
  const entry = YearEntry.fromReport(report);
  assert.ok(YearEntry.parse(JSON.stringify(entry)));
  assert.doesNotMatch(JSON.stringify(entry), /activeDates|firstTime|lastTime|cost|cny|scan|timeZone/i);
});

test('the full model identity determines the timeline, even when long names share a prefix', () => {
  const prefix = 'long-model-'.repeat(10);
  const daily = [
    ['2026-01-01', 'test', prefix + 'A', 100],
    ['2026-12-31', 'test', prefix + 'B', 200],
  ];
  const { report, cost } = pairedReports({ daily, asOf: '2026-12-31' });
  for (const result of [report, cost]) {
    assert.equal(result.models.length, 2);
    assert.equal(result.models[0].name, prefix + 'B');
    assert.equal(result.models[0].first, '2026-12-31');
    assert.equal(result.models[1].last, '2026-01-01');
  }
});
