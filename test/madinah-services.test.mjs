import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { filmStills, geometry, isOurs, still } from '../src/pilgrim/film-data.js';
import { defaultContent, upgradeContent } from '../src/content-model.js';

const file = p => new URL('../public/' + p, import.meta.url), page = n => readFileSync(new URL('../src/pilgrim/' + n + '.jsx', import.meta.url), 'utf8');

test('film: every still is on disk, with its opening when it has one', () => {
  for (const src of filmStills) { assert.ok(existsSync(file(src)), src); if (geometry(src).cut) assert.ok(existsSync(file(src.replace('.webp', '-cut.webp'))), src + ' cut'); }
});
test('Madinah: a visit inside Umrah and Hajj, never a booking of its own', () => {
  const code = page('Madinah'), planner = readFileSync(new URL('../src/pages/TripPlanner.jsx', import.meta.url), 'utf8'), forms = readFileSync(new URL('../src/ui.jsx', import.meta.url), 'utf8');
  assert.doesNotMatch(code, /RequestBox|kind: 'madinah'/); assert.match(code, /#\/umrah\?go=start/); assert.match(code, /#\/hajj\?go=start/);
  assert.doesNotMatch(planner.split('export const kinds')[1].split('\n')[0], /madinah/); assert.doesNotMatch(forms.split('const inquiryKinds')[1].split('\n')[0], /madinah/);
});
test('Madinah hero: the old booking text is upgraded, the management’s own text is kept', () => {
  const old = structuredClone(defaultContent), key = 'المدينة المنورة'; old.pageHeroes[key].cta = 'استفسر عن زيارتك'; old.pageHeroes[key].lead = 'نص الإدارة';
  const hero = upgradeContent(old).pageHeroes[key]; assert.equal(hero.cta, defaultContent.pageHeroes[key].cta); assert.equal(hero.lead, 'نص الإدارة');
});
test('«من رحلات الدهمة» is only written on photos of our own trips', () => {
  assert.ok(isOurs(still('visit')) && isOurs(still('uhud')));
  for (const k of ['wing', 'umbrella', 'room', 'kiswa']) assert.equal(isOurs(still(k)), false, k);
});
