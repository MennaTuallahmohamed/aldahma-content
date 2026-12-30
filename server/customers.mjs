// حسابات العملاء. منفصلة تمامًا عن حساب مريم والإدارة:
// كوكي مختلف (dahma_customer)، ولا يفتح أي مسار من /api/admin.
// السحابة: Supabase Authentication الحقيقي من السيرفر (المفتاح لا يصل للمتصفح أبدًا).
// المحلي: حسابات scrypt في storage/customers.json للتجربة على الجهاز.
import { randomBytes, randomUUID, scryptSync, timingSafeEqual, createHash } from 'node:crypto';
import { isCloud, gotrue } from './cloud.mjs';
import { readRecord, writeRecord, serverless } from './store.mjs';

const DAY = 86400000;
const secure = serverless || process.env.DAHMA_SECURE_COOKIE === '1';
const sha = v => createHash('sha256').update(v).digest('hex');
const fail = (status, message) => Object.assign(new Error(message), { status });
const localSessions = new Map();
const tokenChars = /^[-\w.]{8,4096}$/;

function bake(name, value, maxAge) { return `${name}=${value}; Path=/api; HttpOnly; SameSite=Strict; Max-Age=${maxAge}${secure ? '; Secure' : ''}`; }
function addCookies(res, list) { const old = res.getHeader('set-cookie'); res.setHeader('set-cookie', [...(old ? [].concat(old) : []), ...list]); }
function readCookie(req, name) { const v = new RegExp('(?:^|;\\s*)' + name + '=([^;]+)').exec(req.headers.cookie || '')?.[1]; return v && tokenChars.test(v) ? v : null; }
const clearCookies = res => addCookies(res, [bake('dahma_customer', '', 0), bake('dahma_customer_r', '', 0)]);

// ---------- التحقق من المدخلات ----------
const text = (v, max, label, required = false) => { if (v == null) v = ''; if (typeof v !== 'string' || v.length > max) throw fail(400, label); v = v.trim(); if (required && !v) throw fail(400, label); return v; };
export const cleanEmail = v => { const e = text(v, 160, 'أدخل بريدًا إلكترونيًا صحيحًا.', true).toLowerCase(); if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(e)) throw fail(400, 'أدخل بريدًا إلكترونيًا صحيحًا.'); return e; };
export const cleanPassword = v => { if (typeof v !== 'string' || v.length < 8 || v.length > 200) throw fail(400, 'كلمة المرور 8 أحرف على الأقل.'); return v; };
export const cleanName = v => text(v, 80, 'أدخل الاسم بشكل صحيح.', true);
export const cleanPhone = v => { const p = text(v, 35, 'أدخل رقم هاتف صحيح.'); if (p && (!/^[+0-9 ()-]{7,35}$/.test(p) || p.replace(/\D/g, '').length < 7)) throw fail(400, 'أدخل رقم هاتف صحيح.'); return p; };
export const cleanFavorites = v => { if (!Array.isArray(v) || v.length > 100) throw fail(400, 'قائمة المفضلة غير صالحة.'); return [...new Set(v.filter(x => typeof x === 'string' && /^[a-z0-9-]{1,20}:[-a-zA-Z0-9_]{1,80}$/.test(x)))]; };

// ---------- السحابة: Supabase Auth ----------
const fromSupabase = u => ({ id: u.id, email: u.email, name: u.user_metadata?.name || '', phone: u.user_metadata?.phone || '', favorites: Array.isArray(u.user_metadata?.favorites) ? u.user_metadata.favorites : [], createdAt: u.created_at, confirmed: !!(u.email_confirmed_at || u.confirmed_at), pendingEmail: u.new_email || '' });
function authError(r) {
  const code = r.data?.error_code || r.data?.code || r.data?.error || '', msg = String(r.data?.msg || r.data?.error_description || r.data?.message || '');
  if (/email_not_confirmed/i.test(code) || /not confirmed/i.test(msg)) return fail(403, 'لم يتم تأكيد البريد بعد. افتح رسالة التأكيد التي أرسلناها لبريدك.');
  if (/invalid_grant|invalid_credentials/i.test(code) || /invalid login/i.test(msg)) return fail(401, 'البريد الإلكتروني أو كلمة المرور غير صحيحة.');
  if (/user_already_exists|email_exists/i.test(code) || /already registered/i.test(msg)) return fail(409, 'هذا البريد مسجل بالفعل. سجّل الدخول أو استعد كلمة المرور.');
  if (/weak_password/i.test(code) || /password/i.test(msg) && r.status === 422) return fail(400, 'كلمة المرور ضعيفة. استخدم 8 أحرف على الأقل مع أرقام وحروف.');
  if (/same_password/i.test(code)) return fail(400, 'كلمة المرور الجديدة مطابقة للقديمة.');
  if (r.status === 429 || /over_.*rate_limit/i.test(code)) return fail(429, 'محاولات كثيرة. حاول مرة أخرى بعد قليل.');
  if (/signup_disabled/i.test(code)) return fail(503, 'التسجيل غير متاح حاليًا.');
  return fail(r.status >= 500 ? 502 : 400, 'تعذّر إتمام الطلب الآن. حاول مرة أخرى.');
}
function keepSession(res, s) { addCookies(res, [bake('dahma_customer', s.access_token, 30 * 86400), bake('dahma_customer_r', s.refresh_token, 30 * 86400)]); }

// ---------- المحلي ----------
const readLocal = async () => { const v = await readRecord('customers', null); return { users: v?.users || [], resets: (v?.resets || []).filter(x => x.expires > Date.now()) }; };
const hashPassword = (password, salt = randomBytes(16).toString('hex')) => ({ salt, hash: scryptSync(password, salt, 64).toString('hex') });
const samePassword = (u, password) => { const a = Buffer.from(u.hash, 'hex'), b = scryptSync(password, u.salt, 64); return a.length === b.length && timingSafeEqual(a, b); };
const fromLocal = u => ({ id: u.id, email: u.email, name: u.name, phone: u.phone, favorites: u.favorites || [], createdAt: u.createdAt, confirmed: true, pendingEmail: '' });
function localLogin(res, u) { const t = randomBytes(32).toString('hex'); localSessions.set(sha(t), { id: u.id, expires: Date.now() + 30 * DAY }); addCookies(res, [bake('dahma_customer', t, 30 * 86400)]); }

// يرجّع العميل المسجل أو null. ممكن يجدد الجلسة (بيكتب كوكي جديد) لو انتهت صلاحية التوكن القصير.
export async function currentCustomer(req, res) {
  const access = readCookie(req, 'dahma_customer');
  if (!access) return null;
  if (!isCloud) {
    const s = localSessions.get(sha(access));
    if (!s || s.expires < Date.now()) { localSessions.delete(sha(access)); return null; }
    const u = (await readLocal()).users.find(x => x.id === s.id);
    return u ? { ...fromLocal(u), _token: access } : null;
  }
  let r = await gotrue('/user', { method: 'GET', bearer: access });
  if (r.ok) return { ...fromSupabase(r.data), _token: access };
  const refresh = readCookie(req, 'dahma_customer_r');
  if (r.status === 401 || r.status === 403) {
    if (!refresh) { clearCookies(res); return null; }
    const t = await gotrue('/token', { query: '?grant_type=refresh_token', body: { refresh_token: refresh } });
    if (!t.ok || !t.data.access_token) { clearCookies(res); return null; }
    keepSession(res, t.data);
    return { ...fromSupabase(t.data.user), _token: t.data.access_token };
  }
  throw fail(502, 'تعذّر التحقق من الحساب الآن.');
}
const publicUser = u => { if (!u) return null; const { _token, ...rest } = u; return rest; };

// رابط الرجوع من رسائل Supabase (تأكيد البريد، استعادة كلمة المرور)
function siteOrigin(req) {
  const fixed = process.env.DAHMA_PUBLIC_ORIGIN || process.env.RENDER_EXTERNAL_URL;
  if (fixed) return new URL(fixed).origin;
  const host = String(req.headers.host || ''); if (!/^[a-z0-9.:-]{1,200}$/i.test(host)) throw fail(400, 'طلب غير صالح');
  return (secure ? 'https://' : 'http://') + host;
}

/* المسارات: /api/account/* — ctx فيه: json, readJson, limit(req,kind,n,seconds) */
export async function handleAccount(req, res, p, m, ctx) {
  const { json, readJson, limit, locked } = ctx;
  const need = async () => { const u = await currentCustomer(req, res); if (!u) throw fail(401, 'سجّل الدخول أولًا.'); return u; };

  if (p === '/api/account/me' && m === 'GET') return json(res, 200, { user: publicUser(await currentCustomer(req, res)), cloud: isCloud });

  if (p === '/api/account/register' && m === 'POST') {
    if (!await limit(req, 'acct-register', 5, 3600)) throw fail(429, 'محاولات كثيرة. حاول لاحقًا.');
    const d = await readJson(req);
    if (d.website) throw fail(400, 'تعذّر التسجيل.');
    if (d.consent !== true) throw fail(400, 'يرجى الموافقة على استخدام البيانات لإدارة حسابك.');
    const email = cleanEmail(d.email), password = cleanPassword(d.password), name = cleanName(d.name), phone = cleanPhone(d.phone);
    if (isCloud) {
      const r = await gotrue('/signup', { query: '?redirect_to=' + encodeURIComponent(siteOrigin(req) + '/'), body: { email, password, data: { name, phone, favorites: [] } } });
      if (!r.ok) throw authError(r);
      if (r.data.access_token) { keepSession(res, r.data); return json(res, 201, { user: publicUser(fromSupabase(r.data.user)), confirm: false }); }
      return json(res, 201, { user: null, confirm: true });
    }
    return await locked(async () => {
      const db = await readLocal();
      if (db.users.some(x => x.email === email)) throw fail(409, 'هذا البريد مسجل بالفعل. سجّل الدخول أو استعد كلمة المرور.');
      if (db.users.length >= 20000) throw fail(503, 'التسجيل غير متاح حاليًا.');
      const u = { id: randomUUID(), email, name, phone, favorites: [], createdAt: new Date().toISOString(), ...hashPassword(password) };
      db.users.push(u); await writeRecord('customers', db); localLogin(res, u);
      return json(res, 201, { user: fromLocal(u), confirm: false });
    });
  }

  if (p === '/api/account/login' && m === 'POST') {
    if (!await limit(req, 'acct-login', 10, 900)) throw fail(429, 'محاولات كثيرة. حاول مرة أخرى بعد 15 دقيقة.');
    const d = await readJson(req), email = cleanEmail(d.email);
    if (typeof d.password !== 'string' || !d.password || d.password.length > 200) throw fail(401, 'البريد الإلكتروني أو كلمة المرور غير صحيحة.');
    if (isCloud) {
      const r = await gotrue('/token', { query: '?grant_type=password', body: { email, password: d.password } });
      if (!r.ok) throw authError(r);
      keepSession(res, r.data); return json(res, 200, { user: publicUser(fromSupabase(r.data.user)) });
    }
    const u = (await readLocal()).users.find(x => x.email === email);
    if (!u || !samePassword(u, d.password)) throw fail(401, 'البريد الإلكتروني أو كلمة المرور غير صحيحة.');
    localLogin(res, u); return json(res, 200, { user: fromLocal(u) });
  }

  if (p === '/api/account/logout' && m === 'POST') {
    const t = readCookie(req, 'dahma_customer');
    if (t) { if (isCloud) await gotrue('/logout', { bearer: t }).catch(() => {}); else localSessions.delete(sha(t)); }
    clearCookies(res); return json(res, 200, { ok: true });
  }

  if (p === '/api/account/recover' && m === 'POST') {
    if (!await limit(req, 'acct-recover', 4, 900)) throw fail(429, 'محاولات كثيرة. حاول مرة أخرى بعد 15 دقيقة.');
    const email = cleanEmail((await readJson(req)).email);
    if (isCloud) { const r = await gotrue('/recover', { query: '?redirect_to=' + encodeURIComponent(siteOrigin(req) + '/'), body: { email } }); if (!r.ok && r.status === 429) throw authError(r); }
    else await locked(async () => {
      const db = await readLocal(), u = db.users.find(x => x.email === email); if (!u) return;
      const t = randomBytes(24).toString('hex'); db.resets.push({ hash: sha(t), id: u.id, expires: Date.now() + 3600000 }); await writeRecord('customers', db);
      console.log('[local] رابط استعادة كلمة المرور لـ ' + email + ': ' + siteOrigin(req) + '/#/account?reset=1&local=' + t);
    });
    // نفس الرد دايمًا عشان محدش يعرف إذا كان البريد مسجل ولا لا
    return json(res, 200, { ok: true });
  }

  if (p === '/api/account/reset' && m === 'POST') {
    if (!await limit(req, 'acct-reset', 8, 900)) throw fail(429, 'محاولات كثيرة. حاول لاحقًا.');
    const d = await readJson(req), password = cleanPassword(d.password), t = typeof d.token === 'string' && tokenChars.test(d.token) ? d.token : '';
    if (!t) throw fail(400, 'رابط الاستعادة غير صالح أو انتهت صلاحيته. اطلب رابطًا جديدًا.');
    if (isCloud) {
      const r = await gotrue('/user', { method: 'PUT', bearer: t, body: { password } });
      if (!r.ok) throw r.status === 401 || r.status === 403 ? fail(400, 'رابط الاستعادة غير صالح أو انتهت صلاحيته. اطلب رابطًا جديدًا.') : authError(r);
      await gotrue('/logout', { bearer: t, query: '?scope=others' }).catch(() => {});
      return json(res, 200, { ok: true });
    }
    return await locked(async () => {
      const db = await readLocal(), row = db.resets.find(x => x.hash === sha(t)), u = row && db.users.find(x => x.id === row.id);
      if (!u) throw fail(400, 'رابط الاستعادة غير صالح أو انتهت صلاحيته. اطلب رابطًا جديدًا.');
      Object.assign(u, hashPassword(password)); db.resets = db.resets.filter(x => x.id !== u.id);
      for (const [k, v] of localSessions) if (v.id === u.id) localSessions.delete(k);
      await writeRecord('customers', db); return json(res, 200, { ok: true });
    });
  }

  if (p === '/api/account/profile' && m === 'PUT') {
    const u = await need(), d = await readJson(req);
    const name = cleanName(d.name), phone = cleanPhone(d.phone), email = d.email ? cleanEmail(d.email) : u.email;
    const password = d.password ? cleanPassword(d.password) : null;
    if ((password || email !== u.email) && !isCloud) {
      // تغيير البريد أو كلمة المرور يحتاج كلمة المرور الحالية
      const db = await readLocal(), row = db.users.find(x => x.id === u.id);
      if (typeof d.current !== 'string' || !samePassword(row, d.current)) throw fail(401, 'كلمة المرور الحالية غير صحيحة.');
    }
    if (isCloud) {
      if (password || email !== u.email) {
        if (!await limit(req, 'acct-login', 10, 900)) throw fail(429, 'محاولات كثيرة. حاول مرة أخرى بعد 15 دقيقة.');
        const check = await gotrue('/token', { query: '?grant_type=password', body: { email: u.email, password: typeof d.current === 'string' ? d.current : '' } });
        if (!check.ok) throw fail(401, 'كلمة المرور الحالية غير صحيحة.');
        keepSession(res, check.data); u._token = check.data.access_token;
      }
      const body = { data: { name, phone } };
      if (password) body.password = password;
      if (email !== u.email) body.email = email;
      const r = await gotrue('/user', { method: 'PUT', bearer: u._token, body });
      if (!r.ok) throw authError(r);
      return json(res, 200, { user: publicUser(fromSupabase(r.data)), emailPending: email !== u.email });
    }
    return await locked(async () => {
      const db = await readLocal(), row = db.users.find(x => x.id === u.id);
      if (email !== row.email && db.users.some(x => x.email === email)) throw fail(409, 'هذا البريد مستخدم في حساب آخر.');
      Object.assign(row, { name, phone, email }, password ? hashPassword(password) : {});
      await writeRecord('customers', db); return json(res, 200, { user: fromLocal(row), emailPending: false });
    });
  }

  if (p === '/api/account/favorites' && m === 'PUT') {
    const u = await need(), favorites = cleanFavorites((await readJson(req)).favorites);
    if (isCloud) { const r = await gotrue('/user', { method: 'PUT', bearer: u._token, body: { data: { favorites } } }); if (!r.ok) throw authError(r); return json(res, 200, { user: publicUser(fromSupabase(r.data)) }); }
    return await locked(async () => { const db = await readLocal(), row = db.users.find(x => x.id === u.id); row.favorites = favorites; await writeRecord('customers', db); return json(res, 200, { user: fromLocal(row) }); });
  }

  // طلباتي وتقييماتي: كل عميل يشوف اللي باسمه هو بس (customerId من الجلسة، مش من المتصفح)
  if (p === '/api/account/requests' && m === 'GET') {
    const u = await need();
    const items = (await ctx.readInquiries()).filter(x => x.customerId === u.id).slice(0, 100)
      .map(x => ({ id: x.id, ref: x.ref || '', category: x.category, people: x.people, details: x.details || {}, reference: x.reference || '', referenceTitle: x.referenceTitle || '', source: x.source || '', channel: x.channel || '', status: x.status, createdAt: x.createdAt, updatedAt: x.updatedAt || null, whatsappOpenedAt: x.whatsappOpenedAt || null }));
    const reviews = (await ctx.readReviews()).filter(x => x.customerId === u.id).slice(0, 50)
      .map(x => ({ id: x.id, tripTitle: x.tripTitle, rating: x.rating, comment: x.comment, status: x.status, createdAt: x.createdAt }));
    return json(res, 200, { items, reviews });
  }
  throw fail(404, 'المسار غير موجود');
}

export function cleanupCustomers() { const now = Date.now(); for (const [k, v] of localSessions) if (v.expires < now) localSessions.delete(k); }
