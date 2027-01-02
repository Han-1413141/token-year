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

// One UTF-16 code unit encodes to at most three UTF-8 bytes. Limit each JSON
// array to 256 Ki code units (768 KiB) and never split an item or its units.
function splitBriefs(briefs) {
  const parts = [];
  let items = [];
  let length = 2;
  for (const brief of briefs) {
    const item = JSON.stringify(brief);
    if (items.length && length + 1 + item.length > 256 * 1024) {
      parts.push('[' + items.join(',') + ']');
      items = [];
      length = 2;
    }
    length += (items.length ? 1 : 0) + item.length;
    items.push(item);
  }
  parts.push('[' + items.join(',') + ']');
  return parts;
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
  // Decode incrementally so a small upload doesn't reserve the 8 MiB limit.
  // Keep a leading BOM in the decoded text so JSON.parse rejects it.
  const decoder = new TextDecoder('utf-8', { fatal: true, ignoreBOM: true });
  const reader = request.body.getReader();
  let length = 0, text = '';
  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      if (value.byteLength > ResearchSchema.limit - length) {
        reader.cancel().catch(() => {});
        return tooLarge();
      }
      length += value.byteLength;
      text += decoder.decode(value, { stream: true });
    }
    if (size !== null && Number(size) !== length) return invalid();
    text += decoder.decode();
    const data = JSON.parse(text);
    // Require the client's compact wire format. Reject duplicate keys, numeric
    // rounding, escape aliases and arbitrary padding before any database access.
    if (JSON.stringify(data) !== text || !ResearchSchema.valid(data, length)) return invalid();
    const summary = { bytes: length, groups: data.groups.length,
      tasks: data.groups.reduce((sum, group) => sum + group.tasks, 0) };
    if (length <= ResearchSchema.baseLimit) return { ...summary, payload: text, parts: [] };
    const { briefs, ...base } = data;
    return { ...summary, payload: JSON.stringify(base), parts: splitBriefs(briefs) };
  } catch {
    reader.cancel().catch(() => {});
    return invalid();
  } finally {
    reader.releaseLock();
  }
}

// Release the old charge, apply the same capacity predicate to every write,
// then charge the document actually present. The counter stays fixed between
// release and charge, so a rejected replacement also keeps every old part.
const researchSize = `COALESCE(
    (SELECT payload_bytes FROM research_brief_parts WHERE digest = r.digest AND part = 0),
    length(CAST(r.payload AS BLOB)))`;
const researchFits = 'singleton = 1 AND records < 4096 AND payload_bytes + ? <= 67108864';
const researchRelease = `
  UPDATE research_capacity SET records = records - 1,
    payload_bytes = payload_bytes - ${researchSize}
  FROM research_contributions AS r WHERE singleton = 1 AND r.digest = ?`;
const researchUpsert = `
  INSERT INTO research_contributions (digest, payload, group_count, task_count)
  SELECT ?, ?, ?, ? FROM research_capacity
  WHERE ${researchFits}
  ON CONFLICT(digest) DO UPDATE SET payload = excluded.payload,
    group_count = excluded.group_count, task_count = excluded.task_count
  RETURNING group_count, task_count`;
const researchClearParts = `
  DELETE FROM research_brief_parts WHERE digest = ?
  AND EXISTS (SELECT 1 FROM research_capacity WHERE ${researchFits})`;
const researchInsertPart = `
  INSERT INTO research_brief_parts (digest, part, briefs, payload_bytes)
  SELECT ?, ?, ?, ? FROM research_capacity WHERE ${researchFits}`;
const researchCharge = `
  UPDATE research_capacity SET records = records + 1,
    payload_bytes = payload_bytes + ${researchSize}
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
      db.prepare(researchClearParts).bind(digest, summary.bytes),
    );
    for (const [part, briefs] of summary.parts.entries()) {
      queries.push(db.prepare(researchInsertPart).bind(
        digest, part, briefs, part === 0 ? summary.bytes : null, summary.bytes,
      ));
    }
    queries.push(db.prepare(researchCharge).bind(digest));
  } else if (method === 'DELETE') {
    // The foreign key cascades to all brief parts in the same transaction.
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
