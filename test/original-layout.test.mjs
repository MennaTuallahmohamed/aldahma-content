import test from 'node:test';
import assert from 'node:assert/strict';
import {freshContent,upgradeContent,sectionOptions,seoRoutes,linkRoutes,fullHome} from '../src/content-model.js';
import {validateContent} from '../server/validation.mjs';
import {tripPhotos,tripFilms,albumOf} from '../src/real-media.js';
import {nav} from '../src/data.js';

test('full homepage shows every section, in the agreed order', () => {
  const c = freshContent();
  assert.equal(c.home.sections.length, sectionOptions.length);
  assert.ok(c.home.sections.every(s => s.visible));
  assert.deepEqual(c.home.sections.slice(0, fullHome.length).map(s => s.key), fullHome);
  assert.equal(validateContent(c).fullHomeEdition, 1);
});

test('memories page has a route, a nav link, every original photo and every trip film', () => {
  assert.ok(seoRoutes.some(([r]) => r === '/memories'));
  assert.ok(linkRoutes.includes('/memories'));
  assert.ok(nav.some(([, r]) => r === '/memories'));
  assert.equal(tripPhotos.length, 28);
  assert.equal(tripFilms.length, 7);
  assert.equal(albumOf('real-photo-p4-03'), 'groups');
  assert.equal(albumOf('real-photo-p2-02'), 'madinah');
  assert.equal(albumOf('real-photo-p1-01'), 'makkah');
});

test('old saved content gets every homepage section back once, keeps custom text, and later choices stick', () => {
  const old = freshContent();
  delete old.calmHomeEdition;
  delete old.fullHomeEdition;
  old.home.title = 'عنوان محفوظ';
  old.home.sections = old.home.sections.filter(s => !['about', 'memories'].includes(s.key)).map(s => ({ ...s, visible: true }));
  old.gallery = old.gallery.filter(x => x.id !== 'real-photo-p1-07');
  const next = upgradeContent(old);
  assert.equal(next.home.title, 'عنوان محفوظ');
  assert.ok(next.home.sections.every(s => s.visible));
  assert.equal(next.home.sections.length, sectionOptions.length);
  assert.ok(next.gallery.some(x => x.id === 'real-photo-p1-07'));
  const saved = validateContent(next);
  saved.home.sections.find(s => s.key === 'packages').visible = false;
  assert.equal(upgradeContent(saved).home.sections.find(s => s.key === 'packages').visible, false);
});
