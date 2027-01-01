import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { zstdCompressSync } from 'node:zlib';
import { scanCodex, scanCodexQuota } from '../src/codex.mjs';
import { createQuota } from '../src/quota.mjs';

const minute = 60_000;
const start = +new Date(2025, 1, 1, 12);
const reset = start + 100 * minute;
const reading = (used, at = reset, window = 300) => ({
  used_percent: used, window_minutes: window, resets_at: at / 1000,
});
const event = (at, primary, fields) => ({
  type: 'event_msg',
  timestamp: new Date(at).toISOString(),
  payload: {
    type: 'token_count', info: null,
    rate_limits: { limit_id: 'codex', plan_type: 'pro', primary, ...fields },
  },
});
function report(events, now = +new Date(2027, 0, 1)) {
  const quota = createQuota(2025, now);
  for (const e of events) quota.add(e);
  return quota.finish();
}

test('同一天重置时间不同只计一天，耗尽是高用量的子集，最后快照独立于峰值和文件顺序', () => {
  const next = reset + 300 * minute;
  const weekly = reading(89.5, start + 7 * 1440 * minute, 10080);
  const observations = [
    event(start, reading(90), { secondary: weekly }),
    event(start + minute, reading(100)),
    event(start + 2 * minute, reading(100)),
    event(reset + minute, reading(99.9, next)),
  ];
  const expected = { thresholdPercent: 90, rows: [
    { pool: 'Codex', plan: 'pro', slot: 'primary', windowMinutes: 300, observedAt: reset + minute,
      resetsAt: next, remainingPercent: 0.1, highDays: 1, exhaustedDays: 1 },
    { pool: 'Codex', plan: 'pro', slot: 'secondary', windowMinutes: 10080, observedAt: start,
      resetsAt: start + 7 * 1440 * minute, remainingPercent: 10.5, highDays: 0, exhaustedDays: 0 },
  ] };
  assert.deepEqual(report(observations), expected);
  assert.deepEqual(report([...observations.reverse(), ...observations]), expected);
});

test('七天窗跨本地午夜按实际看到的日期计，秒级漂移不重复，Pro Max 两个拼写归一', () => {
  const midnight = +new Date(2025, 1, 2);
  const end = midnight + 60 * minute;
  const events = [
    event(midnight - 1, null, { plan_type: 'promax', secondary: reading(90, end, 10080) }),
    event(midnight, null, { plan_type: 'pro_max', secondary: reading(100, end, 10080) }),
    event(midnight + minute, null, { plan_type: 'promax', secondary: reading(100, end + 1000, 10080) }),
  ];
  const { rows } = report(events);
  assert.equal(rows.length, 1);
  assert.equal(rows[0].plan, 'Pro Max');
  assert.equal(rows[0].highDays, 2);
  assert.equal(rows[0].exhaustedDays, 1);
  assert.equal(rows[0].resetsAt, end + 1000);
});

test('按本地年度和观测时间截断，保留跨年重置的历史快照，不带入次年凌晨', () => {
  const first = +new Date(2025, 0, 1);
  const end = +new Date(2026, 0, 1);
  const rows = [
    event(first - 1, reading(100, first + minute)),
    event(first, reading(90, first + 2 * minute)),
    event(end - 1, reading(10, end + minute)),
    event(end, reading(100, end + minute)),
  ];
  const actual = report(rows).rows[0];
  assert.equal(actual.observedAt, end - 1);
  assert.equal(actual.resetsAt, end + minute);
  assert.equal(actual.highDays, 1);
  assert.equal(actual.exhaustedDays, 0);
  assert.equal(actual.remainingPercent, 90);
  assert.equal(report(rows, first).rows[0].observedAt, first);
  assert.equal(report(rows, first - 1), null);
});

test('没有窗口、发生时间或重置证据时留空，忽略不合法字段和非计量事件', () => {
  const valid = event(start, reading(50));
  const malformed = [
    ...[NaN, Infinity, null, false, '100', -1, 100.01].map(x => event(start, reading(x))),
    ...[0, -2, 2.3, '300', null, 9e9].map(x => event(start, reading(25, reset, x))),
    ...[null, 0, start, start + minute / 7, reset * 1000, start + 301 * minute].map(x =>
      event(start, reading(75, x))),
    event(start, { ...reading(50), window_duration_mins: 60 }),
    event(start, { used_percent: 90 }),
    event(start, undefined),
    ...['2025-02-30T12:00:00Z', '2025-02-01', '2025-02-01T12:00:00+25:00', null, start].map(timestamp =>
      ({ ...valid, timestamp })),
    { ...valid, type: 'response_item' },
    { ...valid, payload: { ...valid.payload, type: 'user_message' } },
    { ...valid, payload: { type: 'token_count', info: { rate_limits: valid.payload.rate_limits } } },
  ];
  assert.equal(report(malformed), null);
  const only = report([event(start, reading(-20), { secondary: {
    window_duration_mins: 1440, used_percent: 0, resets_at: reset / 1000,
  } })]).rows[0];
  assert.equal(only.windowMinutes, 1440);
  assert.equal(only.remainingPercent, 100);
  assert.equal(only.slot, 'secondary');
});

test('只显示明确的公共池和套餐，区分时长、槽位及明确账号，不输出标识符或信用余额', () => {
  const ordinary = event(start, reading(100), {
    credits: { balance: 'private-balance' }, secondary: reading(10),
  });
  ordinary.payload.model = 'gpt-5.4';
  const rows = [
    ordinary,
    event(start + minute, reading(99), { limit_id: 'gpt-5.4' }),
    event(start + minute, reading(10), { limit_id: null, limit_name: 'GPT-5.3-Codex-Spark' }),
    event(start + minute, reading(98), { limit_id: null, plan_type: null }),
    event(start + minute, reading(14), { account_id: 'private-account-A' }),
    event(start + minute, reading(15), { account_id: 'private-account-B' }),
    event(start + minute, reading(16), { plan_type: 'Plus' }),
    event(start, reading(17, reset, 120)),
  ];
  const result = report(rows);
  assert.deepEqual(report(rows.reverse()), result);
  assert.equal(result.rows.length, 9);
  assert.doesNotMatch(JSON.stringify(result), /private|balance|account|credits/);
  assert.equal(result.rows.filter(r => r.highDays === 1).length, 3);
  assert.equal(result.rows.find(r => r.pool === 'gpt-5.4').remainingPercent, 1);
  assert.equal(result.rows.find(r => r.pool === 'gpt-5.3-codex-spark').remainingPercent, 90);
  assert.equal(result.rows.find(r => r.exhaustedDays === 1).pool, 'Codex');
  assert.equal(result.rows.find(r => r.pool === '未标明').plan, '');
  assert.equal(report([
    { limit_id: 'private-route' }, { limit_name: '<script>' }, { plan_type: 'custom plan' },
    { account_id: 'me@example.invalid' }, { limit_name: 'gpt-5.4', limit_id: 'gpt-5.5' },
  ].map(fields => event(start, reading(95), fields))), null);
});

test('同一池最后一个时间点有冲突时，不按文件先后挑选百分比', () => {
  const conflict = [event(start, reading(100)), event(start, reading(5))];
  assert.equal(report(conflict), null);
  assert.equal(report(conflict.reverse()), null);
});

test('只读重放与流式年报一致，归档和额度刷新不重复计量，忽略对话与伪造信息', async t => {
  const dir = mkdtempSync(join(tmpdir(), 'quota-'));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  const usage = {
    type: 'token_usage_record', timestamp: new Date(start).toISOString(),
    payload: { usage: { total_tokens: 13 }, model: 'gpt-5.2', response_id: 'private-id',
      rate_limits: { limit_id: 'codex', primary: reading(90), plan_type: 'pro' } },
  };
  const refresh = event(start + minute, reading(100));
  const fake = event(start + 2 * minute, reading(12));
  const text = { ...fake, payload: { type: 'user_message', message: JSON.stringify(fake) } };
  const lines = entries => Buffer.from(entries.map(e => JSON.stringify(e)).join('\n'));
  for (const path of ['sessions', 'archived_sessions']) mkdirSync(join(dir, path));
  writeFileSync(join(dir, 'sessions', 'a.jsonl'), lines([usage, text]));
  writeFileSync(join(dir, 'archived_sessions', 'b.jsonl.zstd'), zstdCompressSync(lines([usage, refresh])));
  const all = await scanCodex(dir, 2025, undefined, false);
  const replay = await scanCodexQuota(dir, 2025);
  assert.equal(all.events, 1);
  assert.equal(all.rows[0].total, 13);
  assert.equal(all.quota.rows[0].remainingPercent, 0);
  assert.equal(all.quota.rows[0].highDays, 1);
  assert.deepEqual(replay, { quota: all.quota, files: 2, errors: 0, invalid: 0 });
  assert.doesNotMatch(JSON.stringify(replay), /private|message|response_id|token_count/);
});
