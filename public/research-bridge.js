import { ResearchSchema } from './research-schema.js';

import { boardOrigin as origin } from './site.js';
const path = '/research/';
const query = /^\?lang=(?:[a-z]{2}|fil|zh-CN|zh-TW)$/;
const ready = 'token-year/research/ready';
const preview = 'token-year/research/preview';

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
function bindResearchPreview(text) {
  if (location.protocol !== 'file:' || window.top !== window || !validText(text)) return;
  document.addEventListener('click', event => {
    if (!event.isTrusted || event.defaultPrevented || event.button !== 0 ||
        event.ctrlKey || event.metaKey || event.altKey || event.shiftKey) return;
    const link = event.target.closest?.('a[href]');
    const search = '?lang=' + document.documentElement.lang;
    const url = origin + path + search;
    if (!query.test(search) || link?.getAttribute('href') !== url) return;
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
        target.postMessage({ type: preview, text }, origin);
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
  const matches = event => event.origin === 'null' && event.data?.type === preview;
  const stop = waitFor(opener, matches, data => {
    if (Object.keys(data).length === 2 && validText(data.text)) onPreview(data.text);
  }, 5000);
  try {
    opener.postMessage(ready, '*');
  } catch {
    stop();
  }
}
