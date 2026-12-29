import React, { useEffect, useRef, useState } from 'react';
import { editing, resolveMedia } from '../content';
import { T, R, Pic, Sec, Add, rowsOf, at, pathOf, useMedia } from '../editable';
import { Icon } from '../ui';
import { calm } from '../pages/Wow';
import { real, scene } from '../real-media';
import { still } from './film-data';
import { haramainRows } from './journey-data';
import { filmZone, goTo } from './util';
import './haramain.css';

/* قطار الحرمين: القطار بيعدّي قدام الزائر مع السكرول. أول مشهد على الرصيف، وبعده كل شباك فيه لحظة من رحلات الدهمة، وآخره الوصول.
   الطريق من شباك القطار فيديو حقيقي من نفس الرحلة. القطار جزء من البرامج اللي تشمله، ومش بيتباع لوحده. */
const words = {
  umrah: { d: 'من مكة إلى المدينة مع مجموعتك، والتذاكر والحقائب على مشرفك.', end: 'تصل وقد هدأ كل شيء', endD: 'ومن المحطة إلى فندقك في المدينة، مع المجموعة نفسها.', cta: 'احجز عمرتك' },
  hajj: { d: 'بين مكة والمدينة قبل المناسك أو بعدها، بحسب برنامجك. والتذاكر والحقائب على مشرفك.', end: 'ثم المدينة، بعد رحلة العمر', endD: 'تزور المسجد النبوي وقد أديت حجك، أو تبدأ به قبل المناسك.', cta: 'احجز حجك' },
};
const VIEW = scene('train-window'), look = { [scene('train-hall')]: '50% 78%', [scene('train-platform')]: '50% 84%', [scene('train-seats')]: '50% 16%' };
function Pane({ r, near }) {
  const m = useMedia(r.img, { p: pathOf(r, 'img') }), film = near && !calm() && r.img === VIEW && !m.changed;
  return <span className="hr-pane">{m.src && !m.hidden && <img src={m.src} alt="" loading="lazy" decoding="async" style={{ objectPosition: m.pos || (!m.changed && look[r.img]) || undefined }} {...m.attrs} />}{film && <video src={resolveMedia(real('film/desert.mp4'))} poster={resolveMedia(still('desert'))} muted loop playsInline preload="metadata" tabIndex={-1} aria-hidden="true" />}</span>;
}
export function Haramain({ kind }) {
  const w = words[kind], rows = rowsOf(kind + '-haramain', haramainRows[kind], 1), flat = calm(), root = useRef(null), [near, setNear] = useState(false);
  useEffect(() => {
    if (flat) return;
    const el = root.current, track = el.querySelector('.hr-track'), rail = el.querySelector('.hr-rail'), mark = el.querySelector('.hr-line b'), fill = el.querySelector('.hr-line i'), panes = [...el.querySelectorAll('.hr-pane')], vid = () => el.querySelector('video'), zone = 'haramain';
    let W = 0, H = 0, far = 0, at0 = [], P = -1, goal = 0, raf = 0, on = false;
    const size = () => { W = el.clientWidth; H = innerHeight; far = track.scrollWidth - W; el.style.height = Math.round(H + far * (W < 900 ? 1.05 : .72)) + 'px'; const o = track.getBoundingClientRect(); at0 = panes.map(p => { const b = p.getBoundingClientRect(); return b.left - o.left + b.width / 2; }); P = -1; read(); kick(); };
    const paint = () => {
      const x = P * far; track.style.transform = `translate3d(${x.toFixed(1)}px,0,0)`; rail.style.backgroundPositionX = x.toFixed(1) + 'px'; mark.style.right = fill.style.width = (P * 100).toFixed(2) + '%';
      // جوه الشباك المنظر بيتأخر عن القطار، فبيبان فيه عمق
      const left = track.getBoundingClientRect().left; panes.forEach((p, i) => { const c = (left + at0[i] - W / 2) / W; if (Math.abs(c) < 1.1) p.firstElementChild?.style.setProperty('--x', (c * -9).toFixed(2) + '%'); });
    };
    const tick = () => { raf = 0; if (!on || !W) return; const d = goal - P; P = P < 0 || Math.abs(d) < .0004 || Math.abs(d) > .5 ? goal : P + d * .14; paint(); if (P !== goal) kick(); }, kick = () => { if (!raf) raf = requestAnimationFrame(tick); };
    const read = () => { const top = -el.getBoundingClientRect().top, len = el.offsetHeight - H; goal = Math.min(1, Math.max(0, top / Math.max(1, len))); filmZone(zone, top > -70 && top < len + H - 70); if (on) kick(); };
    const io = new IntersectionObserver(([e]) => { on = e.isIntersecting; const v = vid(); if (on) { read(); kick(); v?.play().catch(() => {}); } else v?.pause(); }), pre = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setNear(true); pre.disconnect(); } }, { rootMargin: '80% 0px' });
    size(); io.observe(el); pre.observe(el); addEventListener('scroll', read, { passive: true }); addEventListener('resize', size);
    return () => { io.disconnect(); pre.disconnect(); cancelAnimationFrame(raf); removeEventListener('scroll', read); removeEventListener('resize', size); filmZone(zone, false); };
  }, [flat, rows.length]);
  useEffect(() => { if (near) root.current?.querySelector('video')?.play().catch(() => {}); }, [near]);
  return (
    <Sec k={kind + '-haramain'} className={'hr' + (flat ? ' hr-flat' : '')} id="train" tabIndex={-1}>
      <div className="hr-run" ref={root}><div className="hr-stage">
        <div className="hr-track">
          <div className="hr-open"><img className="hr-bg" src={resolveMedia(still('train'))} alt="قطار الحرمين على الرصيف، من رحلات الدهمة" loading="lazy" decoding="async" /><h2><T>قطار الحرمين</T></h2><img className="hr-bg" src={resolveMedia(still('train').replace('.webp', '-cut.webp'))} alt="" loading="lazy" decoding="async" /><p><T s={kind + '-hr-d'}>{w.d}</T></p></div>
          <ul className="hr-cars">{rows.map(r => <li key={r.id} {...at(r)}>{editing ? <Pic className="hr-edit" src={r.img} p={pathOf(r, 'img')} alt="" /> : <Pane r={r} near={near} />}<h3><R o={r} f="t" /></h3><p><R o={r} f="d" /></p></li>)}</ul>
          <div className="hr-end"><Pic className="hr-bg" src={still('madinah')} k="end" alt="" loading="lazy" /><div><h3><T s={kind + '-hr-e'}>{w.end}</T></h3><p><T s={kind + '-hr-ed'}>{w.endD}</T></p><div className="hr-go"><button type="button" className="btn btn-gold lg" onClick={() => goTo('start')}><T s={kind + '-hr-c'}>{w.cta}</T></button><a className="btn lg hr-alt" href="#/madinah"><T>شاهد المدينة معنا</T></a></div></div></div>
        </div>
        {!flat && <><div className="hr-rail" aria-hidden="true" /><div className="hr-line" aria-hidden="true"><span><T>مكة المكرمة</T></span><u><i /><b><Icon name="train" size={22} /></b></u><span><T>المدينة المنورة</T></span></div></>}
      </div></div>
      <Add to={'lists.' + kind + '-haramain'} label="شباك" />
      <p className="hr-note wrap"><T>القطار جزء من البرامج التي تشمله، ولا نبيعه كتذكرة منفصلة. واتجاه الرحلة حسب برنامجك.</T></p>
    </Sec>
  );
}
