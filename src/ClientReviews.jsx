import React, { useEffect, useRef, useState } from 'react';
import { editing } from './content';
import { T, R, Sec, Add, rowsOf, at } from './editable';
import { Icon, useInView } from './ui';
import { Lightbox } from './Lightbox';
import { clientReviews } from './client-reviews';
import './client-reviews.css';

/* «تجارب عملائنا»: تقييمات Google حقيقية منقولة كما هي (src/client-reviews.js).
   مريم تعدل وتضيف وتخفي من اللوحة: قائمة client-reviews، و«كل البيانات» فيها «ظاهر في الموقع» و«إظهار الاسم» و«عرض صورة التقييم».
   مفيش متوسط تقييم ولا عدد تقييمات محسوب هنا. */
export const GOOGLE_PLACE = 'https://www.google.com/maps/place/%D8%A7%D9%84%D8%AF%D9%87%D9%85%D8%A9+%D9%84%D9%84%D8%B3%D9%8A%D8%A7%D8%AD%D8%A9+-+%D9%85%D8%AF%D9%8A%D9%86%D8%A9+%D9%86%D8%B5%D8%B1/@30.0550918,31.3482236,17z/data=!4m8!3m7!1s0x14583f000e0b5943:0x88e9c57cd4633513!8m2!3d30.0550918!4d31.3482236!9m1!1b1!16s%2Fg%2F11w4td4nlx';

const on = v => v !== 'no';
const starsOf = r => Math.max(1, Math.min(5, Math.round(Number(r.stars) || 5)));
const nameOf = r => (on(r.showName) && String(r.name || '').trim()) || '';
const shotsOf = r => on(r.showShot) && on(r.showName) ? [r.shot, r.shot2].filter(Boolean) : [];
const flat = t => String(t || '').replace(/\s+/g, ' ').trim();
const LIMIT = 175;
function excerpt(t) {
  const s = flat(t); if (s.length <= LIMIT + 25) return s;
  const cut = s.slice(0, LIMIT), sp = cut.lastIndexOf(' ');
  return (sp > 120 ? cut.slice(0, sp) : cut) + '…';
}
const isLong = r => flat(r.text).length > LIMIT + 25;

const star = 'M12 2.8l2.8 5.8 6.4.9-4.6 4.5 1.1 6.3L12 17.3l-5.7 3 1.1-6.3-4.6-4.5 6.4-.9Z';
export function Stars({ n = 5, size = 20 }) {
  return (
    <span className="cr-stars" role="img" aria-label={`${n} من 5 نجوم`}>
      {[1, 2, 3, 4, 5].map(i => <svg key={i} width={size} height={size} viewBox="0 0 24 24" className={i <= n ? 'on' : ''} aria-hidden="true"><path d={star} /></svg>)}
    </span>
  );
}

function Who({ r }) {
  const name = nameOf(r), first = name ? [...name.replace(/^م\.?\s+/, '')][0].toUpperCase() : '';
  return (
    <div className="cr-who">
      <span className={'cr-av' + (first ? '' : ' anon')} aria-hidden="true">{first || '«'}</span>
      <span className="cr-name">
        <b>{editing ? <R o={r} f="name" /> : name || <T>صاحب التقييم</T>}</b>
        <small><T>تقييم على خرائط Google</T></small>
      </span>
    </div>
  );
}

function Card({ r, i, open, view }) {
  const shots = shotsOf(r), long = isLong(r), hidden = !on(r.show);
  return (
    <article className={'cr-card' + (hidden ? ' off' : '')} style={{ '--i': i % 6 }} {...at(r)}>
      {editing && (hidden || !on(r.showName)) && <p className="cr-flag">{hidden ? 'مخفي عن الزوار. من «كل البيانات» خلّي «ظاهر في الموقع» = نعم.' : 'الاسم مخفي عن الزوار.'}</p>}
      <div className="cr-top"><Stars n={starsOf(r)} /><span className="cr-when">{editing ? <R o={r} f="when" /> : r.when}</span></div>
      <blockquote className="cr-text">{editing ? <R o={r} f="text" /> : excerpt(r.text)}</blockquote>
      <Who r={r} />
      {(long || shots.length > 0) && !editing && (
        <div className="cr-acts">
          {long && <button type="button" className="cr-btn" onClick={() => open(r)}><T>اقرأ التقييم كاملًا</T></button>}
          {shots.length > 0 && <button type="button" className="cr-btn ghost" onClick={() => view(r)}><Icon name="image" size={18} /><T>صورة التقييم الأصلية</T></button>}
        </div>
      )}
    </article>
  );
}

// التقييم كامل بخط كبير، وزر واحد واضح للإغلاق
function Full({ r, close, view }) {
  const d = useRef(null), shots = shotsOf(r);
  useEffect(() => { const x = d.current; if (x && !x.open) x.showModal(); }, []);
  return (
    <dialog ref={d} className="cr-dlg" aria-label="التقييم كاملًا" onClose={close} onClick={e => { if (e.target === d.current) d.current.close(); }}>
      <div className="cr-dlg-in">
        <button type="button" className="cr-x" onClick={() => d.current.close()} aria-label="إغلاق"><Icon name="close" size={22} /></button>
        <div className="cr-top"><Stars n={starsOf(r)} size={22} /><span className="cr-when">{r.when}</span></div>
        <div className="cr-full">{String(r.text).trim()}</div>
        <Who r={r} />
        <div className="cr-acts">
          {shots.length > 0 && <button type="button" className="cr-btn ghost" onClick={() => view(r)}><Icon name="image" size={18} /><T>صورة التقييم الأصلية</T></button>}
          <button type="button" className="cr-btn" onClick={() => d.current.close()}><T>إغلاق</T></button>
        </div>
      </div>
    </dialog>
  );
}

// صوت واحد في المرة: الكلام كبير ومقروء، وصورة التقييم الأصلية جنبه زي ورقة
function Voice({ rows, n, setAt, open, view }) {
  const r = rows[n], shots = shotsOf(r), name = nameOf(r), text = useRef(null), [cut, setCut] = useState(false);
  useEffect(() => { const e = text.current, f = () => e && setCut(e.scrollHeight > e.clientHeight + 4); f(); document.fonts?.ready.then(f); addEventListener('resize', f); return () => removeEventListener('resize', f); }, [n]);
  return (
    <div className={'cv' + (shots.length ? '' : ' solo')}>
      <figure className="cv-said" key={r.id} {...at(r)}>
        <Stars n={starsOf(r)} size={26} />
        <blockquote ref={text}>{String(r.text).trim().replace(/\n\s*\n/g, '\n')}</blockquote>
        {cut && <button type="button" className="cv-more" onClick={() => open(r)}><T>اقرأ التقييم كاملًا</T></button>}
        <figcaption><b>{name || <T>صاحب التقييم</T>}</b><span><T>على خرائط Google</T>، {r.when}</span></figcaption>
      </figure>
      {shots.length > 0 && <button type="button" className="cv-shot" key={r.id + 's'} onClick={() => view(r)} aria-label="كبّر صورة التقييم الأصلية"><img src={shots[0]} alt="" loading="lazy" decoding="async" /><span><Icon name="image" size={18} /> <T>صورة التقييم الأصلية</T></span></button>}
      <nav aria-label="تصفح التقييمات"><button type="button" disabled={!n} onClick={() => setAt(n - 1)}><T>السابق</T></button><span dir="ltr" aria-live="polite">{n + 1} / {rows.length}</span><button type="button" disabled={n === rows.length - 1} onClick={() => setAt(n + 1)}><T>التالي</T></button></nav>
    </div>
  );
}

export default function ClientReviews({ k = 'client-reviews', limit = 6, more = true, title = 'تجارب عملائنا', id = 'experiences', variant = 'grid' }) {
  const rows = rowsOf('client-reviews', clientReviews, 0);
  const visible = editing ? rows : rows.filter(r => on(r.show) && flat(r.text));
  const [all, setAll] = useState(false), [full, setFull] = useState(null), [shot, setShot] = useState(null), [index, setIndex] = useState(null);
  const [active, setActive] = useState(0);
  const [ref, seen] = useInView({ threshold: 0.12 });
  if (!visible.length && !editing) return null;
  const shown = all || editing ? visible : visible.slice(0, limit);
  const spot = variant === 'spotlight' && !editing && !all, voice = variant === 'voice' && !editing && !all, single = variant !== 'grid';
  const selected = Math.min(active, visible.length - 1);
  const view = r => { const name = nameOf(r); setShot(shotsOf(r).map((src, n, a) => ({ src, title: (name ? 'تقييم ' + name : 'التقييم') + ' كما ظهر على خرائط Google' + (a.length > 1 ? ` (جزء ${n + 1})` : '') }))); setIndex(0); };
  return (
    <Sec k={k} className={'cr'+(variant==='spotlight'?' cr-spot':variant==='voice'?' cr-voice':'')} id={id}>
      <div className="cr-in">
        <header className="cr-head">
          <p className="cr-kick"><i aria-hidden="true" /><T>من تقييمات Google</T></p>
          <h2><T>{title}</T></h2>
          <p className="cr-lead"><T>كلام عملائنا كما كتبوه على خرائط Google، من غير تعديل.</T></p>
        </header>
        {voice ? <Voice rows={visible} n={selected} setAt={setActive} open={setFull} view={view} /> : spot ? <div className="cr-feature-layout" ref={ref}>
          <div className="cr-feature-main">
            <span className="cr-quote-mark" aria-hidden="true">❝</span>
            <Card key={visible[selected].id} r={visible[selected]} i={0} open={setFull} view={view}/>
            <nav className="cr-slide-controls" aria-label="تصفح تقييمات العملاء">
              <button type="button" className="cr-btn ghost" disabled={selected===0} onClick={()=>setActive(selected-1)}>السابق</button>
              <span aria-live="polite" dir="ltr">{selected+1} / {visible.length}</span>
              <button type="button" className="cr-btn ghost" disabled={selected===visible.length-1} onClick={()=>setActive(selected+1)}>التالي</button>
            </nav>
          </div>
          <div className="cr-feature-side">
            {visible.slice(Math.floor(selected/3)*3,Math.floor(selected/3)*3+3).map((r,i)=>{
              const n=Math.floor(selected/3)*3+i;
              return <button type="button" className={'cr-preview'+(n===selected?' selected':'')} key={r.id} aria-pressed={n===selected} onClick={()=>setActive(n)}><Stars n={starsOf(r)} size={15}/><b>{nameOf(r)||'صاحب التقييم'}</b><small>{excerpt(r.text)}</small></button>
            })}
          </div>
        </div> : <div ref={ref} className={'cr-grid' + (seen ? ' in' : '')}>
          {shown.map((r, i) => <Card key={r.id} r={r} i={i} open={setFull} view={view} />)}
        </div>}
        <Add to="lists.client-reviews" label="تقييم من Google" />
        <div className="cr-foot">
          {more && !all && !editing && (single?visible.length>1:visible.length > limit) && <button type="button" className="cr-btn" onClick={() => setAll(true)}><T>{single?'عرض كل التجارب':'عرض باقي التجارب'}</T></button>}
          {single && all && !editing && <button type="button" className="cr-btn ghost" onClick={()=>setAll(false)}><T>العرض المختصر</T></button>}
          {!more && !editing && visible.length > limit && <a className="cr-btn" href="#/memories?to=experiences"><T>كل تجارب عملائنا</T></a>}
          <a className="cr-link" href={GOOGLE_PLACE} target="_blank" rel="noreferrer"><T>كل التقييمات على خرائط Google</T><Icon name="arrow" size={18} /></a>
        </div>
        <p className="cr-note"><T>المدة المكتوبة مع كل تقييم كما ظهرت على Google وقت نقل التقييمات في ديسمبر 2026.</T></p>
      </div>
      {full && <Full r={full} close={() => setFull(null)} view={view} />}
      {shot && index != null && <Lightbox items={shot} index={index} setIndex={i => { const v = typeof i === 'function' ? i(index) : i; if (v == null) { setShot(null); setIndex(null); } else setIndex(v); }} label="صورة التقييم الأصلية" />}
    </Sec>
  );
}
