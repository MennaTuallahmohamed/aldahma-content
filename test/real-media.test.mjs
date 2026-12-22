import test from 'node:test';
import assert from 'node:assert/strict';
import {existsSync} from 'node:fs';
import {freshContent,upgradeContent,isMediaPath} from '../src/content-model.js';
import {tripFilms,tripPhotos} from '../src/real-media.js';
import {reviewArtwork} from '../src/review-artwork.js';
import {validateContent} from '../server/validation.mjs';
test('original trip media and approved review artwork exist and pass validation',()=>{
  assert.equal(tripFilms.length,7);
  assert.equal(reviewArtwork.length,13);
  for(const x of [...tripPhotos,...reviewArtwork]) {assert.ok(isMediaPath(x.src,'image'));assert.ok(existsSync(new URL('../public/'+x.src,import.meta.url)))}
  for(const x of tripFilms){assert.ok(isMediaPath(x.src,'video'));assert.ok(existsSync(new URL('../public/'+x.src,import.meta.url)));assert.ok(existsSync(new URL('../public/'+x.poster,import.meta.url)))}
  for(const kind of ['umrah','hajj','madinah'])assert.ok(existsSync(new URL('../public/real/'+kind+'-recitation.mp3',import.meta.url)));
  assert.doesNotThrow(()=>validateContent(freshContent()));
});
test('old published and draft content upgrades once, preserves creator data, and respects future deletion',()=>{
  const old=freshContent();delete old.realMediaEdition;
  old.home.title='مريم';old.gallery=[{id:'custom-photo',src:'images/kaaba-night.jpg',title:'صورة مريم'},{id:'photo-1',src:'images/kaaba-arch.jpg',title:'الكعبة المشرفة من نافذة المحراب'}];
  old.textOverrides={'p|gallery#photo-1.title':'كلام مريم'};
  old.films=[{id:'custom-video',src:'videos/sea.mp4',poster:'images/sea.jpg',title:'فيديو مريم'}];
  old.madinah=old.madinah.filter(x=>x.id!=='madinah-dates');
  old.assetOverrides={'images/kaaba-arch.jpg':'images/kaaba-night.jpg'};
  old.home.sections.reverse();
  const upgraded=upgradeContent(old);
  assert.equal(upgraded.home.title,'مريم');assert.deepEqual(upgraded.assetOverrides,old.assetOverrides);
  assert.ok(upgraded.gallery.some(x=>x.id==='custom-photo'));assert.ok(upgraded.gallery.some(x=>x.id==='photo-1'));assert.ok(upgraded.films.some(x=>x.id==='custom-video'));
  assert.ok(upgraded.madinah.some(x=>x.id==='madinah-dates'));assert.equal(upgraded.home.sections[0].key,'hadith');assert.equal(upgraded.home.sections[1].key,'facts');
  assert.doesNotThrow(()=>validateContent(upgraded));upgraded.gallery=upgraded.gallery.filter(x=>x.id!==tripPhotos[0].id);
  assert.ok(!upgradeContent(upgraded).gallery.some(x=>x.id===tripPhotos[0].id));
});
