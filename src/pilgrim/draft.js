/* مصمم الرحلة: القيم والملخص من غير React، عشان تتجرب في الاختبارات */
export const seasons = ['رجب', 'شعبان', 'رمضان', 'شوال', 'ذو القعدة', 'محرم', 'صفر', 'ربيع الأول', 'ربيع الآخر', 'جمادى الأولى', 'جمادى الآخرة'];
export const options = {
  level: [['economy', 'اقتصادي'], ['mid', 'متوسط'], ['premium', 'مميز']],
  room: [['double', 'ثنائية'], ['triple', 'ثلاثية'], ['quad', 'رباعية'], ['family', 'غرف متجاورة للعائلة']],
  view: [['any', 'لا تهمني الإطلالة'], ['haram', 'أفضّل إطلالة على الحرم إن توفرت']],
  flight: [['any', 'حسب المتاح'], ['direct', 'أفضّل رحلة مباشرة'], ['own', 'سأحجز طيراني بنفسي']],
  move: [['train', 'قطار الحرمين'], ['car', 'سيارة خاصة'], ['bus', 'حافلة المجموعة']],
  nusuk: [['ask', 'لم أحدد بعد'], ['tamattu', 'تمتع'], ['qiran', 'قِران'], ['ifrad', 'إفراد']],
  needs: [['elder', 'معنا كبار سن'], ['wheel', 'كرسي متحرك'], ['calm', 'جدول هادئ'], ['first', 'أول مرة لنا'], ['diet', 'نظام غذائي أو أدوية'], ['women', 'مجموعة نسائية']],
};
export const blank = kind => ({ date: '', season: '', adults: 2, kids: 0, makkah: kind === 'hajj' ? 10 : 5, madinah: kind === 'hajj' ? 4 : 3, level: 'mid', room: 'double', view: 'any', flight: 'any', city: '', move: 'train', nusuk: 'ask', budget: '', needs: [], extra: '' });
export const label = (group, key) => options[group].find(x => x[0] === key)?.[1] || '';
// مسودة محفوظة على الجهاز ممكن تكون قديمة أو متغيرة: ناخد الصالح منها بس
export function restore(kind, saved) {
  const d = blank(kind); if (!saved || typeof saved !== 'object') return d;
  for (const k of ['adults', 'kids', 'makkah', 'madinah']) if (Number.isInteger(saved[k]) && saved[k] >= (k === 'adults' || k === 'makkah' ? 1 : 0) && saved[k] <= 60) d[k] = saved[k];
  for (const k of ['date', 'season', 'city', 'budget', 'extra']) if (typeof saved[k] === 'string') d[k] = saved[k].slice(0, 600);
  for (const k of ['level', 'room', 'view', 'flight', 'move', 'nusuk']) if (label(k, saved[k])) d[k] = saved[k];
  if (Array.isArray(saved.needs)) d.needs = options.needs.map(x => x[0]).filter(k => saved.needs.includes(k));
  return d;
}
const fmt = s => new Intl.DateTimeFormat('ar-EG-u-nu-latn', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' }).format(new Date(s + 'T00:00:00Z'));
export const whenOf = d => /^\d{4}-\d{2}-\d{2}$/.test(d.date) ? fmt(d.date) : d.season;
// العدد والمعدود بالعربي: ليلة، ليلتان، 3 ليالٍ، 11 ليلة
const counted = (n, one, two, few, many) => n === 1 ? one : n === 2 ? two : `${n} ${n >= 3 && n <= 10 ? few : many}`;
export const nightsText = n => counted(n, 'ليلة واحدة', 'ليلتان', 'ليالٍ', 'ليلة');
export const nightsUnit = n => n >= 3 && n <= 10 ? 'ليالٍ' : 'ليلة';
export const peopleText = (adults, kids) => counted(adults, 'بالغ واحد', 'بالغان', 'بالغين', 'بالغًا') + (kids ? ' و' + counted(kids, 'طفل واحد', 'طفلان', 'أطفال', 'طفلًا') : '');
export const peopleOf = d => peopleText(d.adults, d.kids);
export function toRequest(kind, d) {
  const nights = d.makkah + d.madinah;
  return {
    kind, people: d.adults + d.kids, when: whenOf(d), note: d.extra.trim(),
    program: `${kind === 'hajj' ? 'حج' : 'عمرة'} من تصميم العميل، ${nightsText(nights)}`,
    details: {
      'المسافرون': peopleOf(d), 'ليالي مكة': String(d.makkah), 'ليالي المدينة': d.madinah ? String(d.madinah) : 'بدون المدينة',
      ...(kind === 'hajj' ? { 'نوع النسك': label('nusuk', d.nusuk) } : {}),
      'مستوى الإقامة': label('level', d.level), 'نوع الغرفة': label('room', d.room), 'الإطلالة': label('view', d.view),
      'الطيران': label('flight', d.flight), 'السفر من': d.city.trim(), 'بين مكة والمدينة': d.madinah ? label('move', d.move) : '',
      'الميزانية التقريبية للفرد': d.budget.trim(), 'احتياجات خاصة': d.needs.map(n => label('needs', n)).join('، '),
    },
  };
}
