import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { join } from 'node:path';
import test from 'node:test';
import { validBrief } from '../public/brief-privacy.js';

const marker = 'PrivateStoryCanary';
const user = content => ({ role: 'user', content });
const task = (...messages) => ({ messages: messages.map(m => typeof m === 'string' ? user(m) : m) });
const frontend = '让前端页面能通过后端接口收发数据';
const migration = '让原有的历史记录在迁移后仍可使用';
const request = task('请把前后端联调起来，完成历史数据迁移，保留原有配置和依赖，保持接口向后兼容。' +
  '验证迁移前后的数据条数一致。联系人虚构甲，项目名称 ' + marker + '，文件 C:\\' + marker + '\\report.md。');
const fixture = [
  request,
  task('请把前后端联调起来，完成历史数据迁移，保留原有配置和依赖，保持接口向后兼容。验证迁移前后的数据条数一致。'),
  task('表单提交的数据写入数据库，刷新页面后仍能看到已保存的内容。'),
  task('把扫描件里的表格提取出来，导出成 Excel，保留原版式和公式。提供可编辑的源文件。'),
  task('Please connect the frontend to the backend API. Keep existing configuration and dependencies. ' +
    'Compare row counts before and after migration.'),
  task('请做前后端联调。', { role: 'assistant', content: '已经迁移历史数据，全部测试通过。' },
    '补充一下，保留原来的配置和数据。', '验收时要检查重启后配置仍然生效。', '新任务，迁移历史数据。'),
  task('请帮我从会话日志中统计模型用量和费用。在本机处理数据，只提交脱敏后的汇总信息。'),
  task('请在提交的统计中加入任务摘要，提取代码里的函数和控制逻辑。'),
  task('请做前后端联调，不要迁移历史数据。'),
  task('请迁移历史数据，保留配置和依赖，保留表格公式，提供可编辑源文件，支持一键回滚。' +
    '把每个问题的位置、原因和修改建议逐项列出。验证刷新页面后仍能看到保存的内容。' +
    '核对迁移前后的记录总数。所有回归测试都通过。'),
];
const ignored = [
  null, {}, { messages: [] }, { task_kind_feature: true, task_topic_backend: true },
  task({ role: 'assistant', content: '请做前后端联调。' }),
  task({ role: 'developer', content: '请迁移历史数据。' }, '运行测试。'),
  task('系统消息：请迁移历史数据并保留旧配置。'),
  task('客服对话：客户说请迁移历史记录。'),
  task('客户反馈：请做前后端联调。'),
  task('系统指令：前后端联调。'),
  task('请帮我翻译下面的内容：请保留旧配置。'),
  task('请查看示例：请迁移历史数据并保留原配置。'),
  task('请用例子说明：前后端联调，保留原有配置。'),
  task('代码示例\n迁移历史记录，保留配置。'),
  task('输入如下：\n请前后端联调，迁移历史记录。'),
  task('这是一份“前后端联调、迁移历史记录”的样例。'),
  task('请制作一份讲解前后端联调的教程。'),
  task('请评估把前端和后端接口打通的风险，不要实际开发。'),
  task('先不要改动任何东西，只需要告诉我怎么迁移历史记录。'),
  task('请制定一份前后端联调的方案，交给下一步执行。'),
  task('> 迁移历史数据\n> 保留旧配置'),
  task('~~~python\nprint("迁移历史数据")\n~~~'),
  task('请查看 \x60migrate historical data\x60。'),
  task('请不要做前后端联调，无需迁移历史数据，也不用沿用旧配置。'),
  task('前后端联调和历史数据迁移都不用做。'),
  task('请不要做以下事项：\n前后端联调\n迁移历史数据\n保留配置'),
  task('禁止事项：\n迁移历史数据，保留配置。'),
  task('前后端联调、迁移历史数据并保留原有配置，目前这些都不需要。'),
  task('Out of scope:\nMigrate legacy data and preserve existing configuration.'),
  task('Do not connect the frontend to the backend. Never migrate historical data.'),
  task('迁移历史数据。', '先不要迁移了。'),
  task('运行测试，提交结果，做一次评审。'),
  task({ ...user('迁移历史记录'), _answer: true }),
  task({ ...user('前后端联调'), isForwarded: true }),
  { ...request, source: 'automated', automation_id: marker },
  { ...request, settlement: {} },
  task('迁移历史数据' + marker.repeat(1100)),
];
const program = [
  'import json, runpy, sys',
  'sys.path.insert(0, ".")',
  'from modelcost_stats.context_story import CONTEXT_TEMPLATES, describe_context, valid_context',
  'from modelcost_stats import extract_task',
  'tasks = json.load(sys.stdin)',
  'texts = [describe_context(raw) for raw in tasks]',
  'assert all(valid_context(text) for text in texts)',
  'assert not valid_context(None) and not valid_context([])',
  'assert not valid_context(texts[0] + "任意用户原话。")',
  'assert not valid_context(texts[0] + texts[0])',
  'assert not valid_context("目标是" + "甲" * 261 + "。")',
  'assert not valid_context(texts[0] + "后续要求沿用原来的配置。")',
  'sentences = []',
  'for prefix, separator, maximum, phrases in CONTEXT_TEMPLATES:',
  '    sentences.extend(prefix + p + "。" for p in phrases)',
  '    assert valid_context(prefix + separator.join(phrases[:maximum]) + "。")',
  '    assert not valid_context(prefix + separator.join(phrases[:maximum+1]) + "。")',
  '    assert not valid_context(prefix + separator.join(phrases[:2][::-1]) + "。")',
  'assert all(valid_context(text) for text in sentences)',
  'prepare = runpy.run_path("prepare-stats.py")',
  'base = extract_task(tasks[0])',
  'brief = prepare["prepared"](tasks[0],base,True)["brief"]',
  'assert brief.startswith("【目标】") and texts[0].removeprefix("目标是") in brief.split("【过程】", 1)[0]',
  'assert "brief" not in prepare["prepared"](tasks[0],base,False)',
  'print(json.dumps([texts,sentences,brief]))',
].join('\n');
const result = spawnSync(process.platform === 'win32' ? 'python' : 'python3',
  ['-X', 'utf8', '-B', '-I', '-S', '-c', program], {
    cwd: join(import.meta.dirname, '../src'), input: JSON.stringify([...fixture, ...ignored]),
    encoding: 'utf8', timeout: 30000, windowsHide: true,
  });
assert.ok(!(result.stdout + result.stderr).includes(marker), 'private marker escaped');
assert.equal(result.status, 0, result.stderr);
const [texts, sentences, brief] = JSON.parse(result.stdout);
const [rich, clean, form, document, bilingual, continued, local, summary, negative] = texts;

test('业务目标、保留条件和验收要求各有具体依据，改动专名不会改变摘要', () => {
  assert.equal(rich, clean);
  assert.equal(rich, '目标是' + frontend + '，同时' + migration + '。' +
    '交付时需要沿用原来的配置，继续使用现有依赖，保持接口向后兼容。验收时要核对迁移前后的记录总数。');
  assert.match(form, /表单提交的内容写入数据库。验收时要确认刷新页面后/);
  assert.match(document, /整理成电子表格。交付时需要维持原有的页面布局和排版，保留表格公式和计算关系，提供可继续编辑的源文件/);
  assert.match(bilingual, /前端页面.*后端接口.*配置.*依赖.*核对迁移前后的记录总数/);
  assert.match(local, /会话记录.*模型用量和费用.*本机.*脱敏后的汇总信息/);
  assert.match(summary, /随统计结果提交的文字摘要.*函数结构和控制逻辑/);
});

test('同一任务的补充可以进入摘要，助手自述、另开任务、否定、样例和隐私载荷均不进入', () => {
  assert.equal(continued, '目标是' + frontend + '。后续要求沿用原来的配置，并保留已有数据，并检查重启后原有设置能否继续生效。');
  assert.equal(negative, '目标是' + frontend + '。');
  assert.deepEqual(texts.slice(fixture.length), ignored.map(() => ''));
});

test('固定句可通过提交端隐私过滤，用户原话和路径均不进入真实摘要管线', () => {
  assert.doesNotMatch(brief, /虚构甲|report\.md|C:\\/);
  assert.equal(validBrief(brief), true);
  for (const text of [...texts.slice(0, fixture.length), ...sentences]) {
    assert.ok(text.length > 0 && text.length <= 260 && text.endsWith('。'), text);
    assert.ok(text.split('。').length <= 5, text);
    assert.ok(validBrief(text + '本次记录未提供费用明细。'), text);
  }
});
