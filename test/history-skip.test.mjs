import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';

const read = (path) => readFileSync(new URL('../' + path, import.meta.url), 'utf8');
const source = read('public/history.js');

test('The timeline has short skip and continue labels for every report locale', () => {
  const context = { window: {} };
  runInNewContext(source.replace('window.ModelHistory = { forLocale }', 'window.ModelHistory = { skipText, continueText }'), context);
  const { skipText, continueText } = context.window.ModelHistory;
  const languages = Object.keys(JSON.parse(read('src/cost/strings.json')));
  for (const labels of [skipText, continueText]) {
    assert.deepEqual(Object.keys(labels).sort(), languages.sort());
    for (const lang of languages) assert.ok(labels[lang].trim(), lang);
  }
  assert.equal(continueText['zh-CN'], '继续');
  assert.equal(skipText['zh-CN'], '跳过');
  assert.equal(skipText['zh-TW'], '跳過');
  assert.equal(skipText.en, 'Skip');
});

test('Both skip controls lead to the full, replayable timeline', () => {
  const elements = [];
  const noop = () => {};
  const element = (tag) => {
    const node = {
      tag, value: '', clientWidth: 900, classList: { add: noop, toggle: noop, remove: noop }, style: { setProperty: noop },
      remove() { this.removed = true; },
      append(...children) { for (const child of children) child.parentElement = this; },
      prepend(text) { this.textContent = text; }, replaceWith: noop, replaceChildren: noop,
      setAttribute(name, value) { this[name] = value; },
      createTHead: () => element('thead'), createTBody: () => element('tbody'),
      querySelector: (selector) => selector === 'path' ? element('path') : null,
      focus() { document.activeElement = this; },
    };
    elements.push(node);
    return node;
  };
  const document = {
    body: element('body'), documentElement: {}, addEventListener: noop, getElementById: noop,
    createElement: element, createElementNS: (_, tag) => element(tag), createDocumentFragment: element,
  };
  const ModelReel = {
    scene: () => ({ actor: 'guide' }), friend: () => ({ sticker: element('span') }), decorate: (node) => node,
    route: () => ({ layout: noop, wave: () => .6 }),
    create: () => ({ resize: noop, draw: noop, switchScene: noop }),
  };
  const window = { ModelReel, addEventListener: noop, scrollTo: noop };
  runInNewContext(source, { window, document, AbortController, requestAnimationFrame: noop, cancelAnimationFrame: noop });
  const models = ['a', 'b', 'c'].map((name) => ({
    name, first: '2026-01-01', last: '2026-01-02', days: 2, total: 100,
  }));
  let exits = 0;
  window.ModelHistory.forLocale('zh-CN').watch({ year: 2026, models }, { paused: true, onExit: () => exits++ });
  const get = (cls) => elements.find((node) => node.className === cls);
  const skip = get('reelRouteSkip');
  const top = get('reelSkip');
  const slider = elements.find((node) => node.type === 'range');
  assert.equal(skip.tag, 'button');
  assert.equal(skip.textContent, '跳过');
  assert.equal(skip['aria-label'], skip.textContent);
  assert.equal(skip.title, top.title);
  for (const control of [skip, top]) {
    get('reelNext').onclick();
    assert.ok(!skip.hidden && !top.hidden && get('reelEnd').hidden);
    control.onclick();
    assert.ok(skip.hidden && top.hidden && !get('reelEnd').hidden);
    assert.equal(document.activeElement, get('reelAgain'));
    assert.equal(slider.max, '2');
    assert.equal(slider.value, slider.max);
    slider.value = '0';
    slider.oninput();
    assert.ok(skip.hidden);
    get('reelToggle').onclick();
    assert.ok(!skip.hidden && !top.hidden && get('reelEnd').hidden);
    skip.onclick();
    get('reelAgain').onclick();
    assert.equal(document.activeElement, get('reelToggle'));
  }
  assert.equal(exits, 0);
  top.onclick();
  const proceed = get('reelContinue');
  assert.equal(proceed.textContent, '继续');
  assert.equal(proceed.parentElement, get('reelEnd'));
  proceed.onclick();
  assert.equal(exits, 1);
  assert.ok(elements.find(node => node.id === 'modelRecap').removed);
});
