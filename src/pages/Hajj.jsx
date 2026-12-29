import {SacredHero,TripMemories} from './Experience';
import { Planner } from './Planner';
import { QuickNav, TrainPart, TeamRoles, MadinahLink } from './ProgramParts';
import { T, R, Pic, Sec, Add, rowsOf, at, pathOf } from '../editable';
import { PublishedSections } from './PublishedContent';
import React, { useEffect, useRef, useState } from 'react';
import { Arch, Icon, PageHero, Ticks, waLink, Counter, useInView } from '../ui';
import { real } from '../real-media';
import { ArafahCountdown } from './Wow';
import { ScrollTimeline } from './Timeline';
import { img } from '../data';

const ticks1 = ['حجز الإقامة في مكة ومنى بحسب الباقة', 'انتقالات منظمة بين المشاعر', 'مشرف ديني وإداري مع المجموعة طوال الأيام', 'تجهيز الأوراق والتأشيرة قبل السفر', 'قائمة تجهيزات واضحة تصلك مبكرًا', 'متابعة صحية وإرشادية على مدار الساعة'];
const days = [
  { day: '8 ذو الحجة', t: 'يوم التروية', d: 'تُحرم بالحج وتتوجه إلى منى، وتصلي فيها الظهر والعصر والمغرب والعشاء والفجر قصرًا بلا جمع.', chips: ['إحرام', 'منى'], icon: 'moon', img: img.namira },
  { day: '9 ذو الحجة', t: 'يوم عرفة', d: 'الوقوف بعرفة وهو ركن الحج الأعظم. يوم الدعاء والتضرع، ثم تنصرف بعد الغروب إلى مزدلفة.', chips: ['عرفات', 'الوقوف'], icon: 'star', img: img.arafatDusk, pos: 'center 80%' },
  { day: 'ليلة العاشر', t: 'مزدلفة', d: 'تصلي المغرب والعشاء جمعًا، وتبيت وتجمع الحصى، وللضعفاء رخصة الانصراف بعد منتصف الليل.', chips: ['مبيت', 'جمع الحصى'], icon: 'moon', img: img.arafatRock },
  { day: '10 ذو الحجة', t: 'يوم النحر', d: 'ترمي جمرة العقبة، ثم النحر، ثم الحلق أو التقصير، ثم طواف الإفاضة والسعي.', chips: ['رمي', 'نحر', 'طواف الإفاضة'], icon: 'kaaba', img: img.kaabaNight },
  { day: '11 إلى 13', t: 'أيام التشريق', d: 'المبيت بمنى ورمي الجمرات الثلاث كل يوم بعد الزوال، ويجوز التعجل في اليوم الثاني عشر.', chips: ['منى', 'رمي الجمرات'], icon: 'compass', img: img.namira },
  { day: 'قبل المغادرة', t: 'طواف الوداع', d: 'آخر عهد للحاج بالبيت قبل مغادرة مكة، ويسقط عن الحائض والنفساء.', chips: ['مكة', 'وداع'], icon: 'check', img: img.kaabaArch },
];

/* ---------- الحج بالأرقام ---------- */
const impact = [
  { n: 6, suffix: '', label: 'أيام نرافقك فيها، من يوم التروية إلى آخر أيام التشريق' },
  { n: 4, suffix: '', label: 'محطات ننقلك بينها: مكة ومنى وعرفات ومزدلفة' },
  { n: 24, suffix: '', label: 'ساعة متابعة يوميًا من مشرفي المجموعة' },
  { n: 17, suffix: '+', label: 'عامًا في خدمة ضيوف الرحمن' },
];
function HajjImpact() {
  const [ref, seen] = useInView({ threshold: .3 });
  return (
    <Sec k="hajj-impact" className={'impact hajj-impact' + (seen ? ' seen' : '')}>
      <Pic className="impact-bg" k="bg" src={img.arafatDusk} alt="" loading="lazy" />
      <div className="impact-shade" />
      <div className="wrap impact-in" ref={ref}>
        <div className="impact-head">
          <h2><T>أيام معدودة تختصر العمر، ونحن معك في كل ساعة منها</T></h2>
          <p><T>الحج رحلة لا تُعاد كثيرًا. لهذا نخطط لها كأنها الوحيدة، ونحسب كل خطوة قبل أن تخطوها.</T></p>
        </div>
        <div className="impact-grid">
          {rowsOf('hajj-impact', impact).map((s) => (
            <div key={s.id} {...at(s)} className="impact-n"><Counter to={s.n} suffix={s.suffix} plain={/ترخيص/.test(s.label)} /><span><R o={s} f="label" /></span></div>
          ))}
        </div>
        <Add to="lists.hajj-impact" label="رقم" />
      </div>
    </Sec>
  );
}

/* ---------- جهد لا تراه: محطات التحضير قبل الحج وأثناءه (تمرير أفقي مثبت) ---------- */
const effort = [
  { when: 'قبل الموسم بأشهر', t: 'نبدأ بأوراقك', d: 'نجمع المستندات ونراجعها معك مبكرًا، حتى لا يؤخرك نقص ورقة في آخر لحظة.', icon: 'id', img: img.passport },
  { when: 'مع فتح التسجيل', t: 'التأشيرة والتصاريح', d: 'نتابع إجراءات التأشيرة وتصريح الحج مع الجهات المختصة خطوة بخطوة، ونطمئنك بكل جديد.', icon: 'shield', img: real('p1-04.jpg') },
  { when: 'قبل السفر بأسابيع', t: 'السكن والمخيمات', d: 'نؤكد فندقك في مكة ومكانك في مخيمات المشاعر بحسب باقتك، وتعرف التفاصيل قبل أن تسافر.', icon: 'hotel', img: img.roomView },
  { when: 'قبل السفر بأيام', t: 'لقاء التهيئة', d: 'نشرح المناسك يومًا بيوم وما تحمله في حقيبتك، وتتعرف على مشرف مجموعتك قبل الرحلة.', icon: 'users', img: img.quranCourt },
  { when: 'يوم السفر', t: 'من المطار إلى الفندق', d: 'فريقنا معك في مطار القاهرة، ويستقبلك فريق آخر عند الوصول وينقلك إلى فندقك.', icon: 'plane', img: real('september.jpg') },
  { when: 'من 8 إلى 13 ذي الحجة', t: 'أيام المشاعر', d: 'تحرك مجدول بين منى وعرفات ومزدلفة، ومشرف لا يغادر المجموعة، ورقم طوارئ يرد في أي ساعة.', icon: 'star', img: img.arafatRock },
  { when: 'حتى تصل بيتك', t: 'طواف الوداع والعودة', d: 'نرتب طواف الوداع والانتقال إلى المطار، ونتابعك حتى تصل إلى أهلك بالسلامة.', icon: 'kaaba', img: img.wing },
];
// كان تمرير أفقي مثبت يمسك السكرول؛ بقى شريط عادي بالسحب أو بالأسهم، والصفحة تنزل طبيعي
function HajjEffort() {
  const track = useRef(null);
  const [edge, setEdge] = useState({ start: true, end: false });
  const rows = rowsOf('hajj-effort', effort);
  const check = () => { const t = track.current; if (!t) return; const x = Math.abs(t.scrollLeft), max = t.scrollWidth - t.clientWidth - 2; setEdge({ start: x < 2, end: x >= max }); };
  useEffect(() => { check(); addEventListener('resize', check); return () => removeEventListener('resize', check); }, []);
  const move = dir => { const t = track.current; if (!t) return; const card = t.querySelector('.effort-card'); const step = (card?.offsetWidth || 300) + 20; t.scrollBy({ left: dir * -step, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' }); };
  return (
    <Sec k="hajj-effort" className="effort" id="prep" tabIndex={-1}>
      <div className="effort-pin">
        <div className="wrap effort-head">
          <div>
            <h2><T>جهد لا تراه، وراحة تشعر بها</T></h2>
            <p><T>قبل أن تصل إلى منى بشهور يبدأ عملنا. هذه المحطات التي يمر بها فريقنا من أجلك، واحدة بعد الأخرى.</T></p>
          </div>
          <div className="jt-arrows effort-arrows">
            <button type="button" onClick={() => move(-1)} disabled={edge.start} aria-label="المحطة السابقة"><Icon name="arrow" size={20} className="flip" /></button>
            <button type="button" onClick={() => move(1)} disabled={edge.end} aria-label="المحطة التالية"><Icon name="arrow" size={20} /></button>
          </div>
        </div>
        <div className="effort-view">
          <ol className="effort-track" ref={track} onScroll={check}>
            {rows.map((x, k) => (
              <li key={x.id} {...at(x)} className="effort-card lit">
                <div className="effort-img"><Pic src={x.img} p={pathOf(x, 'img')} alt="" loading="lazy" /><span className="effort-k">{k + 1}</span></div>
                <div className="effort-body">
                  <small><Icon name={x.icon || 'star'} size={16} /><R o={x} f="when" /></small>
                  <h3><R o={x} f="t" /></h3>
                  <p><R o={x} f="d" /></p>
                </div>
              </li>
            ))}
          </ol>
        </div>
        <div className="wrap"><Add to="lists.hajj-effort" label="محطة" /></div>
      </div>
    </Sec>
  );
}

/* ---------- مخطط المشاعر: كيف ننقلك بين المناسك ---------- */
const stops = [
  { k: 'mak', t: 'مكة', x: 7 },
  { k: 'min', t: 'منى', x: 34 },
  { k: 'muz', t: 'مزدلفة', x: 61 },
  { k: 'ara', t: 'عرفات', x: 89 },
];
const X = Object.fromEntries(stops.map((s) => [s.k, s.x]));
const steps = [
  { day: '8 ذو الحجة', t: 'من مكة إلى منى', from: 'mak', to: 'min', d: 'تخرج بعد الإحرام في موعد مرتب مع المجموعة، ونوصلك إلى مخيمك في منى مع حقائبك.', tip: 'احمل حقيبة صغيرة بما تحتاجه ليومين.' },
  { day: '9 ذو الحجة', t: 'من منى إلى عرفات', from: 'min', to: 'ara', d: 'ننقلك بعد الفجر إلى عرفات قبل الزحام، ونحجز لك مكانك في المخيم قبل وصولك.', tip: 'أكثر من الماء وتجنب الشمس المباشرة.' },
  { day: 'بعد الغروب', t: 'من عرفات إلى مزدلفة', from: 'ara', to: 'muz', d: 'تنصرف بعد الغروب بنظام يخفف الزحام، وتبيت في مزدلفة وتجمع الحصى.', tip: 'يُستحب أن تجمع حصى الرمي من مزدلفة.' },
  { day: '10 ذو الحجة', t: 'من مزدلفة إلى منى', from: 'muz', to: 'min', d: 'بعد الفجر تعود إلى منى لرمي جمرة العقبة والنحر والحلق، ثم نرتب لك الذهاب إلى مكة.', tip: 'احرص على المشي بهدوء مع مجموعتك.' },
  { day: '10 إلى 13', t: 'من منى إلى مكة', from: 'min', to: 'mak', d: 'تذهب إلى الحرم لطواف الإفاضة والسعي، ثم ترجع إلى منى لباقي أيام التشريق.', tip: 'اختر وقتًا أخف زحامًا بنصيحة المرشد.' },
];
const modes = [['train', 'قطار المشاعر'], ['bus', 'حافلات منظمة'], ['users', 'مشيًا مع المجموعة']];

function MashaerMap() {
  const [i, setI] = useState(0);
  const s = steps[i];
  const pos = X[s.to];
  const from = X[s.from];
  return (
    <Sec k="hajj-1" className="sec dark mash">
      <div className="pattern bg-pattern" />
      <div className="wrap">
        <div className="sec-head light">
          <h2><T>ننقلك بين المشاعر وأنت مطمئن</T></h2>
          <p><T>اختر محطة من محطات الحج لترى كيف تنتقل بين مكة ومنى وعرفات ومزدلفة.</T></p>
        </div>

        <div className="mmap" aria-label="مخطط توضيحي للمشاعر">
          <div className="mmap-road" />
          <div className="mmap-fill" style={{ insetInlineStart: Math.min(from, pos) + '%', width: Math.abs(pos - from) + '%' }} />
          {stops.map((p) => (
            <div key={p.k} className={'mmap-stop' + (p.k === s.to ? ' on' : '') + (p.k === s.from ? ' from' : '')} style={{ insetInlineStart: p.x + '%' }}>
              <i><Icon name={p.k === 'mak' ? 'kaaba' : p.k === 'ara' ? 'star' : 'moon'} size={20} /></i>
              <span><T>{p.t}</T></span>
            </div>
          ))}
          <div className="mmap-bus" style={{ insetInlineStart: pos + '%' }}><span><Icon name="bus" size={22} /></span></div>
        </div>
        <p className="mmap-note"><T>مخطط توضيحي لترتيب المشاعر وليس للمسافات.</T></p>

        <div className="mash-grid">
          <div className="mash-steps" role="tablist">
            {steps.map((x, k) => (
              <button key={x.t} role="tab" aria-selected={k === i} className={k === i ? 'on' : ''} onClick={() => setI(k)}>
                <small><T>{x.day}</T></small><b><T>{x.t}</T></b>
              </button>
            ))}
          </div>
          <div className="mash-card" key={i}>
            <small><T>{s.day}</T></small>
            <h3><T>{s.t}</T></h3>
            <p><T>{s.d}</T></p>
            <p className="tip dark-tip"><Icon name="compass" size={18} /> <T>{s.tip}</T></p>
            <div className="mash-modes">
              {modes.map(([ic, t]) => <span key={t}><Icon name={ic} size={18} /><T>{t}</T></span>)}
            </div>
            <small className="mash-note"><T>نختار لك الوسيلة الأنسب بحسب تنظيمات الجهات المسؤولة عن الحج في موسمك.</T></small>
          </div>
        </div>
      </div>
    </Sec>
  );
}

/* ---------- مخيمات منى وعرفات: بدون تفاصيل غير مؤكدة ---------- */
const camps = [
  { t: 'مخيمات منى', d: 'تقيم في منى أيام التروية والتشريق داخل المخيم المخصص لمجموعتك. موقع المخيم وفئته يحددهما تنظيم الجهات الرسمية للحج حسب الباقة.', ic: 'moon' },
  { t: 'مخيم عرفات', d: 'يوم عرفة في المخيم المخصص للمجموعة، مع المرشد الديني والمشرف، حتى الانصراف إلى مزدلفة بعد الغروب.', ic: 'star' },
  { t: 'ما نؤكده لك قبل السفر', d: 'فئة المخيم ونوع الإقامة والخدمات المشمولة تُكتب في عرض البرنامج، فتعرفها قبل الدفع ولا تُفاجأ بشيء هناك.', ic: 'check' },
];
function HajjCamps() {
  return (
    <Sec k="hajj-camps" className="sec prog-camps" id="camps" tabIndex={-1}>
      <div className="wrap">
        <div className="sec-head"><span className="kicker"><T>المشاعر المقدسة</T></span><h2><T>مخيمات منى وعرفات</T></h2><p><T>نوضح لك ما يخص المخيمات كما هو مؤكد في برنامجك، دون وعود لا نملك تأكيدها قبل توزيع الجهات الرسمية.</T></p></div>
        <div className="cards3">
          {rowsOf('hajj-camps', camps).map(x => <article key={x.id} {...at(x)} className="card-s"><span className="ic-b"><Icon name={x.ic || 'star'} size={22} /></span><h3><R o={x} f="t" /></h3><p><R o={x} f="d" /></p></article>)}
        </div>
        <Add to="lists.hajj-camps" label="بطاقة" />
      </div>
    </Sec>
  );
}

export default function Hajj() {
  return (
    <>
      <SacredHero kind="hajj"/>
      <QuickNav items={[['planner', 'صمّم رحلة حجك', 'edit'], ['prep', 'التحضير', 'id'], ['days', 'مراحل الحج', 'calendar'], ['mashaer', 'التنقل بين المشاعر', 'bus'], ['camps', 'مخيمات منى وعرفات', 'moon'], ['team', 'المشرف والمرشد', 'users'], ['stay', 'الإقامة والخدمات', 'hotel'], ['videos', 'فيديوهات', 'play'], ['madinah-link', 'مزارات المدينة', 'star']]} />
      <HajjImpact/>
      <PublishedSections filter={["hajj"]} />
      <Planner kind="hajj" k="hajj-planner" source="hajj-designer" />
      <HajjEffort/>
      <ArafahCountdown/>

      <Sec k="hajj-2" className="sec" id="days" tabIndex={-1}>
        <div className="wrap">
          <div className="sec-head"><h2><T>أيام الحج، يومًا بيوم</T></h2><p><T>مسار الحاج من منى إلى طواف الوداع.</T></p></div>
          <ScrollTimeline items={rowsOf('hajj-days', days)} add="lists.hajj-days" />
          <small className="note c"><T>المحتوى للتعريف العام، وليس فتوى. يُرجع لأهل العلم والجهة المنظمة في التفاصيل.</T></small>
        </div>
      </Sec>

      <div id="mashaer" tabIndex={-1}><MashaerMap /></div>
      <HajjCamps />
      <TeamRoles kind="hajj" />

      <Sec k="hajj-3" className="sec sand crowd">
        <div className="wrap">
          <div className="sec-head"><h2><T>الزحام حقيقي، والتنظيم يخففه</T></h2><p><T>في أيام الحج تمتلئ الطرق والساحات. لهذا نحدد مواعيد التحرك مسبقًا، ونرافقك بمجموعة صغيرة ومشرف يعرف الطريق.</T></p></div>
          <div className="crowd-row">
            <figure><Arch src={img.crowdRoad} ratio="3 / 4.2" /><figcaption><b><T>الطريق إلى الحرم</T></b><T>نحدد لك وقت الخروج لتتجنب ذروة الزحام.</T></figcaption></figure>
            <figure><Arch src={img.saiCrowd} ratio="3 / 4.2" /><figcaption><b><T>المسعى</T></b><T>نذكّرك بالبقاء مع مجموعتك وبرقم المشرف.</T></figcaption></figure>
            <figure><Arch src={img.kaabaSunset} ratio="3 / 4.2" /><figcaption><b><T>الطواف</T></b><T>نختار وقتًا أخف زحامًا بنصيحة المرشد.</T></figcaption></figure>
          </div>
        </div>
      </Sec>

      <Sec k="hajj-4" className="sec" id="stay" tabIndex={-1}>
        <div className="wrap two">
          <Arch src={img.namira} ratio="3 / 3.6" className="side-arch" />
          <div>
            <h2><T>كيف نخدمك في الحج</T></h2>
            <Ticks k="hajj-ticks1" items={ticks1} />
            <div className="hero-cta">
              <a className="btn btn-gold lg" href={waLink('السلام عليكم، أرغب في الاستفسار عن برامج الحج.')} target="_blank" rel="noreferrer"><Icon name="whatsapp" /> <T>اسأل عن مقاعد الحج</T></a>
              <a className="btn btn-dark lg" href="#/guide?tab=checklist"><T>قائمة التجهيز</T></a>
            </div>
          </div>
        </div>
      </Sec>

      <TrainPart kind="hajj" />
      <div id="videos" tabIndex={-1}><TripMemories kind="hajj"/></div>
      <MadinahLink k="hajj-madinah-link" />
    </>
  );
}
