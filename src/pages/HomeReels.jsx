import React, { useEffect, useRef, useState } from 'react';
import { T, E, R, Pic, Sec, Add, list, at, pathOf, rowsOf } from '../editable';
import { content, editing, resolveMedia } from '../content';
import { Icon, waLink, useInView } from '../ui';
import { brand, img } from '../data';
import { Lightbox } from '../Lightbox';
import '../home-reels.css';

const still = () => editing || (typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches);
const finePointer = () => typeof matchMedia !== 'undefined' && matchMedia('(hover: hover) and (pointer: fine)').matches;

/* ==========================================================
   «صدق نرتقي به»: رحلاتنا الحقيقية (بدل صفّين الصور اللي كانوا تحت بعض)
   صف واحد من «لوحات» لكل رحلة مصوّرة. الوقوف على رحلة بيفتح لوحتها
   ويشغّل الفيديو بتاعها من غير صوت (على الكمبيوتر بس). الضغط بيفتحه بملء الشاشة بالصوت.
   الموبايل: بطاقات بتتسحب، والضغط بيفتح الفيديو.
   البيانات من «الفيديوهات» في اللوحة (content.films).
   ========================================================== */
// ambient: الرئيسية بس — خلفية القسم بتاخد ألوان الرحلة اللي الزائر واقف عليها، ضعيفة جدًا ومتغبّشة
export function TripsReel({ k = 'home-river', ambient = false }) {
  const rows = list('films', content.films);
  const [act, setAct] = useState(0);
  const [play, setPlay] = useState(null);
  const [view, setView] = useState(null);
  const ref = useRef(null);
  const [seen, setSeen] = useState(false);
  const live = !still() && finePointer();
  // Pause/unmount previews when they leave the viewport, or a full video is open.
  useEffect(() => {
    if (!live || !ref.current || !('IntersectionObserver' in window)) return;
    const io = new IntersectionObserver(([e]) => setSeen(e.isIntersecting), { threshold: .35 });
    io.observe(ref.current);
    return () => io.disconnect();
  }, [live]);
  useEffect(() => {
    if (!live || !seen || view !== null) { setPlay(null); return; }
    const t = setTimeout(() => setPlay(act), 380);
    return () => clearTimeout(t);
  }, [act, seen, live, view]);
  if (!rows.length && !editing) return null;
  const cur = Math.min(act, Math.max(0, rows.length - 1));
  const items = rows.map(v => ({ video: v.src, poster: v.poster, title: v.title }));
  return (
    <Sec k={k} className="sec tv">
      {ambient && !editing && rows.length > 0 && <div className="tv-ambi" aria-hidden="true">{rows.map((v, i) => <img key={v.id} src={resolveMedia(v.poster)} alt="" className={i === cur ? 'on' : ''} loading="lazy" decoding="async" />)}</div>}
      <div className="wrap">
        <div className="tv-head">
          <div>
            <h2 className="tv-motto">«<E p="siteSettings.motto">{content.siteSettings.motto || brand.motto}</E>»</h2>
            <p><T>رحلات حقيقية خرجت مع الدهمة. اختر رحلة وشاهد لقطاتها كما صوّرها ضيوفنا ومشرفونا في مكة والمدينة.</T></p>
          </div>
          <a className="tv-all" href="#/memories"><T>كل صور وفيديوهات رحلاتنا</T> <Icon name="arrow" size={16} /></a>
        </div>
        <ul className="tv-row" ref={ref} aria-label="رحلات مصوّرة">
          {rows.map((v, i) => (
            <li key={v.id} {...at(v)} className={'tv-panel' + (i === cur ? ' on' : '')} style={{ '--i': i }}
              onMouseEnter={() => setAct(i)}>
              <button type="button" className="tv-btn" onFocus={() => setAct(i)} onClick={() => setView(i)} aria-label={'شاهد فيديو: ' + v.title}>
                <Pic src={v.poster} p={pathOf(v, 'poster')} alt="" loading="lazy" decoding="async" className="tv-poster" />
                {live && seen && view === null && play === i && i === cur && <video className="tv-video" src={resolveMedia(v.src)} muted loop playsInline autoPlay preload="metadata" onCanPlay={e => e.currentTarget.classList.add('ready')} aria-hidden="true" />}
                <span className="tv-play" aria-hidden="true"><Icon name="play" size={18} fill /></span>
                <span className="tv-cap">
                  <b><R o={v} f="title" /></b>
                  <span className="tv-watch"><Icon name="play" size={14} fill /> <T>شاهد الفيديو بالصوت</T></span>
                </span>
              </button>
            </li>
          ))}
        </ul>
        <Add to="films" label="فيديو رحلة" />
        <p className="tv-hint" aria-hidden="true"><T>اسحب لمشاهدة باقي الرحلات</T> <Icon name="arrow" size={14} /></p>
      </div>
      {view !== null && <Lightbox items={items} index={view} setIndex={setView} label="فيديوهات رحلاتنا" />}
    </Sec>
  );
}

/* ==========================================================
   «تفتح ستارة غرفتك فترى الحرم»: صف واحد من نوافذ على شكل قوس
   (بدل الشبكة اللي الصور فيها تحت بعض). أول ما القسم يظهر، ستارة كل نافذة
   بتتفتح مرة واحدة وراء بعض. الضغط على أي نافذة بيكبّر الصورة.
   الصور والنصوص من نفس قائمة اللوحة (lists.home-stay-rooms).
   ========================================================== */
const rooms = [
  { img: img.roomView, t: 'غرفة تطل على المسجد الحرام', c: 'مكة المكرمة', v: 'إطلالة ليلية على ساحات الحرم', kind: 'نوع الغرفة حسب الباقة' },
  { img: img.roomMadinah, t: 'غرفة بإطلالة على المسجد النبوي', c: 'المدينة المنورة', v: 'القبة الخضراء من النافذة', kind: 'غرفة بسريرين' },
  { img: img.windowTea, t: 'من نافذة الفندق إلى الحرم', c: 'مكة المكرمة', v: 'إطلالة نهارية على المطاف', kind: 'حسب التوفر وقت الحجز' },
  { img: img.teaView, t: 'جلسة أمام الحرم', c: 'مكة المكرمة', v: 'إطلالة على ساحات المسجد الحرام', kind: 'حسب التوفر وقت الحجز' },
  { img: img.bedView, t: 'تستيقظ على منظر الحرم', c: 'مكة المكرمة', v: 'الحرم من نافذة الغرفة', kind: 'نوع الغرفة حسب الباقة' },
];
const stayPoints = ['المسافة إلى الحرم مكتوبة بالمتر في عرضك', 'نوع الغرفة والإطلالة قبل أن تدفع', 'فنادق في مكة والمدينة بحسب باقتك'];

export function RoomWindows() {
  const rows = rowsOf('home-stay-rooms', rooms);
  const hotels = list('hotels', content.hotels.filter(h => h.enabled));
  const [view, setView] = useState(null);
  const [ref, seen] = useInView({ threshold: .25 });
  const items = rows.map(r => ({ src: r.img, title: r.t + ' — ' + r.c }));
  return (
    <Sec k="home-4" className={'sec rw' + (still() ? ' rw-still' : '') + (seen ? ' in' : '')}>
      <div className="wrap">
        <div className="rw-head">
          <div>
            <h2><T>تفتح ستارة غرفتك فترى الحرم</T></h2>
            <p><T>نوضح لك المسافة إلى الحرم وطبيعة الغرفة قبل الحجز، ونرشح لك الفندق المناسب لعائلتك وميزانيتك، مع غرف بإطلالة على الحرم حسب التوفر.</T></p>
          </div>
          <ul className="rw-points">{rowsOf('home-stay', stayPoints).map(x => <li key={x.id} {...at(x)}><Icon name="check" size={18} /><R o={x} f="t" /></li>)}</ul>
        </div>
        <ol className="rw-row" ref={ref} aria-label="صور غرف وإطلالات" style={{ '--n': Math.min(Math.max(rows.length, 1), 6) }}>
          {rows.map((r, k) => (
            <li key={r.id} {...at(r)} className="rw-item" style={{ '--i': k }}>
              <button type="button" className="rw-win" onClick={() => setView(k)} aria-label={'تكبير: ' + r.t}>
                <Pic src={r.img} p={pathOf(r, 'img')} alt={r.t} loading="lazy" decoding="async" />
                <i className="rw-cur rw-cur-r" aria-hidden="true" /><i className="rw-cur rw-cur-l" aria-hidden="true" />
                <span className="rw-zoom" aria-hidden="true"><Icon name="plus" size={16} /></span>
              </button>
              <div className="rw-cap">
                <small><Icon name="pin" size={13} /> <R o={r} f="c" /></small>
                <b><R o={r} f="t" /></b>
                <span><R o={r} f="v" /></span>
              </div>
            </li>
          ))}
        </ol>
        <Add to="lists.home-stay-rooms" label="صورة غرفة" />
        {hotels.length > 0 && <div className="stay2-hotels">
          <h3><T>فنادق ضمن برامجنا</T></h3>
          <div className="stay2-hotel-grid">{hotels.map(h => (
            <article key={h.id} {...at(h)}>
              {h.image && <Pic src={h.image} p={pathOf(h, 'image')} alt={h.title} loading="lazy" />}
              <div><b><R o={h} f="title" /></b>{h.location && <small><Icon name="pin" size={14} /> <R o={h} f="location" /></small>}{h.rating > 0 && <span className="stay2-stars" aria-label={'تصنيف ' + h.rating + ' نجوم'}>{'★'.repeat(h.rating)}</span>}<p><R o={h} f="summary" /></p></div>
            </article>
          ))}</div>
        </div>}
        <div className="rw-cta">
          <a className="btn btn-gold lg" href={waLink('السلام عليكم، أرغب في معرفة خيارات الفنادق والإطلالات المتاحة.')} target="_blank" rel="noreferrer"><Icon name="whatsapp" /> <T>اسأل عن الفنادق المتاحة</T></a>
          <a className="btn btn-line lg" href="#/services"><T>خدمات حجز الفنادق</T></a>
        </div>
      </div>
      {view !== null && <Lightbox items={items} index={view} setIndex={setView} label="صور الإقامة" />}
    </Sec>
  );
}
