import { areas } from './labels.js';
const day = () => new Intl.DateTimeFormat('en-CA', { timeZone: 'Africa/Cairo', year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date());
const samples = new Set(['اكتبي الوصف هنا', 'اكتبي النص هنا.', 'عنوان القسم الجديد', 'عنوان جديد', 'اكتبي السؤال هنا', 'اكتبي الإجابة هنا', 'اكتبي أول ميزة', 'وصف الصورة', 'اسم المكان', 'وصف قصير', 'اكتبي عنوان الفرع', 'وصف الرقم', 'اكتبي نص المقال هنا']);
const screens = new Set(['trips', 'sheikhs', 'camps', 'offers', 'packages', 'hotels', 'articles', 'madinah', 'faqs', 'transportOptions', 'reviews', 'gallery', 'films', 'editorialServices', 'editorialJourney', 'editorialWhy', 'home']);

// ملاحظات حقيقية من المسودة نفسها؛ للعلم فقط وما بتمنعش النشر
export function checks(d, today = day()) {
  const out = [], add = (tab, text) => out.push({ tab, text });
  for (const k of ['trips', 'offers', 'hotels', 'articles', 'madinah']) for (const x of d[k]) if (x.enabled && !x.image) add(k, '«' + x.title + '» من غير صورة');
  for (const x of d.offers) if (x.enabled && x.endDate) {
    const left = Math.round((Date.parse(x.endDate) - Date.parse(today)) / 864e5);
    if (left < 0) add('offers', 'عرض «' + x.title + '» انتهى ومش ظاهر للزوار');
    else if (left <= 7) add('offers', left ? 'عرض «' + x.title + '» فاضله ' + left + ' يوم' : 'النهارده آخر يوم في عرض «' + x.title + '»');
  }
  for (const x of d.trips) if (x.enabled && x.startDate && x.startDate < today) add('trips', 'ميعاد سفر «' + x.title + '» عدّى، فمش ظاهر للزوار');
  for (const x of d.trips) if (x.enabled && x.price && !x.priceFrom && ['umrah', 'hajj'].includes(x.category)) add('trips', '«' + x.title + '» مكتوب له سعر بالكلام بس. اكتبي السعر بالأرقام كمان عشان يظهر في فلتر الميزانية');
  const has = v => typeof v === 'string' ? samples.has(v) : !!v && typeof v === 'object' && Object.values(v).some(has);
  for (const [k, v] of Object.entries(d)) if (k !== 'media' && has(v)) add(screens.has(k) ? k : '', 'لسه فيه نص تجريبي في ' + (areas[k] || 'الصفحات'));
  return out;
}

const needed = { title: 'العنوان', name: 'الاسم', summary: 'الوصف', q: 'السؤال', a: 'الإجابة' };
// الخانات الأساسية الفاضية ومكانها، عشان رسالة المنع تقول تصلّحي إيه وفين
export function blanks(d) {
  const out = [];
  for (const [k, rows] of Object.entries(d)) if (screens.has(k) && Array.isArray(rows)) rows.forEach((x, i) => { for (const f in needed) if (!(k === 'sheikhs' && f === 'summary') && (x[f] === '' || typeof x[f] === 'string' && !x[f].trim())) out.push({ tab: k, text: '«' + needed[f] + '» فاضي في ' + areas[k] + '، رقم ' + (i + 1) + ' في القائمة.' }); });
  return out;
}
