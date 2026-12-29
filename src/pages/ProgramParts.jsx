import React from 'react';
import { T, Sec, Add, rowsOf, at, R, pathOf, useMedia, Pic } from '../editable';
import { editing } from '../content';
import { Arch, Icon, waLink } from '../ui';
import { img } from '../data';
import { real } from '../real-media';
import '../programs.css';

/* أجزاء مشتركة بين صفحتي العمرة والحج. كل النصوص قابلة للتعديل من لوحة مريم. */

// تنقل سريع داخل الصفحة: روابط عادية لأقسام الصفحة، بدون أي تحكم في السكرول
export function QuickNav({ items, label = 'أقسام الصفحة' }) {
  const go = (e, id) => { const el = document.getElementById(id); if (!el) return; e.preventDefault(); el.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'start' }); el.focus?.({ preventScroll: true }); };
  return (
    <nav className="qnav" aria-label={label}>
      <div className="wrap">{items.filter(Boolean).map(([id, t, ic]) => <a key={id} href={'#' + location.hash.slice(1).split('?')[0]} onClick={e => go(e, id)}><Icon name={ic} size={16} /><T>{t}</T></a>)}</div>
    </nav>
  );
}

/* ---------- قطار الحرمين: جزء من البرنامج، وليس حجزًا منفصلًا ---------- */
const trainTicks = ['التذاكر والمواعيد ضمن برنامج المجموعة', 'نقل من الفندق إلى المحطة ومن المحطة إلى الفندق', 'مرافقة المشرف وتنسيق الأمتعة', 'بديل بالسيارة أو الحافلة حين يتطلب البرنامج ذلك'];
export function TrainPart({ kind = 'umrah', k }) {
  return (
    <Sec k={k || kind + '-train'} className="sec sand prog-train" id="train" tabIndex={-1}>
      <div className="wrap two">
        <div>
          <span className="kicker"><T>بين مكة والمدينة</T></span>
          <h2><T>قطار الحرمين، ضمن برنامج رحلتك</T></h2>
          <p className="para"><T>في برامجنا التي تشمل الانتقال بين مكة المكرمة والمدينة المنورة، يكون قطار الحرمين جزءًا من البرنامج نفسه: نرتب التذاكر والمواعيد والانتقال من الفندق وإليه، فتصل مرتاحًا مع مجموعتك.</T></p>
          <ul className="ticks">{rowsOf(kind + '-train-ticks', trainTicks).map(x => <li key={x.id} {...at(x)}><Icon name="check" size={20} /><R o={x} f="t" /></li>)}</ul>
          <Add to={'lists.' + kind + '-train-ticks'} label="بند" />
          <p className="note-box"><Icon name="train" size={18} /> <T>لا نبيع تذاكر القطار كخدمة منفصلة؛ القطار يُحجز مع برنامج العمرة أو الحج، ووسيلة الانتقال النهائية تُؤكد في عرض البرنامج.</T></p>
        </div>
        <div className="duo">
          <Arch src={img.trainStation} ratio="3 / 4" position="72% center" className="d1" alt="محطة قطار الحرمين" />
          <Arch src={img.trainInside} ratio="3 / 4" line={false} className="d2" alt="داخل قطار الحرمين" />
        </div>
      </div>
    </Sec>
  );
}

/* ---------- المشرف والمطوف ---------- */
const roles = {
  umrah: [
    { t: 'المشرف الإداري', d: 'ينظم الإقامة والتنقلات ومواعيد المجموعة، ويكون مرجعك في أي ترتيب داخل الرحلة.', ic: 'users' },
    { t: 'المطوّف والمرشد الديني', d: 'يشرح خطوات العمرة قبل أدائها، ويرافق المجموعة في الطواف والسعي، ويجيب عن أسئلتك.', ic: 'kaaba' },
    { t: 'فريق المتابعة', d: 'معك قبل السفر في الأوراق والتجهيز، وأثناء الرحلة على الهاتف حتى عودتك.', ic: 'phone' },
  ],
  hajj: [
    { t: 'المشرف الإداري', d: 'ينسق السكن والتنقلات بين مكة والمشاعر والمدينة حسب البرنامج المعتمد والتعليمات الرسمية.', ic: 'users' },
    { t: 'المرشد الديني', d: 'يشرح المناسك يومًا بيوم، ويرافق المجموعة في منى وعرفات ومزدلفة ويجيب عن الأسئلة الشرعية.', ic: 'moon' },
    { t: 'فريق المتابعة', d: 'يجهزك قبل السفر ويتابع معك طوال أيام الحج حتى العودة.', ic: 'phone' },
  ],
};
export function TeamRoles({ kind = 'umrah' }) {
  return (
    <Sec k={kind + '-team'} className="sec prog-team" id="team" tabIndex={-1}>
      <div className="wrap">
        <div className="sec-head"><span className="kicker"><T>من يرافقك</T></span><h2><T>المشرف والمطوّف معك في كل خطوة</T></h2><p><T>رحلة العبادة تحتاج من يطمئنك. هذا هو الفريق الذي يرافق مجموعتك.</T></p></div>
        <div className="cards3">
          {rowsOf(kind + '-roles', roles[kind]).map(x => (
            <article key={x.id} {...at(x)} className="card-s"><span className="ic-b"><Icon name={x.ic || 'users'} size={22} /></span><h3><R o={x} f="t" /></h3><p><R o={x} f="d" /></p></article>
          ))}
        </div>
        <Add to={'lists.' + kind + '-roles'} label="دور" />
      </div>
    </Sec>
  );
}

/* ---------- ميقات الجعرانة ----------
   المعلومة: الجعرانة من الحِل خارج حدود الحرم شمال شرق مكة، أحرم منها النبي ﷺ بالعمرة عام حنين (8 هـ).
   ومن كان داخل مكة وأراد عمرة أخرى يخرج إلى الحل (كالتنعيم أو الجعرانة) ليُحرم. لا صورة حقيقية متاحة حاليًا: مكان الصورة فاضي لمريم. */
export function Jiranah() {
  const photo = useMedia('', { k: 'jiranah-photo' });
  const show = photo.src && !photo.hidden;
  return (
    <Sec k="umrah-jiranah" className="sec prog-jiranah" id="jiranah" tabIndex={-1}>
      <div className={'wrap ' + (show || editing ? 'two' : 'narrow')}>
        <div>
          <span className="kicker"><T>عمرة أخرى من مكة</T></span>
          <h2><T>ميقات الجعرانة</T></h2>
          <p className="para"><T>الجعرانة موضع شمال شرق مكة المكرمة خارج حدود الحرم (من الحِلّ)، وفيها مسجد معروف. أحرم منها النبي ﷺ بالعمرة بعد غزوة حنين.</T></p>
          <p className="para"><T>من كان في مكة وأراد أداء عمرة أخرى، يخرج إلى الحِلّ ليُحرم منه، كالتنعيم أو الجعرانة، ثم يعود لأداء العمرة. في برامجنا نرتب الذهاب إلى الجعرانة والعودة إلى المسجد الحرام مع المشرف، حسب البرنامج والضوابط المعمول بها.</T></p>
          <p className="note-box"><Icon name="shield" size={18} /> <T>معلومة تعريفية عامة. في تفاصيل الأحكام وتكرار العمرة يُرجع لأهل العلم ولمرشد المجموعة.</T></p>
          <a className="btn btn-dark" href={waLink('السلام عليكم، أرغب في معرفة تفاصيل العمرة من الجعرانة ضمن برنامجكم.')} target="_blank" rel="noreferrer"><Icon name="whatsapp" size={18} /> <T>اسأل عن العمرة من الجعرانة</T></a>
        </div>
        {show ? <div className="prog-photo"><img src={photo.src} alt="مسجد الجعرانة" loading="lazy" style={photo.pos ? { objectPosition: photo.pos } : undefined} {...photo.attrs} /></div>
          : editing ? <div className="prog-photo"><img src="images/placeholder-photo.svg" alt="" {...photo.attrs} /><p className="media-note">مكان صورة حقيقية لمسجد الجعرانة. اضغطي لإضافتها.</p></div> : null}
      </div>
    </Sec>
  );
}

/* ---------- رابط مزارات المدينة ---------- */
export function MadinahLink({ k }) {
  return (
    <Sec k={k} className="prog-mad" id="madinah-link" tabIndex={-1}>
      <a className="wrap prog-mad-in" href="#/madinah">
        <Pic src={real('p4-13.jpg')} k="mad-link" alt="" loading="lazy" />
        <div><small><T>المدينة المنورة</T></small><b><T>اكتشف مزارات المدينة المنورة</T></b><span><T>المسجد النبوي والروضة الشريفة وقباء وأحد، وما يتضمنه البرنامج.</T></span></div>
        <Icon name="arrow" size={22} />
      </a>
    </Sec>
  );
}
