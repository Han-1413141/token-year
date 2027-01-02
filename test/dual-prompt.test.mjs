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
  // Evaluate the same localized expression used by the page and the clipboard.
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
    const [privacy, task] = text.split('\n\n');
    assert.ok(privacy.trim() && task, code + ' should start with a privacy paragraph');
    assert.ok(task.indexOf('https://github.com/') >= 0 && task.indexOf('https://github.com/') < 100,
      code + ' should identify the project at the start of the task');
    const guide = readFileSync(new URL(`../docs/i18n/README.${code}.md`, import.meta.url), 'utf8');
    assert.ok(guide.replaceAll('\r\n', '\n').includes(`> ${privacy}\n>\n> ${task}`), code + ' guide and clipboard should agree');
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
      assert.match(privacy, /^【隐私优先】.*本机生成年报.*可以下载公开代码和依赖.*不上传、不贴进聊天/);
      assert.match(privacy, /可选上传请跳过.*继续本地生成.*不要执行该步骤.*告诉我原因/);
      assert.match(privacy, /已经外传.*立即停止.*数据类型和已知去向/);
      assert.match(text, /打开两份年报.*本地链接/);
      assert.match(text, /首问特征.*思考强度/);
      assert.match(text, /是否上榜由我自己决定/);
      assert.doesNotMatch(text, /无法保证|不读取日志或报告|终端输出|只在本机分析/);
    }
  }
  assert.equal(unique.size, languages.size, 'no locale should fall back to another prompt');
});
