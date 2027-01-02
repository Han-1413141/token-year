import { boardOrigin } from '../public/site.js';
import { ResearchSchema } from '../public/research-schema.js';
import { readFileSync } from 'node:fs';
import { inlineResearchSchema } from './research-inline.mjs';
import { annualArt } from './annual-art.mjs';
import { feedbackQuote } from './feedback-quote.mjs';
const root = new URL('../public/', import.meta.url);
const read = (file, enc = 'utf8') => readFileSync(new URL(file, root), enc);

// Keep the aggregate out of both report payloads and their existing export paths.
export function researchPreviewScript(research, economy) {
  if (!research) return '';
  let text;
  try {
    if (!ResearchSchema.valid(research)) return '';
    text = JSON.stringify(research);
    // Check the actual snapshot too, including objects with custom serialization.
    if (!ResearchSchema.valid(JSON.parse(text))) return '';
  } catch {
    return '';
  }
  const bridge = read('research-bridge.js')
    .replace("import { boardOrigin as origin } from './site.js';", () => 'const origin = ' + JSON.stringify(boardOrigin) + ';')
    .replace("import { ResearchSchema } from './research-schema.js';", inlineResearchSchema)
    .replace(/^export /gm, '');
  const literal = JSON.stringify(text).replaceAll('<', '\\u003c');
  const quote = feedbackQuote(economy);
  const priceArg = quote ? ', ' + JSON.stringify(quote).replaceAll('<', '\\u003c') : '';
  return `<script id="research-bridge">(() => {
    'use strict';
    ${bridge}
    bindResearchPreview(${literal}${priceArg});
  })();</script>`;
}

// Nothing is fetched from remote servers, even when the file is shared between devices.
export function offline(report, { preview = false, scenes, research, monitor } = {}) {
  const classic = Boolean(report && !report.demo);
  const { assets, attribution, reelPortraits } = annualArt({ classic, includePersonas: true, scenes, models: report?.models });
  const credits = [attribution, ...['icons', 'opencost', 'qrcode'].map((name) => read(name + '.LICENSE.txt'))];
  const costLabels = report?.equivalent?.engine === 'AgentRates'
    ? Object.fromEntries(Object.entries(JSON.parse(read('../src/cost/strings.json'))).map(
        ([code, { title, note, basis, scope, catalog, version }]) => [code, { title, note, basis, scope, catalog, version }],
      ))
    : undefined;
  const payload = JSON.stringify({
    report, monitor: classic && !preview ? monitor : undefined, assets, reelPortraits, credits, classic, preview,
    sampleLabel: classic && preview ? scenes?.sampleLabel : undefined, costLabels,
  }).replaceAll('<', '\\u003c');
  const policy =
    "default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; img-src data: blob:; connect-src 'none'; base-uri 'none'; form-action 'none'";
  return read('index.html')
    .replace('<!--policy-->', `<meta http-equiv="Content-Security-Policy" content="${policy}">`)
    .replace(/<link rel="stylesheet" href="(style|history|value)\.css">/g, (_, name) => '<style>' + read(name + '.css') + '</style>')
    .replace('<!--payload-->', () => '<script id="payload" type="application/json">' + payload + '</script>' +
      (classic && !preview && !report.preview ? researchPreviewScript(research, report.economy) : ''))
    .replace(/<script src="([\w-]+\.js)"><\/script>/g, (_, name) =>
      (name === 'peers.js' ? `<script data-report-origin="${boardOrigin}">` : '<script>') + read(name) + '</script>')
    .replace('<script type="module" src="app.js"></script>', () => {
      const app = read('app.js')
        .replace("import './reel.js';", () => read('reel.js').replace(/^export /m, ''))
        .replace("import { YearEntry } from './entry.js';", () => read('entry.js'))
        .replace("import { boardOrigin } from './site.js';", () => read('site.js'));
      return '<script type="module">' + app + '</script>';
    })
    .replace('<!--credits-->', () => '<!--\n' + read('icons.LICENSE.txt') + '\n-->');
}
