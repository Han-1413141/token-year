(() => {
  'use strict';

  const ranges = {
    year: [2026, 2026],
    activeDays: [1, 365],
    modelCount: [1, 10000],
    topPct: [0, 100],
    peakPct: [1, 100],
    cachePct: [0, 100],
    unitMilliCny: [0, 1000000000],
    outputPct: [0, 100],
    coveragePct: [90, 100],
    verifyPct: [0, 100],
    requestCount: [10, 10000000],
    highPct: [0, 100],
    kindCount: [1, 12],
    profileCount: [20, 10000000],
  };
  const required = ['year', 'activeDays', 'modelCount', 'topPct', 'peakPct'];
  const groups = [
    ['unitMilliCny', 'outputPct', 'coveragePct'],
    ['verifyPct', 'requestCount'],
    ['highPct', 'kindCount', 'profileCount'],
  ];
  const record = (x) => x !== null && typeof x === 'object' && !Array.isArray(x);

  // Project primitives before any serialization, including when a caller passes a report by mistake.
  function summary(x) {
    if (!record(x)) return null;
    const copy = {};
    for (const key of Object.keys(x)) {
      if (!Object.hasOwn(ranges, key)) return null;
      const value = x[key];
      const [min, max] = ranges[key];
      if (!Number.isSafeInteger(value) || value < min || value > max) return null;
      copy[key] = value;
    }
    const has = (key) => Object.hasOwn(copy, key);
    if (!required.every(has)) return null;
    if (groups.some((group) => group.some(has) && !group.every(has))) return null;
    return copy;
  }

  function parse(text) {
    // Valid names, decimal integers and JSON whitespace are all ASCII, hence one byte each.
    if (typeof text !== 'string' || text.length > 1024) return null;
    try {
      const x = summary(JSON.parse(text));
      // Reject duplicate keys, escaped names, exponents and decimals rounded by JSON.parse.
      return x && JSON.stringify(x) === text.replace(/[ \t\r\n]/g, '') ? x : null;
    } catch {
      return null;
    }
  }

  const destination = document.currentScript?.dataset?.reportOrigin || 'https://year.modelcost-ai.com';
  function trusted(origin) {
    if (origin === destination) return true;
    try {
      const url = new URL(origin);
      return url.origin === origin && ['http:', 'https:'].includes(url.protocol) &&
        ['localhost', '127.0.0.1'].includes(url.hostname);
    } catch {
      return false;
    }
  }

  const site = () => ['http:', 'https:'].includes(location.protocol) && trusted(location.origin);
  const hash = '#from-year-comparison';
  const ready = 'token-year/peers/ready';
  const received = 'token-year/peers/received';
  const preview = 'token-year/peers/preview';

  function transfer(entry, boardOrigin, onFailure) {
    const data = summary(entry);
    if (!data || location.protocol !== 'file:' || !trusted(boardOrigin)) return onFailure();
    const lang = document.documentElement.lang;
    const code = /^[a-z]{2,3}(-[a-z]{2,4})?$/i.test(lang) ? lang : 'en';
    let target;
    try {
      target = window.open(boardOrigin + '/?lang=' + code + hash, '_blank');
    } catch {
      return onFailure();
    }
    if (!target) return onFailure();
    let sent = false;
    const timeout = setTimeout(() => finish(false), 20000);
    function finish(ok) {
      clearTimeout(timeout);
      window.removeEventListener('message', listen);
      if (!ok) onFailure();
    }
    function listen(event) {
      if (event.source !== target || event.origin !== boardOrigin) return;
      if (sent && event.data === received) return finish(true);
      if (sent || event.data !== ready) return;
      sent = true;
      try {
        target.postMessage({ type: preview, text: JSON.stringify(data) }, boardOrigin);
      } catch {
        finish(false);
      }
    }
    window.addEventListener('message', listen);
  }

  // A file opener has opaque origin. Only these two constant signals may use '*'.
  function receive(onReady) {
    if (!site() || location.hash !== hash) return false;
    history.replaceState(null, '', location.pathname + location.search);
    const opener = window.opener;
    if (!opener) {
      onReady(null);
      return true;
    }
    const timeout = setTimeout(() => finish(null), 5000);
    function finish(data) {
      clearTimeout(timeout);
      window.removeEventListener('message', listen);
      window.opener = null;
      if (data) {
        try { opener.postMessage(received, '*'); } catch { /* The report may already be closed. */ }
      }
      onReady(data);
    }
    function listen(event) {
      if (event.source !== opener || event.origin !== 'null' || event.data?.type !== preview) return;
      finish(parse(event.data.text));
    }
    window.addEventListener('message', listen);
    try {
      opener.postMessage(ready, '*');
    } catch {
      finish(null);
    }
    return true;
  }

  const key = 'token-year-2026/peers-key';
  const uuid = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
  const failure = (status) => Object.assign(new Error('YearPeers'), { status });
  const metrics = [
    'activeDays', 'modelCount', 'topPct', 'peakPct', 'cachePct', 'unitMilliCny', 'verifyPct',
    'highPct', 'kindCount',
  ];

  function validResult(result, method, submitted) {
    if (!record(result)) return false;
    const { me, comparison } = result;
    if (me === null && comparison === null) return method !== 'POST';
    if (method === 'DELETE' || !summary(me) || !record(comparison)) return false;
    if (submitted && Object.keys(ranges).some((name) => me[name] !== submitted[name])) return false;
    const expected = metrics.filter((name) => Object.hasOwn(me, name));
    return Object.keys(comparison).length === expected.length && expected.every((name) => {
      const value = comparison[name];
      if (!record(value)) return false;
      const { n, lowerPct } = value;
      return Number.isSafeInteger(n) && n >= 0 &&
        (lowerPct === null || (n >= 10 && Number.isInteger(lowerPct) && lowerPct >= 0 && lowerPct <= 100));
    });
  }

  async function send(method, data) {
    let token;
    try {
      token = localStorage.getItem(key);
      if (token === null && method === 'POST') {
        token = crypto.randomUUID();
        // Fail closed if the browser cannot retain the key needed to withdraw this entry.
        localStorage.setItem(key, token);
        if (localStorage.getItem(key) !== token) throw failure(507);
      }
      if (token !== null && !uuid.test(token)) throw failure(507);
    } catch {
      throw failure(507);
    }
    if (token === null) {
      if (method === 'GET') return { me: null, comparison: null };
      throw failure(401);
    }
    const headers = { Authorization: 'Bearer ' + token };
    if (data) headers['Content-Type'] = 'application/json';
    let response;
    try {
      response = await fetch('/api/peers?year=2026', {
        method, headers, body: data ? JSON.stringify(data) : undefined,
        mode: 'same-origin', credentials: 'omit', redirect: 'error', cache: 'no-store',
        referrerPolicy: 'strict-origin', signal: AbortSignal.timeout(10000),
      });
    } catch {
      throw failure(0);
    }
    if (!response.ok) throw failure(response.status);
    let result;
    try {
      result = await response.json();
    } catch {
      throw failure(502);
    }
    if (!validResult(result, method, data)) throw failure(502);
    if (method === 'DELETE') {
      try {
        if (localStorage.getItem(key) === token) localStorage.removeItem(key);
      } catch {
        throw failure(507);
      }
    }
    return result;
  }

  // Called by the site UI only. A preview or a remembered credential never triggers a submission.
  async function request(method = 'GET', entry = null) {
    if (!site()) throw failure(403);
    if (!['GET', 'POST', 'DELETE'].includes(method)) throw failure(405);
    const data = method === 'POST' ? summary(entry) : null;
    if (method === 'POST' ? !data : entry !== null) throw failure(400);
    // Avoid racing key creation and withdrawal between tabs. The UI also serializes this tab.
    try {
      const locks = window.navigator?.locks;
      if (!locks) return send(method, data);
      return await locks.request(key, { ifAvailable: true }, (lock) => {
        if (!lock) throw failure(409);
        return send(method, data);
      });
    } catch (error) {
      // Browsers that deny site storage can also deny access to Web Locks.
      if (Number.isInteger(error?.status)) throw error;
      throw failure(507);
    }
  }

  window.YearPeers = Object.freeze({ parse, transfer, receive, request, destination });
})();
