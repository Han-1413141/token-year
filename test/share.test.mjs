import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';
import { boardOrigin } from '../public/site.js';
import { ModelReel } from '../public/reel.js';
import { albums, portrait } from '../public/awards.js';
import { annualArt } from '../src/annual-art.mjs';
import config from '../cloudflare.config.ts';
import { offline } from '../src/offline.mjs';

const read = (name) => readFileSync(new URL('../public/' + name, import.meta.url), 'utf8');
test('线上、个人年报和离线示例的分享卡共用 14 张画师原图，其他场景保留自己的立绘', () => {
  const original = key => 'data:image/webp;base64,' +
    readFileSync(new URL('../classic/' + key + '.webp', import.meta.url), 'base64');
  const custom = readFileSync(new URL('../public/art/portrait-guide.webp', import.meta.url));
  const scenes = { portraits: { 'portrait-gpt': custom }, attribution: 'REEL ONLY' };
  const personal = annualArt({ includePersonas: true, scenes }).assets;
  const demo = annualArt({ includePersonas: true, classic: false }).assets;
  assert.equal(ModelReel.classicKeys.length, 14);
  assert.deepEqual(new Set(ModelReel.classicKeys.map(ModelReel.siteAsset)), new Set(albums.map(portrait)));
  for (const key of ModelReel.classicKeys) {
    assert.equal(ModelReel.siteAsset(key), 'gallery/' + key + '.webp');
    assert.equal(personal.sharePortraits[key], key, 'reuse the embedded original');
    assert.ok(personal[key] === original(key), key);
    assert.ok(demo[demo.sharePortraits[key]] === original(key), key);
    assert.ok(demo[key] !== original(key), key);
  }
  assert.ok(personal['reel-portrait-gpt'] !== personal['portrait-gpt']);
  assert.equal(annualArt({ classic: false }).assets.sharePortraits, undefined);
});

test('画师原图缺失时禁止复制和保存，不请求同名的 AI 插画', async () => {
  const requested = [];
  const context = {
    window: {}, URL,
    Image: class { decode() { return Promise.resolve(); } },
    qrcode: () => ({ addData() {}, make() {} }),
  };
  runInNewContext(read('poster.js'), context);
  const canvas = { isConnected: true, getContext: () => ({ clearRect() {} }) };
  const controls = { '#poster': canvas, '#portraitChoice': { selectedIndex: 0 } };
  context.window.openShareCard({
    modal() {},
    panel: {
      querySelector: id => controls[id] ??= { setAttribute() {} },
      querySelectorAll: () => [],
    },
    asset(key) { requested.push(key); return 'art/' + key + '.webp'; },
    sharePortrait: () => undefined,
    galleryItems: [['gpt', 'GPT', 'openai']],
    characterCard: true,
    boardOrigin,
    stats: {},
  });
  await new Promise(resolve => setImmediate(resolve));
  assert.deepEqual(requested, ['openai']);
  assert.equal(canvas.png, null);
  assert.equal(controls['#copyPoster'].disabled, true);
  assert.equal(controls['#savePoster'].disabled, true);
  assert.match(controls['#copyStatus'].textContent, /卡片生成失败/);
});

test('离线年报内嵌二维码、卡片和署名，部署、榜单及邀请使用同一主机', () => {
  const html = offline(null);
  assert.deepEqual(config.worker.domains, [new URL(boardOrigin).hostname]);
  assert.equal(new URL(boardOrigin).protocol, 'https:');
  assert.equal(new URL(boardOrigin).origin, boardOrigin);
  for (const f of ['poster.js', 'qrcode.js', 'site.js']) assert.ok(html.includes(read(f)), f);
  assert.ok(html.includes('Kazuhiko Arase'));
  assert.doesNotMatch(html, /<script[^>]+src=|import \{ boardOrigin \}/);
  assert.match(html, /connect-src 'none'/);
});

test('邀请在本机编码，只能包含年报首页，不携带个人字段或文件位置', () => {
  const context = { window: {}, URL };
  runInNewContext(read('qrcode.js'), context);
  const actualEncoder = context.qrcode;
  const inputs = [];
  // Stop as soon as the real encoder has produced the QR matrix, before any image decoding.
  const done = new Error('matrix ready');
  context.qrcode = (...args) => {
    const qr = actualEncoder(...args);
    return {
      addData(data, mode) {
        inputs.push(data);
        qr.addData(data, mode);
      },
      make() {
        qr.make();
        assert.ok(qr.getModuleCount() > 0);
        throw done;
      },
    };
  };
  runInNewContext(read('poster.js'), context);
  assert.throws(
    () =>
      context.window.openShareCard({
        modal: () => {},
        panel: { querySelector: () => ({ getContext: () => ({}) }) },
        galleryItems: [],
        boardOrigin,
        stats: { total: 54321, model: 'private-model', dates: { '2026-02-03': 100 } },
      }),
    (e) => e === done,
  );
  assert.deepEqual(inputs, [boardOrigin + '/']);
});

test('浏览器无法绘图时给出提示，不尝试生成空卡片', () => {
  const context = { window: {}, URL };
  runInNewContext(read('poster.js'), context);
  const status = {};
  context.window.openShareCard({
    modal: () => {},
    panel: { querySelector: (s) => (s === '#copyStatus' ? status : { getContext: () => null }) },
    galleryItems: [],
    boardOrigin,
    stats: {},
  });
  assert.match(status.textContent, /无法绘制分享卡/);
});
