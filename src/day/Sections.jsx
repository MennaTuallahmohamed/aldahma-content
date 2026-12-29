import React, { useState } from 'react';
import { T, E, R, TCount, Pic, Sec, Add, list, at, pathOf, rowsOf } from '../editable';
import { content, editing } from '../content';
import { Icon, Counter, waLink, useInView } from '../ui';
import { brand, services, img } from '../data';
import { real } from '../real-media';
import { Lightbox } from '../Lightbox';
import { pilgrimCount } from './model.js';
import './sections.css';

const mark = (path, id) => editing ? { 'data-item': path + '#' + id } : {};
const ar = n => n.toLocaleString('ar-EG');
const two = n => ar(n);
const poster = v => v.replace(/\.mp4$/, '.jpg');
const thumb = src => src.startsWith('real/') ? 'real/thumbs/' + src.slice(5) : src;

/* ==========================================================
   ٢) اختر رحلتك (الضحى): الرحلات الثلاث الكبيرة في لوحات طويلة بتتمدد،
      وباقي الخدمات في قائمة أنيقة بأيقونات (من غير صور، عشان الصور ماتتكررش وفيه تنوع في الإيقاع).
      البيانات من «خدمات الرئيسية» في اللوحة (editorialServices).
   ========================================================== */
const isMain = s => /العمرة|الحج|المدينة/.test(s.t || '');
// «زيارة المدينة المنورة» كانت بتودي لصفحة العمرة: لو الرابط لسه الافتراضي، بتودي لصفحة المدينة
const linkOf = s => (s.to === '/umrah' && /المدينة/.test(s.t || '') ? '/madinah' : s.to) || '/';
const iconOf = s => /طيران/.test(s.t) ? 'plane' : /فندق|فنادق/.test(s.t) ? 'hotel' : /نقل|انتقال/.test(s.t) ? 'car' : /الداخلية/.test(s.t) ? 'palm' : /سياح|الخارجية/.test(s.t) ? 'globe' : 'compass';

export function DayServices() {
  const main = services.filter(isMain).slice(0, 3);
  const rest = services.filter(s => !main.includes(s));
  const f = (s, field) => 'editorialServices#' + s.id + '.' + field;
  return (
    <Sec k="home-2" className="dn-sec dn-svc" id="dn-services">
      <div className="dn-wrap">
        <header className="dn-svc-head" data-dn>
          <div>
            <p className="dn-eyebrow"><T>اختر رحلتك</T></p>
            <h2 className="dn-h2"><T>كل ما تحتاجه رحلتك، تحت مظلة واحدة</T></h2>
          </div>
          <p className="dn-lead"><T>من التذكرة إلى الغرفة إلى الطواف، نتولى التفاصيل حتى تتفرغ للمعنى.</T></p>
        </header>

        <div className="dn-panels">
          {main.map((s, k) => (
            <a key={s.id || s.t} {...mark('editorialServices', s.id)} href={'#' + linkOf(s)} className="dn-panel" data-dn style={{ '--d': k }}>
              <Pic src={s.img} p={f(s, 'image')} alt="" loading="lazy" decoding="async" style={{ objectPosition: s.pos || 'center' }} />
              <span className="dn-panel-shade" aria-hidden="true" />
              <span className="dn-panel-txt">
                <span className="dn-panel-n">{two(k + 1)}</span>
                <h3><E p={f(s, 'title')}>{s.t}</E></h3>
                <span className="dn-panel-d"><E p={f(s, 'summary')}>{s.d}</E></span>
                <span className="dn-panel-go"><T>اكتشف البرنامج</T> <Icon name="arrow" size={18} /></span>
              </span>
            </a>
          ))}
        </div>

        {rest.length > 0 && (
          <div className="dn-more" data-dn>
            <p className="dn-more-t"><T>وخدمات تكمل رحلتك</T></p>
            <ul>
              {rest.map(s => (
                <li key={s.id || s.t} {...mark('editorialServices', s.id)}>
                  <a href={'#' + linkOf(s)}>
                    <span className="dn-more-ic"><Icon name={iconOf(s)} size={22} /></span>
                    <span className="dn-more-tx"><b><E p={f(s, 'title')}>{s.t}</E></b><small><E p={f(s, 'summary')}>{s.d}</E></small></span>
                    <Icon name="arrow" size={16} className="dn-more-go" />
                  </a>
                </li>
              ))}
            </ul>
          </div>
        )}
        <Add to="editorialServices" label="خدمة" />
      </div>
    </Sec>
  );
}

/* ==========================================================
   ٣) الأرقام (الظهر): صورة ضيوفنا أمام مسجد قباء هي البطل. الصورة فاتحة فوق،
      والأرقام الذهبية على شريط غامق تحت. نفس الصورة ونفس النصوص ونفس عنوان الصورة في اللوحة.
   ========================================================== */
export function DayFacts() {
  return (
    <Sec k="home-1" className="dn-facts">
      <Pic className="dn-facts-bg" k="bg" src={real('p4-10.jpg')} alt="" loading="lazy" decoding="async" />
      <i className="dn-facts-shade" aria-hidden="true" />
      <div className="dn-wrap dn-facts-in">
        <div className="dn-facts-head" data-dn>
          <h2 className="dn-h2"><T>أرقام تحكي رحلتنا</T></h2>
          <p className="dn-lead"><T>وراء كل رقم هنا ضيف وصل إلى الحرم مطمئنًا، ثم عاد إلى أهله بالسلامة. هذه مجموعة من ضيوفنا أمام مسجد قباء.</T></p>
        </div>
        <div className="dn-facts-grid">
          {list('home.stats', content.home.stats).map((s, k) => (
            <div key={s.id} {...at(s)} className="dn-fact" data-dn style={{ '--d': k }}>
              <Counter to={s.n} suffix={s.suffix} plain={/ترخيص/.test(s.label)} />
              <span><R o={s} f="label" /></span>
            </div>
          ))}
        </div>
      </div>
    </Sec>
  );
}

/* ==========================================================
   ٤) من نحن (بعد الظهر): جملة الإدارة بخط خفيف كبير، والشعار بخط ريم كوفي،
      وكولاج بثلاث أشكال مختلفة (مستطيل عريض، عمود طويل، دايرة). عدد الحجاج من إحصائية اللوحة.
   ========================================================== */
// «الدهمة للسياحة:» بوزن أتقل، والباقي بخط خفيف
const lead = t => { const i = t.indexOf(':'); return i > 0 ? <><b>{t.slice(0, i + 1)}</b>{t.slice(i + 1)}</> : t; };
const story = 'الدهمة للسياحة: أكثر من 17 عامًا من الخبرة في تنظيم رحلات الحج والعمرة والسياحة الدينية، وخدمة أكثر من 50,000 حاج ومعتمر.';
export function DayAbout() {
  return (
    <Sec k="home-about" className="dn-sec dn-about" id="about">
      <div className="dn-wrap dn-about-in">
        <div className="dn-about-copy" data-dn>
          <p className="dn-eyebrow"><T>من نحن</T></p>
          <p className="dn-about-text"><TCount n={pilgrimCount(content.home.stats)} render={lead}>{story}</TCount></p>
          <p className="dn-motto"><span>«<E p="siteSettings.motto">{content.siteSettings.motto || brand.motto}</E>»</span><svg viewBox="0 0 220 18" aria-hidden="true"><path d="M2 12 C60 2 150 2 218 10" /></svg></p>
          <a className="dn-link" href="#/about"><T>اعرف قصتنا كاملة</T> <Icon name="arrow" size={18} /></a>
        </div>
        <div className="dn-about-art">
          <figure className="dn-a1" data-dn><Pic src={real('p4-01.jpg')} k="a1" alt="مجموعة من ضيوف الدهمة عند جبل أحد" loading="lazy" decoding="async" /><figcaption><Icon name="pin" size={13} /> <T>من رحلاتنا: جبل أحد</T></figcaption></figure>
          <figure className="dn-a3" data-dn style={{ '--d': 1 }}><Pic src={real('p1-09.jpg')} k="a3" alt="مظلات المسجد النبوي" loading="lazy" decoding="async" /></figure>
          <figure className="dn-a2" data-dn style={{ '--d': 2 }}><Pic src={real('p4-02.jpg')} k="a2" alt="مشرف رحلة الدهمة مع ضيوفه" loading="lazy" decoding="async" /></figure>
        </div>
      </div>
    </Sec>
  );
}

/* ==========================================================
   ٥) من رحلاتنا (العصر): «شاشة» كبيرة وجنبها فهرس المحطات زي فصول فيلم.
      اختيار محطة بيغير الشاشة، والضغط بيفتح الفيديو بالصوت وصور المحطة. على الموبايل: بطاقات بتتسحب.
      نفس نصوص «محطات الرحلة» (قابلة للتعديل من اللوحة).
   ========================================================== */
const stations = [
  { img: real('september.jpg'), t: 'يوم السفر', d: 'نلتقي في المطار، ومشرف الرحلة معك من أول لحظة.', photos: [real('september.jpg')], video: real('september.mp4') },
  { img: real('p4-06.jpg'), t: 'لبّيك اللهم لبّيك', d: 'تُحرم وتدخل المسجد الحرام، والمرشد يشرح كل خطوة من مناسك العمرة.', photos: [real('p4-06.jpg'), real('p1-01.jpg'), real('p1-08.jpg')], video: real('whatsapp-1.mp4') },
  { img: real('p2-03.jpg'), t: 'المسجد الحرام', d: 'الطواف والسعي مع المجموعة، ثم وقت هادئ للصلاة والدعاء.', photos: [real('p2-03.jpg'), real('p2-01.jpg'), real('p1-07.jpg'), real('p1-02.jpg'), real('p1-05.jpg')], video: real('makkah-nov.mp4') },
  { img: real('p3-02.jpg'), t: 'المدينة المنورة', d: 'أيام في رحاب المسجد النبوي، والصلاة فيه كل يوم.', photos: [real('p3-02.jpg'), real('p3-01.jpg'), real('p2-02.jpg')], video: real('umrah-dec.mp4') },
  { img: real('p4-07.jpg'), t: 'مسجد قباء', d: 'زيارة أول مسجد بُني في الإسلام والصلاة فيه ضمن برنامج المزارات.', photos: [real('p4-07.jpg'), real('p4-13.jpg'), real('p4-03.jpg')] },
  { img: real('p4-11.jpg'), t: 'جبل أحد', d: 'نقف عند جبل أحد، ونتعرف على تاريخ المكان مع المرشد.', photos: [real('p4-11.jpg'), real('p4-04.jpg'), real('p4-05.jpg')], video: real('uhud.mp4') },
  { img: real('p4-09.jpg'), t: 'العودة بالسلامة', d: 'تعود إلى أهلك مطمئنًا، ومعك ذكريات لا تُنسى.', photos: [real('p4-09.jpg'), real('p4-08.jpg')] },
];
const mediaOf = s => [...(s.video ? [{ video: s.video, poster: poster(s.video), title: s.t }] : []), ...s.photos.map(src => ({ src, title: s.t }))];

export function DayStations() {
  const [cur, setCur] = useState(0);
  const [box, setBox] = useState(null); // [رقم المحطة، رقم الصورة]
  const s = stations[cur];
  const open = (k, n = 0) => setBox([k, n]);
  return (
    <Sec k="journey-reel" fixed className="dn-sec dn-st">
      <div className="dn-wrap">
        <header className="dn-st-head" data-dn>
          <div>
            <p className="dn-eyebrow"><T>من رحلاتنا</T></p>
            <h2 className="dn-h2"><T>من يوم السفر حتى العودة، بالصور</T></h2>
          </div>
          <p className="dn-lead"><T>صور حقيقية من رحلاتنا. هكذا تمضي أيامك من يوم السفر حتى العودة.</T></p>
        </header>

        {/* الكمبيوتر: شاشة + فهرس */}
        <div className="dn-st-body">
          <div className="dn-st-screen" data-dn>
            <button type="button" className="dn-st-main" onClick={() => open(cur)} aria-label={(s.video ? 'شاهد فيديو: ' : 'شاهد صور: ') + s.t}>
              {stations.map((x, k) => <img key={x.t} src={x.img} alt="" className={k === cur ? 'on' : ''} loading="lazy" decoding="async" />)}
              <span className="dn-st-shade" aria-hidden="true" />
              <span className="dn-st-cap"><span className="dn-st-k">{two(cur + 1)} / {two(stations.length)}</span><b><T>{s.t}</T></b></span>
              <span className="dn-st-play">{s.video ? <><Icon name="play" size={16} fill /> <T>شاهد الفيديو بالصوت</T></> : <><Icon name="image" size={16} /> <T>شاهد الصور</T></>}</span>
            </button>
            {s.photos.length > 1 && <div className="dn-st-thumbs" aria-label="صور المحطة">
              {s.photos.map((src, n) => <button type="button" key={src} onClick={() => open(cur, (s.video ? 1 : 0) + n)} aria-label={'تكبير صورة ' + ar(n + 1)}><img src={thumb(src)} alt="" loading="lazy" /></button>)}
            </div>}
          </div>
          <ol className="dn-st-list" data-dn style={{ '--d': 1 }}>
            {stations.map((x, k) => (
              <li key={x.t}>
                <button type="button" className={k === cur ? 'on' : ''} aria-pressed={k === cur} onClick={() => setCur(k)}>
                  <span className="dn-st-n">{two(k + 1)}</span>
                  <span className="dn-st-tx"><b><T>{x.t}</T></b><small><T>{x.d}</T></small></span>
                  {x.video && <Icon name="play" size={14} fill className="dn-st-v" />}
                </button>
              </li>
            ))}
          </ol>
        </div>

        {/* الموبايل: بطاقات بتتسحب */}
        <ol className="dn-st-rail" aria-label="محطات الرحلة">
          {stations.map((x, k) => (
            <li key={x.t}>
              <button type="button" onClick={() => open(k)} aria-label={(x.video ? 'شاهد فيديو: ' : 'شاهد صور: ') + x.t}>
                <span className="dn-st-pic"><img src={x.img} alt="" loading="lazy" decoding="async" />{x.video && <span className="dn-st-badge"><Icon name="play" size={13} fill /> <T>فيديو</T></span>}</span>
                <span className="dn-st-n">{two(k + 1)}</span>
                <b><T>{x.t}</T></b>
                <small><T>{x.d}</T></small>
              </button>
            </li>
          ))}
        </ol>
        <p className="dn-st-hint" aria-hidden="true"><T>اسحب لباقي المحطات</T> <Icon name="arrow" size={14} /></p>

        <div className="dn-st-foot" data-dn>
          <a className="dn-link" href="#/memories"><T>كل صور وفيديوهات رحلاتنا</T> <Icon name="arrow" size={18} /></a>
          <a className="btn btn-gold lg" href={waLink('السلام عليكم، أرغب في معرفة برامج العمرة القادمة.')} target="_blank" rel="noreferrer"><Icon name="whatsapp" size={18} /> <T>اسأل عن الرحلة القادمة</T></a>
        </div>
      </div>
      {box && <Lightbox items={mediaOf(stations[box[0]])} index={box[1]} setIndex={n => setBox(b => n === null || !b ? null : [b[0], typeof n === 'function' ? n(b[1]) : n])} label={stations[box[0]].t} />}
    </Sec>
  );
}

/* ==========================================================
   ٦) الإقامة (العصر): أول غرفة في نافذة على شكل قوس (القوس الوحيد في نص الصفحة)،
      والباقي صف بأحجام متفاوتة. الضغط بيكبّر الصورة. نفس قوائم اللوحة.
   ========================================================== */
const rooms = [
  { img: img.roomView, t: 'غرفة تطل على المسجد الحرام', c: 'مكة المكرمة', v: 'إطلالة ليلية على ساحات الحرم', kind: 'نوع الغرفة حسب الباقة' },
  { img: img.roomMadinah, t: 'غرفة بإطلالة على المسجد النبوي', c: 'المدينة المنورة', v: 'القبة الخضراء من النافذة', kind: 'غرفة بسريرين' },
  { img: img.windowTea, t: 'من نافذة الفندق إلى الحرم', c: 'مكة المكرمة', v: 'إطلالة نهارية على المطاف', kind: 'حسب التوفر وقت الحجز' },
  { img: img.teaView, t: 'جلسة أمام الحرم', c: 'مكة المكرمة', v: 'إطلالة على ساحات المسجد الحرام', kind: 'حسب التوفر وقت الحجز' },
  { img: img.bedView, t: 'تستيقظ على منظر الحرم', c: 'مكة المكرمة', v: 'الحرم من نافذة الغرفة', kind: 'نوع الغرفة حسب الباقة' },
];
const stayPoints = ['المسافة إلى الحرم مكتوبة بالمتر في عرضك', 'نوع الغرفة والإطلالة قبل أن تدفع', 'فنادق في مكة والمدينة بحسب باقتك'];

export function DayStay() {
  const rows = rowsOf('home-stay-rooms', rooms);
  const hotels = list('hotels', content.hotels.filter(h => h.enabled));
  const [view, setView] = useState(null);
  const items = rows.map(r => ({ src: r.img, title: r.t + ' — ' + r.c }));
  const [first, ...more] = rows;
  return (
    <Sec k="home-4" className="dn-sec dn-stay">
      <div className="dn-wrap">
        <div className="dn-stay-top">
          <div className="dn-stay-copy" data-dn>
            <p className="dn-eyebrow"><T>الإقامة</T></p>
            <h2 className="dn-h2"><T>تفتح ستارة غرفتك فترى الحرم</T></h2>
            <p className="dn-lead"><T>نوضح لك المسافة إلى الحرم وطبيعة الغرفة قبل الحجز، ونرشح لك الفندق المناسب لعائلتك وميزانيتك، مع غرف بإطلالة على الحرم حسب التوفر.</T></p>
            <ul className="dn-stay-points">{rowsOf('home-stay', stayPoints).map(x => <li key={x.id} {...at(x)}><Icon name="check" size={18} /><span><R o={x} f="t" /></span></li>)}</ul>
            <div className="dn-stay-cta">
              <a className="btn btn-gold lg" href={waLink('السلام عليكم، أرغب في معرفة خيارات الفنادق والإطلالات المتاحة.')} target="_blank" rel="noreferrer"><Icon name="whatsapp" /> <T>اسأل عن الفنادق المتاحة</T></a>
              <a className="dn-link" href="#/services"><T>خدمات حجز الفنادق</T> <Icon name="arrow" size={18} /></a>
            </div>
          </div>
          {first && (
            <figure className="dn-stay-win" {...at(first)} data-dn style={{ '--d': 1 }}>
              <button type="button" onClick={() => setView(0)} aria-label={'تكبير: ' + first.t}>
                <Pic src={first.img} p={pathOf(first, 'img')} alt={first.t} loading="lazy" decoding="async" />
                <span className="dn-zoom" aria-hidden="true"><Icon name="plus" size={18} /></span>
              </button>
              <figcaption><small><Icon name="pin" size={13} /> <R o={first} f="c" /></small><b><R o={first} f="t" /></b><span><R o={first} f="v" /></span></figcaption>
            </figure>
          )}
        </div>
        {more.length > 0 && (
          <ol className="dn-stay-row" aria-label="صور غرف وإطلالات">
            {more.map((r, k) => (
              <li key={r.id} {...at(r)} data-dn style={{ '--d': k }}>
                <button type="button" onClick={() => setView(k + 1)} aria-label={'تكبير: ' + r.t}>
                  <Pic src={r.img} p={pathOf(r, 'img')} alt={r.t} loading="lazy" decoding="async" />
                  <span className="dn-zoom" aria-hidden="true"><Icon name="plus" size={16} /></span>
                </button>
                <small><Icon name="pin" size={13} /> <R o={r} f="c" /></small>
                <b><R o={r} f="t" /></b>
                <span><R o={r} f="v" /></span>
              </li>
            ))}
          </ol>
        )}
        <Add to="lists.home-stay-rooms" label="صورة غرفة" />
        {hotels.length > 0 && (
          <div className="dn-hotels">
            <p className="dn-more-t"><T>فنادق ضمن برامجنا</T></p>
            <div className="dn-hotels-grid">{hotels.map(h => (
              <article key={h.id} {...at(h)}>
                {h.image && <Pic src={h.image} p={pathOf(h, 'image')} alt={h.title} loading="lazy" />}
                <div><b><R o={h} f="title" /></b>{h.location && <small><Icon name="pin" size={14} /> <R o={h} f="location" /></small>}{h.rating > 0 && <span className="dn-stars" aria-label={'تصنيف ' + h.rating + ' نجوم'}>{'★'.repeat(h.rating)}</span>}<p><R o={h} f="summary" /></p></div>
              </article>
            ))}</div>
          </div>
        )}
      </div>
      {view !== null && <Lightbox items={items} index={view} setIndex={setView} label="صور الإقامة" />}
    </Sec>
  );
}
