import React, { useEffect, useMemo, useRef, useState } from 'react';
import { editing } from '../content';
import { T, R, Pic, Sec, Add, rowsOf, at, pathOf } from '../editable';
import { Icon } from '../ui';
import { scene, real } from '../real-media';
import { Lightbox } from '../Lightbox';
import '../memories-more.css';

const calm = () => editing || (typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches);
const ar2 = n => n.toLocaleString('en-US', { minimumIntegerDigits: 2 });
const ar = n => n.toLocaleString('en-US');

/* ==================== الرحلة في لقطات ====================
   كل اللقطات مأخوذة من فيديوهات رحلات الدهمة نفسها (public/real/scenes). على الشاشة الكبيرة الشريط بيتحرك
   بالعرض مع التمرير، وعلى الموبايل بيتسحب بالصباع. */
const frames = [
  { c: 'الوصول', t: 'نصل معًا بملابس الإحرام', img: scene('arrivals-group') },
  { c: 'مكة المكرمة', t: 'الفوج كله في طريقه إلى المسجد الحرام', img: scene('ihram-group') },
  { c: 'المسجد الحرام', t: 'الكعبة المشرفة أمام عينيك', img: scene('kaaba-day') },
  { c: 'الطواف', t: 'نطوف معًا، ولا يضيع أحد من المجموعة', img: scene('tawaf-flag') },
  { c: 'السعي', t: 'بين الصفا والمروة', img: scene('saee-lights') },
  { c: 'الجعرانة', t: 'إلى ميقات الجعرانة لعمرة أخرى', img: scene('jiranah-group') },
  { c: 'قطار الحرمين', t: 'من مكة إلى المدينة بالقطار السريع', img: scene('train-side') },
  { c: 'في الطريق', t: 'المرشد بيننا في العربة', img: scene('train-seats') },
  { c: 'المدينة المنورة', t: 'تحت مظلات المسجد النبوي', img: scene('nabawi-umbrellas') },
  { c: 'مسجد قباء', t: 'ركعتان في أول مسجد بُني في الإسلام', img: scene('quba-inside') },
  { c: 'جبل أحد', t: 'نسمع السيرة في مكانها', img: scene('uhud-group') },
  { c: 'قبل العودة', t: 'لحظة دعاء مع المجموعة', img: scene('dua-group') },
];

export function TripFrames() {
  const rows = rowsOf('memories-frames', frames, 1);
  const box = useRef(null), stick = useRef(null), track = useRef(null);
  const [pin] = useState(() => !calm() && typeof matchMedia !== 'undefined' && matchMedia('(min-width: 900px) and (min-height: 600px)').matches);
  const [n, setN] = useState(0);
  useEffect(() => {
    if (!pin) return;
    const el = box.current, st = stick.current, tr = track.current;
    let raf = 0, max = 0;
    const f = () => {
      raf = 0;
      const p = max ? Math.min(1, Math.max(0, -el.getBoundingClientRect().top / max)) : 0;
      tr.style.transform = `translate3d(${(p * max).toFixed(1)}px,0,0)`;
      st.style.setProperty('--p', p.toFixed(4));
      setN(Math.round(p * (rows.length - 1)));
    };
    const size = () => { max = Math.max(0, tr.scrollWidth - st.clientWidth); el.style.height = innerHeight + max + 'px'; f(); };
    const q = () => { if (!raf) raf = requestAnimationFrame(f); };
    const ro = new ResizeObserver(size); ro.observe(tr);
    size(); addEventListener('scroll', q, { passive: true }); addEventListener('resize', size);
    return () => { ro.disconnect(); removeEventListener('scroll', q); removeEventListener('resize', size); cancelAnimationFrame(raf); el.style.height = ''; };
  }, [pin, rows.length]);
  const cur = rows[Math.min(n, rows.length - 1)];
  return (
    <Sec k="memories-frames" className={'tf' + (pin ? ' pin' : '')}>
      <div className="tf-box" ref={box}>
        <div className="tf-stick" ref={stick}>
          <header className="wrap tf-head">
            <div>
              <p className="tf-kicker"><i aria-hidden="true" /><T>الرحلة في لقطات</T></p>
              <h2><T>من المطار إلى المدينة، كما صوّرتها كاميرتنا</T></h2>
              <p className="tf-lead"><T>لقطات من فيديوهات رحلاتنا نفسها، مرتبة كما تعيشها يومًا بعد يوم.</T></p>
            </div>
            {pin && cur && <div className="tf-count" aria-hidden="true"><b>{ar2(n + 1)}</b><span>/ {ar2(rows.length)}</span><small><R o={cur} f="c" /></small></div>}
          </header>
          <div className="tf-rail" ref={track}>
            {rows.map((r, i) => (
              <figure key={r.id} {...at(r)} className={'tf-f' + (i % 4 === 1 ? ' wide' : '') + (pin && i === n ? ' on' : '')}>
                <Pic src={r.img} p={pathOf(r, 'img')} alt={r.t} loading={i < 3 ? 'eager' : 'lazy'} decoding="async" />
                <figcaption><span className="tf-n" aria-hidden="true">{ar2(i + 1)}</span><small><R o={r} f="c" /></small><b><R o={r} f="t" /></b></figcaption>
              </figure>
            ))}
            <div className="tf-end">
              <p><T>هذه رحلتك القادمة.</T></p>
              <a className="btn btn-gold lg" href="#/trips"><T>شاهد البرامج المتاحة</T> <Icon name="arrow" size={16} /></a>
            </div>
          </div>
          {pin && <div className="wrap tf-bar" aria-hidden="true"><i /></div>}
        </div>
      </div>
      <div className="wrap"><Add to="lists.memories-frames" label="لقطة" /></div>
    </Sec>
  );
}

/* ==================== ماذا يتكرر في كلام ضيوفنا ====================
   الأرقام بتتحسب وقت العرض من نص الشهادات نفسها، فهي دايمًا مطابقة للي مكتوب. */
const themes = [
  { k: 'sup', t: 'يذكرون المشرفين بالاسم أو بالشكر', re: /مشرف|إشراف|اشراف/ },
  { k: 'org', t: 'يمدحون التنظيم والإدارة', re: /تنظيم|إدار[ةه]|ادار[ةه]|ترتيب/ },
  { k: 'resp', t: 'يصفوننا بالاحترام والأخلاق', re: /محترم|احترام|الإحترام|أخلاق|اخلاق|الرقى|الرقي/ },
  { k: 'life', t: 'سمّوها رحلة العمر', re: /رحل[ةه] العمر|أحلي رحل[ةه]|احلى رحل[ةه]|أجمل رحل[ةه]|اجمل رحل[ةه]/ },
  { k: 'again', t: 'يتمنون السفر معنا مرة أخرى', re: /اطلع|أطلع|مر[ةه] كمان|عوده|العودة|تاني|الموسم الجاي|العام القادم|نتشرف|يكتب لنا/ },
  { k: 'true', t: 'يتحدثون عن الصدق', re: /صدق|مصداقي/ },
];
const hues = [24, 36, 14, 200, 160, 280, 340];
const hueOf = s => hues[[...String(s)].reduce((a, c) => a + c.charCodeAt(0), 0) % hues.length];
const first = s => (String(s).trim().match(/\p{L}/u) || ['؟'])[0].toUpperCase();
function Marked({ text, re }) {
  if (!re) return text;
  const parts = text.split(new RegExp('(' + re.source + ')', 'g'));
  return parts.map((p, i) => (i % 2 ? <mark key={i}>{p}</mark> : p));
}

export function VoicesWall({ quotes }) {
  const [pick, setPick] = useState(''), [all, setAll] = useState(false), [art, setArt] = useState(null);
  const counted = useMemo(() => themes.map(x => ({ ...x, n: quotes.filter(q => x.re.test(q.text)).length })).filter(x => x.n > 1), [quotes]);
  const theme = counted.find(x => x.k === pick);
  const rows = theme ? quotes.filter(q => theme.re.test(q.text)) : quotes;
  const shown = all || theme ? rows : rows.slice(0, 9);
  const arts = useMemo(() => [...new Set(quotes.map(q => q.art).filter(Boolean))], [quotes]);
  if (!quotes.length) return null;
  return (
    <Sec k="voices-wall" className="vw">
      <div className="wrap">
        <header className="vw-head">
          <p className="tf-kicker"><i aria-hidden="true" /><T>من كلام ضيوفنا</T></p>
          <h2><T>ما الذي يتكرر في رسائل ضيوفنا؟</T></h2>
          <p><T>قرأنا كل الشهادات المنشورة هنا وعددنا ما يتكرر فيها. اضغط على أي رقم لترى الشهادات التي تقوله.</T></p>
        </header>
        <div className="vw-themes" role="group" aria-label="تصفية الشهادات">
          {counted.map(x => (
            <button type="button" key={x.k} className={pick === x.k ? 'on' : ''} aria-pressed={pick === x.k} onClick={() => setPick(pick === x.k ? '' : x.k)}>
              <b>{ar(x.n)}</b><span>{'من ' + ar(quotes.length)} <T>شهادة</T></span><em><T>{x.t}</T></em>
              <i style={{ '--w': (x.n / quotes.length) * 100 + '%' }} aria-hidden="true" />
            </button>
          ))}
        </div>
        <p className="vw-state" aria-live="polite">{theme ? <><T>تعرض الآن</T> {ar(rows.length)} <T>شهادة</T> · <button type="button" onClick={() => setPick('')}><T>اعرض الكل</T></button></> : null}</p>
        <ul className="vw-wall">
          {shown.map((q, i) => (
            <li key={q.name + i} style={{ '--i': i % 9 }}>
              <span className="vw-q" aria-hidden="true">”</span>
              <p dir="auto"><Marked text={q.text} re={theme?.re} /></p>
              <footer>
                <span className="vw-av" style={{ '--h': hueOf(q.name) }} aria-hidden="true">{first(q.name)}</span>
                <b dir="auto">{q.name}</b>
                {q.art && <button type="button" className="vw-art" onClick={() => setArt(arts.indexOf(q.art))}><Icon name="image" size={14} /> <T>الرسالة الأصلية</T></button>}
              </footer>
            </li>
          ))}
        </ul>
        {!theme && rows.length > 9 && <div className="vw-more"><button type="button" className="btn btn-ghost lg" aria-expanded={all} onClick={() => setAll(!all)}>{all ? <T>عرض أقل</T> : <><T>اقرأ كل الشهادات</T> ({ar(rows.length)})</>}</button></div>}
      </div>
      {art !== null && art > -1 && <Lightbox items={arts.map(a => ({ src: real('review-' + a + '.jpg'), title: 'رسالة من ضيوفنا كما نُشرت' }))} index={art} setIndex={setArt} label="الرسائل الأصلية" />}
    </Sec>
  );
}
