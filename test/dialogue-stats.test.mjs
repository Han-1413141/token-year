import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { createDialogueStats } from '../src/dialogue-stats.mjs';

const skip =
  spawnSync(
    process.platform === 'win32' ? 'python' : 'python3',
    ['-B', '-I', '-S', '-c', 'import sys; sys.exit(sys.version_info < (3,11))'],
    { windowsHide: true },
  ).status !== 0;

test('空输入和无法归属的消息不启动分析', async () => {
  const d = createDialogueStats();
  d.add('', 1, '继续');
  d.add('s', NaN, '继续');
  d.add('s', 2, '   ');
  assert.equal(await d.finish(assert.fail), null);
});

test('Python 不可用时立即退回基础统计，不泄露文本或挂起进程', () => {
  const entry = new URL('../src/dialogue-stats.mjs', import.meta.url);
  const check = spawnSync(process.execPath, ['--input-type=module', '--eval', `
    import { createDialogueStats } from ${JSON.stringify(entry.href)};
    process.env.PATH = '';
    const d = createDialogueStats();
    d.add('PRIVATE_SESSION', 1, 'PRIVATE_FIRST');
    d.add('PRIVATE_SESSION', 2, 'PRIVATE_FOLLOWUP');
    if (await d.finish(console.log) !== null) process.exitCode = 1;
  `], { encoding: 'utf8', windowsHide: true, timeout: 5000 });
  assert.equal(check.status, 0);
  assert.match(check.stdout, /Python/);
  assert.doesNotMatch(check.stdout + check.stderr, /PRIVATE_|Traceback/);
});

test('首问以时间为准，每条后续消息可含多种要求，命中条数和涉及会话数分开统计', { skip }, async () => {
  const d = createDialogueStats();
  d.add('PRIVATE_SESSION', 3, '请重写，重写，再检查一下！PRIVATE_FOLLOWUP');
  d.add('PRIVATE_SESSION', 1, '错了，为什么？请精简，继续。PRIVATE_FIRST');
  d.add('PRIVATE_SESSION', 2, '补充一下，为什么漏了？请重做，顺便加一个例子。');
  d.add('second', 1, '写篇文章');
  d.add('second', 1, '确认');
  d.add('second', 2, '只改这里，改成列表，详细说明，继续检查。');
  d.add('second', 3, '太长，请精简。');
  d.add('third', 4, '错了，重新写，检查一下？');
  const logs = [];
  const result = await d.finish((message) => logs.push(message));
  assert.deepEqual(result, {
    version: 'task-features/1.3', fields: 600, sessions: 3, multiSessions: 2,
    messages: 8, followups: 5, measured: 5, limitedSessions: 0, omitted: 0,
    counts: {
      dialogue_followup_questions: [1, 1], dialogue_corrections: [1, 1],
      dialogue_supplements: [1, 1], dialogue_expansions: [1, 1], dialogue_redos: [2, 1],
      dialogue_continuations: [1, 1], dialogue_confirmations: [1, 1], dialogue_narrowings: [1, 1],
      dialogue_format_changes: [1, 1], dialogue_verification_requests: [2, 2],
      dialogue_shorten_requests: [1, 1], dialogue_detail_requests: [1, 1],
    },
  });
  assert.doesNotMatch(JSON.stringify([logs, result]), /PRIVATE_|为什么|重写|assistant|after_reply|passed/);
  assert.equal(await d.finish(assert.fail), null);
});

test('只有材料的续轮不计入可判定分母，首条仅含链接时仍占首问位置', { skip }, async () => {
  const d = createDialogueStats();
  d.add('a', 0, 'https://example.invalid/continue');
  d.add('a', 1, '继续');
  d.add('a', 2, '原文：不对。请重做？');
  d.add('a', 3, 'https://example.invalid/redo');
  d.add('b', 0, '重新生成');
  d.add('b', 1, '~~~\n继续\n~~~');
  const result = await d.finish();
  assert.equal(result.followups, 4);
  assert.equal(result.measured, 1);
  assert.deepEqual(result.counts.dialogue_continuations, [1, 1]);
  assert.deepEqual(result.counts.dialogue_redos, [0, 0]);
  assert.deepEqual(result.counts.dialogue_corrections, [0, 0]);
});

test('限长前缀、会话上限和晚到首问的替换均如实计数', { skip }, async () => {
  const d = createDialogueStats();
  for (let i = 1; i <= 511; i++) d.add('s', i, i === 1 ? '补充一下' : '好');
  d.add('s', 512, '重写');
  d.add('s', 513, '继续');
  d.add('s', 0, '怎么做？');
  d.add('t', 1, '你好');
  d.add('t', 2, '请检查' + '甲'.repeat(508) + '🌿重做');
  const result = await d.finish();
  assert.equal(result.messages, 514);
  assert.equal(result.followups, 512);
  assert.equal(result.measured, 512);
  assert.equal(result.limitedSessions, 2);
  assert.equal(result.omitted, 2);
  assert.deepEqual(result.counts.dialogue_followup_questions, [0, 0]);
  assert.deepEqual(result.counts.dialogue_redos, [0, 0]);
  assert.deepEqual(result.counts.dialogue_continuations, [0, 0]);
  assert.deepEqual(result.counts.dialogue_verification_requests, [1, 1]);
  assert.deepEqual(result.counts.dialogue_supplements, [1, 1]);
});
