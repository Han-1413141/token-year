// Private, read-only views over the report. Sharing and ranking have independent projections.
function yearMoments({
  get,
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
}) {
  const L = window.YearLocale.pick;
  const interval = (h) => two(h) + ':00 – ' + two(h + 1) + ':00';
  const dayName = (d) =>
    new Date(d + 'T12:00:00').toLocaleDateString(L('zh-CN', 'en-US', 'ja-JP'), { weekday: 'long' });
  const tokens = (n) => L('Token', n === 1 ? window.YearLocale.msg('token') : window.YearLocale.msg('tokens'), 'トークン');
  const highHour = (hours) => hours.indexOf(Math.max(...hours));
  const isNight = (minute) => minute < 300 || minute >= 1320;
  const known = (m) => m?.name && m.name !== 'unknown';
  function peakBrand() {
    const data = get(),
      top = data.dayDetails[data.peak].models[0];
    return data.models.find((m) => m.name === top.name)?.brand;
  }

  // Personal notes keep their original wording, even if they match a built-in label.
  function storyText(data, story, text) {
    return esc(data.demo || story.inferred ? window.YearLocale.label(text) : text);
  }

  function memoryBlock(kind) {
    const data = get();
    const story = data.memories?.[kind];
    if (!story) return '';
    const link = story.steps?.length
      ? `<button class="memoryOpen" data-memory="${kind}" aria-haspopup="dialog">${story.inferred
        ? L('自动归纳 · 展开时间线', 'View auto-generated timeline', '自動作成のタイムラインを見る')
        : L('展开时间线', 'View timeline', 'タイムラインを見る')} ${arrow}</button>`
      : story.inferred
        ? `<span class="memoryHint">${L('按关键词归类', 'Grouped by keyword', 'キーワードで分類')}</span>`
        : '';
    return `<aside class="memory" aria-label="${L('任务摘要', 'Task summary', '作業の概要')}">
       <div><h3>${storyText(data, story, story.title)}</h3>${link}</div>
       <p>${storyText(data, story, story.summary)}</p>
     </aside>`;
  }

  const labels = {
    latest: () => L('你发出的消息', 'Your message', 'あなたのメッセージ'),
    peak: () => L('用量最高的一天', 'Your busiest day', '使用量が最多の日'),
    background: () => L('AI 的工作记录', 'AI at work', 'AIの作業記録'),
  };
  function memoryDate(data, kind) {
    if (kind === 'peak') return data.peak;
    return data.activity?.[kind === 'latest' ? 'latestMessage' : 'background']?.date;
  }
  function memory(kind) {
    if (!Object.hasOwn(labels, kind)) return;
    const data = get(),
      story = data.memories?.[kind];
    if (!story?.steps?.length) return;
    const date = memoryDate(data, kind);
    const text = (value) => storyText(data, story, value);
    const source = data.demo
      ? L('示例故事', 'Sample story', 'サンプル')
      : story.inferred
        ? L('按关键词自动归纳', 'Summarized from keywords', 'キーワードから自動要約')
        : L('私人手记', 'Private note', '自分用メモ');
    const caveat = story.inferred && kind === 'peak'
      ? L('发言次数不代表各项任务的 Token 用量。', ' Message counts don’t indicate token usage per task.', 'メッセージ数から作業ごとのトークン使用量は分かりません。')
      : '';
    const groups = story.groups
      ? `<div class="recallGroups">
      ${story.groups.map(([name, n]) => `<div><span>${text(name)}</span><strong>${quantity(n)}</strong><small>${pct(n, data.dates[date])}</small></div>`).join('')}
      <p class="fine">${L(
        '按主对话归类，含对应子任务。占比以当天总量为准，只列出已核对的项目。',
        'Each conversation includes its subtasks. Percentages are shares of the day’s total. Only verified items are shown.',
        '関連するサブタスクを含め、元の会話ごとに集計しました。割合はその日の総使用量に対するものです。確認済みの項目のみ表示しています。',
      )}</p>
      </div>`
      : '';
    modal(
      text(story.title),
      `
      <div class="recallDate">${md(date)}　·　${labels[kind]()}　·　${source}</div>
      <p class="recallText">${text(story.summary)}${caveat}</p>
      ${groups}
      <ol class="recallList">${story.steps.map(([t, note]) => `<li><time>${t.startsWith('前晚 ') ? `<small>${L('前晚', 'Night before', '前夜')}</small>` : ''}${esc(t.slice(-5))}</time><span>${text(note)}</span></li>`).join('')}</ol>
      <div class="momentLinks">${data.dayDetails?.[date] ? `<button class="minor" data-day="${esc(date)}">${L('当天用量', 'That day’s usage', 'その日の使用量')} ${arrow}</button>` : ''}<button class="footlink" data-act="dismiss">${L('返回年报', 'Back to report', '年次レポートに戻る')}</button></div>`,
      'recallDialog',
    );
  }

  function memoryLinks(date) {
    const data = get();
    return Object.keys(labels)
      .map((kind) => {
        if (date !== memoryDate(data, kind)) return '';
        const note = data.memories?.[kind];
        if (!note?.steps?.length) return '';
        return `<button class="recallLink" data-memory="${kind}"><span>${labels[kind]()}</span>${storyText(data, note, note.title)} ${arrow}</button>`;
      })
      .join('');
  }

  function nightLine(minute) {
    // Use a full daytime scale if the latest record falls before the evening.
    const night = isNight(minute);
    const start = night ? 22 : 5,
      end = night ? 29 : 22;
    const ticks = night ? [22, 24, 26, 29] : [5, 11, 17, 22];
    const time = minute / 60 + (minute < 300 ? 24 : 0);
    const position = (h) => (100 * (h - start)) / (end - start) + '%';
    return `<div class="nightLine" aria-hidden="true" style="--at:${position(time)}">
      <i class="pin"></i>
      ${ticks.map((h) => `<span style="left:${position(h)}">${two(h % 24)}:00</span>`).join('')}
    </div>`;
  }

  const stamp = (minute) => two(Math.floor(minute / 60)) + ':' + two(minute % 60);
  function momentLinks(date, help) {
    return `<div class="momentLinks">${get().dayDetails?.[date] ? `<button class="minor" data-day="${esc(date)}">${L('回看这一天', 'Revisit this day', 'この日を振り返る')} ${arrow}</button>` : ''}<button class="footlink" data-act="help">${help} ↗</button></div>`;
  }
  function latest() {
    const { date, minute, client: source, model, afterMidnightDays } = get().activity.latestMessage;
    const hour = Math.floor(minute / 60);
    const clock = hour < 5 ? L('凌晨', 'After midnight', '未明')
      : hour < 12 ? L('上午', 'Morning', '午前')
      : hour < 18 ? L('下午', 'Afternoon', '午後')
      : L('晚上', 'Evening', '夜');
    const day = md(date);
    const app = `<strong>${esc(client(source))}</strong>`;
    const modelName = model ? `<strong>${safeModel(model)}</strong>` : '';
    const message = L(
      `你在 ${app} 发出了这条消息。${model ? `这一轮用的是 ${modelName}。` : ''}`,
      window.YearLocale.msg`You sent this message in ${app}${model ? window.YearLocale.msg` using ${modelName}` : ''}.`,
      `${app}から送ったメッセージです。${model ? `このとき使ったモデルは${modelName}でした。` : ''}`,
    );
    const count = esc(afterMidnightDays);
    const more = afterMidnightDays
      ? `<p class="dawnNote">${L(
        `这一年，有 <strong>${count} 天</strong>，你在零点到凌晨五点之间给 AI 发过消息。`,
        window.YearLocale.msg`You messaged AI between midnight and 5 am on <strong>${count} ${afterMidnightDays === 1 ? window.YearLocale.msg('night') : window.YearLocale.msg('nights')}</strong> this year.`,
        `今年、午前0時から5時までにAIにメッセージを送った日は<strong>${count}日</strong>ありました。`,
      )}</p>`
      : '';
    return `${intro(11, L('你发给 AI 的最晚一条消息', 'The latest you messaged AI', '一番遅い時間にAIに送ったメッセージ'))}
      <h2>${L(day + clock, day + ' · ' + clock, day + 'の' + clock)}</h2>
      <div class="momentClock">${stamp(minute)}</div>
      ${nightLine(minute)}
      ${memoryBlock('latest')}
      <p class="momentStory">${message}</p>${more}
      ${momentLinks(date, L('每天从早上 5 点算起', 'Each day starts at 5 am', '1日の区切りは午前5時'))}`;
  }

  function background() {
    const { date, minute, client: source, kind, sender } = get().activity.background;
    const night = isNight(minute);
    const name = `<strong>${esc(client(source))}</strong>`;
    const from = sender ? `<strong>${esc(client(sender))}</strong>` : '';
    const event =
      kind === 'relay'
        ? sender
          ? L(`${name} 接过了 ${from} 交来的任务。`, window.YearLocale.msg`${name} took over a task from ${from}.`, `${name}が${from}から作業を引き継ぎました。`)
          : L(`${name} 收到了一项转交的任务。`, window.YearLocale.msg`A task was handed off to ${name}.`, `${name}が作業を引き継ぎました。`)
        : L(`${name} 按约定的时间收到了任务。`, window.YearLocale.msg`${name} received a task right on schedule.`, `予定の時刻に${name}がタスクを受け取りました。`);
    return `${intro(13, night ? L('AI 的夜班', 'AI on the night shift', 'AIの夜勤') : labels.background())}
      <h2>${night ? L('夜深了，灯还亮着', 'The lights were still on', '夜更けにともる明かり') : L('你交给 AI 的事', 'What you left to AI', 'AIに任せたこと')}</h2>
      <div class="shiftTime"><span>${md(date)}</span><time>${stamp(minute)}</time></div>
      <p class="momentStory">${event}</p>
      ${memoryBlock('background')}
      ${momentLinks(date, L('这段时间如何统计', 'How this time is counted', 'この時間の集計方法'))}`;
  }

  function peak() {
    const data = get(),
      date = data.peak,
      total = data.dates[date],
      day = data.dayDetails[date];
    const top = day.models[0],
      active = Object.keys(data.dates).length;
    const multiple = (total / (data.total / active)).toFixed(1);
    const comparison =
      active > 1
        ? L(
          `这一天的用量是活跃日平均的 <strong>${multiple} 倍</strong>。`,
          window.YearLocale.msg`You used <strong>${multiple}×</strong> your average for active days.`,
          `この日の使用量は、利用日の平均の<strong>${multiple}倍</strong>でした。`,
        )
        : L('这是你今年留下用量记录的一天。', 'This was your only day with recorded usage this year.', '今年、使用量が記録されたのはこの日だけでした。');
    let share = '';
    if (known(top)) {
      const model = `<strong>${safeModel(top.name)}</strong>`;
      const amount = `<strong>${quantity(top.total)}</strong>`;
      const ratio = `<strong>${pct(top.total, total)}</strong>`;
      share = L(
        `${model} 用了 ${amount} Token，占当天的 ${ratio}。`,
        window.YearLocale.msg`${model} used ${amount} ${tokens(top.total)}, ${ratio} of the day’s total.`,
        `${model}で使ったのは${amount}トークン。この日の総使用量の${ratio}でした。`,
      );
    }
    let hourStory = '';
    if (day.hours) {
      const h = highHour(day.hours);
      const amount = quantity(day.hours[h]);
      hourStory = `<div class="peakBand">
        <div class="peakSpark" aria-hidden="true">${bars(day.hours, false)}</div>
        <p>${L('最忙的一小时', 'Busiest hour', '最も忙しかった時間帯')}　<strong>${interval(h)}</strong><br>${L(
          `这一小时就用了 ${amount} Token。`,
          window.YearLocale.msg`${amount} ${tokens(day.hours[h])} in just one hour.`,
          `この1時間だけで${amount}トークン使いました。`,
        )}</p>
      </div>`;
    }
    const dayLabel = md(date);
    return `${intro(12, L('单日最高用量', 'Peak daily usage', '1日の最大使用量'))}
      <h2>${L(`${dayLabel}，最忙的一天。`, window.YearLocale.msg`${dayLabel}, your busiest day`, `${dayLabel}、いちばん忙しかった日。`)}</h2>
      <div class="stat total"><b>${quantity(total, undefined, true)}</b><span>${L('Tokens', total === 1 ? window.YearLocale.msg('Token') : window.YearLocale.msg('Tokens'), 'トークン')}</span></div>
      ${memoryBlock('peak')}
      <p class="momentStory">${comparison}${share ? '<br>' + share : ''}</p>
      ${hourStory}
      <div class="momentLinks"><button class="minor" data-day="${esc(date)}">${L('查看当天明细', 'View day details', 'この日の内訳')} ${arrow}</button>${active > 1 ? `<button class="footlink" data-act="topDays">${L('看看其他高峰日', 'Other busy days', 'ほかの忙しい日を見る')} ↗</button>` : ''}</div>`;
  }

  function bars(hours, interactive) {
    const max = Math.max(...hours);
    return hours
      .map((n, h) => {
        const style = `style="--fill:${((100 * n) / max).toFixed(4)}%;--delay:${h * 17}ms"`;
        const mark = n ? `<i class="${n === max ? 'gold' : ''}" ${style}></i>` : '<i hidden></i>';
        if (!interactive) return mark;
        return `<button data-hour="${h}" aria-label="${interval(h)}${L('，', ', ', '、')}${full(n)} ${tokens(n)}" tabindex="${h === highHour(hours) ? 0 : -1}">${mark}</button>`;
      })
      .join('');
  }
  function bindHours(hours, leaders) {
    const chart = document.querySelector('#dayHours'),
      info = document.querySelector('#hourInfo');
    const buttons = [...chart.children],
      busiest = highHour(hours);
    function select(h, focus = false) {
      chart.querySelector('[tabindex="0"]').tabIndex = -1;
      buttons[h].tabIndex = 0;
      info.textContent =
        (hours[h] === hours[busiest] ? L('高峰　', 'Peak ', 'ピーク　') : '') +
        interval(h) + '　·　' + full(hours[h]) + ' ' + tokens(hours[h]);
      const top = leaders?.[h];
      if (known(top)) {
        const model = document.createElement('span');
        model.innerHTML = `${safeModel(top.name)}　${pct(top.total, hours[h])}`;
        info.append(model);
      }
      if (focus) buttons[h].focus({ preventScroll: true });
    }
    for (const type of ['click', 'pointerover', 'focusin'])
      chart.addEventListener(type, (event) => {
        const target = event.target.closest('button');
        if (target) select(+target.dataset.hour);
      });
    chart.onkeydown = (e) => {
      const step = { ArrowLeft: -1, ArrowRight: 1 }[e.key];
      if (!step) return;
      e.preventDefault();
      select(Math.min(23, Math.max(0, +e.target.dataset.hour + step)), true);
    };
    select(busiest);
  }
  function ranking(rows, total, format) {
    return rows
      .map(
        (r) =>
          `<div class="dailyRow"><span>${format(r.name)}</span><b>${quantity(r.total)}</b><small>${pct(r.total, total)}</small><i style="width:${(100 * r.total) / total}%"></i></div>`,
      )
      .join('');
  }
  function topDays() {
    const { dates, dayDetails } = get();
    const order = Object.keys(dates)
      .sort((a, b) => dates[b] - dates[a] || a.localeCompare(b))
      .slice(0, 5);
    modal(
      L('用量最高的几天', 'Your busiest days', '使用量が多かった日'),
      `<p class="fine">${L(
        '按全天 Token 排序，列出当天用量最多的模型。点日期查看明细。',
        'Days are ranked by total tokens, with the most-used model for each day. Select a date for details.',
        '1日のトークン使用量が多い順に、その日最も使ったモデルを表示します。日付を選ぶと内訳が見られます。',
      )}</p>
      ${order
        .map((date) => {
          const top = dayDetails[date].models[0];
          return `<button class="topDay" data-day="${esc(date)}"><span>${md(date)}</span><span>${known(top) ? safeModel(top.name) : ''}</span><b>${fmt(dates[date])}</b>${arrow}</button>`;
        })
        .join('')}`,
      'dailyDialog',
    );
  }
  function detail(date) {
    const data = get();
    if (!data?.dayDetails || !Object.hasOwn(data.dayDetails, date) || !/^\d{4}-\d\d-\d\d$/.test(date)) return;
    const { models, clients, hours } = data.dayDetails[date];
    const total = data.dates[date],
      rank = Object.values(data.dates).filter((n) => n > total).length + 1;
    const day = md(date), weekday = dayName(date), share = pct(total, data.total);
    modal(
      L(`${day}　${weekday}`, `${weekday}, ${day}`, `${day}（${weekday}）`),
      `
      <div class="dailyTotal"><strong>${quantity(total)} ${tokens(total)}</strong><span>${L(
        `全年单日第 ${rank} 名　·　占全年 ${share}`,
        window.YearLocale.msg`#${rank} by daily usage · ${share} of the year’s total`,
        `1日の使用量は年間${rank}位　·　年間の${share}`,
      )}</span></div>
      ${memoryLinks(date)}
      ${
        hours
          ? `<div class="dailyClock">
        <output id="hourInfo" aria-live="polite"></output>
        <div id="dayHours" role="group" aria-label="${L('每小时用量，按左右键查看', 'Hourly usage. Use the left and right arrow keys to explore.', '時間別の使用量。左右の矢印キーで移動できます。')}">${bars(hours, true)}</div>
        <div class="timeTicks" aria-hidden="true"><span>00:00</span><span>06:00</span><span>12:00</span><span>18:00</span><span>24:00</span></div>
      </div>`
          : ''
      }
      <div class="dailyColumns"><div><h3>${L('模型用量', 'By model', 'モデル別の使用量')}</h3>${ranking(models, total, safeModel)}</div>
      <div><h3>${L('工具用量', 'By tool', 'ツール別の使用量')}</h3>${ranking(clients, total, (s) => window.ModelReel.mark(s, true) + esc(client(s)))}</div></div>
      <div class="momentLinks">${Object.keys(data.dates).length > 1 ? `<button class="minor" data-act="topDays">${L('用量最高的几天', 'Your busiest days', '使用量が多かった日')} ↗</button>` : ''}<button class="footlink" data-act="dismiss">${L('返回年报', 'Back to report', '年次レポートに戻る')}</button></div>`,
      'dailyDialog',
    );
    if (hours) bindHours(hours, data.dayDetails[date].hourLeaders);
  }
  return { latest, background, peak, peakBrand, detail, topDays, memory };
}
