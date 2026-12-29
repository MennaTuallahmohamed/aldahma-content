import React, { createContext, useContext } from 'react';
import { content, editing, pageSlug, resolveMedia } from './content';
import { routeAvailable } from './features';
import { syncCount } from './day/model.js';

/* عناصر الموقع القابلة للتعديل. للزوار بتطلع نص وصورة عاديين؛ العناوين تظهر جوه معاينة اللوحة بس. */
export const Scope = createContext('site');
export const Slot = createContext(null);
export const registry = { original: new Map(), rows: new Map() };
const arabic = /[\u0600-\u06FF]/;
export function hash(s) { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return (h >>> 0).toString(36); }

/* ---------- القوائم ---------- */
const where = new WeakMap();
export function list(path, rows) { rows.forEach(r => where.set(r, path + '#' + r.id)); return rows; }
const normalized = new WeakMap();
// قائمة مكتوبة في الكود: الأصل يفضل هنا، والنسخة المعدلة تيجي من المحتوى
export function rowsOf(key, defaults, min = 0) {
  if (!normalized.has(defaults)) normalized.set(defaults, defaults.map((x, i) => ({ id: 'd' + i, ...(typeof x === 'string' ? { t: x } : x) })));
  const base = normalized.get(defaults), stored = content.lists[key], rows = stored && stored.length >= min ? stored : base;
  if (editing) registry.rows.set(key, { rows, min });
  return list('lists.' + key, rows);
}
export const pathOf = (row, field) => where.get(row) + (field ? '.' + field : '');
export const at = row => editing && where.has(row) ? { 'data-item': where.get(row) } : {};
export const Add = ({ to, label }) => editing ? <button type="button" className="ed-add" data-add={to}>＋ {label}</button> : null;

/* ---------- النصوص ---------- */
function Mark({ addr, value, original, panel, children }) {
  registry.original.set(addr, original);
  return <ed-t data-e={addr} data-value={value} data-panel={panel ? '' : undefined} data-empty={value === '' ? '' : undefined}>{value === '' ? 'نص فاضي' : children ?? value}</ed-t>;
}
// نص مكتوب في الكود
export function T({ children, k, s, force }) {
  const scope = useContext(Scope);
  if (typeof children !== 'string' || !(force || arabic.test(children))) return children ?? null;
  const addr = 't|' + (s || scope) + ':' + hash(children) + (k ? '.' + k : ''), value = content.textOverrides[addr] ?? children;
  return editing ? <Mark addr={addr} value={value} original={children} /> : value || null;
}
// نص ثابت فيه عدد الحجاج: نفس عنوان T (فتعديل مريم بيفضل)، والرقم بيتظبط على إحصائية اللوحة وقت العرض
export function TCount({ children, n, k, s, render }) {
  const scope = useContext(Scope);
  if (editing) return <T k={k} s={s}>{children}</T>;
  const value = content.textOverrides['t|' + (s || scope) + ':' + hash(children) + (k ? '.' + k : '')] ?? children;
  if (!value) return null;
  const text = syncCount(value, n);
  return render ? render(text) : text;
}
// نص متخزن في المحتوى
export function E({ p, children, view }) {
  const addr = 'p|' + p, hidden = content.textOverrides[addr] === '';
  if (!editing) return hidden ? null : view ?? children ?? null;
  return <Mark addr={addr} value={hidden ? '' : String(children ?? '')} original={children} panel={!!view && !hidden}>{hidden ? undefined : view}</Mark>;
}
export function R({ o, f }) {
  const value = f.split('.').reduce((v, k) => v?.[k], o);
  return where.has(o) ? <E p={pathOf(o, f)}>{value}</E> : value ?? null;
}

/* ---------- الصور والفيديوهات ---------- */
export function useMedia(src, { p, k, kind = 'image' } = {}) {
  const scope = useContext(Scope), addr = p ? 'p|' + p : 'i|' + scope + ':' + hash(src || '') + (k ? '.' + k : '');
  const own = content.imageOverrides[addr], hidden = own === '';
  if (editing) registry.original.set(addr, src || '');
  return { src: own || (src ? resolveMedia(src) : ''), changed: !!own, hidden, pos: content.focus[addr], attrs: editing ? { 'data-e': addr, 'data-kind': kind, 'data-src': own || src || '', ...(hidden ? { 'data-hidden': '' } : {}) } : {} };
}
export function Pic({ src, p, k, style, ...props }) {
  const m = useMedia(src, { p, k });
  if (!m.src || (m.hidden && !editing)) return null;
  return <img {...props} src={m.src} style={m.pos ? { ...style, objectPosition: m.pos } : style} {...m.attrs} />;
}

/* ---------- الأقسام ---------- */
export function Sec({ k, as: Tag = 'section', children, noadd, fixed, ...props }) {
  const slot = useContext(Slot), place = slot || k + '@' + pageSlug(), hidden = !slot && content.hiddenSections[place] === true;
  if (hidden) return <>{editing && <section className="ed-hidden-sec" data-sec={place} data-off="">القسم ده مخفي عن الزوار</section>}<Blocks place={place} /></>;
  const marks = editing ? { 'data-sec': place, 'data-noadd': noadd ? '' : undefined, 'data-fixed': fixed ? '' : undefined } : {};
  return <><Tag {...props} {...marks}><Scope.Provider value={k}>{children}</Scope.Provider></Tag>{!slot && <Blocks place={place} />}</>;
}
const Title = ({ b, tag: Tag = 'h2' }) => b.title || editing ? <Tag><R o={b} f="title" /></Tag> : null;
const Body = ({ b }) => b.text || editing ? <p className="para blk-text"><R o={b} f="text" /></p> : null;
const Cta = ({ b }) => b.cta && b.link && routeAvailable(b.link) ? <a className="btn btn-gold lg" href={'#' + b.link}><R o={b} f="cta" /></a> : null;
function BlockImage({ b }) { const m = useMedia(b.image, { p: 'blocks#' + b.id + '.image' }); if (!m.src || (m.hidden && !editing)) return null; return <div className="arch blk-arch"><i className="arch-dot" aria-hidden="true" /><div className="arch-clip"><img src={m.src} alt={b.title} loading="lazy" style={{ objectPosition: m.pos || 'center' }} {...m.attrs} /></div></div>; }
function Block({ b }) {
  const marks = editing ? { 'data-sec': 'blocks#' + b.id, 'data-place': b.place } : {};
  if (b.type === 'split') return <section className="sec blk" {...marks}><div className="wrap two"><div><Title b={b} /><Body b={b} /><Cta b={b} /></div><BlockImage b={b} /></div></section>;
  if (b.type === 'images') {
    const images = list('blocks#' + b.id + '.images', b.images);
    return <section className="sec blk" {...marks}><div className="wrap"><div className="sec-head"><Title b={b} /><Body b={b} /></div><div className="blk-grid">{images.map(x => <figure key={x.id} {...at(x)}><Pic src={x.src} p={pathOf(x, 'src')} alt={x.title} loading="lazy" />{(x.title || editing) && <figcaption><R o={x} f="title" /></figcaption>}</figure>)}</div><Add to={'blocks#' + b.id + '.images'} label="صورة" /></div></section>;
  }
  return <section className={'sec blk blk-' + b.type + (b.type === 'cta' ? ' sand' : '')} {...marks}><div className="wrap narrow"><Title b={b} /><Body b={b} /><Cta b={b} /></div></section>;
}
export function Blocks({ place }) {
  const rows = content.blocks.filter(b => b.place === place && b.enabled); list('blocks', rows);
  return rows.map(b => <Block key={b.id} b={b} />);
}
