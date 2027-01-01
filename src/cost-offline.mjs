import { readFileSync } from 'node:fs';

const load = (file, encoding = 'utf8') => readFileSync(new URL(file, import.meta.url), encoding);

// This renderer only receives the aggregates returned by annualCost, never
// the activity profile, journals, source events or the leaderboard entry.
export function costOffline(cost) {
  const payload = JSON.stringify({
    cost,
    strings: JSON.parse(load('./cost/strings.json')),
  }).replaceAll('<', '\\u003c');
  return load('./cost/index.html')
    .replace(
      '<!--style-->',
      () => '<style>' + load('./cost/style.css') + '\n' + load('../public/history.css') + '</style>',
    )
    .replace('<!--art-->', () => 'data:image/webp;base64,' + load('../public/art/dawn.webp', 'base64'))
    .replace(
      '<!--app-->',
      () =>
        '<script>' + load('../public/history.js') + '</script><script>' + load('./cost/app.js') + '</script>',
    )
    .replace('<!--payload-->', () => payload);
}
