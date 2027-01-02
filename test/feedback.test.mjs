import assert from 'node:assert/strict';
import test from 'node:test';
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';
import { ResearchSchema } from '../public/research-schema.js';
import { compare, findings } from '../public/research/feedback.js';
import { strings } from '../public/research/strings.js';

function group(model, tasks, counts) {
  const columns = ResearchSchema.fields.map(({ key, bins }) =>
    counts[key] ? bins.map(name => counts[key][name] || 0) : []);
  return { model, tasks, columns };
}

test('comparison uses integer cents and never treats missing, malformed or negative values as zero', () => {
  for (const value of ['', ' ', '1.222', '-1', 'NaN', '4e5', 'Infinity', '1,200.5', '10.', '9999999999999']) {
    assert.equal(compare(value, '1'), null);
    assert.equal(compare('1', value), null);
  }
  assert.equal(compare('49.11', '128.01'), -7890);
  assert.equal(compare('0,30', '0.10'), 20);
  assert.equal(compare('0.00', '0'), 0);
});

test('family evidence stays separate from model prices and from other families, text is discarded', () => {
  const groups = [
    group('gpt', 25, { value_billed_review: { zero_pass: 5, le1_pass: 5, gt5_pass: 10, le1_nonpass: 5 } }),
    group('gpt', 10, { value_goal_assessment: { once_independent_pass: 5, retry_reported_pass: 5 } }),
    group('claude', 30, { value_billed_review: { zero_pass: 30 } }),
    group('pooled', 100, {}),
  ];
  const data = { groups, briefs: [{ text: 'PRIVATE' }] };
  const manual = findings(data);
  assert.equal(manual.family, 'GPT');
  assert.equal(manual.passed, 10);
  assert.equal(manual.verified, 20);
  assert.equal(manual.quote, null);
  assert.equal(JSON.stringify(manual).includes('PRIVATE'), false);
  assert.equal(findings(data, { model: 'claude-opus-4-7' }).passed, 30);
  assert.equal(findings(data, { model: 'gemini-4-carbon' }).passed, 0);
  assert.equal(findings({ groups: [{ model: 'pooled', columns: [] }] }).verified, 0);
});

test('verified outcomes use model family aliases and do not cross families', () => {
  const groups = [group('hunyuan', 10, { value_standard_review: { le5_pass: 10 } }),
    group('mistral', 15, { value_standard_review: { le1_pass: 15 } })];
  assert.equal(findings({ groups }, { model: 'hy4-flash' }).verified, 10);
  assert.equal(findings({ groups }, { model: 'ministral-8b-2512' }).verified, 15);
  assert.equal(findings({ groups }, { day: '2026-12-28', api: 10, coverage: 50 }).family, 'Mistral');
});

test('a standalone summary suggests a price comparison only for an unambiguous matching standard model', () => {
  const each = std_model => findings({ groups: [group('gpt', 20, { std_model })] }).pair;
  assert.deepEqual(each({ astra63: 10 }), ['GPT-6.3 Astra', 'GPT-6.2 Sol']);
  assert.equal(each({ astra63: 10, mixed: 5 }), null);
  assert.equal(each({ luna6: 5 }), null);
});

test('feedback is available in every study locale and preserves all placeholders', () => {
  const window = {};
  runInNewContext(readFileSync(new URL('../public/value-text.js', import.meta.url), 'utf8'), { window });
  const words = window.YearValueText;
  const slots = text => (text.match(/\{\w+\}/g) || []).sort();
  for (const code of Object.keys(strings)) {
    const help = words[code].pricingHelp;
    for (const [key, sample] of Object.entries(words.en.pricingHelp)) {
      assert.ok(help[key].trim(), code + key);
      assert.deepEqual(slots(help[key]), slots(sample), code + key);
    }
  }
});
