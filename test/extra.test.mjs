import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, mkdirSync, writeFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import { activity } from '../src/activity.mjs';
import { scanExtra } from '../src/extra.mjs';

function sandbox(t) {
  const dir = mkdtempSync(join(tmpdir(), 'token-extra-'));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  return dir;
}

const timestamp = +new Date(2026, 0, 1, 0, 45);
test('SClaw only counts sessions once and respects local year, cache and broken lines', async (t) => {
  const home = sandbox(t);
  const dir = join(home, '.sclaw/agent/main/sessions');
  mkdirSync(dir, { recursive: true });
  const item = {
    type: 'message',
    timestamp: new Date(timestamp).toISOString(),
    id: 'a',
    message: {
      role: 'assistant',
      model: 'demo',
      usage: { input: 5, cacheRead: 3, output: 2, totalTokens: 10 },
    },
  };
  const user = { ...item, id: 'b', message: { role: 'user', content: [{ type: 'text', text: '有用' }] } };
  writeFileSync(
    join(dir, 'one.jsonl'),
    [item, item, user, { ...user, id: 'c', timestamp: +new Date(2025, 11, 31, 23, 59) }]
      .map((e) => JSON.stringify(e))
      .join('\n') + '\n{',
  );
  writeFileSync(join(dir, '../ignore.jsonl'), JSON.stringify({ ...item, id: 'd' }));
  const stats = activity(2026);
  assert.deepEqual(await scanExtra(home, 2026, true, undefined, stats), {
    chars: { 有: 1, 用: 1 },
    rows: [{
      client: 'sclaw', hour: +new Date(2026, 0, 1), total: 10, model: 'demo',
      first: timestamp, last: timestamp,
      tokens: { input: 5, cacheRead: 3, output: 2, cacheWrite: 0 },
    }],
    errors: 1,
  });
  assert.equal(stats.finish().latestMessage.client, 'sclaw');
});

test('Claude and WorkBuddy omit commands, summaries, tool outputs and injected context', async (t) => {
  const home = sandbox(t);
  const claude = { type: 'user', timestamp, uuid: 'x', message: { role: 'user', content: '问问' } };
  const wb = {
    type: 'message',
    timestamp,
    id: 'x',
    role: 'user',
    content: [
      { type: 'input_text', text: '<system-reminder>错</system-reminder><user_query>答</user_query>' },
    ],
  };
  for (const [client, items] of [
    [
      'claude',
      [
        claude,
        claude,
        { ...claude, uuid: 'a', isSidechain: true },
        { ...claude, uuid: 'b', message: { role: 'user', content: '/help 帮助' } },
        { ...claude, uuid: 'c', message: { role: 'user', content: [{ type: 'tool_result', text: '错' }] } },
      ],
    ],
    [
      'workbuddy',
      [
        wb,
        { ...wb, id: 'a', providerData: { isMeta: true } },
        {
          ...wb,
          id: 'b',
          content: [{ type: 'input_text', text: '<cb_summary><user_query>错</user_query></cb_summary>' }],
        },
      ],
    ],
  ]) {
    const dir = join(home, '.' + client, 'projects');
    mkdirSync(dir, { recursive: true });
    writeFileSync(join(dir, 'events.jsonl'), items.map((e) => JSON.stringify(e)).join('\n'));
  }
  assert.deepEqual(await scanExtra(home, 2026), { chars: { 问: 2, 答: 1 }, rows: [], errors: 0 });
});

test('OpenCode and MiMoCode only use direct user text from top-level sessions', async (t) => {
  const home = sandbox(t);
  for (const client of ['opencode', 'mimocode']) {
    const dir = join(home, '.local/share', client);
    mkdirSync(dir, { recursive: true });
    const db = new DatabaseSync(join(dir, client + '.db'));
    db.exec(`CREATE TABLE session(id,parent_id); CREATE TABLE message(id,session_id,time_created,data);
      CREATE TABLE part(message_id,data); INSERT INTO session VALUES (1,null),(2,1);`);
    for (const [id, sid, role, synthetic] of [
      [1, 1, 'user', false],
      [2, 2, 'user', false],
      [3, 1, 'assistant', false],
      [4, 1, 'user', true],
    ]) {
      db.prepare('INSERT INTO message VALUES (?,?,?,?)').run(id, sid, timestamp, JSON.stringify({ role }));
      db.prepare('INSERT INTO part VALUES (?,?)').run(
        id,
        JSON.stringify({ type: 'text', text: '字', synthetic }),
      );
    }
    db.close();
  }
  const a = activity(2026);
  assert.deepEqual(await scanExtra(home, 2026, true, undefined, a), {
    chars: { 字: 2 },
    rows: [],
    errors: 0,
  });
  assert.deepEqual(a.finish().latestMessage, {
    date: '2026-01-01',
    minute: 45,
    client: 'opencode',
    afterMidnightDays: 1,
  });
});
