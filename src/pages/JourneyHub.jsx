import React, { useEffect, useMemo, useRef, useState } from 'react';
import { content, editing, authorizedPreview } from '../content';
import { T, R, Pic, Sec, Add, list, at, pathOf, useMedia } from '../editable';
import { Icon } from '../ui';
import { journeyTypes } from '../content-model';
import { Lightbox } from '../Lightbox';
import { useFavorites } from '../account';
import '../journeys.css';

/* «من رحلاتنا»: رحلات حقيقية نفذتها الدهمة (يديرها فريق مريم من اللوحة: النوع والتاريخ والبرنامج والصور والفيديو)،
   وتقييمات العملاء اللي بتظهر بس بعد الاعتماد. */
const typeLabel = k => journeyTypes.find(x => x.key === k)?.label || '';
const monthNames = ['يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو', 'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'];
const fmt = s => s ? new Intl.DateTimeFormat('ar-EG', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' }).format(new Date(s + 'T00:00:00Z')) : '';
const hashParam = k => new URLSearchParams(location.hash.split('?')[1] || '').get(k);
const setHashParam = (k, v) => { const [path, qs] = location.hash.slice(1).split('?'); const p = new URLSearchParams(qs || ''); if (v) p.set(k, v); else p.delete(k); const s = p.toString(); history.replaceState(null, '', '#' + path + (s ? '?' + s : '')); };
const Stars = ({ n, size = 16 }) => <span className="jh-stars" role="img" aria-label={n + ' من 5'}>{[1, 2, 3, 4, 5].map(i => <Icon key={i} name="star" size={size} fill={i <= n} />)}</span>;

export const publishedJourneys = () => list('journeys', (content.journeys || []).filter(j => j.enabled && j.date || authorizedPreview && j.date)).sort((a, b) => b.date.localeCompare(a.date));

/* ---------- تفاصيل الرحلة ---------- */
function Detail({ j, onClose, onReview }) {
  const ref = useRef(null), [shot, setShot] = useState(null);
  const fav = useFavorites(), key = 'journey:' + j.id, saved = fav.has(key);
  const cover = useMedia(j.image, { p: pathOf(j, 'image') });
  const reviews = (content.customerReviews || []).filter(r => r.journeyId === j.id);
  const photos = (j.photos || []).filter(Boolean);
  useEffect(() => { const d = ref.current; if (d && !d.open) d.showModal(); }, []);
  return (
    <dialog ref={ref} className="jh-dialog" onClose={onClose} onClick={e => { if (e.target === ref.current) ref.current.close(); }} aria-labelledby={'jh-t-' + j.id}>
      <button type="button" className="lbx-x" onClick={() => ref.current.close()} aria-label="إغلاق"><Icon name="close" size={22} /></button>
      <div className="jh-d-cover">{cover.src && <img src={cover.src} alt="" {...cover.attrs} />}<div><span className="jh-badge">{typeLabel(j.category)}</span><h2 id={'jh-t-' + j.id}><R o={j} f="title" /></h2><p><Icon name="calendar" size={16} /> {fmt(j.date)}</p></div></div>
      <div className="jh-d-body">
        <div className="jh-d-main">
          {j.summary && <p className="jh-d-lead"><R o={j} f="summary" /></p>}
          {j.highlights?.length > 0 && <><h3>أبرز ما في الرحلة</h3><ul className="jh-hl">{j.highlights.map((h, i) => <li key={i}><Icon name="check" size={16} /><R o={j} f={'highlights.' + i} /></li>)}</ul></>}
          {j.program && <><h3>برنامج الرحلة</h3><p className="jh-program"><R o={j} f="program" /></p></>}
          {photos.length > 0 && <><h3>صور الرحلة</h3><div className="jh-photos">{photos.map((src, i) => <button type="button" key={i} onClick={() => setShot(i)} aria-label={'تكبير الصورة ' + (i + 1)}><Pic src={src} p={pathOf(j, 'photos.' + i)} alt="" loading="lazy" /></button>)}</div></>}
          {j.videos?.filter(Boolean).length > 0 && <><h3>فيديو من الرحلة</h3><div className="jh-videos">{j.videos.filter(Boolean).map((src, i) => <video key={i} src={src} poster={cover.src || undefined} controls playsInline preload="none" />)}</div></>}
        </div>
        <aside className="jh-d-side">
          <button type="button" className={'btn ' + (saved ? 'btn-gold' : 'btn-ghost') + ' block'} aria-pressed={saved} onClick={() => fav.toggle(key)}><Icon name="star" size={18} fill={saved} /> {saved ? 'محفوظة في المفضلة' : 'احفظ في المفضلة'}</button>
          <button type="button" className="btn btn-dark block" onClick={() => { ref.current.close(); onReview(j.id); }}><Icon name="edit" size={18} /> كنت في هذه الرحلة؟ اكتب تقييمك</button>
          <h3>آراء المشاركين</h3>
          {reviews.length ? <ul className="jh-revs">{reviews.map(r => <li key={r.id}><Stars n={r.rating} /><p>{r.comment}</p><small>{r.name}</small></li>)}</ul> : <p className="acc-muted">لا توجد تقييمات معتمدة لهذه الرحلة بعد.</p>}
        </aside>
      </div>
      {shot !== null && <Lightbox items={photos.map(src => ({ src, title: j.title }))} index={shot} setIndex={setShot} label={'صور ' + j.title} />}
    </dialog>
  );
}

/* ---------- قائمة الرحلات والفلاتر ---------- */
export function Journeys({ onReview, match }) {
  const all = publishedJourneys();
  const [cat, setCat] = useState(''), [year, setYear] = useState(''), [month, setMonth] = useState(''), [day, setDay] = useState('');
  const [open, setOpen] = useState(() => hashParam('trip'));
  const years = [...new Set(all.map(j => j.date.slice(0, 4)))].sort().reverse();
  const shown = useMemo(() => all.filter(j => match ? match(j) : (!cat || j.category === cat) && (!year || j.date.startsWith(year)) && (!month || j.date.slice(5, 7) === month) && (!day || j.date === day)), [all, cat, year, month, day, match]);
  const usedTypes = journeyTypes.filter(t => all.some(j => j.category === t.key));
  const current = all.find(j => j.id === open);
  const show = id => { setOpen(id); setHashParam('trip', id); };
  const close = () => { setOpen(null); setHashParam('trip', ''); };
  if (!all.length && !editing || match && !shown.length && !editing) return null; // الفلتر الموحّد أعلى الصفحة بيقول النتيجة صفر
  return (
    <Sec k="journeys-list" className="sec jh" id="trips">
      <div className="wrap">
        <div className="jh-head"><div><p className="mp-kicker"><T>رحلات نفذناها</T></p><h2><T>رحلاتنا بالتاريخ والصور</T></h2><p><T>اختر نوع الرحلة أو موعدها لترى برنامجها وصورها وآراء من شاركوا فيها.</T></p></div></div>
        {!match && <div className="jh-filters">
          <div className="tr-chips" role="group" aria-label="نوع الرحلة"><div>
            <button type="button" aria-pressed={!cat} className={!cat ? 'on' : ''} onClick={() => setCat('')}>الكل</button>
            {usedTypes.map(t => <button type="button" key={t.key} aria-pressed={cat === t.key} className={cat === t.key ? 'on' : ''} onClick={() => setCat(cat === t.key ? '' : t.key)}>{t.label}</button>)}
          </div></div>
          <div className="jh-when">
            <label><span>السنة</span><select value={year} onChange={e => setYear(e.target.value)}><option value="">كل السنوات</option>{years.map(y => <option key={y} value={y}>{y}</option>)}</select></label>
            <label><span>الشهر</span><select value={month} onChange={e => setMonth(e.target.value)}><option value="">كل الشهور</option>{monthNames.map((m, i) => <option key={m} value={String(i + 1).padStart(2, '0')}>{m}</option>)}</select></label>
            <label><span>تاريخ محدد</span><input type="date" value={day} onChange={e => setDay(e.target.value)} /></label>
          </div>
        </div>}
        <p className="tr-count" role="status">{shown.length} {shown.length === 1 ? 'رحلة' : 'رحلات'}{(cat || year || month || day) && <button type="button" onClick={() => { setCat(''); setYear(''); setMonth(''); setDay(''); }}>مسح الفلاتر</button>}</p>
        {shown.length ? <ul className="jh-grid">
          {shown.map(j => (
            <li key={j.id} {...at(j)}>
              <button type="button" className="jh-card" onClick={() => show(j.id)}>
                <span className="jh-pic">{j.image ? <Pic src={j.image} p={pathOf(j, 'image')} alt="" loading="lazy" /> : <Icon name="image" size={30} />}<span className="jh-badge">{typeLabel(j.category)}</span>{j.videos?.length > 0 && <i className="jh-vid"><Icon name="play" size={14} fill /></i>}</span>
                <span className="jh-cap"><small><Icon name="calendar" size={14} /> {fmt(j.date)}</small><b><R o={j} f="title" /></b>{j.summary && <span className="jh-sum">{j.summary}</span>}<em>شاهد الرحلة <Icon name="arrow" size={14} /></em></span>
              </button>
            </li>
          ))}
        </ul> : <div className="acc-empty"><Icon name="calendar" size={28} /><p>لا توجد رحلات منشورة بهذه الاختيارات.</p></div>}
        <Add to="journeys" label="رحلة" />
        {current && <Detail j={current} onClose={close} onReview={onReview} />}
      </div>
    </Sec>
  );
}

/* ---------- آراء العملاء المعتمدة + نموذج كتابة تقييم ---------- */
const MAX = 3 * 1048576, okTypes = ['image/jpeg', 'image/png', 'image/webp'];
export function Reviews({ journeyId, setJourneyId }) {
  const trips = publishedJourneys();
  const approved = content.customerReviews || [];
  const [f, setF] = useState({ name: '', phone: '', rating: 0, comment: '', tripTitle: '', category: 'umrah', consent: false, website: '' });
  const [photos, setPhotos] = useState([]), [busy, setBusy] = useState(false), [error, setError] = useState(''), [done, setDone] = useState(false);
  const set = k => e => setF({ ...f, [k]: e.target.type === 'checkbox' ? e.target.checked : e.target.value });
  const box = useRef(null);
  useEffect(() => { if (hashParam('review') || journeyId) setTimeout(() => box.current?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 300); }, [journeyId]);
  const pickFiles = e => {
    const files = [...e.target.files].slice(0, 2 - photos.length); e.target.value = '';
    for (const file of files) {
      if (!okTypes.includes(file.type)) { setError('اختر صورة JPG أو PNG أو WebP.'); continue; }
      if (file.size > MAX) { setError('حجم الصورة أكبر من 3 ميجابايت.'); continue; }
      setPhotos(p => [...p, { file, url: URL.createObjectURL(file) }].slice(0, 2));
    }
  };
  const submit = async e => {
    e.preventDefault(); if (busy) return; setError('');
    if (authorizedPreview) return setError('هذه معاينة فقط.');
    if (!f.rating) return setError('اختر عدد النجوم.');
    setBusy(true);
    try {
      const names = [];
      for (const p of photos) {
        const r = await fetch('/api/reviews/photo', { method: 'POST', headers: { 'Content-Type': p.file.type }, body: p.file, credentials: 'same-origin' });
        const j = await r.json().catch(() => ({})); if (!r.ok) throw new Error(j.error || 'تعذّر رفع الصورة.'); names.push(j.photo);
      }
      const r = await fetch('/api/reviews', { method: 'POST', headers: { 'Content-Type': 'application/json' }, credentials: 'same-origin', body: JSON.stringify({ ...f, journeyId: journeyId || '', photos: names }) });
      const j = await r.json().catch(() => ({})); if (!r.ok) throw new Error(j.error || 'تعذّر إرسال التقييم.');
      setDone(true); photos.forEach(p => URL.revokeObjectURL(p.url)); setPhotos([]);
    } catch (err) { setError(err.message); } finally { setBusy(false); }
  };
  return (
    <Sec k="journeys-reviews" className="sec sand jh-rv" id="write-review">
      <div className="wrap">
        {approved.length > 0 && <>
          <div className="sec-head"><p className="mp-kicker"><T>تقييمات معتمدة</T></p><h2><T>ماذا قال المشاركون في رحلاتنا</T></h2></div>
          <ul className="jh-rv-grid">{approved.slice(0, 24).map(r => <li key={r.id}><Stars n={r.rating} /><p>{r.comment}</p>{r.photos?.length > 0 && <div className="jh-rv-ph">{r.photos.map(src => <img key={src} src={src} alt="" loading="lazy" />)}</div>}<small><b>{r.name}</b> · {r.tripTitle}</small></li>)}</ul>
        </>}
        <div className="jh-rv-form" ref={box}>
          <div><h2><T>شاركنا تجربتك</T></h2><p><T>كنت معنا في رحلة؟ اكتب رأيك بصدق. كل تقييم يُراجع قبل نشره، ولا ننشر رقم هاتفك أبدًا.</T></p></div>
          {done ? <div className="rq-done" role="status"><span className="rq-ic"><Icon name="check" size={26} /></span><h3>شكرًا لك، وصلنا تقييمك</h3><p>سيظهر على الموقع بعد مراجعته من فريق الدهمة.</p><button type="button" className="rq-again" onClick={() => { setDone(false); setF({ ...f, comment: '', rating: 0 }); }}>اكتب تقييمًا آخر</button></div> :
          <form className="rq-form card-s" onSubmit={submit} noValidate>
            <label><span>الرحلة</span>
              <select value={journeyId || ''} onChange={e => setJourneyId(e.target.value)}>
                <option value="">رحلة أخرى (اكتب اسمها)</option>
                {trips.map(t => <option key={t.id} value={t.id}>{t.title} · {fmt(t.date)}</option>)}
              </select>
            </label>
            {!journeyId && <div className="rq-row">
              <label><span>اسم الرحلة أو موعدها</span><input value={f.tripTitle} onChange={set('tripTitle')} maxLength={140} placeholder="مثال: عمرة رمضان 2026" /></label>
              <label><span>نوع الرحلة</span><select value={f.category} onChange={set('category')}>{journeyTypes.map(t => <option key={t.key} value={t.key}>{t.label}</option>)}</select></label>
            </div>}
            <fieldset className="jh-rate"><legend>تقييمك</legend>
              {[1, 2, 3, 4, 5].map(n => <label key={n} className={n <= f.rating ? 'on' : ''}><input type="radio" name="rating" value={n} checked={f.rating === n} onChange={() => setF({ ...f, rating: n })} /><Icon name="star" size={30} fill={n <= f.rating} /><span className="sr-only">{n} من 5</span></label>)}
            </fieldset>
            <label><span>تعليقك</span><textarea rows="4" value={f.comment} onChange={set('comment')} maxLength={1500} required placeholder="كيف كانت الرحلة والتنظيم والإقامة والمشرفين؟" /></label>
            <div className="rq-row">
              <label><span>الاسم كما تحب أن يظهر</span><input value={f.name} onChange={set('name')} maxLength={80} required autoComplete="name" /></label>
              <label><span>رقم الهاتف (لن يُنشر، اختياري)</span><input type="tel" dir="ltr" value={f.phone} onChange={set('phone')} maxLength={35} autoComplete="tel" /></label>
            </div>
            <div className="jh-up">
              <span>صور من رحلتك (اختياري، حتى صورتين، 3 ميجابايت للصورة)</span>
              <div className="jh-up-row">
                {photos.map((p, i) => <figure key={p.url}><img src={p.url} alt="" /><button type="button" aria-label="إزالة الصورة" onClick={() => { URL.revokeObjectURL(p.url); setPhotos(photos.filter((_, k) => k !== i)); }}><Icon name="close" size={14} /></button></figure>)}
                {photos.length < 2 && <label className="jh-up-add"><Icon name="plus" size={20} /><span>أضف صورة</span><input type="file" accept="image/jpeg,image/png,image/webp" onChange={pickFiles} className="sr-only" /></label>}
              </div>
            </div>
            <input className="hp" tabIndex={-1} autoComplete="off" aria-hidden="true" name="website" value={f.website} onChange={set('website')} />
            <label className="rq-consent"><input type="checkbox" checked={f.consent} onChange={set('consent')} /> <span>أوافق على نشر تقييمي وصوري (بدون رقم الهاتف) بعد مراجعته.</span></label>
            {error && <p className="rq-error" role="alert">{error}</p>}
            <button className="btn btn-gold lg block" disabled={busy}>{busy ? 'جاري الإرسال…' : 'أرسل التقييم للمراجعة'}</button>
          </form>}
        </div>
      </div>
    </Sec>
  );
}
