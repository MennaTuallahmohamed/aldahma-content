/* منطق برامج العمرة والحج (من غير React): نفس الكود بيستخدمه الموقع والسيرفر والاختبارات. */
export const programLevels = [{ key: 'economy', label: 'اقتصادي' }, { key: 'mid', label: 'متوسط' }, { key: 'premium', label: 'مميز' }];
export const availabilities = [
  { key: 'open', label: 'متاح للحجز' }, { key: 'few', label: 'أماكن محدودة' },
  { key: 'soon', label: 'يفتح قريبًا' }, { key: 'full', label: 'اكتمل العدد' }
];
export const labelOf = (rows, key) => rows.find(x => x.key === key)?.label || '';
export const cairoToday = (now = new Date()) => new Intl.DateTimeFormat('en-CA', { timeZone: 'Africa/Cairo', year: 'numeric', month: '2-digit', day: '2-digit' }).format(now);

// حقول البرنامج الجديدة كلها اختيارية: البرامج المحفوظة قبل كده بتشتغل من غيرها، والخانة الفاضية مابتظهرش للزائر
export const programDefaults = {
  returnDate: '', nightsMakkah: 0, nightsMadinah: 0, hotelMakkah: '', hotelMadinah: '', level: '', roomType: '', airline: '',
  transport: '', camp: '', priceFrom: 0, availability: 'open', photos: [], brochure: ''
};
// البيانات المحفوظة مابتتغيرش؛ القيم الفاضية بتتحط وقت العرض بس
export const program = p => ({ ...programDefaults, ...p });
export const nightsOf = p => (p.nightsMakkah || 0) + (p.nightsMadinah || 0);
// ليالي الرحلة: من ليالي المدينتين، ولو مش مكتوبة من تاريخ السفر والعودة
export function lengthOf(p) {
  if (nightsOf(p)) return nightsOf(p);
  if (p.startDate && p.returnDate) return Math.max(0, Math.round((Date.parse(p.returnDate) - Date.parse(p.startDate)) / 864e5));
  return 0;
}
// يظهر للزائر: منشور، وميعاد سفره ماعداش
export const visible = (p, today) => p.enabled !== false && (!p.startDate || p.startDate >= today);
// يستقبل طلبات: ظاهر ومكتملش
export const bookable = (p, today) => visible(p, today) && p.availability !== 'full';

export const lengthBands = [['short', 'حتى 7 ليالٍ', 1, 7], ['mid', '8 إلى 11 ليلة', 8, 11], ['long', '12 ليلة فأكثر', 12, 999]];
export function filterPrograms(rows, { month = '', level = '', length = '', budget = 0, saved = null } = {}) {
  const band = lengthBands.find(b => b[0] === length);
  return rows.filter(p => (!month || (p.startDate || '').startsWith(month)) && (!level || p.level === level)
    && (!band || (lengthOf(p) >= band[2] && lengthOf(p) <= band[3]))
    // الميزانية بتتقارن بالسعر المعتمد بس؛ برنامج من غير سعر مكتوب مابيدخلش في فلتر الميزانية
    && (!budget || (p.priceFrom > 0 && p.priceFrom <= budget)) && (!saved || saved.includes('trip:' + p.id)));
}
// اختيارات الميزانية بتتبني من الأسعار المنشورة فعلًا، فمفيش رقم مخترع في الفلتر
export function budgetSteps(rows) {
  const prices = [...new Set(rows.map(p => p.priceFrom).filter(n => n > 0))].sort((a, b) => a - b);
  if (prices.length < 2) return [];
  const unit = prices.at(-1) >= 20000 ? 5000 : 1000;
  return [...new Set(prices.map(n => Math.ceil(n / unit) * unit))].slice(0, 6);
}
export const byDate = (a, b) => (a.startDate || '9999').localeCompare(b.startDate || '9999');
