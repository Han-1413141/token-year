import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdir, mkdtemp, writeFile, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { activity } from '../src/activity.mjs';
import { scanCodex, countText } from '../src/codex.mjs';
import { scanDsh } from '../src/dsh.mjs';
import { scanExtra } from '../src/extra.mjs';

const date = '2026-11-04';
const at = (clock) => date + 'T' + clock + ':00';
async function logs(t, path, rows) {
  const home = await mkdtemp(join(tmpdir(), 'ty-origin-'));
  t.after(() => rm(home, { recursive: true, force: true }));
  const d = join(home, path);
  await mkdir(d, { recursive: true });
  await writeFile(join(d, 'session.jsonl'), rows.map((x) => JSON.stringify(x)).join('\n'));
  return home;
}

test('发送参数的短句逐条配对，重复的真人输入和字频不受文件顺序影响', () => {
  for (const [client, script] of [
    ['dsh', "from dsh_rpc import call\ncall('send', '继续')"],
    ['dsh', 'dsh send "继续"'],
    ['dsh', "from supervise import send\nsend('继续')"],
    ['opencode', 'opencode run "继续"'],
    ['claude', 'claude -p "继续"'],
    ['workbuddy', 'workbuddy --print "继续"'],
  ])
    for (const reversed of [true, false]) {
      const x = activity(2026),
        chars = {};
      const command = { type: 'custom_tool_call', name: 'exec', input: script, call_id: 'dup' };
      x.command(command, at('04:10'));
      x.command(command, at('04:10'));
      const arrivals = [
        ['04:11', 'auto'],
        ['04:15', 'human'],
      ];
      if (reversed) arrivals.reverse();
      for (const [clock, id] of arrivals) countText(chars, '继续', x, at(clock), id, null, client);
      const r = x.finish();
      assert.equal(r.inputs, 1, script);
      assert.equal(r.latestMessage.minute, 255, script);
      assert.deepEqual(r.background, { date, minute: 251, kind: 'relay', client, sender: 'codex' });
      assert.deepEqual(chars, { 继: 1, 续: 1 });
    }
});

test('目标会话和长消息的不同结尾可以区分同一时间窗内的输入', () => {
  const x = activity(2026);
  const prefix = '共同的开头'.repeat(20);
  x.command(
    {
      type: 'function_call',
      name: 'mcp__dsh__send_message',
      arguments: JSON.stringify({ sessionId: 'robot', message: prefix + '甲' }),
    },
    at('04:10'),
  );
  x.message(prefix + '甲', at('04:11'), 'person', null, 'dsh');
  x.message(prefix + '乙', at('04:12'), 'robot', null, 'dsh');
  x.message(prefix + '甲', at('04:13'), 'robot', null, 'dsh');
  const r = x.finish();
  assert.equal(r.inputs, 2);
  assert.equal(r.latestMessage.minute, 252);
  assert.equal(r.background.minute, 253);
});

test('Codex 混合日志按消息合并，双向保留明确来源、无镜像的发言和定时任务', async (t) => {
  const row = (clock, type, payload) => ({ timestamp: at(clock), type, payload });
  const item = (clock, text, source, turn_id) =>
    row(clock, 'response_item', { role: 'user', turn_id, source, content: [{ type: 'input_text', text }] });
  const event = (clock, message, source, turn_id) =>
    row(clock, 'event_msg', { type: 'user_message', turn_id, source, message });
  const home = await logs(t, 'sessions', [
    row('01:00', 'session_meta', { id: 'abc', source: 'vscode' }),
    item('01:00', '甲', null, 'direct'),
    event('01:00', '甲', null, 'direct'),
    item('02:08', '乙', null, 'only'),
    item('04:37', '丙', 'agent', 'indirect'),
    event('04:37', '丙', null, 'indirect'),
    event('04:43', '丁', 'agent', 'agent2'),
    item('04:43', '丁', null, 'agent2'),
    item('04:52', '戊', null, 'cron'),
    event('04:52', '戊', 'scheduled', 'cron'),
  ]);
  const x = activity(2026);
  const s = await scanCodex(home, 2026, undefined, true, undefined, x);
  const a = x.finish();
  assert.equal(s.errors, 0);
  assert.deepEqual(s.chars, { 甲: 1, 乙: 1 });
  assert.equal(a.inputs, 2);
  assert.equal(a.latestMessage.minute, 128);
  assert.deepEqual(a.background, { date, minute: 292, kind: 'schedule', client: 'codex' });
});

test('显式来源可以独立产生幕后记录，不虚构交接方，也不计在本人名下', async (t) => {
  const x = activity(2026);
  const h = await logs(t, '.dsh/sessions/project/one', [
    { type: 'session', createdAt: +new Date(at('01:00')) },
    {
      type: 'user/message',
      time: +new Date(at('03:04')),
      data: { role: 'user', source: { kind: 'agent-message' }, content: '修复网页' },
    },
  ]);
  await scanDsh(h, 2026, x);
  assert.deepEqual(x.finish().background, { date, minute: 184, kind: 'relay', client: 'dsh' });
  const y = activity(2026);
  const home = await logs(t, '.workbuddy/projects/a', [
    { type: 'message', role: 'user', timestamp: at('02:01'), source: 'scheduled', content: '整理相册' },
  ]);
  await scanExtra(home, 2026, true, undefined, y);
  const r = y.finish();
  assert.equal(r.latestMessage, null);
  assert.equal(r.inputs, 0);
  assert.deepEqual(r.background, { date, minute: 121, kind: 'schedule', client: 'workbuddy' });
});

test('模型套餐里的 Plan 不会变成行程或规划，短追问仍能拾起之前的话题', () => {
  const a = activity(2026);
  a.message('对比有无知识库检索的两种做法', '2026-11-03T21:08', 'a', null, 'workbuddy');
  a.message('只通过 Coding Plan 调用模型', '2026-11-03T23:12', 'a', null, 'workbuddy');
  a.message('请继续按之前安排推进', at('02:36'), 'a', null, 'workbuddy');
  const note = a.finish().storyHints.latest;
  assert.match(note.summary, /检索.*调用方式/);
  assert.doesNotMatch(JSON.stringify(note), /整理与规划/);
});
