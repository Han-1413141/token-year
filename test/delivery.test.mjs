import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdir, mkdtemp, writeFile, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { activity } from '../src/activity.mjs';
import { summarize } from '../src/report.mjs';
import { scanCodex } from '../src/codex.mjs';
import { scanDsh } from '../src/dsh.mjs';
import { scanExtra } from '../src/extra.mjs';
import { YearEntry } from '../public/entry.js';

const date = '2026-06-15';
const at = (clock) => date + 'T' + clock;
const remote = '已初步完成核对，请接手检查最后几份文件的日期和标题';
const send = {
  type: 'custom_tool_call',
  name: 'exec',
  input: "from dsh_rpc import call\nbody = '" + remote + "'\ncall('send',body)",
};

test('用发送时间、目的工具和内容识别交接，不把 RPC、短语或普通引用一律当作交接', () => {
  for (const [text, clock, client, command] of [
    [remote, '03:59:58', 'dsh', send],
    [remote, '04:10:00', 'dsh', send],
    [remote, '04:00:03', 'workbuddy', send],
    ['继续', '04:00:03', 'dsh', { ...send, input: send.input + '继续' }],
    [remote, '04:00:03', 'dsh', { ...send, input: 'echo ' + remote }],
    ['这段话是我刚才自己写的，请按原来的方式继续核对', '04:00:03', 'dsh', send],
  ]) {
    const x = activity(2026);
    x.command(command, at('03:59:59'));
    x.message(text, at(clock), null, null, client);
    const y = x.finish();
    assert.equal(y.latestMessage.client, client);
    assert.equal(y.background, undefined);
  }
});

test('实际跨工具日志中，交接和非交互任务不影响本人日期、天数、字频、首问和手记', async (t) => {
  const home = await mkdtemp(join(tmpdir(), 'ty-handoff-'));
  t.after(() => rm(home, { recursive: true, force: true }));
  const log = async (path, rows) => {
    const d = join(home, path);
    await mkdir(d, { recursive: true });
    await writeFile(join(d, 'session.jsonl'), rows.map((r) => JSON.stringify(r)).join('\n'));
  };
  const row = (type, payload, clock) => ({ type, payload, timestamp: at(clock) });
  await log('.codex/sessions/headless', [
    row('session_meta', { id: 'job', source: 'exec' }, '03:55:00'),
    row('event_msg', { type: 'user_message', message: '夜间运行' }, '04:59:59'),
    row('response_item', send, '03:59:59'),
    row('token_usage_record', { model: 'm', response_id: 'ok', usage: { total_tokens: 9 } }, '04:58:00'),
  ]);
  await log('.codex/sessions/root', [
    row('session_meta', { id: 'main', source: 'vscode' }, '03:50:00'),
    row('response_item', { role: 'user', content: [{ type: 'input_text', text: '已交接' }] }, '04:58:59'),
    row('event_msg', { type: 'user_message', source: 'agent', message: '已交接' }, '04:58:59'),
  ]);
  const received = (clock, text, id) => ({
    type: 'user/message',
    time: +new Date(at(clock)),
    data: { role: 'user', id, source: { kind: 'user', rpcId: id }, content: text },
  });
  await log('.dsh/sessions/x/y', [
    { type: 'session', createdAt: +new Date(at('00:00:00')) },
    received('04:00:01', remote, 'a'),
    received('04:58:00', '[headless] 继续处理', 'b'),
    received('16:30:00', '手写', 'c'),
  ]);
  const query = (stamp, text) => ({
    type: 'message',
    role: 'user',
    timestamp: stamp,
    content: [{ type: 'input_text', text: '<user_query>' + text + '</user_query>' }],
  });
  await log('.workbuddy/projects/x', [
    query('2026-06-14T01:28:07', '开灯'),
    { ...query(at('03:45:00'), '复制'), providerData: { source: 'automation' } },
  ]);
  const inputs = new Map(),
    x = activity(2026, inputs);
  const c = await scanCodex(join(home, '.codex'), 2026, undefined, true, undefined, x);
  const e = await scanExtra(home, 2026, true, undefined, x);
  const d = await scanDsh(home, 2026, x);
  const a = x.finish();
  assert.deepEqual([c.chars, e.chars, d.chars], [{}, { 开: 1, 灯: 1 }, { 手: 1, 写: 1 }]);
  assert.equal(a.inputs, 2);
  assert.equal(inputs.size, 0);
  assert.deepEqual(a.latestMessage, {
    date: '2026-06-14',
    minute: 88,
    client: 'workbuddy',
    afterMidnightDays: 1,
  });
  assert.deepEqual(a.background, { date, minute: 240, client: 'dsh', kind: 'relay', sender: 'codex' });
  assert.equal(a.latestTopic, undefined);
  const notes = {
    latest: {
      date: '2026-06-14',
      minute: 88,
      client: 'workbuddy',
      title: '街灯',
      summary: '换了灯泡。',
      steps: [
        ['前晚 23:02', '准备工具。'],
        ['01:28', '按下了开关。'],
      ],
    },
    background: {
      date,
      minute: 240,
      client: 'dsh',
      kind: 'relay',
      title: '交接清单',
      summary: '资料入库。',
      steps: [['04:00', '复核目录。']],
    },
  };
  const args = { rows: c.rows, activity: a, asOf: '2026-12-31' };
  const r = summarize({ ...args, notes });
  assert.equal(r.total, 9);
  assert.deepEqual(r.memories.latest.steps, notes.latest.steps);
  assert.equal(r.memories.background.title, notes.background.title);
  assert.doesNotMatch(JSON.stringify(r), /dsh_rpc|最后几份文件|已交接|复制/);
  assert.deepEqual(
    YearEntry.fromReport(r),
    YearEntry.fromReport(summarize({ rows: c.rows, asOf: args.asOf, activity: a })),
  );
  for (const field of [{ kind: 'schedule' }, { minute: 239 }, { steps: [['04:01', '晚了。']] }])
    assert.throws(
      () => summarize({ ...args, notes: { background: { ...notes.background, ...field } } }),
      /回忆/,
    );
});
test('只有定时任务时不生成个人发言，截止日之前不能出现未来交接', () => {
  const a = activity(2026);
  a.message('Automation: backup', at('04:19:01'));
  const x = a.finish();
  assert.equal(x.latestMessage, null);
  assert.equal(x.inputs, 0);
  assert.deepEqual(x.background, { date, client: 'codex', kind: 'schedule', minute: 259 });
  assert.equal(summarize({ activity: x, asOf: '2026-06-01' }).activity.background, null);
});
