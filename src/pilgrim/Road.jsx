import React, { useRef } from 'react';
import { content, editing, resolveMedia } from '../content';
import { T, R, Pic, Sec, Add, rowsOf, at, pathOf } from '../editable';
import { Icon, waLink } from '../ui';
import { still } from './film-data';
import { hajjRoad } from './journey-data';
import { goTo, useCurrent } from './util';
import './road.css';

/* الحج بكل تفاصيله: حافلة الدهمة ماشية على الطريق مع السكرول، وكل انتقال مكتوب فيه: إزاي نتحرك، والشيخ والمطوف والمشرف بيعملوا إيه.
   سكرول عادي من غير تثبيت للصفحة. النصوص من قائمة hajj-road، ولازم فريق الإرشاد يراجعها قبل النشر. */
const who = [['go', 'bus', 'الانتقال'], ['sh', 'compass', 'الشيخ'], ['mt', 'kaaba', 'المطوف'], ['mu', 'users', 'المشرف']];
// الحافلة من فوق وهي ماشية لتحت: زجاج أمامي ومرايات وشبابيك وعلامة الدهمة على السقف
const Bus = () => <svg viewBox="0 0 58 148" width="58" height="148" aria-hidden="true">
  <path d="M7 118l-5 9v7M51 118l5 9v7" fill="none" stroke="#120c06" strokeWidth="4" strokeLinecap="round" /><path d="M9 14Q9 3 20 3h18q11 0 11 11v112q0 19-20 19T9 126Z" fill="#f4a63a" />
  <path d="M9 24h4v88H9zM45 24h4v88h-4z" fill="#2a1b0c" /><path d="M9 38h4M9 54h4M9 70h4M9 86h4M45 38h4M45 54h4M45 70h4M45 86h4" stroke="#f4a63a" strokeWidth="3" />
  <path d="M12 119q17-7 34 0l-2 13q-15 7-30 0Z" fill="#1c2b33" /><path d="M17 122l9-2-6 13-4-2Z" fill="#fff" opacity=".28" /><path d="M18 7h22v5H18z" fill="#2a1b0c" />
  <rect x="18" y="20" width="22" height="24" rx="4" fill="#fff" opacity=".9" /><path d="M22 26h14M22 32h14M22 38h14" stroke="#c98a2c" strokeWidth="2" /><rect x="18" y="98" width="22" height="13" rx="3" fill="#fff" opacity=".9" />
</svg>;
export function Road() {
  const rows = rowsOf('hajj-road', hajjRoad, 1), box = useRef(null), [cur] = useCurrent(box, '.rd-leg', rows.length);
  return (
    <Sec k="hajj-road" className="rd" id="moves" tabIndex={-1}>
      <header className="wrap rd-head"><h2><T>الحج بكل تفاصيله</T></h2><p><T>كيف نتحرك بين المشاعر، ومن يكون معك في كل انتقال، من باب بيتك حتى تعود إليه.</T></p></header>
      <div className="rd-body" ref={box}>
        <ol className="rd-legs">{rows.map(r => <li key={r.id} className="rd-leg" {...at(r)}>
          <Pic className="rd-pic" src={r.img} p={pathOf(r, 'img')} alt="" loading="lazy" />
          <p className="rd-when"><R o={r} f="when" /></p><h3><R o={r} f="t" /></h3><p className="rd-d"><R o={r} f="d" /></p>
          <dl>{who.filter(([f]) => r[f] || editing).map(([f, ic, label]) => <div key={f}><dt><Icon name={ic} size={24} /><T>{label}</T></dt><dd><R o={r} f={f} /></dd></div>)}</dl>
        </li>)}</ol>
        {!editing && <><div className="rd-way" aria-hidden="true"><span className="rd-bus"><Bus /><img src={resolveMedia(content.siteSettings.logo || 'logo.svg')} alt="" /></span></div>
          <div className="rd-pics" aria-hidden="true">{rows.map((r, i) => <Pic key={r.id} src={r.img} p={pathOf(r, 'img')} alt="" loading="lazy" className={i === cur ? 'on' : ''} />)}</div></>}
      </div>
      <Add to="lists.hajj-road" label="انتقال" />
      <div className="rd-care"><Pic src={still('care')} k="care" alt="أحد أفراد الدهمة يدفع كرسيًا متحركًا لإحدى ضيفات الرحلة" loading="lazy" />
        <div className="wrap"><h3><T>معك والدك أو والدتك؟</T></h3><p><T>أخبرنا قبل أن تحجز بمن يحتاج إلى كرسي متحرك أو دواء أو حركة أهدأ. نكتب لك ما نستطيع تجهيزه داخل المشاعر، ونمشي على قدر الأبطأ.</T></p>
          <div><a className="btn btn-gold lg" target="_blank" rel="noreferrer" href={waLink('السلام عليكم، معي في الحج من يحتاج إلى كرسي متحرك أو مساعدة. ما الذي يمكنكم تجهيزه لنا؟')}><Icon name="whatsapp" size={20} /><T>أخبرنا بما تحتاجه</T></a><button type="button" className="btn lg rd-alt" onClick={() => goTo('prep')}><T>جهّز نفسك للسفر</T></button></div></div></div>
      <p className="wrap rd-note"><T>مواعيد التحرك ووسيلته ومساراته تحددها الجهات الرسمية كل موسم، ونبلغك بها فور صدورها. وترتيب بعض الأعمال يختلف باختلاف نوع النسك.</T></p>
    </Sec>
  );
}
