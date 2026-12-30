import { img, video } from '../data.js';
export const newId = () => globalThis.crypto.randomUUID?.() || Array.from(crypto.getRandomValues(new Uint8Array(16)), b => b.toString(16).padStart(2, '0')).join('');
import { programDefaults } from '../programs.js';
import { blankClientReview } from '../client-reviews.js';
const timed = { startOn: '', endOn: '' };
const text = 'اكتبي الوصف هنا';
const make = {
  trips: () => ({ title: 'رحلة جديدة', category: 'umrah', summary: text, details: '', price: '', duration: '', startDate: '', image: '', video: '', includes: [], enabled: false, ...structuredClone(programDefaults) }),
  offers: () => ({ title: 'عرض جديد', category: 'umrah', summary: text, details: '', price: '', duration: '', startDate: '', image: '', video: '', includes: [], enabled: false, badge: '', endDate: '', previousPrice: '' }),
  hotels: () => ({ title: 'فندق جديد', summary: text, image: '', enabled: false, ...timed, location: '', rating: 0, price: '', distance: '', photos: [] }),
  transportOptions: () => ({ title: 'وسيلة نقل جديدة', summary: text, image: '', enabled: false, ...timed, location: '', capacity: '', price: '' }),
  reviews: () => ({ title: 'اسم العميل', summary: 'اكتبي رأي العميل الحقيقي هنا', image: '', enabled: false, ...timed, rating: 5, consent: false }),
  articles: () => ({ title: 'مقال جديد', summary: 'اكتبي نص المقال هنا', image: '', enabled: false, ...timed, author: '', video: '' }),
  editorialServices: () => ({ title: 'خدمة جديدة', summary: text, image: img.kaabaArch, link: '/services', size: 'std', pos: '' }),
  editorialJourney: () => ({ title: 'خطوة جديدة', summary: text, image: img.passport }),
  editorialWhy: () => ({ title: 'ميزة جديدة', summary: text }),
  packages: () => ({ name: 'باقة جديدة', tag: '', list: ['اكتبي أول ميزة'], img: img.kaabaArch, featured: false }),
  madinah: () => ({ title: 'مزار جديد', summary: text, image: '', enabled: true }),
  faqs: () => ({ title: 'اكتبي السؤال هنا', summary: 'اكتبي الإجابة هنا' }),
  gallery: () => ({ src: img.kaabaArch, title: 'وصف الصورة' }),
  films: () => ({ src: video.makkah.src, title: 'عنوان الفيديو', poster: video.makkah.poster }),
  'home.slides': () => ({ src: img.kaabaArch, place: 'اسم المكان', line: 'وصف قصير' }),
  'home.stats': () => ({ n: 1, suffix: '', label: 'وصف الرقم' }),
  'siteSettings.branches': () => ({ name: 'فرع جديد', address: 'اكتبي عنوان الفرع', map: '' }),
  journeys: () => ({ title: 'رحلة جديدة', category: 'umrah', date: '', summary: '', program: '', highlights: [], image: '', photos: [], videos: [], enabled: false }),
  sheikhs: () => ({ title: 'اسم الشيخ', summary: '', image: '', video: '', confirmed: false, enabled: false }),
  camps: () => ({ title: 'وصف الصورة', place: 'mina', view: 'inside', season: '', image: '', enabled: false }),
  destinations: () => ({ title: 'وجهة جديدة', scope: 'domestic', summary: text, image: '', durationDays: 0, budget: '', tripType: '', hotels: '', activities: [], price: '', enabled: false })
};
export const lists = Object.keys(make);
export const limits = { packages: [3, 12], editorialServices: [1, 50], editorialJourney: [1, 50], editorialWhy: [1, 50], 'home.slides': [1, 8], 'home.stats': [1, 4], 'siteSettings.branches': [1, 30] };
export const limitOf = list => limits[list] || (list.startsWith('lists.') ? [0, 60] : list.startsWith('blocks#') ? [0, 40] : [0, 150]);
export function newItem(list, sample) {
  if (make[list]) return { id: newId(), ...make[list]() };
  // تقييم جديد في «تجارب عملائنا»: بيتضاف مخفي لحد ما مريم تنقل نصه من خرائط Google وتظهره
  if (list === 'lists.client-reviews') return { id: newId(), ...blankClientReview() };
  if (list.startsWith('blocks#')) return { id: newId(), src: img.kaabaArch, title: '' };
  // عنصر جديد بنفس حقول العناصر الموجودة في القائمة
  const out = { id: newId() };
  for (const [k, v] of Object.entries(sample || { t: '' })) if (k !== 'id') out[k] = /^(img|src)\d?$/.test(k) ? v : Array.isArray(v) ? v.slice(0, 1) : k === 't' || k === 'g' ? 'عنوان جديد' : k === 'd' ? text : v;
  return out;
}
export const newBlock = (type, place) => ({
  id: newId(), place, type, title: type === 'images' ? 'صور من رحلاتنا' : 'عنوان القسم الجديد', text: type === 'images' ? '' : 'اكتبي النص هنا.', image: type === 'split' ? img.kaabaArch : '',
  images: type === 'images' ? [img.kaabaArch, img.madinahDome, img.haramHall].map(src => ({ id: newId(), src, title: '' })) : [], cta: type === 'cta' ? 'تواصل معنا' : '', link: type === 'cta' ? '/contact' : '', enabled: true
});
