import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, rmSync, readFileSync, writeFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import { spawnSync } from 'node:child_process';
import { ResearchSchema as schema } from '../public/research-schema.js';
import { createResearch } from '../public/research-aggregate.js';
import { prepare, source, collect, batches, build, selectWork, combine } from '../scripts/companion.mjs';

function fixture(t) {
  const dir = mkdtempSync(join(tmpdir(), 'year-editor-'));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  const input = join(dir, 'source.json'), draft = join(dir, 'draft'), out = join(dir, 'output');
  const fields = Object.fromEntries(schema.fields.map(f => [f.key, null]));
  const stats = createResearch();
  for (let i = 0; i < 54; ++i) {
    stats.add({ ...fields, category: 'coding', difficulty: 'low', model_label: 'gpt' },
      '【目标】用户要求制作一份演示文稿。【投入】记录未齐全。', i === 0 ? undefined : [['initial', 'create', '制作演示文稿。']]);
  }
  const data = stats.finish();
  writeFileSync(input, JSON.stringify(data));
  const rows = source(input);
  prepare(rows, draft);
  const packets = batches(rows);
  const answer = group => [group.stamp, ...group.group.map(r => r.id + '|制作开发|制作演示文稿|用户需要一份演示文稿，未见独立验收证据。|制作演示文稿'), ''].join('\n');
  for (const p of packets) writeFileSync(join(draft,p.key + '.answer.local.txt'), answer(p));
  return { rows, packets, data, draft, input, out, first: join(draft,'001.answer.local.txt'), text: answer(packets[0]) };
}

test('independent offline outputs preserve duplicate briefs, units and preview numbering', t => {
  const { rows, packets, draft, input, out, data } = fixture(t);
  assert.deepEqual(packets.map(p => p.group.length), [53,1]);
  assert.doesNotMatch(packets[0].input, /投入|gpt/);
  const result = collect(rows, draft);
  assert.equal(result.filter(r => r.status === '仅模型候选').length, 1);
  assert.deepEqual(result.map(r => ({id:r.id,...r.program})), rows);
  build(result, out);
  assert.equal(readdirSync(out).length, 2);
  const page = readFileSync(join(out,'双版任务摘要.local.html'),'utf8');
  assert.match(page, /default-src 'none'/);
  assert.doesNotMatch(page, /__HASH__|__DATA__|innerHTML|fetch\(|localStorage|https?:/);
  assert.equal(readFileSync(input, 'utf8'),JSON.stringify(data));
  assert.throws(() => build(result, out));
  assert.throws(() => prepare(rows, draft));
  delete data.briefs; writeFileSync(input, JSON.stringify(data));
  assert.throws(() => source(input));
});

test('reject wrong batch, bad sequence, incomplete, unredacted, invalid and contradictory rows', t => {
  const { rows, draft, first, text } = fixture(t);
  for (const invalid of [text.replace('批次','版本'), text.replace('001|','002|'), text.split('\n').slice(0,3).join('\n'),
    text.replace('制作开发','无法判断'),text.replace('制作开发','已撤销'),text.replace('制作开发','随意类别'),
    text.replace('制作演示文稿','某人@example.org'),text.replace('用户需要','x'.repeat(180)),
    text.replace('|制作演示文稿\n','|制作演示文稿；制作演示文稿\n'),text.replace('用户需要','编号|')]) {
    writeFileSync(first,invalid); assert.throws(() => collect(rows,draft), /批次|编号/);
  }
  writeFileSync(first, text);
  writeFileSync(join(draft,'003.answer.local.txt'),text);
  assert.throws(() => collect(rows,draft),/多余/);
  rows[0].text += '任务材料已经改变。';
  assert.throws(() => collect(rows,draft),/批次不符/);
});

test('cue pass drops unrecognized text, refuses mismatches and masks ties', () => {
  const script = [
    'import runpy',
    'm = runpy.run_path("scripts/companion-cues.py")',
    'a,b = [m["key"](k, []) for k in ("甲","乙")]',
    'rows = [dict(brief="乙",cue="查看"),dict(brief="甲",cue="下载"),dict(brief="甲",cue="安装")]',
    'assert m["align"]([a,b,a],rows) == ["同文，不补证","查看","同文，不补证"]',
    'assert m["align"]([a,a],rows[1:2]*2) == ["同文共用：下载"]*2',
    'assert m["align"]([a,a,a],rows[1:]+rows[1:2]) == ["同文，不补证"]*3',
    'for keys in ([a,b],[a,b,a,b],[a,a,a]):',
    '    try: m["align"](keys,rows)',
    '    except ValueError: continue',
    '    raise AssertionError',
    'assert m["signals"]("帮我下载文件PrivateCanary978") == "帮我·下载·文件"',
    'assert not m["skim"](dict(messages=[dict(role="assistant",content="安装插件"), dict(role="user",isMeta=True,content="制作文档")]))',
  ].join('\n');
  const child = spawnSync(process.platform === 'win32' ? 'python' : 'python3', ['-B','-I','-S','-X','utf8','-c',script],
    {cwd:join(import.meta.dirname,'..'),encoding:'utf8'});
  assert.equal(child.status,0,child.stderr);
});

test('focused pass limits rows and material, retains prior work and never silently reruns it', t => {
  const { rows, draft } = fixture(t);
  const old = collect(rows, draft);
  assert.equal(selectWork(rows, old).selected.length, 0);
  assert.equal(selectWork(rows, null, 0).selected.length, 0);
  assert.equal(selectWork(rows, null).selected.length, 32);
  assert.throws(() => selectWork(rows, null, 81));
  const plan = selectWork(rows, null, 2);
  assert.equal(plan.selected[0].units.length, 0);
  const a = plan.selected.map(r => old[Number(r.id)-1]);
  assert.throws(() => combine(rows, plan, a.slice().reverse()));
  assert.throws(() => combine(rows, plan, []));
  const result = combine(rows, plan, a);
  assert.equal(result.filter(r => r.pending).length, 52);
  assert.equal(selectWork(rows,result,80).selected.length,52);
  const long = rows.map(r => ({...r,text:'文件'.repeat(400)}));
  const bounded = selectWork(long,null,80);
  assert.ok(bounded.bytes <= 32768 && bounded.waiting > 0 && bounded.selected.length > 0);
  assert.throws(() => selectWork(long, old));
  assert.throws(() => selectWork(rows, old.slice(1)));
});

test('only retry genuine gaps once, reject stale or unsafe model records', t => {
  const { rows, draft } = fixture(t);
  const old = collect(rows, draft);
  const gap = old.find(r => !r.program.units.length);
  gap.assistant.items = [];
  gap.assistant.kind = '已撤销';
  assert.equal(selectWork(rows,old,10,true).selected.length,0);
  gap.assistant.kind = '无法判断';
  const plan = selectWork(rows,old,10,true);
  assert.deepEqual(plan.selected.map(r => r.id),[gap.id]);
  const after = combine(rows,plan,[gap]);
  assert.equal(selectWork(rows,after,10,true).selected.length,0);
  gap.assistant.title = 'PrivateCanary';
  assert.throws(() => selectWork(rows,old));
});
