import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdirSync, writeFileSync, mkdtempSync, rmSync, symlinkSync } from 'node:fs';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import { zstdCompressSync } from 'node:zlib';
import { scanCodex } from '../src/codex.mjs';
import { scanExtra } from '../src/extra.mjs';
import { summarize, previous, customRows, readClients } from '../src/report.mjs';
import { offline } from '../src/offline.mjs';

function temp(t) {
  const dir = mkdtempSync(join(tmpdir(), 'token-year-'));
  t.after(() => rmSync(dir, { force: true, recursive: true }));
  return dir;
}

const stamp = '2026-10-24T17:14:00';
const lines = (...items) =>
  Buffer.from(items.map((x) => JSON.stringify({ ...x, timestamp: stamp })).join('\n'));
const meta = { type: 'session_meta', payload: { session_id: 's' } };
const entry = {
  type: 'token_usage_record',
  payload: { model: 'gpt-5.2', response_id: 'A', usage: { total_tokens: 3100 } },
};
const snapshot = {
  type: 'event_msg',
  payload: {
    type: 'token_count',
    info: { total_token_usage: { total_tokens: 3100 }, last_token_usage: { total_tokens: 3100 } },
    rate_limits: { plan_type: 'pro' },
  },
};

test('Codex 压缩记录与续写快照不重算，文字不统计代理和系统消息', async (t) => {
  const home = temp(t),
    dir = join(home, 'sessions'),
    archive = join(home, 'archived_sessions');
  for (const p of [dir, archive]) mkdirSync(p);
  const text = (body) => ({
    type: 'response_item',
    payload: { role: 'user', content: [{ type: 'input_text', text: body }] },
  });
  writeFileSync(
    join(dir, 'a.jsonl.zst'),
    zstdCompressSync(
      lines(
        meta,
        text('# AGENTS.md 规则'),
        text('月月日'),
        { type: 'response_item', payload: { type: 'function_call_output', output: 'a'.repeat(2300000) } },
        entry,
        snapshot,
      ),
    ),
  );
  writeFileSync(join(archive, 'b.jsonl'), lines(meta, snapshot));
  writeFileSync(
    join(dir, 'c.jsonl'),
    lines({ type: 'session_meta', payload: { parent_thread_id: 's' } }, entry, text('云')),
  );
  const r = await scanCodex(home, 2026);
  assert.equal(r.events, 1);
  assert.equal(r.rows[0].total, 3100);
  assert.equal(r.mixedSnapshots, true);
  assert.match(summarize(r).warnings.join(' '), /旧快照/);
  assert.equal(r.errors + r.invalid, 0);
  assert.deepEqual(r.chars, { 月: 2, 日: 1 });
  assert.deepEqual((await scanCodex(home, 2026, () => {}, false)).chars, {});
});
test('兼容旧版、迁移的日期目录和链接回环', async (t) => {
  const home = temp(t),
    root = join(home, 'sessions'),
    moved = join(home, 'moved');
  mkdirSync(root);
  mkdirSync(moved);
  const style = process.platform === 'win32' ? 'junction' : 'dir';
  symlinkSync(moved, join(root, '09'), style);
  symlinkSync(root, join(moved, '01'), style);
  writeFileSync(join(moved, 'a.jsonl'), lines(meta, snapshot, snapshot));
  const r = await scanCodex(home, 2026);
  assert.equal(r.events, 1);
  assert.equal(r.rows[0].total, 3100);
});
test('本地时区、跨夜归并、连续天数和模型首尾', () => {
  const rows = [
    '2025-12-31T23:04',
    '2026-01-01T23:30',
    '2026-01-02T03:08',
    '2026-01-06T15:01',
    '2026-01-07T09:12',
  ].map((s, i) => ({ hour: +new Date(s), total: 100, model: i < 3 ? 'gpt-5.2' : 'gpt-5.4' }));
  const report = summarize({ rows, asOf: '2026-01-06', frequencies: [{ 用: 3, 量: 4 }, { 用: 4 }] });
  assert.equal(report.total, 300);
  assert.equal(report.streak, 2);
  assert.equal(report.nights, 1);
  assert.deepEqual(report.word, ['用', 7]);
  assert.equal(report.brands[0].days, 3);
  assert.equal(report.brands[0].from, 'gpt-5.2');
  assert.equal(report.brands[0].to, 'gpt-5.4');
  assert.equal(
    report.hours.reduce((a, b) => a + b),
    0,
  );
  assert.equal(previous('2026-01-01'), '2025-12-31');
});
test('昨日与年度分开，缺分时数据时警告，绝不叠加两份总量', () => {
  const r = summarize({
    daily: [['2026-01-01', 'claude', 'claude-x', 6000]],
    hourly: [['2025-12-31 14:00', 156]],
    asOf: '2026-01-01',
  });
  assert.equal(r.warnings.length, 1);
  assert.equal(r.total, 6000);
  assert.equal(r.hours[14], 156);
  assert.equal(r.peak, '2026-01-01');
});
test('跨年生成时保留昨日的 Codex 和 SClaw 用量，夜晚以开始年份为准', async (t) => {
  const home = temp(t),
    codex = join(home, '.codex/sessions'),
    claw = join(home, '.sclaw/agent/main/sessions');
  for (const path of [codex, claw]) mkdirSync(path, { recursive: true });
  const timestamp = '2027-01-03T18:00:00';
  const nextYear = [
    { ...entry, timestamp },
    { type: 'event_msg', timestamp, payload: { type: 'user_message', message: '新年' } },
  ];
  writeFileSync(join(codex, 'log.jsonl'), nextYear.map((x) => JSON.stringify(x)).join('\n'));
  const events = [
    { type: 'message', timestamp, id: 'a', message: { role: 'assistant', usage: { totalTokens: 470 } } },
    { type: 'message', timestamp, id: 'b', message: { role: 'user', content: '新年' } },
    {
      type: 'message',
      timestamp: '2027-01-01T02:00:00',
      id: 'c',
      message: { role: 'assistant', usage: { totalTokens: 300 } },
    },
  ];
  writeFileSync(join(claw, 'log.jsonl'), events.map((x) => JSON.stringify(x)).join('\n'));
  const a = await scanCodex(join(home, '.codex'), 2026, undefined, true, '2027-01-03');
  const b = await scanExtra(home, 2026, true, '2027-01-03');
  assert.deepEqual([a.chars, b.chars], [{}, {}]);
  const rows = [...a.rows, ...b.rows, { hour: +new Date(2026, 0, 1, 2), model: 'other', total: 80 }];
  const r = summarize({ asOf: '2027-01-04', rows });
  assert.equal(r.hours[18], 3570);
  assert.equal(r.total, 80);
  assert.equal(r.nights, 1);
  assert.equal(summarize({ asOf: '2026-12-31', rows }).nights, 0);
});
test('自定义事件和离线文件只包含汇总，转义模型名、不包含附带原文', () => {
  const make = (total) =>
    JSON.stringify([
      {
        client: 'Test',
        model: '</script><script>bad()',
        timestamp: new Date(stamp).toISOString(),
        total,
        text: 'private-prompt',
      },
    ]);
  assert.throws(() => customRows(make(-1)));
  const rows = customRows(make(1200));
  const page = offline(summarize({ rows, asOf: '2026-12-31' }));
  assert.ok(!page.includes('private-prompt') && !page.includes('<script>bad()'));
  assert.ok(page.includes("connect-src 'none'"));
  assert.ok(!page.includes('<script src='));
});
test('Tokscale 真实 CLI 在隔离目录识别 Claude，排除 Codex 镜像', (t) => {
  const home = temp(t),
    dir = join(home, '.claude', 'projects', 'test');
  mkdirSync(dir, { recursive: true });
  const sample = {
    timestamp: new Date(stamp).toISOString(),
    type: 'assistant',
    requestId: 'demo',
    sessionId: 'sample',
    uuid: 'demo-uuid',
    message: {
      role: 'assistant',
      id: 'message1',
      model: 'claude-sonnet-4-5',
      usage: {
        input_tokens: 7,
        output_tokens: 3,
        cache_creation_input_tokens: 2,
        cache_read_input_tokens: 1000,
      },
    },
  };
  writeFileSync(join(dir, 'a.jsonl'), JSON.stringify(sample) + '\n');
  mkdirSync(join(home, '.codex', 'sessions'), { recursive: true });
  writeFileSync(join(home, '.codex', 'sessions', 'a.jsonl'), lines(meta, snapshot));
  const db = readClients({ home, asOf: '2026-10-25' });
  assert.ok(db.clients.includes('dsh') && !db.clients.includes('codex'));
  assert.equal(
    db.daily.reduce((n, r) => n + r[3], 0),
    1012,
  );
  assert.equal(
    db.hourly.reduce((n, r) => n + r[1], 0),
    1012,
  );
});

test('多段用户内容合并为一次发言，且同一会话下线程独立', async (t) => {
  const { activity } = await import('../src/activity.mjs');
  const stats = activity(2026);
  const home = temp(t),
    dir = join(home, 'sessions');
  mkdirSync(dir);
  const body = {
    type: 'response_item',
    payload: {
      role: 'user',
      content: [
        { type: 'input_text', text: '继续。' },
        { type: 'input_text', text: '继续。再试试。' },
      ],
    },
  };
  const header = (id) => ({ type: 'session_meta', payload: { id, session_id: 'group' } });
  writeFileSync(join(dir, 'one.jsonl'), lines(header('main'), body));
  const other = JSON.parse(JSON.stringify(body));
  other.payload.content[1].text = '继续。再看。';
  writeFileSync(join(dir, 'two.jsonl'), lines(header('other'), other));
  await scanCodex(home, 2026, () => {}, true, undefined, stats);
  const x = stats.finish();
  assert.equal(x.inputs, 2);
  assert.equal(x.codex.taskCount, 2);
  assert.deepEqual(x.phrases, [['继续', 2]]);
});

test('同一小时中缺少分项的响应只影响自己的计价，不降低其他响应的覆盖率', async (t) => {
  const home = temp(t);
  const dir = join(home, 'sessions');
  mkdirSync(dir);
  const usage = (id, values) => ({
    type: 'token_usage_record',
    payload: { model: 'gpt-6.3-astra', response_id: id, usage: values },
  });
  const complete = {
    total_tokens: 1000000,
    input_tokens: 800000,
    cached_input_tokens: 600000,
    output_tokens: 200000,
  };
  writeFileSync(join(dir, 'mixed.jsonl'), lines(meta, usage('A', complete), usage('B', { total_tokens: 1 })));
  const scan = await scanCodex(home, 2026);
  const report = summarize({ rows: scan.rows, asOf: '2026-12-31' });
  assert.equal(report.total, 1000001);
  assert.equal(report.equivalent.covered, 1000000);
  assert.equal(report.models.length, 1);
  assert.equal(report.models[0].days, 1);
  assert.ok(Math.abs(report.equivalent.cny - (0.2 * 8 + 0.6 * 0.4 + 0.2 * 40) * 6.6988) < 1e-8);
});
