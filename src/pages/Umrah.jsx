import {SacredHero,TripMemories} from './Experience';
import { Planner } from './Planner';
import { QuickNav, TrainPart, TeamRoles, Jiranah, MadinahLink } from './ProgramParts';
import { T, E, R, Pic, Sec, Add, rowsOf, at, pathOf } from '../editable';
import { PublishedSections } from './PublishedContent';
import React, { useState } from 'react';
import { Arch, Icon, PageHero, Faq, Ticks, waLink, useInView } from '../ui';
import { ScrollTimeline } from './Timeline';
import { RitesStory } from './Wow';
import { img, rites, faq } from '../data';

const ticks2 = ['إقامة في مكة والمدينة بحسب الباقة', 'استقبال من المطار وانتقالات بين المدن', 'متابعة التأشيرة وتذاكر الطيران', 'مرشد ديني ومشرف إداري مرافق للمجموعة', 'زيارة المسجد النبوي والمزارات بجدول مريح', 'متابعة من الفريق قبل السفر وأثناءه وبعده'];
const legs = [
  { t: 'مكة المكرمة', d: 'تحرم، وتطوف بالبيت، وتسعى بين الصفا والمروة، وتتحلل من إحرامك.', img: img.kaabaNight },
  { t: 'بين الحرمين', d: 'قطار سريع أو سيارة خاصة تنقلك بين المدينتين براحة وبموعد مرتب.', img: img.trainStation, pos: '72% center' },
  { t: 'المدينة المنورة', d: 'تزور المسجد النبوي وتسلّم على النبي ﷺ، وتزور المواضع المباركة بجدول هادئ.', img: img.madinahDome },
];

const plan = [
  { day: 'اليوم 1', t: 'الوصول والإحرام', d: 'استقبال في المطار، ثم انتقال إلى الفندق بمكة، والإحرام من الميقات المناسب.', chips: ['استقبال', 'إحرام'], icon: 'plane', img: img.carAirport },
  { day: 'اليوم 2', t: 'أداء العمرة', d: 'الطواف والسعي والحلق أو التقصير، بصحبة المرشد.', chips: ['طواف', 'سعي', 'حلق'], icon: 'kaaba', img: img.kaabaArch },
  { day: 'من 3 إلى 4', t: 'أيام في مكة', d: 'صلوات في الحرم، وطواف تطوع، ووقت حر للعبادة والدعاء.', chips: ['الحرم', 'عبادة حرة'], icon: 'moon', img: img.haramHall },
  { day: 'اليوم 5', t: 'إلى المدينة', d: 'انتقال بالقطار السريع أو بسيارة خاصة، ثم تسكين وراحة.', chips: ['قطار الحرمين'], icon: 'train', img: img.trainStation, pos: '72% center' },
  { day: 'من 6 إلى 8', t: 'المدينة المنورة', d: 'المسجد النبوي، الروضة الشريفة (بالتصريح)، قباء، أحد، ومزارع التمور.', chips: ['الروضة', 'قباء', 'أحد'], icon: 'star', img: img.madinahSunset },
  { day: 'اليوم 9 و10', t: 'العودة', d: 'تجهيز الحقائب والانتقال للمطار، ثم رحلة العودة بسلامة الله.', chips: ['توديع', 'مطار'], icon: 'plane', img: img.wing },
];

/* ---------- خريطة المواقيت التفاعلية ---------- */
const mq = [
  { k: 'dh', t: 'ذو الحليفة', sub: 'أبيار علي', who: 'أهل المدينة ومن يمر بها', far: 'نحو 450 كم شمال مكة', x: 320, y: 62 },
  { k: 'ju', t: 'الجحفة', sub: 'رابغ', who: 'أهل مصر والشام والمغرب', far: 'نحو 180 كم شمال غرب مكة', x: 108, y: 150, eg: true },
  { k: 'da', t: 'ذات عرق', sub: '', who: 'أهل العراق', far: 'نحو 95 كم شمال شرق مكة', x: 532, y: 150 },
  { k: 'qa', t: 'قرن المنازل', sub: 'السيل الكبير', who: 'أهل نجد والطائف', far: 'نحو 95 كم شرق مكة', x: 560, y: 300 },
  { k: 'ya', t: 'يلملم', sub: 'السعدية', who: 'أهل اليمن', far: 'نحو 120 كم جنوب مكة', x: 320, y: 470 },
];
function MiqatMap() {
  const [k, setK] = useState('ju');
  const m = mq.find((x) => x.k === k);
  return (
    <div className="mq">
      <svg className="mq-svg" viewBox="0 0 640 520" role="img" aria-label="مخطط مواقيت الإحرام حول مكة المكرمة">
        <circle cx="320" cy="275" r="150" className="mq-ring" />
        <circle cx="320" cy="275" r="215" className="mq-ring r2" />
        {mq.map((p) => (
          <line key={p.k} x1="320" y1="275" x2={p.x} y2={p.y} className={'mq-line' + (p.k === k ? ' on' : '')} />
        ))}
        <g className="mq-mak"><circle cx="320" cy="275" r="34" /><path d="M303 268l17-8 17 8v18l-17 7-17-7zM303 268l17 6 17-6M320 274v19" /></g>
        <text x="320" y="330" className="mq-lbl">مكة المكرمة</text>
        {mq.map((p) => (
          <g key={p.k} className={'mq-node' + (p.k === k ? ' on' : '')} onClick={() => setK(p.k)} tabIndex="0" role="button" aria-label={p.t} onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && setK(p.k)}>
            <circle cx={p.x} cy={p.y} r="26" className="halo" />
            <circle cx={p.x} cy={p.y} r="13" />
            <text x={p.x} y={p.y + 44}>{p.t}</text>
          </g>
        ))}
      </svg>
      <div className="mq-card" key={k}>
        {m.eg && <span className="mq-eg"><T>الأقرب لرحلات مصر</T></span>}
        <small><T>ميقات</T></small>
        <h3><T>{m.t}</T>{m.sub ? ` (${m.sub})` : ''}</h3>
        <ul>
          <li><Icon name="users" size={18} /> <T>{m.who}</T></li>
          <li><Icon name="pin" size={18} /> <T>{m.far}</T></li>
        </ul>
        <p><T>لو كنت قادمًا بالطائرة، يخبرك مرشد المجموعة بموعد الإحرام قبل الوصول إلى محاذاة الميقات.</T></p>
        <small className="note"><T>المسافات تقريبية للتعريف.</T></small>
      </div>
    </div>
  );
}

export default function Umrah() {
  const riteRows = rowsOf('umrah-rites', rites, 1);
  return (
    <>
      <SacredHero kind="umrah"/>
      <QuickNav items={[['planner', 'صمّم رحلتك', 'edit'], ['umrah-plan', 'البرنامج', 'calendar'], ['train', 'قطار الحرمين', 'train'], ['team', 'المشرف والمطوّف', 'users'], ['jiranah', 'ميقات الجعرانة', 'pin'], ['rites', 'المناسك', 'kaaba'], ['videos', 'فيديوهات الرحلات', 'play'], ['madinah-link', 'مزارات المدينة', 'star']]} />
      <PublishedSections filter={["umrah","madinah"]} />

      <Sec k="umrah-1" className="sec route-sec">
        <div className="route-glow" aria-hidden="true" />
        <div className="wrap">
          <div className="sec-head light"><h2><T>رحلتك على ثلاث محطات</T></h2><p><T>مكة للعمرة، والقطار بين الحرمين، والمدينة للزيارة. نتولى كل محطة ونوصلها بالتي بعدها.</T></p></div>
          <div className="legs">
            {/* مسار ذهبي بيترسم مع النزول ويربط المحطات ببعض */}
            <svg className="legs-route" viewBox="0 0 1200 240" preserveAspectRatio="none" aria-hidden="true"><path className="lr-base" d="M1130 150 C 960 10, 760 250, 600 170 S 250 20, 70 140" pathLength="1" /><path className="lr-draw" d="M1130 150 C 960 10, 760 250, 600 170 S 250 20, 70 140" pathLength="1" /></svg>
            {rowsOf('umrah-legs', legs).map((l, i) => (
              <article key={l.id} {...at(l)} className="leg" style={{ '--i': i }}>
                <span className="leg-n" aria-hidden="true"><b>{i + 1}</b></span>
                <Arch src={l.img} p={pathOf(l, 'img')} ratio="3 / 3.8" position={l.pos} />
                <h3><R o={l} f="t" /></h3>
                <p><R o={l} f="d" /></p>
              </article>
            ))}
          </div>
          <Add to="lists.umrah-legs" label="محطة" />
        </div>
      </Sec>

      <Planner kind="umrah" k="umrah-planner" source="umrah-designer" />

      <Sec k="umrah-6" className="sec" id="umrah-plan" tabIndex={-1}>
        <div className="wrap">
          <div className="sec-head"><h2><T>برنامج عمرة نموذجي</T></h2><p><T>مثال استرشادي لعشرة أيام. تتغير الأيام والمدن بحسب الباقة وموعد الرحلة.</T></p></div>
          <ScrollTimeline items={rowsOf('umrah-plan', plan)} add="lists.umrah-plan" />
        </div>
      </Sec>

      <Sec k="umrah-7" className="sec sand">
        <div className="wrap two">
          <div>
            <h2><T>ماذا يشمل برنامج العمرة؟</T></h2>
            <Ticks k="umrah-ticks2" items={ticks2} />
          </div>
          <Arch src={img.haramHall} ratio="3 / 3.6" className="side-arch" />
        </div>
      </Sec>

      <TrainPart kind="umrah" k="umrah-5" />
      <TeamRoles kind="umrah" />
      <Jiranah />

      <div id="rites" tabIndex={-1}><RitesStory rows={riteRows} /></div>

      <Sec k="umrah-8" className="sec">
        <div className="wrap">
          <div className="sec-head"><h2><T>مواقيت الإحرام</T></h2><p><T>اضغط على أي ميقات لترى من يمرّ به وأين يقع من مكة.</T></p></div>
          <MiqatMap />
        </div>
      </Sec>

      <div id="videos" tabIndex={-1}><TripMemories kind="umrah"/></div>

      {/* ===== فصل المدينة المنورة ===== */}
      <Sec k="umrah-3" className="mad">
        <Pic className="mad-bg" k="bg" src={img.madinahSunset} alt="" />
        <div className="mad-shade" />
        <div className="wrap mad-in">
          <div className="mad-copy">
            <small><T>الفصل الثاني من الرحلة</T></small>
            <h2><T>المدينة المنورة، حيث تهدأ الروح</T></h2>
            <p><T>بعد مكة تأتي المدينة بسكينتها. نجعل زيارتك للمسجد النبوي بلا عجلة: وقت لصلاة هادئة، وسلام على رسول الله ﷺ، ومواضع مباركة تزورها مع من يشرح لك قصتها.</T></p>
            <a className="btn btn-gold lg" href={waLink('السلام عليكم، أرغب في برنامج عمرة مع زيارة المدينة المنورة.')} target="_blank" rel="noreferrer"><Icon name="whatsapp" /> <T>احجز عمرة مع المدينة</T></a>
          </div>
          <Arch src={img.madinahSunset} ratio="3 / 4.2" className="mad-arch" />
        </div>
      </Sec>
      <MadinahLink k="umrah-madinah-link" />

      <Sec k="umrah-9" className="sec sand"><div className="wrap narrow"><div className="sec-head"><h2><T>أسئلة شائعة</T></h2></div><Faq /><p className="gx-more-line"><a className="gx-more" href="#/guide?tab=faq"><T>كل الأسئلة في دليل الحاج والمعتمر</T> <Icon name="arrow" size={14} /></a></p></div></Sec>
    </>
  );
}
