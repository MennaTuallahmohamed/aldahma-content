import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readdirSync } from 'node:fs';
import { clientReviews, blankClientReview } from '../src/client-reviews.js';
import { freshContent } from '../src/content-model.js';
import { validateContent } from '../server/validation.mjs';
import { album } from '../src/photo-album.js';

const root = new URL('../', import.meta.url);
const rows = clientReviews.map((r, i) => ({ id: 'd' + i, ...r }));

test('client reviews: real stars, real text and an original screenshot for each one', () => {
  assert.equal(rows.length, 22);
  const names = rows.map(r => r.name).filter(Boolean);
  assert.equal(new Set(names).size, names.length);
  for (const r of rows) {
    assert.ok(r.text.trim() && r.when, r.id);
    assert.ok(Number(r.stars) >= 1 && Number(r.stars) <= 5, r.id);
    for (const s of [r.shot, r.shot2].filter(Boolean)) assert.ok(existsSync(new URL('public/' + s, root)), s);
  }
});

test('raw Google screenshots (faces, other people) never sit in the public folder', () => {
  assert.deepEqual(readdirSync(new URL('public/real/google-reviews', root)).filter(f => !/^review-\d\d[ab]?\.webp$/.test(f)), []);
});

test('Mariam can add, edit and hide a review and the server keeps it', () => {
  const c = freshContent();
  c.lists = { ...c.lists, 'client-reviews': [{ ...rows[0], show: 'no' }, { ...rows[1], text: 'نص معدل' }, ...rows.slice(2), { id: 'review-new', ...blankClientReview() }] };
  const saved = validateContent(c).lists['client-reviews'];
  assert.equal(saved.length, 23);
  assert.equal(saved[0].show, 'no');
  assert.equal(saved[1].text, 'نص معدل');
  assert.equal(saved.at(-1).show, 'no', 'a new review starts hidden');
});

test('home album: four real photos from Makkah and four from Madinah', () => {
  const photos = freshContent().gallery;
  for (const place of ['makkah', 'madinah']) { const a = album(photos, place); assert.equal(a.length, 4, place); for (const p of a) assert.ok(existsSync(new URL('public/' + p.src, root)), p.src); }
});
