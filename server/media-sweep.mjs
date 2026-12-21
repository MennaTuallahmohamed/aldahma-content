// ملفات اتمسحت من المكتبة: تتحذف فعليًا بعد يوم، وبشرط إن مفيش مسودة أو نشر أو جدولة أو نسخة قديمة محتاجاها.
const DAY = 86400000;
export function trashRemoved(state, before, after, now = Date.now()) {
  const kept = new Set(after.map(m => m.src)), trash = { ...state.trash };
  for (const m of before) if (!kept.has(m.src)) trash[m.src] = now;
  for (const src of kept) delete trash[src];
  state.trash = trash;
}
export function sweepMedia(state, now = Date.now()) {
  const due = Object.entries(state.trash || {}).filter(([, at]) => now - at > DAY);
  if (!due.length) return [];
  const text = JSON.stringify([state.draft, state.published, state.scheduled, state.history]);
  const remove = due.map(([src]) => src).filter(src => !text.includes(src));
  for (const src of remove) delete state.trash[src];
  return remove;
}
