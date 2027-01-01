import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';

const read = (name) => readFileSync(new URL('../public/' + name, import.meta.url), 'utf8');
const catalog = { window: {} };
runInNewContext(read('translations.js'), catalog);
const locale = read('locale.js');
const app = read('app.js');

test('each website language requests both local reports in the copied prompt', () => {
  // Evaluate the same localized expression used by the dialog and the clipboard.
  const expression = app.match(/const localPrompt\s*=\s*(L\([\s\S]*?\));/)[1];
  assert.ok(app.includes('esc(localPrompt)'));
  assert.ok(app.includes('navigator.clipboard.writeText(localPrompt)'));
  const languages = new Set();
  const element = {
    add(item) {
      languages.add(item.value);
    },
    lastChild: {},
    setAttribute() {},
  };
  function prompt(code) {
    const context = {
      window: { YearTranslations: catalog.window.YearTranslations },
      URLSearchParams,
      location: { search: '?lang=' + code },
      Option: class {
        constructor(name, value) {
          this.value = value;
        }
      },
      document: {
        documentElement: { dataset: {}, style: { setProperty() {} } },
        getElementById: () => element,
      },
    };
    runInNewContext(locale, context);
    assert.equal(context.window.YearLocale.code, code);
    return runInNewContext(expression, { L: context.window.YearLocale.pick });
  }
  const english = prompt('en');
  assert.equal(languages.size, 39);
  const unique = new Set();
  for (const code of languages) {
    const text = code === 'en' ? english : prompt(code);
    unique.add(text);
    for (const term of [
      'node cli.mjs',
      'token-year-2026.html',
      'cost-year-2026.html',
      'AgentRates',
      'token-year-2026.entry.json',
      '--memories',
      'VBTI',
      'https://github.com/Han-1413141/token-year',
    ])
      assert.ok(text.includes(term), code + ' missing ' + term);
    if (code === 'zh-CN') {
      assert.match(text, /不读取日志或报告/);
      assert.match(text, /本机直接打开.*链接/);
      assert.match(text, /首问特征.*只在本机分析/);
      assert.match(text, /不要发送日志.*不要替我上榜/);
    }
  }
  assert.equal(unique.size, languages.size, 'no locale should fall back to another prompt');
});
