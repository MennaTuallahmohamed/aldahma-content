import React, { useEffect, useRef, useState } from 'react';
import { T, Sec, useMedia } from '../editable';
import { Icon } from '../ui';
import { RequestBox } from '../RequestBox';
import { authorizedPreview } from '../content';
import { real, scene } from '../real-media';
import { cairoToday } from '../programs';
import { seasons, options, restore, blank, label, whenOf, peopleOf, nightsUnit, toRequest } from './draft';
import { Head } from './parts';

export function Count({ v, set, min, max, label: text, sub }) {
  return <div className="bd-count"><span><b><T>{text}</T></b>{sub && <small><T>{sub}</T></small>}</span><span className="bd-ctl">
    <button type="button" onClick={() => set(v - 1)} disabled={v <= min} aria-label={'تقليل ' + text}><Icon name="minus" size={20} /></button><output aria-live="polite">{v}</output><button type="button" onClick={() => set(v + 1)} disabled={v >= max} aria-label={'زيادة ' + text}><Icon name="plus" size={20} /></button></span></div>;
}
const Pick = ({ title, group, value, set, multi }) => <fieldset className="bd-pick"><legend><T>{title}</T></legend><div>{options[group].map(([k, t]) => { const on = multi ? value.includes(k) : value === k; return <button key={k} type="button" aria-pressed={on} className={on ? 'on' : ''} onClick={() => set(multi ? (on ? value.filter(x => x !== k) : [...value, k]) : k)}>{on && <Icon name="check" size={17} />}<T>{t}</T></button>; })}</div></fieldset>;

// كل اختيار له صورته الحقيقية: المعاينة بتوضح إيه اللي بتختاره
const pictures = {
  start: 'images/kaaba-arch.jpg', people: real('p4-06.jpg'), makkah: real('p2-01.jpg'), madinah: real('p2-02.jpg'),
  economy: scene('hotel-entrance'), mid: 'images/window-tea.jpg', premium: 'images/tea-view.jpg', double: 'images/bed-view.jpg', triple: 'images/room-madinah-view.jpg', quad: 'images/room-madinah-view.jpg', family: 'images/room-madinah-view.jpg', any: 'images/window-tea.jpg', haram: 'images/room-view.jpg',
  flight: 'images/car-airport.jpg', train: scene('train-side'), car: 'images/car-airport.jpg', bus: scene('bus-night'), needs: scene('wheelchair'), nusuk: 'images/arafat-dusk.jpg', send: real('p4-12.jpg'),
};
const titles = ['الموعد والمسافرون', 'الليالي', 'الإقامة', 'السفر والانتقال', 'احتياجاتكم', 'الإرسال'];

export function Builder({ kind, title, lead }) {
  const hajj = kind === 'hajj', key = 'dahma_trip_' + kind;
  const [d, setD] = useState(() => { try { return restore(kind, JSON.parse(localStorage.getItem(key) || 'null')); } catch { return blank(kind); } });
  const [step, setStep] = useState(0), [look, setLook] = useState('start'), panel = useRef(null), moved = useRef(false);
  useEffect(() => { if (!authorizedPreview) try { localStorage.setItem(key, JSON.stringify(d)); } catch {} }, [d]);
  // اختيار جاي من قسم تاني في الصفحة (الغرفة مثلًا): بينزل هنا ويفتح خطوته
  useEffect(() => { const on = e => { if (e.detail.kind !== kind) return; setD(o => restore(kind, { ...o, ...e.detail.part })); setStep(2); setLook(e.detail.part.view === 'haram' ? 'haram' : e.detail.part.room || 'any'); }; addEventListener('pg-draft', on); return () => removeEventListener('pg-draft', on); }, []);
  const set = (k, pic) => v => { setD(o => ({ ...o, [k]: v })); setLook(pic ? (pic === true ? v : pic) : look); };
  const go = i => { setStep(i); moved.current = true; if (i === 5) setLook('send'); };
  useEffect(() => { if (moved.current) { panel.current?.focus({ preventScroll: true }); const r = panel.current?.getBoundingClientRect(); if (r && (r.top < 60 || r.top > innerHeight * .6)) panel.current.scrollIntoView({ block: 'start', behavior: 'auto' }); } }, [step]);
  const pic = useMedia(pictures[look], { k: 'look-' + look }), total = d.makkah + d.madinah, when = whenOf(d);
  const lines = [['calendar', when || 'الموعد لم يُحدد بعد'], ['users', peopleOf(d)], ['hotel', `مستوى ${label('level', d.level)}، غرفة ${label('room', d.room)}`], d.madinah > 0 && [d.move === 'car' ? 'car' : d.move, label('move', d.move)], hajj && d.nusuk !== 'ask' && ['kaaba', 'نسك ' + label('nusuk', d.nusuk)], d.budget && ['star', 'ميزانية الفرد نحو ' + d.budget], ...d.needs.map(n => ['check', label('needs', n)])].filter(Boolean);
  return (
    <Sec k={kind + '-builder'} className="bd" id="planner" tabIndex={-1}>
      <div className="wrap">
        {title && <Head t={title} d={lead} />}
        <div className="bd-grid">
          <aside className="bd-live" aria-label="ملخص رحلتك">
            <img key={pic.src} src={pic.src} alt="" loading="lazy" {...pic.attrs} />
            <div className="bd-sum" aria-live="polite">
              <p className="bd-total"><b>{total}</b> {nightsUnit(total)}</p>
              <div className="bd-split" aria-hidden="true"><i style={{ flexGrow: d.makkah }} />{d.madinah > 0 && <u style={{ flexGrow: d.madinah }} />}</div>
              <p className="bd-cities"><span><T>مكة</T> {d.makkah}</span>{d.madinah > 0 && <span><T>المدينة</T> {d.madinah}</span>}</p>
              <ul>{lines.map(([ic, t]) => <li key={t}><Icon name={ic} size={18} />{t}</li>)}</ul>
            </div>
          </aside>
          <div className="bd-form">
            <ol className="bd-steps">{titles.map((t, i) => <li key={t}><button type="button" className={i === step ? 'on' : i < step ? 'past' : ''} aria-current={i === step ? 'step' : undefined} onClick={() => go(i)}><i>{i + 1}</i><span><T>{t}</T></span></button></li>)}</ol>
            <div className="bd-panel" ref={panel} tabIndex={-1} role="group" aria-label={titles[step]}>
              <h3><T>{titles[step]}</T></h3>
              {step === 0 && <>
                <div className="bd-two">{hajj ? <label><span><T>الموسم</T></span><select value={d.season} onChange={e => set('season', 'start')(e.target.value)}><option value="">لم أحدده بعد</option><option>موسم الحج القادم</option><option>موسم لاحق</option></select></label>
                  : <><label><span><T>الشهر المناسب</T></span><select value={d.season} onChange={e => { set('season', 'start')(e.target.value); setD(o => ({ ...o, date: '' })); }}><option value="">لم أحدده بعد</option>{seasons.map(m => <option key={m}>{m}</option>)}</select></label>
                    <label><span><T>أو تاريخ محدد</T></span><input type="date" min={cairoToday()} value={d.date} onChange={e => { set('date', 'start')(e.target.value); setD(o => ({ ...o, season: '' })); }} /></label></>}</div>
                <Count v={d.adults} set={set('adults', 'people')} min={1} max={40} label="البالغون" /><Count v={d.kids} set={set('kids', 'people')} min={0} max={20} label="الأطفال" />
              </>}
              {step === 1 && <><Count v={d.makkah} set={set('makkah', 'makkah')} min={1} max={30} label="ليالي مكة" sub={hajj ? 'قبل أيام المشاعر وبعدها' : 'الإقامة قرب المسجد الحرام'} /><Count v={d.madinah} set={set('madinah', 'madinah')} min={0} max={20} label="ليالي المدينة" sub="اختر صفرًا إن لم تكن ضمن رحلتك" />{hajj && <Pick title="نوع النسك" group="nusuk" value={d.nusuk} set={set('nusuk', 'nusuk')} />}</>}
              {step === 2 && <><Pick title="مستوى الإقامة" group="level" value={d.level} set={set('level', true)} /><Pick title="نوع الغرفة" group="room" value={d.room} set={set('room', true)} /><Pick title="الإطلالة" group="view" value={d.view} set={set('view', true)} /><small className="pg-note"><T>الصور لتوضيح الاختيار. اسم الفندق وغرفتك وإطلالتها تُكتب في عرض البرنامج حسب التوفر.</T></small></>}
              {step === 3 && <><Pick title="الطيران" group="flight" value={d.flight} set={set('flight', 'flight')} /><div className="bd-two"><label><span><T>السفر من (اختياري)</T></span><input value={d.city} maxLength={80} onChange={e => set('city', 'flight')(e.target.value)} placeholder="مثال: القاهرة" /></label></div>{d.madinah > 0 && <Pick title="بين مكة والمدينة" group="move" value={d.move} set={set('move', true)} />}</>}
              {step === 4 && <><Pick multi title="اختر ما ينطبق" group="needs" value={d.needs} set={set('needs', 'needs')} /><div className="bd-two"><label><span><T>ميزانية تقريبية للفرد (اختياري)</T></span><input value={d.budget} maxLength={60} onChange={e => set('budget')(e.target.value)} placeholder="اكتب المبلغ والعملة" /></label></div><label className="bd-wide"><span><T>طلبات أخرى (اختياري)</T></span><textarea rows="3" maxLength={600} value={d.extra} onChange={e => set('extra')(e.target.value)} placeholder="مثال: نرغب في غرفة قريبة من المصعد" /></label></>}
              {step === 5 && <><p className="bd-say"><T>راجع الملخص، ثم اختر طريقة الإرسال. اختياراتك محفوظة على جهازك إن أردت العودة لاحقًا.</T></p><RequestBox build={() => toRequest(kind, d)} source={kind + '-designer'} note={false} /></>}
            </div>
            <div className="bd-nav">
              {step > 0 && <button type="button" className="btn btn-ghost lg" onClick={() => go(step - 1)}><T>السابق</T></button>}
              {step < 5 && <button type="button" className="btn btn-gold lg" onClick={() => go(step + 1)}>{step === 4 ? <T>راجع وأرسل</T> : <T>التالي</T>}</button>}
              {step < 4 && <button type="button" className="pg-link" onClick={() => go(5)}><T>اكتفيت، أريد الإرسال الآن</T></button>}
            </div>
          </div>
        </div>
      </div>
    </Sec>
  );
}
