import { writeFileSync } from 'node:fs';
import { pairedReports } from '../src/pair.mjs';
import { dayKey } from '../src/report.mjs';
import { memories } from '../src/memories.mjs';
// Completely synthetic, deterministic records. No session scan is run to build the public site.
process.env.TZ = 'UTC';
const rows = [];
let state = 5112;
const rng = () => (state = (Math.imul(state, 1664525) + 1013904223) >>> 0) / 2 ** 32;
const roster = [
  ['codex', 'gpt-5.2', 'plus'],
  ['claude', 'claude-sonnet-4-5', 'pro'],
  ['dsh', 'deepseek-v3.2'],
  ['gemini', 'gemini-3-pro', 'ai pro'],
  ['opencode', 'glm-4.7'],
  ['kimi', 'kimi-k2'],
  ['qwen', 'qwen3-coder'],
];
for (let i = 4; i < 365; i++) {
  if (i !== 363 && rng() < 0.27) continue;
  for (let t = 0; t < 5; t++) {
    const idx = Math.floor(rng() ** 2 * roster.length);
    const [client, original, subscriptionPlan] = roster[idx];
    const hour = new Date(2026, 0, i + 1, Math.floor((rng() * 18 + 8) % 24));
    const model = idx === 0 && i > 210 ? 'gpt-5.4' : idx === 2 && i > 200 ? 'deepseek-v4-pro' : original;
    rows.push({
      client,
      model,
      hour: +hour,
      total: Math.floor(5000 + rng() ** 3 * 2800000),
      subscriptionPlan: client === 'codex' && i > 210 ? 'pro' : subscriptionPlan,
    });
    const row = rows.at(-1);
    if (client !== 'codex') {
      const output = Math.floor(row.total * .16);
      const cacheRead = Math.floor(row.total * .35);
      row.tokens = { input: row.total - cacheRead - output, output, cacheRead };
    }
    if (client === 'codex') {
      const output = Math.floor(row.total / 10);
      row.parts = {
        input: row.total - output,
        output,
        cached: Math.floor(row.total * 0.6),
        reasoning: Math.floor(output * 0.32),
        reasoningKnown: output,
      };
    }
  }
}
const early = rows.filter((r) => r.client === 'codex' && new Date(r.hour).getHours() === 1);
const lastMessage = early.at(-1);
const nightJob = early[0];
const { report: sample } = pairedReports({
  asOf: dayKey(new Date(2026, 11, 31)),
  rows,
  frequencies: [{ 再: 2189 }],
  activity: {
    phrases: [['再试一次', 84]],
    latestMessage: {
      date: dayKey(new Date(lastMessage.hour)),
      minute: 60 + 46,
      client: lastMessage.client,
      model: lastMessage.model,
      afterMidnightDays: new Set(early.map((r) => dayKey(new Date(r.hour)))).size,
    },
    background: {
      date: dayKey(new Date(nightJob.hour)),
      minute: 88,
      client: nightJob.client,
      kind: 'schedule',
    },
    requestStats: {
      version: 'task-features/1.3', fields: 600, requestFields: 207, analyzed: 254, shortened: 0,
      counts: { has_verification_request: [86, 254], has_constraints: [110, 254] },
      dimensions: Object.fromEntries(Object.entries({
        materials: 102, steps: 110, acceptance: 79, scope: 117, safeguards: 45,
        format: 156, sources: 36, comparison: 68, iteration: 93, autonomy: 82,
      }).map(([key, hits]) => [key, { hits, measured: 254 }])),
    },
    inputs: 1952,
    questions: 577,
    length: 126090,
    journals: [],
    codex: {
      sessions: 452,
      roots: 272,
      children: 180,
      depth: 2,
      tools: 12408,
      childTools: 2011,
      planningTools: 95,
      userTurns: 1152,
      turns: 1342,
      mode: { default: 946, plan: 251, task: 97 },
      speed: {},
      effort: { medium: 314, high: 564, xhigh: 206, max: 78 },
      completed: 1136,
      aborted: 49,
      timed: 1107,
      medianMs: 118000,
      longestMs: 7251000,
      taskCount: 254,
      tasks: [
        ['编程与开发', 91],
        ['检索与研究', 48],
        ['视觉与设计', 42],
        ['数据分析', 31],
        ['未归类', 20],
        ['排查与修复', 15],
        ['文字与表达', 7],
      ],
    },
  },
  demo: true,
});
sample.memories = memories(sample, {
  background: {
    ...sample.activity.background,
    title: '一卷旧照片，又有了日期',
    summary:
      '你给旅行相册设了个小任务，每晚核对一批照片。那一晚，AI 把海边的日落和第二天的日出排回了正确的顺序。',
    steps: [
      ['01:00', '按约定的时间，开始检查旧相册。'],
      ['01:17', '对照另外一台相机的时间，找出了几张跨过零点的照片。'],
      ['01:28', '照片排好了。还拿不准拍摄日期的那几张，被单独留给你确认。'],
    ],
  },
  latest: {
    date: sample.activity.latestMessage.date,
    minute: sample.activity.latestMessage.minute,
    client: 'codex',
    title: '夜班列车，终于停对了站',
    summary: '你和 AI 做了一张会动的旅行地图。最后一处小毛病，是列车每次都要开过站台几像素才肯停下。',
    steps: [
      ['00:28', '给旅途中的每个停靠点加上站名，再把途经的城市用细线连起来。'],
      ['01:12', '试了三次，列车都越过终点。你把动画放慢，逐帧看它从哪里开始偏。'],
      ['01:46', '改用站牌中心做坐标。最后一次试跑，小火车正好停在灯下。'],
    ],
  },
  peak: {
    date: sample.peak,
    total: sample.dates[sample.peak],
    title: '给一整年的照片找个家',
    summary: '旧照片散落在十几个文件夹里。那天，你和 AI 按地点和日期把它们排好，还为每次旅行选了一张封面。',
    steps: [
      ['09:15', '先找同一张照片的不同副本，保留分辨率最高的那份。'],
      ['14:10', '对照车票日期，把相机时钟慢了几小时的那批照片重新排好。'],
      ['20:12', '你选了海边那张天刚亮的照片，放在相册第一页。'],
    ],
  },
});
writeFileSync(
  new URL('../public/sample.js', import.meta.url),
  'window.SAMPLE=' + JSON.stringify(sample) + ';\n',
);
