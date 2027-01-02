// Ratios describe this report only: no population scores, billing assumptions or model calls.
export function usageSky({ total, days, months, models }) {
  if (!total || !days.length) return null;
  const known = models.filter(m => m.name !== 'unknown' && m.total > 0).sort((a, b) => b.total - a.total);
  const daySet = new Set(days.map(d => d.name));
  const sameDay = new Map();
  let linked = 0, weekend = 0;
  for (const { name, total: tokens } of days) {
    const date = new Date(name + 'T00:00:00Z');
    if ([0, 6].includes(date.getUTCDay())) weekend += tokens;
    date.setUTCDate(date.getUTCDate() - 1);
    if (daySet.has(date.toISOString().slice(0, 10))) linked++;
  }
  const dated = known.length > 0 && known.every(m => Array.isArray(m.activeDates));
  for (const m of known) for (const day of new Set(m.activeDates)) {
    if (daySet.has(day)) sameDay.set(day, (sameDay.get(day) || 0) + 1);
  }
  const count = days.length;
  const mixed = [...sameDay.values()].filter(n => n > 1).length;
  const peak = months.reduce((a, b) => b.total > a.total ? b : a, { total: 0 });
  // Ratios have separate denominators and do not sum to one. When a name is
  // missing it cannot qualify as a second model, or as the favourite.
  const axes = [[months.length, 12], [linked, count], [weekend, total], [peak.total, total],
    [dated ? mixed : null, count], [known[0]?.total ?? null, total]];
  const badge = count < 4 ? 0 : dated && mixed >= count / 2 ? 1 : weekend >= total / 2 ? 2 :
    known[0]?.total >= total * .75 ? 3 : linked >= count * .7 ? 4 : peak.total >= total / 2 ? 5 : 6;
  return { axes, known, peak, badge };
}

// Every label can be reached with Tab. Keep the SVG decorative: the buttons
// carry the exact ratios and the underlying counts, including unavailable axes.
function drawCompass({ root, axes, notes, labels, percent, focus, element, note }) {
  const shape = (type, attrs, parent) => {
    const node = document.createElementNS('http://www.w3.org/2000/svg', type);
    for (const [key, value] of Object.entries(attrs)) node.setAttribute(key, value);
    parent.append(node);
    return node;
  };
  const svg = shape('svg', { viewBox: '-100 -100 200 200', 'aria-hidden': true }, root);
  const xy = (i, r) => [Math.sin(i * Math.PI / 3) * r, -Math.cos(i * Math.PI / 3) * r];
  const points = radii => radii.map((r, i) => xy(i, r).join(',')).join(' ');
  for (const r of [96, 72, 48, 24]) shape('polygon', { points: points(axes.map(() => r)) }, svg);
  const values = axes.map(([a, b]) => a == null ? 0 : a / b * 96);
  const rays = axes.map((_, i) => {
    const [x2, y2] = xy(i, 96);
    return shape('line', { x2, y2 }, svg);
  });
  if (axes.every(([n]) => n != null)) shape('polygon', { points: points(values), class: 'ink' }, svg);
  else values.forEach((r, i) => {
    if (axes[i][0] == null) return;
    const [x2, y2] = xy(i, r);
    shape('line', { x2, y2, class: 'ink' }, svg);
  });
  const buttons = axes.map(([a, b], i) => {
    const [cx, cy] = xy(i, values[i]);
    if (a != null) shape('circle', { cx, cy, r: 3.3 }, svg);
    const button = element('button', labels[i]);
    button.append(element('strong', percent(a, b)));
    button.type = 'button';
    button.setAttribute('aria-controls', note.id);
    button.onclick = () => {
      buttons.forEach((btn, k) => {
        btn.setAttribute('aria-pressed', i === k);
        rays[k].classList.toggle('chosen', i === k);
      });
      note.textContent = notes[i];
    };
    root.append(button);
    return button;
  });
  buttons[focus].click();
}

export function createAlmanac({ cost, lang, assets, reelPortraits, element, t, date, fmt, compact, percent, money, modelName, watchHistory }) {
  const $ = s => document.querySelector(s);
  const sky = usageSky(cost);
  if (!sky) return () => {};
  const copy = almanacText[lang] || almanacText.en;
  const { axes, known, peak, badge } = sky;
  const fill = (text, vars) => text.replace(/[{](\w+)[}]/g, (_, key) => vars[key]);
  const month = peak.name ? date(peak.name) : '—';
  const model = known.length ? modelName(known[0].name) : t.unknown;
  $('.almanac').hidden = false;
  $('#skyTitle').textContent = '✧  ' + copy.sky;
  $('#badge').textContent = copy.badges[badge];
  $('#verdict').textContent = fill(copy.lines[badge], { month, mix: fmt(axes[4][0] || 0), linked: fmt(axes[1][0]), months: fmt(axes[0][0]) });
  const notes = axes.map(([a,b], i) => a == null ? copy.missing : fill(copy.notes[i], { a: fmt(a), b: fmt(b), p: percent(a,b), model, month }));
  const root = $('#compass');
  root.setAttribute('role', 'group');
  root.setAttribute('aria-label', copy.subtitle);
  $('#axisNote').after(element('small', copy.subtitle, 'skyHint'));
  drawCompass({ root, axes, notes, labels: copy.axes, percent, focus: [0,4,2,5,1,3,0][badge], element, note: $('#axisNote') });

  const reel = window.ModelReel;
  const portraits = reelPortraits ? new Map(reelPortraits) : reel.portraits(cost.models);
  const members = known.slice(0, 3);
  const crew = $('#switchCrew');
  $('.partner').hidden = !members.length;
  $('.almanac').classList.toggle('solo', !members.length);
  $('#crewTitle').textContent = '✦  ' + copy.crew;
  crew.setAttribute('aria-label', copy.crew);
  const film = $('#playFilm');
  film.textContent = '▷  ' + copy.film;
  film.onclick = () => watchHistory();
  let selected = 0;
  function showMember(index) {
    if (!members.length) return;
    selected = index;
    const row = members[index];
    const { backdrop, accent } = reel.scene(row.name);
    $('.partner').style.setProperty('--glow', accent);
    $('.partnerArt img').src = backdrop === 'dawn' ? $('.hero img').src : assets[backdrop];
    $('.partnerArt img + img').src = assets[portraits.get(row.name)] || assets['portrait-guide'];
    Array.from(crew.children).forEach((btn, i) => btn.setAttribute('aria-pressed', i === index));
    const body = $('#cardBody');
    const heading = element('h2');
    heading.append(element('bdi', modelName(row.name)));
    const span = element('p', fill(copy.share, { p: percent(row.total, cost.total) }));
    body.replaceChildren(heading, element('strong', compact(row.total) + ' Token'), span);
    if (row.cny != null) body.append(element('p', fill(copy.cost, { amount: money(row.cny) })));
    if (row.first) body.append(element('small', fill(copy.first, { date: date(row.first) })));
    if (row.days) body.append(element('small', fill(copy.day, { n: fmt(row.days) })));
  }
  members.forEach((member, i) => {
    const button = reel.decorate(element('button', '0' + (i + 1)), member.name);
    button.setAttribute('aria-label', (i + 1) + ' · ' + modelName(member.name));
    button.title = modelName(member.name);
    button.onclick = () => showMember(i);
    crew.append(button);
  });
  const maxCost = rows => rows.reduce((best, r) => r.cny > (best?.cny || 0) ? r : best, null);
  const lead = maxCost(cost.models);
  const item = maxCost(cost.breakdown);
  const story = $('#billStory');
  story.hidden = cost.cny === 0;
  $('#billStory img').src = assets.letter;
  $('#billStory h2').textContent = cost.cny == null ? t.nothing : copy.bill;
  const lines = [];
  if (cost.cny == null) lines.push(copy.unpriced);
  if (lead && known.length && lead.name !== 'unknown') {
    lines.push(fill(lead === known[0] ? copy.same : copy.different, { model, lead: modelName(lead.name), p: percent(lead.cny, cost.cny) }));
  }
  if (item) lines.push(fill(copy.billLine, { part: copy.parts[item.name] || t[item.name] || t.other, p: percent(item.cny, cost.cny) }));
  $('#billStory p').textContent = lines.join(' ');
  return () => showMember(selected);
}

const almanacText = {
  "zh-CN": {
    "sky": "使用星图 · 六个侧面",
    "axes": [
      "月份足迹",
      "次日接力",
      "周末用量",
      "高峰月",
      "同日多模",
      "头号搭档"
    ],
    "notes": [
      "12 个月里，有 {a} 个月留下了记录。",
      "有记录的 {b} 天里，{a} 天的前一天也在用 AI。",
      "周六和周日用了 {a} Token，占全年用量的 {p}。",
      "{month} 用量最高，消耗了全年 {p} 的 Token。",
      "有记录的 {b} 天里，{a} 天用到了至少两款已识别的模型。",
      "{model} 是用量最大的已知型号，占全部 Token 的 {p}。"
    ],
    "missing": "缺少型号或日期，暂不计算这个维度。",
    "badges": [
      "启程的拾星人",
      "多模型指挥家",
      "周末星航员",
      "固定搭档派",
      "长篇连载作家",
      "单月爆发选手",
      "星图漫游者"
    ],
    "lines": [
      "记录还不到四天。列车刚出站，先把这几颗星收好。",
      "有 {mix} 天不止一位搭档登场。你的 AI 工作台，像一支小乐队。",
      "至少一半的 Token 落在周末，周六日是你的第二时区。",
      "每四个 Token 里，至少三个都交给了同一个老搭档。",
      "有 {linked} 天接着前一天继续。你的故事，常常有下一集。",
      "{month} 一个月就包揽了至少一半的用量。高光来得很集中。",
      "你在 {months} 个月里留下了足迹，日历上藏着自己的星座。"
    ],
    "crew": "年度旅伴 · 按 Token 排列",
    "film": "看相遇时间线",
    "day": "相伴 {n} 天",
    "share": "占全年用量 {p}",
    "first": "初遇于 {date}",
    "cost": "估算 {amount}",
    "bill": "费用都去了哪里？",
    "billLine": "{part}占已估费用的 {p}。",
    "parts": {
      "input": "发给模型的新内容",
      "cacheRead": "再次读取已缓存的内容",
      "cacheWrite": "把内容写入缓存",
      "output": "模型生成的内容"
    },
    "same": "用量最多的 {model} 也是费用最高的型号，占已估费用的 {p}。",
    "different": "用量冠军是 {model}，费用占比最高的却是 {lead}（{p}）。",
    "unpriced": "只记录到用量，暂时无法估价。这不等于免费。",
    "subtitle": "按记录占比绘制，点按任一维度看依据。"
  },
  "zh-TW": {
    "sky": "使用星圖 · 六個側面",
    "axes": [
      "月份足跡",
      "次日接力",
      "週末用量",
      "高峰月",
      "同日多模",
      "頭號搭檔"
    ],
    "notes": [
      "12 個月裡，有 {a} 個月留下了記錄。",
      "有記錄的 {b} 天裡，{a} 天的前一天也在用 AI。",
      "週六和週日用了 {a} Token，佔全年用量的 {p}。",
      "{month} 用量最高，消耗了全年 {p} 的 Token。",
      "有記錄的 {b} 天裡，{a} 天用到了至少兩款已識別的模型。",
      "{model} 是用量最大的已知型號，佔全部 Token 的 {p}。"
    ],
    "missing": "缺少型號或日期，暫不計算這個維度。",
    "badges": [
      "啟程的拾星人",
      "多模型指揮家",
      "週末星航員",
      "固定搭檔派",
      "長篇連載作家",
      "單月爆發選手",
      "星圖漫遊者"
    ],
    "lines": [
      "記錄還不到四天。列車剛出站，先把這幾顆星收好。",
      "有 {mix} 天不止一位搭檔登場。你的 AI 工作臺，像一支小樂隊。",
      "至少一半的 Token 落在週末，週六日是你的第二時區。",
      "每四個 Token 裡，至少三個都交給了同一個老搭檔。",
      "有 {linked} 天接著前一天繼續。你的故事，常常有下一集。",
      "{month} 一個月就包攬了至少一半的用量。高光來得很集中。",
      "你在 {months} 個月裡留下了足跡，日歷上藏著自己的星座。"
    ],
    "crew": "年度旅伴 · 按 Token 排列",
    "film": "看相遇時間線",
    "day": "相伴 {n} 天",
    "share": "佔全年用量 {p}",
    "first": "初遇於 {date}",
    "cost": "估算 {amount}",
    "bill": "費用都去了哪裡？",
    "billLine": "{part}佔已估費用的 {p}。",
    "parts": {
      "input": "發給模型的新內容",
      "cacheRead": "再次讀取已快取的內容",
      "cacheWrite": "把內容寫入快取",
      "output": "模型生成的內容"
    },
    "same": "用量最多的 {model} 也是費用最高的型號，佔已估費用的 {p}。",
    "different": "用量冠軍是 {model}，費用佔比最高的卻是 {lead}（{p}）。",
    "unpriced": "只記錄到用量，暫時無法估價。這不等於免費。",
    "subtitle": "按記錄佔比繪製，點按任一維度看依據。"
  },
  "en": {
    "sky": "Usage constellation",
    "axes": [
      "Months",
      "Next day",
      "Weekend",
      "Peak month",
      "Multi-model",
      "Favourite"
    ],
    "notes": [
      "Activity in {a} of the 12 months.",
      "On {a} of {b} active days you also used AI the day before.",
      "Saturdays and Sundays account for {a} tokens ({p}).",
      "{month} was the busiest month with {p} of all tokens.",
      "At least two named models on {a} of {b} active days.",
      "{model} leads the named models with {p} of all tokens."
    ],
    "missing": "Missing names or dates. This measure is unavailable.",
    "badges": [
      "First light",
      "Orchestra conductor",
      "Weekend voyager",
      "The steady duo",
      "Serial storyteller",
      "A month on fire",
      "Star mapper"
    ],
    "lines": [
      "Fewer than four days on the map. Keep these first stars.",
      "On {mix} days you called on more than one model. That’s a small orchestra.",
      "At least half of your tokens landed on weekends. A time zone of your own.",
      "At least three in every four tokens went to the same model.",
      "On {linked} days you picked up from the day before. There’s always another chapter.",
      "{month} alone took at least half of your tokens. Quite an encore.",
      "Your trail stretches across {months} months. A constellation of your own."
    ],
    "crew": "Companions by token volume",
    "film": "Watch the timeline",
    "day": "{n} days together",
    "share": "{p} of all tokens",
    "first": "First met · {date}",
    "cost": "Estimate · {amount}",
    "bill": "Where did the cost go?",
    "billLine": "{part} · {p} of the estimate.",
    "parts": {
      "input": "New input",
      "output": "Generated output",
      "cacheRead": "Reusing cached content",
      "cacheWrite": "Writing content to cache"
    },
    "same": "{model} leads on both volume and estimated cost ({p} of cost).",
    "different": "{model} leads by volume, but {lead} accounts for the most cost ({p}).",
    "unpriced": "Usage was recorded but could not be priced. This does not mean it was free.",
    "subtitle": "Ratios, not scores. Select an axis for the numbers."
  },
  "ja": {
    "sky": "利用の星図",
    "axes": [
      "利用月",
      "連日利用",
      "週末利用",
      "ピーク月",
      "併用日",
      "相棒"
    ],
    "notes": [
      "12か月のうち{a}か月に記録があります。",
      "利用した{b}日のうち{a}日は前日も使いました。",
      "土日には合計{a}トークン（{p}）を使いました。",
      "最多の{month}だけで全体の{p}を使いました。",
      "利用した{b}日のうち{a}日は複数の既知モデルを使いました。",
      "既知モデルの首位は{model}で、全体の{p}です。"
    ],
    "missing": "モデル名か日付が不足しています。",
    "badges": [
      "星を拾う旅人",
      "指揮者",
      "週末の航海士",
      "名コンビ",
      "連載作家",
      "一か月の主役",
      "星図の旅人"
    ],
    "lines": [
      "記録はまだ4日未満。旅は始まったばかりです。",
      "複数の相棒が登場したのは{mix}日。小さな楽団ですね。",
      "利用量の半分以上は週末でした。",
      "4トークンのうち3つ以上を同じ相棒に託しました。",
      "前日から続けて使ったのは{linked}日。物語は続きます。",
      "{month}だけで全体の半分以上を使いました。",
      "{months}か月の足跡があなたの星座を描きます。"
    ],
    "crew": "年間の相棒 · 利用量順",
    "film": "出会いを振り返る",
    "day": "一緒に{n}日",
    "share": "全体の{p}",
    "first": "初対面 · {date}",
    "cost": "推定 {amount}",
    "bill": "費用の内訳は？",
    "billLine": "{part}が推定額の{p}です。",
    "parts": {
      "input": "新しい入力",
      "output": "出力",
      "cacheRead": "キャッシュの再利用",
      "cacheWrite": "キャッシュへの書き込み"
    },
    "same": "{model}が利用量でも推定費用（{p}）でも首位です。",
    "different": "利用量の首位は{model}、推定費用の首位は{lead}（{p}）です。",
    "unpriced": "利用記録はありますが見積もれません。無料という意味ではありません。",
    "subtitle": "各軸を選ぶと割合の根拠がわかります。"
  }
};
