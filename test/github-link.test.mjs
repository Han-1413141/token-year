import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';

const source = readFileSync(new URL('../public/github-link.js', import.meta.url), 'utf8');
const year = 'https://year.modelcost-ai.com';
const account = 'https://modelcost-ai.com/api/year-identity';
const board = '/api/identity?year=2026';
const status = (linked = false) => Response.json({ login: 'alice', linked });

class Element {
  children = [];
  append(node) { this.children.push(node); node.isConnected = true; }
  replaceChildren(...nodes) {
    for (const old of this.children) old.isConnected = false;
    this.children = [];
    for (const node of nodes) this.append(node);
  }
  setAttribute() {}
  focus() {}
  get firstElementChild() { return this.children[0]; }
  get lastElementChild() { return this.children.at(-1); }
}

function setup(me = { total: 23 }, origin = year) {
  const root = new Element();
  const dialog = { open: true };
  root.closest = () => dialog;
  const window = {};
  const calls = [], replies = [];
  const state = { key: me ? 'anonymous-secret' : null, refreshed: 0 };
  runInNewContext(source, {
    window, location: { origin }, document: { createElement: () => new Element() },
    localStorage: { getItem: (key) => key === 'board-key' ? state.key : null },
    fetch: (url, options) => { calls.push({ url, ...options }); return replies.shift(); },
  });
  window.YearGithub.init(root, {
    me, lang: 'zh-CN', boardKey: 'board-key', refresh: () => state.refreshed++,
    messages: new Proxy({}, { get: (_, name) => name }),
  });
  const buttons = () => root.lastElementChild?.children || [];
  const click = (label) => buttons().find((b) => b.textContent === label).onclick();
  return { root, calls, replies, click, buttons, state, dialog };
}

test('正式域名以外无关联入口，打开榜单和取消均不触发关联', async () => {
  for (const origin of ['http://year.modelcost-ai.com', year + '.example', 'null']) {
    assert.equal(setup({}, origin).root.children.length, 0);
  }
  const { calls, replies, click } = setup();
  assert.equal(calls.length, 0);
  replies.push(status());
  await click('github');
  await click('cancel');
  assert.equal(calls.length, 1);
  assert.deepEqual(JSON.parse(calls[0].body), { action: 'status' });
});

test('手动登录、复查、核对用户名后才签发挑战，两个站点的凭据隔离', async () => {
  const { root, calls, replies, click, buttons, state } = setup();
  replies.push(new Response(null, { status: 401 }), status(), Response.json({ entry: { total: 23 }, challenge: 'once' }), new Response());
  await click('github');
  const [link] = buttons();
  assert.equal(link.href, 'https://modelcost-ai.com/?lang=zh-CN#workspace');
  assert.equal(link.target, '_blank');
  assert.equal(link.rel, 'noopener noreferrer');
  await click('check');
  assert.match(root.firstElementChild.textContent, /@alice/);
  assert.equal(calls.length, 2);
  await Promise.all([click('link'), click('link')]);
  assert.deepEqual(calls.map((r) => r.url), [account, account, board, account]);
  for (const r of calls) {
    assert.equal(r.method, 'POST');
    assert.equal(r.redirect, 'error');
    if (r.url === board) {
      assert.equal(r.credentials, 'omit');
      assert.equal(r.headers.Authorization, 'Bearer anonymous-secret');
      assert.equal(r.body, undefined);
    } else {
      assert.equal(r.credentials, 'include');
      assert.doesNotMatch(JSON.stringify(r), /anonymous-secret/);
    }
  }
  assert.deepEqual(JSON.parse(calls[3].body), { action: 'confirm', login: 'alice', challenge: 'once' });
  assert.equal(state.refreshed, 1);
});

test('关闭弹窗、取消或凭据切换后不再提交已取得的挑战', async () => {
  for (const action of ['close', 'cancel', 'change']) {
    const { calls, replies, click, state, dialog } = setup();
    replies.push(status(), Response.json({ entry: { total: 23 }, challenge: 'once' }));
    await click('github');
    const pending = click('link');
    if (action === 'close') dialog.open = false;
    if (action === 'cancel') await click('cancel');
    if (action === 'change') state.key = 'other';
    await pending;
    assert.equal(calls.length, 2);
    assert.equal(state.refreshed, 0);
  }
});

test('另一个标签页已更新公开内容时，刷新上榜预览并放弃旧确认', async () => {
  const page = setup({ total: 23, model: 'GPT' });
  page.replies.push(status(), Response.json({ entry: { total: 23 }, challenge: 'stale' }));
  await page.click('github');
  await page.click('link');
  assert.equal(page.calls.length, 2);
  assert.equal(page.state.refreshed, 1);
});

test('已绑定的记录可直接隐藏，丢失凭据后可通过主站登录隐藏', async () => {
  const local = setup({ github: 'alice' });
  local.replies.push(new Response());
  await local.click('hide');
  assert.equal(local.calls.length, 0);
  await local.click('hide @alice');
  assert.equal(local.calls[0].url, board);
  assert.equal(local.calls[0].method, 'DELETE');
  assert.equal(local.calls[0].headers['X-Year-Login'], 'alice');
  assert.equal(local.calls[0].headers.Authorization, 'Bearer anonymous-secret');
  assert.equal(local.state.refreshed, 1);
  const remote = setup(null);
  remote.replies.push(status(true), new Response());
  await remote.click('githubAccount');
  assert.equal(remote.root.firstElementChild.textContent, '@alice');
  await remote.click('hide @alice');
  assert.deepEqual(remote.calls.map((r) => r.url), [account, account]);
  assert.deepEqual(JSON.parse(remote.calls[1].body), { action: 'hide', login: 'alice' });
  assert.equal(remote.state.refreshed, 1);
});

test('无本人记录时不允许公开，失败时不回显挑战或自动重试', async () => {
  const guest = setup(null);
  guest.replies.push(status());
  assert.deepEqual(guest.buttons().map((b) => b.textContent), ['githubAccount']);
  await guest.click('githubAccount');
  assert.equal(guest.root.firstElementChild.textContent, '@alice · unlinked');
  assert.deepEqual(guest.buttons().map((b) => b.textContent), ['cancel']);
  const me = setup();
  me.replies.push(status(), Response.json({ entry: { total: 23 }, challenge: 'private' }), new Response('private', { status: 409 }));
  await me.click('github');
  await me.click('link');
  assert.equal(me.root.firstElementChild.textContent, 'retry');
  assert.deepEqual(me.buttons().map((b) => b.textContent), ['github']);
  assert.equal(me.calls.length, 3);
  assert.equal(me.state.refreshed, 0);
});
