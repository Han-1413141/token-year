import './reel.js';
import { YearEntry } from './entry.js';
import { boardOrigin } from './site.js';

(() => {
  'use strict';
  const L = window.YearLocale.pick;
  const label = window.YearLocale.label;
  const enCount = (n, unit) => n + ' ' + window.YearLocale.msg(unit + (n === 1 ? '' : 's'));
  const $ = (s) => document.querySelector(s);
  const boot = JSON.parse($('#payload')?.textContent || 'null');
  // Local monitoring is deliberately outside both the report JSON and the board entry.
  if (boot?.report && boot.monitor) boot.report.monitor = boot.monitor;
  const modelHistory = window.ModelHistory.forLocale(window.YearLocale.code);
  const historyButton = () => `<button class="portal" data-act="history">▷　${esc(modelHistory.title)}</button>`;
  const offline = !!boot || location.protocol === 'file:';
  const showcase = !!boot && !boot.report;
  const local = location.hostname === '127.0.0.1' || location.hostname === 'localhost';
  const valueText = window.YearValueText[window.YearLocale.code];
  const valueLink = () => `<button class="portal mvPortal" data-act="value">✦  ${esc(valueText.lab)} ↗</button>`;
  const toDesktop = () => `<div class="mvHandoff"><button data-act="sendPC">${esc(valueText.sendPC)} ↗</button><span>${esc(valueText.sendTip)}</span></div>`;
  const inviteURL = boardOrigin + '/?lang=' + window.YearLocale.code + '#generate';
  async function invite(send = false) {
    const text = valueText.inviteText;
    if (send && navigator.share) {
      try {
        await navigator.share({ title: 'ModelCost 2026', text, url: inviteURL });
        return;
      } catch (error) {
        if (error.name === 'AbortError') return;
      }
    }
    try {
      await navigator.clipboard.writeText(text + '\n' + inviteURL);
      toast(valueText.copied);
    } catch {
      modal(valueText.inviteCopy, `<textarea id="invitation" readonly>${esc(text + '\n' + inviteURL)}</textarea>`);
      $('#invitation').select();
    }
  }
  const asset = (name) => boot?.assets?.[name] || 'art/' + name + '.webp';
  window.ModelReel.installFriends(asset);
  const motion = railScene(asset, $('#soundless'));
  const classic = !!boot?.classic;
  function watchHistory(startAtPlans = false) {
    if (!data || box.open || beforeGeneration) return;
    const publicSample = !offline && data === window.SAMPLE;
    const reel = window.ModelReel;
    modelHistory.watch(data, {
      reelPortraits: publicSample ? reel.portraits(data.models, { variants: reel.publishedVariants }) :
        data === boot?.report ? boot.reelPortraits : undefined,
      asset: publicSample ? reel.siteAsset : (name) => boot?.assets?.['reel-' + name] || asset(name),
      credits: boot?.credits?.[0] || 'ZipZipPipe · 上善无形 · 甶丶 · JAdpp · ModelCost / ImageGen\n' +
        boardOrigin + '/portraits.LICENSE.txt\n' + boardOrigin + '/portraits/credits.json',
      paused: motion.paused(),
      startAtPlans,
      sampleLabel: data.demo ? L('示例数据', 'Sample data', 'サンプル') : boot?.sampleLabel,
      onExit: () => motion.resume(),
    });
  }
  const pages = $('#pages'),
    pager = $('#pager'),
    route = $('#route'),
    box = $('#box'),
    panel = $('#panel');
  const logo = (n) => (Object.hasOwn(window.LOGOS, n) ? window.LOGOS[n] : '✦');
  const full = (n) => Number(n).toLocaleString('en-US');
  const pct = (a, b) => {
    if (!a || !b) return '0%';
    const format = (n) => n.toLocaleString(window.YearLocale.code, { maximumFractionDigits: 2 }) + '%';
    if (a / b < 0.0001) return '＜' + format(0.01);
    if (a < b && a / b > 0.9999) return '＞' + format(99.99);
    return format((100 * a) / b);
  };
  const units = [
    [1e12, L('兆', 'T', '兆')],
    [1e9, 'B'],
    [1e6, 'M'],
    [1e3, 'K'],
    [1, ''],
  ];
  const unitFor = (n) => units.find(([factor]) => n >= factor) || units.at(-1);
  const fmt = (n, unit = unitFor(n)) => {
    const [factor, suffix] = unit;
    if (!suffix || !n) return full(n);
    const value = n / factor,
      prec = value >= 0.01 ? 2 : Math.min(6, Math.ceil(-Math.log10(value)) + 1);
    return (value < 0.000001 ? '＜0.000001' : value.toFixed(prec)) + ' ' + suffix;
  };
  const quantity = (n, unit = unitFor(n), animate = false) =>
    `<button class="num" title="${full(n)} ${L('Token · 点按切换精确值', (n === 1 ? window.YearLocale.msg('token') : window.YearLocale.msg('tokens')) + window.YearLocale.msg(' · Toggle exact value'), 'トークン · タップで正確な値に切り替え')}" data-exact="${n}" data-factor="${unit[0]}" ${animate ? 'data-number="' + n + '"' : ''}>${fmt(n, unit)}</button>`;
  const two = (x) => String(x).padStart(2, '0');
  const monthAbbr = Array.from({length:12}, (_, i) =>
    new Date(2026, i, 1).toLocaleDateString(window.YearLocale.code, { month: 'short' }));
  const md = (s) => {
    const month = +s.slice(5, 7), day = +s.slice(8);
    if (window.YearLocale.lang === 'en')
      return new Date(2026, month - 1, day).toLocaleDateString(window.YearLocale.code, { month: 'short', day: 'numeric' });
    return L(`${month} 月 ${day} 日`, `${monthAbbr[month - 1]} ${day}`, `${month}月${day}日`);
  };
  const sum = (arr) => arr.reduce((a, b) => a + b, 0);
  const esc = (str) =>
    String(str).replace(
      /[&<>"']/g,
      (s) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[s],
    );
  const pretty = (s) =>
    String(s)
      .split('/')
      .at(-1)
      .replace(/^gpt-/i, 'GPT-')
      .replace(/^claude-/i, 'Claude ')
      .replace(/^deepseek-/i, 'DeepSeek ')
      .replace(/^DeepSeek flash$/i, 'DeepSeek Flash')
      .replace(/^gemini-/i, 'Gemini ')
      .replace(/^glm-/i, 'GLM-')
      .replace(
        /-(astra|sol|luna|flash|pro|codex|neon|carbon|argon)\b/gi,
        (_, t) => ' ' + t.slice(0, 1).toUpperCase() + t.slice(1),
      )
      .replace(/^unknown$/i, L('未标明模型', 'Unknown model', 'モデル不明'));
  const safeModel = (s, withIcon = true) => (withIcon ? window.ModelReel.mark(s) : '') + esc(pretty(s));
  const arrow = `<svg aria-hidden="true" viewBox="0 0 24 24"><path d="M4 12h16m-7-7 7 7-7 7"/></svg>`;
  const title = [
    L('封面', 'Cover', '表紙'),
    L('初遇', 'First day', '出会い'),
    L('用量', 'Usage', '使用量'),
    L('工具', 'Tools', 'ツール'),
    L('同行', 'Models', 'モデル'),
    L('落笔', 'Words', '言葉'),
    L('手记', 'Notes', '手記'),
    L('模式', 'Modes', 'モード'),
    'VBTI',
    L('成本', 'Cost', '費用'),
    L('车票', 'Ticket', '乗車券'),
    L('发言', 'Message', '発言'),
    L('峰值', 'Peak', 'ピーク'),
    L('幕后', 'Behind the scenes', '舞台裏'),
  ];
  const names = {
    codex: 'Codex',
    claude: 'Claude Code',
    dsh: 'DeepSeek Harness',
    copilot: 'GitHub Copilot',
    workbuddy: 'WorkBuddy',
    opencode: 'OpenCode',
    gemini: 'Gemini CLI',
    qwen: 'Qwen Code',
    kimi: 'Kimi CLI',
    micode: 'MiMo Code',
    mimocode: 'MiMo Code',
    sclaw: 'SClaw',
    zcode: 'ZCode',
    reasonix: 'Reasonix',
    'antigravity-extension': L('Antigravity 扩展', 'Antigravity Extension', 'Antigravity 拡張機能'),
    'antigravity-cli': 'Antigravity CLI',
    cursor: 'Cursor',
    openclaw: 'OpenClaw',
  };
  const client = (s) => (Object.hasOwn(names, s) ? names[s] : s);
  const worlds = {
    OpenAI: ['openai', 'openai', 'gpt', L('白龙娘', 'White Dragon', '白竜ちゃん'), '#9af5d6'],
    DeepSeek: ['deepseek', 'deepseek', 'deepseek', L('鲸鱼娘', 'Whale Girl', 'クジラちゃん'), '#9edbff'],
    Anthropic: ['anthropic', 'claude', 'claude', L('Claude 娘', 'Claude', 'Claude ちゃん'), '#ffbf8d'],
    Google: ['google', 'gemini', 'gemini', L('Gemini 娘', 'Gemini', 'Gemini ちゃん'), '#cdbfff'],
    月之暗面: ['kimi', 'kimi', 'kimi', L('Kimi 娘', 'Kimi', 'Kimi ちゃん'), '#dab3ff'],
    通义千问: ['qwen', 'qwen', 'qwen', L('千问娘', 'Qwen', 'Qwen ちゃん'), '#fdc7ec'],
    智谱: ['glm', 'zhipu', 'glm', L('黑狐娘', 'Black Fox', '黒狐ちゃん'), '#8feeff'],
    '小米 MiMo': ['dawn', 'xiaomimimo', 'mimo', L('MiMo 兔娘', 'MiMo Bunny', 'うさぎの MiMo'), '#ffcca6'],
    腾讯混元: ['glm', 'hunyuan', 'hunyuan', L('混元娘', 'Hunyuan', 'Hunyuan ちゃん'), '#ffcf7e'],
    豆包: ['letter', 'doubao', 'doubao', L('Seed 娘', 'Seed', 'Seed ちゃん'), '#8de8ff'],
    xAI: ['kimi', 'xai', 'grok', L('Grok 娘', 'Grok', 'Grok ちゃん'), '#edbbf9'],
    MiniMax: ['anthropic', 'minimax', 'minimax', L('MiniMax 娘', 'MiniMax', 'MiniMax ちゃん'), '#ffa989'],
    Meta: ['google', 'meta', 'llama', 'Llama', '#a1dafa'],
    Mistral: ['dawn', 'mistral', 'mistral', 'Mistral', '#ffc994'],
  };
  const galleryItems = [
    ['gpt', L('GPT · 白龙娘', 'GPT · White Dragon', 'GPT · 白竜ちゃん'), 'openai'],
    ['deepseek', L('DeepSeek · 鲸鱼娘', 'DeepSeek · Whale Girl', 'DeepSeek · クジラちゃん'), 'deepseek'],
    ['claude', L('Claude · 大小姐', 'Lady Claude', 'Claude · お嬢様'), 'anthropic'],
    ['gemini', L('Gemini · 猫娘', 'Gemini · Cat Girl', 'Gemini · 猫娘'), 'google'],
    ['glm', L('GLM · 黑狐娘', 'GLM · Black Fox', 'GLM · 黒狐ちゃん'), 'glm'],
    ['grok', 'Grok', 'kimi'],
    ['kimi', 'Kimi', 'kimi'],
    ['qwen', L('通义千问', 'Qwen', 'Qwen'), 'qwen'],
    ['hunyuan', L('腾讯混元', 'Tencent Hunyuan', 'Tencent Hunyuan'), 'glm'],
    ['doubao', L('豆包 · Seed', 'Doubao · Seed', 'Doubao · Seed'), 'letter'],
    ['minimax', 'MiniMax', 'anthropic'],
    ['mistral', 'Mistral', 'dawn'],
    ['llama', 'Meta · Llama', 'google'],
    ['mimo', L('小米 MiMo', 'Xiaomi MiMo', 'Xiaomi MiMo'), 'dawn'],
  ];
  const portraits = new Set(galleryItems.map(([k]) => k));
  function setPortrait(container, index) {
    const [key, , scene] = galleryItems[index];
    container.style.setProperty('--scene', 'url("' + asset(scene) + '")');
    container.querySelector('img').src = asset('portrait-' + key);
  }
  let pictureIndex = 0;
  function gallery() {
    modal(
      L('年度 AI 伙伴', 'AI companions', '今年の AI パートナー'),
      `<p class="fine">${classic ? galleryItems.length + L(' 张经典立绘　·　点开看大图，用左右键翻页。', ' portraits · Select to enlarge. Use ← and → to browse.', '枚のイラスト。選ぶと拡大し、左右キーで切り替えられます。') : galleryItems.length + '　·　ModelCost　/　2026'}</p>
      ${offline ? '' : `<p><a class="portal" href="/portraits?lang=${window.YearLocale.code}">${L('查看全部 60 张立绘', 'Explore all 60 portraits', '全60枚のイラストを見る')} ↗</a></p>`}
      <div class="castGrid">${galleryItems.map(([key, label], i) => `<button class="castTile" data-figure="${i}"><img alt="" loading="lazy"><strong>${window.ModelReel.mark(key)}${label}</strong></button>`).join('')}</div>
      <p class="fine">${classic ? L('鲸鱼娘原型 / 上善无形　·　立绘 / ZipZipPipe、甶丶（MiMo）　·　社区同人作品　', 'Whale Girl design by 上善无形 · Fan art by ZipZipPipe and 甶丶 (MiMo) · ', 'クジラちゃん原案 / 上善无形　·　イラスト / ZipZipPipe、甶丶（MiMo）　·　ファンアート　') : 'ModelCost · ImageGen　'}<button class="inline" data-act="credits">${L('来源与授权', 'Sources & licenses', '出典とライセンス')}</button></p>`,
      'gallery',
    );
    panel.querySelectorAll('.castTile').forEach(setPortrait);
  }
  function figure(index) {
    pictureIndex = (index + galleryItems.length) % galleryItems.length;
    const [key, label] = galleryItems[pictureIndex];
    modal(
      window.ModelReel.mark(key) + label,
      `<div class="figureStage"><img alt="${esc(label)}"></div>
      <div class="castControls"><button class="minor" data-figure="${pictureIndex - 1}">← ${L('上一张', 'Previous', '前へ')}</button>
      <button class="textbtn" data-act="gallery">${L('全部立绘', 'Gallery', '一覧')}　${two(pictureIndex + 1)} / ${galleryItems.length}</button>
      <button class="minor" data-figure="${pictureIndex + 1}">${L('下一张', 'Next', '次へ')} →</button></div>
      ${data ? `<button class="castShare textbtn" data-act="shareCharacter">${L('微信分享', 'Share on WeChat', 'WeChat で共有')} · ${L('经典版', 'Classic edition', 'クラシック版')} ↗</button>` : ''}`,
      'castDetail',
    );
    setPortrait(panel.querySelector('.figureStage'), pictureIndex);
    panel.querySelector('[data-act="gallery"]').focus({ preventScroll: true });
  }
  const currentWorld = (b) => (Object.hasOwn(worlds, b) ? worlds[b] : ['cover', '', null, L('模型', 'Model', 'モデル'), '#ffda96']);

  const privacyNote = L(
    '两份年报保存在电脑上。上榜时，只提交你确认分享的统计数据。',
    'Both reports are saved on your computer. Only the statistics you confirm are submitted to the leaderboard.',
    'レポートは 2 件ともパソコンに保存されます。ランキングには公開を確認した統計だけを送信します。',
  );
  const localPrompt = L(
    '【隐私优先】请直接在本机生成年报，可以下载公开代码和依赖。先检查程序会发送什么。对话、日志、密钥、用量、费用和报告不上传、不贴进聊天。可选上传请跳过，继续本地生成。若无法避免外传或不清楚会发送什么，请不要执行该步骤，并告诉我原因。若发现已经外传，请立即停止，只说明涉及的数据类型和已知去向。',
    'Privacy first: Generate the reports locally. You may download public code and dependencies. Check what the program sends first. Do not upload conversations, logs, secrets, usage, costs or reports or paste them into chat. Skip optional uploads and continue locally. If sharing is unavoidable or the payload is unclear, skip that step and tell me why. If data has already been sent, stop immediately and report only the data types and known destinations.',
    '【プライバシー優先】公開コードと依存パッケージはダウンロードして構いません。送信内容を先に確認し、この端末でレポートを作成してください。会話、ログ、秘密鍵、使用量、費用、レポートはアップロードせず、チャットにも貼らないでください。任意の送信は省いてローカルで続けてください。送信が必須、または内容が不明な手順は実行せず、理由を教えてください。送信済みの場合は直ちに中止し、データの種類と判明した送信先だけを知らせてください。',
  ) + '\n\n' + L(
    '请用 https://github.com/Han-1413141/token-year 生成我的 2026 年 Token 和费用年报。按 README 准备 Node.js 24 和可选的 Python 3.11+，运行 node cli.mjs，汇总所有可用 AI 工具的会话和归档，去重后保存两份 HTML、统计 JSON 和 token-year-2026.entry.json。帮我回顾总用量、模型使用历程、记录到的套餐、最忙一天的任务和主力模型、昨日高峰，以及我本人最晚发消息的日期、时刻和当时在做什么。助手转交和定时任务单列。结合上下文，用 --memories 和新目录补充简短的任务手记。再看看常用语、首问特征、思考强度和 VBTI，按 AgentRates 公开价格估算人民币费用。打开两份年报，给我 token-year-2026.html 和 cost-year-2026.html 的本地链接。是否上榜由我自己决定。',
    'Use https://github.com/Han-1413141/token-year to create my 2026 token and cost reports. Follow the README to set up Node.js 24 and optional Python 3.11+. Run node cli.mjs to combine and deduplicate sessions and archives across all available AI tools. Save both HTML reports, the statistics JSON and token-year-2026.entry.json. Recap my total usage, model timeline, recorded subscription plans, the main task and model on my busiest day, yesterday’s peak, and the date, time and task when I personally messaged AI latest at night. List assistant handoffs and scheduled tasks separately. Use the conversation context, --memories and a new output folder to add brief task notes. Include favorite phrases, opening prompt patterns, reasoning effort and VBTI. Estimate the cost in CNY using published AgentRates prices. Open both reports and give me local links to token-year-2026.html and cost-year-2026.html. Leave the decision to join the leaderboard to me.',
    'https://github.com/Han-1413141/token-year で、2026 年のトークン使用量と費用の年間レポートを作成してください。README に従い、Node.js 24 と必要に応じて Python 3.11+ を用意し、node cli.mjs を実行します。利用できるすべての AI ツールの会話とアーカイブを集計し、重複を除いて HTML 2 件、統計 JSON、token-year-2026.entry.json を保存してください。年間総量、モデルの利用履歴、記録された契約プラン、最も利用した日の作業と主なモデル、昨日のピーク、一番夜遅くに私自身が送信した日時とその時の作業を振り返ってください。アシスタント間の引き継ぎと定期実行は別にまとめてください。会話の流れを踏まえ、--memories と新しい出力先を使って短い作業メモを追加してください。よく使う表現、最初の質問の特徴、推論の強度、VBTI も確認し、AgentRates の公開単価で人民元の費用を試算してください。両方を開き、token-year-2026.html と cost-year-2026.html へのローカルリンクを教えてください。ランキングへの参加は自分で決めます。',
  );
  let data = boot?.report || null,
    stops = [],
    page = 0,
    familyIndex = 0,
    modelIndex = 0,
    mode = 'year',
    anim = 0,
    noticeTimer;
  let days = [],
    first,
    last,
    models = [],
    activeBrand;
  const intro = (i, text) => `<div class="eyebrow">${two(stops.indexOf(i))}<i></i>${text}</div>`;
  const chapters = yearChapters({
    costText: boot?.costLabels?.[window.YearLocale.code],
    $,
    get: () => data,
    intro,
    full,
    fmt,
    pct,
    esc,
    safeModel,
    arrow,
    modal,
    asset,
    toast,
  });
  const moments = yearMoments({
    get: () => data,
    intro,
    full,
    fmt,
    quantity,
    pct,
    esc,
    safeModel,
    client,
    md,
    two,
    modal,
    arrow,
  });
  function toast(text) {
    const t = $('#toast');
    (box.open ? box : document.body).append(t);
    t.textContent = text;
    t.classList.add('show');
    clearTimeout(noticeTimer);
    noticeTimer = setTimeout(() => t.classList.remove('show'), 3500);
  }
  function modal(name, html, cls = '') {
    box.className = cls;
    panel.innerHTML = `<h2 id="modalTitle">${name}</h2>${html}`;
    if ((cls === 'entryBox' && !unpublished) || panel.querySelector('#sampleKind, #whichDay, #downloadJournal')) {
      panel.append(window.YearValue.caption());
    }
    if (!box.open) box.showModal();
    else $('#close').focus({ preventScroll: true });
    box.scrollTop = 0;
  }
  function start(record) {
    data = record;
    if (data) {
      days = Object.keys(data.dates).sort();
      first = days[0];
      last = days.at(-1);
      const main = data.models[0].brand;
      familyIndex = Math.max(
        0,
        data.brands.findIndex((x) => x.name === main),
      );
      modelIndex = 0;
    }
    const c = data?.activity?.codex;
    stops = [0, 1, 11, 2, 12, 3, 4, 5, 6, 13, 7, 8, 9, 10].filter((i) => {
      if (!data) return i === 0;
      if (i === 11) return !!data.activity?.latestMessage;
      if (i === 13) return !!data.activity?.background;
      if (i === 12) return !!data.dayDetails?.[data.peak];
      if (i === 5) return !!(data.word || data.activity?.phrases?.length);
      if (i === 6) return !!c?.taskCount;
      if (i === 7) return !!c?.sessions;
      if (i === 8) return !!data.vbti?.primary?.length;
      if (i === 9) return !!(data.equivalent.covered || data.billing.length || data.total);
      return true;
    });
    mode = 'year';
    go(0);
  }
  function go(index) {
    if (!stops.includes(index)) return;
    const position = stops.indexOf(index);
    const priorPage = page;
    page = index;
    window.YearLocale.chapter = index;
    window.YearLocale.sample = !!data?.demo;
    cancelAnimationFrame(anim);
    document.body.dataset.page = page;
    document.body.dataset.demo = data?.demo ? 'yes' : 'no';
    $('#badge').textContent = boot?.sampleLabel || (data?.demo ? L('示例数据', 'Sample data', 'サンプル') : data ? L('本地报告', 'Local report', 'ローカルレポート') : showcase ? L('本机预览', 'Local preview', 'ローカルプレビュー') : '');
    document.documentElement.style.setProperty('--accent', '#ffda92');
    $('#stage').querySelector('.mascot')?.remove();
    let html;
    switch (page) {
      case 0:
        html = cover();
        break;
      case 1:
        html = journey();
        break;
      case 11:
        html = moments.latest();
        break;
      case 13:
        html = moments.background();
        break;
      case 12:
        html = moments.peak();
        break;
      case 2:
        html = heat();
        break;
      case 3:
        html = tools();
        break;
      case 4:
        html = companion();
        break;
      case 5:
        html = chapters.words();
        break;
      case 6:
        html = chapters.work();
        break;
      case 7:
        html = chapters.modes();
        break;
      case 8:
        html = chapters.vbti();
        break;
      case 9:
        html = chapters.costs();
        break;
      case 10:
        html = ticket();
        break;
    }
    const art = [
      'cover',
      'kimi',
      'google',
      'glm',
      currentWorld(activeBrand?.name)[0],
      'letter',
      'qwen',
      'anthropic',
      'openai',
      'deepseek',
      'dawn',
      'letter',
      currentWorld(page === 12 ? moments.peakBrand() : null)[0],
      'deepseek',
    ][page];
    motion.show(art, page === 4 ? models[modelIndex].name : '');
    pages.innerHTML = `<section class="sheet p${page}" aria-label="${title[page]}">${html}</section>`;
    pages.scrollTop = 0;
    if ((offline || data) && (page === 0 || page === 10)) {
      pages.firstElementChild.append(window.YearValue.invitation(boardOrigin, page === 10));
    }
    if (page === 0) pages.firstElementChild.append(window.YearValue.caption());
    if (page === 2) setupHeat();
    if (page === 4) showPet(activeBrand.name);
    if (page === 10) {
      pages.querySelector('.outbound').before(window.YearValue.researchInvitation(boardOrigin));
      const top = data.models[0].name;
      const actor = window.ModelReel.scene(top).actor;
      const { sticker } = window.ModelReel.friend(actor === 'guide' ? 'collector' : actor);
      $('.ticket').append(sticker);
    }
    if (page === 12) showPet(moments.peakBrand());
    if (page !== 0 && page !== 4) countUp();
    const info = `<button class="footlink" data-act="help">${L('统计说明与隐私', 'Method & privacy', '集計方法とプライバシー')}</button>`;
    route.innerHTML =
      data && page
        ? stops
            .map((i, j) => {
              const t = title[i];
              return `<button class="stop ${i === page ? 'selected' : ''} ${j < position ? 'past' : ''}" data-go="${i}" aria-label="${t}" ${i === page ? 'aria-current="step"' : ''}><i></i><span>${t}</span></button>`;
            })
            .join('')
        : info;
    if (page) {
      if (!motion.paused() && priorPage !== page) {
        const start = route.querySelector('[data-go="' + priorPage + '"] i')?.getBoundingClientRect();
        const stop = route.querySelector('.selected i').getBoundingClientRect();
        if (start) {
          const train = document.createElement('div');
          train.id = 'tripTrain';
          train.setAttribute('aria-hidden', 'true');
          train.innerHTML =
            '<i></i><svg viewBox="0 0 36 22"><path fill-rule="evenodd" d="M1 4h22q4 0 6 3l6 9H1zm3 3v5h4V7zm7 0v5h4V7zm7 0v5h4V7zm7 0v5h5l-3-5z"/><circle cx="8" cy="19" r="2"/><circle cx="26" cy="19" r="2"/></svg>';
          train.style.top = stop.top - 15 + 'px';
          train.style.left = stop.left + 'px';
          train.style.scale = start.left < stop.left ? '1 1' : '-1 1';
          document.body.appendChild(train);
          const a = train.animate(
            [
              { left: start.left + 'px', opacity: 0 },
              { opacity: 1, offset: 0.24 },
              { opacity: 1, offset: 0.78 },
              { left: stop.left + 'px', opacity: 0 },
            ],
            { duration: 850, easing: 'ease-in-out' },
          );
          a.onfinish = () => train.remove();
        }
      }
      pager.innerHTML = `<button class="round back" data-go="${stops[position - 1]}" aria-label="${L('上一页', 'Previous page', '前のページ')}">${arrow}</button>
      <span class="counter">${two(position)} &nbsp;/&nbsp; ${two(stops.length - 1)}</span><button class="next" data-go="${stops[position + 1] ?? 0}">${position === stops.length - 1 ? L('回到起点', 'Back to start', '最初に戻る') : L('下一站', 'Next stop', '次の駅')}${arrow}</button>`;
    } else
      pager.innerHTML = `${data ? `<span class="keys"><kbd>←</kbd><kbd>→</kbd> ${L('键盘翻页', 'Turn pages', 'ページ移動')}</span>` : '<span class="edition">ModelCost<span>✦</span> &nbsp; / &nbsp; 2026</span>'}`;
    const topic = !offline && !data && page === 0
      ? '2026 ' + L('年度 Token 报告', 'Token report', '年間トークンレポート')
      : title[page];
    document.title = topic + ' · ' + L('和 AI 走过的日夜', 'My year with AI', 'AI と過ごした日々') + ' | ModelCost';
    if (page === 4 && priorPage === 3) watchHistory();
  }
  function countUp() {
    const el = $('[data-number]');
    if (!el || motion.paused()) return;
    const goal = Number(el.dataset.number),
      at = performance.now();
    function tick(now) {
      const p = Math.min(1, Math.max(0, (now - at) / 1100));
      const value = Math.round(goal * (1 - (1 - p) ** 4));
      const unit = units.find(([f]) => f === +el.dataset.factor);
      el.textContent = unit ? fmt(value, unit) : full(value);
      if (p < 1 && !motion.paused()) anim = requestAnimationFrame(tick);
      else el.textContent = unit ? fmt(goal, unit) : full(goal);
    }
    anim = requestAnimationFrame(tick);
  }
  function cover() {
    const lead = data
      ? L(`从 ${md(first)} 起，AI 陪你走过了 ${days.length} 天。`,
          window.YearLocale.msg`Since ${md(first)}, you’ve spent ${enCount(days.length, 'day')} with AI.`,
          `${md(first)}から、AI と過ごしたのは ${days.length} 日。`)
      : L('这一年，哪一个模型陪你走得最远？', 'Which model went the furthest with you this year?', '今年、いちばん長く一緒に歩んだモデルは？');
    return `<div class="topline"><em>2026</em><i></i>${L('年度 Token 报告', 'Token report', '年間トークンレポート')}</div>
    <h1>${window.YearLocale.cover}<span class="spark">✦</span></h1>
    <p class="lead">${lead}</p>
    <div class="actions"><button class="primary" data-act="${data ? 'enter' : 'generate'}">${data ? L('开启我的回顾', 'Start my recap', '振り返りを始める') : L('生成我的年报', 'Create my report', 'レポートを作成')}${arrow}</button>
    ${data ? (data.demo ? `<button class="textbtn" data-act="generate">${L('换成我的数据', 'Use my data', '自分のデータで作成')}</button>` : `<button class="textbtn" data-go="2">${L('直接看用量', 'See usage', '使用量を見る')}</button>`) : `<button class="textbtn" data-act="sample">${L('先看示例', 'View sample', 'サンプルを見る')}</button>`}</div>
    ${!offline && !data ? toDesktop() : ''}
    <div class="outbound">${valueLink()}${data?.monitor ? `<button class="portal" data-act="monitor">◷　${esc(valueText.monitor.link)}</button>` : ''}${chapters.costLink()}${data ? historyButton() : ''}${data ? `<button class="portal" data-act="share">${L('微信分享', 'Share on WeChat', 'WeChat で共有')} ↗</button>` : ''}${chapters.summaryLink()}${!data ? chapters.open('vbti/', L('去测 VBTI', 'Take the VBTI test', 'VBTI 診断')) + chapters.open('', L('ModelCost 首页', 'ModelCost home', 'ModelCost ホーム')) : ''}${!data?.demo ? `<button class="footlink entryLaunch" data-act="join">${L('直接上榜', 'Join leaderboard', 'ランキングに参加')} ↗</button>` : ''}</div>
    ${data?.warnings.length ? `<button class="warning" data-act="help">${L('部分记录需要核对 · 查看说明', 'Some records need review · See details', '一部の記録に要確認の項目があります · 詳細')}</button>` : ''}`;
  }
  function journey() {
    const span = Math.round((Date.parse(last) - Date.parse(first)) / 86400000) + 1;
    const timeline = span === 1
      ? L('短短一天，你和 AI 一起度过了', 'Time with AI', 'AI と過ごした日数は')
      : L(`这 ${span} 天里，AI 陪你度过了`, window.YearLocale.msg`Over a span of ${span} days, you used AI on`, `そこから ${span} 日間のうち、AI と過ごしたのは`);
    const streak = data.streak > 1 && data.streakStart
      ? L(`最长的一段从 ${md(data.streakStart)} 到 ${md(data.streakEnd)}，共 <strong>${data.streak} 天</strong>。`,
          window.YearLocale.msg`Your longest streak was <strong>${data.streak} days</strong>, from ${md(data.streakStart)} to ${md(data.streakEnd)}.`,
          `最長で ${md(data.streakStart)}から${md(data.streakEnd)}まで <strong>${data.streak} 日間</strong>連続で使いました。`)
      : L('日历上亮起的每一天，你都用过 AI。', 'Your calendar marks each day you used AI.', 'AI を使った日はカレンダーで振り返れます。');
    return `${intro(1, L('初次相遇', 'First encounter', '最初の出会い'))}<h2>${L(`还记得 ${md(first)} 吗？`, window.YearLocale.msg`Remember ${md(first)}?`, `${md(first)}、覚えていますか？`)}</h2>
    <p>${L('这是今年留下的第一笔用量记录。', 'That was your first usage record this year.', '今年初めて使用記録が残った日です。')}<br>${timeline}</p>
    <div class="stat"><b data-number="${days.length}">${days.length}</b> ${L('天', days.length === 1 ? window.YearLocale.msg('day') : window.YearLocale.msg('days'), '日')}</div>
    <p>${L(`有 <strong>${data.nights} 个夜晚</strong>，过了晚上十点仍有新的记录。`,
      window.YearLocale.msg`You had activity after 10 pm on <strong>${enCount(data.nights, 'night')}</strong>.`,
      `夜10時を過ぎても記録があったのは <strong>${data.nights} 晩</strong>。`)}<br>${streak}</p>
    <button class="note" data-act="help">${L('夜间按 22:00 至次日 05:00 统计，含自动任务。', 'Nights run from 10 pm to 5 am and include automated tasks.', '夜間は22時から翌朝5時まで。自動実行も含みます。')}↗</button>`;
  }
  function heat() {
    const year = mode === 'year';
    const hourly = sum(data.hours);
    // Reports predating yesterdayTotal only have a separate day total inside the report year.
    const yesterdayTotal = data.yesterdayTotal === undefined
      ? data.dates[data.yesterday] ?? hourly
      : data.yesterdayTotal;
    const n = year ? data.total : yesterdayTotal;
    const showChart = year || (n === hourly && data.hours.length === 24);
    let period = L('2026 年，你一共使用了', 'In 2026, you used', '2026年の総使用量');
    if (!year) {
      const date = md(data.yesterday);
      const extraYear = data.yesterday.startsWith(data.year + '-') ? '' : esc(data.yesterday.slice(0, 4));
      period = L(
        (extraYear ? extraYear + ' 年 ' : '') + date + '，你使用了',
        window.YearLocale.msg`Usage on ${date}${extraYear ? ', ' + extraYear : ''}`,
        (extraYear ? extraYear + '年' : '') + date + 'の使用量',
      );
    }
    let takeaway;
    if (year) {
      const highlight = data.dayDetails
        ? `<span class="dayHint">${L('点有颜色的格子，回看那一天', 'Pick a colored square to see that day', '色の付いたマスでその日の詳細を表示')}</span><button class="inline" data-go="12">${L('用量最高的一天', 'Busiest day', '使用量が最多の日')} ↗</button>`
        : L(`<strong>${md(data.peak)}</strong> 那天最忙，消耗了 ${fmt(data.dates[data.peak])} Token。`,
            window.YearLocale.msg`Your busiest day was <strong>${md(data.peak)}</strong> with ${fmt(data.dates[data.peak])} tokens.`,
            `使用量が最も多かったのは <strong>${md(data.peak)}</strong>の ${fmt(data.dates[data.peak])} トークン。`);
      takeaway = `${highlight} <button class="inline" data-act="calendar">${L('全年规律', 'Yearly patterns', '年間の傾向')} ↗</button>`;
    } else if (!showChart) {
      const reason = !hourly
        ? L('缺少小时记录', 'No hourly records', '時間別の記録なし')
        : L('分时记录与日汇总不一致。',
            window.YearLocale.msg('Hourly and daily totals differed on ') + md(data.yesterday),
            '時間別集計と日別集計が一致しません。');
      takeaway = `${reason} <button class="inline" data-act="help">${L('统计说明与隐私', 'Method & privacy', '集計方法とプライバシー')} ↗</button>`;
    } else {
      const h = data.hours.indexOf(Math.max(...data.hours));
      const share = pct(data.hours[h], n);
      takeaway = n
        ? L(`高峰出现在 <strong>${two(h)}:00 到 ${two(h + 1)}:00</strong>，占昨天的 ${share}。`,
            window.YearLocale.msg`Usage peaked at <strong>${two(h)}:00–${two(h + 1)}:00</strong>, accounting for ${share} of yesterday’s total.`,
            `ピークは <strong>${two(h)}:00〜${two(h + 1)}:00</strong>。昨日の使用量の ${share} を占めました。`)
        : L('昨天没有找到用量记录。', 'No usage was recorded yesterday.', '昨日の使用記録はありません。');
    }
    return `${intro(2, L('用量日历', 'Usage calendar', '使用カレンダー'))}<div class="switch">
    <button data-mode="year" aria-pressed="${year}">${L('全年总量', 'Full year', '年間合計')}</button>
    <button data-mode="day" aria-pressed="${!year}">${L('昨日 24 小时', 'Yesterday by hour', '昨日の24時間')}</button></div>
    ${n === null ? `<p>${esc(data.yesterday)}</p>` : `<p>${period}</p>
    <div class="stat total"><b>${quantity(n, unitFor(n), true)}</b> <span>${L('Tokens', n === 1 ? window.YearLocale.msg('token') : window.YearLocale.msg('tokens'), 'トークン')}</span></div>`}
    ${showChart ? `<div id="chart" class="${year ? 'year' : 'hours'}"></div>
    <div class="key"><output id="detail"></output><span>${L('少', 'Less', '少')} ${Array.from({ length: 6 }, (_, i) => `<i class="level${i}"></i>`).join('')} ${L('多', 'More', '多')}</span></div>` : ''}
    <p class="take">${takeaway}</p>`;
  }
  function setupHeat() {
    const chart = $('#chart'),
      year = mode === 'year';
    if (!chart) return;
    const labels = year
      ? Array.from({ length: 365 }, (_, i) => new Date(Date.UTC(2026, 0, i + 1)).toISOString().slice(0, 10))
      : data.hours.map((_, i) => two(i) + ':00');
    const display = (i) => year && window.YearLocale.lang !== 'zh' ? md(labels[i]) : labels[i];
    const values = year ? labels.map((k) => data.dates[k] || 0) : data.hours;
    const positive = values.filter((x) => x).sort((a, b) => a - b);
    function level(n) {
      if (!n) return 0;
      return (
        1 + [0.2, 0.4, 0.6, 0.8].filter((q) => n >= positive[Math.floor(q * (positive.length - 1))]).length
      );
    }
    const at = values.indexOf(Math.max(...values));
    let markup = '';
    if (year) {
      for (let i = 0; i < 12; i++) {
        const first = Math.floor(((Date.UTC(2026, i, 1) - Date.UTC(2026, 0, 1)) / 86400000 + 3) / 7);
        markup += `<span style="grid-column:${first + 1};grid-row:1">${L((i + 1) + '月', monthAbbr[i], (i + 1) + '月')}</span>`;
      }
    }
    markup += values
      .map((n, i) => {
        const pos = year ? `grid-column:${Math.floor((i + 3) / 7) + 1};grid-row:${((i + 3) % 7) + 2}` : '';
        return `<button data-i="${i}" ${year && data.dayDetails?.[labels[i]] ? `data-day="${labels[i]}" aria-haspopup="dialog"` : ''} tabindex="${i === at ? 0 : -1}" aria-label="${display(i)}${L('，', ', ', '、')}${full(n)} ${L('Token', n === 1 ? window.YearLocale.msg('token') : window.YearLocale.msg('tokens'), 'トークン')}" class="cell level${level(n)}" style="--delay:${i * (year ? 2 : 20)}ms;${pos}">${year ? '' : labels[i].slice(0, 2)}</button>`;
      })
      .join('');
    chart.innerHTML = markup;
    const cells = [...chart.querySelectorAll('button')];
    function select(i, focus = false) {
      chart.querySelector('.chosen')?.classList.remove('chosen');
      chart.querySelector('[tabindex="0"]').tabIndex = -1;
      cells[i].classList.add('chosen');
      cells[i].tabIndex = 0;
      $('#detail').innerHTML = display(i) + '  ·  ' + quantity(values[i]);
      if (focus) cells[i].focus();
    }
    for (const e of ['click', 'pointerover', 'focusin'])
      chart.addEventListener(e, (event) => {
        if (event.target.dataset.i != null) select(+event.target.dataset.i);
      });
    chart.onkeydown = (e) => {
      const step = year ? 7 : 1,
        vertical = year ? 1 : 12;
      const diff = { ArrowRight: step, ArrowLeft: -step, ArrowDown: vertical, ArrowUp: -vertical }[e.key];
      if (diff) {
        e.preventDefault();
        e.stopPropagation();
        select(Math.max(0, Math.min(values.length - 1, +e.target.dataset.i + diff)), true);
      }
    };
    select(at);
  }
  function row(c, i) {
    return `<div class="tool" style="--delay:${i * 70}ms"><span class="ico">${window.ModelReel.mark(c.name, true)}</span>
    <div><div class="toolName">${esc(client(c.name))}<small>${pct(c.total, data.total)}</small></div>
    <div class="bar"><i style="width:${Math.max(0.5, (100 * c.total) / data.total)}%"></i></div></div>
    <b>${quantity(c.total)}</b></div>`;
  }
  function tools() {
    const top = data.clients[0];
    const count = data.clients.length;
    const name = `<em>${esc(client(top.name))}</em>`;
    const share = `<strong>${pct(top.total, data.total)}</strong>`;
    return `${intro(3, L('沿途的工具', 'Your tools', '旅の道具'))}<h2>${L(
      `${count} 个工具，<br>最常用的是 ${name}`,
      count === 1 ? window.YearLocale.msg`Your one tool<br>${name}` : window.YearLocale.msg`Of ${count} tools,<br>${name} led the way`,
      `${count} 個のツールの中で<br>最も使ったのは ${name}`,
    )}</h2>
    <p>${L(`按用量计算，它占了全年的 ${share}。`, window.YearLocale.msg`It accounted for ${share} of your tokens this year.`, `年間使用量の ${share} を占めました。`)}</p>
    <div class="tools">${data.clients.slice(0, 4).map(row).join('')}</div>
    <button class="minor" data-act="all">${L(`查看全部 ${count} 个工具`, count === 1 ? window.YearLocale.msg('View tool') : window.YearLocale.msg`View all ${count} tools`, `全 ${count} 件を見る`)} ${arrow}</button>`;
  }
  function companion() {
    activeBrand = data.brands[familyIndex];
    const b = activeBrand;
    const [art, icon, pet, nickname, color] = currentWorld(b.name);
    document.documentElement.style.setProperty('--accent', color);
    models = data.models.filter((m) => m.brand === b.name);
    if (!models.length) models = data.models;
    const m = models[modelIndex] || models[0];
    const plan = data.plans.find((p) => {
      if (!p.client || p.client === 'codex') return b.name === 'OpenAI';
      return pet && [p.from, p.to].some((name) => name && window.ModelReel.scene(name).actor === pet);
    });
    const from = safeModel(b.from), to = safeModel(b.to);
    const begin = md(b.first), end = md(b.last);
    const pieces =
      b.from === b.to
        ? b.days === 1
          ? L(`${begin}，你用过 ${from}。`, window.YearLocale.msg`You used ${from} on ${begin}.`, `${begin}に ${from} を使いました。`)
          : L(`从 ${begin} 到 ${end}，首尾都有 ${from}。`, window.YearLocale.msg`You used ${from} on both ${begin} and ${end}.`, `${begin}も${end}も、使ったのは ${from}。`)
        : L(`从 ${begin} 的 ${from}，<br>到 ${end} 的 ${to}。`, window.YearLocale.msg`From ${from} on ${begin}<br>to ${to} on ${end}.`, `${begin}の ${from} から、<br>${end}の ${to} へ。`);
    const top = m.name === data.models[0].name;
    const modelInfo = L(
      `${top ? '这是你今年用量最多的模型。' : '这一年，'}它陪你走过了 <strong>${m.days} 天</strong>。`,
      window.YearLocale.msg`${top ? window.YearLocale.msg('Your most-used model this year. ') : ''}You used it on <strong>${enCount(m.days, 'day')}</strong>.`,
      `${top ? '今年最も使ったモデルです。' : '今年、'}一緒に過ごしたのは <strong>${m.days} 日</strong>。`,
    );
    const tokens = `<strong>${quantity(m.total)}</strong>`;
    return `${intro(4, L('一路同行', 'Your companions', '旅の仲間'))}<div class="brandline">${logo(icon)} ${esc(label(b.name))} <small>${pct(b.total, data.total)} · ${L(`${b.days} 天`, enCount(b.days, 'day'), `${b.days} 日`)}</small></div>
    <h2 class="model">${safeModel(m.name)}</h2>
    <p class="modelinfo">${modelInfo}<br>
    ${L(`一共用了 ${tokens} Token。`, window.YearLocale.msg`${tokens} ${m.total === 1 ? window.YearLocale.msg('token') : window.YearLocale.msg('tokens')} in total.`, `合計 ${tokens} トークン。`)}${models.length > 1 ? `<button class="inline" data-act="models">${L('切换模型', 'Switch model', 'モデルを切り替え')} ${arrow}</button>` : ''}</p>
    <div class="timeline"><p>${b.name === '其他模型' ? L('部分模型没有可识别的厂商标记。', 'Some models have no identifiable provider.', '提供元を特定できないモデルがあります。') : pieces}</p>
      ${plan ? `<small>${window.ModelReel.mark(plan.client || 'codex', true, m.name)}${esc(client(plan.client || 'codex'))} · ${esc(modelHistory.planLabel(plan.name))} ${L(`陪你走过 ${plan.days} 天。`, `· ${enCount(plan.days, 'day')}`, `を ${plan.days} 日間利用。`)} <button class="inline" data-act="plans">${L('查看套餐', 'View plans', 'プランを見る')} ${arrow}</button></small>` : ''}</div>
    <div class="brands" aria-label="${L('切换厂商', 'Switch provider', '提供元を切り替え')}">${data.brands.map((br, i) => `<button title="${esc(label(br.name))}" aria-label="${esc(label(br.name))}" aria-pressed="${i === familyIndex}" data-family="${i}">${logo(currentWorld(br.name)[1])}</button>`).join('')}</div>
    <div class="note companionNote">${historyButton()}　${L('点图标，看看别的旅伴。', 'Select an icon to meet another companion.', 'アイコンを選ぶと他の仲間に会えます。')}${pet && portraits.has(pet) ? '　' + nickname : ''}
    ${portraits.has(pet) ? `<button class="inline" data-figure="${galleryItems.findIndex(([key]) => key === pet)}">${L('看大图', 'Enlarge', '拡大')} ↗</button>` : ''}</div>`;
  }
  function showPet(brand) {
    const [, , pet, nickname] = currentWorld(brand);
    const selected = $('[data-family="' + familyIndex + '"]');
    selected?.scrollIntoView({ block: 'nearest', inline: 'nearest' });
    if (!portraits.has(pet)) return;
    const img = new Image();
    img.className = 'mascot portrait';
    img.src = asset('portrait-' + pet);
    img.alt = nickname;
    $('#stage').append(img);
  }
  function ticket() {
    const count = data.clients.length;
    return `${intro(10, L('终点站', 'Last stop', '終着駅'))}<h2>${L('这一程，谢谢同行。', 'Thanks for coming along.', '一緒に旅してくれて、ありがとう。')}</h2>
    <div class="ticket"><div class="strip">2026　${L('年度车票', 'Year pass', '年間乗車券')} <i>ModelCost &nbsp; ✦</i></div>
    <div class="pass"><b>${quantity(data.total)}</b> ${L('Tokens', data.total === 1 ? window.YearLocale.msg('token') : window.YearLocale.msg('tokens'), 'トークン')}
    <div class="pair"><span>${L(`${days.length} 个活跃日`, enCount(days.length, 'active day'), `利用 ${days.length} 日`)}</span><span>${L(`${data.nights} 个夜晚`, enCount(data.nights, 'night'), `夜間 ${data.nights} 晩`)}</span><span>${L(`${count} 个工具`, enCount(count, 'tool'), `ツール ${count} 個`)}</span></div></div>
    <div class="stub"><span>${L('年度搭档', 'Top model', '今年の相棒')}　<strong>${safeModel(data.models[0].name)}</strong></span><i></i></div></div>
    <div class="actions"><button class="primary" data-act="share">${L('微信分享', 'Share on WeChat', 'WeChat で共有')} ${arrow}</button>
      <button class="textbtn" data-act="board">${L('查看年度榜单', 'View leaderboard', '年間ランキングを見る')}</button>
      ${offline && !data.demo ? `<button class="textbtn" data-act="join">${L('直接上榜', 'Join leaderboard', 'ランキングに参加')}</button>` : ''}</div>
      <div class="outbound">${valueLink()}${chapters.open('', L('ModelCost 首页', 'ModelCost home', 'ModelCost ホーム'))}${chapters.open('vbti/', L('VBTI 画像', 'VBTI profile', 'VBTI プロフィール'))}
        <button type="button" class="portal guideLink" data-act="summary">${L('准备 ModelCost 私人日记', 'Prepare a private ModelCost journal entry', 'ModelCost の非公開日記を準備')}</button></div>`;
  }
  function help() {
    modal(
      L('这份报告怎么算？', 'How your report works', '集計方法'),
      `
   ${data?.warnings.map((w) => '<p class="notice">' + esc(label(w)) + '</p>').join('') || ''}
   <p>${data ? L('本地自然日，截至 ', 'Local calendar days through ', '現地時間での集計期間は ') + esc(data.asOf) + L('。', '. ', ' までです。') : L('按本机时区统计 2026 年。', 'The report covers 2026 in your device’s time zone. ', 'この端末のタイムゾーンで2026年を集計します。')}${L('有用量才算一个活跃日。一个夜晚从 22:00 到次日 05:00，凌晨归前一晚，按夜晚开始的年份统计。后台任务与子代理也会产生用量，天数不等于本人在场或订阅时长。', 'Any day with usage counts as active. A night runs from 22:00 to 05:00 and belongs to the date and year it starts. Background tasks and subagents also use tokens. Active days don’t measure your time at the keyboard or the length of a subscription.', '利用記録のある日をアクティブ日と数えます。夜間は22時から翌朝5時までで、日付も年も開始時点を基準にします。バックグラウンド処理やサブエージェントもトークンを使うため、日数は本人の作業日数や契約期間とは一致しません。')}</p>
   <h3>${L('最晚发言', 'Latest message by time of day', '最も遅い時刻のメッセージ')}</h3><p>${L('只比较 2026 年带发送时间的直接输入。每天从 05:00 排到次日 04:59，显示发言时的本地日期，同一分钟取较近的一天。凌晨发言天数按自然日统计。只有同一轮 Codex 的型号记录明确且一致，才写出该轮型号。缺少可识别的发言就跳过这一页。', 'Only messages you sent directly in 2026 with a recorded time count. We compare times from 05:00 through 04:59 the next morning and show the local date when you sent the message. Ties within a minute go to the more recent date. After-midnight activity is counted by calendar day. We show a Codex model only when records agree on the model for that turn. This page is skipped if no direct messages can be identified.', '2026年に本人が直接送ったメッセージのうち、送信時刻があるものを比べます。朝5時から翌朝4時59分までの順に並べ、送信時の現地日付を表示します。同じ分なら新しい日付を優先します。未明に送信した日数は暦日単位で数えます。Codex のモデル名は、そのターンの記録が明確で一致する場合のみ表示します。本人の発言を特定できない場合はこのページを省きます。')}</p>
   <h3>${L('幕后', 'Behind the scenes', '舞台裏')}</h3><p>${L('有些工具也把助手发来的任务标成用户消息。程序会检查来源、定时标记，并在本机比对发送指令和接收内容。能识别的任务单独记在「幕后」，用量仍计入总量。工具记录不完整时可能漏判，单凭一条用量记录无法确定本人何时发言。', 'Some tools mark tasks from assistants as user messages. The report checks origins and scheduling flags and compares outgoing instructions with incoming messages on your device. Identified tasks appear separately under “Behind the scenes” and still count toward total usage. Incomplete logs may hide some tasks. A usage record alone can’t tell us when you sent a message.', 'ツールによってはアシスタントからの依頼もユーザー発言として記録されます。送信元と予約実行の印を確認し、端末内で送信指示と受信内容を照合します。特定できた依頼は「舞台裏」に分け、使用量は合計に含めます。記録が不完全だと見落としもあります。使用量だけでは本人の送信時刻を判断できません。')}</p>
   <h3>${L('单日回顾', 'Daily recap', '1日の振り返り')}</h3><p>${L('按自然日合计各工具的 Token，同一型号跨工具相加。当天用量最多的模型与最晚发言那一轮的模型可能不同。日均用量只算活跃日。并列最高的日期或小时先展示最早的一次。小时合计与当天总量相符时才展示分时图。只有整小时的用量都有型号时才显示该小时的主力模型。具体时刻和单日精确用量不进入榜单与分享卡。主动勾选「全年热力图」后，分享卡会显示每天的相对用量。', 'We add up tokens by calendar day, combining usage of the same model across tools. The day’s top model may differ from the one used for your latest message. Daily averages cover active days only. Ties for peak day or hour go to the earliest. The hourly chart appears only if the hours add up to the day’s total. An hour’s top model appears only if all usage in that hour has a model. Exact times and daily totals stay off the leaderboard and share card. Select “Yearly heatmap” to include relative daily usage on the card.', '同じモデルのトークンをツール横断で合算し、暦日ごとに集計します。その日に最も使ったモデルと、最も遅い発言時のモデルが異なる場合があります。日平均はアクティブ日のみで計算します。同率のピークは最も早い日や時間帯から表示します。時間別グラフは合計が日計と一致した場合のみ、その時間帯の最多モデルは全使用分のモデルが判明した場合のみ表示します。正確な時刻や日別の実数はランキングやシェアカードに含めません。「年間ヒートマップ」を選ぶと、カードに各日の相対的な使用量が表示されます。')}</p>
   <h3>${L('数字单位', 'Number formats', '数値の単位')}</h3><p>${L('1 兆（万亿）＝ 1,000 B。1 B 为十亿，1 M 为百万，1 K 为千。点按用量数字可切换到精确值。', '1 T is one trillion (1,000 B). B means billion, M means million and K means thousand. Tap any usage figure to see the exact value.', '1兆は1,000 B、1 B は10億、1 M は100万、1 K は1,000です。使用量をタップすると正確な値に切り替わります。')}</p><h3>${L('用量与模型', 'Usage and models', '使用量とモデル')}</h3><p>${L('本地日志按响应去重，包含已记录的缓存用量。完整工具列表以实际检出的记录为准。仅在云端、被删除或未记录的用量无法还原。用量最多的模型排在前面，首末版本按有记录的日期展示，同日多版本可能没有时序。套餐按工具分别统计，以记录中可识别的套餐标签为准。', 'The report removes duplicate responses from local logs and includes recorded cache usage. The tool list reflects the logs found on this device. Cloud-only, deleted or unlogged usage can’t be recovered. Models are sorted by usage. First and last versions follow recorded dates, so versions used on the same day may be out of order. Plans are tracked separately for each tool using labels in the records.', '端末のログから応答の重複を取り除き、記録済みのキャッシュ使用量も含めます。ツール一覧は実際に見つかった記録に基づきます。クラウドだけにある記録や削除済み、未記録の使用量は復元できません。モデルは使用量順に表示します。最初と最後のバージョンは記録日で決めるため、同日に複数ある場合は順序が不明なことがあります。記録のラベルを基に、ツール別にプランを集計します。')}</p>
   <h3>${L('短句、字频和任务', 'Phrases, characters and tasks', 'フレーズ、文字頻度、タスク')}</h3><p>${L('取可识别的用户消息，覆盖 Codex、Claude Code、OpenCode、DSH、MiMo Code、WorkBuddy 和 SClaw。尽量排除系统提示、工具返回和自动消息，粘贴的文字也可能计入。用 --no-text 跳过文字统计。常用话取不超过 1,000 字符消息中重复出现的 2–18 字纯汉字句子，按消息计，一条消息内重复只算一次。年报会在本机保留最高频短句。任务按 Codex 主对话首条可识别发言粗分，同一天的日记则按当日首条发言分类。运行数据按记录到的主线程轮次统计，缺标记的字段不推断。', 'The report uses identifiable user messages from Codex, Claude Code, OpenCode, DSH, MiMo Code, WorkBuddy and SClaw. It filters system prompts, tool output and automated messages where possible. Pasted text may count. Use --no-text to skip text analysis. Frequent phrases are recurring sentences of 2–18 Chinese characters only, drawn from messages up to 1,000 characters long. Each phrase counts once per message. The most frequent phrases stay in your local report. Task categories are estimates based on the first identifiable message in each main Codex conversation. Diary entries use the first message of the day. Runtime stats use recorded main-thread turns and leave missing fields unknown.', 'Codex、Claude Code、OpenCode、DSH、MiMo Code、WorkBuddy、SClaw で本人のものと特定できた発言を使います。システム指示、ツールの出力、自動送信をできる限り除きますが、貼り付けた文章が含まれることがあります。--no-text でテキスト集計を省けます。頻出フレーズは、1,000文字以内のメッセージで繰り返し現れる漢字だけの2～18文字の文です。同じメッセージ内の繰り返しは1回と数え、最頻のフレーズを端末のレポートに保存します。タスクは Codex の各メイン会話で特定できた最初の発言から、日記はその日最初の発言から大まかに分類します。実行統計には記録されたメインスレッドのターンを使い、記録のない項目は推測しません。')}</p>
   <h3>${L('私人手记', 'Private notes', '非公開メモ')}</h3><p>${L('本机根据关键词归纳任务，找到多个时间点时会串成时间线。简短追问只回看同一工具、同一段对话里最多 12 小时的记录。高峰日的常见主题按发言条数统计。自动归纳可能有误，也可以在本机补充核实过的故事。分组用量按已核对的主对话及其子任务归入同一组，未列出的记录仍计入当天总量。手记只写入完整报告和本地 JSON，不写入微信分享图、榜单或 VBTI 日记。转发整个 HTML 会连同手记一起发出。', 'Your device groups tasks by keyword and builds a timeline when it finds multiple timestamps. For short follow-ups it looks back up to 12 hours within the same tool and conversation. Topics on your busiest day are ranked by message count. Automatic summaries can be wrong. You can add verified details locally. Grouped usage combines a verified main conversation with its subtasks. Unlisted records still count toward the daily total. Private notes appear only in the full report and the local JSON, never on WeChat cards, the leaderboard or in the VBTI diary. Sharing the full HTML also shares your notes.', '端末内でキーワードからタスクをまとめ、複数の時刻が分かれば時系列で表示します。短い追加質問では同じツールの同じ会話を最長12時間さかのぼります。ピーク日の主な話題は発言数で集計します。自動要約には誤りもあるため、確認済みの内容を端末上で追記できます。グループ別の使用量は確認済みのメイン会話とそのサブタスクをまとめた値です。一覧外の記録も日計に含めます。メモの保存先は完全版レポートとローカルの JSON のみで、WeChat のシェア画像、ランキング、VBTI 日記には含めません。HTML ファイルを丸ごと送るとメモも共有されます。')}</p>
   <h3>${L('你的数据由你决定', 'You control what you share', '共有する情報を選べます')}</h3><p>${L('分享卡默认展示总用量和活跃天数。上榜时会公开随机代号和年度总量，你也可以分享常用模型及用量、活跃天数和 Codex 运行分钟数。确认前可以预览，上榜后可在同一浏览器更新或撤回。完整年报和私人手记不参与排名。', 'Share cards show total usage and active days by default. The leaderboard publishes a random alias and your annual total. You can also share your top model and its usage, active days and Codex runtime in minutes. Preview your entry before confirming. You can update or remove it in the same browser. Full reports and personal notes stay off the leaderboard.', 'シェアカードには標準で総使用量と利用日数が表示されます。ランキングではランダムな別名と年間総量を公開します。よく使うモデルとその使用量、利用日数、Codex の稼働時間（分）も選べます。確定前にプレビューでき、同じブラウザーから更新や削除ができます。レポート本体と個人メモはランキングに含まれません。')}${chapters.summaryLink()} ${L('点开 ModelCost 或 GitHub 等外链时，年报不会把你的统计附在链接上。', 'Links to ModelCost, GitHub and other sites never include your stats.', 'ModelCost や GitHub などへの外部リンクに統計データは付加されません。')}</p>
   <h3>${L('画面与来源', 'Artwork and sources', 'イラストと出典')}</h3><p>${classic ? L('风景为本项目 AI 生成插画。经典立绘选自 ZipZipPipe 的《AI 娘化》及续作，鲸鱼娘原型来自上善无形，MiMo 兔娘来自甶丶。部分原图通过生图工具移除了白色背景。均为社区作品，授权范围请查阅各自声明。图标来自 Lobe Icons（MIT），品牌归各自权利人所有。', 'The landscapes were generated with AI for this project. Classic character art comes from ZipZipPipe’s 《AI 娘化》 series. The whale character is based on a design by 上善无形. The MiMo rabbit was created by 甶丶. An image generation tool removed white backgrounds from some originals. Check each community artist’s terms for permitted uses. Icons by Lobe Icons (MIT). All brands belong to their respective owners.', '風景は本プロジェクトのために AI で生成しました。クラシック版の立ち絵は ZipZipPipe の『AI 娘化』シリーズから、クジラ娘の原案は上善无形、MiMo のウサギ娘は甶丶によるものです。一部の原画は画像生成ツールで白い背景を除去しました。コミュニティ作品の利用条件は各作者の案内をご確認ください。アイコンは Lobe Icons（MIT）です。各ブランドの権利はそれぞれの権利者に帰属します。') : 'ModelCost · ImageGen　/　Lobe Icons · MIT'}</p>
   <div class="actions"><button class="primary" data-act="credits">${L('完整署名', 'Full credits', 'クレジット一覧')}</button>${offline ? '' : `<button class="textbtn" data-act="generate">${L('如何生成？', 'How to create a report', '作成方法')}</button>`}</div>`,
    );
  }
  const generateHash = /^#generate(?:-sample-(\d{1,2}))?$/;
  let beforeGeneration = null;
  function generate() {
    if (document.body.classList.contains('watchingHistory') || (data && !data.demo)) return;
    if (boardPage) {
      if (beforeGeneration) return backFromBoard();
      leaveBoard();
    }
    if (box.open) box.close();
    if (beforeGeneration) {
      $('#generateTitle').focus();
      return;
    }
    // Keep the actual chapter, including focused chart cells and sample selections.
    beforeGeneration = {
      chapter: pages.firstElementChild,
      scroll: pages.scrollTop,
      title: document.title,
      focus: document.activeElement,
    };
    if (!generateHash.test(location.hash)) {
      try {
        history.pushState({ generation: true }, '', data?.demo ? '#generate-sample-' + page : '#generate');
      } catch {} // An embedded file viewer may not allow history changes.
    }
    const name = L('生成你的 2026 年报', 'Create your 2026 report', '2026年のレポートを作成');
    const back = page
      ? L('上一页', 'Previous page', '前のページ')
      : L('返回封面', 'Back to cover', '表紙に戻る');
    const copyLabel = window.YearLocale.code === 'zh-TW' ? '複製提示詞' : L('复制提示词', 'Copy prompt', 'プロンプトをコピー');
    const copyIcon = '<svg aria-hidden="true" viewBox="0 0 24 24"><rect x="8" y="8" width="12" height="13" rx="2"/><path d="M15 5V4a1 1 0 0 0-1-1H5a1 1 0 0 0-1 1v11a1 1 0 0 0 1 1h1"/></svg>';
    document.title = name + ' | ModelCost';
    document.body.classList.add('creatingReport');
    $('#brand').insertAdjacentHTML('afterend',
      `<button id="generateBack" data-act="backFromGenerate" aria-label="${esc(back)}">${arrow}<span>${esc(back)}</span></button>`,
    );
    pages.innerHTML = `<section id="generateReport" aria-labelledby="generateTitle">
      <div class="makeIntro">
        <div class="makePair"><span>${esc(modelHistory.usageTitle)}</span><i>＋</i><span>${esc(modelHistory.costTitle)}</span></div>
        <h1 id="generateTitle" tabindex="-1">${esc(name)}</h1>
        ${!offline ? toDesktop() : ''}
        <p>${L('复制提示词，发给能在你电脑上运行程序的 AI 助手，让它生成两份年报。', 'Copy the prompt and send it to an AI assistant that can run programs on your computer.', 'プロンプトをコピーして、パソコンでプログラムを実行できる AI アシスタントに送ってください。')}</p>
        <p class="makePrivacy"><svg aria-hidden="true" viewBox="0 0 24 24"><path d="M12 2 4 5v6c0 5 4 9 8 11 4-2 8-6 8-11V5Z"/><path d="m8 12 3 3 5-6"/></svg>${esc(privacyNote)}</p>
      </div>
      <div class="makeTools">
        <div class="makeBar">
          <label for="prompt">${L('生成提示词', 'Report generation prompt', 'レポート作成用プロンプト')}</label>
          <button class="primary" data-act="copy">${copyIcon}${esc(copyLabel)}</button>
        </div>
        <div class="makePaper"><textarea id="prompt" readonly rows="12" spellcheck="false">${esc(localPrompt)}</textarea></div>
      </div>
      <div class="makeLinks">
        <button class="textbtn" data-act="board">${L('年度榜单', 'Leaderboard', 'ランキング')}</button>
        <button class="textbtn" data-act="invite">${esc(valueText.inviteCopy)}</button>
        ${valueLink()}
        <button class="textbtn" data-act="sample">${L('先看示例', 'View sample', 'サンプルを見る')}</button>
        <a class="textbtn" href="https://github.com/Han-1413141/token-year/blob/main/skills/year-task-editor/SKILL.md" target="_blank" rel="noopener noreferrer">${L('双版摘要技能', 'Dual-summary skill', '要約比較スキル')} ↗</a>
        <details><summary>${L('私人手记', 'Private notes', '非公開メモ')}</summary><p>${L('你的发言和 AI 的工作分开记录。有足够的上下文时，电脑会自动整理任务手记和时间线。完整报告留在本机，分享卡和榜单不含手记。', 'The report separates your messages from the AI’s work. When there’s enough context, your computer builds task notes and a timeline. The full report stays on your device. Share cards and the leaderboard exclude your notes.', '本人の発言と AI の作業を分けて記録します。情報が十分にあれば、端末内でタスクのメモとタイムラインを自動作成します。完全版レポートは端末内に残り、シェアカードやランキングにメモは含まれません。')}</p></details>
      </div>
      <div class="makeFinish">
        <div>
          <h2>${L('已经生成？', 'Already have a report?', '作成済みの方へ')}</h2>
          <p>${L('双击电脑里的 HTML 看完整年报。在年报封面点「直接上榜」，或者在这里选择同目录的 token-year-2026.entry.json。', 'Double-click the HTML file on your computer to open the full report. Select “Join leaderboard” on the cover, or choose token-year-2026.entry.json from the same folder here.', 'パソコンの HTML ファイルをダブルクリックして完全版レポートを開きます。表紙で「ランキングに参加」を選ぶか、ここで同じフォルダーにある token-year-2026.entry.json を選んでください。')}</p>
        </div>
        <div class="makeFiles" dir="ltr"><code>token-year-2026.html</code><code>cost-year-2026.html</code></div>
        <button class="minor" data-act="join">${L('直接上榜', 'Join leaderboard', 'ランキングに参加')} ${arrow}</button>
      </div>
    </section>`;
    pages.scrollTop = 0;
    $('#generateReport').append(window.YearValue.purpose('projects'));
    const guide = window.ModelReel.friend('conductor').sticker;
    $('#generateReport [data-act="copy"]').before(guide);
    $('#generateTitle').focus({ preventScroll: true });
  }
  function backFromGenerate() {
    if (!beforeGeneration) return;
    if (box.open) box.close();
    const { chapter, title, scroll, focus } = beforeGeneration;
    beforeGeneration = null;
    document.body.classList.remove('creatingReport');
    $('#generateBack').remove();
    pages.replaceChildren(chapter);
    pages.scrollTop = scroll;
    document.title = title;
    if (generateHash.test(location.hash)) {
      if (history.state?.generation) history.back();
      else {
        try { history.replaceState(null, '', location.href.split('#')[0]); } catch {}
      }
    }
    const target = focus?.isConnected && focus !== document.body
      ? focus
      : pages.querySelector('[data-act="generate"]') || $('#brand');
    target.focus({ preventScroll: true });
  }
  async function copyGeneration() {
    const field = $('#prompt');
    if (!field) return;
    try {
      await navigator.clipboard.writeText(localPrompt);
      if (!field.isConnected) return;
      toast(window.YearLocale.code === 'zh-TW' ? '已複製提示詞'
        : L('已复制生成提示词', 'Prompt copied', 'プロンプトをコピーしました'));
    } catch {
      if (!field.isConnected) return;
      field.focus();
      field.select();
      toast(L('请复制已选中的文字', 'Copy the selected text.', '選択されたテキストをコピーしてください。'));
    }
  }
  async function credits() {
    const license =
      boot?.credits ||
      (await Promise.all(
        ['portraits', 'icons', 'opencost', 'qrcode'].map(async (s) =>
          (await fetch(s + '.LICENSE.txt')).text(),
        ),
      ));
    modal(
      L('素材与授权', 'Credits and licenses', '素材とライセンス'),
      `<p>${classic ? `${L('经典版', 'Classic edition', 'クラシック版')} · <a target="_blank" rel="noopener noreferrer" href="https://www.pixiv.net/artworks/148186519">ZipZipPipe《AI 娘化》</a>${L('、上善无形、甶丶。VBTI · OpenCost contributors，MIT。', ', 上善无形 and 甶丶. VBTI · OpenCost contributors (MIT).', '、上善无形、甶丶。VBTI · OpenCost contributors（MIT）。')}` : 'ModelCost · ImageGen'}<br>    <a href="https://github.com/lobehub/lobe-icons" target="_blank" rel="noopener noreferrer">${L('图标来源', 'Icon credits', 'アイコンの出典')}</a></p>
    <pre>${esc(license.join('\n\n'))}</pre>`,
    );
  }
  const key = 'token-year-2026/board-key';
  const unpublished = offline && (showcase || boot?.preview || boot?.report?.demo);
  const personal = boot?.report && !boot.report.demo ? YearEntry.fromReport(boot.report) : null;
  let busy = false;
  let imported = null;
  let sharing = null;

  // Updates respect the scope of the previous entry. Never store the numbers themselves.
  function readSharing() {
    if (offline || sharing) return sharing;
    try {
      if (!localStorage.getItem(key)) return null;
      const mask = localStorage.getItem(key + '/scope') || '';
      return { model: mask.includes('m'), time: mask.includes('t') };
    } catch {
      return null;
    }
  }

  function rememberSharing(me) {
    sharing = me ? { model: !!me.model, time: !!me.activeDays } : null;
    try {
      if (sharing)
        localStorage.setItem(key + '/scope', (sharing.model ? 'm' : '') + (sharing.time ? 't' : ''));
      else localStorage.removeItem(key + '/scope');
    } catch {
      /* Storage may be restricted. Keep the choice in this tab. */
    }
  }
  function minutes(n) {
    return [n >= 60 && full(Math.floor(n / 60)) + L(' 小时', ' h', '時間'), n % 60 && (n % 60) + L(' 分钟', ' min', '分')]
      .filter(Boolean)
      .join(' ');
  }
  function entryDays(n) {
    return L(n + ' 天', n + (n === 1 ? window.YearLocale.msg(' day') : window.YearLocale.msg(' days')), n + '日');
  }
  function activeDayText(n) {
    return L('活跃 ' + n + ' 天', n + (n === 1 ? window.YearLocale.msg(' active day') : window.YearLocale.msg(' active days')), '利用日数 ' + n + '日');
  }
  function runtimeText(n) {
    return L('Codex 运行 ', 'Codex runtime ', 'Codex 実行時間 ') + minutes(n);
  }
  const entryUnit = L(' Token', ' tokens', ' トークン');
  const modelText = (x) => (x.modelName ? pretty(x.modelName) : x.model);
  const entryModel = (x) => window.ModelReel.mark(x.modelName || x.model) + esc(modelText(x));
  function publicAlias(entry) {
    if (!entry.github) return esc(entry.alias);
    return `<a dir="ltr" target="_blank" rel="noopener noreferrer" href="https://github.com/${encodeURIComponent(entry.github)}">@${esc(entry.github)}</a>`;
  }
  // The public page is lazy-loaded: a local report never resolves site modules or styles.
  let boardPage = null, boardStyle = null, boardRead = null;
  function loadBoardStyle() {
    if (!boardStyle) boardStyle = new Promise((resolve, reject) => {
      const sheet = document.createElement('link');
      sheet.rel = 'stylesheet';
      sheet.href = 'board.css';
      sheet.onload = resolve;
      sheet.onerror = () => { sheet.remove(); boardStyle = null; reject(); };
      document.head.append(sheet);
    });
    return boardStyle;
  }
  function leaveBoard() {
    if (!boardPage) return;
    boardRead?.abort();
    if (box.open) box.close();
    const { node, title, focus } = boardPage;
    boardPage = null;
    node.remove();
    $('#journey').inert = false;
    document.body.classList.remove('readingBoard');
    document.title = title;
    motion.resume();
    (focus?.isConnected && focus !== document.body ? focus : $('#ranking')).focus({ preventScroll: true });
  }
  function backFromBoard() {
    if (history.state?.leaderboard) return history.back();
    const previous = beforeGeneration ? (data?.demo ? '#generate-sample-' + page : '#generate') : '';
    history.replaceState(null, '', location.pathname + location.search + previous);
    leaveBoard();
  }
  async function enterBoard() {
    if (boardPage) return boardPage;
    if (box.open) box.close();
    if (location.hash !== '#board') history.pushState({ leaderboard: true }, '', '#board');
    try {
      const [{ mount }] = await Promise.all([import('./board.js'), loadBoardStyle()]);
      if (location.hash !== '#board' || boardPage) return boardPage;
      const focus = document.activeElement, title = document.title;
      const view = mount({
        esc, full, fmt, quantity, local, publicAlias, entryModel, activeDayText, runtimeText, modal,
        arrow, valueText, key, refresh: () => board(), back: backFromBoard, fromGenerate: !!beforeGeneration,
      });
      boardPage = { ...view, title, focus };
      $('#journey').inert = true;
      document.body.classList.add('readingBoard');
      document.body.append(view.node);
      document.title = view.name + ' | ModelCost';
      view.node.querySelector('h1').focus({ preventScroll: true });
      return boardPage;
    } catch {
      if (location.hash === '#board') {
        backFromBoard();
        toast(L('榜单页面未能加载，请刷新重试。', 'Could not load the leaderboard. Please reload.', 'ランキングを読み込めません。更新してください。'));
      }
      return null;
    }
  }

  // Keep the API responses unchanged and translate only known messages.
  function boardError(message) {
    const translations = {
      '请使用 JSON 格式提交。': ['Submit your entry as JSON.', 'JSON 形式で送信してください。'],
      '提交内容过大。': ['The entry is too large.', '送信データが大きすぎます。'],
      '无法读取提交内容。': ['Couldn’t read your entry.', '送信内容を読み取れませんでした。'],
      '上榜数据格式不对。请从 2026 年报重新导入用量、模型和使用时间。': ['Invalid entry. Import usage, model and time from your 2026 report again.', '登録データの形式が正しくありません。2026年のレポートから使用量、モデル、利用時間を読み込み直してください。'],
      '接口不存在。': ['Leaderboard endpoint not found.', 'ランキングの API が見つかりません。'],
      '不支持此操作。': ['This action isn’t supported.', 'この操作には対応していません。'],
      '请从排行榜所在页面访问。': ['Open the leaderboard on its own site.', 'ランキングのあるサイトからアクセスしてください。'],
      '仅支持 2026 年榜单。': ['Only the 2026 leaderboard is available.', '2026年のランキングのみ利用できます。'],
      '删除时无需提交数据。': ['Removing an entry requires no submission data.', '削除時にデータを送る必要はありません。'],
      '匿名凭据缺失或无效。': ['The anonymous credential is missing or invalid.', '匿名の認証情報がないか、無効です。'],
      '访问频繁，请稍后重试。': ['Too many requests. Try again later.', 'アクセスが集中しています。しばらくしてからお試しください。'],
      '排行榜暂不可用，请稍后重试。': ['The leaderboard is unavailable. Try again later.', '現在ランキングを利用できません。しばらくしてからお試しください。'],
    };
    return Object.hasOwn(translations, message) ? L(message, ...translations[message]) : message;
  }

  async function board(method = 'GET', submission = null) {
    if (busy) return;
    if (method === 'POST' && !YearEntry.parse(JSON.stringify(submission)))
      return toast(L('请重新选择上榜数据。', 'Select your leaderboard file again.', 'ランキング用ファイルを選び直してください。'));
    if (unpublished) {
      if (method === 'GET')
        modal(
          L('2026 用量榜', '2026 usage leaderboard', '2026年の使用量ランキング'),
          `
        <p>${L('年度榜单暂未开放。上线后，按参与者提交的全年 Token 总量排名。', 'The leaderboard isn’t open yet. Once it opens, entries will be ranked by annual token totals.', '年間ランキングはまだ公開されていません。公開後は参加者が登録した年間トークン数の順に並びます。')}</p>
        <p class="fine">${L('你可以先核对用量、模型和使用时间。当前页面不会上传数据。', 'You can review your usage, model and time here. This page won’t upload any data.', 'ここで使用量、モデル、利用時間を確認できます。このページからデータは送信されません。')}</p>
        <div class="actions"><button class="primary" data-act="join">${L('查看上榜信息', 'Preview entry', '登録内容を確認')} ${arrow}</button>
        <button class="textbtn" data-act="dismiss">${L('关闭', 'Close', '閉じる')}</button></div>`,
          'board',
        );
      return;
    }
    if (offline) {
      if (method === 'GET') window.open(boardOrigin + '/?lang=' + window.YearLocale.code + '#board', '_blank', 'noopener,noreferrer');
      return;
    }
    const read = method === 'GET';
    const view = read ? await enterBoard() : boardPage;
    if (read && (!view || busy)) return;
    boardRead?.abort();
    boardRead = null;
    const controller = new AbortController();
    if (read) {
      boardRead = controller;
      view.loading();
    } else busy = true;
    const timeout = setTimeout(() => controller.abort(), 10000);
    const action = $('#panel [data-act=submit], #panel [data-act=withdraw]');
    if (action) action.disabled = true;
    try {
      let credential;
      try { credential = localStorage.getItem(key); } catch (error) { if (!read) throw error; }
      const headers = {};
      let body;
      if (method === 'POST') {
        if (!credential) {
          credential = crypto.randomUUID();
          localStorage.setItem(key, credential);
        }
        headers['Content-Type'] = 'application/json';
        body = JSON.stringify(submission);
      }
      if (credential) headers.Authorization = 'Bearer ' + credential;
      const response = await fetch('/api/board?year=2026', {
        method,
        headers,
        body,
        credentials: 'omit',
        redirect: 'error',
        referrerPolicy: 'strict-origin',
        signal: controller.signal,
      });
      const result = await response.json();
      if (!response.ok) throw Error(result.error);
      if (method === 'DELETE') {
        localStorage.removeItem(key);
        imported = null;
      }
      if (read && boardRead !== controller) return;
      rememberSharing(result.me);
      if (!read && action?.isConnected && box.open) {
        box.close();
        if (!view) await enterBoard();
      }
      boardPage?.render(result, !read);
      if (method === 'DELETE') toast(L('已撤回你的上榜记录', 'Your entry was removed.', 'ランキングから登録を削除しました。'));
    } catch (e) {
      if (read && (boardRead !== controller || view !== boardPage)) return;
      const message = e?.name === 'SecurityError'
          ? L('请允许本机存储以管理匿名记录。', 'Allow local storage to manage your anonymous entry.', '匿名の登録を管理するには、ローカルストレージを許可してください。')
          : e.name === 'Error'
            ? boardError(e.message)
            : L('榜单暂时连不上，请稍后重新打开查看。', 'Can’t reach the leaderboard. Try opening it again later.', 'ランキングに接続できません。しばらくしてから開き直してください。');
      if (read) view.error(message);
      else toast(message);
    } finally {
      clearTimeout(timeout);
      if (read) {
        if (boardRead === controller) boardRead = null;
      } else busy = false;
      if (action) action.disabled = false;
    }
  }

  function chooseFile() {
    imported = null;
    modal(
      unpublished ? L('查看上榜信息', 'Preview entry', '登録内容を確認') : L('直接上榜', 'Join leaderboard', 'ランキングに参加'),
      `<p>${L('在个人年报里点「直接上榜」，可自动带入用量、模型和使用时间。<br>也可以选择年报同目录的上榜文件。', 'Select “Join leaderboard” in your personal report to fill in usage, model and time automatically.<br>Or choose the entry file from the same folder as the report.', '個人レポートで「ランキングに参加」を選ぶと、使用量、モデル、利用時間が自動で入ります。<br>レポートと同じフォルダーの登録用ファイルからも読み込めます。')}</p>
      <button id="entryDrop" type="button">
      <svg aria-hidden="true" viewBox="0 0 24 24"><path d="M4 15v4a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-4M12 3v12m-6-6 6-6 6 6"/></svg>
      <b>${L('选择上榜文件，或拖到这里', 'Choose an entry file or drop it here', '登録用ファイルを選択するか、ここにドロップ')}</b><span>token-year-2026.entry.json</span></button>
      <input type="file" aria-label="${L('上榜数据', 'Leaderboard entry file', 'ランキング用ファイル')}" id="entryInput" accept=".json,application/json" hidden>
      <p id="entryHint" class="fine" role="status">${unpublished ? L('榜单暂未开放，文件仅在本机读取。', 'The leaderboard isn’t open yet. This file is read only on your device. ', 'ランキングはまだ公開されていません。ファイルは端末内だけで読み込みます。') : L('文件仅在本机读取，确认后才发送所选汇总。', 'This file is read on your device. Only the summary details you select are sent, and only after you confirm. ', 'ファイルは端末内で読み込み、確認後に選択した集計情報だけを送信します。')}${L('完整年报和聊天记录不会上传。', 'Your full report and chats are never uploaded.', '完全版レポートや会話履歴は送信されません。')}</p>
      <div class="actions">
      <button class="textbtn" data-act="generate">${L('还没有年报？', 'Need a report?', 'レポートを作成する')}</button></div>`,
      'entryBox',
    );
    const input = $('#entryInput'),
      drop = $('#entryDrop'),
      hint = $('#entryHint');
    async function read(files) {
      const file = files?.[0];
      if (!file) return;
      let entry;
      try {
        if (files.length === 1 && /\.json$/i.test(file.name) && file.size <= YearEntry.maxBytes)
          entry = YearEntry.parse(await file.text());
      } catch {}
      if (!box.open || !input.isConnected) return;
      input.value = '';
      if (!entry) {
        hint.textContent = L('请选择单个 token-year-2026.entry.json。完整年报或无效文件已拦截，没有上传。', 'Choose just one token-year-2026.entry.json file. Full reports and invalid files are blocked. Nothing was uploaded.', 'token-year-2026.entry.json を1件だけ選んでください。完全版レポートや無効なファイルは受け付けません。何も送信していません。');
        hint.className = 'notice';
        return;
      }
      imported = entry;
      confirmEntry(entry);
    }
    drop.onclick = () => input.click();
    input.onchange = () => read(input.files);
    drop.ondragover = (e) => {
      e.preventDefault();
      drop.classList.add('over');
    };
    drop.ondragleave = () => drop.classList.remove('over');
    drop.ondrop = (e) => {
      e.preventDefault();
      drop.classList.remove('over');
      read(e.dataTransfer.files);
    };
  }
  function confirmEntry(x) {
    const duration = x.codexMinutes ? runtimeText(x.codexMinutes) : L('按有用量的自然日统计', 'Calendar days with usage', '利用記録のある暦日を集計');
    const localOnly = unpublished || local;
    const prior = readSharing();
    modal(
      unpublished ? L('上榜信息', 'Entry details', '登録内容') : L('参加年度榜单', 'Join the 2026 leaderboard', '年間ランキングに参加'),
      `
      <div class="eyebrow">${unpublished ? L('榜单暂未开放 · 数据仅保存在本机', 'Leaderboard closed · Saved only on this device', 'ランキング公開前 · 端末内にのみ保存') : local ? L('开发环境 · 不计入公开排名', 'Development mode · Excluded from public rankings', '開発環境 · 公開ランキングの対象外') : L('2026 · 匿名公开排名', '2026 · Anonymous public ranking', '2026年 · 匿名の公開ランキング')}</div>
      <div class="entryStats">
        <div class="entryHero"><span>${L('全年用量', 'Annual usage', '年間使用量')}</span><b>${quantity(x.total)} <small>${L('Token', 'tokens', 'トークン')}</small></b>
        <small>${full(x.total)}${entryUnit}</small></div>
        ${x.model ? `<div data-entry="model"><span>${L('最常用模型', 'Top model', '最多利用モデル')}</span><b>${entryModel(x)}</b><small>${x.modelTotal ? L('该型号 ', 'This model · ', 'このモデル ') + quantity(x.modelTotal) + entryUnit : L('模型系列', 'Model family', 'モデル系列')}</small></div>` : ''}
        ${x.activeDays ? `<div data-entry="time"><span>${L('使用时间', 'Usage time', '利用時間')}</span><b>${activeDayText(x.activeDays)}</b><small>${duration}</small></div>` : ''}
      </div>
      <p class="fine">${x.codexMinutes ? L('Codex 只累加有时长记录的主回合，包含等待，并行回合会重叠。<br>', 'Codex runtime includes only main-thread turns with recorded durations. It includes waiting time, and parallel turns may overlap.<br>', 'Codex は所要時間が記録されたメインスレッドのターンだけを合算します。待ち時間を含み、並行するターンの時間は重複します。<br>') : ''}${L('点击用量可查看精确值。聊天、任务、账号、费用和具体日期留在本机。', 'Tap a usage figure for the exact value. Chats, tasks, account details, costs and specific dates stay on your device.', '使用量をタップすると正確な値を確認できます。会話、タスク、アカウント情報、費用、具体的な日付は端末内に残ります。')}</p>
      ${x.model || x.activeDays ? `<div class="entryOptions">${x.model ? `<label><input type="checkbox" checked id="includeModel">${L('公开模型及其用量', 'Share model and usage', 'モデルと使用量を公開')}</label>` : ''}${x.activeDays ? `<label><input type="checkbox" checked id="includeTime">${L('公开使用时间', 'Share usage time', '利用時間を公開')}</label>` : ''}</div>` : ''}
      ${localOnly ? '' : `<p class="fine">${L('确认后，榜单会展示随机代号和所选数据。你可以在这个浏览器里更新或撤回，清除网站数据后将失去管理权限。', 'Once you confirm, your random alias and selected figures will be public. You can update or remove the entry from this browser until you clear site data.', '確定するとランダムな別名と選んだ数値が公開されます。サイトデータを消去するまでは、このブラウザーで更新や削除ができます。')}</p>`}
      <div class="actions"><button class="primary" data-act="submit">${unpublished ? L('保存上榜文件', 'Save entry file', '登録ファイルを保存') : L('确认上传并上榜', 'Upload and join', '送信して参加')} ${arrow}</button>
      <button class="textbtn" data-act="dismiss">${L('取消', 'Cancel', 'キャンセル')}</button>${!personal ? `<button class="textbtn entryChange" data-act="chooseFile">${L('换个文件', 'Choose another file', '別のファイルを選ぶ')}</button>` : ''}</div>`,
      'entryBox',
    );
    for (const [id, section] of [
      ['includeModel', 'model'],
      ['includeTime', 'time'],
    ]) {
      const input = $('#' + id);
      if (!input) continue;
      if (prior) input.checked = prior[section];
      input.onchange = () => {
        $('#panel [data-entry="' + section + '"]').classList.toggle('hiddenStat', !input.checked);
      };
      input.onchange();
    }
  }
  function submit() {
    const x = personal || imported;
    if (!x || !box.open || !$('#panel .entryStats')) return;
    const selected = { ...x };
    if (!$('#includeModel')?.checked) {
      delete selected.model;
      delete selected.modelName;
      delete selected.modelTotal;
    }
    if (!$('#includeTime')?.checked) {
      delete selected.activeDays;
      delete selected.codexMinutes;
    }
    if (unpublished) {
      sharing = { model: !!selected.model, time: !!selected.activeDays };
      const url = URL.createObjectURL(new Blob([JSON.stringify(selected)], { type: 'application/json' }));
      const link = document.createElement('a');
      link.href = url;
      link.download = 'token-year-2026.entry.json';
      link.click();
      setTimeout(() => URL.revokeObjectURL(url), 30000);
      toast(L('已生成上榜文件，没有上传。', 'Entry file created. Nothing was uploaded.', '登録ファイルを作成しました。何も送信していません。'));
      return;
    }
    return board('POST', selected);
  }
  // Only the site can post to its same-origin API. No data goes in the URL or browsing history.
  function transfer() {
    const target = window.open(boardOrigin + '/?lang=' + window.YearLocale.code + '#from-report', '_blank');
    if (!target) return toast(L('新窗口被拦截。请在年度榜单里选择 token-year-2026.entry.json。', 'The new window was blocked. Open the leaderboard and select token-year-2026.entry.json.', '新しいウィンドウがブロックされました。年間ランキングで token-year-2026.entry.json を選んでください。'));
    function receive(event) {
      if (event.origin !== boardOrigin || event.source !== target || event.data !== 'token-year/ready')
        return;
      stop();
      target.postMessage(JSON.stringify(personal), boardOrigin);
    }
    function stop() {
      window.removeEventListener('message', receive);
      clearTimeout(timeout);
    }
    const timeout = setTimeout(stop, 20000);
    window.addEventListener('message', receive);
  }
  function join() {
    if (personal && !unpublished) return transfer();
    const entry = personal || imported;
    if (entry) confirmEntry(entry);
    else chooseFile();
  }
  function acceptReport() {
    if (offline) return;
    if (location.hash !== '#from-report') return;
    history.replaceState(null, '', location.pathname + location.search);
    const opener = window.opener;
    if (!opener) return chooseFile();
    const timeout = setTimeout(() => {
      stop();
      chooseFile();
    }, 4500);
    function stop() {
      window.removeEventListener('message', receive);
      clearTimeout(timeout);
      window.opener = null;
    }
    function receive(event) {
      if (event.source !== opener || event.origin !== 'null') return;
      stop();
      const entry = YearEntry.parse(event.data);
      if (!entry) return chooseFile();
      imported = entry;
      confirmEntry(entry);
    }
    window.addEventListener('message', receive);
    // A file: opener has an opaque origin. Only this constant ready signal is broadcast.
    opener.postMessage('token-year/ready', '*');
  }
  function sharePortrait(key) {
    if (!window.ModelReel.classicKeys.includes(key)) return;
    if (!offline) return window.ModelReel.siteAsset(key);
    const embedded = boot?.assets?.sharePortraits?.[key];
    return embedded && boot.assets[embedded];
  }
  function share(chosen = null) {
    if (!data) return;
    const top = data.models[0];
    const defaultPortrait = galleryItems.findIndex(([id]) => id === currentWorld(top.brand)[2]);
    const entry = YearEntry.fromReport(data);
    window.openShareCard({
      modal,
      panel,
      asset,
      galleryItems,
      fmt,
      boardOrigin,
      unpublished,
      initialPortrait: chosen ?? Math.max(0, defaultPortrait),
      sharePortrait,
      characterCard: chosen !== null,
      stats: {
        total: data.total,
        days: days.length,
        nights: data.nights,
        dates: data.dates,
        model: entry?.model ? modelText(entry) : '',
        modelFamily: entry?.model,
        demo: !!data.demo,
      },
    });
    const shareActions = $('#panel .shareSetup .actions');
    if (shareActions) {
      const copy = document.createElement('button');
      copy.className = 'primary';
      copy.dataset.act = 'invite';
      copy.textContent = valueText.inviteCopy;
      const imageCopy = shareActions.querySelector('.primary');
      if (imageCopy) imageCopy.className = 'textbtn';
      shareActions.prepend(copy);
      const invitation = $('#panel .inviteInfo b');
      if (invitation && !unpublished) {
        const link = document.createElement('a');
        link.href = inviteURL;
        link.rel = 'noopener noreferrer';
        link.target = '_blank';
        link.dir = 'ltr';
        link.textContent = new URL(boardOrigin).host + ' ↗';
        invitation.replaceChildren(valueText.onPC + '   ', link);
      }
    }
  }
  const actions = {
    ...chapters.actions,
    monitor: () => window.YearValue.open(data, { origin: boardOrigin, tab: 'monitor' }),
    value: () => window.YearValue.open(data || window.SAMPLE, { origin: boardOrigin }),
    peers: () => { box.close(); window.YearValue.open(null, { origin: boardOrigin, tab: 'peers' }); },
    invite: () => invite(),
    sendPC: () => invite(true),
    history: watchHistory,
    chooseFile,
    gallery,
    help,
    generate,
    backFromGenerate,
    credits,
    share,
    shareCharacter: () => share(pictureIndex),
    enter: () => go(1),
    sample: () => {
      box.close();
      backFromGenerate();
      start(window.SAMPLE);
    },
    dismiss: () => box.close(),
    topDays: moments.topDays,
    all: () => modal(L('所有工具', 'All tools', 'すべてのツール'), `<div class="tools">${data.clients.map(row).join('')}</div>`),
    plans: () => watchHistory(true),
    models: () =>
      modal(
        esc(label(activeBrand.name)) + L(' · 模型', ' · Models', ' · モデル'),
        models
          .map(
            (m, i) =>
              `<button class="modelrow" data-model="${i}"><b>${safeModel(m.name)}</b> <span>${entryDays(m.days)}　${fmt(m.total)}</span></button>`,
          )
          .join(''),
      ),
    join,
    copy: copyGeneration,
    board: () => board(),
    submit,
    withdraw: () => board('DELETE'),
    remove: () =>
      modal(
        L('撤回上榜记录？', 'Remove your entry?', 'ランキングの登録を取り消しますか？'),
        `<p>${L('将从榜单移除你的全部上榜信息，保留这份本地报告。', 'This will remove all your information from the leaderboard. Your local report will stay on your device.', 'ランキングから登録内容をすべて削除します。端末内のレポートは残ります。')}</p><div class="actions"><button class="primary" data-act="withdraw">${L('确认撤回', 'Remove entry', '登録を取り消す')}</button><button class="textbtn" data-act="dismiss">${L('取消', 'Cancel', 'キャンセル')}</button></div>`,
      ),
  };
  $('#close').onclick = () => box.close();
  $('#brand').onclick = () => {
    backFromGenerate();
    if ((showcase || !offline) && data?.demo) start(null);
    else go(0);
  };
  $('#help').onclick = help;
  $('#ranking').onclick = () => board();
  document.addEventListener('click', async (e) => {
    const btn = e.target.closest('button');
    if (!btn) return;
    const a = btn.dataset;
    if (a.exact != null) {
      if (a.number) cancelAnimationFrame(anim);
      const value = Number(a.exact),
        exact = full(value);
      btn.textContent =
        btn.textContent === exact
          ? fmt(
              value,
              units.find(([factor]) => factor === +a.factor),
            )
          : exact;
      btn.classList.toggle('precise', btn.textContent === exact);
    }
    if (a.day) moments.detail(a.day);
    if (a.memory) moments.memory(a.memory);
    if (a.figure != null) figure(+a.figure);
    if (a.go != null) go(+a.go);
    if (a.mode) {
      mode = a.mode;
      go(2);
      $('[data-mode="' + mode + '"]').focus({ preventScroll: true });
    }
    if (a.family != null) {
      familyIndex = +a.family;
      modelIndex = 0;
      go(4);
      $('[data-family="' + familyIndex + '"]').focus({ preventScroll: true });
    }
    if (a.model != null) {
      modelIndex = +a.model;
      box.close();
      go(4);
    }
    if (a.act && Object.hasOwn(actions, a.act)) {
      try {
        await actions[a.act]();
      } catch {
        toast(L('操作未完成，请重试。', 'Couldn’t complete the action. Try again.', '処理できませんでした。もう一度お試しください。'));
      }
    }
  });
  document.addEventListener('keydown', (e) => {
    if (document.body.classList.contains('watchingHistory')) return;
    if (boardPage && !box.open) {
      if (e.key === 'Escape' && !e.defaultPrevented && !e.target.closest?.('select, input, textarea, dialog')) {
        e.preventDefault();
        backFromBoard();
      }
      return;
    }
    if (beforeGeneration && !box.open) {
      if (e.key === 'Escape' && !e.defaultPrevented && !e.target.closest?.('select')) {
        e.preventDefault();
        backFromGenerate();
      }
      return;
    }
    if (e.target.closest?.('select, input, textarea')) return;
    if (box.open && box.classList.contains('castDetail') && ['ArrowRight', 'ArrowLeft'].includes(e.key)) {
      e.preventDefault();
      figure(pictureIndex + (e.key === 'ArrowRight' ? 1 : -1));
      return;
    }
    if (box.open || e.defaultPrevented || e.altKey || e.metaKey || e.ctrlKey) return;
    if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
      e.preventDefault();
      go(stops[stops.indexOf(page) + (e.key === 'ArrowRight' ? 1 : -1)]);
    }
  });
  const resume = /^#(chapter|sample)-(\d{1,2})$/.exec(location.hash);
  const historyHash = /^#(?:sample-)?(history|plans)$/;
  const historyRoute = historyHash.exec(location.hash);
  start(!data && (resume?.[1] === 'sample' || historyRoute) ? window.SAMPLE : data);
  if (historyRoute) {
    watchHistory(historyRoute[1] === 'plans' && !!data.plans?.length);
    try { history.replaceState(null, '', location.href.split('#')[0]); } catch {}
  }
  if (resume) {
    if (stops.includes(+resume[2])) go(+resume[2]);
    try { history.replaceState(null, '', location.href.split('#')[0]); } catch {}
  }
  function syncGeneration() {
    if (!offline && location.hash === '#board') return board();
    leaveBoard();
    const match = generateHash.exec(location.hash);
    if (!match) return backFromGenerate();
    if (beforeGeneration || document.body.classList.contains('watchingHistory')) return;
    if (match[1] && !data) {
      start(window.SAMPLE);
      go(+match[1]);
    }
    generate();
  }
  window.addEventListener('hashchange', () => {
    syncGeneration();
    const next = historyHash.exec(location.hash);
    if (!next || beforeGeneration || box.open || document.body.classList.contains('watchingHistory')) return;
    // A #monitor → #sample-history link is a same-document navigation.
    document.querySelector('#mcValue[open]')?.close();
    if (!data) start(window.SAMPLE);
    watchHistory(next[1] === 'plans' && !!data.plans?.length);
    try { history.replaceState(null, '', location.href.split('#')[0]); } catch {}
  });
  syncGeneration();
  acceptReport();
  if (!offline) window.YearPeers.receive(entry =>
    window.YearValue.open(null, { origin: boardOrigin, tab: 'peers', entry }));
  if (['#value','#monitor','#habits','#execution','#business','#community','#tasks'].includes(location.hash)) {
    window.YearValue.open(data || window.SAMPLE, { origin: boardOrigin, tab: location.hash.slice(1) });
  } else if (location.hash === '#peers') {
    window.YearValue.open(data, { origin: boardOrigin, tab: 'peers' });
  }
})();
