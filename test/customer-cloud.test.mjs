import test from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import { freshContent } from '../src/content-model.js';

// حسابات العملاء في وضع Vercel + Supabase Auth (GoTrue) بمحاكاة كاملة للسحابة
test('customer accounts use Supabase Auth from the server only, refresh quietly, and see only their own requests', async t => {
  const initial = freshContent();
  const rows = new Map([['content', { payload: { draft: structuredClone(initial), published: structuredClone(initial), revision: 0, publishedRevision: 0, updatedAt: null, publishedAt: null }, version: 0 }]]);
  const users = new Map(), tokens = new Map(), refresh = new Map(); let n = 0;
  const original = globalThis.fetch;
  const env = { SUPABASE_URL: process.env.SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY: process.env.SUPABASE_SERVICE_ROLE_KEY, DAHMA_SERVERLESS: process.env.DAHMA_SERVERLESS };
  process.env.SUPABASE_URL = 'https://mock.supabase.co'; process.env.SUPABASE_SERVICE_ROLE_KEY = 'sb_secret_unit_test'; process.env.DAHMA_SERVERLESS = '1';
  const session = u => { const a = 'acc.' + (++n) + '.token', r = 'ref' + n + 'token'; tokens.set(a, u.id); refresh.set(r, u.id); return { access_token: a, refresh_token: r, expires_in: 3600, user: u }; };
  const view = u => ({ id: u.id, email: u.email, user_metadata: u.meta, created_at: '2026-12-27T00:00:00Z', email_confirmed_at: '2026-12-27T00:00:00Z' });
  globalThis.fetch = async (input, o = {}) => {
    const u = new URL(input); if (u.host !== 'mock.supabase.co') return original(input, o);
    const m = o.method || 'GET', q = k => u.searchParams.get(k)?.replace(/^eq\./, '');
    assert.equal(o.headers.apikey, 'sb_secret_unit_test');
    if (u.pathname.startsWith('/auth/v1/')) {
      const body = o.body ? JSON.parse(o.body) : {}, bearer = o.headers.Authorization?.replace('Bearer ', ''), who = bearer && users.get(tokens.get(bearer));
      const route = u.pathname.slice(9);
      if (route === 'signup') { if ([...users.values()].some(x => x.email === body.email)) return Response.json({ error_code: 'user_already_exists', msg: 'User already registered' }, { status: 422 }); const user = { id: 'user-' + (users.size + 1), email: body.email, password: body.password, meta: body.data }; users.set(user.id, user); return Response.json(session(view(user))); }
      if (route === 'token' && u.searchParams.get('grant_type') === 'password') { const user = [...users.values()].find(x => x.email === body.email && x.password === body.password); return user ? Response.json(session(view(user))) : Response.json({ error: 'invalid_grant', error_description: 'Invalid login credentials' }, { status: 400 }); }
      if (route === 'token' && u.searchParams.get('grant_type') === 'refresh_token') { const id = refresh.get(body.refresh_token); refresh.delete(body.refresh_token); return id ? Response.json(session(view(users.get(id)))) : Response.json({ error: 'invalid_grant' }, { status: 400 }); }
      if (route === 'user' && m === 'GET') return who ? Response.json(view(who)) : Response.json({ msg: 'invalid JWT' }, { status: 401 });
      if (route === 'user' && m === 'PUT') { if (!who) return Response.json({ msg: 'invalid JWT' }, { status: 401 }); if (body.password) who.password = body.password; if (body.data) who.meta = { ...who.meta, ...body.data }; return Response.json(view(who)); }
      if (route === 'logout') { tokens.delete(bearer); return new Response(null, { status: 204 }); }
      if (route === 'recover') { assert.match(u.searchParams.get('redirect_to'), /^https:\/\/127\.0\.0\.1:\d+\/$/); return Response.json({}); }
    }
    if (u.pathname === '/rest/v1/dahma_state') {
      const kind = q('kind');
      if (m === 'GET') { const row = rows.get(kind); return Response.json(row ? [structuredClone(row)] : []); }
      if (m === 'PATCH') { const row = rows.get(kind); if (!row || String(row.version) !== q('version')) return Response.json([]); row.payload = JSON.parse(o.body).payload; row.version++; return Response.json([{ version: row.version }]); }
      if (m === 'POST') { const d = JSON.parse(o.body), row = rows.get(d.kind); if (row && o.headers.Prefer.includes('ignore-duplicates')) return Response.json([]); const version = (row?.version ?? -1) + 1; rows.set(d.kind, { payload: d.payload, version }); return Response.json([{ version }]); }
    }
    if (u.pathname === '/rest/v1/rpc/dahma_take_limit') return Response.json(true);
    if (u.pathname === '/rest/v1/dahma_limits' || u.pathname === '/rest/v1/dahma_sessions') return Response.json([]);
    throw Error('Unexpected cloud call: ' + u.pathname + ' ' + m);
  };
  t.after(() => { globalThis.fetch = original; for (const [k, v] of Object.entries(env)) if (v === undefined) delete process.env[k]; else process.env[k] = v; });
  const { handleRequest } = await import('../server/index.mjs?customers');
  const server = http.createServer((req, res) => handleRequest(req, res));
  await new Promise(ok => server.listen(0, '127.0.0.1', ok)); t.after(() => server.close());
  const base = 'http://127.0.0.1:' + server.address().port;
  const call = (p, { method = 'GET', body, cookie } = {}) => original(base + '/api' + p, { method, headers: { ...(cookie ? { cookie } : {}), ...(body ? { 'content-type': 'application/json' } : {}) }, body: body ? JSON.stringify(body) : undefined });
  const jar = r => r.headers.getSetCookie().map(c => c.split(';')[0]).join('; ');

  const reg = await call('/account/register', { method: 'POST', body: { name: 'سارة', phone: '01011111111', email: 'sara@example.com', password: 'Customer-789', consent: true } });
  assert.equal(reg.status, 201);
  const cookies = reg.headers.getSetCookie();
  assert.ok(cookies.every(c => /HttpOnly/.test(c) && /SameSite=Strict/.test(c) && /Secure/.test(c) && /Path=\/api/.test(c)));
  const text = JSON.stringify(await reg.json());
  assert.ok(!text.includes('sb_secret') && !text.includes('acc.') && !text.includes('password'));
  let cookie = jar(reg);
  assert.equal((await call('/account/register', { method: 'POST', body: { name: 'x', email: 'sara@example.com', password: 'Customer-789', consent: true } })).status, 409);
  assert.equal((await call('/account/login', { method: 'POST', body: { email: 'sara@example.com', password: 'wrong-pass' } })).status, 401);

  const sent = await (await call('/inquiries', { method: 'POST', cookie, body: { name: 'سارة', phone: '01011111111', people: 1, category: 'hajj', source: 'hajj-designer', consent: true, website: '' } })).json();
  assert.equal(sent.ref, 'DAH-1001');
  assert.equal(rows.get('inquiries').payload[0].customerId, 'user-1');

  // التوكن القصير انتهى: السيرفر يجدد من refresh token ويكتب كوكي جديد بهدوء
  tokens.clear();
  const again = await call('/account/requests', { cookie });
  assert.equal(again.status, 200);
  assert.equal((await again.json()).items[0].ref, 'DAH-1001');
  assert.match(again.headers.getSetCookie().join(';'), /dahma_customer=acc\./);
  cookie = jar(again);

  // تغيير كلمة المرور يحتاج الحالية
  assert.equal((await call('/account/profile', { method: 'PUT', cookie, body: { name: 'سارة', phone: '', password: 'Newer-pass-1', current: 'bad' } })).status, 401);
  const prof = await call('/account/profile', { method: 'PUT', cookie, body: { name: 'سارة أحمد', phone: '', password: 'Newer-pass-1', current: 'Customer-789' } });
  assert.equal(prof.status, 200); assert.equal((await prof.json()).user.name, 'سارة أحمد');

  const regB = await call('/account/register', { method: 'POST', body: { name: 'ب', email: 'b@example.com', password: 'Customer-000', consent: true } });
  assert.equal((await (await call('/account/requests', { cookie: jar(regB) })).json()).items.length, 0);
  assert.equal((await call('/account/recover', { method: 'POST', body: { email: 'sara@example.com' } })).status, 200);
  assert.equal((await call('/account/logout', { method: 'POST', cookie: jar(regB) })).status, 200);
});
