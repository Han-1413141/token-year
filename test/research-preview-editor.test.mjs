import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { runInNewContext } from 'node:vm';
import { ResearchSchema } from '../public/research-schema.js';
import { strings } from '../public/research/strings.js';

// Exercise the actual preview transformations without a browser or a network.
const source = readFileSync(new URL('../public/research/study.js', import.meta.url), 'utf8');
const { summary, readSupplement, setSupplement, BriefEditor, explainBin, pageSize } = runInNewContext([
  source.slice(source.indexOf('function summary('), source.indexOf('function resetPreview(')),
  source.slice(source.indexOf('const enumNames ='), source.indexOf('function drawLinks(')),
  source.slice(source.indexOf('const pageSize ='), source.indexOf('let editor = null')),
  source.slice(source.indexOf('const supplements ='), source.indexOf('function outcomeEditor(')),
  '({ summary, readSupplement, setSupplement, BriefEditor, explainBin, pageSize })',
].join('\n'), { ResearchSchema });
const original = '保留旧版接口，修改后重新运行兼容性测试。';

function sample() {
  const columns = ResearchSchema.fields.map(() => []);
  for (const index of ResearchSchema.pairs[0]) {
    columns[index] = ResearchSchema.fields[index].bins.map((_, i) => [5, 10][i] || 0);
  }
  const group = { category: 'pooled', difficulty: 'pooled', model: 'pooled', tasks: 15, columns,
    links: [[0, 0, 0, 5], [0, 1, 1, 10]] };
  return { version: 2, basis: 'tasks', groups: [group], briefs: [{ group: 0, text: original }] };
}

test('preview retains optional joint counts in order and rejects invalid or extra data', () => {
  const data = sample();
  const parse = () => summary(JSON.stringify(data));
  assert.equal(JSON.stringify(parse()), JSON.stringify(data));
  data.groups[0].links[0][3] = 3;
  assert.throws(parse);
  delete data.groups[0].links;
  assert.equal(JSON.stringify(parse()), JSON.stringify(data));
  data.briefs[0].extra = 'not in the schema';
  assert.throws(parse);
});

test('self-reports change only the reviewed text and never accumulate or bypass validation', () => {
  const source = sample();
  const preview = summary(JSON.stringify(source));
  const item = preview.briefs[0];
  for (const review of ['', 'pending', 'passed', 'partial', 'failed']) {
    for (const use of ['', 'asIs', 'edited', 'unused', 'reverted']) {
      setSupplement(item, review, use);
      assert.equal(item.text.split('【用户补充】').length, review || use ? 2 : 1);
      assert.equal(ResearchSchema.valid(preview), true);
      assert.deepEqual(JSON.parse(JSON.stringify(preview)),
        { ...source, briefs: [{ group: 0, text: item.text }] });
    }
  }
  setSupplement(item, 'partial', 'edited');
  assert.equal(item.text, original + '【用户补充】验收部分通过，修改后采用。');
  setSupplement(item, '', '');
  assert.equal(item.text, original);
  item.text = '验'.repeat(900);
  setSupplement(item, 'pending', '');
  assert.equal(ResearchSchema.valid(preview), false);
  setSupplement(item, '', '');
  assert.equal(ResearchSchema.valid(preview), true);
});

test('surrounding edits survive replacement and clearing while manual notes stay untouched', () => {
  const item = { group: 0, text: original };
  setSupplement(item, 'pending', '');
  item.text = '补充说明。' + item.text + '稍后复核。';
  setSupplement(item, 'passed', 'asIs');
  assert.equal(item.text, '补充说明。' + original + '【用户补充】验收通过，原样采用。稍后复核。');
  const imported = { ...item };
  setSupplement(item, '', '');
  assert.equal(item.text, '补充说明。' + original + '稍后复核。');
  setSupplement(item, 'failed', '');
  item.text = item.text.replace('验收未通过', '仍需人工核对输出');
  for (const manual of [item, imported]) {
    const before = manual.text;
    assert.equal(readSupplement(manual), null);
    setSupplement(manual, 'passed', 'edited');
    setSupplement(manual, '', '');
    assert.equal(manual.text, before);
  }
});

test('all research locales explain the counts and label every optional outcome', () => {
  assert.equal(Object.keys(strings).length, 39);
  for (const [code, copy] of Object.entries(strings)) {
    assert.match(copy.linkInfo, /5/, code);
    assert.match(copy.drop, /8 MiB.*256 KiB/u, code);
    assert.match(copy.invalid, /8 MiB/u, code);
    assert.match(copy.brief.size, /8 MiB/u, code);
    assert.doesNotMatch(copy.brief.sample, /24/, code);
    assert.ok(!('duplicate' in copy.brief));
    assert.deepEqual(Object.keys(copy.brief), Object.keys(strings.en.brief), code);
    for (const label of Object.values(copy.brief)) assert.ok(label.trim(), code);
    assert.deepEqual(Object.keys(copy.outcome), Object.keys(strings.en.outcome), code);
    for (const label of [copy.links, copy.linkTasks, ...Object.values(copy.outcome)]) {
      assert.ok(label.trim(), code);
    }
  }
});

test('every linked enum has a Chinese explanation in addition to its raw value', () => {
  for (const index of new Set(ResearchSchema.pairs.flat())) {
    const field = ResearchSchema.fields[index];
    if (field.kind !== 'enum') continue;
    for (const bin of field.bins) assert.ok(explainBin(field, bin), field.key + ' / ' + bin);
  }
  const adoption = ResearchSchema.fields.find(f => f.key === 'after_adoption');
  const review = ResearchSchema.fields.find(f => f.key === 'value_tool_failure_review');
  assert.equal(explainBin(adoption, 'partial'), '部分采用');
  assert.equal(explainBin(adoption, 'edited'), '修改后采用');
  assert.equal(explainBin(review, 'failure_pass'), '有工具失败，验收通过');
});

function detailedSample() {
  const data = sample();
  data.groups[0].tasks = 30;
  data.briefs = Array.from({ length: 34 }, () => ({
    group: 0, text: original,
    units: [['initial', 'create', '起草报告。'], ['verification', 'test', '复查报告结论。']],
  }));
  return data;
}

test('paging keeps identical tasks distinct and checks even the last work item before preview', () => {
  const source = detailedSample();
  const raw = JSON.stringify(source);
  const data = summary(raw);
  assert.equal(JSON.stringify(data), raw);
  const editor = new BriefEditor(data);
  assert.equal(pageSize, 8);
  assert.equal(editor.detailed, 34);
  assert.equal(editor.units, 68);
  assert.equal(editor.add(0), undefined);
  source.briefs.at(-1).units[1][2] = 'https://example.invalid/';
  assert.throws(() => summary(JSON.stringify(source)));
  source.briefs.at(-1).text = '不能提交含有 private@example.invalid 的文字。';
  delete source.briefs.at(-1).units;
  assert.throws(() => summary(JSON.stringify(source)));
  const last = data.briefs.at(-1);
  editor.removeUnit(last, 0);
  assert.equal(last.units[0][0], 'verification');
  assert.equal(editor.detailed, 34);
  assert.equal(editor.units, 67);
  assert.equal(editor.bytes, ResearchSchema.byteSize(data));
  editor.removeUnit(last, 0);
  assert.ok(!('units' in last));
  assert.equal(editor.detailed, 33);
  assert.equal(editor.units, 66);
  setSupplement(last, 'passed', '');
  editor.changed(last, original);
  editor.remove(0);
  assert.equal(editor.detailed, 32);
  assert.equal(editor.units, 64);
  assert.equal(readSupplement(data.briefs[32]).review, 'passed');
  assert.equal(editor.bytes, ResearchSchema.byteSize(data));
  assert.equal(ResearchSchema.valid(data), true);
});

test('manual edits, deletion and empty lists keep off-page problems and UTF-8 size in sync', () => {
  const data = detailedSample();
  const editor = new BriefEditor(data);
  function edit(index, text) {
    const item = data.briefs[index];
    const previous = item.text;
    item.text = text;
    editor.changed(item, previous);
    assert.equal(editor.bytes, ResearchSchema.byteSize(data));
  }
  edit(33, '错误');
  edit(9, original + '\n换行');
  assert.equal(editor.problem, 'blocked');
  assert.equal(editor.firstInvalid(), 9);
  editor.remove(1);
  assert.equal(editor.firstInvalid(), 8);
  edit(8, original + '✅');
  assert.equal(editor.firstInvalid(), 32);
  assert.equal(editor.remove(32), 31);
  assert.equal(editor.firstInvalid(), -1);
  assert.equal(editor.problem, '');
  while (data.briefs) editor.remove(0);
  assert.equal(editor.bytes, ResearchSchema.byteSize(data));
  assert.equal(editor.add(0), 0);
  assert.equal(editor.problem, 'blocked');
  assert.equal(editor.bytes, ResearchSchema.byteSize(data));
  edit(0, original);
  assert.equal(editor.problem, '');
  assert.ok(ResearchSchema.valid(data));
});
