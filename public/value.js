// Both offline documents share these views. Only the hosted page can submit a comparison.
(() => {
  'use strict';
  const el = (tag, text, cls) => {
    const n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;
    return n;
  };
  function action(text, fn, cls = 'mvBtn') {
    const b = el('button', text, cls);
    b.type = 'button';
    b.onclick = fn;
    return b;
  }
  function link(text, href) {
    const a = el('a', text + ' ↗', 'mvLink');
    a.href = href;
    a.target = '_blank';
    a.rel = 'noopener noreferrer';
    return a;
  }
  // Static outbound links only. Visiting GitHub never stars a repository on the reader’s behalf.
  function invitation(origin, end = false) {
    const lang = document.documentElement.lang;
    const text = {
      'zh-CN': ['年报留在本机，星星送给开源。', '哪一页让你想起了当时的自己？', '如果你喜欢这份年报，欢迎到 GitHub 给 Token Year 点一颗 Star，让更多人也能找到自己的这一年。', '年报官网', '给 Token Year 点 Star'],
      'zh-TW': ['年報留在本機，星星送給開源。', '哪一頁讓你想起了當時的自己？', '如果你喜歡這份年報，歡迎到 GitHub 給 Token Year 一顆 Star，讓更多人也能找到自己的這一年。', '年報官網', '給 Token Year 一顆 Star'],
      ja: ['レポートは手元に、星はオープンソースに。', 'あの日を思い出したページはありましたか？', '気に入ったら GitHub で Token Year にスターを。次の誰かが自分の一年に出会うきっかけになります。', '年報サイト', 'Token Year にスターを'],
      en: ['Keep your report local. Give open source a star.', 'Which page took you back?', 'If this report brought a moment back to life, star Token Year on GitHub so someone else can find their year, too.', 'Year website', 'Star Token Year'],
    };
    const [hello, title, ask, site, star] = text[lang] || text.en;
    const block = el('div', null, 'yearInvite' + (end ? ' farewell' : ''));
    block.append(el('strong', end ? title : hello));
    if (end) block.append(el('span', ask));
    const info = window.YearValueText[lang].mission;
    const actions = el('div', null, 'yearProjects');
    const hub = 'https://github.com/Han-1413141/';
    const primary = link('☆ ' + (end ? star : 'Token Year · GitHub'), hub + 'token-year');
    primary.setAttribute('aria-label', star + ' · GitHub');
    const year = el('div');
    year.append(primary, link(site, origin + '/?lang=' + encodeURIComponent(lang)), el('span', info.year));
    actions.append(year);
    for (const [project, detail] of [['ModelCost', info.model], ['AgentRates', info.rates]]) {
      const item = el('div');
      const repo = link(project, hub + project);
      repo.title = project + ' · GitHub';
      repo.setAttribute('aria-label', repo.title);
      item.append(repo, el('span', detail));
      actions.append(item);
    }
    block.append(actions);
    return block;
  }
  // Only visibly disclosed links can pass the separate price projection.
  function pricingDisclosure() {
    return location.protocol === 'file:' && window.top === window &&
      document.getElementById('research-bridge')?.hasAttribute?.('data-has-quote')
      ? window.YearValueText[document.documentElement.lang].pricingHelp.transfer : '';
  }
  function addResearchLink(container, copy, lang) {
    const anchor = link(copy.research, window.YearPeers.destination + '/research/?lang=' + lang);
    container.append(anchor);
    const note = pricingDisclosure();
    if (note) {
      anchor.setAttribute('data-price-preview', '');
      container.append(el('span', note, 'mvPricingNote'));
    }
  }
  // Reuse the existing preview bridge. Opening the link never submits the report.
  function researchInvitation(origin) {
    const lang = document.documentElement.lang;
    const { study, mission, pricingHelp: feedback } = window.YearValueText[lang];
    const ready = location.protocol === 'file:' && window.top === window && document.getElementById('research-bridge');
    const card = el('aside', null, 'mvStudy');
    const title = el('h3', study.title);
    title.id = 'studyTitle';
    card.setAttribute('aria-labelledby', title.id);
    const brand = el('span', 'ModelCost', 'mvStudyBrand');
    brand.dir = 'ltr';
    const cta = link(ready ? study.preview : study.guide, origin + '/research/?lang=' + encodeURIComponent(lang));
    const head = el('div', null, 'mvStudyHead');
    const heading = el('div', null, 'mvStudyHeading');
    heading.append(title, el('p', study.subtitle));
    head.append(heading, cta);
    const privacy = el('details');
    privacy.append(el('summary', study.details), el('p', mission.studyScope),
      el('p', mission.briefPrivacy), el('p', study.receipt));
    const benefits = el('div', null, 'mvStudyBenefits');
    for (const label of [feedback.model, feedback.plan, feedback.choice]) benefits.append(el('span', label));
    card.append(brand, head, benefits);
    if (pricingDisclosure()) {
      cta.setAttribute('data-price-preview', '');
      card.append(el('p', feedback.transfer, 'mvStudyTransfer'));
    }
    card.append(el('p', study.opening), el('p', study.why), el('p', study.invite),
      el('strong', study.together, 'mvStudyClosing'), el('p', study.control, 'mvStudyControl'));
    if (!ready) privacy.append(el('p', study.manual));
    card.append(privacy);
    return card;
  }
  function caption() {
    const lang = document.documentElement.lang;
    const copy = window.YearValueText[lang].mission;
    const note = el('div', null, 'mvAbout');
    const brand = link('ModelCost', 'https://modelcost-ai.com/?lang=' + lang + '#contribute');
    brand.setAttribute('aria-label', copy.title);
    note.append(brand, el('span', copy.story));
    if (document.getElementById('research-bridge')) {
      note.append(document.createElement('br'));
      addResearchLink(note, copy, lang);
      note.append(el('span', copy.preview));
    }
    return note;
  }
  // No widgets, referrers or report data. Each destination opens only on an explicit click.
  function purpose(mode) {
    const lang = document.documentElement.lang;
    const copy = window.YearValueText[lang].mission;
    const main = 'https://modelcost-ai.com/';
    const guide = main + '?lang=' + lang + '#contribute';
    const compact = mode === 'entry';
    const section = el(compact ? 'details' : 'section', null, 'mvPurpose');
    if (mode !== 'projects') {
      section.append(el(compact ? 'summary' : 'h3', copy.title));
      const story = el('div', null, 'mvStory');
      story.append(el('p', copy.story));
      if (!compact) story.append(el('p', copy.mission), el('p', copy.invite, 'mvInvitation'));
      const decision = el('div', null, 'mvDecision');
      decision.append(el('p', mode === 'community' ? copy.review : copy.separate), link(copy.contribute, guide));
      section.append(story, decision);
      if (compact) return section;
    }
    if (mode === 'projects') section.append(caption());
    const links = el('nav', null, 'mvProjects');
    links.setAttribute('aria-label', copy.links);
    for (const [name, detail, href] of [
      ['Token Year', copy.year, 'https://github.com/Han-1413141/token-year'],
      ['ModelCost', copy.model, 'https://github.com/Han-1413141/ModelCost'],
      ['AgentRates', copy.rates, 'https://github.com/Han-1413141/AgentRates'],
    ]) {
      const item = el('div');
      const title = el('bdi', name);
      title.dir = 'ltr';
      item.append(title, el('span', detail));
      const visit = link('GitHub', href);
      visit.setAttribute('aria-label', name + ' · ' + copy.source + ' · GitHub');
      item.append(visit);
      if (name === 'ModelCost') addResearchLink(item, copy, lang);
      if (name === 'AgentRates') {
        const calculator = link(copy.calculator, main + 'rates/?lang=' + lang + '#prices');
        calculator.setAttribute('aria-label', name + ' · ' + copy.calculator);
        const sdk = link('SDK (.tgz)', main + 'rates/agent-rates-sdk.tgz');
        sdk.setAttribute('aria-label', 'AgentRates SDK (.tgz)');
        item.append(calculator, sdk);
      }
      links.append(item);
    }
    section.append(links);
    return section;
  }
  function save(filename, data) {
    const a = el('a');
    a.href = URL.createObjectURL(new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' }));
    a.download = filename;
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 30000);
  }

  const ratio = (x, n) => Math.round((100 * x) / n);
  function modelsByName(rows) {
    const groups = new Map();
    for (const model of rows) {
      const key = model.name.toLowerCase();
      if (!groups.has(key)) groups.set(key, { name: model.name, total: 0, days: 0, dates: new Set() });
      const item = groups.get(key);
      item.total += model.total;
      for (const date of model.activeDates || []) item.dates.add(date);
      item.days = Math.max(item.days, model.days || 0, item.dates.size);
    }
    return [...groups.values()];
  }
  function overview(report) {
    const { economy, total } = report;
    const days = report.dates ? Object.values(report.dates) : report.days.map(d => d.total);
    const known = modelsByName(report.models).filter(m => m.name && !/^unknown$/i.test(m.name));
    const first = known.reduce((n, m) => Math.max(n, m.total), 0);
    const stats = report.activity?.requestStats;
    const v = {
      year: 2026, activeDays: days.length, modelCount: known.length,
      topPct: ratio(first, total), peakPct: Math.max(1, ratio(Math.max(...days), total)),
    };
    if (economy?.cacheHitRate != null) v.cachePct = Math.round(economy.cacheHitRate * 100);
    if (economy?.covered >= total * .9 && economy.cnyPerMillion <= 1e6) {
      v.unitMilliCny = Math.round(economy.cnyPerMillion * 1000);
      v.outputPct = ratio(economy.usage.output, economy.covered);
      v.coveragePct = ratio(economy.covered, total);
    }
    const proof = stats?.dimensions?.acceptance;
    if (proof?.measured >= 10) {
      v.verifyPct = ratio(proof.hits, proof.measured);
      v.requestCount = proof.measured;
    }
    const profile = report.activity?.taskProfile ?? report.taskProfile;
    if (profile?.known >= 20) {
      v.highPct = ratio(profile.high, profile.known);
      v.kindCount = profile.kinds;
      v.profileCount = profile.known;
    }
    return v;
  }

  function open(report, { origin, tab = 'value', entry = null } = {}) {
    if (document.getElementById('mcValue')) return;
    const lang = document.documentElement.lang;
    const t = window.YearValueText[lang];
    const u = t.executionLabels, v = t.boardLabels, h = t.taskLabels, c = t.communityLabels;
    const tasks = report?.activity?.taskProfile ?? report?.taskProfile;
    const hosted = location.protocol === 'https:' || location.protocol === 'http:';
    const source = (hash) => 'https://modelcost-ai.com/?lang=' + lang + '#' + hash;
    const local = report ? overview(report) : null;
    const demo = report?.demo;
    const fromReport = entry;
    const own = !demo && local && window.YearPeers.parse(JSON.stringify(local));
    const money = n => n == null ? '—' : '¥' + n.toLocaleString(lang, { minimumFractionDigits: 2, maximumFractionDigits: 4 });
    const format = n => {
      if (Math.abs(n) >= 1e6) {
        const b = Math.abs(n) >= 1e9;
        return (n / (b ? 1e9 : 1e6)).toLocaleString(lang, { maximumFractionDigits: 2 }) + (b ? ' B' : ' M');
      }
      return n.toLocaleString(lang, { notation: 'compact', maximumFractionDigits: 2 });
    };
    const pct = n => n == null ? '—' : n.toLocaleString(lang, { maximumFractionDigits: 1 }) + '%';
    const desc = s => el('p', s, 'mvText');
    const row = (...items) => {
      const r = el('div', null, 'mvRow');
      r.append(...items);
      return r;
    };
    const stat = (label, value, tail) => {
      const card = el('div', null, 'mvStat');
      card.append(el('span', label), el('bdi', value));
      if (tail) card.append(el('small', tail));
      return card;
    };
    const grid = (...items) => {
      const g = el('div', null, 'mvGrid');
      g.append(...items);
      return g;
    };
    const dialog = el('dialog');
    dialog.id = 'mcValue';
    dialog.setAttribute('aria-label', t.lab);
    const box = el('div', null, 'mvBox');
    const head = el('div', null, 'mvHead');
    const brand = el('bdi', 'ModelCost   /   2026', 'mvBrand');
    const exit = action('←  ' + t.back, () => dialog.close(), 'mvBack');
    head.append(brand, el('span', demo ? t.example : t.local, 'mvFlag'), exit);
    const nav = el('div', null, 'mvTabs');
    const content = el('div', null, 'mvBody');
    const status = el('p', '', 'mvMessage');
    status.setAttribute('role', 'status');
    box.append(head, nav, content, status);
    dialog.append(box);
    document.body.append(dialog);
    dialog.onclose = () => dialog.remove();
    dialog.addEventListener('keydown', e => e.stopPropagation());
    let view = 0;
    // Preserve each explicit field choice until a different file is selected or the dialog closes.
    const selections = new WeakMap();
    let busy = false;
    const buttons = {};
    const titles = { monitor: t.monitor.link, execution: u.execution, business: v.business, tasks: h.profile, community: c.community };
    for (const id of ['value', 'monitor', 'business', 'tasks', 'habits', 'execution', 'community', 'peers']) {
      if (id === 'monitor' && !report?.monitor) continue;
      if (id === 'tasks' && !tasks?.rows?.length) continue;
      if (id === 'community' && (!hosted || !demo)) continue;
      if (id === 'execution' && !report?.activity?.execution && !report?.execution && !report?.activity?.dialogue) continue;
      if (!report && id !== 'peers') continue;
      const btn = action(titles[id] ?? t[id], () => show(id), 'mvTab');
      btn.dataset.view = id;
      nav.append(btn);
      buttons[id] = btn;
    }
    function show(id) {
      if (busy) return;
      view++;
      head.children[1].textContent = id === 'peers' || id === 'community' ? 'ModelCost' : demo ? t.example : t.local;
      for (const [name, b] of Object.entries(buttons)) b.setAttribute('aria-pressed', String(id === name));
      status.textContent = '';
      content.replaceChildren();
      if (id === 'value') costs();
      if (id === 'habits') habits();
      if (id === 'monitor') monitorView();
      if (id === 'business') businessView(report.deliveryBoards);
      if (id === 'community') communityView(view);
      if (id === 'tasks') profileView();
      if (id === 'execution') processView();
      if (id === 'peers') peers(view);
      box.querySelector('.mvPurpose')?.remove();
      if (id === 'community' || id === 'peers') box.append(purpose(id));
      dialog.scrollTop = 0;
    }
    function table(labels, records) {
      const holder = el('div', null, 'mvTable');
      holder.tabIndex = 0;
      const table = el('table');
      const headings = table.createTHead().insertRow();
      for (const label of labels) headings.append(el('th', label));
      const body = table.createTBody();
      for (const record of records) {
        const line = body.insertRow();
        for (const value of record) line.insertCell().append(value ?? '—');
      }
      holder.append(table);
      return holder;
    }
    function name(text) {
      const wrap = el('span', null, 'mvModel');
      const icon = el('span');
      // Only the bundled, enumerated SVG set can provide markup.
      icon.innerHTML = window.ModelReel.mark(text);
      wrap.append(icon, el('bdi', text));
      return wrap;
    }
    function meter(label, fraction, title) {
      const b = el('div', null, 'mvBar');
      b.append(el('bdi', label));
      const rail = el('i'), fill = el('i');
      fill.style.width = 100 * Math.min(1, Math.max(0, fraction)) + '%';
      rail.append(fill);
      b.append(rail);
      if (title) b.title = title;
      return b;
    }
    function monitorView() {
      const m = t.monitor;
      const { quota, quality } = report.monitor || {};
      if (quota?.rows?.length) {
        content.append(el('h2', m.quota), desc(m.note));
        const date = new Intl.DateTimeFormat(lang, { dateStyle: 'medium', timeStyle: 'short',
          ...(report.timeZone ? { timeZone: report.timeZone } : {}) });
        const duration = minutes => {
          const [unit, scale] = minutes % 1440 === 0 ? ['day', 1440] :
            minutes % 60 === 0 ? ['hour', 60] : ['minute', 1];
          return (minutes / scale).toLocaleString(lang, { style: 'unit', unit, unitDisplay: 'long' });
        };
        const tier = { prolite: 'Pro Lite', pro_lite: 'Pro Lite', pro: 'Pro', plus: 'Plus', team: 'Team',
          free: 'Free', go: 'Go', edu: 'Edu', business: 'Business', self_serve_business: 'Business', enterprise: 'Enterprise' };
        const list = el('div', null, 'mvQuotaList');
        const now = Date.now();
        for (const item of quota.rows) {
          const slot = item.slot === 'primary' ? 'Ⅰ' : 'Ⅱ';
          const pool = item.pool === '未标明' ? '—' : item.pool;
          const plan = tier[item.plan] || item.plan;
          const card = el('section', null, 'mvQuota');
          const heading = el('h3', null, 'mvModel');
          const label = el('bdi', [pool, plan].filter(Boolean).join(' · '));
          heading.append(window.ModelReel.decorate(label, 'codex', true),
            el('small', slot + '  ·  ' + duration(item.windowMinutes)));
          const remaining = el('div', null, 'mvBalance');
          const value = item.remainingPercent;
          const ratio = value > 0 && value < .1 ? '< 0.1%' : value < 100 && value > 99.9 ? '> 99.9%' : pct(value);
          remaining.append(el('span', m.remaining), meter(ratio, value / 100));
          remaining.classList.toggle('mvLow', value <= 100 - quota.thresholdPercent);
          const totals = el('dl');
          for (const [caption, count] of [[m.high, item.highDays], [m.full, item.exhaustedDays]]) {
            totals.append(el('dt', caption), el('dd', count.toLocaleString(lang)));
          }
          card.append(heading, remaining, totals);
          for (const [key, stamp] of [[m.observed, item.observedAt], [m.reset, item.resetsAt]]) {
            const line = el('div', null, 'mvQuotaTime');
            const time = el('time', date.format(stamp));
            time.dateTime = new Date(stamp).toISOString();
            line.append(el('span', key), time);
            card.append(line);
          }
          if (item.resetsAt <= now) card.append(el('small', m.expired, 'mvExpired'));
          list.append(card);
        }
        content.append(list);
      }
      content.append(el('h2', m.quality), desc(m.basis));
      if (quality?.rows?.length) {
        if (quality.synthetic) content.append(el('span', t.example, 'mvFlag'));
        const month = new Intl.DateTimeFormat(lang, { month: 'short', year: 'numeric', timeZone: 'UTC' });
        for (const item of quality.rows) {
          const heading = row(name(item.model), el('bdi', item.harness + ' · ' + t.outcomeLabels[item.kind]));
          if (item.status === 'watch') heading.append(el('strong', m.watch, 'mvWatch'));
          content.append(heading, table(['2026', m.tasks, m.pass, m.retry],
            [item.before, item.after].map(point => [
              month.format(new Date(point.month + '-01T00:00Z')), point.tasks.toLocaleString(lang),
              meter(pct(point.acceptanceRate * 100), point.acceptanceRate),
              meter(pct(point.retryRate * 100), point.retryRate),
            ])));
          if (item.status === 'small') content.append(desc(t.outcomeLabels.smallSample));
        }
      } else {
        content.append(desc(m.how), el('code', '--outcomes ../ModelCost/.local/quality.json', 'mvCommand'));
      }
      content.append(row(link(m.guide,
        'https://github.com/Han-1413141/token-year/blob/main/docs/modelcost-outcomes.md#quality')));
    }
    function costs() {
      const e = report.economy;
      content.append(el('h2', t.price));
      if (e?.ranking?.length) {
        const median = e.medianCnyPerMillion;
        const delta = median > 0 && e.ranking.length > 1 ? 100 * (e.cnyPerMillion / median - 1) : null;
        const comparison = delta == null ? t.unit : Math.abs(delta) < .05 ? t.equal
          : (delta > 0 ? t.higher : t.lower) + ' ' + pct(Math.abs(delta));
        const lead = grid(stat(t.mix, money(e.cnyPerMillion), comparison));
        if (e.ranking.length > 1) lead.append(stat(t.median, money(median), t.unit));
        lead.append(stat(t.coverage, pct(100 * e.covered / e.total), format(e.covered) + ' Token'));
        content.append(lead, desc(t.priceDesc));
        const max = e.ranking.at(-1).cnyPerMillion;
        content.append(table([t.rank, t.model, t.same, t.own, t.hit, t.coverage],
          e.ranking.map(m => [m.rank, name(m.name), meter(money(m.cnyPerMillion), max ? m.cnyPerMillion / max : 0),
            money(m.ownCnyPerMillion), pct(m.cacheHitRate == null ? null : m.cacheHitRate * 100),
            pct(100 * m.covered / m.total)])));
        if (e.savingsCny > .005 && e.ranking.length > 1) {
          content.append(desc(t.saving + '  ·  ' + e.ranking[0].name + '   ' + money(e.savingsCny)));
        }
      } else content.append(desc(t.noRate));
      content.append(row(action(v.business, () => show('business')), link(t.public, source('ranking')), link('AgentRates', 'https://modelcost-ai.com/rates/?lang=' + lang + '#prices')));
      content.append(el('h3', t.accept));
      const outcomes = report.outcomes;
      if (outcomes?.groups?.length) {
        if (outcomes.synthetic) content.append(el('b', t.example, 'mvFlag'));
        content.append(desc(t.basis));
        for (const [i,g] of outcomes.groups.entries()) {
          const moneyMinor = x => x == null ? '—' : (x / 100).toLocaleString(lang, { style: 'currency', currency: g.currency, maximumFractionDigits: 4 });
          const labels = t.outcomeLabels;
          content.append(el('h4', [i + 1, g.month, labels[g.kind], g.harness,
            labels[g.verification], labels[g.acceptance] + ' × ' + (g.acceptanceTotal ?? g.acceptanceBand),
            labels[g.payment], labels[g.billing], labels[g.allocation], labels[g.costCoverage]].join('  ·  ')));
          content.append(table([t.rank, t.model, t.tasks, t.passed, t.rate, t.tries, t.spend, t.accept],
            g.rows.map(m => [m.rank, name(m.model), m.tasks + (m.smallSample ? ' *' : ''), m.accepted, pct(m.completion * 100),
              m.retries, moneyMinor(m.spendMinor), moneyMinor(m.costPerAcceptedMinor)])));
          if (g.rows.some(m => m.smallSample)) content.append(desc('* ' + labels.smallSample));
        }
      } else content.append(desc(t.modelcostIntro));
      content.append(row(link(t.guide, 'https://github.com/Han-1413141/token-year/blob/main/docs/modelcost-outcomes.md'),
        link(t.submitGuide, source('contribute')), action(t.peers, () => show('peers'))));
    }
    function habits() {
      const stats = report.activity?.requestStats;
      content.append(el('h2', t.traits));
      const lead = grid(stat(t.days, local.activeDays), stat(t.modelCount, local.modelCount),
        stat(t.topPct, pct(local.modelCount ? local.topPct : null)), stat(t.peakPct, pct(local.peakPct)));
      content.append(lead);
      const tips = [];
      if (local.topPct >= 70) tips.push(t.focusTip);
      if (local.cachePct != null && local.cachePct < 30) tips.push(t.cacheTip);
      if (local.outputPct >= 40) tips.push(t.outTip);
      const dims = Object.entries(stats?.dimensions || {}).filter(([,r]) => r.measured)
        .sort(([,a],[,b]) => b.hits / b.measured - a.hits / a.measured);
      if (dims.length) {
        content.append(el('h3', t.profile), desc(t.profileDesc));
        const values = el('div', null, 'mvScores');
        for (const [id, r] of dims) {
          const bar = meter(pct(r.hits / r.measured * 100), r.hits / r.measured);
          bar.prepend(el('span', t[id]), el('small', r.hits + ' / ' + r.measured));
          values.append(bar);
        }
        content.append(values);
        const check = stats.dimensions.acceptance;
        if (check && check.hits * 2 < check.measured) tips.unshift(t.acceptTip);
        if (stats.signals) {
          const fields = Object.keys(stats.signals).length;
          content.append(row(desc(t.inputs + '  ' + stats.analyzed + '   ·   ' + t.signals + '  ' + fields),
            action(t.export, () => save('modelcost-local-2026.json', stats), 'mvLink')));
        }
      }
      tips.push(t.compareTip);
      content.append(el('h3', t.tip));
      for (const tip of tips.slice(0, 3)) content.append(el('p', tip, 'mvAdvice'));
      content.append(row(action(t.peers, () => show('peers')), link(t.vbti, 'https://modelcost-ai.com/vbti/test/?lang=' + lang),
        link(t.feedback, source('feedback'))));
      const models = modelsByName(report.models);
      const section = el('div');
      const label = key => key === 'days' ? t.days : t.usage;
      function order(key) {
        models.sort((a,b) => b[key]-a[key] || a.name.localeCompare(b.name));
        let rank;
        section.replaceChildren(table([t.rank,t.model,t.usage,t.days], models.map((m,i) => {
          if (!i || m[key] !== models[i-1][key]) rank = i+1;
          return [rank, name(m.name), meter(format(m.total), m.total / report.total, m.total.toLocaleString(lang)), m.days];
        })));
        for (const b of sort.children) b.setAttribute('aria-pressed', String(b.textContent === label(key)));
      }
      const sort = row(...['total','days'].map(key => action(label(key), () => order(key), 'mvTab')));
      order('total');
      content.append(el('h3', t.model), sort, section);
    }



    function profileView() {
      const w = tasks.rows;
      const sum = (rows, key) => rows.reduce((n, r) => n + (r[key] ?? 0), 0);
      const kinds = [...new Set(w.map(g => g.category))].sort((a, b) =>
        sum(w.filter(r => r.category === b), 'count') - sum(w.filter(r => r.category === a), 'count'));
      const levels = ['low', 'medium', 'high', 'unknown'].filter(key => w.some(g => g.level === key));
      const rate = (n, total) => total ? pct(n / total * 100) : '—';
      const heading = grid(stat(h.sample, tasks.count, h.profileCount + '   ' + tasks.known));
      if (tasks.known) {
        heading.append(stat(h.highPct, rate(tasks.high, tasks.known), tasks.high + ' / ' + tasks.known));
        const main = kinds.find(x => x !== 'unknown' && x !== 'other');
        const other = sum(w.filter(g => g.category === 'other'), 'count');
        const tail = h.kindCount + '   ' + tasks.kinds + (other ? '  ·  ' + h.other + '   ' + other : '');
        if (main) heading.append(stat(h.top, h[main] + '  ' + sum(w.filter(g => g.category === main), 'count'), tail));
        else heading.append(stat(h.kindCount, tasks.kinds, h.other + '   ' + other));
      }
      content.append(el('h2', h.profile), heading, desc(h.definition));
      const kind = el('select'), difficulty = el('select'), field = el('select');
      const indicator = [
        ['count', h.sample], ['tokens', 'Token'], ['cny', h.estimate], ['turns', u.turns],
        ['durationMs', h.duration + ' (' + u.seconds + ')'], ['aborted', u.aborted],
        ['later', h.later], ['redo', h.redo], ['corrections', u.corrections], ['verify', h.verify],
      ].filter(([key]) => key === 'count' || sum(w, key) > 0 || key === 'cny' && sum(w, 'covered'));
      const names = keys => ['all', ...keys].map(k => [k, h[k]]);
      const select = (label, control, options) => {
        const wrapper = el('label', label, 'mvSelect');
        control.setAttribute('aria-label', label);
        for (const [key, text] of options) {
          const option = el('option', text);
          option.value = key;
          control.append(option);
        }
        wrapper.append(control);
        return wrapper;
      };
      const matrix = el('div'), detail = el('div');
      content.append(row(select(h.spread, field, indicator), select(h.category, kind, names(kinds)),
        select(h.complexity, difficulty, names(levels))), matrix, detail, desc(h.note));
      function refresh() {
        const key = field.value;
        const metric = rows => {
          if (!rows.length || key === 'cny' && !sum(rows,'covered') ||
              key === 'durationMs' && !sum(rows,'timed') ||
              key === 'aborted' && !sum(rows,'ended') ||
              key === 'turns' && !sum(rows,'turns') ||
              key === 'later' && !sum(rows,'measured') ||
              ['redo','corrections','verify'].includes(key) && !sum(rows,'eligible') ||
              key === 'tokens' && !sum(rows,'active')) return null;
          return sum(rows, key);
        };
        const label = value => value === null ? '—' : key === 'cny' ? money(value)
          : key === 'durationMs' ? format(value / 1000) : format(value);
        const filter = (a,b) => w.filter(g =>
          (a === 'all' || g.category === a) && (b === 'all' || g.level === b));
        const current = difficulty.value;
        const priority = k => k === 'unknown' ? 2 : k === 'other' ? 1 : 0;
        const ordered = kinds.slice().sort((a,b) => priority(a) - priority(b) ||
          (metric(filter(b, current)) ?? -1) - (metric(filter(a, current)) ?? -1));
        const peak = Math.max(1, ...w.map(r => metric([r]) ?? 0));
        const heat = table([h.category, ...levels.map(x => h[x]), h.all], [...ordered,'all'].map(a => [
          h[a], ...[...levels,'all'].map(b => {
            const value = metric(filter(a, b));
            if (value == null) return '—';
            const button = action(label(value), () => {
              kind.value = a;
              difficulty.value = b;
              refresh();
              matrix.querySelector('[aria-pressed="true"]')?.focus({ preventScroll: true });
            }, 'mvCell');
            button.title = h[a] + ' · ' + h[b] + ' · ' + value.toLocaleString(lang) +
              (key === 'durationMs' ? ' ms' : '');
            button.setAttribute('aria-label', h[a] + ' / ' + h[b] + ' / ' + label(value));
            button.setAttribute('aria-pressed', String(kind.value === a && difficulty.value === b));
            if (a !== 'all' && b !== 'all') button.style.setProperty('--heat', .04 + .38 * Math.sqrt(value / peak));
            return button;
          }),
        ]));
        heat.classList.add('mvHeat');
        matrix.replaceChildren(heat);
        const rows = filter(kind.value, current);
        detail.replaceChildren(el('h3', h[kind.value] + '  /  ' + h[current]));
        if (!rows.length) {
          detail.append(desc(v.neutral));
          return;
        }
        const statRow = grid(stat(h.sample, sum(rows,'count'), h.activity + '  ' + sum(rows,'active')));
        const tokens = sum(rows,'tokens'), covered = sum(rows,'covered');
        if (tokens) statRow.append(stat(t.usage, format(tokens), h.average + '  ' + format(tokens / sum(rows,'active'))));
        if (covered) statRow.append(stat(h.estimate, money(sum(rows,'cny')), t.coverage + '  ' + rate(covered, tokens)));
        detail.append(statRow);
        const measured = sum(rows,'measured');
        if (measured) {
          const intents = [['later',h.later], ['redo',h.redo], ['verify',h.verify], ['corrections',u.corrections]];
          detail.append(table([u.intent, h.sample, '%'], intents.map(([key,txt]) => {
            const denominator = key === 'later' ? measured : sum(rows, 'eligible');
            return denominator ? [txt, sum(rows,key) + ' / ' + denominator,
              meter(rate(sum(rows,key),denominator), sum(rows,key)/denominator)] : [txt, '—', '—'];
          })));
          if (sum(rows, 'limited') || measured !== sum(rows,'count')) detail.append(desc(u.limited));
        }
        const models = new Map();
        for (const r of rows) for (const m of r.models) {
          if (!models.has(m.name)) models.set(m.name, []);
          models.get(m.name).push(m);
        }
        if (models.size) {
          const ranked = [...models].sort(([,a],[,b]) => sum(b,'tokens') - sum(a,'tokens'));
          detail.append(table([t.model, h.activity, t.usage, h.average, h.estimate, t.coverage], ranked.map(([model, items]) => {
            const n = sum(items, 'active'), part = sum(items,'tokens'), priced = sum(items,'covered');
            return [model ? name(model) : h.unknown, n, meter(format(part), part/tokens, part.toLocaleString(lang)),
              format(part/n), priced ? money(sum(items,'cny')) : '—', rate(priced,part)];
          })));
        }
      }
      field.onchange = kind.onchange = difficulty.onchange = refresh;
      refresh();
      content.append(row(action(t.export, () => save('modelcost-task-profile-2026.json', {
        year: 2026, synthetic: !!demo, taskProfile: tasks,
      }), 'mvLink'), action(v.business, () => show('business')), action(t.peers, () => show('peers'), 'mvLink')));
    }

    function processView() {
      const results = report.activity?.execution ?? report.execution;
      const d = report.activity?.dialogue;
      const count = n => n == null ? '—' : n.toLocaleString(lang, {maximumFractionDigits: 2});
      const seconds = n => n == null ? '—' : count(n / 1000) + ' ' + u.seconds;
      content.append(el('h2', u.process));
      if (results) {
        const overall = results.total;
        const summary = grid(stat(u.turns, count(overall.turns), u.children + '  ' + count(overall.childTurns)));
        if (overall.timed) summary.append(stat(u.medianMs, seconds(overall.medianMs), u.duration + '  ' + count(overall.timed)));
        if (overall.toolCalls) summary.append(stat(u.calls, count(overall.toolCalls),
          overall.toolResults ? u.failures + '  ' + count(overall.toolFailures) + ' / ' + count(overall.toolResults) : ''));
        if (overall.aborted != null) summary.append(stat(u.aborted, count(overall.aborted)));
        content.append(summary, desc(u.note));
        const modelRows = results.models.filter(m => m.model);
        const metrics = [
          ['turns', u.turns], ['medianMs', u.medianMs], ['toolCalls', u.calls], ['modelCalls', u.modelCalls],
          ['toolFailures', u.failures], ['modelSwitches', u.switches], ['childTurns', u.children],
          ['aborted', u.aborted], ['retries', u.retry],
        ].filter(([key]) => modelRows.some(m => m[key] != null && (m[key] || key === 'turns')));
        if (modelRows.length && metrics.length) {
          const controls = row(), board = el('div');
          function paint(key) {
            const sorted = modelRows.slice().sort((a,b) =>
              (b[key] ?? -1) - (a[key] ?? -1) || a.model.localeCompare(b.model));
            let rank = null;
            const records = sorted.map((item,i) => {
              if (item[key] == null) rank = null;
              else if (i === 0 || sorted[i - 1][key] !== item[key]) rank = i + 1;
              return [rank, name(item.model), ...metrics.map(([field]) => {
                if (item[field] == null) return '—';
                if (field === 'medianMs') return seconds(item[field]) + ' (' + count(item.timed) + ')';
                if (field === 'toolFailures') return count(item[field]) + ' / ' + count(item.toolResults);
                return count(item[field]);
              })];
            });
            const output = table([t.rank, t.model, ...metrics.map(([,label]) => label)], records);
            output.classList.add('mvWide');
            board.replaceChildren(output);
            for (const btn of controls.children) btn.setAttribute('aria-pressed', String(btn.dataset.sort === key));
          }
          for (const [key, label] of metrics) {
            const btn = action(label, () => paint(key), 'mvTab');
            btn.dataset.sort = key;
            controls.append(btn);
          }
          paint(metrics[0][0]);
          content.append(controls, board);
        }
        content.append(row(action(v.download, () => save('modelcost-process-2026.json', {
          year: 2026, synthetic: !!demo, execution: results, ...(d && { dialogue: d }),
        }), 'mvLink'), action(v.business, () => show('business'))));
      }
      if (d?.measured) {
        content.append(el('h3', u.dialogue), grid(stat(u.multi, count(d.multiSessions)),
          stat(u.followups, count(d.followups)), stat(u.measured, count(d.measured))), desc(u.dialogueNote));
        if (d.omitted || d.limitedSessions) content.append(desc(u.limited));
        const hits = Object.entries(d.counts)
          .filter(([,pair]) => pair[0] > 0)
          .sort(([,a],[,b]) => b[0]-a[0]);
        const rows = hits.map(([label,[n,threads]]) => [
          u[label.replace(/^dialogue_/, '').replace(/^followup_questions$/, 'questions')],
          count(n), count(threads), meter(pct(100 * n / d.measured), n / d.measured),
        ]);
        if (rows.length) content.append(table([u.intent,u.mentions,u.sessions,u.measured + ' %'],rows));
        if (d.counts.dialogue_redos?.[0] > 0) content.append(el('p', u.redoTip, 'mvAdvice'));
      }
      if (results?.total?.aborted > 0) content.append(el('p',u.stopTip,'mvAdvice'));
      content.append(row(link(t.feedback, source('feedback')), link(t.public, source('ranking'))));
    }

    const communityURL = origin + '/?lang=' + lang + '#community';
    async function communityView(expected) {
      content.append(el('h2', c.community), desc(c.gate));
      const state = el('p', '…', 'mvText');
      content.append(state);
      try {
        const response = await fetch('/api/community?year=2026', {
          credentials: 'omit', redirect: 'error', signal: AbortSignal.timeout(12500),
        });
        if (!response.ok) throw Error();
        const board = await response.json();
        if (board?.source !== 'community' || board.year !== 2026 || board.synthetic !== false ||
            board.evidence !== 'verified' || !Array.isArray(board.groups)) throw Error();
        if (view !== expected || !dialog.open) return;
        state.remove();
        if (board.groups.length) businessView(board, true);
        else {
          content.append(el('p', c.empty, 'mvAdvice'), desc(c.communityTip),
            row(action(v.sample, () => show('business')),
              link(t.public, source('ranking')), action(t.peers, () => show('peers'), 'mvLink')));
        }
      } catch {
        if (view !== expected || !dialog.open) return;
        state.textContent = t.retry;
        content.append(row(action(c.community, () => show('community')), link(t.public,source('ranking'))));
      }
    }

    function businessView(board, community = false) {
      const axisName = { model: t.model, harness: 'Harness', plan: v.plan };
      const guide = 'https://github.com/Han-1413141/token-year/blob/main/docs/delivery-boards.md';
      const extra = report.outcomes;
      if (!community) content.append(el('h2', v.business));
      if (!board?.groups.length) {
        content.append(desc(t.modelcostIntro));
        if (extra?.groups.length) content.append(action(t.accept, () => show('value')));
        if (board?.excluded) content.append(desc(v.exclude + '  ' + board.excluded));
        content.append(row(link(v.sample, origin + '/?lang=' + lang + '#business'), link(c.community, communityURL),
          link(t.guide,guide),link(t.submitGuide,source('contribute')),link(v.fallback,source('ranking'))));
        return;
      }
      const info = row(el('span',community ? 'ModelCost · C2 / W2' : board.synthetic ? t.example : v.personal,'mvFlag'),
        el('span', v.totalGoals + '  ' + board.tasks.toLocaleString(lang)));
      if (!community) info.append(el('span', v.exclude + '  ' + board.excluded));
      else info.append(el('time', new Date(board.updatedAt).toLocaleDateString(lang)));
      content.append(info,desc(community ? c.basis : v.explain),desc(v.observe));
      const axes = row(), filter = row(), frame = el('div');
      content.append(axes,filter,frame);
      const measure = el('select');
      measure.setAttribute('aria-label', v.rank);
      const summary = el('select');
      summary.setAttribute('aria-label', v.business);
      const base = el('select');
      base.setAttribute('aria-label', v.reference);
      const columns = [
        [t.accept, m => m.costPerAcceptedMinor, 1],
        [v.quality, m => m.completion, -1],
        [v.first, m => m.firstPassRate, -1],
        [v.minutes, m => m.accepted && m.humanMinutes != null ? m.humanMinutes/m.accepted : null, 1],
        [v.tokenPer, m => m.accepted && m.tokens != null ? m.tokens/m.accepted : null, 1],
        [v.counter, m => m.spendMinor/m.tasks, 1],
      ];
      const picker = (label,select) => {
        const l = el('label',label,'mvSelect');
        l.append(select);
        return l;
      };
      filter.append(picker(c.selector,summary),picker(v.rank,measure),picker(v.reference,base));
      const number = n => n == null ? '—' : n.toLocaleString(lang,{maximumFractionDigits:2});
      function addOption(select,txt,i) {
        const o = el('option',txt);
        o.value = i;
        select.append(o);
      }
      function render() {
        const g = board.groups[+summary.value];
        const ref = g.rows[+base.value];
        const selected = +measure.value;
        const [,metric,order] = columns[selected];
        const currency = x => x == null ? '—' : (x/100).toLocaleString(lang, {
          style:'currency',currency:g.currency,maximumFractionDigits:4,
        });
        const delta = (m, metric, format, scale=1) => {
          const a = metric(m), b = metric(ref);
          if (a == null || b == null) return '—';
          const diff = (a-b)*scale;
          return (diff > 0 ? '+' : '') + format(diff);
        };
        const labels = t.outcomeLabels;
        frame.replaceChildren(el('h4', [g.month, labels[g.kind], g.model, g.harness, g.plan, labels[g.billing],
          labels[g.payment], labels[g.allocation], labels[g.costCoverage], labels[g.verification],
          labels[g.acceptance] + ' × ' + (g.acceptanceTotal ?? g.acceptanceBand)].filter(Boolean).join('  ·  ')));
        const precomputed = ['rank','completionRank',null,'humanRank','tokensRank'][selected];
        const exactRank = precomputed && g.rows.every(r => Object.hasOwn(r, precomputed));
        const records = g.rows.slice().sort((a,b) => {
          if (exactRank) return (a[precomputed] ?? Infinity) - (b[precomputed] ?? Infinity);
          const av = metric(a), bv = metric(b);
          if (av == null || bv == null) return Number(av == null) - Number(bv == null);
          return order * (av - bv);
        });
        const comparable = records.filter(x => metric(x) != null).length >= 2;
        let position = null;
        const fmtMetric = (m,i) => {
          const x = columns[i][1](m);
          if (x == null) return '—';
          if (i === 0 || i === 5) return currency(x);
          if (i === 1 || i === 2) return pct(100*x);
          if (i === 4) return format(x);
          return number(x);
        };
        const ranked = table([t.rank,axisName[g.axis],columns[selected][0],v.saved,v.timeDiff,v.passDiff],
          records.map((m,i) => {
            if (!comparable || metric(m) == null) position = null;
            else if (!i || metric(m) !== metric(records[i-1])) position = i+1;
            return [exactRank ? m[precomputed] : position,(g.axis === 'model' ? name : x => el('bdi', x))(m.name + (m.smallSample ? ' *' : '')),fmtMetric(m,selected),
              delta(m,columns[0][1],currency),delta(m,columns[3][1],number),delta(m,columns[1][1],number,100)];
          }));
        frame.append(ranked,desc(v.interpret));
        if (!comparable) frame.append(desc(v.neutral));
        if (records.some(x => x.smallSample)) frame.append(desc('* ' + labels.smallSample));
        const visible = [...measure.options].map(o => +o.value);
        const evidence = table([axisName[g.axis],v.totalGoals,...(community ? [c.sources] : []),
          t.passed,t.tries,v.bill,...visible.map(i=>columns[i][0])],
          records.map(m => [m.name,number(m.tasks),...(community ? [number(m.sources)] : []),
            number(m.accepted),number(m.retries),currency(m.spendMinor),...visible.map(i=>fmtMetric(m,i))]));
        evidence.classList.add('mvWide');
        frame.append(el('h3',v.logbook),evidence);
      }
      function setGroup() {
        const g = board.groups[+summary.value];
        base.replaceChildren();
        measure.replaceChildren();
        g.rows.forEach((m,i) => addOption(base,m.name,i));
        columns.forEach(([label,metric],i) => {
          if (!i || g.rows.some(m => metric(m) != null)) addOption(measure,label,i);
        });
        render();
      }
      function setAxis(axis) {
        summary.replaceChildren();
        board.groups.forEach((g,i) => {
          if (g.axis === axis) addOption(summary,
            [i+1,g.month,t.outcomeLabels[g.kind],g.model,g.harness,g.plan].filter(Boolean).join(' · '),i);
        });
        for (const btn of axes.children) btn.setAttribute('aria-pressed', String(btn.dataset.axis===axis));
        setGroup();
      }
      for (const key of Object.keys(axisName)) {
        if (!board.groups.some(g => g.axis === key)) continue;
        const btn = action(axisName[key], () => setAxis(key), 'mvTab');
        btn.dataset.axis = key;
        axes.append(btn);
      }
      summary.onchange = setGroup;
      base.onchange = measure.onchange = render;
      setAxis(axes.firstElementChild.dataset.axis);
      const links = row(link(t.guide,guide),link(v.fallback,source('ranking')));
      if (!community) links.append(link(t.submitGuide,source('contribute')));
      if (!community) links.prepend(buttons.community ? action(c.community, () => show('community')) : link(c.community, communityURL));
      content.append(links);
    }

    const labels = { activeDays:t.days, modelCount:t.modelCount, topPct:t.topPct, peakPct:t.peakPct,
      cachePct:t.hit, unitMilliCny:t.mix + ' · ' + t.unit, outputPct:t.outputPct,
      coveragePct:t.coverage, verifyPct:t.acceptance, requestCount:t.inputs,
      highPct:h.highPct, kindCount:h.kindCount, profileCount:h.profileCount };
    const display = (key, n) => key === 'unitMilliCny' ? money(n / 1000) : key.endsWith('Pct') ? pct(n) : n.toLocaleString(lang);
    function peers(expectedView) {
      content.append(el('h2', t.year), desc(t.peersIntro || t.modelcostIntro));
      if (hosted) {
        const state = el('div');
        content.append(state);
        state.append(el('p', '…', 'mvText'));
        window.YearPeers.request().then(result => {
          if (view !== expectedView || !dialog.open) return;
          state.remove();
          if (result.me && !entry) showComparison(result);
          if (entry) choices(entry, result.me);
          else choose(result.me);
        }).catch(() => {
          if (view !== expectedView) return;
          state.textContent = t.retry;
          content.append(action(t.peers, () => show('peers')));
        });
      } else if (own) choices(own, null);
      else content.append(desc(t.pick), link(t.manage, origin + '/?lang=' + lang + '#peers'));
    }
    function choose(previous) {
      const input = el('input');
      input.type = 'file';
      input.accept = '.json';
      input.hidden = true;
      const pick = action(t.choose, () => input.click());
      input.onchange = async () => {
        try {
          const file = input.files[0];
          if (!file || file.size > 1024) throw Error();
          const read = window.YearPeers.parse(await file.text());
          if (!read) throw Error();
          entry = read;
          show('peers');
        } catch { status.textContent = t.retry; input.value = ''; }
      };
      content.append(desc(t.pick), row(pick, input, link(t.feedback, source('feedback'))));
      if (!previous) content.append(desc(t.peersLocked), desc(t.threshold));
    }
    function choices(data, previous) {
      content.append(el('h3', t.preview), desc(t.privacy));
      if (data.profileCount) content.append(desc(h.upload));
      const group = el('div', null, 'mvChoice');
      const state = selections.get(data) || {};
      selections.set(data, state);
      const selected = { ...data };
      for (const keys of [['activeDays','modelCount','peakPct','topPct'],['cachePct'],
        ['unitMilliCny','outputPct','coveragePct'],['verifyPct','requestCount'],['highPct','kindCount','profileCount']]) {
        if (!(keys[0] in data)) continue;
        const line = el('label');
        const check = el('input');
        check.type = 'checkbox';
        check.disabled = keys[0] === 'activeDays';
        const offered = keys[0] === 'highPct' ? !!previous?.profileCount : !previous || keys[0] in previous;
        check.checked = check.disabled || (state[keys[0]] ?? (hosted && (data === fromReport || offered)));
        check.onchange = () => {
          state[keys[0]] = check.checked;
          for (const key of keys) {
            if (check.checked) selected[key] = data[key];
            else delete selected[key];
          }
        };
        check.onchange();
        line.append(check);
        const fields = el('div');
        for (const key of keys) fields.append(row(el('span',labels[key]), el('bdi',display(key,data[key]))));
        line.append(fields);
        group.append(line);
      }
      content.append(group, desc(t.peersLocked), desc(t.threshold));
      if (!hosted) {
        content.append(row(action(t.preview, () => window.YearPeers.transfer({ ...selected }, origin, () => {
          status.textContent = t.pick;
        })),action(t.save, () => save('modelcost-compare-2026.json',selected), 'mvLink')));
      } else {
        content.append(row(action(t.review, () => confirm('POST', { ...selected })),
          action(t.cancel, () => { entry = null; show('peers'); }, 'mvLink')));
      }
    }
    async function confirm(method, data) {
      if (busy) return;
      busy = true;
      const controls = [...dialog.querySelectorAll('button:not(:disabled),input:not(:disabled)')];
      for (const input of controls) input.disabled = true;
      status.textContent = '…';
      try {
        const result = await window.YearPeers.request(method, data);
        if (!dialog.open) return;
        entry = null;
        content.replaceChildren(el('h2', t.year));
        status.textContent = '';
        if (result.me) showComparison(result);
        else content.append(desc(t.withdrawn));
        choose(result.me);
      } catch { status.textContent = t.retry; }
      finally {
        busy = false;
        for (const input of controls) input.disabled = false;
      }
    }
    function showComparison({ me, comparison }) {
      content.append(desc(t.direction), desc(t.threshold), table(['ModelCost', t.traits, t.size, t.below],
        Object.entries(comparison).map(([key, item]) => [labels[key], display(key,me[key]), item.n,
          item.lowerPct == null ? t.waiting : meter(pct(item.lowerPct), item.lowerPct / 100)])));
      content.lastElementChild.classList.add('mvCompare');
      const remove = action(t.withdraw, () => {
        remove.replaceWith(row(action(t.withdraw, () => confirm('DELETE')), action(t.cancel, () => show('peers'), 'mvLink')));
      },'mvLink');
      content.append(row(remove,link(t.public,source('ranking'))));
    }
    dialog.showModal();
    show(Object.hasOwn(buttons, tab) ? tab : Object.keys(buttons)[0]);
    exit.focus();
  }
  window.YearValue = Object.freeze({ open, overview, purpose, caption, invitation, researchInvitation, pricingDisclosure });
})();
