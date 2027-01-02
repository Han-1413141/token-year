import { albums, award, portrait } from './awards.js';

// The public page consumes the same response as the entry dialog. No second data source.
export function mount({
  esc, full, fmt, quantity, local, publicAlias, entryModel, activeDayText, runtimeText, modal,
  arrow, valueText, key, refresh, back, fromGenerate,
}) {
  const { pick: t, code } = window.YearLocale;
  const { mark, scene } = window.ModelReel;
  const name = t('年度星轨榜', 'Starlight leaderboard', '星のランキング');
  const generate = t('生成我的年报', 'Create my report', 'レポートを作成');
  const rules = t('上榜规则', 'How it works', '参加方法');
  const join = t('直接上榜', 'Join leaderboard', 'ランキングに参加');
  const boardLabel = t('年度用量榜', 'Annual rankings', '年間ランキング');
  const topModel = t('最常用模型', 'Top model', '最多利用モデル');
  const entryCount = count => full(count) + t(' 条记录', count === 1 ? ' entry' : ' entries', '件');
  const node = document.createElement('main');
  node.id = 'annualBoard';
  node.setAttribute('aria-labelledby', 'boardTitle');
  const get = s => node.querySelector(s);
  node.innerHTML = `
    <div class="railHero">
      <div class="railInner">
        <div class="railNav">
          <button class="railBack">${arrow}${fromGenerate ? t('返回生成页', 'Back to setup', '作成画面に戻る') : t('返回年报', 'Back to report', 'レポートに戻る')}</button>
          <span dir="ltr">Model<b>Cost</b></span>
          <button class="railRules">${rules}</button>
        </div>
        <div class="railHeading">
          <div class="railOverline" dir="ltr">✦　TOKEN YEAR　<i></i>　2026</div>
          <h1 tabindex="-1" id="boardTitle">${name}</h1>
          <p>${t('按全年 Token 排名，和常用 AI 领个称号。', 'Ranked by annual tokens. Meet the title you share with your top AI.', '年間トークン数で順位が決まり、一番使った AI とペアの称号がもらえます。')}</p>
          <div class="railButtons">
            <button class="railJoin" data-act="join" disabled>${join} ${arrow}</button>
            <button class="railGenerate" data-act="generate">${generate} ↗</button>
          </div>
          ${local ? `<small>${t('开发环境 · 不计入公开排名', 'Development mode · Excluded from public rankings', '開発環境 · 公開ランキングの対象外')}</small>` : ''}
        </div>
      </div>
    </div>
    <div class="railInner railBody">
      <div class="railTrack" aria-hidden="true"><i></i>✦<i></i></div>
      <div class="railPersonal"></div>
      <div class="railBar">
        <h2>${boardLabel}</h2>
        <span class="railStatus" role="status"></span>
        <button class="railRefresh" aria-label="${t('刷新榜单', 'Refresh leaderboard', 'ランキングを更新')}" title="${t('刷新榜单', 'Refresh leaderboard', 'ランキングを更新')}">
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20 10a8 8 0 1 0-.5 5M20 4v6h-6"/></svg>
        </button>
      </div>
      <div class="railList"></div>
      <div class="railBook">
        <div class="railFeature">
          <div class="railArt" aria-hidden="true"></div>
          <div class="railCopy">
            <div class="railOverline">✦　${t('称号图鉴', 'Title collection', '称号図鑑')}　<i></i>　<span dir="ltr"></span></div>
            <div class="railSample" aria-live="polite"></div>
          </div>
          <button class="railEnlarge"><span>＋ ${t('看全身', 'Full portrait', '全身を見る')}</span></button>
          <div class="railNote"></div>
        </div>
        <div class="railPicker">
          <div class="railModels" role="group" aria-label="${topModel}">${albums.map(m => `
            <button data-album="${m}" style="--tint:${scene(m).accent}">${mark(m)}<span>${m}</span></button>`).join('')}</div>
          <small>${t('点选模型只预览，不上榜。称号和趣评由年报创作，画师拟人形象非厂商官方角色。', 'Preview only. Titles and jokes by Token Year. Fan art, not official characters.', '選択しても登録されません。称号と一言は年報オリジナル、イラストは非公式ファンアートです。')}</small>
        </div>
      </div>
      <div class="mvBoard">
        <div class="railIdentity"></div>
        <button class="textbtn" data-act="peers">ModelCost · ${esc(valueText.peers)} ↗</button>
      </div>
    </div>`;
  const language = document.querySelector('#language');
  const menu = language.cloneNode(true);
  menu.id = 'railLanguage';
  menu.value = language.value;
  menu.onchange = () => { language.value = menu.value; language.onchange(); };
  get('.railNav').append(menu);
  get('.railBack').onclick = back;
  get('.railRefresh').onclick = refresh;
  get('.mvBoard').append(window.YearValue.purpose('entry'));
  const timing = t('Codex 时长按已完成的主回合累加，并行任务会重叠。', 'Codex runtime adds completed main turns. Parallel work may overlap.', 'Codex の完了したメインターンを合計。並行処理は重複します。');
  const ordering = t('展示自报年度 Token 总量最高的 50 条记录，同分并列。', 'Top 50 by self-reported annual tokens. Ties share a rank.', '自己申告の年間トークン数の上位50件。同数は同順位です。');
  get('.railRules').onclick = () => modal(rules, `
    <p>${ordering} ${t('只比用量，不衡量能力。点开记录可看称号来由。', 'Usage is not skill. Open an entry to see why it earned a title.', '使用量は能力を示しません。記録を開くと称号の由来がわかります。')}</p>
    <p>${t('在个人年报点「直接上榜」，或选择年报同目录的上榜文件。只提交确认过的汇总，费用、对话和完整年报不上传。', 'Join from your personal report or choose the entry file beside it. Only confirmed totals are sent, never costs, chats or your full report.', 'レポートから参加するか、同じフォルダーの登録用ファイルを選びます。確認した集計のみを送信し、費用、会話、レポート本体は送信しません。')}</p>
    <p>${t('公开最常用模型可获得伙伴称号。没公开？活跃满 300 天、100 天或总量达到 10 亿 Token 也有特别称号，其余旅客领取星光票。', 'Share your top model for a companion title. Otherwise, titles use 300 or 100 active days, then a billion tokens, then a starlight ticket.', '最多利用モデルを公開するとペア称号がつきます。それ以外は利用日数300日、100日、10億トークンの順で判定し、該当しない方には星の切符を。')}</p>
    <p class="fine">${timing} ${t('请用上榜时的浏览器更新或撤回；清除本机存储会丢失管理凭据。', 'Use the same browser to update or remove your entry. Clearing site data loses your credential.', '更新や取り消しは同じブラウザから。サイトデータを消すと認証情報が失われます。')}</p>
    <div class="actions"><button class="primary" data-act="join">${join} ${arrow}</button><button class="textbtn" data-act="generate">${generate}</button></div>`);

  const link = (url, label) => `<a href="${esc(url)}" target="_blank" rel="noopener noreferrer">${esc(label)} ↗</a>`;
  function credit(info) {
    return `<div class="railCredit">${t('画师', 'Art', '絵')} · <bdi>${info.artist}</bdi>　${info.license}　${link('portraits.LICENSE.txt', t('原作与授权', 'Credits & terms', '原作と利用条件'))}</div>`;
  }
  function note(info) {
    if (!info.fact) return '';
    const post = t('社区原帖', 'Community post', 'コミュニティ');
    return `<div class="railEvidence"><strong dir="ltr">2026　/　${info.version}</strong>
      <p>${esc(info.fact)}</p>
      <div class="railSources">${link(info.source, info.post ? t('厂商资料', 'Provider source', '公式資料') : post)}
        ${info.post ? link(info.post, post) : ''}</div></div>${credit(info)}`;
  }
  function illustration(model) {
    const { backdrop } = scene(model || '');
    return `<img class="railLandscape" src="art/${backdrop}.webp" alt=""><img class="railActor" src="${portrait(model)}" alt="">`;
  }
  function album(model) {
    const info = award({ model }, t);
    const { accent, shadow } = scene(model);
    get('.railBook').style.setProperty('--ink', shadow);
    get('.railBook').style.setProperty('--tint', accent);
    get('.railArt').innerHTML = illustration(model);
    get('.railBook .railOverline span').textContent = String(albums.indexOf(model) + 1).padStart(2, '0') + ' / ' + albums.length;
    const provider = info.company === model ? '' : ' · ' + info.company;
    get('.railSample').innerHTML = `<div class="railBrand">${mark(model)}<bdi>${model}</bdi>${provider}</div>
      <h2>${esc(info.title)}</h2><p>${esc(info.story)}</p>`;
    get('.railNote').innerHTML = note(info);
    get('.railEnlarge').onclick = () => {
      modal(`${model} · ${esc(info.title)}`, `<button class="railZoom" aria-pressed="false" aria-label="${t('放大或缩小', 'Toggle zoom', '拡大・縮小')}">
        <img src="${portrait(model)}" alt="${model}"></button>${credit(info)}`, 'portraitDialog');
      const zoom = document.querySelector('#panel .railZoom');
      zoom.onclick = () => zoom.setAttribute('aria-pressed', String(zoom.getAttribute('aria-pressed') !== 'true'));
    };
    for (const btn of node.querySelectorAll('[data-album]')) btn.setAttribute('aria-pressed', String(btn.dataset.album === model));
  }
  get('.railModels').onclick = event => {
    const item = event.target.closest('[data-album]');
    if (item) album(item.dataset.album);
  };
  album(albums[0]);

  const ticketLabel = t('年度车票', 'Year ticket', '年間乗車券');
  function ticket(entry) {
    const info = award(entry, t);
    const { title, story } = info;
    const model = entry.model && entryModel(entry);
    const details = [
      model && `${topModel} · ${model}${entry.modelTotal ? ` · ${full(entry.modelTotal)} Token` : ''}`,
      entry.activeDays && activeDayText(entry.activeDays),
      entry.codexMinutes && runtimeText(entry.codexMinutes),
    ].filter(Boolean);
    modal(ticketLabel, `
      <div class="railTicket" style="--ink:${scene(entry.model || '').shadow}">
        <div class="railArt" aria-hidden="true">${illustration(entry.model)}</div>
        <div><b dir="ltr">2026　/　#${full(entry.rank)}</b><h3>${esc(title)}</h3><p>${esc(story)}</p></div>
      </div>
      ${note(info)}
      <p>${publicAlias(entry)}　<strong dir="ltr">${full(entry.total)} Token</strong></p>
      ${details.map(line => `<p class="fine">${line}</p>`).join('')}
      ${entry.codexMinutes ? `<p class="fine">${timing}</p>` : ''}
      <button class="textbtn" data-act="dismiss">${t('关闭', 'Close', '閉じる')}</button>`, 'ticketDialog');
  }
  const status = get('.railStatus');
  const reload = get('.railRefresh');
  const list = get('.railList');
  const personal = get('.railPersonal');
  const enter = get('.railJoin');
  function loading() {
    reload.disabled = true;
    status.textContent = t('读取中…', 'Loading…', '読込中…');
  }
  function error(message) {
    reload.disabled = false;
    status.textContent = message;
  }
  function render({ count, leaders, me }, changed) {
    reload.disabled = enter.disabled = false;
    status.textContent = entryCount(count);
    enter.innerHTML = (me ? t('更新我的记录', 'Update my entry', '登録を更新') : join) + ' ' + arrow;
    personal.replaceChildren();
    if (me) {
      const { title } = award(me, t);
      personal.innerHTML = `
        <div class="railMine">
          <div><small>${t('我的名次', 'My rank', '自分の順位')}</small><b dir="ltr">#${full(me.rank)}</b></div>
          <div><div>${publicAlias(me)}　<strong>${title}</strong></div>
            <span dir="ltr">${quantity(me.total)} Token</span> · ${me.percentile == null ? t('目前只有你上榜', 'You’re the first to join', '今のところ参加者はあなただけです') : t('超过 ', 'Ahead of ', 'ほかの記録の ') + me.percentile.toFixed(1) + t('% 的其他记录', '% of other entries', '% を上回っています')}</div>
          <div><button class="railGenerate">${ticketLabel} ↗</button>
            <button data-act="remove">${t('撤回记录', 'Remove entry', '登録を取り消す')}</button></div>
        </div>`;
      personal.querySelector('.railGenerate').onclick = () => ticket(me);
    }
    list.innerHTML = leaders.length ? `
      <div class="railTable">${leaders.map((row, i) => {
        const { title } = award(row, t);
        const { accent } = scene(row.model || '');
        return `<button class="railRow${row.alias === me?.alias ? ' railSelf' : ''}" data-row="${i}" data-rank="${full(row.rank)}">
          <span class="railNumber" dir="ltr">${String(row.rank).padStart(2, '0')}</span>
          <span class="railAvatar" style="--tint:${accent}"><img loading="lazy" alt="" src="${portrait(row.model)}"></span>
          <span class="railAlias"><bdi>${esc(row.github ? '@' + row.github : row.alias)}</bdi><small>${row.model ? entryModel(row) : row.activeDays ? activeDayText(row.activeDays) : ''}</small></span>
          <span class="railAward">✦ ${title}</span>
          <span class="railTotal" dir="ltr">${fmt(row.total)} <small>Token</small></span>${arrow}
        </button>`;
      }).join('')}</div><small>${ordering} ${t('点击记录查看车票与精确用量。', 'Open a row for the ticket and exact totals.', 'タップで乗車券と正確な数値を表示。')}</small>` : `
        <div class="railEmpty"><span dir="ltr">№ 01</span>
          <div><b>${t('头等席，虚位以待', 'The first seat is open', '一番席が空いています')}</b>
          <p>${t('还没人上榜。先选一位 AI 伙伴，看看你们的称号吧。', 'No entries yet. Pick a companion below to preview your title.', 'まだ参加者はいません。下で相棒を選び、ペアの称号を見てみましょう。')}</p></div>
          <button data-act="join">${t('领取首张车票', 'Claim the first ticket', '最初の切符を受け取る')} ${arrow}</button>
        </div>`;
    list.onclick = event => {
      const row = event.target.closest('[data-row]');
      if (row) ticket(leaders[Number(row.dataset.row)]);
    };
    window.YearGithub.init(get('.railIdentity'), { me, boardKey: key, messages: valueText, lang: code, refresh });
    if (changed) {
      node.scrollTop = 0;
      if (albums.includes(me?.model)) album(me.model);
      (personal.querySelector('button') || enter).focus({ preventScroll: true });
    }
  }
  return { node, name, loading, error, render };
}
