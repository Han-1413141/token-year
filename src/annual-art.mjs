import { ModelReel } from '../public/reel.js';
import { readFileSync, readdirSync } from 'node:fs';

const publicRoot = new URL('../public/', import.meta.url);
const fanArt = new URL('../classic/', import.meta.url);

// Personal reports embed the classic set. The leaderboard serves its own allow-list.
// Public examples, including the downloadable example, use the independent cast.
// Optional local scene art never enters the input records, JSON exports or site build.
export function annualArt({ classic = true, includePersonas = false, scenes, models } = {}) {
  const art = new URL('art/', publicRoot);
  const assets = {};
  // Retain the primary cast for the gallery. Only pack extra costumes that
  // this film will use. Reuse the exact same selection as the browser.
  const selected = models ? new Set(ModelReel.portraits(models).values()) : null;
  for (const name of readdirSync(art)) {
    if (!name.endsWith('.webp') || (!includePersonas && name.startsWith('personas-'))) continue;
    const key = name.slice(0, -5);
    if (key.startsWith('cast-') && selected && !selected.has(key)) continue;
    const character = name.startsWith('portrait-') && key !== 'portrait-guide';
    const source = classic && character ? fanArt : art;
    const image = readFileSync(new URL(name, source));
    assets[key] = 'data:image/webp;base64,' + image.toString('base64');
    if (classic && character && scenes?.portraits?.[key]) {
      const data = scenes.portraits[key];
      if (!Buffer.isBuffer(data) || data.toString('ascii', 8, 12) !== 'WEBP' || !scenes.attribution)
        throw new Error('A WebP portrait and artist credits are required.');
      const replacement = 'data:image/webp;base64,' + data.toString('base64');
      if (includePersonas) assets['reel-' + key] = replacement;
      else assets[key] = replacement;
    }
  }
  const attribution = readFileSync(new URL('portraits.LICENSE.txt', publicRoot), 'utf8');
  return { assets, attribution: [classic && scenes?.attribution, attribution].filter(Boolean).join('\n\n') };
}
