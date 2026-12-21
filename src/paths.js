// عناوين المحتوى: packages#package-1.list.2 — النقطة للحقل و# لعنصر داخل قائمة.
const parts = path => path.split('.').flatMap(p => { const i = p.indexOf('#'); return i < 0 ? [p] : [p.slice(0, i), { id: p.slice(i + 1) }]; });
const step = (node, part) => node == null ? undefined : typeof part === 'object' ? (Array.isArray(node) ? node.find(x => x.id === part.id) : undefined) : node[part];
export const getPath = (obj, path) => parts(path).reduce(step, obj);
export function setPath(obj, path, value) {
  const walk = (node, list) => {
    if (!list.length) return value;
    const [head, ...rest] = list;
    if (typeof head === 'object') {
      if (!Array.isArray(node) || !node.some(x => x.id === head.id)) return node;
      return node.map(x => x.id === head.id ? walk(x, rest) : x);
    }
    if (Array.isArray(node)) return node.map((x, i) => i === Number(head) ? walk(x, rest) : x);
    return { ...node, [head]: walk(node?.[head], rest) };
  };
  return walk(obj, parts(path));
}
const editList = (obj, list, fn) => { const rows = getPath(obj, list); return Array.isArray(rows) ? setPath(obj, list, fn(rows)) : obj; };
export const insertAfter = (obj, list, id, item) => editList(obj, list, rows => { const i = id ? rows.findIndex(x => x.id === id) : rows.length - 1; return [...rows.slice(0, i + 1), item, ...rows.slice(i + 1)]; });
export const removeItem = (obj, list, id) => editList(obj, list, rows => rows.filter(x => x.id !== id));
export const moveItem = (obj, list, id, delta) => editList(obj, list, rows => {
  const i = rows.findIndex(x => x.id === id), j = i + delta;
  if (i < 0 || j < 0 || j >= rows.length) return rows;
  const next = [...rows]; next.splice(j, 0, next.splice(i, 1)[0]); return next;
});
