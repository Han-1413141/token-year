import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { DatabaseSync } from 'node:sqlite';
import { test } from 'node:test';
import { handleIdentity } from '../worker/identity.js';
import { modelCostIdentity } from '../worker/modelcost-identity.js';

const origin = 'https://year.modelcost-ai.com';
const endpoint = 'https://modelcost-ai.com/api/year-identity';
const a = 'a'.repeat(64);
const b = 'b'.repeat(64);
const account = (login) => ({ provider: 'github', login, expiresAt: Date.now() + 60000 });
const alice = account('Test-Alice');
const bob = account('Test-Bob');
const confirm = (challenge, login = alice.login) => ({ action: 'confirm', challenge, login });

function setup(t) {
  const sqlite = new DatabaseSync(':memory:');
  t.after(() => sqlite.close());
  const migrate = (name) =>
    sqlite.exec(readFileSync(new URL('../migrations/' + name + '.sql', import.meta.url), 'utf8'));
  migrate('0001');
  sqlite.prepare('INSERT INTO board_2026(digest, total) VALUES (?, 1), (?, 2)').run(a, b);
  migrate('0002');
  migrate('0003');
  migrate('0005');
  migrate('0005');
  const identity = (digest = a) =>
    sqlite.prepare('SELECT * FROM board_identity_2026 WHERE digest = ?').get(digest);

  const db = {
    prepare(sql) {
      const statement = sqlite.prepare(sql);
      return { statement, args: [], bind: (...args) => ({ statement, args }) };
    },
    async batch(queries) {
      sqlite.exec('BEGIN');
      try {
        const results = queries.map(({ statement, args }) => ({ results: statement.all(...args) }));
        sqlite.exec('COMMIT');
        return results;
      } catch (error) {
        sqlite.exec('ROLLBACK');
        throw error;
      }
    },
  };

  async function year(digest = a, method = 'POST', status = 200, body, expected) {
    const headers = expected ? { 'X-Year-Login': expected } : {};
    const request = new Request(origin + '/api/identity?year=2026', { method, body, headers });
    const response = await handleIdentity(request, { DB: db }, digest);
    assert.match(response.headers.get('Cache-Control'), /no-store/);
    assert.equal(response.headers.get('Access-Control-Allow-Origin'), null);
    const data = await response.json();
    assert.equal(response.status, status, JSON.stringify(data));
    return data;
  }
  async function main(data, user = alice, options = {}) {
    const request = new Request(endpoint, {
      method: options.method ?? 'POST',
      headers: { Origin: origin, 'Content-Type': 'application/json', ...options.headers },
      body: options.body ?? JSON.stringify(data),
    });
    const response = await modelCostIdentity(request, { YEAR_DB: db }, async () => {
      if (options.unavailable) throw new Error('synthetic failure');
      return { user };
    });
    assert.match(response.headers.get('Cache-Control'), /no-store/);
    if (request.headers.get('Origin') === origin) {
      assert.equal(response.headers.get('Access-Control-Allow-Origin'), origin);
      assert.equal(response.headers.get('Access-Control-Allow-Credentials'), 'true');
    } else {
      assert.equal(response.headers.get('Access-Control-Allow-Origin'), null);
    }
    return response;
  }
  async function act(data, user = alice, status = 200) {
    const response = await main(data, user);
    const result = await response.json();
    assert.equal(response.status, status, JSON.stringify(result));
    return result;
  }
  return { sqlite, identity, year, main, act };
}

test('existing entries stay anonymous until explicit confirmation with the current GitHub login', async (t) => {
  const { year, act, identity } = setup(t);
  assert.equal(identity(), undefined);
  assert.deepEqual(await act({ action: 'status' }), { login: alice.login, linked: false });
  const { challenge, expiresAt } = await year();
  assert.match(challenge, /^[a-f0-9]{64}$/);
  assert.ok(expiresAt > Date.now() + 295000 && expiresAt <= Date.now() + 300000);
  assert.equal(identity().login, null);
  assert.notEqual(identity().challenge_hash, challenge);
  await act(confirm(challenge), bob, 409);
  assert.equal(identity().login, null);
  const linked = { login: alice.login, linked: true };
  assert.deepEqual(await act(confirm(challenge, alice.login.toLowerCase())), linked);
  assert.deepEqual({ ...identity() }, {
    digest: a, login: alice.login, challenge_hash: null, expires_at: null,
  });
  assert.deepEqual(await act({ action: 'status' }), linked);
  await year(a, 'POST', 409);
  await act(confirm(challenge), alice, 409);
  await act({ action: 'hide', login: bob.login }, bob);
  assert.equal(identity().login, alice.login);
  assert.deepEqual(await act({ action: 'hide', login: alice.login }), { login: alice.login, linked: false });
  assert.equal(identity(), undefined);
  await act({ action: 'hide', login: alice.login });
  await act(confirm(challenge), alice, 409);
});

test('a changed GitHub login must be shown and confirmed again', async (t) => {
  const { act, identity, year } = setup(t);
  const { login } = await act({ action: 'status' });
  const { challenge } = await year();
  const renamed = account('Test-Renamed');
  await act(confirm(challenge, login), renamed, 409);
  assert.equal(identity().login, null);
  const next = await act({ action: 'status' }, renamed);
  assert.deepEqual(next, { login: renamed.login, linked: false });
  await act(confirm((await year()).challenge, next.login), renamed);
  assert.equal(identity().login, renamed.login);
  await act({ action: 'hide', login: alice.login }, alice);
  assert.equal(identity().login, renamed.login);
});

test('rotated, expired and cancelled challenges cannot confirm', async (t) => {
  const { sqlite, year, identity, act } = setup(t);
  const first = await year();
  const second = await year();
  assert.notEqual(first.challenge, second.challenge);
  await act(confirm(first.challenge), alice, 409);
  sqlite.exec('UPDATE board_identity_2026 SET expires_at = unixepoch() * 1000');
  await act(confirm(second.challenge), alice, 409);
  assert.equal(identity(), undefined);
  const third = await year();
  assert.deepEqual(await year(a, 'DELETE'), { linked: false });
  await act(confirm(third.challenge), alice, 409);
  await act(confirm((await year()).challenge));
  await year(a, 'DELETE', 409, undefined, bob.login);
  await year(a, 'DELETE', 409);
  assert.equal(identity().login, alice.login);
  await year(a, 'DELETE', 200, undefined, alice.login);
  await year(a, 'DELETE', 200, undefined, alice.login);
  assert.equal(identity(), undefined);
  assert.equal(sqlite.prepare('SELECT total FROM board_2026 WHERE digest = ?').get(a).total, 1);
});

test('removing a board entry cascades both pending and confirmed identities', async (t) => {
  const { sqlite, year, identity, act } = setup(t);
  const { challenge } = await year();
  await act(confirm((await year(b)).challenge));
  sqlite.exec('DELETE FROM board_2026');
  assert.equal(identity(), undefined);
  assert.equal(identity(b), undefined);
  await year(a, 'POST', 404);
  sqlite.prepare('INSERT INTO board_2026(digest, total) VALUES (?, 1)').run(a);
  await act(confirm(challenge), alice, 409);
  assert.equal(identity(), undefined);
});

test('only one concurrent confirmation wins per challenge or account, including case variants', async (t) => {
  const { year, main, act, identity } = setup(t);
  const { challenge } = await year();
  const statuses = (responses) => responses.map((r) => r.status).sort();
  const sameChallenge = await Promise.all([
    main(confirm(challenge)), main(confirm(challenge, bob.login), bob),
  ]);
  assert.deepEqual(statuses(sameChallenge), [200, 409]);
  assert.equal(identity().login, (await sameChallenge.find((r) => r.status === 200).json()).login);
  await year(a, 'DELETE', 200, undefined, identity().login);
  const first = confirm((await year()).challenge);
  const second = confirm((await year(b)).challenge);
  const sameAccount = await Promise.all([
    main(first), main(second, account(alice.login.toUpperCase())),
  ]);
  assert.deepEqual(statuses(sameAccount), [200, 409]);
  assert.equal([identity(), identity(b)].filter(Boolean).length, 1);
  await act({ action: 'hide', login: alice.login });
  await act(first, alice, 409);
  await act(second, alice, 409);
});

test('anonymous, expired, malformed and non-GitHub sessions cannot mutate or read identity', async (t) => {
  const { year, act, main, identity } = setup(t);
  const { challenge } = await year();
  for (const user of [
    null, account('bad/login'), { ...alice, provider: 'other' },
    { ...alice, expiresAt: Date.now() - 1 }, { ...alice, expiresAt: 'invalid' },
    { ...alice, expiresAt: 999999999999 }, { ...alice, expiresAt: [Date.now() + 60000] },
  ]) {
    for (const data of [confirm(challenge), { action: 'status' }, { action: 'hide', login: alice.login }]) {
      await act(data, user, 401);
    }
  }
  assert.equal((await main(confirm(challenge), alice, { unavailable: true })).status, 503);
  assert.equal(identity().login, null);
  await act(confirm(challenge), { ...alice, expiresAt: new Date(Date.now() + 60000).toISOString() });
  await act({ action: 'hide', login: alice.login }, { ...alice, expiresAt: Math.floor(Date.now() / 1000) + 60 });
});

test('only credentialed JSON requests from the fixed origin are accepted, never a board bearer', async (t) => {
  const { year, main, act } = setup(t);
  const preflight = await main(undefined, null, {
    method: 'OPTIONS', headers: {
      'Access-Control-Request-Method': 'POST', 'Access-Control-Request-Headers': 'content-type',
    },
  });
  assert.equal(preflight.status, 204);
  assert.equal(preflight.headers.get('Access-Control-Allow-Methods'), 'POST');
  assert.equal(preflight.headers.get('Access-Control-Allow-Headers'), 'Content-Type');
  for (const [options, expected] of [
    [{ method: 'OPTIONS', headers: { 'Access-Control-Request-Headers': 'authorization' } }, 403],
    [{ method: 'OPTIONS', headers: { Origin: 'https://example.org' } }, 403],
    [{ method: 'GET' }, 405],
    [{ headers: { Origin: 'null' } }, 403],
    [{ headers: { Authorization: 'Bearer synthetic' } }, 400],
    [{ headers: { 'Content-Type': 'text/plain' } }, 415],
    [{ body: ' '.repeat(513) }, 413],
    [{ body: '{' }, 400],
  ]) {
    assert.equal((await main(undefined, null, options)).status, expected);
  }
  await act({ action: 'hide', login: bob.login }, alice, 409);
  await act({ action: 'hide' }, alice, 400);
  await act(confirm('missing'), alice, 400);
  await year(null, 'POST', 401);
  await year(a, 'GET', 405);
  await year(a, 'POST', 400, '{}');
});
