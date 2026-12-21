import React, { useEffect, useMemo, useRef, useState } from 'react';
import { ArchDefs, Icon } from '../ui';
import { Button, Modal, useAdmin } from './ui';
import { LONG_SIDE, assetName, editableUrl, loadImage, sizeText, toBlob, upload } from './media';
import { NEUTRAL, adjust, dragCrop, fitCrop, suggest } from './image-ops';
const presets = [['الأصل', NEUTRAL], ['دافي', { light: 4, contrast: 6, color: 8, warm: 30 }], ['غروب', { light: -2, contrast: 14, color: 22, warm: 48 }], ['صافي', { light: 8, contrast: 10, color: 14, warm: -10 }], ['ليل هادي', { light: -10, contrast: 12, color: -12, warm: -28 }], ['ناعم', { light: 10, contrast: -14, color: -8, warm: 10 }], ['أبيض وأسود', { light: 0, contrast: 12, color: -100, warm: 0 }]];
const sliders = [['light', 'الإضاءة'], ['contrast', 'التباين'], ['color', 'قوة الألوان'], ['warm', 'الدفا']];
const spots = [['tr', 'فوق يمين'], ['tl', 'فوق شمال'], ['br', 'تحت يمين'], ['bl', 'تحت شمال'], ['c', 'في النص']];

function draw(image, st, side, { crop = true, tune = true, logo } = {}) {
  const q = st.turn % 2, iw = image.naturalWidth, ih = image.naturalHeight, w = q ? ih : iw, h = q ? iw : ih, c = crop ? st.crop : { x: 0, y: 0, w: 1, h: 1 };
  const scale = Math.min(1, side / Math.max(w * c.w, h * c.h)), out = document.createElement('canvas'); out.width = Math.max(1, Math.round(w * c.w * scale)); out.height = Math.max(1, Math.round(h * c.h * scale));
  const x = out.getContext('2d', { willReadFrequently: true }); x.imageSmoothingQuality = 'high'; x.save();
  x.translate((w / 2 - c.x * w) * scale, (h / 2 - c.y * h) * scale); if (st.flip) x.scale(-1, 1); x.rotate(st.turn * Math.PI / 2); x.drawImage(image, -iw / 2 * scale, -ih / 2 * scale, iw * scale, ih * scale); x.restore();
  if (tune) { const d = x.getImageData(0, 0, out.width, out.height); adjust(d.data, st.tune); x.putImageData(d, 0, 0); }
  if (tune && st.logo.on && logo) {
    const lw = out.width * st.logo.size / 100, lh = lw * (logo.naturalHeight || 1) / (logo.naturalWidth || 1), m = out.width * .035, p = st.logo.spot, lx = p === 'c' ? (out.width - lw) / 2 : p[1] === 'r' ? out.width - lw - m : m, ly = p === 'c' ? (out.height - lh) / 2 : p[0] === 't' ? m : out.height - lh - m;
    x.globalAlpha = st.logo.alpha / 100; const g = lw * .1; x.fillStyle = '#fff'; x.beginPath(); x.roundRect(lx - g, ly - g, lw + g * 2, lh + g * 2, g); x.fill(); x.drawImage(logo, lx, ly, lw, lh);
  }
  return out;
}
const Canvas = ({ source, className, style }) => { const ref = useRef(null); useEffect(() => { const c = ref.current; c.width = source.width; c.height = source.height; c.getContext('2d').drawImage(source, 0, 0); }, [source]); return <canvas ref={ref} className={className} style={style} />; };

export default function ImageStudio({ src, ratio, onDone, onClose }) {
  const { draft, addMedia, toast } = useAdmin(), [image, setImage] = useState(null), [logo, setLogo] = useState(null), [error, setError] = useState(''), [tab, setTab] = useState('crop'), [busy, setBusy] = useState(false), [split, setSplit] = useState(50), [shape, setShape] = useState(0);
  const [st, setSt] = useState({ turn: 0, flip: false, crop: { x: 0, y: 0, w: 1, h: 1 }, tune: NEUTRAL, logo: { on: false, spot: 'br', size: 16, alpha: 90 } }), stage = useRef(null), drag = useRef(null);
  useEffect(() => { loadImage(editableUrl(src)).then(setImage, e => setError(e.message)); loadImage(editableUrl(draft.siteSettings.logo || 'logo.svg')).then(setLogo, () => {}); }, [src]);
  const size = image && (st.turn % 2 ? [image.naturalHeight, image.naturalWidth] : [image.naturalWidth, image.naturalHeight]);
  const set = p => setSt(s => ({ ...s, ...p }));
  const full = useMemo(() => image && tab === 'crop' ? draw(image, st, 1000, { crop: false }) : null, [image, st.turn, st.flip, st.tune, tab]);
  const after = useMemo(() => image && draw(image, st, 1000, { logo }), [image, st, logo]);
  const before = useMemo(() => image && tab !== 'crop' ? draw(image, st, 1000, { tune: false }) : null, [image, st.turn, st.flip, st.crop, tab]);
  const thumbs = useMemo(() => image ? presets.map(([n, tune]) => [n, tune, draw(image, { ...st, tune, logo: { on: false } }, 130)]) : [], [image, st.turn, st.flip, st.crop]);
  function shapeTo(r, turn = st.turn) { setShape(r); const [w, h] = turn % 2 ? [image.naturalHeight, image.naturalWidth] : [image.naturalWidth, image.naturalHeight]; return fitCrop(w, h, r === 'orig' ? w / h : r); }
  function down(e) { const handle = e.target.dataset.h; if (!handle) return; e.preventDefault(); e.currentTarget.setPointerCapture(e.pointerId); drag.current = { handle, x: e.clientX, y: e.clientY, crop: st.crop }; }
  function moved(e) { const d = drag.current; if (!d) return; const b = stage.current.getBoundingClientRect(), r = shape ? (shape === 'orig' ? size[0] / size[1] : shape) * size[1] / size[0] : 0; set({ crop: dragCrop(d.crop, d.handle, (e.clientX - d.x) / b.width, (e.clientY - d.y) / b.height, r) }); }
  function nudge(e) { const k = { ArrowLeft: [-.02, 0], ArrowRight: [.02, 0], ArrowUp: [0, -.02], ArrowDown: [0, .02] }[e.key]; if (k) { e.preventDefault(); set({ crop: dragCrop(st.crop, 'move', ...k, 0) }); } }
  async function save() {
    setBusy(true);
    try { const c = draw(image, st, LONG_SIDE, { logo }), b = await toBlob(c, .9), name = assetName(src).replace(/\.[^.]+$/, '') + ' معدلة.' + (b.type === 'image/webp' ? 'webp' : 'png'), m = await upload(new File([b], name, { type: b.type })); addMedia([m]); onDone(m.src); toast('اتحفظت نسخة جديدة بحجم ' + sizeText(m.size) + '. الأصل موجود زي ما هو.'); onClose(); } catch (e) { setError(e.message); setBusy(false); }
  }
  const ratios = [[0, 'حر'], ...(ratio ? [[ratio, 'مقاس مكانها']] : []), [1, 'مربع'], [3 / 4, 'طولي'], [4 / 3, 'عرضي'], [16 / 9, 'عريض'], ['orig', 'نسبة الأصل']];
  return <Modal title="استوديو الصور" className="studio" onClose={onClose} actions={<><Button onClick={() => { setShape(0); setSt({ turn: 0, flip: false, crop: { x: 0, y: 0, w: 1, h: 1 }, tune: NEUTRAL, logo: { ...st.logo, on: false } }); }}>رجّعي الأصل</Button><Button className="cms-primary" disabled={!image || busy} onClick={save}>{busy ? 'جاري الحفظ…' : 'حفظ واستخدام'}</Button></>}>
    <ArchDefs />{error && <p className="cms-error" role="alert">{error}</p>}
    {!image && !error ? <p className="cms-note">بنفتح الصورة…</p> : image && <div className="ims">
      <div className="ims-stage">{tab === 'crop' ? <div className="ims-crop" ref={stage} style={{ aspectRatio: size[0] + '/' + size[1], '--r': size[0] / size[1] }} onPointerDown={down} onPointerMove={moved} onPointerUp={() => { drag.current = null; }} onPointerCancel={() => { drag.current = null; }}><Canvas source={full} /><div className="ims-box" data-h="move" tabIndex={0} role="group" aria-label="مساحة القص. حرّكيها بالأسهم" onKeyDown={nudge} style={{ left: st.crop.x * 100 + '%', top: st.crop.y * 100 + '%', width: st.crop.w * 100 + '%', height: st.crop.h * 100 + '%' }}>{['tl', 'tr', 'bl', 'br'].map(h => <i key={h} data-h={h} />)}</div></div>
        : <div className="ims-split" style={{ '--r': after.width / after.height, aspectRatio: after.width + '/' + after.height }}><Canvas source={after} /><Canvas source={before} className="old" style={{ clipPath: `inset(0 ${100 - split}% 0 0)` }} /><i style={{ left: split + '%' }} /><span className="b">قبل</span><span className="a">بعد</span><input type="range" dir="ltr" min="0" max="100" value={split} aria-label="المقارنة بين قبل وبعد" onChange={e => setSplit(+e.target.value)} /></div>}</div>
      <div className="ims-side"><div className="cms-tabs" role="tablist">{[['crop', 'قص'], ['tune', 'ألوان'], ['logo', 'اللوجو']].map(([k, l]) => <button type="button" role="tab" key={k} aria-selected={tab === k} className={tab === k ? 'on' : ''} onClick={() => setTab(k)}>{l}</button>)}</div>
        {tab === 'crop' && <><div className="cms-chips">{ratios.map(([r, l]) => <button type="button" key={l} className={shape === r ? 'on' : ''} onClick={() => set({ crop: shapeTo(r) })}>{l}</button>)}</div><div className="cms-row"><Button onClick={() => { const turn = (st.turn + 1) % 4; set({ turn, crop: shapeTo(shape, turn) }); }}>لفّي الصورة</Button><Button onClick={() => set({ flip: !st.flip })}>اعكسيها</Button></div></>}
        {tab === 'tune' && <><Button className="cms-secondary" onClick={() => { const c = draw(image, st, 400, { tune: false }); set({ tune: suggest(c.getContext('2d').getImageData(0, 0, c.width, c.height).data) }); }}><Icon name="star" size={17} />حسّنيها تلقائي</Button><div className="ims-presets">{thumbs.map(([n, tune, c]) => <button type="button" key={n} className={JSON.stringify(tune) === JSON.stringify(st.tune) ? 'on' : ''} onClick={() => set({ tune })}><Canvas source={c} />{n}</button>)}</div>{sliders.map(([k, l]) => <label className="cms-range" key={k}><span>{l}<output>{st.tune[k]}</output></span><input type="range" min={-60} max={60} value={Math.max(-60, st.tune[k])} onChange={e => set({ tune: { ...st.tune, [k]: +e.target.value } })} /></label>)}</>}
        {tab === 'logo' && <><label className="cms-check"><input type="checkbox" checked={st.logo.on} onChange={e => set({ logo: { ...st.logo, on: e.target.checked } })} />حطّي لوجو الدهمة على الصورة</label>{st.logo.on && <><div className="cms-chips">{spots.map(([k, l]) => <button type="button" key={k} className={st.logo.spot === k ? 'on' : ''} onClick={() => set({ logo: { ...st.logo, spot: k } })}>{l}</button>)}</div>{[['size', 'الحجم', 8, 40], ['alpha', 'الوضوح', 20, 100]].map(([k, l, a, b]) => <label className="cms-range" key={k}><span>{l}<output>{st.logo[k]}%</output></span><input type="range" min={a} max={b} value={st.logo[k]} onChange={e => set({ logo: { ...st.logo, [k]: +e.target.value } })} /></label>)}</>}</>}
        <div className="ims-arch"><div className="arch"><i className="arch-dot" /><div className="arch-clip"><Canvas source={after} /></div></div><p>كده هتبان جوه قوس الموقع</p></div>
      </div></div>}
  </Modal>;
}
