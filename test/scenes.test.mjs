import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdir, mkdtemp, writeFile, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import { activity } from '../src/activity.mjs';
import { summarize } from '../src/report.mjs';
import { scanCodex } from '../src/codex.mjs';
import { scanDsh } from '../src/dsh.mjs';
import { scanExtra } from '../src/extra.mjs';
import { YearEntry } from '../public/entry.js';

const date = '2026-07-04';
const when = (clock) => date + 'T' + clock + ':00';
const yesterday = '2026-07-03T23:30:00';
const report = (a) =>
  summarize({
    asOf: '2026-12-31',
    rows: [{ hour: +new Date(when('04:00')), client: 'codex', model: 'gpt-5.4', total: 900 }],
    activity: a.finish(),
  });
const examples = [
  ['codex', '请帮我找找这篇论文能用的参考文献', '文献检索'],
  ['workbuddy', '改一下网页按钮的对齐和间距', '网页排版'],
  ['claude', 'Please write unit tests for this feature', '代码测试'],
  ['dsh', '把这段稿子翻译成英文', '文字翻译'],
  ['sclaw', '帮我看看周末的旅行安排', '行程安排'],
  ['opencode', 'Fix the CSS layout on this page', '网页排版'],
  ['mimocode', '整理旧相册里的照片', '相册整理'],
];
for (const [client, body, topic] of examples)
  test(client + ' 的跨夜短追问自动串起同一段对话，不需要手写文件', async (t) => {
    const home = await mkdtemp(join(tmpdir(), 'ty-notes-'));
    t.after(() => rm(home, { recursive: true, force: true }));
    const log = async (folder, data) => {
      const dir = join(home, folder);
      await mkdir(dir, { recursive: true });
      await writeFile(join(dir, 'session.jsonl'), data.map((x) => JSON.stringify(x)).join('\n'));
    };
    const a = activity(2026);
    const thread = 'private-thread-do-not-export';
    const events = [
      { timestamp: when('02:10'), text: client === 'claude' ? 'Keep going' : '继续按计划做' },
      { timestamp: when('04:51'), text: '不该混入内容的报告', source: 'agent-message' },
      { timestamp: yesterday, text: body + ' confidential_xyz_4386' },
    ];
    if (client === 'codex') {
      await log('sessions', [
        { type: 'session_meta', payload: { id: thread, source: 'cli' } },
        ...events.map(({ timestamp, text, source }) => ({
          timestamp,
          type: 'event_msg',
          payload: { type: 'user_message', source, message: text },
        })),
      ]);
      assert.equal((await scanCodex(home, 2026, undefined, true, undefined, a)).errors, 0);
    } else if (client === 'dsh') {
      await log('.dsh/sessions/p/y', [
        { type: 'session', createdAt: +new Date(yesterday) - 100 },
        ...events.map(({ timestamp, text, source }) => ({
          type: 'user/message',
          time: +new Date(timestamp),
          data: { role: 'user', id: timestamp, source: { kind: source || 'user' }, content: text },
        })),
      ]);
      assert.equal((await scanDsh(home, 2026, a)).errors, 0);
    } else if (['opencode', 'mimocode'].includes(client)) {
      const folder = join(home, '.local/share', client);
      await mkdir(folder, { recursive: true });
      const db = new DatabaseSync(join(folder, client + '.db'));
      db.exec(
        'CREATE TABLE session(id,parent_id);CREATE TABLE message(id,session_id,time_created,data);CREATE TABLE part(message_id,data)',
      );
      db.prepare('INSERT INTO session VALUES (?,null)').run(thread);
      for (const { timestamp, text, source } of events) {
        db.prepare('INSERT INTO message VALUES (?,?,?,?)').run(
          timestamp,
          thread,
          +new Date(timestamp),
          JSON.stringify({ role: 'user', source }),
        );
        db.prepare('INSERT INTO part VALUES (?,?)').run(timestamp, JSON.stringify({ type: 'text', text }));
      }
      db.close();
      assert.equal((await scanExtra(home, 2026, true, undefined, a)).errors, 0);
    } else {
      const folder = client === 'sclaw' ? '.sclaw/agent/main/sessions' : '.' + client + '/projects/p';
      await log(
        folder,
        events.map(({ timestamp, text, source }) => {
          const row = {
            sessionId: thread,
            id: timestamp,
            timestamp,
            source,
            type: client === 'claude' ? 'user' : 'message',
          };
          if (client === 'workbuddy')
            return {
              ...row,
              role: 'user',
              content: [{ type: 'input_text', text: '<user_query>' + text + '</user_query>' }],
            };
          return { ...row, message: { role: 'user', content: text } };
        }),
      );
      assert.equal((await scanExtra(home, 2026, true, undefined, a)).errors, 0);
    }
    const r = report(a);
    assert.deepEqual(r.activity.latestMessage, { date, minute: 130, client, afterMidnightDays: 1 });
    assert.equal(r.activity.inputs, 2);
    assert.equal(r.memories.latest.inferred, true);
    assert.equal(r.memories.latest.title, topic);
    assert.deepEqual(
      r.memories.latest.steps.map((x) => x[0]),
      ['前晚 23:30', '02:10'],
    );
    assert.equal(r.memories.peak, undefined);
    assert.equal(r.activity.codex.taskCount, client === 'codex' ? 1 : 0);
    assert(!JSON.stringify(r).includes(body));
    assert.doesNotMatch(JSON.stringify(r), /storyHints|confidential_xyz|private-thread|不该混入内容/);
    assert.doesNotMatch(JSON.stringify(YearEntry.fromReport(r)), /memories|topic|23:30/);
  });

test('不根据同名会话、其他工具、不同日期或无关发言拼故事', () => {
  for (const [session, client, stamp, query] of [
    ['b', 'claude', yesterday, '继续'],
    ['a', 'workbuddy', yesterday, '继续'],
    [null, 'claude', yesterday, '继续'],
    ['a', 'claude', '2026-07-02T23:00', '继续'],
    ['a', 'claude', yesterday, '天气如何'],
  ]) {
    const a = activity(2026);
    a.message('写一份报告', stamp, session, null, client);
    a.message(query, when('02:00'), session === null ? null : 'a', null, 'claude');
    assert.equal(report(a).memories?.latest, undefined);
  }
});

test('高峰日按本人发言汇总多工具主题，独立呈现定时工作，不推断任务用量', () => {
  const a = activity(2026);
  a.message('回答前请检索知识库', when('00:25'), 's', null, 'opencode');
  a.message('再核对检索系统', when('01:00'), 'x', null, 'workbuddy');
  a.message('修改网页上的按钮间距', when('02:00'), 'x', null, 'workbuddy');
  a.message('Automation: 每晚整理照片', when('04:19'), 'q');
  const r = report(a);
  assert.equal(r.memories.latest.title, '网页排版');
  assert.deepEqual(
    r.memories.latest.steps.map((x) => x[0]),
    ['01:00', '02:00'],
  );
  assert.match(r.memories.peak.summary, /3 条.*2 条提到资料检索，1 条提到网页排版/);
  assert.equal(r.memories.peak.groups, undefined);
  assert.equal(r.memories.background.title, '相册整理');
  assert(!JSON.stringify(r.memories.latest).includes('照片'));
  assert.equal(r.total, 900);
});

test('短消息只跟发送参数逐字相等时归入幕后，未引用的同名短句保持独立', () => {
  const a = activity(2026);
  a.command(
    { type: 'function_call', name: 'mcp__dsh__send_message', arguments: JSON.stringify({ message: '继续' }) },
    when('04:11'),
  );
  a.message('稍后继续执行', when('04:12'), 'x', null, 'dsh');
  a.message('继续', when('04:13'), 'x', null, 'dsh');
  const r = report(a);
  assert.equal(r.activity.latestMessage.minute, 252);
  assert.equal(r.activity.background.minute, 253);
});
