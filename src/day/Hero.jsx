import React, { useEffect, useRef, useState } from 'react';
import { T, E, Sec, useMedia } from '../editable';
import { content, editing } from '../content';
import { Icon, waLink } from '../ui';
import { brand } from '../data';
import { real } from '../real-media';
import './hero.css';

/* ==========================================================
   الواجهة «الفجر»
   ١) أول ما الصفحة تفتح (أو أول ما باب الكعبة يتفتح): الصورة بتبدأ بزرقة ما قبل الفجر، والنور بيطلع ويدفى،
      والعنوان بيظهر سطر سطر. مرة واحدة، حوالي ثانيتين، والزرار ظاهر من البداية تقريبًا.
   ٢) مع التمرير الطبيعي (من غير تثبيت للصفحة): الكلام بيطلع أسرع من الصورة (عمق)، والكاميرا بتقرب شوية،
      ونور النهار الكريمي بيطلع من تحت لحد ما الصورة تذوب في خلفية «اختر رحلتك».
   ٣) ثلاث مشاهد حقيقية بتتبدل بهدوء كل 7 ثواني (بتقف لو التبويب مخفي أو الزائر واقف على الاختيارات).
   على الموبايل صور طولية مناسبة. مع «تقليل الحركة» أو في وضع التعديل: كل حاجة ثابتة وكاملة.
   الصور بنفس عناوين صور الواجهة القديمة في اللوحة (gate-…) فأي صورة مريم غيرتها بتفضل.
   ========================================================== */
const DUR = 7000;
const scenes = [
  { k: 'umrah', label: 'مكة المكرمة', src: real('p1-03.jpg'), show: real('p2-03.jpg'), m: real('p1-01.jpg'), pos: '50% 55%', mpos: '50% 42%', place: 'المسجد الحرام، مكة المكرمة', ours: true },
  { k: 'madinah', label: 'المدينة المنورة', src: real('p1-06.jpg'), m: real('p3-02.jpg'), pos: '50% 64%', mpos: '62% 50%', place: 'المسجد النبوي، المدينة المنورة', ours: true },
  { k: 'memories', label: 'من رحلاتنا', src: real('p4-12.jpg'), show: real('p4-06.jpg'), m: real('p4-08.jpg'), pos: '50% 42%', mpos: '50% 30%', place: 'ضيوفنا في المسجد الحرام', ours: true },
];
const still = () => editing || (typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches);

// src = عنوان الصورة في اللوحة (ثابت عشان تعديلات مريم القديمة تفضل شغالة)، show = الصورة اللي بتظهر لو ماتغيرتش
function Shot({ s, on, first }) {
  const m = useMedia(s.src, { k: 'gate-' + s.k });
  if (!m.src || (m.hidden && !editing)) return null;
  return (
    <picture className={'dn-shot' + (on ? ' on' : '')}>
      {/* لو مريم غيرت الصورة من اللوحة، بتظهر على الموبايل كمان */}
      {!m.changed && s.m && <source media="(max-width: 760px)" srcSet={s.m} />}
      <img src={m.changed ? m.src : s.show || m.src} alt="" style={{ objectPosition: m.pos || s.pos, '--mpos': m.changed ? m.pos || s.pos : s.mpos }} loading={first ? 'eager' : 'lazy'} fetchPriority={first ? 'high' : undefined} decoding="async" {...m.attrs} />
    </picture>
  );
}

export function DayHero() {
  const ref = useRef(null);
  const [i, setI] = useState(0);
  const [moving] = useState(() => !still());
  const [phase, setPhase] = useState(() => (still() ? 'lit' : 'pre'));
  const [hold, setHold] = useState(false);
  const [paused, setPaused] = useState(false);
  const [hidden, setHidden] = useState(false);

  // الفجر: يبدأ أول ما الصفحة تبان، أو أول ما باب الكعبة يتفتح لو المقدمة ظاهرة
  useEffect(() => {
    if (phase !== 'pre') return;
    const root = document.documentElement;
    let done = false;
    const go = () => { if (done) return; done = true; requestAnimationFrame(() => requestAnimationFrame(() => setPhase('dawn'))); };
    if (!root.classList.contains('door')) { go(); return; }
    const mo = new MutationObserver(() => { if (!root.classList.contains('door')) go(); });
    mo.observe(root, { attributes: true, attributeFilter: ['class'] });
    const safety = setTimeout(go, 3500);
    return () => { mo.disconnect(); clearTimeout(safety); };
  }, [phase]);

  useEffect(() => {
    const v = () => setHidden(document.hidden);
    document.addEventListener('visibilitychange', v);
    return () => document.removeEventListener('visibilitychange', v);
  }, []);

  // الذوبان في نور النهار مع التمرير: متغير واحد --p من 0 لـ 1، بيتحسب بس والواجهة ظاهرة
  useEffect(() => {
    const el = ref.current;
    if (!el || still()) return;
    let raf = 0, inView = true;
    const set = () => { raf = 0; const h = el.offsetHeight || 1; const p = Math.min(1, Math.max(0, scrollY / h)); el.style.setProperty('--p', p.toFixed(4)); };
    const onScroll = () => { if (inView && !raf) raf = requestAnimationFrame(set); };
    const io = new IntersectionObserver(([e]) => { inView = e.isIntersecting; if (inView) onScroll(); }, { threshold: 0 });
    io.observe(el); set();
    addEventListener('scroll', onScroll, { passive: true });
    addEventListener('resize', onScroll);
    return () => { io.disconnect(); removeEventListener('scroll', onScroll); removeEventListener('resize', onScroll); cancelAnimationFrame(raf); };
  }, []);

  const next = () => setI(x => (x + 1) % scenes.length);
  const title = String(content.home.title || '').replace(/[،,]\s*$/, '').trim();
  const cur = scenes[i];

  return (
    <Sec k="arch-hero" fixed className={'dn-hero ' + phase + (moving ? ' moving' : ' still') + (hold || hidden || paused ? ' hold' : '')}>
      <div className="dn-hero-frame" ref={ref} style={{ '--dur': DUR + 'ms' }}>
        <div className="dn-hero-media" aria-hidden="true">
          <div className="dn-hero-cam">
            {scenes.map((s, k) => <Shot key={s.k} s={s} on={k === i} first={k === 0} />)}
          </div>
          <i className="dn-hero-shade" />
          <i className="dn-hero-predawn" />
          <i className="dn-hero-sun" />
          <i className="dn-hero-bloom" />
        </div>
        <i className="dn-hero-veil" aria-hidden="true" />

        <div className="dn-wrap dn-hero-in">
          <div className="dn-hero-copy">
            <h1 className="dn-hero-title">
              <span className="dn-l1">{editing ? <E p="home.title">{content.home.title}</E> : title}</span>
              <span className="dn-l2"><E p="home.subtitle">{content.home.subtitle}</E></span>
            </h1>
            <div className="dn-hero-cta">
              <a className="btn btn-gold lg" href={waLink('السلام عليكم، أرغب في الاستفسار عن برامج الحج والعمرة.')} target="_blank" rel="noreferrer"><Icon name="whatsapp" /> <T>احجز استشارة مجانية</T></a>
              <div className="dn-direct" role="group" aria-label="اختر نوع رحلتك"><a href="#/umrah"><T>العمرة</T><Icon name="arrow" size={17}/></a><a href="#/hajj"><T>الحج</T><Icon name="arrow" size={17}/></a></div>
            </div>
            <p className="dn-hero-trust"><Icon name="shield" size={17} /> <span><T>شركة مرخصة برقم</T> <b><T force s="company">{brand.license}</T></b> <T>الفئة (</T><T s="company">{brand.licenseClass}</T>)</span><span className="dn-dot" aria-hidden="true" /><a href={'tel:' + brand.hotline}><Icon name="phone" size={16} /> <T>الخط الساخن</T> <b dir="ltr">{brand.hotline}</b></a></p>
          </div>
        </div>

        <div className="dn-wrap dn-hero-foot">
          <p className="dn-hero-place" aria-live="polite" key={cur.k}><Icon name="pin" size={15} /> <span>{cur.place}</span>{cur.ours && <em><T>من رحلاتنا</T></em>}</p>
          {scenes.length > 1 && (
            <div className="dn-hero-scenes" role="group" aria-label="مشاهد من رحلاتنا" onMouseEnter={() => setHold(true)} onMouseLeave={() => setHold(false)} onFocusCapture={() => setHold(true)} onBlurCapture={e => { if (!e.currentTarget.contains(e.relatedTarget)) setHold(false); }}>
              {moving && <button type="button" className="dn-pause" aria-label={paused ? "تشغيل تبديل الصور" : "إيقاف تبديل الصور"} aria-pressed={paused} onClick={() => setPaused(x => !x)}><Icon name={paused ? "play" : "pause"} size={19}/></button>}
              {scenes.map((s, k) => (
                <button key={s.k} type="button" className={k === i ? 'on' : ''} aria-pressed={k === i} onClick={() => setI(k)}>
                  <span className="dn-bar">{moving && k === i ? <i key={i} onAnimationEnd={next} /> : <i />}</span>
                  
                  <span><T>{s.label}</T></span>
                </button>
              ))}
            </div>
          )}
        </div>
      </div>
    </Sec>
  );
}
