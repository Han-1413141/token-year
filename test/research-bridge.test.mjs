import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { runInNewContext } from 'node:vm';
import { ResearchSchema } from '../public/research-schema.js';
import { offline, researchPreviewScript } from '../src/offline.mjs';
import { costOffline } from '../src/cost-offline.mjs';

const origin = 'https://year.modelcost-ai.com';
const link = origin + '/research/?lang=zh-CN';
const landing = link + '#preview';
const file = 'file:///private/year.html';
const receiver = readFileSync(new URL('../public/research-bridge.js', import.meta.url), 'utf8')
  .replace(/^import .*;$/gm, '').replace(/^export /gm, '');
const columns = ResearchSchema.fields.slice(0, ResearchSchema.baseCount).map(() => []);
columns[0] = ResearchSchema.fields[0].bins.map((_, i) => i === 0 ? 10 : 0);
const group = { category: 'pooled', difficulty: 'pooled', model: 'pooled', tasks: 10, columns };
const research = { version: 1, basis: 'tasks-2026', groups: [group] };
const extension = ResearchSchema.fields.slice(ResearchSchema.baseCount).map(({ key, bins }) =>
  key === 'after_adoption' ? bins.map((_, i) => i ? 0 : 5) : []);
const current = { ...research, version: 2,
  briefs: [{ group: 0, text: '目标是保留旧版接口。调整后重新运行兼容性测试。' }], groups: [{ ...group, columns: [...columns, ...extension] }] };
const text = JSON.stringify(research);
const marker = '<script id="research-bridge">';
const report = { year: 2026, total: 980211, private: 'PRIVATE_REPORT' };

function inline(html) {
  const start = html.indexOf(marker);
  assert.ok(start > -1);
  return html.slice(start + marker.length, html.indexOf('</script>', start));
}

function page(url) {
  const listeners = { message: new Set(), pagehide: new Set() };
  const timers = new Set(), sent = [], opened = [], previews = [];
  let click;
  const window = {
    postMessage: (...args) => sent.push(structuredClone(args)),
    addEventListener: (key, fn) => listeners[key].add(fn),
    removeEventListener: (key, fn) => listeners[key].delete(fn),
    open: (...args) => { opened.push(args); return window.target; },
  };
  window.top = window;
  const context = {
    TextEncoder, window, location: new URL(url), onPreview: value => previews.push(value),
    history: { replaceState: (_, title, path) => { context.location = new URL(path, url); } },
    document: {
      documentElement: { lang: 'zh-CN' },
      addEventListener: (key, fn, capture) => {
        assert.equal(key, 'click');
        assert.equal(capture, true);
        click = fn;
      },
    },
    setTimeout: (fn, delay) => { assert.ok(delay > 0 && delay <= 20000); timers.add(fn); return fn; },
    clearTimeout: fn => timers.delete(fn),
  };
  return {
    window, context, sent, opened, previews,
    load: js => runInNewContext(js, context),
    receive: () => runInNewContext(receiver + '\nreceiveResearchPreview(onPreview);', { ...context, ResearchSchema, origin }),
    click(href = link, patch = {}) {
      let prevented = false;
      click?.({
        isTrusted: true, button: 0, target: { closest: () => ({ getAttribute: () => href }) },
        preventDefault: () => { prevented = true; }, ...patch,
      });
      return prevented;
    },
    emit(source, origin, data) {
      for (const fn of listeners.message) fn({ source, origin, data });
    },
    expire() { for (const fn of timers) fn(); },
    hide() { for (const fn of listeners.pagehide) fn(); },
    idle() { assert.equal(timers.size + listeners.message.size + listeners.pagehide.size, 0); },
  };
}

for (const render of [offline, costOffline]) {
  test(render.name + ' embeds one isolated aggregate and previews only after a trusted research click', () => {
    const html = render(report, { research });
    assert.ok(html.includes("connect-src 'none'"));
    assert.equal(html.indexOf(marker), html.lastIndexOf(marker));
    assert.equal(html.indexOf('const ResearchSchema ='), html.lastIndexOf('const ResearchSchema ='));
    assert.ok(!html.includes(text)); // No copy in report/cost JSON.
    assert.ok(!inline(html).includes(report.private));
    const local = page(file), site = page(landing);
    local.window.target = site.window;
    site.window.opener = local.window;
    local.load(inline(html));
    for (const href of [origin, link + '&extra=1', link + '#preview', link.replace('.com', '.com.invalid'),
      link.replace('https:', 'http:'), link.replace('/research/', '/'), link.replace('zh-CN', 'ja')])
      assert.equal(local.click(href), false);
    for (const patch of [{ isTrusted: false }, { button: 1 }, { defaultPrevented: true }, { ctrlKey: true }])
      assert.equal(local.click(link, patch), false);
    assert.deepEqual(local.opened, []);
    local.idle();
    assert.ok(local.click());
    assert.deepEqual(local.opened, [[landing, '_blank']]);
    assert.deepEqual(site.sent, []);
    site.receive();
    assert.equal(site.window.opener, null);
    assert.equal(site.context.location.href, link);
    assert.deepEqual(local.sent, [['token-year/research/ready', '*']]);
    const ready = local.sent[0][0];
    local.emit({}, origin, ready);
    local.emit(site.window, origin + '.invalid', ready);
    local.emit(site.window, origin, 'token-year/peers/ready');
    assert.deepEqual(site.sent, []);
    local.emit(site.window, origin, ready);
    local.emit(site.window, origin, ready);
    assert.deepEqual(site.sent, [[{ type: 'token-year/research/preview', text }, origin]]);
    const message = site.sent[0][0];
    site.emit({}, 'null', message);
    site.emit(local.window, origin, message);
    site.emit(local.window, 'null', { ...message, type: 'token-year/peers/preview' });
    assert.deepEqual(site.previews, []);
    site.emit(local.window, 'null', message);
    site.emit(local.window, 'null', message);
    assert.deepEqual(site.previews, [text]);
    site.idle();
    local.idle();
  });

  test(render.name + ' skips demo, preview and absent aggregates', () => {
    assert.ok(!render({ ...report, demo: true }, { research }).includes(marker));
    assert.ok(!render(report, { preview: true, research }).includes(marker));
    assert.ok(!render(report).includes(marker));
  });
}

test('the offline bridge transfers v2 evidence unchanged without upgrading legacy previews', () => {
  const local = page(file), site = page(landing);
  local.window.target = site.window;
  site.window.opener = local.window;
  local.load(inline(researchPreviewScript(current)));
  assert.ok(local.click());
  site.receive();
  local.emit(site.window, origin, local.sent[0][0]);
  const message = site.sent[0][0];
  assert.equal(message.text, JSON.stringify(current));
  site.emit(local.window, 'null', message);
  assert.deepEqual(site.previews, [JSON.stringify(current)]);
  local.idle();
  site.idle();
});

test('rejects small groups, reports, unexpected fields and serialization surprises before embedding', () => {
  assert.ok(!offline(null, { research }).includes(marker));
  const disguised = Object.create({ toJSON: () => report });
  Object.assign(disguised, research);
  for (const value of [report, disguised, { ...research, prompt: 'PRIVATE' }, { ...research, groups: [] },
    { ...research, version: 2 }, { ...current, version: 1 },
    { ...research, groups: [{ ...group, tasks: 5 }] }, { ...research, groups: [{ ...group, columns: [] }] }])
    assert.equal(researchPreviewScript(value), '');
});

test('blocked tabs leave the link usable, hosted reports and unrelated pages never exchange data', () => {
  const js = inline(researchPreviewScript(research));
  for (const url of [file, origin]) {
    const local = page(url);
    local.load(js);
    assert.equal(local.click(), false);
    assert.equal(local.opened.length, url === file ? 1 : 0);
    local.idle();
  }
  for (const url of [file, link, landing.replace('/research/', '/'), landing.replace('.com', '.com.invalid'),
    landing.replace('https:', 'http:'), landing.replace('zh-CN', 'zh-CN&key=unexpected')]) {
    const site = page(url);
    site.window.opener = { postMessage: assert.fail };
    site.receive();
    site.idle();
  }
});

test('timeout and page exit close both ends, even if a genuine message arrives later', () => {
  for (const action of ['expire', 'hide']) {
    const local = page(file), site = page(landing);
    local.window.target = site.window;
    site.window.opener = local.window;
    local.load(inline(researchPreviewScript(research)));
    local.click();
    site.receive();
    local[action]();
    site[action]();
    local.emit(site.window, origin, local.sent[0][0]);
    site.emit(local.window, 'null', { type: 'token-year/research/preview', text });
    assert.deepEqual(site.sent, []);
    assert.deepEqual(site.previews, []);
    local.idle();
    site.idle();
  }
});

test('receiver revalidates compact JSON, including size, duplicate fields and task counts', () => {
  for (const value of [null, research, text + ' ', text.padEnd(ResearchSchema.limit + 1), '{',
    JSON.stringify({ ...research, version: 2 }), JSON.stringify({ ...current, version: 1 }),
    text.replace('"version":1', '"version":1,"version":1'), text.replace('"tasks":10', '"tasks":5'),
    JSON.stringify({ ...research, report })]) {
    const site = page(landing), opener = page(file).window;
    site.window.opener = opener;
    site.receive();
    site.emit(opener, 'null', { type: 'token-year/research/preview', text: value });
    assert.deepEqual(site.previews, []);
    site.idle();
  }
});

test('pricing is a separate, strictly shaped message only on the disclosed report button', async () => {
  const { annualCost } = await import('../src/annual-cost.mjs');
  const { economy } = annualCost({ asOf: '2026-12-31', daily: [
    ['2026-12-31', 'dsh', 'gpt-6.3-astra', 1000000, { tokens: { input: 1000000 } }],
  ] });
  const js = inline(researchPreviewScript(research, economy));
  let envelope;
  for (const marked of [false, true]) {
    const local = page(file), site = page(landing);
    local.window.target = site.window;
    site.window.opener = local.window;
    local.load(js);
    local.click(link, { target: { closest: () => ({
      getAttribute: () => link, hasAttribute: key => marked && key === 'data-price-preview',
    }) } });
    site.receive();
    local.emit(site.window, origin, local.sent[0][0]);
    const [message, to] = site.sent[0];
    assert.equal(to, origin);
    assert.equal(message.text, text);
    assert.equal(Boolean(message.quote), marked);
    if (marked) envelope = message;
    else assert.deepEqual(message, { type: 'token-year/research/preview', text });
  }
  const q = envelope.quote;
  assert.equal(q.model, 'gpt-6.3-astra');
  for (const quote of [q, null, { ...q, paid: 33 }, { ...q, coverage: 101 }, { ...q, rank: 0 },
    { ...q, api: NaN }, { ...q, model: '/private/key' }, { ...q, alternative: { ...q.alternative, extra: true } }]) {
    const site = page(landing), opener = page(file).window;
    site.window.opener = opener;
    site.context.onPreview = (value, info) => site.previews.push([value, info]);
    site.receive();
    site.emit(opener, 'null', { ...envelope, quote });
    assert.deepEqual(site.previews, quote === q ? [[text, q]] : []);
    site.idle();
  }
});
