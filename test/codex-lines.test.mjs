import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import { zstdCompressSync } from 'node:zlib';
import { scanCodex, scanCodexQuota } from '../src/codex.mjs';

const timestamp = '2025-06-01T12:00:00';
const usage = { total_tokens: 13, input_tokens: 9, cached_input_tokens: 3, output_tokens: 4 };
const primary = { used_percent: 91, window_minutes: 300, resets_at: +new Date(timestamp) / 1000 + 60 };
const rate_limits = { plan_type: 'pro', primary };
const record = (id) => ({
  type: 'token_usage_record', timestamp,
  payload: { usage, model: 'gpt-5.2', response_id: id, rate_limits },
});

async function check(t, rows, compressed, count, invalid = 0) {
  const root = mkdtempSync(join(tmpdir(), 'year-lines-'));
  t.after(() => rmSync(root, { recursive: true, force: true }));
  mkdirSync(join(root, 'sessions'));
  const data = Buffer.from(rows.map(row => typeof row === 'string' ? row : JSON.stringify(row)).join('\r\n'));
  writeFileSync(join(root, 'sessions', compressed ? 'a.jsonl.zst' : 'a.jsonl'),
    compressed ? zstdCompressSync(data) : data);
  const all = await scanCodex(root, 2025);
  assert.equal(all.errors, 0);
  assert.equal(all.invalid, invalid);
  assert.equal(all.events, count);
  assert.equal(all.rows.length, 1);
  assert.equal(all.rows[0].total, count * 13);
  assert.equal(all.rows[0].parts.cached, count * 3);
  assert.equal(all.rows[0].plan, 'pro');
  assert.equal(all.quota.rows[0].remainingPercent, 9);
  assert.deepEqual(all.chars, {});
  const replay = await scanCodexQuota(root, 2025);
  assert.deepEqual(replay, { quota: all.quota, files: 1, errors: 0, invalid });
  assert.doesNotMatch(JSON.stringify(all), /private|response_id|metadata/);
}

test('逐响应记录的 type 可位于 512 字节之后或下一块，行尾无换行也计入', async t => {
  await check(t, [
    { metadata: '甲'.repeat(200), ...record('private-1') },
    { metadata: 'x'.repeat(600000), ...record('private-2') },
  ], false, 2);
});

test('超长旧快照的 type 可放在 info 之后，额度重放和年报一致', async t => {
  const info = { metadata: 'x'.repeat(5 * 1024 * 1024), total_token_usage: usage, last_token_usage: usage };
  await check(t, [{ type: 'event_msg', timestamp,
    payload: { info, rate_limits, type: 'token_count' },
  }], true, 1);
});

test('超长行仅采集真实结构化用量，跳过工具文本中的伪记录并继续读下一行', async t => {
  const metadata = { junk: 'x'.repeat(5 * 1024 * 1024) + '"},\\', nested: record('private-fake') };
  const first = record('private-a');
  await check(t, [
    { ...first, payload: { ...first.payload, metadata } },
    { type: 'response_item', timestamp, payload: { type: 'function_call_output', output: metadata } },
    { metadata: 'x'.repeat(600), type: 'event_msg', timestamp,
      payload: { type: 'user_message', message: '私密', nested: record('private-fake') } },
    record('private-b'),
    { metadata, ...record('private-c') },
  ], true, 3);
});

test('长行缺值、错误转义或截断均记为异常，不计入用量和额度', async t => {
  const prefix = JSON.stringify({ ...record('private-bad'), padding: 'x'.repeat(5 * 1024 * 1024) })
    .slice(0, -1) + ',"metadata":';
  await check(t, [prefix + '}', prefix + '"\\q"}', prefix + '{"key":1}', record('private-ok')], true, 1, 3);
});

test('8 MiB 以内完整解析，超过单行预算仅报一次异常并继续读下一行', async t => {
  const empty = JSON.stringify({ metadata: '', ...record('private-limit') });
  const n = 8 * 1024 * 1024 - Buffer.byteLength(empty);
  await check(t, [
    { metadata: 'x'.repeat(n + 1), ...record('private-extra') },
    record('private-next'),
    { metadata: 'x'.repeat(n), ...record('private-limit') },
  ], false, 2, 1);
});
