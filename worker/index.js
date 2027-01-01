import { YearEntry } from '../public/entry.js';
const MAX_BYTES = YearEntry.maxBytes;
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
    db.prepare('SELECT COUNT(*) AS count FROM board_2026'),
    db.prepare(
      'SELECT digest, total, model, model_total, model_name, active_days, codex_minutes FROM board_2026 ORDER BY total DESC, digest ASC LIMIT 50',
    ),
  );
  if (digest && method !== 'DELETE') {
    statements.push(
      db
        .prepare(
          `
      SELECT digest, total, model, model_total, model_name, active_days, codex_minutes,
        (SELECT COUNT(*) FROM board_2026 WHERE total > mine.total) AS higher,
        (SELECT COUNT(*) FROM board_2026 WHERE total < mine.total) AS lower
      FROM board_2026 AS mine WHERE digest = ?
    `,
        )
        .bind(digest),
    );
  }

  const results = await db.batch(statements);
  const [stats, top, personal] = results.slice(method === 'GET' ? 0 : 1);
  const { count } = stats.results[0];
  let rank = 0;
  const leaders = top.results.map((row, index, rows) => {
    if (row.total !== rows[index - 1]?.total) rank = index + 1;
    return entry(row, rank);
  });
  const mine = personal?.results[0];
  const me = mine
    ? {
        ...entry(mine, mine.higher + 1),
        percentile: count > 1 ? (100 * mine.lower) / (count - 1) : null,
      }
    : null;
  return reply({ count, leaders, me });
}

async function handle(request, env) {
  const url = new URL(request.url);
  const { headers, method } = request;
  if (url.pathname !== '/api/board') return reply({ error: '接口不存在。' }, 404);
  if (!['GET', 'POST', 'DELETE'].includes(method)) {
    return reply({ error: '不支持此操作。' }, 405, { Allow: 'GET, POST, DELETE' });
  }
  const origin = headers.get('Origin');
  if ((method !== 'GET' || origin !== null) && origin !== url.origin) {
    return reply({ error: '请从排行榜所在页面访问。' }, 403);
  }
  if (url.search !== '?year=2026' && !(method === 'POST' && !url.search)) {
    return reply({ error: '仅支持 2026 年榜单。' }, 400);
  }
  if (method === 'DELETE' && request.body) {
    return reply({ error: '删除时无需提交数据。' }, 400);
  }
  const authorization = headers.get('Authorization');
  const token = TOKEN.exec(authorization)?.[1];
  if (!token && (method !== 'GET' || authorization !== null)) {
    return reply({ error: '匿名凭据缺失或无效。' }, 401, { 'WWW-Authenticate': 'Bearer' });
  }
  if (env.LIMITER) {
    const { success } = await env.LIMITER.limit({ key: `board-2026:${method}` });
    if (!success) return reply({ error: '访问频繁，请稍后重试。' }, 429);
  }
  const submission = method === 'POST' ? await readTotal(request) : null;
  if (submission instanceof Response) return submission;
  const digest = token ? await digestToken(token) : null;
  return board(env.DB, method, digest, submission);
}

export default {
  async fetch(request, env) {
    try {
      return await handle(request, env);
    } catch {
      return reply({ error: '排行榜暂不可用，请稍后重试。' }, 503);
    }
  },
};
