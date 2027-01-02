import test from 'node:test';
import assert from 'node:assert/strict';
import { usageSky } from '../src/cost/sky.js';
import { runInNewContext } from 'node:vm';
import { readFileSync } from 'node:fs';

const dates = ['2026-01-30', '2026-01-31', '2026-02-01', '2026-02-04'];
const sample = {
  total: 100, days: dates.map((name, i) => ({ name, total: [32, 8, 10, 50][i] })),
  months: [{ name: '2026-01', total: 40 }, { name: '2026-02', total: 60 }],
  models: [
    { name: 'two', total: 30, cny: 80, activeDates: dates.slice(0, 2) },
    { name: 'one', total: 70, cny: 10, activeDates: dates },
  ],
};

test('usage constellation uses calendar neighbours across months, not billing rank or gaps', () => {
  const s = usageSky(sample);
  assert.deepEqual(s.axes, [[2, 12], [2, 4], [18, 100], [60, 100], [2, 4], [70, 100]]);
  assert.equal(s.peak.name, '2026-02');
  assert.equal(s.known[0].name, 'one');
  assert.equal(sample.models[0].name, 'two');
  assert.equal(s.badge, 1);
});

test('missing data is not a second model, a zero share or an inferred identity', () => {
  assert.equal(usageSky({ total: 0 }), null);
  const missing = { name: 'unknown', total: 70, activeDates: dates };
  const s = usageSky({ ...sample, models: [missing, sample.models[0]] });
  assert.deepEqual(s.axes.slice(4), [[0, 4], [30, 100]]);
  assert.equal(usageSky({ ...sample, models: [missing] }).axes[5][0], null);
  assert.equal(usageSky({ ...sample, models: [{ name: 'one', total: 100 }] }).axes[4][0], null);
});

test('both invitations are plain external links with no private fields or automatic actions', () => {
  const window = {};
  const document = { documentElement: { lang: 'zh-CN' }, createElement: tag => ({
    tag, children: [], append(...nodes) { this.children.push(...nodes); }, setAttribute() {},
  }) };
  runInNewContext(readFileSync(new URL('../public/value.js', import.meta.url), 'utf8'), { window, document });
  runInNewContext(readFileSync(new URL('../public/value-text.js', import.meta.url), 'utf8'), { window });
  for (const end of [false, true]) {
    const node = window.YearValue.invitation('https://example.test', end);
    const projects = node.children.at(-1).children;
    assert.equal(projects.length, 3);
    assert.ok(projects.every(p => p.children.at(-1).tag === 'span' && p.children.at(-1).textContent));
    const links = projects.flatMap(p => p.children.filter(el => el.tag === 'a'));
    const base = 'https://github.com/Han-1413141/';
    assert.deepEqual(links.map(a => a.href), [base + 'token-year', 'https://example.test/?lang=zh-CN', base + 'ModelCost', base + 'AgentRates']);
    for (const a of links) {
      assert.equal(a.tag, 'a');
      assert.equal(a.target, '_blank');
      assert.equal(a.rel, 'noopener noreferrer');
    }
  }
});
