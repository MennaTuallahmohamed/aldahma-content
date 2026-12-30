import test from 'node:test';
import assert from 'node:assert/strict';
import { factsOf, matches, datesIn, blank, plain } from '../src/journeys/model.js';
import { freshContent } from '../src/content-model.js';
import { validateContent } from '../server/validation.mjs';

const c = freshContent(), films = c.films.map(v => [v, factsOf(v, c.journeys)]), found = f => films.filter(x => matches(x[1], { ...blank, ...f })).map(x => x[0].id.replace('real-film-', ''));

test('films are sorted by the linked journey, then by their own title', () => {
  assert.deepEqual(found({ type: 'ziyarat' }), ['uhud']);
  assert.equal(found({ type: 'umrah' }).length, 5);
  assert.deepEqual(found({ type: 'hajj' }), [], 'no hajj film is claimed when none is published');
  assert.equal(factsOf({ title: 'لقطات من رحلاتنا', src: 'x.mp4' }).type, '');
});
test('dates come from the title or the panel and a year is never guessed', () => {
  assert.deepEqual(found({ when: 'm11' }), ['makkah-nov']);
  assert.equal(factsOf(films.find(x => x[0].id === 'real-film-september')[0]).when, '27 سبتمبر');
  assert.deepEqual(datesIn(films.map(x => x[1])).map(x => x[0]), ['m9', 'm11', 'm12']);
  assert.equal(factsOf({ title: 'عمرة', src: 'a', date: '2026-03-05' }).when, '5 مارس 2026');
});
test('search forgives hamza, taa marbuta and Arabic digits', () => {
  assert.deepEqual(found({ q: 'جبل احد' }), ['uhud']);
  assert.deepEqual(found({ q: '23 نوفمبر' }), ['makkah-nov']);
  assert.equal(plain('العُمرة ٢'), 'العمره 2');
  assert.deepEqual(found({ q: 'كلمة غير موجودة' }), []);
});
test('the panel can set a type and a date, and older rows stay untouched', () => {
  const x = freshContent(); x.films[0].category = 'hajj'; x.films[0].date = '2026-05-27'; x.gallery[0].category = '';
  const v = validateContent(x);
  assert.equal(v.films[0].category, 'hajj'); assert.equal(v.films[0].date, '2026-05-27');
  assert.ok(!('category' in v.gallery[0])); assert.deepEqual(Object.keys(v.films[1]).sort(), ['id', 'poster', 'src', 'title']);
  x.films[0].category = 'cruise'; assert.throws(() => validateContent(x));
});
