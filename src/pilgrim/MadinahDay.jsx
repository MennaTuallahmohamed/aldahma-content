import React, { useEffect, useRef, useState } from 'react';
import { content, resolveMedia } from '../content';
import { T, R, Pic, Sec, Add, rowsOf, at, pathOf, useMedia } from '../editable';
import { Icon } from '../ui';
import { calm } from '../pages/Wow';
import { real } from '../real-media';
import { isOurs, still } from './film-data';
import { madinahDay } from './journey-data';
import { filmZone, goTo } from './util';

/* يوم في المدينة: مظلات المسجد النبوي هي اللي بتنقل المشهد. قماشها بيتقفل على المكان، ويتفتح على اللي بعده.
   المشاهد من قائمة madinah-day في اللوحة. */
// مركز الاهتمام: [عرض، ارتفاع، عرض الموبايل، ارتفاع الموبايل]
const focus = { [still('umbrella')]: [.5, .34, .4, .4], [real('p3-02.jpg')]: [.55, .5, .72, .5], [still('nabawi')]: [.5, .5, .5, .5], [still('visit')]: [.56, .4, .6, .4], [still('guide')]: [.55, .4, .62, .4], [still('madinah')]: [.5, .8, .56, .8], 'images/madinah-sign.jpg': [.5, .42, .6, .3] };
const side = { 'images/madinah-sign.jpg': [.56, .72] }; // صورة طولية: جنب الكلام على الكمبيوتر، وفوقه على الموبايل
const ARCHES = still('nabawi'), HOLD = .56, UNIT = .84, RIBS = 14;
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), mix = (a, b, t) => a + (b - a) * t, step = (a, b, v) => { const t = clamp((v - a) / (b - a)); return t * t * (3 - 2 * t); };
function Shot({ r, i, put }) { const m = useMedia(r.img, { p: pathOf(r, 'img') }); useEffect(() => { put(i, m.hidden ? '' : m.src, m.changed ? '' : r.img); }, [m.src, m.changed, m.hidden]); return null; }

export function MadinahDay({ buttons }) {
  const rows = rowsOf('madinah-day', madinahDay, 2), flat = calm(), root = useRef(null), stage = useRef(null), api = useRef(null), shots = useRef([]), [now, setNow] = useState(0), [near, setNear] = useState(false);
  const stops = rows.map((r, i) => [r, i]).filter(([r]) => r.tab), logo = content.siteSettings.logo || 'logo.svg';
  const put = (i, url, key) => { if (!url) return void (shots.current[i] = null); const im = new Image(); im.decoding = 'async'; im.src = url; shots.current[i] = { im, key, f: focus[key] || [.5, .5, .5, .5], side: side[key] || [1, 1] }; im.onload = () => { im.ok = true; api.current?.kick(); }; };
  useEffect(() => {
    if (flat) return;
    const st = stage.current, cv = st.querySelector('.hjd-cv'), x = cv.getContext('2d', { alpha: false }), vid = st.querySelector('video'), small = matchMedia('(max-width:899px)').matches, N = rows.length, END = N - 1, texts = [...st.querySelectorAll('.hjd-text')], flag = st.querySelector('.hjd-flag'), done = st.querySelector('.hjd-line>i');
    let W = 0, H = 0, K = 1, P = -1, goal = 0, raf = 0, on = false, dead = false, said = -1, where = -1, tilt = 0, cloth = null;
    const size = () => { W = st.clientWidth; H = st.clientHeight; if (!W || !H) return; K = Math.min(devicePixelRatio || 1, 1.5); cv.width = Math.round(W * K); cv.height = Math.round(H * K); cloth = null; P = -1; kick(); };
    // قماش المظلة: شقق فاتحة وغامقة بين الأعواد، وحلية دهبية
    const canopy = () => {
      if (cloth) return cloth; const c = cloth = document.createElement('canvas'), R = Math.ceil(Math.hypot(W, H) * .56), g = c.getContext('2d'); c.width = c.height = R * 2; g.translate(R, R); const a = Math.PI * 2 / RIBS;
      for (let i = 0; i < RIBS; i++) {
        g.save(); g.rotate(i * a); g.beginPath(); g.moveTo(0, 0); g.arc(0, 0, R * 1.42, -a / 2, a / 2); g.closePath(); const l = g.createLinearGradient(0, -R * Math.sin(a / 2), 0, R * Math.sin(a / 2)); l.addColorStop(0, '#c4a77e'); l.addColorStop(.34, '#ecdcc0'); l.addColorStop(.62, '#f7ecd9'); l.addColorStop(1, '#cfb48b'); g.fillStyle = l; g.fill();
        g.rotate(a / 2); g.strokeStyle = '#8d6d42'; g.lineWidth = 3; g.beginPath(); g.moveTo(0, 0); g.lineTo(R * 1.42, 0); g.stroke(); g.restore();
        for (const [d, w, col] of [[.3, 5, '#b98a3c'], [.335, 2, '#b98a3c'], [.62, 5, '#b98a3c'], [.655, 2, '#b98a3c']]) { g.save(); g.rotate(i * a); g.strokeStyle = col; g.lineWidth = w; g.beginPath(); g.moveTo(R * d * Math.cos(a / 2), -R * d * Math.sin(a / 2)); g.quadraticCurveTo(R * d * .86, 0, R * d * Math.cos(a / 2), R * d * Math.sin(a / 2)); g.stroke(); g.restore(); }
      }
      const s = g.createRadialGradient(0, 0, 0, 0, 0, R); s.addColorStop(0, 'rgba(60,38,12,.42)'); s.addColorStop(.12, 'rgba(60,38,12,.1)'); s.addColorStop(.6, 'rgba(60,38,12,.06)'); s.addColorStop(1, 'rgba(60,38,12,.5)'); g.fillStyle = s; g.fillRect(-R, -R, R * 2, R * 2); return c;
    };
    const shot = (i, z) => {
      const s = shots.current[i]; if (!s?.im.ok) { x.fillStyle = '#120c06'; x.fillRect(0, 0, W, H); return; } const play = s.key === ARCHES && vid && vid.readyState >= 2, im = play ? vid : s.im, iw = im.videoWidth || im.naturalWidth, ih = im.videoHeight || im.naturalHeight, q = s.side[small ? 1 : 0], bw = small ? W : W * q, bh = small ? H * q : H, c = Math.max(bw / iw, bh / ih) * z, w = iw * c, h = ih * c;
      if (q < 1) { x.fillStyle = '#120c06'; x.fillRect(0, 0, W, H); } x.save(); if (q < 1) { x.beginPath(); x.rect(0, 0, bw, bh); x.clip(); }
      x.drawImage(im, clamp(bw / 2 - s.f[small ? 2 : 0] * w, bw - w, 0), clamp(bh / 2 - s.f[small ? 3 : 1] * h, bh - h, 0), w, h); x.restore();
      if (q < 1) { const g = small ? x.createLinearGradient(0, bh * .7, 0, bh) : x.createLinearGradient(bw * .72, 0, bw, 0); g.addColorStop(0, 'rgba(18,12,6,0)'); g.addColorStop(1, '#120c06'); x.fillStyle = g; if (small) x.fillRect(0, bh * .7, W, H); else x.fillRect(bw * .72, 0, W, H); }
    };
    const paint = p => {
      const i = Math.min(N - 1, Math.floor(p)), t = p - i, e = i < N - 1 ? clamp((t - HOLD) / (1 - HOLD)) : 0, z = q => 1.02 + .06 * clamp(q); x.setTransform(K, 0, 0, K, 0, 0); shot(e < .5 ? i : i + 1, e < .5 ? z((t + .44) / 1.44) : z(0) + .12 * (1 - step(.5, 1, e)));
      if (e > 0 && e < 1) { // قماش المظلة بيقفل من الأطراف للنص، وبعدين يفتح
        const cx = W / 2, cy = H * .46, far = Math.hypot(W, H) * .62, k = e < .5 ? 1 - step(0, .46, e) : step(.54, 1, e), r = far * k, a = Math.PI * 2 / RIBS, c = canopy(), s = 1 + .34 * k;
        x.save(); x.beginPath(); x.rect(0, 0, W, H); if (r > 1) { for (let n = 0; n <= RIBS; n++) { const th = (n + .5) * a, px = cx + r * 1.06 * Math.cos(th), py = cy + r * 1.06 * Math.sin(th); if (!n) x.moveTo(px, py); else x.quadraticCurveTo(cx + r * .8 * Math.cos(th - a / 2), cy + r * .8 * Math.sin(th - a / 2), px, py); } x.closePath(); }
        x.clip('evenodd'); x.drawImage(c, cx - c.width / 2 * s, cy - c.height / 2 * s, c.width * s, c.height * s); x.restore();
        if (r > 1) { x.beginPath(); for (let n = 0; n <= RIBS; n++) { const th = (n + .5) * a, px = cx + r * 1.06 * Math.cos(th), py = cy + r * 1.06 * Math.sin(th); if (!n) x.moveTo(px, py); else x.quadraticCurveTo(cx + r * .8 * Math.cos(th - a / 2), cy + r * .8 * Math.sin(th - a / 2), px, py); } x.strokeStyle = 'rgba(30,18,4,.34)'; x.lineWidth = 26; x.stroke(); x.strokeStyle = '#b98a3c'; x.lineWidth = 9; x.stroke(); x.strokeStyle = '#fff4dd'; x.lineWidth = 3; x.stroke(); }
      }
      const m = e < .5 ? i : i + 1, show = e > .1 && e < .84 ? -1 : m; if (show !== said) { said = show; texts.forEach((el, n) => { el.classList.toggle('on', n === show); el.inert = n !== show; }); st.classList.toggle('mute', show < 0); } if (m !== where) { where = m; setNow(m); }
      const q = clamp(p / END) * 100; flag.style.left = 100 - q + '%'; done.style.transform = `scaleX(${q / 100})`; tilt += (clamp((goal - P) * 46, -15, 15) - tilt) * .12; flag.firstChild.style.transform = `rotate(${(-tilt).toFixed(2)}deg)`;
      if (vid) { const want = on && [i, i + 1].some(n => shots.current[n]?.key === ARCHES && Math.abs(p - n) < .7); if (want && vid.paused) vid.play().catch(() => {}); else if (!want && !vid.paused) vid.pause(); }
    };
    const tick = () => { raf = 0; if (!on || !W) return; const d = goal - P; P = P < 0 || Math.abs(d) < .0008 || Math.abs(d) > 2.2 ? goal : P + d * .13; paint(P); if (P !== goal || Math.abs(tilt) > .3 || vid && !vid.paused) kick(); }, kick = () => { if (!raf && !dead) raf = requestAnimationFrame(tick); };
    const read = () => { const top = -root.current.getBoundingClientRect().top; goal = clamp(top / H / UNIT, 0, END); filmZone('madinah', top > -70 && top < END * UNIT * H + H * .4); if (on) kick(); };
    api.current = { kick, to: n => scrollTo({ top: root.current.getBoundingClientRect().top + scrollY + (n + .2) * UNIT * H, behavior: Math.abs(n - goal) > 2.4 ? 'instant' : 'smooth' }) };
    const io = new IntersectionObserver(([e]) => { on = e.isIntersecting; if (on) { read(); kick(); } else vid?.pause(); }), pre = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setNear(true); pre.disconnect(); } }, { rootMargin: '90% 0px' });
    io.observe(root.current); pre.observe(root.current); size(); read(); addEventListener('scroll', read, { passive: true }); addEventListener('resize', size); vid?.addEventListener('loadeddata', kick);
    return () => { dead = true; io.disconnect(); pre.disconnect(); cancelAnimationFrame(raf); removeEventListener('scroll', read); removeEventListener('resize', size); filmZone('madinah', false); };
  }, [flat, rows.length]);
  const Word = ({ r, last }) => <><h2><R o={r} f="t" /></h2><p className="hjd-d"><R o={r} f="d" /></p>{r.k === 'rawdah' && <button type="button" className="mdj-more" onClick={() => goTo('rawdah')}><i><Icon name="plus" size={20} /></i><T>كيف نحجزها لك؟</T></button>}{last && buttons}</>;
  if (flat) return <Sec k="madinah-day" className="hjd hjd-flat mdj" id="story" tabIndex={-1}>{rows.map((r, i) => <article key={r.id} {...at(r)}><Pic src={r.img} p={pathOf(r, 'img')} alt="" loading="lazy" /><div className="wrap"><Word r={r} last={i === rows.length - 1} /></div></article>)}<Add to="lists.madinah-day" label="مشهد" /></Sec>;
  return (
    <Sec k="madinah-day" className="hjd mdj" id="story" tabIndex={-1}>
      <div className="hjd-run" ref={root} style={{ '--run': (rows.length - 1) * UNIT + 1 }}><div className="hjd-stage" ref={stage}>
        {near && <video src={resolveMedia(real('film/nabawi.mp4'))} muted loop playsInline preload="auto" tabIndex={-1} aria-hidden="true" />}
        <canvas className="hjd-cv" aria-hidden="true" /><div className="hjd-shade" aria-hidden="true" />
        {rows.map((r, i) => <div key={r.id} className={'hjd-text' + (i ? '' : ' on')} inert={i ? true : undefined}><div className="wrap">{isOurs(r.img) && <p className="hjd-ours"><Icon name="image" size={18} /><T>من رحلات الدهمة</T></p>}<Word r={r} last={i === rows.length - 1} /></div></div>)}
        <nav className="hjd-way" aria-label="أماكن الزيارة"><div className="wrap"><div className="hjd-line"><i /><span className="hjd-flag" aria-hidden="true"><span><img src={resolveMedia(logo)} alt="" /></span></span>
          <ol>{stops.map(([r, i]) => <li key={r.id} style={{ left: (1 - i / (rows.length - 1)) * 100 + '%' }}><button type="button" className={now === i ? 'on' : ''} onClick={() => api.current?.to(i)}>{r.tab}</button></li>)}</ol></div></div></nav>
      </div></div>
      {near && rows.map((r, i) => r.img && <Shot key={r.id} r={r} i={i} put={put} />)}
    </Sec>
  );
}
