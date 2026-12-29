import React, { useEffect, useRef, useState } from 'react';
import { T, TCount, E, R, Pic, Sec, Add, list, at, pathOf, rowsOf } from '../editable';
import { pilgrimCount } from '../day/model.js';
import { content, editing, resolveMedia } from '../content';
import { Icon, Counter, waLink, useInView } from '../ui';
import { brand, img } from '../data';
import { real } from '../real-media';
import { features } from '../features';
import { Thumb } from './Showpiece';
import { Lightbox } from '../Lightbox';
import '../landing.css';

/* الرئيسية بعد إعادة التصميم (ديسمبر 2026): نفس فكرة القوس والصور الحقيقية، بحركة هادئة وبدون سكرول مقفول */
const still = () => editing || (typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches);

/* ==================== الواجهة: نافذة المحراب وصورة حقيقية خلفها ==================== */
export function HeroArch() {
  const slides = list('home.slides', content.home.slides);
  const [i, setI] = useState(0);
  const [hold, setHold] = useState(false);
  useEffect(() => {
    if (still() || hold || slides.length < 2) return;
    const id = setInterval(() => { if (!document.hidden) setI(x => (x + 1) % slides.length); }, 7000);
    return () => clearInterval(id);
  }, [hold, slides.length]);
  const cur = Math.min(i, Math.max(0, slides.length - 1));
  const shot = slides[cur];
  const parts = String(content.home.title || '').replace(/[،,]\s*$/, '').trim().split(/\s+/);
  const cut = Math.ceil(parts.length / 2);
  const more = features.tripsCatalog ? ['#/trips', 'شاهد البرامج والعروض'] : ['#/umrah', 'اكتشف برامج العمرة'];
  return (
    <Sec k="arch-hero" fixed className="hx-hero">
      <div className="hx-bg" aria-hidden="true">
        {slides.map((s, k) => <Pic key={s.id} src={s.src} p={pathOf(s, 'src')} alt="" className={'hx-bg-img' + (k === cur ? ' on' : '')} loading={k ? 'lazy' : 'eager'} />)}
      </div>
      <div className="hx-veil" />
      {!editing && <div className="hx-dust" aria-hidden="true">{Array.from({ length: 18 }, (_, k) => <i key={k} style={{ '--d': k }} />)}</div>}
      {!editing && <button type="button" className="hx-scroll" onClick={e => scrollTo({ top: e.currentTarget.closest('.hx-hero').offsetHeight - 70, behavior: 'smooth' })} aria-label="انزل لباقي الصفحة"><i /></button>}
      {/* الواجهة في عمودين: الكلام والأزرار يمين، ونافذة القوس شمال، والصور بتتقلب لوحدها */}
      <div className="wrap hx-in hx2">
        <div className="hx-copy">
          {editing
            ? <h1 className="hx-edit-title"><E p="home.title">{content.home.title}</E></h1>
            : <h1 className="hx-title"><span className="sr-only">{content.home.title} {content.home.subtitle}</span><span className="hx-w hx-w1" aria-hidden="true">{parts.slice(0, cut).join(' ')}</span><span className="hx-w hx-w2" aria-hidden="true">{parts.slice(cut).join(' ')}</span></h1>}
          <p className="hx-sub"><E p="home.subtitle">{content.home.subtitle}</E></p>
          <div className="hx-cta">
            <a className="btn btn-gold lg" href={waLink('السلام عليكم، أرغب في الاستفسار عن برامج الحج والعمرة.')} target="_blank" rel="noreferrer"><Icon name="whatsapp" /> <T>احجز استشارة مجانية</T></a>
            <a className="btn btn-glass lg" href={more[0]}><T>{more[1]}</T> <Icon name="arrow" size={18} /></a>
          </div>
          <ul className="hx-trust">
            <li><Icon name="shield" size={16} /><T>ترخيص رقم</T> <T force s="company">{brand.license}</T> <T>· الفئة (</T><T s="company">{brand.licenseClass}</T>)</li>
            <li><Icon name="phone" size={16} /><T>الخط الساخن</T> <a href={'tel:' + brand.hotline} dir="ltr">{brand.hotline}</a></li>
          </ul>
        </div>
        <div className={'hx-stage' + (hold ? ' hold' : '')} onMouseEnter={() => setHold(true)} onMouseLeave={() => setHold(false)} onFocusCapture={() => setHold(true)} onBlurCapture={() => setHold(false)}>
          <div className="hx-arch">
            <i className="hx-glow" aria-hidden="true" />
            <i className="hx-arch-line" aria-hidden="true" />
            <i className="hx-arch-line hx-arch-line2" aria-hidden="true" />
            <div className="hx-window">
              {slides.map((s, k) => <Pic key={s.id} {...at(s)} src={s.src} p={pathOf(s, 'src')} alt={k === cur ? s.place : ''} className={'hx-shot' + (k === cur ? ' on' : '')} loading={k ? 'lazy' : 'eager'} fetchPriority={k ? undefined : 'high'} />)}
              {shot && <p className="hx-place" key={cur} aria-live="polite"><span aria-hidden="true">✦</span> {shot.place}</p>}
            </div>
          </div>
          {slides.length > 1 && <div className="hx-dots" role="group" aria-label="صور الواجهة">
            {slides.map((s, k) => <button key={s.id} type="button" aria-label={s.place} aria-pressed={k === cur} className={k === cur ? 'on' : ''} onClick={() => { setI(k); setHold(true); }}><img src={resolveMedia(s.src)} alt="" loading="lazy" decoding="async" /><i /></button>)}
          </div>}
          {editing && <div className="hx-add"><Add to="home.slides" label="صورة رئيسية" /></div>}
        </div>
      </div>
    </Sec>
  );
}

/* ==================== من يوم السفر حتى العودة: محطات قابلة للضغط، أسهم وسحب، بدون تثبيت السكرول ==================== */
const stations = [
  { img: real('september.jpg'), show: real('september-airport.jpg'), t: 'يوم السفر', d: 'نلتقي في المطار، ومشرف الرحلة معك من أول لحظة.', photos: [real('september.jpg')], video: real('september.mp4') },
  { img: real('p4-12.jpg'), t: 'لبّيك اللهم لبّيك', d: 'تُحرم وتدخل المسجد الحرام، والمرشد يشرح كل خطوة من مناسك العمرة.', photos: [real('p4-12.jpg'), real('p4-06.jpg'), real('p1-01.jpg')], video: real('whatsapp-1.mp4') },
  { img: real('p2-03.jpg'), t: 'المسجد الحرام', d: 'الطواف والسعي مع المجموعة، ثم وقت هادئ للصلاة والدعاء.', photos: [real('p2-03.jpg'), real('p1-03.jpg'), real('p2-01.jpg'), real('p1-10.jpg'), real('p1-07.jpg')], video: real('makkah-nov.mp4') },
  { img: real('p2-02.jpg'), t: 'المدينة المنورة', d: 'أيام في رحاب المسجد النبوي، والصلاة فيه كل يوم.', photos: [real('p2-02.jpg'), real('p1-06.jpg'), real('p1-09.jpg'), real('p3-01.jpg'), real('p3-02.jpg')], video: real('umrah-dec.mp4') },
  { img: real('p4-10.jpg'), show: real('p4-13.jpg'), t: 'مسجد قباء', d: 'زيارة أول مسجد بُني في الإسلام والصلاة فيه ضمن برنامج المزارات.', photos: [real('p4-10.jpg'), real('p4-13.jpg'), real('p4-03.jpg'), real('p4-07.jpg')] },
  { img: real('p4-11.jpg'), t: 'جبل أحد', d: 'نقف عند جبل أحد، ونتعرف على تاريخ المكان مع المرشد.', photos: [real('p4-04.jpg'), real('p4-05.jpg'), real('p4-01.jpg')], video: real('uhud.mp4') },
  { img: real('p4-01.jpg'), t: 'العودة بالسلامة', d: 'تعود إلى أهلك مطمئنًا، ومعك ذكريات لا تُنسى.', photos: [real('p4-02.jpg'), real('p4-08.jpg'), real('p4-09.jpg')] },
];
const ar = n => n.toLocaleString('ar-EG');
const poster = v => v.replace(/\.mp4$/, '.jpg');
function StationDialog({ k, setK }) {
  const dialog = useRef(null);
  const [view, setView] = useState(null);
  const s = stations[k];
  useEffect(() => { const d = dialog.current; if (d && !d.open) d.showModal(); }, []);
  useEffect(() => { setView(null); }, [k]);
  const go = n => setK(x => (x + n + stations.length) % stations.length);
  const media = [...(s.video ? [{ video: s.video, poster: poster(s.video), title: s.t }] : []), ...s.photos.map(src => ({ src, title: s.t }))];
  return (
    <dialog ref={dialog} className="jt-dialog" aria-label={s.t} onClose={() => setK(null)} onClick={e => { if (e.target === dialog.current) dialog.current.close(); }}>
      <div className="jt-sheet">
        <button type="button" className="lbx-x" onClick={() => dialog.current.close()} aria-label="إغلاق"><Icon name="close" size={20} /></button>
        <div className="jt-sheet-media">
          {s.video
            ? <video key={s.video} src={s.video} poster={poster(s.video)} controls playsInline preload="none" />
            : <img key={s.img} src={s.photos[0]} alt={s.t} />}
        </div>
        <div className="jt-sheet-copy">
          <span className="jt-n">{ar(k + 1)} / {ar(stations.length)}</span>
          <h3><T s="journey-reel">{s.t}</T></h3>
          <p><T s="journey-reel">{s.d}</T></p>
          <p className="jt-sheet-k"><T>صور من رحلاتنا</T></p>
          <div className="jt-sheet-shots">
            {s.photos.map((src, n) => <button type="button" key={src} onClick={() => setView((s.video ? 1 : 0) + n)} aria-label={'تكبير صورة ' + (n + 1)}><img src={'real/thumbs/' + src.slice(5)} alt="" loading="lazy" /></button>)}
          </div>
          <div className="jt-sheet-nav">
            <button type="button" className="btn btn-ghost" onClick={() => go(-1)}><Icon name="arrow" size={16} className="flip" /> <T>المحطة السابقة</T></button>
            <button type="button" className="btn btn-ghost" onClick={() => go(1)}><T>المحطة التالية</T> <Icon name="arrow" size={16} /></button>
          </div>
        </div>
      </div>
      {view !== null && <Lightbox items={media} index={view} setIndex={setView} label={s.t} />}
    </dialog>
  );
}
export function JourneyTimeline() {
  const rail = useRef(null);
  const [open, setOpen] = useState(null);
  const [edge, setEdge] = useState({ start: true, end: false });
  const bar = useRef(null);
  useEffect(() => {
    const el = rail.current; if (!el) return;
    const f = () => { const max = el.scrollWidth - el.clientWidth, x = Math.abs(el.scrollLeft); setEdge({ start: x < 8, end: x > max - 8 }); bar.current?.style.setProperty('--p', el.scrollWidth > 0 ? Math.min(1, (x + el.clientWidth) / el.scrollWidth).toFixed(3) : 1); };
    f(); el.addEventListener('scroll', f, { passive: true }); addEventListener('resize', f);
    return () => { el.removeEventListener('scroll', f); removeEventListener('resize', f); };
  }, []);
  // الاتجاه عربي: «التالي» يحرّك الشريط ناحية الشمال
  const step = n => { const el = rail.current; if (!el) return; const card = el.querySelector('.jt-card'); const w = (card?.offsetWidth || 300) + 20; el.scrollBy({ left: -n * w, behavior: still() ? 'auto' : 'smooth' }); };
  // الحركة التلقائية اتقفلت في التحول الشامل: الزائر بيتنقل بالأسهم أو السحب براحته. لرجوعها خلّي AUTO = true
  const pause = useRef(false);
  const AUTO = false;
  useEffect(() => {
    const el = rail.current; if (!AUTO || !el || still()) return;
    let seen = false;
    const io = new IntersectionObserver(([e]) => { seen = e.isIntersecting; }, { threshold: .4 });
    io.observe(el);
    const id = setInterval(() => {
      if (!seen || pause.current || document.hidden) return;
      const max = el.scrollWidth - el.clientWidth;
      if (Math.abs(el.scrollLeft) > max - 8) el.scrollTo({ left: 0, behavior: 'smooth' }); else step(1);
    }, 4000);
    return () => { clearInterval(id); io.disconnect(); };
  }, []);
  return (
    <Sec k="journey-reel" fixed className="sec jt">
      <div className="wrap jt-head">
        <div>
          <h2><T>من يوم السفر حتى العودة، بالصور</T></h2>
          <p><T>صور حقيقية من رحلاتنا. هكذا تمضي أيامك من يوم السفر حتى العودة.</T></p>
        </div>
        <div className="jt-arrows">
          <button type="button" onClick={() => step(-1)} disabled={edge.start} aria-label="المحطات السابقة"><Icon name="arrow" size={20} className="flip" /></button>
          <button type="button" onClick={() => step(1)} disabled={edge.end} aria-label="المحطات التالية"><Icon name="arrow" size={20} /></button>
        </div>
      </div>
      <ol className="jt-rail" ref={rail} aria-label="محطات الرحلة" onMouseEnter={() => { pause.current = true; }} onMouseLeave={() => { pause.current = false; }} onFocusCapture={() => { pause.current = true; }} onTouchStart={() => { pause.current = true; }}>
        {stations.map((s, k) => (
          <li key={s.t}>
            <button type="button" className="jt-card" onClick={() => setOpen(k)} aria-haspopup="dialog">
              <span className="jt-pic"><Thumb src={s.img} show={s.show} k={'station-' + k} alt="" loading="lazy" />{s.video && <span className="jt-vid"><Icon name="play" size={14} fill /> <T>فيديو</T></span>}<span className="jt-count"><Icon name="plus" size={14} /> {ar(s.photos.length)} <T>صور</T></span></span>
              <span className="jt-cap">
                <span className="jt-n">{ar(k + 1)}</span>
                <b><T>{s.t}</T></b>
                <small><T>{s.d}</T></small>
                <em><T>شاهد التفاصيل والصور</T> <Icon name="arrow" size={14} /></em>
              </span>
            </button>
          </li>
        ))}
        <li className="jt-end">
          <span className="jt-end-mark" aria-hidden="true">✦</span>
          <b><T>محطتك الأولى رسالة واتساب</T></b>
          <small><T>أخبرنا بموعدك وعدد المسافرين، ونرسل لك البرنامج المناسب.</T></small>
          <a className="btn btn-gold" href={waLink('السلام عليكم، أرغب في معرفة برامج العمرة القادمة.')} target="_blank" rel="noreferrer"><Icon name="whatsapp" size={18} /> <T>اسأل عن الرحلة القادمة</T></a>
        </li>
      </ol>
      {/* خط دهبي رفيع بيوضح الزائر فين في المحطات (بيظهر في الرئيسية بس) */}
      <div className="jt-progress" aria-hidden="true"><i ref={bar} /></div>
      {open !== null && <StationDialog k={open} setK={setOpen} />}
    </Sec>
  );
}

/* ==================== من نحن: نص الإدارة الجديد، ثابت ومقروء ==================== */
const story = 'الدهمة للسياحة: أكثر من 17 عامًا من الخبرة في تنظيم رحلات الحج والعمرة والسياحة الدينية، وخدمة أكثر من 50,000 حاج ومعتمر.';
export function AboutBrief({ stats = true }) {
  return (
    <Sec k="home-about" className="sec ab2" id="about">
      <div className="wrap ab2-in">
        <div className="ab2-copy">
          <p className="ab2-kicker"><T>من نحن</T></p>
          <p className="ab2-text"><TCount n={pilgrimCount(content.home.stats)}>{story}</TCount></p>
          <p className="ab2-sign"><span>«<E p="siteSettings.motto">{brand.motto}</E>»</span><svg viewBox="0 0 220 18" aria-hidden="true"><path d="M2 12 C60 2 150 2 218 10" /></svg></p>
          {stats && <div className="ab2-stats">
            {list('home.stats', content.home.stats).map(s => <div key={s.id} {...at(s)}><Counter to={s.n} suffix={s.suffix} plain={/ترخيص/.test(s.label)} /><span><R o={s} f="label" /></span></div>)}
          </div>}
          <a className="ab2-link" href="#/about"><T>اعرف قصتنا كاملة</T> <Icon name="arrow" size={16} /></a>
        </div>
        <figure className="ab2-pic">
          <Pic src={real('p4-03.jpg')} k="photo" alt="مجموعة من ضيوف الدهمة في إحدى الرحلات" loading="lazy" />
          <figcaption><T>مجموعة من رحلات الدهمة</T></figcaption>
        </figure>
      </div>
    </Sec>
  );
}

/* ==================== الإقامة: صور غرف وإطلالات حقيقية، وتكبير الصورة ==================== */
// كل المعلومات هنا ظاهرة في الصورة نفسها. المسافة الدقيقة بالمتر بتتكتب في عرض العميل.
const rooms = [
  { img: img.roomView, t: 'غرفة تطل على المسجد الحرام', c: 'مكة المكرمة', v: 'إطلالة ليلية على ساحات الحرم', kind: 'نوع الغرفة حسب الباقة' },
  { img: img.roomMadinah, t: 'غرفة بإطلالة على المسجد النبوي', c: 'المدينة المنورة', v: 'القبة الخضراء من النافذة', kind: 'غرفة بسريرين' },
  { img: img.windowTea, t: 'من نافذة الفندق إلى الحرم', c: 'مكة المكرمة', v: 'إطلالة نهارية على المطاف', kind: 'حسب التوفر وقت الحجز' },
  { img: img.teaView, t: 'جلسة أمام الحرم', c: 'مكة المكرمة', v: 'إطلالة على ساحات المسجد الحرام', kind: 'حسب التوفر وقت الحجز' },
  { img: img.bedView, t: 'تستيقظ على منظر الحرم', c: 'مكة المكرمة', v: 'الحرم من نافذة الغرفة', kind: 'نوع الغرفة حسب الباقة' },
];
const stayPoints = ['المسافة إلى الحرم مكتوبة بالمتر في عرضك', 'نوع الغرفة والإطلالة قبل أن تدفع', 'فنادق في مكة والمدينة بحسب باقتك'];
export function StayShowcase() {
  const rows = rowsOf('home-stay-rooms', rooms);
  const hotels = list('hotels', content.hotels.filter(h => h.enabled));
  const [view, setView] = useState(null);
  const items = rows.map(r => ({ src: r.img, title: r.t + ' · ' + r.c }));
  return (
    <Sec k="home-4" className="sec stay2">
      <div className="wrap">
        <div className="stay2-head">
          <div>
            <h2><T>تفتح ستارة غرفتك فترى الحرم</T></h2>
            <p><T>نوضح لك المسافة إلى الحرم وطبيعة الغرفة قبل الحجز، ونرشح لك الفندق المناسب لعائلتك وميزانيتك، مع غرف بإطلالة على الحرم حسب التوفر.</T></p>
          </div>
          <ul className="stay2-points">{rowsOf('home-stay', stayPoints).map(x => <li key={x.id} {...at(x)}><Icon name="check" size={18} /><R o={x} f="t" /></li>)}</ul>
        </div>
        {/* «تفتح ستارة غرفتك»: ستارة كبيرة على الصور، بتتفتح وتتلم على الجنبين وإنت نازل */}
        <div className="stay2-stage">
        {!editing && <div className="stay2-drape" aria-hidden="true"><i className="dr dr-r" /><i className="dr dr-l" /><b className="dr-top" /><span className="dr-hint">✦ <T>انزل لتفتح الستارة</T></span></div>}
        <div className="stay2-grid">
          {rows.map((r, k) => (
            <article key={r.id} {...at(r)} className={'stay2-card' + (k === 0 ? ' big' : '')}>
              <button type="button" className="stay2-pic" onClick={() => setView(k)} aria-label={'تكبير: ' + r.t}>
                <Pic src={r.img} p={pathOf(r, 'img')} alt={r.t} loading="lazy" />
                <span className="stay2-zoom" aria-hidden="true"><Icon name="plus" size={18} /></span>
              </button>
              <div className="stay2-body">
                <small><Icon name="pin" size={14} /> <R o={r} f="c" /></small>
                <h3><R o={r} f="t" /></h3>
                <dl>
                  <div><dt><T>الإطلالة</T></dt><dd><R o={r} f="v" /></dd></div>
                  <div><dt><T>الإقامة</T></dt><dd><R o={r} f="kind" /></dd></div>
                </dl>
              </div>
            </article>
          ))}
        </div>
        </div>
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
        <div className="stay2-cta">
          <a className="btn btn-gold lg" href={waLink('السلام عليكم، أرغب في معرفة خيارات الفنادق والإطلالات المتاحة.')} target="_blank" rel="noreferrer"><Icon name="whatsapp" /> <T>اسأل عن الفنادق المتاحة</T></a>
          <a className="btn btn-ghost lg" href="#/services"><T>خدمات حجز الفنادق</T></a>
        </div>
      </div>
      {view !== null && <Lightbox items={items} index={view} setIndex={setView} label="صور الإقامة" />}
    </Sec>
  );
}
