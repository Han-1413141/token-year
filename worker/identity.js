import { hasPayload } from './body.js';
// The year Worker verifies Origin, year and the board credential before calling this handler.
export async function handleIdentity(request, env, digest) {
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

  if (!['POST', 'DELETE'].includes(request.method)) {
    return reply({ error: '不支持此操作。' }, 405, { Allow: 'POST, DELETE' });
  }
  if (typeof digest !== 'string' || !/^[0-9a-f]{64}$/.test(digest)) {
    return reply({ error: '匿名凭据缺失或无效。' }, 401);
  }
  if (await hasPayload(request)) return reply({ error: '此操作无需提交数据。' }, 400);

  const db = env.DB;
  if (request.method === 'DELETE') {
    const expected = request.headers.get('X-Year-Login');
    if (expected && (expected.length > 39 || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/i.test(expected)))
      return reply({ error: '用户名无效。' }, 400);
    const [, remaining] = await db.batch([
      db.prepare('DELETE FROM board_identity_2026 WHERE digest = ? AND login IS ?').bind(digest, expected),
      db.prepare('SELECT 1 FROM board_identity_2026 WHERE digest = ?').bind(digest),
    ]);
    if (remaining.results.length) return reply({ error: '署名已改变，请刷新后重新确认。' }, 409);
    return reply({ linked: false });
  }

  const hex = (bytes) => Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('');
  const challenge = hex(crypto.getRandomValues(new Uint8Array(32)));
  const hash = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(challenge));
  // Use the database clock on both Workers. Never replace a confirmed login.
  const [, issued, entry] = await db.batch([
    db.prepare('DELETE FROM board_identity_2026 WHERE expires_at <= unixepoch() * 1000'),
    db.prepare(`
      INSERT INTO board_identity_2026 (digest, challenge_hash, expires_at)
      SELECT digest, ?, (unixepoch() + 300) * 1000 FROM board_2026 WHERE digest = ?
      ON CONFLICT(digest) DO UPDATE SET
        challenge_hash = excluded.challenge_hash, expires_at = excluded.expires_at
      WHERE board_identity_2026.login IS NULL
      RETURNING expires_at
    `).bind(hex(new Uint8Array(hash)), digest),
    db.prepare(`SELECT total, model, model_total AS modelTotal, model_name AS modelName,
      active_days AS activeDays, codex_minutes AS codexMinutes FROM board_2026 WHERE digest = ?`).bind(digest),
  ]);
  if (!entry.results.length) return reply({ error: '请先提交年榜数据。' }, 404);
  if (!issued.results.length) return reply({ error: '请先解除当前的 GitHub 绑定。' }, 409);
  // Read the same row that received the challenge, so a stale tab can request a fresh preview.
  return reply({ challenge, expiresAt: issued.results[0].expires_at, entry: entry.results[0] });
}
