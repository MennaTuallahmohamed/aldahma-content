import React, { useEffect, useRef, useState } from 'react';
import { T, R, Pic, Sec, list, at, pathOf } from '../editable';
import { content } from '../content';
import { Icon } from '../ui';
import { img } from '../data';
import { real } from '../real-media';
import { RequestBox } from '../RequestBox';
import { kinds, seasons, budgets, hotels, rooms, prefs, steps, today, monthLabel } from '../pages/TripPlanner';
import './planner.css';

/* ==========================================================
   ٧) خطط رحلتك (المغرب): نفس منطق «ابدأ تخطيط رحلتك» ونفس إرسال الطلب (RequestBox)،
   بشكل تجربة: سؤال واحد كبير في كل خطوة، وجنبه «بطاقة رحلتك» بتتملي قدامك مع كل اختيار،
   وصورتها بتتغير حسب نوع الرحلة. الخلفية غروب: كريمي ← ذهبي ← ليل، وبتسلّم لفصل الليل.
   لا أسعار مخترعة: الباقات بتقول «السعر حسب الموسم والتوفر».
   ========================================================== */
const pics = { start: real('p1-07.jpg'), umrah: real('p2-01.jpg'), hajj: img.arafatRock, madinah: 'images/madinah-sunset.jpg', tourism: real('september-window.jpg') };
const ar = n => n.toLocaleString('ar-EG');
const questions = ['ما نوع رحلتك؟', 'كم عدد المسافرين؟', 'متى تحب أن تسافر؟', 'ما الميزانية المناسبة لك؟', 'الإقامة', 'الباقات المناسبة لك'];

function Count({ label, sub, value, set, min, max }) {
  return (
    <div className="dn-count">
      <div><b><T>{label}</T></b>{sub && <small><T>{sub}</T></small>}</div>
      <div className="dn-count-ctl">
        <button type="button" onClick={() => set(Math.max(min, value - 1))} disabled={value <= min} aria-label={'تقليل ' + label}><Icon name="minus" size={22} /></button>
        <output aria-live="polite">{ar(value)}</output>
        <button type="button" onClick={() => set(Math.min(max, value + 1))} disabled={value >= max} aria-label={'زيادة ' + label}><Icon name="plus" size={22} /></button>
      </div>
    </div>
  );
}
// العدد بالعربي السليم: بالغ واحد، بالغان، ٣ بالغين، ١١ بالغًا
const people = (n, one, two, few, many) => n === 1 ? one : n === 2 ? two : ar(n) + ' ' + (n <= 10 ? few : many);

const Opt = ({ on, onClick, children, className = '' }) => <button type="button" className={'dn-opt ' + className + (on ? ' on' : '')} aria-pressed={on} onClick={onClick}>{children}<i className="dn-opt-tick" aria-hidden="true"><Icon name="check" size={14} /></i></button>;

export function DayPlanner() {
  const [step, setStep] = useState(0);
  const [a, setA] = useState({ kind: '', adults: 2, children: 0, season: '', month: '', budget: '', hotel: '', room: '', prefs: [] });
  const [compare, setCompare] = useState([]);
  const head = useRef(null), first = useRef(true);
  const set = (k, v) => setA(x => ({ ...x, [k]: v }));
  useEffect(() => { if (first.current) { first.current = false; return; } head.current?.focus({ preventScroll: true }); }, [step]);

  const kindName = kinds.find(k => k[0] === a.kind)?.[1] || '';
  const when = a.month ? monthLabel(a.month) : a.season;
  const tourism = a.kind === 'tourism';
  const ready = [!!a.kind, a.adults > 0, !!when, !!a.budget, tourism || !!a.hotel, true];
  const next = () => setStep(s => Math.min(steps.length - 1, s + 1));
  const back = () => setStep(s => Math.max(0, s - 1));
  const packages = list('packages', content.packages);
  const best = packages[{ economy: 0, mid: 1, premium: 2 }[a.budget] ?? 1] || packages[0];
  const day = today();
  const programs = [...content.offers.filter(o => o.enabled && (!o.endDate || o.endDate >= day)).map(o => ({ ...o, offer: true })), ...content.trips.filter(t => t.enabled)].filter(x => x.category === a.kind).slice(0, 4);
  const places = tourism ? content.destinations.filter(d => d.enabled).slice(0, 6) : [];
  const shown = packages.filter(p => compare.includes(p.id));
  const toggleCompare = id => setCompare(c => c.includes(id) ? c.filter(x => x !== id) : [...c, id].slice(-3));
  const travellers = people(a.adults, 'بالغ واحد', 'بالغان', 'بالغين', 'بالغًا') + (a.children ? ' و' + people(a.children, 'طفل واحد', 'طفلان', 'أطفال', 'طفلًا') : '');
  const summary = [
    ['نوع الرحلة', kindName],
    ['المسافرون', `${a.adults} بالغ${a.children ? ` و${a.children} أطفال` : ''}`],
    ['موعد السفر', when],
    ['الميزانية', budgets.find(b => b[0] === a.budget)?.[1]],
    !tourism && ['مستوى الفندق', hotels.find(h => h[0] === a.hotel)?.[1]],
    a.room && ['نوع الغرفة', a.room],
    a.prefs.length > 0 && ['تفضيلات الإقامة', a.prefs.join('، ')],
    !tourism && best && ['الباقة الأقرب', best.name],
  ].filter(x => x && x[1]);
  const build = () => ({
    kind: a.kind || 'other', people: a.adults + a.children, when,
    program: tourism ? 'رحلة سياحية حسب الطلب' : best?.name || '',
    details: Object.fromEntries(summary.filter(([k]) => !['نوع الرحلة', 'موعد السفر', 'الباقة الأقرب'].includes(k))),
  });
  // بطاقة الرحلة: الصفوف بتتملي مع الاختيارات
  const card = [
    ['compass', 'نوع الرحلة', kindName],
    ['users', 'المسافرون', step > 0 ? travellers : ''],
    ['calendar', 'موعد السفر', when],
    ['star', 'الميزانية', budgets.find(b => b[0] === a.budget)?.[1]],
    ['hotel', 'الإقامة', tourism ? (a.room || '') : hotels.find(h => h[0] === a.hotel)?.[1]],
  ];
  const pic = pics[a.kind] || pics.start;

  return (
    <Sec k="home-9" className="dn-sec dn-plan" id="planner">
      <div className="dn-wrap">
        <header className="dn-plan-head" data-dn>
          <p className="dn-eyebrow"><T>خطط رحلتك</T></p>
          <h2 className="dn-h2"><T>ابدأ تخطيط رحلتك الآن</T></h2>
          <p className="dn-lead"><T>ست خطوات قصيرة، ثم نعرض لك الباقات المتاحة ونرسل ملخص طلبك لفريقنا برقم مرجعي.</T></p>
        </header>

        <div className="dn-plan-box" data-dn style={{ '--d': 1 }}>
          <div className="dn-plan-main">
            <div className="dn-plan-progress" aria-hidden="true"><i style={{ width: ((step + 1) / steps.length * 100) + '%' }} /></div>
            <h3 className="dn-plan-q" tabIndex={-1} ref={head}>
              <small><T>الخطوة</T> {ar(step + 1)} <T>من</T> {ar(steps.length)}</small>
              <T>{questions[step]}</T>
            </h3>

            {step === 0 && <div className="dn-kinds">{kinds.map(([k, t, ic]) => (
              <button key={k} type="button" className={'dn-kind' + (a.kind === k ? ' on' : '')} aria-pressed={a.kind === k} onClick={() => { set('kind', k); next(); }}>
                <img src={pics[k]} alt="" loading="lazy" decoding="async" />
                <span className="dn-kind-tx"><Icon name={ic} size={22} /><b><T>{t}</T></b></span>
              </button>
            ))}</div>}

            {step === 1 && <div className="dn-counts">
              <Count label="البالغون" value={a.adults} set={v => set('adults', v)} min={1} max={30} />
              <Count label="الأطفال" sub="أقل من 12 سنة" value={a.children} set={v => set('children', v)} min={0} max={20} />
            </div>}

            {step === 2 && <div className="dn-when">
              <div className="dn-opts two">{seasons.map(s => <Opt key={s} on={!a.month && a.season === s} onClick={() => setA(x => ({ ...x, season: s, month: '' }))}><b><T>{s}</T></b></Opt>)}</div>
              <label className="dn-month"><span><T>أو اختر شهرًا محددًا</T></span><input type="month" min={day.slice(0, 7)} value={a.month} onChange={e => set('month', e.target.value)} /></label>
            </div>}

            {step === 3 && <div className="dn-opts">{budgets.map(([k, t, d]) => <Opt key={k} on={a.budget === k} onClick={() => set('budget', k)}><b><T>{t}</T></b><small><T>{d}</T></small></Opt>)}</div>}

            {step === 4 && <div className="dn-stay-q">
              {!tourism && <fieldset><legend><T>مسافة الفندق من الحرم</T></legend><div className="dn-opts">{hotels.map(([k, t, d]) => <Opt key={k} on={a.hotel === k} onClick={() => set('hotel', k)}><b><T>{t}</T></b><small><T>{d}</T></small></Opt>)}</div></fieldset>}
              <fieldset><legend><T>نوع الغرفة (اختياري)</T></legend><div className="dn-chips">{rooms.map(r => <Opt key={r} on={a.room === r} onClick={() => set('room', a.room === r ? '' : r)} className="chip"><T>{r}</T></Opt>)}</div></fieldset>
              {!tourism && <fieldset><legend><T>تفضيلات أخرى (اختياري)</T></legend><div className="dn-chips">{prefs.map(p => <Opt key={p} on={a.prefs.includes(p)} onClick={() => set('prefs', a.prefs.includes(p) ? a.prefs.filter(x => x !== p) : [...a.prefs, p])} className="chip"><T>{p}</T></Opt>)}</div></fieldset>}
            </div>}

            {step === 5 && <div className="dn-result">
              {!tourism && <>
                <ul className="dn-pk">
                  {packages.map(p => (
                    <li key={p.id} {...at(p)} className={p === best ? 'best' : ''}>
                      <Pic src={p.img} p={pathOf(p, 'img')} alt="" loading="lazy" />
                      <div>
                        {p === best && <span className="dn-pk-best"><T>الأقرب لاختياراتك</T></span>}
                        <small><R o={p} f="tag" /></small>
                        <h4><R o={p} f="name" /></h4>
                        <ul>{p.list.map((l, i) => <li key={i}><Icon name="check" size={15} /><R o={p} f={'list.' + i} /></li>)}</ul>
                        <p className="dn-pk-foot"><span><T>السعر حسب الموسم والتوفر</T></span><label><input type="checkbox" checked={compare.includes(p.id)} onChange={() => toggleCompare(p.id)} /> <T>أضف للمقارنة</T></label></p>
                      </div>
                    </li>
                  ))}
                </ul>
                {shown.length > 1 && <div className="dn-compare" role="region" aria-label="مقارنة الباقات">
                  <table>
                    <thead><tr><th scope="col"><T>المقارنة</T></th>{shown.map(p => <th key={p.id} scope="col">{p.name}</th>)}</tr></thead>
                    <tbody>
                      <tr><th scope="row"><T>مناسبة لـ</T></th>{shown.map(p => <td key={p.id}>{p.tag || '—'}</td>)}</tr>
                      {Array.from({ length: Math.max(...shown.map(p => p.list.length)) }, (_, i) => <tr key={i}><th scope="row">{i === 0 ? <T>المميزات</T> : ''}</th>{shown.map(p => <td key={p.id}>{p.list[i] || ''}</td>)}</tr>)}
                      <tr><th scope="row"><T>السعر</T></th>{shown.map(p => <td key={p.id}><T>حسب الموسم والتوفر</T></td>)}</tr>
                    </tbody>
                  </table>
                </div>}
                {shown.length === 1 && <p className="dn-note"><T>اختر باقة أخرى على الأقل للمقارنة.</T></p>}
              </>}
              {tourism && places.length > 0 && <div className="dn-places"><p><T>وجهات نرتبها لك:</T></p><div className="dn-chips">{places.map(d => <span key={d.id} className="dn-tag">{d.title}</span>)}</div><a className="dn-link" href="#/tourism"><T>اكتشف كل الوجهات</T> <Icon name="arrow" size={16} /></a></div>}
              {programs.length > 0 && <div className="dn-programs">
                <p className="dn-sub"><T>برامج وعروض متاحة الآن</T></p>
                {programs.map(x => <div key={x.id} className="dn-program"><b>{x.title}</b><span>{x.duration}</span><span>{x.price || 'اسأل عن السعر'}</span>{x.offer && x.endDate && <small><T>العرض حتى</T> {x.endDate}</small>}</div>)}
              </div>}
              <div className="dn-send">
                <p className="dn-sub"><T>أرسل طلبك لفريقنا</T></p>
                <RequestBox build={build} source="home-planner" />
              </div>
            </div>}

            <div className="dn-plan-nav">
              {step > 0 ? <button type="button" className="dn-back" onClick={back}><Icon name="arrow" size={18} className="flip" /> <T>السابق</T></button> : <span />}
              {step < steps.length - 1 && step > 0 && <button type="button" className="btn btn-gold lg" onClick={next} disabled={!ready[step]}><T>{step === steps.length - 2 ? 'اعرض الباقات' : 'التالي'}</T> <Icon name="arrow" size={18} /></button>}
            </div>
          </div>

          <aside className="dn-plan-card" aria-label="بطاقة رحلتك">
            <div className="dn-card-pic" aria-hidden="true">
              {Object.entries(pics).map(([k, src]) => <img key={k} src={src} alt="" className={src === pic ? 'on' : ''} loading="lazy" decoding="async" />)}
            </div>
            <div className="dn-card-body">
              <p className="dn-card-t"><span>✦</span> <T>بطاقة رحلتك</T></p>
              <dl>
                {card.map(([ic, k, v]) => (
                  <div key={k} className={v ? 'set' : ''}>
                    <dt><Icon name={ic} size={17} /> <T>{k}</T></dt>
                    <dd key={v || 'empty'}>{v || <T>لم تحدد بعد</T>}</dd>
                  </div>
                ))}
              </dl>
              {step > 0 && <button type="button" className="dn-card-edit" onClick={() => setStep(0)}><Icon name="edit" size={15} /> <T>تعديل الاختيارات</T></button>}
            </div>
          </aside>
        </div>
      </div>
    </Sec>
  );
}
