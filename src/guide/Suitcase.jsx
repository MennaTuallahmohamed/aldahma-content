import React, { forwardRef, useEffect, useImperativeHandle, useRef, useState } from 'react';
import frames from './bag-frames.json';

/* الشنطة: موديل ثلاثي الأبعاد مرندر مسبقًا (public/images/bag)، والموقع بيركّب اللقطات على canvas واحد.
   مفيش WebGL ولا مكتبات، فبتشتغل بنفس الشكل على أي موبايل.
   الترتيب من تحت لفوق: ظل الأرض، الشنطة، الحاجات اللي جواها، ظل الغطاء، الغطاء (أو الغطاء ومعاه الأوراق).
   at = زمن المشهد: من 0 لـ 1 القفلين بيتفتحوا، ومن 1 لـ 2 الغطاء بيتفتح، ومن 0 لـ -1 الشنطة المقفولة بتقف على عجلها. */
const [W, H] = frames.size, LAST = frames.lid.length - 1, STAND = frames.stand.length;
const ROOT = 'images/bag/';
const small = () => typeof matchMedia !== 'undefined' && matchMedia('(max-width: 760px)').matches;
const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
const pad = n => String(n).padStart(2, '0');
const cache = new Map();
function picture(url) {
  if (!cache.has(url)) cache.set(url, new Promise((ok, no) => { const i = new Image(); i.decoding = 'async'; i.onload = () => { i.ready = true; ok(i); }; i.onerror = () => { cache.delete(url); no(new Error(url)); }; i.src = url; }).then(i => { cache.get(url).img = i; return i; }));
  return cache.get(url);
}
const got = url => cache.get(url)?.img;
const smooth = t => t * t * (3 - 2 * t), clamp = (x, a, b) => Math.min(b, Math.max(a, x));
export const inLid = id => !!frames.items[id]?.lid;
export const artOf = id => frames.items[id] ? ROOT + 'items/' + id + '.webp' : ROOT + 'items/custom.webp';
export const ratioOf = id => { const s = frames.solo[id] || frames.solo.custom; return s[0] / s[1]; };
const artId = id => frames.items[id] ? id : 'custom';

export const Suitcase = forwardRef(function Suitcase({ packed, open, done, onReady, onSettled, onPick, label }, ref) {
  const box = useRef(null), canvas = useRef(null), at = useRef(open ? 2 : 0), raf = useRef(0), dir = useRef(null);
  const shown = useRef(new Map()), hold = useRef(new Set()), nudge = useRef(0);
  const [failed, setFailed] = useState(false);
  if (dir.current === null) dir.current = ROOT + (small() ? 'sm/' : 'lg/');
  const u = name => dir.current + name + '.webp';
  const live = useRef({}); live.current = { packed, open, done };

  function paint() {
    const c = canvas.current; if (!c) return;
    const g = c.getContext('2d'), s = c.width / W, t = at.current;
    const put = (url, bx, a = 1) => { const i = got(url); if (!i || a <= 0) return !!i; g.globalAlpha = Math.min(1, a); if (bx) g.drawImage(i, bx[0] * s, bx[1] * s, bx[2] * s, bx[3] * s); else g.drawImage(i, 0, 0, W * s, H * s); g.globalAlpha = 1; return true; };
    g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, c.width, c.height);
    if (t < 0) { // واقفة على عجلها
      const k = Math.round(-t * STAND);
      if (k > 0) { put(u('stand-' + pad(k)), frames.stand[k - 1]); return; }
    }
    // المقفولة بتفضل في نص المساحة، ومع الفتح بتنزل لمكانها عشان الغطاء ياخد فوق
    const lift = t <= 1 ? 1 : 1 - smooth(clamp((t - 1) / .75, 0, 1));
    const shake = nudge.current ? Math.sin(nudge.current * Math.PI) * 5 * s : 0;
    g.setTransform(1, 0, 0, 1, 0, -lift * 128 * s + shake);
    if (t <= 1) {
      put(u('closed'));
      const k = Math.ceil(clamp(t, 0, 1) * 4); if (k > 0) put(u('latch-' + (k - 1)), frames.latch[k - 1]);
      return;
    }
    const f = clamp(t - 1, 0, 1), wide = f * 110;
    put(ROOT + 'floor-0.webp', null, 1 - f * 2); put(ROOT + 'floor-55.webp', null, 1 - Math.abs(f - .5) * 2); put(ROOT + 'floor-110.webp', null, f * 2 - 1);
    put(u('base'));
    const list = [...shown.current]; let docs = 0;
    for (const [id, a] of list) if (!inLid(id)) put(u('in-' + id), frames.items[id].box, a); else if (a > .98) docs++;
    put(ROOT + 'shade.webp', null, 1 - smooth(clamp((wide - 18) / 80, 0, 1)));
    const k = Math.round(f * LAST), all = docs >= frames.docs.length && got(u('full-' + pad(k)));
    put(u((all ? 'full-' : 'lid-') + pad(k)), all ? frames.full[k] : frames.lid[k]);
    if (!all && f > .97) for (const [id, a] of list) if (inLid(id)) put(u('in-' + id), frames.items[id].box, a);
  }
  const queue = () => { cancelAnimationFrame(raf.current); raf.current = requestAnimationFrame(paint); };

  // زمن واحد بيتحرك لهدف، فلو الزائر داس تاني في النص الحركة بترجع من مكانها
  const run = useRef(null);
  function go(to, ms, ease = x => x) {
    return new Promise(ok => {
      run.current?.stop(); const from = at.current; if (calm()) { at.current = to; queue(); return ok(true); }
      let id = 0, t0 = 0, on = true; run.current = { stop: () => { on = false; cancelAnimationFrame(id); ok(false); } };
      const step = t => { if (!on) return; t0 ||= t; const p = Math.min(1, (t - t0) / ms); at.current = from + (to - from) * ease(p); paint(); if (p < 1) id = requestAnimationFrame(step); else { run.current = null; ok(true); } };
      id = requestAnimationFrame(step);
    });
  }
  const need = kind => Promise.all((kind === 'open' ? [...frames.latch.map((_, i) => u('latch-' + i)), u('base'), ...['floor-0', 'floor-55', 'floor-110', 'shade'].map(n => ROOT + n + '.webp'), ...frames.lid.map((_, i) => u('lid-' + pad(i)))]
    : kind === 'full' ? frames.full.map((_, i) => u('full-' + pad(i))) : frames.stand.map((_, i) => u('stand-' + pad(i + 1)))).map(picture));
  const lidEase = p => p < .5 ? 2 * p * p : 1 - Math.pow(-2 * p + 2, 2.6) / 2;

  const play = useRef(0);
  async function sequence(o, fin) {
    const me = ++play.current, mine = () => me === play.current;
    try {
      if (o) {
        await need('open'); if (!mine()) return;
        if (at.current < 0) { if (!await go(0, 700, smooth)) return; }
        if (at.current < 1 && !await go(1, 620)) return;
        if (!await go(2, 1500, lidEase)) return;
        need('full').catch(() => {});
      } else {
        await Promise.all([need('open'), need('full').catch(() => {}), fin ? need('stand') : null]); if (!mine()) return;
        if (at.current > 1 && !await go(1, 1350, lidEase)) return;
        if (at.current > 0 && !await go(0, 420)) return;
        if (fin && !await go(-1, 1300, smooth)) return;
      }
      if (mine()) onSettled?.(o ? 'open' : fin ? 'ready' : 'closed');
    } catch { if (mine()) { at.current = o ? 2 : fin ? -1 : 0; queue(); onSettled?.(o ? 'open' : fin ? 'ready' : 'closed'); } }
  }

  useEffect(() => { // المقاس، وأول لقطة
    const c = canvas.current, size = () => { const w = box.current?.clientWidth || 0; if (!w) return; c.width = Math.round(Math.min(W * .86, w * Math.min(2, devicePixelRatio || 1))); c.height = Math.round(c.width * H / W); paint(); };
    const ro = new ResizeObserver(size); ro.observe(box.current); size();
    picture(u('closed')).then(() => { queue(); onReady?.(); }, () => setFailed(true));
    if (live.current.open) need('open').then(queue, () => {}); 
    return () => { ro.disconnect(); cancelAnimationFrame(raf.current); run.current?.stop(); play.current++; };
  }, []);
  const first = useRef(true);
  useEffect(() => { if (first.current) { first.current = false; if (!open && !done) return; if (open && at.current === 2) { need('open').then(() => { queue(); onSettled?.('open'); need('full').catch(() => {}); }, () => {}); return; } } sequence(open, done); }, [open, done]);
  useEffect(() => { // الحاجات اللي جوه بتظهر وتختفي بهدوء
    const want = new Set(packed.map(artId)), ids = new Set([...want, ...shown.current.keys()]);
    let id = 0, last = 0, on = true;
    want.forEach(x => picture(u('in-' + x)).then(queue, () => {}));
    if (packed.length) picture(u('in-' + artId(packed[0])));
    const step = t => {
      if (!on) return; const d = last ? (t - last) / 170 : .1; last = t; let busy = false;
      for (const x of ids) { const goal = want.has(x) && !hold.current.has(x) ? 1 : 0, a = shown.current.get(x) || 0, n = calm() ? goal : goal > a ? Math.min(1, a + d) : Math.max(0, a - d); if (n > 0) shown.current.set(x, n); else shown.current.delete(x); if (n !== goal || want.has(x) && hold.current.has(x)) busy = true; }
      if (nudge.current) { nudge.current = Math.max(0, nudge.current - d * .55); busy = true; }
      if (!run.current) paint(); if (busy) id = requestAnimationFrame(step);
    };
    id = requestAnimationFrame(step); return () => { on = false; cancelAnimationFrame(id); };
  }, [packed.join('|')]);

  useImperativeHandle(ref, () => ({
    preload: () => need('open').catch(() => {}),
    warm: ids => ids.forEach(x => picture(u('in-' + artId(x))).catch(() => {})),
    // مكان الحاجة على الشاشة جوه الشنطة، عشان تطير له بالظبط
    slot(id) { const b = frames.items[artId(id)].at, r = canvas.current.getBoundingClientRect(), s = r.width / W; return { left: r.left + b[0] * s, top: r.top + b[1] * s, width: b[2] * s, height: b[3] * s }; },
    wait: id => { hold.current.add(artId(id)); },
    land: id => { hold.current.delete(artId(id)); nudge.current = 1; },
  }));

  // لمسة على حاجة جوه الشنطة بتخرّجها
  const hit = e => {
    const r = canvas.current.getBoundingClientRect(), x = (e.clientX - r.left) / r.width * W, y = (e.clientY - r.top) / r.width * W; let best = null, near = 1e9;
    for (const id of shown.current.keys()) { const b = frames.items[id].at, d = Math.hypot(x - b[0] - b[2] / 2, y - b[1] - b[3] / 2); if (x > b[0] && x < b[0] + b[2] && y > b[1] && y < b[1] + b[3] && d < near) { near = d; best = id; } }
    if (best) onPick(best);
  };
  return (
    <div className="sc" ref={box} role="img" aria-label={label} style={{ aspectRatio: W + ' / ' + H }}>
      <canvas ref={canvas} aria-hidden="true" className={onPick ? 'pickable' : ''} onClick={onPick ? hit : undefined} />
      {failed && <p className="sc-off">تعذّر تحميل صورة الشنطة. القائمة تعمل كالمعتاد.</p>}
    </div>
  );
});
