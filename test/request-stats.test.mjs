import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { activity } from '../src/activity.mjs';
import { requestStats } from '../src/request-stats.mjs';
import '../public/journal.js';

const hasPython =
  spawnSync(
    process.platform === 'win32' ? 'python' : 'python3',
    ['-B', '-I', '-S', '-c', 'import sys; sys.exit(sys.version_info < (3,11))'],
    { windowsHide: true },
  ).status === 0;

test('首问按主对话去重，较早记录替换较晚记录，私有输入不进入报告', () => {
  const map = new Map();
  const profile = activity(2026, map);
  profile.message('修订', '2026-04-01T15:00:00', 't1', 'id2');
  profile.message('请查官方来源并验证代号 PRIVATETEST', '2026-04-01T14:00:00', 't1', 'id1');
  profile.message('上次的数据', '2025-04-07T14:00:00', 't2', 'id1');
  profile.message('字符'.repeat(5000), '2026-04-02T14:00:00', 't3', 'id1');
  assert.equal(map.size, 2);
  assert.match(map.get('t1')[0], /PRIVATETEST/);
  assert.equal(map.get('t3')[1], true);
  assert.equal(map.get('t3')[0].length, 8192);
  assert.doesNotMatch(JSON.stringify(profile.finish()), /PRIVATETEST|id1/);
});

test('不分析文字时不会启动首问统计', async () => {
  assert.equal(await requestStats(null, assert.fail), null);
  assert.equal(await requestStats(new Map(), assert.fail), null);
});

test('600 项版本只返回首问计数，日记不携带统计和文本', { skip: !hasPython }, async () => {
  const map = new Map([['privateThread', ['帮我修复一个 BUG，添加测试并反复验证。PRIVATEINPUT', false]]]);
  let output = '';
  const stats = await requestStats(map, (s) => (output += s));
  assert.equal(map.size, 0);
  assert.equal(stats.fields, 600);
  assert.equal(stats.requestFields, 207);
  assert.equal(Object.keys(stats.counts).length, 12);
  assert.deepEqual(stats.counts.demand_mutation, [1, 1]);
  assert.deepEqual(stats.counts.has_verification_request, [1, 1]);
  assert.doesNotMatch(output + JSON.stringify(stats), /privateThread|PRIVATEINPUT|帮我修复/);
  const day = await YearJournal.exportDay({
    requestStats: stats,
    date: '2026-03-01',
    timeZone: 'UTC',
    startAt: '2026-03-01T00:00:00.000Z',
    endAt: '2026-03-02T00:00:00.000Z',
    userTurns: 1,
    agentCount: 1,
    rootAgents: 1,
    toolCalls: 2,
    tasks: [],
  });
  assert.doesNotMatch(JSON.stringify(day), /task-features|demand_mutation|requestStats|PRIVATEINPUT/);
  assert.deepEqual(day.consent, { store: false, statistics: false, publicSummary: false });
});
