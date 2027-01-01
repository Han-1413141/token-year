import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';
import { boardOrigin } from '../public/site.js';
import config from '../cloudflare.config.ts';
import { offline } from '../src/offline.mjs';

const read = (name) => readFileSync(new URL('../public/' + name, import.meta.url), 'utf8');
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
