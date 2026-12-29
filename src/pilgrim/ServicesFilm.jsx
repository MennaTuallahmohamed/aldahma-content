import React, { useEffect, useMemo, useState } from 'react';
import { content, editing } from '../content';
import { T, E, R, Pic, Sec, Add, rowsOf, at, pathOf } from '../editable';
import { Icon, waLink } from '../ui';
import { img, serviceRows, transport } from '../data';
import { real, scene } from '../real-media';
import { Offers, liveOffers } from '../pages/Inner';
import { RequestBox } from '../RequestBox';
import { Film } from './Film';
import { still, wide } from './film-data';
import { After, Choice, Day, Place, nights, numberOf, people, rooms, upTo } from './Ask';
import { useJump, goTo } from './util';
import './pilgrim.css';
import './ask.css';

/* مش مستخدمة: نسخة الفيلم من صفحة الخدمات، الإدارة طلبت فكرة مختلفة (Services.jsx). محفوظة للرجوع ليها.
   أربع خدمات، كل واحدة بمشهد وزر طلبها: الفندق، الليموزين، الطيران، ومشرفو الحج والعمرة.
   المشرف جزء من رحلاتنا (قرار الإدارة 29 ديسمبر 2026)، فزره بيودي لقسم المشرفين والبرامج، مش لطلب منفصل */
const film = [
  { k: 'stay', tab: 'الفنادق', t: 'خدمات الدهمة', d: '', img: still('room'), more: 'اطلب فندقك', go: 'hotel' },
  { k: 'drive', tab: 'الليموزين', when: 'ليموزين خاص', t: 'من المطار إلى باب فندقك', d: 'سائق يعرف موعدك ووجهتك. تنزل من الطائرة، وما بعدها علينا.', img: still('drive'), more: 'اطلب سيارتك', go: 'limo' },
  { k: 'air', tab: 'الطيران', when: 'تذاكر الطيران', t: 'مقعدك محجوز', d: 'نقارن لك المواعيد والأسعار، وتختار أنت ما يناسبك.', img: still('wing'), more: 'اطلب تذكرتك', go: 'flight' },
  { k: 'meet', tab: 'المشرفون', when: 'في رحلات الحج والعمرة', t: 'مشرفنا في انتظارك', d: 'من أول لحظة في المطار، وحتى تعود إلى بيتك.', img: still('sign'), more: 'تعرّف على دورهم', go: 'team' },
  { k: 'haram', tab: 'اطلب', t: 'والباقي علينا', d: 'قل لنا إلى أين ومتى، ونرد عليك بعرض مكتوب.', img: still('kiswa') },
];
if (wide()) film[2].img = still('seat');
// لو الإدارة غيّرت صورة واجهة الخدمات من اللوحة، صورتها هي اللي تفتح الفيلم
let own = [img.wing, film];
const filmFor = src => { if (!src || src === img.wing) return film; if (own[0] !== src) own = [src, film.map((r, i) => i ? r : { ...r, img: src })]; return own[1]; };

// الليموزين قائمة لوحدها، عشان يظهر حتى لو قائمة الطيران والفنادق متعدّلة من اللوحة قبل كده. التأشيرات مخفية بدون حذف بياناتها
const rows = [serviceRows[0], serviceRows[1]], ride = transport.find(x => x.k === 'limo'), limo = [{ id: 'limo', t: 'ليموزين خاص', d: ride.d, list: ride.list, img: still('drive') }];
const kindOf = { d0: 'flight', d1: 'hotel', limo: 'limo' }, icons = { flight: 'plane', hotel: 'hotel', limo: 'car' }, HEADS = 30;
const from = ['القاهرة', 'الإسكندرية'], to = ['جدة', 'المدينة المنورة', 'الرياض', 'دبي', 'إسطنبول'], cities = ['مكة المكرمة', 'المدينة المنورة'];
const spots = ['مطار جدة', 'مطار المدينة المنورة', 'فندقي في مكة', 'فندقي في المدينة المنورة', 'محطة قطار الحرمين'], cars = ['سيارة ليموزين', 'ميني فان للعائلة'];
const hours = ['لم يتحدد بعد', ...Array.from({ length: 24 }, (_, h) => (h % 12 || 12) + (h < 12 ? ' صباحًا' : ' مساءً'))];
const ways = ['ذهاب وعودة', 'ذهاب فقط'], cares = ['القرب من الحرم', 'الإطلالة', 'السعر المناسب', 'غرفة واسعة للعائلة'];

function Say({ kind, s, w, set }) {
  if (kind === 'flight') return <div className="ak-say"><T>أريد تذكرة</T> <Choice label="نوع التذكرة" value={w.way} set={set('way')} options={ways} /> <T>من</T> <Place label="من مدينة" value={w.from} set={set('from')} options={from} /> <T>إلى</T> <Place label="إلى مدينة" value={w.to} set={set('to')} options={to} /><T>، السفر</T> <Day label="يوم السفر" value={w.go} set={v => { set('go')(v); if (w.back && w.back < v) set('back')(''); }} />{w.way === ways[0] && <><T>، والعودة</T> <Day label="يوم العودة" value={w.back} set={set('back')} min={w.go} /></>}<T>، وعددنا</T> <Choice label="عدد المسافرين" value={w.who} set={set('who')} options={upTo(HEADS, people)} /></div>;
  if (kind === 'hotel') return <div className="ak-say"><T>أبحث عن فندق في</T> <Place label="المدينة" value={w.city} set={set('city')} options={cities} /><T>، الوصول</T> <Day label="يوم الوصول" value={w.go} set={set('go')} /><T>، والمدة</T> <Choice label="عدد الليالي" value={w.stay} set={set('stay')} options={upTo(20, nights)} /><T>، وعددنا</T> <Choice label="عدد الضيوف" value={w.who} set={set('who')} options={upTo(HEADS, people)} /> <T>في</T> <Choice label="عدد الغرف" value={w.room} set={set('room')} options={upTo(10, rooms)} /><T>، والأهم عندي</T> <Choice label="الأهم في الفندق" value={w.care} set={set('care')} options={cares} /></div>;
  if (kind === 'limo') return <div className="ak-say"><T>أريد</T> <Choice label="نوع السيارة" value={w.car} set={set('car')} options={cars} /> <T>من</T> <Place label="مكان الاستقبال" value={w.pick} set={set('pick')} options={spots} other="مكان آخر" hint="اكتب المكان" /> <T>إلى</T> <Place label="مكان الوصول" value={w.drop} set={set('drop')} options={[spots[2], ...spots.filter(x => x !== spots[2])]} other="مكان آخر" hint="اكتب المكان" /><T>، يوم</T> <Day label="يوم الانتقال" value={w.go} set={set('go')} /><T>، والساعة</T> <Choice label="ساعة الاستقبال" value={w.hour} set={set('hour')} options={hours} /><T>، وعددنا</T> <Choice label="عدد الركاب" value={w.who} set={set('who')} options={upTo(HEADS, people)} /></div>;
  return <div className="ak-say"><T>أرغب في خدمة</T> <strong>{s.t}</strong><T>، وعددنا</T> <Choice label="عدد المسافرين" value={w.who} set={set('who')} options={upTo(HEADS, people)} /></div>;
}
const details = (kind, w) => kind === 'flight' ? { 'نوع التذكرة': w.way, 'من': w.from, 'إلى': w.to, 'العودة': w.way === ways[0] ? w.back : '' } : kind === 'hotel' ? { 'المدينة': w.city, 'مدة الإقامة': w.stay, 'عدد الغرف': w.room, 'الأهم في الفندق': w.care } : kind === 'limo' ? { 'نوع السيارة': w.car, 'الاستقبال من': w.pick, 'الوصول إلى': w.drop, 'الساعة': w.hour === hours[0] ? '' : w.hour } : {};

function Service({ s }) {
  const kind = kindOf[s.id] || 'other', [w, setW] = useState({ way: ways[0], from: from[0], to: to[0], city: cities[0], go: '', back: '', stay: nights(5), who: people(2), room: rooms(1), care: cares[0], car: cars[0], pick: spots[0], drop: spots[2], hour: hours[0] });
  const set = k => v => setW(x => ({ ...x, [k]: v }));
  const build = () => ({ kind: 'other', people: numberOf(w.who, people, HEADS), program: s.t, when: w.go, details: details(kind, w), intro: `السلام عليكم، أرغب في ${s.t}.` });
  return (
    <div {...at(s)}>
      <Say kind={kind} s={s} w={w} set={set} />
      <div className="ak-grid">
        <figure className={'ak-pic' + (s.img2 ? ' pair' : '')}><Pic src={s.img} p={pathOf(s, 'img')} alt="" loading="lazy" />{s.img2 && <Pic src={s.img2} p={pathOf(s, 'img2')} alt="" loading="lazy" />}
          <figcaption><b><R o={s} f="t" /></b><span><R o={s} f="d" /></span><ul>{s.list.map((_, i) => <li key={i}><Icon name="check" size={18} /><R o={s} f={'list.' + i} /></li>)}</ul></figcaption></figure>
        <div className="ak-send"><h3><T>أين نرد عليك؟</T></h3><RequestBox build={build} source={'services-' + kind} /></div>
      </div>
    </div>
  );
}

/* مشرفونا: صور حقيقية من رحلات الدهمة، وتحت كل صورة دورهم في اللحظة دي */
const crew = [
  { id: 'c0', t: 'في المطار', d: 'لوحة الدهمة أول ما تراه عند الوصول، ومعها من يستقبلك.', img: scene('airport-sign') },
  { id: 'c1', t: 'في الطريق', d: 'يشرح لك الخطوة القادمة قبل أن تصل إليها.', img: scene('bus-guide') },
  { id: 'c2', t: 'في المزارات', d: 'يحكي لك قصة المكان وأنت واقف فيه.', img: scene('uhud-guide') },
  { id: 'c3', t: 'مع كبار السن', d: 'لا يُترك أحد خلف المجموعة، مهما كانت خطوته.', img: scene('wheelchair') },
];
function Team() {
  const all = rowsOf('services-team', crew, 1);
  return (
    <Sec k="services-team" className="cw" id="team" tabIndex={-1}>
      <div className="wrap">
        <div className="cw-head"><div><h2><T>مشرفونا معك، لا على الهاتف فقط</T></h2><p><T>مع كل مجموعة حج وعمرة مرشد ديني ومشرف إداري. الأول للمناسك، والثاني لكل ما عداها.</T></p></div>
          <div className="cw-go"><a className="btn btn-gold lg" href="#/umrah?go=start"><T>برامج العمرة</T></a><a className="btn lg cw-alt" href="#/hajj?go=start"><T>برامج الحج</T></a></div></div>
        <ul className="cw-row">{all.map(r => <li key={r.id} {...at(r)}><Pic src={r.img} p={pathOf(r, 'img')} alt="" loading="lazy" /><div><b><R o={r} f="t" /></b><p><R o={r} f="d" /></p></div></li>)}</ul>
        <Add to="lists.services-team" label="دور" />
      </div>
    </Sec>
  );
}

export default function Services() {
  useJump();
  const hero = content.pageHeroes['الخدمات'], base = 'pageHeroes.الخدمات.', flights = rowsOf('services-main', rows), cars = rowsOf('services-limo', limo), all = useMemo(() => [...flights, ...cars], [flights, cars]), [tab, setTab] = useState(all[0]?.id), cur = all.find(x => x.id === tab) || all[0], offers = editing || liveOffers().length > 0;
  useEffect(() => { const pick = e => { const s = all.find(x => kindOf[x.id] === e.detail); if (s) { setTab(s.id); goTo('start'); } }; addEventListener('pg-open', pick); return () => removeEventListener('pg-open', pick); }, [all]);
  const keys = e => { const d = { ArrowLeft: 1, ArrowRight: -1 }[e.key], n = all[all.indexOf(cur) + d]; if (!d || !n) return; e.preventDefault(); setTab(n.id); document.getElementById('sv-' + n.id)?.focus(); };
  return (
    <>
      <Film k="services-film" listKey="services-film" rows={filmFor(hero.image)} label="خدمات الدهمة" skip={['start', 'اطلب الآن']}
        head={<><h1><E p={base + 'title'}>{hero.title}</E></h1><p><E p={base + 'lead'}>{hero.lead}</E></p></>}
        end={<div className="fm-ends"><button type="button" className="btn btn-gold lg" onClick={() => goTo('start')}><T>اختر خدمتك</T></button></div>} />
      <Sec k="services-desk" className="ak" id="start" tabIndex={-1}>
        <div className="wrap">
          <h2 className="ak-t"><T>اطلبها في جملة واحدة</T></h2>
          <p className="ak-hint"><T>اختر الخدمة، ثم اضغط على أي كلمة ملوّنة لتغييرها.</T></p>
          {!editing && all.length > 1 && <div className="ak-tabs" role="tablist" aria-label="الخدمة" onKeyDown={keys}>{all.map(s => <button key={s.id} type="button" role="tab" id={'sv-' + s.id} aria-controls="sv-panel" aria-selected={s === cur} tabIndex={s === cur ? 0 : -1} onClick={() => setTab(s.id)}><Icon name={icons[kindOf[s.id]] || 'star'} size={24} />{s.t}</button>)}</div>}
          {editing ? all.map(s => <Service key={s.id} s={s} />) : cur && <div role="tabpanel" id="sv-panel" aria-labelledby={'sv-' + cur.id}><Service key={cur.id} s={cur} /></div>}
          <Add to="lists.services-main" label="خدمة" />
          <After />
          <p className="ak-else"><T>تريد الطيران والفندق معًا؟</T> <a className="pg-link" href={waLink('السلام عليكم، أرغب في حجز طيران وفندق معًا.')} target="_blank" rel="noreferrer"><Icon name="whatsapp" size={18} /><T>اكتب لنا على واتساب</T></a></p>
          {(editing || !offers) && <p className="ak-else"><T>وللعروض المتاحة الآن،</T> <a className="pg-link" href={waLink('السلام عليكم، أرغب في معرفة العروض المتاحة حاليًا.')} target="_blank" rel="noreferrer"><T>اسأل فريقنا</T></a></p>}
        </div>
      </Sec>
      <Team />
      {offers && <Offers />}
    </>
  );
}
