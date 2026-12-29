import React, { useEffect, useRef, useState } from 'react';
import { T, R, Pic, Sec, list, at, pathOf } from '../editable';
import { content } from '../content';
import { Icon } from '../ui';
import { RequestBox } from '../RequestBox';
import '../planner2.css';

/* «ابدأ تخطيط رحلتك الآن»: أسئلة قليلة خطوة بخطوة، ثم الباقات الموجودة فعلًا ومقارنتها وملخص يتبعت للشركة.
   لا أسعار مخترعة: الباقات بدون سعر تقول «السعر حسب الموسم». */
export const kinds = [['umrah', 'عمرة', 'kaaba'], ['hajj', 'حج', 'moon'], ['tourism', 'رحلة سياحية', 'globe']];
export const seasons = ['رمضان', 'إجازة نصف العام', 'الصيف', 'لم أحدد بعد'];
export const budgets = [['economy', 'اقتصادية', 'أفضل قيمة مقابل السعر'], ['mid', 'متوسطة', 'توازن بين القرب والسعر'], ['premium', 'مميزة', 'أقرب إقامة وخدمة خاصة']];
export const hotels = [['near', 'قريب جدًا من الحرم', 'مشي قصير إلى الصلاة'], ['mid', 'متوسط المسافة', 'توازن بين السعر والقرب'], ['eco', 'اقتصادي', 'أبعد قليلًا مع نقل مريح']];
export const rooms = ['غرفة ثنائية', 'غرفة ثلاثية', 'غرفة رباعية', 'غرفة عائلية'];
export const prefs = ['إطلالة على الحرم إن توفرت', 'قرب المصاعد والمداخل لكبار السن', 'غرف متجاورة للعائلة'];
export const steps = ['نوع الرحلة', 'المسافرون', 'موعد السفر', 'الميزانية', 'الإقامة', 'الباقات والملخص'];
export const today = () => new Intl.DateTimeFormat('en-CA', { timeZone: 'Africa/Cairo' }).format(new Date());
export const monthLabel = v => { try { return new Intl.DateTimeFormat('ar-EG', { month: 'long', year: 'numeric' }).format(new Date(v + '-01T12:00:00')); } catch { return v; } };

function Counter2({ label, sub, value, set, min, max }) {
  return (
    <div className="tp-count">
      <div><b><T>{label}</T></b>{sub && <small><T>{sub}</T></small>}</div>
      <div className="tp-count-ctl">
        <button type="button" onClick={() => set(Math.max(min, value - 1))} disabled={value <= min} aria-label={'تقليل ' + label}><Icon name="minus" size={18} /></button>
        <output aria-live="polite">{value}</output>
        <button type="button" onClick={() => set(Math.min(max, value + 1))} disabled={value >= max} aria-label={'زيادة ' + label}><Icon name="plus" size={18} /></button>
      </div>
    </div>
  );
}
const Choice = ({ on, onClick, children, className = '' }) => <button type="button" className={'tp-opt ' + className + (on ? ' on' : '')} aria-pressed={on} onClick={onClick}>{children}</button>;

export function TripPlanner() {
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
  const travellers = a.adults + a.children;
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
    kind: a.kind || 'other', people: travellers, when,
    program: tourism ? 'رحلة سياحية حسب الطلب' : best?.name || '',
    details: Object.fromEntries(summary.filter(([k]) => !['نوع الرحلة', 'موعد السفر', 'الباقة الأقرب'].includes(k))),
  });
  return (
    <Sec k="home-9" className="sec tp" id="planner">
      <div className="wrap">
        <div className="tp-head">
          <h2><T>ابدأ تخطيط رحلتك الآن</T></h2>
          <p><T>ست خطوات قصيرة، ثم نعرض لك الباقات المتاحة ونرسل ملخص طلبك لفريقنا برقم مرجعي.</T></p>
        </div>
        <div className="tp-box">
          <ol className="tp-progress" aria-label="خطوات التخطيط">
            {steps.map((t, k) => <li key={t} className={k === step ? 'cur' : k < step ? 'done' : ''} aria-current={k === step ? 'step' : undefined}>
              <button type="button" disabled={k > step && !ready.slice(0, k).every(Boolean)} onClick={() => setStep(k)}><i>{k < step ? <Icon name="check" size={14} /> : k + 1}</i><span><T>{t}</T></span></button>
            </li>)}
          </ol>
          <div className="tp-body">
            <h3 className="tp-q" tabIndex={-1} ref={head}><small><T>الخطوة</T> {step + 1} <T>من</T> {steps.length}</small>{[
              'ما نوع رحلتك؟', 'كم عدد المسافرين؟', 'متى تحب أن تسافر؟', 'ما الميزانية المناسبة لك؟', tourism ? 'تفضيلات الإقامة' : 'مستوى الفندق وتفضيلات الإقامة', 'الباقات المناسبة وملخص طلبك'][step]}</h3>

            {step === 0 && <div className="tp-grid four">{kinds.map(([k, t, ic]) => <Choice key={k} on={a.kind === k} onClick={() => { set('kind', k); next(); }} className="big"><Icon name={ic} size={30} /><b><T>{t}</T></b></Choice>)}</div>}

            {step === 1 && <div className="tp-counts">
              <Counter2 label="البالغون" value={a.adults} set={v => set('adults', v)} min={1} max={30} />
              <Counter2 label="الأطفال" sub="أقل من 12 سنة" value={a.children} set={v => set('children', v)} min={0} max={20} />
            </div>}

            {step === 2 && <div className="tp-when">
              <div className="tp-grid four">{seasons.map(s => <Choice key={s} on={!a.month && a.season === s} onClick={() => setA(x => ({ ...x, season: s, month: '' }))}><b><T>{s}</T></b></Choice>)}</div>
              <label className="tp-month"><span><T>أو اختر شهرًا محددًا</T></span><input type="month" min={day.slice(0, 7)} value={a.month} onChange={e => set('month', e.target.value)} /></label>
            </div>}

            {step === 3 && <div className="tp-grid three">{budgets.map(([k, t, d]) => <Choice key={k} on={a.budget === k} onClick={() => set('budget', k)}><b><T>{t}</T></b><small><T>{d}</T></small></Choice>)}</div>}

            {step === 4 && <div className="tp-stay">
              {!tourism && <fieldset><legend><T>مسافة الفندق من الحرم</T></legend><div className="tp-grid three">{hotels.map(([k, t, d]) => <Choice key={k} on={a.hotel === k} onClick={() => set('hotel', k)}><b><T>{t}</T></b><small><T>{d}</T></small></Choice>)}</div></fieldset>}
              <fieldset><legend><T>نوع الغرفة (اختياري)</T></legend><div className="tp-chips">{rooms.map(r => <Choice key={r} on={a.room === r} onClick={() => set('room', a.room === r ? '' : r)} className="chip"><T>{r}</T></Choice>)}</div></fieldset>
              {!tourism && <fieldset><legend><T>تفضيلات أخرى (اختياري)</T></legend><div className="tp-chips">{prefs.map(p => <Choice key={p} on={a.prefs.includes(p)} onClick={() => set('prefs', a.prefs.includes(p) ? a.prefs.filter(x => x !== p) : [...a.prefs, p])} className="chip"><Icon name="check" size={14} /><T>{p}</T></Choice>)}</div></fieldset>}
            </div>}

            {step === 5 && <div className="tp-result">
              {!tourism && <>
                <div className="tp-pk-grid">
                  {packages.map(p => (
                    <article key={p.id} {...at(p)} className={'tp-pk' + (p === best ? ' best' : '')}>
                      {p === best && <span className="tp-best"><T>الأقرب لاختياراتك</T></span>}
                      <Pic src={p.img} p={pathOf(p, 'img')} alt="" loading="lazy" />
                      <div>
                        <small><R o={p} f="tag" /></small>
                        <h4><R o={p} f="name" /></h4>
                        <ul>{p.list.map((l, i) => <li key={i}><Icon name="check" size={15} /><R o={p} f={'list.' + i} /></li>)}</ul>
                        <p className="tp-price"><T>السعر حسب الموسم والتوفر</T></p>
                        <label className="tp-cmp"><input type="checkbox" checked={compare.includes(p.id)} onChange={() => toggleCompare(p.id)} /> <T>أضف للمقارنة</T></label>
                      </div>
                    </article>
                  ))}
                </div>
                {shown.length > 1 && <div className="tp-compare" role="region" aria-label="مقارنة الباقات">
                  <table>
                    <thead><tr><th scope="col"><T>المقارنة</T></th>{shown.map(p => <th key={p.id} scope="col">{p.name}</th>)}</tr></thead>
                    <tbody>
                      <tr><th scope="row"><T>مناسبة لـ</T></th>{shown.map(p => <td key={p.id}>{p.tag || '—'}</td>)}</tr>
                      {Array.from({ length: Math.max(...shown.map(p => p.list.length)) }, (_, i) => <tr key={i}><th scope="row">{i === 0 ? <T>المميزات</T> : ''}</th>{shown.map(p => <td key={p.id}>{p.list[i] || ''}</td>)}</tr>)}
                      <tr><th scope="row"><T>السعر</T></th>{shown.map(p => <td key={p.id}><T>حسب الموسم والتوفر</T></td>)}</tr>
                    </tbody>
                  </table>
                </div>}
                {shown.length === 1 && <p className="tp-note"><T>اختر باقة أخرى على الأقل للمقارنة.</T></p>}
              </>}
              {tourism && places.length > 0 && <div className="tp-places"><p><T>وجهات نرتبها لك:</T></p><div className="tp-chips">{places.map(d => <span key={d.id} className="tp-tag">{d.title}</span>)}</div><a className="tp-link" href="#/tourism"><T>اكتشف كل الوجهات</T> <Icon name="arrow" size={14} /></a></div>}
              {programs.length > 0 && <div className="tp-programs">
                <p className="tp-sub"><T>برامج وعروض متاحة الآن</T></p>
                {programs.map(x => <div key={x.id} className="tp-program"><b>{x.title}</b><span>{x.duration}</span><span>{x.price || 'اسأل عن السعر'}</span>{x.offer && x.endDate && <small><T>العرض حتى</T> {x.endDate}</small>}</div>)}
              </div>}
              <div className="tp-final">
                <div className="tp-summary">
                  <p className="tp-sub"><T>ملخص طلبك</T></p>
                  <dl>{summary.map(([k, v]) => <div key={k}><dt><T>{k}</T></dt><dd>{v}</dd></div>)}</dl>
                  <button type="button" className="tp-edit" onClick={() => setStep(0)}><Icon name="edit" size={15} /> <T>تعديل الاختيارات</T></button>
                </div>
                <RequestBox build={build} source="home-planner" />
              </div>
            </div>}

            {step < steps.length - 1 && <div className="tp-nav">
              {step > 0 ? <button type="button" className="btn btn-ghost" onClick={back}><Icon name="arrow" size={16} className="flip" /> <T>السابق</T></button> : <span />}
              <button type="button" className="btn btn-gold" onClick={next} disabled={!ready[step]}><T>{step === steps.length - 2 ? 'اعرض الباقات' : 'التالي'}</T> <Icon name="arrow" size={16} /></button>
            </div>}
            {step === steps.length - 1 && <div className="tp-nav"><button type="button" className="btn btn-ghost" onClick={back}><Icon name="arrow" size={16} className="flip" /> <T>السابق</T></button><span /></div>}
          </div>
        </div>
      </div>
    </Sec>
  );
}
