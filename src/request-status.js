/* حالات الطلب: المصدر الوحيد للسيرفر ولوحة مريم وحساب العميل.
   المفاتيح القديمة (contacted, closed) فاضلة زي ما هي عشان الطلبات المحفوظة قبل كده تفضل تتقري صح. */
export const requestStatuses = [
  { key: 'new', label: 'طلب جديد', client: 'استلمنا طلبك', step: 1 },
  { key: 'contacted', label: 'جارٍ التواصل', client: 'نتواصل معك', step: 2 },
  { key: 'reviewing', label: 'جارٍ مراجعة الطلب', client: 'نراجع التفاصيل والتوفر', step: 3 },
  { key: 'awaiting', label: 'انتظار تأكيد العميل', client: 'في انتظار تأكيدك', step: 4 },
  { key: 'confirmed', label: 'حجز مؤكد', client: 'أكدت الشركة حجزك', step: 5 },
  { key: 'cancelled', label: 'ملغي', client: 'أُلغي الطلب', step: 0 },
  { key: 'closed', label: 'مغلق', client: 'أُغلق الطلب', step: 0, legacy: true },
];
export const statusOf = key => requestStatuses.find(x => x.key === key) || requestStatuses[0];
// الخطوات اللي العميل بيشوفها بالترتيب
export const clientSteps = requestStatuses.filter(x => x.step > 0);
