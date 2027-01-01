import { spawn } from 'node:child_process';
import { join } from 'node:path';
import { pipeline } from 'node:stream/promises';

// Each session fits the ModelCost scan window of 512 messages / 262144 characters.
const perSession = 512, perMessage = 512, maxMessages = 65536, maxUnits = 4 * 1024 * 1024;
const names = [
  'followup_questions', 'corrections', 'supplements', 'expansions', 'redos', 'continuations',
  'confirmations', 'narrowings', 'format_changes', 'verification_requests', 'shorten_requests',
  'detail_requests',
].map((name) => 'dialogue_' + name);
const count = (n) => Number.isSafeInteger(n) && n >= 0;
const record = (v, n) => v && typeof v === 'object' && !Array.isArray(v) && Object.keys(v).length === n;

function validate(result, sessions, multi, messages) {
  const { version, fields, multiSessions, followups, measured, counts } = result;
  if (
    !record(result, 8) || version !== 'task-features/1.3' || fields !== 600 ||
    result.sessions !== sessions || multiSessions !== multi || result.messages !== messages ||
    followups !== messages - sessions || !count(measured) || measured > followups ||
    !record(counts, names.length) || !names.every((name) => {
      const pair = counts[name];
      if (!Array.isArray(pair) || pair.length !== 2 || !pair.every(count)) return false;
      const [hits, threads] = pair;
      return hits <= measured && threads <= multi && threads <= hits && !!threads === !!hits;
    })
  ) throw new Error();
  return result;
}

async function run(threads, messages, collect) {
  const child = spawn(
    process.platform === 'win32' ? 'python' : 'python3',
    ['-B', '-I', '-S', '-X', 'utf8', join(import.meta.dirname, 'dialogue-stats.py'), ...(collect ? ['--profiles'] : [])],
    { windowsHide: true, stdio: ['pipe', 'pipe', 'ignore'] },
  );
  // A failed spawn can emit error/close without exit. Never keep Node alive on
  // that path just to wait out a timeout.
  const deadline = setTimeout(() => child.kill(), 45000).unref();
  const done = new Promise((resolve, reject) => {
    child.once('error', reject);
    child.once('close', (code) => (code === 0 ? resolve() : reject(new Error())));
  });
  let multi = 0, raw = '';
  function* lines() {
    for (const { rows } of threads.values()) {
      if (rows.length > 1) multi++;
      // No IDs, timestamps or original paths are needed on the wire.
      const line = JSON.stringify(rows.map(({ bytes }) => bytes.toString('utf8')));
      for (const { bytes } of rows) bytes.fill(0);
      rows.length = 0;
      yield line + '\n';
    }
  }
  child.stdout.setEncoding('utf8');
  child.stdout.on('data', (chunk) => {
    if (raw.length + chunk.length > 4096 + (collect ? 20 * threads.size : 0)) child.kill();
    else raw += chunk;
  });
  try {
    await Promise.all([done, pipeline(lines(), child.stdin)]);
  } finally {
    clearTimeout(deadline);
    if (child.exitCode === null && child.pid) child.kill();
  }
  const result = JSON.parse(raw);
  const profiles = result.profiles;
  if (collect) {
    if (!Array.isArray(profiles) || profiles.length !== threads.size ||
        !profiles.every(r => Array.isArray(r) && r.length === 4 && count(r[0]) && r[0] < perSession &&
          (r.slice(1).every(n => n === null) || (r[0] && r.slice(1).every(n => count(n) && n <= r[0]))))) throw new Error();
    delete result.profiles;
  }
  const safe = validate(result, threads.size, multi, messages);
  if (collect) {
    let i = 0;
    for (const [session, group] of threads) collect(session, profiles[i++], group.limited);
  }
  return safe;
}

// Feed only filtered, deduplicated Codex inputs from activity.direct(). A follow-up
// is any subsequent user message, including several sent within one model turn.
export function createDialogueStats() {
  const threads = new Map();
  let messages = 0, units = 0, omitted = 0, closed = false;
  function add(session, time, text) {
    if (closed || !session || !Number.isFinite(time) || typeof text !== 'string') return;
    const clean = text.trim();
    if (!clean) return;
    const thread = threads.get(session) ?? { rows: [], limited: false };
    const rows = thread.rows;
    const size = Math.min(clean.length, perMessage);
    const last = rows.length === perSession ? rows.at(-1) : null;
    if (
      (last && time >= last.time) || (!last && messages >= maxMessages) ||
      units + size - (last?.size ?? 0) > maxUnits
    ) {
      thread.limited = true;
      omitted++;
      return;
    }
    if (!rows.length) threads.set(session, thread);
    if (last) {
      thread.limited = true;
      rows.pop().bytes.fill(0);
      units -= last.size;
      omitted++;
    } else messages++;
    if (clean.length > size) thread.limited = true;
    units += size;
    // Deferred deliveries and merged logs can arrive out of order. Preserve input
    // order for equal timestamps and never pin an oversized source string in V8.
    let position = rows.length;
    while (position && rows[position - 1].time > time) position--;
    rows.splice(position, 0, { time, size, bytes: Buffer.from(clean.slice(0, size), 'utf8') });
  }

  async function finish(log = () => {}, collect) {
    if (closed || !threads.size) return null;
    closed = true;
    try {
      let limitedSessions = 0;
      for (const thread of threads.values()) if (thread.limited) limitedSessions++;
      const result = await run(threads, messages, collect);
      log(`ModelCost · ${result.measured} 条后续本人消息有可分析正文，已在本机汇总。`);
      return { ...result, limitedSessions, omitted };
    } catch {
      log('未能生成 ModelCost 后续对话统计。请检查 Python 3.11+ 环境。基础统计仍可使用。');
      return null;
    } finally {
      for (const { rows } of threads.values()) for (const { bytes } of rows) bytes.fill(0);
      threads.clear();
    }
  }
  return { add, finish };
}
