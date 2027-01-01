import { createReadStream, existsSync, readdirSync, realpathSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { createZstdDecompress } from 'node:zlib';
import { createHash } from 'node:crypto';
import { pipeline } from 'node:stream/promises';
import { codexParts } from './activity.mjs';
import { includesUsage } from './report.mjs';
import { inputKind, marker } from './delivery.mjs';

function* walk(folder, seen, fail) {
  if (!existsSync(folder)) return;
  let entries;
  try {
    const key = realpathSync.native(folder);
    if (seen.has(key)) return;
    seen.add(key);
    entries = readdirSync(folder, { withFileTypes: true });
  } catch {
    fail();
    return;
  }
  for (const e of entries) {
    const name = join(folder, e.name);
    if (e.isDirectory()) yield* walk(name, seen, fail);
    // A relocated YYYY/MM/DD folder may be a junction to a different disk.
    if (e.isSymbolicLink() && /^(?:\d{4}|\d{2})$/.test(e.name)) {
      try {
        if (statSync(name).isDirectory()) yield* walk(name, seen, fail);
      } catch {
        fail();
      }
    }
    if (e.isFile() && /\.jsonl(?:\.zst|\.zstd)?$/.test(name)) yield name;
  }
}

const filter =
  /"type"\s*:\s*"(?:session_meta|turn_context|token_usage_record|token_count|user_message|turn_started|task_started|task_complete|turn_complete|turn_aborted|function_call|custom_tool_call|web_search_call|file_search_call|computer_call)"|"role"\s*:\s*"user"/;
const digest = (key) => createHash('sha256').update(key).digest('base64url').slice(0, 22);
const block = 512 * 1024;

// First inspect only the record header. Large tool outputs and images never need decoding.
async function readLog(path, visit) {
  const stages = [createReadStream(path, { highWaterMark: block })];
  if (!path.endsWith('.jsonl')) stages.push(createZstdDecompress({ chunkSize: block }));
  await pipeline(...stages, async (chunks) => {
    let rest = Buffer.alloc(0),
      skip = false;
    for await (const chunk of chunks) {
      let i = 0;
      while (i < chunk.length) {
        const end = chunk.indexOf(10, i);
        const part = chunk.subarray(i, end < 0 ? chunk.length : end);
        if (!skip) {
          const line = rest.length ? Buffer.concat([rest, part]) : part;
          const match = filter.test(line.toString('latin1', 0, 512));
          if (end < 0) {
            skip = (!match && line.length >= 512) || line.length > 4 * 1024 * 1024;
            rest = skip ? Buffer.alloc(0) : Buffer.from(line);
          } else {
            if (match) visit(line);
            if (rest.length) rest = Buffer.alloc(0);
          }
        }
        if (end < 0) break;
        skip = false;
        i = end + 1;
      }
    }
    if (rest.length && filter.test(rest.toString('latin1', 0, 512))) visit(rest);
  });
}

export function countText(counts, text, activity, time, session, turnId, client = 'codex', kind) {
  if (
    typeof text !== 'string' ||
    /^\s*(?:<|# AGENTS\.md|You are |Caveat:|This session is being continued)/i.test(text)
  )
    return;
  kind = kind || marker(text);
  if (kind) {
    activity?.job?.(kind, time, client, text);
    return;
  }
  function count() {
    for (const ch of text.replace(/\x60{3}[\s\S]*?\x60{3}/g, '').match(/\p{Script=Han}/gu) ?? [])
      counts[ch] = (counts[ch] || 0) + 1;
  }
  if (activity) activity.message(text, time, session, turnId, client, count);
  else count();
}

// Merge individual mirrors. A non-personal marker on either copy takes
// precedence over a generic user role, without discarding unrelated inputs.
function reconcile(events, items) {
  const mirrors = new Map();
  for (const item of items) {
    const key = item.text.trim();
    if (!mirrors.has(key)) mirrors.set(key, []);
    mirrors.get(key).push(item);
  }
  for (const event of events) {
    const same = mirrors.get(event.text.trim());
    const copy = same?.find(
      (item) =>
        !item.paired &&
        (event.turn && item.turn
          ? event.turn === item.turn
          : Math.abs(+new Date(item.time) - new Date(event.time)) <= 5000),
    );
    if (copy) {
      copy.paired = true;
      event.kind ||= copy.kind;
      event.turn ||= copy.turn;
    }
  }
  return [...events, ...items.filter((item) => !item.paired)];
}

export async function scanCodex(root, year, progress = () => {}, withText = true, yesterday, activity) {
  let errors = 0,
    mixedSnapshots = false,
    invalid = 0,
    done = 0,
    next = 0;
  const dirs = new Set();
  const files = ['sessions', 'archived_sessions'].flatMap((n) => [
    ...walk(join(root, n), dirs, () => errors++),
  ]);
  const ids = new Set(),
    chars = {},
    messages = new Set(),
    rows = new Map();
  const sessions = new Set(),
    snapshots = [];
  async function scan(path) {
    let model = '',
      subagent = false,
      sessionKind,
      plan = '',
      previous = 0,
      depth = 0,
      turnId = '',
      session = '';
    const records = [],
      legacy = [],
      texts = [],
      oldTexts = [];
    await readLog(path, (line) => {
      let entry;
      try {
        entry = JSON.parse(line.toString());
      } catch {
        invalid++;
        return;
      }
      const { type, timestamp, payload: p } = entry;
      if (!p) return;
      if (type === 'session_meta') {
        // A cluster of child threads can share session_id with its parent. The thread id stays unique.
        session = p.id || p.session_id || '';
        subagent = !!(p.parent_thread_id || p.source?.subagent || p.agent_role);
        sessionKind = inputKind(p);
        const level = p.source?.subagent?.thread_spawn?.depth;
        depth = Number.isSafeInteger(level) && level >= 0 && level < 100 ? level : subagent ? 1 : 0;
        return;
      }
      if (type === 'event_msg' && (p.type === 'task_started' || p.type === 'turn_started'))
        turnId = p.turn_id || '';
      if (type === 'turn_context' && p.turn_id) turnId = p.turn_id;
      if (type === 'event_msg' && ['task_complete', 'turn_complete', 'turn_aborted'].includes(p.type))
        turnId = '';
      activity?.event(type, p, timestamp, session, subagent, depth);
      if (withText && type === 'response_item') activity?.command?.(p, timestamp);
      if (type === 'turn_context') {
        model = p.model || '';
        return;
      }
      if (type === 'token_usage_record' && p.usage) {
        records.push([timestamp, p.model || model, p.usage.total_tokens, p.response_id, plan, p.usage]);
      } else if (type === 'event_msg' && p.type === 'token_count') {
        plan = p.rate_limits?.plan_type || plan;
        if (records.length && plan) records.at(-1)[4] = plan;
        const info = p.info,
          total = info?.total_token_usage?.total_tokens;
        if (total != null && total === previous) return;
        const amount = info?.last_token_usage?.total_tokens ?? (total > previous ? total - previous : 0);
        if (total != null) previous = total;
        const key = session && total != null ? ['snapshot', session, total, amount].join('/') : null;
        if (amount) legacy.push([timestamp, model, amount, key, plan, info?.last_token_usage]);
      } else if (
        withText &&
        !subagent &&
        type === 'response_item' &&
        p.role === 'user' &&
        Array.isArray(p.content)
      ) {
        const parts = p.content.filter(
          (c) => c?.type === 'input_text' && typeof c.text === 'string' && !/^\s*</.test(c.text),
        );
        const text = parts.map((c) => c.text).join('\n');
        if (text)
          texts.push({
            time: timestamp,
            text,
            turn: p.turn_id || turnId,
            kind: inputKind(p) || parts.map((c) => inputKind(c)).find(Boolean) || sessionKind,
          });
      } else if (
        withText &&
        !subagent &&
        type === 'event_msg' &&
        p.type === 'user_message' &&
        typeof p.message === 'string' &&
        p.message
      ) {
        oldTexts.push({
          time: timestamp,
          text: p.message,
          turn: p.turn_id || turnId,
          kind: inputKind(p) || sessionKind,
        });
      }
    });
    // Resumed rollouts can also mirror another file's final token_count.
    if (records.length) {
      if (session) sessions.add(session);
      if (legacy.some(([time]) => time < records[0][0] && includesUsage(new Date(time), year, yesterday)))
        mixedSnapshots = true;
      aggregate(records);
    } else if (legacy.length) snapshots.push({ session, legacy });
    for (const { time, text: t, turn: id, kind } of reconcile(oldTexts, texts)) {
      if (!t || new Date(time).getFullYear() !== year) continue;
      const key = digest(time + t);
      if (!messages.has(key)) countText(chars, t, activity, time, session, id, 'codex', kind);
      messages.add(key);
    }
  }
  function aggregate(records) {
    for (const [time, m, n, id, tier, usage] of records) {
      if (!Number.isSafeInteger(n) || n <= 0) continue;
      const date = new Date(time);
      if (!includesUsage(date, year, yesterday)) continue;
      const key = digest(id || [time, m, n].join('/'));
      if (ids.has(key)) continue;
      ids.add(key);
      const hour = new Date(date).setMinutes(0, 0, 0);
      const label = m || 'unknown';
      // Keep partial events from invalidating otherwise billable requests in this hour.
      const parts = codexParts(usage, n);
      const k = JSON.stringify([hour, label, tier, !!parts]);
      const row = rows.get(k) || { hour, model: label, plan: tier, total: 0, first: +date, last: +date };
      row.total += n;
      if (parts) {
        const out = (row.parts ??= { input: 0, output: 0, cached: 0, reasoning: 0, reasoningKnown: 0 });
        out.input += parts.input;
        out.output += parts.output;
        out.cached += parts.cached;
        if (parts.reasoning !== null) {
          out.reasoning += parts.reasoning;
          out.reasoningKnown += parts.output;
        }
      }
      row.first = Math.min(row.first, +date);
      row.last = Math.max(row.last, +date);
      rows.set(k, row);
    }
  }
  async function run() {
    while (next < files.length) {
      const path = files[next++];
      try {
        await scan(path);
      } catch (err) {
        errors++;
        if (errors < 4) progress('读取异常 ' + (err.code || err.name));
      }
      if (++done % 250 === 0 || done === files.length)
        progress('Codex ' + done + '/' + files.length + ' · ' + ids.size + ' 条用量');
    }
  }
  await Promise.all(Array.from({ length: 3 }, run));
  for (const { session, legacy } of snapshots) {
    if (!sessions.has(session)) aggregate(legacy);
    else if (legacy.some(([time]) => includesUsage(new Date(time), year, yesterday))) mixedSnapshots = true;
  }
  return {
    rows: [...rows.values()],
    chars,
    errors,
    invalid,
    mixedSnapshots,
    files: files.length,
    events: ids.size,
  };
}
