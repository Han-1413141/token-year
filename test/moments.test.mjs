import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdirSync, mkdtempSync, writeFileSync, rmSync } from 'node:fs';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import { activity } from '../src/activity.mjs';
import { scanCodex } from '../src/codex.mjs';
import { customRows, summarize } from '../src/report.mjs';
import { YearEntry } from '../public/entry.js';

const asOf = '2027-01-01';
const date = '2026-09-02';
const hour = (time) => +new Date(date + 'T' + time);

test('先去掉带自动化标记的任务和生成日以后的发言，再选最晚记录和统计凌晨天数', () => {
  const a = activity(2026, null, date);
  a.message('核对当天数据', hour('01:09'));
  a.message('Automation: 夜巡\nAutomation ID: daily-check\nAutomation memory: local', hour('04:59'));
  a.message('[scheduled_task: example]', hour('04:58'));
  a.message('尚未到来的记录', '2026-09-03T04:57');
  a.message('更早的时刻也不能增加天数', '2026-10-03T00:10');
  const x = summarize({ asOf: date, activity: a.finish() });
  assert.deepEqual(x.activity.latestMessage, { date, minute: 69, client: 'codex', afterMidnightDays: 1 });
});

test('未标明型号时不猜测小时主力，独立保留实际时刻', () => {
  const rows = [
    ['gpt-test', 40],
    ['claude-test', 35],
    ['unknown', 25],
  ].map(([model, total]) => ({ hour: hour('03:00'), last: hour('03:24'), model, total }));
  const r = summarize({ rows, asOf });
  assert.equal(r.dayDetails[date].hours[3], 100);
  assert.equal(r.dayDetails[date].hourLeaders, undefined);
  assert.deepEqual(r.latestUsage, { date, minute: 204, precise: true });
});

test('跨夜发言按 05:00 换日排序，显示实际日期，同一分钟取最近一天', () => {
  const a = activity(2026);
  for (const stamp of [
    '2026-09-01T23:59:59',
    '2026-10-02T04:59:00',
    '2026-09-02T00:00:00',
    '2026-09-02T04:59:59',
    '2026-12-31T05:00:00',
    '2027-01-01T04:59:00',
    '2025-08-12T04:59:00',
    '2026-12-30',
  ]) {
    a.message('继续检查', stamp, null, null, 'claude');
  }
  for (const msg of ['[cron:job]', '<system>注入', '# AGENTS.md', 'HEARTBEAT'])
    a.message(msg, '2026-12-31T04:59:59');
  assert.deepEqual(a.finish().latestMessage, {
    date: '2026-10-02',
    minute: 299,
    client: 'claude',
    afterMidnightDays: 2,
  });
  const b = activity(2026);
  b.message('继续', '2026-05-05T00:00:00');
  b.message('继续', '2026-07-09T23:59:00');
  assert.equal(b.finish().latestMessage.minute, 0);
  assert.equal(summarize({ activity: b.finish(), asOf: '2026-03-01' }).activity.latestMessage, null);
});
test('只用同会话同轮次且一致的 Codex 型号，模型冲突时不猜测', () => {
  const a = activity(2026),
    stamp = hour('02:57:21');
  a.message('原始提问只留本机', stamp, 'private-session', 'private-turn');
  const context = (id, model) =>
    a.event('turn_context', { turn_id: id, model }, stamp, 'private-session', false, 0);
  context('other', 'claude-demo');
  assert.equal(a.finish().latestMessage.model, undefined);
  context('private-turn', 'gpt-demo');
  const m = a.finish().latestMessage;
  assert.deepEqual(m, { date, minute: 177, model: 'gpt-demo', client: 'codex', afterMidnightDays: 1 });
  assert.doesNotMatch(JSON.stringify(m), /private|原始提问/);
  context('private-turn', 'gpt-next');
  assert.equal(a.finish().latestMessage.model, undefined);
});
test('实读 Codex 事件，忽略子线程和自动用量，关闭文本时不生成最晚发言', async (t) => {
  const home = mkdtempSync(join(tmpdir(), 'year-message-'));
  t.after(() => rmSync(home, { recursive: true, force: true }));
  const dir = join(home, 'sessions');
  mkdirSync(dir);
  const record = (type, payload, clock = '01:16') =>
    JSON.stringify({ timestamp: date + 'T' + clock + ':00', type, payload });
  writeFileSync(
    join(dir, 'main.jsonl'),
    [
      record('session_meta', { id: 'a' }),
      record('event_msg', { type: 'task_started', turn_id: 'user-turn' }),
      record('event_msg', { type: 'user_message', message: '检查这个问题' }),
      record('turn_context', { turn_id: 'user-turn', model: 'gpt-5.4' }),
      record('token_usage_record', { usage: { total_tokens: 10 }, response_id: 'resp' }, '04:58'),
    ].join('\n'),
  );
  writeFileSync(
    join(dir, 'sub.jsonl'),
    [
      record('session_meta', { id: 'b', parent_thread_id: 'a' }),
      record('event_msg', { type: 'user_message', message: '不计入' }, '04:59'),
    ].join('\n'),
  );
  for (const withText of [true, false]) {
    const a = activity(2026);
    const { rows } = await scanCodex(home, 2026, undefined, withText, undefined, a);
    const r = summarize({ rows, activity: a.finish(), asOf });
    assert.equal(r.latestUsage.minute, 298);
    assert.equal(r.latestUsage.precise, true);
    if (withText)
      assert.deepEqual(r.activity.latestMessage, {
        date,
        minute: 76,
        model: 'gpt-5.4',
        client: 'codex',
        afterMidnightDays: 1,
      });
    else assert.equal(r.activity.latestMessage, null);
  }
});
test('峰值日和其他日期的工具、模型、小时分别对账，同一模型跨工具合并', () => {
  const a = activity(2026);
  a.message('现在开始', hour('00:31'), null, null, 'dsh');
  const daily = [
    [date, 'dsh', 'deepseek-flash', 12],
    ['2026-09-03', 'claude', 'claude-demo', 26],
    ['2026-09-05', 'cli', 'other', 9],
    ['2027-01-01', 'other', 'not-this-year', 600],
  ];
  const hourly = [
    [date + ' 03', 12],
    ['2026-09-03 23', 26],
    ['2026-09-05 12', 9],
  ];
  const rows = [
    { client: 'x', model: 'gpt-5.4', hour: hour('10:00'), total: 17 },
    { client: 'y', model: 'gpt-5.4', hour: hour('10:00'), total: 7 },
    { client: 'x', model: 'other', hour: hour('10:00'), total: 2 },
    { client: 'y', model: 'other', hour: hour('03:00'), total: 1 },
  ];
  const r = summarize({ daily, hourly, rows, asOf, activity: a.finish() });
  assert.equal(r.peak, date);
  assert.deepEqual([r.streak, r.streakStart, r.streakEnd], [2, date, '2026-09-03']);
  const day = r.dayDetails[date];
  assert.deepEqual(day.models[0], { name: 'gpt-5.4', total: 24 });
  assert.deepEqual(day.clients[0], { name: 'x', total: 19 });
  assert.deepEqual(day.messageClientTop, { name: 'deepseek-flash', total: 12 });
  assert.equal(day.hours[10], 26);
  assert.deepEqual(day.hourLeaders[10], day.models[0]);
  assert.equal(day.hourLeaders[3], undefined);
  assert.equal(r.dayDetails['2027-01-01'], undefined);
  for (const [key, details] of Object.entries(r.dayDetails)) {
    for (const items of [details.models, details.clients])
      assert.equal(
        items.reduce((n, x) => n + x.total, 0),
        r.dates[key],
      );
    assert.equal(
      details.hours.reduce((n, x) => n + x),
      r.dates[key],
    );
  }
  assert.deepEqual(YearEntry.fromReport(r), {
    year: 2026,
    total: 74,
    activeDays: 3,
    model: 'Claude',
    modelTotal: 26,
  });
});
test('分时总量不符只展示日统计，不凭其他日期猜测高峰小时', () => {
  const r = summarize({ asOf, daily: [[date, 'opencode', 'm', 100]], hourly: [[date + ' 03', 1]] });
  assert.equal(r.latestUsage, null);
  assert.equal(r.dayDetails[date].hours, undefined);
  assert.equal(r.dayDetails[date].models[0].total, 100);
  assert.equal(r.warnings.length, 1);
});
test('完全覆盖时才精确到分钟，只有小时或同小时相混时回退到时段', () => {
  const input = (clock, total) => ({
    timestamp: new Date(hour(clock)).toISOString(),
    client: 'cli',
    model: 'gpt-5.4',
    total,
  });
  const rows = customRows(
    JSON.stringify([input('04:19', 90), input('23:59', 100), input('04:31', 120), input('05:00', 10)]),
  );
  assert.deepEqual(summarize({ rows, asOf }).latestUsage, { date, minute: 271, precise: true });
  rows.push({ hour: hour('04:00'), model: 'other', total: 3 });
  assert.deepEqual(summarize({ rows, asOf }).latestUsage, { date, minute: 240, precise: false });
  const daily = [['2026-07-01', 'cli', 'gpt-5.4', 9]],
    hourly = [['2026-07-01 04', 9]];
  assert.deepEqual(summarize({ daily, hourly, rows: rows.slice(0, 4), asOf }).latestUsage, {
    date,
    minute: 240,
    precise: false,
  });
});
