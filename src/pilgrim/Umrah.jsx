import React, { useEffect, useRef, useState } from 'react';
import { content, editing } from '../content';
import { T, R, Pic, Sec, Add, rowsOf, at, pathOf, list, useMedia } from '../editable';
import { Icon } from '../ui';
import { Lightbox } from '../Lightbox';
import { SacredHero } from '../pages/Experience';
import { real, scene } from '../real-media';
import { Moments, PastTrips, Voices, Head } from './parts';
import { Sheets } from './Film';
import { Index } from './JourneyExperience';
import { Walk, walkRows } from './Walk';
import { Sheikhs } from './Sheikhs';
import { Haramain } from './Haramain';
import { Live } from './Live';
import { livePoster } from './live-data';
import { Booking } from './Booking';
import { still } from './film-data';
import { Rites } from './Rites';
import { options } from './draft';
import { useJump, useQuiet, goTo, sendDraft } from './util';
import './pilgrim.css';
import './room.css';

const v = k => real(k + '.mp4');
/* خدمات الرحلة وهي شغالة. كل خطوة s ومعاها شرحها e، وترتيبها على ترتيب لقطات الكليب (3 ثواني لكل خطوة) */
const live = [
  { k: 'travel', tab: 'الوصول', t: 'من المطار إلى غرفتك', d: 'لا تبحث عن أحد. نحن من ننتظرك.', img: livePoster('travel'), way: 'بيتك|المطار|الفندق', note: 'من رحلات الدهمة', cta: 'اسأل عن الوصول', ask: 'السلام عليكم، أريد معرفة تفاصيل الاستقبال والانتقال من المطار في رحلة العمرة.',
    s1: 'تسافر مع مجموعتك', e1: 'والتأشيرة والطيران رتبناهما قبل موعدك.', s2: 'المشرف بلافتته أمامك', e2: 'أول من تراه في المطار، ورقمه معك طوال الرحلة.', s3: 'حقائبك معك إلى الحافلة', e3: 'ومعك من يدلك على الطريق.', s4: 'المرشد يبدأ من الحافلة', e4: 'يشرح لك ما ينتظرك قبل أن تصل.', s5: 'حتى باب الفندق', e5: 'ننتقل مع المجموعة، والفندق حسب برنامجك.' },
  { k: 'stay', tab: 'الفندق', t: 'تعرف غرفتك قبل أن تدفع', d: 'كل بند مؤكد ومكتوب، فلا مفاجآت عند الوصول.', img: livePoster('stay'), paper: 'عرضك المكتوب', go: 'stay', cta: 'شاهد الغرف',
    s1: 'الإطلالة', e1: 'حسب الفندق والتوفر، ونكتبها قبل الحجز.', s2: 'نوع الغرفة', e2: 'تختاره أنت، ونكتبه كما اخترته.', s3: 'اسم الفندق', e3: 'مكتوب باسمه في عرض برنامجك.', s4: 'المسافة إلى الحرم', e4: 'مؤكدة ومكتوبة، لا تقديرية.' },
  { k: 'team', tab: 'المطوف', t: 'مطوفك معك، لا يسبقك', d: 'يشرح لك أولًا، ثم يؤدي المناسك مع المجموعة.', img: livePoster('team'), note: 'من رحلات الدهمة', go: 'team', cta: 'شاهد الفريق',
    s1: 'يشرح قبل أن تبدأ', e1: 'في الحافلة، وأنت مرتاح في مقعدك.', s2: 'يطوف معك', e2: 'وعصاه الصفراء عالية، فتعرف مكانه دائمًا.', s3: 'يدعو وأنتم معه', e3: 'تلبية ودعاء مع المجموعة.', s4: 'مجموعة لا تتفرق', e4: 'قبعات صفراء ونقطة تجمع معروفة.', s5: 'وتتمونها معًا', e5: 'عمرة جماعية، من أولها إلى آخرها.' },
  { k: 'madinah', tab: 'المدينة', t: 'المدينة، ومعك من يحكيها', d: 'وقت كافٍ للصلاة، ومزارات بإشراف مرشد.', img: livePoster('madinah'), note: 'من رحلات الدهمة', go: 'madinah-visit', cta: 'شاهد الأماكن',
    s1: 'المسجد النبوي', e1: 'الصلاة والسلام على النبي ﷺ، بلا استعجال.', s2: 'الروضة الشريفة', e2: 'نساعدك في ترتيب موعدها بالتصريح الرسمي.', s3: 'مسجد قباء', e3: 'نزوره مع المجموعة للصلاة فيه.', s4: 'جبل أحد', e4: 'تسمع القصة وأنت واقف في مكانها.' },
  { k: 'care', tab: 'كبار السن', t: 'والدك ووالدتك في رعايتنا', d: 'أخبرنا قبل السفر، فنجهّز ما يحتاجان إليه.', img: livePoster('care'), note: 'من رحلات الدهمة', cta: 'أخبرنا بما تحتاجه', ask: 'السلام عليكم، معي في العمرة من يحتاج إلى كرسي متحرك أو مساعدة. ما الذي يمكنكم تجهيزه؟',
    s1: 'كرسي متحرك جاهز', e1: 'تطلبه قبل السفر، فتجده معك.', s2: 'ومن يدفعه', e2: 'فتتفرغ أنت لعبادتك ولهما.', s3: 'خطوة على قدر الأبطأ', e3: 'نمشي معًا، ولا نستعجل أحدًا.' },
];
const team = [
  { t: 'المشرف الإداري', d: 'الاستقبال والفندق والمواعيد. هو أول من تراه في المطار، ورقمه معك طوال الرحلة.', img: real('p4-08.jpg') },
  { t: 'المطوف والمرشد', d: 'يشرح المناسك قبل أدائها، ويلبّي ويطوف ويسعى مع المجموعة.', img: scene('bus-guide'), video: v('makkah-nov'), sec: '51' },
  { t: 'كبار السن أولًا', d: 'كرسي متحرك ومن يدفعه، وخطوة على قدر الأبطأ في المجموعة. أخبرنا مسبقًا لنجهز ما تحتاجه.', img: scene('wheelchair'), video: v('umrah-dec'), sec: '83' },
  { t: 'مجموعة لا تتفرق', d: 'قبعات صفراء ولافتة عالية ونقطة تجمع معروفة قبل كل تحرك.', img: scene('group-caps') },
  { t: 'معك في المزارات', d: 'تصل إلى أحد وقباء مع من يحكي لك تاريخ المكان وأنت واقف فيه.', img: scene('uhud-guide'), video: v('uhud'), sec: '43' },
];
const near = [
  { k: 'jirana', t: 'الجعرانة', far: 'نحو 25 كم من المسجد الحرام', d: 'خارج حدود الحرم إلى الشمال الشرقي، ومنها اعتمر النبي ﷺ بعد غزوة حنين. تُزار ضمن البرامج التي تشملها، وقد يُحرم منها من أراد عمرة أخرى.', img: scene('jiranah') },
  { k: 'taneem', t: 'التنعيم', far: 'نحو 7 كم من المسجد الحرام', d: 'أقرب موضع من الحل إلى الحرم، وفيه مسجد السيدة عائشة رضي الله عنها.', img: '' },
];
const miqats = [
  { k: 'juhfa', t: 'الجحفة', far: 'شمال غرب مكة، قرب رابغ', d: 'ميقات أهل مصر والشام والمغرب ومن مر به. القادم بالطائرة يُحرم قبل محاذاته، ويخبرك المطوف بالوقت.', img: '' },
  { k: 'hulayfa', t: 'ذو الحليفة', far: 'جنوب المدينة المنورة، وتُعرف بأبيار علي', d: 'ميقات أهل المدينة ومن يمر بها. منه تُحرم إن بدأ برنامجك بالمدينة ثم مكة.', img: '' },
  { k: 'qarn', t: 'قرن المنازل', far: 'شرق مكة، ويُعرف بالسيل الكبير', d: 'ميقات أهل نجد ومن مر به.', img: '' },
  { k: 'irq', t: 'ذات عرق', far: 'شمال شرق مكة', d: 'ميقات أهل العراق ومن مر به.', img: '' },
  { k: 'yalamlam', t: 'يلملم', far: 'جنوب مكة، ويُعرف بالسعدية', d: 'ميقات أهل اليمن ومن مر به.', img: '' },
];
// مواضع تقريبية من خطوط الطول والعرض الحقيقية؛ الرسم للتعريف بالاتجاه مش للملاحة
const wide = (lat, lon) => [(lon - 37.9) * 118 + 20, (24.95 - lat) * 126 + 10], zoom = (lat, lon) => [(lon - 39.72) * 1300 + 40, (21.64 - lat) * 1400 + 60];
const spots = { makkah: [21.4225, 39.8262], jirana: [21.566, 39.951], taneem: [21.534, 39.802], juhfa: [22.70, 39.15], hulayfa: [24.41, 39.54], qarn: [21.63, 40.43], irq: [21.93, 40.43], yalamlam: [20.52, 39.87], madinah: [24.467, 39.611] };
// أسماء تحت النقطة بدل فوقها عشان ما تتداخلش مع جارتها
const below = new Set(['hulayfa', 'qarn']);
const coast = [[24.95, 37.3], [24.09, 38.06], [23.4, 38.6], [22.8, 39.03], [22.2, 39.05], [21.5, 39.16], [20.9, 39.35], [20.4, 39.75], [20.1, 40.3]];

function Miqat() {
  const [tab, setTab] = useState('near'), a = rowsOf('umrah-near', near, 1), b = rowsOf('umrah-miqats', miqats, 1), rows = tab === 'near' ? a : b, [k, setK] = useState('jirana');
  const cur = rows.find(r => r.k === k) || rows[0], f = tab === 'near' ? zoom : wide, [mx, my] = f(...spots.makkah);
  const open = t => { setTab(t); setK(t === 'near' ? a[0].k : b[0].k); };
  return (
    <Sec k="umrah-miqat" className="mk" id="miqat" tabIndex={-1}>
      <div className="wrap mk-grid">
        <div className="mk-map">
          <svg viewBox={tab === 'near' ? '0 96 420 400' : '0 0 420 640'} role="group" aria-label="خريطة توضيحية للمواقيت حول مكة">
            {tab === 'far' && <><path className="mk-sea" d={'M0 0L' + coast.map(c => wide(...c).map(Math.round).join(' ')).join('L') + 'L330 640H0Z'} /><text className="mk-seat" x="62" y="420">البحر الأحمر</text></>}
            {tab === 'near' && <><circle className="mk-r" cx={mx} cy={my} r="98" /><circle className="mk-r" cx={mx} cy={my} r="190" /></>}
            {rows.filter(r => spots[r.k]).map(r => { const [x, y] = f(...spots[r.k]); return <path key={r.k} className={'mk-line' + (r === cur ? ' on' : '')} d={`M${mx} ${my}L${x} ${y}`} pathLength="1" />; })}
            {tab === 'far' && (() => { const [x, y] = wide(...spots.madinah); return <g className="mk-city"><circle cx={x} cy={y} r="6" /><text x={x} y={y - 22}>المدينة المنورة</text></g>; })()}
            <g className="mk-home"><path d={`M${mx - 13} ${my - 9}l13-6 13 6v17l-13 6-13-6Z`} /><text x={mx} y={my + 40}>المسجد الحرام</text></g>
            {rows.filter(r => spots[r.k]).map(r => { const [x, y] = f(...spots[r.k]); return <g key={r.k} className={'mk-pin' + (r === cur ? ' on' : '')} role="button" tabIndex={0} aria-label={r.t} aria-pressed={r === cur} onClick={() => setK(r.k)} onKeyDown={e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); setK(r.k); } }}><circle className="hit" cx={x} cy={y} r="30" /><circle cx={x} cy={y} r="10" /><text x={x} y={y + (below.has(r.k) ? 36 : -20)}>{r.t}</text></g>; })}
          </svg>
          <small className="pg-note"><T>رسم توضيحي للاتجاه، والمسافات تقريبية.</T></small>
        </div>
        <div className="mk-copy">
          <Head t="الجعرانة والمواقيت" d="من أين يبدأ الإحرام؟ وأين تقع الجعرانة من مكة؟" />
          <div className="mk-tabs" role="group" aria-label="نطاق الخريطة"><button type="button" aria-pressed={tab === 'near'} className={tab === 'near' ? 'on' : ''} onClick={() => open('near')}><T>حول مكة</T></button><button type="button" aria-pressed={tab === 'far'} className={tab === 'far' ? 'on' : ''} onClick={() => open('far')}><T>المواقيت الخمسة</T></button></div>
          <ul className="mk-names">{rows.map(r => <li key={r.id}><button type="button" aria-pressed={r === cur} className={r === cur ? 'on' : ''} onClick={() => setK(r.k)}>{r.t}</button></li>)}</ul>
          <article key={cur.id} {...at(cur)} aria-live="polite">{cur.img && <Pic src={cur.img} p={pathOf(cur, 'img')} alt="" loading="lazy" />}<h3><R o={cur} f="t" /></h3><b><R o={cur} f="far" /></b><p><R o={cur} f="d" /></p></article>
          <p className="mk-rule"><Icon name="shield" size={20} /><span><T>أداء عمرة أخرى يرجع إلى برنامجك وتنظيم الجهات الرسمية وما يوجهك به مرشد المجموعة.</T></span></p>
        </div>
      </div>
    </Sec>
  );
}

/* ---------- الفنادق: نافذة بتتفتح مع النزول على الحرم، وبعدها الغرف ---------- */
const rooms = [
  { t: 'غرفة في مكة ليلًا', city: 'makkah', img: 'images/room-view.jpg' }, { t: 'جلسة أمام النافذة، مكة', city: 'makkah', img: 'images/tea-view.jpg' },
  { t: 'غرفة في مكة', city: 'makkah', img: 'images/bed-view.jpg' }, { t: 'ركن القهوة، مكة', city: 'makkah', img: 'images/window-tea.jpg' },
  { t: 'غرفة مزدوجة في المدينة', city: 'madinah', img: 'images/room-madinah-view.jpg' },
];
/* غرفتك: الزائر بيختار بالكلام والصورة بتتغير معاه، وبضغطة واحدة اختياره بينزل في «صمّم عمرتك».
   مفيش أسماء فنادق أو مسافات هنا غير المنشور من اللوحة (hotels) */
const towns = [['makkah', 'مكة المكرمة'], ['madinah', 'المدينة المنورة']];
const Say = ({ title, rows, value, set }) => <div className="rm-pick" role="group" aria-label={title}><b><T>{title}</T></b><div>{rows.map(([k, t]) => <button key={k} type="button" aria-pressed={value === k} onClick={() => set(k)}><T>{t}</T></button>)}</div></div>;
function Hotels() {
  const all = rowsOf('umrah-rooms', rooms, 1), [city, setCity] = useState('makkah'), [n, setN] = useState(0), [shot, setShot] = useState(null), [d, setD] = useState({ room: 'double', level: 'mid', view: 'any' });
  const hotels = list('hotels', (content.hotels || []).filter(h => h.enabled)), [open, setOpen] = useState(null), [hotelShot, setHotelShot] = useState(0);
  const shown = all.filter(r => r.city === city), i = shown.length ? n % shown.length : 0, cur = shown[i], pic = useMedia(cur?.img || '', { p: cur ? pathOf(cur, 'img') : undefined });
  const set = k => v => { setD(x => ({ ...x, [k]: v })); setN(x => x + 1); };
  const add = () => { sendDraft('umrah', d); goTo('planner'); };
  return (
    <Sec k="umrah-hotels" className="rm" id="stay" tabIndex={-1}>
      <div className="rm-pic">{pic.src && !pic.hidden && <img key={pic.src} src={pic.src} alt={cur.t} loading="lazy" decoding="async" style={{ objectPosition: pic.pos }} />}
        <div><span>{cur?.t}</span>{shown.length > 1 && <button type="button" onClick={() => setN(i + 1)}><T>صورة أخرى</T><Icon name="arrow" size={18} /></button>}<button type="button" aria-label="كبّر الصورة" onClick={() => setShot(i)}><Icon name="search" size={20} /></button></div></div>
      <div className="rm-word">
        <h2><T>غرفتك، قبل أن تدفع</T></h2><p className="rm-lead"><T>اختر ما يريحك، ونكتب لك في العرض اسم الفندق ومسافته المؤكدة ونوع غرفتك.</T></p>
        <Say title="المدينة" rows={towns.filter(([k]) => all.some(r => r.city === k))} value={city} set={k => { setCity(k); setN(0); }} />
        <Say title="الغرفة" rows={options.room} value={d.room} set={set('room')} />
        <Say title="المستوى" rows={options.level} value={d.level} set={set('level')} />
        <Say title="الإطلالة" rows={options.view} value={d.view} set={set('view')} />
        <div className="rm-go"><button type="button" className="btn btn-gold lg" onClick={add}><T>ضعها في عمرتي</T><Icon name="arrow" size={18} /></button><small><T>الصور لتوضيح الاختيار. الإطلالة حسب الفندق والتوفر.</T></small></div>
      </div>
      {editing && <div className="wrap rm-hotels"><div className="ho-rooms n4">{all.map(r => <button key={r.id} type="button" {...at(r)}><Pic src={r.img} p={pathOf(r, 'img')} alt={r.t} loading="lazy" /><span><R o={r} f="t" /></span></button>)}</div><Add to="lists.umrah-rooms" label="صورة غرفة" /></div>}
      {hotels.length > 0 && <div className="rm-hotels wrap"><h3><T>فنادق نتعامل معها</T></h3><ul>{hotels.map((h, x) => <li key={h.id} {...at(h)}><button type="button" onClick={() => { setHotelShot(0); setOpen(x); }} disabled={!h.image && !h.photos?.some(Boolean)}><b><R o={h} f="title" /></b><span>{[h.location, h.rating > 0 && h.rating + ' نجوم', h.distance].filter(Boolean).join('، ')}</span>{h.summary && <small><R o={h} f="summary" /></small>}{h.image && <Pic src={h.image} p={pathOf(h, 'image')} alt="" loading="lazy" />}</button></li>)}</ul></div>}
      {shot !== null && <Lightbox items={shown.map(r => ({ src: content.imageOverrides['p|' + pathOf(r, 'img')] || r.img, title: r.t }))} index={shot} setIndex={setShot} />}
      {open !== null && hotels[open] && <Lightbox items={[hotels[open].image, ...(hotels[open].photos || [])].filter(Boolean).map(src => ({ src, title: hotels[open].title }))} index={hotelShot} setIndex={x => { if (x === null) setOpen(null); else setHotelShot(x); }} />}
    </Sec>
  );
}

/* ---------- المدينة: صورة واحدة هادئة وأسماء الأماكن ---------- */
const madinah = [
  { t: 'المسجد النبوي', d: 'الصلاة فيه والسلام على النبي ﷺ، ووقت كافٍ بلا استعجال.', img: real('p2-02.jpg') },
  { t: 'الروضة الشريفة', d: 'دخولها بتصريح عبر القنوات الرسمية وحسب التوفر، ونساعدك في ترتيب الموعد.', img: scene('nabawi-inside') },
  { t: 'مسجد قباء', d: 'أول مسجد بُني في الإسلام، نزوره للصلاة فيه.', img: scene('quba-inside') },
  { t: 'جبل أحد', d: 'نقف عند الشهداء ومعنا من يحكي ما جرى في المكان.', img: scene('uhud-walk') },
  { t: 'مسجد القبلتين', d: 'فيه نزل الأمر بتحويل القبلة إلى الكعبة. ضمن البرامج التي تشمله.', img: '' },
  { t: 'مزارع التمور', d: 'زيارة قصيرة لتذوق تمور المدينة. ضمن البرامج التي تشملها.', img: '' },
];
function Madinah() {
  const rows = rowsOf('umrah-madinah', madinah, 1), [i, setI] = useState(0), cur = rows[Math.min(i, rows.length - 1)];
  return (
    <Sec k="umrah-madinah-calm" className="md" id="madinah-visit" tabIndex={-1}>
      <div className="md-pic">{rows.map((r, n) => r.img && <Pic key={r.id} src={r.img} p={pathOf(r, 'img')} alt="" loading="lazy" className={r === cur ? 'on' : ''} />)}{!cur.img && <Pic src={'images/madinah-sunset.jpg'} k="rest" alt="" loading="lazy" className="on" />}</div>
      <div className="wrap md-in">
        <h2><T>وفي المدينة، يهدأ القلب</T></h2>
        <ul>{rows.map((r, n) => <li key={r.id} {...at(r)} className={r === cur ? 'on' : ''}><button type="button" aria-expanded={r === cur} onClick={() => setI(n)}><R o={r} f="t" /></button><p><R o={r} f="d" /></p></li>)}</ul>
        <Add to="lists.umrah-madinah" label="مكان" />
        <a className="pg-link" href="#/madinah"><T>كل مزارات المدينة</T><Icon name="arrow" size={17} /></a>
      </div>
    </Sec>
  );
}

const sheets = {
  team: ['فريق الرحلة', <Moments k="umrah-team-live" id="team" listKey="umrah-team" rows={team} title="معاك خطوة بخطوة" lead="هؤلاء هم من ستراهم فعلًا في رحلتك، في لقطات من رحلاتنا." />],
  miqat: ['المواقيت والجعرانة', <Miqat />], rites: ['مناسك العمرة', <Rites />], 'madinah-visit': ['المدينة المنورة', <Madinah />],
};

export default function Umrah() {
  useJump(); useQuiet(['sheikhs', 'stay']);
  return (
    <>
      <SacredHero kind="umrah" />
      <Walk k="umrah-walk" listKey="umrah-walk" rows={walkRows} skip={['start', 'احجز الآن']}
        end={<div className="fm-ends"><button type="button" className="btn btn-gold lg" onClick={() => goTo('start')}><T>احجز عمرتك الآن</T></button><button type="button" className="btn lg alt" onClick={() => goTo('planner')}><T>صمّم عمرتك</T></button></div>} />
      <Index kind="umrah" />
      <Sheets items={sheets} />
      <Sheikhs kind="umrah" />
      <Haramain kind="umrah" />
      <Hotels />
      <Booking kind="umrah" title="احجز مع شركة تعرف الطريق" ways={[['programs', 'اختر برنامجًا جاهزًا', 'موعد وفندق وتفاصيل معتمدة', 'calendar', still('group')], ['planner', 'صمّم عمرتك بنفسك', 'ست خطوات، ونرد عليك بعرض مكتوب', 'edit', still('plane')]]}
        programs={{ title: 'برامج العمرة', lead: 'كل برنامج هنا منشور من إدارة الشركة بموعده وتفاصيله.' }} builder={{ title: 'صمّم عمرتك بنفسك', lead: 'ست خطوات قصيرة، وملخص رحلتك يتكوّن أمامك. لا يلزم أن تعرف كل التفاصيل.' }} />
      <Live k="umrah-live" listKey="umrah-live" rows={live} title="شاهد ما نفعله لك" lead="اختر خدمة، وتابعها خطوة بخطوة." book="احجز عمرتك" more={['rites', 'أول مرة تعتمر؟ شاهد خطوات العمرة']} />
      <PastTrips kind="umrah" k="umrah-past" title="من عمراتنا السابقة" lead="اختر تاريخ رحلة وشاهدها كما صُورت." />
      <Voices kind="umrah" k="umrah-voices" title="قالوها بعد عودتهم" photos={[real('p4-13.jpg'), scene('dua-group'), real('p4-03.jpg')]} />
    </>
  );
}
