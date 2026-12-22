import {TripMemories,CustomerReviews} from './Experience';
import { T, E, R, Pic, Sec, Add, Slot, Blocks, useMedia, list, rowsOf, at, pathOf } from '../editable';
import { content, editing, resolveMedia } from '../content';
import { PublishedSections } from './PublishedContent';
import {DestinationsStrip} from './Discovery';
import React, { useEffect, useRef, useState } from 'react';
import { Path, Arch, Icon, Counter, Faq, Ticks, InquiryForm, Talbiyah, HadithBand, SocialHub, waLink, useInView } from '../ui';
import { real } from '../real-media';
import { Finder } from './Tools';
import { Planner } from './Planner';
import { Transport } from './Transport';
import { Portal } from './Wow';
import { brand, stats, heroSlides, services, journey, why, packages, faq, img, video } from '../data';

/* ---------- مواقيت الصلاة بمكة (Aladhan API) ---------- */
function Prayer() {
  const [t, setT] = useState(null);
  useEffect(() => {
    let alive = true;
    fetch('https://api.aladhan.com/v1/timingsByCity?city=Makkah&country=Saudi%20Arabia&method=4')
      .then((r) => r.json()).then((j) => alive && setT(j.data.timings)).catch(() => {});
    return () => { alive = false; };
  }, []);
  if (!t) return null;
  const list = [['الفجر', 'Fajr'], ['الظهر', 'Dhuhr'], ['العصر', 'Asr'], ['المغرب', 'Maghrib'], ['العشاء', 'Isha']];
  return (
    <div className="prayer" aria-label="مواقيت الصلاة في مكة المكرمة">
      <b><Icon name="clock" size={16} /> <T>مواقيت الصلاة بمكة المكرمة</T></b>
      <ul>{list.map(([a, k]) => <li key={k}><span>{a}</span><em><T>{t[k]}</T></em></li>)}</ul>
    </div>
  );
}

const heroPoints = ['فنادق قريبة من الحرم', 'مرشد ومشرف طوال الرحلة', 'باقات مرنة لكل ميزانية'];
const stayPoints = ['المسافة إلى الحرم مكتوبة بالمتر في عرضك', 'نوع الغرفة والإطلالة قبل أن تدفع', 'فنادق في مكة والمدينة بحسب باقتك'];
function Hero() {
  const heroSlides = list('home.slides', content.home.slides);
  const [i, setI] = useState(0);
  const [paused, setPaused] = useState(false);
  useEffect(() => {
    if (editing || paused || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const id = setInterval(() => setI((x) => (x + 1) % heroSlides.length), 5200);
    return () => clearInterval(id);
  }, [paused,heroSlides.length]);
  const selectedIndex = i % heroSlides.length;
  const s = heroSlides[selectedIndex] || heroSlides[0];
  return (
    <Sec k="home-hero" fixed className="hero">
      <Path className="hero-path" />
      <div className="wrap hero-in">
        <div className="hero-copy">
          <p className="hero-badge"><Icon name="shield" size={18} /> <T>مرخصة برقم</T> <T force s="company">{brand.license}</T> <T>· الفئة (</T><T s="company">{brand.licenseClass}</T>)</p>
          <h1>
            <span><E p="home.title">{content.home.title}</E></span>
            <span><E p="home.subtitle" view={content.home.subtitle.startsWith('بطمأنينة ') ? <>{'بطمأنينة '}<em>{content.home.subtitle.slice('بطمأنينة '.length)}</em></> : <em>{content.home.subtitle}</em>}>{content.home.subtitle}</E></span>
          </h1>
          <p className="hero-lead"><E p="home.lead">{content.home.lead}</E></p>
          <div className="hero-cta">
            <a className="btn btn-gold lg" href={waLink('السلام عليكم، أرغب في الاستفسار عن برامج الحج والعمرة.')} target="_blank" rel="noreferrer"><Icon name="whatsapp" /> <T>احجز استشارة مجانية</T></a>
            <a className="btn btn-ghost lg" href="#/trips"><T>شاهد الرحلات والعروض</T></a>
          </div>
          <Ticks k="home-points" className="hero-points" size={18} items={heroPoints} />
        </div>

        <div className="hero-stage" onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)}>
          <Arch ratio="3 / 4.5" className="hero-arch">
            {heroSlides.map((h, k) => (
              <Pic key={h.id} {...at(h)} src={h.src} p={pathOf(h, 'src')} alt={h.place} className={'layer' + (k === selectedIndex ? ' on' : '')} loading={k === 0 ? 'eager' : 'lazy'} />
            ))}
            <div className="hero-cap" key={i} {...at(s)}>
              <small><R o={s} f="line" /></small>
              <b><R o={s} f="place" /></b>
            </div>
          </Arch>
          <div className="hero-thumbs" role="tablist" aria-label="اختيار الصورة">
            {heroSlides.map((h, k) => (
              <button key={h.id} {...at(h)} role="tab" aria-selected={k === selectedIndex} aria-label={h.place} className={k === selectedIndex ? 'on' : ''} onClick={() => setI(k)}>
                <Arch src={h.src} p={pathOf(h, 'src')} ratio="3 / 4" line={false} />
              </button>
            ))}
          </div>
          <Add to="home.slides" label="صورة رئيسية" />
          <Prayer />
        </div>
      </div>
      <div className="hero-edge" />
    </Sec>
  );
}

function Facts() {
  const [ref, seen] = useInView({ threshold: .3 });
  return (
    <Sec k="home-1" className={'impact home-impact' + (seen ? ' seen' : '')}>
      <Pic className="impact-bg" k="bg" src={real('p4-10.jpg')} alt="" loading="lazy" />
      <div className="impact-shade" />
      <div className="wrap impact-in" ref={ref}>
        <div className="impact-head">
          <h2><T>أرقام تحكي رحلتنا</T></h2>
          <p><T>وراء كل رقم هنا ضيف وصل إلى الحرم مطمئنًا، ثم عاد إلى أهله بالسلامة. هذه مجموعة من ضيوفنا أمام مسجد قباء.</T></p>
        </div>
        <div className="impact-grid">
          {list('home.stats', content.home.stats).map((s) => (
            <div key={s.id} {...at(s)} className="impact-n">
              <Counter to={s.n} suffix={s.suffix} />
              <span><R o={s} f="label" /></span>
            </div>
          ))}
        </div>
      </div>
    </Sec>
  );
}

const mark = (path, id) => editing ? { 'data-item': path + '#' + id } : {};
function Services() {
  return (
    <Sec k="home-2" className="sec" id="services">
      <div className="wrap">
        <div className="sec-head">
          <h2><T>كل ما تحتاجه رحلتك، تحت مظلة واحدة</T></h2>
          <p><T>من التذكرة إلى الغرفة إلى الطواف، نتولى التفاصيل حتى تتفرغ للمعنى.</T></p>
        </div>
        <div className="bento">
          {services.map((s) => (
            <a key={s.id || s.t} {...mark('editorialServices', s.id)} href={'#' + s.to} className={'tile ' + s.size}>
              <Pic src={s.img} p={'editorialServices#' + s.id + '.image'} alt="" loading="lazy" style={{ objectPosition: s.pos || "center" }} />
              <div className="tile-txt">
                <h3><E p={'editorialServices#' + s.id + '.title'}>{s.t}</E></h3>
                <p><E p={'editorialServices#' + s.id + '.summary'}>{s.d}</E></p>
              </div>
              <span className="tile-go"><Icon name="arrowUp" size={18} /></span>
            </a>
          ))}
        </div>
        <Add to="editorialServices" label="خدمة" />
      </div>
    </Sec>
  );
}

function Journey() {
  const [act, setAct] = useState(0);
  const refs = useRef([]);
  useEffect(() => {
    const io = new IntersectionObserver((es) => {
      es.forEach((e) => { if (e.isIntersecting) setAct(Number(e.target.dataset.i)); });
    }, { rootMargin: '-45% 0px -45% 0px' });
    refs.current.forEach((r) => r && io.observe(r));
    return () => io.disconnect();
  }, [journey.length]);
  return (
    <Sec k="home-3" className="sec dark journey">
      <div className="pattern bg-pattern" />
      <div className="wrap">
        <div className="sec-head light">
          <h2><T>رحلتك معنا، من أول رسالة إلى يوم العودة</T></h2>
          <p><T>محطات واضحة، وفي كل واحدة فريق يعرف دوره.</T></p>
        </div>
        <div className="journey-grid">
          <div className="journey-sticky" aria-hidden="true">
            <Arch ratio="3 / 4.2" className="j-arch">
              {journey.map((j, k) => <Pic key={j.id || j.t} {...mark('editorialJourney', j.id)} src={j.img} p={'editorialJourney#' + j.id + '.image'} alt="" className={'layer' + (k === Math.min(act,journey.length-1) ? ' on' : '')} loading="lazy" />)}
            </Arch>
            <div className="j-count"><b>{Math.min(act,journey.length-1) + 1}</b><span><T>من</T> {journey.length}</span></div>
          </div>
          <ol className="steps">
            {journey.map((j, k) => (
              <li key={j.id || j.t} {...mark('editorialJourney', j.id)} data-i={k} ref={(el) => (refs.current[k] = el)} className={k === Math.min(act,journey.length-1) ? 'on' : ''}>
                <span className="step-n">{k + 1}</span>
                <div>
                  <h3><E p={'editorialJourney#' + j.id + '.title'}>{j.t}</E></h3>
                  <p><E p={'editorialJourney#' + j.id + '.summary'}>{j.d}</E></p>
                  <Pic className="step-img" src={j.img} p={'editorialJourney#' + j.id + '.image'} alt="" loading="lazy" />
                </div>
              </li>
            ))}
          </ol>
        </div>
        <Add to="editorialJourney" label="خطوة" />
      </div>
    </Sec>
  );
}

function Stay() {
  return (
    <Sec k="home-4" className="sec sand stay">
      <div className="wrap stay-in">
        <div className="stay-copy">
          <h2><T>تفتح ستارة غرفتك فترى الحرم</T></h2>
          <p><T>نوضح لك المسافة إلى الحرم وطبيعة الغرفة قبل الحجز، ونرشح لك الفندق المناسب لعائلتك وميزانيتك، مع غرف بإطلالة على الحرم حسب التوفر.</T></p>
          <Ticks k="home-stay" size={20} items={stayPoints} />
          <a className="btn btn-gold lg" href="#/services"><T>تعرف على خدمات الإقامة</T></a>
        </div>
        <div className="stay-pair">
          <Arch src={img.roomKaaba} ratio="3 / 4.4" className="mini s1" />
          <div className="stay-col">
            <Arch src={img.roomMadinah} ratio="1 / 1" className="mini s2" />
            <Arch src={img.windowTea} ratio="3 / 3.4" className="mini s3" position="50% 60%" />
          </div>
        </div>
      </div>
    </Sec>
  );
}

export function Vid({ v, label, p }) {
  const m = useMedia(v.src, { p: p && p + '.src', kind: 'video' });
  const ref = useRef(null);
  const [on, setOn] = useState(!matchMedia('(prefers-reduced-motion: reduce)').matches);
  useEffect(() => { const el = ref.current; if (!el) return; on ? el.play().catch(() => setOn(false)) : el.pause(); }, [on]);
  return (
    <div className="vid" {...(p && editing ? { 'data-item': p } : {})}>
      <div className="vid-wrap">
        <Arch ratio="478 / 850" className="vid-arch">
          <video ref={ref} src={m.src} poster={m.changed ? undefined : resolveMedia(v.poster)} muted loop playsInline preload="metadata" {...m.attrs} />
        </Arch>
        <button className="vid-btn" onClick={() => setOn(!on)} aria-label={on ? 'إيقاف الفيديو' : 'تشغيل الفيديو'}><Icon name={on ? 'pause' : 'play'} size={18} fill /></button>
      </div>
      <span className="vid-label">{p ? <E p={p + '.title'}>{label}</E> : <T>{label}</T>}</span>
    </div>
  );
}
function Films() {
  if (!content.films.length && !editing) return null;
  return (
    <Sec k="home-5" className="sec films">
      <div className="wrap films-in">
        <div className="films-copy">
          <h2><T>مشاهد من قلب الحرمين</T></h2>
          <p><T>هذا ما ينتظرك: ساحات الحرم المكي بصفوف المصلين، ومنارات المسجد النبوي تحت سماء المدينة. نرافقك إليها بخطوات ميسّرة وقلب مطمئن.</T></p>
          <a className="btn btn-dark lg" href="#/umrah"><T>اكتشف رحلة العمرة</T></a>
        </div>
        <div className="films-pair">
          {content.films.map(v=><Vid key={v.id} v={v} label={v.title} p={'films#' + v.id} />)}
        </div>
        <Add to="films" label="فيديو" />
      </div>
    </Sec>
  );
}

function Packages() {
  return (
    <Sec k="home-6" className="sec sand" id="packages">
      <div className="wrap">
        <div className="sec-head">
          <h2><T>باقات تناسب كل عائلة</T></h2>
          <p><T>اختر الفئة الأقرب إليك، ثم نعدّل فيها حتى تصبح مقاسك تمامًا. الأسعار تُحدَّد وقت طلبك حسب الموسم والتوفر.</T></p>
        </div>
        <div className="pk-grid">
          {list('packages', content.packages).map((p) => (
            <article key={p.id} {...at(p)} className={'pk' + (p.featured ? ' featured' : '')}>
              <Arch src={p.img} p={pathOf(p, 'img')} ratio="3 / 2.6" line={false} className="pk-arch" />
              <div className="pk-body">
                <span className="pk-tag"><R o={p} f="tag" /></span>
                <h3><R o={p} f="name" /></h3>
                <ul>{p.list.map((l, i) => <li key={i}><Icon name="check" size={18} /><R o={p} f={'list.' + i} /></li>)}</ul>
                <a className={'btn block ' + (p.featured ? 'btn-gold' : 'btn-dark')} href={waLink(`السلام عليكم، أرغب في الاستفسار عن ${p.name}.`)} target="_blank" rel="noreferrer"><T>اسأل عن السعر</T></a>
              </div>
            </article>
          ))}
        </div>
        <Add to="packages" label="باقة" />
      </div>
    </Sec>
  );
}

function Gallery() {
  const items = content.gallery.filter(p=>!p.id.startsWith('review-art-')).map(p=>[p.src,p.title,p.id]);
  const shot = (id, f) => 'gallery#' + id + '.' + f;
  const [box, setBox] = useState(null);
  useEffect(() => {
    if (box === null) return;
    const k = (e) => { if (e.key === 'Escape') setBox(null); if (e.key === 'ArrowLeft') setBox((b) => (b + 1) % items.length); if (e.key === 'ArrowRight') setBox((b) => (b - 1 + items.length) % items.length); };
    addEventListener('keydown', k); return () => removeEventListener('keydown', k);
  }, [box,items.length]);
  if (!items.length && !editing) return null;
  return (
    <Sec k="home-7" className="sec gallery">
      <div className="wrap sec-head">
        <h2><T>لقطات من الرحلة</T></h2>
        <p><T>اضغط على أي صورة لتكبيرها.</T></p>
      </div>
      <div className="g-rail" tabIndex="0" aria-label="معرض الصور">
        {items.map(([s, a, id], k) => (
          <button key={id} {...mark('gallery', id)} className="g-item" onClick={() => setBox(k)} aria-label={'تكبير: ' + a}>
            <Arch src={s} p={shot(id, 'src')} alt={a} ratio="3 / 4.3" line={false} />
            <span><E p={shot(id, 'title')}>{a}</E></span>
          </button>
        ))}
      </div>
      <Add to="gallery" label="صورة" />
      {box !== null && (
        <div className="lightbox" role="dialog" aria-modal="true" onClick={() => setBox(null)}>
          <button className="lb-x" aria-label="إغلاق"><Icon name="close" size={26} /></button>
          <figure onClick={(e) => e.stopPropagation()}>
            <img src={resolveMedia(items[box % items.length][0])} alt={items[box % items.length][1]} />
            <figcaption>{items[box % items.length][1]}</figcaption>
          </figure>
        </div>
      )}
    </Sec>
  );
}

function Why() {
  return (
    <Sec k="home-8" className="sec">
      <div className="wrap why-in">
        <div className="why-side">
          <h2><T>لماذا يختارنا الناس لأهم رحلة في عمرهم؟</T></h2>
          <p><T>لأن هذه الرحلة لا تحتمل التجربة. ولأننا نعرف ما تحتاجه قبل أن تسأل.</T></p>
          <Arch src={img.namira} ratio="3 / 3.4" className="why-arch" />
        </div>
        <ul className="why-list">
          {why.map(([t, d, id]) => (
            <li key={id || t} {...mark('editorialWhy', id)}><Icon name="star" size={20} /><div><h3><E p={'editorialWhy#' + id + '.title'}>{t}</E></h3><p><E p={'editorialWhy#' + id + '.summary'}>{d}</E></p></div></li>
          ))}
          <Add to="editorialWhy" label="ميزة" />
        </ul>
      </div>
    </Sec>
  );
}


function ToolsTeaser() {
  const items = [['compass', 'اختر برنامجك', 'ثلاثة أسئلة وترشيح فوري للباقة الأنسب.'], ['moon', 'عدّاد الطواف والسعي', 'سبعة أشواط تعدّها بلمسة.'], ['clock', 'عدّ تنازلي', 'كم يتبقى على رمضان ويوم عرفة.'], ['globe', 'حاسبة الريال', 'ميزانيتك بالجنيه في ثوانٍ.']];
  return (
    <Sec k="home-9" className="sec sand">
      <div className="wrap">
        <div className="sec-head"><h2><T>ابدأ تخطيط رحلتك الآن</T></h2><p><T>اختر برنامجك في دقيقة، ثم أرسله لفريقنا برسالة واتساب جاهزة.</T></p></div>
        <Finder />
        <div className="teaser-row">
          {items.slice(1).map(([ic, t, d]) => (
            <a key={t} href="#/tools" className="teaser"><Icon name={ic} size={24} /><div><b><T>{t}</T></b><span><T>{d}</T></span></div></a>
          ))}
        </div>
      </div>
    </Sec>
  );
}

function AskSection(){return <Sec k="home-10" className="sec sand"><div className="wrap ask-in"><div className="ask-copy"><h2><T>أسئلة يسألها كل معتمر</T></h2><Faq/></div><InquiryForm/></div></Sec>}
const homeSections={facts:Facts,talbiyah:Talbiyah,services:Services,programs:()=> <><DestinationsStrip/><PublishedSections/></>,transport:Transport,journey:Journey,tools:ToolsTeaser,stay:Stay,hadith:HadithBand,packages:Packages,planner:Planner,films:TripMemories,gallery:Gallery,why:Why,ask:AskSection};
export default function Home(){
  const rows=content.home.sections.filter(s=>s.visible);
  const top=rows.filter(s=>s.key==='hadith');
  const facts=rows.find(s=>s.key==='facts');
  const rest=rows.filter(s=>!['hadith','facts'].includes(s.key));
  const render=s=>{const Component=homeSections[s.key];return Component?<React.Fragment key={s.key}><Slot.Provider value={s.key+'@home'}><Component/></Slot.Provider><Blocks place={s.key+'@home'}/></React.Fragment>:null};
  return <div className="dahma-home"><div className="home-opening">{top.map(render)}</div><Hero/><Portal/>{facts&&render(facts)}{rest.map(s=><React.Fragment key={s.key}>{render(s)}{s.key==='films'&&<CustomerReviews/>}</React.Fragment>)}{!rest.some(s=>s.key==='films')&&<CustomerReviews/>}<SocialHub/></div>;
}
