import { test } from 'node:test';
import assert from 'node:assert/strict';
import { YearEntry } from '../public/entry.js';

test('从本机年报严格投影三个类别，不带原文、路径或明细', () => {
  const report = {
    year: 2026,
    total: 9876543210,
    dates: { '2026-02-01': 2, '2026-02-02': 0, '2026-03-01': 3 },
    models: [{ name: 'private-server/gpt-5.2', total: 3 }],
    activity: { codex: { durationMs: 181999 }, phrases: ['private'] },
    api_key: 'private',
  };
  const x = YearEntry.fromReport(report);
  assert.deepEqual(x, {
    year: 2026,
    total: 9876543210,
    model: 'GPT',
    modelName: 'gpt-5.2',
    modelTotal: 3,
    activeDays: 2,
    codexMinutes: 3,
  });
  assert.deepEqual(YearEntry.parse(JSON.stringify(x)), x);
  assert.equal(YearEntry.parse(JSON.stringify(report)), null);
  assert.equal(YearEntry.parse('{"year":2026,"total":33,"total":44}'), null);
  assert.equal(YearEntry.parse('{"year":2026,"total":1}' + ' '.repeat(240)), null);
  report.models[0].name = 'private-server/gpt-team-internal';
  delete report.activity.codex.durationMs;
  assert.deepEqual(YearEntry.fromReport(report), {
    year: 2026,
    total: 9876543210,
    model: 'GPT',
    modelTotal: 3,
    activeDays: 2,
  });
  report.models[0].name = 'team-secret';
  assert.deepEqual(YearEntry.fromReport(report), { year: 2026, total: 9876543210, activeDays: 2 });
  assert.equal(YearEntry.fromReport({ ...report, year: 2027 }), null);
});
