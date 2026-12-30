import { registry } from './editable';
import './edit-bridge.css';

/* بيشتغل جوه معاينة اللوحة فقط: يحول الضغط على الموقع لرسائل للمحرر. المسودة نفسها ملك اللوحة. */
const send = (type, data = {}) => window.parent.postMessage({ type: 'dahma:' + type, ...data }, location.origin);
const ICON = { image: 'صورة', video: 'فيديو', text: 'نص' };
const names = { packages: 'باقة', 'home.slides': 'صورة رئيسية', 'home.stats': 'رقم', editorialServices: 'خدمة', editorialJourney: 'خطوة', editorialWhy: 'ميزة', gallery: 'صورة في المعرض', films: 'فيديو', faqs: 'سؤال', madinah: 'مزار', trips: 'برنامج', sheikhs: 'شيخ', camps: 'صورة مخيم', hotels: 'فندق', journeys: 'رحلة منفذة', offers: 'عرض', 'siteSettings.branches': 'فرع', 'lists.client-reviews': 'تقييم' };
let mode = 'edit', picked = null, hovered = null, typing = null, ui = null, pendingReveal = null;

const listOf = path => { const i = path.lastIndexOf('#'); return [path.slice(0, i), path.slice(i + 1)]; };
const rowsFor = path => { const key = /^lists\.([^#.]+)/.exec(path)?.[1]; return key ? registry.rows.get(key) : undefined; };
const visible = el => { for (let n = el, i = 0; n && n !== document.body && i < 7; n = n.parentElement, i++) { const s = getComputedStyle(n); if (s.opacity === '0' || s.visibility === 'hidden') return false; } return true; };
const secName = el => (el.querySelector('h1,h2,h3')?.innerText || el.innerText || 'قسم').replace(/\s+/g, ' ').trim().slice(0, 46) || 'قسم';
function section(el) {
  const s = el?.closest('[data-sec]'); if (!s) return null;
  const place = s.dataset.sec;
  return { place, block: place.startsWith('blocks#') ? place.slice(7) : null, after: s.dataset.place || place, title: secName(s), fixed: 'fixed' in s.dataset, noadd: 'noadd' in s.dataset, off: 'off' in s.dataset };
}
function item(el) {
  const i = el?.closest('[data-item]'); if (!i) return null;
  const [list, id] = listOf(i.dataset.item), r = rowsFor(list);
  return { list, id, label: names[list] || 'عنصر', rows: r?.rows, min: r?.min };
}
function describe(el) {
  const base = { item: item(el), section: section(el) };
  if (!el?.dataset?.e) return base;
  const addr = el.dataset.e, text = el.localName === 'ed-t', r = rowsFor(addr.slice(2));
  return { ...base, addr, kind: text ? 'text' : el.dataset.kind, value: text ? el.dataset.value : el.dataset.src, original: registry.original.get(addr), hidden: text ? 'empty' in el.dataset : 'hidden' in el.dataset, rows: r?.rows,
    ratio: text ? null : el.clientWidth / Math.max(1, el.clientHeight), pos: text ? null : getComputedStyle(el).objectPosition, count: text ? new Set([...document.querySelectorAll('[data-e]')].filter(x => x.dataset.e === addr && !x.closest('[aria-hidden=true]'))).size : 1 };
}
// العنصر اللي تحت المؤشر حتى لو فوقه طبقة شفافة
function find(x, y) {
  const stack = document.elementsFromPoint(x, y);
  for (const el of stack) { const t = el.closest('ed-t'); if (t && visible(t)) return t; }
  for (const el of stack) if (el.dataset?.e && visible(el)) return el;
  return stack.find(el => el.closest('[data-item],[data-sec]')) || null;
}

/* ---------- الإطارات والأزرار ---------- */
function build() {
  const host = document.createElement('div'); host.id = 'dahma-edit'; document.body.append(host);
  const root = host.attachShadow({ mode: 'open' });
  root.innerHTML = `<style>
  :host{all:initial;position:fixed;inset:0;z-index:2147483000;pointer-events:none;direction:rtl;font:600 13px/1.2 'IBM Plex Sans Arabic',Tahoma,sans-serif}
  .box{position:fixed;border-radius:6px;display:none;box-sizing:border-box}
  .hover{border:2px dashed #EE9421}.pick{border:2.5px solid #EE9421;box-shadow:0 0 0 4px #ee942133}.drop{border:3px dashed #EE9421;background:#ffe7ccb8;display:none;place-items:center;color:#000;font-size:17px;font-weight:700}
  .tag{position:absolute;top:-25px;right:-2px;background:#EE9421;color:#000;padding:4px 9px;border-radius:6px 6px 0 0;white-space:nowrap}
  .bar{position:fixed;display:none;pointer-events:auto;background:#fff;color:#000;border-radius:10px;box-shadow:0 8px 30px #0003,0 0 0 1px #0000000f;padding:4px;gap:2px;align-items:center;transform-origin:top right;max-width:96vw;flex-wrap:wrap}
  .bar b{padding:0 9px;font-weight:600;color:#6b6b6b;max-width:190px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
  button{all:unset;box-sizing:border-box;cursor:pointer;min-height:34px;min-width:34px;padding:7px 10px;border-radius:7px;text-align:center;white-space:nowrap}
  button:hover{background:#FFE7CC}button:focus-visible{outline:2px solid #000}button.main{background:#EE9421}button.del{color:#a61b1b}button:disabled{opacity:.35;cursor:default}
  i{width:1px;height:20px;background:#e3e3e3;margin:0 3px}
  </style><div class="box hover"><span class="tag"></span></div><div class="box pick"></div><div class="box drop">سيبي الصورة هنا</div><div class="bar tools" role="toolbar" aria-label="أدوات العنصر"></div><div class="bar sec" role="toolbar" aria-label="أدوات القسم"></div>`;
  const q = s => root.querySelector(s);
  root.addEventListener('click', e => { const b = e.target.closest('button'); if (b && !b.disabled) act(b.dataset.act, b.closest('.sec')); });
  ui = { host, hover: q('.hover'), tag: q('.tag'), pick: q('.pick'), drop: q('.drop'), tools: q('.tools'), sec: q('.sec'), zoom: 1 };
}
const btn = (act, label, cls = '', title = '') => `<button data-act="${act}" class="${cls}" title="${title}" aria-label="${title || label}">${label}</button>`;
function place(box, el, pad = 3) {
  const r = el?.isConnected ? el.getBoundingClientRect() : null;
  if (!r || (!r.width && !r.height)) { box.style.display = 'none'; return null; }
  Object.assign(box.style, { display: box === ui.drop ? 'grid' : 'block', left: r.left - pad + 'px', top: r.top - pad + 'px', width: r.width + pad * 2 + 'px', height: r.height + pad * 2 + 'px' }); return r;
}
let toolsHtml = '', secHtml = '', secEl = null;
function draw() {
  const el = picked && document.contains(picked.el) ? picked.el : null;
  const d = el && describe(el), t = [];
  if (d?.kind === 'text') { if (picked.panel) t.push(btn('focus', 'اكتبي', 'main')); if (d.hidden) t.push(btn('show', 'رجّعيه', 'main')); else t.push(btn('hide', 'مسح النص', 'del')); if (d.original !== undefined && d.value !== d.original && d.addr[0] === 't' && !d.hidden) t.push(btn('reset', 'النص الأصلي')); }
  else if (d?.kind) { t.push(btn('change', d.kind === 'video' ? 'غيّري الفيديو' : 'غيّري الصورة', 'main')); if (d.kind === 'image' && !d.hidden) t.push(btn('edit', 'تعديل')); t.push(d.hidden ? btn('show', 'رجّعيها') : btn('hide', 'مسح', 'del')); }
  if (d?.item) { if (t.length) t.push('<i></i>'); t.push(`<b>${d.item.label}</b>`, btn('up', '↑', '', 'قدّميه في الترتيب'), btn('down', '↓', '', 'أخّريه في الترتيب'), btn('copy', 'نسخ'), btn('fields', 'كل البيانات'), btn('remove', 'مسح ' + d.item.label, 'del')); }
  const html = t.join(''); if (html !== toolsHtml) ui.tools.innerHTML = toolsHtml = html;
  const r = el && (d.kind || d.item) ? place(ui.pick, d.kind ? el : el.closest('[data-item]')) : (ui.pick.style.display = 'none', null);
  const show = r && html && mode === 'edit' && r.bottom > 0 && r.top < innerHeight;
  ui.tools.style.display = show ? 'flex' : 'none';
  if (show) { const w = ui.tools.offsetWidth * ui.zoom, h = ui.tools.offsetHeight * ui.zoom; ui.tools.style.transform = `scale(${ui.zoom})`; ui.tools.style.right = Math.max(6, Math.min(document.documentElement.clientWidth - r.right, document.documentElement.clientWidth - w - 6)) + 'px'; ui.tools.style.top = (r.top - h - 10 > 4 ? r.top - h - 10 : Math.min(innerHeight - h - 6, Math.max(6, r.bottom + 10))) + 'px'; }
  secEl = (hovered || el)?.closest?.('[data-sec]') || null;
  const s = mode === 'edit' && secEl?.isConnected ? section(secEl) : null, sr = s && secEl.getBoundingClientRect();
  const home = s?.place.endsWith('@home');
  const sh = !s ? '' : [`<b>${s.title.replace(/[<>&]/g, '')}</b>`, ...(s.block || (home && !s.fixed) ? [btn('sec-up', '↑', '', 'ارفعي القسم'), btn('sec-down', '↓', '', 'نزّلي القسم')] : []), ...(s.noadd ? [] : [btn('sec-add', '＋ قسم تحته')]), ...(s.fixed ? [] : [s.off ? btn('sec-show', 'إظهار', 'main') : s.block ? btn('sec-delete', 'مسح القسم', 'del') : btn('sec-hide', 'مسح من الصفحة', 'del')])].join('');
  if (sh !== secHtml) ui.sec.innerHTML = secHtml = sh;
  const on = sh && !(show && innerWidth < 760) && sr.bottom > 60 && sr.top < innerHeight - 40; ui.sec.style.display = on ? 'flex' : 'none';
  if (on) { const h = ui.sec.offsetHeight * ui.zoom; ui.sec.style.transform = `scale(${ui.zoom})`; ui.sec.style.right = '10px'; let top = Math.max(document.querySelector('.header')?.getBoundingClientRect().bottom + 6 || 8, Math.min(sr.top + 10, innerHeight - h - 8)); const tr = ui.tools.getBoundingClientRect(); if (show && top < tr.bottom + 4 && top + h > tr.top - 4 && tr.right > innerWidth - ui.sec.offsetWidth * ui.zoom - 20) top = tr.bottom + 8; ui.sec.style.top = top + 'px'; }
  if (hovered && hovered !== el && mode === 'edit' && !typing && hovered.dataset?.e) { const hr = place(ui.hover, hovered); ui.tag.textContent = ICON[hovered.localName === 'ed-t' ? 'text' : hovered.dataset.kind]; if (hr) ui.tag.style.top = hr.top < 30 ? '0' : '-25px'; } else ui.hover.style.display = 'none';
}
let raf = 0; const redraw = () => { if (!raf) raf = requestAnimationFrame(() => { raf = 0; draw(); }); };

/* ---------- الأوامر ---------- */
function act(name, onSection) {
  finish();
  if (onSection) { const s = section(secEl); return s && send('act', { act: name, section: s }); }
  if (!picked) return; const d = describe(picked.el);
  if (name === 'focus') return send('focus');
  send('act', { act: name, target: d });
}
function pick(el, tell = true) {
  const kept = el?.dataset?.e || el?.closest('[data-item],[data-sec]') ? el : null;
  picked = kept ? { el: kept, addr: kept.dataset.e, itemPath: kept.closest('[data-item]')?.dataset.item, panel: kept.localName === 'ed-t' && (('panel' in kept.dataset) || !!kept.closest('button,summary,label')) } : null;
  if (tell) send('pick', { target: kept ? describe(kept) : null }); redraw();
}

/* ---------- الكتابة في المكان ---------- */
function write(el, x, y) {
  finish(); const d = describe(el), start = d.hidden ? '' : d.value;
  typing = { el, d, start, value: start, shown: el.textContent };
  if (d.hidden) el.textContent = '';
  el.contentEditable = 'plaintext-only'; if (el.contentEditable !== 'plaintext-only') el.contentEditable = 'true';
  el.classList.add('ed-typing'); el.focus({ preventScroll: true });
  const range = x != null && document.caretRangeFromPoint?.(x, y);
  if (range && el.contains(range.startContainer)) { const s = getSelection(); s.removeAllRanges(); s.addRange(range); }
  redraw();
}
const clean = v => v.replace(/\u00a0/g, ' ').replace(/\r/g, '').replace(/\n+$/, '');
function finish(cancel) {
  if (!typing) return; const t = typing; typing = null;
  const value = clean(t.el.innerText); t.el.removeAttribute('contenteditable'); t.el.classList.remove('ed-typing');
  if (cancel) { t.el.textContent = t.shown; if (t.value !== t.start) send('text', { target: t.d, value: t.start }); }
  else if (!value.trim()) { t.el.textContent = t.shown; if (!t.d.hidden) send('act', { act: 'hide', target: { ...t.d, value: t.start } }); }
  else if (value !== t.value) send('text', { target: t.d, value });
  send('resend'); redraw();
}
window.dahmaHold = () => !!typing;

const passes = el => el.closest('[role=tab],summary,.faq-i button,.burger,.vid-btn,.mash-steps button,.dua-tabs button,.finder button,.pl button,.tally button,.gd-col label,.catalog-tabs button');
function onClick(e) {
  if (e.target === ui.host || mode !== 'edit') return;
  const add = e.target.closest?.('[data-add]');
  if (add) { e.preventDefault(); e.stopPropagation(); finish(); const r = rowsFor(add.dataset.add); return send('act', { act: 'add', list: add.dataset.add, rows: r?.rows }); }
  if (typing?.el.contains(e.target)) { e.preventDefault(); e.stopPropagation(); return; }
  finish();
  const el = e.clientX || e.clientY ? find(e.clientX, e.clientY) : e.target;
  if (!passes(e.target)) { e.preventDefault(); e.stopPropagation(); }
  pick(el);
  if (el?.localName === 'ed-t' && !picked.panel) write(el, e.clientX, e.clientY);
}
const image = (x, y) => document.elementsFromPoint(x, y).find(el => el.dataset?.e && el.dataset.kind && visible(el));
let dropEl = null;
function onKey(e) {
  const k = e.key.toLowerCase(), code = e.code, meta = e.ctrlKey || e.metaKey;
  if (typing) { if (e.key === 'Escape') { e.preventDefault(); finish(true); } else if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); finish(); } if (!(meta && (code === 'KeyS' || code === 'KeyK'))) return; }
  if (meta && ['KeyZ', 'KeyY', 'KeyS', 'KeyK'].includes(code)) { e.preventDefault(); finish(); send('key', { key: code === 'KeyZ' ? (e.shiftKey ? 'redo' : 'undo') : code === 'KeyY' ? 'redo' : code === 'KeyS' ? 'save' : 'palette' }); }
  else if (k === 'escape') pick(null);
  else if ((k === 'delete' || k === 'backspace') && picked && mode === 'edit' && !/input|textarea|select/i.test(e.target.localName)) { e.preventDefault(); act(picked.addr ? 'hide' : 'remove'); }
  else if (k === 'enter' && mode === 'edit' && e.target.dataset?.e) { e.preventDefault(); pick(e.target); if (!picked.panel && e.target.localName === 'ed-t') write(e.target); }
}
function map() {
  if (picked && !document.contains(picked.el)) { const el = picked.addr ? [...document.querySelectorAll('[data-e]')].find(x => x.dataset.e === picked.addr && visible(x)) : picked.itemPath && [...document.querySelectorAll('[data-item]')].find(x => x.dataset.item === picked.itemPath); picked = el ? { ...picked, el } : null; }
  if (pendingReveal) { const p = pendingReveal, el = p.item ? [...document.querySelectorAll('[data-item]')].find(x => x.dataset.item === p.item) : p.addr ? [...document.querySelectorAll('[data-e]')].find(x => x.dataset.e === p.addr) : [...document.querySelectorAll('[data-sec]')].find(x => x.dataset.sec === p.sec); if (el) { pendingReveal = null; el.scrollIntoView({ block: 'center', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth' }); if (!p.quiet) pick(el); el.classList.add('ed-flash'); setTimeout(() => el.classList.remove('ed-flash'), 1200); } }
  send('map', { route: decodeURIComponent(location.hash.slice(1) || '/'), sections: [...document.querySelectorAll('main [data-sec]')].map(section) }); redraw();
}
export function startBridge() {
  document.documentElement.classList.add('ed-on'); build();
  let timer; window.addEventListener('dahma:rendered', () => { clearTimeout(timer); timer = setTimeout(map, 60); });
  document.addEventListener('click', onClick, true);
  document.addEventListener('submit', e => { if (mode === 'edit') { e.preventDefault(); e.stopPropagation(); } }, true);
  document.addEventListener('pointermove', e => { if (e.target === ui.host || mode !== 'edit' || typing || e.pointerType === 'touch') return; const el = find(e.clientX, e.clientY); if (el !== hovered) { hovered = el; redraw(); } }, { passive: true });
  document.addEventListener('pointerleave', () => { hovered = null; redraw(); });
  document.addEventListener('input', e => { if (typing?.el !== e.target) return; const value = clean(e.target.innerText); typing.value = value; if (value.trim()) send('text', { target: typing.d, value }); redraw(); });
  document.addEventListener('paste', e => { if (!typing) return; e.preventDefault(); document.execCommand('insertText', false, e.clipboardData.getData('text/plain').replace(/\s*\n\s*/g, ' ')); }, true);
  document.addEventListener('focusout', e => { if (typing?.el === e.target) setTimeout(() => typing?.el === e.target && document.activeElement !== e.target && finish(), 0); });
  document.addEventListener('keydown', onKey, true);
  document.addEventListener('dragover', e => { if (mode !== 'edit') return; e.preventDefault(); const el = image(e.clientX, e.clientY); e.dataTransfer.dropEffect = el ? 'copy' : 'none'; if (el !== dropEl) { dropEl = el; if (el) place(ui.drop, el, 0); else ui.drop.style.display = 'none'; } });
  document.addEventListener('dragleave', e => { if (!e.relatedTarget) { dropEl = null; ui.drop.style.display = 'none'; } });
  document.addEventListener('drop', e => { e.preventDefault(); ui.drop.style.display = 'none'; const el = dropEl; dropEl = null; if (!el) return; pick(el); const src = e.dataTransfer.getData('text/plain'); if (e.dataTransfer.files.length) send('files', { target: describe(el), files: [e.dataTransfer.files[0]] }); else if (src.startsWith('dahma:')) send('act', { act: 'set', target: describe(el), src: src.slice(6) }); });
  addEventListener('scroll', redraw, { passive: true, capture: true }); addEventListener('resize', redraw); addEventListener('hashchange', () => { finish(); picked = hovered = null; });
  addEventListener('message', e => {
    if (e.origin !== location.origin || e.source !== window.parent) return; const d = e.data;
    if (d?.type === 'dahma:mode') { finish(); mode = d.mode; document.documentElement.classList.toggle('ed-on', mode === 'edit'); if (mode !== 'edit') pick(null); redraw(); }
    if (d?.type === 'dahma:zoom') { ui.zoom = d.zoom; redraw(); }
    if (d?.type === 'dahma:reveal') { pendingReveal = d; setTimeout(map, 80); }
    if (d?.type === 'dahma:goto' && location.hash !== '#' + d.route) location.hash = '#' + d.route;
  });
}
