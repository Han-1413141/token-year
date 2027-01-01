import { boardOrigin } from '../public/site.js';
import { readFileSync } from 'node:fs';
import { annualArt } from './annual-art.mjs';

const load = (file, encoding = 'utf8') => readFileSync(new URL(file, import.meta.url), encoding);

// This renderer only receives the aggregates returned by annualCost, never
// the activity profile, journals, source events or the leaderboard entry.
export function costOffline(cost, { scenes } = {}) {
  const { assets, attribution } = annualArt({ classic: !cost.demo, scenes });
  // Reuse the hero image on the timeline without embedding the same file twice.
  const { dawn, ...landscapes } = assets;
  const payload = JSON.stringify({
    cost,
    boardOrigin,
    assets: landscapes,
    attribution: attribution + '\n' + load('../public/icons.LICENSE.txt'),
    strings: JSON.parse(load('./cost/strings.json')),
  }).replaceAll('<', '\\u003c');
  return load('./cost/index.html')
    .replace(
      '<!--style-->',
      () => '<style>' + load('./cost/style.css') + '\n' + load('../public/history.css') + '\n' + load('../public/value.css') + '</style>',
    )
    .replace('<!--art-->', () => dawn)
    .replace(
      '<!--app-->',
      () =>
        ['../public/icons.js', '../public/reel.js', '../public/history.js', '../public/value-text.js', '../public/peers.js', '../public/value.js', './cost/app.js']
          .map((name) => (name === '../public/peers.js' ? `<script data-report-origin="${boardOrigin}">` : '<script>') +
            load(name) + '</script>').join('\n'),
    )
    .replace('<!--payload-->', () => payload);
}
