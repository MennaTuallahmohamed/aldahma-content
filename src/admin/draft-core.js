import { getPath, setPath } from '../paths.js';
export const DEPTH = 50;
export const createHistory = value => ({ past: [], now: value, future: [] });
// التعديلات المتتالية على نفس المكان خطوة تراجع واحدة
export function record(h, next, tag = null, at = Date.now()) {
  if (next === h.now) return h;
  if (tag && h.tag === tag && at - h.at < 1500) return { ...h, now: next, future: [], at };
  return { past: [...h.past, h.now].slice(-DEPTH), now: next, future: [], tag, at };
}
export const undo = h => h.past.length ? { past: h.past.slice(0, -1), now: h.past.at(-1), future: [h.now, ...h.future] } : h;
export const redo = h => h.future.length ? { past: [...h.past, h.now].slice(-DEPTH), now: h.future[0], future: h.future.slice(1) } : h;

const drop = (map, key) => { const { [key]: _, ...rest } = map; return rest; };
// قوائم الصفحات تتخزن أول ما تتعدل؛ قبلها الموقع يستخدم الأصل من الكود
export function ensureList(draft, path, rows) {
  const key = /^lists\.([^#.]+)/.exec(path)?.[1];
  return key && !draft.lists[key] && rows ? { ...draft, lists: { ...draft.lists, [key]: rows } } : draft;
}
export function applyEdit(draft, addr, value, { original, rows } = {}) {
  const kind = addr[0], path = addr.slice(2);
  if (kind === 't') return { ...draft, textOverrides: value === original ? drop(draft.textOverrides, addr) : { ...draft.textOverrides, [addr]: value } };
  if (kind === 'i') return { ...draft, imageOverrides: value === original ? drop(draft.imageOverrides, addr) : { ...draft.imageOverrides, [addr]: value } };
  const base = ensureList(draft, path, rows);
  const shown = { ...base, textOverrides: drop(base.textOverrides, addr), imageOverrides: drop(base.imageOverrides, addr) };
  return setPath(shown, path, typeof getPath(base, path) === 'number' ? Number(value) || 0 : value);
}
// مسح نص أو صورة من مكانها من غير ما نفقد الأصل
export const hideEdit = (draft, addr, image) => { const k = image ? 'imageOverrides' : 'textOverrides'; return { ...draft, [k]: { ...draft[k], [addr]: '' } }; };
export const showEdit = (draft, addr, image) => { const k = image ? 'imageOverrides' : 'textOverrides'; return { ...draft, [k]: drop(draft[k], addr) }; };
export const setFocus = (draft, addr, pos) => ({ ...draft, focus: pos ? { ...draft.focus, [addr]: pos } : drop(draft.focus, addr) });

export function usageOf(content, src) {
  const found = [];
  const walk = (v, path) => {
    if (typeof v === 'string') { if (v === src) found.push(path); }
    else if (Array.isArray(v)) v.forEach((x, i) => walk(x, x?.id ? path + '#' + x.id : path + '.' + i));
    else if (v && typeof v === 'object') for (const [k, x] of Object.entries(v)) walk(x, path ? path + '.' + k : k);
  };
  const { media, ...rest } = content; walk(rest, ''); return found;
}
export function replaceMedia(content, from, to) {
  const walk = v => v === from ? to : Array.isArray(v) ? v.map(walk) : v && typeof v === 'object' ? Object.fromEntries(Object.entries(v).map(([k, x]) => [k, walk(x)])) : v;
  const { media, ...rest } = content; return { ...walk(rest), media };
}
// السيرفر ممكن يرجّع نفس الحقول بترتيب مختلف؛ ده مش تعديل
const same = (x, y) => { if (x === y) return true; if (!x || !y || typeof x !== 'object' || typeof y !== 'object' || Array.isArray(x) !== Array.isArray(y)) return false; const k = Object.keys(x); return k.length === Object.keys(y).length && k.every(i => i in y && same(x[i], y[i])); };
export function diffContent(a, b) {
  const out = [];
  const name = x => x?.title || x?.name || x?.place || x?.label || x?.t || x?.g || '';
  const rows = (area, x = [], y = []) => {
    const before = new Map(x.map(i => [i.id, i])), after = new Set(y.map(i => i.id));
    for (const i of y) { const old = before.get(i.id); if (!old) out.push({ area, type: 'add', name: name(i) }); else if (!same(old, i)) out.push({ area, type: 'edit', name: name(i) }); }
    for (const i of x) if (!after.has(i.id)) out.push({ area, type: 'delete', name: name(i) });
    if (!out.some(o => o.area === area && o.type !== 'edit') && !same(x.map(i => i.id), y.map(i => i.id))) out.push({ area, type: 'move', name: '' });
  };
  for (const key of Object.keys(b)) {
    if (key === 'media' || same(a[key], b[key])) continue;
    if (Array.isArray(b[key])) rows(key, a[key], b[key]);
    else for (const k of new Set([...Object.keys(a[key] || {}), ...Object.keys(b[key])])) {
      const x = a[key]?.[k], y = b[key][k]; if (same(x, y)) continue;
      if (key === 'home' && (k === 'slides' || k === 'stats')) rows('home.' + k, x, y);
      else out.push({ area: key === 'home' && k === 'sections' ? 'home.sections' : key, key: k, type: ['textOverrides', 'imageOverrides'].includes(key) && y === '' || key === 'hiddenSections' && y ? 'delete' : 'edit', name: ['textOverrides', 'imageOverrides', 'focus'].includes(key) ? (key === 'textOverrides' ? y || '' : '') : k });
    }
  }
  return out;
}
