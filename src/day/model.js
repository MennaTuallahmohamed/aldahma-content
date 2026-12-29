/* ==========================================================
   الرئيسية «من النهار لليل»: منطق بسيط من غير واجهة (عشان يتختبر)
   ========================================================== */

// ترتيب اليوم: من نحن ← البرامج ← أرقام الشركة ← رحلاتنا ← الإقامة ← التخطيط ← الليل.
// الأرقام مش بعد الواجهة ولا بعد «من نحن» على طول: صورتين كبار شبه بعض ورا بعض بيبانوا تكرار
export const DAY_LAYOUT = ['about', 'services', 'facts', 'stay', 'tools', 'why', 'hadith'];
export const NIGHT = ['why', 'hadith'];

// الأقسام الظاهرة بترتيب اليوم. أي قسم قديم مريم ظهّرته من اللوحة بييجي قبل فصل الليل، عشان الصفحة تفضل تخلص بالليل.
export function dayOrder(sections, known) {
  const shown = new Set(sections.filter(s => s.visible && known.includes(s.key)).map(s => s.key));
  const main = DAY_LAYOUT.filter(k => shown.has(k));
  const extra = [...shown].filter(k => !DAY_LAYOUT.includes(k));
  const night = main.findIndex(k => NIGHT.includes(k));
  if (night < 0) return [...main, ...extra];
  return [...main.slice(0, night), ...extra, ...main.slice(night)];
}

// عدد الحجاج والمعتمرين: رقم واحد للموقع كله، من إحصائية «حاج ومعتمر» في اللوحة
export function pilgrimCount(stats) {
  const row = (stats || []).find(s => /حاج|معتمر/.test(s.label || ''));
  return row && Number(row.n) > 0 ? Number(row.n) : null;
}

// «أكثر من 50,000 حاج» أو «أكثر من 50 ألف حاج» بيتظبطوا على الرقم المعتمد، بنفس طريقة الكتابة لو ينفع
export function syncCount(text, n) {
  if (!n || typeof text !== 'string') return text;
  return text.replace(/(أكثر من\s+)(\d[\d,٬]*|\d+\s*ألف)(\s+حاج)/g, (all, before, num, after) => {
    const thousands = /ألف/.test(num) && n % 1000 === 0;
    return before + (thousands ? n / 1000 + ' ألف' : n.toLocaleString('en-US')) + after;
  });
}
