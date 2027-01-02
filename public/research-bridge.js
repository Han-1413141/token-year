import { ResearchSchema } from './research-schema.js';

import { boardOrigin as origin } from './site.js';
const path = '/research/';
const query = /^\?lang=(?:[a-z]{2}|fil|zh-CN|zh-TW)$/;
const ready = 'token-year/research/ready';
const preview = 'token-year/research/preview';
const pricedPreview = 'token-year/research/preview-with-quote';

// This optional projection never becomes part of the validated research JSON.
function validQuote(q) {
  const object = (v, n) => v && typeof v === 'object' && !Array.isArray(v) && Object.keys(v).length === n;
  const model = v => typeof v === 'string' && /^[a-z0-9][a-z0-9._-]{0,99}$/i.test(v);
  const money = v => Number.isFinite(v) && v >= 0 && v <= Number.MAX_SAFE_INTEGER / 100;
  if (!q || typeof q.day !== 'string' || !/^\d{4}-\d\d-\d\d$/.test(q.day) ||
      !money(q.api) || !Number.isInteger(q.coverage) || q.coverage < 0 || q.coverage > 100) return false;
  if (object(q, 3)) return true;
  if (!object(q, 8) || !model(q.model) || !money(q.rate) || !q.rate ||
      !Number.isSafeInteger(q.rank) || !Number.isSafeInteger(q.count) ||
      q.rank < 1 || q.rank > q.count) return false;
  const a = q.alternative;
  return a === null || (object(a, 3) && model(a.model) && a.model !== q.model &&
    money(a.rate) && a.rate > 0 && a.rate < q.rate && typeof a.used === 'boolean');
}

function validText(text) {
  if (typeof text !== 'string' || text.length > ResearchSchema.limit) return false;
  try {
    const data = JSON.parse(text);
    return ResearchSchema.valid(data) && JSON.stringify(data) === text;
  } catch {
    return false;
  }
}

// One exchange per tab. Also enforce the deadline when background timers are throttled.
function waitFor(source, matches, receive, delay) {
  const deadline = Date.now() + delay;
  const timer = setTimeout(stop, delay);
  function stop() {
    clearTimeout(timer);
    window.removeEventListener('message', listen);
    window.removeEventListener('pagehide', stop);
  }
  function listen(event) {
    if (Date.now() >= deadline) return stop();
    if (event.source !== source || !matches(event)) return;
    stop();
    receive(event.data);
  }
  window.addEventListener('message', listen);
  window.addEventListener('pagehide', stop);
  return stop;
}

// Invoked only by the two self-contained offline renderers. The original link
// remains usable for manual file selection if opening a preview is blocked.
function bindResearchPreview(text, quote) {
  if (location.protocol !== 'file:' || window.top !== window || !validText(text)) return;
  const priced = validQuote(quote);
  if (priced) document.currentScript?.setAttribute('data-has-quote', '');
  document.addEventListener('click', event => {
    if (!event.isTrusted || event.defaultPrevented || event.button !== 0 ||
        event.ctrlKey || event.metaKey || event.altKey || event.shiftKey) return;
    const link = event.target.closest?.('a[href]');
    const search = '?lang=' + document.documentElement.lang;
    const url = origin + path + search;
    if (!query.test(search) || link?.getAttribute('href') !== url) return;
    const includeQuote = priced && link.hasAttribute?.('data-price-preview');
    let target;
    try {
      target = window.open(url + '#preview', '_blank');
    } catch {
      return;
    }
    if (!target) return;
    event.preventDefault();
    waitFor(target, event => event.origin === origin && event.data === ready, () => {
      try {
        target.postMessage(includeQuote ? { type: pricedPreview, text, quote } : { type: preview, text }, origin);
      } catch { /* The destination can still use its file picker. */ }
    }, 20000);
  }, true);
}

// Only a constant readiness signal goes to the opaque file opener. The study
// UI receives a validated local preview, with no storage or submission here.
export function receiveResearchPreview(onPreview) {
  if (window.top !== window || location.origin !== origin || location.pathname !== path ||
      !query.test(location.search) || location.hash !== '#preview') return;
  history.replaceState(null, '', path + location.search);
  const opener = window.opener;
  if (!opener) return;
  window.opener = null;
  const matches = event => event.origin === 'null' && [preview, pricedPreview].includes(event.data?.type);
  const stop = waitFor(opener, matches, data => {
    if (!validText(data.text)) return;
    if (data.type === preview && Object.keys(data).length === 2) onPreview(data.text);
    if (data.type === pricedPreview && Object.keys(data).length === 3 && validQuote(data.quote)) {
      onPreview(data.text, data.quote);
    }
  }, 5000);
  try {
    opener.postMessage(ready, '*');
  } catch {
    stop();
  }
}
