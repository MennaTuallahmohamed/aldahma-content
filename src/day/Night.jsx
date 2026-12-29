import React from 'react';
import { T, E, Pic, Sec, Add } from '../editable';
import { content, editing } from '../content';
import { Icon, waLink } from '../ui';
import { why } from '../data';
import { real } from '../real-media';
import { pilgrimCount, syncCount } from './model.js';
import './night.css';

/* ==========================================================
   فصل الليل: «لماذا الدهمة» ثم الحديث الشريف.
   ليل دافي (#160f08)، خطوط ذهبية رفيعة، وصورة ليلية حقيقية واحدة لكل قسم. مفيش حركة غير ظهور هادي.
   ========================================================== */
const mark = (path, id) => editing ? { 'data-item': path + '#' + id } : {};
const whyIcons = ['shield', 'star', 'hotel', 'users', 'heart', 'whatsapp', 'moon', 'check'];

export function DayWhy() {
  const n = pilgrimCount(content.home.stats);
  return (
    <Sec k="home-8" className="dn-sec dn-why dn-dark">
      <div className="dn-wrap dn-why-in">
        <div className="dn-why-copy">
          <header className="dn-why-head" data-dn>
            <p className="dn-eyebrow"><T>لماذا الدهمة</T></p>
            <h2 className="dn-h2"><T>لماذا يختارنا الناس لأهم رحلة في عمرهم؟</T></h2>
            <p className="dn-lead"><T>لأن هذه الرحلة لا تحتمل التجربة. ولأننا نعرف ما تحتاجه قبل أن تسأل.</T></p>
          </header>
          <ul className="dn-why-list">
            {why.map(([t, d, id], k) => (
              <li key={id || t} {...mark('editorialWhy', id)} data-dn style={{ '--d': k % 2 }}>
                <span className="dn-why-ic"><Icon name={whyIcons[k % whyIcons.length]} size={21} /></span>
                <div>
                  <h3><E p={'editorialWhy#' + id + '.title'}>{t}</E></h3>
                  <p><E p={'editorialWhy#' + id + '.summary'} view={syncCount(d, n)}>{d}</E></p>
                </div>
              </li>
            ))}
          </ul>
          <Add to="editorialWhy" label="ميزة" />
        </div>
        <figure className="dn-why-pic" data-dn style={{ '--d': 1 }}>
          <Pic src={real('p1-04.jpg')} k="night" alt="مآذن المسجد الحرام ليلًا" loading="lazy" decoding="async" />
          <figcaption><Icon name="moon" size={15} /> <T>مآذن المسجد الحرام ليلًا</T></figcaption>
        </figure>
      </div>
    </Sec>
  );
}

export function DayHadith() {
  return (
    <Sec k="shared-1" className="dn-hadith dn-dark">
      <Pic className="dn-hadith-bg" src="images/madinah-birds.jpg" alt="" loading="lazy" decoding="async" />
      <i className="dn-hadith-shade" aria-hidden="true" />
      <div className="dn-wrap dn-hadith-in">
        <svg className="dn-crescent" viewBox="0 0 64 64" aria-hidden="true"><path d="M40 10a22 22 0 1 0 14 36A18 18 0 1 1 40 10Z" /><path className="dn-star" d="M47 16l1.6 3.6L52 21l-3.4 1.4L47 26l-1.6-3.6L42 21l3.4-1.4Z" /></svg>
        <blockquote data-dn>
          <p><E p="home.hadith">{content.home.hadith}</E></p>
          <footer><span className="dn-orn" aria-hidden="true"><i />✦<i /></span><E p="home.hadithSource">{content.home.hadithSource}</E></footer>
        </blockquote>
        <a className="dn-link" data-dn style={{ '--d': 2 }} href={waLink('السلام عليكم، أرغب في حجز رحلة عمرة.')} target="_blank" rel="noreferrer"><Icon name="whatsapp" size={18} /> <T>ابدأ رحلتك إليها</T></a>
      </div>
    </Sec>
  );
}
