import { dayKey } from './report.mjs';

import { taskLabel } from './topics.mjs';
import { deliveryIndex, marker } from './delivery.mjs';
import { scenes } from './scenes.mjs';
const effortValues = ['none', 'minimal', 'low', 'medium', 'high', 'xhigh', 'max'];
const modeValues = ['default', 'plan', 'task', 'execute', 'agent', 'code', 'pair_programming'];
const keyOf = (v, allowed) => (allowed.includes(v) ? v : null);
function speedOf(p) {
  if (typeof p.fast_mode === 'boolean') return p.fast_mode ? 'fast' : 'normal';
  const tier = p.service_tier ?? p.speed;
  if (tier === 'fast' || tier === 'priority') return 'fast';
  if (['standard', 'default', 'normal'].includes(tier)) return 'normal';
  return null;
}
function bump(counts, name) {
  counts[name] = (counts[name] || 0) + 1;
}
function ranked(map) {
  return Array.from(map).sort(([a, x], [b, y]) => y - x || a.localeCompare(b, 'zh-CN'));
}
function cleanText(t) {
  return t
    .replace(/```[\s\S]*?```/g, '')
    .replace(/^\s*# Files mentioned by the user:[\s\S]*?# My request:\s*/i, '')
    .trim();
}

// Conversation categories describe the first identifiable request. They never assert task completion.
export function activity(year, firstRequests = null, asOf = year + '-12-31', { execution, dialogue, taskUsage } = {}) {
  const deliveries = deliveryIndex();
  const moments = scenes();
  const turns = new Map(),
    outcomes = new Map(),
    sessions = new Map(),
    calls = new Set(),
    prompts = new Map();
  const phrases = new Map(),
    daily = new Map(),
    responseIds = new Set();
  function day(date) {
    const key = dayKey(date);
    if (!daily.has(key))
      daily.set(key, { sessions: new Map(), prompts: new Map(), turns: 0, tools: 0, models: 0, depth: 0 });
    return daily.get(key);
  }
  let inputs = 0,
    length = 0,
    questions = 0,
    planningTools = 0,
    otherTools = 0;
  const userTurns = new Set(),
    hourCounts = Array(24).fill(0);
  // Compare wall-clock times separately for each origin. Never keep the message text.
  let latestInput = null,
    background = null;
  const afterMidnight = new Set();
  function observeInput(time, source, session, turnId, text, kind, sender) {
    if (time == null || (typeof time === 'string' && !/\d[ T]\d\d:\d\d/.test(time))) return;
    const d = new Date(time);
    if (d.getFullYear() !== year) return;
    const date = dayKey(d);
    if (date > asOf) return;
    const minute = d.getHours() * 60 + d.getMinutes();
    const order = minute < 300 ? minute + 1440 : minute;
    const item = moments.record(text, date, minute, +d, source, session, kind);
    if (kind) {
      if (
        !background ||
        order > background.order ||
        (order === background.order && +d > background.timestamp)
      )
        background = {
          order,
          timestamp: +d,
          item,
          record: { date, minute, client: source, kind, ...(sender ? { sender } : {}) },
        };
      return;
    }
    if (minute < 300) afterMidnight.add(date);
    if (
      latestInput &&
      (latestInput.order > order || (latestInput.order === order && latestInput.timestamp >= +d))
    )
      return;
    latestInput = {
      date,
      minute,
      order,
      source,
      item,
      thread: session ? source + '|' + session : null,
      topic: taskLabel(text),
      timestamp: +d,
      turnKey: session && turnId ? session + '|' + turnId : null,
    };
  }
  function latestMessage() {
    if (!latestInput) return null;
    const { date, minute, source, turnKey } = latestInput;
    const context = turnKey ? turns.get(turnKey) : null;
    const model = context && !context.child && !context.conflictingModels ? context.model : null;
    return {
      date,
      minute,
      client: source,
      afterMidnightDays: afterMidnight.size,
      ...(model ? { model } : {}),
    };
  }
  function job(kind, time, client, text = '') {
    if (kind === 'relay' || kind === 'schedule')
      observeInput(time, client, null, null, cleanText(text), kind);
  }
  function message(text, time, session, turnId, source = 'codex', onAccepted) {
    const t = cleanText(text);
    const kind = marker(t);
    if (kind) {
      job(kind, time, source, t);
      return false;
    }
    if (
      !t ||
      /^(?:<|# AGENTS\.md|You are |Caveat:|This session is being continued|System:|# Context from my IDE setup:)/i.test(
        t,
      )
    )
      return false;
    const accept = () => {
      // Keep fenced-code evidence for the local request classifier. The
      // ModelCost extractor masks payloads before matching instructions.
      const request = firstRequests && source === 'codex'
        ? text.replace(/^\s*# Files mentioned by the user:[\s\S]*?# My request:\s*/i, '').trim() : t;
      direct(t, time, session, turnId, source, request);
      onAccepted?.();
    };
    if (
      !deliveries.defer(text, time, source, session, (paired) => {
        if (paired) observeInput(time, source, null, null, t, 'relay', 'codex');
        else accept();
      })
    )
      accept();
  }
  function direct(t, time, session, turnId, source, request) {
    observeInput(time, source, session, turnId, t);
    inputs++;
    length += Array.from(t).length;
    if (/[?？]/.test(t)) questions++;
    // Count a phrase once per message. Ignore names with digits, paths, commands and longer pasted material.
    if (t.length <= 1000) {
      const found = new Set(t.split(/[。！？!?；;\n]+/).map((s) => s.trim().replace(/[，,、…\\]+$/u, '')));
      for (const s of found) {
        if (
          !/^\p{Script=Han}{2,18}$/u.test(s) ||
          /密码|账号|验证|姓|住址|姓名|学校|联系方式|邮箱|身份证|电话|密钥|地址|用户|口令|公司/.test(s)
        )
          continue;
        phrases.set(s, (phrases.get(s) || 0) + 1);
      }
    }
    if (source === 'codex' && session && time) {
      const d = new Date(time);
      if (d.getFullYear() !== year) return;
      if (dayKey(d) > asOf) return;
      taskUsage?.start(session, +d);
      dialogue?.add(session, +d, t);
      hourCounts[d.getHours()]++;
      const log = day(d);
      if (!sessions.has(session)) sessions.set(session, { child: false, depth: 0 });
      log.sessions.set(session, false);
      const turn = session + '|' + (turnId || time);
      if (!userTurns.has(turn)) log.turns++;
      userTurns.add(turn);
      const label = taskLabel(t) ?? '未归类';
      const prev = log.prompts.get(session);
      if (!prev || +d < prev.time) log.prompts.set(session, { time: +d, label });
      const current = prompts.get(session);
      if (!current || +d < current.time) {
        prompts.set(session, { time: +d, label });
        // One earliest visible message per main thread. Transient input, outside the report.
        if (firstRequests) firstRequests.set(session, [request.slice(0, 8192), request.length > 8192]);
      }
    }
  }
  function event(kind, p, stamp, session, child, depth, activeTurn) {
    if (!session) return;
    execution?.event(kind, p, stamp, session, child, depth, activeTurn);
    const start =
      kind === 'turn_context' || (kind === 'event_msg' && ['task_started', 'turn_started'].includes(p.type));
    const finished =
      kind === 'event_msg' && ['turn_complete', 'task_complete', 'turn_aborted'].includes(p.type);
    const usage = kind === 'token_usage_record';
    const tool =
      kind === 'response_item' &&
      ['function_call', 'custom_tool_call', 'web_search_call', 'file_search_call', 'computer_call'].includes(
        p.type,
      );
    if (!start && !usage && !tool && !finished) return;

    const d = new Date(stamp);
    if (d.getFullYear() !== year) return;
    sessions.set(session, { child, depth });
    const today = day(d);
    today.sessions.set(session, child);
    today.depth = Math.max(today.depth, depth);
    if (usage) {
      if (p.response_id && !responseIds.has(p.response_id)) {
        today.models++;
        responseIds.add(p.response_id);
      }
      if (!speedOf(p)) return;
    }
    if (tool) {
      const key = p.call_id || p.id || session + '|' + stamp + '|' + p.type;
      if (calls.has(key)) return;
      calls.add(key);
      today.tools++;
      if (p.name === 'update_plan' || p.name === 'functions.update_plan') planningTools++;
      if (child) otherTools++;
      return;
    }
    const id = p.turn_id ?? p.root_turn_id;
    if (!id || typeof id !== 'string') return;
    const key = session + '|' + id;
    if (finished) {
      // A different file can contain the start. Join at finish() and ignore unmatched endings.
      const previous = outcomes.get(key);
      // Resumed and archived logs can overlap. Use the latest outcome, independent of file read order.
      const ended = p.type === 'turn_aborted' ? 'aborted' : 'completed';
      const duration =
        ended === 'completed' && Number.isSafeInteger(p.duration_ms) && p.duration_ms > 0 ? p.duration_ms : 0;
      if (
        previous?.time > +d ||
        (previous?.time === +d &&
          (previous.duration > duration ||
            (previous.duration === duration && previous.ended === 'completed')))
      )
        return;
      outcomes.set(key, { time: +d, ended, duration });
      return;
    }
    const turn = turns.get(key) || { child };
    if (
      kind === 'turn_context' &&
      !child &&
      typeof p.model === 'string' &&
      p.model &&
      p.model !== 'unknown'
    ) {
      const name = p.model.slice(0, 96);
      if (turn.model && turn.model !== name) turn.conflictingModels = true;
      turn.model = name;
    }
    const effort = keyOf(
      p.effort ?? p.reasoning_effort ?? p.collaboration_mode?.settings?.reasoning_effort,
      effortValues,
    );
    const mode = keyOf(p.collaboration_mode_kind ?? p.collaboration_mode?.mode ?? p.mode, modeValues);
    const speed = speedOf(p);
    if (mode) turn.mode = mode;
    if (effort) turn.effort = effort;
    if (speed) turn.speed = speed;
    turns.set(key, turn);
  }
  function finish() {
    deliveries.finish();
    const phrasesTop = ranked(phrases)
      .filter(([, n]) => n >= 2)
      .slice(0, 1);
    const effort = {},
      mode = {},
      speed = {},
      byTask = new Map();
    let completed = 0,
      aborted = 0,
      durations = [];
    for (const [key, x] of turns) {
      if (x.child) continue;
      const outcome = outcomes.get(key);
      if (outcome?.ended === 'completed') completed++;
      if (outcome?.ended === 'aborted') aborted++;
      if (outcome?.duration) durations.push(outcome.duration);
      if (x.effort) bump(effort, x.effort);
      if (x.mode) bump(mode, x.mode);
      if (x.speed) bump(speed, x.speed);
    }
    for (const { label } of prompts.values()) byTask.set(label, (byTask.get(label) || 0) + 1);
    let children = 0,
      maxDepth = 0;
    for (const x of sessions.values()) {
      if (x.child) children++;
      maxDepth = Math.max(maxDepth, x.depth);
    }
    const roots = sessions.size - children;
    const journals = [];
    for (const [date, record] of daily) {
      if (!record.turns) continue;
      const labels = new Map();
      for (const { label } of record.prompts.values()) labels.set(label, (labels.get(label) || 0) + 1);
      journals.push({
        date,
        userTurns: record.turns,
        toolCalls: record.tools,
        modelCalls: record.models || null,
        agentCount: record.sessions.size,
        rootAgents: [...record.sessions.values()].filter((x) => !x).length,
        maxAgentDepth: record.depth || null,
        tasks: ranked(labels),
      });
    }
    journals.sort((a, b) => b.date.localeCompare(a.date));
    durations.sort((a, b) => a - b);
    const middle = Math.floor(durations.length / 2);
    const medianMs = !durations.length
      ? null
      : durations.length % 2
        ? durations[middle]
        : (durations[middle - 1] + durations[middle]) / 2;
    return {
      inputs,
      latestMessage: latestMessage(),
      storyHints: moments.finish(latestInput, background),
      ...(background ? { background: background.record } : {}),
      ...(latestInput?.topic ? { latestTopic: latestInput.topic } : {}),
      length,
      questions,
      phrases: phrasesTop,
      journals,
      codex: {
        sessions: sessions.size,
        roots,
        children,
        depth: maxDepth || null,
        tools: calls.size,
        childTools: otherTools,
        planningTools,
        completed,
        aborted,
        timed: durations.length,
        durationMs: durations.length ? durations.reduce((total, ms) => total + ms, 0) : null,
        medianMs,
        longestMs: durations.at(-1) || null,
        turns: [...turns.values()].filter((t) => !t.child).length,
        effort,
        mode,
        speed,
        userTurns: userTurns.size,
        taskCount: prompts.size,
        tasks: ranked(byTask),
        hourCounts,
      },
    };
  }
  return { message, job, event, finish, command: deliveries.remember };
}

// Codex cache hits are included in input, reasoning in output. Require reconcilable breakdowns.
export function codexParts(usage, n) {
  if (!usage) return null;
  const { input_tokens: i, output_tokens: o, cached_input_tokens: c, reasoning_output_tokens: r } = usage;
  if (![i, o, c].every((x) => Number.isSafeInteger(x) && x >= 0) || i + o !== n || c > i) return null;
  return {
    input: i,
    output: o,
    cached: c,
    reasoning: Number.isSafeInteger(r) && r >= 0 && r <= o ? r : null,
  };
}
