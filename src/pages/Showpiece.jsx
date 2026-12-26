import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { T, E, Pic, Sec, Add, useMedia, hash, list, at, pathOf } from '../editable';
import { content, editing } from '../content';
import { Icon, Ticks, waLink } from '../ui';
import { brand } from '../data';
import { real } from '../real-media';
import '../showpiece.css';

/* لحظات العرض الكبيرة: نافذة المحراب التي تنفتح، شريط الرحلة، وجدار الذكريات */
const still = () => editing || (typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches);
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const ease = t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
// صورة خفيفة للعرض، والأصلية تبقى للتكبير. لو المحرر غيّر الصورة نستخدم صورته كما هي.
export const thumb = src => /^real\/[\w-]+\.jpg$/.test(src) ? src.replace('real/', 'real/thumbs/') : src;
export function Thumb({ src, p, k, ...props }) {
  const m = useMedia(src, { p, k });
  if (!m.src || (m.hidden && !editing)) return null;
  return <img {...props} src={m.changed ? m.src : thumb(m.src)} style={m.pos ? { ...props.style, objectPosition: m.pos } : props.style} {...m.attrs} />;
}

/* ميل ثلاثي الأبعاد ولمعة ضوء تتبع المؤشر فوق البطاقات */
export function useTilt(ref, selector) {
  useEffect(() => {
    const root = ref.current;
    if (!root || still() || !matchMedia('(hover: hover) and (pointer: fine)').matches) return;
    let el = null, raf = 0, ev = null;
    const paint = () => {
      raf = 0; if (!el || !ev) return;
      const r = el.getBoundingClientRect(), x = (ev.clientX - r.left) / r.width, y = (ev.clientY - r.top) / r.height;
      el.style.setProperty('--ry', ((x - .5) * 10).toFixed(2) + 'deg');
      el.style.setProperty('--rx', ((.5 - y) * 8).toFixed(2) + 'deg');
      el.style.setProperty('--gx', (x * 100).toFixed(1) + '%');
      el.style.setProperty('--gy', (y * 100).toFixed(1) + '%');
    };
    const reset = n => { n.classList.remove('tilting'); ['--rx', '--ry'].forEach(v => n.style.setProperty(v, '0deg')); };
    const move = e => {
      const hit = e.target.closest?.(selector);
      if (hit !== el) { if (el) reset(el); el = hit && root.contains(hit) ? hit : null; el?.classList.add('tilting'); }
      ev = e; if (el && !raf) raf = requestAnimationFrame(paint);
    };
    const leave = () => { if (el) reset(el); el = null; };
    root.addEventListener('pointermove', move); root.addEventListener('pointerleave', leave);
    return () => { root.removeEventListener('pointermove', move); root.removeEventListener('pointerleave', leave); cancelAnimationFrame(raf); };
  }, []);
}

/* مواقيت الصلاة بمكة المكرمة (Aladhan) */
export function Prayer({ className = '' }) {
  const [t, setT] = useState(null);
  useEffect(() => {
    let alive = true;
    fetch('https://api.aladhan.com/v1/timingsByCity?city=Makkah&country=Saudi%20Arabia&method=4')
      .then(r => r.json()).then(j => alive && setT(j.data.timings)).catch(() => {});
    return () => { alive = false; };
  }, []);
  if (!t) return null;
  const rows = [['الفجر', 'Fajr'], ['الظهر', 'Dhuhr'], ['العصر', 'Asr'], ['المغرب', 'Maghrib'], ['العشاء', 'Isha']];
  return (
    <div className={'ah-prayer ' + className} aria-label="مواقيت الصلاة في مكة المكرمة">
      <b><Icon name="clock" size={15} /> <T>مواقيت الصلاة بمكة المكرمة</T></b>
      <ul>{rows.map(([a, k]) => <li key={k}><span><T>{a}</T></span><em>{t[k]}</em></li>)}</ul>
    </div>
  );
}

/* يحسب تقدّم التمرير داخل قسم طويل ويكتبه كمتغير CSS بدون إعادة رسم React */
function useScrub(ref, onFrame, deps = []) {
  useEffect(() => {
    const el = ref.current; if (!el || still()) return;
    let raf = 0;
    const f = () => {
      raf = 0;
      const r = el.getBoundingClientRect(), total = r.height - innerHeight;
      onFrame(total > 0 ? clamp(-r.top / total) : 0, el);
    };
    const q = () => { if (!raf) raf = requestAnimationFrame(f); };
    f(); addEventListener('scroll', q, { passive: true }); addEventListener('resize', q);
    return () => { removeEventListener('scroll', q); removeEventListener('resize', q); cancelAnimationFrame(raf); };
  }, deps);
}

/* ==================== الرئيسية: نافذة المحراب تنفتح على الكعبة ==================== */
const heroPoints = ['فنادق قريبة من الحرم', 'مرشد ومشرف طوال الرحلة', 'باقات مرنة لكل ميزانية'];
function geometry(w, h) {
  const narrow = w < 760;
  const aw = narrow ? Math.min(w * .66, 320) : Math.min(w * .27, 420, h * .44);
  const ah = narrow ? Math.min(h * .38, aw * 1.45) : Math.min(h * .58, aw * 1.46);
  const at = narrow ? Math.max(h * .3, 236) : Math.max(h * .15, 132);
  return { aw, ah, at, narrow };
}
export function ArchHero() {
  const sec = useRef(null), stage = useRef(null);
  const [g, setG] = useState({ aw: 380, ah: 540, at: 180, narrow: false });
  const [i, setI] = useState(0);
  const [fixedMode] = useState(still);
  const parts = String(content.home.title || '').replace(/[،,]\s*$/, '').trim().split(/\s+/);
  const cut = Math.ceil(parts.length / 2);
  useLayoutEffect(() => {
    const el = stage.current; if (!el) return;
    const f = () => setG(geometry(el.clientWidth, el.clientHeight));
    f(); addEventListener('resize', f); return () => removeEventListener('resize', f);
  }, []);
  const slides = list('home.slides', content.home.slides);
  useEffect(() => {
    if (fixedMode || slides.length < 2) return;
    const id = setInterval(() => setI(x => (x + 1) % slides.length), 5200);
    return () => clearInterval(id);
  }, [fixedMode, slides.length]);
  useScrub(sec, (p, el) => {
    const e = ease(clamp(p / .62)), f = clamp((p - .66) / .22);
    el.style.setProperty('--e', e.toFixed(4));
    el.style.setProperty('--f', f.toFixed(4));
    el.classList.toggle('ah-open', e > .3);
    el.classList.toggle('ah-done', f > .4);
  });
  const vars = { '--aw': g.aw + 'px', '--ah': g.ah + 'px', '--at': g.at + 'px' };
  const shot = slides[i % Math.max(1, slides.length)];
  const lead = content.home.lead;
  return (
    <Sec k="arch-hero" fixed className={'ah' + (fixedMode ? ' ah-still' : '')}>
      <div className="ah-track" ref={sec}>
        <div className="ah-stage" ref={stage} style={vars}>
          <div className="ah-sky" aria-hidden="true" />
          <div className="ah-halo" aria-hidden="true" />
          <svg className="ah-outline" aria-hidden="true" viewBox={`0 0 ${g.aw + 36} ${g.ah + 36}`} style={{ width: g.aw + 36, height: g.ah + 36 }}>
            <path pathLength="1" d={`M18 ${g.ah + 18} V${18 + g.aw / 2} A${g.aw / 2} ${g.aw / 2} 0 0 1 ${g.aw + 18} ${18 + g.aw / 2} V${g.ah + 18} Z`} />
          </svg>
          <div className="ah-window">
            {slides.map((s, k) => <Pic key={s.id} {...at(s)} src={s.src} p={pathOf(s, 'src')} alt={k === i ? s.place : ''} className={'ah-shot' + (k === i ? ' on' : '')} loading={k ? 'lazy' : 'eager'} fetchPriority={k ? undefined : 'high'} />)}
            <div className="ah-dim" />
          </div>
          <Prayer />
          <h1 className="ah-title">
            {editing ? <E p="home.title">{content.home.title}</E> : <>
              <span className="ah-w ah-w1">{parts.slice(0, cut).join(' ')}</span>
              <span className="ah-w ah-w2">{parts.slice(cut).join(' ')}</span>
            </>}
          </h1>
          <div className="ah-foot">
            <p className="ah-sub"><E p="home.subtitle">{content.home.subtitle}</E></p>
            <div className="ah-cta">
              <a className="btn btn-gold lg" href={waLink('السلام عليكم، أرغب في الاستفسار عن برامج الحج والعمرة.')} target="_blank" rel="noreferrer"><Icon name="whatsapp" /> <T>احجز استشارة مجانية</T></a>
              <a className="ah-soft" href="#/trips"><T>شاهد البرامج والعروض</T></a>
            </div>
          </div>
          {shot && <p className="ah-place" key={i} aria-live="polite">{shot.place}</p>}
          {editing && <div className="ah-add"><Add to="home.slides" label="صورة رئيسية" /></div>}
          <div className="ah-final">
            <p className="ah-final-k"><T>ترخيص رقم</T> <T force s="company">{brand.license}</T> <T>· الفئة (</T><T s="company">{brand.licenseClass}</T>)</p>
            <p className="ah-final-t"><E p="home.lead">{lead}</E></p>
            <a className="btn btn-gold lg" href={waLink('السلام عليكم، أرغب في حجز رحلة عمرة.')} target="_blank" rel="noreferrer"><Icon name="whatsapp" /> <T>ابدأ رحلتك برسالة</T></a>
            <Ticks k="home-points" className="ah-ticks" size={17} items={heroPoints} />
          </div>
          <div className="ah-hint" aria-hidden="true"><i /><span><T>مرّر لتنفتح النافذة</T></span></div>
        </div>
      </div>
    </Sec>
  );
}

/* ==================== شريط الرحلة: من يوم السفر إلى العودة ==================== */
const stations = [
  { img: real('september.jpg'), t: 'يوم السفر', d: 'نلتقي في المطار، ومشرف الرحلة معك من أول لحظة.' },
  { img: real('p4-12.jpg'), t: 'لبّيك اللهم لبّيك', d: 'تُحرم وتدخل المسجد الحرام، والمرشد يشرح كل خطوة من مناسك العمرة.' },
  { img: real('p2-03.jpg'), t: 'المسجد الحرام', d: 'الطواف والسعي مع المجموعة، ثم وقت هادئ للصلاة والدعاء.' },
  { img: real('p2-02.jpg'), t: 'المدينة المنورة', d: 'أيام في رحاب المسجد النبوي، والصلاة فيه كل يوم.' },
  { img: real('p4-10.jpg'), t: 'مسجد قباء', d: 'زيارة أول مسجد بُني في الإسلام والصلاة فيه ضمن برنامج المزارات.' },
  { img: real('p4-11.jpg'), t: 'جبل أحد', d: 'نقف عند جبل أحد، ونتعرف على تاريخ المكان مع المرشد.' },
  { img: real('p4-01.jpg'), t: 'العودة بالسلامة', d: 'تعود إلى أهلك مطمئنًا، ومعك ذكريات لا تُنسى.' },
];
const ar = n => n.toLocaleString('ar-EG');
export function JourneyReel() {
  const sec = useRef(null), stage = useRef(null), track = useRef(null);
  const [act, setAct] = useState(0);
  const [pinned, setPinned] = useState(false);
  useEffect(() => {
    if (still()) return;
    const mq = matchMedia('(min-width: 821px)');
    const f = () => setPinned(mq.matches); f();
    mq.addEventListener('change', f); return () => mq.removeEventListener('change', f);
  }, []);
  useLayoutEffect(() => {
    if (!pinned) return;
    const f = () => { const s = stage.current, t = track.current; if (s && t) sec.current.style.setProperty('--d', Math.max(0, t.scrollWidth - s.clientWidth) + 'px'); };
    f(); addEventListener('resize', f); return () => removeEventListener('resize', f);
  }, [pinned]);
  useScrub(sec, (p, el) => {
    if (!pinned) return;
    el.style.setProperty('--p', p.toFixed(4));
    setAct(clamp(Math.floor(p * (stations.length + .6)), 0, stations.length - 1));
  }, [pinned]);
  return (
    <Sec k="journey-reel" fixed className={'jr' + (pinned ? ' jr-pin' : '')} style={{ '--n': stations.length }}>
      <div className="jr-track" ref={sec}>
        <div className="jr-stage" ref={stage}>
          <div className="wrap jr-head">
            <h2><T>من يوم السفر حتى العودة، بالصور</T></h2>
            <p><T>صور حقيقية من رحلاتنا. هكذا تمضي أيامك من يوم السفر حتى العودة.</T></p>
          </div>
          <div className="jr-rail" ref={track}>
            <svg className="jr-path" viewBox="0 0 1000 120" preserveAspectRatio="none" aria-hidden="true"><path pathLength="1" d="M0 60 C 90 10, 160 110, 250 60 S 410 10, 500 60 S 660 110, 750 60 S 910 10, 1000 60" /></svg>
            {stations.map((s, k) => (
              <article key={s.t} className={'jr-card' + (k === act ? ' on' : '') + (k % 2 ? ' low' : '')}>
                <div className="jr-pic"><Thumb src={s.img} k={'station-' + k} alt={s.t} loading="lazy" /></div>
                <div className="jr-cap">
                  <span className="jr-n">{ar(k + 1)}</span>
                  <h3><T>{s.t}</T></h3>
                  <p><T>{s.d}</T></p>
                </div>
              </article>
            ))}
            <article className="jr-card jr-end">
              <span className="jr-end-mark" aria-hidden="true">✦</span>
              <h3><T>محطتك الأولى رسالة واتساب</T></h3>
              <p><T>أخبرنا بموعدك وعدد المسافرين، ونرسل لك البرنامج المناسب.</T></p>
              <a className="btn btn-gold lg" href={waLink('السلام عليكم، أرغب في معرفة برامج العمرة القادمة.')} target="_blank" rel="noreferrer"><Icon name="whatsapp" /> <T>اسأل عن الرحلة القادمة</T></a>
            </article>
          </div>
          {pinned && <div className="wrap jr-meter" aria-hidden="true">
            <b>{ar(act + 1)}</b><span>/ {ar(stations.length)}</span>
            <i><s /></i>
            <em><T>{stations[act].t}</T></em>
          </div>}
        </div>
      </div>
    </Sec>
  );
}

/* ==================== «من رحلاتنا»: جدار الذكريات ==================== */
const wallSets = [
  ['p1-01', 'p4-06', 'p1-06', 'p4-03', 'p1-10'],
  ['p4-12', 'p2-02', 'p4-09', 'p1-05', 'p4-05'],
  ['p1-02', 'p4-10', 'p2-03', 'p4-08', 'p3-02'],
  ['p4-04', 'p1-07', 'p4-13', 'p2-01', 'p4-01'],
  ['p1-04', 'p4-11', 'p3-01', 'p4-07', 'p1-03'],
  ['p4-02', 'p1-08', 'p2-02', 'p4-12', 'p1-09'],
];
export function MemoryWall({ films, photos, reviews, go }) {
  const box = useRef(null);
  const [quiet] = useState(still);
  useEffect(() => {
    const el = box.current; if (!el || quiet) return;
    let raf = 0, x = 0, y = 0;
    const move = e => { x = e.clientX / innerWidth - .5; y = e.clientY / innerHeight - .5; if (!raf) raf = requestAnimationFrame(() => { raf = 0; el.style.setProperty('--mx', x.toFixed(3)); el.style.setProperty('--my', y.toFixed(3)); }); };
    const io = new IntersectionObserver(([e]) => el.classList.toggle('mw-off', !e.isIntersecting));
    io.observe(el); el.addEventListener('pointermove', move);
    return () => { io.disconnect(); el.removeEventListener('pointermove', move); cancelAnimationFrame(raf); };
  }, [quiet]);
  const title = 'ذكريات تبقى في القلب';
  const shown = content.textOverrides['t|memories-hero:' + hash(title)] ?? title;
  return (
    <Sec k="memories-hero" fixed className={'mw' + (quiet ? ' mw-still' : '')}>
      <div className="mw-box" ref={box}>
        <div className="mw-wall" aria-hidden="true">
          {wallSets.map((set, c) => (
            <div className="mw-col" key={c} style={{ '--dur': (46 + (c % 3) * 12) + 's', '--dir': c % 2 ? 'reverse' : 'normal' }}>
              {[...set, ...set].map((n, k) => <img key={k} src={'real/thumbs/' + n + '.jpg'} alt="" loading={k < 3 ? 'eager' : 'lazy'} decoding="async" />)}
            </div>
          ))}
        </div>
        <div className="mw-shade" />
        <p className="mw-crumb"><a href="#/"><T>الرئيسية</T></a> / <T>من رحلاتنا</T></p>
        <div className="wrap mw-in">
          <h1 className="mw-title" aria-label={editing ? undefined : shown}>{editing ? <T>{title}</T> : shown.split(/\s+/).map((w, k) => <React.Fragment key={k}><span aria-hidden="true" style={{ '--i': k }}>{w}</span>{' '}</React.Fragment>)}</h1>
          <p className="mw-lead"><T>لا نصف لك الرحلة، نريك إياها. لقطات صوّرتها مجموعاتنا في مكة والمدينة، وكلمات كتبها ضيوفنا بعد العودة.</T></p>
          <nav className="mw-nav" aria-label="أقسام الصفحة">
            {films > 0 && <button type="button" onClick={() => go('films')}><Icon name="play" size={16} fill /><b>{ar(films)}</b><T>فيديوهات</T></button>}
            {photos > 0 && <button type="button" onClick={() => go('photos')}><Icon name="image" size={16} /><b>{ar(photos)}</b><T>صورة</T></button>}
            {reviews > 0 && <button type="button" onClick={() => go('reviews')}><Icon name="heart" size={16} fill /><b>{ar(reviews)}</b><T>شهادة</T></button>}
          </nav>
        </div>
        <button type="button" className="mw-scroll" onClick={() => go('films')} aria-label="انزل للفيديوهات"><i /></button>
      </div>
    </Sec>
  );
}

/* ==================== نهر الصور: صفّان يتحركان عكس بعض مع التمرير ==================== */
export function PhotoRiver({ k = 'river', top, bottom, line }) {
  const box = useRef(null);
  useEffect(() => {
    const el = box.current; if (!el || still()) return;
    let raf = 0;
    const f = () => { raf = 0; const r = el.getBoundingClientRect(); el.style.setProperty('--p', clamp((innerHeight - r.top) / (innerHeight + r.height)).toFixed(4)); };
    const q = () => { if (!raf) raf = requestAnimationFrame(f); };
    f(); addEventListener('scroll', q, { passive: true }); addEventListener('resize', q);
    return () => { removeEventListener('scroll', q); removeEventListener('resize', q); cancelAnimationFrame(raf); };
  }, []);
  const row = (names, cls) => <div className={'pr-row ' + cls} aria-hidden="true">{names.map((n, i) => <img key={n + i} src={'real/thumbs/' + n + '.jpg'} alt="" loading="lazy" decoding="async" className={i % 3 === 1 ? 'arch' : ''} />)}</div>;
  return (
    <Sec k={k} className={'pr' + (still() ? ' pr-still' : '')}>
      <div className="pr-box" ref={box}>
        {row(top, 'r1')}
        <p className="pr-line"><T>{line}</T></p>
        {row(bottom, 'r2')}
      </div>
    </Sec>
  );
}

/* ==================== مغناطيس الأزرار البرتقالية ==================== */
export function useMagnet(ref) {
  useEffect(() => {
    const root = ref.current;
    if (!root || still() || !matchMedia('(hover: hover) and (pointer: fine)').matches) return;
    let el = null;
    const move = e => {
      const hit = e.target.closest?.('.btn-gold');
      if (hit !== el) { if (el) { el.style.setProperty('--bx', '0px'); el.style.setProperty('--by', '0px'); } el = hit; }
      if (!el) return;
      const r = el.getBoundingClientRect();
      el.style.setProperty('--bx', ((e.clientX - r.left - r.width / 2) * .25).toFixed(1) + 'px');
      el.style.setProperty('--by', ((e.clientY - r.top - r.height / 2) * .35).toFixed(1) + 'px');
    };
    const leave = () => { if (el) { el.style.setProperty('--bx', '0px'); el.style.setProperty('--by', '0px'); el = null; } };
    root.addEventListener('pointermove', move); root.addEventListener('pointerleave', leave);
    return () => { root.removeEventListener('pointermove', move); root.removeEventListener('pointerleave', leave); };
  }, []);
}

/* ==================== كلام ضيوفنا: اقتباس كبير يظهر كلمة كلمة، وشريط اقتباسات قصيرة ==================== */
export function VoicesStage({ quotes }) {
  const pool = quotes.filter(q => q.text.length > 50 && q.text.length < 260);
  const [i, setI] = useState(0);
  const [hold, setHold] = useState(false);
  useEffect(() => {
    if (still() || hold || pool.length < 2) return;
    const id = setTimeout(() => setI(x => (x + 1) % pool.length), 9000);
    return () => clearTimeout(id);
  }, [i, hold, pool.length]);
  if (!pool.length) return null;
  const q = pool[i];
  const strip = [...pool, ...pool];
  return (
    <Sec k="voices-stage" className="vs" id="reviews">
      <div className="wrap vs-in">
        <h2 className="vs-title"><T>بكلماتهم هم</T></h2>
        <p className="vs-sub"><T>رسائل وصلتنا من ضيوفنا بعد العودة، كما كتبوها.</T></p>
        <figure className="vs-quote" onMouseEnter={() => setHold(true)} onMouseLeave={() => setHold(false)}>
          <span className="vs-mark" aria-hidden="true">”</span>
          <blockquote key={i} dir="auto" aria-live="polite">{q.text.split(/\s+/).map((w, k) => <span key={k} style={{ '--i': k }}>{w} </span>)}</blockquote>
          <figcaption key={'n' + i}><b dir="auto">{q.name}</b></figcaption>
          {!still() && <i className="vs-time" key={'t' + i} style={{ animationPlayState: hold ? 'paused' : 'running' }} aria-hidden="true" />}
        </figure>
        <div className="vs-nav">
          <button type="button" onClick={() => setI(x => (x - 1 + pool.length) % pool.length)} aria-label="الشهادة السابقة"><Icon name="arrow" size={20} className="flip" /></button>
          <span dir="ltr">{i + 1} / {pool.length}</span>
          <button type="button" onClick={() => setI(x => (x + 1) % pool.length)} aria-label="الشهادة التالية"><Icon name="arrow" size={20} /></button>
        </div>
      </div>
      <div className="vs-strip">
        <div className="vs-track">
          {strip.map((s, k) => {
            const n = k % pool.length;
            return <button type="button" key={k} className={'vs-card' + (n === i ? ' on' : '')} tabIndex={k < pool.length ? 0 : -1} aria-hidden={k >= pool.length ? 'true' : undefined} onClick={() => { setI(n); scrollTo({ top: scrollY + document.querySelector('.vs-quote').getBoundingClientRect().top - 140, behavior: still() ? 'auto' : 'smooth' }); }}>
              <span dir="auto">{s.text}</span><b dir="auto">{s.name}</b>
            </button>;
          })}
        </div>
      </div>
    </Sec>
  );
}
