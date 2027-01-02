import { ResearchSchema } from '../research-schema.js';

const familyNames = {
  gpt: 'GPT', claude: 'Claude', gemini: 'Gemini', deepseek: 'DeepSeek', grok: 'Grok',
  glm: 'GLM', kimi: 'Kimi', qwen: 'Qwen', mimo: 'MiMo', minimax: 'MiniMax',
  doubao: 'Doubao', hunyuan: 'Hunyuan', llama: 'Llama', mistral: 'Mistral',
};

// Manual files contain bands, not the exact annual mix. Only suggest a pair
// for an unambiguous public label when each corresponding base API component
// is cheaper in src/modelcost_stats/reprice.py (2026-12-26). No savings %.
function referencePair(groups) {
  const pairs = {
    astra63: ['GPT-6.3 Astra', 'GPT-6.2 Sol'],
    astra62: ['GPT-6.2 Astra', 'GPT-6.2 Sol'],
    sol62: ['GPT-6.2 Sol', 'GPT-6.1 Terra'],
    terra61: ['GPT-6.1 Terra', 'GPT-6 Luna'],
  };
  const field = ResearchSchema.fields.find(f => f.key === 'std_model');
  const models = field.bins.filter(name => count(groups, 'std_model', [name]) > 0);
  return models.length === 1 ? pairs[models[0]] || null : null;
}

// Use joint bins, never multiply independent marginal distributions. The
// published counts are lower bounds, not denominators for a success rate.
function count(groups, key, names) {
  const index = ResearchSchema.fields.findIndex(field => field.key === key);
  const bins = ResearchSchema.fields[index].bins;
  return groups.reduce((sum, g) => sum + names.reduce(
    (n, name) => n + (g.columns[index]?.[bins.indexOf(name)] || 0), 0), 0);
}

export function findings({ groups }, quote = null) {
  const byFamily = new Map();
  for (const g of groups) {
    if (Object.hasOwn(familyNames, g.model)) byFamily.set(g.model, (byFamily.get(g.model) || 0) + g.tasks);
  }
  const main = [...byFamily].sort((a, b) => b[1] - a[1])[0]?.[0];
  const name = quote?.model;
  const family = !name ? main : /^hy4(?:-|$)/.test(name) ? 'hunyuan' :
    name.startsWith('ministral-') ? 'mistral' : Object.keys(familyNames).find(key => name.startsWith(key));
  const selected = groups.filter(g => g.model === family);
  const passed = count(selected, 'value_billed_review', ['zero_pass', 'le1_pass']);
  const verified = Math.max(
    count(selected, 'value_goal_assessment', ['once_independent_pass', 'retry_independent_pass']),
    count(selected, 'value_billed_review', ['zero_pass', 'le1_pass', 'le5_pass', 'gt5_pass']),
    count(selected, 'value_standard_review', ['zero_pass', 'le1_pass', 'le5_pass', 'gt5_pass']),
  );
  return {
    quote, family: familyNames[family] || '', passed, verified,
    pair: !name && family === 'gpt' ? referencePair(selected) : null,
    allPassed: count(groups, 'value_billed_review', ['zero_pass', 'le1_pass']),
  };
}

// Integer cents and explicit decimal separators. Never turn an empty or
// invalid entry into a free subscription.
function cents(text) {
  const parts = /^([0-9]{1,12})(?:[.,]([0-9]{1,2}))?$/.exec(text.trim());
  return parts ? Number(parts[1]) * 100 + Number((parts[2] || '').padEnd(2, '0')) : null;
}
export function compare(api, paid) {
  const a = cents(api), b = cents(paid);
  return a === null || b === null ? null : a - b;
}

const el = id => document.getElementById(id);
const fill = (text, args) => text.replace(/\{(\w+)\}/g, (_, key) => args[key]);
function line(panel, text, tag = 'p') {
  const node = document.createElement(tag);
  node.textContent = text;
  panel.append(node);
  return node;
}

export function feedbackPanel() {
  const api = el('api-amount'), paid = el('paid-amount'), result = el('plan-result');
  const model = el('model-value'), plan = el('plan-value'), choice = el('choice-value');
  const button = el('advice-action');
  let data = null;
  let sent = false;
  let previous;
  let labels, money;

  function calculate() {
    const delta = compare(api.value, paid.value);
    for (const field of [api, paid]) {
      field.setAttribute('aria-invalid', String(Boolean(field.value) && cents(field.value) === null));
    }
    result.textContent = delta === null ? '' : delta === 0 ? labels.tie :
      fill(delta > 0 ? labels.deal : labels.meter, { sum: money(Math.abs(delta) / 100) });
  }
  api.addEventListener('input', calculate);
  paid.addEventListener('input', calculate);
  button.addEventListener('click', () => {
    if (data && !sent) el('preview-heading').focus();
    else el('choose').click();
  });

  function show(lang, t, saved, busy) {
    button.disabled = busy;
    const mode = [lang, saved, sent, Boolean(data)].join('/');
    if (previous === mode) return;
    previous = mode;
    const copy = window.YearValueText[lang];
    const f = labels = copy.pricingHelp;
    const { study } = copy;
    const number = new Intl.NumberFormat(lang, { maximumFractionDigits: 2 });
    const rate = new Intl.NumberFormat(lang, { style: 'currency', currency: 'CNY', maximumFractionDigits: 4 });
    const unit = new Intl.NumberFormat(lang, { maximumFractionDigits: 4 });
    const yuan = new Intl.NumberFormat(lang, { style: 'currency', currency: 'CNY' });
    money = n => yuan.format(n);
    el('advice-context').textContent = data ? (sent ? t.saved : f.before) : 'ModelCost   /   Token Year 2026';
    button.hidden = sent;
    el('advice-title').textContent = sent ? f.after : study.title;
    el('advice-subtitle').textContent = sent ? study.together : study.subtitle;
    el('privacy-label').textContent = study.details;
    el('advice-note').textContent = data ? (sent ? study.receipt : study.control) :
      saved ? f.again : study.invite + ' ' + f.local;
    button.textContent = data && !sent ? f.review : t.choose;
    el('flow').classList.toggle('has-receipt', saved && (!data || sent));
    for (const key of ['model', 'plan', 'choice', 'api', 'paid']) el(key + '-label').textContent = f[key];
    el('calculator').hidden = !data;
    model.replaceChildren();
    plan.replaceChildren();
    choice.replaceChildren();
    if (!data) {
      line(model, f.start);
      line(plan, f.calc);
      line(choice, f.try);
      return;
    }

    const { quote: q, family, passed, verified, allPassed, pair } = data;
    if (q?.model) {
      line(model, displayName(q.model), 'strong').dir = 'ltr';
      line(model, fill(f.basis, { rate: rate.format(q.rate), day: q.day }));
      if (q.count > 1) line(model, fill(f.rank, { rank: number.format(q.rank), count: number.format(q.count) }));
    } else if (family) {
      line(model, family, 'strong');
      line(model, f.family);
    }
    if (passed) {
      line(model, family + ' · ' + fill(f.pass, { n: number.format(passed) }), 'small');
    } else if (verified) {
      line(model, family + ' · ' + copy.passed + ' ≥ ' + number.format(verified), 'small');
    } else if (allPassed) {
      line(model, f.checked + ' ' + fill(f.pass, { n: number.format(allPassed) }), 'small');
    } else {
      line(model, f.insufficient);
    }

    if (q) {
      line(plan, money(q.api), 'strong');
      line(plan, fill(f.estimate, { coverage: q.coverage === 0 ? '<1' : number.format(q.coverage) }));
      if (q.coverage < 100) line(plan, f.partial);
    } else {
      line(plan, f.calc);
    }
    el('plan-scope').textContent = f.scope;
    calculate();

    const other = q?.alternative;
    if (other) {
      line(choice, displayName(other.model), 'strong').dir = 'ltr';
      line(choice, unit.format(other.rate) + ' ' + copy.unit);
      const percent = 100 * (1 - other.rate / q.rate);
      const pct = percent < .01 ? '<0.01' : percent > 99.99 ? '>99.99' : number.format(percent);
      line(choice, fill(f.less, { pct }));
    } else if (pair) {
      line(choice, pair.join(' → '), 'strong').dir = 'ltr';
      line(choice, 'API · 2026-12-26');
      line(choice, copy.compareTip);
    } else {
      line(choice, q?.model ? f.lowest : q ? copy.priceDesc : f.guide);
      if (!q?.model) line(choice, copy.compareTip, 'small');
    }
  }

  return {
    show,
    get sent() { return sent; },
    load(summary, quote) {
      data = summary ? findings(summary, quote) : null;
      sent = false;
      previous = null;
      paid.value = '';
      api.value = quote?.coverage === 100 && quote.api > 0 ? quote.api.toFixed(2) : '';
      result.textContent = '';
    },
    confirm() { sent = true; },
    focus() {
      el('advice-title').focus({ preventScroll: true });
      window.scrollTo({ top: 0, behavior: 'instant' });
    },
  };
}

function displayName(id) {
  return id.replace(/^gpt-([\d.]+)-(astra|sol|luna|terra)$/, (_, v, name) =>
    'GPT-' + v + ' ' + name[0].toUpperCase() + name.slice(1));
}
