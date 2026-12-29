import React, { useEffect, useRef, useState } from 'react';
import { content, editing, resolveMedia } from '../content';
import { T, R, Pic, Sec, Add, rowsOf, at, pathOf, useMedia } from '../editable';
import { Icon } from '../ui';
import { calm } from '../pages/Wow';
import { real } from '../real-media';
import { still } from './film-data';
import { hajjDays, hajjEnds, hajjPic as pic } from './journey-data';
import { filmZone, goTo } from './util';
import './hajj-days.css';

/* الحج يومًا بيوم: كل نسك مربوط بوقت، فالشمس (أو الهلال) هي اللي بتفتح المشهد اللي بعده.
   الخط اللي تحت ترتيبه جغرافي: مكة غربًا وعرفات شرقًا، ولافتة الدهمة بتروح وترجع عليه زي الرحلة بالظبط.
   النصوص من قائمة hajj-journey في اللوحة، ولازم فريق الإرشاد يراجعها قبل النشر. */
/* المكان والوقت من كلام المرحلة نفسها، فلو مريم عدّلت القائمة أو رتبتها كل حاجة تفضل صح */
export const spotOf = r => /جمر/.test(r.t) ? 'jamarat' : /مزدلفة/.test(r.t) ? 'muzdalifah' : /عرفة|عرفات/.test(r.t) ? 'arafat' : /طواف|مكة/.test(r.t) ? 'makkah' : 'mina';
const byPlace = { makkah: pic('kaaba'), mina: pic('mina'), arafat: still('arafat'), muzdalifah: pic('muzdalifah'), jamarat: pic('jamarat') };
const line = [['makkah', 'مكة المكرمة', 0], ['jamarat', 'الجمرات', .3], ['mina', 'منى', .46], ['muzdalifah', 'مزدلفة', .74], ['arafat', 'عرفات', 1]], posOf = k => line.find(x => x[0] === k)?.[2] ?? 0;
// [ارتفاع النهار من الشروق يمينًا للغروب شمالًا، ليل؟]
const skyOf = r => /تروية/.test(r.t) ? [.4, 0] : /عرفة|عرفات/.test(r.t) ? [.84, 0] : /مزدلفة/.test(r.t) ? [.76, 1] : /ليلة|مبيت|تشريق/.test(r.when + r.t) ? [.5, 1] : /وداع/.test(r.t) ? [.66, 1] : /إفاضة/.test(r.t) ? [.62, 0] : [.5, 0];
// مركز الاهتمام لكل صورة: [عرض، ارتفاع، عرض الموبايل]
const focus = { [pic('mina-day')]: [.6, .5, .74], [pic('mina')]: [.5, .55, .5], [still('arafat')]: [.5, .7, .5], [pic('muzdalifah')]: [.5, .66, .42], [pic('jamarat')]: [.36, .5, .36], [pic('kaaba')]: [.5, .4, .5], [pic('mina-wide')]: [.55, .62, .82], [real('walk/arch.webp')]: [.5, .5, .69], [still('ihram')]: [.5, .5, .5], [real('p4-06.jpg')]: [.5, .55, .62] };
// صور ناسها أو كعبتها في مكان الكلام: بتتصغّر وتسيب جنبها (أو تحتها في الموبايل) مساحة للنص. [كمبيوتر، موبايل]
const room = { [still('ihram')]: [.8, 1], [real('p4-06.jpg')]: [.82, .74], [pic('kaaba')]: [.84, .6], [pic('jamarat')]: [.9, .66] };
const ours = new Set([still('ihram'), real('p4-06.jpg'), real('walk/arch.webp')]);
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), mix = (a, b, t) => a + (b - a) * t, step = (a, b, v) => { const t = clamp((v - a) / (b - a)); return t * t * (3 - 2 * t); };
const HOLD = .56, UNIT = .84;

function Shot({ src, p, i, put }) { const m = useMedia(src, { p }); useEffect(() => { put(i, m.hidden ? '' : m.src, m.changed ? '' : src); }, [m.src, m.changed, m.hidden]); return null; }

export { hajjDays, hajjEnds };
export function HajjDays({ rows, ends, proof, buttons }) {
  const [open, end] = ends, all = [open, ...rows, end], flat = calm(), root = useRef(null), stage = useRef(null), api = useRef(null), shots = useRef([]), [now, setNow] = useState(0), [near, setNear] = useState(false);
  const logo = content.siteSettings.logo || 'logo.svg', spots = all.map((r, i) => i && i < all.length - 1 ? spotOf(r) : 'makkah'), src = r => r.img || (r.k ? '' : byPlace[spotOf(r)]);
  const put = (i, url, key) => { if (!url) return void (shots.current[i] = null); const im = new Image(); im.decoding = 'async'; im.src = url; shots.current[i] = { im, f: focus[key] || [.5, .5, .5], room: room[key] || [1, 1] }; im.onload = () => { im.ok = true; api.current?.kick(); }; };

  useEffect(() => {
    if (flat) return;
    const st = stage.current, cv = st.querySelector('.hjd-cv'), x = cv.getContext('2d', { alpha: false }), small = matchMedia('(max-width:899px)').matches, N = all.length, END = N - 1;
    const texts = [...st.querySelectorAll('.hjd-text')], flag = st.querySelector('.hjd-flag'), done = st.querySelector('.hjd-line>i'), sky = all.map((r, i) => i && i < N - 1 ? skyOf(r) : [i ? .5 : small ? .16 : .02, i ? 1 : 0]);
    let W = 0, H = 0, K = 1, P = -1, goal = 0, raf = 0, on = false, dead = false, said = -1, tilt = 0, where = -1;
    const size = () => { W = st.clientWidth; H = st.clientHeight; if (!W || !H) return; K = Math.min(devicePixelRatio || 1, 1.5); cv.width = Math.round(W * K); cv.height = Math.round(H * K); P = -1; kick(); };
    const sun = u => [mix(.9, .1, u) * W, H * (small ? .17 : .2) + Math.pow(2 * u - 1, 2) * H * (small ? .1 : .17)];
    const shot = (i, z) => {
      const s = shots.current[i]; if (!s?.im.ok) return false; const im = s.im, iw = im.naturalWidth, ih = im.naturalHeight, rm = s.room[small ? 1 : 0], c = Math.max(W * (small ? 1 : rm) / iw, H * (small ? rm : 1) / ih) * z, w = iw * c, h = ih * c, fx = small ? s.f[2] : s.f[0];
      const side = w < W, under = h < H; if (side || under) { x.fillStyle = '#120c06'; x.fillRect(0, 0, W, H); }
      x.drawImage(im, side ? 0 : clamp(W / 2 - fx * w - (rm < 1 && !small ? w * .06 : 0), W - w, 0), under ? 0 : clamp(H / 2 - s.f[1] * h, H - h, 0), w, h);
      if (side || under) { const g = side ? x.createLinearGradient(w * .74, 0, w, 0) : x.createLinearGradient(0, h * .72, 0, h); g.addColorStop(0, 'rgba(18,12,6,0)'); g.addColorStop(1, '#120c06'); x.fillStyle = g; if (side) x.fillRect(w * .74, 0, W, H); else x.fillRect(0, h * .72, W, H); }
      return true;
    };
    const lamp = (i, a) => {
      if (a <= 0) return; const [u, night] = sky[i], [cx, cy] = sun(u), r = small ? 17 : 24; x.save(); x.globalAlpha = a;
      x.strokeStyle = 'rgba(255,255,255,.34)'; x.lineWidth = 1.5; x.setLineDash([2, 9]); x.lineCap = 'round'; x.beginPath(); for (let k = 0; k <= 40; k++) x.lineTo(...sun(k / 40)); x.stroke(); x.setLineDash([]);
      const g = x.createRadialGradient(cx, cy, r * .4, cx, cy, r * 4.6); g.addColorStop(0, night ? 'rgba(255,240,214,.5)' : u > .8 ? 'rgba(255,150,50,.75)' : 'rgba(255,214,130,.8)'); g.addColorStop(1, 'rgba(255,190,90,0)'); x.fillStyle = g; x.beginPath(); x.arc(cx, cy, r * 4.6, 0, 7); x.fill();
      if (night) { x.fillStyle = '#fff4dd'; x.beginPath(); x.arc(cx, cy, r, .62 * Math.PI, 1.72 * Math.PI, true); x.arc(cx - r * .44, cy - r * .2, r * .84, 1.62 * Math.PI, .74 * Math.PI); x.fill(); }
      else { x.fillStyle = u > .8 ? '#ff9d3a' : '#ffe3a6'; x.beginPath(); x.arc(cx, cy, r, 0, 7); x.fill(); }
      x.restore();
    };
    const paint = p => {
      const i = Math.min(N - 1, Math.floor(p)), t = p - i, e = i < N - 1 ? clamp((t - HOLD) / (1 - HOLD)) : 0, z = q => 1.02 + .07 * clamp(q); x.setTransform(K, 0, 0, K, 0, 0); if (!shot(i, z((t + .44) / 1.44))) { x.fillStyle = '#120c06'; x.fillRect(0, 0, W, H); }
      if (e > 0) { // الشمس بتكبر لحد ما تبقى هي المشهد الجاي
        const [cx, cy] = sun(sky[i][0]), far = Math.hypot(Math.max(cx, W - cx), Math.max(cy, H - cy)), r = mix(small ? 17 : 24, far + 60, Math.pow(e, 1.9));
        const g = x.createRadialGradient(cx, cy, r * .82, cx, cy, r + 90); g.addColorStop(0, 'rgba(255,205,120,0)'); g.addColorStop(.55, `rgba(255,190,96,${.85 * (1 - step(.7, 1, e))})`); g.addColorStop(1, 'rgba(255,170,70,0)'); x.fillStyle = g; x.fillRect(0, 0, W, H);
        x.save(); x.beginPath(); x.arc(cx, cy, r, 0, 7); x.clip(); if (!shot(i + 1, z(0) + .3 * (1 - step(0, 1, e)) + .02)) { x.fillStyle = '#120c06'; x.fillRect(0, 0, W, H); } x.fillStyle = `rgba(255,214,140,${.9 * (1 - step(0, .45, e))})`; x.fillRect(0, 0, W, H); x.restore();
      }
      if (i > 0 && i < N - 1) lamp(i, step(.0, .16, t) * (1 - step(.02, .16, e))); else if (i === 0) lamp(0, 1 - step(.02, .16, e));
      const m = e < .5 ? i : i + 1, show = e > .16 && e < .78 ? -1 : m; if (show !== said) { said = show; texts.forEach((el, n) => { el.classList.toggle('on', n === show); el.inert = n !== show; }); } if (m !== where) { where = m; setNow(m); }
      const q = mix(posOf(spots[i]), posOf(spots[Math.min(N - 1, i + 1)]), step(.1, .95, e)) * 100; flag.style.left = q + '%'; done.style.transform = `scaleX(${q / 100})`;
      tilt += (clamp((goal - P) * (posOf(spots[Math.min(N - 1, i + 1)]) >= posOf(spots[i]) ? -46 : 46), -15, 15) - tilt) * .12; flag.firstChild.style.transform = `rotate(${tilt.toFixed(2)}deg)`;
    };
    const tick = () => { raf = 0; if (!on || !W) return; const d = goal - P; P = P < 0 || Math.abs(d) < .0008 || Math.abs(d) > 2.2 ? goal : P + d * .13; paint(P); if (P !== goal || Math.abs(tilt) > .3) kick(); }, kick = () => { if (!raf && !dead) raf = requestAnimationFrame(tick); };
    const read = () => { const top = -root.current.getBoundingClientRect().top; goal = clamp(top / H / UNIT, 0, END); filmZone('days', top > -70 && top < END * UNIT * H + H * .4); if (on) kick(); };
    api.current = { kick, to: k => { const n = spots.findIndex((s, i) => i && s === k); if (n > 0) scrollTo({ top: root.current.getBoundingClientRect().top + scrollY + (n + .24) * UNIT * H, behavior: Math.abs(n - goal) > 2.4 ? 'instant' : 'smooth' }); } };
    const io = new IntersectionObserver(([e]) => { on = e.isIntersecting; if (on) { read(); kick(); } }), pre = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setNear(true); pre.disconnect(); } }, { rootMargin: '90% 0px' });
    io.observe(root.current); pre.observe(root.current); size(); read(); addEventListener('scroll', read, { passive: true }); addEventListener('resize', size);
    return () => { dead = true; io.disconnect(); pre.disconnect(); cancelAnimationFrame(raf); removeEventListener('scroll', read); removeEventListener('resize', size); filmZone('days', false); };
  }, [flat, rows.length]);

  const Word = ({ r, i }) => i && i < all.length - 1 ? <>
    <p className="hjd-when">{r.n && <b aria-hidden="true"><R o={r} f="n" /></b>}<span>{editing ? <R o={r} f="when" /> : r.n && r.when?.startsWith(r.n + ' ') ? r.when.slice(r.n.length + 1) : r.when}</span></p><h3><R o={r} f="t" /></h3><p className="hjd-d"><R o={r} f="d" /></p>
    {(r.us || editing) && <p className="hjd-us"><b><T>مع الدهمة</T></b><R o={r} f="us" /></p>}</>
    : <><h2><R o={r} f="t" /></h2><p className="hjd-d"><R o={r} f="d" /></p>{!i ? proof : buttons}</>;
  const path = r => pathOf(r, 'img');
  if (flat) return <Sec k="hajj-days-live" className="hjd hjd-flat" id="days" tabIndex={-1}><span id="mashaer" tabIndex={-1} />{all.map((r, i) => <article key={i + r.id} {...at(r)}><Pic src={src(r)} p={path(r)} alt="" loading="lazy" /><div className="wrap"><Word r={r} i={i} /></div></article>)}<Add to="lists.hajj-journey" label="مرحلة" /></Sec>;
  return (
    <Sec k="hajj-days-live" className="hjd" id="days" tabIndex={-1}>
      <span id="mashaer" className="hjd-anchor" tabIndex={-1} />
      <div className="hjd-run" ref={root} style={{ '--run': (all.length - 1) * UNIT + 1 }}><div className="hjd-stage" ref={stage}>
        <canvas className="hjd-cv" aria-hidden="true" /><div className="hjd-shade" aria-hidden="true" />
        {all.map((r, i) => <div key={i + r.id} className={'hjd-text' + (i ? '' : ' on')} inert={i ? true : undefined}><div className="wrap">{ours.has(r.img) && <p className="hjd-ours"><Icon name="image" size={18} /><T>من رحلات الدهمة</T></p>}<Word r={r} i={i} /></div></div>)}
        <nav className="hjd-way" aria-label="المشاعر على خط الرحلة"><div className="wrap"><div className="hjd-line"><i /><span className="hjd-flag" aria-hidden="true"><span><img src={resolveMedia(logo)} alt="" /></span></span>
          <ol>{line.map(([k, t, p]) => <li key={k} style={{ left: p * 100 + '%' }}><button type="button" className={spots[now] === k ? 'on' : ''} onClick={() => api.current?.to(k)}><T>{t}</T></button></li>)}</ol></div>
          <button type="button" className="hjd-book" onClick={() => goTo('start')}><T>احجز حجك</T></button></div></nav>
      </div></div>
      {near && all.map((r, i) => src(r) && <Shot key={i + r.id} i={i} src={src(r)} p={r.img ? path(r) : undefined} put={put} />)}
      <p className="wrap hjd-note"><T>ترتيب بعض الأعمال يختلف باختلاف نوع النسك، ومواعيد التحرك ومساراته تحددها الجهات الرسمية كل موسم. مرشد الدهمة يوضح لك ترتيبك.</T></p>
    </Sec>
  );
}

/* صور المشاعر العامة من Wikimedia Commons برخص تسمح بالاستخدام التجاري بشرط ذكر المصوّر */
const cc = (name, by, title, page, v) => ({ name, by, title, page: 'https://commons.wikimedia.org/wiki/File:' + page, lic: 'CC BY-SA ' + v, licUrl: 'https://creativecommons.org/licenses/by-sa/' + v });
const AJ = '_-_Flickr_-_Al_Jazeera_English';
const credits = [
  cc('منى نهارًا', 'Omar Chatriwala of Al Jazeera English', 'Arriving in Mina quickly, mid-morning on Wednesday', 'Arriving_in_Mina_quickly,_mid-morning_on_Wednesday' + AJ + '.jpg', '2.0'),
  cc('خيام منى', 'Arisdp', "Mina's tents", 'Mina%27s_tents.JPG', '3.0'), cc('منى ليلًا', 'Fadi El Binni of Al Jazeera English', 'The Hajj kicks into full gear', 'The_Hajj_kicks_into_full_gear' + AJ + '_(6).jpg', '2.0'),
  cc('مزدلفة', 'Arisdp', 'Fajr in Muzdalifah', 'Fajr_in_Muzdalifah.jpg', '4.0'), cc('الجمرات', 'Fadi El Binni of Al Jazeera English', 'While tossing their pebbles, pilgrims recall a story of the Prophet Abraham', 'While_tossing_their_pebbles,_pilgrims_recall_a_story_of_the_Prophet_Abraham.' + AJ + '.jpg', '2.0'),
  cc('الكعبة في الحج', 'Adli Wahid، وتعديل Basile Morin', 'The Kaaba during Hajj - edited', 'The_Kaaba_during_Hajj_-_edited.jpg', '4.0'),
];
export const HajjCredits = () => <details className="tv-credits wrap"><summary><T>مصادر صور المشاعر</T></summary><ul>{credits.map(c => <li key={c.page}><b>{c.name}</b> <a href={c.page} target="_blank" rel="noreferrer" dir="ltr">{c.title}</a> <T>تصوير</T> <bdi>{c.by}</bdi>، <a href={c.licUrl} target="_blank" rel="noreferrer" dir="ltr">{c.lic}</a></li>)}</ul><p><T>قُصّت الصور وصُغّرت لتناسب الصفحة، وهي مشاهد عامة من موسم الحج وليست من رحلات الدهمة.</T></p></details>;
