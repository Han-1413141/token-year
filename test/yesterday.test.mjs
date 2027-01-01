import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';
import { customRows, summarize } from '../src/report.mjs';

const app = readFileSync(new URL('../public/app.js', import.meta.url), 'utf8');
const view = app.slice(app.indexOf('  function heat()'), app.indexOf('  function row(c, i)'));
function render(data, mode = 'day') {
  const html = runInNewContext(view + '\nheat()', {
    data, mode, L: zh => zh, intro: () => '', md: String, esc: String, two: String,
    unitFor: () => 1, quantity: String, pct: (n, total) => (100 * n / total) + '%',
    window: { YearLocale: { msg: () => '' } },
    sum: values => values.reduce((a, b) => a + b, 0),
  });
  if (!html.includes('id="chart"')) runInNewContext(view + '\nsetupHeat()', { mode, $: () => null });
  return html;
}

const baseline = ['2026-05-06', 'tool', 'model', 11];
function recap(date, asOf, hours, rows = []) {
  return summarize({
    asOf, rows,
    daily: [baseline, [date, 'tool', 'model', 90]],
    hourly: [['2026-05-06 10', 11], ...hours.map(([h, n]) => [date + ' ' + h, n])],
  });
}

for (const [date, asOf, annual] of [
  ['2026-12-31', '2027-01-01', 101],
  ['2027-01-01', '2027-01-02', 11],
]) {
  test(date + ' 缺少分时或合计不符时保留昨日总量，不把分时算作高峰或夜间活动', () => {
    for (const hours of [[], [['15', 3]], [['03', 91]]]) {
      const r = recap(date, asOf, hours);
      assert.equal(r.total, annual);
      assert.equal(r.yesterdayTotal, 90);
      assert.equal(r.scan.mismatchDays, 1);
      assert.equal(r.dayDetails[date]?.hours, undefined);
      assert.equal(r.nights, 0);
      assert.equal(r.clock.reduce((a, b) => a + b), 11);
      const html = render(r);
      assert.match(html, /<b>90<\/b>/);
      assert.match(html, hours.length ? /分时记录与日汇总不一致/ : /缺少小时记录/);
      assert.doesNotMatch(html, /高峰|没有找到|id="chart"|id="detail"/);
      assert.match(render(r, 'year'), /id="chart" class="year"/);
    }
  });
  test(date + ' 分时一致时合并逐条用量，并按本地日期计算高峰和跨夜夜晚', () => {
    const rows = [{ hour: +new Date(date + 'T15:10'), total: 10, model: 'm' }];
    const r = recap(date, asOf, [['03', 30], ['15', 60]], rows);
    assert.equal(r.total, annual === 11 ? 11 : 111);
    assert.equal(r.yesterdayTotal, 100);
    assert.equal(r.nights, 1);
    assert.deepEqual(r.warnings, []);
    assert.match(render(r), /高峰.*15:00.*70%/);
    assert.match(render(r), /id="chart" class="hours"/);
    delete r.yesterdayTotal;
    assert.match(render(r), /高峰.*15:00.*70%/);
  });
}

test('分时冲突不影响独立记录的夜间活动，也不把部分用量当作全天', () => {
  const rows = [{ hour: +new Date('2026-12-31T22:10'), total: 10, model: 'm' }];
  const r = recap('2026-12-31', '2027-01-01', [['03', 3]], rows);
  assert.equal(r.yesterdayTotal, 100);
  assert.equal(r.nights, 1);
  assert.equal(r.clock[22], 10);
  assert.equal(r.clock[3], 0);
  assert.doesNotMatch(render(r), /高峰/);
  delete r.yesterdayTotal;
  assert.match(render(r), /<b>100<\/b>/);
  assert.doesNotMatch(render(r), /高峰/);
});

test('全天无记录与缺日汇总分开说明', () => {
  const input = { asOf: '2027-01-02', daily: [baseline], hourly: [['2026-05-06 10', 11]] };
  const empty = summarize(input);
  assert.equal(empty.yesterdayTotal, 0);
  assert.deepEqual(empty.warnings, []);
  assert.match(render(empty), /昨天没有找到用量记录/);
  input.hourly.push(['2027-01-01 14', 156]);
  const partial = summarize(input);
  assert.equal(partial.yesterdayTotal, null);
  assert.equal(partial.hours[14], 156);
  assert.match(render(partial), /分时记录与日汇总不一致/);
  assert.doesNotMatch(render(partial), /高峰|没有找到|<b>156|id="chart"/);
});

const custom = timestamp => customRows(JSON.stringify([{ timestamp, model: 'm', client: 'tool', total: 1 }]));
test('--extra 在时区转换前校验日历日期、时间和偏移', () => {
  for (const timestamp of [
    '2026-02-30T18:00:00+08:00', '2026-02-29T23:30Z', '2026-04-31T09:00-04:00',
    '2026-01-01T24:00:00Z', '2026-01-01T23:60Z', '2026-01-01T23:59:60Z',
    '2026-01-01T18:00:00', '2026-01-01Z', '2026-01-01T18:00+14:01', '2026-01-01T18:00-05:60',
  ]) assert.throws(() => custom(timestamp), /时间/, timestamp);
  for (const timestamp of [
    '2024-02-29T23:59:59.123456Z', '2026-12-31T23:59:59-05:00', '2027-01-01T00:01+14:00',
    '2026-03-08T02:30:00+05:45', '2026-01-01 18:00:00+08:00', '2026-12-31T11:30Z',
  ]) assert.equal(custom(timestamp)[0].hour, Date.parse(timestamp), timestamp);
});
