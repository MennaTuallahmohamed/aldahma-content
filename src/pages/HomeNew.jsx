import React, { useEffect, useState } from 'react';
import { T, E, Pic, Sec, Add, list, at, pathOf } from '../editable';
import { content, editing, resolveMedia } from '../content';
import { Icon, waLink } from '../ui';
import { brand, img } from '../data';
import '../home2027.css';

/* ==========================================================
   الرئيسية — التحول الشامل (28 ديسمبر 2026)
   المبدأ: الصور الحقيقية هي اللي تحكي، والتصميم جميل حتى لو الحركة مقفولة.
   الواجهة فاتحة: صورة حادة كبيرة جوه القوس (من غير Blur ولا طبقة غامقة)،
   والصور بتتبدل بهدوء كل كام ثانية، وتقف لما الزائر يقرب منها.
   ========================================================== */
const still = () => editing || (typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches);

export function HeroHome() {
  const slides = list('home.slides', content.home.slides);
  const [i, setI] = useState(0);
  const [hold, setHold] = useState(false);
  useEffect(() => {
    if (still() || hold || slides.length < 2) return;
    const id = setInterval(() => { if (!document.hidden) setI(x => (x + 1) % slides.length); }, 6500);
    return () => clearInterval(id);
  }, [hold, slides.length]);
  const cur = Math.min(i, Math.max(0, slides.length - 1));
  const shot = slides[cur];
  const title = String(content.home.title || '').replace(/[،,]\s*$/, '').trim();
  return (
    <Sec k="arch-hero" fixed className="hh">
      <div className="wrap hh-in">
        <div className="hh-copy">
          <h1 className="hh-title">{editing ? <E p="home.title">{content.home.title}</E> : title}</h1>
          <p className="hh-sub"><E p="home.subtitle">{content.home.subtitle}</E></p>
          <div className="hh-cta">
            <a className="btn btn-gold lg" href={waLink('السلام عليكم، أرغب في الاستفسار عن برامج الحج والعمرة.')} target="_blank" rel="noreferrer"><Icon name="whatsapp" /> <T>احجز استشارة مجانية</T></a>
            <a className="btn btn-line lg" href="#/umrah"><T>اكتشف برامج العمرة</T> <Icon name="arrow" size={18} /></a>
          </div>
          <ul className="hh-trust">
            <li><Icon name="shield" size={18} /><span><T>شركة مرخصة برقم</T> <b><T force s="company">{brand.license}</T></b> <T>الفئة (</T><T s="company">{brand.licenseClass}</T>)</span></li>
            <li><Icon name="phone" size={18} /><span><T>الخط الساخن</T> <a href={'tel:' + brand.hotline} dir="ltr"><b>{brand.hotline}</b></a></span></li>
          </ul>
        </div>

        <div className="hh-stage" onMouseEnter={() => setHold(true)} onMouseLeave={() => setHold(false)} onFocusCapture={() => setHold(true)} onBlurCapture={() => setHold(false)}>
          <div className="hh-arch">
            <div className="hh-window">
              {slides.map((s, k) => <Pic key={s.id} {...at(s)} src={s.src} p={pathOf(s, 'src')} alt={k === cur ? s.place : ''} className={'hh-shot' + (k === cur ? ' on' : '')} loading={k ? 'lazy' : 'eager'} fetchPriority={k ? undefined : 'high'} />)}
            </div>
            {shot && <p className="hh-place" aria-live="polite"><Icon name="pin" size={16} /> <b>{shot.place}</b>{shot.line ? <span>{shot.line}</span> : null}</p>}
          </div>
          {slides.length > 1 && <div className="hh-thumbs" role="group" aria-label="صور الواجهة">
            {slides.map((s, k) => (
              <button key={s.id} type="button" aria-label={'اعرض صورة: ' + s.place} aria-pressed={k === cur} className={k === cur ? 'on' : ''} onClick={() => { setI(k); setHold(true); }}>
                <img src={resolveMedia(s.src)} alt="" loading="lazy" decoding="async" />
              </button>
            ))}
          </div>}
          {editing && <div className="hh-add"><Add to="home.slides" label="صورة رئيسية" /></div>}
        </div>
      </div>
    </Sec>
  );
}

/* ==========================================================
   اختر رحلتك: أربع رحلات، كل واحدة في نافذة قوس بصورة حقيقية،
   وتحتها اللي هيلاقيه الزائر فعلًا في صفحتها (مش كلام عام).
   الصور والنصوص قابلة للتغيير من اللوحة (Pic بمفتاح ثابت و T).
   ========================================================== */
const cats = [
  { k: 'umrah', to: '/umrah', t: 'العمرة', d: 'مكة والمدينة بإشراف كامل، من المطار حتى العودة.', has: ['صمّم رحلتك بنفسك', 'قطار الحرمين', 'المزارات وميقات الجعرانة'], go: 'برامج العمرة', src: img.kaabaNight, pos: 'center 30%' },
  { k: 'hajj', to: '/hajj', t: 'الحج', d: 'أيام المشاعر يومًا بيوم، مع مشرف لا يغادر المجموعة.', has: ['مراحل الحج', 'مخيمات منى وعرفات', 'التنقل بين المشاعر'], go: 'برامج الحج', src: img.arafatDusk, pos: '50% 80%' },
  { k: 'madinah', to: '/madinah', t: 'المدينة المنورة', d: 'أيام هادئة في رحاب المسجد النبوي والمزارات.', has: ['الروضة الشريفة', 'مسجد قباء', 'جبل أحد'], go: 'شاهد المدينة معنا', src: img.madinahDome, pos: 'center' },
  { k: 'tourism', to: '/tourism', t: 'السياحة', d: 'رحلات داخل مصر وخارجها، نرتبها على مقاس عائلتك.', has: ['داخل مصر', 'حول العالم', 'عرض سعر مكتوب'], go: 'وجهات السياحة', src: 'images/sea-real.jpg', pos: 'center 40%' },
];

export function Categories() {
  return (
    <Sec k="home-cats" className="sec hc">
      <div className="wrap">
        <div className="hc-head">
          <h2><T>اختر رحلتك</T></h2>
          <p><T>لكل رحلة صفحة واضحة: البرنامج، والإقامة، والمشرف، والانتقالات، وطريقة الحجز.</T></p>
        </div>
        <div className="hc-grid">
          {cats.map(c => (
            <a key={c.k} href={'#' + c.to} className="hc-item">
              <span className="hc-win"><Pic k={'cat-' + c.k} src={c.src} alt="" loading="lazy" style={{ objectPosition: c.pos }} /></span>
              <span className="hc-body">
                <h3><T>{c.t}</T></h3>
                <span className="hc-d"><T>{c.d}</T></span>
                <span className="hc-has">{c.has.map(h => <span key={h}><Icon name="check" size={14} /><T>{h}</T></span>)}</span>
                <span className="hc-go"><T>{c.go}</T> <Icon name="arrow" size={16} /></span>
              </span>
            </a>
          ))}
        </div>
        <p className="hc-also"><Icon name="plane" size={18} /> <T>تحتاج حجز طيران أو فندق فقط؟</T> <a href="#/services"><T>خدمات الحجز</T> <Icon name="arrow" size={14} /></a></p>
      </div>
    </Sec>
  );
}
