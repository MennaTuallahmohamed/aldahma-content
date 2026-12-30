// تقييمات العملاء: أي تقييم بيدخل «قيد المراجعة» ولا يظهر للعامة أبدًا قبل ما مريم تعتمده.
// الصور بتترفع في مكان خاص (private)، وعند الاعتماد فقط بتتنسخ لمكتبة الصور العامة.
import { randomUUID } from 'node:crypto';
import { readReviews, writeReviews, putReviewMedia, readReviewMedia, removeReviewMedia, putMedia, removeMedia, readStore } from './store.mjs';
import { currentCustomer } from './customers.mjs';

const fail = (status, message) => Object.assign(new Error(message), { status });
export const reviewStatuses = ['pending', 'approved', 'hidden', 'rejected'];
const photoTypes = { 'image/jpeg': 'jpg', 'image/png': 'png', 'image/webp': 'webp' };
const photoName = /^[a-f0-9-]{36}\.(jpg|png|webp)$/;
const MAX_PHOTO = 3 * 1048576;
const mimeOf = name => ({ jpg: 'image/jpeg', png: 'image/png', webp: 'image/webp' })[name.split('.').pop()];

const str = (v, max, msg, required = false) => { if (v == null) v = ''; if (typeof v !== 'string' || v.length > max) throw fail(400, msg); v = v.trim(); if (required && !v) throw fail(400, msg); return v; };

// الشكل اللي بيوصل للموقع العام: من غير هاتف ولا بريد ولا معرف عميل
export const publicReviews = items => items.filter(x => x.status === 'approved').slice(0, 300)
  .map(x => ({ id: x.id, name: x.name, rating: x.rating, comment: x.comment, tripTitle: x.tripTitle, journeyId: x.journeyId || '', category: x.category || '', photos: x.publicPhotos || [], createdAt: x.createdAt, approvedAt: x.reviewedAt }));

export async function handleReviews(req, res, p, m, ctx) {
  const { json, readJson, limit, locked, body, magic } = ctx;

  if (p === '/api/reviews/photo' && m === 'POST') {
    if (!await limit(req, 'review-photo', 8, 3600)) throw fail(429, 'عدد الصور كبير. حاول لاحقًا.');
    const type = req.headers['content-type']?.split(';')[0], ext = photoTypes[type];
    if (!ext) throw fail(415, 'اختر صورة JPG أو PNG أو WebP.');
    const b = await body(req, MAX_PHOTO);
    if (!b.length || !magic(b, ext)) throw fail(400, 'محتوى الملف لا يطابق نوع الصورة.');
    const name = randomUUID() + '.' + ext;
    await putReviewMedia(name, b, type);
    return json(res, 201, { photo: name });
  }

  if (p === '/api/reviews' && m === 'POST') {
    if (!await limit(req, 'review', 3, 3600)) throw fail(429, 'تم إرسال عدة تقييمات. حاول لاحقًا.');
    const d = await readJson(req);
    if (d.website) throw fail(400, 'تعذّر الإرسال.');
    if (d.consent !== true) throw fail(400, 'يرجى الموافقة على نشر التقييم بعد مراجعته.');
    const name = str(d.name, 80, 'أدخل اسمك.', true), comment = str(d.comment, 1500, 'اكتب تعليقك (حتى 1500 حرف).', true);
    if (comment.length < 10) throw fail(400, 'اكتب تعليقًا أوضح قليلًا (10 أحرف على الأقل).');
    const rating = Number(d.rating); if (!Number.isInteger(rating) || rating < 1 || rating > 5) throw fail(400, 'اختر التقييم من 1 إلى 5 نجوم.');
    const phone = str(d.phone, 35, 'أدخل رقم هاتف صحيح.'); if (phone && !/^[+0-9 ()-]{7,35}$/.test(phone)) throw fail(400, 'أدخل رقم هاتف صحيح.');
    const photos = Array.isArray(d.photos) ? d.photos : [];
    if (photos.length > 2 || photos.some(x => typeof x !== 'string' || !photoName.test(x))) throw fail(400, 'يمكن إرفاق صورتين بحد أقصى.');
    // الرحلة: إما رحلة منشورة من «من رحلاتنا» أو اسم رحلة يكتبه العميل
    const journeyId = str(d.journeyId, 80, 'الرحلة غير صالحة.');
    let tripTitle = str(d.tripTitle, 140, 'اختر الرحلة أو اكتب اسمها.'), category = str(d.category, 20, 'نوع الرحلة غير صالح.');
    if (journeyId) {
      const s = await readStore(), j = (s.published.journeys || []).find(x => x.id === journeyId && x.enabled);
      if (!j) throw fail(400, 'الرحلة المختارة لم تعد متاحة.');
      tripTitle = j.title; category = j.category;
    }
    if (!tripTitle) throw fail(400, 'اختر الرحلة أو اكتب اسمها.');
    if (category && !['hajj', 'umrah', 'ziyarat', 'tourism'].includes(category)) throw fail(400, 'نوع الرحلة غير صالح.');
    const customer = await currentCustomer(req, res).catch(() => null);
    const entry = { id: randomUUID(), name, phone, rating, comment, tripTitle, journeyId, category, photos, publicPhotos: [], customerId: customer?.id || '', email: customer?.email || '', status: 'pending', createdAt: new Date().toISOString(), reviewedAt: null, reviewedBy: '' };
    return await locked(async () => {
      const items = await readReviews();
      if (items.length >= 5000) throw fail(503, 'تعذّر استقبال تقييم جديد الآن.');
      if (photos.some(x => items.some(r => r.photos?.includes(x)))) throw fail(400, 'الصورة مستخدمة في تقييم آخر.');
      items.unshift(entry); await writeReviews(items);
      return json(res, 201, { ok: true, status: 'pending' });
    });
  }
  return null;
}

// مسارات الإدارة (بعد التحقق من جلسة مريم أو المدير)
export async function handleAdminReviews(req, res, p, m, ctx, user) {
  const { json, readJson, locked, url } = ctx;
  if (p === '/api/admin/reviews' && m === 'GET') return json(res, 200, { items: await readReviews() });
  if (p === '/api/admin/reviews/photo' && m === 'GET') {
    const name = url.searchParams.get('name') || '';
    if (!photoName.test(name) || !(await readReviews()).some(r => r.photos?.includes(name))) throw fail(404, 'الصورة غير موجودة');
    const data = await readReviewMedia(name);
    res.writeHead(200, { 'content-type': mimeOf(name), 'cache-control': 'private, no-store', 'x-content-type-options': 'nosniff' });
    return res.end(data);
  }
  if (p === '/api/admin/reviews' && m === 'PATCH') {
    const d = await readJson(req);
    if (!reviewStatuses.includes(d.status)) throw fail(400, 'حالة غير صالحة');
    return await locked(async () => {
      const items = await readReviews(), item = items.find(x => x.id === d.id);
      if (!item) throw fail(404, 'التقييم غير موجود');
      if (d.status === 'approved' && !item.publicPhotos?.length && item.photos?.length) {
        // نسخة عامة من الصور (المعتمدة فقط)
        const copies = [];
        for (const name of item.photos) { const file = randomUUID() + '.' + name.split('.').pop(); await putMedia(file, await readReviewMedia(name), mimeOf(name)); copies.push('/uploads/' + file); }
        item.publicPhotos = copies;
      }
      if (d.status !== 'approved' && item.publicPhotos?.length) {
        for (const src of item.publicPhotos) await removeMedia(src.replace('/uploads/', '')).catch(() => {});
        item.publicPhotos = [];
      }
      item.status = d.status; item.reviewedAt = new Date().toISOString(); item.reviewedBy = user.email;
      await writeReviews(items); return json(res, 200, { item });
    });
  }
  if (p === '/api/admin/reviews' && m === 'DELETE') {
    // الحذف النهائي متاح للمرفوض فقط، والصور الخاصة تتمسح معه
    const id = url.searchParams.get('id');
    return await locked(async () => {
      const items = await readReviews(), item = items.find(x => x.id === id);
      if (!item) throw fail(404, 'التقييم غير موجود');
      if (item.status !== 'rejected') throw fail(400, 'ارفضي التقييم أولًا قبل حذفه نهائيًا.');
      for (const name of item.photos || []) await removeReviewMedia(name).catch(() => {});
      await writeReviews(items.filter(x => x !== item)); return json(res, 200, { ok: true });
    });
  }
  return null;
}
