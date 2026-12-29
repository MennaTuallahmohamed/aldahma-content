import React, { useEffect, useRef, useState } from 'react';
import { content, editing } from '../content';
import { T, R, Pic, Sec, Add, rowsOf, at, pathOf, list } from '../editable';
import { Icon, Faq, waLink } from '../ui';
import { Lightbox } from '../Lightbox';
import { TrackRequest } from '../RequestBox';
import { testimonials } from '../testimonials';
import { tripFilms, scene, real } from '../real-media';
import { calm } from '../pages/Wow';
import { goTo, clip, dateText, useCurrent } from './util';

export const Head = ({ t, d, children }) => <div className="pg-head"><h2><T>{t}</T></h2>{d && <p><T>{d}</T></p>}{children}</div>;

/* ---------- بابان: برنامج جاهز أو رحلة على مقاسك ---------- */
export function Doors({ k, items }) {
  return (
    <Sec k={k} className="pg-doors" id="start" tabIndex={-1}>
      <div className="wrap">
        <div className="pg-doors-in">
          {items.map(([id, t, d, cta, img]) => (
            <a key={id} className="pg-door" href={location.hash || '#/'} onClick={e => { e.preventDefault(); goTo(id); }}>
              <Pic src={img} alt="" loading="lazy" />
              <span className="pg-door-t"><b><T>{t}</T></b><small><T>{d}</T></small><em><T>{cta}</T><Icon name="arrow" size={18} /></em></span>
            </a>
          ))}
        </div>
        <TrackRequest />
      </div>
    </Sec>
  );
}

/* ---------- القصة: صورة ثابتة بتتبدل مع القراءة. السكرول طبيعي، والفهرس بيوصل لأي محطة ---------- */
export function Story({ k, listKey, rows: defaults, title, lead, next }) {
  const rows = rowsOf(listKey, defaults, 1), box = useRef(null), [cur] = useCurrent(box, '.st-ch', rows.length), [film, setFilm] = useState(null);
  const jump = i => box.current.querySelectorAll('.st-ch')[i]?.scrollIntoView({ behavior: calm() ? 'auto' : 'smooth', block: 'center' });
  return (
    <Sec k={k} className="st" id="story" tabIndex={-1}>
      <div className="wrap st-top"><Head t={title} d={lead} /><button type="button" className="pg-skip" onClick={() => goTo(next[0])}><T>{next[1]}</T><Icon name="arrow" size={17} /></button></div>
      <div className="wrap st-grid" ref={box}>
        <div className="st-stage" aria-hidden="true">
          {rows.map((r, i) => <Pic key={r.id} src={r.img} p={pathOf(r, 'img')} alt="" loading="lazy" className={i === cur ? 'on' : ''} />)}
          <ol className="st-dots">{rows.map((r, i) => <li key={r.id}><button type="button" tabIndex={-1} className={i === cur ? 'on' : i < cur ? 'past' : ''} onClick={() => jump(i)}>{r.t}</button></li>)}</ol>
        </div>
        <ol className="st-list">
          {rows.map((r, i) => (
            <li key={r.id} {...at(r)} className={'st-ch' + (i === cur ? ' on' : '')}>
              <Pic className="st-inline" src={r.img} p={pathOf(r, 'img')} alt="" loading="lazy" />
              <h3><R o={r} f="t" /></h3><p><R o={r} f="d" /></p>
              {r.video && <button type="button" className="pg-play" onClick={() => setFilm(i)}><Icon name="play" size={16} fill /><T>شاهد اللقطة من رحلاتنا</T></button>}
            </li>
          ))}
        </ol>
      </div>
      <div className="wrap"><Add to={'lists.' + listKey} label="محطة" /></div>
      {film !== null && <Lightbox items={[{ video: clip(rows[film].video, rows[film].sec), poster: rows[film].img, title: rows[film].t }]} index={0} setIndex={() => setFilm(null)} label={rows[film].t} />}
    </Sec>
  );
}

/* ---------- لحظات الفريق: صورة كبيرة وفيلم قصير لكل دور ---------- */
export function Moments({ k, listKey, rows: defaults, title, lead, id }) {
  const rows = rowsOf(listKey, defaults, 1), [film, setFilm] = useState(null);
  return (
    <Sec k={k} className="tm" id={id} tabIndex={-1}>
      <div className="wrap">
        <Head t={title} d={lead} />
        <ul className="tm-grid">
          {rows.map((r, i) => (
            <li key={r.id} {...at(r)}>
              <div className="tm-pic"><Pic src={r.img} p={pathOf(r, 'img')} alt="" loading="lazy" />
                {r.video && <button type="button" onClick={() => setFilm(i)} aria-label={'شاهد لقطة: ' + r.t}><Icon name="play" size={22} fill /></button>}</div>
              <h3><R o={r} f="t" /></h3><p><R o={r} f="d" /></p>
            </li>
          ))}
        </ul>
        <Add to={'lists.' + listKey} label="دور" />
      </div>
      {film !== null && <Lightbox items={[{ video: clip(rows[film].video, rows[film].sec), poster: rows[film].img, title: rows[film].t }]} index={0} setIndex={() => setFilm(null)} label={rows[film].t} />}
    </Sec>
  );
}

/* ---------- رحلات سابقة بالتاريخ ---------- */
const film = key => tripFilms.find(f => f.src === real(key + '.mp4')).src;
// أفلام عليها تاريخها الأصلي؛ بتظهر لحد ما مريم تنشر الرحلات بتواريخها من «من رحلاتنا»
const dated = [
  { id: 'nov', loop: 'past-nov', when: '23 نوفمبر', title: 'عمرة في مكة المكرمة', video: film('makkah-nov'), image: scene('saee-walk'), photos: ['bus-guide', 'saee-lights', 'tawaf-flag'].map(scene) },
  { id: 'dec', loop: 'past-dec', when: '2 ديسمبر', title: 'من المدينة إلى مكة', video: film('umrah-dec'), image: scene('jiranah'), photos: ['jiranah-group', 'wheelchair', 'madinah-airport'].map(scene) },
  { id: 'sep', loop: 'past-sep', when: '27 سبتمبر', title: 'يوم السفر مع المجموعة', video: film('september'), image: scene('airport-sign'), photos: ['airport-talk', 'airport-brief', 'airport-arrive'].map(scene) },
];
const hajjFallback = [];
export function PastTrips({ kind, k, title, lead }) {
  const cats = kind === 'hajj' ? ['hajj'] : ['umrah', 'ziyarat'];
  const mine = (content.journeys || []).filter(j => j.enabled && j.date && cats.includes(j.category)).sort((a, b) => b.date.localeCompare(a.date)).slice(0, 8)
    .map(j => ({ id: j.id, when: dateText(j.date), title: j.title, summary: j.summary, video: (j.videos || []).find(Boolean) || '', image: j.image, photos: (j.photos || []).filter(Boolean).slice(0, 3), more: j.id }));
  const trips = mine.length ? mine : kind === 'hajj' ? hajjFallback : dated;
  const [cur, setCur] = useState(0), [shot, setShot] = useState(null), t = trips[cur] || trips[0];
  if (!t) return editing ? <section className="sec wrap"><p className="cms-hint">تظهر هنا رحلات الحج المنشورة من «من رحلاتنا» بتواريخها.</p></section> : null;
  const items = [...(t.video ? [{ video: t.video, poster: t.image, title: t.title }] : []), ...[...(t.video ? [] : [t.image]), ...t.photos].filter(Boolean).map(src => ({ src, title: t.title }))];
  const [day, ...month] = t.when.split(' ');
  return (
    <Sec k={k} className="pt" id="past" tabIndex={-1}>
      <div className="pt-bg" key={t.id} aria-hidden="true"><Pic src={t.image} alt="" loading="lazy" />{t.loop && !calm() && <Loop src={real('film/live/' + t.loop + '.mp4')} />}</div>
      <div className="wrap pt-in">
        <Head t={title} d={lead} />
        <div className="pt-now" key={t.id} id={k + '-panel'} role="tabpanel" aria-label={t.when}>
          <p className="pt-when"><b>{day}</b><span>{month.join(' ')}</span></p>
          <h3>{t.title}</h3>
          {t.summary && <p className="pt-sum">{t.summary}</p>}
          <div className="pt-acts">
            <button type="button" className="btn btn-gold lg" onClick={() => setShot(0)}><Icon name={t.video ? 'play' : 'image'} size={20} fill={!!t.video} />{t.video ? <T>شاهد الرحلة كاملة</T> : <T>شاهد الصور</T>}</button>
            {t.photos.map((src, i) => <button key={src + i} type="button" className="pt-ph" onClick={() => setShot(i + 1)} aria-label={'تكبير الصورة ' + (i + 1)}><Pic src={src} k={t.id + i} alt="" loading="lazy" /></button>)}
          </div>
        </div>
        <div className="pt-dates" role="tablist" aria-label="تواريخ الرحلات">{trips.map((x, i) => <button key={x.id} type="button" role="tab" aria-controls={k + '-panel'} aria-selected={x === t} className={x === t ? 'on' : ''} onClick={() => setCur(i)}><Pic src={x.image} k={'d' + x.id} alt="" loading="lazy" /><span><b>{x.when}</b><small>{x.title}</small></span></button>)}</div>
        <a className="pg-link" href={'#/memories' + (t.more ? '?trip=' + t.more : '')}><T>كل صور وفيديوهات رحلاتنا</T><Icon name="arrow" size={17} /></a>
      </div>
      {shot !== null && <Lightbox items={items} index={Math.min(shot, items.length - 1)} setIndex={setShot} label={t.title} />}
    </Sec>
  );
}
// لقطات صامتة من نفس الرحلة ورا التاريخ. بتتحمل وتشتغل لما القسم يبقى قدام الزائر بس
function Loop({ src }) {
  const ref = useRef(null), [near, setNear] = useState(false), [on, setOn] = useState(false);
  useEffect(() => {
    const v = ref.current, io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setNear(true); v.play().catch(() => {}); } else v.pause(); }, { threshold: .15 });
    io.observe(v); return () => io.disconnect();
  }, []);
  return <video ref={ref} src={near ? src : undefined} className={on ? 'on' : ''} muted loop playsInline autoPlay preload="none" tabIndex={-1} onPlaying={() => setOn(true)} />;
}

/* ---------- آراء العملاء بنصها كما كُتبت ---------- */
export function Voices({ kind, k, title, photos }) {
  const word = kind === 'hajj' ? /حج/ : /عمر/;
  const fresh = (content.customerReviews || []).filter(r => (kind === 'hajj' ? ['hajj'] : ['umrah', 'ziyarat']).includes(r.category)).map(r => ({ name: r.name, text: r.comment, trip: r.tripTitle, img: r.photos?.[0], stars: r.rating }));
  const all = [...fresh, ...testimonials.filter(x => word.test(x.text) && x.text.length > 60 && !/لم اكن من سعداء/.test(x.text)).map(x => ({ ...x, art: real('review-' + x.art + '.jpg') }))].slice(0, 14);
  const [i, setI] = useState(0), [art, setArt] = useState(null), r = all[i];
  if (!r) return null;
  const move = d => setI((i + d + all.length) % all.length);
  return (
    <Sec k={k} className="vo" id="reviews" tabIndex={-1}>
      <div className="wrap vo-grid">
        <Pic key={i} className="vo-pic" src={r.img || photos[i % photos.length]} k={'p' + i % photos.length} alt="" loading="lazy" />
        <div className="vo-copy">
          <h2><T>{title}</T></h2>
          <blockquote key={i} className={r.text.length > 260 ? 'long' : ''} aria-live="polite"><p dir="auto">{r.text}</p><footer><b dir="auto">{r.name}</b>{r.trip && <small>{r.trip}</small>}</footer></blockquote>
          <div className="vo-nav">
            <button type="button" onClick={() => move(-1)} aria-label="الرأي السابق"><Icon name="arrow" size={20} className="flip" /></button>
            <span dir="ltr">{i + 1} / {all.length}</span>
            <button type="button" onClick={() => move(1)} aria-label="الرأي التالي"><Icon name="arrow" size={20} /></button>
            {r.art && <button type="button" className="pg-link" onClick={() => setArt(r)}><T>التعليق في تصميمه الأصلي</T></button>}
          </div>
          {!r.img && <small className="pg-note"><T>الصورة من رحلات الدهمة، وليست بالضرورة لصاحب التعليق.</T></small>}
        </div>
      </div>
      {art && <Lightbox items={[{ src: art.art, title: art.name }]} index={0} setIndex={() => setArt(null)} />}
    </Sec>
  );
}

/* ---------- أسئلة الثقة: السؤال، إجابته، ودليلها ---------- */
export function Trust({ k, listKey, rows: defaults, ask }) {
  const rows = rowsOf(listKey, defaults, 1);
  return (
    <Sec k={k} className="tr2" id="trust" tabIndex={-1}>
      <div className="wrap">
        <Head t="أسئلة من حقك أن تسألها" d="اضغط على السؤال، وستجد مع الإجابة دليلها." />
        <div className="tr2-list">
          {rows.map(r => <details key={r.id} {...at(r)} open={editing || undefined}><summary><R o={r} f="t" /><Icon name="plus" size={20} /></summary><div><p><R o={r} f="d" /></p>{r.cta && (r.go?.startsWith('#/') ? <a className="pg-link" href={r.go}><R o={r} f="cta" /></a> : r.go && <button type="button" className="pg-link" onClick={() => goTo(r.go)}><R o={r} f="cta" /></button>)}</div></details>)}
        </div>
        <Add to={'lists.' + listKey} label="سؤال" />
        <details className="tr2-faq"><summary><T>أسئلة شائعة أخرى</T><Icon name="plus" size={20} /></summary><Faq /></details>
        <div className="tr2-end"><p><T>لم تجد إجابة سؤالك؟</T></p><a className="btn btn-gold lg" href={waLink(ask)} target="_blank" rel="noreferrer"><Icon name="whatsapp" /><T>اسأل فريق الدهمة</T></a><button type="button" className="btn btn-ghost lg" onClick={() => goTo('programs')}><T>ارجع إلى البرامج</T></button></div>
      </div>
    </Sec>
  );
}
