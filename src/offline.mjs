import { boardOrigin } from '../public/site.js';
import { readFileSync } from 'node:fs';
import { annualArt } from './annual-art.mjs';
const root = new URL('../public/', import.meta.url);
const read = (file, enc = 'utf8') => readFileSync(new URL(file, root), enc);

// Nothing is fetched from remote servers, even when the file is shared between devices.
export function offline(report, { preview = false, scenes } = {}) {
  const classic = Boolean(report && !report.demo);
  const { assets, attribution } = annualArt({ classic, includePersonas: true, scenes });
  const credits = [attribution, ...['icons', 'opencost', 'qrcode'].map((name) => read(name + '.LICENSE.txt'))];
  const costLabels = report?.equivalent?.engine === 'AgentRates'
    ? Object.fromEntries(Object.entries(JSON.parse(read('../src/cost/strings.json'))).map(
        ([code, { title, note, basis, scope, catalog, version }]) => [code, { title, note, basis, scope, catalog, version }],
      ))
    : undefined;
  const payload = JSON.stringify({ report, assets, credits, classic, preview, costLabels }).replaceAll('<', '\\u003c');
  const policy =
    "default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; img-src data: blob:; connect-src 'none'; base-uri 'none'; form-action 'none'";
  return read('index.html')
    .replace('<!--policy-->', `<meta http-equiv="Content-Security-Policy" content="${policy}">`)
    .replace(/<link rel="stylesheet" href="(style|history|value)\.css">/g, (_, name) => '<style>' + read(name + '.css') + '</style>')
    .replace('<!--payload-->', () => '<script id="payload" type="application/json">' + payload + '</script>')
    .replace(/<script src="([\w-]+\.js)"><\/script>/g, (_, name) =>
      (name === 'peers.js' ? `<script data-report-origin="${boardOrigin}">` : '<script>') + read(name) + '</script>')
    .replace('<script type="module" src="app.js"></script>', () => {
      const app = read('app.js')
        .replace("import { YearEntry } from './entry.js';", () => read('entry.js'))
        .replace("import { boardOrigin } from './site.js';", () => read('site.js'));
      return '<script type="module">' + app + '</script>';
    })
    .replace('<!--credits-->', () => '<!--\n' + read('icons.LICENSE.txt') + '\n-->');
}
