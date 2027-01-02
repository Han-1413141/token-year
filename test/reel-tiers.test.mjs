import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync, existsSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
import {ModelReel as reel} from '../public/reel.js';
import {annualArt} from '../src/annual-art.mjs';
import {offline} from '../src/offline.mjs';
import {costOffline} from '../src/cost-offline.mjs';

const rows = (...ids) => ids.map((name,i)=>({name,total:[80,50,100][i]}));
const families = [
  ['gpt','gpt-6.2-astra','gpt-6-sol','gpt-5-mini'],
  ['gemini','gemini-3.1-pro-preview','gemini-4-neon','gemini-2.5-flash'],
  ['claude','claude-opus-4-6','claude-sonnet-4-6','claude-haiku-4-5'],
  ['deepseek','deepseek-v4-pro','deepseek-v3.2','deepseek-v4-flash'],
  ['qwen','qwen3-max','qwen3-coder-plus','qwen3-4b'],
  ['kimi','kimi-k3.1-pro','kimi-k3','kimi-k3.2-flash'],
  ['glm','glm-5.3','glm-4.7','glm-5.3-flash'],
  ['grok','grok-4.1','grok-4','grok-3-mini'],
  ['minimax','minimax-m4','minimax-m2.7','minimax-m3.1-flash'],
  ['mimo','mimo-v2.6-pro','mimo-v2.5-pro','mimo-v2-flash'],
  ['doubao','doubao-seed-2.0-pro','doubao-seed-1.6','doubao-seed-2.0-mini'],
  ['hunyuan','hy4-preview','hy3','hy4-flash'],
  ['llama','llama-4-maverick','llama-4-scout','llama-3.2-3b-instruct'],
  ['mistral','mistral-large-latest','mistral-medium-latest','mistral-small-latest'],
  ['ernie','ernie-5.1','ernie-5.5-flash-preview','ernie-light-dt-1.0'],
  ['nova','amazon.nova-premier-v1:0','amazon.nova-pro-v1:0','amazon.nova-micro-v1:0'],
  ['command','command-a-03-2025','command-r-08-2024','command-r7b-12-2024'],
  ['nemotron','nvidia/nemotron-3-ultra-550b-a55b','nvidia/nemotron-3-super-120b-a12b','nvidia/nemotron-3-nano-30b-a3b'],
];

test('the expanded history cast does not replace ticket or plan stickers', () => {
  for (const name of ['amazon.nova-premier-v1:0', 'ernie-5.1', 'command-r', 'us.anthropic.claude-opus-4-6-v1:0']) {
    assert.ok(reel.identity(name).developer, name);
    assert.equal(reel.scene(name).actor, 'guide', name);
    assert.equal(reel.planFriend('custom', 'Pro', name), 'guide', name);
  }
  assert.equal(reel.scene('vendor/claude-sonnet-4-5').actor, 'claude');
});

test('online sample uses only the credited site collection and matches the personal cast', () => {
  const keys = [...reel.classicKeys, ...reel.publishedVariants];
  assert.equal(new Set(keys).size, 60);
  const root = new URL('../local-portraits/', import.meta.url);
  const credits = JSON.parse(readFileSync(new URL('credits.json', root), 'utf8'));
  for (const key of reel.publishedVariants) {
    assert.ok(credits[key]?.trim(), key);
    assert.equal(reel.siteAsset(key), 'portraits/' + key + '.webp');
    assert.ok(existsSync(new URL(key + '.webp', root)), key);
  }
  for (const key of reel.classicKeys) assert.equal(reel.siteAsset(key), 'gallery/' + key + '.webp');
  assert.equal(reel.siteAsset('portrait-guide'), 'art/portrait-guide.webp');
  const context = { window: {} };
  runInNewContext(readFileSync(new URL('../public/sample.js', import.meta.url), 'utf8'), context);
  const { models } = context.window.SAMPLE;
  const cast = reel.portraits(models, { variants: reel.publishedVariants });
  assert.deepEqual([...cast], annualArt({ models }).reelPortraits);
  assert.ok([...cast.values()].some(key => reel.publishedVariants.includes(key)));
});

test('size follows the strongest edition present, classic still follows usage', () => {
  for (const [family, ...ids] of families) {
    const models = rows(...ids);
    const roles = reel.lineup(models);
    const [a,b,c] = ids.map(name => roles.get(name));
    assert.ok([a,b,c].every(r => r.family === family), family);
    assert.equal(a.stature,'senior', family);
    assert.equal(b.stature,'regular', family);
    assert.ok(['junior','tiny'].includes(c.stature), family);
    assert.equal(a.strongest,true);
    assert.deepEqual(reel.lineup(models.toReversed()),roles);
    const subset = reel.lineup([models[1],models[2]]);
    assert.equal(subset.get(b.name).stature,'senior');
    assert.equal(subset.get(c.name).stature,c.stature);
    assert.equal(reel.lineup([models[2]]).get(c.name).stature,c.stature);
  }
  const rare = rows('gpt-5.4','gpt-5.3-codex','gpt-5-mini');
  rare[0].total = 1;
  const choices = reel.lineup(rare);
  assert.equal(choices.get('gpt-5.4').stature,'senior');
  assert.equal(choices.get('gpt-5-mini').classic,'portrait-gpt');
  assert.equal(choices.get('gpt-5-mini').stature,'junior');
  rare[0].total = 0;
  assert.equal(reel.lineup(rare).get('gpt-5.3-codex').stature,'senior');
});

test('use local editions without any special options, including the CLI renderer path', () => {
  const root = new URL('../local-portraits/', import.meta.url);
  if (!existsSync(new URL('credits.json',root))) return;
  const models = families.flatMap(([, ...ids])=>rows(...ids));
  const read = html => JSON.parse(html.match(/<script id="(?:cost-)?payload" type="application\/json">([\s\S]*?)<\/script>/)[1]);
  const plain = read(offline({models}));
  const cost = read(costOffline({models:models.toReversed()}));
  assert.deepEqual(plain.reelPortraits,cost.reelPortraits);
  const cast = new Map(plain.reelPortraits);
  assert.equal(new Set(cast.values()).size,54);
  assert.equal(new Set([...cast.values()].map(k=>plain.assets[k])).size,54);
  for (const [i,[family,a,b,c]] of families.entries()) {
    assert.equal(cast.get(a),i<14 ? 'portrait-'+family : family+'-large');
    if (i>1) {
      assert.equal(cast.get(b),family+'-mid');
      assert.equal(cast.get(c),family+'-small');
    }
    for (const name of [a,b,c]) assert.equal(plain.assets[cast.get(name)],cost.assets[cast.get(name)]);
  }
  const local=annualArt({models:rows('claude-opus-4-6','claude-haiku-4-5')});
  assert.ok(local.assets['claude-small']);
  assert.ok(!local.assets['claude-mid']);
  assert.ok(!local.assets['nova-large']);
  assert.match(local.attribution,/小图书员/);
  const demo=annualArt({classic:false,models});
  const keys=Object.keys(JSON.parse(readFileSync(new URL('credits.json',root))));
  assert.ok(keys.every(k=>!demo.assets[k]));
  assert.doesNotMatch(demo.attribution,/小图书员/);
});

test('all leaderboard names are covered but arbitrary local IDs never extend the public validator', () => {
  const ctx={window:{}};
  runInNewContext(readFileSync(new URL('../public/entry.js', import.meta.url),'utf8')
    .replace('export const YearEntry','globalThis.catalog = models; const YearEntry'),ctx);
  for(const names of Object.values(ctx.catalog)) {
    for(const name of names.split(' ')) assert.ok(reel.identity(name).developer,name);
  }
  for (const name of ['router','deepseek-router','gpt4all','hunyuan-router','shell/unknown','my-command-server','amazon/automatic'])
    assert.equal(reel.identity(name).developer,undefined,name);
});

test('provider routes, old versions, ambiguous suffixes and lighter model aliases', () => {
  const editions = reel.lineup(rows('claude-opus-4-6','claude-opus-4.8-thinking'));
  assert.equal(editions.get('claude-opus-4.8-thinking').stature, 'senior');
  assert.equal(editions.get('claude-opus-4-6').stature, 'regular');
  const qwen = reel.lineup(rows('qwen3.5:2b','qwen3.5:4b'));
  assert.equal(qwen.get('qwen3.5:4b').strongest, true);
  assert.equal(qwen.get('qwen3.5:2b').stature, 'tiny');
  assert.equal(qwen.get('qwen3.5:4b').stature, 'junior');
  for (const [name, family, size] of [
    ['global.anthropic.claude-opus-4-6-20260203-v1:0','claude','senior'],
    ['us.amazon.nova-micro-v1:0','nova','tiny'],
    ['eu.amazon.nova-pro-v1:0','nova','regular'],
    ['cohere.command-r-plus-v1:0','command','senior'],
    ['nvidia/llama-3.1-nemotron-nano-8b-v1','nemotron','tiny'],
    ['qwen3:4b','qwen','junior'],['llama3.2:3b','llama','junior'],
    ['kimi/k3.1-pro-highspeed','kimi','senior'],
    ['minimax-m4-highspeed','minimax','senior'],
    ['MiMo-V2.6-Pro-UltraSpeed','mimo','senior'],
    ['doubao-seed-2.1-lite','doubao','regular'],
    ['glm-5.3-flashx','glm','junior'],
    ['gpt-5.3-codex-spark','gpt','junior'],
    ['gemini-4-hydrogen','gemini','junior'],
  ]) {
    const row=reel.identity(name);
    assert.equal(row.family,family,name);
    assert.equal(row.stature,size,name);
  }
});
