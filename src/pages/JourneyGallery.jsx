import React, { useEffect, useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import { content, editing } from '../content';
import { T, R, Pic, Sec, Add, list, at, pathOf, useMedia } from '../editable';
import { Icon } from '../ui';
import { TripMemories } from './Experience';
import { real, albumOf } from '../real-media';
import { testimonials } from '../testimonials';
import { MemoryWall, Thumb, PhotoRiver, VoicesStage } from './Showpiece';
import { Journeys, Reviews } from './JourneyHub';
import '../journey-gallery.css';

/* صفحة «من رحلاتنا»: الفيديوهات والصور وكلام ضيوفنا في مكان واحد هادئ */
const calm = () => editing || (typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches);
const go = id => document.getElementById(id)?.scrollIntoView({ behavior: calm() ? 'auto' : 'smooth', block: 'start' });
const ar = n => n.toLocaleString('ar-EG');

function MemHero({ films, photos }) {
  const bg = useMedia(real('p1-03.jpg'), { k: 'bg' });
  return (
    <Sec k="memories-hero" fixed className="mh">
      <div className="mh-frame">
        {bg.src && <img className="mh-bg" src={bg.src} alt="" fetchPriority="high" {...bg.attrs} />}
        <div className="mh-shade" />
      </div>
      <div className="wrap mh-in">
        <p className="mh-crumb"><a href="#/"><T>الرئيسية</T></a> / <T>من رحلاتنا</T></p>
        <p className="mh-kicker"><span aria-hidden="true">✦</span><T>من رحلاتنا</T><span aria-hidden="true">✦</span></p>
        <h1><T>ذكريات تبقى في القلب</T></h1>
        <p className="mh-lead"><T>لا نصف لك الرحلة، نريك إياها. لقطات صوّرتها مجموعاتنا في مكة والمدينة، وكلمات كتبها ضيوفنا بعد العودة.</T></p>
        <nav className="mh-nav" aria-label="أقسام الصفحة">
          {films > 0 && <button type="button" onClick={() => go('films')}><Icon name="play" size={16} fill /><b>{ar(films)}</b><T>فيديوهات</T></button>}
          {photos > 0 && <button type="button" onClick={() => go('photos')}><Icon name="image" size={16} /><b>{ar(photos)}</b><T>صورة</T></button>}
          {testimonials.length > 0 && <button type="button" onClick={() => go('reviews')}><Icon name="heart" size={16} fill /><b>{ar(testimonials.length)}</b><T>شهادة</T></button>}
        </nav>
      </div>
      <button type="button" className="mh-scroll" onClick={() => go('films')} aria-label="انزل للفيديوهات"><i /></button>
    </Sec>
  );
}

/* ---------- الصور: ألبومات + عرض بملء الشاشة ---------- */
const albums = [['all', 'كل الصور'], ['makkah', 'مكة المكرمة'], ['madinah', 'المدينة المنورة'], ['groups', 'مع ضيوفنا'], ['other', 'صور أخرى']];
function Viewer({ photos, index, setIndex }) {
  const dialog = useRef(null), touch = useRef(null);
  const photo = photos[index];
  const media = useMedia(photo.src, { p: pathOf(photo, 'src') });
  const move = n => setIndex(i => (i + n + photos.length) % photos.length);
  useEffect(() => { const d = dialog.current; if (d && !d.open) d.showModal(); }, []);
  useEffect(() => {
    const k = e => { if (e.key === 'ArrowLeft') move(1); if (e.key === 'ArrowRight') move(-1); };
    addEventListener('keydown', k); return () => removeEventListener('keydown', k);
  }, [photos.length]);
  const start = e => { touch.current = e.touches[0].clientX; };
  const end = e => { if (touch.current == null) return; const dx = e.changedTouches[0].clientX - touch.current; touch.current = null; if (Math.abs(dx) > 50) move(dx > 0 ? 1 : -1); };
  return (
    <dialog ref={dialog} className="pv" onClose={() => setIndex(null)} onClick={e => { if (e.target === dialog.current) dialog.current.close(); }} aria-label={photo.title}>
      <button type="button" className="pv-x" onClick={() => dialog.current.close()} aria-label="إغلاق"><Icon name="close" size={22} /></button>
      <figure onTouchStart={start} onTouchEnd={end}>
        <img key={media.src} src={media.src} alt={photo.title} />
        <figcaption><span><R o={photo} f="title" /></span><small dir="ltr">{index + 1} / {photos.length}</small></figcaption>
      </figure>
      {photos.length > 1 && <>
        <button type="button" className="pv-nav prev" onClick={() => move(-1)} aria-label="الصورة السابقة"><Icon name="arrow" size={22} className="flip" /></button>
        <button type="button" className="pv-nav next" onClick={() => move(1)} aria-label="الصورة التالية"><Icon name="arrow" size={22} /></button>
      </>}
    </dialog>
  );
}
function Photos({ rows }) {
  const [active, setActive] = useState('all'), [index, setIndex] = useState(null);
  const photos = rows.filter(x => active === 'all' || albumOf(x.id) === active);
  // تبديل الألبوم بحركة: كل صورة تنزلق إلى مكانها الجديد (لو المتصفح يدعم ذلك)
  const pick = key => { const f = () => { setActive(key); setIndex(null); }; if (document.startViewTransition && !calm()) document.startViewTransition(() => { flushSync(f); }); else f(); };
  const used = albums.filter(([key]) => key === 'all' || rows.some(x => albumOf(x.id) === key));
  return (
    <Sec k="journey-photos" className="sec mp" id="photos">
      <div className="wrap">
        <div className="mp-head">
          <div><p className="mp-kicker"><T>الصور</T></p><h2><T>صور من رحلاتنا</T></h2><p><T>اضغط على أي صورة لتراها بملء الشاشة وبدقتها الكاملة.</T></p></div>
          {used.length > 2 && <div className="mp-albums" role="group" aria-label="ألبومات الصور">
            {used.map(([key, label]) => <button type="button" key={key} className={active === key ? 'on' : ''} aria-pressed={active === key} onClick={() => pick(key)}><T>{label}</T></button>)}
          </div>}
        </div>
        <div className="mp-grid">
          {photos.map((p, i) => (
            <button type="button" className={'mp-item mp-s' + (i % 10)} key={p.id} {...at(p)} onClick={() => setIndex(i)} aria-label={'تكبير: ' + p.title} style={{ '--i': i % 12, viewTransitionName: 'mp-' + p.id.replace(/[^\w-]/g, '') }}>
              <Thumb src={p.src} p={pathOf(p, 'src')} alt={p.title} loading="lazy" decoding="async" />
              <span><R o={p} f="title" /></span>
              <i className="mp-zoom" aria-hidden="true"><Icon name="plus" size={18} /></i>
            </button>
          ))}
        </div>
        {!photos.length && <p className="mp-empty"><T>لا توجد صور في هذا الألبوم بعد.</T></p>}
        <Add to="gallery" label="صورة رحلة" />
        {index !== null && photos[index] && <Viewer photos={photos} index={index} setIndex={setIndex} />}
      </div>
    </Sec>
  );
}

export default function JourneyGallery() {
  const photos = list('gallery', content.gallery.filter(x => !x.id.startsWith('review-art-')));
  const [reviewFor, setReviewFor] = useState(() => new URLSearchParams(location.hash.split('?')[1] || '').get('for') || '');
  return (
    <div className="memories-page">
      <MemoryWall films={content.films.length} photos={photos.length} reviews={testimonials.length} go={go} />
      <Journeys onReview={id => setReviewFor(id)} />
      <div id="films"><TripMemories /></div>
      <PhotoRiver k="memories-river" line="ذكريات لا تُنسى" top={['p4-12','p1-03','p4-06','p2-02','p4-09','p1-05','p4-03','p1-10','p4-04','p2-01','p4-13','p1-08']} bottom={['p1-01','p4-10','p3-02','p4-08','p1-02','p4-05','p2-03','p4-11','p1-09','p4-07','p1-06','p4-01']} />
      <Photos rows={photos} />
      <VoicesStage quotes={testimonials} />
      <Reviews journeyId={reviewFor} setJourneyId={setReviewFor} />
    </div>
  );
}
