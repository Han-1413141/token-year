import { ResearchSchema } from '../research-schema.js';

// Share the lock with older tabs. Keep the legacy receipt accessible until
// the browser confirms its first submission with the new format.
const legacyKey = 'modelcost/research/v1/withdraw';
const prefix = 'modelcost/research/v2/';
const latestKey = prefix + 'latest';
const pendingKey = prefix + 'pending';
const uuid = /^[a-f0-9]{8}-(?:[a-f0-9]{4}-)4[a-f0-9]{3}-[89ab][a-f0-9]{3}-[a-f0-9]{12}$/;
const failure = code => Object.assign(new Error('ModelCost'), { code });
const empty = () => ({ saved: false, groups: 0, tasks: 0 });

function receipt(data, method, summary) {
  if (!data || Object.keys(data).length !== 3) return false;
  const { saved, groups, tasks } = data;
  if (saved === false) return method === 'GET' && groups === 0 && tasks === 0;
  if (saved !== true ||
      !Number.isSafeInteger(groups) || groups < 1 ||
      !Number.isSafeInteger(tasks) || tasks < 10 * groups || tasks % 5) return false;
  return !summary || (groups === summary.groups.length &&
    tasks === summary.groups.reduce((sum, group) => sum + group.tasks, 0));
}

async function send(method, body, token) {
  const headers = { Authorization: 'Bearer ' + token };
  if (body) headers['Content-Type'] = 'application/json';
  let result;
  try {
    // Allow ~1 Mbit/s upstream plus the normal time for a receipt.
    const uploadMs = method === 'POST' ? Math.ceil(new TextEncoder().encode(body).length / 125) : 0;
    const response = await fetch('/api/research', {
      method, headers, body, mode: 'same-origin', credentials: 'omit',
      redirect: 'error', cache: 'no-store', referrerPolicy: 'strict-origin',
      signal: AbortSignal.timeout(20000 + Math.min(90000, uploadMs)),
    });
    if (!response.ok) {
      if (response.status === 409) throw failure('conflict');
      if (response.status === 429) throw failure('limit');
      if ([400, 413, 415].includes(response.status)) throw failure('invalid');
      throw failure('network');
    }
    result = await response.json();
    if (!receipt(result, method, body && JSON.parse(body))) throw failure('network');
  } catch (error) {
    if (['limit', 'invalid', 'conflict'].includes(error?.code)) throw error;
    throw failure('network');
  }
  return result;
}

function persist(key, value) {
  localStorage.setItem(key, value);
  if (localStorage.getItem(key) !== value) throw failure('local');
}

async function fingerprintOf(body) {
  const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(body));
  return Array.from(new Uint8Array(digest), byte => byte.toString(16).padStart(2, '0')).join('');
}

async function exchange(method, body, fingerprint, pointer) {
  if (fingerprint !== null && !/^[a-f0-9]{64}$/.test(fingerprint)) throw failure('local');
  const tokenKey = fingerprint ? prefix + fingerprint : legacyKey;
  let token = localStorage.getItem(tokenKey);
  if (token !== null && !uuid.test(token)) throw failure('local');
  if (method === 'POST') {
    if (!token) {
      token = crypto.randomUUID();
      persist(tokenKey, token);
    }
    // A lost response must be recoverable without displacing a confirmed receipt.
    persist(pendingKey, fingerprint);
  }
  if (!token && fingerprint) throw failure('local');
  let result;
  try {
    result = token ? await send(method, body, token) : empty();
  } catch (error) {
    if (error?.code !== 'conflict') throw error;
    // This credential belongs to a different body. Never report its GET
    // counts as confirmation of this submission, even if the counts match.
    if (localStorage.getItem(pendingKey) === fingerprint) persist(pendingKey, '');
    throw failure('busy');
  }
  if (localStorage.getItem(tokenKey) !== token || localStorage.getItem(pointer) !== fingerprint) throw failure('busy');
  return { ...result, fingerprint };
}

function confirm(result) {
  persist(latestKey, result.fingerprint);
  localStorage.removeItem(pendingKey);
  return result;
}

async function request(method, body) {
  try {
    return await navigator.locks.request(legacyKey, { ifAvailable: true }, async lock => {
      if (!lock) throw failure('busy');
      // Index the exact wire bytes locally, including all reviewed edits.
      // The fingerprint never leaves this browser. Each distinct body has
      // its own random credential, retained across retries and other uploads.
      if (method === 'POST') {
        return confirm(await exchange(method, body, await fingerprintOf(body), pendingKey));
      }
      const pending = localStorage.getItem(pendingKey);
      const latest = localStorage.getItem(latestKey);
      if (pending) {
        const result = await exchange(method, body, pending, pendingKey);
        if (result.saved) return confirm(result);
        if (pending === latest) return result;
        // A delayed write may still complete. Check it again on the next
        // refresh and clearly distinguish the older receipt in the meantime.
      }
      const result = await exchange(method, body, latest, latestKey);
      return pending !== null && result.saved ? { ...result, previous: true } : result;
    });
  } catch (error) {
    if (['limit', 'invalid', 'busy', 'network'].includes(error?.code)) throw error;
    throw failure('local');
  }
}

export const status = () => request('GET');
export async function submit(summary) {
  // Validate the serialized snapshot so no mutable object crosses the lock boundary.
  const body = JSON.stringify(summary);
  if (!body || body.length > ResearchSchema.limit || !ResearchSchema.valid(JSON.parse(body))) throw failure('invalid');
  return request('POST', body);
}
