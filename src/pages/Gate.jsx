import React, { useEffect, useState } from 'react';
import { T, E, Pic, Sec } from '../editable';
import { content, editing } from '../content';
import { Icon, waLink } from '../ui';
import { brand, img } from '../data';
import { real } from '../real-media';
import '../gate.css';

/* ==========================================================
   واجهة الرئيسية «البوابة» (28 ديسمبر 2026)
   - أول ما الصفحة تفتح: الصورة بتظهر جوه قوس صغير في النص، والقوس بيتفتح لحد ما يملا الشاشة.
   - صور حقيقية بملء الشاشة، بتتحرك ببطء وبتتبدل بهدوء.
   - تحت: «بوابات» للعمرة والحج والمدينة ومن رحلاتنا. الوقوف على أي واحدة بيغيّر الصورة،
     والضغط بيفتح صفحتها. الخط البرتقالي فوقها بيبيّن إمتى الصورة الجاية.
   - مع «تقليل الحركة» أو في وضع التعديل: الصورة ثابتة ومفيش تبديل تلقائي.
   الصور قابلة للتغيير من اللوحة (Pic بمفتاح ثابت gate-…).
   ========================================================== */
const DUR = 7000;
const scenes = [
  { k: 'umrah', to: '/umrah', t: 'العمرة', d: 'مكة والمدينة بإشراف كامل', src: real('p1-03.jpg'), pos: '50% 58%', place: 'المسجد الحرام، مكة المكرمة', ours: true },
  { k: 'hajj', to: '/hajj', t: 'الحج', d: 'أيام المشاعر يومًا بيوم', src: img.arafatDusk, pos: '50% 72%', place: 'جبل عرفة' },
  { k: 'madinah', to: '/madinah', t: 'المدينة المنورة', d: 'المسجد النبوي والمزارات', src: real('p1-06.jpg'), pos: '50% 60%', place: 'المسجد النبوي، المدينة المنورة', ours: true },
  { k: 'memories', to: '/memories', t: 'من رحلاتنا', d: 'صور وفيديوهات حقيقية لضيوفنا', src: real('p4-12.jpg'), pos: '50% 35%', place: 'ضيوفنا في المسجد الحرام', ours: true },
];
const still = () => editing || (typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches);

export function GateHero() {
  const [i, setI] = useState(0);
  const [hold, setHold] = useState(false);
  const [moving] = useState(() => !still());
  const [hidden, setHidden] = useState(false);
  useEffect(() => {
    const v = () => setHidden(document.hidden);
    document.addEventListener('visibilitychange', v);
    return () => document.removeEventListener('visibilitychange', v);
  }, []);
  const next = () => setI(x => (x + 1) % scenes.length);
  const title = String(content.home.title || '').replace(/[،,]\s*$/, '').trim();
  const cur = scenes[i];
  return (
    <Sec k="arch-hero" fixed className={'gate' + (moving ? ' moving' : ' still') + (hold || hidden ? ' hold' : '')} style={{ '--dur': DUR + 'ms' }}>
      <div className="gate-stage" aria-hidden="true">
        {scenes.map((s, k) => (
          <Pic key={s.k} k={'gate-' + s.k} src={s.src} alt="" className={'gate-shot' + (k === i ? ' on' : '')} style={{ objectPosition: s.pos, '--dx': (k % 2 ? -1 : 1) }} loading={k ? 'lazy' : 'eager'} fetchPriority={k ? undefined : 'high'} decoding="async" />
        ))}
        <div className="gate-shade" />
      </div>

      <div className="wrap gate-in">
        <div className="gate-copy">
          <h1 className="gate-title">{editing ? <E p="home.title">{content.home.title}</E> : title}</h1>
          <p className="gate-sub"><E p="home.subtitle">{content.home.subtitle}</E></p>
          <div className="gate-cta">
            <a className="btn btn-gold lg" href={waLink('السلام عليكم، أرغب في الاستفسار عن برامج الحج والعمرة.')} target="_blank" rel="noreferrer"><Icon name="whatsapp" /> <T>احجز استشارة مجانية</T></a>
            <a className="gate-call" href={'tel:' + brand.hotline}><Icon name="phone" size={18} /> <span><T>أو اتصل بالخط الساخن</T> <b dir="ltr">{brand.hotline}</b></span></a>
          </div>
          <p className="gate-trust"><Icon name="shield" size={17} /> <span><T>شركة مرخصة برقم</T> <b><T force s="company">{brand.license}</T></b> <T>الفئة (</T><T s="company">{brand.licenseClass}</T>)</span></p>
        </div>

        <p className="gate-place" aria-live="polite" key={cur.k}><Icon name="pin" size={15} /> <span>{cur.place}</span>{cur.ours && <em><T>من رحلاتنا</T></em>}</p>

        <nav className="gate-dock" aria-label="ابدأ من هنا" onMouseLeave={() => setHold(false)} onBlurCapture={(e) => { if (!e.currentTarget.contains(e.relatedTarget)) setHold(false); }}>
          {scenes.map((s, k) => (
            <a key={s.k} href={'#' + s.to} className={'gate-tab' + (k === i ? ' on' : '')} aria-current={k === i ? 'true' : undefined}
              onMouseEnter={() => { setI(k); setHold(true); }} onFocus={() => { setI(k); setHold(true); }}>
              <span className="gate-bar">{moving && k === i ? <i key={i} onAnimationEnd={next} /> : <i />}</span>
              <span className="gate-thumb"><Pic k={'gate-' + s.k} src={s.src} alt="" loading="lazy" decoding="async" style={{ objectPosition: s.pos }} /></span>
              <span className="gate-tx"><b><T>{s.t}</T></b><small><T>{s.d}</T></small></span>
              <Icon name="arrow" size={18} />
            </a>
          ))}
        </nav>
      </div>
    </Sec>
  );
}
