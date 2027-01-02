import { ResearchSchema } from '../public/research-schema.js';
import { hasPayload } from './body.js';

const researchCredential = /^Bearer ([0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12})$/i;
const researchWeight = { GET: 3, POST: 60 };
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
    return { bytes: length, text, groups: data.groups.length,
      tasks: data.groups.reduce((sum, group) => sum + group.tasks, 0) };
  } catch {
    reader.cancel().catch(() => {});
    return invalid();
  } finally {
    reader.releaseLock();
  }
}

// Only legacy rows used separate JSON arrays for the prose. A retry must
// agree with both the stored statistics and every original part.
async function researchLegacyRetry(db, digest, summary) {
  let payload = summary.text, parts = [];
  if (summary.bytes > ResearchSchema.baseLimit) {
    const { briefs, ...base } = JSON.parse(payload);
    payload = JSON.stringify(base);
    parts = splitBriefs(briefs);
  }
  const checks = [db.prepare(`SELECT group_count, task_count, payload = ? AS same,
    (SELECT count(*) FROM research_brief_parts WHERE digest = ?) AS parts
    FROM research_contributions WHERE digest = ?`).bind(payload, digest, digest)];
  for (const [part, briefs] of parts.entries()) {
    checks.push(db.prepare(`SELECT briefs = ? AS same FROM research_brief_parts
      WHERE digest = ? AND part = ?`).bind(briefs, digest, part));
  }
  const results = await db.batch(checks);
  const row = results[0]?.results?.[0];
  if (!row || results.length !== checks.length || results.some(q => q.success === false)) {
    return researchReply({ code: 'UNAVAILABLE' }, 503);
  }
  if (row.parts !== parts.length || results.some(q => q.results?.[0]?.same !== 1)) {
    return researchReply({ code: 'CONFLICT' }, 409);
  }
  return researchReply({ saved: true, groups: row.group_count, tasks: row.task_count });
}

const researchBlock = 512 * 1024;
async function researchArchive(digest, summary) {
  // Bind the integrity check to this credential. Equal texts submitted by
  // different people don't leave a shared fingerprint in the database.
  const input = new Uint8Array(digest.length + summary.bytes);
  const encoder = new TextEncoder();
  encoder.encodeInto(digest, input);
  const body = input.subarray(digest.length);
  encoder.encodeInto(summary.text, body);
  const proof = new Uint8Array(await crypto.subtle.digest('SHA-256', input));
  // Compress only the validated, compact wire representation, never an
  // untrusted compressed request. This also preserves key order exactly.
  const stream = new Response(body).body.pipeThrough(new CompressionStream('gzip'));
  const payload = new Uint8Array(await new Response(stream).arrayBuffer());
  return { proof, payload };
}

async function researchRetry(db, digest, summary, proof) {
  const [result] = await db.batch([db.prepare(`SELECT group_count, task_count, proof = ? AS same
    FROM research_archives WHERE digest = ?`).bind(proof, digest)]);
  if (!result || result.success === false) return researchReply({ code: 'UNAVAILABLE' }, 503);
  const row = result.results?.[0];
  if (!row) return researchLegacyRetry(db, digest, summary);
  if (row.same !== 1) return researchReply({ code: 'CONFLICT' }, 409);
  return researchReply({ saved: true, groups: row.group_count, tasks: row.task_count });
}

async function researchStore(db, method, digest, summary) {
  if (method === 'GET') {
    const [result] = await db.batch([db.prepare(`SELECT group_count, task_count FROM research_archives WHERE digest = ?
      UNION ALL SELECT group_count, task_count FROM research_contributions WHERE digest = ? LIMIT 1`)
      .bind(digest, digest)]);
    if (!result || result.success === false) return researchReply({ code: 'UNAVAILABLE' }, 503);
    const row = result.results?.[0];
    return researchReply(row ? { saved: true, groups: row.group_count, tasks: row.task_count } : researchEmpty);
  }

  const { proof, payload } = await researchArchive(digest, summary);
  // Insert the first block and any overflow in a single D1 transaction.
  // The primary key arbitrates concurrent requests. Old keys stay reserved.
  const queries = [db.prepare(`INSERT INTO research_archives
      (digest, group_count, task_count, payload_bytes, proof, payload)
    SELECT ?, ?, ?, ?, ?, ? WHERE NOT EXISTS (SELECT 1 FROM research_contributions WHERE digest = ?)
    RETURNING group_count, task_count`).bind(digest, summary.groups, summary.tasks, summary.bytes,
    proof, payload.subarray(0, researchBlock), digest)];
  for (let offset = researchBlock; offset < payload.length; offset += researchBlock) {
    queries.push(db.prepare('INSERT INTO research_archive_parts (digest, part, payload) VALUES (?, ?, ?)')
      .bind(digest, offset / researchBlock, payload.subarray(offset, offset + researchBlock)));
  }
  let results;
  try {
    results = await db.batch(queries);
  } catch {
    return researchRetry(db, digest, summary, proof);
  }
  const row = results[0]?.results?.[0];
  if (!row || results.length !== queries.length || results.some(q => q.success === false)) {
    return researchRetry(db, digest, summary, proof);
  }
  return researchReply({ saved: true, groups: row.group_count, tasks: row.task_count });
}

async function researchDigest(token) {
  const bytes = new TextEncoder().encode('modelcost:research:v1:' + token.toLowerCase());
  const hash = await crypto.subtle.digest('SHA-256', bytes);
  return Array.from(new Uint8Array(hash), b => b.toString(16).padStart(2, '0')).join('');
}

export async function handleResearch(request, env) {
  try {
    const url = new URL(request.url);
    const { headers, method } = request;
    if (url.pathname !== '/api/research') return researchReply({ code: 'NOT_FOUND' }, 404);
    if (!Object.hasOwn(researchWeight, method)) {
      return researchReply({ code: 'METHOD' }, 405, { Allow: 'GET, POST' });
    }
    if (url.href !== url.origin + url.pathname) return researchReply({ code: 'QUERY' }, 400);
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
    const digest = await researchDigest(token);
    if (env.LIMITER) {
      // A busy client should not exhaust the admission budget of an entire
      // Cloudflare location. Neither raw credentials nor IP addresses enter keys.
      const key = 'research:v2:' + method + ':' + digest;
      const { success } = await env.LIMITER.limit({ key, delta: researchWeight[method] });
      if (!success) return researchReply({ code: 'RATE_LIMIT' }, 429, { 'Retry-After': '60' });
    }
    if (method !== 'POST' && (Number(headers.get('Content-Length')) !== 0 || await hasPayload(request))) {
      return researchReply({ code: 'BODY' }, 400);
    }
    const summary = method === 'POST' ? await researchRead(request) : null;
    if (summary instanceof Response) return summary;
    return await researchStore(env.DB, method, digest, summary);
  } catch {
    return researchReply({ code: 'UNAVAILABLE' }, 503);
  }
}
