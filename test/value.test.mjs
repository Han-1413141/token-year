import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { runInNewContext } from 'node:vm';

const code = (name) => readFileSync(new URL('../public/' + name, import.meta.url), 'utf8');

test('两份报告按同一型号累计大小写变体，避免低估主力占比', () => {
  const ctx = { window: {} };
  runInNewContext(code('value.js'), ctx);
  const common = {
    total: 1000,
    models: [
      { name: 'gpt-6.2-sol', total: 400, activeDates: ['2026-04-02'] },
      { name: 'GPT-6.2-SOL', total: 600, activeDates: ['2026-04-02', '2026-04-03'] },
    ],
  };
  const token = ctx.window.YearValue.overview({ ...common, dates: { '2026-04-02': 600, '2026-04-03': 400 } });
  const cost = ctx.window.YearValue.overview({ ...common, days: [{ total: 600 }, { total: 400 }] });
  assert.deepEqual(token, cost);
  assert.equal(cost.modelCount, 1);
  assert.equal(cost.topPct, 100);
  assert.equal(cost.peakPct, 60);
});

test('自托管报告不会把预览送到默认站点', () => {
  const host = 'https://year.example.org';
  const ctx = {
    document: { currentScript: { dataset: { reportOrigin: host } }, documentElement: { lang: 'en' } },
    location: { protocol: 'file:' },
    window: { open: (href) => { assert.equal(new URL(href).origin, host); opens++; return null; } },
    URL,
  };
  let opens = 0;
  runInNewContext(code('peers.js'), ctx);
  for (const origin of ['https://year.modelcost-ai.com', host]) {
    ctx.window.YearPeers.transfer({ year: 2026, activeDays: 1, modelCount: 1, topPct: 100, peakPct: 100 }, origin, () => {});
  }
  assert.equal(opens, 1);
});
