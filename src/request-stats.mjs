import { spawn } from 'node:child_process';
import { join } from 'node:path';
import { pipeline } from 'node:stream/promises';

// Wire format pinned to the one-based task-features/1.3 dictionary. Only numeric
// counters may leave the local child, even when it returns unexpected JSON.
const legacy = {
  demand_apply: 595, demand_mutation: 596, has_verification_request: 12, has_constraints: 7,
  brief_multi_pass: 564, brief_official_check: 567, brief_editable_output: 568, demand_expansion: 592,
  demand_inquiry: 590, brief_per_item_result: 563, has_acceptance: 8, has_decomposition: 11,
};
const dimensionNames = new Set([
  'materials', 'steps', 'acceptance', 'scope', 'safeguards',
  'format', 'sources', 'comparison', 'iteration', 'autonomy',
]);
const signalRanges = [
  [1, 4], [6, 14], [16, 16], [23, 26], [29, 41], [47, 123], [298, 315],
  [532, 553], [561, 568], [585, 596],
];
const bins = { 1: 13, 2: 4, 3: 5, 4: 6, 29: 4, 30: 4, 31: 6, 550: 8, 551: 4, 561: 4, 562: 4 };
const maxKinds = { 23: 21, 24: 14, 25: 9, 26: 16, 589: 4 };
const count = (n) => Number.isSafeInteger(n) && n >= 0;
const record = (obj) => obj !== null && typeof obj === 'object' && !Array.isArray(obj);
function validSignal(key, bucket, size) {
  const id = Number(key);
  if (
    !Number.isInteger(id) || String(id) !== key ||
    !signalRanges.some(([first, last]) => id >= first && id <= last) ||
    !Array.isArray(bucket) || !bucket.every(count)
  ) return false;
  const measured = bucket.at(-1);
  if (!measured || measured > size) return false;
  const n = id >= 33 && id <= 41 ? 5 : id >= 585 && id <= 588 ? 33 : bins[id];
  if (n) return bucket.length === n + 1 && bucket.slice(0, n).reduce((a, b) => a + b, 0) === measured;
  return bucket.length === 2 && bucket[0] <= measured * (maxKinds[id] ?? 1);
}

function validate(result, size) {
  const { version, fields, requestFields, analyzed, shortened, counts, signals, dimensions } = result;
  if (
    !record(result) || Object.keys(result).length !== 8 ||
    version !== 'task-features/1.3' || fields !== 600 || requestFields !== 207 ||
    analyzed !== size || !count(shortened) || shortened > size ||
    !record(signals) || !Object.entries(signals).every(([k, bucket]) => validSignal(k, bucket, size)) ||
    !record(counts) || Object.keys(counts).length !== Object.keys(legacy).length ||
    !Object.entries(legacy).every(([key, id]) => {
      const pair = counts[key];
      const [hits, measured] = signals[id] ?? [0, 0];
      return Array.isArray(pair) && pair.length === 2 && pair[0] === hits && pair[1] === measured;
    }) ||
    !record(dimensions) || !Object.entries(dimensions).every(([key, pair]) =>
      dimensionNames.has(key) && record(pair) && Object.keys(pair).length === 2 &&
      count(pair.hits) && count(pair.measured) && pair.measured > 0 &&
      pair.hits <= pair.measured && pair.measured <= size)
  ) throw new Error();
  return result;
}

// Pass text only through the local child's stdin. Command lines, files and errors contain no prompts.
async function run(command, prompts, classify) {
  const child = spawn(
    command,
    ['-B', '-I', '-S', '-X', 'utf8', join(import.meta.dirname, 'request-stats.py'), ...(classify ? ['--classify'] : [])],
    {
      windowsHide: true,
      stdio: ['pipe', 'pipe', 'ignore'],
    },
  );
  const done = new Promise((resolve, reject) => {
    child.once('error', reject);
    child.once('close', (code) => (code === 0 ? resolve() : reject(new Error())));
  });
  function* lines() {
    for (const [text, clipped] of prompts.values()) {
      if (typeof text !== 'string' || typeof clipped !== 'boolean') throw new Error();
      const prefix = text.slice(0, 8192).toWellFormed();
      yield JSON.stringify([prefix, clipped || text.length > 8192]) + '\n';
    }
  }
  let raw = '';
  child.stdout.setEncoding('utf8');
  child.stdout.on('data', (chunk) => {
    if (raw.length + chunk.length > 16 * 1024 + (classify ? 10 * prompts.size : 0)) child.kill();
    else raw += chunk;
  });
  try {
    await Promise.all([done, pipeline(lines(), child.stdin)]);
  } finally {
    if (child.exitCode === null && child.pid) child.kill();
  }
  const result = JSON.parse(raw);
  const tags = result.classes;
  if (classify) {
    if (!Array.isArray(tags) || tags.length !== prompts.size || !tags.every(r => Array.isArray(r) &&
        r.length === 2 && count(r[0]) && r[0] <= 12 && count(r[1]) && r[1] <= 3)) throw new Error();
    delete result.classes;
  }
  const safe = validate(result, prompts.size);
  if (classify) {
    let i = 0;
    for (const session of prompts.keys()) classify(session, ...tags[i++]);
  }
  return safe;
}

export async function requestStats(prompts, log, classify) {
  if (!prompts?.size) return null;
  try {
    const result = await run(process.platform === 'win32' ? 'python' : 'python3', prompts, classify);
    log(`ModelCost · ${result.version} · ${result.analyzed} 段首问，已在本机汇总。`);
    return result;
  } catch {
    log('未能生成 ModelCost 首问统计。请检查 Python 3.11+ 环境。基础统计仍可使用。');
    return null;
  } finally {
    prompts.clear();
  }
}
