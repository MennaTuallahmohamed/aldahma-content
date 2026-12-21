import test from 'node:test';
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { trashRemoved, sweepMedia } from '../server/media-sweep.mjs';
import { freshContent, upgradeContent } from '../src/content-model.js';
import { validateContent } from '../server/validation.mjs';
import { getPath, setPath, insertAfter, removeItem, moveItem } from '../src/paths.js';
import { createHistory, record, undo, redo, applyEdit, hideEdit, usageOf, replaceMedia, diffContent } from '../src/admin/draft-core.js';
import { lists, newItem, newBlock } from '../src/admin/templates.js';
import { adjust, dragCrop, fitCrop, suggest, NEUTRAL } from '../src/admin/image-ops.js';
import { blanks, checks } from '../src/admin/checks.js';

test('old content gains empty edit fields and keeps its own data', () => {
  const old = freshContent(); for (const k of ['textOverrides', 'imageOverrides', 'focus', 'hiddenSections', 'lists', 'blocks']) delete old[k];
  old.home.title = 'محفوظ'; const v = validateContent(old);
  assert.equal(v.home.title, 'محفوظ'); assert.deepEqual(v.textOverrides, {}); assert.deepEqual(v.blocks, []);
});
test('page edits round-trip through validation', () => {
  const c = freshContent();
  c.textOverrides['t|umrah-1:abc'] = 'نص <b>عادي</b>'; c.imageOverrides['i|home-4:x1'] = 'images/beach.jpg'; c.imageOverrides['i|home-4:x2'] = '';
  c.focus['p|pageHeroes.النقل والانتقالات.image'] = '20% 80%'; c.hiddenSections['umrah-2@umrah'] = true;
  c.lists['umrah-places'] = [{ id: 'd0', t: 'مكان', d: '', img: 'images/beach.jpg', chips: ['أ'] }];
  c.blocks = ['split', 'text', 'images', 'cta'].map(t => newBlock(t, 'end@home'));
  const v = validateContent(c);
  for (const k of ['textOverrides', 'imageOverrides', 'focus', 'hiddenSections', 'lists', 'blocks']) assert.deepEqual(v[k], c[k]);
});
test('unsafe or unknown edits are rejected', () => {
  const bad = fn => { const c = freshContent(); fn(c); assert.throws(() => validateContent(c)); };
  bad(c => { c.textOverrides = JSON.parse('{"__proto__":"x"}'); });
  bad(c => { c.imageOverrides['i|a:b'] = 'https://evil.example/x.jpg'; });
  bad(c => { c.imageOverrides['i|a:b'] = 'javascript:alert(1)'; });
  bad(c => { c.focus['i|a:b'] = 'url(x)'; });
  bad(c => { c.blocks = [{ ...newBlock('text', 'end@home'), type: 'html' }]; });
  bad(c => { c.blocks = [{ ...newBlock('cta', 'end@home'), link: 'https://evil.example' }]; });
  bad(c => { c.lists.a = [{ id: 'x', img: '../secret.jpg' }]; });
  bad(c => { c.lists.a = [{ id: 'x', onClick: { a: 1 } }]; });
});
test('paths change one place and never mutate the input', () => {
  const c = freshContent(), copy = structuredClone(c), n = setPath(c, 'packages#package-1.list.0', 'جديد');
  assert.equal(getPath(n, 'packages#package-1.list.0'), 'جديد'); assert.deepEqual(c, copy); assert.equal(n.packages[0], c.packages[0]);
  assert.equal(insertAfter(c, 'faqs', 'faq-0', { id: 'n' }).faqs[1].id, 'n'); assert.equal(insertAfter(c, 'faqs', null, { id: 'n' }).faqs.at(-1).id, 'n');
  assert.equal(removeItem(c, 'faqs', 'faq-0').faqs.length, c.faqs.length - 1); assert.equal(moveItem(c, 'home.slides', 'slide-0', 1).home.slides[1].id, 'slide-0');
  assert.deepEqual(moveItem(c, 'faqs', 'faq-0', -1).faqs, c.faqs);
});
test('undo keeps 50 steps, groups typing and redoes', () => {
  let h = createHistory(0); for (let i = 1; i <= 70; i++) h = record(h, i);
  assert.equal(h.past.length, 50); h = undo(h); assert.equal(h.now, 69); h = redo(h); assert.equal(h.now, 70); assert.equal(redo(h), h);
  let t = createHistory(''); t = record(t, 'a', 'x', 0); t = record(t, 'ab', 'x', 500); assert.equal(undo(t).now, ''); 
});
test('edits: here-only, restoring the original, hiding, code lists', () => {
  const c = freshContent();
  const one = applyEdit(c, 'i|umrah-3:h.bg', 'images/beach.jpg', { original: 'images/sea.jpg' });
  assert.deepEqual(one.imageOverrides, { 'i|umrah-3:h.bg': 'images/beach.jpg' }); assert.deepEqual(one.assetOverrides, {});
  assert.deepEqual(applyEdit(one, 'i|umrah-3:h.bg', 'images/sea.jpg', { original: 'images/sea.jpg' }).imageOverrides, {});
  assert.equal(hideEdit(c, 'p|home.title').home.title, c.home.title); validateContent(hideEdit(c, 'p|home.title'));
  assert.equal(applyEdit(hideEdit(c, 'p|home.title'), 'p|home.title', 'رجع').textOverrides['p|home.title'], undefined);
  const rows = [{ id: 'd0', t: 'أ' }, { id: 'd1', t: 'ب' }], l = applyEdit(c, 'p|lists.umrah-places#d1.t', 'ج', { rows });
  assert.deepEqual(l.lists['umrah-places'], [{ id: 'd0', t: 'أ' }, { id: 'd1', t: 'ج' }]);
  assert.equal(applyEdit(c, 'p|home.stats#stat-0.n', '20').home.stats[0].n, 20);
});
test('every new item and block is valid as created', () => {
  for (const l of lists) { if (l === 'home.stats') continue; const c = insertAfter(freshContent(), l, null, newItem(l)); assert.doesNotThrow(() => validateContent(c), l); }
  assert.doesNotThrow(() => validateContent({ ...freshContent(), blocks: ['split', 'text', 'images', 'cta'].map(t => newBlock(t, 'home-1@home')) }));
});
test('usage, replacement and change list', () => {
  const c = freshContent(), src = '/uploads/11111111-1111-1111-1111-111111111111.jpg';
  const d = { ...c, imageOverrides: { 'i|a:b': src }, trips: [{ ...newItem('trips'), image: src }], blocks: [{ ...newBlock('split', 'end@home'), image: src }] };
  assert.equal(usageOf(d, src).length, 3); assert.equal(usageOf(replaceMedia(d, src, 'images/sea.jpg'), src).length, 0);
  assert.deepEqual(diffContent(c, c), []); const types = diffContent(c, removeItem(d, 'faqs', 'faq-0')).map(x => x.area + ':' + x.type);
  for (const x of ['trips:add', 'blocks:add', 'faqs:delete', 'imageOverrides:edit']) assert.ok(types.includes(x), x);
});
test('removed files are deleted only when nothing needs them', () => {
  const m = { src: '/uploads/a.jpg' }, s = { draft: {}, published: { x: m.src }, scheduled: null, history: [] }, day = 86400000;
  trashRemoved(s, [m], [], 0); assert.deepEqual(sweepMedia(s, day / 2), []); assert.deepEqual(sweepMedia(s, 2 * day), []);
  s.published = {}; s.history = [{ snapshot: { y: m.src } }]; assert.deepEqual(sweepMedia(s, 2 * day), []);
  s.history = []; assert.deepEqual(sweepMedia(s, 2 * day), [m.src]); assert.deepEqual(s.trash, {});
  trashRemoved(s, [m], [], 0); trashRemoved(s, [], [m], 1); assert.deepEqual(s.trash, {});
});
test('autosave: one activity entry, conflict refused, hidden block private, raw file needs a session', async t => {
  const dir = await fs.mkdtemp(path.join(os.tmpdir(), 'dahma-studio-')), port = 43791, base = 'http://127.0.0.1:' + port + '/api';
  const server = spawn(process.execPath, ['server/index.mjs'], { env: { ...process.env, DAHMA_DATA_DIR: dir, API_PORT: String(port), DAHMA_ADMIN_EMAIL: 'c@example.com', DAHMA_ADMIN_PASSWORD: 'TestOnly12345678', DAHMA_SECURE_COOKIE: '0', DAHMA_PUBLIC_ORIGIN: '' }, stdio: 'ignore' });
  t.after(async () => { server.kill(); await fs.rm(dir, { recursive: true, force: true }); });
  for (let i = 0; i < 50; i++) { try { await fetch(base + '/health'); break; } catch { await new Promise(r => setTimeout(r, 100)); } }
  const login = await fetch(base + '/login', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ email: 'c@example.com', password: 'TestOnly12345678' }) });
  const cookie = login.headers.get('set-cookie').split(';')[0];
  const put = (body, m = 'PUT') => fetch(base + '/admin/content' + (m === 'PUT' ? '?auto=1' : ''), { method: m, headers: { cookie, 'content-type': 'application/json' }, body: JSON.stringify(body) });
  const content = freshContent(); let data;
  for (let i = 0; i < 3; i++) { content.textOverrides['t|home-1:a'] = 'نص ' + i; const r = await put({ revision: i, content }); assert.equal(r.status, 200); data = await r.json(); }
  assert.equal(data.activity.length, 1); assert.equal(data.trash, undefined); assert.equal((await put({ revision: 0, content })).status, 409);
  const live = async () => (await (await fetch(base + '/content')).json()).content;
  assert.deepEqual((await live()).textOverrides, {});
  content.blocks = [newBlock('text', 'end@home'), { ...newBlock('text', 'end@home'), enabled: false }];
  assert.equal((await put({ revision: 3, content }, 'POST')).status, 200);
  const after = await live(); assert.equal(after.textOverrides['t|home-1:a'], 'نص 2'); assert.equal(after.blocks.length, 1);
  const up = await (await fetch(base + '/admin/upload?name=a.jpg', { method: 'POST', headers: { cookie, 'content-type': 'image/jpeg' }, body: await fs.readFile('public/images/kaaba-arch.jpg') })).json();
  assert.equal((await fetch(base + '/admin/media/raw?src=' + up.src)).status, 401);
  assert.equal((await fetch(base + '/admin/media/raw?src=' + up.src, { headers: { cookie } })).headers.get('content-type'), 'image/jpeg');
  assert.equal((await fetch(base + '/admin/media/raw?src=/uploads/../account.json', { headers: { cookie } })).status, 404);
});

test('saving and reloading is not a change', () => { const c = freshContent(); assert.deepEqual(diffContent(c, validateContent(c)), []); assert.deepEqual(diffContent(validateContent(c), c), []); });
test('checks: missing image, ended offer, template text, blank fields', () => {
  const c = { ...freshContent(), madinah: [], trips: [{ ...newItem('trips'), title: 'شعبان', enabled: true, image: '', startDate: '2026-01-01' }], offers: [{ ...newItem('offers'), title: 'عرض', enabled: true, image: 'images/sea.jpg', endDate: '2026-02-08' }] };
  const on = d => checks(c, d).map(n => n.text).join(' | ');
  assert.match(on('2026-02-01'), /«شعبان» من غير صورة/); assert.match(on('2026-02-01'), /ميعاد سفر «شعبان» عدّى/); assert.match(on('2026-02-01'), /فاضله 7 يوم/); assert.match(on('2026-02-08'), /آخر يوم/); assert.match(on('2026-02-09'), /انتهى/); assert.match(on('2026-02-01'), /نص تجريبي/);
  assert.deepEqual(checks({ ...freshContent(), madinah: [] }, '2026-02-01'), []); assert.deepEqual(blanks(freshContent()), []);
  assert.equal(blanks({ ...c, trips: [{ ...c.trips[0], title: ' ' }] })[0].tab, 'trips');
});
test('image tools stay inside the picture', () => {
  const px = () => new Uint8ClampedArray([100, 120, 140, 255, 30, 30, 30, 200]); assert.deepEqual(adjust(px(), NEUTRAL), px());
  const lit = adjust(px(), { ...NEUTRAL, light: 20 }); assert.ok(lit[0] > 100 && lit[3] === 255 && lit[7] === 200); const bw = adjust(px(), { ...NEUTRAL, color: -100 }); assert.ok(Math.abs(bw[0] - bw[2]) <= 1);
  const s = suggest(new Uint8ClampedArray(4000).fill(60)); assert.ok(s.light > 0 && s.light <= 22 && s.contrast <= 25);
  const f = fitCrop(2000, 1000, 1); assert.deepEqual([f.w, f.h, f.x], [.5, 1, .25]);
  for (const h of ['move', 'tl', 'tr', 'bl', 'br']) for (const [x, y] of [[9, 9], [-9, -9], [.1, -.2]]) for (const r of [0, 1, 2]) { const c = dragCrop({ x: .2, y: .2, w: .4, h: .4 }, h, x, y, r); assert.ok(c.x >= -1e-9 && c.y >= -1e-9 && c.x + c.w <= 1 + 1e-9 && c.y + c.h <= 1 + 1e-9 && c.w > 0 && c.h > 0, h + JSON.stringify(c)); if (r && h !== 'move') assert.ok(Math.abs(c.w / c.h - r) < 1e-6); }
});
