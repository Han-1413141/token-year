import { createReadStream, existsSync, readdirSync, realpathSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { createZstdDecompress } from 'node:zlib';
import { createHash } from 'node:crypto';
import { pipeline } from 'node:stream/promises';
import { codexParts } from './activity.mjs';
import { subscriptionPlan } from './plans.mjs';
import { createQuota } from './quota.mjs';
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

function logFiles(root, fail) {
  const dirs = new Set();
  return ['sessions', 'archived_sessions'].flatMap((n) => [...walk(join(root, n), dirs, fail)]);
}

async function scanFiles(files, scan, progress, suffix = () => '') {
  let errors = 0, done = 0, next = 0;
  async function run() {
    while (next < files.length) {
      try {
        await scan(next++);
      } catch (err) {
        errors++;
        if (errors < 4) progress('读取异常 ' + (err.code || err.name));
      }
      if (++done % 250 === 0 || done === files.length)
        progress('Codex ' + done + '/' + files.length + suffix());
    }
  }
  await Promise.all(Array.from({ length: 3 }, run));
  return errors;
}

const filter =
  /"type"\s*:\s*"(?:session_meta|turn_context|token_usage_record|token_count|user_message|turn_started|task_started|task_complete|turn_complete|turn_aborted|function_call(?:_output)?|custom_tool_call(?:_output)?|web_search_call|file_search_call|computer_call|local_shell_call|code_interpreter_call|exec_command_end|patch_apply_end|mcp_tool_call_end|tool_call_end|turn_retry|request_retry|response_retry|stream_retry|tool_retry)"|"role"\s*:\s*"user"/;
const digest = (key) => createHash('sha256').update(key).digest('base64url').slice(0, 22);
const messageHash = (text) => digest(text.trim().replace(/\r\n?/g, '\n'));
const block = 512 * 1024;
const lineLimit = 8 * 1024 * 1024;
const meterEvents = /"type"\s*:\s*"(?:token_usage_record|token_count)"/;

// Don't decode output text just to discover whether a tool result carried
// an explicit status. Scanner and deferred-message replay must visit identical lines.
const toolOutput = /"type"\s*:\s*"(?:function_call_output|custom_tool_call_output)"/;
const statusFields = ['"is_error"', '"isError"', '"status"', '"exit_code"', '"success"', '"Err"'];
// A nested type in metadata cannot rule out a later meter event.
const responseItem = /^\s*\{\s*(?:"timestamp"\s*:\s*"[^"\\]*"\s*,\s*)?"type"\s*:\s*"response_item"/;

async function readLog(path, visit, { events = filter, oversized = () => {} } = {}) {
  const stages = [createReadStream(path, { highWaterMark: block })];
  if (!path.endsWith('.jsonl')) stages.push(createZstdDecompress({ chunkSize: block }));
  await pipeline(...stages, async (chunks) => {
    let parts = [], size = 0, skip = false;
    function emit(line) {
      const header = line.toString('latin1', 0, 512);
      if (events.test(header)) {
        if (!toolOutput.test(header) || statusFields.some(key => line.includes(key))) return visit(line);
      } else if (line.length <= 512) return;
      // A meter type can follow long metadata. Validate the whole JSON record
      // and its actual type before counting anything found by the fallback.
      if (!responseItem.test(header) && (line.includes('"token_usage_record"') || line.includes('"token_count"')))
        visit(line, true);
    }
    for await (const chunk of chunks) {
      let i = 0;
      while (i < chunk.length) {
        const end = chunk.indexOf(10, i);
        const part = chunk.subarray(i, end < 0 ? chunk.length : end);
        if (!skip) {
          if (size + part.length > lineLimit) {
            oversized();
            skip = true;
            parts = [];
          } else if (end >= 0) emit(size ? Buffer.concat([...parts, part]) : part);
          else {
            if (!size && part.length >= 512) {
              const header = part.toString('latin1', 0, 512);
              skip = responseItem.test(header) && !events.test(header);
            }
            if (!skip) parts.push(part);
            size += part.length;
          }
        }
        if (end < 0) break;
        if (size) parts = [];
        size = 0;
        skip = false;
        i = end + 1;
      }
    }
    if (parts.length) emit(Buffer.concat(parts));
  });
}

// Replay only the structured meter events, without collecting usage, prompts
// or tool data. Regular annual scans collect the same snapshots in one pass.
export async function scanCodexQuota(root, year, progress = () => {}) {
  let errors = 0, invalid = 0;
  const files = logFiles(root, () => errors++);
  const quota = createQuota(year);
  errors += await scanFiles(files, file => readLog(files[file], line => {
    if (!line.includes('"rate_limits"')) return;
    let entry;
    try {
      entry = JSON.parse(line.toString());
    } catch {
      invalid++;
      return;
    }
    quota.add(entry);
  }, { events: meterEvents, oversized: () => invalid++ }), progress);
  return { quota: quota.finish(), files: files.length, errors, invalid };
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

function userInput(type, p) {
  if (type === 'event_msg' && p.type === 'user_message' && typeof p.message === 'string')
    return { text: p.message, kind: inputKind(p) };
  if (type !== 'response_item' || p.role !== 'user' || !Array.isArray(p.content)) return;
  const parts = p.content.filter(
    (c) => c?.type === 'input_text' && typeof c.text === 'string' && !/^\s*</.test(c.text),
  );
  return {
    text: parts.map((c) => c.text).join('\n'),
    kind: inputKind(p) || parts.map((c) => inputKind(c)).find(Boolean),
  };
}

// Merge identical copies before pairing event_msg and response_item one-to-one.
// A specific non-personal source always wins over an unmarked user role.
const sources = [undefined, 'ignore', 'relay', 'schedule'];
const strongerSource = (a, b) => sources.indexOf(b) > sources.indexOf(a) ? b : a;
function mergeSource(target, copy) {
  target.kind = strongerSource(target.kind, copy.kind);
  target.turn ||= copy.turn;
}

function reconcile(group) {
  group.sort((a, b) => a.at - b.at || a.file - b.file || a.line - b.line);
  const events = [], items = [];
  for (const msg of group) {
    const list = msg.event ? events : items;
    const last = list.at(-1);
    if (last?.at === msg.at && (!last.turn || !msg.turn || last.turn === msg.turn)) mergeSource(last, msg);
    else list.push(msg);
  }
  // Prefer the same timestamp to a nearby repeat of a short question.
  for (const exact of [true, false]) {
    for (const event of events) {
      if (event.paired) continue;
      const copy = items.find(
        (item) =>
          !item.paired &&
          (!exact || item.at === event.at) &&
          (event.session || item.file === event.file || item.at === event.at) &&
          (event.turn && item.turn ? event.turn === item.turn : Math.abs(item.at - event.at) <= 5000),
      );
      if (!copy) continue;
      copy.paired = event.paired = true;
      mergeSource(event, copy);
    }
  }
  return [...events, ...items.filter((item) => !item.paired)];
}

// A refresh is never evidence about a past response. Prefer a direct label,
// then a matching usage snapshot, then a recent preceding quota announcement.
function addPlan(record, label, rank) {
  if (!label || rank < record.rank) return;
  record.plan = rank === record.rank && record.plan !== label ? '' : label;
  record.rank = rank;
}

// Reopening a thread can repeat its last cumulative count with a different
// model or subscription. Only copies at the original time describe that usage.
function* firstSnapshots(snapshots) {
  const seen = new Map();
  for (const row of snapshots.sort((a, b) => a.at - b.at)) {
    if (row.id) {
      if (seen.has(row.id) && seen.get(row.id) !== row.at) continue;
      seen.set(row.id, row.at);
    }
    if (!row.outside) yield row;
  }
}

function matchPlans(records, snapshots) {
  if (!records.size) return;
  const sorted = [...records].sort((a, b) => a.at - b.at);
  let start = 0;
  for (const snapshot of snapshots) {
    if (!snapshot.plan) continue;
    while (sorted[start]?.at < snapshot.at - 5000) start++;
    let match;
    for (let i = start; sorted[i]?.at <= snapshot.at + 5000; i++) {
      const row = sorted[i];
      if (row.n !== snapshot.n || (row.turn && snapshot.turn && row.turn !== snapshot.turn)) continue;
      if (match) {
        match = null;
        break;
      }
      match = row;
    }
    if (match) addPlan(match, snapshot.plan, snapshot.rank === 1 ? 1 : 2);
  }
}

export async function scanCodex(root, year, progress = () => {}, withText = true, yesterday, activity, taskUsage) {
  let errors = 0,
    mixedSnapshots = false,
    invalid = 0;
  const files = logFiles(root, () => errors++);
  const meter = createQuota(year);
  const ids = new Map(),
    chars = {},
    messages = new Map(),
    rows = new Map();
  const threads = new Map();
  const priorResponses = taskUsage && new Set();
  const yearStart = +new Date(year, 0, 1);
  const turnKinds = new Map();
  const turnKey = (session, file, turn) => JSON.stringify([session || file, turn]);
  // Bound the temporary prompt cache. Re-read only files with uncached inputs,
  // without writing text to disk or re-running activity and usage collection.
  let remaining = 16 * 1024 * 1024;
  async function scan(file) {
    const path = files[file];
    let model = '',
      subagent = false,
      owner = null,
      sessionKind,
      turnKind,
      awaitingContext = false,
      quota,
      lineNumber = 0,
      previous = 0,
      depth = 0,
      turnId = '',
      session = '';
    const records = [],
      legacy = [],
      texts = [];
    function takeQuota(record) {
      if (!quota) return;
      const gap = record.at - quota.at;
      if (gap >= 0 && gap <= 5000 && quota.turn === record.turn) addPlan(record, quota.plan, 1);
      quota = undefined;
    }
    await readLog(path, (line, meterOnly) => {
      lineNumber++;
      let entry;
      try {
        entry = JSON.parse(line.toString());
      } catch {
        invalid++;
        return;
      }
      const { type, timestamp, payload: p } = entry;
      if (!p) return;
      if (meterOnly && type !== 'token_usage_record' && !(type === 'event_msg' && p.type === 'token_count')) return;
      if (p.rate_limits) meter.add(entry);
      if (type === 'session_meta') {
        // A cluster of child threads can share session_id with its parent. The thread id stays unique.
        session = p.id || p.session_id || '';
        turnId = '';
        turnKind = undefined;
        awaitingContext = false;
        subagent = !!(p.parent_thread_id || p.source?.subagent || p.agent_role);
        sessionKind = inputKind(p);
        owner = taskUsage && !subagent && !sessionKind && typeof session === 'string' && session.trim()
          ? session : null;
        const level = p.source?.subagent?.thread_spawn?.depth;
        depth = Number.isSafeInteger(level) && level >= 0 && level < 100 ? level : subagent ? 1 : 0;
        return;
      }
      const start = type === 'event_msg' && (p.type === 'task_started' || p.type === 'turn_started');
      if (start || type === 'turn_context') {
        // An anonymous start can gain its turn ID from the following context.
        if (start || (turnId ? p.turn_id && p.turn_id !== turnId : !awaitingContext)) turnKind = undefined;
        turnId = p.turn_id || (start ? '' : turnId);
        awaitingContext = start;
        if (withText && !subagent) {
          turnKind = strongerSource(turnKind, inputKind(p));
          if (turnId && turnKind) {
            const key = turnKey(session, file, turnId);
            turnKinds.set(key, strongerSource(turnKinds.get(key), turnKind));
          }
        }
      }
      if (type === 'event_msg' && ['task_complete', 'turn_complete', 'turn_aborted'].includes(p.type)) {
        turnId = '';
        turnKind = undefined;
        awaitingContext = false;
      }
      activity?.event(type, p, timestamp, session, subagent, depth, turnId);
      if (withText && type === 'response_item') activity?.command?.(p, timestamp);
      if (type === 'turn_context') {
        model = p.model || '';
        return;
      }
      const turn = p.turn_id || turnId;
      if (type === 'token_usage_record' && p.usage) {
        const at = +new Date(timestamp);
        const record = {
          at,
          owner,
          model: p.model || model,
          n: p.usage.total_tokens,
          id: p.response_id,
          turn,
          usage: p.usage,
          rank: 0,
          plan: '',
        };
        addPlan(record, subscriptionPlan(p, p.usage), 3);
        takeQuota(record);
        records.push(record);
      } else if (type === 'event_msg' && p.type === 'token_count') {
        const info = p.info,
          total = info?.total_token_usage?.total_tokens;
        const at = +new Date(timestamp);
        const plan = subscriptionPlan(p, info?.last_token_usage);
        if (!info || (total != null && total === previous)) {
          quota = plan ? { at, plan, turn } : undefined;
          return;
        }
        const n = info?.last_token_usage?.total_tokens ?? (total > previous ? total - previous : 0);
        if (total != null) previous = total;
        const id = session && total != null ? ['snapshot', session, total, n].join('/') : null;
        if (n) {
          const snapshot = { at, model, n, id, turn, owner, plan, rank: plan ? 3 : 0, usage: info.last_token_usage };
          takeQuota(snapshot);
          legacy.push(snapshot);
        }
      } else if (withText && !subagent) {
        const input = userInput(type, p);
        if (!input?.text || new Date(timestamp).getFullYear() !== year) return;
        const hash = messageHash(input.text);
        const text = input.text.length <= remaining ? input.text : undefined;
        if (text) remaining -= text.length;
        texts.push({
          file,
          line: lineNumber,
          hash,
          text,
          at: +new Date(timestamp),
          time: timestamp,
          session,
          turn,
          event: type === 'event_msg',
          kind: strongerSource(input.kind || sessionKind, turn === turnId ? turnKind : undefined),
        });
      }
    }, { oversized: () => invalid++ });
    for (const msg of texts) {
      const key = msg.session + '/' + msg.hash;
      if (!messages.has(key)) messages.set(key, []);
      messages.get(key).push(msg);
    }
    if (!records.length && !legacy.length) return;
    const key = session || path;
    if (!threads.has(key)) threads.set(key, { records: new Set(), snapshots: [], modern: false });
    const thread = threads.get(key);
    if (records.length) thread.modern = true;
    for (const record of records) {
      const saved = remember(record);
      if (saved) thread.records.add(saved);
    }
    for (const snapshot of legacy) {
      if (!includesUsage(new Date(snapshot.at), year, yesterday)) {
        // A restored thread can replay last December's cumulative value in January.
        // Keep only its identity and time, never its usage or subscription.
        if (snapshot.id && snapshot.at < new Date(year, 0, 1).getTime())
          thread.snapshots.push({ id: snapshot.id, at: snapshot.at, outside: true });
        continue;
      }
      if (!records.length || snapshot.at < records[0].at) thread.mixed = true;
      if (!records.length) thread.snapshots.push(snapshot);
      else if (snapshot.id || snapshot.plan) {
        const { at, id, turn, n, plan, rank } = snapshot;
        thread.snapshots.push({ at, id, turn, n, plan, rank });
      }
    }
  }

  function remember(record) {
    const { at, model, n, id, usage } = record;
    if (priorResponses && id && at < yearStart) priorResponses.add(digest(id));
    if (!Number.isSafeInteger(n) || n <= 0 || !includesUsage(new Date(at), year, yesterday)) return;
    const key = digest(id || [at, model, n].join('/'));
    const parts = codexParts(usage, n);
    const prior = ids.get(key);
    if (prior) {
      // Archives and forked threads may repeat a response. Never choose a
      // task owner by file arrival order or by a matching parent session_id.
      if (taskUsage) {
        if (prior.owner !== record.owner || prior.n !== n) prior.owner = null;
        if (at < (prior.firstAt ?? prior.at)) prior.firstAt = at;
      }
      // A contradictory archive must not decide model, price or plan by I/O order.
      prior.at = Math.min(at, prior.at);
      if (prior.n !== n) {
        prior.n = Math.min(prior.n, n);
        prior.conflictingTotal = true;
        prior.model = prior.plan = '';
        prior.parts = null;
        prior.rank = Infinity;
      }
      if (prior.conflictingTotal) return prior;
      addPlan(prior, record.plan, record.rank);
      if (prior.model && model && prior.model !== model) {
        if (typeof prior.model !== 'string' || typeof model !== 'string' ||
            prior.model.toLowerCase() !== model.toLowerCase()) prior.conflictingModel = true;
        else prior.model = model.toLowerCase();
      }
      if (prior.parts && parts && ['input','output','cached'].some(k => prior.parts[k] !== parts[k]))
        prior.conflictingParts = true;
      if (prior.conflictingParts) prior.parts = null;
      else if (!prior.parts || (prior.parts.reasoning === null && parts?.reasoning != null)) prior.parts = parts;
      prior.model = prior.conflictingModel ? '' : prior.model || model;
      return prior;
    }
    const saved = { at, model, n, parts, turn: record.turn, rank: record.rank, plan: record.plan };
    if (taskUsage) saved.owner = record.owner;
    ids.set(key, saved);
    return saved;
  }

  function aggregate() {
    for (const [key, event] of ids) {
      const { at, model: m, n, plan: tier, parts } = event;
      if (event.owner && !priorResponses.has(key))
        taskUsage.add(event.owner, { at: event.firstAt ?? at, model: m, n, parts });
      const hour = new Date(at).setMinutes(0, 0, 0);
      const label = m || 'unknown';
      // Keep partial events from invalidating otherwise billable requests in this hour.
      const k = JSON.stringify([hour, label, tier, !!parts]);
      const row = rows.get(k) || { hour, model: label, plan: tier, total: 0, first: at, last: at };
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
      row.first = Math.min(row.first, at);
      row.last = Math.max(row.last, at);
      rows.set(k, row);
    }
  }
  errors += await scanFiles(files, scan, progress, () => ' · ' + ids.size + ' 条用量');
  for (const thread of threads.values()) {
    const snapshots = firstSnapshots(thread.snapshots);
    if (thread.modern) {
      if (thread.mixed) mixedSnapshots = true;
      if (thread.snapshots.length) matchPlans(thread.records, snapshots);
    } else {
      for (const snapshot of snapshots) remember(snapshot);
    }
  }
  threads.clear();
  aggregate();
  const events = ids.size;
  ids.clear();

  function count(msg, text) {
    // A turn's metadata may arrive after its input or in a separate archive.
    const kind = msg.turn && turnKinds.size ? turnKinds.get(turnKey(msg.session, msg.file, msg.turn)) : undefined;
    countText(chars, text, activity, msg.time, msg.session, msg.turn, 'codex', strongerSource(msg.kind, kind));
  }
  const uncached = new Map();
  for (const group of messages.values()) {
    for (const msg of reconcile(group)) {
      if (msg.text) count(msg, msg.text);
      else {
        if (!uncached.has(msg.file)) uncached.set(msg.file, new Map());
        uncached.get(msg.file).set(msg.line, msg);
      }
    }
  }
  messages.clear();
  for (const [file, pending] of uncached) {
    let index = 0;
    try {
      await readLog(files[file], (line) => {
        const msg = pending.get(++index);
        if (!msg) return;
        const entry = JSON.parse(line.toString());
        const text = userInput(entry.type, entry.payload)?.text;
        if (!text || messageHash(text) !== msg.hash) return;
        count(msg, text);
        pending.delete(index);
      });
      if (pending.size) errors++;
    } catch {
      errors++;
    }
  }
  return {
    rows: [...rows.values()],
    quota: meter.finish(),
    chars,
    errors,
    invalid,
    mixedSnapshots,
    files: files.length,
    events,
  };
}
