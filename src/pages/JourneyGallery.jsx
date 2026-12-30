import React, { useEffect, useRef, useState } from 'react';
import { T, R, pathOf, useMedia } from '../editable';
import { Icon } from '../ui';
import Memories from '../journeys/Memories';
import '../journey-gallery.css';

/* صفحة «من رحلاتنا» نفسها في src/journeys، وهنا عارض الصور بملء الشاشة */
export function Viewer({ photos, index, setIndex }) {
  const dialog = useRef(null), touch = useRef(null);
  const photo = photos[index];
  const media = useMedia(photo.src, { p: pathOf(photo, 'src') });
  const move = n => setIndex(i => (i + n + photos.length) % photos.length);
  // تكبير الصورة: ضغطتين (أو زر «تكبير») وبعدين حرّك الماوس أو صباعك عشان تشوف التفاصيل
  const [zoom, setZoom] = useState(false), [origin, setOrigin] = useState('50% 50%'), tap = useRef(0);
  useEffect(() => { setZoom(false); setOrigin('50% 50%'); }, [index]);
  const spot = e => { const r = e.currentTarget.getBoundingClientRect(); return Math.min(100, Math.max(0, (e.clientX - r.left) / r.width * 100)) + '% ' + Math.min(100, Math.max(0, (e.clientY - r.top) / r.height * 100)) + '%'; };
  const flip = e => { setOrigin(spot(e)); setZoom(z => !z); };
  const up = e => { if (e.pointerType === 'mouse') return; const t = Date.now(); if (t - tap.current < 320) { tap.current = 0; flip(e); } else tap.current = t; };
  useEffect(() => { const d = dialog.current; if (d && !d.open) d.showModal(); }, []);
  useEffect(() => {
    const k = e => { if (e.key === 'ArrowLeft') move(1); if (e.key === 'ArrowRight') move(-1); };
    addEventListener('keydown', k); return () => removeEventListener('keydown', k);
  }, [photos.length]);
  const start = e => { touch.current = e.touches[0].clientX; };
  const end = e => { if (touch.current == null || zoom) { touch.current = null; return; } const dx = e.changedTouches[0].clientX - touch.current; touch.current = null; if (Math.abs(dx) > 50) move(dx > 0 ? 1 : -1); };
  return (
    <dialog ref={dialog} className="pv" onClose={() => setIndex(null)} onClick={e => { if (e.target === dialog.current) dialog.current.close(); }} aria-label={photo.title}>
      <button type="button" className="pv-x" onClick={() => dialog.current.close()} aria-label="إغلاق"><Icon name="close" size={22} /></button>
      <button type="button" className="pv-zoom" aria-pressed={zoom} onClick={() => { setOrigin('50% 50%'); setZoom(z => !z); }}><Icon name={zoom ? 'minus' : 'plus'} size={18} /> {zoom ? <T>تصغير</T> : <T>تكبير</T>}</button>
      <figure onTouchStart={start} onTouchEnd={end}>
        <div className={'pv-stage' + (zoom ? ' zoom' : '')} onDoubleClick={flip} onPointerUp={up} onPointerMove={e => { if (zoom) setOrigin(spot(e)); }} style={{ '--o': origin }}>
          <img key={media.src} src={media.src} alt={photo.title} draggable="false" />
        </div>
        <figcaption><span><R o={photo} f="title" /></span><small dir="ltr">{index + 1} / {photos.length}</small></figcaption>
      </figure>
      {photos.length > 1 && <>
        <button type="button" className="pv-nav prev" onClick={() => move(-1)} aria-label="الصورة السابقة"><Icon name="arrow" size={22} className="flip" /></button>
        <button type="button" className="pv-nav next" onClick={() => move(1)} aria-label="الصورة التالية"><Icon name="arrow" size={22} /></button>
      </>}
    </dialog>
  );
}

export default Memories;
