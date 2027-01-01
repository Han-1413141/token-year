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
    return v;
  }

  function open(report, { origin, tab = 'value', entry = null } = {}) {
    if (document.getElementById('mcValue')) return;
    const lang = document.documentElement.lang;
    const t = window.YearValueText[lang];
    const hosted = location.protocol === 'https:' || location.protocol === 'http:';
    const source = (hash) => 'https://modelcost-ai.com/?lang=' + lang + '#' + hash;
    const local = report ? overview(report) : null;
    const demo = report?.demo;
    const fromReport = entry;
    const own = !demo && local && window.YearPeers.parse(JSON.stringify(local));
    const money = n => n == null ? '—' : '¥' + n.toLocaleString(lang, { minimumFractionDigits: 2, maximumFractionDigits: 4 });
    const format = n => n.toLocaleString(lang, { notation: 'compact', maximumFractionDigits: 2 });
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
    for (const id of ['value', 'habits', 'peers']) {
      if (!report && id !== 'peers') continue;
      const btn = action(t[id], () => show(id), 'mvTab');
      btn.dataset.view = id;
      nav.append(btn);
      buttons[id] = btn;
    }
    function show(id) {
      if (busy) return;
      view++;
      head.children[1].textContent = id === 'peers' ? 'ModelCost' : demo ? t.example : t.local;
      for (const [name, b] of Object.entries(buttons)) b.setAttribute('aria-pressed', String(id === name));
      status.textContent = '';
      content.replaceChildren();
      if (id === 'value') costs();
      if (id === 'habits') habits();
      if (id === 'peers') peers(view);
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
      content.append(row(link(t.public, source('ranking')), link('AgentRates', 'https://modelcost-ai.com/rates/?lang=' + lang + '#prices')));
      content.append(el('h3', t.accept));
      const outcomes = report.outcomes;
      if (outcomes?.groups?.length) {
        if (outcomes.synthetic) content.append(el('b', t.example, 'mvFlag'));
        content.append(desc(t.basis));
        for (const [i,g] of outcomes.groups.entries()) {
          const moneyMinor = x => x == null ? '—' : (x / 100).toLocaleString(lang, { style: 'currency', currency: g.currency, maximumFractionDigits: 4 });
          const labels = t.outcomeLabels;
          content.append(el('h4', [i + 1, g.month, labels[g.kind], g.harness,
            labels[g.verification], labels[g.acceptance] + ' × ' + g.acceptanceTotal,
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

    const labels = { activeDays:t.days, modelCount:t.modelCount, topPct:t.topPct, peakPct:t.peakPct,
      cachePct:t.hit, unitMilliCny:t.mix + ' · ' + t.unit, outputPct:t.outputPct,
      coveragePct:t.coverage, verifyPct:t.acceptance, requestCount:t.inputs };
    const display = (key, n) => key === 'unitMilliCny' ? money(n / 1000) : key.endsWith('Pct') ? pct(n) : n.toLocaleString(lang);
    function peers(expectedView) {
      content.append(el('h2', t.year), desc(t.modelcostIntro));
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
      const group = el('div', null, 'mvChoice');
      const state = selections.get(data) || {};
      selections.set(data, state);
      const selected = { ...data };
      for (const keys of [['activeDays','modelCount','peakPct','topPct'],['cachePct'],
        ['unitMilliCny','outputPct','coveragePct'],['verifyPct','requestCount']]) {
        if (!(keys[0] in data)) continue;
        const line = el('label');
        const check = el('input');
        check.type = 'checkbox';
        check.disabled = keys[0] === 'activeDays';
        check.checked = check.disabled || (state[keys[0]] ?? (hosted && (data === fromReport || !previous || keys[0] in previous)));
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
    show(tab);
    exit.focus();
  }
  window.YearValue = Object.freeze({ open, overview });
})();
