// These labels and local clock times are the only material used in automatic
// stories. Do not copy arbitrary nouns, paths, code, or sentences out of a prompt.
import { taskLabel } from './topics.mjs';

const subjects = [
  [
    '论文修改',
    /(?:论文|稿件|paper|manuscript).{0,25}(?:修改|引用|摘要|润色|revise|abstract)|(?:润色|修改|revise|edit).{0,25}(?:论文|稿件|manuscript|paper)/i,
  ],
  ['文献检索', /文献|参考文献|找论文|\bliterature (?:search|review)\b/i],
  ['论文与实验', /论文|科研|消融实验|\b(?:experiment|ablation|research paper)s?\b/i],
  [
    '网页排版',
    /排版|布局|间距|对齐|白边|样式|字体|\b(?:css|layout|spacing|typography)\b/i,
    /网页|网站|前端|页面|按钮|导航|\b(?:css|web|website|page|button|navbar)\b/i,
  ],
  ['数据图表', /可视化|趋势图|折线图|图表|仪表盘|热力图|\b(?:charts?|dashboard|heatmap|visuali[sz]ation)\b/i],
  ['资料检索', /向量库|检索增强|检索系统|知识库|检索|向量索引|\b(?:rag|retrieval|vector index)\b/i],
  ['模型评测', /准确率|基准测试|模型评测|评测集|答题|\b(?:accuracy|benchmark|model eval)\b/i],
  [
    '模型选择',
    /(?:选择|只用|切换|换成|调用|更换).{0,18}模型|模型版本|模型选择|\b(?:coding[ _-]?plan|switch models?|model selection)\b/i,
  ],
  ['模型训练', /训练|微调|学习率|\b(?:training|fine[- ]?tuning|epochs?)\b/i],
  ['图片与插画', /插画|配图|海报|图片|修图|抠图|\b(?:illustration|poster|image editing)\b/i],
  [
    '相册整理',
    /相册|照片|\b(?:album|photographs?)\b/i,
    /归档|分类|去重|整理|排序|\b(?:sort|organize|duplicates?)\b/i,
  ],
  ['动画与视频', /剪辑|视频|动画|动效|关键帧|\b(?:animation|keyframes?|video)\b/i],
  ['演示文稿', /幻灯片|演示文稿|\b(?:pptx?|slides?|presentation|powerpoint)\b/i],
  ['文字翻译', /翻译|译文|\btranslat(?:e|ion)\b/i],
  [
    '写作与修改',
    /润色|改写|文案|初稿|简历|正文|稿子|文稿|小说|\b(?:rewrite|proofread|resume draft|copywriting)\b/i,
  ],
  [
    '表格与数据',
    /数据清洗|数据分析|数据集|表格|报表|数据表|\b(?:spreadsheet|excel|csv|data analysis|dataset)\b/i,
  ],
  ['文件整理', /(?:整理|归档|分类|去重).{0,12}(?:文件|目录|资料)|\b(?:sort|organize|deduplicate) files\b/i],
  ['行程安排', /旅游|旅行|行程|车票|出行|\b(?:itinerary|trip plan|travel plan)\b/i],
  ['接口调试', /接口|\b(?:api|endpoint|webhook)\b/i, /联调|调试|出错|排查|报错|bug|debug|error|failure/i],
  [
    '代码测试',
    /测试用例|单元测试|回归测试|冒烟测试|\b(?:unit tests?|test suite|regression tests?|pytest)\b/i,
  ],
  ['代码评审', /代码审查|代码评审|审查代码|\b(?:code[- ]review|review (?:the |this )?(?:code|pr))\b/i],
  ['网站开发', /网页|网站|前端|页面|\b(?:website|webpage|landing page|frontend)\b/i],
  ['构建与部署', /部署|构建|上线|打包|\b(?:deploy(?:ment)?|build pipeline)\b/i],
  ['排查与修复', /修复|排查|报错|修一下|闪退|\b(?:debug|crash|bug|error|fix)\b/i],
  ['编程与开发', /\b(?:code|python|typescript|script|repository|function|implement)\b/i],
  ['整理与规划', /\b(?:schedule|planning|plan|organize)\b/i],
];

// A small allowlist adds detail without sending text out for summarization.
const details = [
  [
    '按钮的位置',
    /按钮.{0,14}(?:位置|居中|偏|对齐)|(?:居中|移动|对齐).{0,12}按钮|button (?:position|alignment)/i,
  ],
  ['标题的字号', /标题.{0,8}(?:大小|字号|字体)|(?:字号|字体).{0,8}标题|title font size/i],
  ['图片的间距', /图片.{0,10}间距|间距.{0,10}图片|image spacing/i],
  ['页面布局', /布局|页面排版|page layout/i],
  ['相册里的照片', /相册|照片|\b(?:photos?|album)\b/i],
  ['照片的拍摄日期', /拍摄(?:时间|日期)|exif/i],
  ['视频剪辑', /剪辑|剪视频|video editing/i],
  ['动画的关键帧', /关键帧|keyframes?/i],
  ['透明背景', /透明背景|抠图|transparent background/i],
  ['文献引用', /参考文献|引用格式|citations?|bibliography/i],
  ['论文摘要', /论文摘要|摘要部分|\babstract\b/i],
  ['实验对照组', /对照组|control group/i],
  ['资料检索', /查资料|检索|\bRAG\b|retrieval/i],
  ['答题准确率', /答题准确率|回答.{0,12}准确率|准确率.{0,12}答题/],
  ['模型的调用方式', /调用.{0,6}模型|调用形式|模型.{0,5}调用|\bcoding[ _-]?plan\b/i],
  ['单元测试', /单元测试|unit tests?/i],
  ['回归测试', /回归测试|regression tests?/i],
  ['报错信息', /报错|错误信息|error message/i],
  ['接口调用', /接口调用|调用接口|API calls?/i],
  ['表格里的数据', /表格|数据表|\b(?:excel|spreadsheet)\b/i],
  ['重复的文件', /重复.{0,4}文件|duplicate files/i],
  ['车票', /车票|train tickets?/i],
  ['住宿', /住宿|酒店|hotel/i],
  ['演示文稿的封面', /(?:幻灯片|PPT|演示文稿).{0,10}封面/i],
];

function describe(text) {
  const s = text.slice(0, 900);
  const topic = subjects.find(([, pattern, also]) => pattern.test(s) && (!also || also.test(s)))?.[0];
  const follow =
    (!topic || topic === '整理与规划') &&
    s.length <= 70 &&
    /^(?:好[的啊吧]?[,，。 ]*)?(?:请你?|麻烦你?|那就|please\s+)?(?:继续|接着|按.{0,12}(?:继续|往下|推进)|往下做|再试一次|下一步|keep going\b|go on\b|continue\b|proceed\b)/i.test(
      s,
    );
  const detail = details
    .filter(([, pattern]) => pattern.test(s))
    .slice(0, 2)
    .map(([name]) => name)
    .join('和');
  return { topic: follow ? undefined : topic || taskLabel(s), detail, follow };
}
const two = (n) => String(n).padStart(2, '0');
const clock = (m) => two(Math.floor(m / 60)) + ':' + two(m % 60);
const byTime = (a, b) => a.at - b.at;
function timeline(events, date) {
  const times = new Map();
  for (const item of events) {
    const time = (item.date === date ? '' : '前晚 ') + clock(item.minute);
    times.set(time, item);
  }
  if (times.size < 2) return {};
  const steps = [...times].slice(-4).map(([time, item], i) => {
    if (item.follow) return [time, '你又发来一条消息，让 AI 接着往下做。'];
    const subject = item.detail || item.topic;
    const line = [
      '你和 AI 聊起了' + subject + '。',
      '你在消息里提到了' + subject + '。',
      '这次聊的是' + subject + '。',
      '你又和 AI 说起了' + subject + '。',
    ];
    return [time, line[i]];
  });
  return { steps };
}

function personal(item, thread) {
  if (!item || (!item.topic && !item.follow)) return;
  // Strictly earlier, same conversation, short window. A missing thread ID
  // never authorizes joining other messages from the same app or day.
  const before = (thread || [])
    .filter(
      (x) =>
        x.at < item.at &&
        item.at - x.at <= 12 * 3600000 &&
        x.topic &&
        (x.date === item.date || (item.minute < 300 && x.minute >= 1080)),
    )
    .sort(byTime);
  const prior = before.at(-1);
  const subject = item.topic || prior?.topic;
  if (!subject) return;
  const start = prior ? (prior.date === item.date ? '' : '前晚 ') + clock(prior.minute) : '';

  const earlier = before.slice(-3).find((x) => x.topic !== prior?.topic);
  const title = item.follow && earlier ? earlier.topic + '与' + prior.topic : subject;
  let summary = '在这条消息里，你和 AI 聊到了' + (item.detail || title) + '。';
  if (item.follow && earlier)
    summary =
      '这段对话先聊到' +
      (earlier.detail || earlier.topic) +
      '，后来又说起' +
      (prior.detail || prior.topic) +
      '。到了 ' +
      clock(item.minute) +
      '，你又回来让 AI 接着做。';
  else if (item.follow)
    summary =
      start +
      '，你在这段对话里提到' +
      (prior.detail || prior.topic) +
      '。到了 ' +
      clock(item.minute) +
      '，你又发来一句简短的叮嘱，让 AI 继续。';
  else if (prior && (prior.detail || prior.topic) !== (item.detail || title))
    summary =
      '前面聊的是' +
      (prior.detail || prior.topic) +
      '。到了 ' +
      clock(item.minute) +
      '，这段对话又说到了' +
      (item.detail || title) +
      '。';
  else if (prior)
    summary = '从 ' + start + ' 到 ' + clock(item.minute) + '，你在同一段对话里不止一次提到' + title + '。';
  return { inferred: true, title, summary, ...timeline([...before.slice(-3), item], item.date) };
}

function busyDay(items, date) {
  const known = items.filter((x) => x.topic).sort(byTime);
  if (!known.length) return;
  const counts = new Map();
  for (const { topic } of known) counts.set(topic, (counts.get(topic) || 0) + 1);
  const ranked = [...counts].sort((a, b) => b[1] - a[1]);
  const [first, n] = ranked[0],
    next = ranked[1];
  const title = next ? first + '和' + next[0] : first;
  const summary =
    '这天有 ' +
    known.length +
    ' 条发言能看出主题，其中 ' +
    n +
    ' 条提到' +
    first +
    (next ? '，' + next[1] + ' 条提到' + next[0] : '') +
    '。';
  const highlights = [
    known[0],
    known.find((x) => x.topic === first),
    known.find((x) => x.topic === next?.[0]),
    known.at(-1),
  ]
    .filter(Boolean)
    .sort(byTime);
  return { inferred: true, title, summary, ...timeline(highlights, date) };
}

export function scenes() {
  const threads = new Map(),
    days = new Map();
  function record(text, date, minute, at, client, id, kind) {
    const { topic, follow, detail } = describe(text);
    if (!topic && !follow) return;
    const item = { date, minute, at, topic, follow, detail };
    if (!kind) {
      if (!days.has(date)) days.set(date, []);
      days.get(date).push(item);
    }
    if (!kind && id && topic) {
      const key = client + '|' + id;
      if (!threads.has(key)) threads.set(key, []);
      threads.get(key).push(item);
    }
    return item;
  }
  function finish(latest, background) {
    const latestStory = personal(latest?.item, threads.get(latest?.thread));
    const topic = background?.item?.topic;
    return {
      latest: latestStory,
      background: topic
        ? {
            inferred: true,
            title: topic,
            summary:
              (background.record.kind === 'relay' ? '这次交接的任务涉及' : '这次定时任务涉及') + topic + '。',
          }
        : undefined,
      days: Object.fromEntries(
        [...days].map(([date, items]) => [date, busyDay(items, date)]).filter(([, v]) => v),
      ),
    };
  }
  return { record, finish };
}
