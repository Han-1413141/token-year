import test from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { join } from 'node:path';
import { validBrief } from '../public/brief-privacy.js';

const project = [
  'import copy, json, sys',
  'from types import SimpleNamespace',
  'sys.path.insert(0, "src")',
  'from modelcost_stats.outcome_story import outcome_sections, outcome_story',
  'from modelcost_stats.research import extract_research_task',
  'def project(job):',
  '    raw = job["raw"]',
  '    if "last_final" in job: raw["_codex"] = SimpleNamespace(last_final=job["last_final"])',
  '    row = job["row"] if "row" in job else extract_research_task(raw)',
  '    saved = copy.deepcopy((row, raw))',
  '    result = outcome_story(row, raw=raw)',
  '    assert result == "".join(outcome_sections(row, raw=raw))',
  '    assert saved == (row, raw)',
  '    return result',
  'print(json.dumps([project(job) for job in json.load(sys.stdin)], ensure_ascii=False))',
].join('\n');

function stories(jobs) {
  const result = spawnSync(process.platform === 'win32' ? 'python' : 'python3',
    ['-I', '-B', '-S', '-X', 'utf8', '-c', project], {
      cwd: join(import.meta.dirname, '..'), input: JSON.stringify(jobs),
      timeout: 30000, windowsHide: true, encoding: 'utf8',
    });
  assert.doesNotMatch(result.stdout + result.stderr, /NeverExpose|私有姓名|虚构甲|保密材料|987654/);
  assert.equal(result.status, 0, result.stderr || String(result.error));
  const results = JSON.parse(result.stdout);
  for (const text of results.filter(Boolean)) {
    assert.match(text, /^[\u4e00-\u9fff，。、]+。$/u);
    assert.ok(text.length <= 230);
    assert.ok(validBrief('用户请助手整理材料并提交结果。' + text), text);
  }
  return results;
}

const user = { role: 'user', content: '请根据材料完成任务，交付报告和图表。' };
const assistant = (content, extra) => ({ role: 'assistant', content, ...extra });
const job = (content, raw = {}) => ({ raw: { messages: [user, assistant(content)], ...raw } });
const meta = { source: 'human_report', coverage: 'complete', timing: 'after_execution' };

test('相同首问下按末次答复区分修订稿、研究证据、补丁和数据成果', () => {
  const [writing, research, code, data, table, english] = stories([
    job('已修订正文。已导出修订稿和演示文稿。'),
    job('已核对来源，并整理了参考文献，未找到可靠证据。'),
    job('已修复登录问题。已生成补丁和测试用例，单元测试通过，集成测试尚未执行。'),
    job('已去除重复记录，生成了汇总表和图表。'),
    job('|虚构甲|保密材料|\n|---|---|\n|甲|乙|'),
    job('I fixed the issue. Regression tests failed. Not yet deployed.'),
  ]);
  assert.match(writing, /答复列出了修订稿和演示文稿。助手报告已修订文稿/);
  assert.match(research, /参考来源。助手报告已核对资料来源，未找到可靠依据/);
  assert.match(code, /补丁和测试用例。助手报告已修复问题，有测试通过，仍有项目未核验/);
  assert.match(data, /数据表和图表。助手报告已去除重复数据/);
  assert.match(table, /答复列出了表格/);
  assert.match(english, /助手报告已修复问题，有测试未通过，尚未发布/);
  for (const text of [writing, research, code, data, table, english]) {
    assert.doesNotMatch(text, /独立|通过验收|已采用|任务登记为已完成|最终答复/);
  }
});

test('答复声称通过、检查未执行、已验收但未采用及外因中止各有依据', () => {
  const claim = '已更新代码。测试全部通过。';
  const tools = [{ kind: 'terminal', _action: 'test', status: 'success' }];
  const [self, pending, skipped, unused, conflict, stopped, toolsOnly] = stories([
    job(claim, { tools }),
    job('已生成报告，尚未验收。', { tools }),
    job('没有运行测试。', { observations: { validation: { meta, criteriaPlanned: 2,
      criteriaExecuted: 0, criteriaPassed: 0, planBasis: 'before_execution' } } }),
    job(claim, { status: 'success', evaluation: 'tests', verified: true,
      checks_total: 4, checks_passed: 4, delivery: { meta, adoption: 'unused' } }),
    job(claim, { status: 'success', evaluation: 'tests', verified: true, checks_total: 4, checks_passed: 2 }),
    job('权限不足，无法完成交付。', { status: 'failed', evaluation: 'tests', verified: true,
      progress: { phase: 'ended', reason: 'environment' } }),
    job('收到。', { tools }),
  ]);
  assert.equal(self, '助手报告已修改代码，测试已通过。');
  assert.match(pending, /助手报告仍待验收/);
  assert.match(skipped, /未核验。约定的检查尚未执行/);
  assert.match(unused, /最终通过了独立测试。成果未被采用/);
  assert.match(conflict, /检查记录不一致/);
  assert.match(stopped, /交付尚未完成.*仍需授权.*外部原因中止/);
  assert.equal(toolsOnly, '');
  for (const text of [pending, skipped, conflict, stopped]) {
    assert.doesNotMatch(text, /通过了独立|未通过独立|通过验收|获原样采用/);
  }
});

test('纠错后采用修改版，保留人工接手、返工、回滚、重开及提前截止的后续记录', () => {
  const [revised, open] = stories([{
    raw: {
      messages: [user, assistant('已导出初稿。'), { role: 'user', content: '正文有误，请修改。' },
        assistant([{ type: 'output_text', text: '已按反馈重新修订正文，已生成修订稿。' }], { _phase: 'final' })],
      attempts: 3, reworkCount: 1, revisionCount: 2, events: [{ kind: 'rollback', count: 1 }],
      status: 'success', verified: true, evaluation: 'review',
      delivery: { meta, firstAcceptance: 'failed', adoption: 'edited', postDeliveryHandoff: 'human',
        postDeliveryReworkMs: 4567, postDeliveryRepairCount: 2, postDeliveryRollbackCount: 1 },
      observations: { followup: { meta: { ...meta, timing: 'followup' }, status: 'right_censored',
        windowDays: 30, observedDays: 5, reopenedCount: 1, delayedDefectCount: 1 } },
    },
  }, job('已修复故障。', { status: 'success', verified: true, evaluation: 'tests',
    observations: { history: { meta, activeReopen: true, reopenedCount: 1 } } })]);
  for (const word of ['按反馈修订', '修订稿', '返工', '回滚', '首次交付未通过', '最终通过了独立人工复核',
    '修改后采用', '人工接手', '人工返工', '提前结束', '重开', '缺陷']) assert.ok(revised.includes(word), word);
  assert.doesNotMatch(revised, /初稿|未记录到/);
  assert.match(open, /任务已重开/);
  assert.doesNotMatch(open, /通过了独立|已验收/);
});

test('排除无关角色、非最终阶段、命令源码、引文、条件句、否定和截断内容', () => {
  const claim = '已修复，测试通过。';
  const cases = [
    { messages: [user] },
    { messages: [user, assistant(claim), { role: 'user', content: '新的任务，请查证。' }] },
    { messages: [user, assistant('上一项。'), { role: 'user', content: '新任务，处理故障。' }, assistant(claim)] },
    { messages: [user, assistant(claim, { isForwarded: true })] },
    { messages: [user, assistant(claim), assistant('正在处理。', { _phase: 'async' })] },
    ...[{ phase: 'commentary' }, { _phase: 'unknown' }, { _phase: 'async' }, { delivery: 'async' },
      { tool_calls: [{}] }, { role: 'tool' }, { role: 'developer' }].map(extra => ({
      messages: [user, assistant(claim, extra)],
    })),
    ...['已提交验收申请。', '如果测试通过，就生成报告。', '我没说测试通过。',
      '不能确认已经修复。', '测试通过了吗？', '测试通过后再部署。', '计划生成报告。',
      '“已修复，测试通过。”', '~~~python\nprint("已修复，测试通过。")\n~~~',
      '> 已修复，测试通过。', '暂不确定测试通过与否。', 'Tests passed?',
      'I cannot confirm that all tests passed.', claim + '字'.repeat(16800),
      '“随附说明。测试通过。已修复。”', '测试过程引用如下。引用：\n已修复，测试通过。',
      '<blockquote>已修复，测试通过。</blockquote>', '系统：已修复，测试通过。',
      '示例\n' + '\n'.repeat(16000) + '结束',
    ].map(content => job(content).raw),
    { messages: [user, assistant(null)] }, { messages: [null] }, { messages: {} },
    { messages: [...Array(512).fill(user), assistant(claim)] },
  ];
  assert.deepEqual(stories(cases.map(raw => ({ row: {}, raw }))), cases.map(() => ''));
});

test('分别保留未运行、部分通过和失败，等待或否认失败不构成检查结论', () => {
  const [skipped, mixed, partial, ...unrated] = stories([
    job('单元测试通过，未运行集成测试。'),
    job('单元测试通过，端到端测试没通过。'),
    job('只有部分测试通过。'),
    ...['等待测试通过。', '无测试通过。', '没有验收失败。', 'No tests failed.',
      '没有任何测试失败。', 'No acceptance checks failed.', '等待单元测试通过。'].map(t => job(t)),
  ]);
  assert.equal(skipped, '助手报告有测试通过，仍有项目未核验。');
  assert.equal(mixed, '助手报告检查中既有通过也有失败。');
  assert.equal(partial, '助手报告部分测试通过。');
  for (const text of unrated) assert.equal(text, '');
});

test('原生答复以最后一轮闭合为准，忽略整会话的历史答复计数', () => {
  const fixture = { raw: { messages: [user, assistant('已修复。', { _phase: 'final' })] } };
  const row = { after_final_n: 4 };
  const [open, missing, notFinal, closed] = stories([
    { ...fixture, row, last_final: false },
    { raw: { ...fixture.raw, _codex: {} }, row },
    { raw: { messages: [user, assistant('已修复。', { _not_final: true })] }, row },
    { ...fixture, row: { after_final_n: 0 }, last_final: true },
  ]);
  assert.deepEqual([open, missing, notFinal], ['', '', '']);
  assert.equal(closed, '助手报告已修复问题。');
});

test('只依据完整的实际检查记录区分已检项目与全部计划项', () => {
  const validation = (executed, passed, coverage = 'complete') => job('收到。', { observations: {
    validation: { meta: { ...meta, coverage }, planBasis: 'before_execution', independence: 'self_check',
      criteriaPlanned: 4, criteriaExecuted: executed, criteriaPassed: passed },
  } });
  const [part, incomplete, failed] = stories([
    validation(2, 2), validation(4, 4, 'partial'), validation(4, 3),
  ]);
  assert.match(part, /自查.*只执行了一部分，已检项均通过/);
  assert.equal(incomplete, '');
  assert.match(failed, /自查.*有未通过项/);
  assert.doesNotMatch(part + failed, /通过验收|通过了独立/);
});

test('仅从链接标题识别交付物，替换敏感载荷不改变输出', () => {
  const [first, other] = stories([
    job('[修订稿](C:/私有姓名/保密材料.docx)\n已按反馈修改。联系人虚构甲，电话987654321。'),
    job('[修订稿](https://example.invalid/NeverExpose.docx)\n已按反馈修改。secret=NeverExpose'),
  ]);
  assert.equal(first, other);
  assert.match(first, /修订稿.*按反馈修订/);
});
