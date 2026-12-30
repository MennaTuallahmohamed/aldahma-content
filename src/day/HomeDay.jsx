import React, { useEffect, useRef } from 'react';
import { Slot, Blocks, Sec } from '../editable';
import { content, editing } from '../content';
import { sectionOptions } from '../content-model.js';
import { homeSections } from '../pages/Home';
import { TripsReel } from '../pages/HomeReels';
import { JourneyTimeline } from '../pages/Landing';
import ClientReviews from '../ClientReviews';
import PhotoAlbum from '../PhotoAlbum';
import AboutIntro from '../AboutIntro';
import { dayOrder } from './model.js';
import { DayHero } from './Hero';
import { DayPlanner } from './Planner';
import { DayWhy, DayHadith } from './Night';
import './day.css';
import './polish.css';

/* ==========================================================
   الصفحة الرئيسية «من النهار لليل» (اتعمدت رئيسية للموقع، 28 ديسمبر 2026)
   الواجهة (الفجر) ← من نحن ← الخدمات ← أرقام الشركة ← «صدق نرتقي به» ← محطات الرحلة
   ← الإقامة ← خطط رحلتك (المغرب) ← لماذا الدهمة والحديث (الليل).
   الخدمات والأرقام ومن نحن والفيديوهات والمحطات والإقامة بنفس أشكالها اللي الإدارة اختارتها
   (نفس المكونات ونفس تعديلات مريم)، واللمسات الجديدة كلها في polish.css وجوه .dn-home بس.
   ========================================================== */
// «عن الدهمة للسياحة»: صورة كبيرة وفقرة قصيرة والشعار. الشكل القديم فاضل في pages/Landing.jsx (AboutBrief)
const AboutHome = () => <Sec k="home-about" className="ai-sec" id="about"><div className="wrap"><AboutIntro k="a1" /></div></Sec>;
const parts = { ...homeSections, about: AboutHome, tools: DayPlanner, why: DayWhy, hadith: DayHadith };
const known = sectionOptions.map(([key]) => key);
const still = () => editing || (typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches);
const finePointer = () => typeof matchMedia !== 'undefined' && matchMedia('(hover: hover) and (pointer: fine)').matches;

// ظهور هادي مرة واحدة لكل عنصر عليه data-dn، ولصورة «من نحن» وتوقيع الشعار.
// مع «تقليل الحركة» أو في التعديل: كله ظاهر على طول.
const REVEAL = '.dn-home :is([data-dn],.ab2-pic,.ab2-sign,.impact-grid):not(.dn-in)';
function useDayReveal() {
  useEffect(() => {
    const els = [...document.querySelectorAll(REVEAL)];
    if (still() || !('IntersectionObserver' in window)) { els.forEach(el => el.classList.add('dn-in')); return; }
    const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('dn-in'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -8% 0px', threshold: .08 });
    els.forEach(el => io.observe(el));
    return () => io.disconnect();
  });
}

// ضوء دافي خفيف بيمشي مع الماوس على البلاطات والصور (الكمبيوتر بس، ومن غير «تقليل الحركة»)
const LIT = '.sv-tile,.jt-card,.rw-win,.tv-panel';
function usePointerLight(root) {
  useEffect(() => {
    const el = root.current;
    if (!el || still() || !finePointer()) return;
    let raf = 0, last = null;
    const paint = () => {
      raf = 0;
      if (!last) return;
      const t = last.target.closest?.(LIT);
      if (!t) return;
      const r = t.getBoundingClientRect();
      t.style.setProperty('--mx', (last.clientX - r.left).toFixed(0) + 'px');
      t.style.setProperty('--my', (last.clientY - r.top).toFixed(0) + 'px');
    };
    const move = e => { last = e; if (!raf) raf = requestAnimationFrame(paint); };
    el.addEventListener('pointermove', move, { passive: true });
    return () => { el.removeEventListener('pointermove', move); cancelAnimationFrame(raf); };
  }, [root]);
}

export default function HomeDay() {
  const root = useRef(null);
  useDayReveal();
  usePointerLight(root);
  const keys = dayOrder(content.home.sections, known).filter(k => parts[k]);
  // «صدق نرتقي به» ومحطات الرحلة بعد الأرقام، أو بعد البرامج لو الأرقام مخفية
  const anchor = ['facts', 'services', 'about'].find(k => keys.includes(k)) || keys[0];
  // «تجارب عملائنا» و«صور رحلاتنا» بعد الإقامة وقبل لماذا الدهمة (أو بعد آخر قسم ظاهر قبلهم)
  const voices = ['stay', 'facts', 'services', 'about'].find(k => keys.includes(k)) || keys[0];
  const real = <><ClientReviews k="home-reviews" limit={3} more={false} /><PhotoAlbum k="home-photos" /></>;
  const reels = <><TripsReel k="home-river" ambient /><JourneyTimeline /></>;
  return (
    <div ref={root} className="dn-home dahma-home calm-home wow-home">
      <DayHero />
      {keys.map(key => {
        const Part = parts[key];
        return (
          <React.Fragment key={key}>
            <Slot.Provider value={key + '@home'}><Part /></Slot.Provider>
            <Blocks place={key + '@home'} />
            {key === anchor && reels}
            {key === voices && real}
          </React.Fragment>
        );
      })}
      {!anchor && reels}
      {!voices && real}
    </div>
  );
}
