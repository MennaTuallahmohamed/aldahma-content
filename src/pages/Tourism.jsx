import React, { useEffect, useMemo, useRef, useState } from 'react';
import { T, E, Sec, Add, list, at, R, pathOf, Pic } from '../editable';
import { content, editing, resolveMedia } from '../content';
import { Icon, waLink } from '../ui';
import { img, video } from '../data';
import { tourismScopes as S, tourismBudgets as B, tourismTypes as TT } from '../content-model';
const pairs = rows => rows.map(x => [x.key, x.label]);
const tourismScopes = pairs(S), tourismBudgets = pairs(B), tourismTypes = pairs(TT);
import { PublishedSections } from './PublishedContent';
import { RequestBox } from '../RequestBox';
import { useFavorites } from '../account';
import { Vid } from './Home';
import '../tourism.css';

/* السياحة: الوجهات من لوحة مريم (destinations). الفلاتر بتظهر بس للبيانات اللي مريم كتبتها فعلًا،
   ومفيش أسعار أو مدد متخترعة: اللي مش مكتوب بيظهر «حسب طلبك». */
const labelOf = (rows, k) => rows.find(x => x[0] === k)?.[1] || '';
const durations = [['short', 'حتى 4 أيام', d => d > 0 && d <= 4], ['week', '5 إلى 7 أيام', d => d >= 5 && d <= 7], ['long', 'أكثر من أسبوع', d => d > 7]];
const typeIcon = { beach: 'palm', culture: 'star', city: 'globe', nature: 'compass', family: 'users' };

function Chips({ label, value, set, rows, all = 'الكل' }) {
  return (
    <fieldset className="tr-chips">
      <legend>{label}</legend>
      <div>
        <button type="button" aria-pressed={!value} className={!value ? 'on' : ''} onClick={() => set('')}>{all}</button>
        {rows.map(([k, t]) => <button type="button" key={k} aria-pressed={value === k} className={value === k ? 'on' : ''} onClick={() => set(value === k ? '' : k)}>{t}</button>)}
      </div>
    </fieldset>
  );
}

/* بطاقة الوجهة = تذكرة صعود (Boarding pass): رأس التذكرة فيه اسم الوجهة كبير، وخط مثقوب، وكعب التذكرة فيه البيانات.
   مفيش أكواد مطارات أو مواعيد متخترعة: الحقول هي نفس بيانات مريم، واللي مش مكتوب «حسب طلبك». */
function Card({ d, onAsk, i = 0 }) {
  const fav = useFavorites(), key = 'place:' + d.id, saved = fav.has(key);
  const dark = i % 2 === 0;
  return (
    <article {...at(d)} className={'tr-card bp' + (dark ? ' bp-dark' : ' bp-gold')} style={{ '--i': i }}>
      <div className="tr-pic bp-top">
        {d.image && <Pic src={d.image} p={pathOf(d, 'image')} alt={d.title} loading="lazy" />}
        <span className="bp-mark" aria-hidden="true"><Icon name={typeIcon[d.tripType] || 'globe'} size={120} /></span>
        <span className="tr-scope">{labelOf(tourismScopes, d.scope)}</span>
        <button type="button" className={'tr-fav' + (saved ? ' on' : '')} aria-pressed={saved} aria-label={(saved ? 'إزالة ' : 'حفظ ') + d.title + (saved ? ' من المفضلة' : ' في المفضلة')} onClick={() => fav.toggle(key)}><Icon name="star" size={18} fill={saved} /></button>
        <div className="bp-route">
          <span className="bp-from"><small>من</small><b>القاهرة</b></span>
          <span className="bp-line" aria-hidden="true"><i /><Icon name={d.scope === 'international' ? 'plane' : 'bus'} size={18} /></span>
          <span className="bp-to"><small>إلى</small><b><R o={d} f="title" /></b></span>
        </div>
      </div>
      <div className="bp-cut" aria-hidden="true" />
      <div className="tr-body bp-body">
        <h3 className="sr-only">{d.title}</h3>
        <p><R o={d} f="summary" /></p>
        <dl className="bp-fields">
          <div><dt>المدة</dt><dd>{d.durationDays ? `${d.durationDays} أيام` : 'حسب طلبك'}</dd></div>
          <div><dt>الميزانية</dt><dd>{labelOf(tourismBudgets, d.budget) || 'حسب طلبك'}</dd></div>
          <div><dt>النوع</dt><dd>{labelOf(tourismTypes, d.tripType) || 'مفتوح'}</dd></div>
          {d.price && <div><dt>السعر</dt><dd><R o={d} f="price" /></dd></div>}
        </dl>
        {(d.hotels || d.activities?.length > 0) && <details className="tr-more">
          <summary>تفاصيل الرحلة</summary>
          {d.hotels && <p><b>الإقامة: </b><R o={d} f="hotels" /></p>}
          {d.activities?.length > 0 && <ul>{d.activities.map((a, i) => <li key={i}><Icon name="check" size={15} /><R o={d} f={'activities.' + i} /></li>)}</ul>}
        </details>}
        <div className="bp-foot">
          <span className="bp-code" aria-hidden="true">{Array.from({ length: 15 }, (_, k) => <i key={k} style={{ "--w": ((k * 7 + d.title.length * 3) % 4) + 1 }} />)}</span>
          <button type="button" className="btn btn-gold" onClick={() => onAsk(d)}><Icon name="whatsapp" size={18} /> اطلب عرض سعر</button>
        </div>
      </div>
    </article>
  );
}

/* لوحة المغادرة في الواجهة: صفوف الوجهات الحقيقية بتتقلب واحد ورا التاني زي لوحة المطار */
function Board({ rows, onPick }) {
  const [n, setN] = useState(0);
  const [hold, setHold] = useState(false);
  const shown = rows.slice(0, 6);
  useEffect(() => {
    if (editing || hold || shown.length < 2 || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const t = setInterval(() => setN(x => (x + 1) % shown.length), 2600);
    return () => clearInterval(t);
  }, [hold, shown.length]);
  if (!shown.length) return null;
  return (
    <div className="trb" onMouseEnter={() => setHold(true)} onMouseLeave={() => setHold(false)} onFocus={() => setHold(true)} onBlur={() => setHold(false)}>
      <div className="trb-head"><span><Icon name="plane" size={18} /> <T>لوحة الرحلات</T></span><span className="trb-live"><i /> <T>اختر وجهتك</T></span></div>
      <div className="trb-cols" aria-hidden="true"><span>الوجهة</span><span>المكان</span><span>النوع</span></div>
      <ul className="trb-rows">
        {shown.map((d, k) => (
          <li key={d.id} className={k === n ? 'on' : ''} style={{ '--k': k }}>
            <button type="button" onClick={() => onPick(d)} aria-label={'اطلب عرض سعر: ' + d.title}>
              <span className="trb-flip" key={k === n ? 'a' + n : 'b'}><b>{d.title}</b></span>
              <span>{labelOf(tourismScopes, d.scope)}</span>
              <span>{labelOf(tourismTypes, d.tripType) || 'مفتوح'}</span>
            </button>
          </li>
        ))}
      </ul>
      <p className="trb-foot"><Icon name="sparkle" size={16} /> <T>اضغط على أي وجهة لنجهز لك طلب عرض السعر</T></p>
    </div>
  );
}

function TourismHero({ rows, onPick, toList }) {
  const custom = content.pageHeroes['السياحة'];
  const base = 'pageHeroes.السياحة.';
  const title = custom?.title || 'إجازتك القادمة، على مقاسك';
  const lead = custom?.lead || 'رحلات داخل مصر وخارجها، نرتبها لك من التذكرة إلى الفندق إلى الانتقالات.';
  const [on, setOn] = useState(true);
  const ref = useRef(null);
  useEffect(() => { const v = ref.current; if (!v) return; if (matchMedia('(prefers-reduced-motion: reduce)').matches) { v.pause(); setOn(false); return; } on ? v.play().catch(() => setOn(false)) : v.pause(); }, [on]);
  return (
    <Sec k="hero" fixed className="phero trh">
      <video ref={ref} className="trh-vid" src={resolveMedia(video.sea.src)} poster={resolveMedia(video.sea.poster)} muted loop playsInline autoPlay preload="metadata" aria-hidden="true" />
      <div className="phero-veil trh-veil" aria-hidden="true" />
      {!editing && <div className="hx-dust" aria-hidden="true">{Array.from({ length: 14 }, (_, k) => <i key={k} style={{ '--d': k + 2 }} />)}</div>}
      <div className="wrap trh-in">
        <div className="phero-copy trh-copy">
          <p className="crumb"><a href="#/"><T>الرئيسية</T></a> / <T>السياحة</T></p>
          <h1><E p={base + 'title'}>{title}</E></h1>
          <p className="lead"><E p={base + 'lead'}>{lead}</E></p>
          <div className="trh-cta">
            <button type="button" className="btn btn-gold lg" onClick={toList}><Icon name="compass" /> <T>اكتشف الوجهات</T></button>
            <a className="btn btn-glass lg" href={waLink('السلام عليكم، أرغب في ترتيب رحلة سياحية.')} target="_blank" rel="noreferrer"><Icon name="whatsapp" /> <T>كلّمنا على واتساب</T></a>
          </div>
        </div>
        <Board rows={rows} onPick={onPick} />
      </div>
      <button type="button" className="trh-sound" onClick={() => setOn(!on)} aria-label={on ? 'إيقاف الفيديو' : 'تشغيل الفيديو'}><Icon name={on ? 'pause' : 'play'} size={16} fill /></button>
      {rows.length > 0 && <div className="trh-marquee" aria-hidden="true"><div>{[0, 1].map(r => <span key={r}>{rows.map(d => <em key={d.id}>{d.title}<Icon name="sparkle" size={14} /></em>)}</span>)}</div></div>}
    </Sec>
  );
}

/* تذكرتك: معاينة حية بتتملى وانت بتكتب في النموذج */
function LiveTicket({ want }) {
  const place = want.place.trim() || 'وجهتك';
  return (
    <div className="lt" aria-live="polite">
      <div className="lt-top">
        <span className="lt-brand"><img src={resolveMedia(content.siteSettings.logo || 'logo.svg')} alt="" /> <T>تذكرتك مع الدهمة</T></span>
        <div className="bp-route lt-route">
          <span className="bp-from"><small>من</small><b>القاهرة</b></span>
          <span className="bp-line" aria-hidden="true"><i /><Icon name={want.scope === 'international' ? 'plane' : 'bus'} size={18} /></span>
          <span className="bp-to"><small>إلى</small><b key={place} className="lt-pop">{place}</b></span>
        </div>
      </div>
      <div className="bp-cut" aria-hidden="true" />
      <dl className="bp-fields lt-fields">
        <div><dt>المسافرون</dt><dd key={'p' + want.people} className="lt-pop">{want.people || 1}</dd></div>
        <div><dt>المدة</dt><dd key={'d' + want.days} className="lt-pop">{want.days ? want.days + ' أيام' : 'حسب طلبك'}</dd></div>
        <div><dt>الميزانية</dt><dd key={'b' + want.budget} className="lt-pop">{labelOf(tourismBudgets, want.budget) || 'لم تحدد'}</dd></div>
        <div><dt>النوع</dt><dd key={'t' + want.type} className="lt-pop">{labelOf(tourismTypes, want.type) || 'لم تحدد'}</dd></div>
      </dl>
    </div>
  );
}

const howSteps = [
  { ic: 'compass', t: 'تختار وجهتك', d: 'من الوجهات هنا أو أي مكان في بالك، وتخبرنا بالمدة وعدد المسافرين.' },
  { ic: 'mail', t: 'يصلك عرض مكتوب', d: 'عرض واضح يشمل الطيران والفندق والانتقالات، والسعر حسب الموعد والتوفر.' },
  { ic: 'check', t: 'نؤكد الحجز', d: 'بعد موافقتك نحجز ونرسل لك التفاصيل والمستندات قبل السفر.' },
  { ic: 'phone', t: 'معك وأنت مسافر', d: 'رقم متابعة يرد عليك طوال الرحلة حتى تعود بالسلامة.' },
];

export default function Tourism() {
  const all = list('destinations', (content.destinations || []).filter(x => x.enabled));
  const [scope, setScope] = useState(''), [type, setType] = useState(''), [budget, setBudget] = useState(''), [dur, setDur] = useState(''), [q, setQ] = useState('');
  const [want, setWant] = useState({ place: '', scope: 'domestic', days: '', budget: '', type: '', people: 2 });
  const formRef = useRef(null), listRef = useRef(null);
  // الفلتر يظهر بس لو فيه وجهة واحدة على الأقل عندها البيان ده
  const has = { budget: all.some(x => x.budget), dur: all.some(x => x.durationDays > 0), type: all.some(x => x.tripType) };
  const shown = useMemo(() => all.filter(x =>
    (!scope || x.scope === scope) && (!type || x.tripType === type) && (!budget || x.budget === budget) &&
    (!dur || durations.find(d => d[0] === dur)[2](x.durationDays)) &&
    (!q.trim() || (x.title + ' ' + x.summary).includes(q.trim()))), [all, scope, type, budget, dur, q]);
  const ask = d => { setWant(w => ({ ...w, place: d.title, scope: d.scope || w.scope, type: d.tripType || w.type, days: d.durationDays ? String(d.durationDays) : w.days, budget: d.budget || w.budget })); formRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' }); };
  const set = k => e => setWant({ ...want, [k]: e.target.value });
  const build = () => ({
    kind: 'tourism', people: Number(want.people) || 1, program: want.place || 'رحلة مخصصة',
    details: { 'النطاق': labelOf(tourismScopes, want.scope), 'الوجهة': want.place, 'المدة المطلوبة': want.days ? want.days + ' أيام' : '', 'الميزانية': labelOf(tourismBudgets, want.budget), 'نوع الرحلة': labelOf(tourismTypes, want.type) },
  });
  const clear = () => { setScope(''); setType(''); setBudget(''); setDur(''); setQ(''); };

  return (
    <>
      <TourismHero rows={all} onPick={ask} toList={() => listRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })} />
      <PublishedSections filter={['tourism']} />
      <Sec k="tourism-finder" className="sec tr">
        <div className="wrap" ref={listRef} style={{ scrollMarginTop: 90 }}>
          <div className="tr-head">
            <div><span className="kicker"><T>اختر وجهتك</T></span><h2><T>داخل مصر أو حول العالم</T></h2><p><T>صفِّ الوجهات حسب ما يناسبك، ثم اطلب عرض سعر مكتوب للوجهة التي تعجبك.</T></p></div>
            <label className="tr-search"><Icon name="search" size={18} /><span className="sr-only">ابحث عن وجهة</span><input type="search" value={q} onChange={e => setQ(e.target.value)} placeholder="ابحث عن وجهة" maxLength={40} /></label>
          </div>
          <div className="tr-filters">
            <Chips label="المكان" value={scope} set={setScope} rows={tourismScopes} />
            {has.type && <Chips label="نوع الرحلة" value={type} set={setType} rows={tourismTypes} />}
            {has.dur && <Chips label="المدة" value={dur} set={setDur} rows={durations} />}
            {has.budget && <Chips label="الميزانية" value={budget} set={setBudget} rows={tourismBudgets} />}
          </div>
          <p className="tr-count" role="status">{shown.length} {shown.length === 1 ? 'وجهة' : 'وجهات'}{(scope || type || budget || dur || q) && <button type="button" onClick={clear}>مسح الفلاتر</button>}</p>
          {shown.length ? <div className="tr-grid">{shown.map((d, i) => <Card key={d.id} d={d} i={i} onAsk={ask} />)}</div>
            : <div className="acc-empty"><Icon name="compass" size={28} /><p>لا توجد وجهة بهذه المواصفات حاليًا. اكتب لنا ما تريده في «صمّم رحلتك» ونقترح عليك.</p></div>}
          <Add to="destinations" label="وجهة" />
        </div>
      </Sec>

      {/* قسم «إجازة تبدأ من البحر» اتخفى: نفس فيديو البحر بقى خلفية الواجهة. لرجوعه غيّر false لـ true */}
      {false && <>
      <Sec k="inner-2" className="sec sea">
        <div className="wrap sea-in">
          <div className="sea-copy">
            <h2><T>إجازة تبدأ من البحر</T></h2>
            <p className="para"><T>شواطئ وهواء وأفق مفتوح. نرتب لك الإقامة والانتقالات والرحلات البحرية، وتختار أنت إيقاع الإجازة.</T></p>
          </div>
          <div className="sea-vid"><Vid v={video.sea} label="رحلة بحرية" /></div>
        </div>
      </Sec>

      </>}

      <Sec k="tourism-how" className="sec trw">
        <div className="wrap">
          <div className="sec-head light"><h2><T>رحلتك معنا في أربع خطوات</T></h2><p><T>من أول رسالة حتى تعود إلى بيتك، تعرف في كل خطوة ما الذي سيحدث بعدها.</T></p></div>
          <ol className="trw-steps">
            {howSteps.map((x, k) => (
              <li key={x.t} style={{ '--k': k }}>
                <span className="trw-ic"><Icon name={x.ic} size={26} /><b>{k + 1}</b></span>
                <h3><T>{x.t}</T></h3>
                <p><T>{x.d}</T></p>
              </li>
            ))}
          </ol>
        </div>
      </Sec>

      <Sec k="tourism-custom" className="sec sand tr-custom" id="custom-trip">
        <div className="wrap two" ref={formRef}>
          <div>
            <span className="kicker"><T>رحلة مخصصة</T></span>
            <h2><T>صمّم رحلتك واطلب عرض سعر</T></h2>
            <p className="para"><T>أخبرنا بالوجهة والمدة والميزانية ومن سيسافر معك. نرد عليك بعرض مكتوب يشمل الطيران والفندق والانتقالات، والسعر حسب الموعد والتوفر.</T></p>
            <div className="tr-form">
              <label><span>الوجهة</span><input value={want.place} onChange={set('place')} maxLength={80} placeholder="مثال: الغردقة أو إسطنبول" list="tr-places" /></label>
              <datalist id="tr-places">{all.map(d => <option key={d.id} value={d.title} />)}</datalist>
              <div className="tr-form-row">
                <label><span>داخل أم خارج مصر</span><select value={want.scope} onChange={set('scope')}>{tourismScopes.map(([k, t]) => <option key={k} value={k}>{t}</option>)}</select></label>
                <label><span>عدد المسافرين</span><input type="number" min="1" max="60" value={want.people} onChange={set('people')} /></label>
              </div>
              <div className="tr-form-row">
                <label><span>المدة (أيام)</span><input type="number" min="1" max="60" value={want.days} onChange={set('days')} placeholder="مثال: 5" /></label>
                <label><span>الميزانية</span><select value={want.budget} onChange={set('budget')}><option value="">لم أحدد</option>{tourismBudgets.map(([k, t]) => <option key={k} value={k}>{t}</option>)}</select></label>
              </div>
              <label><span>نوع الرحلة</span><select value={want.type} onChange={set('type')}><option value="">لم أحدد</option>{tourismTypes.map(([k, t]) => <option key={k} value={k}>{t}</option>)}</select></label>
            </div>
          </div>
          <div className="tr-side">
          <LiveTicket want={want} />
          <div className="rq-card card-s"><h3><T>بياناتك للتواصل</T></h3><RequestBox build={build} source="tourism-custom" /></div>
          </div>
        </div>
      </Sec>
    </>
  );
}
