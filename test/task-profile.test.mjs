import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { test } from 'node:test';
import { taskProfile } from '../src/task-profile.mjs';
import { requestStats } from '../src/request-stats.mjs';
import { createDialogueStats } from '../src/dialogue-stats.mjs';
import { createTaskUsage } from '../src/task-usage.mjs';

const python = spawnSync(process.platform === 'win32' ? 'python' : 'python3',
  ['-B', '-I', '-S', '-c', 'import sys; sys.exit(sys.version_info < (3, 11))'], { windowsHide: true });

test('分类仅在本地与同会话的后续提问、主回合和用量关联', { skip: python.status !== 0 }, async () => {
  const tasks = taskProfile(), discussion = createDialogueStats();
  const usage = createTaskUsage(2026), time = +new Date(2026,4,5);
  const prompts = new Map([['private_a',['帮我写代码，先分析这个算法，再检查边界，运行测试。',false]],
    ['private_b',['请翻译这段话',false]]]);
  for (const key of [...prompts.keys()].reverse()) {
    usage.start(key,time);
    discussion.add(key,time,prompts.get(key)[0]);
  }
  discussion.add('private_a',time+1,'请重新做一遍');
  tasks.main('private_a',1000,false);
  tasks.main('private_c',59000,true);
  usage.add('private_b',{at:time,n:400,model:'private-model'});
  const [first, later] = await Promise.all([requestStats(prompts, () => {}, tasks.classify),
    discussion.finish(() => {},tasks.dialogue)]);
  assert.equal(first.analyzed,2);
  assert.equal(later.followups,1);
  const out = tasks.finish(usage);
  assert.equal(out.count,2);
  assert.equal(out.rows.length,2);
  const priced = out.rows.find(r => r.tokens);
  assert.equal(priced.category,'translation');
  assert.equal(priced.tokens,400);
  assert.equal(priced.later,0);
  assert.equal(priced.cny,null);
  assert.equal(out.rows.find(r => r.later).durationMs,1000);
  assert.doesNotMatch(JSON.stringify([first,later,out]),/private|重新做|写代码|classes|profiles/);
});

test('未知复杂度不计高档分母，无对话数据不当作已测', () => {
  const tasks = taskProfile();
  tasks.classify('a', 0, 2);
  tasks.classify('b', 12, 3);
  const result = tasks.finish(createTaskUsage(2026));
  assert.deepEqual([result.count,result.known,result.kinds,result.high],[2,1,1,1]);
  assert.ok(result.rows.every(x => x.measured === 0 && !x.active));
});

test('首问代码证据留给本机分类，只有载荷的追问及没有结束记录的回合不进入分母',
  {skip: python.status !== 0}, async () => {
    const { activity } = await import('../src/activity.mjs');
    const usage = createTaskUsage(2026), tasks = taskProfile();
    const dialogue = createDialogueStats(), prompts = new Map();
    const a = activity(2026, prompts, '2026-12-31', {dialogue});
    a.message('请分析这段代码\n```python\nprint(1)\n```','2026-06-28T04:00:00','a','r');
    a.message('https://example.org/secret','2026-06-28T04:01:00','a','r1');
    a.finish();
    tasks.main('a',null,null);
    await requestStats(prompts, () => {}, tasks.classify);
    await dialogue.finish(() => {}, tasks.dialogue);
    const result = tasks.finish(usage);
    assert.equal(result.high,1);
    assert.equal(result.rows[0].category,'coding');
    assert.equal(result.rows[0].ended,0);
    assert.equal(result.rows[0].later,1);
    assert.equal(result.rows[0].eligible,0);
    assert.doesNotMatch(JSON.stringify(result), /print|secret/);
  });
