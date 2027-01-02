import test from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { existsSync, mkdtempSync, readdirSync, readFileSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { ResearchSchema } from '../public/research-schema.js';

const script = join(import.meta.dirname, '../scripts/prepare-stats.mjs');
const md = '.insights.local.md', csv = '.insights.local.csv';
const preload = code => ['--import', 'data:text/javascript,' + encodeURIComponent(code)];
// Fail on an attempted fetch or socket connection, even if the CLI would catch the error.
const offline = preload(`
  import { Socket } from 'node:net';
  globalThis.fetch = Socket.prototype.connect = () => process.exit(86);
`);
const privateData = /InsightsCanary|RawPrompt|RawReply|RawCommand|FakeCredential|gpt-6\.2-sol|2026-06-12T/i;
const task = i => ({
  task_id: 'InsightsCanary-' + i, started_at: '2026-06-12T10:00:00Z',
  calls: [{ model: 'gpt-6.2-sol', input_tokens: 75, output_tokens: 15 }],
  tools: i % 3 ? [] : [{ kind: 'terminal', status: 'success', command: 'RawCommand' }],
  messages: i < 2 ? [] : [
    { role: 'user', content: '请按周汇总订单，比较新老用户的退款率，绘制折线图。项目名称 RawPrompt。' },
    { role: 'assistant', content: '=RawReply("sk-FakeCredentialForTest")' },
  ],
});

function fixture(t, count = 12) {
  const home = mkdtempSync(join(import.meta.dirname, 'InsightsCanary-'));
  t.after(() => rmSync(home, { recursive: true, force: true }));
  const path = name => join(home, name);
  const rows = Array.from({ length: count }, (_, i) => task(i));
  writeFileSync(path('tasks.jsonl'), [...rows, task(0)].map(row => JSON.stringify(row)).join('\n'));
  function run(base, args, extra = []) {
    const { status, stdout, stderr, error } = spawnSync(process.execPath, [
      ...offline, ...extra, script, '--source', 'tasks', '--input', 'tasks.jsonl', '--out', base + '.JSON', ...args,
    ], { cwd: home, windowsHide: true, encoding: 'utf8', timeout: 30000,
      env: { PATH: process.env.PATH, SystemRoot: process.env.SystemRoot, HOME: home, USERPROFILE: home,
        CODEX_HOME: path('.codex'), CLAUDE_CONFIG_DIR: path('.claude') },
    });
    assert.ifError(error);
    assert.notEqual(status, null);
    assert.notEqual(status, 86, '离线命令不应发起网络请求');
    assert.doesNotMatch(stdout + stderr, privateData);
    return { status, stdout, stderr };
  }
  const read = name => readFileSync(path(name), 'utf8');
  const outputs = () => readdirSync(home).filter(name => name !== 'tasks.jsonl').sort();
  return { path, run, read, outputs };
}

function overall(text, metric) {
  const [header, ...rows] = text.trim().split(/\r?\n/).map(line => line.split(','));
  const row = rows.find(r => r[header.indexOf('分层')] === '总体' && r[header.indexOf('指标')] === metric);
  assert.ok(row, metric);
  return ['分子', '分母', '比例（%）'].map(key => row[header.indexOf(key)]);
}

test('--insights 仅新增本机报表，去重后按全量记录统计，分享和存档逐字节不变', t => {
  const { path, run, read, outputs } = fixture(t);
  const plain = run('plain', []);
  assert.equal(plain.status, 0, plain.stdout + plain.stderr);
  assert.deepEqual(outputs(), ['plain.JSON', 'plain.local.jsonl']);
  const { status, stdout, stderr } = run('extra', ['--insights']);
  assert.equal(status, 0, stdout + stderr);
  assert.match(stdout, /未上传/);
  for (const suffix of ['.JSON', '.local.jsonl']) {
    assert.ok(readFileSync(path('plain' + suffix)).equals(readFileSync(path('extra' + suffix))), suffix);
    assert.doesNotMatch(read('extra' + suffix), /"gap"\s*:/);
  }
  const share = JSON.parse(read('extra.JSON'));
  assert.equal(ResearchSchema.valid(share), true);
  assert.equal(share.groups.reduce((sum, group) => sum + group.tasks, 0), 10);
  assert.equal(share.briefs.length, 12);
  const archive = read('extra.local.jsonl').trim().split('\n').map(line => JSON.parse(line));
  assert.equal(archive.length, 12);
  assert.equal(archive.filter(record => record.units?.length).length, 10);
  for (const file of outputs()) assert.doesNotMatch(read(file), privateData);
  const markdown = read('extra' + md), table = read('extra' + csv);
  const story = archive.find(record => record.units?.length);
  for (const text of [story.text, ...story.units.map(unit => unit[2])]) assert.ok(!(markdown + table).includes(text));
  assert.match(markdown, /10\/12.*83\.3%/);
  assert.deepEqual(overall(table, '有工作项'), ['10', '12', '83.3']);
  assert.deepEqual(overall(table, '有工具调用'), ['4', '12', '33.3']);
  if (process.platform !== 'win32') {
    for (const suffix of [md, csv]) assert.equal(statSync(path('extra' + suffix)).mode & 0o077, 0);
  }
});

test('小样本保留本机报表和逐条存档，但不显示比例、不生成分享文件', t => {
  const { run, read, outputs } = fixture(t, 9);
  const { status, stderr } = run('small', ['--insights']);
  assert.equal(status, 1);
  assert.match(stderr, /不足 10/);
  assert.deepEqual(outputs(), ['small' + csv, 'small' + md, 'small.local.jsonl']);
  assert.equal(read('small.local.jsonl').trim().split('\n').length, 9);
  assert.match(read('small' + md), /7\/9/);
  assert.doesNotMatch(read('small' + md), /\d%/);
  assert.deepEqual(overall(read('small' + csv), '有工作项'), ['7', '9', '']);
});

test('两种报表均在扫描前拒绝重名，预检后出现的文件也不能覆盖', t => {
  // Hide the existing file from the child process preflight only. Actual writes use the real filesystem.
  const race = preload(`
    import fs from 'node:fs/promises';
    import { syncBuiltinESMExports } from 'node:module';
    fs.lstat = async () => { throw Object.assign(new Error(), { code: 'ENOENT' }); };
    syncBuiltinESMExports();
  `);
  for (const suffix of [md, csv]) {
    const { path, run, read, outputs } = fixture(t);
    const file = 'taken' + suffix;
    writeFileSync(path(file), 'previous');
    assert.equal(run('taken', ['--insights']).status, 1);
    assert.deepEqual(outputs(), [file]);
    assert.equal(read(file), 'previous');
    const conflict = run('taken', ['--insights'], race);
    assert.equal(conflict.status, 1);
    assert.match(conflict.stderr, /已存在/);
    assert.ok(existsSync(path('taken.local.jsonl')));
    assert.ok(!existsSync(path('taken.JSON')));
    assert.equal(read(file), 'previous');
  }
});

test('重复或带值的开关、无有效记录和中途解析失败均不留下报表', t => {
  const { path, run, outputs } = fixture(t);
  for (const args of [['--insights', '--insights'], ['--insights=true'], ['--insights', 'false'],
    ['--insights', '--input', 'tasks.jsonl'], ['--insights', '--year', '2025']]) {
    assert.equal(run('invalid', args).status, 1);
    assert.deepEqual(outputs(), []);
  }
  writeFileSync(path('tasks.jsonl'), '\n{RawPrompt', { flag: 'a' });
  assert.equal(run('invalid', ['--insights']).status, 1);
  assert.deepEqual(outputs(), []);
});
