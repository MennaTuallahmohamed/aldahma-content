import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync, statSync } from 'node:fs';
import { defaultContent } from '../src/content-model.js';
import { hajjDays, hajjEnds, hajjRoad, haramainRows, journeyStills, madinahDay, rawdahSteps, sheikhSteps, walkRows } from '../src/pilgrim/journey-data.js';
import { validateContent } from '../server/validation.mjs';

const file = p => new URL('../public/' + p, import.meta.url), page = n => readFileSync(new URL('../src/pilgrim/' + n + '.jsx', import.meta.url), 'utf8');
const seeded = rows => rows.map((r, i) => ({ id: 'd' + i, ...r }));
test('journeys: every photo exists and is light enough for a phone', () => {
  for (const src of journeyStills) { assert.ok(existsSync(file(src)), src); assert.ok(statSync(file(src)).size < 720e3, src + ' is too heavy'); }
});
test('journeys: the panel can save every journey list with its own photos', () => {
  const lists = { 'umrah-walk': seeded(walkRows), 'hajj-journey': seeded(hajjDays), 'hajj-ends': seeded(hajjEnds), 'hajj-road': seeded(hajjRoad), 'umrah-haramain': seeded(haramainRows.umrah), 'hajj-haramain': seeded(haramainRows.hajj), 'madinah-day': seeded(madinahDay), 'madinah-rawdah': seeded(rawdahSteps), 'umrah-sheikh-steps': seeded(sheikhSteps.umrah), 'hajj-sheikh-steps': seeded(sheikhSteps.hajj) };
  const saved = validateContent({ ...structuredClone(defaultContent), lists }).lists;
  for (const k of Object.keys(lists)) assert.deepEqual(saved[k], lists[k], k);
});
test('hajj: the days stay in order and end with the farewell tawaf', () => {
  assert.deepEqual(hajjDays.map(d => d.t), ['يوم التروية', 'المبيت بمنى', 'الوقوف بعرفة', 'مزدلفة', 'رمي الجمرات', 'طواف الإفاضة', 'أيام التشريق', 'طواف الوداع']);
});
test('hajj: every general photo names its author, and only our own photos are marked as ours', () => {
  const code = page('HajjDays'), named = [...code.matchAll(/ cc\('/g)].length, general = hajjDays.map(d => d.img).filter(s => s.startsWith('images/hajj/'));
  assert.equal(named, new Set(general).size); assert.match(code.split('const ours = new Set(')[1].split(';')[0], /ihram.*p4-06.*walk\/arch/); assert.doesNotMatch(code.split('const ours = new Set(')[1].split(';')[0], /pic\(/);
});
test('the question blocks stay off the main pages', () => { for (const n of ['Umrah', 'Hajj', 'Madinah', 'Tourism', 'Services']) assert.doesNotMatch(page(n), /<Faq|<Trust/, n); });
test('sheikhs and the Haramain train are open sections in both Umrah and Hajj', () => {
  for (const k of ['Umrah', 'Hajj']) { const c = page(k), kind = k.toLowerCase(); assert.ok(c.includes(`<Sheikhs kind="${kind}" />`), k); assert.ok(c.includes(`<Haramain kind="${kind}" />`), k); }
  assert.match(page('Sheikhs'), /بعد تأكيدها/, 'no sheikh is promised for a season before the company confirms');
});
test('hajj: every move says how we travel and what the sheikh, the mutawwif and the supervisor do', () => { assert.equal(hajjRoad.length, 8); for (const r of hajjRoad) for (const f of ['when', 't', 'd', 'go', 'sh', 'mt', 'mu', 'img']) assert.ok(r[f], r.t + ' ' + f); });
test('services: nothing plays or moves before the visitor asks', () => { assert.doesNotMatch(page('Services'), /onPointerEnter|setInterval|autoPlay|<video/); assert.match(page('Live'), /\[stopped, setStopped\] = useState\(true\)/); });
