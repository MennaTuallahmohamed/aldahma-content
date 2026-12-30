import React from 'react';
import { T, R, Add, rowsOf, at } from '../editable';
import { Icon, Faq } from '../ui';
import { checklist } from '../data';
import { Countdown, Sar } from './Tools';
import { Ihram, Health, Glossary, Quiz, usePrayer, cities, to12 } from './GuideMore';
import Guide from '../guide/Guide';
import '../guide2.css';
import '../guide3.css';

/* «دليل الحاج والمعتمر»: الصفحة نفسها في src/guide، وهنا اللوحات اللي بتتفتح منها.
   كل المحتوى الديني كان موجود ومراجع في الموقع؛ مواقيت الصلاة من تقويم أم القرى (Aladhan) مباشرة. */
/* ---------- مواقيت الصلاة في مكة والمدينة ---------- */
const prayerRows = [['الفجر', 'Fajr'], ['الشروق', 'Sunrise'], ['الظهر', 'Dhuhr'], ['العصر', 'Asr'], ['المغرب', 'Maghrib'], ['العشاء', 'Isha']];
function Prayer() {
  const { data, error } = usePrayer();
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

const companionExtras = [
  ['ihram','shield','الإحرام ومحظوراته',Ihram],
  ['docs','id','المستندات والإرشادات',Docs],
  ['health','heart','صحتك وسلامتك',Health],
  ['glossary','search','مصطلحات المناسك',Glossary],
  ['quiz','sparkle','اختبر معلوماتك',Quiz],
  ['faq','star','الأسئلة الشائعة',Faq],
  ['countdown','calendar','العد التنازلي',Countdown],
  ['currency','compass','تحويل العملات',Sar],
];
export default function PilgrimGuide(){ return <Guide Prayer={Prayer} extras={companionExtras}/>; }
