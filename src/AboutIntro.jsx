import React from 'react';
import { content } from './content';
import { T, E, Pic } from './editable';
import { Icon, Path, useInView } from './ui';
import { brand } from './data';
import { real } from './real-media';
import './about-intro.css';

/* «عن الدهمة للسياحة»: صورة حقيقية كبيرة من رحلاتنا، عنوان، فقرة قصيرة، والشعار. مفيش أرقام ولا إنجازات.
   الصورة والنصوص بتتعدل من لوحة مريم (k للصورة، والشعار من إعدادات الموقع). */
const motto = t => /[.!؟]$/.test(t.trim()) ? t : t + '.';
export default function AboutIntro({ photo = real('p4-06.jpg'), k = 'about-intro-photo', alt = 'مجموعة من ضيوف الدهمة في المسجد الحرام', caption = 'من رحلاتنا: المسجد الحرام', link = true }) {
  const [ref, seen] = useInView({ threshold: 0.2 });
  const m = content.siteSettings.motto || brand.motto;
  return (
    <div ref={ref} className={'ai' + (seen ? ' in' : '')}>
      <figure className="ai-photo">
        <Pic src={photo} k={k} alt={alt} loading="lazy" decoding="async" />
        <figcaption><T>{caption}</T></figcaption>
      </figure>
      <div className="ai-copy">
        <p className="ai-kick"><i aria-hidden="true" /><T>من نحن</T></p>
        <h2><T>عن الدهمة للسياحة</T></h2>
        <p className="ai-text"><T>ننظم رحلات الحج والعمرة والرحلات السياحية داخل مصر وخارجها، ونهتم بتفاصيل البرنامج والإقامة والتنقلات، من التخطيط وحتى العودة.</T></p>
        <p className="ai-motto"><E p="siteSettings.motto" view={motto(m)}>{m}</E></p>
        {link && <a className="ai-link" href="#/about"><T>اعرف قصتنا كاملة</T><Icon name="arrow" size={18} /></a>}
      </div>
      <Path className="ai-path" />
    </div>
  );
}
