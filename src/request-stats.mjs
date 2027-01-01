import { spawn } from 'node:child_process';
import { join } from 'node:path';
import { pipeline } from 'node:stream/promises';

// Pass text only through the local child's stdin. Command lines, files and errors contain no prompts.
async function run(command, prompts) {
  const child = spawn(
    command,
    ['-B', '-I', '-S', '-X', 'utf8', join(import.meta.dirname, 'request-stats.py')],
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
    for (const first of prompts.values()) yield JSON.stringify(first) + '\n';
  }
  let raw = '';
  child.stdout.setEncoding('utf8');
  child.stdout.on('data', (chunk) => {
    if (raw.length + chunk.length > 4096) child.kill();
    else raw += chunk;
  });
  try {
    await Promise.all([done, pipeline(lines(), child.stdin)]);
  } finally {
    if (child.exitCode === null && child.pid) child.kill();
  }
  const result = JSON.parse(raw);
  if (
    result.version !== 'task-features/1.3' ||
    result.fields !== 600 ||
    result.requestFields !== 207 ||
    result.analyzed !== prompts.size ||
    !Number.isSafeInteger(result.shortened) ||
    result.shortened < 0 ||
    result.shortened > prompts.size ||
    Object.keys(result.counts).length !== 12 ||
    !Object.values(result.counts).every(
      ([hits, measured]) =>
        Number.isSafeInteger(hits) &&
        Number.isSafeInteger(measured) &&
        hits >= 0 &&
        hits <= measured &&
        measured <= prompts.size,
    )
  ) {
    throw new Error();
  }
  return result;
}

export async function requestStats(prompts, log) {
  if (!prompts?.size) return null;
  try {
    const result = await run(process.platform === 'win32' ? 'python' : 'python3', prompts);
    log(`ModelCost · ${result.version} · ${result.analyzed} 段首问，已在本机汇总。`);
    return result;
  } catch {
    log('未能生成 ModelCost 首问统计。请检查 Python 3.11+ 环境。基础统计仍可使用。');
    return null;
  } finally {
    prompts.clear();
  }
}
