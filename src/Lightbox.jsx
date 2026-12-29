import React, { useEffect, useRef } from 'react';
import { resolveMedia } from './content';
import { Icon } from './ui';

/* عارض صور وفيديو بملء الشاشة: أسهم، كيبورد، سحب على الموبايل، والفيديو مايشتغلش إلا لما الزائر يضغط تشغيل.
   items: [{src, title, video?, poster?}] */
export function Lightbox({ items, index, setIndex, label = 'عرض الصور' }) {
  const dialog = useRef(null), touch = useRef(null);
  const item = items[index];
  const move = n => setIndex(i => (i + n + items.length) % items.length);
  useEffect(() => { const d = dialog.current; if (d && !d.open) d.showModal(); }, []);
  useEffect(() => {
    // في الواجهة العربية السهم الشمال = التالي
    const k = e => { if (e.key === 'ArrowLeft') move(1); if (e.key === 'ArrowRight') move(-1); };
    addEventListener('keydown', k); return () => removeEventListener('keydown', k);
  }, [items.length]);
  if (!item) return null;
  const start = e => { touch.current = e.touches[0].clientX; };
  const end = e => { if (touch.current == null) return; const dx = e.changedTouches[0].clientX - touch.current; touch.current = null; if (Math.abs(dx) > 50) move(dx > 0 ? 1 : -1); };
  return (
    <dialog ref={dialog} className="lbx" aria-label={label} onClose={() => setIndex(null)} onClick={e => { if (e.target === dialog.current) dialog.current.close(); }}>
      <button type="button" className="lbx-x" onClick={() => dialog.current.close()} aria-label="إغلاق"><Icon name="close" size={22} /></button>
      <figure onTouchStart={start} onTouchEnd={end}>
        {item.video
          ? <video key={item.video} src={resolveMedia(item.video)} poster={item.poster ? resolveMedia(item.poster) : undefined} controls playsInline preload="metadata" />
          : <img key={item.src} src={resolveMedia(item.src)} alt={item.title || ''} />}
        <figcaption>{item.title && <span>{item.title}</span>}{items.length > 1 && <small dir="ltr">{index + 1} / {items.length}</small>}</figcaption>
      </figure>
      {items.length > 1 && <>
        <button type="button" className="lbx-nav prev" onClick={() => move(-1)} aria-label="السابق"><Icon name="arrow" size={22} className="flip" /></button>
        <button type="button" className="lbx-nav next" onClick={() => move(1)} aria-label="التالي"><Icon name="arrow" size={22} /></button>
      </>}
    </dialog>
  );
}
