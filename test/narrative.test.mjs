import test from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { join } from 'node:path';
import { validBrief } from '../public/brief-privacy.js';

const root = join(import.meta.dirname, '..');
const marker = 'PrivateNarrativePayload';
const program = [
  'import json,sys',
  'from pathlib import Path',
  'sys.path.insert(0,"src")',
  'from modelcost_stats.narrative import describe',
  'from modelcost_stats.code_apis import FIELDS',
  'from modelcost_stats.code_logic import FIELDS as LOGIC',
  'from modelcost_stats.patch_evidence import ConfirmedEdits',
  'from modelcost_stats.research import extract_research_task, research_dictionary',
  'base=json.loads(Path("docs/followup-example.json").read_text(encoding="utf-8"))',
  'def project(job):',
  '    if job.get("poison") is not None:',
  '        row=dict.fromkeys(research_dictionary()["fields"], job["poison"])',
  '    elif "raw" in job:',
  '        task={**(base if job.get("followup") else {}), **job["raw"]}',
  '        if job.get("confirmed"): task["_edits"]=ConfirmedEdits(task["_edits"])',
  '        row=extract_research_task(task)',
  '    else: row={}',
  '    row.update(job.get("signals",{}))',
  '    copy=row.copy()',
  '    result=describe(row,job.get("context",""))',
  '    assert row==copy and isinstance(result,str)',
  '    return result',
  'public = []',
  'for key,spec in FIELDS.items():',
  '    if not key.endswith("_top"): continue',
  '    for allowed in spec[4]:',
  '        row={"logic_sample_snippets":1,"code_api_snippets":1, key:allowed,key[:-3]+"calls":1}',
  '        assert allowed in describe(row)',
  '        public.append(describe(row))',
  'for language in LOGIC["logic_language"][4]:',
  '    public.append(describe({"logic_user_snippets":1,"logic_language":language}))',
  'print(json.dumps({"stories":[project(x) for x in json.load(sys.stdin)], "public":public}))',
].join('\n');
const python = process.platform === 'win32' ? 'python' : 'python3';
function stories(jobs) {
  const { status, stdout, stderr } = spawnSync(python, ['-X', 'utf8', '-B', '-I', '-c', program], {
    cwd: root, encoding: 'utf8', input: JSON.stringify(jobs), timeout: 30000, windowsHide: true,
  });
  assert.ok(!(stdout + stderr).includes(marker), 'private text must never appear in output');
  assert.equal(status, 0, stderr);
  return JSON.parse(stdout);
}

const sample = {
  language: 'python',
  text: 'import sqlite3\n' +
    'def ' + marker + '(secret):\n    return sqlite3.connect("C:/Users/PrivateAccount/sample.db")',
};
const answer = {
  role: 'assistant',
  content: '~~~python\nimport asyncio\nasync def ' + marker + '(queue):\n' +
    '    try:\n        await asyncio.gather(*queue)\n    except OSError:\n        pass\n~~~',
};
const request = {
  role: 'user',
  content: '修复后端数据库故障，补充测试，优化异步并发性能，检查边界条件。' +
    '请先让我确认，不要部署。联系人虚构甲 user@example.invalid\n~~~python\n' + sample.text + '\n~~~',
};
const sources = { _edits: [sample] };
const focused = { task_kind_bugfix: true, task_topic_frontend: true, task_goal_test_run: true };
const batch = stories([
  { raw: { messages: [request, answer], task_id: marker, user_id: marker }, followup: true },
  { signals: { ...focused, pattern_mid_expansion: 2, process_failed_tool_same_kind_later_n: 1,
    after_final_n: 1, after_correction_only_n: 1, after_correction_replied_n: 1 } },
  { raw: { messages: [request] } },
  { raw: { messages: [answer] } },
  { raw: { code: [sample] } },
  { raw: sources },
  { raw: sources, confirmed: true },
  { raw: { ...sources, messages: [request, answer], code: [sample] }, confirmed: true },
  { signals: { turns_completed: 4, final_messages: 4, after_feedback_n: 0, after_final_n: 4 } },
  {},
  { signals: focused, context: marker + ' fix me 987654321' },
  { poison: marker },
  { poison: [marker] },
  { signals: { ...focused, logic_sample_snippets: 1, code_api_snippets: 1, code_api_database_calls: 9,
    code_api_database_top: 'requests.get', code_api_io_top: 'os.open' + marker,
    code_api_io_calls: 3, model_label: marker, logic_language: marker, user_id: marker,
    task_cost_usd: 4812.23, duration_ms: 4983170, wall_ms: 4983170, total_tokens: 8736789 } },
  { raw: { taskKind: 'data_cleaning', status: 'failed' } },
  { raw: { messages: [{ role: 'user', content: '检索论文，核对引用来源，写一份研究报告。请给出报告和表格，并注明出处。' },
    { role: 'assistant', content: marker }, { role: 'user', content: '另外增加一份汇总表。' }] } },
  { signals: { task_kind_feature: true, task_topic_mobile: true, turns_aborted: 1,
    after_followup_status: 'right_censored', after_followup_window: 'd7' } },
  { signals: { task_kind_declared: 'research_synthesis', after_attempts: 87,
    after_first_delivery_ms: 1203123, time: marker, taskCost: marker } },
  { signals: { task_kind_data_analysis: true, brief_coverage: 'full', brief_per_item_result: true,
    criterion_independent_check: true, require_traceability: true, tool_search_count: 1789 } },
]);
const [rich, posted, onlyUser, onlyReply, onlySample, fakeEdit, realEdit, merged, quiet, empty, context,
  poison, badType, forged, records, dialogue, open, sparse, material] = batch.stories;

test('生成内容遵循单行摘要限制，所有允许的公开 API 和代码语言均可通过校验', () => {
  const texts = [...batch.stories, ...batch.public];
  assert.ok(batch.public.length > 100);
  assert.deepEqual(texts.filter(text => !validBrief(text)), []);
});

test('首问、代码依据和验收记录形成完整的脱敏段落', () => {
  assert.ok(rich.length >= 160 && rich.length <= 300, String(rich.length));
  assert.doesNotMatch(rich, /[\n\r]|  /);
  for (const text of ['数据库', '修复', '编写测试', '异常捕获', 'sqlite3.connect', 'asyncio.gather',
    '首次交付未通过', '独立测试', '修改后采用', '随访']) assert.ok(rich.includes(text), text);
  assert.doesNotMatch(rich, /虚构甲|example\.invalid|PrivateAccount|sample\.db|secret|720000|1800000|0\.01|模型编号/);
});

test('明确区分用户输入、助手回复、单独样本与已确认写入', () => {
  assert.match(onlyUser, /用户消息/);
  assert.match(onlyReply, /助手.*回复.*示例/);
  assert.match(onlySample, /仅来自单独提供的样本/);
  assert.doesNotMatch(fakeEdit, /确认写入|sqlite3/);
  assert.match(realEdit, /工具回执确认写入/);
  for (const label of ['用户消息', '助手回复', '单独提供的样本', '工具确认写入']) assert.ok(merged.includes(label));
  for (const text of [onlyUser, onlyReply, onlySample, realEdit, merged]) {
    assert.doesNotMatch(text, /已部署|成功运行|通过验收|已提交|已上线/);
  }
});

test('不回显自由字段、恶意模板、错误类别的公开 API 或精确量值', () => {
  assert.equal(poison, empty);
  assert.equal(badType, empty);
  assert.doesNotMatch(forged, /requests\.get|os\.open|4812|4983170|8736789/);
  assert.doesNotMatch(context, /前端|987654321|fix me/);
  assert.match(context, /修复软件问题/);
});

test('补充信息和再次答复不等于验收，提前结束的随访不等于无缺陷', () => {
  assert.match(posted, /增加了工作内容/);
  assert.match(posted, /再次给出了答复/);
  assert.doesNotMatch(posted, /通过验收|已解决/);
  assert.match(quiet, /最终答复/);
  assert.doesNotMatch(quiet, /通过验收|已解决/);
  assert.match(open, /随访提前结束/);
  assert.doesNotMatch(open, /没有缺陷|未记录到.*缺陷|已完成/);
  assert.ok(empty.length < 50);
});

test('非代码任务写明工作范围和核查条件，弱证据只写已知事实', () => {
  assert.match(records, /数据清理/);
  assert.match(records, /失败/);
  assert.match(dialogue, /检索资料/);
  assert.match(dialogue, /核对事实与来源/);
  assert.match(dialogue, /报告/);
  assert.match(material, /逐项给出结果/);
  assert.match(material, /独立核查/);
  assert.match(material, /可追溯/);
  assert.match(sparse, /研究综合/);
  assert.doesNotMatch(sparse, /1203123|87|首问|验收通过/);
});
