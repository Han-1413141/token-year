import assert from 'node:assert/strict';
import test from 'node:test';
import { existsSync } from 'node:fs';
import { albums, award } from '../public/awards.js';
import { YearEntry } from '../public/entry.js';
import { ModelReel } from '../public/reel.js';

const title = entry => award(entry, zh => zh);

test('every companion has a public entry family, illustrations and a distinct localized title', () => {
  assert.equal(albums.length, 14);
  for (const model of albums) {
    assert.ok(YearEntry.family(model));
    const { actor, backdrop } = ModelReel.scene(model);
    assert.notEqual(actor, 'guide');
    for (const key of [`portrait-${actor}`, backdrop]) {
      assert.ok(existsSync(new URL(`../public/art/${key}.webp`, import.meta.url)));
    }
    for (let i = 0; i < 3; i++) {
      const collect = model => award({ model }, (...words) => words[i]);
      assert.ok(collect(model).title && collect(model).story);
      assert.equal(new Set(albums.map(m => collect(m).title)).size, albums.length);
    }
  }
});

test('titles depend on disclosed usage, never on rank, identity or an inferred model', () => {
  const base = { total: 999999999 };
  assert.equal(title({ ...base, rank: 1, modelName: 'gpt-5' }).id, 'pass');
  assert.equal(title({ ...base, activeDays: 99 }).id, 'pass');
  assert.equal(title({ ...base, activeDays: 100 }).id, 'hundred');
  assert.equal(title({ ...base, activeDays: 299 }).id, 'hundred');
  assert.equal(title({ ...base, activeDays: 300 }).id, 'seasons');
  assert.equal(title({ total: 1e9 }).id, 'billion');
  assert.equal(title({ total: 1e9, activeDays: 365, model: 'GPT' }).id, 'GPT');
  assert.equal(title({ ...base, model: '__proto__', github: 'Claude' }).id, 'pass');
  assert.deepEqual(title({ ...base, rank: 3, model: 'Claude' }), title({ model: 'Claude' }));
});
