// مفاتيح تشغيل أجزاء الموقع العامة. الكود والبيانات تفضل موجودة، والمفتاح بيحدد هل الزائر يشوفها ولا لأ.
// صفحة «الرحلات والعروض» مخفية مؤقتًا بقرار الإدارة (ديسمبر 2026).
// لإعادة تفعيلها: غيّري tripsCatalog إلى true ثم Build ونشر. كل الروابط والأزرار بترجع تلقائيًا.
export const features = {
  tripsCatalog: false,
};

// المسارات اللي مالهاش وجود للزائر طالما مفتاحها مقفول
export const hiddenRoute = route =>
  !features.tripsCatalog && (route === '/trips' || /^\/(trip|offer)\//.test(route));
// أي رابط داخلي يتعرض في الموقع يعدي من هنا: لو بيودي لصفحة مخفية مايتعرضش
export const routeAvailable = route => !hiddenRoute(String(route || '').replace(/^#/, ''));
