import React, { useEffect, useRef, useState } from 'react';
import { content, editing, resolveMedia } from '../content';
import { T, R, Pic, Sec, Add, rowsOf, at, pathOf, useMedia } from '../editable';
import { Icon } from '../ui';
import { calm } from '../pages/Wow';
import { real } from '../real-media';
import { walkRows } from './journey-data';
import { drawRings } from './Film';
import { filmZone, goTo } from './util';
import './walk.css';

/* من باب المطار إلى باب الكعبة: السكرول هو خطوة الزائر. كل اللقطات من فيديوهات رحلات الدهمة نفسها.
   المشاهد كلها بتترسم على لوحة واحدة، فالانتقال بينها بيبقى مرور حقيقي: باب بيفتح، شباك بنعدي منه، بياض الإحرام اللي بيبقى لافتة المشرف، وعقد الحرم.
   لو مريم غيّرت صورة مشهد من اللوحة، صورتها هي اللي بتظهر مكانه. */
const file = n => real('walk/' + n), pad = i => String(i).padStart(2, '0');
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), mix = (a, b, t) => a + (b - a) * t;
const step = (a, b, v) => { const t = clamp((v - a) / (b - a)); return t * t * (3 - 2 * t); };
/* الوقت بوحدة «شاشة». say = الكلام ظاهر من/إلى، rest = المكان اللي بيقف عنده زر المحطة */
const END = 12.7, UNIT = .8;
const say = { gate: [-1, .42], in: [1.5, 2.12], belt: [2.36, 2.95], window: [3.72, 4.28], miqat: [4.6, 5.92], sign: [6.52, 7.02], guide: [7.2, 7.85], arch: [8.02, 9.4], tawaf: [9.6, 11.3], saee: [11.5, 12], group: [12.25, 99] };
const rest = { gate: 0, window: 4, miqat: 5.8, sign: 6.8, guide: 7.5, arch: 8.18, tawaf: 9.9, saee: 11.75, group: END };
// اللقطات المتتابعة: عدد الصور، ومقاسها، ومركز الاهتمام
const reels = { in: { n: 19, dir: 'walk/in', f: [.45, .5] }, belt: { n: 23, dir: 'walk/belt', f: [.5, .4] }, saee: { n: 15, dir: 'walk/saee', f: [.47, .55] }, fly: { n: 39, dir: 'film/fly', f: [.527, .52] } };
const films = { window: [.55, .42], sign: [.464, .6], guide: [.42, .4], kaaba: [.56, .5], tawaf: [.42, .45], group: [.5, .5] };
const DOOR = [.153, .652, .213, .152], PADDLE = [.464, .599, .0955];

function Changed({ r, put }) {
  const m = useMedia(r.img || '', { p: pathOf(r, 'img') });
  useEffect(() => { put(r.k, m.changed && m.src ? m.src : ''); }, [m.src, m.changed]);
  return null;
}
const Say = ({ r, end }) => <><h2><R o={r} f="t" /></h2>{(r.d || editing) && <p><R o={r} f="d" /></p>}
  {r.more && r.go && <button type="button" className="wk-more" onClick={() => goTo(r.go)}><i><Icon name="plus" size={20} /></i><R o={r} f="more" /></button>}{end}</>;

export { walkRows };
export function Walk({ k: secKey, listKey, rows: defaults, end, skip }) {
  const rows = rowsOf(listKey, defaults, 2), flat = calm(), root = useRef(null), stage = useRef(null), api = useRef(null), own = useRef({}), [near, setNear] = useState(false), [here, setHere] = useState('gate');
  const logo = content.siteSettings.logo || 'logo.svg', stops = rows.filter(r => r.tab && r.k !== 'group' && rest[r.k] !== undefined);
  const put = (k, src) => { if (!src) delete own.current[k]; else { const im = new Image(); im.src = src; im.onload = () => { own.current[k] = im; api.current?.kick(true); }; } };

  useEffect(() => {
    if (flat) return;
    const st = stage.current, html = document.documentElement, cv = st.querySelector('.wk-cv'), x = cv.getContext('2d', { alpha: false }), small = matchMedia('(max-width:899px)').matches;
    const texts = [...st.querySelectorAll('.wk-text')], words = [...st.querySelectorAll('.wk-talbiyah span')], lap = st.querySelector('.wk-lap'), flag = st.querySelector('.wk-flag'), line = st.querySelector('.wk-line i'), shade = st.querySelector('.wk-shade');
    const vids = Object.fromEntries([...st.querySelectorAll('video')].map(v => [v.dataset.k, v])), pics = {}, sets = {}, rings = document.createElement('canvas'); rings.width = 1536; rings.height = 864;
    let W = 0, H = 0, K = 1, P = -1, goal = 0, raf = 0, on = false, dead = false, cur = '', lapNow = 0, tilt = 0, cloth = null, loaded = false;
    const pic = n => { if (!pics[n]) { const im = new Image(); im.decoding = 'async'; im.src = resolveMedia(real(n)); im.onload = () => { im.ok = true; kick(true); }; pics[n] = im; } return pics[n]; };
    // التتابع بيتحمل بالترتيب، وكل صورة بتتفك مرة واحدة قبل ما نحتاجها
    const fill = async (name, first) => {
      const s = reels[name], list = sets[name] ||= new Array(s.n).fill(null), dir = s.dir + (small ? '-m/' : '/');
      const one = async i => { try { const im = new Image(); im.src = resolveMedia(real(dir + pad(i) + '.webp')); await im.decode(); const b = window.createImageBitmap ? await createImageBitmap(im) : im; if (dead) return b.close?.(); list[i] = b; kick(true); } catch { /* الصورة اللي قبلها بتفضل مكانها */ } };
      if (first) return one(0); for (let i = 1; i < s.n; i += 6) await Promise.all(Array.from({ length: Math.min(6, s.n - i) }, (_, j) => one(i + j)));
    };
    const load = async () => { if (loaded) return; loaded = true; ['walk/gate.webp', 'walk/glass.webp', 'walk/cabin.webp', 'walk/arch.webp', 'walk/arch-cut.webp', 'film/above.webp'].forEach(pic); await Promise.all(Object.keys(reels).map(n => fill(n, true))); for (const n of ['in', 'belt', 'fly', 'saee']) await fill(n); };
    const size = () => { W = st.clientWidth; H = st.clientHeight; if (!W || !H) return; K = Math.min(devicePixelRatio || 1, 1.5); cv.width = Math.round(W * K); cv.height = Math.round(H * K); cloth = null; kick(true); };

    /* صورة مالية الشاشة حوالين نقطة. s = التقريب، pull = قد إيه النقطة تتحرك لنص الشاشة. بترجّع مكانها عشان نركّب عليها */
    const put2 = (src, f, { s = 1, pull = 0, a = 1, dx = 0 } = {}) => {
      const iw = src?.videoWidth || src?.naturalWidth || src?.width, ih = src?.videoHeight || src?.naturalHeight || src?.height; if (!iw || a <= 0) return null;
      const c = Math.max(W / iw, H / ih), w = iw * c, h = ih * c, L = clamp(W / 2 - f[0] * w, W - w, 0), Tp = clamp(H / 2 - f[1] * h, H - h, 0), hx = f[0] * w, hy = f[1] * h;
      const X = clamp(L + hx + pull * (W / 2 - L - hx) - s * hx + dx * W, W - w * s, 0), Y = clamp(Tp + hy + pull * (H / 2 - Tp - hy) - s * hy, H - h * s, 0);
      x.globalAlpha = a; x.drawImage(src, X, Y, w * s, h * s); x.globalAlpha = 1; return { X, Y, w: w * s, h: h * s };
    };
    // موبايل: التتابع نفسه مقصوص حوالين مركزه، فالمركز بيبقى في نصه تقريبًا
    const reel = (name, t, o = {}) => {
      const mine = own.current[name]; if (mine) return put2(mine, [.5, .5], o); const s = reels[name], list = sets[name]; if (!list) return null;
      const p = clamp(t) * (s.n - 1); let i = Math.floor(p); while (i > 0 && !list[i]) i--; if (!list[i]) return null; const f = small && name !== 'fly' ? [.5, s.f[1]] : small ? [.5, .52] : s.f, box = put2(list[i], f, o), mixA = p - i, nx = list[i + 1];
      if (nx && mixA > .03 && mixA < 1) put2(nx, f, { ...o, a: (o.a ?? 1) * mixA }); return box;
    };
    const need = new Set();
    const film = (name, o = {}, f = films[name]) => { const mine = own.current[name === 'kaaba' ? 'arch' : name]; if (mine) return put2(mine, [.5, .5], o); const v = vids[name]; need.add(name); return put2(v.readyState >= 2 ? v : pic('walk/' + name + '.webp'), f, o); };
    const weave = () => { // قماش الإحرام: أبيض بطيّات خفيفة جدًا
      if (cloth) return cloth; const c = cloth = document.createElement('canvas'), g = c.getContext('2d'); c.width = 640; c.height = Math.max(1, Math.round(640 * H / W)); g.fillStyle = '#fffdfa'; g.fillRect(0, 0, 640, c.height);
      [[.06, .16, .05], [.3, .1, .035], [.52, .2, .045], [.78, .13, .05], [.95, .1, .03]].forEach(([p, w, a]) => { const l = g.createLinearGradient((p - w) * 640, 0, (p + w) * 640, 90); l.addColorStop(0, 'rgba(160,140,112,0)'); l.addColorStop(.48, `rgba(160,140,112,${a * 1.25})`); l.addColorStop(.56, 'rgba(255,255,255,.85)'); l.addColorStop(1, 'rgba(160,140,112,0)'); g.fillStyle = l; g.fillRect(0, 0, 640, c.height); });
      g.fillStyle = 'rgba(120,96,66,.035)'; for (let i = 0; i < 640; i += 4) g.fillRect(i, 0, 1, c.height); for (let i = 0; i < c.height; i += 4) g.fillRect(0, i, 640, 1); return c;
    };
    // باب المطار الزجاج: ضلفتين بيفتحوا على الصالة
    const doors = (b, open, a) => {
      x.save(); x.globalAlpha = a; x.beginPath(); x.rect(b.X, b.Y, b.w, b.h); x.clip(); const inside = own.current.in || sets.in?.[0];
      if (inside) { const iw = inside.width, ih = inside.height, c = Math.max(b.w / iw, b.h / ih), w = iw * c, h = ih * c, f = small ? .5 : .45; x.drawImage(inside, clamp(b.X + b.w / 2 - f * w, b.X + b.w - w, b.X), clamp(b.Y + b.h / 2 - .5 * h, b.Y + b.h - h, b.Y), w, h); } else { x.fillStyle = '#0b2a31'; x.fillRect(b.X, b.Y, b.w, b.h); }
      const half = b.w / 2, e = open * half * 1.04, g = pic('walk/glass.webp'), bar = Math.max(1.2, b.w * .0085);
      for (const side of [-1, 1]) {
        const lx = side < 0 ? b.X - e : b.X + half + e; x.save(); x.beginPath(); x.rect(lx, b.Y, half, b.h); x.clip();
        x.fillStyle = 'rgba(7,34,41,.58)'; x.fillRect(lx, b.Y, half, b.h);
        if (g.ok) { x.globalAlpha = a * .34; x.globalCompositeOperation = 'screen'; const gh = Math.max(b.h, half * g.height / g.width), gw = gh * g.width / g.height; if (side < 0) x.drawImage(g, lx + (half - gw) / 2, b.Y, gw, gh); else { x.translate(lx + half, 0); x.scale(-1, 1); x.drawImage(g, (half - gw) / 2, b.Y, gw, gh); x.setTransform(K, 0, 0, K, 0, 0); } x.globalCompositeOperation = 'source-over'; x.globalAlpha = a; }
        x.fillStyle = 'rgba(255,255,255,.2)'; x.fillRect(lx, b.Y + b.h * .56, half, b.h * .035);
        const m = x.createLinearGradient(lx, 0, lx + half, 0); m.addColorStop(0, '#e9eef0'); m.addColorStop(.5, '#9aa7ab'); m.addColorStop(1, '#dfe6e8'); x.strokeStyle = m; x.lineWidth = bar * 2; x.strokeRect(lx, b.Y, half, b.h); x.restore();
      }
      x.restore();
    };

    const paint = p => {
      need.clear(); x.setTransform(K, 0, 0, K, 0, 0); x.fillStyle = '#0c0804'; x.fillRect(0, 0, W, H); let white = 0;
      if (p < 1.12) { // البوابة: نقرّب على باب «سفر» لحد ما يملا الشاشة
        const e = clamp((p - .18) / .84), g = own.current.gate || pic('walk/gate.webp'), z = Math.exp(Math.log(Math.max(5.6, 1.1 * Math.max(W / (DOOR[2] * Math.max(W, H * 1.783)), H / (DOOR[3] * Math.max(H, W / 1.783))))) * Math.pow(e, 1.35));
        const f = [DOOR[0] + DOOR[2] / 2, DOOR[1] + DOOR[3] / 2], b = put2(g, small && e < .5 ? [mix(.62, f[0], step(0, .5, e)), f[1]] : f, { s: z * (1 + .03 * clamp(p / .18)), pull: step(0, .8, e) });
        if (b && !own.current.gate) doors({ X: b.X + DOOR[0] * b.w, Y: b.Y + DOOR[1] * b.h, w: DOOR[2] * b.w, h: DOOR[3] * b.h }, 0, step(.34, .8, e)); else if (b) doors({ X: 0, Y: 0, w: W, h: H }, 0, step(.6, 1, e));
      }
      if (p >= 1.02 && p < 2.3) { const t = (p - 1.42) / .78, a = step(1.02, 1.12, p); if (p < 1.55) doors({ X: 0, Y: 0, w: W, h: H }, step(1.08, 1.52, p), a); else reel('in', t, { s: 1 + .5 * Math.pow(step(1.95, 2.3, p), 1.4), pull: step(1.95, 2.3, p) * .5 }); }
      if (p >= 2.12 && p < 3.3) { const z = clamp((p - 2.82) / .42); reel('belt', (p - 2.14) / .92, { a: step(2.12, 2.3, p), s: Math.exp(1.7 * Math.pow(z, 1.5)), pull: step(0, .7, z) }); }
      if (p >= 3.04 && p < 3.72) { const z = clamp((p - 3.2) / .46); put2(pic('walk/cabin.webp'), [.5, .47], { a: step(3.04, 3.24, p), s: Math.exp(1.5 * Math.pow(z, 1.5)) * mix(1.12, 1, step(3.04, 3.3, p)), pull: step(0, .7, z) }); }
      if (p >= 3.48 && p < 4.75) { const z = clamp((p - 4.05) / .55); film('window', { a: step(3.48, 3.68, p), s: Math.exp(1.25 * Math.pow(z, 1.4)), pull: step(0, .8, z) }); }
      if (p >= 4.3 && p < 5.98) { white = step(4.3, 4.66, p); x.globalAlpha = white; x.drawImage(weave(), 0, 0, W, H); x.globalAlpha = 1; }
      if (p >= 5.96 && p < 7.24) { // البياض هو لافتة المشرف: الكاميرا بترجع لورا فتبان في إيده
        const e = clamp((p - 5.96) / .5), v = vids.sign, r0 = PADDLE[2] * Math.max(W, H * 1.783), z0 = Math.hypot(W, H) / 2 / r0 * (small ? 1.6 : 1.12), z = Math.exp(Math.log(z0) * Math.pow(1 - e, 1.7)), b = film('sign', { s: z * (e < 1 ? 1 : 1 + .03 * (p - 6.46)), pull: 1 - e }, small ? [.505, .6] : PADDLE); white = e < .3 ? 1 : 0;
        if (e < 1 && v && !v.paused) v.pause(); if (e < .9 && v.currentTime > .02 && v.readyState) v.currentTime = 0;
        if (b && !own.current.sign && e < 1) { x.save(); x.beginPath(); x.arc(b.X + PADDLE[0] * b.w, b.Y + PADDLE[1] * b.h, PADDLE[2] * b.w * 1.02, 0, 7); x.clip(); x.globalAlpha = 1 - step(.62, 1, e); x.drawImage(weave(), 0, 0, W, H); x.restore(); }
      }
      if (p >= 7.02 && p < 8.05) film('guide', { a: step(7.02, 7.22, p), s: 1 + .09 * clamp((p - 7) / 1) });
      if (p >= 8.4 && p < 9.62) film('kaaba', { s: 1 + .09 * clamp((p - 8.4) / 1.2) });
      if (p >= 7.86 && p < 9.12) { const e = clamp((p - 8.36) / .72), z = Math.exp(1.05 * Math.pow(e, 1.5)), f = small ? [mix(.62, .5, e), .5] : [.5, .5], o = { s: z * (1 + .02 * clamp((p - 7.86) / .5)), pull: e }; if (!own.current.arch) put2(pic('walk/arch-cut.webp'), f, { ...o, a: p < 8.4 ? 0 : 1 - step(.8, 1, e) }); put2(own.current.arch || pic('walk/arch.webp'), f, { ...o, a: step(7.86, 8.04, p) * (1 - step(.02, .36, e)) }); }
      if (p >= 9.44 && p < 10.45) film('tawaf', { a: step(9.44, 9.62, p), s: 1 + .08 * clamp((p - 9.44) / 1) });
      if (p >= 10.2 && p < 11.55) {
        const a = step(10.2, 10.4, p), t = clamp((p - 10.26) / .42), r = clamp((p - 10.66) / .62), done = t >= 1; if (!done) reel('fly', t, { a }); const f = small ? [.527, .52] : reels.fly.f, far = small ? 0 : step(0, .3, r), o = { a: done ? 1 : step(.86, 1, t), s: 1 + .15 * far, dx: -.12 * far }; put2(pic('film/above.webp'), f, o);
        if (r > 0) { drawRings(rings, r, r < 1); put2(rings, f, { ...o, a: 1 }); } const n = Math.min(7, Math.floor(r * 7) + 1); if (n !== lapNow) { lapNow = n; lap.firstChild.textContent = n; }
      }
      lap.style.opacity = step(10.55, 10.68, p) * (1 - step(11.3, 11.4, p));
      if (p >= 11.34 && p < 12.25) reel('saee', (p - 11.4) / .85, { a: step(11.34, 11.52, p), s: 1.02 + .1 * clamp((p - 11.34) / .9) });
      if (p >= 12.06) film('group', { a: step(12.06, 12.24, p), s: 1 + .05 * clamp((p - 12.06) / .7) });

      shade.style.opacity = 1 - Math.max(white, p > 4.3 && p < 6.4 ? 1 - step(6.25, 6.45, p) : 0); st.classList.toggle('lite', white > .5); html.classList.toggle('film-lite', on && white > .5);
      const w = clamp((p - 4.68) / .98) * words.length; words.forEach((s, i) => s.style.setProperty('--o', clamp(w - i).toFixed(2)));
      const said = rows.find(r => say[r.k] && p >= say[r.k][0] && p < say[r.k][1])?.k || ''; texts.forEach(t => { const y = t.dataset.k === said; if (y !== t.classList.contains('on')) { t.classList.toggle('on', y); t.inert = !y; } });
      const q = clamp(p / END) * 100; flag.style.insetInlineStart = q + '%'; line.style.transform = `scaleX(${q / 100})`; tilt += (clamp((goal - P) * 60, -16, 16) - tilt) * .12; flag.firstChild.style.transform = `rotate(${(tilt).toFixed(2)}deg)`;
      let at2 = 'gate'; for (const r of stops) if (p >= rest[r.k] - .42) at2 = r.k; if (at2 !== cur) { cur = at2; setHere(at2); }
      for (const [k, v] of Object.entries(vids)) { const go = need.has(k) && on && !(k === 'sign' && p < 6.45); if (go && v.paused) v.play().catch(() => {}); else if (!go && !v.paused) v.pause(); }
    };
    const tick = () => { raf = 0; if (!on || !W) return; const d = goal - P; P = P < 0 || Math.abs(d) < .0008 || Math.abs(d) > 2.2 ? goal : P + d * .13; paint(P); if (P !== goal || Math.abs(tilt) > .3 || [...need].some(k => !vids[k]?.paused)) kick(); };
    const kick = () => { if (!raf && !dead) raf = requestAnimationFrame(tick); };
    const read = () => { const top = -root.current.getBoundingClientRect().top; goal = clamp(top / H / UNIT, 0, END); filmZone('walk', top > -70 && top < END * UNIT * H + H * .4); if (on) kick(); };
    api.current = { kick, to: k => scrollTo({ top: root.current.getBoundingClientRect().top + scrollY + rest[k] * UNIT * H + 2, behavior: Math.abs(rest[k] - goal) > 2.6 ? 'instant' : 'smooth' }) };
    const io = new IntersectionObserver(([e]) => { on = e.isIntersecting; if (on) { read(); kick(); } else { Object.values(vids).forEach(v => v.pause()); html.classList.remove('film-lite'); } }), pre = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setNear(true); load(); pre.disconnect(); } }, { rootMargin: '90% 0px' });
    io.observe(root.current); pre.observe(root.current); size(); read(); addEventListener('scroll', read, { passive: true }); addEventListener('resize', size); const wake = () => kick(); Object.values(vids).forEach(v => v.addEventListener('loadeddata', wake));
    return () => { dead = true; io.disconnect(); pre.disconnect(); cancelAnimationFrame(raf); removeEventListener('scroll', read); removeEventListener('resize', size); Object.values(sets).flat().forEach(b => b?.close?.()); filmZone('walk', false); html.classList.remove('film-lite'); };
  }, [flat, rows.length]);

  if (flat) return (
    <Sec k={secKey} className="wk wk-flat" id="story" tabIndex={-1}>
      {rows.map((r, i) => <article key={r.id} {...at(r)} className={r.k === 'miqat' ? 'white' : ''}>{r.img && <Pic src={r.img} p={pathOf(r, 'img')} alt="" loading="lazy" />}<div className="wrap"><Say r={r} end={i === rows.length - 1 && end} /></div></article>)}
      <Add to={'lists.' + listKey} label="مشهد" />
    </Sec>
  );
  return (
    <Sec k={secKey} className="wk" id="story" tabIndex={-1}>
      <div className="wk-run" ref={root} style={{ '--run': END * UNIT + 1 }}>
        <div className="wk-stage" ref={stage}>
          {Object.keys(films).map(k => <video key={k} data-k={k} src={near ? resolveMedia(file(k + '.mp4')) : undefined} muted loop playsInline preload={near ? 'auto' : 'none'} tabIndex={-1} aria-hidden="true" />)}
          <canvas className="wk-cv" aria-hidden="true" /><div className="wk-shade" aria-hidden="true" />
          <p className="wk-lap" aria-hidden="true"><b>1</b><span><T>من 7 أشواط</T></span></p>
          {rows.map((r, i) => <div key={r.id} data-k={r.k} className={'wk-text is-' + r.k + (i ? '' : ' on')} inert={i ? true : undefined}><div className="wrap">
            {r.k === 'miqat' ? <><h2 className="wk-talbiyah" aria-label={r.t}>{r.t.split(' ').map((w, n) => <span key={n} aria-hidden="true">{w} </span>)}</h2><p>{r.d}</p>{r.more && <button type="button" className="wk-more" onClick={() => goTo(r.go)}><i><Icon name="plus" size={20} /></i>{r.more}</button>}</> : <Say r={r} end={i === rows.length - 1 && end} />}
          </div></div>)}
          {/* لافتة المشرف هي مؤشر الرحلة: المجموعة بتمشي وراها */}
          <nav className="wk-way" aria-label="محطات العمرة"><div className="wrap"><div className="wk-line"><i /><span className="wk-flag" aria-hidden="true"><span><img src={resolveMedia(logo)} alt="" /></span></span>
            <ol>{stops.map(r => <li key={r.id} style={{ insetInlineStart: rest[r.k] / END * 100 + '%' }}><button type="button" className={r.k === here ? 'on' : ''} aria-current={r.k === here ? 'step' : undefined} onClick={() => api.current?.to(r.k)}>{r.tab}</button></li>)}</ol></div>{skip && <button type="button" className="wk-skip" onClick={() => goTo(skip[0])}><T>{skip[1]}</T></button>}</div></nav>
        </div>
      </div>
      {rows.map(r => r.img && <Changed key={r.id} r={r} put={put} />)}
    </Sec>
  );
}
