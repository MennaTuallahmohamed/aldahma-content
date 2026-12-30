/* اختيار صور «صور رحلاتنا» في الرئيسية: منطق بسيط من غير واجهة (عشان يتختبر) */
// الأول الصور المختارة، ولو مريم شالت واحدة تيجي اللي بعدها من نفس المدينة
export const lead = { makkah: ['p2-01', 'p1-08', 'p1-03', 'p1-07'], madinah: ['p4-13', 'p1-09', 'p1-06', 'p4-04'] };
const known = /^real-photo-(p\d-\d\d)$/, cityOf = { makkah: /^p(1-0[1-578]|1-10|2-0[13]|4-06|4-12)$/, madinah: /^p(1-0[69]|2-02|3-0[12]|4-(0[1-57-9]|1[013]))$/ };
// صورة جديدة من اللوحة: المدينة بتتعرف من وصفها
export const placeOf = p => { const k = known.exec(p.id)?.[1]; if (k) return cityOf.makkah.test(k) ? 'makkah' : cityOf.madinah.test(k) ? 'madinah' : ''; return /مدين|نبوي|قباء|أحد|الروض/.test(p.title) ? 'madinah' : /مك[ةه]|كعب|الحرام|الطواف|السعي|منى|عرف/.test(p.title) ? 'makkah' : ''; };
export function album(rows, place, n = 4) {
  const own = rows.filter(p => placeOf(p) === place), rank = p => { const i = lead[place].indexOf(known.exec(p.id)?.[1]); return i < 0 ? 99 : i; };
  return own.map((p, i) => [rank(p), i, p]).sort((a, b) => a[0] - b[0] || a[1] - b[1]).slice(0, n).map(x => x[2]);
}
