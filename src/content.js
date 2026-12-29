import { defaultContent, upgradeContent } from './content-model.js';
import {brand,services,journey,why} from './data.js';
export let content = defaultContent;
export let authorizedPreview=false;
export let editing=false;
export function markEditing(value){editing=!!value;}
export const pageSlug=()=>decodeURIComponent((location.hash||'#/').slice(2).split(/[/?]/)[0])||'home';
export function markPreview(value){authorizedPreview=!!value;}
export function applyContent(next) {
 if(!next)return;
 content=upgradeContent(next);
 const b=content.siteSettings;
 Object.assign(brand,{name:b.name,motto:b.motto,phone:b.phone,phoneIntl:b.phoneIntl,hotline:b.hotline,wa:'https://wa.me/'+b.whatsapp,facebook:b.facebook,hours:b.hours,branches:b.branches.map(x=>[x.name,x.address,x.id,x.map||''])});
 services.splice(0,services.length,...content.editorialServices.map(x=>({id:x.id,t:x.title,d:x.summary,img:x.image,to:x.link,size:x.size,pos:x.pos})));
 journey.splice(0,journey.length,...content.editorialJourney.map(x=>({id:x.id,t:x.title,d:x.summary,img:x.image})));
 why.splice(0,why.length,...content.editorialWhy.map(x=>[x.title,x.summary,x.id]));
}
export function resolveMedia(path) { return content.assetOverrides[path] || path; }
export async function api(path, options = {}) {
  const response = await fetch('/api' + path, { credentials: 'same-origin', cache:'no-store', ...options,
    headers: { ...(options.body && typeof options.body === 'string' ? { 'Content-Type': 'application/json' } : {}), ...options.headers } });
  const result = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(result.error || 'تعذّر الاتصال بالسيرفر');
  return result;
}
