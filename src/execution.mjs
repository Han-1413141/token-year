import { publicModels as labels } from './public-models.mjs';
const tools = new Set(['function_call', 'custom_tool_call', 'web_search_call', 'file_search_call',
  'computer_call', 'local_shell_call', 'code_interpreter_call']);
const outputs = new Set(['function_call_output', 'custom_tool_call_output']);
const endings = new Set(['exec_command_end', 'patch_apply_end', 'mcp_tool_call_end', 'tool_call_end']);
const retries = new Set(['turn_retry', 'request_retry', 'response_retry', 'stream_retry', 'tool_retry']);
const id = v => typeof v === 'string' && v.length <= 512 && v.trim() ? v : null;
const natural = n => Number.isSafeInteger(n) && n >= 0;

// Large scans contain many calls per turn. Store one number per ID, never a payload.
// Higher bits hold the local turn index. The low byte records evidence and link quality.
const EXPLICIT = 1, AMBIGUOUS = 2, CALLED = 4, OK = 8, FAILED = 16;
const owner = packed => Math.floor(packed / 256);
function link(previous, index, direct) {
  if (!index) return previous;
  const old = owner(previous);
  const evidence = previous & 252;
  if (direct && !(previous & EXPLICIT)) return index * 256 + evidence + EXPLICIT;
  if (!direct && previous & EXPLICIT) return previous;
  if (previous & AMBIGUOUS || old && old !== index) return evidence + AMBIGUOUS + (direct ? EXPLICIT : 0);
  return index * 256 + (previous & 255);
}

function toolState(p, result) {
  // A generated function call can be 'completed' before its execution starts.
  if (Number.isSafeInteger(p.exit_code)) return p.exit_code === 0 ? OK : FAILED;
  const error = p.is_error ?? p.isError ?? p.result?.isError ?? p.result?.is_error ??
    p.result?.Ok?.isError ?? p.result?.Ok?.is_error;
  if (p.success === false || error === true || p.result?.Err != null ||
      p.status === 'failed' || p.status === 'error') return FAILED;
  if (p.success === true || error === false || p.status === 'success' ||
      (p.status === 'completed' && (result || !['function_call', 'custom_tool_call'].includes(p.type)))) return OK;
  return 0;
}

function bucket() {
  return { turns: 0, mainTurns: 0, childTurns: 0, completed: 0, aborted: 0, times: [],
    modelCalls: 0, toolCalls: 0, toolResults: 0, toolFailures: 0, retries: null, retryFlags: 0,
    comparableTurns: 0, modelSwitches: 0 };
}

function summarize({ times, retryFlags, ...row }) {
  times.sort((a, b) => a - b);
  const n = times.length;
  const sum = n ? times.reduce((a, b) => a + b, 0) : null;
  if (!row.completed && !row.aborted) row.completed = row.aborted = null;
  if (row.retries === 0 && retryFlags < row.modelCalls) row.retries = null;
  if (!Number.isSafeInteger(row.retries)) row.retries = null;
  if (!row.modelCalls) row.modelCalls = null;
  if (!row.toolCalls) row.toolCalls = null;
  if (!row.toolResults) row.toolFailures = null;
  if (!row.comparableTurns) row.modelSwitches = null;
  return { ...row, timed: n, durationMs: Number.isSafeInteger(sum) ? sum : null,
    medianMs: n ? (times[Math.floor((n - 1) / 2)] + times[Math.floor(n / 2)]) / 2 : null,
    meanMs: n && Number.isSafeInteger(sum) ? sum / n : null };
}

// The scanner supplies the file-local active turn as an optional last argument.
// Never derive that fallback from the order in which archived files arrive.
export function execution(year, asOf = year + '-12-31') {
  const start = +new Date(year, 0, 1);
  const until = Math.min(+new Date(year + 1, 0, 1), +new Date(asOf + 'T23:59:59.999') + 1);
  const streams = [new Map(), new Map()];
  let report;

  function event(kind, p, stamp, session, child, depth, activeTurn) {
    if (report || !p || !id(session)) return;
    const msg = kind === 'event_msg', item = kind === 'response_item';
    const context = kind === 'turn_context';
    const begin = context || msg && (p.type === 'task_started' || p.type === 'turn_started');
    const end = msg && (p.type === 'task_complete' || p.type === 'turn_complete' || p.type === 'turn_aborted');
    const usage = kind === 'token_usage_record';
    const call = item && tools.has(p.type);
    const result = item && outputs.has(p.type) || msg && endings.has(p.type);
    const retry = msg && retries.has(p.type);
    if (!begin && !end && !usage && !call && !result && !retry) return;
    const time = typeof stamp === 'string' ? Date.parse(stamp) : stamp instanceof Date ? +stamp : stamp;
    if (!Number.isFinite(time) || !(time >= start && time < until)) return;
    const direct = id(p.turn_id) || id(p.root_turn_id);
    const turnId = direct || (context || !end && !begin ? id(activeTurn) : null);
    const responseId = id(p.response_id);
    const callId = id(p.call_id) || (call ? id(p.id) : null);
    if (((begin || end) && !turnId) || (usage && !responseId) || ((call || result) && !callId)) return;
    const scope = streams[child ? 1 : 0];
    let s = scope.get(session);
    if (!s) {
      s = { turns: new Map(), rows: [null], calls: new Map(), responses: new Map() };
      scope.set(session, s);
    }
    let index = 0;
    // A response with only an explicit model still counts as a call. This synthetic
    // group never gets a start time, so it cannot produce a turn or a transition.
    const label = typeof p.model === 'string' && p.model.length <= 80 ? p.model.toLowerCase() : null;
    const groupId = turnId || (usage && labels.has(label) ? Symbol.for(label) : null);
    if (groupId) {
      index = s.turns.get(groupId);
      if (!index) {
        index = s.rows.length;
        s.turns.set(groupId, index);
        s.rows.push({ at: Infinity, model: undefined, ended: -Infinity, aborted: false, ms: null });
      }
      const t = s.rows[index];
      if (begin) t.at = Math.min(t.at, time);
      if ((begin || usage) && typeof p.model === 'string' && p.model && p.model !== 'unknown') {
        t.model = labels.has(label) && (t.model === undefined || t.model === label) ? label : null;
      }
      if (end) {
        const aborted = p.type === 'turn_aborted';
        const ms = !aborted && natural(p.duration_ms) ? p.duration_ms : null;
        if (time > t.ended || time === t.ended && (t.aborted && !aborted || (ms ?? -1) > (t.ms ?? -1))) {
          t.ended = time;
          t.aborted = aborted;
          t.ms = ms;
        }
      }
    }
    if (usage) {
      s.responses.set(responseId, link(s.responses.get(responseId) || 0, index, !!direct));
    } else if (call || result) {
      const old = s.calls.get(callId) || 0;
      // A late output may arrive during a different turn. Only use a file hint for the request.
      const packed = link(old, call || direct ? index : 0, !!direct);
      const flags = toolState(p, result) | (call ? CALLED : 0);
      s.calls.set(callId, packed + (flags & ~packed));
      if (responseId && !direct) {
        const parents = s.parents ??= new Map();
        const previous = parents.get(callId);
        parents.set(callId, previous === undefined || previous === responseId ? responseId : null);
      }
    }
    const flag = p.is_retry ?? p.retry;
    if (retry || typeof flag === 'boolean' || natural(p.retry_count)) {
      const key = responseId ? 'r' + responseId : callId ? 'c' + callId : turnId ? 't' + turnId : null;
      if (!key) return;
      const map = s.retries ??= new Map();
      let entry = map.get(key);
      if (!entry) map.set(key, entry = { parent: 0, n: 0 });
      entry.parent = link(entry.parent, index, !!direct);
      if (retry) {
        const marker = id(p.retry_id) || id(p.event_id) || (natural(p.attempt) ? p.attempt : time);
        (entry.seen ??= new Set()).add(marker);
      }
      // A counter and individual retry records may describe the same attempts.
      entry.n = Math.max(entry.n, entry.seen?.size ?? 0, natural(p.retry_count) ? p.retry_count : 0,
        flag === true ? 1 : 0);
    }
  }

  function finish(onMain) {
    if (report) return report;
    const total = bucket(), models = new Map();
    function group(t) {
      const model = t?.model ?? null;
      if (!models.has(model)) models.set(model, bucket());
      return models.get(model);
    }
    for (const [child, scope] of streams.entries()) {
      for (const [session, s] of scope) {
        const rows = s.rows.filter(t => t && Number.isFinite(t.at)).sort((a, b) => a.at - b.at);
        let prev;
        for (const [i, t] of rows.entries()) {
          if (onMain && !child) onMain(session, t.ended >= t.at ? t.ms : null, t.ended >= t.at ? t.aborted : null);
          const tied = rows[i + 1]?.at === t.at || rows[i - 1]?.at === t.at;
          for (const row of [total, group(t)]) {
            row.turns++;
            if (child) row.childTurns++;
            else row.mainTurns++;
            if (t.ended >= t.at) {
              if (t.aborted) row.aborted++;
              else row.completed++;
              if (t.ms !== null) row.times.push(t.ms);
            }
            if (!tied && prev?.model && t.model) {
              row.comparableTurns++;
              if (prev.model !== t.model) row.modelSwitches++;
            }
          }
          prev = tied ? null : t;
        }
        for (const packed of s.responses.values()) {
          total.modelCalls++;
          group(s.rows[owner(packed)]).modelCalls++;
        }
        for (const [key, packed] of s.calls) {
          if (!(packed & CALLED)) continue;
          const parent = s.parents?.get(key);
          const ref = parent && !(packed & EXPLICIT) ? s.responses.get(parent) : null;
          const model = group(s.rows[owner(parent === null ? 0 : ref || packed)]);
          total.toolCalls++;
          model.toolCalls++;
          const state = packed & (OK | FAILED);
          if (state === OK || state === FAILED) {
            total.toolResults++;
            model.toolResults++;
            if (state === FAILED) {
              total.toolFailures++;
              model.toolFailures++;
            }
          }
        }
        if (s.retries) for (const [key, { parent, n }] of s.retries) {
          const linked = key[0] === 'r' ? s.responses.get(key.slice(1))
            : key[0] === 'c' ? s.calls.get(key.slice(1)) : null;
          const model = group(s.rows[owner(linked || parent)]);
          if (key[0] === 'r' && linked !== undefined) {
            total.retryFlags++;
            model.retryFlags++;
          }
          total.retries = (total.retries ?? 0) + n;
          model.retries = (model.retries ?? 0) + n;
        }
      }
      scope.clear();
    }
    const ranked = Array.from(models, ([model, row]) => ({ model, ...summarize(row) }));
    ranked.sort((a, b) => b.turns - a.turns || (a.model || '~').localeCompare(b.model || '~', 'en'));
    report = { total: summarize(total), models: ranked };
    return report;
  }
  return { event, finish };
}
