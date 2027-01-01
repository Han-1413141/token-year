import { status, submit, withdraw } from './transport.js';
import { ResearchSchema } from '../research-schema.js';
import { receiveResearchPreview } from '../research-bridge.js';
import { strings } from './strings.js';

const el = id => document.getElementById(id);
const language = el('language');
const languageKey = 'modelcost.year.language';
const names = {
    "zh-CN": "简体中文",
    "zh-TW": "繁體中文",
    "en": "English",
    "es": "Español",
    "hi": "हिन्दी",
    "ar": "العربية",
    "fr": "Français",
    "bn": "বাংলা",
    "pt": "Português",
    "ru": "Русский",
    "id": "Bahasa Indonesia",
    "ur": "اردو",
    "de": "Deutsch",
    "ja": "日本語",
    "pa": "ਪੰਜਾਬੀ",
    "mr": "मराठी",
    "te": "తెలుగు",
    "tr": "Türkçe",
    "ta": "தமிழ்",
    "vi": "Tiếng Việt",
    "ko": "한국어",
    "it": "Italiano",
    "fa": "فارسی",
    "sw": "Kiswahili",
    "gu": "ગુજરાતી",
    "th": "ไทย",
    "pl": "Polski",
    "uk": "Українська",
    "ms": "Bahasa Melayu",
    "fil": "Filipino",
    "nl": "Nederlands",
    "he": "עברית",
    "ha": "Hausa",
    "kn": "ಕನ್ನಡ",
    "ml": "മലയാളം",
    "am": "አማርኛ",
    "ro": "Română",
    "my": "မြန်မာ",
    "ne": "नेपाली"
  };

function supported(raw) {
  const tag = String(raw || '').trim().replaceAll('_', '-').toLowerCase();
  const base = tag.split('-')[0];
  const alias = { iw: 'he', in: 'id', tl: 'fil' };
  const code = base === 'zh' ? (/-(tw|hk|mo|hant)\b/.test(tag) ? 'zh-TW' : 'zh-CN')
    : Object.hasOwn(alias, base) ? alias[base] : base;
  return Object.hasOwn(names, code) && Object.hasOwn(strings, code) ? code : null;
}

let savedLang;
try { savedLang = localStorage.getItem(languageKey); } catch {}
const locales = [new URLSearchParams(location.search).get('lang'), savedLang,
  ...(navigator.languages || []), navigator.language];
let lang = locales.map(supported).find(Boolean) || 'en';
let t;
let numbers;
let payload = null;
let receipt = null;
let operation = '';
let message = '';
let fileMessage = '';
let generation = 0;

for (const [code, name] of Object.entries(names)) {
  if (!Object.hasOwn(strings, code)) continue;
  const item = new Option(name, code, false, code === lang);
  item.lang = code;
  item.dir = 'auto';
  language.add(item);
}
function translate() {
  t = strings[lang];
  numbers = new Intl.NumberFormat(lang);
  document.documentElement.lang = lang;
  document.documentElement.dir = ['ar', 'he', 'fa', 'ur'].includes(lang) ? 'rtl' : 'ltr';
  document.title = t.title + ' · ModelCost';
  el('audit-text').textContent = t.auditPrompt + ' ' + t.brief.forAudit + '\n\n' + `https://github.com/Han-1413141/token-year
node --test test/research-*.test.mjs test/brief-privacy.test.mjs test/narrative.test.mjs test/*-story.test.mjs
scripts/prepare-stats.mjs  src/prepare-stats.py  scripts/settlement-tasks.mjs
src/modelcost_stats/research.py  src/modelcost_stats/code_apis.py
src/modelcost_stats/context_story.py  src/modelcost_stats/trajectory_story.py
src/modelcost_stats/narrative.py  src/modelcost_stats/outcome_story.py
public/brief-privacy.js
public/research-aggregate.js  public/research-schema.js
public/research-bridge.js  public/research/study.js
public/research/transport.js  worker/research.js
POST / GET / DELETE  ${location.origin}/api/research`;
  el('endpoint').textContent = 'POST  ' + location.origin + '/api/research';
  document.querySelector('.back').href = 'https://modelcost-ai.com/?lang=' + lang + '#contribute';
  language.setAttribute('aria-label', t.language);
  for (const node of document.querySelectorAll('[data-text]')) {
    node.textContent = t[node.dataset.text] || '';
  }
  for (const item of document.querySelectorAll('[data-brief]')) {
    item.textContent = t.brief[item.dataset.brief];
  }
  el('copy-result').textContent = '';
  el('file-status').textContent = t[fileMessage] || '';
  if (payload) drawPreview();
  else showScope();
  sync();
}
language.addEventListener('change', () => {
  lang = supported(language.value) || 'en';
  try { localStorage.setItem(languageKey, lang); } catch {}
  const url = new URL(location.href);
  url.searchParams.set('lang', lang);
  history.replaceState(null, '', url);
  translate();
});

for (const button of document.querySelectorAll('.command button')) {
  button.addEventListener('click', async () => {
    const feedback = button.closest('#audit')?.querySelector('[role=status]') || el('copy-result');
    try {
      await navigator.clipboard.writeText(button.previousElementSibling.textContent);
      feedback.textContent = t.copied;
    } catch {
      feedback.textContent = t.copyFailed;
    }
  });
}

// Copy only validated group statistics and the two permitted properties per example.
function summary(text) {
  const data = JSON.parse(text);
  if (!ResearchSchema.valid(data)) throw new Error();
  // The offline command writes compact JSON. Reject duplicate keys and any
  // precision loss instead of previewing a different value from the file.
  if (JSON.stringify(data) !== text.trim()) throw new Error();
  return {
    version: data.version,
    basis: data.basis,
    groups: data.groups.map(({ category, difficulty, model, tasks, columns }) => ({
      category, difficulty, model, tasks, columns: columns.map(column => [...column]),
    })),
    ...(data.briefs ? { briefs: data.briefs.map(({ group, text }) => ({ group, text })) } : {}),
  };
}
function resetPreview() {
  generation++;
  payload = null;
  clearEditor();
  showScope();
  fileMessage = '';
  el('file-status').textContent = '';
  el('file').value = '';
  el('preview').hidden = true;
  el('instructions').hidden = false;
  el('json').open = false;
  el('json').querySelector('pre').textContent = '';
  el('search').value = '';
  for (const id of ['group', 'fields', 'section', 'matches', 'totals']) el(id).replaceChildren();
  sync();
}
async function selectFiles(files) {
  if (mutating()) return;
  const [file] = files;
  const count = files.length;
  resetPreview();
  const current = generation;
  fileMessage = 'checking';
  el('file-status').textContent = t.checking;
  try {
    if (count !== 1 || !/\.json$/i.test(file.name) || file.size > ResearchSchema.limit) throw new Error();
    const bytes = await file.arrayBuffer();
    if (generation !== current) return;
    payload = summary(new TextDecoder('utf-8', { fatal: true }).decode(bytes));
    fileMessage = '';
    el('file-status').textContent = '';
    drawPreview();
    sync();
    el('preview-heading').focus();
  } catch {
    if (generation !== current) return;
    resetPreview();
    fileMessage = 'invalid';
    el('file-status').textContent = t.invalid;
  }
}
el('choose').addEventListener('click', () => el('file').click());
el('file').addEventListener('change', event => selectFiles(event.target.files));
el('clear').addEventListener('click', () => {
  resetPreview();
  el('choose').focus();
});
const drop = el('drop');
document.addEventListener('dragover', event => {
  if (!event.dataTransfer.types.includes('Files')) return;
  event.preventDefault();
  const accepts = !mutating() && drop.contains(event.target);
  event.dataTransfer.dropEffect = accepts ? 'copy' : 'none';
  drop.classList.toggle('active', accepts);
});
drop.addEventListener('dragleave', event => {
  if (!drop.contains(event.relatedTarget)) drop.classList.remove('active');
});
document.addEventListener('drop', event => {
  drop.classList.remove('active');
  if (!event.dataTransfer.types.includes('Files')) return;
  event.preventDefault();
  if (drop.contains(event.target)) selectFiles(event.dataTransfer.files);
});

const units = {
  '倍': '×', '毫秒': 'ms', '美元': 'USD', '标准积分': 'credits',
  '积分/分': 'credits/min', '积分/百万 Token': 'credits/M Token', 'Token/秒': 'Token/s',
  'Token/分钟': 'Token/min', '次/分钟': '/min', 'Token': 'Token',
};
function showScope() {
  const legacy = payload?.version === 1;
  const width = legacy ? ResearchSchema.baseCount : ResearchSchema.fields.length;
  const first = ResearchSchema.fields.slice(0, width).filter(f => f.atRequest).length;
  function matrixPath(n) {
    const y = Math.floor(n / 40) * 10;
    return `M0 0H400V${y}H${n % 40 * 10}V${y + 10}H0Z`;
  }
  el('distribution').setAttribute('d', matrixPath(width));
  el('request-fields').setAttribute('d', matrixPath(first));
  document.querySelector('.matrix').setAttribute('viewBox', `0 0 400 ${Math.ceil(width / 40) * 10}`);
  el('request-count').textContent = numbers.format(first);
  el('post-count').textContent = numbers.format(width - first);
  document.querySelector('[data-text="scope"]').textContent = legacy ? t.legacy : t.scope;
  el('field-range').hidden = legacy;
}
function getSections(width) {
  const sections = new Map();
  ResearchSchema.fields.slice(0, width).forEach((field, index) => {
    if (!sections.has(field.section)) sections.set(field.section, []);
    sections.get(field.section).push({ ...field, index });
  });
  return sections;
}
function sectionName(key) {
  return t.sections[key] || key;
}
function totals(groups, tasks) {
  return t.totals.replace('{groups}', numbers.format(groups)).replace('{tasks}', numbers.format(tasks));
}
function drawPreview() {
  showScope();
  const { groups } = payload;
  const sections = getSections(groups[0].columns.length);
  el('totals').textContent = payload.basis + ' · ' + totals(groups.length, groups.reduce((sum, g) => sum + g.tasks, 0));
  const selected = el('group').value;
  el('group').replaceChildren(...groups.map((g, i) =>
    new Option([g.category, g.difficulty, g.model].join(' / ') + '  ·  ' + numbers.format(g.tasks), String(i))));
  el('group').value = selected || '0';
  el('pooled').hidden = groups.every(g => ![g.category, g.difficulty, g.model].includes('pooled'));
  const filter = el('section').value;
  el('section').replaceChildren(new Option(t.all, ''),
    ...Array.from(sections.keys(), key => new Option(sectionName(key), key)));
  el('section').value = filter;
  el('preview').hidden = false;
  el('instructions').hidden = true;
  drawFields();
  drawBriefs();
}
function node(tag, text) {
  const item = document.createElement(tag);
  item.textContent = text;
  return item;
}
function fieldRow(field, values) {
  const row = document.createElement('li');
  const head = document.createElement('div');
  const chinese = lang === 'zh-CN';
  if (chinese) head.append(node('strong', field.label));
  const key = node('code', field.key);
  key.dir = 'ltr';
  const unit = chinese && field.kind === 'number' ? field.unit : units[field.unit];
  head.append(key, node('small', [field.atRequest ? t.before : t.after, unit].filter(Boolean).join(' · ')));
  row.append(head);
  if (!values.length) {
    row.append(node('code', '[]'));
    return row;
  }
  const bins = document.createElement('dl');
  bins.dir = 'ltr';
  values.forEach((count, index) => {
    const bin = document.createElement('div');
    const label = !chinese && field.kind === 'boolean' ? String(Boolean(index)) : field.bins[index];
    bin.append(node('dt', label), node('dd', numbers.format(count)));
    bins.append(bin);
  });
  row.append(bins);
  return row;
}
function drawFields() {
  if (!payload) return;
  const filter = el('section').value;
  const query = el('search').value.trim().toLowerCase();
  const { columns } = payload.groups[Number(el('group').value)];
  const list = document.createDocumentFragment();
  let matches = 0;
  for (const [key, fields] of getSections(columns.length)) {
    if (filter && key !== filter) continue;
    const shown = fields.filter(field =>
      !query || [field.key, field.label, key, sectionName(key)].some(value => value.toLowerCase().includes(query))
        || (field.kind === 'enum' && field.bins.some(name => name.toLowerCase().includes(query))));
    if (!shown.length) continue;
    const panel = document.createElement('details');
    const title = node('summary', sectionName(key));
    title.append(node('span', numbers.format(shown.length)));
    panel.append(title);
    // Keep initial rendering proportional to visible rows, especially for 12 groups.
    function expand() {
      if (!panel.open || panel.childElementCount > 1 || !panel.isConnected) return;
      const rows = document.createElement('ul');
      rows.append(...shown.map(field => fieldRow(field, columns[field.index])));
      panel.append(rows);
    }
    panel.addEventListener('toggle', expand);
    panel.open = !matches;
    list.append(panel);
    matches += shown.length;
  }
  el('fields').replaceChildren(list);
  el('fields').scrollTop = 0;
  el('matches').textContent = matches ? numbers.format(matches) + ' / ' + numbers.format(columns.length) : t.noMatch;
}
el('group').addEventListener('change', () => {
  drawFields();
  if (Array.from(el('brief-group').options).some(option => option.value === el('group').value))
    el('brief-group').value = el('group').value;
});
el('section').addEventListener('change', drawFields);
el('search').addEventListener('input', drawFields);
el('json').addEventListener('toggle', () => {
  el('json').querySelector('pre').textContent = el('json').open && payload ? JSON.stringify(payload) : '';
});

// Keep edits in memory and render from the same object that will be sent.
// A file selection or any change to the text invalidates the previous review.
let briefsValid = true;
function clearEditor() {
  el('brief-list').replaceChildren();
  el('brief-group').replaceChildren();
  el('brief-review').checked = false;
  el('brief-consent').hidden = true;
  el('brief-problem').textContent = '';
  el('brief-count').textContent = '';
  el('briefs').hidden = true;
  briefsValid = true;
}
function updateBriefs() {
  const items = payload.briefs || [];
  const inputs = el('brief-list').querySelectorAll('textarea');
  const seen = new Set();
  let problem = '';
  for (const [index, { text }] of items.entries()) {
    const invalid = !ResearchSchema.validBrief(text) ? 'blocked' : seen.has(text) ? 'duplicate' : '';
    seen.add(text);
    inputs[index].setAttribute('aria-invalid', String(Boolean(invalid)));
    inputs[index].nextElementSibling.textContent = numbers.format([...text].length) + ' / ' + numbers.format(900);
    if (!problem) problem = invalid;
  }
  if (!problem && ResearchSchema.byteSize(payload) > ResearchSchema.limit) problem = 'size';
  briefsValid = !problem;
  el('brief-problem').textContent = t.brief[problem] || '';
  el('brief-count').textContent = numbers.format(items.length) + ' / ' + numbers.format(ResearchSchema.maxBriefs);
  el('brief-consent').hidden = el('brief-clear').hidden = !items.length;
  el('brief-review').disabled = !briefsValid;
  el('brief-add').disabled = items.length >= ResearchSchema.maxBriefs || !el('brief-group').options.length;
  el('brief-group').disabled = el('brief-add').disabled;
  el('json').querySelector('pre').textContent = el('json').open ? JSON.stringify(payload) : '';
  sync();
}
function drawBriefs() {
  clearEditor();
  if (payload.version !== 2) return;
  el('briefs').hidden = false;
  const items = payload.briefs || [];
  for (const [index, group] of payload.groups.entries()) {
    if (items.filter(item => item.group === index).length >= group.tasks) continue;
    const option = el('group').options[index];
    el('brief-group').add(new Option(option.textContent, option.value, false, option.selected));
  }
  for (const [index, item] of (payload.briefs || []).entries()) {
    const card = document.createElement('div');
    const head = document.createElement('div');
    const label = node('label', numbers.format(index + 1) + ' · ' + t.brief.group + '  ');
    const group = node('bdi', el('group').options[item.group].textContent);
    group.dir = 'ltr';
    label.append(group);
    const input = document.createElement('textarea');
    label.htmlFor = input.id = 'brief-' + index;
    input.maxLength = 1801;
    input.rows = Math.min(12, Math.max(4, 1 + Math.ceil([...item.text].length / 49)));
    input.dir = 'auto';
    input.spellcheck = false;
    input.autocomplete = 'off';
    input.setAttribute('autocorrect', 'off');
    input.setAttribute('aria-describedby', 'brief-privacy brief-problem');
    input.value = item.text;
    input.addEventListener('input', () => {
      if (mutating()) return;
      item.text = input.value;
      el('brief-review').checked = false;
      updateBriefs();
    });
    const remove = node('button', t.brief.remove);
    remove.type = 'button';
    remove.addEventListener('click', () => {
      if (mutating()) return;
      payload.briefs.splice(index, 1);
      if (!payload.briefs.length) delete payload.briefs;
      drawBriefs();
      (el('brief-' + index) || el('brief-add')).focus();
    });
    head.append(label, remove);
    card.append(head, input, node('small', ''));
    el('brief-list').append(card);
  }
  updateBriefs();
}
el('brief-add').addEventListener('click', () => {
  if (mutating() || !payload || payload.version !== 2) return;
  const items = payload.briefs || [];
  if (items.length >= ResearchSchema.maxBriefs) return;
  const group = Number(el('brief-group').value);
  if (items.filter(item => item.group === group).length >= payload.groups[group].tasks) return;
  items.push({ group, text: '' });
  payload.briefs = items;
  drawBriefs();
  el('brief-' + (items.length - 1)).focus();
});
el('brief-clear').addEventListener('click', () => {
  if (mutating() || !payload) return;
  delete payload.briefs;
  drawBriefs();
  el('brief-add').focus();
});
el('brief-review').addEventListener('change', sync);
function approved() {
  return payload && (!payload.briefs || (briefsValid && el('brief-review').checked));
}

function mutating() {
  return operation === 'sending' || operation === 'deleting';
}
function sync() {
  const saved = Boolean(receipt?.saved);
  const busy = Boolean(operation);
  const result = el('result');
  const current = operation || message || (saved ? 'saved' : 'none');
  result.textContent = t[current] + (!busy && saved ? ' · ' + totals(receipt.groups, receipt.tasks) : '');
  result.classList.toggle('error', Boolean(message && message !== 'withdrawn'));
  el('reminder').hidden = !saved;
  el('withdraw').hidden = !saved;
  el('withdraw').disabled = busy;
  el('refresh').disabled = busy;
  for (const id of ['file', 'choose', 'clear', 'language']) el(id).disabled = mutating();
  el('briefs').disabled = mutating();
  el('submit').disabled = busy || !receipt || !approved();
  el('submit').textContent = operation === 'sending' ? t.sending : saved ? t.replace : t.submit;
}
function sameReceipt(a, b) {
  return a.revision === b.revision && a.saved === b.saved && (!a.saved || (a.groups === b.groups && a.tasks === b.tasks));
}
async function request(action) {
  if (operation) return;
  if (action === 'sending' && (!receipt || !approved() || !ResearchSchema.valid(payload))) return;
  const snapshot = action === 'sending' ? structuredClone(payload) : null;
  if (action === 'deleting' && !receipt?.saved) return;
  const current = generation;
  operation = action;
  message = '';
  sync();
  try {
    const latest = await status();
    if (action === 'loading') {
      receipt = latest;
    } else if (current !== generation || !sameReceipt(latest, receipt)) {
      // Another tab changed the submission. Require a fresh confirmation.
      receipt = null;
      message = 'busy';
      el('brief-review').checked = false;
    } else {
      receipt = action === 'sending' ? await submit(snapshot, latest) : await withdraw(latest);
      if (receipt.saved !== (action === 'sending')) throw new Error();
      if (!receipt.saved) message = 'withdrawn';
      resetPreview();
    }
  } catch (error) {
    // A lost response may mean the write succeeded. Block retries until GET resolves.
    receipt = null;
    message = ['local', 'limit', 'invalid', 'busy'].includes(error?.code) ? error.code : 'network';
    // Preserve redactions and edits only in this tab. Re-check both status
    // and consent before retrying, even if the response went missing.
    el('brief-review').checked = false;
  } finally {
    operation = '';
    sync();
    if (action !== 'loading') el('receipt-heading').focus();
  }
}
el('submit').addEventListener('click', () => request('sending'));
el('refresh').addEventListener('click', () => request('loading'));
const dialog = el('confirm');
el('withdraw').addEventListener('click', () => {
  if (!operation && receipt?.saved) dialog.showModal();
});
el('cancel').addEventListener('click', () => dialog.close());
el('remove').addEventListener('click', () => {
  if (!dialog.open) return;
  dialog.close();
  request('deleting');
});
window.addEventListener('pageshow', event => {
  if (!event.persisted) return;
  dialog.close();
  resetPreview();
  request('loading');
});
translate();
request('loading');
receiveResearchPreview(text => {
  if (mutating() || generation !== 0 || payload) return;
  try {
    payload = summary(text);
    drawPreview();
    sync();
  } catch {
    resetPreview();
    fileMessage = 'invalid';
    el('file-status').textContent = t.invalid;
  }
});
