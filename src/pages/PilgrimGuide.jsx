import React, { useEffect, useRef, useState } from 'react';
import { T, R, Sec, Add, rowsOf, at, pathOf } from '../editable';
import { Arch, Icon, PageHero, Faq, waLink } from '../ui';
import { img, rites, hajjDays, checklist } from '../data';
import { Tally, Duas, Countdown, Sar } from './Tools';
import '../guide2.css';

/* «دليل الحاج والمعتمر»: دليل المعتمر + الأدوات في صفحة واحدة بتبويبات واضحة.
   كل المحتوى الديني هنا كان موجود ومراجع في الموقع؛ مواقيت الصلاة من تقويم أم القرى (Aladhan) مباشرة. */
const tabs = [
  ['rites', 'المناسك خطوة بخطوة', 'kaaba'],
  ['duas', 'الأدعية والأذكار', 'moon'],
  ['tally', 'عداد الطواف والسعي', 'compass'],
  ['prayer', 'مواقيت الصلاة', 'clock'],
  ['checklist', 'قائمة التجهيز', 'check'],
  ['docs', 'المستندات والإرشادات', 'id'],
  ['faq', 'الأسئلة الشائعة', 'star'],
];
const tabFromHash = () => { const m = /[?&]tab=([a-z]+)/.exec(location.hash); return tabs.some(t => t[0] === m?.[1]) ? m[1] : (location.hash.startsWith('#/tools') ? 'tally' : 'rites'); };

/* ---------- المناسك ---------- */
function Rites() {
  const [mode, setMode] = useState('umrah');
  const umrah = rowsOf('umrah-rites', rites, 1);
  const hajj = rowsOf('guide-hajj-days', hajjDays, 1);
  return (
    <div className="gx-panel">
      <div className="seg" role="group" aria-label="اختر المنسك">
        <button type="button" aria-pressed={mode === 'umrah'} className={mode === 'umrah' ? 'on' : ''} onClick={() => setMode('umrah')}><T>مناسك العمرة</T></button>
        <button type="button" aria-pressed={mode === 'hajj'} className={mode === 'hajj' ? 'on' : ''} onClick={() => setMode('hajj')}><T>أيام الحج</T></button>
      </div>
      {mode === 'umrah' ? <ol className="gx-steps">
        {umrah.map((r, i) => (
          <li key={r.id} {...at(r)}>
            <span className="gx-n">{i + 1}</span>
            <div>
              <h3><R o={r} f="t" /></h3>
              <p><R o={r} f="d" /></p>
              {r.tip && <p className="gx-tip"><Icon name="compass" size={16} /> <R o={r} f="tip" /></p>}
            </div>
            {r.img && <Arch src={r.img} p={pathOf(r, 'img')} ratio="4 / 3" line={false} className="gx-pic" />}
          </li>
        ))}
      </ol> : <ol className="gx-steps">
        {hajj.map((r, i) => (
          <li key={r.id} {...at(r)}>
            <span className="gx-n">{i + 1}</span>
            <div>
              <small className="gx-day"><R o={r} f="day" /></small>
              <h3><R o={r} f="t" /></h3>
              <p><R o={r} f="d" /></p>
            </div>
            {r.img && <Arch src={r.img} p={pathOf(r, 'img')} ratio="4 / 3" line={false} className="gx-pic" />}
          </li>
        ))}
      </ol>}
      <p className="note-box"><Icon name="shield" size={18} /> <T>المحتوى للتعريف العام وليس فتوى. يُرجع لأهل العلم ولمرشد المجموعة في التفاصيل الشرعية.</T></p>
    </div>
  );
}

/* ---------- مواقيت الصلاة في مكة والمدينة ---------- */
const prayerRows = [['الفجر', 'Fajr'], ['الشروق', 'Sunrise'], ['الظهر', 'Dhuhr'], ['العصر', 'Asr'], ['المغرب', 'Maghrib'], ['العشاء', 'Isha']];
const cities = [['Makkah', 'مكة المكرمة'], ['Madinah', 'المدينة المنورة']];
const to12 = t => { const [h, m] = String(t).slice(0, 5).split(':').map(Number); if (Number.isNaN(h)) return t; return `${((h + 11) % 12) + 1}:${String(m).padStart(2, '0')} ${h < 12 ? 'ص' : 'م'}`; };
function Prayer() {
  const [data, setData] = useState({}), [error, setError] = useState(false);
  useEffect(() => {
    let alive = true;
    Promise.all(cities.map(([c]) => fetch(`https://api.aladhan.com/v1/timingsByCity?city=${c}&country=Saudi%20Arabia&method=4`).then(r => { if (!r.ok) throw Error(); return r.json(); })))
      .then(list => { if (alive) setData(Object.fromEntries(list.map((j, k) => [cities[k][0], j.data]))); })
      .catch(() => alive && setError(true));
    return () => { alive = false; };
  }, []);
  const any = Object.values(data)[0];
  return (
    <div className="gx-panel">
      {any && <p className="gx-date"><Icon name="calendar" size={17} /> {any.date.hijri.day} {any.date.hijri.month.ar} {any.date.hijri.year} <T>هـ</T> · {any.date.readable}</p>}
      {error && <p className="note-box" role="alert"><Icon name="clock" size={18} /> <T>تعذّر تحميل مواقيت اليوم الآن. تأكد من الاتصال بالإنترنت ثم أعد فتح الصفحة.</T></p>}
      {!error && !any && <p className="gx-loading" role="status"><T>جاري تحميل مواقيت اليوم…</T></p>}
      <div className="gx-prayer">
        {cities.map(([c, name]) => data[c] && (
          <div key={c} className="gx-city">
            <h3><Icon name={c === 'Makkah' ? 'kaaba' : 'star'} size={20} /> <T>{name}</T></h3>
            <ul>{prayerRows.map(([ar, k]) => <li key={k}><span><T>{ar}</T></span><b dir="ltr">{to12(data[c].timings[k])}</b></li>)}</ul>
          </div>
        ))}
      </div>
      <p className="gx-src"><T>المواقيت بالتوقيت المحلي لكل مدينة، وفق تقويم أم القرى، من خدمة Aladhan. قد تختلف دقيقة أو دقيقتين عن إعلان المسجد.</T></p>
    </div>
  );
}

/* ---------- قائمة التجهيز ---------- */
const groupIcons = { 'الوثائق': 'id', 'الملابس': 'star', 'الصحة': 'shield', 'متفرقات': 'compass' };
const ready = p => p === 100 ? 'جاهز للسفر. تقبل الله منك' : p >= 70 ? 'اقتربت، بقيت أشياء قليلة' : p >= 30 ? 'أنت في منتصف الطريق' : p > 0 ? 'بداية موفقة، تابع بالوثائق' : 'ابدأ بالوثائق، فهي الأهم';
function Checklist() {
  const groups = rowsOf('guide-checklist', checklist, 1);
  const all = groups.flatMap(g => g.items.map(i => g.g + '|' + i));
  const [done, setDone] = useState(() => { try { return JSON.parse(localStorage.getItem('dahma_check') || '[]'); } catch { return []; } });
  const save = n => { setDone(n); try { localStorage.setItem('dahma_check', JSON.stringify(n)); } catch {} };
  const toggle = k => save(done.includes(k) ? done.filter(x => x !== k) : [...done, k]);
  const count = all.filter(k => done.includes(k)).length;
  const pct = all.length ? Math.round(count / all.length * 100) : 0;
  const ring = 78, L = 2 * Math.PI * ring;
  const leftText = groups.map(g => { const r = g.items.filter(i => !done.includes(g.g + '|' + i)); return r.length ? `${g.g}: ${r.join('، ')}` : ''; }).filter(Boolean).join('\n');
  return (
    <div className="gx-panel gd">
      <div className={'gd-top' + (pct === 100 ? ' full' : '')}>
        <div className="gd-ring" role="img" aria-label={`الجاهزية ${pct} بالمئة`}>
          <svg viewBox="0 0 200 200" aria-hidden="true"><circle cx="100" cy="100" r={ring} className="gd-bg" /><circle cx="100" cy="100" r={ring} className="gd-fg" strokeDasharray={L} strokeDashoffset={L * (1 - pct / 100)} /></svg>
          <b>{pct}<small>%</small></b>
        </div>
        <div className="gd-msg">
          <h2><T>{ready(pct)}</T></h2>
          <p>{count} <T>من</T> {all.length} <T>جاهز. يُحفظ تقدمك في هذا المتصفح.</T></p>
          <div className="gd-act">
            {count < all.length
              ? <a className="btn btn-gold" href={waLink('السلام عليكم، هذه الأشياء التي لم أجهزها بعد لرحلتي:\n' + leftText + '\nأرجو مساعدتي.')} target="_blank" rel="noreferrer"><Icon name="whatsapp" size={18} /> <T>أرسل المتبقي لفريقنا</T></a>
              : <a className="btn btn-gold" href={waLink('السلام عليكم، جهّزت كل شيء وأرغب في تأكيد حجز رحلتي.')} target="_blank" rel="noreferrer"><Icon name="whatsapp" size={18} /> <T>أكّد حجزك الآن</T></a>}
            <button type="button" className="btn btn-ghost" onClick={() => save([])}><T>ابدأ من جديد</T></button>
          </div>
        </div>
      </div>
      <div className="gd-grid">
        {groups.map(g => {
          const n = g.items.filter(i => done.includes(g.g + '|' + i)).length;
          return (
            <div key={g.id} {...at(g)} className={'gd-col' + (n === g.items.length ? ' all' : '')}>
              <header><span className="gd-ic"><Icon name={groupIcons[g.g] || 'check'} size={22} /></span><h3><R o={g} f="g" /></h3><em>{n}/{g.items.length}</em></header>
              <div className="gd-bar"><i style={{ width: (n / g.items.length) * 100 + '%' }} /></div>
              {g.items.map((it, i) => { const k = g.g + '|' + it, on = done.includes(k); return (
                <label key={k} className={on ? 'on' : ''}><input type="checkbox" checked={on} onChange={() => toggle(k)} /><span className="box" aria-hidden="true"><Icon name="check" size={15} /></span><span className="gd-t"><R o={g} f={'items.' + i} /></span></label>
              ); })}
            </div>
          );
        })}
      </div>
      <Add to="lists.guide-checklist" label="قائمة" />
    </div>
  );
}

/* ---------- المستندات والإرشادات ---------- */
const docsNote = 'جواز سفر ساري، وصور شخصية، وبيانات الحجز، وتأشيرة أو تصريح بحسب نوع الرحلة. المتطلبات تتغير، لذلك نؤكدها معك قبل الحجز.';
const tips = [
  'جهّز ملابس الإحرام في حقيبة اليد قبل الطيران.',
  'الزحام أخف غالبًا في الساعات المتأخرة أو المبكرة.',
  'المسافة طويلة، اختر حذاءً مريحًا لما بعد الطواف.',
  'احرص على البقاء مع مجموعتك واحفظ رقم المشرف.',
  'أكثر من الماء وتجنب الشمس المباشرة.',
  'لو كنت قادمًا بالطائرة، يخبرك مرشد المجموعة بموعد الإحرام قبل الوصول إلى محاذاة الميقات.',
];
function Docs() {
  const docs = (checklist.find(g => g.g === 'الوثائق') || { items: [] }).items;
  return (
    <div className="gx-panel split2 gx-docs">
      <div className="card-s">
        <span className="ic-b"><Icon name="id" size={22} /></span>
        <h3><T>المستندات المطلوبة</T></h3>
        <ul className="gx-list">{rowsOf('guide-docs', docs).map(x => <li key={x.id} {...at(x)}><Icon name="check" size={16} /><R o={x} f="t" /></li>)}</ul>
        <p className="gx-small"><T>{docsNote}</T></p>
        <Add to="lists.guide-docs" label="مستند" />
      </div>
      <div className="card-s">
        <span className="ic-b"><Icon name="compass" size={22} /></span>
        <h3><T>إرشادات تساعدك أثناء الرحلة</T></h3>
        <ul className="gx-list">{rowsOf('guide-tips', tips).map(x => <li key={x.id} {...at(x)}><Icon name="star" size={16} /><R o={x} f="t" /></li>)}</ul>
        <Add to="lists.guide-tips" label="إرشاد" />
        <a className="gx-more" href="#/umrah"><T>مواقيت الإحرام على الخريطة في صفحة العمرة</T> <Icon name="arrow" size={14} /></a>
      </div>
    </div>
  );
}

export default function PilgrimGuide() {
  const [tab, setTab] = useState(tabFromHash);
  const list = useRef(null);
  useEffect(() => { const f = () => setTab(tabFromHash()); addEventListener('hashchange', f); return () => removeEventListener('hashchange', f); }, []);
  const choose = k => { setTab(k); history.replaceState(null, '', '#/guide?tab=' + k); };
  const keys = e => {
    const i = tabs.findIndex(t => t[0] === tab);
    const n = e.key === 'ArrowLeft' ? i + 1 : e.key === 'ArrowRight' ? i - 1 : e.key === 'Home' ? 0 : e.key === 'End' ? tabs.length - 1 : null;
    if (n === null) return; e.preventDefault();
    const k = tabs[(n + tabs.length) % tabs.length][0]; choose(k);
    list.current?.querySelector(`[data-tab="${k}"]`)?.focus();
  };
  return (
    <>
      <PageHero crumb="دليل المعتمر" title="دليلك قبل أن تحزم حقيبتك" lead="المناسك خطوة بخطوة، والأدعية، وعداد الطواف والسعي، ومواقيت الصلاة، وقائمة التجهيز، في صفحة واحدة." image={img.passport} cta="اسأل عن رحلتك" />
      <Sec k="guide-1" className="sec gx">
        <div className="wrap">
          <h2 className="sr-only">دليل الحاج والمعتمر</h2>
          <div className="gx-tabs" role="tablist" aria-label="أقسام الدليل" ref={list} onKeyDown={keys}>
            {tabs.map(([k, t, ic]) => <button key={k} type="button" role="tab" id={'tab-' + k} data-tab={k} aria-selected={tab === k} aria-controls={'panel-' + k} tabIndex={tab === k ? 0 : -1} className={tab === k ? 'on' : ''} onClick={() => choose(k)}><Icon name={ic} size={20} /><span><T>{t}</T></span></button>)}
          </div>
          <div role="tabpanel" id={'panel-' + tab} aria-labelledby={'tab-' + tab} className="gx-body">
            {tab === 'rites' && <Rites />}
            {tab === 'duas' && <div className="gx-panel gx-tool"><Duas /><p className="note-box"><Icon name="shield" size={18} /> <T>الأدعية للتعريف العام. يُرجع لأهل العلم في التفاصيل الشرعية.</T></p></div>}
            {tab === 'tally' && <div className="gx-panel gx-tool two"><Tally /><Countdown /></div>}
            {tab === 'prayer' && <Prayer />}
            {tab === 'checklist' && <Checklist />}
            {tab === 'docs' && <Docs />}
            {tab === 'faq' && <div className="gx-panel gx-faq"><Faq /><div className="card-s"><h3><T>لم تجد إجابة سؤالك؟</T></h3><p><T>اسألنا مباشرة وسيرد عليك أحد أفراد فريقنا.</T></p><a className="btn btn-gold" href={waLink('السلام عليكم، عندي سؤال عن الحج أو العمرة.')} target="_blank" rel="noreferrer"><Icon name="whatsapp" size={18} /> <T>اسأل على واتساب</T></a><div className="gx-sar"><Sar /></div></div></div>}
          </div>
        </div>
      </Sec>
    </>
  );
}
