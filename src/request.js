import { api, authorizedPreview } from './content';
import { brand } from './data';

/* طلبات الموقع: الطلب يتحفظ في قاعدة البيانات أولًا وياخد رقم مرجعي حقيقي (DAH-1001)،
   وبعدها نجهز رسالة واتساب بنفس الرقم. فتح واتساب بيتسجل لوحده، وده مش معناه إن الرسالة اتبعتت ولا إن الحجز اتأكد. */

export const kindLabels = { umrah: 'عمرة', hajj: 'حج', madinah: 'زيارة المدينة المنورة', tourism: 'رحلة سياحية', other: 'استفسار عام' };
const lineOf = (label, value) => value || value === 0 ? `${label}: ${value}` : '';

export function requestMessage({ ref, kind, name, people, when, program, details = {}, note, intro }) {
  const kindText = kindLabels[kind] || kindLabels.other;
  return [
    intro || `السلام عليكم، أرغب في الاستفسار عن ${kind === 'other' ? 'رحلة' : kindText}.`,
    lineOf('الاسم', name),
    lineOf('نوع الرحلة', kindText),
    lineOf('عدد المسافرين', people),
    lineOf('موعد السفر', when || 'حسب الاتفاق'),
    lineOf('البرنامج المختار', program),
    ...Object.entries(details).filter(([, v]) => v).map(([k, v]) => `${k}: ${v}`),
    note ? 'ملاحظات: ' + note : '',
    ref ? 'رقم الطلب: ' + ref : '',
    'مصدر الطلب: الموقع الإلكتروني للدهمة للسياحة.',
  ].filter(Boolean).join('\n');
}
export const whatsappUrl = text => `${brand.wa}?text=${encodeURIComponent(text)}`;

// يحفظ الطلب ويرجع رقمه. details: كائن نصوص قصيرة بالعربي (اسم الحقل ← القيمة) بيظهر لمريم في اللوحة
export async function saveRequest({ name, phone, email = '', people, kind, when = '', program = '', details = {}, note = '', source, consent, reference = '', channel = 'website', requestKey }) {
  if (authorizedPreview) throw Object.assign(new Error('هذه معاينة فقط، لم يتم حفظ طلب حقيقي.'), { preview: true });
  const fields = Object.fromEntries(Object.entries({ 'موعد السفر': when, 'البرنامج المختار': program, ...details }).filter(([, v]) => v !== '' && v != null).map(([k, v]) => [k, String(v)]));
  const result = await api('/inquiries', { method: 'POST', body: JSON.stringify({ name, phone, email, people: Number(people) || 1, category: kind in kindLabels ? kind : 'other', message: note, source, details: fields, consent: !!consent, website: '', reference, channel, requestKey }) });
  return result; // {id, ref, key}
}
// رقم دولي لرابط واتساب: 010… المصري يبقى 2010…
export const whatsappNumber = phone => String(phone || '').replace(/\D/g, '').replace(/^00/, '').replace(/^0(?=1\d{9}$)/, '20');
export const newRequestKey = () => globalThis.crypto?.randomUUID?.() || Array.from(crypto.getRandomValues(new Uint8Array(18)), b => b.toString(16).padStart(2, '0')).join('');
// حدث مجمّع من غير بيانات شخصية (نفس عدّاد الموقع): whatsapp = ضغطة، program = فتح تفاصيل برنامج
export function track(event, route = decodeURIComponent((location.hash || '#/').slice(1).split('?')[0]) || '/') {
  if (authorizedPreview) return;
  fetch('/api/event', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ event, route }), keepalive: true }).catch(() => {});
}
export const trackRequest = (ref, phone) => api('/inquiries/track', { method: 'POST', body: JSON.stringify({ ref, phone }) });
// بيتنادى لما الزائر يضغط زر فتح واتساب (بعد حفظ الطلب)
export function markOpened(receipt) {
  if (!receipt?.id || !receipt?.key) return;
  fetch('/api/inquiries/opened', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ id: receipt.id, key: receipt.key }), keepalive: true, credentials: 'same-origin' }).catch(() => {});
}
