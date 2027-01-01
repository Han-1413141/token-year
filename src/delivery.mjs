// A receiving client can label a tool submission as "user". Match it to the
// originating tool call locally. A transport ID alone is not evidence either way.
const windowMs = 10 * 60 * 1000;
const normalize = (s) =>
  s
    .toLowerCase()
    .replace(/\\[nrt]/g, '')
    .replace(/[^\p{L}\p{N}]/gu, '');
const routes = [
  [
    'dsh',
    /\bdsh_rpc\b|\b(?:from|import)\s+supervise\b|\bsupervise\.py\b|\bdsh(?:\.exe)?\s+(?:rpc|send|prompt|-p)\b/i,
  ],
  ['workbuddy', /\bworkbuddy(?:\.exe)?\s+(?:send|prompt|-p|--print)\b/i],
  ['claude', /\bclaude(?:\.exe)?\s+(?:-p|--print)\b/i],
  ['opencode', /\bopencode(?:\.exe)?\s+run\b/i],
];

function shortArguments(args) {
  const literals = new Set();
  const fields =
    /(?:\b(?:body|message|prompt|text|input|content)["']?\s*[:=]|--print|-p|(?:send|prompt)\s*\(|\bcall\s*\(\s*["'](?:send|prompt|message|user\/message)["']\s*,|\b(?:dsh|workbuddy|opencode)(?:\.exe)?\s+(?:send|prompt|run)\s+)\s*(["']{1,3})([^\r\n'"]{1,48})\1/gi;
  for (const m of args.matchAll(fields)) literals.add(m[2].trim());
  return literals;
}

export function deliveryIndex() {
  const buckets = new Map(),
    seen = new Set(),
    pending = [];
  function remember(p, stamp) {
    if (p.type !== 'function_call' && p.type !== 'custom_tool_call') return;
    const raw = p.arguments || p.input;
    if (typeof raw !== 'string' || stamp == null) return;
    const time = +new Date(stamp);
    if (!Number.isFinite(time)) return;
    const destinations = routes.filter(([, pattern]) => pattern.test(raw)).map(([client]) => client);
    const named =
      /(?:^|[._/])(dsh|workbuddy|claude|opencode|mimocode|sclaw)[._/]+(?:send(?:_message)?|prompt|run)$/i.exec(
        p.name || '',
      );
    if (named) destinations.push(named[1].toLowerCase());
    if (!destinations.length) return;
    if (
      !named &&
      destinations.includes('dsh') &&
      !/\b(?:send|prompt|user\/message)\b|(?:send|submit|prompt)_message/i.test(raw)
    )
      return;
    if (p.call_id && seen.has(p.call_id)) return;
    if (p.call_id) seen.add(p.call_id);
    const args = raw.replace(/\\"/g, '"');
    const target =
      /(?:\b(?:target_session_id|session_id|sessionId|thread_id|threadId)["']?\s*[:=]\s*["']|--session(?:-id)?\s+["']?)([\w.-]{1,128})/.exec(
        args,
      )?.[1];
    const key = Math.floor(time / windowMs);
    if (!buckets.has(key)) buckets.set(key, []);
    // A single script can hand off distinct tasks to multiple recipients.
    buckets
      .get(key)
      .push({
        time,
        destinations,
        target,
        body: normalize(raw),
        literals: shortArguments(args),
        used: new Set(),
      });
  }

  function defer(text, stamp, client, thread, resolve) {
    if (client === 'codex' || stamp == null) return false;
    const time = +new Date(stamp);
    if (!Number.isFinite(time)) return false;
    const key = Math.floor(time / windowMs);
    if (!buckets.has(key) && !buckets.has(key - 1)) return false;
    const probe = normalize(text);
    const matches = [];
    for (const bucket of [key, key - 1]) {
      for (const call of buckets.get(bucket) || []) {
        if (!call.destinations.includes(client) || time < call.time || time - call.time > windowMs) continue;
        if (call.target && thread && call.target !== String(thread)) continue;
        if (probe.length >= 16 ? call.body.includes(probe) : call.literals.has(text.trim()))
          matches.push(call);
      }
    }
    if (!matches.length) return false;
    const signature = client + '|' + (probe.length >= 16 ? probe : text.trim());
    pending.push({ time, matches, signature, resolve });
    return true;
  }

  // Logs are traversed by directory, not by time. Pair each dispatch with one
  // receipt only; a later identical human reply must still count as personal.
  function finish() {
    for (const row of pending.sort((a, b) => a.time - b.time)) {
      const call = row.matches
        .sort((a, b) => Number(!!b.target) - Number(!!a.target) || a.time - b.time)
        .find((c) => !c.used.has(row.signature));
      if (call) call.used.add(row.signature);
      row.resolve(!!call);
    }
    pending.length = 0;
    buckets.clear();
    seen.clear();
  }
  return { remember, defer, finish };
}

// Missing metadata isn't a reason to fabricate a sender. Only explicit
// scheduling or delivery markers are eligible for the separate work chapter.
export function inputKind(...records) {
  let kind;
  for (const record of records) {
    if (!record) continue;
    const src = record.source;
    if (
      record.isSynthetic ||
      record.synthetic ||
      record.isSubAgent ||
      record.isMeta ||
      src?.subagent ||
      record.isSidechain ||
      record.isCompactInternal ||
      record.isSummary ||
      record.backgroundTaskNotification
    )
      return 'ignore';
    const flags = [
      src,
      src?.kind,
      src?.type,
      src?.origin,
      record.origin,
      record.kind,
      record.thread_source,
    ].filter((v) => typeof v === 'string');
    if (
      record.automation_id ||
      record.automationId ||
      flags.some((v) => /^(?:scheduled?(?:[-_ ]task)?|automation|cron)$/i.test(v))
    )
      kind = 'schedule';
    else if (
      record.forwardedBy ||
      record.forwarded_by ||
      src?.forwardedBy ||
      src?.forwarded_by ||
      flags.some((v) => /^(?:relay(?:ed)?|forwarded|agent[-_ ]message)$/i.test(v))
    )
      kind ??= 'relay';
    else if (
      record.isHeadless ||
      record.automated ||
      record.isAutomated ||
      src?.agentId ||
      src?.agent_id ||
      flags.some((v) => /^(?:exec|subagent|agent|headless|system|background|tool|runtime-context)$/i.test(v))
    )
      kind ??= 'ignore';
  }
  return kind;
}

export function marker(text) {
  if (/^\s*(?:Automation(?: ID| memory)?:|\[(?:cron|scheduled[\s_-]task):)/i.test(text)) return 'schedule';
  if (/^\s*\[(?:forwarded|agent[-_ ]message)\b/i.test(text)) return 'relay';
  if (/^\s*(?:HEARTBEAT\b|Read HEARTBEAT\b|\[?headless\b|\[automated\b)/i.test(text)) return 'ignore';
}
