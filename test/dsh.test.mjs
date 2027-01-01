import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdir, mkdtemp, rm, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import { zstdCompressSync } from 'node:zlib';
import { activity } from '../src/activity.mjs';
import { scanDsh } from '../src/dsh.mjs';

const time = new Date(2026, 0, 1, 0, 1).getTime();
const header = { type: 'session', createdAt: time - 1000 };
const message = (id, text, kind = 'user') => ({
  type: 'user/message',
  time,
  data: { id, role: 'user', source: { kind }, content: [{ type: 'text', text }] },
});
const lines = (...rows) => Buffer.from(rows.map((r) => JSON.stringify(r)).join('\n'));

async function fixture(t) {
  const home = await mkdtemp(join(tmpdir(), 'dsh-test-'));
  t.after(() => rm(home, { recursive: true, force: true }));
  async function log(session, data, name = 'session.jsonl') {
    const dir = join(home, '.dsh', 'sessions', 'project', session);
    await mkdir(dir, { recursive: true });
    await writeFile(join(dir, name), data);
  }
  return { home, log };
}

test('DSH counts only direct input in the local year, without replayed or delegated messages', async (t) => {
  const { home, log } = await fixture(t);
  assert.deepEqual(await scanDsh(home, 2026), { chars: {}, errors: 0 });
  const first = message('one', '小小');
  first.data.content.push({ type: 'image', text: '图' }, { type: 'text', text: '山' });
  await log(
    'root',
    lines(
      header,
      first,
      message('two', '山'),
      message('auto', '自动', 'schedule'),
      message('sys', '注入', 'runtime-context'),
      message('job', '目标', 'goal'),
      message('agent', '子', 'agent-message'),
      { ...message('future', '明年'), time: new Date(2027, 0, 1).getTime() },
    ),
  );
  await log(
    'fork',
    lines(
      { ...header, parentSession: 'root', isSeeded: true },
      { ...message('old', '旧'), time: time - 2000 },
      first,
      message('new', '河'),
    ),
  );
  await log('delegated', lines({ ...header, delegationDepth: 1 }, message('d', '代理')));
  await log('agent', lines({ ...header, origin: 'subagent' }, message('a', '代理')));
  const a = activity(2026);
  assert.deepEqual(await scanDsh(home, 2026, a), { chars: { 小: 2, 山: 2, 河: 1 }, errors: 0 });
  assert.deepEqual(a.finish().latestMessage, {
    date: '2026-01-01',
    minute: 1,
    client: 'dsh',
    afterMidnightDays: 1,
  });
});

test('DSH selects the newest generation and streams multiple frames split inside a Han character', async (t) => {
  const { home, log } = await fixture(t);
  const old = lines(header, message('a', '旧'));
  await log('root', old, 'session.v9.jsonl');
  await log('root', old, 'session.v10.jsonl');
  await log('root', old, 'session.v11.jsonl.bak');
  const data = lines(header, { type: 'tool/result', data: 'x'.repeat(600000) }, message('b', '新'));
  const cut = data.indexOf('新') + 1;
  const frames = [data.subarray(0, 22), data.subarray(22, cut), data.subarray(cut)];
  await log('root', Buffer.concat(frames.map((frame) => zstdCompressSync(frame))), 'session.v10.jsonl.zstd');
  assert.deepEqual(await scanDsh(join(home, '.dsh'), 2026), { chars: { 新: 1 }, errors: 0 });
});

test('DSH reports damage while retaining other readable messages', async (t) => {
  const { home, log } = await fixture(t);
  await log('bad', zstdCompressSync('broken').subarray(0, 6), 'session.jsonl.zstd');
  await log(
    'ok',
    Buffer.concat([lines(header, message('x', '好')), Buffer.from('\n{"type":"user/message",')]),
  );
  assert.deepEqual(await scanDsh(home, 2026), { chars: { 好: 1 }, errors: 2 });
});
