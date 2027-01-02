import { status, submit, withdraw } from './transport.js';
import { ResearchSchema } from '../research-schema.js';
import { receiveResearchPreview } from '../research-bridge.js';
import { strings } from './strings.js';
import { feedbackPanel } from './feedback.js';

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
const feedback = feedbackPanel();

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
node --test test/research-*.test.mjs test/brief-privacy.test.mjs test/narrative.test.mjs test/*-story.test.mjs test/semantic-context.test.mjs test/action-evidence.test.mjs test/work-units.test.mjs
scripts/prepare-stats.mjs  scripts/research-archive.mjs  src/prepare-stats.py
scripts/settlement-tasks.mjs
src/modelcost_stats/research.py  src/modelcost_stats/code_apis.py
src/modelcost_stats/context_story.py  src/modelcost_stats/trajectory_story.py
src/modelcost_stats/action_evidence.py  src/modelcost_stats/semantic_context.py
src/modelcost_stats/work_units.py
src/modelcost_stats/narrative.py  src/modelcost_stats/outcome_story.py
src/modelcost_stats/deliverable_story.py  src/modelcost_stats/value_evidence.py
src/modelcost_stats/adapters.py  src/modelcost_stats/native.py
public/brief-privacy.js
public/research-aggregate.js  public/research-schema.js
public/research-bridge.js  public/research/study.js
public/research/transport.js  worker/research.js
migrations/0008.sql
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

// Copy validated group statistics, summaries and their optional work items.
function summary(text) {
  const data = JSON.parse(text);
  if (!ResearchSchema.valid(data)) throw new Error();
  // The offline command writes compact JSON. Reject duplicate keys and any
  // precision loss instead of previewing a different value from the file.
  if (JSON.stringify(data) !== text.trim()) throw new Error();
  return {
    version: data.version,
    basis: data.basis,
    groups: data.groups.map(({ category, difficulty, model, tasks, columns, links }) => ({
      category, difficulty, model, tasks, columns: columns.map(column => [...column]),
      ...(links ? { links: links.map(link => [...link]) } : {}),
    })),
    ...(data.briefs ? { briefs: data.briefs.map(({ group, text, units }) => ({
      group, text, ...(units ? { units: units.map(([role, action, note]) => [role, action, note]) } : {}),
    })) } : {}),
  };
}
function resetPreview(confirmed = false) {
  generation++;
  payload = null;
  if (confirmed) feedback.confirm();
  else feedback.load(null);
  clearEditor();
  showScope();
  fileMessage = '';
  el('file-status').textContent = '';
  el('file').value = '';
  el('preview').hidden = true;
  el('instructions').hidden = false;
  el('json').open = false;
  el('json').querySelector('pre').textContent = '';
  drawLinks();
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
    feedback.load(payload);
    fileMessage = '';
    el('file-status').textContent = '';
    drawPreview();
    sync();
    feedback.focus();
  } catch {
    if (generation !== current) return;
    resetPreview();
    fileMessage = 'invalid';
    el('file-status').textContent = t.invalid;
    el('choose').focus();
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
function fieldName(field) {
  const head = document.createElement('div');
  const chinese = lang === 'zh-CN';
  if (chinese) head.append(node('strong', field.label));
  const key = node('code', field.key);
  key.dir = 'ltr';
  const unit = chinese && field.kind === 'number' ? field.unit : units[field.unit];
  head.append(key, node('small', [field.atRequest ? t.before : t.after, unit].filter(Boolean).join(' · ')));
  return head;
}
function binName(field, index) {
  return lang !== 'zh-CN' && field.kind === 'boolean' ? String(Boolean(index)) : field.bins[index];
}
const enumNames = {
  as_is: '原样采用', edited: '修改后采用', partial: '部分通过', unused: '未采用',
  accepted: '验收通过', failed: '验收未通过', pending: '待验收',
  feature: '开发功能', bugfix: '修复缺陷', refactor: '重构代码', test: '测试', docs: '撰写文档',
  tooling: '开发工具', writing_draft: '起草文稿', writing_edit: '修改文稿', translation: '翻译',
  research_search: '检索资料', research_synthesis: '综合研究资料', fact_check: '核实事实',
  data_cleaning: '清洗数据', data_analysis: '分析数据', data_visualization: '数据可视化',
  visual_design: '视觉设计', media_editing: '编辑媒体', product_design: '产品设计',
  office_document: '办公文档', office_workflow: '办公流程', content_operation: '内容运营',
  support_case: '支持服务', project_planning: '项目规划', learning_material: '学习资料',
  learning_support: '学习辅导', mixed: '混合任务',
};
const binParts = {
  pass: '验收通过', nonpass: '验收未通过', zero: '零', le1: '(0, 1]', le5: '(1, 5]', gt5: '大于 5',
  clear: '未记录工具失败', failure: '有工具失败', unmarked: '未见纠错措辞', correction: '有纠错措辞',
  model: '仅模型费用', full: '全部执行费用', once: '一次尝试', retry: '多次尝试',
  accepted: '验收通过', other: '未获验收', independent: '独立评定', reported: '其他登记结果',
  unrated: '未评定', d7: '随访 7 天', d30: '随访 30 天', neither: '无重开或延迟缺陷',
  reopen: '仅重开', defect: '仅有延迟缺陷', both: '重开且有延迟缺陷',
  none: '失败回合均无后续成功', some: '部分失败回合后续有成功', all: '所有失败回合后续均有成功',
  le50: '后续净用量占比 (0, 50%]', gt50: '后续净用量占比超过 50%',
};
function explainBin(field, value) {
  if (field.kind !== 'enum') return '';
  if (field.key === 'after_adoption' && value === 'partial') return '部分采用';
  if (enumNames[value]) return enumNames[value];
  const parts = value.split('_').map(part => {
    if (part === 'le5' && field.key.startsWith('value_goal_')) return '(0, 5]';
    if (part === 'zero' && field.key === 'value_tool_followup_load') return '后续净用量占比为零';
    return binParts[part];
  });
  return parts.every(Boolean) ? parts.join('，') : '';
}
function fieldRow(field, values) {
  const row = document.createElement('li');
  row.append(fieldName(field));
  if (!values.length) {
    row.append(node('code', '[]'));
    return row;
  }
  const bins = document.createElement('dl');
  bins.dir = 'ltr';
  values.forEach((count, index) => {
    const bin = document.createElement('div');
    bin.append(node('dt', binName(field, index)), node('dd', numbers.format(count)));
    bins.append(bin);
  });
  row.append(bins);
  return row;
}
function drawLinks(links = []) {
  const panel = el('links');
  panel.hidden = !links.length;
  if (!links.length) panel.open = false;
  el('link-count').textContent = links.length ? numbers.format(links.length) : '';
  const list = el('link-list');
  list.replaceChildren();
  list.scrollTop = 0;
  if (!panel.open) return;
  const rows = document.createDocumentFragment();
  for (const [pair, left, right, count] of links) {
    const row = document.createElement('li');
    const [a, b] = ResearchSchema.pairs[pair];
    for (const [field, index] of [[ResearchSchema.fields[a], left], [ResearchSchema.fields[b], right]]) {
      const axis = fieldName(field);
      const value = node('bdi', binName(field, index));
      value.dir = 'ltr';
      axis.append(value);
      const meaning = lang === 'zh-CN' && explainBin(field, field.bins[index]);
      if (meaning) axis.append(node('span', meaning));
      row.append(axis);
    }
    const total = document.createElement('div');
    total.append(node('small', t.linkTasks), node('strong', numbers.format(count)));
    row.append(total);
    rows.append(row);
  }
  list.append(rows);
}
function drawFields() {
  if (!payload) return;
  drawColumns();
  drawLinks(payload.groups[Number(el('group').value)].links);
}
el('links').addEventListener('toggle', () => {
  if (payload) drawLinks(payload.groups[Number(el('group').value)].links);
});
function drawColumns() {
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
el('section').addEventListener('change', drawColumns);
el('search').addEventListener('input', drawColumns);
let jsonTimer;
function showJSON() {
  clearTimeout(jsonTimer);
  el('json').querySelector('pre').textContent = el('json').open && payload ? JSON.stringify(payload) : '';
}
el('json').addEventListener('toggle', showJSON);

// The full file passed ResearchSchema.valid on import and must pass it again
// before sending. Between those checks, validate only the edited item. Identity
// distinguishes identical summaries and survives deletion and page changes.
const pageSize = 8;
const firstBriefOverhead = ',"briefs":[]'.length;
class BriefEditor {
  page = 0;
  invalid = new Set();
  detailed = 0;
  units = 0;
  constructor(data) {
    this.data = data;
    this.bytes = ResearchSchema.byteSize(data);
    this.remaining = data.groups.map(group => group.tasks + 4);
    for (const item of data.briefs || []) {
      this.remaining[item.group]--;
      if (item.units) {
        this.detailed++;
        this.units += item.units.length;
      }
    }
  }
  get problem() {
    return this.invalid.size ? 'blocked' : this.bytes > ResearchSchema.limit ? 'size' : '';
  }
  changed(item, previous) {
    this.bytes += ResearchSchema.byteSize(item.text) - ResearchSchema.byteSize(previous);
    if (ResearchSchema.validBrief(item.text)) this.invalid.delete(item);
    else this.invalid.add(item);
  }
  canAdd(group) {
    if (!(this.remaining[group] > 0)) return false;
    if (this.remaining[group] > 4) return true;
    // A summary beyond its rounded group count also uses one of the
    // remaining task slots in the global schema limit.
    return this.data.groups.reduce((total, g, i) =>
      total + g.tasks + Math.max(0, 4 - this.remaining[i]), 0) < ResearchSchema.maxBriefs;
  }
  add(group) {
    const items = this.data.briefs || [];
    if (!this.canAdd(group)) return;
    const item = { group, text: '' };
    this.bytes += ResearchSchema.byteSize(item) + (items.length ? 1 : firstBriefOverhead);
    this.invalid.add(item);
    this.remaining[group]--;
    items.push(item);
    this.data.briefs = items;
    return items.length - 1;
  }
  remove(index) {
    const items = this.data.briefs;
    const [item] = items.splice(index, 1);
    this.bytes -= ResearchSchema.byteSize(item) + (items.length ? 1 : firstBriefOverhead);
    this.invalid.delete(item);
    this.remaining[item.group]++;
    if (item.units) {
      this.detailed--;
      this.units -= item.units.length;
    }
    if (!items.length) delete this.data.briefs;
    return Math.min(index, items.length - 1);
  }
  removeUnit(item, index) {
    const previous = ResearchSchema.byteSize(item);
    item.units.splice(index, 1);
    this.units--;
    if (!item.units.length) {
      delete item.units;
      this.detailed--;
    }
    this.bytes += ResearchSchema.byteSize(item) - previous;
  }
  firstInvalid() {
    return this.data.briefs?.findIndex(item => this.invalid.has(item)) ?? -1;
  }
}
let editor = null;
function clearEditor() {
  clearTimeout(jsonTimer);
  editor = null;
  el('brief-list').replaceChildren();
  el('brief-group').replaceChildren();
  el('brief-review').checked = false;
  el('brief-consent').hidden = true;
  el('brief-problem').textContent = '';
  el('brief-count').textContent = '';
  el('brief-coverage').replaceChildren();
  el('brief-pages').hidden = el('brief-fix').hidden = true;
  el('brief-range').textContent = el('brief-page-total').textContent = el('brief-page').value = '';
  el('briefs').hidden = true;
}
function updateBriefs(edited = false) {
  const items = payload.briefs || [];
  const inputs = el('brief-list').querySelectorAll('textarea');
  for (const [offset, input] of inputs.entries()) {
    const item = items[editor.page * pageSize + offset];
    input.setAttribute('aria-invalid', String(editor.invalid.has(item)));
    input.nextElementSibling.textContent = numbers.format([...item.text].length) + ' / ' + numbers.format(900);
  }
  el('brief-problem').textContent = t.brief[editor.problem] || '';
  el('brief-fix').hidden = !editor.invalid.size;
  el('brief-count').textContent = numbers.format(items.length);
  const coverage = el('brief-coverage');
  coverage.hidden = !items.length;
  const fraction = node('bdi', numbers.format(editor.detailed) + ' / ' + numbers.format(items.length));
  fraction.dir = 'ltr';
  coverage.replaceChildren(t.brief.withUnits + ' ', fraction, ' · ' + t.brief.units + ' ' + numbers.format(editor.units));
  el('brief-consent').hidden = el('brief-clear').hidden = !items.length;
  el('brief-review').disabled = Boolean(editor.problem);
  el('brief-add').disabled = items.length >= ResearchSchema.maxBriefs || !el('brief-group').options.length;
  el('brief-group').disabled = el('brief-add').disabled;
  if (edited) {
    el('brief-review').checked = false;
    if (el('json').open) {
      // Never display an outdated payload while typing into a large preview.
      if (editor.bytes > ResearchSchema.baseLimit) {
        clearTimeout(jsonTimer);
        el('json').querySelector('pre').textContent = '';
        jsonTimer = setTimeout(showJSON, 180);
      } else showJSON();
    }
  }
  sync();
}

// Only a sentence generated here can be replaced. Never infer a verdict from
// imported or edited prose, and never put control state in the upload object.
const supplements = new WeakMap();
const marker = '【用户补充】';
const acceptance = { pending: '待验收', passed: '验收通过', partial: '验收部分通过', failed: '验收未通过' };
const adoption = { asIs: '原样采用', edited: '修改后采用', unused: '未采用', reverted: '采用后撤回' };
function readSupplement(item) {
  const at = item.text.indexOf(marker);
  if (at < 0) {
    supplements.delete(item);
    return {};
  }
  const saved = supplements.get(item);
  return saved && at === item.text.lastIndexOf(marker) && item.text.startsWith(saved.sentence, at) ? saved : null;
}
function setSupplement(item, review, use) {
  const old = readSupplement(item);
  if (!old) return;
  const words = [acceptance[review], adoption[use]].filter(Boolean);
  const sentence = words.length ? marker + words.join('，') + '。' : '';
  item.text = old.sentence ? item.text.replace(old.sentence, sentence) : item.text + sentence;
  if (sentence) supplements.set(item, { sentence, review, use });
  else supplements.delete(item);
}
function outcomeEditor(item, input) {
  const ui = t.outcome;
  const panel = document.createElement('details');
  panel.className = 'outcome';
  const title = node('summary', ui.title);
  title.setAttribute('aria-describedby', input.id + '-label');
  const hint = node('p', ui.hint);
  hint.id = input.id + '-hint';
  const controls = document.createElement('div');
  function choice(label, options) {
    const field = node('label', label);
    const select = document.createElement('select');
    select.autocomplete = 'off';
    select.setAttribute('aria-describedby', hint.id);
    select.add(new Option(ui.blank, ''));
    for (const key of Object.keys(options)) select.add(new Option(ui[key], key));
    select.addEventListener('change', apply);
    field.append(select);
    controls.append(field);
    return select;
  }
  const review = choice(ui.acceptance, acceptance);
  const use = choice(ui.adoption, adoption);
  const clear = node('button', ui.clear);
  clear.type = 'button';
  clear.addEventListener('click', () => {
    if (mutating()) return;
    review.value = use.value = '';
    apply();
    review.focus();
  });
  controls.append(clear);
  panel.append(title, hint, controls);
  function refresh() {
    const current = readSupplement(item);
    review.value = current?.review || '';
    use.value = current?.use || '';
    review.disabled = use.disabled = !current;
    clear.disabled = !current?.sentence;
    hint.textContent = current ? ui.hint : ui.manual;
  }
  function changed(previous) {
    editor.changed(item, previous);
    refresh();
    updateBriefs(true);
  }
  function apply() {
    if (mutating()) return;
    const previous = item.text;
    setSupplement(item, review.value, use.value);
    input.value = item.text;
    const added = supplements.get(item);
    if (added && item.text.endsWith(added.sentence)) input.scrollTop = input.scrollHeight;
    changed(previous);
  }
  input.addEventListener('input', () => {
    if (mutating()) return;
    const previous = item.text;
    item.text = input.value;
    changed(previous);
  });
  refresh();
  return panel;
}
const unitNames = {
  initial: '初始要求', addition: '追加要求', revision: '修改要求', verification: '核验', new_goal: '新目标',
  create: '新建', revise: '修改', extract: '提取', summarize: '概括', translate: '翻译', search: '检索',
  explain: '解释', analyze: '分析', calculate: '计算', diagnose: '诊断', fix: '修复', compare: '对比',
  test: '测试', execute: '执行', review: '评审', plan: '规划', optimize: '优化', convert: '转换',
  classify: '分类', merge: '合并', recommend: '推荐', other: '其他',
};
function workItems(item, input) {
  const panel = document.createElement('details');
  panel.className = 'brief-units';
  const title = node('summary', '');
  title.setAttribute('aria-describedby', input.id + '-label');
  const list = document.createElement('ol');
  panel.append(title, node('p', t.brief.unitNote), list);
  function render() {
    title.textContent = t.brief.units + ' · ' + numbers.format(item.units.length);
    list.replaceChildren();
    for (const [index, [role, action, note]] of item.units.entries()) {
      const row = document.createElement('li');
      const content = document.createElement('div');
      const tags = node('bdi', [role, action].map(code =>
        lang === 'zh-CN' ? unitNames[code] + ' (' + code + ')' : code).join(' · '));
      tags.dir = 'ltr';
      const sentence = node('div', note);
      sentence.dir = 'auto';
      sentence.lang = 'zh-CN';
      content.append(tags, sentence);
      const remove = node('button', t.brief.removeUnit);
      remove.type = 'button';
      remove.setAttribute('aria-label', t.brief.removeUnit + ' ' + numbers.format(index + 1));
      remove.addEventListener('click', () => {
        if (mutating()) return;
        editor.removeUnit(item, index);
        updateBriefs(true);
        if (!item.units) {
          panel.remove();
          input.focus();
          return;
        }
        render();
        list.children[Math.min(index, item.units.length - 1)].querySelector('button').focus();
      });
      row.append(content, remove);
      list.append(row);
    }
  }
  render();
  panel.open = item.units.length <= 3;
  return panel;
}
function drawBriefs(edited = false) {
  if (payload.version !== 2) return;
  editor ??= new BriefEditor(payload);
  el('briefs').hidden = false;
  const items = payload.briefs || [];
  const pages = Math.ceil(items.length / pageSize);
  const start = editor.page * pageSize;
  const end = Math.min(start + pageSize, items.length);
  el('brief-pages').hidden = pages <= 1;
  el('brief-range').textContent = items.length ? [start + 1, end].map(n => numbers.format(n)).join('–') +
    ' / ' + numbers.format(items.length) : '';
  el('brief-page').max = String(pages);
  el('brief-page').value = String(editor.page + 1);
  el('brief-page-total').textContent = '/ ' + numbers.format(pages);
  el('brief-prev').disabled = editor.page === 0;
  el('brief-next').disabled = editor.page + 1 >= pages;
  const selected = el('brief-group').value || el('group').value;
  el('brief-group').replaceChildren();
  for (const index of editor.remaining.keys()) {
    if (!editor.canAdd(index)) continue;
    const option = el('group').options[index];
    el('brief-group').add(new Option(option.textContent, option.value, false, option.value === selected));
  }
  const list = el('brief-list');
  list.replaceChildren();
  for (let index = start; index < end; index++) {
    const item = items[index];
    const card = document.createElement('div');
    const head = document.createElement('div');
    const label = node('label', numbers.format(index + 1) + ' · ' + t.brief.group + '  ');
    const group = node('bdi', el('group').options[item.group].textContent);
    group.dir = 'ltr';
    label.append(group);
    const input = document.createElement('textarea');
    label.htmlFor = input.id = 'brief-' + index;
    label.id = input.id + '-label';
    input.maxLength = 1801;
    input.rows = Math.min(12, Math.max(4, 1 + Math.ceil([...item.text].length / 49)));
    input.dir = 'auto';
    input.spellcheck = false;
    input.autocomplete = 'off';
    input.setAttribute('autocorrect', 'off');
    input.setAttribute('aria-describedby', 'brief-privacy brief-problem');
    input.value = item.text;
    const remove = node('button', t.brief.remove);
    remove.type = 'button';
    remove.addEventListener('click', () => {
      if (mutating()) return;
      showBrief(editor.remove(index), true);
    });
    head.append(label, remove);
    card.append(head, input, node('small', ''), outcomeEditor(item, input));
    if (item.units) card.append(workItems(item, input));
    list.append(card);
  }
  list.scrollTop = 0;
  updateBriefs(edited);
}
function showBrief(index, edited = false) {
  if (!editor || mutating()) return;
  editor.page = Math.max(0, Math.floor(index / pageSize));
  drawBriefs(edited);
  (el('brief-' + index) || el('brief-add')).focus();
}
function jumpToPage() {
  const input = el('brief-page');
  if (input.reportValidity()) showBrief((input.valueAsNumber - 1) * pageSize);
}
el('brief-page').addEventListener('keydown', event => {
  if (event.key === 'Enter') {
    event.preventDefault();
    jumpToPage();
  }
});
el('brief-prev').addEventListener('click', () => showBrief((editor.page - 1) * pageSize));
el('brief-next').addEventListener('click', () => showBrief((editor.page + 1) * pageSize));
el('brief-jump').addEventListener('click', jumpToPage);
el('brief-fix').addEventListener('click', () => showBrief(editor.firstInvalid()));
el('brief-add').addEventListener('click', () => {
  if (mutating() || !editor) return;
  const index = editor.add(Number(el('brief-group').value));
  if (index !== undefined) showBrief(index, true);
});
el('brief-clear').addEventListener('click', () => {
  if (mutating() || !editor) return;
  delete payload.briefs;
  editor = new BriefEditor(payload);
  showBrief(-1, true);
});
el('brief-review').addEventListener('change', sync);
function approved() {
  return payload && (!payload.briefs || (editor && !editor.problem && el('brief-review').checked));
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
  feedback.show(lang, t, saved, mutating());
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
    if (feedback.sent && (!receipt || !sameReceipt(latest, receipt))) feedback.load(null);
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
      resetPreview(receipt.saved);
    }
  } catch (error) {
    // A lost response may mean the write succeeded. Block retries until GET resolves.
    if (feedback.sent) feedback.load(null);
    receipt = null;
    message = ['local', 'limit', 'invalid', 'busy'].includes(error?.code) ? error.code : 'network';
    // Preserve redactions and edits only in this tab. Re-check both status
    // and consent before retrying, even if the response went missing.
    el('brief-review').checked = false;
  } finally {
    operation = '';
    sync();
    if (feedback.sent && action === 'sending') feedback.focus();
    else if (action !== 'loading') el('receipt-heading').focus();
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
receiveResearchPreview((text, quote) => {
  if (mutating() || generation !== 0 || payload) return;
  try {
    payload = summary(text);
    feedback.load(payload, quote);
    drawPreview();
    sync();
    feedback.focus();
  } catch {
    resetPreview();
    fileMessage = 'invalid';
    el('file-status').textContent = t.invalid;
  }
});
