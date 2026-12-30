import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync, statSync } from 'node:fs';
import { blur, geometry, isOurs, still } from '../src/pilgrim/film-data.js';
import { creditsFor, dayOf, placeOf, places, placeStills } from '../src/pilgrim/places.js';
import { guideOf } from '../src/pilgrim/place-guide.js';
import { builtinImages, defaultContent, upgradeContent } from '../src/content-model.js';

const file = p => new URL('../public/' + p, import.meta.url), page = n => readFileSync(new URL('../src/pilgrim/' + n + '.jsx', import.meta.url), 'utf8');

test('tourism: every seeded destination has a photo on disk, small enough for a phone', () => {
  for (const d of defaultContent.destinations) {
    const p = placeOf(d); assert.ok(p, d.title); assert.equal(p.tag, d.summary, d.title); assert.ok(p.say.length > 20);
    assert.ok(existsSync(file(p.image)), p.image); assert.ok(statSync(file(p.image)).size < 520e3, p.image + ' is too heavy');
    const g = geometry(p.image); assert.ok(g && blur(p.image), p.image);
    if (g.cut) assert.ok(existsSync(file(p.image.replace('.webp', '-cut.webp'))), p.image + ' cut');
  }
});
test('tourism: every borrowed photo names its author and a licence that allows commercial use', () => {
  for (const p of [...places, ...creditsFor([])].filter(p => p.credit)) {
    assert.match(p.credit.lic, /^(CC0|CC BY(-SA)? \d\.\d|Public domain)/, p.title); assert.ok(p.credit.by && p.credit.title, p.title);
    assert.match(p.credit.page, /^https:\/\/commons\.wikimedia\.org\//); assert.match(p.credit.licUrl, /^https?:\/\//);
  }
  for (const d of defaultContent.destinations) {
    const shown = [placeOf(d).image, ...dayOf(d).filter(Boolean).map(x => x.image)], named = creditsFor([d]);
    assert.equal(named.length, shown.length, d.title + ': one credit for each photo');
    for (const c of named) { assert.match(c.lic, /^(CC0|CC BY(-SA)? \d\.\d|Public domain)/, c.title); assert.ok(c.by && c.title); assert.match(c.page, /^https:\/\/commons\.wikimedia\.org\//); assert.match(c.licUrl, /^https?:\/\//); }
    for (const src of shown) { assert.ok(existsSync(file(src)), src); assert.ok(statSync(file(src)).size < 520e3, src); }
  }
  for (const src of placeStills) assert.equal(isOurs(src), false, 'never labelled as a photo of our trips');
});
test('tourism: a renamed or new destination never inherits another place’s photo', () => {
  const [first] = defaultContent.destinations;
  assert.equal(placeOf({ ...first, title: 'دهب' }), undefined); assert.equal(placeOf({ ...first, title: ' ' + first.title + ' ' })?.title, first.title);
  assert.deepEqual(creditsFor([{ ...first, title: 'دهب' }]), []);
});
test('stock pictures can be saved from the panel', () => { for (const src of [...placeStills, still('drive')]) assert.ok(builtinImages.includes(src), src); });
test('services: every door leads to a section on the page, and limo stays its own list', () => {
  const code = page('Services'), doors = [...code.split('const doors = [')[1].split('\n];')[0].matchAll(/id: '(\w+)'/g)].map(m => m[1]);
  assert.deepEqual(doors, ['hotel', 'limo', 'flight', 'team']); for (const id of [...doors, 'start']) assert.ok(code.includes(`id="${id}"`), id);
  assert.match(code, /rowsOf\('services-limo', limoRow\)/, 'an older saved list cannot hide limo');
});
test('tourism: every seeded destination has a full day and enough places to see', () => {
  for (const d of defaultContent.destinations) { const g = guideOf(d); assert.ok(g, d.title); assert.equal(g.day.length, 3, d.title); assert.ok(g.see.length >= 5 && g.season && g.fit, d.title); assert.ok(g.see.join('، ').length < 300, 'fits one request detail'); }
  assert.equal(guideOf({ title: 'دهب' }), undefined);
});
test('services hero: the old text is upgraded, the management’s own text is kept', () => {
  const old = structuredClone(defaultContent); old.pageHeroes['الخدمات'].title = 'حجز الطيران والفنادق، وعروض مختارة'; old.pageHeroes['الخدمات'].lead = 'نص الإدارة';
  const hero = upgradeContent(old).pageHeroes['الخدمات'];
  assert.equal(hero.title, defaultContent.pageHeroes['الخدمات'].title); assert.equal(hero.lead, 'نص الإدارة');
});
