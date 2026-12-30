import React, { useState } from 'react';
import { flushSync } from 'react-dom';
import { T, R, Sec, Add, at, pathOf } from '../editable';
import { Thumb } from '../pages/Showpiece';
import { albumOf } from '../real-media';
import { calm } from '../guide/shared';
import { Viewer } from '../pages/JourneyGallery';

// نسبة عرض كل صورة أصلية لطولها: الصفوف بتترص من غير قص ومن غير ما الصفحة تتهز وهي بتحمّل
const ratios = { 'p1-01': .562, 'p1-02': .562, 'p1-04': .562, 'p1-05': .75, 'p1-07': .562, 'p1-08': .571, 'p1-09': .562, 'p1-10': .603, 'p2-01': 1.333, 'p2-02': 1.792, 'p2-03': 1.5, 'p3-01': .562, 'p4-01': 1.25, 'p4-02': 1.25, 'p4-08': .75, 'p4-09': .75 };
const known = p => { const m = /real-photo-(p\d-\d\d)$/.exec(p.id); return m && p.src === `real/${m[1]}.jpg` ? ratios[m[1]] || 1.778 : 0; };
const albums = [['', 'كل الصور'], ['makkah', 'مكة المكرمة'], ['madinah', 'المدينة المنورة'], ['groups', 'مع ضيوفنا'], ['other', 'صور أخرى']];
const FIRST = 14;

function Shot({ p, open }) {
  const [r, setR] = useState(() => known(p));
  return <li {...at(p)} style={{ '--r': r || 1.4, viewTransitionName: 'mg-' + p.id.replace(/[^\w-]/g, '') }}><button type="button" onClick={open} aria-label={'كبّر: ' + p.title}><Thumb src={p.src} p={pathOf(p, 'src')} alt={p.title} loading="lazy" decoding="async" onLoad={r ? undefined : e => setR(e.currentTarget.naturalWidth / e.currentTarget.naturalHeight || 1.4)} /><span><R o={p} f="title" /></span></button></li>;
}
export function Gallery({ photos, filtered }) {
  const [album, setAlbum] = useState(''), [all, setAll] = useState(false), [index, setIndex] = useState(null);
  const used = albums.filter(([k]) => !k || photos.some(p => albumOf(p.id) === k)), current = used.some(([k]) => k === album) ? album : '';
  const rows = photos.filter(p => !current || albumOf(p.id) === current), shown = all ? rows : rows.slice(0, FIRST);
  const pick = k => { const f = () => { setAlbum(k); setIndex(null); }; if (document.startViewTransition && !calm()) document.startViewTransition(() => flushSync(f)); else f(); };
  if (!photos.length && filtered) return null;
  return (
    <Sec k="journey-photos" className="mg" id="photos">
      <div className="wrap">
        <header><h2><T>صور من رحلاتنا</T></h2>{used.length > 2 && <div className="mg-albums" role="group" aria-label="ألبومات الصور">{used.map(([k, t]) => <button type="button" key={k} aria-pressed={current === k} className={current === k ? 'on' : ''} onClick={() => pick(k)}><T>{t}</T></button>)}</div>}</header>
        {rows.length ? <ul className="mg-rows">{shown.map((p, i) => <Shot key={p.id} p={p} open={() => setIndex(i)} />)}</ul> : <p className="mg-none"><T>لا توجد صور في هذا الألبوم بعد.</T></p>}
        {rows.length > shown.length && <button type="button" className="btn btn-line lg mg-all" onClick={() => setAll(true)}><T>اعرض كل الصور</T> ({rows.length})</button>}
        <Add to="gallery" label="صورة رحلة" />
        {index !== null && rows[index] && <Viewer photos={rows} index={index} setIndex={setIndex} />}
      </div>
    </Sec>
  );
}
