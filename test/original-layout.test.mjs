import test from 'node:test';
import assert from 'node:assert/strict';
import {freshContent,upgradeContent,sectionOptions,seoRoutes,linkRoutes,homeLayout,homeHidden} from '../src/content-model.js';
import {validateContent} from '../server/validation.mjs';
import {tripPhotos,tripFilms,albumOf} from '../src/real-media.js';
import {nav} from '../src/data.js';

test('redesigned homepage: agreed order visible, moved sections hidden but kept', () => {
  const c = freshContent();
  assert.equal(c.home.sections.length, sectionOptions.length);
  assert.deepEqual(c.home.sections.filter(s => s.visible).map(s => s.key), homeLayout);
  for (const key of homeHidden) assert.equal(c.home.sections.find(s => s.key === key)?.visible, false, key);
  assert.equal(validateContent(c).redesignEdition, 1);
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
