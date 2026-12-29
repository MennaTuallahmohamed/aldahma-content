import React, { useEffect, useRef, useState } from 'react';
import { content, editing, resolveMedia } from '../content';
import { campPlaces, campViews } from '../content-model';
import { T, R, Pic, Sec, Add, rowsOf, at, pathOf, list, useMedia } from '../editable';
import { Icon } from '../ui';
import { Lightbox } from '../Lightbox';
import { SacredHero } from '../pages/Experience';
import { ArafahCountdown, calm } from '../pages/Wow';
import { real, scene } from '../real-media';
import { PastTrips, Voices, Head } from './parts';
import { Sheets } from './Film';
import { Index } from './JourneyExperience';
import { HajjCredits, HajjDays, hajjDays, hajjEnds } from './HajjDays';
import { Sheikhs } from './Sheikhs';
import { Road } from './Road';
import { Haramain } from './Haramain';
import { Booking } from './Booking';
import { still } from './film-data';
import { pilgrimCount } from '../day/model';
import { brand } from '../data';
import { useJump, useQuiet, goTo, guests } from './util';
import './pilgrim.css';
import './hajj.css';

/* ---------- المخيمات: صور حقيقية من اللوحة بس، ولو مفيش بنقول اللي بيتأكد وإمتى ---------- */
const promise = [
  { t: 'فئة المخيم وموقعه', d: 'يحددهما توزيع الجهات الرسمية للموسم. نبلغك بهما فور اعتمادهما.' },
  { t: 'ما بداخل المخيم', d: 'الفرش والتكييف والوجبات تُكتب في عرض برنامجك كما هي مؤكدة، بندًا بندًا.' },
  { t: 'كبار السن', d: 'أخبرنا باحتياجاتهم مبكرًا، ونوضح لك ما نستطيع تأكيده داخل المشاعر قبل أن تحجز.' },
];
function Camps() {
  const rows = list('camps', (content.camps || []).filter(c => editing || (c.enabled && c.image))).filter(c=>editing || content.imageOverrides['p|'+pathOf(c,'image')] !== '');
  const facts = rowsOf('hajj-camp-facts', promise), [place, setPlace] = useState(''), [active, setActive] = useState(''), [shot, setShot] = useState(null);
  const used = campPlaces.filter(p => rows.some(r => r.place === p.key)), shown = rows.filter(r => !place || r.place === place);
  const current = shown.find(r => r.id === active) || shown[0], index = current ? shown.indexOf(current) : 0;
  const name = (l, k) => l.find(x => x.key === k)?.label || '';
  const caption = c => [name(campPlaces, c.place), name(campViews, c.view), c.season].filter(Boolean).join('، ');
  const choose = key => { setPlace(key); setActive(''); setShot(null); };
  const media = useMedia(current?.image || '', { p: current ? pathOf(current, 'image') : undefined });
  const tabs = used.length > 1 && <div className="ca-tabs" role="group" aria-label="المشعر">{[{ key: '', label: 'الكل' }, ...used].map(p => <button key={p.key} type="button" aria-pressed={place === p.key} onClick={() => choose(p.key)}>{p.label}</button>)}</div>;
  return (
    <Sec k="hajj-camps-live" className={'ca' + (current && !editing ? ' pic' : '')} id="camps" tabIndex={-1}>
      {current && !editing && <div className="ca-stage">
        <img key={current.id} src={media.src} alt={current.title} loading="lazy" decoding="async" style={{ objectPosition: media.pos }} />
        <div className="wrap ca-over"><h2><T>أين ستقيم في المشاعر؟</T></h2>{tabs}
          <div className="ca-now"><div><b>{current.title}</b><small>{caption(current)}</small></div><button type="button" onClick={() => setShot(index)}><Icon name="search" size={20} /><T>كبّر الصورة</T></button></div>
          {shown.length > 1 && <ul className="ca-list">{shown.map(c => <li key={c.id}><button type="button" aria-pressed={c === current} onClick={() => setActive(c.id)}>{c.title}</button></li>)}</ul>}
          <p><T>صور من رحلات سابقة للتوضيح. موقع مخيمك وتجهيزاته حسب البرنامج المعتمد للموسم.</T></p></div>
      </div>}
      {(!current || editing) && <img className="ca-back" src="images/hajj/mina.webp" alt="خيام منى ليلًا، صورة عامة" loading="lazy" decoding="async" />}
      <div className={'wrap ca-body' + (!current || editing ? ' over' : '')}>
        {(!current || editing) && <header><h2><T>أين ستقيم في المشاعر؟</T></h2><p><T>مخيمك مكتوب في عرضك قبل أن تدفع، بندًا بندًا. ولا نكتب شيئًا لم يتأكد.</T></p></header>}
        {editing && <div className="ca-edit">{shown.map((c, i) => <button key={c.id} type="button" {...at(c)} onClick={() => setShot(i)}><Pic src={c.image} p={pathOf(c, 'image')} alt={c.title} loading="lazy" /><b>{c.title}</b><small>{caption(c)}</small></button>)}</div>}
        <div className="ca-paper"><p className="ca-top" aria-hidden="true"><img src={resolveMedia(content.siteSettings.logo || 'logo.svg')} alt="" /><b><T>عرض برنامجك</T></b></p>
          <dl>{facts.map(f => <div key={f.id} {...at(f)}><dt><Icon name="check" size={22} /><R o={f} f="t" /></dt><dd><R o={f} f="d" /></dd></div>)}</dl></div>
        <div className="ca-go"><button type="button" className="btn btn-gold lg" onClick={() => goTo('planner')}><T>اطلب عرضًا يناسبك</T><Icon name="arrow" size={18} /></button><button type="button" className="pg-link" onClick={() => goTo('programs')}><T>برامج الحج المتاحة</T><Icon name="arrow" size={18} /></button></div>
        <Add to="camps" label="صورة مخيم" /><Add to="lists.hajj-camp-facts" label="نقطة" />
      </div>
      {shot !== null && <Lightbox items={shown.map(c => ({ src: content.imageOverrides['p|'+pathOf(c,'image')] || c.image, title: c.title }))} index={shot} setIndex={setShot} label="صور المخيمات" />}
    </Sec>
  );
}
/* ---------- قبل السفر: لقاءات، وقائمة يعلّم عليها الحاج وتتحفظ على جهازه ---------- */
const prep = [
  { t: 'نراجع أوراقك', d: 'المستندات المطلوبة تتغير كل موسم. نرسل لك القائمة الرسمية فور صدورها.' },
  { t: 'لقاء قبل السفر', d: 'تلتقي بالمشرفين والمرشد، وتعرف مجموعتك.' },
  { t: 'شرح المناسك', d: 'يومًا بيوم، بحسب نوع نسكك.' },
  { t: 'وقت لأسئلتك', d: 'في الصحة والحقيبة والحركة، وكل ما يشغلك.' },
];
const checklist = [{ t: 'جواز سفر سارٍ' }, { t: 'صور الأوراق على الهاتف وورقيًا' }, { t: 'ملابس الإحرام أو ملابس محتشمة مريحة' }, { t: 'حذاء مجرّب ومريح' }, { t: 'أدويتي ووصفاتها' }, { t: 'رقم المشرف محفوظ ومكتوب' }];
function Prep() {
  const rows = rowsOf('hajj-prep', prep, 1), items = rowsOf('hajj-check', checklist), key = 'dahma_hajj_check', [on, setOn] = useState(() => { try { const v = JSON.parse(localStorage.getItem(key) || '[]'); return Array.isArray(v) ? v : []; } catch { return []; } });
  useEffect(() => { try { localStorage.setItem(key, JSON.stringify(on)); } catch {} }, [on]);
  const done = items.filter(x => on.includes(x.id)).length;
  return (
    <Sec k="hajj-prep-live" className="pp" id="prep" tabIndex={-1}>
      <div className="wrap pp-grid">
        <figure className="pp-pic"><Pic src={scene('museum-talk')} alt="لقاء إرشادي لمجموعة من رحلات الدهمة" loading="lazy" /><Pic src={scene('airport-brief')} alt="" loading="lazy" /><figcaption><T>من لقاءات الشرح في رحلات الدهمة</T></figcaption></figure>
        <div><Head t="الحج يبدأ قبل السفر" d="تصل إلى منى وأنت تعرف ما ستفعله، ومن تسأل." />
          <ol className="pp-steps">{rows.map(r => <li key={r.id} {...at(r)}><h3><R o={r} f="t" /></h3><p><R o={r} f="d" /></p></li>)}</ol><Add to="lists.hajj-prep" label="خطوة" /></div>
        <fieldset className="pp-check"><legend><T>جهّز نفسك</T> <span aria-live="polite">{done} / {items.length}</span></legend>{items.map(x => <label key={x.id} {...at(x)}><input type="checkbox" checked={on.includes(x.id)} onChange={() => setOn(on.includes(x.id) ? on.filter(y => y !== x.id) : [...on, x.id])} /><span><R o={x} f="t" /></span></label>)}<Add to="lists.hajj-check" label="بند" /><a className="pg-link" href="#/guide?tab=checklist"><T>قائمة التجهيز الكاملة</T><Icon name="arrow" size={17} /></a></fieldset>
      </div>
    </Sec>
  );
}
const sheets = {
  prep: ['قبل السفر', <Prep />],
};
// أرقام الشركة وترخيصها من بياناتها نفسها
const Proof = () => { const years = (content.home.stats || []).find(x => /عام/.test(x.label || ''))?.n || 17, g = guests(pilgrimCount(content.home.stats) || 50000); return <p className="hjd-proof"><span><b>{years}</b> <T>عامًا في خدمة ضيوف الرحمن</T></span><span><b>{g.n}</b> {g.when}</span><span><T>ترخيص رقم</T> {brand.license}، <T>فئة</T> {brand.licenseClass}</span></p>; };
export default function Hajj() {
  useJump(); useQuiet(['sheikhs', 'moves', 'camps']); const rows = rowsOf('hajj-journey', hajjDays, 1), ends = rowsOf('hajj-ends', hajjEnds, 2);
  return (
    <>
      <SacredHero kind="hajj" />
      <HajjDays rows={rows} ends={ends} proof={<Proof />} buttons={<div className="fm-ends"><button type="button" className="btn btn-gold lg" onClick={() => goTo('start')}><T>احجز حجك الآن</T></button><button type="button" className="btn lg alt" onClick={() => goTo('planner')}><T>اكتب تفضيلاتك</T></button></div>} />
      <Index kind="hajj" />
      <Sheets items={sheets} />
      <Sheikhs kind="hajj" />
      <Road />
      <Haramain kind="hajj" />
      <Camps />
      <Booking kind="hajj" title="ابدأ حجك من هنا" ways={[['programs', 'برامج الحج', 'المعتمد من الشركة لهذا الموسم', 'calendar', still('ihram')], ['planner', 'اكتب لنا ما يناسبك', 'ونرد عليك بعرض مكتوب', 'edit', still('bus')]]}
        programs={{ title: 'برامج الحج', lead: 'الفنادق والمخيمات والانتقالات كما اعتمدتها الشركة لكل برنامج.' }} builder={{ title: 'اكتب تفضيلات حجك', lead: 'اختياراتك تصل إلى الفريق، ونرد عليك بما هو متاح ومؤكد لهذا الموسم.' }} />
      <ArafahCountdown />
      <PastTrips kind="hajj" k="hajj-past" title="من رحلات الحج" lead="اختر موسمًا وشاهد لحظاته." />
      <Voices kind="hajj" k="hajj-voices" title="حجوا معنا، وقالوا" photos={[real('p2-03.jpg'), real('p4-06.jpg'), scene('group-haram')]} />
      <HajjCredits />
    </>
  );
}
