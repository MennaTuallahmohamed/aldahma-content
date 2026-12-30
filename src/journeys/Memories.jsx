import React, { useEffect, useMemo, useState } from 'react';
import { content, editing } from '../content';
import { T, Sec, list } from '../editable';
import { journeyTypes } from '../content-model';
import { Icon } from '../ui';
import { Journeys, Reviews, publishedJourneys } from '../pages/JourneyHub';
import ClientReviews from '../ClientReviews';
import { calm } from '../guide/shared';
import { Cinema } from './Cinema';
import { Gallery } from './Gallery';
import { factsOf, matches, datesIn, blank, isBlank } from './model';
import './memories.css';

const chips = [['', 'الكل'], ['hajj', 'الحج'], ['umrah', 'العمرة'], ['ziyarat', 'زيارة المدينة']];
const typeLabel = k => chips.find(c => c[0] && c[0] === k)?.[1] || journeyTypes.find(t => t.key === k)?.label || '';
const go = id => document.getElementById(id)?.scrollIntoView({ behavior: calm() ? 'instant' : 'smooth', block: 'start' });

/* «من رحلاتنا»: الفيديو أول حاجة، وفلتر واحد بيمشي على الفيديوهات والرحلات والصور، وبعدها كلام الضيوف */
export default function Memories() {
  const query = new URLSearchParams(location.hash.split('?')[1] || ''), [f, setF] = useState(blank), [reviewFor, setReviewFor] = useState(() => query.get('for') || '');
  const [write, setWrite] = useState(() => !!query.get('for') || !!query.get('review') || ['reviews', 'write-review'].includes(query.get('to')));
  const films = useMemo(() => list('films', content.films).map(v => [v, factsOf(v, content.journeys || [])]), [content.films, content.journeys]);
  const photos = useMemo(() => list('gallery', content.gallery.filter(x => !x.id.startsWith('review-art-'))).map(p => [p, factsOf({ ...p, src: '' })]), [content.gallery]);
  const trips = publishedJourneys().map(j => [j, factsOf(j)]);
  const dates = datesIn([...films, ...trips].map(x => x[1])), on = !isBlank(f), seen = films.filter(x => matches(x[1], f)), pics = photos.filter(x => matches(x[1], f)).map(x => x[0]), some = trips.filter(x => matches(x[1], f)).length;
  const others = journeyTypes.filter(t => !chips.some(c => c[0] === t.key) && [...films, ...trips].some(x => x[1].type === t.key)).map(t => [t.key, t.label]);
  useEffect(() => { const to = { google: 'experiences', reviews: 'write-review' }[query.get('to')] || query.get('to'); if (to) { const t = setTimeout(() => go(to), 450); return () => clearTimeout(t); } }, []);
  const review = id => { setReviewFor(id || ''); setWrite(true); if (!id) setTimeout(() => go('write-review'), 60); };
  const approved = (content.customerReviews || []).length > 0;
  return (
    <div className="mem" dir="rtl">
      <Sec k="memories-hero" fixed className="mem-top">
        <div className="wrap">
          <h1><T>من رحلاتنا</T></h1>
          <form className="mem-find" role="search" onSubmit={e => e.preventDefault()}>
            <label className="mem-q"><Icon name="search" size={20} /><input type="search" value={f.q} maxLength={60} onChange={e => setF({ ...f, q: e.target.value })} placeholder="ابحث عن رحلة" aria-label="ابحث باسم الرحلة" enterKeyHint="search" /></label>
            {dates.length > 0 && <select value={f.when} onChange={e => setF({ ...f, when: e.target.value })} aria-label="موعد الرحلة"><option value="">كل المواعيد</option>{dates.map(([k, t]) => <option key={k} value={k}>{t}</option>)}</select>}
            <div className="mem-chips" role="group" aria-label="نوع الرحلة">{[...chips, ...others].map(([k, t]) => <button type="button" key={k} aria-pressed={f.type === k} className={f.type === k ? 'on' : ''} onClick={() => setF({ ...f, type: k })}><T>{t}</T></button>)}</div>
          </form>
        </div>
      </Sec>
      <Sec k="memories-home" className="mem-films">
        <p className="mem-found" role="status">{on && <span className="wrap">{seen.length} <T>فيديو</T>{trips.length > 0 && <>، {some} <T>رحلة</T></>}، {pics.length} <T>صورة</T> <button type="button" onClick={() => setF(blank)}><T>امسح الاختيارات</T></button></span>}</p>
        <Cinema films={seen} total={films.length} type={f.type} typeLabel={typeLabel} reset={() => setF(blank)} />
      </Sec>
      <Journeys onReview={review} match={on ? j => matches(factsOf(j), f) : () => true} />
      <Gallery photos={pics} filtered={on} />
      <ClientReviews variant="voice" />
      {write || approved || editing ? <Reviews journeyId={reviewFor} setJourneyId={setReviewFor} /> : <section className="mem-write" id="write-review"><div className="wrap"><div><h2><T>كنت معنا في رحلة؟</T></h2><p><T>اكتب رأيك كما عشته. نراجعه قبل النشر، ولا ننشر رقم هاتفك.</T></p></div><button type="button" className="btn btn-gold lg" onClick={() => review('')}><T>اكتب تقييمك</T></button></div></section>}
    </div>
  );
}
