import { ModelReel } from '../public/reel.js';
import { existsSync, readFileSync, readdirSync } from 'node:fs';

const publicRoot = new URL('../public/', import.meta.url);
const fanArt = new URL('../classic/', import.meta.url);
const wardrobe = new URL('../local-portraits/', import.meta.url);

// The optional pack can include local additions beyond the website's allow-list.
// Read only the manifest and the files actually selected.
function installedVariants() {
  const manifest = new URL('credits.json', wardrobe);
  if (!existsSync(manifest)) return {};
  const entries = JSON.parse(readFileSync(manifest, 'utf8'));
  return Object.fromEntries(Object.entries(entries).filter(([key, credit]) =>
    /^[a-z0-9][a-z0-9.-]+$/.test(key) && typeof credit === 'string' && credit.trim() &&
    existsSync(new URL(key + '.webp', wardrobe))));
}

// Personal reports embed the classic set. The leaderboard serves its own allow-list.
// The downloadable demo keeps the independent cast outside its share cards.
// Optional local scene art never enters the input records, JSON exports or site build.
export function annualArt({ classic = true, includePersonas = false, scenes, models } = {}) {
  const art = new URL('art/', publicRoot);
  const assets = {};
  // Retain the primary cast for the gallery. Only pack extra costumes that
  // this film will use. Reuse the exact same selection as the browser.
  const names = new Set(readdirSync(art).filter(name => name.endsWith('.webp')));
  const originals = new Set();
  if (classic || includePersonas) {
    // Only the Token report has a card maker. Index verified originals separately
    // so a missing file can never turn an art/ fallback into a credited portrait.
    if (includePersonas) assets.sharePortraits = {};
    for (const key of ModelReel.classicKeys) {
      const name = key + '.webp';
      const file = new URL(name, fanArt);
      if (!existsSync(file)) continue;
      if (classic) {
        originals.add(name);
        names.add(name);
      }
      if (includePersonas) {
        const shareKey = classic ? key : 'share-' + key;
        assets.sharePortraits[key] = shareKey;
        if (!classic) assets[shareKey] = 'data:image/webp;base64,' + readFileSync(file, 'base64');
      }
    }
  }
  const available = new Set([...names].filter(name => !classic || !name.startsWith('portrait-') ||
    name === 'portrait-guide.webp' || originals.has(name)).map(name => name.slice(0, -5)));
  // An explicitly supplied variant set (including {}) replaces the local pack.
  const local = classic && scenes?.variants || {};
  const installed = classic && models?.length && !scenes?.variants ? installedVariants() : {};
  const variants = [...Object.keys(installed), ...Object.keys(local).filter(key => local[key]?.image)];
  const mapping = models && ModelReel.portraits(models, { available, variants });
  const selected = mapping && new Set(mapping.values());
  const credits = new Set();
  for (const name of names) {
    if (!includePersonas && name.startsWith('personas-')) continue;
    const key = name.slice(0, -5);
    if (key.startsWith('cast-') && selected && !selected.has(key)) continue;
    const character = name.startsWith('portrait-') && key !== 'portrait-guide';
    const source = classic && character && originals.has(name) ? fanArt : art;
    const image = readFileSync(new URL(name, source));
    assets[key] = 'data:image/webp;base64,' + image.toString('base64');
    if (classic && character && scenes?.portraits?.[key] && !(scenes.reserveClassic && selected?.has(key))) {
      const replacement = credited(scenes.portraits[key], scenes.attribution);
      if (includePersonas) assets['reel-' + key] = replacement;
      else assets[key] = replacement;
    }
  }
  for (const key of selected || []) {
    if (!assets[key] && variants.includes(key)) {
      assets[key] = Object.hasOwn(installed, key)
        ? credited(readFileSync(new URL(key + '.webp', wardrobe)), installed[key])
        : credited(local[key].image, local[key].attribution);
    }
    if (!assets[key]) throw new Error('No local artwork for ' + key);
  }
  function credited(data, source) {
    if (!Buffer.isBuffer(data) || data.toString('ascii', 0, 4) !== 'RIFF' ||
        data.toString('ascii', 8, 12) !== 'WEBP' || typeof source !== 'string' || !source.trim())
      throw new Error('A WebP portrait and artist credits are required.');
    credits.add(source);
    return 'data:image/webp;base64,' + data.toString('base64');
  }
  const attribution = readFileSync(new URL('portraits.LICENSE.txt', publicRoot), 'utf8');
  return { assets, reelPortraits: mapping && [...mapping], attribution: [...credits, attribution].join('\n\n') };
}
