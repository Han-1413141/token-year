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

test('每组只记一条，分母跳过无法判断的首问，所有字段都只输出计数', { skip: !hasPython }, async () => {
  const mixed = [
    '例如参考 https://example.invalid/PRIVATESOURCE ，请先核对官方文档再修改。',
    '只改排版，保留原样。等我确认，不要发布，不要联网。按模板输出表格，给出可编辑版本，注明来源。',
    '预期结果通过测试，至少 3 条。比较方案，权衡成本，反复验证，根据反馈修改。',
    '其余你自行选择，不用问我。报错信息为碰撞。',
  ].join('');
  const map = new Map([
    ['privateThread1', [mixed, false]],
    ['privateThread2', ['你好', false]],
    ['privateThread3', ['https://example.invalid/PRIVATEURL', false]],
  ]);
  const stats = await requestStats(map, () => {});
  assert.equal(map.size, 0);
  assert.equal(stats.analyzed, 3);
  assert.equal(Object.keys(stats.signals).length, 168);
  assert.equal(Object.keys(stats.dimensions).length, 10);
  assert.deepEqual(stats.dimensions.materials, { hits: 2, measured: 3 });
  for (const key of [
    'steps', 'acceptance', 'scope', 'safeguards', 'format',
    'sources', 'comparison', 'iteration', 'autonomy',
  ]) {
    assert.deepEqual(stats.dimensions[key], { hits: 1, measured: 2 }, key);
  }
  assert.deepEqual(stats.signals[564], [1, 2]);
  assert.deepEqual(stats.signals[565], [1, 2]);
  assert.deepEqual(stats.signals[564], stats.counts.brief_multi_pass);
  assert.equal(stats.signals[301][1], 1); // Only the fault description can be checked for expected behavior.
  assert.ok(stats.signals[26][0] > stats.signals[26][1]); // A single prompt can name several constraint types.
  for (const [id, bucket] of Object.entries(stats.signals)) {
    assert.match(id, /^[1-9]\d*$/);
    assert.ok(bucket.every((x) => Number.isSafeInteger(x) && x >= 0));
    const measured = bucket.at(-1);
    assert.ok(measured > 0 && measured <= stats.analyzed);
    if (bucket.length > 2) assert.equal(bucket.slice(0, -1).reduce((a, b) => a + b), measured);
  }
  for (const id of [5, 15, 17, 20, 22, 27, 28, 42, 44, 124, 554, 569, 597, 600]) {
    assert.equal(stats.signals[id], undefined);
  }
  assert.doesNotMatch(JSON.stringify(stats), /PRIVATE|privateThread|example\.invalid|排版|权衡|碰撞/);
});

test('仅网址时仅有材料线索，不能把缺失的条件算作否定', { skip: !hasPython }, async () => {
  const map = new Map([['url', ['https://example.invalid/item', false]]]);
  const stats = await requestStats(map, () => {});
  assert.deepEqual(stats.dimensions, { materials: { hits: 1, measured: 1 } });
  assert.deepEqual(stats.counts.brief_multi_pass, [0, 0]);
  assert.equal(stats.signals[564], undefined);
  assert.equal(stats.signals[301], undefined);
});

test('只读长输入的前缀，保留截断标记，跳过全文材料占比', { skip: !hasPython }, async () => {
  const map = new Map([
    ['veryLong', ['a'.repeat(8191) + '🦄' + '修改文件'.repeat(50000), false]],
    ['clipped', ['检查', true]],
  ]);
  const stats = await requestStats(map, () => {});
  assert.equal(stats.shortened, 2);
  assert.equal(stats.signals[552], undefined);
  assert.equal(stats.counts.demand_mutation[0], 0);
});

test('Python 拒绝输入后放弃整次统计，释放文本且日志不含输入', async () => {
  const map = new Map([
    ['privateThread', ['PRIVATEINPUT', false]],
    ['invalid', ['', false]],
  ]);
  let output = '';
  assert.equal(await requestStats(map, (s) => (output += s)), null);
  assert.equal(map.size, 0);
  assert.match(output, /基础统计仍可使用/);
  assert.doesNotMatch(output, /privateThread|PRIVATEINPUT|Traceback/);
});
