import test from 'node:test';
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { randomUUID } from 'node:crypto';
import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { program, visible, bookable, lengthOf, filterPrograms, budgetSteps } from '../src/programs.js';
import { requestStatuses, statusOf, clientSteps } from '../src/request-status.js';
import { blank, restore, toRequest, peopleText, nightsText } from '../src/pilgrim/draft.js';
import { freshContent, upgradeContent } from '../src/content-model.js';
import { validateContent } from '../server/validation.mjs';
import { newItem } from '../src/admin/templates.js';

const trip = x => ({ ...newItem('trips'), title: 'عمرة', category: 'umrah', enabled: true, ...x });

test('programs: what a visitor sees, what can be booked, filters', () => {
  const today = '2027-01-10', a = program({ id: 'a', enabled: true, startDate: '2027-02-01', nightsMakkah: 5, nightsMadinah: 3, priceFrom: 41000, level: 'mid' }), b = program({ id: 'b', enabled: true, startDate: '2027-03-01', returnDate: '2027-03-13', priceFrom: 60000, level: 'premium', availability: 'full' }), c = program({ id: 'c', enabled: true });
  assert.equal(visible({ ...a, startDate: '2027-01-09' }, today), false); assert.equal(visible({ ...a, enabled: false }, today), false);
  assert.equal(bookable(a, today), true); assert.equal(visible(b, today), true); assert.equal(bookable(b, today), false);
  assert.deepEqual([a, b, c].map(lengthOf), [8, 12, 0]);
  const ids = f => filterPrograms([a, b, c], f).map(x => x.id).join('');
  assert.equal(ids({}), 'abc'); assert.equal(ids({ month: '2027-03' }), 'b'); assert.equal(ids({ level: 'mid' }), 'a'); assert.equal(ids({ length: 'long' }), 'b'); assert.equal(ids({ budget: 45000 }), 'a'); assert.equal(ids({ saved: ['trip:c'] }), 'c');
  assert.deepEqual(budgetSteps([a, b, c]), [45000, 60000]); assert.deepEqual(budgetSteps([a, c]), []);
});
test('program fields: old saved programs stay valid, bad values are refused', () => {
  const old = freshContent(); old.trips = [{ id: 'old', title: 'قديم', category: 'umrah', summary: 'وصف', details: '', price: '', duration: '', startDate: '', image: '', video: '', includes: [], enabled: true }];
  delete old.sheikhs; delete old.camps;
  const v = validateContent(upgradeContent(old)); assert.equal(v.trips[0].availability, 'open'); assert.deepEqual(v.trips[0].photos, []); assert.equal(v.sheikhs.length, 7); assert.deepEqual(v.camps, []);
  assert.ok(v.sheikhs.every(s => s.confirmed === false && s.summary === ''));
  for (const bad of [{ availability: 'maybe' }, { level: 'vip' }, { nightsMakkah: -1 }, { startDate: '2027-03-01', returnDate: '2027-02-01' }, { photos: ['javascript:1'] }]) { const c = freshContent(); c.trips = [trip(bad)]; assert.throws(() => validateContent(c), undefined, JSON.stringify(bad)); }
  const camp = freshContent(); camp.camps = [{ ...newItem('camps'), enabled: true }]; assert.throws(() => validateContent(camp));
});
test('statuses and trip designer', () => {
  assert.deepEqual(requestStatuses.filter(s => !s.legacy).map(s => s.label), ['طلب جديد', 'جارٍ التواصل', 'جارٍ مراجعة الطلب', 'انتظار تأكيد العميل', 'حجز مؤكد', 'ملغي']);
  assert.equal(clientSteps.length, 5); assert.equal(statusOf('closed').step, 0); assert.equal(statusOf('???').key, 'new');
  const d = restore('umrah', { adults: 3, kids: 1, makkah: 6, madinah: 0, level: 'hack', needs: ['elder', 'x'], city: 5 });
  assert.equal(d.level, 'mid'); assert.deepEqual(d.needs, ['elder']); assert.equal(d.city, ''); assert.deepEqual(restore('hajj', null), blank('hajj'));
  const r = toRequest('umrah', d); assert.equal(r.people, 4); assert.equal(r.program, 'عمرة من تصميم العميل، 6 ليالٍ'); assert.equal(peopleText(1, 2), 'بالغ واحد وطفلان'); assert.equal(nightsText(12), '12 ليلة'); assert.equal(r.details['بين مكة والمدينة'], ''); assert.ok(!('نوع النسك' in r.details)); assert.ok('نوع النسك' in toRequest('hajj', blank('hajj')).details);
  assert.ok(Object.keys(r.details).length <= 18);
});
test('a published program can be requested once, tracked, and followed to a confirmed booking', async t => {
  const dir = await fs.mkdtemp(path.join(os.tmpdir(), 'dahma-booking-')), port = 43793, base = 'http://127.0.0.1:' + port + '/api';
  const server = spawn(process.execPath, ['server/index.mjs'], { env: { ...process.env, DAHMA_DATA_DIR: dir, API_PORT: String(port), DAHMA_ADMIN_EMAIL: 'c@example.com', DAHMA_ADMIN_PASSWORD: 'TestOnly12345678', DAHMA_SECURE_COOKIE: '0', DAHMA_PUBLIC_ORIGIN: '' }, stdio: 'ignore' });
  t.after(async () => { server.kill(); await fs.rm(dir, { recursive: true, force: true }); });
  for (let i = 0; i < 50; i++) { try { await fetch(base + '/health'); break; } catch { await new Promise(r => setTimeout(r, 100)); } }
  const send = (p, body, method = 'POST', headers = {}) => fetch(base + p, { method, headers: { 'content-type': 'application/json', ...headers }, body: JSON.stringify(body) });
  const cookie = (await send('/login', { email: 'c@example.com', password: 'TestOnly12345678' })).headers.get('set-cookie').split(';')[0], as = { cookie };
  const content = freshContent(); content.trips = [trip({ id: 'open', startDate: '2099-01-01' }), trip({ id: 'full', availability: 'full' }), trip({ id: 'hidden', enabled: false })]; content.sheikhs[0].enabled = false;
  content.camps = [{ ...newItem('camps'), id: 'camp', image: 'images/namira.jpg', enabled: false }];
  assert.equal((await send('/admin/content', { revision: 0, content }, 'POST', as)).status, 200);
  const live = (await (await fetch(base + '/content')).json()).content;
  assert.deepEqual(live.trips.map(x => x.id), ['open', 'full']); assert.equal(live.sheikhs.length, 6); assert.deepEqual(live.camps, []);

  const key = randomUUID(), ask = x => ({ name: 'اختبار', phone: '01000000000', people: 3, category: 'umrah', source: 'umrah-program', consent: true, details: { 'المسافرون': '3 بالغ' }, reference: 'trip/open', channel: 'whatsapp', requestKey: key, ...x });
  const first = await send('/inquiries', ask()), one = await first.json(); assert.equal(first.status, 201); assert.match(one.ref, /^DAH-\d{4}$/);
  const again = await send('/inquiries', ask()), two = await again.json(); assert.equal(again.status, 200); assert.equal(two.ref, one.ref); assert.equal(two.repeated, true);
  assert.equal((await send('/inquiries', ask({ reference: 'trip/full', requestKey: randomUUID() }))).status, 400);
  assert.equal((await send('/inquiries', ask({ reference: 'trip/hidden', requestKey: randomUUID() }))).status, 400);

  const wrong = await send('/inquiries/track', { ref: one.ref, phone: '01111111111' }), none = await send('/inquiries/track', { ref: 'DAH-9999', phone: '01000000000' });
  assert.equal(wrong.status, 404); assert.equal(none.status, 404); assert.deepEqual(await wrong.json(), await none.json());
  const seen = await (await send('/inquiries/track', { ref: one.ref, phone: '+20 100 000 0000' })).json(); assert.equal(seen.status, 'new'); assert.ok(!('name' in seen) && !('phone' in seen));

  assert.equal((await fetch(base + '/admin/inquiries')).status, 401);
  const inbox = await (await fetch(base + '/admin/inquiries', { headers: as })).json(); assert.equal(inbox.items.length, 1);
  const row = inbox.items[0]; assert.equal(row.referenceTitle, 'عمرة'); assert.equal(row.channel, 'whatsapp'); assert.equal(row.whatsappOpenedAt, null); assert.ok(!('openKeyHash' in row) && !('requestKeyHash' in row));
  assert.equal((await send('/admin/inquiries', { id: row.id, status: 'nope' }, 'PATCH', as)).status, 400);
  const done = await (await send('/admin/inquiries', { id: row.id, status: 'confirmed' }, 'PATCH', as)).json(); assert.equal(done.item.status, 'confirmed'); assert.equal(done.item.log.length, 1);
  assert.equal((await (await send('/inquiries/track', { ref: one.ref, phone: '01000000000' })).json()).status, 'confirmed');
});
