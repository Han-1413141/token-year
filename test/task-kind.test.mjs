import test from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { join } from 'node:path';

const root = join(import.meta.dirname, '..');
const marker = 'PrivateTaskLabelMustNotEscape';
const python = process.platform === 'win32' ? 'python' : 'python3';
const program = [
  'import json,sys',
  'sys.path.insert(0,"src")',
  'from modelcost_stats import task_kind as kinds, feature_dictionary',
  'from modelcost_stats.native import Signals',
  'from modelcost_stats.research import research_dictionary, extract_research_task',
  'from modelcost_stats.extractor import request_only, extract_task',
  'base = feature_dictionary()["fields"]',
  'assert len(base) == 600 and len(request_only(extract_task({}))) == 207',
  'schema = research_dictionary()["fields"]',
  'assert len(kinds.FIELDS) == 52 and len(kinds.AT_REQUEST) == 51',
  'assert kinds.FIELDS.keys() - kinds.AT_REQUEST == {"task_kind_declared"}',
  'assert all(schema[k]["at_request"] == (k in kinds.AT_REQUEST) for k in kinds.FIELDS)',
  'def project(task):',
  '    if task is None: return kinds.extract(None, {})',
  '    if task.pop("simulate_resumed",False): task["_codex"] = Signals({},True)',
  '    try:',
  '        if task.pop("invalid",False):',
  '            kinds.extract(task,{})',
  '            raise AssertionError("accepted invalid task type")',
  '        row = extract_research_task(task)',
  '        return {k:row[k] for k in kinds.FIELDS}',
  '    except ValueError as error:',
  '        if str(error) != "任务类型不在公开目录内": raise',
  '        return "rejected"',
  'print(json.dumps([project(t) for t in json.load(sys.stdin)]))',
].join('\n');
const request = (content, extra = {}) => ({ messages: [{ role: 'user', content }], ...extra });
function read(...records) {
  const { status, stdout, stderr } = spawnSync(python, ['-X', 'utf8', '-B', '-I', '-c', program], {
    cwd: root, encoding: 'utf8', windowsHide: true, timeout: 30000,
    input: JSON.stringify(records.map(r => typeof r === 'string' ? request(r) : r)),
  });
  assert.ok(!(stdout + stderr).includes(marker));
  assert.equal(status, 0, stderr);
  return JSON.parse(stdout);
}
const keys = row => Object.keys(row).filter(key => row[key] === true);
const empty = row => Object.values(row).every(value => value === null);

const examples = {
  feature: '实现批量导出功能', bugfix: '修复数据库报错', refactor: '重构消息队列',
  test: '请补充单元测试', docs: '更新 API 文档', tooling: '请安装构建工具',
  writing_draft: '写一份报告', writing_edit: '润色第二段', translation: '翻译成法文',
  research_search: '搜索三篇论文', research_synthesis: '整理文献综述', fact_check: '核对引用来源',
  data_cleaning: '清洗数据并去重', data_analysis: '分析销售数据', data_visualization: '绘制折线图',
  visual_design: '设计海报', media_editing: '剪辑视频', product_design: '设计交互原型',
  office_document: '制作演示文稿', office_workflow: '归档附件', content_operation: '策划公众号内容',
  support_case: '回复客户投诉', project_planning: '制定项目计划', learning_material: '编写教案',
  learning_support: '讲解这道题',
};

test('25 类工作可从首问独立命中，26 种 ModelCost 声明只保留在事后列', () => {
  const kinds = [...Object.keys(examples), 'other_work'];
  const rows = read(...Object.values(examples), ...kinds.map(taskKind => ({ taskKind })));
  for (const [i, kind] of Object.keys(examples).entries()) {
    assert.equal(rows[i].task_kind_text, kind, kind);
    assert.equal(rows[i]['task_kind_' + kind], true, kind);
    assert.equal(rows[i].task_kind_count, 1);
    assert.equal(rows[i].task_kind_declared, null);
  }
  for (const [i, kind] of kinds.entries()) {
    const { task_kind_declared: declared, ...rest } = rows[25 + i];
    assert.equal(declared, kind);
    assert.ok(empty(rest));
  }
});

test('工作类型、执行目标和主题可以重叠，同类重复只计一次', () => {
  const [row, run, advisory, data, article] = read(
    '修复前端登录错误，修复并发死锁，重构数据库查询，补充单元测试并运行回归测试，不要部署。',
    'Review the patch and debug the backend service. Run tests. Do not deploy.',
    'Explain how to deploy SQL to Kubernetes.',
    'Clean the CSV, analyze the data, and plot a histogram.',
    'Write an article about API security. Do not write any tests.');
  assert.equal(row.task_kind_text, 'mixed');
  assert.equal(row.task_kind_count, 3);
  assert.equal(row.task_topic_count, 4);
  assert.deepEqual(keys(row), ['task_kind_bugfix', 'task_kind_refactor', 'task_kind_test',
    'task_goal_test_run', 'task_topic_frontend', 'task_topic_database',
    'task_topic_concurrency', 'task_topic_verification']);
  assert.equal(row.task_goal_deploy, false);
  assert.equal(run.task_kind_bugfix, false);
  assert.equal(run.task_kind_test, false);
  assert.equal(run.task_goal_test_run, true);
  assert.equal(run.task_goal_debug, true);
  assert.equal(run.task_goal_code_review, true);
  assert.equal(run.task_goal_deploy, false);
  assert.deepEqual(keys(advisory), ['task_topic_database', 'task_topic_cloud']);
  assert.equal(data.task_kind_count, 3);
  assert.equal(data.task_kind_data_cleaning, true);
  assert.equal(data.task_kind_data_analysis, true);
  assert.equal(data.task_kind_data_visualization, true);
  assert.deepEqual(keys(article), ['task_kind_writing_draft', 'task_topic_backend', 'task_topic_security']);
});

test('七项具体操作和十六个主题可分别核对，要求说明不算要求执行', () => {
  const [app, cloud, training, media, advice, guide] = read(
    '检查代码并调试后端接口，运行回归测试。修复前端并发问题。',
    '迁移数据库和文件存储，部署到云服务，优化性能和内存。',
    '训练模型，分析数据，排查网络故障，设计移动端的自动化工作流。',
    '检索论文，编辑视频，核对权限。',
    '请只解释如何部署前端。',
    'Could you please explain how to fix the database bug and deploy it?',
  );
  const all = new Set([app, cloud, training, media].flatMap(keys));
  assert.equal(Array.from(all).filter(k => k.startsWith('task_goal_')).length, 7);
  assert.equal(Array.from(all).filter(k => k.startsWith('task_topic_')).length, 16);
  assert.equal(app.task_topic_database, false);
  assert.equal(cloud.task_topic_data_processing, false);
  assert.equal(training.task_topic_cloud, false);
  assert.equal(media.task_goal_deploy, false);
  assert.deepEqual(keys(advice), ['task_topic_frontend']);
  assert.deepEqual(keys(guide), ['task_topic_database']);
});

test('首问可见语段与真实结算相互独立，后来的反馈和工具无法改写首问', () => {
  const first = '请修复前端按钮。';
  const [one, two, three] = read(first, {
    taskKind: 'research_search', status: 'failed', rating: 1, tools: [{ kind: 'database' }],
    messages: [
      { role: 'system', content: 'Apply database migrations.' },
      { role: 'user', content: first },
      { role: 'assistant', content: '已训练模型' },
      { role: 'user', content: '增加搜索功能并部署' },
    ],
  }, request([{ type: 'input_text', text: first }, { type: 'image', text: 'deploy to cloud' }]));
  assert.equal(two.task_kind_declared, 'research_search');
  assert.deepEqual(one, { ...two, task_kind_declared: null });
  assert.deepEqual(one, three);
  assert.deepEqual(keys(one), ['task_kind_bugfix', 'task_topic_frontend']);
});

test('正文、命令、示例、引语、转发、身份信息不会触发执行目标', () => {
  const blocked = 'Fix a frontend bug, write tests, and deploy to the cloud.';
  const rows = read(
    '请翻译以下文本：' + blocked, 'Translate into Japanese: ' + blocked, '请翻译“' + blocked + '”',
    '请翻译。\n> ' + blocked, '请翻译。\n~~~js\n' + blocked + '\n~~~',
    '请翻译。\nExample: ' + blocked, '请翻译。\n示例：\n' + blocked,
    '请翻译。\n------ Forwarded message ------\n' + blocked, '请翻译。<example>' + blocked + '</example>',
    '请翻译。\nconst target = "' + blocked + '";', '请翻译。\n' + '\u0060' + blocked + '\u0060',
    '请翻译。https://example.org/deploy/database/' + marker + ' secret=frontend owner@database.com',
    '请翻译。C:\\backup\\frontend\\deploy\\database\\' + marker + '.txt');
  for (const row of rows) assert.deepEqual(keys(row), ['task_kind_translation']);
});

test('无首问、辅助回答、截断、续办和转发留空，错误声明拒绝且不回显', () => {
  const text = '修复前端错误并部署。';
  const rows = read(null, {}, { messages: [{ role: 'assistant', content: text }] },
    { messages: [{ role: 'user', content: text, _answer: true }, { role: 'user', content: text }] },
    { messages: [{ role: 'user', content: text, source: { forwardedBy: marker } }] },
    request([{ type: 'image', text }]), request(text, { continuation: true }),
    request(text, { simulate_resumed: true }), request(text, { source: 'agent' }),
    request(text, { turn_trigger: 'resume_interrupted_task' }), '继续修复前端。', 'Resume the deployment.',
    '[forwarded] ' + text, '~~~\n' + text, text + 'X'.repeat(17000), '不要部署。',
    { taskKind: marker, invalid: true }, { taskKind: [], invalid: true });
  assert.deepEqual(rows.splice(-2), ['rejected', 'rejected']);
  assert.ok(rows.every(empty));
});

test('常见多语指令能组合识别，否定语段不进入肯定目标', () => {
  const rows = read(
    'Corrige el error de la base de datos, añade pruebas y no despliegues.',
    'Corrige le bug de la base de données et ajoute des tests. Ne déploie pas.',
    'Behebe den Fehler in der Datenbank und schreibe Tests.',
    'バグを修正し、テストを追加してください。デプロイしないでください。',
    '버그를 수정하고 테스트를 추가하세요.', 'Corrija o erro e adicione testes.',
    'Fix the bug and write tests, do not deploy.', '修复故障并补测试。不要部署。',
  );
  for (const row of rows) {
    assert.equal(row.task_kind_bugfix, true);
    assert.equal(row.task_kind_test, true);
    assert.equal(row.task_goal_deploy, false);
    assert.equal(row.task_topic_verification, true);
  }
});
