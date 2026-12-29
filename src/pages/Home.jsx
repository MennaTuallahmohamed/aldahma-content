import {TripMemories} from './Experience';
import {MemoriesTeaser} from './CalmHome';
import {PhotoRiver} from './Showpiece';
import {HeroArch,JourneyTimeline,AboutBrief,StayShowcase} from './Landing';
import {Categories} from './HomeNew';
import {GateHero} from './Gate';
import {TripsReel,RoomWindows} from './HomeReels';
import {ServicesBento} from './ServicesBento';
import {TripPlanner} from './TripPlanner';
import '../home-motion.css';
import { T, E, R, Pic, Sec, Add, Slot, Blocks, useMedia, list, rowsOf, at, pathOf } from '../editable';
import { content, editing, resolveMedia } from '../content';
import { PublishedSections } from './PublishedContent';
import {DestinationsStrip} from './Discovery';
import React, { useEffect, useRef, useState } from 'react';
import { Arch, Icon, Counter, Faq, Ticks, InquiryForm, Talbiyah, HadithBand, waLink, useInView } from '../ui';
import { real } from '../real-media';
import { Finder } from './Tools';
import { Planner } from './Planner';
import { Transport } from './Transport';
import { brand, stats, heroSlides, services, journey, why, packages, faq, img, video } from '../data';

const stayPoints = ['المسافة إلى الحرم مكتوبة بالمتر في عرضك', 'نوع الغرفة والإطلالة قبل أن تدفع', 'فنادق في مكة والمدينة بحسب باقتك'];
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
          {services.map((s, k) => (
            <a key={s.id || s.t} {...mark('editorialServices', s.id)} href={'#' + s.to} className={'tile ' + s.size} style={{ '--i': k }}>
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

// لماذا يختارنا: قسم غامق، كل ميزة بتنور وإنت نازل (أو لما تقف عليها) والصورة اللي جنبها بتتغير
const whyPics = [real('p4-03.jpg'), real('p4-10.jpg'), img.roomView, real('p4-12.jpg'), real('p2-02.jpg'), real('p1-01.jpg'), real('p2-03.jpg'), real('p4-06.jpg')];
const whyIcons = ['shield', 'sparkle', 'hotel', 'users', 'heart', 'whatsapp', 'moon', 'check'];
function Why() {
  const [act, setAct] = useState(0);
  const refs = useRef([]);
  useEffect(() => {
    if (editing) return;
    const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) setAct(Number(e.target.dataset.i)); }), { rootMargin: '-42% 0px -42% 0px' });
    refs.current.forEach((r) => r && io.observe(r));
    return () => io.disconnect();
  }, [why.length]);
  const cur = Math.min(act, Math.max(0, why.length - 1));
  return (
    <Sec k="home-8" className="sec why2">
      <div className="wrap why2-in">
        <div className="why2-copy">
          <h2><T>لماذا يختارنا الناس لأهم رحلة في عمرهم؟</T></h2>
          <p className="why2-lead"><T>لأن هذه الرحلة لا تحتمل التجربة. ولأننا نعرف ما تحتاجه قبل أن تسأل.</T></p>
          <ul className="why2-list">
            {why.map(([t, d, id], k) => (
              <li key={id || t} {...mark('editorialWhy', id)} data-i={k} ref={(el) => (refs.current[k] = el)} className={k === cur ? 'on' : ''} onMouseEnter={() => setAct(k)}>
                <span className="why2-ic"><Icon name={whyIcons[k % whyIcons.length]} size={22} /></span>
                <div><h3><E p={'editorialWhy#' + id + '.title'}>{t}</E></h3><p><E p={'editorialWhy#' + id + '.summary'}>{d}</E></p></div>
              </li>
            ))}
            <Add to="editorialWhy" label="ميزة" />
          </ul>
        </div>
        <div className="why2-visual" aria-hidden="true">
          <div className="why2-arch">
            {why.map(([t, , id], k) => <img key={id || t} src={whyPics[k % whyPics.length]} alt="" loading="lazy" decoding="async" className={k === cur ? 'on' : ''} />)}
            <div className="why2-cap"><span>✦</span><b key={cur}>{why[cur]?.[0]}</b></div>
          </div>
          <i className="why2-ring" />
          <i className="why2-ring r2" />
        </div>
      </div>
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
              <Counter to={s.n} suffix={s.suffix} plain={/ترخيص/.test(s.label)} />
              <span><R o={s} f="label" /></span>
            </div>
          ))}
        </div>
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
const riverTop=['p4-06','p1-01','p4-12','p2-02','p4-10','p1-04','p4-03','p2-03','p4-05','p1-10','p4-07','p3-02'];
const riverBottom=['p1-07','p4-09','p2-01','p4-04','p1-05','p4-13','p1-02','p4-11','p1-06','p4-01','p3-01','p4-08'];
function AboutHome(){return <AboutBrief stats={!content.home.sections.some(s=>s.key==='facts'&&s.visible)}/>}
// الأقسام القديمة (Stay, ToolsTeaser, Packages...) فاضلة في الكود عشان أي قسم مخفي يرجع من اللوحة زي ما كان
// «services» بقى «اختر رحلتك»، والشبكة القديمة فاضلة كقسم مخفي (servicesGrid) تقدر مريم ترجّعه
export const homeSections={about:AboutHome,memories:MemoriesTeaser,facts:Facts,talbiyah:Talbiyah,services:ServicesBento,servicesGrid:Services,programs:()=> <><DestinationsStrip/><PublishedSections/></>,transport:Transport,journey:Journey,tools:TripPlanner,stay:RoomWindows,hadith:HadithBand,packages:Packages,planner:Planner,films:TripMemories,gallery:Gallery,why:Why,ask:AskSection};
export default function Home(){
  const rows=content.home.sections.filter(s=>s.visible&&homeSections[s.key]);
  // شريط «صدق نرتقي به» ومحطات الرحلة ييجوا بعد «من نحن» (أو بعد آخر قسم لو اتخفى)
  const anchor=(rows.find(s=>s.key==='about')||rows.find(s=>s.key==='facts')||rows[rows.length-1])?.key;
  const render=s=>{const Component=homeSections[s.key];return <React.Fragment key={s.key}><Slot.Provider value={s.key+'@home'}><Component/></Slot.Provider><Blocks place={s.key+'@home'}/>{s.key===anchor&&<><TripsReel k="home-river"/><JourneyTimeline/></>}</React.Fragment>};
  return <div className="dahma-home calm-home wow-home"><GateHero/>{rows.map(render)}{!anchor&&<JourneyTimeline/>}</div>;
}
