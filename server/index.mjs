import http from 'node:http';
import fs from 'node:fs/promises';
import { createReadStream } from 'node:fs';
import path from 'node:path';
import { randomBytes, randomUUID,createHash,createHmac,timingSafeEqual } from 'node:crypto';
import { getAccount, findAccount, saveAccount, passwordMatches } from './account.mjs';
import { root, uploadsDir, initStore, readStore, writeStore, readInquiries, writeInquiries, putMedia, mediaExists, removeMedia, readMedia, readAnalytics, writeAnalytics, readReviews, serverless } from './store.mjs';
import { handleAccount, currentCustomer, cleanupCustomers } from './customers.mjs';
import { handleReviews, handleAdminReviews, publicReviews } from './reviews.mjs';
import { handleGoogleReviews } from './google-reviews.mjs';
import {isCloud,publicMediaUrl,insertSession,loadSession,deleteSession,deleteRoleSessions,takeLimit,cleanupCloud,signUpload,inspectRemote} from './cloud.mjs';
import { trashRemoved, sweepMedia } from './media-sweep.mjs';
import { validateContent } from './validation.mjs';
import { requestStatuses } from '../src/request-status.js';
import { bookable } from '../src/programs.js';

const port=Number(process.env.API_PORT || process.env.PORT || 4000);
const sessions=new Map(), attempts=new Map(), inquiryAttempts=new Map();
const hour=3600000, sessionTtl=8*hour;
const secure=serverless||process.env.DAHMA_SECURE_COOKIE==='1';
let queue=Promise.resolve();
const locked=fn=>{const work=queue.then(fn);queue=work.catch(()=>{});return work};
const error=(status,message)=>Object.assign(new Error(message),{status});
const json=(res,status,data)=>{res.writeHead(status,{'content-type':'application/json; charset=utf-8','cache-control':'no-store','x-content-type-options':'nosniff'});res.end(JSON.stringify(data))};
function cookie(token,age){return 'dahma_session='+token+'; Path=/; HttpOnly; SameSite=Strict; Max-Age='+age+(secure?'; Secure':'')}
function token(req){return /(?:^|;\s*)dahma_session=([a-f0-9]{64})(?:;|$)/.exec(req.headers.cookie||'')?.[1]}
const hash=value=>createHash('sha256').update(value).digest('hex');
async function auth(req){
 const t=token(req);if(!t)return null;
 if(!serverless){const s=sessions.get(t);if(!s||s.expires<Date.now()){sessions.delete(t);return null}return s;}
 const row=await loadSession(hash(t));if(!row||Date.parse(row.expires_at)<=Date.now())return null;
 const account=await getAccount(row.role);if(!account||account.email!==row.email||hash(account.hash)!==row.account_hash)return null;
 return {email:row.email,role:row.role,expires:Date.parse(row.expires_at)};
}
async function revoke(req){const t=token(req);if(!t)return;if(serverless)await deleteSession(hash(t));else sessions.delete(t)}
async function requireAuth(req){const s=await auth(req);if(!s)throw error(401,'سجّل الدخول أولاً');return s;}
const clientIp=req=>String(serverless?(req.headers['x-vercel-forwarded-for']||req.headers['x-real-ip']||req.socket?.remoteAddress||'unknown'):(req.socket?.remoteAddress||'unknown')).split(',')[0].trim();
async function limitCloud(req,kind,n,seconds){return takeLimit(kind+':'+hash(clientIp(req)),n,seconds)}
// حد للمحاولات يشتغل في السحابة (جدول dahma_limits) وعلى الجهاز (ذاكرة)
const localLimits=new Map();
async function limit(req,kind,n,seconds){
 if(serverless)return limitCloud(req,kind,n,seconds);
 const k=kind+':'+clientIp(req),now=Date.now(),a=localLimits.get(k)||{n:0,until:now+seconds*1000};
 if(a.until<now){a.n=0;a.until=now+seconds*1000}
 if(a.n>=n)return false;a.n++;localLimits.set(k,a);return true;
}

function checkOrigin(req){
  if(req.headers['sec-fetch-site']==='cross-site')throw error(403,'طلب غير مسموح');
  if(req.headers.origin){let host;try{host=new URL(req.headers.origin).host}catch{throw error(403,'طلب غير مسموح')}
    const expected=(process.env.DAHMA_PUBLIC_ORIGIN||process.env.RENDER_EXTERNAL_URL) ? new URL(process.env.DAHMA_PUBLIC_ORIGIN||process.env.RENDER_EXTERNAL_URL).host : req.headers.host;
    if(host!==expected)throw error(403,'طلب غير مسموح');}
}
async function body(req,max=2*1024*1024){
  if(Number(req.headers['content-length'])>max)throw error(413,'حجم الملف أكبر من المسموح');
  const chunks=[];let n=0;
  for await (const c of req){n+=c.length;if(n>max)throw error(413,'حجم الملف أكبر من المسموح');chunks.push(c)}
  return Buffer.concat(chunks);
}
async function readJson(req){if(!req.headers['content-type']?.startsWith('application/json'))throw error(415,'صيغة غير مدعومة');try{return JSON.parse(await body(req))}catch(e){if(e.status)throw e;throw error(400,'صيغة بيانات غير صالحة')}}
const typeInfo={
 'image/jpeg':['jpg','image',12], 'image/png':['png','image',12], 'image/webp':['webp','image',12],
 'video/mp4':['mp4','video',100], 'video/webm':['webm','video',100]
};
function magic(b,ext){
  return ext==='jpg'?b.length>3&&b[0]===255&&b[1]===216&&b[2]===255:
  ext==='png'?b.subarray(0,8).equals(Buffer.from([137,80,78,71,13,10,26,10])):
  ext==='webp'?b.toString('ascii',0,4)==='RIFF'&&b.toString('ascii',8,12)==='WEBP':
  ext==='mp4'?b.toString('ascii',4,8)==='ftyp':
  ext==='webm'?b.subarray(0,4).equals(Buffer.from([26,69,223,163])):false;
}
const mime={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.svg':'image/svg+xml','.jpg':'image/jpeg','.jpeg':'image/jpeg','.png':'image/png','.webp':'image/webp','.mp4':'video/mp4','.webm':'video/webm','.json':'application/json','.ico':'image/x-icon','.woff2':'font/woff2'};
async function staticFile(req,res,file,cache='public, max-age=3600'){
  let stat;try{stat=await fs.stat(file)}catch{throw error(404,'الملف غير موجود')}
  if(!stat.isFile())throw error(404,'الملف غير موجود');
  const headers={'content-type':mime[path.extname(file)]||'application/octet-stream','cache-control':cache,'x-content-type-options':'nosniff','accept-ranges':'bytes'};
  const range=req.headers.range;
  let start=0,end=stat.size-1,status=200;
  if(range){const m=/^bytes=(\d*)-(\d*)$/.exec(range);
    if(!m||(!m[1]&&!m[2])){res.writeHead(416,{'content-range':'bytes */'+stat.size});return res.end();}
    if(!m[1])start=Math.max(0,stat.size-Number(m[2]));else{start=Number(m[1]);if(m[2])end=Math.min(end,Number(m[2]));}
    if(start>end||start>=stat.size){res.writeHead(416,{'content-range':'bytes */'+stat.size});return res.end();}
    status=206;headers['content-range']='bytes '+start+'-'+end+'/'+stat.size;
  }
  headers['content-length']=end-start+1;res.writeHead(status,headers);
  if(req.method==='HEAD')return res.end();
  const stream=createReadStream(file,{start,end});stream.on('error',()=>res.destroy());stream.pipe(res);
}
const today=()=>new Intl.DateTimeFormat('en-CA',{timeZone:'Africa/Cairo',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date());
const active=(x)=>x.enabled&&(!x.startOn||x.startOn<=today())&&(!x.endOn||x.endOn>=today());
const publicOnly=value=>{
 const {media,...rest}=value;
 return {...rest,announcement:{...rest.announcement,enabled:active(rest.announcement)},trips:rest.trips.filter(x=>x.enabled),offers:rest.offers.filter(x=>x.enabled&&(!x.endDate||x.endDate>=today())),madinah:rest.madinah.filter(x=>x.enabled),hotels:rest.hotels.filter(active),transportOptions:rest.transportOptions.filter(active),blocks:rest.blocks.filter(x=>x.enabled),sheikhs:rest.sheikhs.filter(x=>x.enabled),camps:rest.camps.filter(x=>x.enabled&&x.image),reviews:rest.reviews.filter(active),articles:rest.articles.filter(active)};
};
function activity(s,action,by){s.activity.unshift({id:randomUUID(),action,by,at:new Date().toISOString()});s.activity=s.activity.slice(0,100)}
// الحفظ التلقائي يتسجل مرة واحدة لكل فترة شغل
function logSave(s,by,auto){const last=s.activity[0];if(auto&&last?.action==='save'&&last.by===by&&Date.now()-Date.parse(last.at)<30*60000)last.at=new Date().toISOString();else activity(s,'save',by)}
function publish(s,snapshot,revision,by){
 s.history.unshift({id:randomUUID(),revision:s.publishedRevision,at:s.publishedAt||null,by,snapshot:structuredClone(s.published)});
 s.history=s.history.slice(0,10);s.published=structuredClone(snapshot);s.publishedRevision=revision;s.publishedAt=new Date().toISOString();s.scheduled=null;activity(s,'publish',by);
}
async function publishDue(){
 const s=await readStore();
 if(s.scheduled&&Date.parse(s.scheduled.at)<=Date.now()){
  const job=s.scheduled;publish(s,job.snapshot,job.revision,job.by);await writeStore(s);
 }
 return s;
}
const analyticsAttempts=new Map();
async function recordEvent(req,res){
 const data=await readJson(req),event=data.event,route=data.route;
 if(!['view','whatsapp','program'].includes(event)||typeof route!=='string'||!/^\/(?:[a-z-]+(?:\/[-a-zA-Z0-9]{1,70})?)?$/.test(route)||route.startsWith('/admin'))throw error(400,'حدث غير صالح');
 const ip=clientIp(req),now=Date.now(),a=analyticsAttempts.get(ip)||{n:0,until:now+60000};
 if(serverless&&!await limitCloud(req,'analytics',150,60))return json(res,202,{ok:false});
 if(a.until<now){a.n=0;a.until=now+60000}
 if(a.n>=150)return json(res,202,{ok:false});
 a.n++;analyticsAttempts.set(ip,a);
 const day=today(),key=event+':'+route;
 await locked(async()=>{const days=await readAnalytics();days[day]??={};const bucket=days[day];if(!Object.hasOwn(bucket,key)&&Object.keys(bucket).length>=500)return;bucket[key]=(bucket[key]||0)+1;
 for(const d of Object.keys(days).sort().slice(0,-90))delete days[d];await writeAnalytics(days)});
 return json(res,202,{ok:true});
}
async function verifyFiles(value){
  const files=new Set();
  function walk(v){if(typeof v==='string'&&/^\/uploads\/[a-f0-9-]{36}\.(jpg|png|webp|mp4|webm)$/.test(v))files.add(v);else if(v&&typeof v==='object')for(const item of Object.values(v))walk(item)}
  walk(value);
  for(const f of files)if(!await mediaExists(path.basename(f)))throw error(400,'ملف مرفوع غير موجود');
}
const adminView=({trash,...s})=>({...s,scheduled:s.scheduled?{at:s.scheduled.at,by:s.scheduled.by,revision:s.scheduled.revision}:null,history:s.history.map(({snapshot,...meta})=>meta)});
// الحالات معرّفة مرة واحدة في src/request-status.js (اللوحة وحساب العميل والسيرفر بيقروا منها)
const statuses=requestStatuses.map(x=>x.key);
const clip=(value,max,required=false)=>{if(typeof value!=='string'||value.length>max||(required&&!value.trim()))throw error(400,'أدخل البيانات المطلوبة بشكل صحيح');return value.trim()};
async function submitInquiry(req,res){
  const data=await readJson(req),ip=clientIp(req),now=Date.now();
  if(serverless&&!await limitCloud(req,'inquiries',5,900))throw error(429,'تم إرسال عدة طلبات. حاول مجدداً لاحقاً.');
  const a=inquiryAttempts.get(ip)||{count:0,until:now+15*60000};
  if(a.until<now){a.count=0;a.until=now+15*60000}
  if(a.count>=5)throw error(429,'تم إرسال عدة طلبات. حاول مجدداً لاحقاً.');
  a.count++;inquiryAttempts.set(ip,a);
  if(data.website||data.consent!==true)throw error(400,'يرجى الموافقة على استخدام البيانات للتواصل.');
  const name=clip(data.name,120,true),phone=clip(data.phone,35,true);
  if(!/^[+0-9 ()-]{7,35}$/.test(phone)||phone.replace(/\D/g,'').length<7)throw error(400,'أدخل رقم هاتف صحيح.');
  const email=clip(data.email??'',160);if(email&&!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))throw error(400,'أدخل بريداً صحيحاً أو اتركه فارغاً.');
  const people=Number(data.people);if(!Number.isInteger(people)||people<1||people>100)throw error(400,'عدد المسافرين غير صالح.');
  const category=clip(data.category,30,true);if(!['umrah','hajj','madinah','tourism','other'].includes(category))throw error(400,'اختر نوع الرحلة.');
  const message=clip(data.message??'',2000),ref=clip(data.reference??'',80);
  const source=clip(data.source??'contact',40);if(!/^[a-z0-9-]{1,40}$/.test(source))throw error(400,'مصدر الطلب غير صالح.');
  const details={};
  if(data.details!=null){
    if(typeof data.details!=='object'||Array.isArray(data.details)||Object.keys(data.details).length>20)throw error(400,'تفاصيل الطلب غير صالحة.');
    for(const [k,v] of Object.entries(data.details)){if(typeof k!=='string'||!k.trim()||k.length>40||typeof v!=='string'||v.length>300)throw error(400,'تفاصيل الطلب غير صالحة.');if(v.trim())details[k.trim()]=v.trim();}
  }
  // طريقة التواصل اللي اختارها العميل: من الموقع مباشرة، أو عبر واتساب (الطلب بيتسجل في الحالتين)
  const channel=data.channel==null?'website':data.channel;if(!['website','whatsapp'].includes(channel))throw error(400,'طريقة الإرسال غير صالحة.');
  // مفتاح يتولد في المتصفح لكل طلب: نفس المفتاح مرتين (ضغطة مكررة أو نت ضعيف) = نفس الطلب، مش طلب جديد
  const once=data.requestKey==null?'':data.requestKey;if(once!==''&&(typeof once!=='string'||!/^[a-f0-9-]{32,64}$/.test(once)))throw error(400,'بيانات غير صالحة.');
  const customer=await currentCustomer(req,res).catch(()=>null),openKey=randomBytes(18).toString('hex');
  const entry={id:randomUUID(),ref:'',name,phone,email,people,category,message,source,channel,requestKeyHash:once?hash(once):'',details,customerId:customer?.id||'',reference:'',referenceTitle:'',status:'new',openKeyHash:hash(openKey),whatsappOpenedAt:null,createdAt:new Date().toISOString(),updatedAt:null};
  return await retrying(()=>locked(async()=>{
    if(once){
      const items=await readInquiries(),same=items.find(x=>x.requestKeyHash===entry.requestKeyHash);
      if(same){same.openKeyHash=hash(openKey);await writeInquiries(items);return json(res,200,{id:same.id,ref:same.ref,key:openKey,repeated:true})}
    }
    if(ref){const s=await readStore();const rows=[...s.published.trips.map(x=>({...x,ref:'trip/'+x.id})),...s.published.offers.map(x=>({...x,ref:'offer/'+x.id}))];const item=rows.find(x=>x.ref===ref&&x.enabled&&(!x.endDate||x.endDate>=new Date().toISOString().slice(0,10)));if(!item||(ref.startsWith('trip/')&&!bookable(item,today())))throw error(400,'البرنامج لم يعد متاحًا للحجز. اختر برنامجًا آخر أو صمّم رحلتك.');entry.reference=ref;entry.referenceTitle=item.title;}
    const records=await readInquiries();if(records.length>=10000)throw error(503,'تعذر استقبال طلب جديد، يرجى التواصل هاتفياً.');
    entry.ref=nextRef(records);records.unshift(entry);await writeInquiries(records);return json(res,201,{id:entry.id,ref:entry.ref,key:openKey});
  }));
}
// رقم مرجعي متسلسل يبدأ من DAH-1001. في السحابة الكتابة بشرط النسخة، فلو اتنين بعتوا في نفس اللحظة واحد بس بيعدي والتاني بيحاول تاني.
const nextRef=records=>'DAH-'+(Math.max(1000,...records.map(x=>Number(/^DAH-(\d{4,9})$/.exec(x.ref||'')?.[1])||0))+1);
async function retrying(fn){for(let i=0;;i++){try{return await fn()}catch(e){if(e.status!==409||i>=3)throw e;await new Promise(r=>setTimeout(r,80+Math.random()*220))}}}
// متابعة طلب من غير حساب: رقم الطلب + نفس رقم الهاتف. الأرقام متسلسلة، فالرد واحد سواء الرقم غلط أو الهاتف غلط، ومحاولات محدودة.
const digits=v=>String(v||'').replace(/\D/g,'').replace(/^(00)?20(?=1\d{9}$)/,'0');
async function trackInquiry(req,res){
  if(!await limit(req,'inquiry-track',12,900))throw error(429,'محاولات كثيرة. حاول مرة أخرى بعد 15 دقيقة.');
  const data=await readJson(req),ref=clip(data.ref??'',20,true).toUpperCase(),phone=digits(clip(data.phone??'',35,true));
  const item=/^DAH-\d{4,9}$/.test(ref)&&phone.length>=7?(await readInquiries()).find(x=>x.ref===ref):null;
  if(!item||digits(item.phone)!==phone)throw error(404,'لم نجد طلبًا بهذا الرقم مع هذا الهاتف. راجع الرقمين وحاول مرة أخرى.');
  return json(res,200,{ref:item.ref,status:item.status,category:item.category,program:item.referenceTitle||'',createdAt:item.createdAt,updatedAt:item.updatedAt});
}
// الزائر ضغط «افتح واتساب»: بنسجل الوقت ده بس. ده مش دليل إن الرسالة اتبعتت.
async function markWhatsapp(req,res){
  if(!await limit(req,'inquiry-open',30,900))return json(res,202,{ok:false});
  const data=await readJson(req);
  if(typeof data.id!=='string'||typeof data.key!=='string'||!/^[a-f0-9]{36}$/.test(data.key))throw error(400,'بيانات غير صالحة');
  return await retrying(()=>locked(async()=>{
    const items=await readInquiries(),item=items.find(x=>x.id===data.id);
    if(!item||!item.openKeyHash||!timingSafeEqual(Buffer.from(item.openKeyHash,'hex'),Buffer.from(hash(data.key),'hex')))throw error(404,'الطلب غير موجود');
    if(!item.whatsappOpenedAt){item.whatsappOpenedAt=new Date().toISOString();await writeInquiries(items)}
    return json(res,200,{ok:true});
  }));
}
export async function handleRequest(req,res,overrideUrl){
  try{
    if(serverless&&!isCloud)throw error(503,'لم يتم ربط الباك إند بقاعدة البيانات السحابية');
    const url=new URL(overrideUrl||req.url,'http://localhost'),p=url.pathname,m=req.method;
    if(p.startsWith('/api/')){
      if(!['GET','HEAD'].includes(m))checkOrigin(req);
      if(p==='/api/health'&&m==='GET'){if(serverless)await readStore();return json(res,200,{ok:true,storage:isCloud?'cloud':'local',serverless});}
      if(p==='/api/google-reviews'&&m==='GET')return await handleGoogleReviews(res);
      if(p==='/api/event'&&m==='POST')return await recordEvent(req,res);
      if(p==='/api/inquiries'&&m==='POST')return await submitInquiry(req,res);
      if(p==='/api/inquiries/opened'&&m==='POST')return await markWhatsapp(req,res);
      if(p==='/api/inquiries/track'&&m==='POST')return await trackInquiry(req,res);
      const ctx={json,readJson,limit,locked,body,magic,url,readInquiries,readReviews};
      if(p.startsWith('/api/account/'))return await handleAccount(req,res,p,m,ctx);
      if(p.startsWith('/api/reviews')){const r=await handleReviews(req,res,p,m,ctx);if(r!==null)return r;throw error(404,'المسار غير موجود')}
      if(p==='/api/content'&&m==='GET'){const s=await locked(publishDue),reviews=await readReviews().catch(()=>[]);return json(res,200,{content:{...publicOnly(s.published),customerReviews:publicReviews(reviews)},publishedAt:s.publishedAt})}
      if(p==='/api/session'&&m==='GET'){const s=await auth(req);return json(res,200,{authenticated:!!s,email:s?.email||null,role:s?.role||null,cloud:isCloud,directUpload:isCloud&&serverless,configured:!!(await getAccount()||await getAccount('admin'))})}
      if(p==='/api/login'&&m==='POST'){
        const ip=clientIp(req);const now=Date.now();
        if(serverless&&!await limitCloud(req,'login',8,900))throw error(429,'محاولات كثيرة. حاول مرة أخرى بعد 15 دقيقة.');
        const a=attempts.get(ip)||{n:0,until:now+15*60000};if(a.until<now){a.n=0;a.until=now+15*60000}if(a.n>=8)throw error(429,'محاولات كثيرة. حاول مرة أخرى بعد 15 دقيقة.');
        const data=await readJson(req),account=typeof data.email==='string'?await findAccount(data.email.trim().toLowerCase()):null;
        if(!account||!passwordMatches(account,data.password)){a.n++;attempts.set(ip,a);throw error(401,'البريد الإلكتروني أو كلمة المرور غير صحيحة');}
        attempts.delete(ip);await revoke(req);const t=randomBytes(32).toString('hex');
        if(serverless){
          await insertSession({token_hash:hash(t),email:account.email,role:account.role,account_hash:hash(account.hash),expires_at:new Date(now+sessionTtl).toISOString()});
          await cleanupCloud().catch(()=>{});
        }else sessions.set(t,{email:account.email,role:account.role,expires:now+sessionTtl});
        res.setHeader('set-cookie',cookie(t,sessionTtl/1000));return json(res,200,{email:account.email});
      }
      if(p==='/api/logout'&&m==='POST'){await revoke(req);res.setHeader('set-cookie',cookie('',0));return json(res,200,{ok:true});}
      const user=await requireAuth(req);
      if(p.startsWith('/api/admin/reviews')){const r=await handleAdminReviews(req,res,p,m,{json,readJson,locked,url},user);if(r!==null)return r}
      if(p==='/api/admin/analytics'&&m==='GET')return json(res,200,{days:await readAnalytics()});
      if(p==='/api/admin/accounts'&&m==='GET'){
        if(user.role!=='admin')throw error(403,'هذه الصلاحية للمدير فقط');
        const creator=await getAccount(),admin=await getAccount('admin');return json(res,200,{creator:creator?.email||null,admin:admin?.email||null});
      }
      if(p==='/api/admin/accounts'&&m==='PUT'){
        if(user.role!=='admin')throw error(403,'هذه الصلاحية للمدير فقط');
        const d=await readJson(req);try{await saveAccount(d.email,d.password,'creator')}catch(e){throw error(400,'أدخل بريداً مختلفاً وكلمة مرور صالحة لا تقل عن 12 حرفاً.')}
        if(serverless)await deleteRoleSessions('creator');else for(const [key,v] of sessions)if(v.role==='creator')sessions.delete(key);
        return json(res,200,{ok:true});
      }
      if(p==='/api/admin/schedule'&&['POST','DELETE'].includes(m)){
        const data=m==='POST'?await readJson(req):null;
        return await locked(async()=>{const s=await publishDue();
         if(m==='DELETE'){s.scheduled=null;activity(s,'cancel',user.email)}
         else{
          if(s.revision!==data.revision)throw error(409,'النسخة تغيرت، أعد تحميل اللوحة.');
          const at=Date.parse(data.at);
          if(!Number.isFinite(at)||at<Date.now()+60000||at>Date.now()+366*86400000)throw error(400,'اختاري موعداً مستقبلياً خلال عام.');
          await verifyFiles(s.draft);s.scheduled={at:new Date(at).toISOString(),by:user.email,revision:s.revision,snapshot:structuredClone(s.draft)};activity(s,'schedule',user.email)
         }
         await writeStore(s);return json(res,200,adminView(s));
        });
      }
      if(p==='/api/admin/inquiries'&&m==='GET')return json(res,200,{items:(await readInquiries()).map(({openKeyHash,requestKeyHash,...x})=>x)});
      if(p==='/api/admin/inquiries'&&m==='PATCH'){
        const data=await readJson(req);if(!statuses.includes(data.status))throw error(400,'حالة غير صالحة');
        return await retrying(()=>locked(async()=>{
          const items=await readInquiries(),item=items.find(x=>x.id===data.id);if(!item)throw error(404,'الطلب غير موجود');
          if(item.status!==data.status){
            const at=new Date().toISOString();item.log=[...(item.log||[]),{status:data.status,by:user.email,at}].slice(-30);item.status=data.status;item.updatedAt=at;await writeInquiries(items);
          }
          const {openKeyHash,requestKeyHash,...shown}=item;return json(res,200,{item:shown});
        }));
      }
      if(p==='/api/admin/content'&&m==='GET')return json(res,200,adminView(await locked(publishDue)));
      if(p==='/api/admin/restore'&&m==='POST'){
        const data=await readJson(req);
        return await locked(async()=>{const s=await publishDue();if(s.revision!==data.revision)throw error(409,'النسخة تغيرت، أعد تحميل اللوحة.');const old=s.history.find(h=>h.id===data.id);if(!old)throw error(404,'النسخة غير موجودة');s.draft=validateContent(old.snapshot);await verifyFiles(s.draft);s.revision++;s.updatedAt=new Date().toISOString();activity(s,'restore',user.email);await writeStore(s);return json(res,200,adminView(s))});
      }
      if(p==='/api/admin/content'&&['PUT','POST'].includes(m)){
        const data=await readJson(req);const validated=validateContent(data.content);await verifyFiles(validated);
        return await locked(async()=>{
          const s=await publishDue();if(data.revision!==s.revision)throw error(409,'تم تعديل المحتوى من جلسة أخرى. أعد تحميل اللوحة قبل الحفظ.');
          trashRemoved(s,s.draft.media,validated.media);s.draft=validated;s.revision++;s.updatedAt=new Date().toISOString();
          if(m==='POST')publish(s,s.draft,s.revision,user.email);else logSave(s,user.email,url.searchParams.get('auto')==='1');
          await writeStore(s);return json(res,200,adminView(s));
        });
      }
      if(p==='/api/admin/media/raw'&&m==='GET'){
        const name=(url.searchParams.get('src')||'').replace(/^\/uploads\//,'');if(!/^[a-f0-9-]{36}\.(jpg|png|webp|mp4|webm)$/.test(name)||!await mediaExists(name))throw error(404,'الملف غير موجود');
        if(serverless&&isCloud){res.writeHead(302,{location:publicMediaUrl(name),'cache-control':'private, no-store'});return res.end();}
        const data=await readMedia(name);res.writeHead(200,{'content-type':mime[path.extname(name)],'cache-control':'private, max-age=600','x-content-type-options':'nosniff'});return res.end(data);
      }
      if(p==='/api/admin/upload/sign'&&m==='POST'){
        if(!isCloud||!serverless)throw error(400,'الرفع المباشر غير مطلوب في التشغيل المحلي');
        if(!await limitCloud(req,'upload',100,3600))throw error(429,'عدد الملفات المرفوعة كبير، حاولي لاحقاً.');
        const data=await readJson(req),info=typeInfo[data.mime];
        if(!info)throw error(415,'اختاري صورة أو فيديو بصيغة مدعومة');
        const [ext,type,limit]=info,size=Number(data.size);
        if(!Number.isSafeInteger(size)||size<=0||size>Math.min(limit,45)*1048576)throw error(413,'حجم الملف أكبر من المسموح');
        const id=randomUUID(),file=id+'.'+ext,name=clip(data.name||file,255,true);
        const payload={id,file,type,mime:data.mime,name,size,expires:Date.now()+2*hour};
        const encoded=Buffer.from(JSON.stringify(payload)).toString('base64url'),signature=createHmac('sha256',token(req)).update(encoded).digest('hex');
        return json(res,200,{url:await signUpload(file),ticket:encoded+'.'+signature});
      }
      if(p==='/api/admin/upload/finish'&&m==='POST'){
        if(!isCloud||!serverless)throw error(400,'الرفع المباشر غير مطلوب في التشغيل المحلي');
        const data=await readJson(req),ticket=typeof data.ticket==='string'?data.ticket:'';
        const [encoded,sig,...extra]=ticket.split('.');
        if(!encoded||!sig||extra.length||!/^[-_a-zA-Z0-9]{1,1800}$/.test(encoded)||!(/^[a-f0-9]{64}$/.test(sig)))throw error(400,'بيانات الرفع غير صالحة');
        const expected=createHmac('sha256',token(req)).update(encoded).digest();
        if(!timingSafeEqual(expected,Buffer.from(sig,'hex')))throw error(403,'رابط الرفع غير صالح');
        const meta=JSON.parse(Buffer.from(encoded,'base64url').toString('utf8')),info=typeInfo[meta.mime];
        if(!info||meta.expires<Date.now()||!(/^[a-f0-9-]{36}\.(jpg|png|webp|mp4|webm)$/.test(meta.file)))throw error(400,'انتهت صلاحية الرفع');
        const actual=await inspectRemote(meta.file);
        if(actual.size!==meta.size||actual.size>Math.min(info[2],45)*1048576||actual.type!==meta.mime||!magic(actual.bytes,info[0])){
          await removeMedia(meta.file).catch(()=>{});throw error(400,'حجم أو نوع الملف المرفوع غير مطابق');
        }
        return json(res,201,{id:meta.id,type:meta.type,src:'/uploads/'+meta.file,name:meta.name,size:actual.size,createdAt:new Date().toISOString()});
      }
      if(p==='/api/admin/upload'&&m==='POST'){
        if(serverless)throw error(400,'استخدمي الرفع المباشر من لوحة المحتوى');
        const mimeType=req.headers['content-type']?.split(';')[0],info=typeInfo[mimeType];if(!info)throw error(415,'اختر JPG أو PNG أو WebP أو MP4 أو WebM');
        const [ext,type,limit]=info,b=await body(req,Math.min(limit,isCloud?45:100)*1024*1024);if(!magic(b,ext))throw error(400,'محتوى الملف لا يطابق نوعه');
        const id=randomUUID(),file=id+'.'+ext;
        await putMedia(file,b,mimeType);
        const name=(url.searchParams.get('name')||file).slice(0,255);
        return json(res,201,{id,type,src:'/uploads/'+file,name,size:b.length,createdAt:new Date().toISOString()});
      }
      throw error(404,'المسار غير موجود');
    }
    if(!['GET','HEAD'].includes(m))throw error(405,'الطريقة غير مسموحة');
    if(p.startsWith('/uploads/')){
      const name=p.slice(9);if(!/^[a-f0-9-]{36}\.(jpg|png|webp|mp4|webm)$/.test(name))throw error(404,'الملف غير موجود');
      if(isCloud){res.writeHead(302,{location:publicMediaUrl(name),'cache-control':'public, max-age=3600'});return res.end()}
      return await staticFile(req,res,path.join(uploadsDir,name),'public, max-age=31536000, immutable');
    }
    const dist=path.join(root,'dist'),relative=decodeURIComponent(p).replace(/^\/+/,''),file=path.resolve(dist,relative||'index.html');
    if(!(file===dist||file.startsWith(dist+path.sep)))throw error(403,'غير مسموح');
    return await staticFile(req,res,file,relative.startsWith('assets/')?'public, max-age=31536000, immutable':'no-cache');
  }catch(e){if(!res.headersSent)json(res,e.status||500,{error:e.status?e.message:'حدث خطأ في السيرفر'});else res.destroy();if(!e.status)console.error(e)}
}
async function sweep(){const s=await readStore(),remove=sweepMedia(s);if(!remove.length)return;await writeStore(s);for(const src of remove)await removeMedia(path.basename(src))}
export async function startServer(){
 await initStore();
 for(const [role,prefix] of [['creator','DAHMA_ADMIN'],['admin','DAHMA_SUPERADMIN']]){
  const email=process.env[prefix+'_EMAIL'],password=process.env[prefix+'_PASSWORD'];
  if(email&&password&&!await getAccount(role))await saveAccount(email,password,role);
 }
 const server=http.createServer((req,res)=>handleRequest(req,res));server.requestTimeout=180000;
 setInterval(()=>locked(sweep).catch(e=>console.error('Media cleanup failed:',e.message)),3600000).unref();
setInterval(()=>locked(publishDue).catch(e=>console.error('Scheduled publish check failed:',e.message)),60000).unref();
setInterval(()=>{const now=Date.now();for(const [k,v] of sessions)if(v.expires<now)sessions.delete(k);for(const [k,v] of attempts)if(v.until<now)attempts.delete(k);for(const [k,v] of inquiryAttempts)if(v.until<now)inquiryAttempts.delete(k);for(const [k,v] of analyticsAttempts)if(v.until<now)analyticsAttempts.delete(k);for(const [k,v] of localLimits)if(v.until<now)localLimits.delete(k);cleanupCustomers()},60000).unref();
server.listen(port,process.env.HOST||'0.0.0.0',()=>console.log('Dahma CMS API: http://localhost:'+port));

 return server;
}
if(!serverless)await startServer();
