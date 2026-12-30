export const tripTypes = { hajj: 'الحج', umrah: 'العمرة', madinah: 'زيارة المدينة المنورة' };
export const stages = ['before','during','madinah'];
export const storageKey = 'dahma:pilgrim-companion:v1';
// [المفتاح، الاسم كامل (للطباعة)، الأيقونة، الاسم القصير على الشاشة]. المفاتيح القديمة ثابتة عشان المحفوظ عند الزوار يفضل شغال.
const common = [
  ['passport','جواز السفر والمستندات','id','جواز السفر'], ['tickets','التذاكر والتأشيرة وبيانات الحجز','calendar','التذاكر والتأشيرة'],
  ['hotel','عنوان الفندق ورقم الحجز','pin','عنوان الفندق'], ['money','احتياجاتي المالية','id','المحفظة'],
  ['book','المصحف أو تطبيق الأذكار','moon','المصحف'], ['duas','دفتر الأدعية وأمانات الدعاء','pen','دفتر الأدعية'],
  ['clothes','ملابس مناسبة ومريحة','star','ملابس مريحة'], ['shoes','حذاء مريح','check','حذاء مريح'],
  ['mat','مصلية صغيرة','moon','المصلية'], ['medicine','الأدوية الشخصية والوصفات','shield','الأدوية'],
  ['glasses','النظارة الطبية عند الحاجة','check','النظارة'], ['hygiene','مستلزمات العناية الشخصية','heart','العناية الشخصية'],
  ['charger','الشاحن','ticket','الشاحن'], ['umbrella','مظلة شخصية','sun','المظلة'], ['bag','حقيبة صغيرة','check','حقيبة صغيرة'],
];
const ihram = ['ihram','ملابس الإحرام للرجال (عند الحاجة)','star','ملابس الإحرام'];
const extra = { umrah: [ihram], hajj: [ihram,['camp','مستلزمات الإقامة في المشاعر حسب البرنامج','check','مستلزمات المشاعر']], madinah: [['rawda','بيانات حجز زيارة الروضة، إن وُجد','calendar','موعد الروضة']] };
export function packingItems(type, custom=[]) { return [...(extra[type] || []), ...common, ...custom.map(x=>[x.id,x.label,'check',x.label])]; }
export function freshState(){return {type:'',bags:{},custom:{},duas:'',card:{hotel:'',address:'',supervisor:'',phone:''},tally:{tawaf:0,sai:0},stage:'before',step:{umrah:0,hajj:0}};}
export function readState(storage){try {const v=JSON.parse(storage.getItem(storageKey)||'null');const clean=freshState();if(!v||typeof v!=='object')return clean;clean.type=Object.hasOwn(tripTypes,v.type)?v.type:'';for(const type of Object.keys(tripTypes)){if(Array.isArray(v.bags?.[type]))clean.bags[type]=v.bags[type].filter(x=>typeof x==='string');if(Array.isArray(v.custom?.[type]))clean.custom[type]=v.custom[type].filter(x=>x&&typeof x.id==='string'&&typeof x.label==='string');}clean.duas=typeof v.duas==='string'?v.duas.slice(0,12000):'';for(const k of Object.keys(clean.card))if(typeof v.card?.[k]==='string')clean.card[k]=v.card[k].slice(0,180);for(const k of Object.keys(clean.tally))if(Number.isInteger(v.tally?.[k]))clean.tally[k]=Math.max(0,Math.min(7,v.tally[k]));if(stages.includes(v.stage))clean.stage=v.stage;for(const k of Object.keys(clean.step))if(Number.isInteger(v.step?.[k]))clean.step[k]=Math.max(0,Math.min(40,v.step[k]));return clean;}catch{return freshState();}}
export function toggleItem(state,id){const bag=state.bags[state.type]||[];return {...state,bags:{...state.bags,[state.type]:bag.includes(id)?bag.filter(x=>x!==id):[...bag,id]}};}
export function completion(items,done){ return items.length ? Math.round(items.filter(([id])=>done.includes(id)).length/items.length*100) : 0; }
export const escapeHTML = value => String(value ?? '').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
export function offlineDocument({state,kind,hotline}) { const e=escapeHTML; const type=tripTypes[state.type]||'رحلتي'; const done=state.bags[state.type]||[];
  const list=packingItems(state.type,state.custom[state.type]||[]).map(([id,label])=>`<li>${done.includes(id)?'✓':'□'} ${e(label)}</li>`).join('');
  const card=Object.entries({hotel:'الفندق',address:'العنوان',supervisor:'المشرف',phone:'رقم المشرف'}).map(([k,label])=>`<p><b>${label}:</b> ${e(state.card[k]||'—')}</p>`).join('');
  const content=kind==='pack'?`<h2>شنطتي · ${e(type)}</h2><ul>${list}</ul>`:kind==='card'?`<h2>بطاقة رحلتي</h2><div class="card">${card}<p><b>الخط الساخن للدهمة:</b> ${e(hotline)}</p></div>`:`<h2>دعوات أحملها معي</h2><p class="notes">${e(state.duas||'لم تكتب دعوات بعد.')}</p>`;
  return `<!doctype html><html dir="rtl" lang="ar"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>الدهمة للسياحة | ${e(type)}</title><style>body{font-family:'IBM Plex Sans Arabic',Tahoma,Arial,sans-serif;color:#000;background:white;max-width:680px;margin:auto;padding:30px;line-height:1.8}header{border-bottom:4px solid #EE9421;padding-bottom:16px}h1{font-size:26px;margin:0}li{margin:9px 0;list-style:none}ul{padding:0}.notes{white-space:pre-wrap;overflow-wrap:anywhere}button{font:inherit;padding:10px 20px;background:#EE9421;color:black;border:0;border-radius:6px;margin-top:24px}p{font-size:17px}.card p{font-size:24px;line-height:1.7;border-bottom:1px solid #EFC87D;padding:10px 0;margin:0}@media print{button{display:none}body{padding:0}}</style><header><h1>الدهمة للسياحة</h1><p>صدق نرتقي به</p></header>${content}<button onclick="window.print()">طباعة أو حفظ PDF</button></html>`;
}
