import React, { useEffect, useMemo, useRef, useState } from 'react';
import { editing } from '../content';
import { T, R, Pic, Sec, Add, rowsOf, at } from '../editable';
import { Icon, waLink } from '../ui';
import { brand, miqats } from '../data';
import { scene } from '../real-media';
import { targets } from './Tools';

/* أجزاء «دليل الحاج والمعتمر» الجديدة: الهيرو الحي والبحث، الإحرام، الصحة، المصطلحات، الاختبار.
   المحتوى الشرعي هنا عام ومتفق عليه في الجملة، وكل قسم عليه تنبيه إنه ليس فتوى. كل القوائم تتعدل من لوحة مريم. */

/* ---------- مواقيت الصلاة: طلب واحد للصفحة كلها (الهيرو وتبويب المواقيت) ---------- */
export const cities = [['Makkah', 'مكة المكرمة'], ['Madinah', 'المدينة المنورة']];
let prayerReq = null;
export function usePrayer() {
  const [state, setState] = useState({ data: {}, error: false });
  useEffect(() => {
    let on = true;
    prayerReq ||= Promise.all(cities.map(([c]) => fetch(`https://api.aladhan.com/v1/timingsByCity?city=${c}&country=Saudi%20Arabia&method=4`).then(r => { if (!r.ok) throw Error(); return r.json(); })))
      .then(list => Object.fromEntries(list.map((j, k) => [cities[k][0], j.data])));
    prayerReq.then(data => on && setState({ data, error: false }), () => { prayerReq = null; if (on) setState({ data: {}, error: true }); });
    return () => { on = false; };
  }, []);
  return state;
}
const five = [['Fajr', 'الفجر'], ['Dhuhr', 'الظهر'], ['Asr', 'العصر'], ['Maghrib', 'المغرب'], ['Isha', 'العشاء']];
const mins = t => { const [h, m] = String(t).slice(0, 5).split(':').map(Number); return h * 60 + m; };
const makkahNow = d => { const [h, m] = new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Riyadh', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).format(d).split(':').map(Number); return h * 60 + m; };
export const to12 = t => { const [h, m] = String(t).slice(0, 5).split(':').map(Number); if (Number.isNaN(h)) return t; return `${((h + 11) % 12) + 1}:${String(m).padStart(2, '0')} ${h < 12 ? 'ص' : 'م'}`; };
const span = m => { const h = Math.floor(m / 60), r = m % 60; return h ? `${h.toLocaleString('en-US')} س ${r.toLocaleString('en-US')} د` : `${r.toLocaleString('en-US')} دقيقة`; };
function useClock(ms = 30000) { const [now, setNow] = useState(() => new Date()); useEffect(() => { const id = setInterval(() => setNow(new Date()), ms); return () => clearInterval(id); }, [ms]); return now; }

/* ---------- الهيرو: صورة من رحلاتنا، مكة الآن، الصلاة القادمة، والبحث ---------- */
export function GuideHero({ index, onPick }) {
  const { data } = usePrayer(), now = useClock();
  const mk = data.Makkah, nowM = makkahNow(now);
  const next = mk && (five.map(([k, n]) => ({ n, at: mins(mk.timings[k]), t: mk.timings[k] })).find(x => x.at > nowM) || { n: 'الفجر', at: mins(mk.timings.Fajr) + 1440, t: mk.timings.Fajr });
  const clock = new Intl.DateTimeFormat('ar-EG-u-nu-latn', { timeZone: 'Asia/Riyadh', hour: 'numeric', minute: '2-digit' }).format(now);
  const days = targets.map(([t, d, note]) => [t, Math.max(0, Math.ceil((new Date(d) - now) / 864e5)), note]).filter(([, n]) => n > 0);
  return (
    <Sec k="guide-hero" fixed className="gh">
      <div className="gh-frame">
        <Pic className="gh-bg" src={scene('kaaba-close')} k="bg" alt="" fetchPriority="high" />
        <div className="gh-shade" />
      </div>
      <div className="wrap gh-in">
        <p className="gh-crumb"><a href="#/"><T>الرئيسية</T></a> / <T>دليل الحاج والمعتمر</T></p>
        <p className="gh-kicker"><i aria-hidden="true" /><T>دليل الحاج والمعتمر</T></p>
        <h1><T>كل ما تحتاجه لرحلتك، في صفحة واحدة</T></h1>
        <p className="gh-lead"><T>المناسك خطوة بخطوة، والإحرام ومحظوراته، والأدعية، ومواقيت الصلاة لحظة بلحظة، وما تجهزه قبل السفر. مرتب كما يرتبه مرشدونا لضيوفنا.</T></p>
        {/* باقي كام يوم والصلاة القادمة قبل البحث: أول حاجة الزائر يشوفها */}
        {days.length > 0 && <div className="gh-days">{days.map(([t, n, note]) => <div key={t} className="gh-day"><span>{t === 'يوم عرفة' ? 'باقي على الحج (يوم عرفة)' : 'باقي على ' + t}</span><b dir="ltr">{n}</b><em>{n === 1 ? 'يوم' : n === 2 ? 'يومان' : n <= 10 ? 'أيام' : 'يومًا'}</em><small>{note}</small></div>)}</div>}
        <ul className="gh-live" aria-label="معلومات حية">
          <li><Icon name="clock" size={18} /><span><T>الآن في مكة</T></span><b>{clock}</b></li>
          {next && <li className="gh-next"><Icon name="moon" size={18} /><span><T>الصلاة القادمة</T></span><b>{next.n} {to12(next.t)}</b><em>{'بعد ' + span(next.at - nowM)}</em></li>}
          {mk && <li><Icon name="calendar" size={18} /><span><T>التاريخ الهجري</T></span><b>{Number(mk.date.hijri.day).toLocaleString('en-US')} {mk.date.hijri.month.ar} {mk.date.hijri.year}</b></li>}
        </ul>
        <Search index={index} onPick={onPick} />
      </div>
    </Sec>
  );
}

/* ---------- البحث في الدليل كله ---------- */
const norm = s => String(s || '').replace(/[\u064B-\u0652\u0640]/g, '').replace(/[أإآ]/g, 'ا').replace(/ة/g, 'ه').replace(/ى/g, 'ي').toLowerCase();
function Search({ index, onPick }) {
  const [q, setQ] = useState(''), [open, setOpen] = useState(false), [hi, setHi] = useState(0);
  const box = useRef(null);
  const hits = useMemo(() => {
    const n = norm(q.trim()); if (n.length < 2) return [];
    return index.map(x => { const t = norm(x.title), b = norm(x.text); const score = t.includes(n) ? (t.startsWith(n) ? 3 : 2) : b.includes(n) ? 1 : 0; return { ...x, score }; }).filter(x => x.score).sort((a, b) => b.score - a.score).slice(0, 8);
  }, [q, index]);
  useEffect(() => { setHi(0); }, [q]);
  useEffect(() => { const f = e => { if (!box.current?.contains(e.target)) setOpen(false); }; addEventListener('pointerdown', f); return () => removeEventListener('pointerdown', f); }, []);
  const go = x => { setOpen(false); onPick(x, q); };
  const keys = e => {
    if (e.key === 'ArrowDown') { e.preventDefault(); setHi(i => Math.min(hits.length - 1, i + 1)); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); setHi(i => Math.max(0, i - 1)); }
    else if (e.key === 'Enter' && hits[hi]) { e.preventDefault(); go(hits[hi]); }
    else if (e.key === 'Escape') setOpen(false);
  };
  const suggestions = ['الطواف', 'محظورات الإحرام', 'التلبية', 'الجحفة', 'زمزم', 'التحلل'];
  return (
    <div className="gh-search" ref={box} role="search">
      <label className="gh-field">
        <Icon name="search" size={22} />
        <span className="sr-only">ابحث في الدليل</span>
        <input type="search" value={q} placeholder="ابحث: الطواف، الميقات، التلبية، الجمرات…" onChange={e => { setQ(e.target.value); setOpen(true); }} onFocus={() => setOpen(true)} onKeyDown={keys}
          role="combobox" aria-expanded={open && hits.length > 0} aria-controls="gh-results" aria-activedescendant={open && hits[hi] ? 'gh-r-' + hi : undefined} autoComplete="off" />
      </label>
      {open && q.trim().length > 1 && <ul id="gh-results" className="gh-results" role="listbox">
        {hits.length ? hits.map((x, i) => (
          <li key={x.tab + x.title + i} id={'gh-r-' + i} role="option" aria-selected={i === hi} className={i === hi ? 'on' : ''} onPointerDown={e => { e.preventDefault(); go(x); }} onPointerEnter={() => setHi(i)}>
            <em>{x.label}</em><b>{x.title}</b>{x.text && <small>{x.text.slice(0, 110)}{x.text.length > 110 ? '…' : ''}</small>}
          </li>
        )) : <li className="gh-none" role="option" aria-selected="false">لا نتيجة. جرّب كلمة أخرى، أو <a href={waLink('السلام عليكم، عندي سؤال عن: ' + q)} target="_blank" rel="noreferrer">اسأل مرشدنا على واتساب</a>.</li>}
      </ul>}
      <p className="gh-try"><T>جرّب:</T> {suggestions.map(s => <button type="button" key={s} onClick={() => { setQ(s); setOpen(true); box.current?.querySelector('input')?.focus(); }}>{s}</button>)}</p>
    </div>
  );
}

/* ---------- الإحرام ومحظوراته ---------- */
export const ihramSteps = [
  { t: 'الاغتسال والتنظّف', d: 'يُستحب الاغتسال قبل الإحرام، وتقليم الأظافر وأخذ ما تحتاج من الشعر قبل النية لا بعدها.' },
  { t: 'الطيب في البدن', d: 'يتطيب الرجل في بدنه قبل النية إن شاء، ولا يضع الطيب على ملابس الإحرام.' },
  { t: 'لباس الإحرام', d: 'للرجل إزار ورداء أبيضان ونعلان. وتُحرم المرأة في ملابسها المحتشمة المعتادة، بلا نقاب ولا قفازين.' },
  { t: 'النية عند الميقات', d: 'تنوي بقلبك وتقول: «لبيك اللهم عمرة» أو «لبيك اللهم حجًّا» بحسب نسكك. ومن في الطائرة ينوي عند محاذاة الميقات.' },
  { t: 'التلبية', d: 'يرفع بها الرجل صوته وتخفضه المرأة، ويرددها المعتمر حتى يبدأ الطواف.' },
];
export const forbidden = [
  'إزالة الشعر من الرأس أو الجسد', 'تقليم الأظافر', 'الطيب في البدن أو الثوب بعد النية',
  'تغطية الرأس بملاصق للرجل كالطاقية والعمامة', 'لبس المخيط على هيئته للرجل كالقميص والسروال والجورب', 'النقاب والقفازان للمرأة',
  'صيد البر أو التعرض له', 'عقد النكاح أو الخِطبة', 'الجماع ومقدماته',
];
export const allowed = ['الاغتسال وتغيير ملابس الإحرام بأخرى نظيفة', 'لبس الساعة والنظارة والخاتم', 'حزام أو حقيبة صغيرة لحفظ النقود والأوراق', 'الاستظلال بالمظلة أو سقف الحافلة'];
export function Ihram() {
  const steps = rowsOf('guide-ihram-steps', ihramSteps, 1), no = rowsOf('guide-ihram-no', forbidden, 1), yes = rowsOf('guide-ihram-yes', allowed, 1), mq = rowsOf('guide-miqats', miqats.map(([t, d]) => ({ t, d })), 1);
  return (
    <div className="gx-panel gm">
      <div className="gm-intro">
        <h3><T>الإحرام: أول خطوة، وأكثر ما يُسأل عنه</T></h3>
        <p><T>الإحرام نية الدخول في النسك. من بعدها تلتزم بأشياء لم تكن ممنوعة عليك، حتى تتحلل. هذه خطواته بالترتيب، ثم ما يُمنع وما يجوز.</T></p>
      </div>
      <ol className="gm-steps">{steps.map((r, i) => <li key={r.id} {...at(r)}><span className="gm-n">{(i + 1).toLocaleString('en-US')}</span><div><h4><R o={r} f="t" /></h4><p><R o={r} f="d" /></p></div></li>)}</ol>
      <Add to="lists.guide-ihram-steps" label="خطوة" />
      <div className="gm-two">
        <div className="gm-card no">
          <h4><span className="gm-badge" aria-hidden="true">✕</span><T>محظورات الإحرام</T></h4>
          <ul>{no.map(r => <li key={r.id} {...at(r)}><R o={r} f="t" /></li>)}</ul>
          <Add to="lists.guide-ihram-no" label="محظور" />
          <p className="gm-small"><T>إن وقع منك شيء منها، اسأل مرشد المجموعة قبل أن تكمل؛ فبعضها عليه فدية، ويختلف الحكم بين الناسي والمتعمد.</T></p>
        </div>
        <div className="gm-card yes">
          <h4><span className="gm-badge" aria-hidden="true">✓</span><T>ويجوز لك</T></h4>
          <ul>{yes.map(r => <li key={r.id} {...at(r)}><R o={r} f="t" /></li>)}</ul>
          <Add to="lists.guide-ihram-yes" label="بند" />
        </div>
      </div>
      <div className="gm-miqat">
        <h4><Icon name="pin" size={20} /> <T>المواقيت المكانية</T></h4>
        <ul>{mq.map(r => <li key={r.id} {...at(r)} className={/مصر/.test(r.d) ? 'mine' : ''}><b><R o={r} f="t" /></b><span><R o={r} f="d" /></span>{/مصر/.test(r.d) && <em><T>ميقاتك من مصر</T></em>}</li>)}</ul>
        <a className="gx-more" href="#/umrah"><T>المواقيت على الخريطة في صفحة العمرة</T> <Icon name="arrow" size={14} /></a>
      </div>
      <p className="note-box"><Icon name="shield" size={18} /> <T>المحتوى للتعريف العام وليس فتوى. يُرجع لأهل العلم ولمرشد المجموعة في التفاصيل الشرعية.</T></p>
    </div>
  );
}

/* ---------- صحتك وسلامتك ---------- */
export const health = [
  { icon: 'sun', t: 'الحر والشمس', d: 'اشرب الماء على فترات قبل أن تعطش، وزمزم متاح في الحرمين. مظلة فاتحة اللون تحميك، وتجنب المشي الطويل وقت الظهيرة في الأيام الحارة.' },
  { icon: 'compass', t: 'المشي والقدمان', d: 'الطواف والسعي وحدهما مشي طويل. حذاء مريح جربته قبل السفر، وكريم يمنع التسلخ، وراحة بين المنسك والآخر.' },
  { icon: 'shield', t: 'الأدوية والأمراض المزمنة', d: 'أدويتك في حقيبة اليد مع الوصفة، بكمية تكفي الرحلة وأيامًا زيادة. مريض السكر أو الضغط يقيس بانتظام ويخبر المشرف بحالته من أول يوم.' },
  { icon: 'users', t: 'كبار السن وذوو الهمم', d: 'في الحرمين عربات للطواف والسعي. أخبرنا قبل السفر، ونرتب لك ما يناسبك من الإقامة إلى الانتقالات.' },
  { icon: 'pin', t: 'في الزحام', d: 'اتفق مع مجموعتك على مكان لقاء ثابت، واحفظ رقم المشرف واسم الفندق. لو تهت، قف عند أقرب باب من أبواب الحرم وأرسل رقمه للمشرف.' },
  { icon: 'heart', t: 'العدوى والإرهاق', d: 'اغسل يديك كثيرًا، والكمامة تفيد في الزحام الشديد. نم جيدًا قبل الأيام الكبيرة، فالتعب يضعف المناعة.' },
];
export const emergency = [['911', 'الطوارئ الموحد'], ['997', 'الإسعاف (الهلال الأحمر)'], ['998', 'الدفاع المدني'], ['999', 'الشرطة'], ['937', 'وزارة الصحة']];
export function Health() {
  const rows = rowsOf('guide-health', health, 1), sos = rowsOf('guide-sos', emergency.map(([n, t]) => ({ n, t })), 1);
  return (
    <div className="gx-panel gm">
      <div className="gm-intro">
        <h3><T>صحتك أمانة معك طوال الرحلة</T></h3>
        <p><T>أغلب ما يتعب ضيوفنا يمكن تجنبه: الماء، والحذاء، وموعد الدواء، ومكان لقاء متفق عليه.</T></p>
      </div>
      <div className="gm-health">{rows.map(r => <article key={r.id} {...at(r)}><span className="gm-ic"><Icon name={r.icon || 'heart'} size={24} /></span><h4><R o={r} f="t" /></h4><p><R o={r} f="d" /></p></article>)}</div>
      <Add to="lists.guide-health" label="نصيحة" />
      <div className="gm-sos">
        <div>
          <h4><T>أرقام الطوارئ في السعودية</T></h4>
          <p><T>احفظها في هاتفك قبل السفر. الاتصال بها مجاني من أي شريحة.</T></p>
        </div>
        <ul>{sos.map(r => <li key={r.id} {...at(r)}><a href={'tel:' + r.n}><b dir="ltr"><R o={r} f="n" /></b><span><R o={r} f="t" /></span></a></li>)}</ul>
        <a className="gm-team" href={waLink('السلام عليكم، أحتاج مساعدة أثناء الرحلة.')} target="_blank" rel="noreferrer"><Icon name="whatsapp" size={22} /><span><T>فريق الدهمة على واتساب</T><b dir="ltr">{brand.phoneIntl}</b></span></a>
      </div>
    </div>
  );
}

/* ---------- مصطلحات تسمعها ---------- */
export const glossary = [
  { t: 'الإحرام', d: 'نية الدخول في الحج أو العمرة، ومعها يلتزم المحرم بمحظورات الإحرام حتى يتحلل.' },
  { t: 'الميقات', d: 'المكان الذي لا يتجاوزه قاصد الحج أو العمرة إلا محرمًا. ميقات القادمين من مصر الجحفة (رابغ).' },
  { t: 'التلبية', d: '«لبيك اللهم لبيك، لبيك لا شريك لك لبيك...»، يرددها المحرم من بعد النية.' },
  { t: 'الاضطباع', d: 'أن يجعل الرجل وسط ردائه تحت إبطه الأيمن وطرفيه على كتفه الأيسر، في طواف العمرة أو القدوم.' },
  { t: 'الرَّمَل', d: 'إسراع المشي مع تقارب الخطى في الأشواط الثلاثة الأولى من طواف القدوم أو العمرة، للرجال.' },
  { t: 'الشوط', d: 'دورة كاملة حول الكعبة في الطواف، أو المسافة من الصفا إلى المروة في السعي.' },
  { t: 'الحجر الأسود', d: 'في ركن الكعبة الذي يبدأ منه الطواف وينتهي عنده. يُستلم أو يُشار إليه إن لم يتيسر.' },
  { t: 'الركن اليماني', d: 'الركن الذي يسبق الحجر الأسود في الطواف، يُستلم باليد إن تيسر بلا تقبيل ولا إشارة.' },
  { t: 'مقام إبراهيم', d: 'الحجر الذي قام عليه إبراهيم عليه السلام عند بناء الكعبة، ويُصلى خلفه ركعتا الطواف إن تيسر.' },
  { t: 'الملتزم', d: 'ما بين الحجر الأسود وباب الكعبة، موضع دعاء.' },
  { t: 'حِجر إسماعيل', d: 'البناء نصف الدائري بجوار الكعبة، وهو من البيت، فيكون الطواف من خارجه.' },
  { t: 'زمزم', d: 'البئر المباركة في المسجد الحرام، وماؤها متاح في الحرمين.' },
  { t: 'الصفا والمروة', d: 'الجبلان اللذان يُسعى بينهما سبعة أشواط، تبدأ من الصفا وتنتهي بالمروة.' },
  { t: 'العلمان الأخضران', d: 'علامتان بين الصفا والمروة يُسن للرجل أن يسرع بينهما.' },
  { t: 'الحلق والتقصير', d: 'إزالة شعر الرأس أو تقصيره، وبه يتحلل المعتمر من إحرامه. وتقصر المرأة قدر أنملة.' },
  { t: 'التمتع والقِران والإفراد', d: 'أنساك الحج الثلاثة: التمتع عمرة ثم حج بإحرامين، والقران حج وعمرة بإحرام واحد، والإفراد حج وحده.' },
  { t: 'الهدي', d: 'ما يُذبح من الأنعام شكرًا لله، وهو واجب على المتمتع والقارن.' },
  { t: 'طواف القدوم', d: 'أول طواف للحاج المفرد أو القارن عند وصوله إلى مكة.' },
  { t: 'طواف الإفاضة', d: 'ركن من أركان الحج، يكون يوم النحر أو بعده.' },
  { t: 'طواف الوداع', d: 'آخر ما يفعله الحاج قبل مغادرة مكة، ويسقط عن الحائض والنفساء.' },
  { t: 'يوم التروية', d: 'الثامن من ذي الحجة، يُحرم فيه المتمتع بالحج ويتوجه الحجاج إلى منى.' },
  { t: 'عرفة', d: 'المشعر الذي يقف فيه الحجاج يوم التاسع من ذي الحجة، والوقوف به ركن الحج الأعظم.' },
  { t: 'مزدلفة', d: 'يبيت بها الحجاج ليلة العاشر بعد الانصراف من عرفة، ويجمعون منها الحصى.' },
  { t: 'منى', d: 'يقيم بها الحجاج يوم التروية وأيام التشريق، وفيها الجمرات.' },
  { t: 'الجمرات', d: 'ثلاثة مواضع في منى تُرمى بالحصى: الصغرى والوسطى والكبرى، وهي جمرة العقبة.' },
  { t: 'أيام التشريق', d: 'الحادي عشر والثاني عشر والثالث عشر من ذي الحجة، ويجوز التعجل في الثاني عشر.' },
  { t: 'التحلل الأول', d: 'يحل به للحاج كل شيء إلا النساء، بعد فعل اثنين من ثلاثة: الرمي والحلق والطواف.' },
  { t: 'الروضة الشريفة', d: 'ما بين منبر النبي ﷺ وحجرته في المسجد النبوي، وزيارتها بتصريح مسبق من تطبيق نسك.' },
];
export function Glossary({ start = '' }) {
  const rows = rowsOf('guide-glossary', glossary, 1);
  const [q, setQ] = useState(start);
  useEffect(() => { setQ(start); }, [start]);
  const n = norm(q.trim());
  const shown = n ? rows.filter(r => norm(r.t).includes(n) || norm(r.d).includes(n)) : rows;
  return (
    <div className="gx-panel gm">
      <div className="gm-intro gm-gl-head">
        <div><h3><T>مصطلحات ستسمعها من مرشدك</T></h3><p>{rows.length.toLocaleString('en-US')} <T>مصطلحًا بكلمات بسيطة، من الإحرام حتى طواف الوداع.</T></p></div>
        <label className="gm-filter"><Icon name="search" size={18} /><span className="sr-only">ابحث في المصطلحات</span><input type="search" value={q} onChange={e => setQ(e.target.value)} placeholder="ابحث عن مصطلح" /></label>
      </div>
      <dl className="gm-gloss">{shown.map(r => <div key={r.id} {...at(r)}><dt><R o={r} f="t" /></dt><dd><R o={r} f="d" /></dd></div>)}</dl>
      {!shown.length && <p className="gm-small"><T>لا يوجد مصطلح بهذا الاسم هنا. اسأل مرشدنا وسنضيفه.</T></p>}
      <Add to="lists.guide-glossary" label="مصطلح" />
    </div>
  );
}

/* ---------- اختبر معلوماتك ---------- */
export const quiz = [
  { q: 'كم عدد أشواط الطواف؟', opts: ['خمسة', 'سبعة', 'تسعة'], a: '1', why: 'سبعة أشواط تبدأ من الحجر الأسود وتنتهي عنده.' },
  { q: 'من أين يبدأ الطواف؟', opts: ['من الركن اليماني', 'من باب الكعبة', 'من الحجر الأسود'], a: '2', why: 'يبدأ كل شوط من الحجر الأسود، وتستلمه أو تشير إليه.' },
  { q: 'من أين يبدأ السعي؟', opts: ['من الصفا', 'من المروة', 'من أي منهما'], a: '0', why: 'تبدأ من الصفا وتنتهي بالمروة: الذهاب شوط والعودة شوط.' },
  { q: 'ما ركن الحج الأعظم؟', opts: ['المبيت بمنى', 'الوقوف بعرفة', 'رمي الجمرات'], a: '1', why: 'الوقوف بعرفة يوم التاسع من ذي الحجة هو ركن الحج الأعظم.' },
  { q: 'ما ميقات القادمين من مصر؟', opts: ['ذو الحليفة', 'قرن المنازل', 'الجحفة (رابغ)'], a: '2', why: 'الجحفة ميقات أهل مصر والشام والمغرب، ومن في الطائرة يُحرم عند محاذاتها.' },
  { q: 'متى يتوقف المعتمر عن التلبية؟', opts: ['عند بدء الطواف', 'عند دخول مكة', 'بعد السعي'], a: '0', why: 'يردد المعتمر التلبية من الميقات حتى يبدأ الطواف.' },
  { q: 'كم تقصّر المرأة من شعرها في العمرة؟', opts: ['نصف الشعر', 'قدر أنملة', 'لا تقصّر'], a: '1', why: 'تجمع المرأة شعرها وتقصّر منه قدر أنملة.' },
  { q: 'أين تُصلّى ركعتا الطواف إن تيسر؟', opts: ['خلف مقام إبراهيم', 'عند الصفا', 'داخل حجر إسماعيل'], a: '0', why: 'خلف مقام إبراهيم إن تيسر، وإلا ففي أي مكان من المسجد.' },
];
export function Quiz() {
  const rows = rowsOf('guide-quiz', quiz, 1);
  const [i, setI] = useState(0), [picked, setPicked] = useState(null), [score, setScore] = useState(0), [done, setDone] = useState(false);
  const r = rows[i];
  const reset = () => { setI(0); setPicked(null); setScore(0); setDone(false); };
  if (editing) return (
    <div className="gx-panel gm"><ol className="gm-qedit">{rows.map(x => <li key={x.id} {...at(x)}><b><R o={x} f="q" /></b><ul>{(x.opts || []).map((o, k) => <li key={k} className={String(k) === String(x.a) ? 'ok' : ''}><R o={x} f={'opts.' + k} /></li>)}</ul><small>رقم الإجابة الصحيحة (0 للأولى): <R o={x} f="a" /> · <R o={x} f="why" /></small></li>)}</ol><Add to="lists.guide-quiz" label="سؤال" /></div>
  );
  if (done) {
    const p = Math.round(score / rows.length * 100);
    return (
      <div className="gx-panel gm gm-quiz">
        <div className="gm-result">
          <b>{score.toLocaleString('en-US')}<small>/{rows.length.toLocaleString('en-US')}</small></b>
          <h3>{p === 100 ? 'ممتاز! أنت جاهز للرحلة' : p >= 60 ? 'أحسنت، بقيت تفاصيل قليلة' : 'بداية طيبة، والمناسك تتعلمها خطوة خطوة'}</h3>
          <p><T>راجع «المناسك خطوة بخطوة» و«المصطلحات»، ومرشدنا يشرح لك كل شيء قبل السفر وفي الموقع.</T></p>
          <div className="gd-act"><button type="button" className="btn btn-gold" onClick={reset}><T>أعد الاختبار</T></button><a className="btn btn-ghost" href={waLink('السلام عليكم، أنهيت اختبار الدليل وعندي سؤال عن المناسك.')} target="_blank" rel="noreferrer"><Icon name="whatsapp" size={18} /> <T>اسأل مرشدنا</T></a></div>
        </div>
      </div>
    );
  }
  const choose = k => { if (picked !== null) return; setPicked(k); if (String(k) === String(r.a)) setScore(s => s + 1); };
  const nextQ = () => { if (i + 1 >= rows.length) setDone(true); else { setI(i + 1); setPicked(null); } };
  return (
    <div className="gx-panel gm gm-quiz">
      <div className="gm-qbar" aria-hidden="true"><i style={{ width: ((i + (picked !== null ? 1 : 0)) / rows.length) * 100 + '%' }} /></div>
      <p className="gm-qn"><T>سؤال</T> {(i + 1).toLocaleString('en-US')} <T>من</T> {rows.length.toLocaleString('en-US')}</p>
      <h3 className="gm-q">{r.q}</h3>
      <div className="gm-opts" role="group" aria-label="الإجابات">
        {(r.opts || []).map((o, k) => {
          const ok = String(k) === String(r.a), state = picked === null ? '' : ok ? ' ok' : picked === k ? ' bad' : ' dim';
          return <button type="button" key={k} className={'gm-opt' + state} onClick={() => choose(k)} aria-pressed={picked === k} disabled={picked !== null && picked !== k && !ok}><span>{['أ', 'ب', 'ج', 'د'][k]}</span>{o}{picked !== null && ok && <Icon name="check" size={18} />}</button>;
        })}
      </div>
      {picked !== null && <div className={'gm-why' + (String(picked) === String(r.a) ? ' ok' : '')} role="status"><b>{String(picked) === String(r.a) ? 'إجابة صحيحة' : 'الإجابة الصحيحة: ' + r.opts[r.a]}</b><p>{r.why}</p><button type="button" className="btn btn-gold" onClick={nextQ}>{i + 1 >= rows.length ? 'اعرض النتيجة' : 'السؤال التالي'} <Icon name="arrow" size={16} /></button></div>}
    </div>
  );
}
