// A story stays inside the private report. The optional input is a short, reviewed
// note tied to a known moment, never a file of raw conversation events.
import { isTopic } from './topics.mjs';
function automatic(report) {
  const { activity, peak } = report;
  const stories = {};
  if (activity?.latestMessage && isTopic(activity.latestTopic)) {
    stories.latest = {
      inferred: true,
      title: activity.latestTopic,
      summary: '从这条消息的关键词看，当时的任务涉及' + activity.latestTopic + '。',
    };
  }
  const log = activity?.journals?.find((j) => j.date === peak);
  const tasks = log?.tasks?.filter(([kind, n]) => isTopic(kind) && n > 0);
  if (tasks?.length) {
    const count = log.tasks.reduce((total, [, n]) => total + n, 0);
    stories.peak = {
      inferred: true,
      title: '当天的 Codex 对话',
      summary:
        '按当天的首条发言归类，' +
        count +
        ' 段对话中，有' +
        tasks
          .slice(0, 2)
          .map(([kind, n]) => ' ' + n + ' 段涉及' + kind)
          .join('，另有') +
        '。',
    };
  }
  return stories;
}

function invalid() {
  throw Error('请核对回忆的日期、时刻、用量和内容。只接受与本次年报相符的简短任务摘要。');
}

function object(value, keys) {
  if (
    !value ||
    typeof value !== 'object' ||
    Array.isArray(value) ||
    Object.keys(value).some((k) => !keys.includes(k))
  )
    invalid();
}

function plain(s, limit) {
  // Reject obvious raw markup, paths and credentials. Authors must still check the contents.
  if (
    typeof s !== 'string' ||
    !s.trim() ||
    [...s].length > limit ||
    /[<>@\x00-\x1f\\]|https?:\/\/|[a-z]:\/|\/(?:Users|home|mnt|tmp)\/|(?:sk-|ghp_|github_pat_)[\w-]{10,}|[\w-]{36,}/i.test(
      s,
    )
  )
    invalid();
  return s.trim();
}

function readNote(kind, note, report) {
  const timed = kind === 'latest' || kind === 'background';
  object(note, [
    'date',
    'title',
    'summary',
    'steps',
    ...(timed ? ['client', 'minute'] : ['total', 'groups']),
    ...(kind === 'background' ? ['kind'] : []),
  ]);
  if (timed) {
    const msg = kind === 'latest' ? report.activity?.latestMessage : report.activity?.background;
    if (
      !msg ||
      note.date !== msg.date ||
      note.minute !== msg.minute ||
      note.client !== msg.client ||
      (kind === 'background' && note.kind !== msg.kind)
    )
      invalid();
  } else if (!report.peak || note.date !== report.peak || note.total !== report.dates[report.peak]) invalid();
  const story = { title: plain(note.title, 24), summary: plain(note.summary, 110) };
  if (!timed && note.groups !== undefined) {
    // Optional disjoint group totals come from locally checked thread attribution.
    if (!note.steps || !Array.isArray(note.groups) || !note.groups.length || note.groups.length > 3)
      invalid();
    let remaining = note.total;
    const names = new Set();
    story.groups = note.groups.map((item) => {
      if (!Array.isArray(item) || item.length !== 2) invalid();
      const label = plain(item[0], 20),
        n = item[1];
      if (names.has(label) || !Number.isSafeInteger(n) || n <= 0 || n > remaining) invalid();
      remaining -= n;
      names.add(label);
      return [label, n];
    });
  }
  if (note.steps !== undefined) {
    if (!Array.isArray(note.steps) || note.steps.length < 1 || note.steps.length > 4) invalid();
    let last = -Infinity;
    story.steps = note.steps.map((item) => {
      if (!Array.isArray(item) || item.length !== 2) invalid();
      const [time, text] = item;
      const match = typeof time === 'string' && /^(前晚 )?([01]\d|2[0-3]):([0-5]\d)$/.exec(time);
      if (!match) invalid();
      const minutes = Number(match[2]) * 60 + Number(match[3]);
      if (match[1] && (!timed || note.minute >= 300 || minutes < 18 * 60)) invalid();
      const at = minutes - (match[1] ? 1440 : 0);
      if (at <= last || (timed && at > note.minute)) invalid();
      last = at;
      return [time, plain(text, 124)];
    });
  }
  return story;
}

export function memories(report, notes, hints) {
  const stories = hints ? {} : automatic(report);
  if (report.activity?.latestMessage && hints?.latest) stories.latest = hints.latest;
  if (report.activity?.background && hints?.background) stories.background = hints.background;
  if (hints?.days?.[report.peak]) stories.peak = hints.days[report.peak];
  if (notes !== undefined) {
    object(notes, ['latest', 'peak', 'background']);
    if (!Object.keys(notes).length) invalid();
    for (const key of Object.keys(notes)) stories[key] = readNote(key, notes[key], report);
  }
  return stories;
}

export function parseNotes(text) {
  if (text.length > 12000) invalid();
  try {
    return JSON.parse(text.replace(/^\uFEFF/, ''));
  } catch {
    invalid();
  }
}
