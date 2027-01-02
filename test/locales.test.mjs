import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';

const read = name => readFileSync(new URL('../public/' + name, import.meta.url), 'utf8');
const data = { window: {} };
runInNewContext(read('translations.js'), data);
const catalog = data.window.YearTranslations;
const runtime = read('locale.js');
function boot(search, languages = ['en-US']) {
  const items = new Map();
  const get = id => {
    if (!items.has(id)) items.set(id, {
      options: [], add(item) { this.options.push(item); }, lastChild: {}, setAttribute() {},
    });
    return items.get(id);
  };
  const context = {
    window: { YearTranslations: catalog }, URLSearchParams, URL,
    location: { search, href: 'file:///local/year.html' + search },
    navigator: { languages }, Option: class { constructor(name, value) { this.value = value; } },
    document: {
      documentElement: { dataset: {}, style: { setProperty() {} } },
      getElementById: get,
    },
  };
  runInNewContext(runtime, context);
  runInNewContext(read('labels.js'), context);
  return { ...context.window.YearLocale, options: get('language').options, dir: context.document.documentElement.dir };
}

test('every additional language covers all product phrases and preserves substitution slots', () => {
  const keys = catalog.strings;
  const slots = text => (text.match(/\{\d+\}/g) || []).sort();
  const names = boot('').options.map(o => o.value);
  assert.equal(names.length, 39);
  assert.equal(new Set(keys).size, keys.length);
  for (const code of names) {
    const ui = boot('?lang=' + code);
    assert.equal(ui.code, code);
    if (['zh-CN','zh-TW','ja','en'].includes(code)) continue;
    const values = catalog.variants[code];
    assert.equal(values.length, keys.length);
    for (const [i,text] of values.entries()) {
      assert.ok(text.trim() && !/[<>]/.test(text), code + ' at ' + i);
      assert.deepEqual(slots(text), slots(keys[i]));
    }
    assert.notEqual(ui.pick('生成我的年报', 'Create my report', 'レポートを作成'), 'Create my report');
    assert.match(ui.cover, /<em>.+<\/em>/);
  }
});

test('browser detection, RTL and local template values work without storage or network', () => {
  assert.equal(boot('', ['zh-Hant-HK']).code, 'zh-TW');
  assert.equal(boot('?lang=zh').code, 'zh-CN');
  assert.equal(boot('', ['xx','pt-BR']).code, 'pt');
  assert.equal(boot('?lang=__proto__').code, 'en');
  assert.equal(boot('?lang=ar').dir, 'rtl');
  assert.equal(boot('?lang=fa').dir, 'rtl');
  const ui = boot('?lang=fr');
  const value = 'unmodified {0} &amp; {1}';
  assert.ok(ui.msg`You used ${value} on ${'April 5'}.`.includes(value));
  assert.equal(ui.label('non-catalogued value'), 'non-catalogued value');
});

test('the final invitation distinguishes a local preview from setup and links only the locale', () => {
  let embedded;
  const document = {
    documentElement: {},
    getElementById: id => embedded && id === 'research-bridge' ? {} : null,
    createElement: tag => ({
      tag, children: [],
      append(...items) { this.children.push(...items); },
      setAttribute(key, value) { this[key] = value; },
    }),
  };
  const window = {};
  window.top = window;
  const location = { protocol: 'file:' };
  const context = { window, document, location };
  runInNewContext(read('value-text.js'), context);
  runInNewContext(read('value.js'), context);
  const flatten = node => [node, ...node.children.flatMap(flatten)];
  const origin = 'https://year.modelcost-ai.com';
  for (const { value: code } of boot('').options) {
    document.documentElement.lang = code;
    const { study, mission } = window.YearValueText[code];
    for (const [hasFile, protocol, ready] of [[true, 'file:', true], [false, 'file:', false], [true, 'https:', false]]) {
      embedded = hasFile;
      location.protocol = protocol;
      const nodes = flatten(window.YearValue.researchInvitation(origin));
      const links = nodes.filter(node => node.tag === 'a');
      assert.equal(links.length, 1);
      assert.equal(links[0].href, origin + '/research/?lang=' + code);
      assert.equal(links[0].rel, 'noopener noreferrer');
      assert.equal(links[0].target, '_blank');
      assert.equal(links[0].textContent, (ready ? study.preview : study.guide) + ' ↗');
      const texts = nodes.map(node => node.textContent);
      assert.equal(texts.includes(study.manual), !ready, code);
      for (const line of [study.title, study.subtitle, study.opening, study.why, study.invite, study.together,
        study.control, study.receipt, study.details, mission.studyScope, mission.briefPrivacy]) {
        assert.ok(line?.trim() && texts.includes(line), code);
      }
      const disclosure = nodes.find(node => node.tag === 'details');
      assert.ok(flatten(disclosure).some(node => node.textContent === study.receipt), code);
      if (code === 'zh-CN') {
        assert.equal(nodes.find(node => node.tag === 'h3').textContent, '让智能的性价比，普惠每一个人');
        assert.equal(study.subtitle, '让每个人都能找到最具性价比的 AI');
        assert.equal(study.together, '一个人很难体验所有的 AI，但我们可以一起。');
      }
    }
  }
});

test('report panels link to the selected language without passing any report data', () => {
  const context = { window: {}, URL };
  runInNewContext(read('value-text.js'), context);
  runInNewContext(read('chapters.js'), context);
  const root = 'https://github.com/Han-1413141/ModelCost/blob/main/';
  for (const { value: code } of boot('').options) {
    context.window.YearLocale = boot('?lang=' + code);
    let body;
    const { actions } = context.window.yearChapters({
      get: () => ({}),
      esc: (s) => s,
      modal: (_, html) => { body = html; },
    });
    const collector = root + 'modelcost-stats/i18n/README.' + code + '.md';
    const contribution = root + 'docs/i18n/README.' + code + '.md#contribute';
    const links = () => [...body.matchAll(/href="(https:\/\/github\.com[^"]+)"/g)].map(match => match[1]);
    const labels = context.window.YearValueText[code];
    assert.ok(labels.monitor.link && labels.monitor.watch && labels.monitor.high && labels.monitor.reset, code);
    assert.equal(Object.keys(labels.monitor).length, 19, code);
    assert.ok(labels.githubAccount && labels.githubAccount !== labels.hide, code);
    for (const field of ['title','story','mission','invite','separate','review','contribute','year','model','rates','calculator']) {
      assert.ok(labels.mission[field]?.trim(), code + ' ' + field);
    }
    actions.contributeInfo();
    assert.ok(body.includes(labels.mission.briefNote) && body.includes(labels.mission.briefPrivacy) &&
      body.includes(labels.mission.studyScope) && body.includes(labels.mission.preview), code);
    assert.ok(body.includes(labels.mission.story) && body.includes(labels.mission.contribute), code);
    assert.ok(body.includes('https://modelcost-ai.com/?lang=' + code + '#contribute'), code);
    assert.ok(body.includes('https://modelcost-ai.com/rates/?lang=' + code + '#prices'), code);
    assert.ok(body.includes('https://year.modelcost-ai.com/research/?lang=' + code), code);
    assert.deepEqual(links(), [collector, contribution]);
    actions.features();
    assert.deepEqual(links(), [collector]);
    assert.match(body, /168/);
    assert.ok(!body.includes(labels.modelcostIntro), code);
    assert.ok(labels.inviteText && labels.inviteCopy && labels.sendPC && labels.sendTip, code);
    assert.equal(Object.keys(labels.outcomeLabels).length, 49, code);
    assert.ok(labels.costInfo.version && labels.costInfo.basis, code);
  }
});
