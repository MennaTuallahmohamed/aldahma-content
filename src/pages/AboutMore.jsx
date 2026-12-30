import React, { useEffect, useRef, useState } from 'react';
import { content, editing } from '../content';
import { T, R, Pic, Sec, Add, list, rowsOf, at, pathOf, useMedia } from '../editable';
import { Icon } from '../ui';
import { journey } from '../data';
import { scene } from '../real-media';
import { testimonials } from '../testimonials';
import '../about-more.css';

const ar2 = n => n.toLocaleString('en-US', { minimumIntegerDigits: 2 });
const calm = () => editing || (typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches);
function useSeen(threshold = 0.2) {
  const ref = useRef(null), [seen, setSeen] = useState(calm);
  useEffect(() => {
    if (seen || !ref.current) return;
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setSeen(true); io.disconnect(); } }, { threshold });
    io.observe(ref.current); return () => io.disconnect();
  }, [seen, threshold]);
  return [ref, seen];
}

/* ---------- الفريق على الأرض: لقطات من فيديوهات رحلاتنا ---------- */
const field = [
  { t: 'فريق الدهمة بستراته المميزة، تعرفه من بعيد', img: scene('team-vests'), pos: '50% 45%' },
  { t: 'لافتة الدهمة تنتظرك في المطار', img: scene('airport-sign'), pos: '50% 35%' },
  { t: 'المرشد يشرح في الحافلة قبل كل محطة', img: scene('bus-guide'), pos: '50% 30%' },
  { t: 'عربة ومرافق لمن يحتاج', img: scene('wheelchair'), pos: '50% 60%' },
  { t: 'السيرة تُروى في مكانها عند جبل أحد', img: scene('uhud-guide'), pos: '50% 30%' },
  { t: 'المشرفون يمشون مع ضيوفنا في المدينة', img: scene('team-walk'), pos: '50% 40%' },
  { t: 'جلسة شرح مع المجموعة', img: scene('museum-talk'), pos: '50% 50%' },
  { t: 'كلمة قبل الانطلاق من المطار', img: scene('airport-brief'), pos: '50% 30%' },
];
export function FieldTeam() {
  const rows = rowsOf('about-field', field, 1);
  const [ref, seen] = useSeen(0.12);
  return (
    <Sec k="about-field" className="af">
      <div className="wrap">
        <header className="af-head">
          <p className="af-kicker"><i aria-hidden="true" /><T>من الميدان، لا من الكتالوج</T></p>
          <h2><T>هكذا نرافقك، بالصور</T></h2>
          <p><T>لقطات من فيديوهات رحلاتنا نفسها: من لافتة المطار إلى شرح السيرة عند جبل أحد. هذا ما نقصده حين نقول إننا معك على الأرض.</T></p>
        </header>
        <div ref={ref} className={'af-grid' + (seen ? ' seen' : '')}>
          {rows.map((r, i) => (
            <figure key={r.id} {...at(r)} className={'af-f af-' + (i % 8)} style={{ '--i': i }}>
              <Pic src={r.img} p={pathOf(r, 'img')} alt={r.t} loading="lazy" decoding="async" style={{ objectPosition: r.pos || 'center' }} />
              <figcaption><R o={r} f="t" /></figcaption>
            </figure>
          ))}
        </div>
        <Add to="lists.about-field" label="لقطة" />
      </div>
    </Sec>
  );
}

/* ---------- رحلتك معنا في خمس خطوات (نفس خطوات الرئيسية) ---------- */
export function JourneySteps() {
  const rows = rowsOf('about-journey', journey, 1);
  const [ref, seen] = useSeen(0.25);
  return (
    <Sec k="about-journey" className="aj">
      <div className="wrap">
        <header className="af-head center">
          <p className="af-kicker"><i aria-hidden="true" /><T>من أول مكالمة حتى تعود إلى بيتك</T></p>
          <h2><T>رحلتك معنا خطوة بخطوة</T></h2>
        </header>
        <ol ref={ref} className={'aj-path' + (seen ? ' seen' : '')} style={{ '--n': rows.length }}>
          <svg className="aj-line" viewBox="0 0 1000 40" preserveAspectRatio="none" aria-hidden="true"><path d="M0,20 C120,0 230,40 350,20 S580,0 700,20 S900,40 1000,20" /></svg>
          {rows.map((r, i) => (
            <li key={r.id} {...at(r)} style={{ '--i': i }}>
              <span className="aj-dot" aria-hidden="true">{ar2(i + 1)}</span>
              <div className="aj-pic"><Pic src={r.img} p={pathOf(r, 'img')} alt="" loading="lazy" decoding="async" /></div>
              <h3><R o={r} f="t" /></h3>
              <p><R o={r} f="d" /></p>
            </li>
          ))}
        </ol>
        <Add to="lists.about-journey" label="خطوة" />
      </div>
    </Sec>
  );
}

/* ---------- شيوخ الدهمة: نفس الشيوخ المعتمدين في صفحة العمرة ---------- */
function Face({ s }) {
  const m = useMedia(s.image || '', { p: pathOf(s, 'image') });
  if (!m.src || (m.hidden && !editing)) return null;
  return <li {...at(s)}><span className="as-arch"><img src={m.src} alt="" loading="lazy" decoding="async" style={{ objectPosition: m.pos || '50% 26%' }} {...m.attrs} /></span><b><R o={s} f="title" /></b></li>;
}
export function SheikhStrip() {
  const rows = list('sheikhs', (content.sheikhs || []).filter(s => s.enabled && s.image));
  if (!rows.length) return null;
  return (
    <Sec k="about-sheikhs" className="as">
      <div className="wrap as-in">
        <div className="as-copy">
          <p className="af-kicker"><i aria-hidden="true" /><T>شيوخ الدهمة</T></p>
          <h2><T>معك من يشرح المناسك قبل أن تؤديها</T></h2>
          <p><T>يرافق شيوخ الدهمة مجموعاتنا في الحافلة والحرم وعند كل منسك. تعلن الدهمة أسماء المرافقين لكل رحلة بعد تأكيدها.</T></p>
          <a className="btn btn-ghost lg" href="#/umrah"><T>تعرّف عليهم في صفحة العمرة</T> <Icon name="arrow" size={16} /></a>
        </div>
        <ul className="as-row" style={{ '--n': Math.min(rows.length, 7) }}>{rows.slice(0, 7).map(s => <Face key={s.id} s={s} />)}</ul>
      </div>
    </Sec>
  );
}

/* ---------- وعدٌ وشهادة: كل التزام وجنبه كلام ضيف كتبه بنفسه ---------- */
const pairs = [
  { t: 'مرشدون ومشرفون مع المجموعة طوال الرحلة', who: 'Salwa Salama' },
  { t: 'إقامة نختارها ونجهزها بأنفسنا', who: 'Basma Elshourbagy' },
  { t: 'ترتيب دقيق لكل تفصيلة', who: 'Reem Hessewe' },
  { t: 'نعاملك كما نعامل أهلنا', who: 'Nany Mahmoud' },
  { t: '«صدق نرتقي به»، شعار نعمل به', who: 'Shamel Mohamed' },
];
export function ProofPairs() {
  const rows = rowsOf('about-proof', pairs, 1).map(r => ({ r, q: testimonials.find(x => x.name === r.who) })).filter(x => x.q || editing);
  const [ref, seen] = useSeen(0.15);
  if (!rows.length) return null;
  return (
    <Sec k="about-proof" className="ap">
      <div className="wrap">
        <header className="af-head">
          <p className="af-kicker"><i aria-hidden="true" /><T>وعدٌ وشهادة</T></p>
          <h2><T>لا تأخذ كلامنا وحده</T></h2>
          <p><T>كل التزام هنا، وجنبه كلمة كتبها أحد ضيوفنا بنفسه بعد رحلته.</T></p>
        </header>
        <ol ref={ref} className={'ap-list' + (seen ? ' seen' : '')}>
          {rows.map(({ r, q }, i) => (
            <li key={r.id} {...at(r)} style={{ '--i': i }}>
              <div className="ap-promise"><span aria-hidden="true">{ar2(i + 1)}</span><h3><R o={r} f="t" /></h3></div>
              <figure className="ap-quote">
                <blockquote dir="auto">{q ? q.text : 'اكتبي اسم صاحب الشهادة كما في ملف الشهادات'}</blockquote>
                <figcaption dir="auto">{editing ? <R o={r} f="who" /> : q.name}</figcaption>
              </figure>
            </li>
          ))}
        </ol>
        <p className="ap-more"><a href="#/memories?to=reviews"><T>اقرأ كل شهادات ضيوفنا</T> <Icon name="arrow" size={14} /></a></p>
      </div>
    </Sec>
  );
}
