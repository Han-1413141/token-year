import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';
import { annualArt } from '../src/annual-art.mjs';
import { family } from '../src/report.mjs';

const read = (name) => readFileSync(new URL('../public/' + name, import.meta.url), 'utf8');
const models = {
  'chatgpt-web/gpt-5.4': 'gpt', 'claude-opus-4': 'claude', 'Grok-4': 'grok', 'gemini-pro': 'gemini',
  'deepseek-v4-flash': 'deepseek', 'hy3': 'hunyuan', 'glm-5': 'glm', 'kimi-k3': 'kimi', 'qwen3': 'qwen',
  'mimo-v2': 'mimo', 'doubao-seed': 'doubao', 'minimax-m3': 'minimax', 'llama-3': 'llama',
  'mistral-large': 'mistral', 'unknown': 'guide', 'auto': 'guide', '../../foo': 'guide',
};
const context = { window: {} };
runInNewContext(read('icons.js'), context);
runInNewContext(read('reel.js').replace(/^export /m, ''), context);
const { scene } = context.window.ModelReel;

test('Plan mascots follow the tool or provider. Other Pro users get their own companion', () => {
  const { planFriend } = context.window.ModelReel;
  assert.equal(planFriend('codex', 'Pro Max'), 'promax');
  assert.equal(planFriend('claude', 'Pro'), 'claude');
  assert.equal(planFriend('dsh', 'Plus'), 'deepseek');
  assert.equal(planFriend('antigravity-cli', 'Pro'), 'gemini');
  assert.equal(planFriend('copilot', 'Business'), 'copilot');
  assert.equal(planFriend('custom', 'Pro', 'qwen3.5'), 'qwen');
  assert.equal(planFriend('custom', 'Pro'), 'guide');
  assert.equal(planFriend('constructor', 'toString'), 'guide');
  const { assets } = annualArt({ classic: false });
  for (const sheet of ['plan-friends', 'friends-0', 'friends-1', 'friends-2'])
    assert.match(assets[sheet], /^data:image\/webp;base64,/);
});

test('Provider marks use only local SVG assets and leave text labels unchanged', () => {
  const { mark } = context.window.ModelReel;
  for (const [name, key] of Object.entries(models)) {
    const svg = mark(name);
    assert.match(svg, /class="modelMark"/);
    assert.doesNotMatch(svg, /<title|<script|href=/i);
    assert.equal(svg.includes('data-icon="guide"'), key === 'guide');
    if (key !== 'guide') assert.match(svg, /xmlns=/);
  }
  assert.match(mark('codex', true), /data-icon="codex"/);
  assert.match(mark('other', true, 'claude-4'), /data-icon="claude"/);
  assert.match(mark('openai/gpt-6.3'), /data-icon="openai"/);
  assert.doesNotMatch(mark('"><img onerror=x>'), /onerror/);
});

test('Both reports use the same provider cast and a neutral guide for unrecognised identifiers', () => {
  const offline = annualArt();
  const site = annualArt({ classic: false });
  for (const [model, key] of Object.entries(models)) {
    const { actor, backdrop } = scene(model);
    assert.equal(actor, key);
    assert.equal(family(model) === '其他模型', actor === 'guide');
    assert.ok(offline.assets[backdrop]);
    const name = 'portrait-' + actor;
    assert.match(offline.assets[name], /^data:image\/webp;base64,/);
    assert.match(site.assets[name], /^data:image\/webp;base64,/);
    if (actor !== 'guide') assert.ok(site.assets[name] !== offline.assets[name]);
  }
  assert.match(offline.attribution, /CC BY-NC-SA 4\.0/);
  assert.notEqual(scene('gpt-5.4').seed, scene('gpt-5.3').seed);
});

test('Local alternate art cannot enter the site or overwrite the share-card portrait', () => {
  const scenes = {
    portraits: { 'portrait-gpt': readFileSync(new URL('../public/art/portrait-guide.webp', import.meta.url)) },
    attribution: 'LOCAL_ART_ONLY',
  };
  const personal = annualArt({ scenes, includePersonas: true });
  const fees = annualArt({ scenes });
  const site = annualArt({ scenes, classic: false });
  assert.ok(personal.assets['reel-portrait-gpt'] === fees.assets['portrait-gpt']);
  assert.ok(personal.assets['portrait-gpt'] !== fees.assets['portrait-gpt']);
  assert.match(fees.attribution, /LOCAL_ART_ONLY/);
  assert.doesNotMatch(site.attribution, /LOCAL_ART_ONLY/);
  assert.equal(site.assets['reel-portrait-gpt'], undefined);
  assert.ok(site.assets['portrait-gpt'] !== fees.assets['portrait-gpt']);
  assert.throws(() => annualArt({ scenes: { portraits: scenes.portraits } }), /credits/);
});

test('The history view and playback captions cover all report languages', () => {
  const strings = JSON.parse(read('../src/cost/strings.json'));
  const code = read('history.js');
  const context = { window: {} };
  runInNewContext(code.replace('window.ModelHistory = { forLocale }', 'window.ModelHistory = { forLocale, captions }'), context);
  const { captions, forLocale } = context.window.ModelHistory;
  assert.deepEqual(Object.keys(captions).sort(), Object.keys(strings).sort());
  for (const lang of Object.keys(strings)) {
    assert.equal(captions[lang].length, 8);
    assert.ok(captions[lang].every((s) => s.trim()));
    assert.match(captions[lang][5], /\{n\}/);
    assert.equal(typeof forLocale(lang).watch, 'function');
  }
});
