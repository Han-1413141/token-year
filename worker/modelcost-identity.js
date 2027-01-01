// Standalone adapter for the existing ModelCost session on /api/year-identity.
export async function modelCostIdentity(request, env, getSession) {
  const origin = 'https://year.modelcost-ai.com';
  const headers = {
    'Cache-Control': 'private, no-store',
    'X-Content-Type-Options': 'nosniff',
    Vary: 'Origin',
  };
  const reply = (data, status = 200) => Response.json(data, { status, headers });
  const url = new URL(request.url);
  if (url.origin !== 'https://modelcost-ai.com' || url.pathname !== '/api/year-identity') {
    return reply({ error: '接口不存在。' }, 404);
  }
  if (request.headers.get('Origin') !== origin) {
    return reply({ error: '请从年榜页面访问。' }, 403);
  }
  headers['Access-Control-Allow-Origin'] = origin;
  headers['Access-Control-Allow-Credentials'] = 'true';
  if (url.search || request.headers.has('Authorization')) {
    return reply({ error: '此接口仅接受主站会话。' }, 400);
  }
  if (request.method === 'OPTIONS') {
    const method = request.headers.get('Access-Control-Request-Method');
    const requestedHeaders = request.headers.get('Access-Control-Request-Headers');
    if (
      (method && method !== 'POST') ||
      (requestedHeaders && !/^content-type$/i.test(requestedHeaders))
    ) {
      return reply({ error: '请使用 POST 请求和 JSON 格式。' }, 403);
    }
    headers['Access-Control-Allow-Methods'] = 'POST';
    headers['Access-Control-Allow-Headers'] = 'Content-Type';
    return new Response(null, { status: 204, headers });
  }
  if (request.method !== 'POST') {
    headers.Allow = 'OPTIONS, POST';
    return reply({ error: '不支持此操作。' }, 405);
  }
  const type = request.headers.get('Content-Type') || '';
  if (!/^application\/json(?:\s*;\s*charset\s*=\s*(?:utf-8|"utf-8"))?$/i.test(type)) {
    return reply({ error: '请使用 JSON 格式提交。' }, 415);
  }

  const bytes = new Uint8Array(512);
  const tooLarge = () => reply({ error: '提交内容过大。' }, 413);
  if (Number(request.headers.get('Content-Length')) > bytes.length) return tooLarge();
  let data;
  try {
    const reader = request.body.getReader();
    let length = 0;
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      if (length + value.length > bytes.length) {
        await reader.cancel();
        return tooLarge();
      }
      bytes.set(value, length);
      length += value.length;
    }
    data = JSON.parse(new TextDecoder('utf-8', { fatal: true }).decode(bytes.subarray(0, length)));
  } catch {
    return reply({ error: '无法读取提交内容。' }, 400);
  }
  const action = data?.action;
  const validLogin = (name) =>
    typeof name === 'string' && name.length <= 39 && /^[a-z0-9]+(?:-[a-z0-9]+)*$/i.test(name);
  const isConfirm = action === 'confirm';
  if (
    !['status', 'hide', 'confirm'].includes(action) ||
    Object.keys(data).length !== (isConfirm ? 3 : action === 'hide' ? 2 : 1) ||
    (action === 'hide' && !validLogin(data.login)) ||
    (isConfirm &&
      (!validLogin(data.login) ||
        typeof data.challenge !== 'string' ||
        !/^[a-f0-9]{64}$/.test(data.challenge)))
  ) {
    return reply({ error: '操作或确认信息无效。' }, 400);
  }

  try {
    const user = (await getSession())?.user;
    const raw = user?.expiresAt;
    let expiresAt;
    if (typeof raw === 'number' || typeof raw === 'string') {
      if (/^\d{10}$/.test(raw)) expiresAt = Number(raw) * 1000;
      else if (/^\d{13}$/.test(raw)) expiresAt = Number(raw);
      else if (/^\d{4}-\d{2}-\d{2}T/.test(raw)) expiresAt = Date.parse(raw);
    }
    if (
      user?.provider !== 'github' ||
      !validLogin(user.login) ||
      !Number.isFinite(expiresAt) ||
      expiresAt <= Date.now()
    ) {
      return reply({ error: '请先使用 GitHub 登录 ModelCost。' }, 401);
    }
    const login = user.login;
    const db = env.YEAR_DB;
    if (action === 'status') {
      const [match] = await db.batch([
        db.prepare('SELECT 1 FROM board_identity_2026 WHERE login = ?').bind(login),
      ]);
      return reply({ login, linked: match.results.length === 1 });
    }
    if (data.login.toLowerCase() !== login.toLowerCase()) {
      return reply({ error: '登录账号已改变，请重新确认。' }, 409);
    }
    if (action === 'hide') {
      await db.batch([db.prepare('DELETE FROM board_identity_2026 WHERE login = ?').bind(login)]);
      return reply({ login, linked: false });
    }

    const hash = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(data.challenge));
    const key = Array.from(new Uint8Array(hash), (b) => b.toString(16).padStart(2, '0')).join('');
    // One transaction consumes the challenge even if the account is already linked elsewhere.
    const [confirmed] = await db.batch([
      db.prepare(
        'UPDATE OR IGNORE board_identity_2026 SET login = ?, challenge_hash = NULL, expires_at = NULL ' +
        'WHERE challenge_hash = ? AND expires_at > unixepoch() * 1000 AND login IS NULL RETURNING login',
      ).bind(login, key),
      db.prepare('DELETE FROM board_identity_2026 WHERE challenge_hash = ?').bind(key),
    ]);
    if (!confirmed.results.length) {
      return reply({ error: '确认已失效或账号已绑定其他记录，请刷新后重试。' }, 409);
    }
    return reply({ login, linked: true });
  } catch {
    return reply({ error: '暂时无法查询或更新 GitHub 绑定，请稍后重试。' }, 503);
  }
}
