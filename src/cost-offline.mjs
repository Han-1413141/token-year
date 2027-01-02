import { boardOrigin } from '../public/site.js';
import { readFileSync } from 'node:fs';
import { annualArt } from './annual-art.mjs';
import { researchPreviewScript } from './offline.mjs';

const load = (file, encoding = 'utf8') => readFileSync(new URL(file, import.meta.url), encoding);

// Only aggregates enter this renderer, never journals, source events or a leaderboard entry.
export function costOffline(cost, { scenes, preview = false, research, monitor } = {}) {
  const { assets, attribution, reelPortraits } = annualArt({ classic: !cost.demo, scenes, models: cost.models });
  // Reuse the hero image on the timeline without embedding the same file twice.
  const { dawn, ...landscapes } = assets;
  const payload = JSON.stringify({
    cost,
    monitor: !cost.demo && !preview ? monitor : undefined,
    boardOrigin,
    assets: landscapes,
    reelPortraits,
    sampleLabel: !cost.demo && preview ? scenes?.sampleLabel : undefined,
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
        (!cost.demo && !preview && !cost.preview ? researchPreviewScript(research, cost.economy) : '') +
        ['../public/icons.js', '../public/reel.js', '../public/history.js', '../public/value-text.js', '../public/peers.js', '../public/value.js', './cost/sky.js', './cost/app.js']
          .map((name) => (name === '../public/peers.js' ? `<script data-report-origin="${boardOrigin}">` : '<script>') +
            (name === '../public/reel.js' || name === './cost/sky.js' ? load(name).replace(/^export /gm, '') : load(name)) + '</script>').join('\n'),
    )
    .replace('<!--payload-->', () => payload);
}
