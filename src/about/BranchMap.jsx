import React, { useEffect, useRef, useState } from 'react';

/* خريطة الفروع: Canvas واحد. من بعيد شمال مصر (Natural Earth) وطرق المدن، ومن قريب شوارع ومباني حقيقية حوالين كل فرع (OpenStreetMap).
   نقطة كل فرع هي نقطة المكان نفسه على Google Maps من الرابط المعتمد (link). لو الرابط اتغير من اللوحة، الخريطة ماتقربش على مكان قديم.
   الملفات: public/data/branches-map.json و branches-near.json. الإحداثيات بالكيلومتر. */
const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
const smooth = (a, b, v) => { const t = Math.max(0, Math.min(1, (v - a) / (b - a))); return t * t * (3 - 2 * t); };
const path = (lines, q, close) => { const p = new Path2D(); for (const l of lines) { let x = 0, y = 0; for (let i = 0; i < l.length; i += 2) { x += l[i]; y += l[i + 1]; i ? p.lineTo(x / q, y / q) : p.moveTo(x / q, y / q); } if (close) p.closePath(); } return p; };

// أقصر طيران مريح بين مكانين على الخريطة (van Wijk & Nuij)، نفس معادلة d3.interpolateZoom
function flight([x0, y0, w0], [x1, y1, w1]) {
  const r = Math.SQRT2, dx = x1 - x0, dy = y1 - y0, d2 = dx * dx + dy * dy;
  if (d2 < 1e-6) { const S = Math.log(w1 / w0) / r; return { S: Math.abs(S), at: t => [x0 + t * dx, y0 + t * dy, w0 * Math.exp(r * t * S)] }; }
  const d1 = Math.sqrt(d2), b0 = (w1 * w1 - w0 * w0 + 4 * d2) / (4 * w0 * d1), b1 = (w1 * w1 - w0 * w0 - 4 * d2) / (4 * w1 * d1);
  const r0 = Math.log(Math.sqrt(b0 * b0 + 1) - b0), r1 = Math.log(Math.sqrt(b1 * b1 + 1) - b1), S = (r1 - r0) / r;
  return { S: Math.abs(S), at: t => { const s = t * S, c = Math.cosh(r0), u = w0 / (2 * d1) * (c * Math.tanh(r * s + r0) - Math.sinh(r0)); return [x0 + u * dx, y0 + u * dy, w0 * c / Math.cosh(r * s + r0)]; } };
}

const LAND = '#FBEBD6', LINE = 'rgba(190,125,40,', FONT = "'IBM Plex Sans Arabic',sans-serif";

export function BranchMap({ branches, selected, onPick, children }) {
  const box = useRef(null), canvas = useRef(null), pins = useRef({}), data = useRef(null), view = useRef(null), raf = useRef(0), pick = useRef(selected), rows = useRef(branches), signs = useRef({});
  const [ready, setReady] = useState(false), [there, setThere] = useState(''); pick.current = selected; rows.current = branches;

  // المدينة معروفة على الخريطة لو رابطها هو نفس الرابط اللي طلعت منه النقطة
  const known = id => { const c = id && data.current?.city[id], r = rows.current.find(x => x[2] === id); return c && r && (!r[3] || r[3] === c.link) ? c : null; };
  // المساحة الفاضية اللي الدبوس بيقف في نصها، بعيد عن الكارت
  const free = () => { const W = box.current.clientWidth, H = box.current.clientHeight, c = box.current.querySelector('.brm-card'), wide = c ? c.offsetWidth < W * .6 : W > 640; return { W, H, wide, cx: wide && c ? c.offsetLeft / 2 : W / 2, cy: !wide && c ? (c.offsetTop + 70) / 2 : H / 2 + 14 }; };
  const goal = id => {
    const { W, H, wide, cx, cy } = free(), c = known(id);
    if (!c) return wide ? [-13, -6, Math.max(236, 196 * W / H)] : [-3, -4, Math.max(206, 196 * W / H)];
    const s = wide ? 640 : 560; return [c.at[0] + (W / 2 - cx) / s, c.at[1] + (H / 2 - cy) / s, W / s];
  };
  // أسماء الشوارع: كل اسم بياخد أقرب مكان فاضي للفرع، مرة واحدة لكل مقاس
  const place = (id, g) => {
    const n = data.current.near?.[id], [vx, vy, vw] = goal(id), { W, H, wide, cx, cy } = free(), key = id + W + 'x' + H + Math.round(cx) + Math.round(cy); if (!n) return []; if (signs.current.key === key) return signs.current.list;
    const s = W / vw, right = wide ? cx * 2 - 10 : W, low = wide ? H : cy * 2 - 50, taken = [[cx, cy - 22, 46]], list = [];
    const put = (t, x, y, a, size, kind) => {
      g.font = `${kind ? 600 : 500} ${size}px ${FONT}`; const w = g.measureText(t).width, k = Math.max(1, Math.round(w / 26)), q = []; for (let i = 0; i <= k; i++) { const d = (i / k - .5) * w; q.push([x + Math.cos(a) * d, y + Math.sin(a) * d, size * .85]); }
      if (q.some(([px, py]) => px < 12 || px > right || py < (wide ? 20 : 62) || py > low) || q.some(([px, py, r]) => taken.some(([tx, ty, tr]) => (px - tx) ** 2 + (py - ty) ** 2 < (r + tr) ** 2))) return false;
      taken.push(...q); list.push({ t, a, size, kind, x: (x - W / 2) / s + vx, y: (y - H / 2) / s + vy }); return true;
    };
    n.names.forEach(([t, pts], i) => {
      const o = []; for (let j = 0; j < pts.length; j += 3) { const x = (pts[j] / 1000 - vx) * s + W / 2, y = (pts[j + 1] / 1000 - vy) * s + H / 2; let a = pts[j + 2]; if (a > 90) a -= 180; if (a < -90) a += 180; o.push([x, y, a * Math.PI / 180, Math.hypot(x - cx, y - cy)]); }
      o.sort((p, q) => p[3] - q[3]).some(([x, y, a]) => put(t, x, y, a, i ? 13 : 15, i ? 0 : 1));
    });
    n.spots.forEach(([t, x, y]) => put(t, (x / 1000 - vx) * s + W / 2, (y / 1000 - vy) * s + H / 2, 0, 13, 2));
    signs.current = { key, list }; return list;
  };
  const draw = () => {
    const c = canvas.current, d = data.current, v = view.current; if (!c || !d || !v) return;
    const W = box.current.clientWidth, H = box.current.clientHeight, dpr = Math.min(2, devicePixelRatio || 1), g = c.getContext('2d');
    if (c.width !== Math.round(W * dpr) || c.height !== Math.round(H * dpr)) { c.width = Math.round(W * dpr); c.height = Math.round(H * dpr); }
    const s = W / v[2], X = x => (x - v[0]) * s + W / 2, Y = y => (y - v[1]) * s + H / 2, near = smooth(6, 40, s), close = d.near ? smooth(90, 330, s) : 0, px = 1 / s;
    const line = (p, w, col) => { g.strokeStyle = col; g.lineWidth = w; g.stroke(p); };
    g.setTransform(dpr, 0, 0, dpr, 0, 0); g.fillStyle = '#fff'; g.fillRect(0, 0, W, H);
    g.setTransform(s * dpr, 0, 0, s * dpr, X(0) * dpr, Y(0) * dpr); g.lineJoin = g.lineCap = 'round';
    g.fillStyle = LAND; if (near < 1) { g.fill(d.land); line(d.land, 1.1 * px, LINE + '.5)'); g.fillStyle = '#fff'; g.fill(d.lake); line(d.lake, 1.1 * px, LINE + '.5)'); g.globalAlpha = 1 - near; line(d.river, 1.7 * px, LINE + '.65)'); g.globalAlpha = 1; } else g.fillRect(v[0] - v[2], v[1] - v[2], v[2] * 2, v[2] * 2);
    for (const [id, a] of Object.entries(d.city)) {
      if (Math.abs(X(a.at[0]) - W / 2) > W / 2 + 16 * s || Math.abs(Y(a.at[1]) - H / 2) > H / 2 + 10 * s) continue;
      if (near > 0) { g.globalAlpha = near; g.fillStyle = '#fff'; g.fill(a.water); line(a.water, px, LINE + '.4)'); g.fillStyle = LAND; g.fill(a.isle); g.globalAlpha = 1; }
      const n = d.near?.[id];
      if (close < 1 || !n) { g.globalAlpha = n ? 1 - close : 1; [['.85)', .5, 2.5], ['.6)', .36, 1.5], ['.36)', .22, .9]].forEach(([o, far, by], i) => line(a.roads[i], (far + (by - far) * near) * px, LINE + o)); g.globalAlpha = 1; }
      if (close > 0 && n) {
        g.globalAlpha = close; g.fillStyle = 'rgba(239,200,125,.34)'; g.fill(n.green); g.fillStyle = '#F4DDBB'; g.fill(n.built); line(n.built, .7 * px, LINE + '.2)');
        const wide = [.0082, .0115, .0165]; n.roads.forEach((r, i) => line(r, wide[i] + 1.6 * px, LINE + ['.3)', '.42)', '.55)'][i])); n.roads.forEach((r, i) => line(r, wide[i], i === 2 ? '#FFF3E0' : '#fff'));
        if (id === pick.current) { line(n.street, .0165 + 1.6 * px, '#D9832A'); line(n.street, .0165, '#F6B968'); }
        g.globalAlpha = 1;
      }
    }
    const id = pick.current, text = d.near && known(id) ? smooth(330, 540, s) : 0;
    if (text > 0) {
      g.textAlign = 'center'; g.textBaseline = 'middle'; g.direction = 'rtl'; g.globalAlpha = text;
      for (const l of place(id, g)) { g.setTransform(dpr, 0, 0, dpr, X(l.x) * dpr, Y(l.y) * dpr); g.rotate(l.a); g.font = `${l.kind ? 600 : 500} ${l.size}px ${FONT}`; g.lineWidth = 4; g.strokeStyle = l.kind === 1 ? '#F6B968' : 'rgba(255,248,238,.94)'; g.strokeText(l.t, 0, 0); g.fillStyle = l.kind === 1 ? '#000' : l.kind ? '#8a4a00' : '#4d3820'; g.fillText(l.t, 0, 0); }
      g.globalAlpha = 1;
    }
    for (const [k, el] of Object.entries(pins.current)) { const a = known(k)?.at; if (!el) continue; const x = a ? X(a[0]) : -99, y = a ? Y(a[1]) : -99, out = x < 4 || x > W - 4 || y < 24 || y > H - 4 || near > .5 && k !== id; el.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px)`; el.style.visibility = out ? 'hidden' : 'visible'; }
  };
  const fly = id => {
    cancelAnimationFrame(raf.current); setThere(''); const to = goal(id), from = view.current;
    if (!from || calm()) { view.current = to; draw(); setThere(id); return; }
    const f = flight(from, to), ms = Math.max(900, Math.min(2600, f.S * 420)); let t0 = 0;
    const tick = now => { t0 ||= now; const t = Math.min(1, (now - t0) / ms), e = t * t * t * (t * (t * 6 - 15) + 10); view.current = t < 1 ? f.at(e) : to; draw(); if (t < 1) raf.current = requestAnimationFrame(tick); else setThere(id); };
    raf.current = requestAnimationFrame(tick);
  };
  useEffect(() => {
    let live = true; const el = box.current, get = async f => { const r = await fetch('data/' + f); if (!r.ok) throw 0; return r.json(); };
    let begun = false;
    const load = async () => {
      if (begun || !live) return; begun = true;
      try {
        const j = await get('branches-map.json'); if (!live) return; const [q, k] = j.q;
        data.current = { land: path(j.land, q, true), river: path(j.river, q), lake: path(j.lake, q, true), city: Object.fromEntries(Object.entries(j.city).map(([id, c]) => [id, { at: c.at, link: c.link, roads: c.roads.map(x => path(x, k)), water: path(c.water, k, true), isle: path(c.isle, k, true) }])) };
        view.current = goal(''); setReady(true); draw(); if (pick.current) fly(pick.current);
        const n = await get('branches-near.json'); if (!live) return;
        data.current.near = Object.fromEntries(Object.entries(n.city).map(([id, c]) => [id, { built: path(c.b, n.q, true), green: path(c.g, n.q, true), roads: c.r.map(x => path(x, n.q)), street: path(c.s, n.q), names: c.l, spots: c.p }])); draw();
        document.fonts?.load(`500 13px ${FONT}`, 'شارع').then(() => { if (live) { signs.current = {}; draw(); } }).catch(() => {});
      } catch { /* من غير الخريطة: الأزرار والعناوين والاتجاهات تفضل شغالة */ }
    };
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { io.disconnect(); load(); } }, { rootMargin: '900px' }); io.observe(el); const soon = setTimeout(load, 2500);
    const ro = new ResizeObserver(() => { if (data.current) { cancelAnimationFrame(raf.current); view.current = goal(pick.current); draw(); setThere(pick.current); } }); ro.observe(el);
    return () => { live = false; clearTimeout(soon); io.disconnect(); ro.disconnect(); cancelAnimationFrame(raf.current); };
  }, []);
  const first = useRef(true);
  useEffect(() => { if (first.current) { first.current = false; return; } if (data.current) fly(selected); }, [selected]);

  return (
    <div className={'brm-map' + (ready ? ' ready' : '') + (selected ? ' zoomed' : '')} ref={box}>
      <canvas ref={canvas} aria-hidden="true" />
      {branches.map(([name, , id]) => <button key={id} type="button" ref={el => { pins.current[id] = el; }} className={'brm-pin' + (selected === id ? ' on' : '') + (there === id ? ' here' : '')} data-at={id} tabIndex={selected ? -1 : 0} onClick={() => onPick(id)} aria-label={'اعرض فرع ' + name + ' على الخريطة'}><i aria-hidden="true"><svg viewBox="0 0 32 42"><path d="M16 1.5C8 1.5 1.5 7.9 1.5 15.9 1.5 26.6 16 40.5 16 40.5s14.5-13.9 14.5-24.6C30.5 7.9 24 1.5 16 1.5z" /><circle cx="16" cy="15.8" r="5.6" /></svg></i><span>{name}</span></button>)}
      {children}
    </div>
  );
}
