import assert from 'node:assert/strict';
import test from 'node:test';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';
import { ModelReel } from '../public/reel.js';
import { offline } from '../src/offline.mjs';
import { costOffline } from '../src/cost-offline.mjs';
import { annualArt } from '../src/annual-art.mjs';

const context = { window: {} };
const { portraits } = ModelReel;
const digest = data => createHash('sha256').update(data).digest('hex');

test('each version has its own cast member within the family and crew capacity', () => {
  const models = Object.entries({ gpt: 16, gemini: 7, deepseek: 7, claude: 5,
    glm: 3, kimi: 3, hunyuan: 4, router: 10 }).flatMap(([id, n]) =>
    Array.from({ length: n }, (_, i) => ({ name: id + '-' + i, total: i + 1 })));
  models.push({ name: 'unknown', total: 3 });
  const choices = portraits(models);
  assert.deepEqual(choices, portraits([...models].reverse()));
  assert.equal(choices.get('unknown'), 'portrait-guide');
  assert.equal(choices.get('gpt-15'), 'portrait-gpt');
  assert.equal(choices.get('deepseek-6'), 'portrait-deepseek');
  assert.equal(choices.get('gemini-6'), 'portrait-gemini');
  for (const classic of [true, false]) {
    const { assets } = annualArt({ classic });
    const found = new Set();
    for (const key of choices.values()) {
      assert.match(assets[key], /^data:image\/webp;base64,/);
      found.add(digest(assets[key]));
    }
    assert.equal(found.size, models.length);
  }
});

test('single versions preserve each chosen primary illustration and unknown names stay local', () => {
  const choices = portraits([{ name: 'gemini', total: 2 }, { name: 'deepseek', total: 1 },
    { name: 'not-a-provider', total: 7 }, { name: '"><script>', total: 6 }]);
  assert.equal(choices.get('gemini'), 'portrait-gemini');
  assert.equal(choices.get('deepseek'), 'portrait-deepseek');
  assert.equal(choices.get('not-a-provider'), 'portrait-guide');
  assert.match(choices.get('"><script>'), /^cast-[a-z]+-\d$/);
});

test('every public leaderboard version can appear in one film without duplicate artwork', () => {
  const registry = readFileSync(new URL('../public/entry.js', import.meta.url), 'utf8')
    .replace('export const YearEntry', 'globalThis.families = models; const YearEntry');
  runInNewContext(registry, context);
  const catalog = Object.values(context.families).flatMap(names => names.split(' '));
  const choices = portraits(catalog.map((name, total) => ({ name, total: total + 1 })));
  const { assets } = annualArt();
  assert.ok(catalog.length >= 94);
  assert.equal(choices.size, catalog.length);
  assert.equal(new Set([...choices.values()].map(k => digest(assets[k]))).size, catalog.length);
  const routers = portraits(Array.from({ length: 65 }, (_, i) => ({ name: 'router-' + i, total: 1 })));
  // Only the narrator and 14 neutral travellers are available to unknown routes.
  assert.equal(new Set(routers.values()).size, 15);
  for (const key of routers.values()) assert.match(key, neutral);
});

test('local documents embed only the extra characters used in their own film', () => {
  const models = [{ name: 'gpt-5.4', total: 60 }, { name: 'gpt-5.3', total: 40 }];
  // Exercise the original wardrobe in isolation, even with a local pack installed.
  const packed = annualArt({ models, scenes: { variants: {} } }).assets;
  assert.equal(Object.keys(packed).filter(key => key.startsWith('cast-')).length, 1);
  for (const key of portraits(models).values()) assert.ok(packed[key]);
});

const neutral = /^(?:portrait-guide|cast-(?:moon-[2-5]|train-[0-5]|mint-[2-5]))$/;
const rows = (...models) => models.map(([name, total, days = 1]) => ({ name, total, days }));
const count = (mapping, key) => [...mapping.values()].filter(value => value === key).length;

test('compact models prefer youthful silhouettes without acquiring a second classic', () => {
  const models = rows(['gpt-5-mini', 100], ['gpt-5', 80], ['gpt-5.4', 60],
    ['gemini-2.5-flash', 55], ['gemini-2.5-pro', 70], ['gemini-2.0-flash-lite', 18]);
  const cast = portraits(models);
  assert.equal(cast.get('gpt-5-mini'), 'cast-frost-0');
  assert.equal(cast.get('gpt-5.4'), 'cast-astra-0');
  assert.equal(cast.get('gemini-2.5-flash'), 'cast-sky-4');
  assert.equal(cast.get('gemini-2.0-flash-lite'), 'cast-sky-0');
  assert.equal(portraits(rows(['gpt-5-mini', 1])).get('gpt-5-mini'), 'portrait-gpt');
  assert.equal(ModelReel.identity('google/gemini-2.5-flash:free').stature, 'junior');
  assert.equal(ModelReel.identity('gemini-2.0-flash-lite').stature, 'tiny');
  assert.equal(ModelReel.identity('gpt-6.2-astra').stature, 'senior');
  assert.equal(ModelReel.identity('mini-max-m2.5').stature, 'regular');
  assert.equal(ModelReel.identity('custom-flash').stature, 'regular');
});

test('single Flash, positive totals only, half-inclusive threshold and rare flagship', () => {
  const flash = 'gemini-2.5-flash', pro = 'gemini-2.5-pro', old = 'gemini-2.0-flash';
  const one = portraits(rows([flash, 200000], [pro, 0], [old, -1], ['gpt-5', NaN]));
  assert.deepEqual([...one], [[flash, 'portrait-gemini']]);
  for (const volume of [80000000, 50000000, 49999999, 2000]) {
    const models = rows([flash, 1e8], [pro, volume], [old, 5e6]);
    const cast = portraits(models);
    assert.equal(cast.get(volume >= 5e7 ? pro : flash), 'portrait-gemini');
    assert.equal(count(cast, 'portrait-gemini'), 1);
    assert.equal(new Set(cast.values()).size, 3);
    assert.match(cast.get(old), /^cast-(?:sky|star)-/);
    assert.deepEqual(cast, portraits(models.toReversed()));
  }
});

test('flagship, active days and stable key break ties without using price or order', () => {
  const models = rows(['gpt-5-mini', 80, 80], ['gpt-5.4', 80, 3], ['gpt-5', 80, 2],
    ['gpt-6.3-astra', 79, 95], ['gpt-5.5', 80, 3], ['gpt-5.1-codex-max', 80, 96]);
  models[0].cny = 999999;
  const before = structuredClone(models);
  const cast = portraits(models);
  assert.equal(cast.get('gpt-5.4'), 'portrait-gpt');
  assert.deepEqual(cast, portraits(models.toReversed()));
  assert.deepEqual(models, before);
  assert.equal(portraits(rows(['gpt-5-mini', 100], ['gpt-5.1-codex-max', 90])).get('gpt-5-mini'), 'portrait-gpt');
});

test('three snapshots, route aliases and four small versions share one classic', () => {
  const best = 'openrouter/anthropic/claude-opus-4.6-20260203:free';
  const models = rows([best, 81], ['claude-opus-4-6-20260202', 80], ['Claude Opus 4.6-20260201', 65],
    ['claude-haiku-4-5', 100], ['claude-sonnet-4-5', 60], ['claude-sonnet-4-6', 40], ['claude-haiku-3', 3]);
  const cast = portraits([...models, { name: best, total: 1 }]);
  assert.equal(cast.get(best), 'portrait-claude');
  assert.equal(count(cast, 'portrait-claude'), 1);
  assert.equal(new Set(cast.values()).size, 7);
  assert.deepEqual(cast, portraits(models.toReversed()));
});

test('known four-digit snapshots stay in one family without accepting arbitrary suffixes', () => {
  const models = rows(['openai/gpt-4-0613:free', 80], ['gpt-4-0314', 30],
    ['gpt-3.5-turbo-16k-0613', 20], ['gpt-4-0000', 999], ['gpt-4-0613-proxy', 999]);
  const cast = portraits(models);
  assert.equal(cast.get(models[0].name), 'portrait-gpt');
  assert.equal(count(cast, 'portrait-gpt'), 1);
  for (const { name } of models.slice(1, 3)) assert.match(cast.get(name), /^cast-astra-/);
  for (const { name } of models.slice(3)) assert.match(cast.get(name), neutral);
});

test('independent developers, conservative aliases and neutral overflow', () => {
  const models = ['gpt', 'gemini'].flatMap(prefix =>
    Array.from({length: 6}, (_, i) => ({ name: prefix + '-' + i, total: (i + 1) * (prefix === 'gpt' ? 1e6 : 1) })));
  const aliases = ['unknown', 'codex', 'openai/auto', 'claude-code', 'zai', 'gpt-proxy',
    'geminix', 'gemini-proxy', 'custom-max', 'router/not-claude', 'unknown/auto',
    'gpt4all', 'gpt-5-proxy', 'gpt-5-not-a-model', 'gpt-5whatever', 'hy123proxy', 'hunyuan-router'];
  const cast = portraits([...models, ...aliases.map(name => ({ name, total: 1e9 }))]);
  assert.equal(count(cast, 'portrait-gpt'), 1);
  assert.equal(count(cast, 'portrait-gemini'), 1);
  assert.equal(cast.get('unknown'), 'portrait-guide');
  for (const name of aliases) assert.match(cast.get(name), neutral);
  assert.equal(portraits(rows(['google/gpt-5', 10])).get('google/gpt-5'), 'portrait-gpt');
  const noArt = portraits(rows(['gpt-5', 9], ['gpt-5-mini', 8]), {
    available: new Set(['cast-amber-0', 'cast-astra-3', 'portrait-guide']),
  });
  assert.deepEqual([...noArt.values()], ['cast-astra-3', 'portrait-guide']);
});

const variants = ['01-muse-spark', '02-scnet-max', '05-gpt-6-sol', '06-gemini-4-neon',
  '09-gpt-5-mini', '10-gemini-2.5-flash'];

test('junior art is exact, respects classic seats, and cannot transfer to another model', () => {
  const demo = rows(['GPT-5 mini', 100], ['gpt-5', 80], ['gemini-2.5-flash', 90],
    ['gemini-2.5-pro', 72], ['gpt-5.4-mini', 33], ['gemini-2.5-flash-lite', 21]);
  const cast = portraits(demo, { variants });
  assert.equal(cast.get('GPT-5 mini'), variants[4]);
  assert.equal(cast.get('gemini-2.5-flash'), variants[5]);
  assert.match(cast.get('gpt-5.4-mini'), /^cast-/);
  assert.match(cast.get('gemini-2.5-flash-lite'), /^cast-/);
  const solo = portraits(rows(['gpt-5-mini', 60], ['gemini-2.5-flash', 80]), { variants });
  assert.equal(solo.get('gpt-5-mini'), 'portrait-gpt');
  assert.equal(solo.get('gemini-2.5-flash'), 'portrait-gemini');
});

test('dedicated editions yield to the actual lead, even when it has a dedicated outfit', () => {
  const a = rows(['meta-llama/llama-4', 35], ['meta/muse-spark', 10], ['scnet/SCNet-Max', 5],
    ['gpt-5', 80], ['GPT-6 Sol', 30], ['gemini-2.5-pro', 80], ['gemini-4-neon', 20]);
  const cast = portraits(a, { variants });
  for (const [i, key] of [1, 2, 4, 6].entries()) assert.equal(cast.get(a[key].name), variants[i]);
  assert.equal(count(cast, 'portrait-llama'), 1);
  const b = rows(['gpt-6-sol', 100], ['gpt-5', 1], ['gemini-4-neon', 70], ['gemini-2.5-pro', 2],
    ['muse-spark', 15], ['llama-4', 1], ['gpt-6.2-sol', 12], ['gemini-4-carbon', 1]);
  const alternate = portraits(b, { variants });
  for (const [name, actor] of [['gpt-6-sol','gpt'], ['gemini-4-neon','gemini'], ['muse-spark','llama']])
    assert.equal(alternate.get(name), 'portrait-' + actor);
  for (const key of variants) assert.equal(count(alternate, key), 0);
  const twins = portraits(rows(['gpt-5', 80], ['gpt-6-sol:free', 20], ['gpt-6-sol', 15]), {variants});
  assert.equal(twins.get('gpt-6-sol:free'), variants[2]);
  assert.equal(count(twins, variants[2]), 1);
  assert.match(portraits(a).get('GPT-6 Sol'), /^cast-sol-/);
});

test('both offline payloads embed exactly the selected private editions and retain the original data', () => {
  const models = rows(['gpt-5', 80], ['gpt-6-sol', 25], ['gemini-4-neon', 90], ['unknown', 9]);
  const image = readFileSync(new URL('../public/art/portrait-guide.webp', import.meta.url));
  const scenes = {
    reserveClassic: true, portraits: { 'portrait-gpt': image }, attribution: 'OVERRIDE',
    variants: Object.fromEntries(variants.map(key => [key, { image, attribution: 'CREDIT-' + key }])),
  };
  const data = { models };
  const read = html => JSON.parse(html.match(/<script id="(?:cost-)?payload" type="application\/json">([\s\S]*?)<\/script>/)[1]);
  const usage = read(offline(data, { scenes })), cost = read(costOffline({models: models.toReversed()}, {scenes}));
  assert.deepEqual(usage.report, data);
  assert.deepEqual(cost.cost.models, models.toReversed());
  assert.deepEqual(usage.reelPortraits, cost.reelPortraits);
  for (const pack of [usage, cost]) {
    for (const [, key] of pack.reelPortraits) assert.ok(pack.assets[key]);
    assert.deepEqual(variants.filter(key => pack.assets[key]), [variants[2]]);
    assert.equal(pack.assets['reel-portrait-gpt'], undefined);
    assert.equal(pack.assets['portrait-gpt'].split(',')[1],
      readFileSync(new URL('../classic/portrait-gpt.webp', import.meta.url), 'base64'));
    const credit = pack.credits?.[0] || pack.attribution;
    assert.match(credit, /CREDIT-05/);
    assert.doesNotMatch(credit, /CREDIT-06|OVERRIDE/);
  }
  const demo = annualArt({ models, classic: false, scenes });
  assert.ok(variants.every(key => !demo.assets[key]));
  assert.doesNotMatch(demo.attribution, /CREDIT-|OVERRIDE/);
  assert.throws(() => annualArt({models, scenes:{variants:{[variants[2]]:{image}}}}), /credits/);
});
