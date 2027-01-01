import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdtempSync, readFileSync, writeFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { activity } from '../src/activity.mjs';
import { summarize } from '../src/report.mjs';
import { parseNotes } from '../src/memories.mjs';
import { YearEntry } from '../public/entry.js';
import '../public/journal.js';
const date = '2026-03-08',
  asOf = '2026-12-31',
  time = date + 'T01:25:36';
const rows = [{ hour: +new Date(time), client: 'codex', model: 'gpt-5.4', total: 12345 }];
function fixture() {
  const x = activity(2026);
  x.message('修复脚本里 private-raw-700 的缺陷', time, 'private-thread', 'private-turn');
  return { asOf, rows, activity: x.finish() };
}
const latest = {
  date,
  client: 'codex',
  minute: 85,
  title: '试跑',
  summary: '小火车总算到站。',
  steps: [['01:25', '重新对齐站牌。']],
};
const peak = {
  date,
  total: 12345,
  title: '旅行日历',
  summary: '完成新版动画。',
  steps: [['01:00', '调整站牌间距。']],
  groups: [['动画', 10000]],
};

test('没有补充手记时只用已知类别，不抄原文或假设各类任务的用量', () => {
  const r = summarize(fixture());
  assert.equal(r.memories.latest.title, '排查与修复');
  assert.match(r.memories.peak.summary, /1 条提到排查与修复/);
  assert.equal(r.memories.peak.groups, undefined);
  assert(!JSON.stringify(r).includes('private-'));
  assert.equal(summarize({ asOf, rows }).memories, undefined);
});
test('同日两个时刻各有自己的手记，人物归属和小数值不进入上榜、日记或原对象', async () => {
  const args = fixture();
  const base = summarize(args);
  const r = summarize({ ...args, notes: { latest, peak } });
  assert.equal(r.memories.latest.relayed, undefined);
  assert.equal(r.memories.peak.groups[0][1], 10000);
  assert.notEqual(r.memories.latest.title, r.memories.peak.title);
  assert.deepEqual(YearEntry.fromReport(r), YearEntry.fromReport(base));
  assert(!JSON.stringify(await YearJournal.exportDay(r.activity.journals[0])).includes('旅行日历'));
  assert(!JSON.stringify(r.activity).includes('旅行日历'));
  assert(!JSON.stringify(base).includes('重新对齐'));
});
test('更换日期、时间、工具或用量后避免误配，拒绝未声明字段和明显敏感信息', () => {
  const args = fixture();
  const invalid = [
    {},
    null,
    { unknown: {} },
    { latest: { ...latest, minute: 84 } },
    { latest: { ...latest, date: '2026-03-09' } },
    { latest: { ...latest, client: 'other' } },
    { latest: { ...latest, relayed: 'yes' } },
    { latest: { ...latest, relayed: true } },
    { latest: { ...latest, steps: [['前晚 10:00', '不在前晚']] } },
    {
      latest: {
        ...latest,
        steps: [
          ['00:01', '上午'],
          ['前晚 22:40', '顺序错误'],
        ],
      },
    },
    { background: { ...latest, kind: 'relay' } },
    { latest: { ...latest, steps: [['01:26', '超时。']] } },
    { peak: { ...peak, total: 12 } },
    {
      peak: {
        ...peak,
        steps: [
          ['02:21', '甲'],
          ['02:21', '乙'],
        ],
      },
    },
    { peak: { ...peak, raw: 'no' } },
    {
      peak: {
        ...peak,
        groups: [
          ['一', 12345],
          ['二', 1],
        ],
      },
    },
    {
      peak: {
        ...peak,
        groups: [
          ['一', 1],
          ['一', 3],
        ],
      },
    },
    { peak: { ...peak, summary: '<img onerror=1>' } },
    { peak: { ...peak, title: 'https://example.invalid' } },
    { peak: { ...peak, title: '人员@office.example.com' } },
  ];
  for (const notes of invalid) assert.throws(() => summarize({ ...args, notes }), /回忆/);
  assert.throws(() => parseNotes('{secret'), /回忆/);
  assert.throws(() => parseNotes(' '.repeat(12001)), /回忆/);
  assert.deepEqual(parseNotes('\uFEFF{"peak":{}}'), { peak: {} });
});
test('CLI 只向本地 HTML 和完整统计添加手记，关闭文字时在读文件前拒绝导入', (t) => {
  const root = mkdtempSync(join(tmpdir(), 'memories-'));
  t.after(() => rmSync(root, { force: true, recursive: true }));
  const cli = fileURLToPath(new URL('../cli.mjs', import.meta.url));
  const run = (...args) => spawnSync(process.execPath, [cli, ...args], { cwd: root, encoding: 'utf8' });
  const skipped = run('--no-text', '--memories', 'missing.json');
  assert.equal(skipped.status, 1);
  assert.match(skipped.stderr, /--no-text/);
  writeFileSync(
    join(root, 'in.json'),
    JSON.stringify([
      { timestamp: new Date(time).toISOString(), model: 'gpt-5.4', client: 'codex', total: peak.total },
    ]),
  );
  writeFileSync(join(root, 'task.memories.json'), JSON.stringify({ peak }));
  const exec = run('--extra', 'in.json', '--extra-only', '--memories', 'task.memories.json');
  assert.equal(exec.status, 0, exec.stderr);
  const file = (extension) => readFileSync(join(root, 'my-year', 'token-year-2026.' + extension), 'utf8');
  assert.match(file('html'), /旅行日历/);
  assert.equal(JSON.parse(file('json')).memories.peak.title, peak.title);
  assert.doesNotMatch(file('entry.json'), /旅行日历|memories|steps/);
});
