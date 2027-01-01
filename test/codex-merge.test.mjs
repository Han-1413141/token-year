import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import { zstdCompressSync } from 'node:zlib';
import { activity } from '../src/activity.mjs';
import { scanCodex } from '../src/codex.mjs';

function fixture(t, current, archived) {
  const home = mkdtempSync(join(tmpdir(), 'year-merge-'));
  t.after(() => rmSync(home, { recursive: true, force: true }));
  for (const [folder, entries] of [['sessions', current], ['archived_sessions', archived]]) {
    if (!entries) continue;
    mkdirSync(join(home, folder));
    const bytes = Buffer.from(entries.map((item) => JSON.stringify(item)).join('\n'));
    const compressed = folder === 'archived_sessions';
    writeFileSync(join(home, folder, compressed ? 'copy.jsonl.zst' : 'main.jsonl'),
      compressed ? zstdCompressSync(bytes) : bytes);
  }
  return home;
}

const stamp = '2026-03-01T12:00:00';
const later = '2026-05-02T12:00:00';
const row = (type, payload, timestamp = stamp) => ({ type, payload, timestamp });
const session = (id) => row('session_meta', { id, session_id: 'shared' });
const event = (time, message, turn_id, source) =>
  row('event_msg', { type: 'user_message', message, turn_id, source }, '2026-06-01T' + time);
const item = (time, text, turn_id, source) =>
  row('response_item', { role: 'user', content: [{ type: 'input_text', text, source }], turn_id },
    '2026-06-01T' + time);

test('同线程归档和当前副本先汇合来源，再计入本人首问、手记、字频或定时任务', async (t) => {
  const primary = [
    session('main'),
    event('00:01:00', '修改论文', 'a'),
    event('01:05:00', '修复网页', 'b'),
    event('04:59:00', '生成报告', 'c'),
    item('04:59:01', '生成报告', 'c'),
  ];
  const copy = [
    session('main'),
    item('00:01:01', '修改论文', 'a', 'agent'),
    item('01:05:01', '修复网页', 'b'),
    event('04:59:00', '生成报告', 'c', 'scheduled'),
  ];
  for (const pair of [[primary, copy], [copy, primary]]) {
    const home = fixture(t, ...pair);
    const first = new Map();
    const stats = activity(2026, first);
    const result = await scanCodex(home, 2026, undefined, true, undefined, stats);
    const report = stats.finish();
    assert.equal(result.errors + result.invalid, 0);
    assert.deepEqual(result.chars, { 修: 1, 复: 1, 网: 1, 页: 1 });
    assert.equal(report.inputs, 1);
    assert.equal(report.latestMessage.minute, 65);
    assert.equal(report.background.minute, 299);
    assert.equal(report.background.kind, 'schedule');
    assert.equal(report.journals[0].userTurns, 1);
    assert.deepEqual(first.get('main'), ['修复网页', false]);
    assert.match(report.storyHints.latest.summary, /网站|网页|修复/);
    assert.deepEqual((await scanCodex(home, 2026, undefined, false)).chars, {});
  }
});

test('同秒同文的不同线程各算一次，缺少回合编号时跨文件镜像只成对匹配', async (t) => {
  const home = fixture(t,
    [session('a'), event('02:30:00', '继续'), event('02:30:02', '继续'), event('02:31:00', '好')],
    [session('a'), item('02:30:02', '继续', undefined, 'scheduled')]);
  writeFileSync(join(home, 'sessions', 'other.jsonl'),
    [session('b'), event('02:31:00', '好')].map((r) => JSON.stringify(r)).join('\n'));
  const stats = activity(2026);
  const scan = await scanCodex(home, 2026, undefined, true, undefined, stats);
  const report = stats.finish();
  assert.deepEqual(scan.chars, { 继: 1, 续: 1, 好: 2 });
  assert.equal(report.inputs, 3);
  assert.equal(report.codex.taskCount, 2);
  assert.equal(report.background.kind, 'schedule');
});

const usage = {
  total_tokens: 3100, input_tokens: 2800, cached_input_tokens: 700,
  output_tokens: 300, reasoning_output_tokens: 200,
};
const record = (id, time = stamp, plan, tokens = usage) =>
  row('token_usage_record', { response_id: id, model: 'gpt-5.2', usage: tokens,
    rate_limits: { plan_type: plan } }, time);
const quota = (time, plan, last = null, total = last?.total_tokens) =>
  row('event_msg', {
    type: 'token_count',
    info: last ? { total_token_usage: { total_tokens: total }, last_token_usage: last } : null,
    rate_limits: { plan_type: plan },
  }, time);
const parts = { input: 2800, cached: 700, output: 300, reasoning: 200, reasoningKnown: 300 };

test('限额刷新不能回写历史响应，保留真实用量快照和可核对的分项', async (t) => {
  const home = fixture(t, [record('a'), quota(stamp, 'Plus', usage), quota(later, 'pro')]);
  const scan = await scanCodex(home, 2026);
  assert.equal(scan.events, 1);
  assert.equal(scan.rows[0].plan, 'plus');
  assert.equal(scan.rows[0].total, 3100);
  assert.deepEqual(scan.rows[0].parts, parts);
});

test('归档快照可补同线程同量的响应，副本不重复计量，缺分项的副本不降低覆盖率', async (t) => {
  const modern = [session('s'), record('a')];
  const snapshots = [session('s'), quota('2026-03-01T12:00:01', 'plus', usage), quota(later, 'pro')];
  const copied = [session('s'), record('a', stamp, undefined, { total_tokens: 3100 }), ...snapshots.slice(1)];
  for (const pair of [[modern, snapshots], [snapshots, modern], [modern, copied], [copied, modern]]) {
    const result = await scanCodex(fixture(t, ...pair), 2026);
    assert.equal(result.events, 1);
    assert.equal(result.rows[0].total, 3100);
    assert.deepEqual(result.rows[0].parts, parts);
    assert.equal(result.rows[0].plan, 'plus');
  }
});

test('刷新只给紧随其后的响应提供线索，跨月、用量不符和无依据的历史响应留空', async (t) => {
  const home = fixture(t, [
    session('s'), record('a'), quota(stamp, 'pro', { total_tokens: 8 }),
    quota(later, 'plus'), record('b', '2026-05-02T12:00:01'),
    record('c', '2026-06-02T12:00:01'), record('d', '2026-07-02T12:00:00', 'team'),
  ]);
  const result = await scanCodex(home, 2026);
  assert.deepEqual(result.rows.sort((a, b) => a.hour - b.hour).map((r) => r.plan), ['', 'plus', '', 'team']);
});

test('冲突套餐留空，旧版快照的重复刷新不重复计量也不回填历史', async (t) => {
  const copy = (tier) => [session('s'), record('a'), quota(stamp, tier, usage)];
  const mixed = await scanCodex(fixture(t, copy('pro'), copy('plus')), 2026);
  assert.equal(mixed.events, 1);
  assert.equal(mixed.rows[0].plan, '');
  const old = [session('s'), quota(stamp, 'plus', usage), quota(later, 'pro', usage)];
  const legacy = await scanCodex(fixture(t, old, old), 2026);
  assert.equal(legacy.events, 1);
  assert.equal(legacy.rows[0].plan, 'plus');
  assert.deepEqual(legacy.rows[0].parts, parts);
});

test('仅有旧快照时也能使用紧邻的前置限额信息，不能跨月沿用', async (t) => {
  const home = fixture(t, [session('legacy'), quota(stamp, 'pro'),
    quota('2026-03-01T12:00:01', undefined, usage), quota(later, undefined, usage, 6200)]);
  const scan = await scanCodex(home, 2026);
  assert.equal(scan.events, 2);
  assert.deepEqual(scan.rows.map((r) => r.plan), ['pro', '']);
});

test('大段输入超过缓存后按需重读压缩归档，字频、首问和用量仍只统计一次', async (t) => {
  const block = 'x'.repeat(1024 * 1024);
  const rows = Array.from({ length: 17 }, (_, i) =>
    event('01:00:' + String(i).padStart(2, '0'), block + '甲', 't' + i));
  const home = fixture(t, undefined, [session('s'), ...rows, record('r')]);
  const first = new Map();
  const stats = activity(2026, first);
  const scan = await scanCodex(home, 2026, undefined, true, undefined, stats);
  assert.equal(scan.errors + scan.invalid, 0);
  assert.equal(scan.events, 1);
  assert.deepEqual(scan.chars, { 甲: 17 });
  assert.deepEqual(first.get('s'), [block.slice(0, 8192), true]);
  assert.equal(stats.finish().inputs, 17);
});

test('同一时刻的副本可补充缺失套餐，跨月续写同一累计值不能回写历史', async (t) => {
  const march = [session('s'), quota(stamp, undefined, usage)];
  const may = [session('s'), quota(stamp, 'plus', usage), quota(later, 'pro', usage)];
  for (const pair of [[march, may], [may, march]]) {
    const scan = await scanCodex(fixture(t, ...pair), 2026);
    assert.equal(scan.events, 1);
    assert.equal(scan.rows[0].first, +new Date(stamp));
    assert.equal(scan.rows[0].plan, 'plus');
    assert.deepEqual(scan.rows[0].parts, parts);
  }
});

test('恢复会话时保留最早快照的模型、分项和套餐，缺失分项也不借用其他月份的记录', async (t) => {
  const changed = { ...usage, input_tokens: 2500, output_tokens: 600, cached_input_tokens: 0 };
  const may = [session('s'), row('turn_context', { model: 'gpt-5.4', turn_id: 'b' }, later),
    quota(later, 'pro', changed)];
  for (const tokens of [usage, { total_tokens: 3100 }]) {
    const march = [session('s'), row('turn_context', { model: 'gpt-5.2', turn_id: 'a' }),
      quota(stamp, undefined, tokens)];
    for (const pair of [[march, may], [may, march]]) {
      const scan = await scanCodex(fixture(t, ...pair), 2026);
      assert.equal(scan.errors + scan.invalid, 0);
      assert.equal(scan.events, 1);
      assert.equal(scan.rows[0].first, +new Date(stamp));
      assert.equal(scan.rows[0].model, 'gpt-5.2');
      assert.equal(scan.rows[0].plan, '');
      assert.deepEqual(scan.rows[0].parts, tokens === usage ? parts : undefined);
    }
  }
});

test('1 至 5 秒内累计值不变的限额刷新只供下一次用量参考，不回填旧快照和逐响应记录', async (t) => {
  for (const delay of [1, 5]) {
    const refresh = quota('2026-03-01T12:00:0' + delay, 'pro', usage);
    const next = quota('2026-03-01T12:00:06', undefined, usage, 6200);
    const initial = [session('s'), quota(stamp, undefined, usage)];
    const copy = [session('s'), refresh];
    const old = await scanCodex(fixture(t, [...initial, refresh, next]), 2026);
    assert.equal(old.events, 2);
    assert.deepEqual(old.rows.map((r) => r.plan), ['', 'pro']);
    for (const prefix of [initial, [session('s'), record('r'), initial[1]]]) {
      for (const pair of [[prefix, copy], [copy, prefix]]) {
        const scan = await scanCodex(fixture(t, ...pair), 2026);
        assert.equal(scan.events, 1);
        assert.equal(scan.rows[0].plan, '');
      }
    }
  }
});

test('回合自动化标记跨文件生效，换行差异不拆分镜像，也不影响后续本人发言', async (t) => {
  const primary = [session('s'), event('04:31:00', '定时甲', 'a'), event('04:32:00', '定时乙', 'b'),
    event('04:33:00', '定时\r\n丙', 'c'), event('04:34:00', '亲自\r\n提问', 'd')];
  const copy = [session('s'),
    row('event_msg', { type: 'turn_started', turn_id: 'a', automation_id: 'daily' }),
    row('turn_context', { turn_id: 'b', source: 'scheduled' }),
    item('04:33:01', '定时\n丙', 'c', 'scheduled'), item('04:34:01', '亲自\n提问', 'd')];
  for (const pair of [[primary, copy], [copy, primary]]) {
    const first = new Map();
    const stats = activity(2026, first);
    const scan = await scanCodex(fixture(t, ...pair), 2026, undefined, true, undefined, stats);
    const report = stats.finish();
    assert.equal(scan.errors + scan.invalid, 0);
    assert.deepEqual(scan.chars, { 亲: 1, 自: 1, 提: 1, 问: 1 });
    assert.equal(report.inputs, 1);
    assert.equal(report.codex.userTurns, 1);
    assert.equal(report.latestMessage.minute, 274);
    assert.equal(report.background.kind, 'schedule');
    assert.equal(report.background.minute, 273);
    assert.deepEqual(first.get('s'), ['亲自\r\n提问', false]);
  }
});

test('无回合编号时定时来源只在当前回合生效，完成、终止或新回合之后恢复本人统计', async (t) => {
  const rows = [session('s'),
    row('event_msg', { type: 'turn_started', source: 'scheduled' }),
    row('turn_context', { turn_id: 'a' }), event('01:01:00', '甲'),
    row('event_msg', { type: 'turn_complete' }), event('01:01:01', '乙'),
    row('turn_context', { automation_id: 'cron' }), event('01:02:00', '丙'),
    row('event_msg', { type: 'turn_aborted' }), event('01:02:01', '丁'),
    row('event_msg', { type: 'task_started', automation_id: 'cron' }), event('01:03:00', '戊'),
    row('event_msg', { type: 'task_started' }), event('01:03:01', '己'),
    row('turn_context', { source: 'scheduled' }), event('01:04:00', '庚'),
    row('turn_context', {}), event('01:04:01', '辛')];
  const scan = await scanCodex(fixture(t, rows), 2026);
  assert.deepEqual(scan.chars, { 乙: 1, 丁: 1, 己: 1, 辛: 1 });
});

test('次年恢复同一线程的旧累计快照不计入当年或回填套餐', async (t) => {
  const old = [session('reopen'), quota('2025-12-31T23:58:00', 'pro', usage)];
  const resumed = [session('reopen'), quota('2026-01-01T00:05:00', 'plus', usage),
    quota('2026-01-01T00:08:00', 'team', usage, 6200)];
  for (const pair of [[old, resumed], [resumed, old]]) {
    const result = await scanCodex(fixture(t, ...pair), 2026);
    assert.equal(result.events, 1);
    assert.equal(result.rows[0].plan, 'team');
    assert.equal(result.rows[0].total, 3100);
  }
});
