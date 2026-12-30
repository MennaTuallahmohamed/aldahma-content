import React, { useState } from 'react';
import { content } from './content';
import { T, Sec, list, at, pathOf } from './editable';
import { Icon } from './ui';
import { Lightbox } from './Lightbox';
import { Thumb } from './pages/Showpiece';
import { album } from './photo-album.js';
import './photo-album.css';

/* «صور رحلاتنا» في الرئيسية: أربع صور حقيقية من مكة وأربعة من المدينة، وأي صورة بتكبر بضغطة.
   الصور من نفس معرض الموقع في لوحة مريم: اللي تضيفه أو تغيره أو تخفيه بيتغير هنا كمان. */
const places = [['makkah', 'مكة المكرمة'], ['madinah', 'المدينة المنورة']];
export default function PhotoAlbum({ k = 'home-photos' }) {
  const rows = list('gallery', content.gallery.filter(x => !x.id.startsWith('review-art-')));
  const [place, setPlace] = useState('makkah'), [index, setIndex] = useState(null);
  const tabs = places.filter(([p]) => album(rows, p).length > 0);
  if (!tabs.length) return null;
  const now = tabs.some(([p]) => p === place) ? place : tabs[0][0], photos = album(rows, now);
  const big = photos.map(p => ({ src: content.imageOverrides['p|' + pathOf(p, 'src')] || p.src, title: p.title }));
  return (
    <Sec k={k} className="pal" id="home-photos">
      <div className="pal-in">
        <header className="pal-head">
          <div><h2><T>صور رحلاتنا</T></h2><p><T>مع ضيوفنا في مكة والمدينة. اضغط على أي صورة لتكبيرها.</T></p></div>
          {tabs.length > 1 && <div className="pal-tabs" role="group" aria-label="اختر المدينة">{tabs.map(([p, t]) => <button key={p} type="button" aria-pressed={now === p} onClick={() => { setPlace(p); setIndex(null); }}><T>{t}</T></button>)}</div>}
        </header>
        <div className={'pal-grid n' + photos.length} key={now}>
          {photos.map((p, i) => (
            <button type="button" key={p.id} {...at(p)} onClick={() => setIndex(i)} aria-label={'تكبير الصورة: ' + p.title}>
              <Thumb src={p.src} show={i === 0 ? p.src : undefined} p={pathOf(p, 'src')} alt="" loading="lazy" decoding="async" />
              <i aria-hidden="true"><Icon name="plus" size={20} /></i>
            </button>
          ))}
        </div>
        <a className="pal-link" href="#/memories?to=photos"><T>كل صور رحلاتنا</T><Icon name="arrow" size={18} /></a>
      </div>
      {index !== null && big[index] && <Lightbox items={big} index={index} setIndex={setIndex} label="صور رحلاتنا" />}
    </Sec>
  );
}
