import { hasPayload } from './body.js';
// Only these server-defined names enter SQL. Request values are always bound parameters.
const peerFields = {
  activeDays: ['active_days', 1, 365],
  modelCount: ['model_count', 1, 10000],
  topPct: ['top_pct', 0, 100],
  peakPct: ['peak_pct', 1, 100],
  cachePct: ['cache_pct', 0, 100],
  unitMilliCny: ['unit_milli_cny', 0, 1000000000],
  outputPct: ['output_pct', 0, 100],
  coveragePct: ['coverage_pct', 90, 100],
  verifyPct: ['verify_pct', 0, 100],
  requestCount: ['request_count', 10, 10000000],
  highPct: ['high_pct', 0, 100],
  kindCount: ['kind_count', 1, 12],
  profileCount: ['profile_count', 20, 10000000],
};
const peerNames = Object.keys(peerFields);
const peerRequired = ['activeDays', 'modelCount', 'topPct', 'peakPct'];
const peerMetrics = [...peerRequired, 'cachePct', 'unitMilliCny', 'verifyPct', 'highPct', 'kindCount'];
const peerColumns = Object.values(peerFields).map(([column]) => column);
const peerLimit = 1024;

function peerReply(data, status = 200, extra = {}) {
  return Response.json(data, {
    status,
    headers: {
      'Cache-Control': 'private, no-store',
      'Cross-Origin-Resource-Policy': 'same-origin',
      'X-Content-Type-Options': 'nosniff',
      ...extra,
    },
  });
}

function peerError(status, code, error, headers) {
  return peerReply({ error, code }, status, headers);
}

function peerValid(data, text) {
  if (data?.year !== 2026 || !peerRequired.every((key) => Object.hasOwn(data, key))) return false;
  for (const [key, value] of Object.entries(data)) {
    if (key === 'year') continue;
    if (!Object.hasOwn(peerFields, key)) return false;
    const [, min, max] = peerFields[key];
    if (!Number.isInteger(value) || value < min || value > max) return false;
  }
  // All fields are plain identifiers and decimal integers. Reject duplicate keys and rounded input.
  return (
    (data.unitMilliCny === undefined) === (data.outputPct === undefined) &&
    (data.unitMilliCny === undefined) === (data.coveragePct === undefined) &&
    (data.verifyPct === undefined) === (data.requestCount === undefined) &&
    (data.highPct === undefined) === (data.kindCount === undefined) &&
    (data.highPct === undefined) === (data.profileCount === undefined) &&
    JSON.stringify(data) === text.replace(/[ \r\n\t]/g, '')
  );
}

async function peerRead(request) {
  const type = request.headers.get('Content-Type') || '';
  if (!/^application\/json(?:\s*;\s*charset\s*=\s*(?:utf-8|"utf-8"))?$/i.test(type)) {
    return peerError(415, 'MEDIA_TYPE', '请使用 UTF-8 JSON 格式提交。');
  }
  const invalid = () => peerError(400, 'INVALID_DATA', '请检查 2026 年度对比数据的字段和取值。');
  const tooLarge = () => peerError(413, 'TOO_LARGE', '年度对比数据不能超过 1024 字节。');
  const size = request.headers.get('Content-Length');
  if (size !== null && !/^\d+$/.test(size)) return invalid();
  if (Number(size) > peerLimit) return tooLarge();
  if (!request.body) return invalid();
  const bytes = new Uint8Array(peerLimit);
  let length = 0;
  try {
    const reader = request.body.getReader();
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      if (length + value.byteLength > peerLimit) {
        await reader.cancel().catch(() => {});
        return tooLarge();
      }
      bytes.set(value, length);
      length += value.byteLength;
    }
    if (size !== null && Number(size) !== length) return invalid();
    const text = new TextDecoder('utf-8', { fatal: true }).decode(bytes.subarray(0, length));
    const data = JSON.parse(text);
    return peerValid(data, text) ? data : invalid();
  } catch {
    return invalid();
  }
}

const peerUpsert = `
  INSERT INTO peers_2026 (digest, ${peerColumns.join(', ')})
  VALUES (?, ${peerColumns.map(() => '?').join(', ')})
  ON CONFLICT(digest) DO UPDATE SET
    ${peerColumns.map((col) => `${col} = excluded.${col}`).join(', ')}`;

function peerBand(side) {
  return `CASE WHEN ${side}.output_pct < 10 THEN 0
               WHEN ${side}.output_pct < 25 THEN 1
               WHEN ${side}.output_pct < 50 THEN 2 ELSE 3 END`;
}

function peerCounts(key) {
  const [col] = peerFields[key];
  const eligible = key === 'unitMilliCny'
    ? `mine.coverage_pct >= 90 AND p.coverage_pct >= 90 AND ${peerBand('p')} = ${peerBand('mine')} AND `
    : '';
  return `COUNT(*) FILTER (WHERE ${eligible}p.${col} IS NOT NULL) AS ${key}N,
          COUNT(*) FILTER (WHERE ${eligible}p.${col} < mine.${col}) AS ${key}Lower`;
}

// Start at the caller's primary key. No caller row means no group and no aggregate result.
// The left join keeps the first participant and counts only other non-null observations.
const peerSnapshot = `
  SELECT ${peerColumns.map((col) => `mine.${col}`).join(', ')},
         ${peerMetrics.map(peerCounts).join(', ')}
  FROM peers_2026 AS mine
  LEFT JOIN peers_2026 AS p ON p.digest <> mine.digest
  WHERE mine.digest = ?
  GROUP BY mine.digest`;

async function peerCompare(db, method, token, data) {
  const bytes = new TextEncoder().encode(`modelcost:peers:2026:${token.toLowerCase()}`);
  const hash = await crypto.subtle.digest('SHA-256', bytes);
  const digest = Array.from(new Uint8Array(hash), (b) => b.toString(16).padStart(2, '0')).join('');
  const queries = [];
  if (method === 'POST') {
    queries.push(db.prepare(peerUpsert).bind(digest, ...peerNames.map((key) => data[key] ?? null)));
  }
  if (method === 'DELETE') {
    queries.push(db.prepare('DELETE FROM peers_2026 WHERE digest = ?').bind(digest));
  } else {
    queries.push(db.prepare(peerSnapshot).bind(digest));
  }
  const results = await db.batch(queries);
  if (results.length !== queries.length || results.some((q) => q.success === false)) {
    throw new Error('Comparison unavailable');
  }
  const row = method === 'DELETE' ? null : results.at(-1).results[0];
  if (!row) return peerReply({ me: null, comparison: null });
  const me = { year: 2026 };
  for (const key of peerNames) {
    const value = row[peerFields[key][0]];
    if (value !== null) me[key] = value;
  }
  const comparison = {};
  for (const key of peerMetrics) {
    if (!Object.hasOwn(me, key)) continue;
    const n = row[key + 'N'];
    const lowerPct = n < 10 ? null : 10 * Math.round((10 * row[key + 'Lower']) / n);
    comparison[key] = { n, lowerPct };
  }
  return peerReply({ me, comparison });
}

export async function handlePeers(request, env) {
  try {
    const url = new URL(request.url);
    const { headers, method } = request;
    if (url.pathname !== '/api/peers') return peerError(404, 'NOT_FOUND', '接口不存在。');
    if (!['GET', 'POST', 'DELETE'].includes(method)) {
      return peerError(405, 'METHOD', '不支持此操作。', { Allow: 'GET, POST, DELETE' });
    }
    if (url.search !== '?year=2026') return peerError(400, 'YEAR', '仅支持 2026 年度对比。');
    const origin = headers.get('Origin');
    if ((method !== 'GET' || origin !== null) && origin !== url.origin) {
      return peerError(403, 'ORIGIN', '请从年度对比页面访问。');
    }
    const token = /^Bearer ([0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12})$/i.exec(
      headers.get('Authorization'),
    )?.[1];
    if (!token) {
      return peerError(401, 'CREDENTIAL', '匿名凭据缺失或无效。', { 'WWW-Authenticate': 'Bearer' });
    }
    if (method !== 'POST' && await hasPayload(request)) return peerError(400, 'BODY', '此操作无需提交数据。');
    if (env.LIMITER) {
      const { success } = await env.LIMITER.limit({ key: `peers-2026:${method}` });
      if (!success) return peerError(429, 'RATE_LIMIT', '访问频繁，请稍后重试。');
    }
    const data = method === 'POST' ? await peerRead(request) : null;
    if (data instanceof Response) return data;
    return await peerCompare(env.DB, method, token, data);
  } catch {
    return peerError(503, 'UNAVAILABLE', '年度对比暂不可用，请稍后重试。');
  }
}
