import { readFileSync } from 'node:fs';

const read = name => readFileSync(new URL('../public/' + name, import.meta.url), 'utf8');

// Use the same validator in the standalone Worker, the browser and file:// reports.
export function inlineResearchSchema() {
  const schema = read('research-schema.js');
  const match = "import { validBrief } from './brief-privacy.js';";
  const rule = read('brief-privacy.js').replace('export function validBrief', 'function validBrief');
  if (!schema.includes(match) || !rule.includes('function validBrief(')) throw Error('Missing brief validator');
  return schema.replace(match, () => rule);
}
