import { createReadStream, readdirSync } from 'node:fs';
import { basename, join } from 'node:path';
import { createInterface } from 'node:readline';
import { createHash } from 'node:crypto';
import { DatabaseSync } from 'node:sqlite';
import { countText } from './codex.mjs';
import { inputKind } from './delivery.mjs';
import { dayKey, includesUsage } from './report.mjs';
import { subscriptionPlan } from './plans.mjs';

function* logs(dir, client, result) {
  let files;
  try {
    files = readdirSync(dir, { withFileTypes: true });
  } catch (err) {
    if (err.code !== 'ENOENT') result.errors++;
    return;
  }
  for (const file of files) {
    const path = join(dir, file.name);
    if (file.isDirectory() && file.name !== 'subagents') yield* logs(path, client, result);
    if (file.isFile() && file.name.endsWith('.jsonl') && (client !== 'sclaw' || basename(dir) === 'sessions'))
      yield path;
  }
}

function cleanPart(text, client) {
  if (typeof text !== 'string') return;
  // WorkBuddy wraps the current request and may also replay entire past turns.
  if (/^\s*<(?:cb_summary|conversation_history_summary|task-notification|previous_)/i.test(text)) return;
  text = text
    .replace(
      /<(system-reminder|additional_data|previous_user_message|previous_tool_call|previous_assistant_message|environment_details|memory_and_skills_reminder)\b[^>]*>[\s\S]*?<\/\1>/gi,
      '',
    )
    .trim();
  if (client === 'workbuddy') {
    const query = text.match(/<user_query>([\s\S]*?)<\/user_query>/i);
    if (query) text = query[1].trim();
  }
  if (
    /^(?:[!\/]|\[Request interrupted|HEARTBEAT|System:|Conversation info \(|Sender \(|Read HEARTBEAT\.md)/i.test(
      text,
    )
  )
    return;
  return text;
}

function userText(chars, parts, client, activity, time, thread, kind) {
  const text = parts
    .map((p) => cleanPart(p, client))
    .filter((t) => t && !/^\s*</.test(t))
    .join('\n');
  if (text) countText(chars, text, activity, time, thread, null, client, kind);
}

function scanDatabase(home, client, year, result) {
  const file = join(home, '.local', 'share', client, client + '.db');
  let db;
  try {
    db = new DatabaseSync(file, { readOnly: true });
    const assistantUsage = db.prepare(`
      SELECT time_created, data FROM message
      WHERE time_created >= ? AND time_created < ?
        AND (data LIKE '%subscription%' OR data LIKE '%planType%' OR data LIKE '%plan_type%')
        AND json_extract(data,'$.role') = 'assistant'
    `);
    for (const row of assistantUsage.iterate(+new Date(year, 0, 1), +new Date(year + 1, 0, 1))) {
      const m = JSON.parse(row.data);
      const u = m.tokens;
      if (!u) continue;
      const tier = subscriptionPlan(m, u);
      const total = (u.input ?? 0) + (u.output ?? 0) + (u.reasoning ?? 0) + (u.cache?.read ?? 0) + (u.cache?.write ?? 0);
      observePlan(result, client === 'mimocode' ? 'micode' : client, new Date(row.time_created), m.modelID, tier, total);
    }
    if (!result.withText) return;
    const query = db.prepare(`
      SELECT m.id AS messageId, m.session_id AS thread, m.time_created AS stamp, json_extract(p.data,'$.text') AS body,
        m.data AS metadata, p.data AS part
      FROM part p JOIN message m ON p.message_id = m.id
      JOIN session s ON m.session_id = s.id
      WHERE m.time_created >= ? AND m.time_created < ? AND s.parent_id IS NULL
        AND json_extract(m.data,'$.role') = 'user'
        AND json_extract(p.data,'$.type') = 'text'
        AND NOT coalesce(json_extract(p.data,'$.synthetic'), 0)
        AND NOT coalesce(json_extract(p.data,'$.ignored'), 0)
      ORDER BY m.id
    `);
    let parts = [],
      previousId,
      previousThread,
      previousKind,
      previousTime;
    for (const { messageId, thread, stamp, body, metadata, part } of query.iterate(
      +new Date(year, 0, 1),
      +new Date(year + 1, 0, 1),
    )) {
      const kind = inputKind(JSON.parse(metadata), JSON.parse(part));
      if (kind === 'ignore') continue;
      if (messageId !== previousId && parts.length) {
        userText(result.chars, parts, client, result.activity, previousTime, previousThread, previousKind);
        parts = [];
      }
      if (messageId !== previousId) previousKind = kind;
      else previousKind ||= kind;
      previousTime = stamp;
      previousThread = thread;
      previousId = messageId;
      parts.push(body);
    }
    if (parts.length)
      userText(result.chars, parts, client, result.activity, previousTime, previousThread, previousKind);
  } finally {
    db?.close();
  }
}

function observePlan(result, client, time, model, tier, total) {
  if (tier && typeof model === 'string' && model && Number.isSafeInteger(total) && total > 0)
    result.planUsage.push({ date: dayKey(time), stamp: +time, client, model, tier, total });
}

function collect(client, e, year, seen, result, file) {
  const time = new Date(e?.timestamp);
  const thisYear = time.getFullYear() === year;
  if (!thisYear && (client !== 'sclaw' || !includesUsage(time, year, result.yesterday))) return;
  const m = client === 'workbuddy' ? e : e.message;
  if (client !== 'sclaw' && m?.role === 'assistant') {
    const wb = client === 'workbuddy';
    if (e.type !== (wb ? 'message' : 'assistant')) return;
    const provider = wb ? e.providerData : undefined;
    const u = wb ? provider?.usage : m.usage;
    const tier = subscriptionPlan(e, m, provider, u, provider?.rawUsage);
    if (!tier || !u) return;
    const id = wb ? e.id : m.id || e.uuid;
    if (!id || seen.has('plan:' + id)) return;
    seen.add('plan:' + id);
    const total = wb ? u.totalTokens
      : (u.input_tokens ?? 0) + (u.output_tokens ?? 0)
        + (u.cache_read_input_tokens ?? 0) + (u.cache_creation_input_tokens ?? 0);
    observePlan(result, client, time, wb ? provider.model : m.model, tier, total);
    return;
  }
  if (!m || e.type !== (client === 'claude' ? 'user' : 'message')) return;
  const id = e.uuid || e.id || createHash('sha256').update(JSON.stringify(e)).digest('hex');
  if (seen.has(id)) return;
  seen.add(id);
  if (client === 'sclaw' && m.role === 'assistant' && m.usage) {
    const u = m.usage;
    const tokens = {
      input: u.input ?? 0, output: u.output ?? 0,
      cacheRead: u.cacheRead ?? 0, cacheWrite: u.cacheWrite ?? 0,
    };
    const sum = Object.values(tokens).reduce((n, value) => n + value, 0);
    const total = u.totalTokens ?? sum;
    const tier = subscriptionPlan(u, m, e);
    if (!Number.isSafeInteger(total) || total < 0) result.errors++;
    else if (total)
      result.rows.push({
        hour: time.getTime() - time.getMinutes() * 60000 - time.getSeconds() * 1000 - time.getMilliseconds(),
        first: +time, last: +time,
        model: m.model || 'unknown',
        ...(tier ? { subscriptionPlan: tier } : {}),
        total,
        // Keep a trustworthy total even when the components don't reconcile.
        ...(sum === total && Object.values(tokens).every((v) => Number.isSafeInteger(v) && v >= 0)
          ? { tokens } : {}),
        client,
      });
    return;
  }
  if (!thisYear || !result.withText || m.role !== 'user' || e.toolUseResult || e.isCompactSummary) return;
  const origin = inputKind(e, m, e.providerData, e._meta, e.__codebuddyLocal);
  if (origin === 'ignore') return;
  const thread = e.sessionId || e.session_id || (client === 'sclaw' ? file : null);
  if (typeof m.content === 'string')
    userText(result.chars, [m.content], client, result.activity, e.timestamp, thread, origin);
  if (Array.isArray(m.content)) {
    const kind = client === 'workbuddy' ? 'input_text' : 'text';
    userText(
      result.chars,
      m.content.filter((p) => p?.type === kind && !inputKind(p)).map((p) => p.text),
      client,
      result.activity,
      e.timestamp,
      thread,
      origin,
    );
  }
}

export async function scanExtra(home, year, withText = true, yesterday, activity) {
  const result = { chars: {}, rows: [], planUsage: [], errors: 0, withText, yesterday, activity };
  year = Number(year);
  for (const [client, dir] of [
    ['claude', '.claude/projects'],
    ['workbuddy', '.workbuddy/projects'],
    ['sclaw', '.sclaw/agent'],
  ]) {
    const seen = new Set();
    for (const file of logs(join(home, dir), client, result)) {
      const stream = createReadStream(file);
      try {
        for await (const line of createInterface({ input: stream, crlfDelay: Infinity })) {
          if (!line.trim()) continue;
          if (!withText && client !== 'sclaw' && !/subscription|plan_type|planType/i.test(line)) continue;
          try {
            collect(client, JSON.parse(line), year, seen, result, file);
          } catch {
            result.errors++;
          }
        }
      } catch {
        result.errors++;
      } finally {
        stream.destroy();
      }
    }
  }
  for (const client of ['opencode', 'mimocode']) {
    try {
      scanDatabase(home, client, year, result);
    } catch (err) {
      if (err.errcode !== 14) result.errors++;
    }
  }
  return { chars: result.chars, rows: result.rows, errors: result.errors,
    ...(result.planUsage.length ? { planUsage: result.planUsage } : {}) };
}
