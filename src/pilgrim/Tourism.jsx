import React, { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import { content, editing, resolveMedia } from '../content';
import { T, E, R, Pic, Sec, Add, list, rowsOf, at, pathOf } from '../editable';
import { Icon, waLink } from '../ui';
import { tourismBudgets, tourismScopes, tourismTypes } from '../content-model';
import { PublishedSections } from '../pages/PublishedContent';
import { RequestBox } from '../RequestBox';
import { useFavorites } from '../account';
import { still } from './film-data';
import { creditsFor, dayOf, focusOf, placeOf, placeShots, smallOf } from './places';
import { dreams, dreamsOf, guideOf } from './place-guide';
import { ANY, months, nights, people } from './Ask';
import { Chips, Count, Label, Pick } from './fields';
import { calm } from '../pages/Wow';
import { useJump, useQuiet, goTo } from './util';
import './pilgrim.css';
import './film.css';
import './ask.css';
import './fields.css';
import './tourism.css';

/* السياحة: كل وجهة لوحة سفر بعرض الشاشة، واسمها واقف ورا المعلم نفسه. الضغط على كارت وجهة تانية بيكبّره لحد ما يبقى هو الشاشة.
   بعدها يوم كامل هناك (صبح وضهر ومسا)، وبعده المعالم، وكل الوجهات، والطلب بيتكتب على كارت بوستال.
   الوجهات كلها من اللوحة (destinations). مفيش أسعار أو مدد أو فنادق غير اللي الإدارة تكتبه. */
const label = (rows, k) => rows.find(x => x.key === k)?.label || '';
const HEADS = 30, OPEN = 'لم أحدد بعد';
const cares = ['الراحة والهدوء', 'الأنشطة والمغامرة', 'التسوق', 'زيارة المعالم', 'مكان يناسب الأطفال'];
const budgets = [OPEN, ...tourismBudgets.map(x => x.label)];
const hours = [['الصباح', 'sun'], ['الظهيرة', 'compass'], ['المساء', 'moon']];

/* نص الوجهة: كلام الإدارة أولًا لو غيّرته، وإلا الوصف المكتوب هنا. والصورة نفس الشيء */
const sayOf = d => { const p = placeOf(d); return p && (!d.summary || d.summary === p.tag) ? p.say : ''; };
const ownPic = d => content.imageOverrides['p|' + pathOf(d, 'image')] || d.image;
const photoOf = d => ownPic(d) || placeOf(d)?.image || '';
// صورة لكل وقت في اليوم: المتاح منها بس، والباقي صورة المكان الأساسية
const picsOf = d => { const main = photoOf(d) || still('wing'), day = dayOf(d); return [main, ...hours.map((_, i) => day[i]?.image || main)]; };

const thumbOf = d => ownPic(d) || (placeOf(d) ? smallOf(placeOf(d)) : still('wing'));
const FONT = '700 100px "IBM Plex Sans Arabic"';
let pen; const wide = t => { pen ||= document.createElement('canvas').getContext('2d'); pen.font = FONT; return Math.max(40, pen.measureText(t).width) / 100; };

/* لوحة وجهة واحدة: الصورة، وبعدها الاسم، وبعده المعلم مفرّغ من نفس الصورة، فالاسم يبان واقف وراه */
function Plate({ d, box, from, still: calmNow }) {
  // مكان الاسم وحجمه مكتوبين لكل صورة في places.js (الحروف my وmx وmcap وmgap وmw للموبايل، وmflat يعني الاسم قدام)
  const src = photoOf(d) || still('wing'), g = ownPic(d) ? null : placeShots[src], nm = g?.name || { y: .3, cap: .34 }, { W, H } = box, small = W < 900, ih = small ? H * .7 : H, gap = (small ? nm.mgap : nm.gap) || 0;
  const c = Math.max(W / 1920, ih / 1080), h = 1080 * c, top = Math.min(0, (ih - h) * (small ? .5 : .12)), size = Math.min(W * (small ? nm.mw || .92 : nm.w || .84) / (wide(d.title) + gap), H * (small ? nm.mcap || .24 : nm.cap)), y = Math.max((small ? 66 : 58) + size * .46, top + (small && nm.my || nm.y) * h);
  const pos = { height: ih, objectPosition: (g ? g.m[0] : .5) * 100 + '% ' + (small ? 50 : 12) + '%' };
  return (
    <div className={'trp-plate' + (from ? ' grow' : '') + (calmNow ? ' calm' : '')} style={{ ...(from ? { '--from': from } : {}), ...(g ? { backgroundImage: `url(${thumbOf(d)})`, backgroundSize: `${1920 * c}px ${h}px`, backgroundPosition: `${(W - 1920 * c) * g.m[0]}px ${top}px` } : {}) }}>
      <img className="trp-bg" src={src} alt="" decoding="async" fetchPriority="high" style={pos} /><i className="trp-sky" />
      <div className="trp-name" style={{ top: y, fontSize: size, left: (small ? nm.mx || 0 : nm.x || 0) * W, wordSpacing: gap + 'em' }}><span>{d.title}</span></div>
      {g?.cut && !(small && nm.mflat) && <img className="trp-bg" src={src.replace('.webp', '-cut.webp')} alt="" decoding="async" style={pos} />}<i className="trp-shade" />
    </div>
  );
}

function Poster({ all, now, pick, hero, base, ask }) {
  const root = useRef(null), touch = useRef(null), seq = useRef(0), [box, setBox] = useState(null), [plates, setPlates] = useState([{ d: now, n: 0 }]);
  const n = all.indexOf(now), rest = [...all.slice(n + 1), ...all.slice(0, n)], say = sayOf(now);
  useLayoutEffect(() => { const el = root.current, size = () => setBox({ W: el.clientWidth, H: el.clientHeight }); size(); document.fonts?.load(FONT, 'دبي').then(size); const ro = new ResizeObserver(size); ro.observe(el); return () => ro.disconnect(); }, []);
  // الوجهة ممكن تتغيّر من أي مكان في الصفحة، فاللوحة بتتبعها
  const from = useRef('');
  useEffect(() => { setPlates(p => p[p.length - 1].d.id === now.id ? p : [...p.slice(-1), { d: now, n: ++seq.current, from: from.current || 'inset(46% 46% 46% 46% round 14px)' }]); from.current = ''; }, [now.id]);
  const go = (d, el) => {
    const r = el?.getBoundingClientRect(), b = root.current.getBoundingClientRect(); from.current = r ? `inset(${r.top - b.top}px ${b.right - r.right}px ${b.bottom - r.bottom}px ${r.left - b.left}px round 12px)` : '';
    const im = new Image(); let done = 0; const run = () => { if (!done) { done = 1; pick(d); } }; im.onerror = run; im.src = photoOf(d) || still('wing'); im.decode ? im.decode().then(run, run) : im.onload = run; setTimeout(run, 1200);
  };
  // الاسم بيتحرك حبة صغيرة عكس الماوس، فيبان إنه بعيد ورا المعلم
  useEffect(() => {
    const el = root.current; if (!matchMedia('(pointer:fine)').matches || calm()) return; let x = 0, tx = 0, raf = 0;
    const step = () => { x += (tx - x) * .08; el.style.setProperty('--mx', x.toFixed(2) + 'px'); raf = Math.abs(tx - x) > .2 ? requestAnimationFrame(step) : 0; }, move = e => { tx = (e.clientX / innerWidth - .5) * 44; raf ||= requestAnimationFrame(step); };
    el.addEventListener('pointermove', move); return () => { cancelAnimationFrame(raf); el.removeEventListener('pointermove', move); };
  }, []);
  const card = i => root.current.querySelectorAll('.trp-rail button')[i];
  return (
    <div className="trp" ref={root} onTouchStart={e => { touch.current = e.target.closest('.trp-rail') ? null : [e.touches[0].clientX, e.touches[0].clientY]; }}
      onTouchEnd={e => { const t = touch.current; if (!t || rest.length < 1) return; const x = e.changedTouches[0].clientX - t[0], y = e.changedTouches[0].clientY - t[1]; if (Math.abs(x) > 60 && Math.abs(x) > Math.abs(y) * 1.6) x > 0 ? go(rest[0], card(0)) : go(rest[rest.length - 1], card(rest.length - 1)); }}>
      <div className="trp-plates" aria-hidden="true">{box && plates.map(p => <Plate key={p.n} d={p.d} box={box} from={p.from} still={calm()} />)}</div>
      <div className="wrap trp-in">
        <div className="trp-word"><h1><E p={base + 'title'}>{hero.title}</E></h1>
          <div className="trp-say" key={now.id}><h2>{now.title}</h2><p>{say ? <T>{say}</T> : <R o={now} f="summary" />}</p></div>
          <div className="trp-go"><button type="button" className="btn btn-gold lg" onClick={() => ask(now.title)}><T>اطلب رحلة إلى</T> {now.title}</button>{guideOf(now) && <button type="button" className="trp-link" onClick={() => goTo('day')}><T>عِش يومًا هناك</T><Icon name="arrow" size={18} className="down" /></button>}</div></div>
        {rest.length > 0 && <div className="trp-side"><ul className="trp-rail" aria-label="وجهات أخرى">{rest.map(d => <li key={d.id}><button type="button" onClick={e => go(d, e.currentTarget)} onPointerEnter={() => { new Image().src = photoOf(d); }}><img src={thumbOf(d)} alt="" loading="lazy" style={{ objectPosition: focusOf(d) + '% 50%' }} /><b>{d.title}</b></button></li>)}</ul></div>}
      </div>
    </div>
  );
}

/* يوم هناك: ثلاث صور بعرض الشاشة، كل وقت بيتفرش فوق اللي قبله مع السكرول */
function Day({ d }) {
  const g = guideOf(d), pics = picsOf(d); if (!g) return null;
  return <div className="try" id="day" tabIndex={-1} aria-label={'يوم في ' + d.title}>{g.day.map((t, i) => <article key={d.id + i}><img src={pics[i + 1]} alt="" loading="lazy" decoding="async" style={{ objectPosition: (dayOf(d)[i]?.x ?? focusOf(d)) + '% 50%' }} />
    <div className="wrap">{i === 0 && <h2><T>يوم لك في</T> {d.title}</h2>}<p className="try-when"><Icon name={hours[i][1]} size={34} /><T>{hours[i][0]}</T></p><h3><T>{t}</T></h3></div></article>)}</div>;
}

/* المعالم كلام كبير يتعلّم عليه، واللي يتعلّم عليه بينزل في الطلب */
function See({ d, likes, like, ask }) {
  const g = guideOf(d), own = (d.activities || []).length > 0, see = own ? d.activities : g?.see || [], fav = useFavorites(), key = 'place:' + d.id, saved = fav.has(key);
  const facts = [g?.season && ['calendar', 'أفضل وقت', <T>{g.season}</T>], g?.fit && ['users', 'يناسب', <T>{g.fit}</T>], d.durationDays > 0 && ['clock', 'المدة', d.durationDays === 1 ? 'يوم واحد' : d.durationDays === 2 ? 'يومان' : d.durationDays + (d.durationDays <= 10 ? ' أيام' : ' يومًا')], d.hotels && ['hotel', 'الإقامة', <R o={d} f="hotels" />], d.price && ['ticket', 'السعر', <R o={d} f="price" />]].filter(Boolean);
  if (!see.length && !facts.length) return null;
  return (
    <div className="trs"><div className="wrap">
      {see.length > 0 && <><h2><T>ماذا تحب أن ترى في</T> {d.title}<T>؟</T></h2><div className="trs-see" role="group" aria-label="المعالم">{see.map((t, i) => <button type="button" key={t + i} aria-pressed={likes.includes(t)} onClick={() => like(t)}><Icon name={likes.includes(t) ? 'check' : 'plus'} size={24} />{own ? <R o={d} f={'activities.' + i} /> : <T>{t}</T>}</button>)}</div></>}
      <div className="trs-foot"><dl>{facts.map(([ic, t, v]) => <div key={t}><Icon name={ic} size={22} /><dt><T>{t}</T></dt><dd>{v}</dd></div>)}</dl>
        <div className="trs-go"><button type="button" className="btn btn-gold lg" onClick={() => ask(d.title)}>{likes.length ? <T>أضفها إلى طلبي</T> : <><T>اطلب رحلة إلى</T> {d.title}</>}</button><button type="button" className="trs-save" aria-pressed={saved} onClick={() => fav.toggle(key)}><Icon name="star" size={20} fill={saved} />{saved ? <T>محفوظة عندك</T> : <T>احفظها</T>}</button></div></div>
    </div></div>
  );
}

/* كل الوجهات جنب بعض، والاختيار فوق بيسيب اللي يناسبه بس */
function Wall({ all, now, pick, dream, setDream, ask }) {
  const shown = all.filter(d => !dream || dreamsOf(d).includes(dream));
  const wish = t => { const run = () => flushSync(() => setDream(t)); document.startViewTransition && !calm() ? document.startViewTransition(run) : setDream(t); };
  return (
    <Sec k="tourism-wall" className="trm" id="all" tabIndex={-1}><div className="wrap trm-top"><h2><T>كل وجهاتنا</T></h2>
      <div className="trm-by" role="group" aria-label="نوع الرحلة"><button type="button" aria-pressed={!dream} onClick={() => wish('')}><T>الكل</T></button>{dreams.filter(x => all.some(d => dreamsOf(d).includes(x.t))).map(x => <button type="button" key={x.t} aria-pressed={dream === x.t} onClick={() => wish(dream === x.t ? '' : x.t)}><T>{x.t}</T></button>)}</div></div>
      <ul className="trm-list">{shown.map((d, i) => <li key={d.id} style={{ '--g': [1.7, 1, 1.25, 1, 1.5, 1.2, 1.4, 1][i % 8], viewTransitionName: 'trm-' + all.indexOf(d) }}><button type="button" aria-current={d === now || undefined} onClick={() => { pick(d); goTo('places'); }}><img src={thumbOf(d)} alt="" loading="lazy" decoding="async" style={{ objectPosition: focusOf(d) + '% 50%' }} /><b>{d.title}</b><span><R o={d} f="summary" /></span></button></li>)}
        <li className="trm-else" style={{ '--g': 1 }}><button type="button" onClick={() => ask('')}><Icon name="compass" size={34} /><b><T>مكان آخر في بالك؟</T></b><span><T>اكتبه لنا، ونخبرك بما يمكن ترتيبه.</T></span></button></li></ul>
    </Sec>
  );
}

/* نسخة التعديل: كل الوجهات بصورها ونصوصها تحت بعض، عشان مريم توصل لأي حاجة بضغطة */
function EditPlaces({ all, hero, base }) {
  return (
    <div className="tx-edit wrap"><h1><E p={base + 'title'}>{hero.title}</E></h1><p><E p={base + 'lead'}>{hero.lead}</E></p>
      <ul>{all.map(d => <li key={d.id} {...at(d)}>{photoOf(d) ? <Pic src={photoOf(d)} p={pathOf(d, 'image')} alt="" loading="lazy" /> : <Icon name="compass" size={30} />}<div><h3><R o={d} f="title" /></h3><small>{label(tourismScopes, d.scope)}</small><p><R o={d} f="summary" /></p>{sayOf(d) && <p><T>{sayOf(d)}</T></p>}{guideOf(d)?.day.map((t, i) => <p key={t}><b>{hours[i][0]}:</b> <T>{t}</T></p>)}<p>{(d.activities || []).length ? d.activities.map((t, i) => <span key={i}><R o={d} f={'activities.' + i} />، </span>) : guideOf(d)?.see.map(t => <span key={t}><T>{t}</T>، </span>)}</p>{d.hotels && <p><R o={d} f="hotels" /></p>}{d.price && <p><R o={d} f="price" /></p>}</div></li>)}</ul>
      <p>{dreams.map(x => <span key={x.t}><T>{x.t}</T> </span>)}</p>
      <Add to="destinations" label="وجهة" /></div>
  );
}

/* ---------- الطلب: 3 أسئلة قصيرة، والجملة فوق بتتكتب مع اختيارات الزائر ---------- */
const crowd = [
  { t: 'مع العائلة', d: 'غرف متقاربة، ومواعيد لا ترهق الصغار، وأماكن يحبها الكبار أيضًا.' },
  { t: 'رحلة لاثنين', d: 'شهر عسل أو ذكرى جميلة. إطلالة أهدأ، وعشاء في مكان لا يُنسى.' },
  { t: 'مع الأصدقاء', d: 'مغامرات وسهر وصور كثيرة، ونحن نجمع الحجوزات كلها في عرض واحد.' },
  { t: 'رحلات الشركات', d: 'مؤتمر أو مكافأة لفريق العمل. جهة واحدة تتابع العدد كله من الذهاب إلى العودة.' },
];
const stages = ['الوجهة والصحبة', 'الموعد والعدد', 'بياناتك'];
function Desk({ all, w, set, now, likes, group, build, step, setStep }) {
  const thumb = now ? thumbOf(now) : still('wing'), place = w.place.trim(), head = useRef(null), first = useRef(true);
  const go = n => { setStep(n); };
  useEffect(() => { if (first.current) { first.current = false; return; } head.current?.focus({ preventScroll: true }); }, [step]);
  const word = (n, v) => <span role="button" tabIndex={0} onClick={() => go(n)} onKeyDown={e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); go(n); } }}>{v}</span>;
  return (
    <Sec k="tourism-desk" className="td" id="start" tabIndex={-1}>
      <div className="wrap td-grid">
      <aside className="trc" aria-label="ملخص الرحلة"><div className="trc-card">
        <p className="td-say" aria-live="polite"><T>رحلة إلى</T> {word(0, place || 'مكان أختاره')}{w.mate && <>، {word(0, w.mate)}</>}{step > 0 && <>، {word(1, nights(w.stay))}، {word(1, people(w.who))}، {word(1, w.when)}</>}{likes.length > 0 && <><T>، مع زيارة</T> {word(0, likes.join('، '))}</>}.</p>
        <div className="trc-side" aria-hidden="true"><div className="trc-stamp"><img key={thumb} src={thumb} alt="" loading="lazy" style={{ objectPosition: (now ? focusOf(now) : 50) + '% 50%' }} /></div>
          <svg className="trc-mark" viewBox="0 0 220 110"><g fill="none" stroke="currentColor" strokeWidth="3"><circle cx="55" cy="55" r="50" /><circle cx="55" cy="55" r="36" strokeWidth="2" />{[24, 40, 56, 72, 88].map(y => <path key={y} d={`M108 ${y}q14-10 28 0t28 0 28 0 28 0`} />)}</g><image href={resolveMedia(content.siteSettings.logo || 'logo.svg')} x="29" y="29" width="52" height="52" /></svg>
          <p className="trc-to"><b><T>إلى</T></b><span><T>الدهمة للسياحة</T></span><span><T>قسم السياحة</T></span></p></div>
      </div></aside>
      <div className="td-body">
        <h2 className="td-h"><T>اكتب رحلتك، ونحن نرتبها</T></h2>
        <ol className="td-steps">{stages.map((t, i) => <li key={t} className={i === step ? 'on' : i < step ? 'past' : ''}><button type="button" aria-current={i === step ? 'step' : undefined} onClick={() => go(i)}><T>{t}</T></button></li>)}</ol>
        <div className="td-step" key={step}>
          {(editing || step === 0) && <><h3 ref={head} tabIndex={-1}><T>مع من تسافر؟</T></h3>
            <Pick label="الوجهة" value={w.place} set={set('place')} options={all.map(d => d.title)} other="مكان آخر" hint="اكتب المكان" />
            <ul className="td-with">{group.map(r => <li key={r.id} {...at(r)}>{!editing && <button type="button" aria-label={r.t} aria-pressed={w.mate === r.t} onClick={() => set('mate')(w.mate === r.t ? '' : r.t)} />}<i aria-hidden="true"><Icon name="check" size={16} /></i><div><b><R o={r} f="t" /></b><p><R o={r} f="d" /></p></div></li>)}</ul><Add to="lists.tourism-with" label="اختيار" /></>}
          {(editing || step === 1) && <><h3 ref={head} tabIndex={-1}><T>متى، وكم ليلة؟</T></h3>
            <div className="fd-row"><Pick label="موعد السفر" value={w.when} set={set('when')} options={months()} icon="calendar" /><Count label="المدة" value={w.stay} set={set('stay')} max={20} say={nights} icon="moon" /></div>
            <div className="td-one"><Count label="المسافرون" value={w.who} set={set('who')} max={HEADS} say={people} /></div>
            <Label>الأهم في الرحلة</Label><Chips label="الأهم في الرحلة" value={w.care} set={v => set('care')(v === w.care ? '' : v)} options={cares} />
            <Label>الميزانية</Label><Chips label="الميزانية" value={w.budget} set={set('budget')} options={budgets} /></>}
          {(editing || step === 2) && <><h3 ref={head} tabIndex={-1}><T>أين نرد عليك؟</T></h3><p className="td-note"><T>يصلك عرض مكتوب بالسعر المتاح وقت الطلب، ولا نحجز قبل موافقتك.</T></p><RequestBox build={build} source="tourism-custom" /></>}
        </div>
        {step < 2 && <div className="td-nav"><button type="button" className="btn btn-gold lg" onClick={() => go(step + 1)}>{step ? <T>آخر خطوة: بياناتك</T> : <T>التالي: الموعد والعدد</T>}<Icon name="arrow" size={18} /></button><a className="pg-link" href={waLink('السلام عليكم، أرغب في رحلة سياحية وأحتاج إلى ترشيح وجهة مناسبة.')} target="_blank" rel="noreferrer"><Icon name="whatsapp" size={18} /><T>محتار؟ اسألنا نرشّح لك</T></a></div>}
      </div></div>
    </Sec>
  );
}

const steps = [
  { t: 'قبل السفر', d: 'نرشّح لك أكثر من خيار للطيران والفندق، ونوضح متطلبات التأشيرة إن وُجدت، ونكتب لك كل شيء في عرض واحد.' },
  { t: 'يوم السفر', d: 'تذاكرك وحجوزاتك معك، ونرتب الانتقال من المطار إلى الفندق حسب برنامجك.' },
  { t: 'وأنت هناك', d: 'جولاتك مرتبة، ورقم تتصل به إذا احتجت إلى أي شيء.' },
  { t: 'وحتى تعود', d: 'نتابع معك رحلة العودة، ونسمع رأيك لتكون الرحلة القادمة أجمل.' },
];

function Credits({ rows }) {
  const used = creditsFor(rows, d => !ownPic(d));
  return used.length > 0 && <details className="tv-credits wrap"><summary><T>مصادر صور الوجهات</T></summary><ul>{used.map(c => <li key={c.page}><b>{c.name}</b> <a href={c.page} target="_blank" rel="noreferrer" dir="ltr">{c.title}</a> <T>تصوير</T> <bdi>{c.by}</bdi>، <a href={c.licUrl} target="_blank" rel="noreferrer" dir="ltr">{c.lic}</a></li>)}</ul><p><T>قُصّت الصور وصُغّرت، ومُدّت سماء صورة أبو سمبل، لتناسب الصفحة.</T></p></details>;
}

export default function Tourism() {
  useJump(); useQuiet(['places', 'start']); const film = useRef(null);
  // الهيدر شفاف طول ما الصور مالية الشاشة
  useEffect(() => {
    if (editing) return; const html = document.documentElement, check = () => { const r = film.current?.getBoundingClientRect(); html.classList.toggle('in-film', !!r && r.top < 60 && r.bottom > 60); };
    check(); addEventListener('scroll', check, { passive: true }); addEventListener('resize', check); return () => { removeEventListener('scroll', check); removeEventListener('resize', check); html.classList.remove('in-film'); };
  }, []);
  const source = content.destinations, all = useMemo(() => list('destinations', (source || []).filter(x => editing || x.enabled)), [source]);
  const hero = content.pageHeroes['السياحة'], base = 'pageHeroes.السياحة.', group = rowsOf('tourism-with', crowd, 1), plan = rowsOf('tourism-steps', steps, 1);
  const [w, setW] = useState({ place: all[0]?.title || '', when: ANY, stay: 5, who: 2, mate: '', care: '', budget: OPEN }), [view, setView] = useState(all[0]?.id), [likes, setLikes] = useState([]), [dream, setDream] = useState(''), [step, setStep] = useState(0);
  const now = all.find(d => d.id === view) || all[0], chosen = all.find(d => d.title === w.place), set = k => v => setW(x => ({ ...x, [k]: v })), name = w.place.trim();
  // المعالم المختارة بتاعة الوجهة نفسها بس: تغيير المكان بيفضّيها
  useEffect(() => { setLikes([]); }, [chosen?.id]);
  const pick = d => { setView(d.id); setW(x => ({ ...x, place: d.title, stay: d.durationDays > 1 && d.durationDays <= 20 ? d.durationDays - 1 : x.stay })); };
  const like = t => { set('place')(now.title); setLikes(a => a.includes(t) ? a.filter(x => x !== t) : [...a, t]); };
  // نوع الرحلة: بيفلتر الوجهات، ولو كان «مع مين» بيتكتب في الطلب كمان
  const wish = t => { setDream(t); const x = dreams.find(d => d.t === t); if (x?.mate) set('mate')(group.find(r => r.t === x.mate)?.t || '') };
  const ask = place => { set('place')(place); setStep(0); goTo('start'); };
  const build = () => ({
    kind: 'tourism', people: w.who, when: w.when, program: name || 'رحلة مخصصة',
    details: { 'النطاق': chosen ? label(tourismScopes, chosen.scope) : '', 'الوجهة': name, 'المدة المطلوبة': nights(w.stay), 'يحب أن يرى': likes.join('، ').slice(0, 300), 'مع من': w.mate, 'الأهم في الرحلة': w.care, 'الميزانية': w.budget === OPEN ? '' : w.budget, 'نوع الرحلة': chosen ? label(tourismTypes, chosen.tripType) : '' },
  });
  return (
    <>
      <Sec k="tourism-places" className="trp-sec" id="places" tabIndex={-1}>
        {editing || !now ? <EditPlaces all={all} hero={hero} base={base} /> : <><div ref={film}><Poster all={all} now={now} pick={pick} hero={hero} base={base} ask={ask} /><Day d={now} /></div><See d={now} likes={likes} like={like} ask={ask} /></>}
      </Sec>
      {!editing && all.length > 1 && <Wall all={all} now={now} pick={pick} dream={dream} setDream={wish} ask={ask} />}
      <Desk all={all} w={w} set={set} now={chosen} likes={likes} group={group} build={build} step={step} setStep={setStep} />
      <Sec k="tourism-steps" className="tor">
        <div className="wrap"><h2><T>أنت تستمتع، ونحن نرتب</T></h2><ol>{plan.map(r => <li key={r.id} {...at(r)}><h3><R o={r} f="t" /></h3><p><R o={r} f="d" /></p></li>)}</ol><Add to="lists.tourism-steps" label="خطوة" /></div>
      </Sec>
      <Credits rows={all} />
      <PublishedSections filter={['tourism']} />
    </>
  );
}
