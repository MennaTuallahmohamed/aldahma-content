import { defaultContent, seoRoutes, categories, sectionOptions, upgradeContent, isMediaPath, blockTypes, linkRoutes, builtinImages, builtinVideos, journeyTypes, tourismScopes, tourismBudgets, tourismTypes, campPlaces, campViews } from '../src/content-model.js';
import { programDefaults, programLevels, availabilities } from '../src/programs.js';
const categoryKeys = categories.map(c=>c.key);
const fail = label => { throw Object.assign(new Error('بيانات غير صالحة: ' + label), {status:400}); };
const object = (v,label) => { if (!v || typeof v !== 'object' || Array.isArray(v)) fail(label); return v; };
const str = (v,label,max=300,required=false) => { if(typeof v!=='string' || v.length>max || (required&&!v.trim())) fail(label); return v; };
const bool = (v,label) => {if(typeof v!=='boolean') fail(label);return v;};
const number = (v,label) => {if(!Number.isSafeInteger(v)||v<0||v>1000000000) fail(label);return v;};
const media = (v,type,required=false) => {if(v===''&&!required)return v;if(!isMediaPath(v,type))fail('رابط '+type);return v;};
const list = (v,label,fn,min=0,max=150) => {if(!Array.isArray(v)||v.length<min||v.length>max)fail(label);return v.map(fn);};
const id = v=>{if(typeof v!=='string'||!/^[-a-zA-Z0-9]{1,70}$/.test(v))fail('معرّف');return v;};
const unique = (arr,label)=>{if(new Set(arr.map(x=>x.id)).size!==arr.length)fail(label);return arr;};
const date = v=>{str(v,'التاريخ',10);if(v&&(!/^\d{4}-\d{2}-\d{2}$/.test(v)||Number.isNaN(Date.parse(v))||new Date(v).toISOString().slice(0,10)!==v))fail('التاريخ');return v;};
const item = (v,isOffer=false)=>{
  object(v,'برنامج');
  const category=str(v.category,'القسم',30,true); if(!categoryKeys.includes(category))fail('القسم');
  const entry={
    id:id(v.id), title:str(v.title,'العنوان',200,true), category,
    summary:str(v.summary,'الوصف المختصر',700,true), details:str(v.details,'التفاصيل',10000),
    price:str(v.price,'السعر',100), duration:str(v.duration,'المدة',100),
    startDate:date(v.startDate), image:media(v.image,'image'),
    video:media(v.video,'video'), enabled:bool(v.enabled,'الظهور'),
    includes:list(v.includes,'الخدمات المشمولة',x=>str(x,'خدمة',300,true),0,40)
  };
  // خانات برامج العمرة والحج: اختيارية، والبرامج القديمة بتاخد القيمة الفاضية
  if(!isOffer){
    const p={...programDefaults,...v},nights=(n,l)=>{number(n,l);if(n>60)fail(l);return n;};
    Object.assign(entry,{returnDate:date(p.returnDate),nightsMakkah:nights(p.nightsMakkah,'ليالي مكة'),nightsMadinah:nights(p.nightsMadinah,'ليالي المدينة'),
      hotelMakkah:str(p.hotelMakkah,'فندق مكة',160),hotelMadinah:str(p.hotelMadinah,'فندق المدينة',160),level:pick(str(p.level,'مستوى الإقامة',20),'مستوى الإقامة',programLevels),
      roomType:str(p.roomType,'نوع الغرفة',120),airline:str(p.airline,'شركة الطيران',120),transport:str(p.transport,'الانتقالات',300),camp:str(p.camp,'المخيم',300),
      priceFrom:number(p.priceFrom,'السعر بالأرقام'),availability:pick(str(p.availability||'open','حالة التوفر',20),'حالة التوفر',availabilities),
      photos:list(p.photos,'صور البرنامج',x=>media(x,'image',true),0,80),brochure:media(p.brochure,'image')});
    if(entry.startDate&&entry.returnDate&&entry.returnDate<entry.startDate)fail('تاريخ العودة قبل تاريخ السفر');
  }
  if(isOffer){entry.badge=str(v.badge,'وسم العرض',100); entry.endDate=date(v.endDate); entry.previousPrice=str(v.previousPrice,'السعر السابق',100);}
  return entry;
};
// التعديلات على الصفحات نفسها: عناوين نصية آمنة فقط، والقيم نص عادي أو ملف معروف.
const address = v=>{if(typeof v!=='string'||!/^[\p{L}\p{M}\p{N} .:|#@_-]{1,160}$/u.test(v)||/__proto__|prototype|constructor/.test(v))fail('عنوان التعديل');return v;};
const map = (v,label,fn,max=3000)=>{const rows=Object.entries(object(v,label));if(rows.length>max)fail(label);return Object.fromEntries(rows.map(([k,x])=>[address(k),fn(x)]));};
// روابط Google Maps فقط لخريطة الفروع
const mapLink = v=>{str(v,'رابط الخريطة',600);if(!v)return v;let u;try{u=new URL(v)}catch{fail('رابط الخريطة')}
  const ok=u.protocol==='https:'&&(u.hostname==='maps.app.goo.gl'||(u.hostname==='goo.gl'&&u.pathname.startsWith('/maps'))||(['www.google.com','google.com','maps.google.com'].includes(u.hostname)&&(u.hostname==='maps.google.com'||u.pathname.startsWith('/maps'))));
  if(!ok)fail('رابط الخريطة');return u.toString()};
const pick = (v,label,options)=>{if(v===''||options.some(o=>o.key===v))return v;fail(label)};
const anyMedia = v=>{if(v!==''&&!isMediaPath(v,'image')&&!isMediaPath(v,'video'))fail('ملف الصورة');return v;};
const row = v=>{
  object(v,'عنصر');const out={id:id(v.id)};const entries=Object.entries(v);if(entries.length>20)fail('عنصر');
  for(const [k,x] of entries){
    if(k==='id')continue;if(!/^[a-z][a-zA-Z0-9]{0,15}$/.test(k)||k==='constructor'||k==='prototype')fail('حقل عنصر');
    out[k]=/^(img|src)\d?$/.test(k)?media(x,'image'):Array.isArray(x)?list(x,'قائمة',t=>str(t,'بند',500),0,40):str(x,'نص العنصر',3000);
  }
  return out;
};
const block = v=>{
  object(v,'قسم مضاف');if(!blockTypes.includes(v.type))fail('نوع القسم');
  const link=str(v.link,'رابط القسم',40);if(link&&!linkRoutes.includes(link))fail('رابط القسم');
  return {id:id(v.id),place:address(v.place),type:v.type,title:str(v.title,'عنوان القسم',250),text:str(v.text,'نص القسم',6000),image:media(v.image,'image'),
    images:unique(list(v.images,'صور القسم',x=>{object(x,'صورة');return {id:id(x.id),src:media(x.src,'image',true),title:str(x.title,'وصف الصورة',200)}},0,40),'صور القسم'),cta:str(v.cta,'زر القسم',120),link,enabled:bool(v.enabled,'ظهور القسم')};
};
export function validateContent(input){
  object(input,'المحتوى'); input=upgradeContent(input); const h=object(input.home,'الرئيسية');
  const home={
    title:str(h.title,'عنوان الرئيسية',250,true),subtitle:str(h.subtitle,'عنوان فرعي',250,true),lead:str(h.lead,'نبذة',2000,true),
    animateStats:bool(h.animateStats,'حركة الأرقام'),
    stats:unique(list(h.stats,'الأرقام',s=>{object(s,'رقم');return {id:id(s.id),n:number(s.n,'الرقم'),suffix:str(s.suffix,'اللاحقة',12),label:str(s.label,'وصف الرقم',180,true)}},1,4),'الأرقام'),
    slides:unique(list(h.slides,'صور الرئيسية',s=>{object(s,'صورة');return {id:id(s.id),src:media(s.src,'image',true),place:str(s.place,'المكان',200,true),line:str(s.line,'الوصف',300)}} ,1,8),'الصور'),
    sections:list(h.sections,'أقسام الرئيسية',v=>{object(v,'قسم');if(!sectionOptions.some(([key])=>key===v.key))fail('قسم');return {key:v.key,visible:bool(v.visible,'ظهور القسم')}},sectionOptions.length,sectionOptions.length),
    hadith:str(h.hadith,'الحديث',1200,true),hadithSource:str(h.hadithSource,'المصدر',150,true)
  };
  if(new Set(home.sections.map(s=>s.key)).size!==sectionOptions.length)fail('ترتيب الأقسام');
  const a=object(input.announcement,'الإعلان');
  const announcement={enabled:bool(a.enabled,'تفعيل الإعلان'),text:str(a.text,'نص الإعلان',220,a.enabled),cta:str(a.cta,'زر الإعلان',60),link:str(a.link,'رابط الإعلان',40),startOn:date(a.startOn),endOn:date(a.endOn)};
  if(!['/trips','/umrah','/hajj','/madinah','/tourism','/contact'].includes(announcement.link))fail('رابط الإعلان');
  if(announcement.startOn&&announcement.endOn&&announcement.startOn>announcement.endOn)fail('مدة الإعلان');
  const b=object(input.siteSettings,'إعدادات الموقع');
  const websitePhone=(v,label)=>{str(v,label,35,true);if(!/^[+0-9 ()-]{3,35}$/.test(v))fail(label);return v};
  const whatsapp=str(b.whatsapp,'واتساب',18,true);if(!/^\d{7,15}$/.test(whatsapp))fail('واتساب');
  const facebook=str(b.facebook,'فيسبوك',250);if(facebook){try{const u=new URL(facebook);if(u.protocol!=='https:'||!['facebook.com','www.facebook.com','m.facebook.com'].includes(u.hostname))fail('فيسبوك')}catch{fail('فيسبوك')}}
  const siteSettings={name:str(b.name,'اسم الشركة',150,true),motto:str(b.motto,'الشعار النصي',200,true),phone:websitePhone(b.phone,'الهاتف'),phoneIntl:websitePhone(b.phoneIntl,'الهاتف الدولي'),hotline:websitePhone(b.hotline,'الخط الساخن'),whatsapp,facebook,hours:str(b.hours,'مواعيد العمل',300,true),logo:media(b.logo,'image'),
   branches:unique(list(b.branches,'الفروع',x=>{object(x,'فرع');return {id:id(x.id),name:str(x.name,'اسم الفرع',100,true),address:str(x.address,'عنوان الفرع',500,true),map:mapLink(x.map??'')}} ,1,30),'الفروع')};
  const seo={};for(const [route] of seoRoutes){const x=object(input.seo[route],'SEO');seo[route]={title:str(x.title,'عنوان SEO',150,true),description:str(x.description,'وصف SEO',320)}}
  const extras={};
  for(const k of ['hotels','transportOptions','reviews','articles']){
   extras[k]=unique(list(input[k],k,v=>{
    object(v,k);const x={id:id(v.id),title:str(v.title,'العنوان',200,true),summary:str(v.summary,'الوصف',12000,true),image:media(v.image,'image'),enabled:bool(v.enabled,'الظهور'),startOn:date(v.startOn),endOn:date(v.endOn)};
    if(x.startOn&&x.endOn&&x.startOn>x.endOn)fail('مدة الظهور');
    if(k==='hotels'){x.location=str(v.location,'المدينة',160);x.rating=number(v.rating,'التصنيف');if(x.rating>5)fail('التصنيف');x.price=str(v.price,'السعر',100);x.distance=str(v.distance??'','المسافة من الحرم',120);x.photos=list(v.photos??[],'صور الفندق',p=>media(p,'image',true),0,80)}
    if(k==='transportOptions'){x.location=str(v.location,'المسار',160);x.capacity=str(v.capacity,'السعة',80);x.price=str(v.price,'السعر',100)}
    if(k==='reviews'){x.rating=number(v.rating,'التقييم');if(x.rating<1||x.rating>5)fail('التقييم');x.consent=bool(v.consent,'موافقة العميل');if(x.enabled&&!x.consent)fail('يلزم موافقة صاحب التقييم')}
    if(k==='articles'){x.author=str(v.author,'المؤلف',120);x.video=media(v.video,'video');}
    return x;
   }),k);
  }
  for(const k of ['editorialServices','editorialJourney','editorialWhy']){
   extras[k]=unique(list(input[k],k,v=>{
    object(v,k);const x={id:id(v.id),title:str(v.title,'العنوان',160,true),summary:str(v.summary,'الوصف',2000,true)};
    if(k!=='editorialWhy')x.image=media(v.image,'image',true);
    if(k==='editorialServices'){x.link=str(v.link,'مسار',40);if(!seoRoutes.some(([r])=>r===x.link))fail('رابط الخدمة');x.size=str(v.size,'الحجم',8);if(!['std','tall','wide'].includes(x.size))fail('الحجم');x.pos=str(v.pos,'الموضع',30)}
    return x;
   },1,50),k);
  }
  const journeys=unique(list(input.journeys,'رحلاتنا',v=>{object(v,'رحلة');
    const x={id:id(v.id),title:str(v.title,'اسم الرحلة',200,true),category:pick(str(v.category,'نوع الرحلة',20,true),'نوع الرحلة',journeyTypes),date:date(v.date),
      summary:str(v.summary,'نبذة الرحلة',3000),program:str(v.program,'البرنامج',10000),highlights:list(v.highlights,'أبرز اللحظات',t=>str(t,'لحظة',300,true),0,30),
      image:media(v.image,'image'),photos:list(v.photos,'صور الرحلة',t=>media(t,'image',true),0,80),videos:list(v.videos,'فيديوهات الرحلة',t=>media(t,'video',true),0,20),enabled:bool(v.enabled,'الظهور')};
    if(x.enabled&&!x.date)fail('اكتبي تاريخ الرحلة قبل إظهارها');
    return x;},0,300),'رحلاتنا');
  const destinations=unique(list(input.destinations,'وجهات السياحة',v=>{object(v,'وجهة');
    const days=v.durationDays??0;if(!Number.isSafeInteger(days)||days<0||days>60)fail('مدة الرحلة');
    return {id:id(v.id),title:str(v.title,'اسم الوجهة',150,true),scope:pick(str(v.scope,'نطاق الوجهة',20,true),'نطاق الوجهة',tourismScopes),summary:str(v.summary,'وصف الوجهة',2000),image:media(v.image,'image'),
      durationDays:days,budget:pick(str(v.budget??'','الميزانية',20),'الميزانية',tourismBudgets),tripType:pick(str(v.tripType??'','نوع الرحلة',20),'نوع الرحلة',tourismTypes),
      hotels:str(v.hotels??'','الفنادق',2000),activities:list(v.activities??[],'الأنشطة',t=>str(t,'نشاط',200,true),0,30),price:str(v.price??'','السعر',100),enabled:bool(v.enabled,'الظهور')};},0,150),'وجهات السياحة');
  const sheikhs=unique(list(input.sheikhs,'شيوخ الدهمة',v=>{object(v,'شيخ');return {id:id(v.id),title:str(v.title,'اسم الشيخ',120,true),summary:str(v.summary??'','نبذة الشيخ',1000),image:media(v.image,'image'),video:media(v.video??'','video'),confirmed:bool(v.confirmed??false,'تأكيد المشاركة'),enabled:bool(v.enabled,'الظهور')}},0,40),'شيوخ الدهمة');
  const camps=unique(list(input.camps,'صور المخيمات',v=>{object(v,'صورة مخيم');const x={id:id(v.id),title:str(v.title,'وصف صورة المخيم',200,true),place:pick(str(v.place,'المشعر',20,true),'المشعر',campPlaces),view:pick(str(v.view,'نوع الصورة',20,true),'نوع الصورة',campViews),season:str(v.season??'','الموسم',60),image:media(v.image,'image'),enabled:bool(v.enabled,'الظهور')};
    if(x.enabled&&!x.image)fail('اختاري صورة المخيم قبل إظهارها');return x;},0,80),'صور المخيمات');
  const madinah=unique(list(input.madinah,'مزارات المدينة',s=>{object(s,'مزار');return {id:id(s.id),title:str(s.title,'اسم المزار',200,true),summary:str(s.summary,'وصف المزار',2000,true),image:media(s.image,'image'),enabled:bool(s.enabled,'الظهور')}}),'مزارات المدينة');
  const pageHeroes={};
  for(const [key,def] of Object.entries(defaultContent.pageHeroes)){
    const p=object(input.pageHeroes?.[key],key);
    pageHeroes[key]={crumb:key,title:str(p.title,'عنوان '+key,200,true),lead:str(p.lead,'مقدمة '+key,2000,true),image:media(p.image,'image',true),cta:str(p.cta??def.cta??'اسأل عن هذا البرنامج','زر الإجراء',120,true)};
  }
  const faqs=unique(list(input.faqs,'الأسئلة الشائعة',f=>{object(f,'سؤال');return {id:id(f.id),title:str(f.title,'السؤال',300,true),summary:str(f.summary,'الإجابة',3000,true)}}),'الأسئلة');
  const packages=unique(list(input.packages,'الباقات',p=>{object(p,'باقة');return {id:id(p.id),name:str(p.name,'اسم الباقة',200,true),tag:str(p.tag,'وصف الباقة',150),list:list(p.list,'المميزات',x=>str(x,'ميزة',300,true),1,30),img:media(p.img,'image',true),featured:bool(p.featured,'باقة مميزة')}} ,3,12),'الباقات');
  // «من رحلاتنا»: نوع الرحلة وتاريخها اختياريين، والصفوف القديمة من غيرهم تفضل زي ما هي
  const memory=p=>({...(p.category?{category:journeyTypes.some(t=>t.key===p.category)?p.category:fail('نوع الرحلة')}:{}),...(p.date?{date:date(p.date)}:{})});
  const gallery=unique(list(input.gallery,'المعرض',p=>{object(p,'صورة');return {id:id(p.id),src:media(p.src,'image',true),title:str(p.title,'وصف الصورة',200,true),...memory(p)}}),'المعرض');
  const films=unique(list(input.films,'الفيديوهات',p=>{object(p,'فيديو');return {id:id(p.id),src:media(p.src,'video',true),poster:media(p.poster,'image'),title:str(p.title,'عنوان الفيديو',200,true),...memory(p)}}),'الفيديوهات');
  const assetOverrides={};
  for (const [k,v] of Object.entries(object(input.assetOverrides,'الاستبدالات'))){
    if(builtinImages.includes(k)) assetOverrides[k]=media(v,'image',true);
    else if(builtinVideos.includes(k)) assetOverrides[k]=media(v,'video',true);
    else fail('ملف أصلي غير معروف');
  }
  const uploaded=unique(list(input.media,'مكتبة الملفات',p=>{
    object(p,'ملف'); const type=p.type; if(!['image','video'].includes(type))fail('النوع');
    const src=media(p.src,type,true); if(!src.startsWith('/uploads/'))fail('ملف مرفوع');
    return {id:id(p.id),type,src,name:str(p.name,'اسم الملف',255,true),size:number(p.size,'حجم الملف'),createdAt:str(p.createdAt,'تاريخ الرفع',40),...(p.album?{album:str(p.album,'الألبوم',80)}:{}),...(p.alt?{alt:str(p.alt,'وصف الملف',250)}:{})};
  },0,2000),'مكتبة الملفات');
  const edits={
    textOverrides:map(input.textOverrides,'النصوص',v=>str(v,'النص',6000)),
    imageOverrides:map(input.imageOverrides,'الصور',anyMedia),
    focus:map(input.focus,'نقطة التركيز',v=>{if(typeof v!=='string'||!/^\d{1,3}% \d{1,3}%$/.test(v))fail('نقطة التركيز');return v}),
    hiddenSections:map(input.hiddenSections,'الأقسام المخفية',v=>bool(v,'إخفاء القسم'),300),
    lists:map(input.lists,'قوائم الصفحات',v=>unique(list(v,'قائمة',row,0,60),'قائمة'),200),
    blocks:unique(list(input.blocks,'الأقسام المضافة',block,0,150),'الأقسام المضافة')
  };
  return {realMediaEdition:1,calmHomeEdition:1,fullHomeEdition:1,redesignEdition:1,transformEdition:1,...edits,home,pageHeroes,announcement,siteSettings,seo,...extras,journeys,sheikhs,camps,destinations,madinah,faqs,packages,trips:unique(list(input.trips,'الرحلات',v=>item(v)), 'الرحلات'),
    offers:unique(list(input.offers,'العروض',v=>item(v,true)), 'العروض'),gallery,films,assetOverrides,media:uploaded};
}
