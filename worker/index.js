import { YearEntry } from '../public/entry.js';
import { buildFactBoards } from '../public/fact-boards.js';
import { handlePeers } from './peers.js';
import { handleResearch } from './research.js';
import { hasPayload } from './body.js';
import { handleIdentity } from './identity.js';
const MAX_BYTES = YearEntry.maxBytes;
// Separate allowances per location. The 1800-unit binding keeps submissions at ~180/min.
const WEIGHT = { public: 1, personal: 3, POST: 10, DELETE: 5 };
const TOKEN = /^Bearer ([0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12})$/i;
const NAMES = [
  '云杉',
  '海棠',
  '青岚',
  '山雀',
  '松涛',
  '夏蝉',
  '白鹭',
  '落霞',
  '远帆',
  '星河',
  '清泉',
  '流萤',
  '雪松',
  '竹影',
  '月桂',
  '晨雾',
];

function reply(data, status = 200, headers = {}) {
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

async function digestToken(token) {
  const bytes = new TextEncoder().encode(token.toLowerCase());
  const hash = await crypto.subtle.digest('SHA-256', bytes);
  return Array.from(new Uint8Array(hash), (byte) => byte.toString(16).padStart(2, '0')).join('');
}

function entry(
  {
    digest,
    login,
    total,
    model,
    model_total: modelTotal,
    model_name: modelName,
    active_days: activeDays,
    codex_minutes: codexMinutes,
  },
  rank,
) {
  const name = NAMES[parseInt(digest[0], 16)];
  const result = { alias: `${name}·${digest.slice(1, 9).toUpperCase()}`, total, rank };
  if (typeof login === 'string' && login.length <= 39 && /^[a-z0-9]+(?:-[a-z0-9]+)*$/i.test(login))
    result.github = login;
  if (YearEntry.family(model)) {
    if (YearEntry.known(modelName, model)) result.modelName = modelName;
    result.model = model;
    if (modelTotal != null) result.modelTotal = modelTotal;
  }
  if (activeDays != null) result.activeDays = activeDays;
  if (codexMinutes != null) result.codexMinutes = codexMinutes;
  return result;
}

async function readTotal(request) {
  const type = request.headers.get('Content-Type') || '';
  if (!/^application\/json(?:\s*;\s*charset\s*=\s*(?:utf-8|"utf-8"))?$/i.test(type)) {
    return reply({ error: '请使用 JSON 格式提交。' }, 415);
  }
  const tooLarge = () => reply({ error: '提交内容过大。' }, 413);
  if (Number(request.headers.get('Content-Length')) > MAX_BYTES) return tooLarge();

  const bytes = new Uint8Array(MAX_BYTES);
  let length = 0;
  try {
    if (request.body) {
      const reader = request.body.getReader();
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        if (length + value.byteLength > MAX_BYTES) {
          await reader.cancel();
          return tooLarge();
        }
        bytes.set(value, length);
        length += value.byteLength;
      }
    }
    const text = new TextDecoder('utf-8', { fatal: true }).decode(bytes.subarray(0, length));
    const data = YearEntry.parse(text);
    if (data) return data;
  } catch {
    return reply({ error: '无法读取提交内容。' }, 400);
  }
  return reply({ error: '上榜数据格式不对。请从 2026 年报重新导入用量、模型和使用时间。' }, 400);
}

async function board(db, method, digest, submission) {
  // 写入、榜单和本人位置放在同一批次，避免取到不同时间的排名。
  const statements = [];
  if (method === 'POST') {
    // Replacing a public submission always requires fresh consent to name its owner.
    statements.push(db.prepare('DELETE FROM board_identity_2026 WHERE digest = ?').bind(digest));
    statements.push(
      db
        .prepare(
          `
      INSERT INTO board_2026 (digest, total, model, model_total, model_name, active_days, codex_minutes) VALUES (?, ?, ?, ?, ?, ?, ?)
      ON CONFLICT(digest) DO UPDATE SET
        total = excluded.total, model = excluded.model, model_total = excluded.model_total,
        model_name = excluded.model_name, active_days = excluded.active_days, codex_minutes = excluded.codex_minutes
    `,
        )
        .bind(
          digest,
          submission.total,
          submission.model ?? null,
          submission.modelTotal ?? null,
          submission.modelName ?? null,
          submission.activeDays ?? null,
          submission.codexMinutes ?? null,
        ),
    );
  } else if (method === 'DELETE') {
    statements.push(db.prepare('DELETE FROM board_2026 WHERE digest = ?').bind(digest));
  }

  statements.push(
    db.prepare(`
      SELECT digest, total, model, model_total, model_name, active_days, codex_minutes, i.login,
        (SELECT COUNT(*) FROM board_2026) AS count
      FROM board_2026 LEFT JOIN board_identity_2026 AS i USING(digest)
      ORDER BY total DESC, digest ASC LIMIT 50
    `),
  );
  if (digest && method !== 'DELETE') {
    // 用摘要顺序中至多 31 条的第 16 小值选择计数方向。样本只影响开销，不参与排名。
    // 统计较近一侧和同分人数，另一侧由总数推得。恰好命中分界时跳过同分段。
    statements.push(
      db
        .prepare(
          `
      WITH boundary AS (
        SELECT COALESCE((
          SELECT total FROM (SELECT total FROM board_2026 ORDER BY digest LIMIT 31)
          ORDER BY total LIMIT 1 OFFSET 15
        ), 0) AS pivot
      )
      SELECT digest, total, model, model_total, model_name, active_days, codex_minutes, i.login,
        CASE WHEN mine.total >= pivot THEN (SELECT COUNT(*) FROM board_2026 WHERE total > mine.total) END AS higher,
        CASE WHEN mine.total <= pivot THEN (SELECT COUNT(*) FROM board_2026 WHERE total < mine.total) END AS lower,
        CASE WHEN mine.total <> pivot THEN (SELECT COUNT(*) FROM board_2026 WHERE total = mine.total) END AS tied
      FROM board_2026 AS mine LEFT JOIN board_identity_2026 AS i USING(digest)
      CROSS JOIN boundary WHERE mine.digest = ?
    `,
        )
        .bind(digest),
    );
  }

  const results = await db.batch(statements);
  const [top, personal] = results.slice(method === 'POST' ? 2 : method === 'DELETE' ? 1 : 0);
  const count = top.results[0]?.count ?? 0;
  let rank = 0;
  const leaders = top.results.map((row, index, rows) => {
    if (row.total !== rows[index - 1]?.total) rank = index + 1;
    return entry(row, rank);
  });
  const mine = personal?.results[0];
  let me = null;
  if (mine) {
    const higher = mine.higher ?? count - mine.lower - mine.tied;
    const lower = mine.lower ?? count - mine.higher - mine.tied;
    me = { ...entry(mine, higher + 1), percentile: count > 1 ? (100 * lower) / (count - 1) : null };
  }
  return reply({ count, leaders, me });
}

// A fixed, anonymous public read. Never forward a visitor's credentials, URL or headers.
async function community(request, env, url) {
  if (request.method !== 'GET') return reply({ error: 'GET only' }, 405, { Allow: 'GET' });
  if (url.search !== '?year=2026') return reply({ error: '2026' }, 400);
  const origin = request.headers.get('Origin');
  if (origin !== null && origin !== url.origin) return reply({ error: 'Origin' }, 403);
  if (env.LIMITER) {
    const { success } = await env.LIMITER.limit({ key: 'community-2026:public', delta: 3 });
    if (!success) return reply({ error: 'Rate limit' }, 429, { 'Retry-After': '60' });
  }
  const target = 'https://modelcost-ai.com/api/explore?source=community&evidence=verified';
  const response = await fetch(target, {
    method: 'GET', headers: { Accept: 'application/json' }, redirect: 'error',
    signal: AbortSignal.timeout(9000),
  });
  const fail = () => reply({ error: 'ModelCost' }, 502);
  if (!response.ok || !response.body || !/^application\/json\b/i.test(response.headers.get('Content-Type'))) return fail();
  const reader = response.body.getReader(), decoder = new TextDecoder('utf-8', { fatal: true });
  let raw = '', bytes = 0;
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    bytes += value.byteLength;
    if (bytes > 4 * 1024 * 1024) {
      await reader.cancel();
      return fail();
    }
    raw += decoder.decode(value, { stream: true });
  }
  const projected = buildFactBoards(JSON.parse(raw + decoder.decode()));
  return reply(projected, 200, { 'Cache-Control': 'public, max-age=60' });
}

async function handle(request, env) {
  const url = new URL(request.url);
  const { headers, method } = request;
  if (url.pathname === '/api/community') return community(request, env, url);
  if (url.pathname === '/api/research') return handleResearch(request, env);
  if (url.pathname === '/api/peers') return handlePeers(request, env);
  const identity = url.pathname === '/api/identity';
  if (!identity && url.pathname !== '/api/board') return reply({ error: '接口不存在。' }, 404);
  if (!['GET', 'POST', 'DELETE'].includes(method)) {
    return reply({ error: '不支持此操作。' }, 405, { Allow: 'GET, POST, DELETE' });
  }
  const origin = headers.get('Origin');
  if ((method !== 'GET' || origin !== null) && origin !== url.origin) {
    return reply({ error: '请从排行榜所在页面访问。' }, 403);
  }
  if (url.search !== '?year=2026' && !(method === 'POST' && !identity && !url.search)) {
    return reply({ error: '仅支持 2026 年榜单。' }, 400);
  }
  if (!identity && method === 'DELETE' && await hasPayload(request)) {
    return reply({ error: '删除时无需提交数据。' }, 400);
  }
  const authorization = headers.get('Authorization');
  const token = TOKEN.exec(authorization)?.[1];
  if (!token && (method !== 'GET' || authorization !== null)) {
    return reply({ error: '匿名凭据缺失或无效。' }, 401, { 'WWW-Authenticate': 'Bearer' });
  }
  if (env.LIMITER) {
    const operation = method === 'GET' ? (token ? 'personal' : 'public') : method;
    const { success } = await env.LIMITER.limit({ key: `${identity ? 'identity' : 'board'}-2026:${operation}`, delta: WEIGHT[operation] });
    if (!success) return reply({ error: '访问频繁，请稍后重试。' }, 429, { 'Retry-After': '60' });
  }
  if (identity) return handleIdentity(request, env, token ? await digestToken(token) : null);
  const submission = method === 'POST' ? await readTotal(request) : null;
  if (submission instanceof Response) return submission;
  const digest = token ? await digestToken(token) : null;
  return board(env.DB, method, digest, submission);
}

export default {
  async fetch(request, env) {
    let response;
    try {
      response = await handle(request, env);
    } catch {
      response = reply({ error: '排行榜暂不可用，请稍后重试。' }, 503);
    }
    response.headers.set('X-Robots-Tag', 'noindex, nofollow');
    return response;
  },
};
