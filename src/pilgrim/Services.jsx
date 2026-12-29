import React, { useEffect, useMemo, useState } from 'react';
import { content, editing } from '../content';
import { T, E, R, Pic, Sec, Add, rowsOf, at, pathOf, useMedia } from '../editable';
import { Icon } from '../ui';
import { img, serviceRows, transport } from '../data';
import { scene } from '../real-media';
import { Offers, liveOffers } from '../pages/Inner';
import { RequestBox } from '../RequestBox';
import { still } from './film-data';
import { places } from './places';
import { wingSun } from './journey-data';
import { nights, people, rooms } from './Ask';
import { Chips, Count, Pick, When, day } from './fields';
import { useJump, useQuiet, hashParam, goTo } from './util';
import './pilgrim.css';
import './fields.css';
import './services.css';

/* الخدمات: صفحة هادية وواضحة. صورة كبيرة ثابتة، وجنبها الخدمات تحت بعض: تفتح الخدمة اللي محتاجها، تختار، وتبعت طلب واحد.
   مفيش حركة بتشتغل لوحدها ولا صورة بتتغير غير لما الزائر يختار. مفيش أسعار أو أسماء فنادق أو موديلات عربيات متخترعة. */
// نفس قوايم اللوحة. الليموزين قائمة لوحدها عشان يظهر حتى لو قائمة الطيران والفنادق متعدّلة قبل كده. التأشيرات مخفية بدون حذف بياناتها
const mainRows = [serviceRows[0], serviceRows[1]], ride = transport.find(x => x.k === 'limo'), limoRow = [{ id: 'limo', t: 'ليموزين خاص', d: ride.d, list: ride.list, img: still('drive') }];
const HEADS = 30, NONE = 'يُحدد لاحقًا';
const ways = ['ذهاب وعودة', 'ذهاب فقط'], seats = ['الدرجة السياحية', 'درجة رجال الأعمال'], from = ['القاهرة', 'الإسكندرية'];
const placePic = t => places.find(p => p.title === t)?.image;
const cities = { 'جدة': '', 'المدينة المنورة': still('madinah'), 'إسطنبول': placePic('إسطنبول'), 'دبي': placePic('دبي'), 'الرياض': placePic('الرياض'), 'شرم الشيخ': placePic('شرم الشيخ') };
const towns = ['مكة المكرمة', 'المدينة المنورة'], cares = ['الأقرب إلى الحرم', 'إطلالة على الحرم', 'السعر المناسب', 'غرفة واسعة للعائلة'];
const spots = ['مطار جدة', 'مطار المدينة المنورة', 'فندقي في مكة', 'فندقي في المدينة المنورة', 'محطة قطار الحرمين'];
const cars = [['ليموزين خاص', 'car'], ['ميني فان للعائلة', 'users']], hours = [NONE, ...Array.from({ length: 24 }, (_, h) => (h % 12 || 12) + (h < 12 ? ' صباحًا' : ' مساءً'))];
const clean = v => String(v || '').trim() || NONE;

// كل خدمة: اسمها في الطلب، وسطر واحد فيه كل اختيارات العميل
const kinds = {
  hotel: { name: 'فندق', icon: 'hotel', line: w => [w.town, 'الوصول: ' + day(w.go, NONE), nights(w.stay), people(w.who), rooms(w.room), w.care] },
  limo: { name: 'ليموزين', icon: 'car', line: w => [w.car, `من ${clean(w.pick)} إلى ${clean(w.drop)}`, 'اليوم: ' + day(w.go, NONE), 'الساعة: ' + w.hour, people(w.who)] },
  flight: { name: 'تذاكر طيران', icon: 'plane', line: w => [w.way, `من ${clean(w.from)} إلى ${clean(w.to)}`, 'السفر: ' + day(w.go, NONE), w.way === ways[0] && 'العودة: ' + day(w.back, NONE), people(w.who), w.seat] },
};
const lineOf = (k, w) => kinds[k].line(w).filter(Boolean).join('، ');
const doors = [
  { id: 'hotel', t: 'الفنادق', d: 'غرفتك في مكة أو المدينة، ومسافتها من الحرم مكتوبة.', img: img.windowTea },
  { id: 'limo', t: 'الليموزين', d: 'سيارة خاصة من المطار إلى باب فندقك.', img: still('drive') },
  { id: 'flight', t: 'تذاكر الطيران', d: 'مواعيد وأسعار تختار بينها.', img: wingSun },
  { id: 'team', t: 'المشرفون', d: 'معك في الحج والعمرة، خطوة بخطوة.', img: still('sign') },
];
const Ticks = ({ s }) => <ul className="svp-ticks">{s.list.map((_, i) => <li key={i}><Icon name="check" size={18} /><R o={s} f={'list.' + i} /></li>)}</ul>;

/* ---------- خانات كل خدمة، بأسماء واضحة ---------- */
const forms = {
  hotel: ({ w, set }) => <><Chips label="المدينة" value={w.town} set={set('town')} options={towns} />
    <div className="fd-row"><When label="يوم الوصول" value={w.go} set={set('go')} /><Count label="الليالي" value={w.stay} set={set('stay')} max={30} say={nights} icon="moon" /><Count label="الضيوف" value={w.who} set={set('who')} max={HEADS} say={people} /><Count label="الغرف" value={w.room} set={set('room')} max={15} say={rooms} icon="hotel" /></div>
    <div className="fd-row one"><Pick label="الأهم عندك" value={w.care} set={set('care')} options={cares} icon="star" /></div></>,
  limo: ({ w, set }) => <><Chips label="نوع السيارة" value={w.car} set={set('car')} options={cars} />
    <div className="fd-row"><Pick label="من" value={w.pick} set={set('pick')} options={spots} other="مكان آخر" hint="اكتب المكان" /><Pick label="إلى" value={w.drop} set={set('drop')} options={spots} other="مكان آخر" hint="اكتب المكان" /><When label="اليوم" value={w.go} set={set('go')} /><Pick label="الساعة" value={w.hour} set={set('hour')} options={hours} icon="clock" /></div>
    <div className="fd-row one"><Count label="الركاب" value={w.who} set={set('who')} max={HEADS} say={people} /></div>
    {w.pick && w.pick === w.drop && <p className="svp-warn" role="status"><T>مكان الاستقبال والوصول متطابقان. غيّر أحدهما.</T></p>}</>,
  flight: ({ w, set }) => <><Chips label="نوع التذكرة" value={w.way} set={set('way')} options={ways} />
    <div className="fd-row"><Pick label="من" value={w.from} set={set('from')} options={from} other="مدينة أخرى" hint="اكتب المدينة" /><Pick label="إلى" value={w.to} set={set('to')} options={Object.keys(cities)} other="مدينة أخرى" hint="اكتب المدينة" />
      <When label="يوم السفر" value={w.go} set={v => { set('go')(v); if (w.back && w.back < v) set('back')(''); }} />{w.way === ways[0] ? <When label="يوم العودة" value={w.back} set={set('back')} min={w.go} /> : <Pick label="الدرجة" value={w.seat} set={set('seat')} options={seats} icon="ticket" />}</div>
    <div className={'fd-row' + (w.way === ways[0] ? '' : ' one')}><Count label="المسافرون" value={w.who} set={set('who')} max={HEADS} say={people} />{w.way === ways[0] && <Pick label="الدرجة" value={w.seat} set={set('seat')} options={seats} icon="ticket" />}</div></>,
};
function Service({ id, k, door, s, w, set, open, on, toggle, drop }) {
  const Form = forms[k];
  return <li id={id} tabIndex={-1} className={(open ? 'open' : '') + (on ? ' on' : '')}>
    <button type="button" className="svp-head" aria-expanded={open} aria-controls={id + '-form'} onClick={toggle}>
      <i aria-hidden="true"><Icon name={on ? 'check' : kinds[k].icon} size={26} /></i><span><b>{door?.t || kinds[k].name}</b><small>{on && !open ? lineOf(k, w) : door?.d}</small></span><u aria-hidden="true"><Icon name={open ? 'minus' : 'plus'} size={22} /></u></button>
    {open && <div className="svp-form" id={id + '-form'}><Form w={w} set={set} /><Ticks s={s} /><button type="button" className="svp-drop" onClick={drop}><T>لا أحتاج هذه الخدمة</T></button></div>}
  </li>;
}
const Shown = ({ src, p, pos }) => { const m = useMedia(src, { p }); return m.src && !m.hidden ? <img key={m.src} src={m.src} alt="" decoding="async" style={{ objectPosition: m.pos || pos }} /> : null; };

/* ---------- المشرفون: من قبل السفر لحد الرجوع. جزء من رحلات الدهمة، ومايتطلبوش لوحدهم (قرار الإدارة 29 ديسمبر 2026) ---------- */
const crew = [
  { t: 'قبل السفر', d: 'يجلس معكم، ويشرح البرنامج، ويجيب عن كل سؤال.', img: scene('airport-brief') },
  { t: 'في المطار', d: 'لوحة الدهمة أول ما تراه عند الوصول.', img: still('sign') },
  { t: 'في الطواف والسعي', d: 'يبقى مع المجموعة وسط الزحام، ويعينك على المناسك.', img: scene('tawaf-flag') },
  { t: 'مع كبار السن', d: 'لا يُترك أحد خلف المجموعة، مهما كانت خطوته.', img: still('care') },
];
function Team({ door }) {
  const all = rowsOf('services-crew', crew, 1);
  return (
    <Sec k="services-team" className="cr" id="team" tabIndex={-1}>
      <header className="wrap"><h2>{door?.t && door.t !== doors[3].t ? door.t : <T>ومعك مشرف طوال الرحلة</T>}</h2><p><T>مع كل مجموعة حج وعمرة من الدهمة مرشد ديني ومشرف إداري. المشرف جزء من برنامجك، لا خدمة تدفعها منفصلة.</T></p></header>
      <ul className="cr-row">{all.map(r => <li key={r.id} {...at(r)}><Pic src={r.img} p={pathOf(r, 'img')} alt="" loading="lazy" /><h3><R o={r} f="t" /></h3><p><R o={r} f="d" /></p></li>)}</ul>
      <Add to="lists.services-crew" label="لحظة" />
      <div className="wrap cr-go"><a className="btn btn-gold lg" href="#/umrah?go=sheikhs"><T>شيوخ ومشرفو العمرة</T></a><a className="btn lg cr-alt" href="#/hajj?go=sheikhs"><T>شيوخ ومشرفو الحج</T></a></div>
    </Sec>
  );
}

export default function Services() {
  useJump(); useQuiet(['desk', 'start']);
  const hero = content.pageHeroes['الخدمات'], base = 'pageHeroes.الخدمات.', main = rowsOf('services-main', mainRows), own = rowsOf('services-limo', limoRow), gate = rowsOf('services-doors', doors, 1), door = id => gate.find(d => d.id === id);
  const s = { hotel: main.find(x => x.id === 'd1'), limo: own[0], flight: main.find(x => x.id === 'd0') }, extras = useMemo(() => [...main.filter(x => !['d0', 'd1'].includes(x.id)), ...own.slice(1)], [main, own]), offers = editing || liveOffers().length > 0;
  const [w, setW] = useState({
    hotel: { town: towns[0], go: '', stay: 5, who: 2, room: 1, care: cares[0] },
    limo: { car: cars[0][0], pick: spots[0], drop: spots[2], go: '', hour: NONE, who: 2 },
    flight: { way: ways[0], from: from[0], to: 'جدة', go: '', back: '', who: 2, seat: seats[0] },
  });
  const [open, setOpen] = useState(''), [picked, setPicked] = useState([]), [also, setAlso] = useState([]);
  const set = k => f => v => setW(o => ({ ...o, [k]: { ...o[k], [f]: v } })), choose = k => { setOpen(k); setPicked(p => p.includes(k) ? p : [...p, k]); }, flip = id => setAlso(a => a.includes(id) ? a.filter(x => x !== id) : [...a, id]);
  // رابط زي #/services?go=hotel بيفتح الخدمة نفسها
  useEffect(() => { const run = () => { const k = hashParam('go'); if (forms[k]) choose(k); }; run(); addEventListener('hashchange', run); return () => removeEventListener('hashchange', run); }, []);
  const live = Object.keys(kinds).filter(k => s[k] && picked.includes(k)), chosen = extras.filter(x => also.includes(x.id)), has = live.length + chosen.length > 0, names = [...live.map(k => kinds[k].name), ...chosen.map(x => x.t)];
  const build = () => ({
    kind: 'other', people: Math.max(1, ...live.map(k => w[k].who)), program: names.join(' + '), when: live.map(k => w[k].go).filter(Boolean).sort()[0] || '',
    details: { ...Object.fromEntries(live.map(k => [kinds[k].name, lineOf(k, w[k]).slice(0, 300)])), ...(chosen.length ? { 'خدمات أخرى': chosen.map(x => x.t).join('، ').slice(0, 300) } : {}) },
    intro: `السلام عليكم، أرغب في ${names.join(' و')}.`,
  });
  // الصورة بتمشي مع اختيار الزائر بس: مدينة السفر، أو مدينة الفندق
  const look = open || 'hotel', d = door(look), own2 = look === 'flight' && cities[w.flight.to] || look === 'hotel' && w.hotel.town === towns[1] && img.roomMadinah;
  const props = k => ({ k, door: door(k), s: s[k], w: w[k], set: set(k), open: open === k, on: picked.includes(k), toggle: () => open === k ? setOpen('') : choose(k), drop: () => { setOpen(''); setPicked(p => p.filter(x => x !== k)); } });
  return (
    <>
      <Sec k="hero" fixed className="svp" id="desk" tabIndex={-1}>
        <div className="svp-pic" aria-hidden="true">{own2 ? <img key={own2} src={own2} alt="" decoding="async" style={{ objectPosition: look === 'flight' ? '60% 50%' : '60% 50%' }} /> : d && <Shown key={d.id} src={d.img} p={pathOf(d, 'img')} pos={look === 'limo' ? '52% 60%' : look === 'flight' ? '44% 50%' : '50% 58%'} />}</div>
        <div className="svp-desk">
          <h1><E p={base + 'title'}>{hero.title}</E></h1><p className="svp-lead"><T>اختر ما تحتاجه، ونرد عليك بعرض مكتوب.</T></p>
          <ul className="svp-list">
            {s.hotel && <Service id="hotel" {...props('hotel')} />}
            {s.limo && <Service id="limo" {...props('limo')} />}
            {s.flight && <Service id="flight" {...props('flight')} />}
          </ul>
          {extras.length > 0 && <div className="svp-more"><b><T>وتحتاج أيضًا؟</T></b><div className="ch">{extras.map(x => <button type="button" key={x.id} aria-pressed={also.includes(x.id)} onClick={() => flip(x.id)}><Icon name={also.includes(x.id) ? 'check' : 'plus'} size={18} />{x.t}</button>)}</div></div>}
          <div className={'svp-send' + (has ? ' has' : '')} id="start" tabIndex={-1}>
            <h2><T>أين نرد عليك؟</T></h2><p>{has ? <><T>طلبك:</T> <b>{names.join('، ')}</b></> : <T>اختر خدمة واحدة على الأقل من القائمة.</T>}</p>
            <RequestBox build={build} source="services-trip" disabled={!has} />
          </div>
        </div>
      </Sec>
      {editing && <div className="wrap svp-edit"><p><E p={base + 'lead'}>{hero.lead}</E></p>{gate.map(x => <div key={x.id} {...at(x)}><Pic src={x.img} p={pathOf(x, 'img')} alt="" /><b><R o={x} f="t" /></b><p><R o={x} f="d" /></p></div>)}{Object.values(s).filter(Boolean).map(x => <div key={'s' + x.id} {...at(x)}><b><R o={x} f="t" /></b><Ticks s={x} /></div>)}<Add to="lists.services-main" label="خدمة" /></div>}
      <Team door={door('team')} />
      {offers && <Offers />}
    </>
  );
}
