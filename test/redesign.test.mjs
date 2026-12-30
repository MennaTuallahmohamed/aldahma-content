import test from 'node:test';
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { freshContent, upgradeContent, homeLayout } from '../src/content-model.js';
import { validateContent } from '../server/validation.mjs';
import { hiddenRoute, routeAvailable } from '../src/features.js';
import { navMenu, brand } from '../src/data.js';

test('redesign migration runs once, keeps custom content and later choices', () => {
  const old = freshContent();
  delete old.redesignEdition;
  old.home.title = 'عنوان مريم';
  old.home.sections = old.home.sections.map(s => ({ ...s, visible: true }));
  old.madinah = old.madinah.map(x => x.id === 'madinah-1' ? { ...x, summary: 'زيارة المسجد النبوي والصلاة فيه.' } : x.id === 'madinah-5' ? { ...x, summary: 'نص كتبته مريم' } : x);
  old.siteSettings.branches = old.siteSettings.branches.map(({ map, ...b }) => b);
  old.textOverrides = { 'p|x': 'تعديل محفوظ' };
  const next = upgradeContent(old);
  assert.equal(next.home.title, 'عنوان مريم');
  assert.deepEqual(next.home.sections.filter(s => s.visible).map(s => s.key), homeLayout);
  assert.match(next.madinah.find(x => x.id === 'madinah-1').summary, /ثاني الحرمين/);
  assert.equal(next.madinah.find(x => x.id === 'madinah-5').summary, 'نص كتبته مريم');
  assert.ok(next.siteSettings.branches.every(b => /^https:\/\/maps\.app\.goo\.gl\//.test(b.map)));
  assert.deepEqual(next.textOverrides, old.textOverrides);
  const saved = validateContent(next);
  saved.home.sections.find(s => s.key === 'films').visible = true;
  assert.equal(upgradeContent(saved).home.sections.find(s => s.key === 'films').visible, true);
});

test('trips page is hidden from routes and navigation, other pages stay', () => {
  assert.ok(hiddenRoute('/trips') && hiddenRoute('/trip/abc') && hiddenRoute('/offer/x'));
  assert.ok(routeAvailable('/umrah') && routeAvailable('#/services'));
  const links = JSON.stringify(navMenu);
  assert.ok(!links.includes('/trips'));
  for (const route of ['/umrah', '/hajj', '/madinah', '/tourism', '/services', '/memories', '/guide', '/about']) assert.ok(links.includes(route), route);
  assert.equal(brand.branches.length, 3);
});

test('journeys need a date to be shown; destinations validate', () => {
  const c = freshContent();
  assert.ok(c.journeys.length > 0 && c.journeys.every(j => !j.enabled));
  c.journeys[0].enabled = true; c.journeys[0].date = '';
  assert.throws(() => validateContent(c));
  c.journeys[0].date = '2025-12-10';
  assert.equal(validateContent(c).journeys[0].enabled, true);
  const d = freshContent(); d.destinations[0].budget = 'cheap';
  assert.throws(() => validateContent(d));
  const m = freshContent(); m.siteSettings.branches[0].map = 'https://evil.example.com/maps';
  assert.throws(() => validateContent(m));
});

test('requests get DAH refs, WhatsApp-open is recorded, accounts are separate and private, reviews wait for approval', async t => {
  const dir = await fs.mkdtemp(path.join(os.tmpdir(), 'dahma-redesign-'));
  const port = 43811, env = { ...process.env, DAHMA_DATA_DIR: dir, API_PORT: String(port), DAHMA_ADMIN_EMAIL: 'creator@example.com', DAHMA_ADMIN_PASSWORD: 'TestOnly12345678', DAHMA_SECURE_COOKIE: '0', DAHMA_PUBLIC_ORIGIN: '' };
  const server = spawn(process.execPath, ['server/index.mjs'], { env, stdio: 'ignore' });
  t.after(async () => { server.kill(); await fs.rm(dir, { recursive: true, force: true }); });
  const base = 'http://127.0.0.1:' + port;
  for (let i = 0; i < 60; i++) { try { if ((await fetch(base + '/api/session')).ok) break; } catch {} await new Promise(r => setTimeout(r, 100)); }
  const call = (url, { method = 'GET', body, cookie, type } = {}) => fetch(base + '/api' + url, { method, headers: { ...(cookie ? { cookie } : {}), ...(body !== undefined ? { 'content-type': type || 'application/json' } : {}) }, body: body === undefined ? undefined : type ? body : JSON.stringify(body) });
  const cookieOf = r => (r.headers.getSetCookie?.() || [r.headers.get('set-cookie')]).map(c => c.split(';')[0]).join('; ');

  // حساب عميل: تسجيل، جلسة، بيانات، مفضلة
  const weak = await call('/account/register', { method: 'POST', body: { name: 'أحمد', email: 'a@example.com', password: '123', consent: true } });
  assert.equal(weak.status, 400);
  const reg = await call('/account/register', { method: 'POST', body: { name: 'أحمد', phone: '01000000000', email: 'A@Example.com', password: 'Customer-123', consent: true } });
  assert.equal(reg.status, 201);
  const userA = cookieOf(reg);
  assert.match(userA, /dahma_customer=/);
  assert.equal((await call('/account/register', { method: 'POST', body: { name: 'x', email: 'a@example.com', password: 'Customer-123', consent: true } })).status, 409);
  const me = await (await call('/account/me', { cookie: userA })).json();
  assert.equal(me.user.email, 'a@example.com');
  assert.equal(me.user.hash, undefined); assert.equal(me.user.salt, undefined);
  // العميل لا يدخل لوحة الإدارة
  assert.equal((await call('/admin/inquiries', { cookie: userA })).status, 401);
  assert.equal((await call('/account/favorites', { method: 'PUT', cookie: userA, body: { favorites: ['journey:abc', '<script>'] } })).status, 200);
  assert.deepEqual((await (await call('/account/me', { cookie: userA })).json()).user.favorites, ['journey:abc']);

  // طلب برقم مرجعي، مرتبط بالعميل
  const send = (cookie, extra = {}) => call('/inquiries', { method: 'POST', cookie, body: { name: 'أحمد', phone: '01000000000', people: 2, category: 'umrah', message: '', source: 'umrah-designer', details: { 'ليالي مكة': '5' }, consent: true, website: '', ...extra } });
  const r1 = await send(userA); assert.equal(r1.status, 201);
  const k1 = await r1.json(); assert.equal(k1.ref, 'DAH-1001'); assert.match(k1.key, /^[a-f0-9]{36}$/);
  const r2 = await (await send('')).json(); assert.equal(r2.ref, 'DAH-1002');
  assert.equal((await send('', { details: { x: 'y'.repeat(400) } })).status, 400);
  // فتح واتساب يتسجل بالمفتاح الصحيح بس
  assert.equal((await call('/inquiries/opened', { method: 'POST', body: { id: k1.id, key: 'a'.repeat(36) } })).status, 404);
  assert.equal((await call('/inquiries/opened', { method: 'POST', body: { id: k1.id, key: k1.key } })).status, 200);
  const mine = await (await call('/account/requests', { cookie: userA })).json();
  assert.equal(mine.items.length, 1); assert.equal(mine.items[0].ref, 'DAH-1001'); assert.ok(mine.items[0].whatsappOpenedAt);
  assert.equal(mine.items[0].phone, undefined);

  // عميل تاني ما يشوفش طلبات الأول
  const regB = await call('/account/register', { method: 'POST', body: { name: 'منى', email: 'b@example.com', password: 'Customer-456', consent: true } });
  const userB = cookieOf(regB);
  assert.equal((await (await call('/account/requests', { cookie: userB })).json()).items.length, 0);
  assert.equal((await call('/account/requests')).status, 401);

  // الإدارة تشوف الرقم والحالة الجديدة
  const login = await call('/login', { method: 'POST', body: { email: 'creator@example.com', password: 'TestOnly12345678' } });
  const admin = cookieOf(login);
  const inbox = (await (await call('/admin/inquiries', { cookie: admin })).json()).items;
  const row = inbox.find(x => x.ref === 'DAH-1001');
  assert.ok(row.whatsappOpenedAt); assert.equal(row.openKeyHash, undefined); assert.equal(row.details['ليالي مكة'], '5');
  assert.equal((await call('/admin/inquiries', { method: 'PATCH', cookie: admin, body: { id: row.id, status: 'confirmed' } })).status, 200);

  // تقييم: لا يظهر قبل الاعتماد، والصورة لازم تكون صورة فعلًا
  assert.equal((await call('/reviews/photo', { method: 'POST', type: 'image/png', body: Buffer.from('not an image') })).status, 400);
  const png = Buffer.from('89504e470d0a1a0a0000000d49484452000000010000000108060000001f15c4890000000d4944415478da63f8ffff3f0005fe02fea7d6a4c50000000049454e44ae426082', 'hex');
  const ph = await call('/reviews/photo', { method: 'POST', type: 'image/png', body: png }); assert.equal(ph.status, 201);
  const { photo } = await ph.json();
  const rv = await call('/reviews', { method: 'POST', cookie: userA, body: { name: 'أحمد', phone: '01000000000', rating: 5, comment: 'رحلة منظمة جدًا والمشرفين محترمين', tripTitle: 'عمرة ديسمبر', category: 'umrah', photos: [photo], consent: true, website: '' } });
  assert.equal(rv.status, 201);
  const pub = async () => (await (await call('/content')).json()).content.customerReviews;
  assert.equal((await pub()).length, 0);
  const queue = (await (await call('/admin/reviews', { cookie: admin })).json()).items;
  assert.equal(queue[0].status, 'pending');
  assert.equal((await call('/admin/reviews/photo?name=' + photo, { cookie: admin })).status, 200);
  assert.equal((await call('/admin/reviews/photo?name=' + photo)).status, 401);
  assert.equal((await call('/admin/reviews', { method: 'PATCH', cookie: admin, body: { id: queue[0].id, status: 'approved' } })).status, 200);
  const shown = await pub();
  assert.equal(shown.length, 1); assert.equal(shown[0].phone, undefined); assert.equal(shown[0].email, undefined);
  assert.match(shown[0].photos[0], /^\/uploads\/[a-f0-9-]{36}\.png$/);
  assert.equal((await (await call('/account/requests', { cookie: userA })).json()).reviews[0].status, 'approved');
  await call('/admin/reviews', { method: 'PATCH', cookie: admin, body: { id: queue[0].id, status: 'hidden' } });
  assert.equal((await pub()).length, 0);

  // استعادة كلمة المرور: نفس الرد للبريد المسجل وغير المسجل
  assert.equal((await call('/account/recover', { method: 'POST', body: { email: 'nobody@example.com' } })).status, 200);
  assert.equal((await call('/account/reset', { method: 'POST', body: { token: 'x'.repeat(40), password: 'Another-123' } })).status, 400);
  const out = await call('/account/logout', { method: 'POST', cookie: userA });
  assert.equal(out.status, 200);
  assert.equal((await (await call('/account/me', { cookie: userA })).json()).user, null);
});

test('transform reorder runs once: trust first, keeps Mariam hidden sections hidden', () => {
  const old = freshContent();
  delete old.transformEdition;
  // ترتيب ديسمبر 27 القديم، ومريم مخبية «لماذا الدهمة» ومظهرة «الفيديوهات»
  const order = ['services', 'facts', 'about', 'stay', 'tools', 'why', 'hadith', 'films'];
  old.home.sections = [...order.map(key => ({ key, visible: key !== 'why' })), ...old.home.sections.filter(s => !order.includes(s.key)).map(s => ({ ...s, visible: false }))];
  const next = upgradeContent(old);
  const shown = next.home.sections.filter(s => s.visible).map(s => s.key);
  assert.deepEqual(shown, ['facts', 'services', 'about', 'tools', 'stay', 'hadith', 'films']);
  assert.equal(next.home.sections.find(s => s.key === 'why').visible, false);
  assert.ok(next.home.sections.some(s => s.key === 'servicesGrid' && !s.visible));
  // بعد الحفظ، اختيارات مريم تثبت ومفيش ترتيب تاني
  const saved = validateContent(next);
  assert.equal(saved.transformEdition, 1);
  saved.home.sections = [...saved.home.sections].reverse();
  assert.deepEqual(upgradeContent(saved).home.sections.map(s => s.key), saved.home.sections.map(s => s.key));
});
