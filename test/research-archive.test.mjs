import test from 'node:test';
import assert from 'node:assert/strict';
import { execFile } from 'node:child_process';
import { existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { promisify } from 'node:util';
import { ResearchSchema } from '../public/research-schema.js';
import { createResearchArchive } from '../scripts/research-archive.mjs';

const run = promisify(execFile);
const secret = 'PrivateFixtureName';
const timestamp = '2026-06-12T10:00:00Z';
const request = '请按周汇总订单，比较新老用户的退款率，绘制折线图。';
const usage = { input_tokens: 123456, output_tokens: 15, total_tokens: 123471 };
const task = (id, model = 'gpt-6.2-sol') => ({
  task_id: secret + id, started_at: timestamp, calls: [{ model, ...usage }],
  messages: [
    { role: 'user', content: request }, { role: 'assistant', content: secret },
    { role: 'user', content: '请核对引用来源。' },
  ],
});

function fixture(t, failingOperations = []) {
  const home = mkdtempSync(join(import.meta.dirname, 'archive-'));
  t.after(() => rmSync(home, { recursive: true, force: true }));
  const env = { ...process.env, HOME: home, USERPROFILE: home, CODEX_HOME: join(home, '.codex'),
    CLAUDE_CONFIG_DIR: join(home, '.claude'), XDG_CONFIG_HOME: home, XDG_CACHE_HOME: home,
    XDG_DATA_HOME: home, APPDATA: home, LOCALAPPDATA: home };
  function put(file, rows) {
    const path = join(home, file);
    mkdirSync(dirname(path), { recursive: true });
    writeFileSync(path, rows.map(row => typeof row === 'string' ? row : JSON.stringify(row)).join('\n'));
    return path;
  }
  // Inject failures only in the child process. Native COPYFILE_EXCL is still
  // exercised on the actual filesystem when only hard links are unavailable.
  const preloads = failingOperations.length ? ['--import', 'data:text/javascript,' + encodeURIComponent(`
    import fs from 'node:fs';
    import { syncBuiltinESMExports } from 'node:module';
    for (const op of ${JSON.stringify(failingOperations)}) {
      fs[op] = () => { throw Object.assign(new Error('${secret}'), { code: 'ENOTSUP' }); };
    }
    syncBuiltinESMExports();
  `)] : [];
  async function command(script, ...args) {
    const result = await run(process.execPath, [...preloads, join(import.meta.dirname, '..', script), ...args], {
      cwd: home, timeout: 60000, windowsHide: true, env,
    }).catch(error => error);
    assert.equal(result.killed ?? false, false);
    assert.ok(!(result.stdout + result.stderr).includes(secret));
    return { ...result, status: result.code ?? 0 };
  }
  const prepare = input => command('scripts/prepare-stats.mjs', '--source', 'tasks', '--input', input, '--out', 'data.JSON');
  const read = name => readFileSync(join(home, name), 'utf8');
  const rows = name => read(name).trimEnd().split('\n').map(line => JSON.parse(line));
  return { home, put, prepare, command, read, rows };
}

test('每条任务和工作项都进入本机档及分享预览，重复文案和分组取整不减条数', async t => {
  const { home, put, prepare, read, rows } = fixture(t);
  const input = Array.from({ length: 11 }, (_, i) => task(i));
  input.unshift(task(12, 'gpt-5-' + secret));
  const { status, stdout, stderr } = await prepare(put('tasks.jsonl', [...input, task(0)]));
  assert.equal(status, 0, stdout + stderr);
  const local = rows('data.local.jsonl');
  assert.equal(local.length, 12);
  assert.equal(local[0].model, 'unknown');
  assert.equal(local[1].model, 'gpt');
  for (const entry of local) {
    assert.deepEqual(Object.keys(entry).sort(), ['category', 'difficulty', 'model', 'text', 'units']);
    for (const key of ['category', 'difficulty']) {
      assert.ok(ResearchSchema.fields.find(field => field.key === key).bins.includes(entry[key]));
    }
    assert.ok(ResearchSchema.models.includes(entry.model));
    assert.ok(ResearchSchema.validBrief(entry.text));
    assert.ok(entry.units.length >= 2 && entry.units.every(ResearchSchema.validUnit));
    assert.ok(entry.units.some(([role, action]) => role === 'initial' && action === 'compare'));
    assert.ok(entry.units.some(([role]) => role === 'verification'));
  }
  const count = local.reduce((sum, entry) => sum + entry.units.length, 0);
  assert.ok(stdout.includes(`12 条任务中识别出 ${count} 个工作项`));
  assert.match(stdout, /请勿上传此存档/);
  const data = JSON.parse(read('data.JSON'));
  assert.equal(ResearchSchema.valid(data), true);
  assert.equal(data.groups.reduce((sum, g) => sum + g.tasks, 0), 10);
  const stories = array => array.map(({ text, units }) => JSON.stringify({ text, units })).sort();
  assert.deepEqual(stories(data.briefs), stories(local));
  for (const name of ['data.local.jsonl', 'data.JSON']) {
    for (const token of [secret, timestamp, request, '123456', '123471', 'gpt-6.2-sol', 'task_id'])
      assert.ok(!read(name).includes(token), token);
    if (process.platform !== 'win32') assert.equal(statSync(join(home, name)).mode & 0o077, 0);
  }
});

test('两次并发的小样本导入分别保存完整存档，保留已有文件，均不创建分享文件', async t => {
  const { home, put, prepare, read, rows } = fixture(t);
  put('data.local.jsonl', [secret]);
  const results = await Promise.all([
    prepare(put('one.jsonl', [task(0)])),
    prepare(put('nine.jsonl', Array.from({ length: 9 }, (_, i) => task(i, 'claude-sonnet-4-5')))),
  ]);
  for (const { status, stdout, stderr } of results) {
    assert.equal(status, 1);
    assert.match(stdout, /同名存档已保留.*\.local\.[23]\.jsonl/);
    assert.match(stderr, /不足 10 条/);
  }
  assert.equal(read('data.local.jsonl'), secret);
  const files = ['data.local.2.jsonl', 'data.local.3.jsonl'].map(rows).sort((a, b) => a.length - b.length);
  assert.deepEqual(files.map(list => list.length), [1, 9]);
  assert.equal(files[0][0].model, 'gpt');
  assert.ok(files[1].every(item => item.model === 'claude'));
  assert.ok(!existsSync(join(home, 'data.JSON')));
  assert.ok(!readdirSync(home).some(name => name.endsWith('.tmp')));
});

test('读到中途报错时丢弃未完成存档，仅清理本次创建的临时文件', async t => {
  const { home, put, prepare, read } = fixture(t);
  put('.modelcost-previous.tmp', [secret]);
  const path = put('bad.jsonl', [task(0), task(1), '{' + secret]);
  const { status, stdout } = await prepare(path);
  assert.equal(status, 1);
  assert.doesNotMatch(stdout, /已在本机保存/);
  assert.deepEqual(readdirSync(home).sort(), ['.modelcost-previous.tmp', 'bad.jsonl']);
  assert.equal(read('.modelcost-previous.tmp'), secret);
});

test('本机档在完整发布前不可见，单独写档失败仅给出无路径的提示', t => {
  const { home, put } = fixture(t);
  const messages = [];
  const row = { category: 'other', difficulty: 'low', model: 'unknown', text: '【目标】按周汇总订单并绘制折线图。' };
  const blocked = put(secret, [secret]);
  const archive = createResearchArchive(join(home, 'ok.json'), text => messages.push(text));
  const failed = createResearchArchive(join(blocked, 'bad.json'), text => messages.push(text), true);
  try {
    const count = 100000;
    for (let i = 0; i < count; i++) archive.append(row);
    assert.ok(!existsSync(join(home, 'ok.local.jsonl')));
    assert.equal(archive.publish(count), true);
    assert.equal(statSync(join(home, 'ok.local.jsonl')).size, Buffer.byteLength(JSON.stringify(row) + '\n') * count);
    failed.append(row);
    assert.equal(failed.publish(1), false);
  } finally {
    archive.discard();
    failed.discard();
  }
  assert.match(messages.join('\n'), /未能保存本机逐条存档/);
  assert.ok(!messages.join('\n').includes(secret));
  assert.ok(!readdirSync(home).some(name => name.endsWith('.tmp')));
});

test('不支持硬链接时排他复制，保留已有同名文件和全部条目', async t => {
  const { home, put, prepare, read, rows } = fixture(t, ['linkSync']);
  put('data.local.jsonl', [secret]);
  const result = await prepare(put('tasks.jsonl', Array.from({ length: 11 }, (_, i) => task(i))));
  assert.equal(result.status, 0, result.stdout + result.stderr);
  assert.equal(read('data.local.jsonl'), secret);
  assert.equal(rows('data.local.2.jsonl').length, 11);
  assert.equal(JSON.parse(read('data.JSON')).briefs.length, 11);
  assert.ok(!readdirSync(home).some(name => name.endsWith('.tmp')));
  if (process.platform !== 'win32') assert.equal(statSync(join(home, 'data.local.2.jsonl')).mode & 0o077, 0);
});

test('存档与复制均失败时独立命令报错且不生成分享文件，年报警告后继续', async t => {
  const { home, put, prepare, read, command } = fixture(t, ['linkSync', 'copyFileSync']);
  put('data.local.jsonl', [secret]);
  const result = await prepare(put('tasks.jsonl', Array.from({ length: 11 }, (_, i) => task(i))));
  assert.equal(result.status, 1);
  assert.match(result.stderr, /未能保存本机逐条存档.*未生成分享文件/);
  assert.equal(read('data.local.jsonl'), secret);
  assert.ok(!existsSync(join(home, 'data.JSON')));
  assert.ok(!readdirSync(home).some(name => name.endsWith('.tmp')));
  const model = 'gpt-6.2-sol';
  put('.codex/sessions/2026/06/12/one.jsonl', [
    { type: 'session_meta', timestamp, payload: { id: secret, model } },
    { type: 'event_msg', timestamp, payload: { type: 'user_message', message: request } },
    { type: 'token_usage_record', timestamp, payload: { response_id: secret, model, usage } },
  ]);
  const dir = join(home, 'reports');
  const annual = await command('cli.mjs', '--out', dir, '--home', home);
  assert.equal(annual.status, 0, annual.stderr);
  assert.match(annual.stderr, /未能保存本机逐条存档.*两份年报将继续生成/);
  for (const prefix of ['token', 'cost']) assert.ok(existsSync(join(dir, prefix + '-year-2026.html')));
  assert.ok(!readdirSync(dir).some(name => /\.(tmp|jsonl)$/.test(name)));
});

test('年报在小样本下另存逐条摘要，禁用文本或只读补充记录时均不建档', async t => {
  const { home, put, command, rows } = fixture(t);
  const model = 'gpt-6.2-sol';
  put('.codex/sessions/2026/06/12/one.jsonl', [
    { type: 'session_meta', timestamp, payload: { id: secret, model } },
    { type: 'event_msg', timestamp, payload: { type: 'user_message', message: request } },
    { type: 'token_usage_record', timestamp, payload: { response_id: secret, model, usage } },
  ]);
  const extra = put('usage.json', [[{ timestamp, model, client: 'Demo', total: 90 }]]);
  for (const [name, flags] of [['small', []], ['without', ['--no-text']], ['only', ['--extra-only', '--extra', extra]]]) {
    const dir = join(home, name);
    const { status, stdout, stderr } = await command('cli.mjs', '--out', dir, '--home', home, ...flags);
    assert.equal(status, 0, stderr);
    assert.deepEqual(stdout.trim().split(/\r?\n/), ['token', 'cost'].map(prefix => join(dir, prefix + '-year-2026.html')));
    assert.equal(existsSync(join(dir, 'modelcost-summary.json')), false);
    assert.equal(existsSync(join(dir, 'modelcost-summary.local.jsonl')), name === 'small');
    if (name === 'small') {
      const local = rows('small/modelcost-summary.local.jsonl');
      assert.equal(local.length, 1);
      assert.ok(local[0].units.length >= 2);
      assert.match(stderr, /modelcost-summary\.local\.jsonl.*请勿上传/);
    }
  }
});
