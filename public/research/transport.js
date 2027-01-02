import { ResearchSchema } from '../research-schema.js';

// Independent from the public leaderboard, comparison and GitHub credentials.
const key = 'modelcost/research/v1/withdraw';
const revisionKey = key + '/revision';
const uuid = /^[a-f0-9]{8}-(?:[a-f0-9]{4}-)4[a-f0-9]{3}-[89ab][a-f0-9]{3}-[a-f0-9]{12}$/;
const failure = code => Object.assign(new Error('ModelCost'), { code });
const empty = () => ({ saved: false, groups: 0, tasks: 0 });

function receipt(data, method, summary) {
  if (!data || Object.keys(data).length !== 3) return false;
  const { saved, groups, tasks } = data;
  if (saved === false) return method !== 'POST' && groups === 0 && tasks === 0;
  if (saved !== true || method === 'DELETE' ||
      !Number.isInteger(groups) || groups < 1 || groups > 12 ||
      !Number.isInteger(tasks) || tasks < 10 * groups || tasks > 1_000_000 || tasks % 5) return false;
  return !summary || (groups === summary.groups.length &&
    tasks === summary.groups.reduce((sum, group) => sum + group.tasks, 0));
}

async function send(method, body) {
  // Save the withdrawal capability *before* the first write, including on a lost response.
  let token = localStorage.getItem(key);
  if (token === null) {
    if (method !== 'POST') return empty();
    token = crypto.randomUUID();
    localStorage.setItem(key, token);
    if (localStorage.getItem(key) !== token) throw failure('local');
  }
  if (!uuid.test(token)) throw failure('local');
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
      if (response.status === 429) throw failure('limit');
      if ([400, 413, 415].includes(response.status)) throw failure('invalid');
      throw failure('network');
    }
    result = await response.json();
    if (!receipt(result, method, body && JSON.parse(body))) throw failure('network');
  } catch (error) {
    if (['limit', 'invalid'].includes(error?.code)) throw error;
    throw failure('network');
  }
  if (method === 'DELETE' && localStorage.getItem(key) === token) localStorage.removeItem(key);
  return result;
}

// A receipt is valid for the local version the user saw. Counts alone can
// coincide when a second tab replaces a summary. Mark attempts before fetch
// so that even an ambiguous network failure requires a fresh status check.
async function request(method, body, previous) {
  try {
    // A second tab must not create another key while the first one is submitting.
    return await navigator.locks.request(key, { ifAvailable: true }, async lock => {
      if (!lock) throw failure('busy');
      if (method !== 'GET') {
        if (!previous || previous.revision !== localStorage.getItem(revisionKey)) throw failure('busy');
        localStorage.setItem(revisionKey, crypto.randomUUID());
      }
      const result = await send(method, body);
      if (method === 'DELETE') localStorage.removeItem(revisionKey);
      return { ...result, revision: localStorage.getItem(revisionKey) };
    });
  } catch (error) {
    if (['limit', 'invalid', 'busy', 'network'].includes(error?.code)) throw error;
    throw failure('local');
  }
}

export const status = () => request('GET');
export const withdraw = previous => request('DELETE', undefined, previous);
export async function submit(summary, previous) {
  // Validate the serialized snapshot so no mutable object crosses the lock boundary.
  const body = JSON.stringify(summary);
  if (!body || body.length > ResearchSchema.limit || !ResearchSchema.valid(JSON.parse(body))) throw failure('invalid');
  return request('POST', body, previous);
}
