(() => {
  'use strict';
  const $ = (selector) => document.querySelector(selector);
  const all = (selector) => [...document.querySelectorAll(selector)];
  const { cost, strings, assets, reelPortraits, attribution, boardOrigin, sampleLabel, monitor: monitoring } =
    JSON.parse($('#cost-payload').textContent);
  if (monitoring) cost.monitor = monitoring;
  const element = (tag, text, className) => {
    const node = document.createElement(tag);
    if (text != null) node.textContent = text;
    if (className) node.className = className;
    return node;
  };
  const storage = 'modelcost.year.language';
  const normalize = (raw) => {
    const tag = String(raw || '')
      .trim()
      .replaceAll('_', '-')
      .toLowerCase();
    if (/^zh(?:-|$)/.test(tag)) return /-(tw|hk|mo|hant)\b/.test(tag) ? 'zh-TW' : 'zh-CN';
    const base = tag.split('-')[0];
    const code = { iw: 'he', in: 'id', tl: 'fil' }[base] || base;
    return Object.hasOwn(strings, code) ? code : null;
  };
  let saved;
  try {
    saved = localStorage.getItem(storage);
  } catch {}
  const lang =
    normalize(new URLSearchParams(location.search).get('lang')) ||
    normalize(saved) ||
    (navigator.languages || []).map(normalize).find(Boolean) ||
    normalize(navigator.language) ||
    'en';
  const t = strings[lang];
  document.documentElement.lang = lang;
  document.documentElement.dir = ['ar', 'he', 'fa', 'ur'].includes(lang) ? 'rtl' : 'ltr';
  document.title = cost.year + ' ' + t.title + ' · ModelCost';
  for (const label of all('[data-text]')) label.textContent = t[label.dataset.text];
  for (const input of all('[data-label]')) input.setAttribute('aria-label', t[input.dataset.label]);
  for (const [code, labels] of Object.entries(strings)) $('#language').add(new Option(labels.name, code));
  $('#language').value = lang;
  $('#language').onchange = (e) => {
    const code = e.target.value;
    try {
      localStorage.setItem(storage, code);
    } catch {}
    const next = new URL(location.href);
    next.searchParams.set('lang', code);
    location.replace(next.href);
  };
  $('#usage').href = './token-year-2026.html?lang=' + lang;
  const history = window.ModelHistory.forLocale(lang);
  const { decorate } = window.ModelReel;
  window.ModelReel.installFriends((key) => assets[key]);
  const usageOnly = cost.cny == null;
  if (usageOnly) {
    document.body.classList.add('usageOnly');
    for (const node of all('.trace,.allocation,.side,#currency,.hero [data-text=note]')) node.hidden = true;
    $('.hero [data-text=estimate]').textContent = t.total;
  }
  if (cost.plans?.length) {
    const panel = $('#subscription');
    panel.append(history.planSheet(cost.plans));
    panel.hidden = false;
  }
  $('#historyLink').textContent = '▷ ' + history.title;
  if (sampleLabel) $('header h1').prepend(sampleLabel + ' · ');
  $('#historyLink').hidden = !cost.models.length;
  const watchHistory = (startAtPlans = false) => history.watch(cost, {
    asset: (name) => name === 'dawn' ? $('.hero img').src : assets[name],
    currency: currency(),
    reelPortraits,
    sampleLabel,
    credits: attribution,
    startAtPlans,
  });
  $('#historyLink').onclick = () => watchHistory();
  $('#valueLink').textContent = 'ModelCost   /   ' + window.YearValueText[lang].lab + '   ↗';
  $('#valueLink').onclick = () => window.YearValue.open(cost, { origin: boardOrigin });
  $('#valueLink').after(window.YearValue.researchInvitation(boardOrigin));
  $('main.wrap').prepend(window.YearValue.invitation(boardOrigin));
  $('main.wrap').append(window.YearValue.invitation(boardOrigin, true));
  if (cost.monitor) {
    const monitor = element('button', '◷  ' + window.YearValueText[lang].monitor.link + '   ↗', 'mvOpen');
    monitor.type = 'button';
    monitor.id = 'monitorLink';
    monitor.onclick = () => window.YearValue.open(cost, { origin: boardOrigin, tab: 'monitor' });
    $('#valueLink').after(monitor);
  }
  $('#source').textContent = cost.version;
  $('#fx').textContent = '1 USD = ' + cost.fx + ' CNY' + (cost.fxDay ? ' · ' + cost.fxDay : '');
  $('#write').hidden = !cost.breakdown.some((row) => row.name === 'cacheWrite' && row.cny > 0);
  if (cost.scan) {
    const { errors, mixedSnapshots, mismatchDays } = cost.scan;
    const scan = $('#scan');
    scan.hidden = !(errors || mixedSnapshots || mismatchDays);
    if (errors) scan.append(element('p', errors === 1 ? t.oneError : t.errors.replace('{n}', errors)));
    if (mixedSnapshots) scan.append(element('p', t.mixed));
    if (mismatchDays)
      scan.append(element('p', mismatchDays === 1 ? t.oneDay : t.mismatch.replace('{n}', mismatchDays)));
  }
  const palette = ['#ffce83', '#84d8cf', '#94baff', '#c5a7f6', '#f09d91', '#9bb7d5'];
  const fmt = (n, precision = 2) => n.toLocaleString(lang, { maximumFractionDigits: precision });
  const compact = (n) => {
    for (const [factor, suffix] of [
      [1e12, ['zh-CN', 'zh-TW', 'ja'].includes(lang) ? '兆' : 'T'],
      [1e9, 'B'],
      [1e6, 'M'],
      [1e3, 'K'],
    ])
      if (n >= factor) {
        const result = fmt(n / factor) + ' ' + suffix;
        return document.documentElement.dir === 'rtl' ? '\u2066' + result + '\u2069' : result;
      }
    return fmt(n);
  };
  const percent = (a, b) => {
    if (a == null || !b) return '—';
    if (a > 0 && a / b < 0.0001) return '<' + fmt(0.01) + '%';
    if (a < b && a / b > 0.9999) return '>' + fmt(99.99) + '%';
    return fmt((100 * a) / b) + '%';
  };
  const currency = () => $('#currency').value;
  const convert = (cny) => (currency() === 'CNY' ? cny : cny / cost.fx);
  const formatMoney = (cny) => {
    const amount = convert(cny);
    const digits = amount > 0 && amount < 0.01 ? Math.min(12, Math.ceil(-Math.log10(amount)) + 1) : 2;
    return new Intl.NumberFormat(lang, {
      style: 'currency',
      currency: currency(),
      currencyDisplay: 'narrowSymbol',
      minimumFractionDigits: 2,
      maximumFractionDigits: digits,
    });
  };
  const money = (cny) => (cny == null ? '—' : formatMoney(cny).format(convert(cny)));
  const date = (key) => {
    const isDay = key.length > 7;
    return new Date(key + (isDay ? '' : '-01') + 'T12:00:00').toLocaleDateString(lang, {
      month: 'short',
      day: isDay ? 'numeric' : undefined,
    });
  };
  const modelName = (text) => (text === 'unknown' ? t.unknown : text.replace(/^gpt-/i, 'GPT-'));
  const highest = (list) =>
    list.reduce((best, r) => (r.cny != null && (!best || r.cny > best.cny) ? r : best), null);
  const colored = (node, color) => {
    node.style.setProperty('--shade', color);
    return node;
  };
  const mark = (color) => colored(element('i', null, 'dot'), color);
  const named = (group, key) => (['days', 'months'].includes(group) ? date(key) : modelName(key));
  let period = 'days',
    group = 'models',
    expanded = false;
  let index, positions, ordered;
  const peak = highest(cost.days);
  const lead = highest(cost.models);
  const book = createAlmanac({ cost, lang, assets, reelPortraits, element, t, date, fmt, compact, percent, money, modelName, watchHistory });

  function overview() {
    const amount = $('#amount');
    amount.replaceChildren();
    if (usageOnly) {
      amount.classList.add('empty');
      amount.textContent = compact(cost.total) + ' Token';
    } else {
      for (const { type, value } of formatMoney(cost.cny).formatToParts(convert(cost.cny))) {
        amount.append(['currency', 'decimal', 'fraction'].includes(type) ? element('small', value) : value);
      }
    }
    const stats = $('#stats');
    stats.replaceChildren();
    const add = (label, value, sub, model) => {
      const box = element('div', null, 'stat');
      const main = element('strong', value);
      if (model) decorate(main, model);
      box.append(element('span', label), main, element('small', sub));
      stats.append(box);
    };
    add(t.count, fmt(cost.days.length), cost.year);
    add(t.total, compact(cost.total), usageOnly ? fmt(cost.total) : t.coverage + ' · ' + percent(cost.covered, cost.total));
    const value = (row) => row.cny == null ? compact(row.total) + ' Token' : money(row.cny);
    if (peak) add(t.peak, date(peak.name), value(peak));
    if (lead) add(t.lead, modelName(lead.name), value(lead), lead.name);
  }

  // Use calendar distance on the x-axis, with no synthetic zeroes in gaps.
  const chart = $('#chart');
  function point(i) {
    index = i;
    const { name, total, covered, cny } = ordered[i];
    const info = $('#readout');
    const detail = [compact(total) + ' Token'];
    if (covered && covered < total) detail.push(t.part);
    info.replaceChildren(
      element('span', date(name)),
      ...(cny == null ? [] : [element('strong', money(cny))]),
      element('small', detail.join(' · ')),
    );
    chart.setAttribute('aria-valuenow', i + 1);
    chart.setAttribute(
      'aria-valuetext',
      [date(name), ...(cny == null ? [] : [money(cny)]), ...detail].join(' · '),
    );
    $('#cursor').setAttribute('transform', 'translate(' + positions[i] + ',0)');
    $('#pointer').setAttribute('cy', $('#bar' + i).getAttribute('y'));
    chart.querySelector('.selected')?.classList.remove('selected');
    $('#bar' + i).classList.add('selected');
  }

  function trace() {
    for (const btn of all('[data-period]')) btn.setAttribute('aria-pressed', btn.dataset.period === period);
    ordered = cost[period].filter((row) => row.cny != null);
    if (!ordered.length) return;
    chart.setAttribute('aria-valuemax', ordered.length);
    const best = highest(ordered);
    const max = best?.cny || 1;
    const daily = period === 'days';
    const unit = (key) => (daily ? Date.parse(key) / 86400000 : Number(key.slice(5)));
    const first = unit(ordered[0].name);
    const span = unit(ordered.at(-1).name) - first + 1;
    const w = chart.clientWidth;
    const left = 57,
      top = 12,
      base = 184,
      right = w - 13;
    const slot = (right - left) / span;
    const width = Math.max(0.6, Math.min(slot * (daily ? 0.78 : 0.56), daily ? 14 : 52));
    positions = ordered.map((r) => left + (unit(r.name) - first + 0.5) * slot);
    const level = (a) => base - ((base - top) * a) / max;
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.setAttribute('viewBox', '0 0 ' + w + ' 217');
    svg.setAttribute('aria-hidden', 'true');
    const shape = (tag, attrs, parent = svg, text) => {
      const el = document.createElementNS(svg.namespaceURI, tag);
      for (const [key, val] of Object.entries(attrs)) el.setAttribute(key, val);
      if (text != null) el.textContent = text;
      parent.append(el);
      return el;
    };
    const grad = shape('linearGradient', { id: 'bars', x1: 0, x2: 0, y1: 0, y2: 1 }, shape('defs', {}));
    shape('stop', { offset: 0, 'stop-color': '#9ce6ea' }, grad);
    shape('stop', { offset: 1, 'stop-color': '#408cbc' }, grad);
    for (let i = 0; i <= 4; i++) {
      const n = (max * (4 - i)) / 4;
      const y = level(n);
      shape('path', {
        d: 'M' + left + ' ' + y + 'H' + right,
        stroke: '#32435b',
        'stroke-dasharray': i === 4 ? 'none' : '3 5',
      });
      if (best && (best.cny || !n)) {
        const a = n ? convert(n) : 0;
        const label = a > 0 && a < 0.01 ? a.toPrecision(2) : compact(a);
        shape('text', { x: left - 10, y: y + 4, 'text-anchor': 'end' }, svg, label);
      }
    }
    let lastLabel = -Infinity;
    for (let i = 0; i < span; i++) {
      const d = daily ? new Date((first + i) * 86400000) : new Date(Date.UTC(cost.year, first + i - 1, 1));
      const x = left + (i + 0.5) * slot;
      if (daily && span > 45 && d.getUTCDate() !== 1 && i !== 0) continue;
      if (x - lastLabel < 60 || (right - x < 24 && span > 1 && i !== span - 1)) continue;
      const text = d.toLocaleDateString(lang, {
        month: 'short',
        day: daily && span <= 45 ? 'numeric' : undefined,
        timeZone: 'UTC',
      });
      shape('text', { x: Math.min(right - 13, x), y: 210, 'text-anchor': 'middle' }, svg, text);
      lastLabel = x;
    }
    ordered.forEach((row, i) => {
      const y = Math.min(base - 2, level(row.cny || 0));
      shape('rect', {
        id: 'bar' + i,
        x: positions[i] - width / 2,
        y,
        height: base - y,
        width,
        rx: Math.min(width / 2, 4),
        fill: 'url(#bars)',
      });
    });
    const cursor = shape('g', { id: 'cursor' });
    shape('path', { d: 'M0 8V' + base, stroke: '#ffda91', 'stroke-dasharray': '4 3' }, cursor);
    shape(
      'circle',
      { id: 'pointer', cx: 0, r: 4.8, fill: '#ffdb93', stroke: '#1a2a3e', 'stroke-width': 2 },
      cursor,
    );
    chart.replaceChildren(svg);
    point(index ?? (best ? ordered.indexOf(best) : 0));
  }
  function locate(e) {
    if (!positions?.length) return;
    const x = e.clientX - chart.getBoundingClientRect().left;
    const next = positions.reduce(
      (closest, p, i) => (Math.abs(x - p) < Math.abs(x - positions[closest]) ? i : closest),
      0,
    );
    if (next !== index) point(next);
  }
  chart.onpointermove = chart.onpointerdown = locate;
  chart.onkeydown = (event) => {
    const keys = {
      ArrowLeft: index - 1,
      ArrowRight: index + 1,
      ArrowDown: index - 1,
      ArrowUp: index + 1,
      Home: 0,
      End: ordered.length - 1,
    };
    if (!Object.hasOwn(keys, event.key) || !ordered.length) return;
    event.preventDefault();
    point(Math.max(0, Math.min(ordered.length - 1, keys[event.key])));
  };
  for (const button of all('[data-period]'))
    button.onclick = () => {
      period = button.dataset.period;
      index = undefined;
      trace();
    };

  function distribution() {
    for (const btn of all('[data-group]')) btn.setAttribute('aria-pressed', btn.dataset.group === group);
    const map = $('#map'),
      note = $('#mapNote');
    map.replaceChildren();
    note.replaceChildren();
    if (!cost.cny) {
      map.append(element('div', money(0), 'noData'));
      return;
    }
    const rows = cost[group].filter((r) => r.cny > 0);
    const parts = rows.filter((row) => row.cny / cost.cny >= 0.055).slice(0, 5);
    const rest = rows.slice(parts.length);
    if (rest.length === 1) parts.push(rest[0]);
    else if (rest.length)
      parts.push({ name: t.other, cny: rest.reduce((s, r) => s + r.cny, 0), other: true });
    const sum = (items) => items.reduce((s, item) => s + item.cny, 0);
    // Recursive weighted split. Cells are proportional even when labels don't fit.
    function split(items, x, y, w, h) {
      const total = sum(items);
      if (items.length > 1) {
        let mid = 1;
        while (
          mid < items.length - 1 &&
          Math.abs(sum(items.slice(0, mid + 1)) - total / 2) < Math.abs(sum(items.slice(0, mid)) - total / 2)
        )
          mid++;
        const a = items.slice(0, mid),
          b = items.slice(mid),
          f = sum(a) / total;
        if (w >= h) {
          split(a, x, y, w * f, h);
          split(b, x + w * f, y, w * (1 - f), h);
        } else {
          split(a, x, y, w, h * f);
          split(b, x, y + h * f, w, h * (1 - f));
        }
        return;
      }
      const row = items[0],
        i = parts.indexOf(row),
        title = modelName(row.name);
      const value = percent(row.cny, cost.cny);
      const btn = colored(element('button', null, 'tile'), palette[i]);
      btn.dir = 'auto';
      Object.assign(btn.style, { left: x + 'px', top: y + 'px', width: w + 'px', height: h + 'px' });
      btn.title = [title, money(row.cny), value].join(' · ');
      btn.setAttribute('aria-label', t.select + ' · ' + btn.title);
      if (w < 98 || h < 63) btn.classList.add('dense');
      else if (w < 143) btn.classList.add('compact');
      const caption = (tag) => {
        const label = element(tag, title);
        return row.other || (tag === 'strong' && w < 110) ? label : decorate(label, row.name, group === 'clients');
      };
      if (w >= 43 && h >= 22) btn.append(caption('strong'), element('span', value));
      btn.onpointerenter = btn.onfocus = () => {
        note.replaceChildren(
          mark(palette[i]),
          caption('bdi'),
          element('strong', money(row.cny)),
          element('span', value),
        );
      };
      btn.onclick = () => {
        $('#ledger').open = true;
        $('#detailType').value = group;
        expanded = true;
        table();
        const entries = [...$('#details tbody').children];
        const target = entries[i];
        const selected = row.other ? entries.slice(i, rows.length) : [target];
        for (const entry of selected) entry.classList.add('active');
        target.tabIndex = -1;
        target.focus({ preventScroll: true });
        target.scrollIntoView({ block: 'center' });
      };
      map.append(btn);
      if (!i) btn.onfocus();
    }
    split(parts, 0, 0, map.clientWidth, map.clientHeight);
  }
  for (const button of all('[data-group]'))
    button.onclick = () => {
      group = button.dataset.group;
      $('#detailType').value = group;
      expanded = false;
      distribution();
      table();
    };

  const nameFor = { models: t.models, clients: t.tools, days: t.day, months: t.month };
  function table() {
    const type = $('#detailType').value;
    $('#export').title = t.export + ' · ' + nameFor[type];
    const data = cost[type],
      rows = expanded ? data : data.slice(0, 8);
    $('#col').textContent = nameFor[type];
    $('#feeCol').textContent = t.amount + ' (' + currency() + ')';
    const otherIndex = Math.min(5, cost[group].filter((r) => cost.cny && r.cny / cost.cny >= 0.055).length);
    function line(label, item, i) {
      const tr = element('tr');
      const name = element('td');
      if (type === group && i != null && item.cny > 0) {
        name.append(mark(palette[Math.min(i, otherIndex)]));
      }
      const caption = element('bdi', label);
      if (item !== cost && ['models', 'clients'].includes(type)) decorate(caption, item.name, type === 'clients');
      name.append(caption);
      const amount = element('td', compact(item.total));
      amount.title = fmt(item.total);
      const coverage = element('td', item.covered ? percent(item.covered, item.total) : '');
      if (item.covered) coverage.title = t.covered + ' · ' + fmt(item.covered);
      tr.append(
        name,
        amount,
        coverage,
        element('td', item.cny == null ? '' : money(item.cny)),
        element('td', item.cny == null ? '' : percent(item.cny, cost.cny)),
      );
      return tr;
    }
    $('#details tbody').replaceChildren(...rows.map((r, i) => line(named(type, r.name), r, i)));
    $('#details tfoot').replaceChildren(line(t.sum, cost));
    const toggle = $('#more');
    toggle.hidden = data.length <= 8;
    toggle.setAttribute('aria-expanded', expanded);
    toggle.textContent = expanded ? t.less + ' ↑' : t.more + ' (' + data.length + ') ↓';
  }
  $('#more').onclick = () => {
    expanded = !expanded;
    table();
    if (!expanded) $('#details').scrollIntoView({ block: 'nearest' });
  };
  $('#detailType').onchange = () => {
    const key = $('#detailType').value;
    if (['models', 'clients'].includes(key)) {
      group = key;
      distribution();
    }
    expanded = false;
    table();
  };

  function composition() {
    const holder = $('#composition'),
      scope = $('#scope');
    holder.replaceChildren();
    scope.replaceChildren();
    const band = (container, values, total, colors) => {
      const bar = element('div', null, 'band');
      values.forEach((v, i) => {
        if (!v) return;
        const segment = colored(element('div'), colors[i]);
        segment.style.width = (100 * v) / total + '%';
        bar.append(segment);
      });
      container.append(bar);
    };
    const items = cost.breakdown.filter((r) => r.cny > 0).sort((a, b) => b.cny - a.cny);
    const colors = ['#86d9d2', '#ffcb80', '#8fbcff', '#d1a8f8', '#f09d91'];
    if (!items.length) holder.append(element('div', money(0), 'noData'));
    else
      band(
        holder,
        items.map((item) => item.cny),
        cost.cny,
        colors,
      );
    items.forEach((item, i) => {
      const row = element('div', null, 'item');
      row.append(
        mark(colors[i]),
        element('span', t[item.name]),
        element('strong', money(item.cny)),
        element('small', percent(item.cny, cost.cny)),
      );
      holder.append(row);
    });
    band(scope, [cost.covered, cost.total - cost.covered], cost.total, ['#83ded9', '#7f91a7']);
    for (const [key, n] of [
      ['total', cost.total],
      ['covered', cost.covered],
    ]) {
      const row = element('div', null, 'valueRow');
      row.append(element('span', t[key]), element('b', fmt(n)));
      scope.append(row);
    }
  }

  // A single group per export prevents users from summing the same expenses
  // multiple times. Never evaluate custom model names as spreadsheet formulas.
  function csvCell(value) {
    if (value == null) return '';
    if (typeof value === 'number') return String(value);
    const text = String(value).replace(/[\x00-\x1f\x7f]/g, ' ');
    const prefix = /^[\s\u200b-\u200f\ufeff]*[=+\-@＝＋－＠]/u.test(text) ? "'" : '';
    return '"' + prefix + text.replaceAll('"', '""') + '"';
  }
  $('#export').onclick = () => {
    const type = $('#detailType').value;
    const includeDates = type === 'models';
    const columns = includeDates ? [history.first, history.last, t.count] : [];
    const records = [
      [nameFor[type], t.total, t.covered, t.amount + ' (' + currency() + ')', t.version, ...columns],
      ...cost[type].map((r) => [
        r.name,
        r.total,
        r.covered,
        r.cny == null ? null : convert(r.cny),
        cost.version,
        ...(includeDates
          ? [history.stamp(r.first, r.firstTime), history.stamp(r.last, r.lastTime), r.days]
          : []),
      ]),
    ];
    const csv = records.map((row) => row.map(csvCell).join(',')).join('\r\n');
    const url = URL.createObjectURL(new Blob(['\ufeff', csv], { type: 'text/csv;charset=utf-8' }));
    const anchor = element('a');
    anchor.href = url;
    anchor.download = 'cost-year-' + cost.year + '-' + type + '-' + currency() + '.csv';
    anchor.click();
    setTimeout(() => URL.revokeObjectURL(url), 2000);
  };
  function render() {
    overview();
    book();
    table();
    if (usageOnly) return;
    trace();
    distribution();
    composition();
  }
  $('#currency').onchange = render;
  render();
  const resize = new ResizeObserver(() => {
    if (!chart.clientWidth) return;
    trace();
    distribution();
  });
  resize.observe(chart);
  resize.observe($('#map'));
  if (location.hash === '#history' || (location.hash === '#plans' && cost.plans?.length)) {
    watchHistory(location.hash === '#plans');
    try { window.history.replaceState(null, '', location.href.split('#')[0]); } catch {}
  }
})();
