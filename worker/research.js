import { ResearchSchema } from '../public/research-schema.js';
import { hasPayload } from './body.js';

const researchCredential = /^Bearer ([0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12})$/i;
const researchWeight = { GET: 3, POST: 60, DELETE: 5 };
const researchEmpty = { saved: false, groups: 0, tasks: 0 };

function researchReply(data, status = 200, headers = {}) {
  return Response.json(data, {
    status,
    headers: {
      'Cache-Control': 'private, no-store',
      'Cross-Origin-Resource-Policy': 'same-origin',
      'X-Content-Type-Options': 'nosniff',
      ...headers,
    },
  });
}

async function researchRead(request) {
  const type = request.headers.get('Content-Type') || '';
  if (!/^application\/json(?:\s*;\s*charset\s*=\s*(?:utf-8|"utf-8"))?$/i.test(type) ||
      request.headers.has('Content-Encoding')) {
    return researchReply({ code: 'MEDIA_TYPE' }, 415);
  }
  const invalid = () => researchReply({ code: 'INVALID_DATA' }, 400);
  const tooLarge = () => researchReply({ code: 'TOO_LARGE' }, 413);
  const size = request.headers.get('Content-Length');
  if (size !== null && !/^\d+$/.test(size)) return invalid();
  if (Number(size) > ResearchSchema.limit) return tooLarge();
  if (!request.body) return invalid();
  const bytes = new Uint8Array(ResearchSchema.limit);
  const reader = request.body.getReader();
  let length = 0;
  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      if (value.byteLength > bytes.length - length) {
        reader.cancel().catch(() => {});
        return tooLarge();
      }
      bytes.set(value, length);
      length += value.byteLength;
    }
    if (size !== null && Number(size) !== length) return invalid();
    // Keep a leading BOM in the decoded text so JSON.parse rejects it.
    const text = new TextDecoder('utf-8', { fatal: true, ignoreBOM: true }).decode(bytes.subarray(0, length));
    const data = JSON.parse(text);
    // Require the client's compact wire format. Reject duplicate keys, numeric
    // rounding, escape aliases and arbitrary padding before any database access.
    if (!ResearchSchema.valid(data) || JSON.stringify(data) !== text) return invalid();
    return { payload: text, bytes: length, groups: data.groups.length,
      tasks: data.groups.reduce((sum, group) => sum + group.tasks, 0) };
  } catch {
    return invalid();
  } finally {
    reader.releaseLock();
  }
}

// Remove the old row's charge, attempt the replacement and charge the row
// actually present, all in one transaction. An over-budget upload leaves both
// the previous summary and its charge intact, even when the table is full.
const researchRelease = `
  UPDATE research_capacity SET records = records - 1,
    payload_bytes = payload_bytes - length(CAST(r.payload AS BLOB))
  FROM research_contributions AS r WHERE singleton = 1 AND r.digest = ?`;
const researchUpsert = `
  INSERT INTO research_contributions (digest, payload, group_count, task_count)
  SELECT ?, ?, ?, ? FROM research_capacity
  WHERE singleton = 1 AND records < 4096 AND payload_bytes + ? <= 67108864
  ON CONFLICT(digest) DO UPDATE SET payload = excluded.payload,
    group_count = excluded.group_count, task_count = excluded.task_count
  RETURNING group_count, task_count`;
const researchCharge = `
  UPDATE research_capacity SET records = records + 1,
    payload_bytes = payload_bytes + length(CAST(r.payload AS BLOB))
  FROM research_contributions AS r WHERE singleton = 1 AND r.digest = ?`;

async function researchStore(db, method, token, summary) {
  const bytes = new TextEncoder().encode('modelcost:research:v1:' + token.toLowerCase());
  const hash = await crypto.subtle.digest('SHA-256', bytes);
  const digest = Array.from(new Uint8Array(hash), (b) => b.toString(16).padStart(2, '0')).join('');
  const queries = [];
  if (method !== 'GET') queries.push(db.prepare(researchRelease).bind(digest));
  if (method === 'POST') {
    queries.push(
      db.prepare(researchUpsert).bind(digest, summary.payload, summary.groups, summary.tasks, summary.bytes),
      db.prepare(researchCharge).bind(digest),
    );
  } else if (method === 'DELETE') {
    queries.push(db.prepare('DELETE FROM research_contributions WHERE digest = ?').bind(digest));
  } else {
    queries.push(db.prepare('SELECT group_count, task_count FROM research_contributions WHERE digest = ?').bind(digest));
  }
  const results = await db.batch(queries);
  if (results.length !== queries.length || results.some((q) => q.success === false)) {
    return researchReply({ code: 'UNAVAILABLE' }, 503);
  }
  if (method === 'DELETE') return researchReply(researchEmpty);
  const row = results[method === 'POST' ? 1 : 0].results[0];
  if (!row && method === 'POST') return researchReply({ code: 'CAPACITY' }, 503);
  return researchReply(row ? { saved: true, groups: row.group_count, tasks: row.task_count } : researchEmpty);
}

export async function handleResearch(request, env) {
  try {
    const url = new URL(request.url);
    const { headers, method } = request;
    if (url.pathname !== '/api/research') return researchReply({ code: 'NOT_FOUND' }, 404);
    if (url.href !== url.origin + url.pathname) return researchReply({ code: 'QUERY' }, 400);
    if (!Object.hasOwn(researchWeight, method)) {
      return researchReply({ code: 'METHOD' }, 405, { Allow: 'GET, POST, DELETE' });
    }
    // Browsers can omit Origin on a same-origin GET. Never use ambient cookies
    // or a ModelCost session as proof of control of a contribution.
    const origin = headers.get('Origin');
    const site = headers.get('Sec-Fetch-Site');
    if (((method !== 'GET' || origin !== null) && origin !== url.origin) ||
        (site !== null && site !== 'same-origin')) {
      return researchReply({ code: 'ORIGIN' }, 403);
    }
    const token = researchCredential.exec(headers.get('Authorization'))?.[1];
    if (!token) return researchReply({ code: 'CREDENTIAL' }, 401, { 'WWW-Authenticate': 'Bearer' });
    if (env.LIMITER) {
      const key = 'research:v1:' + method;
      const { success } = await env.LIMITER.limit({ key, delta: researchWeight[method] });
      if (!success) return researchReply({ code: 'RATE_LIMIT' }, 429, { 'Retry-After': '60' });
    }
    if (method !== 'POST' && (Number(headers.get('Content-Length')) !== 0 || await hasPayload(request))) {
      return researchReply({ code: 'BODY' }, 400);
    }
    const summary = method === 'POST' ? await researchRead(request) : null;
    if (summary instanceof Response) return summary;
    return await researchStore(env.DB, method, token, summary);
  } catch {
    return researchReply({ code: 'UNAVAILABLE' }, 503);
  }
}
