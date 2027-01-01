import assert from 'node:assert/strict';
import test from 'node:test';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';
import { ModelReel } from '../public/reel.js';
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
  assert.equal(new Set(routers.values()).size, 65);
});

test('local documents embed only the extra characters used in their own film', () => {
  const models = [{ name: 'gpt-5.4', total: 60 }, { name: 'gpt-5.3', total: 40 }];
  const packed = annualArt({ models }).assets;
  assert.equal(Object.keys(packed).filter(key => key.startsWith('cast-')).length, 1);
  for (const key of portraits(models).values()) assert.ok(packed[key]);
});
