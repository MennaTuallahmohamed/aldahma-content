import React, { useEffect, useMemo, useRef, useState } from 'react';
import { editing, resolveMedia } from '../content';
import { T, R, Pic, Sec, Add, rowsOf, at, pathOf, useMedia } from '../editable';
import { Icon } from '../ui';
import { calm } from '../pages/Wow';
import { real } from '../real-media';
import { blur, geometry, isOurs, plain, shot, still } from './film-data';
import { goTo } from './util';
import './film.css';

/* الرحلة في لقطة واحدة: السكرول هو الكاميرا. كل لقطة حقيقية من رحلات الدهمة، وفتحتها (شباك، عقد، نافذة) هي باب اللقطة اللي بعدها.
   الحركة كلها transform وopacity ومربوطة بإيد الزائر. مع تقليل الحركة أو توفير البيانات بتتحول لصور كاملة تحت بعض. */
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), mix = (a, b, t) => a + (b - a) * t;
const step = (a, b, v) => { const t = clamp((v - a) / (b - a)); return t * t * (3 - 2 * t); };

/* مسار الطواف على اللقطة الجوية: يبدأ من ركن الحجر الأسود عكس عقارب الساعة، سبع دورات */
const C = [540, 308], START = .36;
const turn = t => { const r = 176 - 92 * t, a = START - t * Math.PI * 14; return [C[0] + r * Math.cos(a), C[1] + r * .6 * Math.sin(a)]; };
// المآذن والكعبة قدام الخط، فبنمسحه من مكانهم
const front = typeof Path2D === 'undefined' ? null : new Path2D('M496 248 544 230 589 260 587 318 540 338 493 296ZM660 262h8l14 62 26 42v54l-14 156h-72l-14-156v-54l28-40ZM333 215h9l19 72 25 40v64l-18 185h-66l-16-185v-64l30-40Z');
export function drawRings(cv, t, dot) {
  const x = cv.getContext('2d'), n = Math.max(1, Math.round(t * 700)), k = cv.width / 1024; x.setTransform(k, 0, 0, k, 0, 0); x.clearRect(0, 0, 1024, 576); x.lineJoin = x.lineCap = 'round'; x.beginPath();
  for (let i = 0; i <= n; i++) x.lineTo(...turn(t * i / n));
  x.strokeStyle = 'rgba(238,148,33,.42)'; x.lineWidth = 9; x.stroke(); x.strokeStyle = '#FFE7CC'; x.lineWidth = 2.6; x.stroke();
  if (dot) { x.beginPath(); x.arc(...turn(t), 6, 0, 7); x.fillStyle = '#fff'; x.fill(); x.strokeStyle = '#EE9421'; x.lineWidth = 4; x.stroke(); }
  x.globalCompositeOperation = 'destination-out'; x.fill(front); x.globalCompositeOperation = 'source-over';
}

/* لوحة الرقم: لون كامل والرقم مفرغ منه. ونقطة العبور هي أوسع مكان في خط الرقم */
function drawPlate(cv, text, color, W, H) {
  const tall = H > W, x = cv.getContext('2d'), font = s => `700 ${s}px "IBM Plex Sans Arabic", sans-serif`; cv.width = W; cv.height = H;
  x.direction = 'rtl'; x.font = font(100); const wide = x.measureText(text).width / 100, s = Math.min(tall ? H * .56 : H * 1.12, W * (tall ? .84 : .45) / wide), cx = W * (tall ? .5 : .345), cy = H * (tall ? .39 : .53);
  const put = (c, k) => { c.direction = 'rtl'; c.font = font(s * k); c.textAlign = 'center'; c.textBaseline = 'alphabetic'; const m = c.measureText(text); c.fillText(text, cx * k, cy * k + (m.actualBoundingBoxAscent - m.actualBoundingBoxDescent) / 2); };
  x.fillStyle = color; x.fillRect(0, 0, W, H); x.globalCompositeOperation = 'destination-out'; put(x, 1); x.globalCompositeOperation = 'source-over';
  const k = 260 / Math.max(W, H), w = Math.round(W * k), h = Math.round(H * k), t = document.createElement('canvas'); t.width = w; t.height = h; const c = t.getContext('2d', { willReadFrequently: true }); put(c, k);
  const a = c.getImageData(0, 0, w, h).data, d = new Float32Array(w * h); let best = 0, at = [.5, .5];
  for (let i = 0; i < w * h; i++) d[i] = a[i * 4 + 3] > 128 ? Math.min(i % w ? d[i - 1] + 1 : 0, i >= w ? d[i - w] + 1 : 0, i >= w && i % w ? d[i - w - 1] + 1.4 : 0) : 0;
  for (let i = w * h - 1; i >= 0; i--) { if (d[i]) d[i] = Math.min(d[i], i % w < w - 1 ? d[i + 1] + 1 : 0, i < w * (h - 1) ? d[i + w] + 1 : 0, i < w * (h - 1) && i % w < w - 1 ? d[i + w + 1] + 1.4 : 0); if (d[i] > best) { best = d[i]; at = [(i % w) / w, Math.floor(i / w) / h]; } }
  return { w: W, h: H, x: .5, y: .5, cut: true, cap: 34, hole: [at[0], at[1], best * .72 / w, best * .72 / h] };
}
/* ليلة المشاعر: خط الرحلة بيترسم بين النجوم، من مكة لحد الرجوع لمكة، ومعاه تاريخ كل انتقال */
const TOWNS = [['مكة', .87, .36, 1], ['منى', .66, .25, -1], ['مزدلفة', .47, .41, 1], ['عرفات', .25, .25, -1]], TALL = [['مكة', .85, .4, 1], ['منى', .62, .25, -1], ['مزدلفة', .42, .39, 1], ['عرفات', .17, .22, -1]];
const LEGS = [[0, 1, -.05], [1, 3, -.065], [3, 2, .09], [2, 1, .02], [1, 0, .09]], DAYS = [['8', 'إلى منى'], ['9', 'إلى عرفات'], ['9', 'إلى مزدلفة'], ['10', 'إلى منى'], ['10', 'إلى مكة']];
function drawRoute(cv, t, W, H) {
  const k = Math.min(2, devicePixelRatio || 1), h = Math.round(H * .56), x = cv.getContext('2d'), towns = H > W ? TALL : TOWNS, at = i => [towns[i][1] * W, towns[i][2] * H];
  if (cv.width !== Math.round(W * k) || cv.height !== Math.round(h * k)) { cv.width = Math.round(W * k); cv.height = Math.round(h * k); }
  x.setTransform(k, 0, 0, k, 0, 0); x.clearRect(0, 0, W, h); x.lineCap = x.lineJoin = 'round';
  const pt = ([a, b, c], u) => { const [x1, y1] = at(a), [x2, y2] = at(b), mx = (x1 + x2) / 2, my = (y1 + y2) / 2 + c * H * 2, v = 1 - u; return [v * v * x1 + 2 * v * u * mx + u * u * x2, v * v * y1 + 2 * v * u * my + u * u * y2]; };
  const trace = (l, to) => { x.beginPath(); for (let i = 0; i <= 26; i++) x.lineTo(...pt(l, to * i / 26)); };
  const p = clamp(t) * LEGS.length, n = Math.min(LEGS.length - 1, Math.floor(p)), part = step(.08, .92, p - n); let head = at(0);
  x.setLineDash([2, 9]); x.strokeStyle = 'rgba(255,231,204,.45)'; x.lineWidth = 2; LEGS.forEach(l => { trace(l, 1); x.stroke(); }); x.setLineDash([]);
  LEGS.forEach((l, i) => { const to = i < n ? 1 : i === n ? part : 0; if (!to) return; for (const [c, w] of [['rgba(238,148,33,.14)', 16], ['rgba(238,148,33,.34)', 8], ['#FFE7CC', 2.6]]) { trace(l, to); x.strokeStyle = c; x.lineWidth = w; x.stroke(); } if (i === n) head = pt(l, to); });
  const lit = new Set([0]); LEGS.forEach((l, i) => { if (i < n || (i === n && part > .96)) lit.add(l[1]); });
  x.textAlign = 'center'; x.direction = 'rtl'; x.font = `700 ${W < 700 ? 18 : 21}px "IBM Plex Sans Arabic", sans-serif`;
  towns.forEach((c, i) => { const [a, b] = at(i), on = lit.has(i); if (on) { const g = x.createRadialGradient(a, b, 2, a, b, 34); g.addColorStop(0, 'rgba(255,200,120,.75)'); g.addColorStop(1, 'rgba(238,148,33,0)'); x.fillStyle = g; x.fillRect(a - 34, b - 34, 68, 68); } x.beginPath(); x.arc(a, b, on ? 7 : 5, 0, 7); x.fillStyle = on ? '#fff' : 'rgba(255,231,204,.8)'; x.fill(); x.fillStyle = '#fff'; x.fillText(c[0], a, b + (c[3] > 0 ? 36 : -20)); });
  const g = x.createRadialGradient(...head, 1, ...head, 26); g.addColorStop(0, '#fff'); g.addColorStop(.25, 'rgba(255,190,90,.95)'); g.addColorStop(1, 'rgba(238,148,33,0)'); x.fillStyle = g; x.beginPath(); x.arc(...head, 26, 0, 7); x.fill();
  return n;
}
/* صفوف الفيلم نوعين: قائمة من اللوحة (lists)، أو صفوف جاية من بيانات تانية زي وجهات السياحة.
   src = صف الوجهة نفسه، فالتعديل من اللوحة بيروح لمكانه الأصلي. fixed = نص ثابت في الصفحة */
const picPath = r => r.src ? pathOf(r.src, 'image') : r.fixed ? undefined : pathOf(r, 'img');
const Val = ({ r, f }) => r.src && f === 't' ? <R o={r.src} f="title" /> : r.src && f === 'd' && !r.d ? <R o={r.src} f="summary" /> : r.src || r.fixed ? <T>{r[f]}</T> : <R o={r} f={f} />;
function Shot({ r, k, load, live, set }) {
  const made = shot[k]?.plate;
  const m = useMedia(r.img, { p: picPath(r) }), own = !m.changed && m.src?.endsWith(r.img) && geometry(r.img), g = own || plain, fly = own && k === 'fly';
  const el = useRef(null), film = useRef(null);
  useEffect(() => { if (made) set(k, { el: el.current, g: plain, own: true, plate: shot[k].plate, text: String(r.n || '') }); else set(k, { el: el.current, g: { ...(k === 'fly' && !m.changed ? geometry(still('fly')) : g) }, own: !!own || k === 'fly' }); }, [m.src, r.n]);
  const size = e => { if (!own && k !== 'fly') set(k, { el: el.current, g: { ...plain, w: e.currentTarget.naturalWidth, h: e.currentTarget.naturalHeight }, own: false }); };
  if (made) return <div className="fm-shot" ref={el} data-k={k}><canvas className="cut" /></div>;
  if (k === 'fly') return <div className="fm-shot" ref={el} data-k={k}><canvas className="full" width="1024" height="576" style={{backgroundImage: `url(${resolveMedia(still("above"))})`}} /></div>;
  return (
    <div className="fm-shot" ref={el} data-k={k}>
      {load && m.src && <>
        {g.cut && <img className="cut" src={m.src.replace('.webp', '-cut.webp')} alt="" decoding="async" />}
        <img className="full" src={m.src} alt="" decoding="async" onLoad={size} style={own ? { backgroundImage: `url(${blur(r.img)})` } : undefined} />
        {g.clip && live && <video className="full clip" ref={film} src={g.clip} muted loop playsInline preload="auto" tabIndex={-1} />}
        {g.once && <video className="full once" src={g.once} muted playsInline preload="auto" tabIndex={-1} />}
        {g.rings && <canvas className="fm-rings" width="1536" height="864" />}
      </>}
    </div>
  );
}

const Words = ({ r, i, k, end, extra, head }) => (
  <div className="wrap fm-in">
    {k === 'above' && <p className="fm-count" aria-hidden="true"><b>1</b><span>/ 7</span></p>}
    {k === 'ride' && <div className="fm-ride" aria-hidden="true"><p className="fm-count"><b>0:00</b><span><T>زمن الرحلة التقريبي</T></span></p><div className="fm-rail"><i /><em><b><Icon name="train" size={20} /></b></em><small><T>مكة</T></small><small><T>المدينة</T></small></div></div>}
    {k === 'night' && <p className="fm-day" aria-hidden="true"><b>8</b><span><T>ذو الحجة</T><small>إلى منى</small></span></p>}
    {isOurs(resolveMedia(r.img)) && <p className="fm-ours"><Icon name="image" size={18} /><T>لقطة من رحلات الدهمة</T></p>}
    {r.when && <p className="fm-when">{r.n && !editing && <span className="sr-only">{r.n} </span>}<Val r={r} f="when" /></p>}
    {/* لو الفيلم هو أول الصفحة، المشهد الأول بيشيل عنوان الصفحة الرئيسي من اللوحة */}
    {i === 0 && head ? head : <><h2><Val r={r} f="t" /></h2>
    {(r.d || r.src || editing) && <p><Val r={r} f="d" /></p>}</>}
    {r.more && r.go && <button type="button" className="fm-more" onClick={() => goTo(r.go)}><i><Icon name="plus" size={20} /></i><Val r={r} f="more" /></button>}
    {end && extra}
  </div>
);

const plateOf = x => !!shot[x.k]?.plate;
// أحسن نقطة يقف عندها المشهد: الكلام ظاهر والحركة خلصت
const rest = x => x.a || x.c ? x.c + (x.b - x.c) * .62 : 0;

export function Film({ k: secKey, listKey, rows: defaults, given, label, end, skip, head, manual = false }) {
  const rows = given || rowsOf(listKey, defaults, 2), flat = calm();
  // fly = لقطة نزول من الجو بين مشهدين، مش محطة لوحدها: الكاميرا بتعدي عليها في الطريق للي بعدها
  const via = i => manual && rows[i]?.k === 'fly' && rows[i + 1]?.k === 'above', stops = rows.map((_, i) => i).filter(i => !via(i));
  const root = useRef(null), stage = useRef(null), touch = useRef(null), refs = useRef({}), api = useRef(null), have = useRef(new Set()), [seen, setSeen] = useState(-1), [now, setNow] = useState(0);
  const line = useMemo(() => {
    let p = 0; return rows.map((r, i) => { const s = r.shot || shot[r.k] || { in: 'dive', len: .7, hold: .7 }, a = p; if (i) p += s.len; const c = p; p += s.hold; return { k: r.k, kind: i ? s.in : '', a, c, b: p }; });
  }, [rows]);
  const total = line[line.length - 1].b;

  useEffect(() => {
    if (flat) return;
    const st = stage.current, small = innerWidth < 700, texts = [...st.querySelectorAll('.fm-text')], bar = st.querySelector('.fm-thread i'), count = st.querySelector('.k-above .fm-count b'), clock = st.querySelector('.k-ride .fm-count b'), rail = st.querySelector('.fm-rail'), day = st.querySelector('.fm-day'), route = st.querySelector('.fm-route');
    let W = 0, H = 0, P = -1, goal = 0, raf = 0, active = -1, frames = [], drawn = -1, near = false, tween = null, lastTurn = 0, ringAt = -1, ringFrom = 0, rideOn = false, rideFail = false, mins = -1, nightFrom = 0, nightAt = -1, leg = -1, busy = false, dead = false, segs = [...st.querySelectorAll('.fm-thread li')];
    const size = () => {
      W = st.clientWidth; H = st.clientHeight; if (!W || !H) return; P = -1;
      for (const L of line) { const q = refs.current[L.k], s = shot[L.k], cv = q?.el?.querySelector('canvas'); if (cv && s?.plate) q.g = drawPlate(cv, q.text || '', s.plate, W, H); }
      kick();
    };
    // لقطات النزول من الجو: بتتحمل لما الزائر يقرب منها بس
    const n = 39, dir = small ? 'fly-m/' : 'fly/';
    const loadFly = () => { if (frames.length || !line.some(x => x.k === 'fly')) return; for (let i = 0; i < n; i++) { const im = new Image(); im.decoding = 'async'; im.src = real('film/' + dir + String(i).padStart(2, '0') + '.webp'); im.decode().then(() => window.createImageBitmap ? createImageBitmap(im) : im).then(b => { frames[i] = b; if (dead) return b.close?.(); drawn = -1; P = P < 0 ? P : P + 1e-6; if (near) kick(); }, () => {}); frames.push(null); } };
    const drawFly = t => {
      const cv = refs.current.fly?.el?.querySelector('canvas'); if (!cv) return;
      let i = Math.round(t * (n - 1)); while (i > 0 && !frames[i]) i--;
      const im = frames[i]; if (i === drawn || !im) return; drawn = i;
      const x = cv.getContext('2d'); small ? x.drawImage(im, 313, 0) : x.drawImage(im, 0, 0);
    };
    const place = (q, { s = 1, pull = 0, dx = 0, d = 0 }) => {
      const g = q.g, c = Math.max(W / g.w, H / g.h), w = g.w * c, h = g.h * c, tall = H > W, x = tall && g.m ? g.m[0] : g.x, y0 = tall && g.m ? g.m[1] : g.y, y = g.pan ? mix(g.y, g.pan, d) : y0;
      const L = clamp(W / 2 - x * w, W - w, 0), Tp = clamp(H / 2 - y * h, H - h, 0), hx = g.hole[0] * w, hy = g.hole[1] * h;
      const sx = L + hx + pull * (W / 2 - L - hx), sy = Tp + hy + pull * (H / 2 - Tp - hy);
      let X = sx - s * hx, Y = sy - s * hy; X = clamp(X, W - w * s, 0); Y = clamp(Y, H - h * s, 0);
      const e = q.el.style; if (q.w !== w) { q.w = w; e.width = w + 'px'; e.height = h + 'px'; } e.transform = `translate3d(${X + dx}px,${Y}px,0) scale(${s})`;
    };
    const zoom = (g, cap = g.cap || 14) => { const c = Math.max(W / g.w, H / g.h); return clamp(1.18 * Math.max(W / (2 * g.hole[2] * g.w * c), H / (2 * g.hole[3] * g.h * c)), 1.6, cap); };
    const fade = (q, full, cut = full) => { for (const n of q.el.children) n.style.opacity = n.classList.contains('cut') ? cut : full; };
    const paint = p => {
      const i = Math.max(0, line.findIndex(x => p < x.b) < 0 ? line.length - 1 : line.findIndex(x => p < x.b)), L = line[i], q = refs.current[L.k], prev = line[i - 1], o = prev && refs.current[prev.k];
      if (!q) return;
      const life = x => { const n = line[line.indexOf(x) + 1]; return clamp((p - x.a) / ((n ? n.c : x.b) - x.a)); }, plate = x => !!shot[x.k]?.plate, dolly = x => plate(x) ? 1 : x.k === 'above' ? 1.1 : 1 + .1 * life(x), moving = p < L.c && o, e = moving ? (p - L.a) / (L.c - L.a) : 1;
      for (const x of line) { const z = refs.current[x.k]; if (z) z.el.style.visibility = x === L || (moving && x === prev) ? 'visible' : 'hidden'; }
      if (L.k === 'fly' || (moving && prev.k === 'fly')) { const f = line.find(x => x.k === 'fly'); drawFly(clamp((p - f.a - .2) / (f.b - f.a - .3))); }
      if (!moving && plate(L)) { // الرقم ثابت، والمشهد جواه بيتبدل من اللي فات للي جاي
        const nx = line[i + 1], a = refs.current[prev.k], b = nx && refs.current[nx.k], t = (p - L.c) / (L.b - L.c);
        a.el.style.zIndex = 1; a.el.style.visibility = 'visible'; place(a, { s: 1, d: 1 }); fade(a, 1 - step(.05, .5, t));
        if (b) { b.el.style.zIndex = 0; b.el.style.visibility = 'visible'; place(b, { s: 1, d: 0 }); fade(b, 1); }
        q.el.style.zIndex = 2; place(q, {}); fade(q, 1);
      }
      else if (!moving) { q.el.style.zIndex = 1; place(q, { s: dolly(L), d: life(L) }); fade(q, 1); }
      else {
        let kind = L.kind; if ((kind === 'through' && !(o.own && o.g.cut)) || (/back|pass/.test(kind) && !(q.own && q.g.cut))) kind = 'dive';
        const front = kind === 'through' || kind === 'dive' ? o : q, back = front === o ? q : o; front.el.style.zIndex = 2; back.el.style.zIndex = 1;
        const db = dolly(prev), dn = dolly(L);
        if (kind === 'through') { place(q, { s: dn, d: life(L) }); fade(q, 1); place(o, { s: db * Math.exp(Math.log(zoom(o.g)) * Math.pow(e, 1.7)), pull: step(0, .75, e), d: life(prev) }); fade(o, 1 - step(.02, .3, e), 1 - step(.84, 1, e)); }
        if (kind === 'dive') { place(q, { s: dn, d: life(L) }); fade(q, 1); place(o, { s: db * Math.exp(Math.log(zoom(o.g, 5)) * Math.pow(e, 1.5)), pull: step(0, .8, e), d: life(prev) }); fade(o, 1 - step(.4, .9, e)); }
        if (kind === 'back') { const z = Math.pow(1 - e, 1.9); place(o, { s: mix(1, db, z), d: life(prev) }); fade(o, 1); place(q, { s: dn * Math.exp(Math.log(zoom(q.g)) * z), pull: z }); fade(q, step(.66, 1, e), step(0, .1, e)); }
        if (kind === 'pass') { place(o, { s: db, d: life(prev) }); fade(o, 1); place(q, { s: dn, dx: W * 1.05 * Math.pow(1 - e, 2.2) }); fade(q, step(.7, 1, e), 1); }
        if (kind === 'melt') { place(o, { s: db, d: life(prev) }); fade(o, 1); place(q, { s: dn }); fade(q, e); }
        if (kind === 'rise') { place(o, { s: db * mix(1, 1.3, e), pull: e, d: life(prev) }); fade(o, 1); place(q, { s: dn * mix(2.6, 1, 1 - Math.pow(1 - e, 2)), pull: 1 - e }); fade(q, step(0, .5, e)); }
      }
      busy = false;
      if (L.k === 'above') { // خط الطواف بيترسم لوحده أول ما الزائر يوصل، من غير سكرول زيادة
        if (moving) ringFrom = 0; else if (!ringFrom) ringFrom = performance.now();
        const t = ringFrom ? clamp((performance.now() - ringFrom - 250) / 4200) : 0, rings = q.el.querySelector('.fm-rings'), lap = Math.min(7, Math.floor(t * 7) + 1); busy = !!ringFrom && t < 1;
        if (rings && (ringAt !== t || rings.dataset.on !== '1')) { drawRings(rings, t, !moving); ringAt = t; rings.dataset.on = '1'; }
        if (count && lap !== lastTurn) { count.textContent = lap; lastTurn = lap; }
      }
      // القطار: الفيديو والساعة وخط الطريق بيمشوا مع بعض من أول ما الزائر يوصل
      const trip = refs.current.ride?.el?.querySelector('.once');
      if (trip) {
        if (L.k === 'ride' && !moving && near) { if (trip.paused && rideOn && !trip.ended) trip.play().catch(() => { rideFail = true; }); if (!rideOn) { rideOn = true; rideFail = false; trip.play().catch(() => { rideFail = true; }); } }
        else if (rideOn && !(moving && prev.k === 'ride')) { rideOn = false; trip.pause(); trip.currentTime = 0; }
        if (L.k === 'ride') { const t = rideFail ? 1 : clamp(trip.currentTime / ((trip.duration || 9) * .62)), m = Math.round(t * 135); if (m !== mins) { mins = m; clock.textContent = Math.floor(m / 60) + ':' + String(m % 60).padStart(2, '0'); } rail.style.setProperty('--r', t); busy = rideOn && !rideFail && !trip.ended; }
      }
      if (route) {
        const here = L.k === 'night', out = moving && prev.k === 'night', show = here ? (moving ? step(.7, 1, e) : 1) : out ? 1 - step(0, .45, e) : 0; route.style.opacity = show; route.style.visibility = show ? 'visible' : 'hidden';
        if (here && moving) nightFrom = 0; else if (here && !nightFrom) nightFrom = performance.now();
        const t = out ? 1 : here && nightFrom ? clamp((performance.now() - nightFrom - 300) / 8000) : 0; if (here && nightFrom && t < 1) busy = true;
        if (show && (t !== nightAt || route.dataset.w !== W + 'x' + H)) { const n = drawRoute(route, t, W, H); nightAt = t; route.dataset.w = W + 'x' + H; if (n !== leg) { leg = n; day.querySelector('b').textContent = DAYS[n][0]; day.querySelector('small').textContent = DAYS[n][1]; } }
      }
      const spoken = p >= L.c - (moving ? .22 : 0) || !moving ? i : p < L.a + .12 ? i - 1 : -1;
      const lite = moving ? (plate(L) ? e > .55 : plate(prev) && e < .56) : plate(L);
      st.classList.toggle('lite', lite); st.classList.toggle('bare', lite || (moving && plate(prev) && e < .8)); document.documentElement.classList.toggle('film-lite', lite && near);
      texts.forEach((t, n) => t.classList.toggle('on', n === spoken));
      segs.forEach((el, n) => el.style.setProperty('--f', clamp((p - line[n].a) / ((line[n + 1]?.a ?? total) - line[n].a))));
      bar.style.transform = `scale(${W < 900 ? p / total : 1},${W < 900 ? 1 : p / total})`;
      if (i !== active) { active = i; setNow(i); setSeen(s => Math.max(s, i)); st.querySelectorAll('video.clip').forEach(v => { const on = v.closest('.fm-shot').dataset.k === L.k || line[i + 1]?.k === v.closest('.fm-shot').dataset.k; on ? v.play().catch(() => {}) : v.pause(); }); if (!manual || line[i + 1]?.k === 'fly' || L.k === 'fly') loadFly(); }
    };
    const tick = () => {
      raf = 0; if (manual && !near) return;
      if (tween) {
        const t = clamp((performance.now() - tween.at) / tween.ms), e = t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
        P = mix(tween.from, goal, e); if (t >= 1) { P = goal; tween = null; } paint(P); if (tween || busy) kick(); return;
      }
      const d = goal - P; P = P < 0 || Math.abs(d) < .001 || Math.abs(d) > 2.5 ? goal : P + d * .16; paint(P); if (P !== goal || (busy && near)) kick();
    };
    const kick = () => { if (!raf) raf = requestAnimationFrame(tick); };
    const read = () => {
      const top = -root.current.getBoundingClientRect().top;
      // الهيدر بيبقى شفاف والأزرار العايمة بتستخبى طول ما المشهد مالي الشاشة
      if (manual) { document.documentElement.classList.toggle('in-film', top > -70 && top < H * .55); if (near) kick(); return; } 
      goal = clamp(top / H, 0, total); if (near) kick(); document.documentElement.classList.toggle('in-film', top > -70 && top < total * H + H * .5);
    };
    const moved = () => read();
    api.current = { to: i => {
      if (!line[i]) return;
      if (!manual) return scrollTo({ top: root.current.getBoundingClientRect().top + scrollY + rest(line[i]) * H, behavior: Math.abs(i - active) > 2 ? 'instant' : 'smooth' });
      // A click advances one cinematic chapter, not the document. A far jump
      // goes straight to the chosen chapter, rather than playing unwanted scenes.
      rows.forEach((_, n) => { if (Math.abs(n - i) <= 2) have.current.add(n); });
      setSeen(s => Math.max(s, i)); const next = rest(line[i]), at = stops.indexOf(i) - stops.indexOf(via(active) ? active + 1 : active);
      if (line[i].k === 'fly' || line[i + 1]?.k === 'fly' || line[i - 1]?.k === 'fly') loadFly();
      // للمحطة اللي بعدها الكاميرا بتمشي، وللبعيدة أو للرجوع بنروح على طول (تلاشي سريع)
      if (P >= 0 && at === 1) tween = { from: P, at: performance.now(), ms: 1150 + 750 * Math.max(0, next - P - 1) };
      else { tween = null; P = -1; st.classList.remove('cutin'); void st.offsetWidth; st.classList.add('cutin'); }
      goal = next; kick();
      const box = root.current.getBoundingClientRect(); if (Math.abs(box.top) > 40) scrollTo({ top: box.top + scrollY, behavior: 'smooth' });
    }, redraw: () => { P = P < 0 ? P : P + 1e-6; kick(); } };
    const io = new IntersectionObserver(([e]) => {
      near = e.isIntersecting;
      if (near) { setSeen(s => Math.max(s, 0)); if (manual && active >= 0) st.querySelectorAll('video.clip').forEach(v => { if (v.closest('.fm-shot').dataset.k === line[active]?.k || v.closest('.fm-shot').dataset.k === line[active+1]?.k) v.play().catch(() => {}); }); read(); kick(); }
      else if (manual) { st.querySelectorAll('video').forEach(v => v.pause()); cancelAnimationFrame(raf); raf = 0; }
    }, manual ? {threshold:.07} : {rootMargin:'80% 0px'});
    io.observe(root.current); size(); document.fonts?.load('700 100px "IBM Plex Sans Arabic"', rows.map(x => x.n || '').join('') || '0').then(() => { if (!dead && stage.current && line.some(plateOf)) size(); }); read(); addEventListener('scroll', moved, { passive: true }); addEventListener('resize', size);
    // عمق خفيف: المشهد بيتحرك مع الماوس كام بيكسل، كأنك بتلف راسك
    const shots = st.querySelector('.fm-shots'); let px = 0, py = 0, tx = 0, ty = 0, look = 0;
    const sway = () => { px += (tx - px) * .07; py += (ty - py) * .07; shots.style.transform = `translate3d(${(px * -14).toFixed(2)}px,${(py * -9).toFixed(2)}px,0) scale(1.028)`; look = Math.abs(tx - px) + Math.abs(ty - py) > .002 ? requestAnimationFrame(sway) : 0; };
    const aim = e => { const b = st.getBoundingClientRect(); tx = ((e.clientX - b.left) / b.width - .5) * 2; ty = ((e.clientY - b.top) / b.height - .5) * 2; if (!look) look = requestAnimationFrame(sway); };
    const fine = matchMedia('(hover: hover) and (pointer: fine)').matches; if (fine) st.addEventListener('pointermove', aim, { passive: true });
    return () => { dead = true; cancelAnimationFrame(look); st.removeEventListener('pointermove', aim); frames.forEach(b => b?.close?.()); io.disconnect(); cancelAnimationFrame(raf); st.querySelectorAll('video').forEach(v => v.pause()); removeEventListener('scroll', moved); removeEventListener('resize', size); document.documentElement.classList.remove('in-film', 'film-lite'); };
  }, [flat, line, manual]);
  useEffect(() => { api.current?.redraw(); }, [seen, now]);

  if (flat && manual && !editing) return <Sec k={secKey} id="journey" tabIndex={-1} className="fm-manual-static" aria-label={label}>
    <Flat key={rows[now].id} r={rows[now]} i={now} end={now === rows.length-1} extra={end} head={head}/>
    <div className="fm-manual-controls"><button type="button" disabled={!now} onClick={() => setNow(n=>n-1)}><Icon name="arrow" className="fm-back"/><T>السابق</T></button>
      <div className="fm-manual-chapters" aria-label="محطات الرحلة">{rows.map((r,i)=><button key={r.id} type="button" aria-current={i===now?'step':undefined} onClick={()=>setNow(i)}>{r.tab||r.t}</button>)}</div>
      <button type="button" onClick={()=>now<rows.length-1?setNow(n=>n+1):goTo(skip[0])}><T>{now<rows.length-1?'التالي':skip[1]}</T><Icon name="arrow"/></button></div>
  </Sec>;
  if (flat) return (
    <Sec k={secKey} className="fm-flat" id="journey" tabIndex={-1} aria-label={label}>
      {rows.map((r, i) => <Flat key={r.id} r={r} i={i} end={i === rows.length - 1} extra={end} head={head} />)}
      {!given && <Add to={'lists.' + listKey} label="مشهد" />}
    </Sec>
  );
  // نحمّل المشاهد القريبة من الزائر بس، عشان لو نط لمحطة بعيدة صورتها تيجي الأول
  if (manual || seen >= 0) rows.forEach((_, i) => { if (i >= now - 1 && i <= now + 3) have.current.add(i); });
  const last = rows.length - 1, spot = stops.indexOf(via(now) ? now + 1 : now), go = n => stops[n] !== undefined && api.current?.to(stops[n]), upcoming = rows[stops[spot + 1]];
  const keys = e => { const d = { ArrowLeft: 1, ArrowRight: -1 }[e.key]; if (d && manual && !e.target.closest('input,select,textarea')) { e.preventDefault(); go(spot + d); } };
  const down = e => { touch.current = [e.touches[0].clientX, e.touches[0].clientY]; };
  const up = e => { const t = touch.current; touch.current = null; if (!t || !manual) return; const x = e.changedTouches[0].clientX - t[0], y = e.changedTouches[0].clientY - t[1]; if (Math.abs(x) > 54 && Math.abs(x) > Math.abs(y) * 1.6) go(spot + (x > 0 ? 1 : -1)); };
  return (
    <Sec k={secKey} id="journey" tabIndex={-1} className={'fm' + (manual ? ' fm-full' : '')} aria-label={label}>
      <div ref={root} className="fm-run" style={{ '--run': manual ? 1 : total + 1 }}>
        <div className="fm-stage" ref={stage} onKeyDown={keys} onTouchStart={down} onTouchEnd={up}>
          <div className="fm-shots" aria-hidden="true">{rows.map((r, i) => <Shot key={r.id} r={r} k={r.k} load={have.current.has(i)} live={i === now || i === now + 1 || (i === now - 1 && !manual)} set={(k, v) => { refs.current[k] = v; api.current?.redraw(); }} />)}{rows.some(r => r.k === 'night') && <canvas className="fm-route" />}</div>
          <div className="fm-shade" aria-hidden="true" />
          {rows.map((r, i) => <div key={r.id} aria-hidden={now !== i} inert={now !== i ? true : undefined} className={'fm-text k-' + r.k + (shot[r.k]?.plate ? ' plate' : '')} onFocus={e => { if (e.target.matches(':focus-visible') && i !== now) api.current?.to(i); }}><Words r={r} i={i} k={r.k} end={i === rows.length - 1} extra={end} head={head} /></div>)}
          <nav className="fm-thread" aria-label="محطات الرحلة">
            <u aria-hidden="true"><i /></u>
            <ol>{rows.map((r, i) => via(i) ? <li key={r.id} hidden /> : <li key={r.id}><button type="button" className={i === now ? 'on' : i < now ? 'past' : ''} aria-current={i === now ? 'step' : undefined} aria-label={r.tab || r.t} onClick={() => api.current?.to(i)}><span>{r.tab || r.t}</span></button></li>)}</ol>
            <p className="fm-now" aria-hidden="true"><b>{rows[stops[spot]]?.tab}</b><span dir="ltr">{spot + 1} / {stops.length}</span></p>
          </nav>
          {!manual && now < last && <button type="button" className="fm-next" onClick={() => api.current?.to(now + 1)}><T>التالي</T><Icon name="arrow" size={20} className="down" /></button>}
          {manual ? <div className="fm-steer">
            <button type="button" className="fm-prev" disabled={!spot} aria-label="المشهد السابق" onClick={() => go(spot - 1)}><Icon name="arrow" size={22} className="fm-back" /></button>
            {upcoming ? <button type="button" className="fm-go" onClick={() => go(spot + 1)}><span><small><T>التالي</T></small><b>{upcoming.tab || upcoming.t}</b></span><i><Icon name="arrow" size={26} /></i></button>
              : <button type="button" className="fm-go" onClick={() => go(0)}><span><small><T>أعد المشاهدة</T></small><b>{rows[0].tab}</b></span><i><Icon name="arrow" size={26} className="fm-back" /></i></button>}
          </div> : null}
          <button type="button" className="fm-skip" onClick={() => goTo(skip[0])}><T>{skip[1]}</T><Icon name="arrow" size={17} className="down" /></button>
        </div>
      </div>
    </Sec>
  );
}
function Flat({ r, i, end, extra, head }) {
  const m = useMedia(r.img, { p: picPath(r) });
  return <article className={'fm-still' + (r.n ? ' num' : '')} {...at(r)}>{r.n && <b className="fm-n" aria-hidden={!editing}><R o={r} f="n" /></b>}{m.src && <img src={m.src} alt="" loading="lazy" style={m.pos ? { objectPosition: m.pos } : undefined} {...m.attrs} />}<Words r={r} i={i} k="" end={end} extra={extra} head={head} /></article>;
}

/* نوافذ التفاصيل: القسم الكامل يفتح فوق الرحلة، ويرجع الزائر لنفس المكان لما يقفل */
export function Sheets({ items }) {
  const [open, setOpen] = useState(null), box = useRef(null);
  useEffect(() => { const on = e => { if (items[e.detail]) setOpen(e.detail); }; addEventListener('pg-open', on); return () => removeEventListener('pg-open', on); }, [items]);
  useEffect(() => { if (open && !box.current.open) box.current.showModal(); }, [open]);
  if (editing) return Object.values(items).map(([, node], i) => <React.Fragment key={i}>{node}</React.Fragment>);
  return open && <dialog className="fs" ref={box} aria-label={items[open][0]} onClose={() => setOpen(null)} onClick={e => { if (e.target === box.current) box.current.close(); }}>
    <div className="fs-top"><b>{items[open][0]}</b><button type="button" onClick={() => box.current.close()}><T>ارجع إلى الرحلة</T><Icon name="close" size={20} /></button></div>
    <div className="fs-body">{items[open][1]}</div>
  </dialog>;
}
