/* تصنيف وتواريخ وبحث «من رحلاتنا». دوال صافية ليها اختبارات في test/memories-model.test.mjs.
   النوع: من خانة «نوع الرحلة» في اللوحة، وإلا من الرحلة المربوطة بالفيديو، وإلا من عنوانه. التاريخ مكتوب زي ما الإدارة كتبته، ومفيش سنة بتتخمن. */
export const months = ['يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو', 'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'];
export const plain = t => String(t || '').replace(/[٠-٩]/g, d => '٠١٢٣٤٥٦٧٨٩'.indexOf(d)).replace(/[ً-ْـ]/g, '').replace(/[أإآ]/g, 'ا').replace(/ة/g, 'ه').replace(/ى/g, 'ي').toLowerCase().replace(/\s+/g, ' ').trim();
const monthKeys = months.map(plain);
const byTitle = t => /(^|\s)(ال)?حج(\s|$)|الحجاج|مني|عرفات/.test(t) ? 'hajj' : /عمره|معتمر/.test(t) ? 'umrah' : /احد|المدينه|النبوي|قباء|الروضه/.test(t) ? 'ziyarat' : '';

export function factsOf(item, journeys = []) {
  const trip = journeys.find(j => item.src && (j.videos || []).includes(item.src)) || {}, title = plain(item.title);
  const iso = [item.date, trip.date].find(d => /^\d{4}-\d{2}-\d{2}$/.test(d || '')) || '';
  let day = 0, month = 0, year = '';
  if (iso) { year = iso.slice(0, 4); month = Number(iso.slice(5, 7)); day = Number(iso.slice(8)); }
  else { const m = monthKeys.findIndex(k => new RegExp('(^|\\s)' + k + '(\\s|$)').test(title)); if (m >= 0) { month = m + 1; day = Number(new RegExp('(\\d{1,2})\\s+' + monthKeys[m]).exec(title)?.[1] || 0); } }
  return { type: item.category || trip.category || byTitle(title), day, month, year, when: month ? [day || '', months[month - 1], year].filter(Boolean).join(' ') : '', words: title + ' ' + plain(trip.title) + ' ' + plain(trip.summary) };
}
export const blank = { type: '', when: '', q: '' };
export const isBlank = f => !f.type && !f.when && !plain(f.q);
export function matches(facts, f) {
  if (f.type && facts.type !== f.type) return false;
  if (f.when && (f.when.startsWith('y') ? facts.year !== f.when.slice(1) : String(facts.month) !== f.when.slice(1))) return false;
  const words = plain(f.q).split(' ').filter(Boolean), hay = facts.words + ' ' + plain(facts.when);
  return words.every(w => hay.includes(w));
}
export function datesIn(list) {
  const y = [...new Set(list.map(f => f.year).filter(Boolean))].sort().reverse(), m = [...new Set(list.map(f => f.month).filter(Boolean))].sort((a, b) => a - b);
  return [...y.map(v => ['y' + v, v]), ...m.map(v => ['m' + v, months[v - 1]])];
}
