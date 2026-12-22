import {tripPhotos,tripFilms} from '../real-media';
import {reviewArtwork} from '../review-artwork';
import { api } from '../content';
import { assetLabels, videoLabels } from '../content-model';
import { img, video } from '../data';
const named = new Map([...Object.entries(img).map(([k, v]) => [v, assetLabels[k]]), ...Object.entries(video).flatMap(([k, v]) => [[v.src, videoLabels[k]]])]);
for(const x of [...tripPhotos,...tripFilms,...reviewArtwork]) {named.set(x.src,x.title);if(x.poster)named.set(x.poster,'غلاف '+x.title);}
export const assetName = path => named.get(path) || path.split('/').pop();
export const LONG_SIDE = 2000;
const kinds = { jpg: 'image/jpeg', jpeg: 'image/jpeg', png: 'image/png', webp: 'image/webp', mp4: 'video/mp4', webm: 'video/webm' };
const typeOf = file => file.type || kinds[file.name.split('.').pop().toLowerCase()] || '';
// الصورة المرفوعة تتقري من الخادم نفسه عشان المتصفح يسمح بحفظ التعديل عليها
export const editableUrl = src => src.startsWith('/uploads/') ? '/api/admin/media/raw?src=' + encodeURIComponent(src) : src;
export const loadImage = src => new Promise((ok, no) => { const i = new Image(); if(src.startsWith('/api/admin/media/raw')||src.startsWith('https://'))i.crossOrigin='anonymous'; i.onload = () => ok(i); i.onerror = () => no(Error('الصورة دي مش بتتفتح. جرّبي صورة تانية.')); i.src = src; });
export const toBlob = (canvas, quality = .86) => new Promise((ok, no) => canvas.toBlob(b => b ? ok(b) : no(Error('المتصفح ما قدرش يحفظ الصورة.')), 'image/webp', quality));
export async function shrink(file) {
  const url = URL.createObjectURL(file);
  try {
    const i = await loadImage(url).catch(() => { throw Error(/hei[cf]/i.test(file.type + file.name) ? 'صورة HEIC من الآيفون مش مدعومة في المتصفح ده. احفظيها JPG وارفعيها.' : 'الملف ده مش صورة سليمة.'); });
    const scale = Math.min(1, LONG_SIDE / Math.max(i.naturalWidth, i.naturalHeight));
    if (scale === 1 && file.size < 400 * 1024 && ['image/jpeg', 'image/png', 'image/webp'].includes(typeOf(file))) return file;
    const c = document.createElement('canvas'); c.width = Math.round(i.naturalWidth * scale); c.height = Math.round(i.naturalHeight * scale);
    c.getContext('2d').drawImage(i, 0, 0, c.width, c.height); const b = await toBlob(c);
    return b.size < file.size || !['image/jpeg', 'image/png', 'image/webp'].includes(typeOf(file)) ? new File([b], file.name.replace(/\.[^.]+$/, '') + (b.type === 'image/webp' ? '.webp' : '.png'), { type: b.type }) : file;
  } finally { URL.revokeObjectURL(url); }
}
export async function upload(file) {
  const video = typeOf(file).startsWith('video/'), ready = video ? file : await shrink(file), type = typeOf(ready);
  if (video && !['video/mp4', 'video/webm'].includes(type)) throw Error('الفيديو لازم يكون MP4 أو WebM.');
  const limit = video ? 45 : 12; if (ready.size > limit * 1048576) throw Error('الملف أكبر من ' + limit + ' ميجا.');
  const session=await api('/session');
  let item;
  if(session.directUpload){
    const signed=await api('/admin/upload/sign',{method:'POST',body:JSON.stringify({name:ready.name,mime:type,size:ready.size})});
    // Only a one-file, time-limited URL is exposed; no service credential in browser.
    const u=new URL(signed.url);
    if(u.protocol!=='https:'||!u.hostname.endsWith('.supabase.co')||!u.pathname.startsWith('/storage/v1/object/upload/sign/dahma-media/'))throw Error('رابط رفع غير صالح');
    const res=await fetch(u,{method:'PUT',body:ready,headers:{'Content-Type':type},credentials:'omit'});
    if(!res.ok)throw Error('لم ينجح رفع الملف إلى التخزين السحابي ('+res.status+'). حاولي مرة أخرى.');
    item=await api('/admin/upload/finish',{method:'POST',body:JSON.stringify({ticket:signed.ticket})});
  }else item=await api('/admin/upload?name=' + encodeURIComponent(ready.name), { method: 'POST', body: ready, headers: { 'Content-Type': type } });
  return { ...item, before: file.size };
}
export const sizeText = n => n >= 1048576 ? (n / 1048576).toFixed(1) + ' ميجا' : Math.max(1, Math.round(n / 1024)) + ' كيلو';
