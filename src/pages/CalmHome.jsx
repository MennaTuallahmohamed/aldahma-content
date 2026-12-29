import React, { useEffect, useRef, useState } from 'react';
import { T, E, R, Pic, Sec, Add, list, at, pathOf, useMedia, hash } from '../editable';
import { content, editing } from '../content';
import { Icon, Counter, waLink, useInView } from '../ui';
import { brand, services, why } from '../data';
import { real } from '../real-media';
import { testimonials } from '../testimonials';
import '../calm.css';

/* الرئيسية الهادئة: الشركة، ما نقدمه، ولماذا نحن. الصور والفيديوهات والتعليقات في صفحة «من رحلاتنا». */
const still = () => editing || (typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches);

/* ---------- البطل: نافذة المحراب، وصور حقيقية تتبدل بهدوء ---------- */
const heroShots = [
  { src: real('p1-07.jpg'), place: 'الكعبة المشرفة', line: 'من بين أروقة المسجد الحرام' },
  { src: real('p1-01.jpg'), place: 'صحن المطاف', line: 'من رحلاتنا' },
  { src: real('p2-02.jpg'), place: 'المسجد النبوي', line: 'سكينة المدينة المنورة', pos: '62% center' },
  { src: real('p1-10.jpg'), place: 'المسجد الحرام', line: 'من أعلى، كما رآه ضيوفنا' },
];
export function CalmHero() {
  const [i, setI] = useState(0);
  useEffect(() => {
    if (still()) return;
    const id = setInterval(() => setI(x => (x + 1) % heroShots.length), 6500);
    return () => clearInterval(id);
  }, []);
  const s = heroShots[i];
  const goAbout = e => { e.preventDefault(); document.getElementById('about')?.scrollIntoView({ behavior: still() ? 'auto' : 'smooth' }); };
  return (
    <Sec k="calm-hero" fixed className="ch">
      <div className="ch-glow" aria-hidden="true" />
      <div className="wrap ch-in">
        <div className="ch-copy">
          <p className="ch-kicker"><span className="ch-star" aria-hidden="true">✦</span><T>الدهمة للسياحة</T><i aria-hidden="true" /><T>صدق نرتقي به</T></p>
          <h1>
            <span className="ch-l1"><E p="home.title">{content.home.title}</E></span>
            <span className="ch-l2"><E p="home.subtitle">{content.home.subtitle}</E></span>
          </h1>
          <p className="ch-lead"><E p="home.lead">{content.home.lead}</E></p>
          <div className="ch-cta">
            <a className="btn btn-gold lg" href={waLink('السلام عليكم، أرغب في الاستفسار عن برامج الحج والعمرة.')} target="_blank" rel="noreferrer"><Icon name="whatsapp" /> <T>احجز استشارة مجانية</T></a>
            <a className="ch-soft" href="#about" onClick={goAbout}><T>تعرّف علينا</T> <Icon name="arrow" size={18} /></a>
          </div>
          <ul className="ch-trust">
            <li><Icon name="shield" size={17} /><T>ترخيص رقم</T> <T force s="company">{brand.license}</T> <T>· الفئة (</T><T s="company">{brand.licenseClass}</T>)</li>
            <li><Icon name="users" size={17} /><T>مرشد ديني ومشرف إداري مع كل مجموعة</T></li>
          </ul>
        </div>
        <div className="ch-stage">
          <div className="ch-frame" aria-hidden="true" />
          <div className="ch-arch">
            {heroShots.map((h, k) => (
              <Pic key={h.src} k={'shot-' + k} src={h.src} alt={k === i ? h.place : ''} className={'ch-shot' + (k === i ? ' on' : '')} style={{ objectPosition: h.pos || 'center' }} loading={k ? 'lazy' : 'eager'} fetchPriority={k ? undefined : 'high'} />
            ))}
            <div className="ch-veil" />
          </div>
          <div className="ch-cap" key={i} aria-live="polite"><small><T>{s.line}</T></small><b><T>{s.place}</T></b></div>
          <div className="ch-dots" role="tablist" aria-label="الصور">
            {heroShots.map((h, k) => <button key={k} type="button" role="tab" aria-selected={k === i} aria-label={h.place} className={k === i ? 'on' : ''} onClick={() => setI(k)}><i /></button>)}
          </div>
        </div>
      </div>
      <a className="ch-scroll" href="#about" onClick={goAbout} aria-label="انزل لتتعرف علينا"><i /></a>
    </Sec>
  );
}

/* ---------- من نحن: الكلمات تضيء وأنت تقرأ ---------- */
const story = 'نحن الدهمة للسياحة. منذ أكثر من سبعة عشر عامًا نرافق ضيوف الرحمن إلى مكة والمدينة، نختار لهم الفندق والطيران والنقل بأنفسنا، ونصحب كل مجموعة بمرشد ديني ومشرف إداري، حتى يعودوا إلى أهلهم بالسلامة.';
function LitWords({ text, scope }) {
  const ref = useRef(null);
  const [p, setP] = useState(still() ? 1 : 0);
  const value = content.textOverrides['t|' + scope + ':' + hash(text)] ?? text;
  useEffect(() => {
    if (still()) return;
    let raf = 0;
    const f = () => { raf = 0; const el = ref.current; if (!el) return; const r = el.getBoundingClientRect(); setP(Math.min(1, Math.max(0, (innerHeight * .88 - r.top) / (r.height + innerHeight * .42)))); };
    const q = () => { if (!raf) raf = requestAnimationFrame(f); };
    f(); addEventListener('scroll', q, { passive: true }); addEventListener('resize', q);
    return () => { removeEventListener('scroll', q); removeEventListener('resize', q); cancelAnimationFrame(raf); };
  }, []);
  if (editing) return <p className="ab-words"><T>{text}</T></p>;
  const words = value.split(/\s+/), lit = p * words.length * 1.08;
  return <p className="ab-words" ref={ref} aria-label={value}>{words.map((w, k) => <span key={k} aria-hidden="true" className={k < lit ? 'lit' : ''}>{w} </span>)}</p>;
}
export function AboutIntro({ stats = true }) {
  const [ref, seen] = useInView({ threshold: .3 });
  return (
    <Sec k="home-about" className={'sec ab-intro' + (seen ? ' seen' : '')} id="about">
      <div className="wrap ab-intro-in">
        <p className="calm-kicker"><T>من نحن</T></p>
        <LitWords text={story} scope="home-about" />
        <p className="ab-sign"><span><E p="siteSettings.motto">{brand.motto}</E></span><svg viewBox="0 0 220 18" aria-hidden="true"><path d="M2 12 C60 2 150 2 218 10" /></svg></p>
        {stats ? <div className="ab-stats" ref={ref}>
          {list('home.stats', content.home.stats).map(s => (
            <div key={s.id} {...at(s)}><Counter to={s.n} suffix={s.suffix} plain={/ترخيص/.test(s.label)} /><span><R o={s} f="label" /></span></div>
          ))}
        </div> : <div ref={ref} className="ab-gap" />}
        <a className="calm-link" href="#/about"><T>اعرف قصتنا كاملة</T> <Icon name="arrow" size={16} /></a>
      </div>
    </Sec>
  );
}

/* ---------- ماذا نقدم: قائمة هادئة وصورة تتبدل في نافذة المحراب ---------- */
const mark = (path, id) => editing ? { 'data-item': path + '#' + id } : {};
export function Offer() {
  const rows = services;
  const [cur, setCur] = useState(0);
  const s = rows[Math.min(cur, rows.length - 1)];
  return (
    <Sec k="home-offer" className="sec offer" id="services">
      <div className="wrap">
        <div className="calm-head">
          <p className="calm-kicker"><T>ماذا نقدّم</T></p>
          <h2><T>كل ما تحتاجه رحلتك، تحت مظلة واحدة</T></h2>
          <p><T>من التذكرة إلى الغرفة إلى الطواف، نتولى التفاصيل حتى تتفرغ للمعنى.</T></p>
        </div>
        <div className="offer-grid">
          <div className="offer-window" aria-hidden="true">
            {rows.map((x, k) => <Pic key={x.id || x.t} src={x.img} p={'editorialServices#' + x.id + '.image'} alt="" loading="lazy" className={k === cur ? 'on' : ''} style={{ objectPosition: x.pos || 'center' }} />)}
            {s && <span className="offer-badge" key={cur}>{String(cur + 1).padStart(2, '0')}</span>}
          </div>
          <ol className="offer-list">
            {rows.map((x, k) => (
              <li key={x.id || x.t} {...mark('editorialServices', x.id)}>
                <a href={'#' + x.to} className={k === cur ? 'on' : ''} onMouseEnter={() => setCur(k)} onFocus={() => setCur(k)}>
                  <span className="offer-n">{String(k + 1).padStart(2, '0')}</span>
                  <span className="offer-pic"><Pic src={x.img} p={'editorialServices#' + x.id + '.image'} alt="" loading="lazy" style={{ objectPosition: x.pos || 'center' }} /></span>
                  <span className="offer-t"><b><E p={'editorialServices#' + x.id + '.title'}>{x.t}</E></b><small><E p={'editorialServices#' + x.id + '.summary'}>{x.d}</E></small></span>
                  <Icon name="arrowUp" size={20} className="offer-go" />
                </a>
              </li>
            ))}
          </ol>
        </div>
        <Add to="editorialServices" label="خدمة" />
      </div>
    </Sec>
  );
}

/* ---------- لماذا الدهمة: وعود قليلة وواضحة ---------- */
const whyIcons = ['shield', 'star', 'hotel', 'users', 'compass', 'phone'];
export function Promises() {
  const [ref, seen] = useInView({ threshold: .2 });
  return (
    <Sec k="home-why" className={'sec promise' + (seen ? ' seen' : '')}>
      <div className="wrap" ref={ref}>
        <div className="calm-head">
          <p className="calm-kicker"><T>لماذا الدهمة</T></p>
          <h2><T>لأن هذه الرحلة لا تحتمل التجربة</T></h2>
          <p><T>ولأننا نعرف ما تحتاجه قبل أن تسأل.</T></p>
        </div>
        <ul className="promise-grid">
          {why.map(([t, d, id], k) => (
            <li key={id || t} {...mark('editorialWhy', id)} style={{ '--i': k }}>
              <span className="promise-ic"><Icon name={whyIcons[k % whyIcons.length]} size={22} /></span>
              <h3><E p={'editorialWhy#' + id + '.title'}>{t}</E></h3>
              <p><E p={'editorialWhy#' + id + '.summary'}>{d}</E></p>
            </li>
          ))}
        </ul>
        <Add to="editorialWhy" label="ميزة" />
      </div>
    </Sec>
  );
}

/* ---------- دعوة هادئة لصفحة «من رحلاتنا» ---------- */
const teaserQuotes = testimonials.filter(t => t.text.length > 60 && t.text.length < 190);
export function MemoriesTeaser() {
  const box = useRef(null), vid = useRef(null);
  const film = useMedia(real('whatsapp-1.mp4'), { k: 'film', kind: 'video' });
  const poster = useMedia(real('p1-03.jpg'), { k: 'poster' });
  const [q, setQ] = useState(0);
  useEffect(() => {
    const v = vid.current, el = box.current; if (!v || !el || still()) return;
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) v.play().catch(() => {}); else v.pause(); }, { threshold: .15 });
    io.observe(el); return () => io.disconnect();
  }, [film.src]);
  useEffect(() => {
    if (still() || !teaserQuotes.length) return;
    const id = setInterval(() => setQ(x => (x + 1) % teaserQuotes.length), 7000);
    return () => clearInterval(id);
  }, []);
  const t = teaserQuotes[q];
  return (
    <Sec k="home-memories" className="sec mt">
      <div className="wrap">
        <div className="mt-window" ref={box}>
          {film.src && !(film.hidden && !editing) && !still() ?
            <video ref={vid} src={film.src} poster={poster.src} muted loop playsInline preload="metadata" aria-hidden="true" {...film.attrs} /> :
            <Pic src={real('p1-03.jpg')} k="poster" alt="" loading="lazy" />}
          <div className="mt-shade" />
          <div className="mt-copy">
            <p className="calm-kicker light"><T>من رحلاتنا</T></p>
            <h2><T>لحظات حقيقية عاشها ضيوفنا</T></h2>
            <p><T>فيديوهات وصور من رحلاتنا إلى مكة والمدينة، وما كتبه ضيوفنا بعد العودة.</T></p>
            <a className="btn btn-gold lg" href="#/memories"><Icon name="play" size={18} fill /> <T>شاهد رحلاتنا</T></a>
          </div>
        </div>
        {t && <figure className="mt-quote">
          <span className="mt-q" aria-hidden="true">”</span>
          <blockquote key={q} dir="auto">{t.text}</blockquote>
          <figcaption><b dir="auto">{t.name}</b><a href="#/memories" className="calm-link"><T>اقرأ كل الشهادات</T> <Icon name="arrow" size={16} /></a></figcaption>
        </figure>}
      </div>
    </Sec>
  );
}
