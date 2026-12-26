import { real, tripFilms, tripPhotos, extraOriginalPhotos } from './real-media.js';
import { reviewArtwork } from './review-artwork.js';
import { img, video, stats, packages, heroSlides, faq, brand, services, journey, why } from './data.js';

export const categories = [
  { key: 'umrah', label: 'العمرة' }, { key: 'hajj', label: 'الحج' },
  { key: 'madinah', label: 'المدينة المنورة' }, { key: 'tourism', label: 'السياحة' }
];
export const seoRoutes=[['/','الرئيسية'],['/memories','من رحلاتنا'],['/trips','الرحلات والعروض'],['/umrah','العمرة'],['/hajj','الحج'],['/madinah','المدينة'],['/tourism','السياحة'],['/services','الخدمات'],['/hotels','الفنادق'],['/transport','النقل'],['/blog','دليل السفر والمقالات'],['/reviews','آراء العملاء'],['/guide','دليل المعتمر'],['/tools','الأدوات'],['/about','عن الدهمة'],['/contact','التواصل'],['/request','طلب تواصل']];
export const pageLabels = ["السياحة", "الخدمات", "تواصل معنا", "العمرة", "الحج", "دليل المعتمر", "أدوات المعتمر"];
export const assetLabels = {
 kaabaArch:'الكعبة من المحراب', kaabaNight:'الكعبة ليلاً', madinah:'المسجد النبوي', arafatDusk:'عرفات وقت الغروب',
 arafatRock:'جبل عرفة', namira:'مسجد نمرة', haramHall:'أروقة الحرم', toHaram:'الطريق إلى الحرم',
 streetNight:'شوارع مكة ليلاً', roomView:'غرفة الفندق', teaView:'إطلالة الفندق', bedView:'غرفة إقامة',
 clockTower:'برج الساعة', towers:'الأبراج', cabin:'الطائرة من الداخل', passport:'جواز السفر',
 wing:'الطيران', beach:'الشاطئ', sea:'البحر', trainStation:'محطة القطار', trainHaramain:'قطار الحرمين',
 vanLexus:'سيارة فان', carAirport:'استقبال المطار', madinahSign:'لافتة المدينة', madinahDome:'القبة الخضراء',
 quranCourt:'القرآن في المسجد', madinahSunset:'المدينة عند الغروب', trainInside:'القطار من الداخل',
 roomKaaba:'غرفة بإطلالة على الكعبة', roomMadinah:'غرفة بإطلالة على المدينة', makkahTowers:'أبراج مكة',
 madinahBirds:'ساحة المسجد النبوي', kaabaSunset:'الكعبة وقت الغروب', saiCrowd:'المسعى',
 crowdRoad:'الطريق المزدحم', windowTea:'نافذة الفندق'
};
export const videoLabels = { makkah:'المسجد الحرام', madinah:'المسجد النبوي', street:'الطريق إلى الحرم', sea:'رحلة بحرية' };
export const sectionOptions = [
 ['about','من نحن'],['memories','دعوة لصفحة من رحلاتنا'],
 ['hadith','الحديث الشريف'],['facts','الأرقام والإحصائيات'],['talbiyah','شريط التلبية'],['services','الخدمات'],['programs','الرحلات والعروض'],
 ['transport','النقل والانتقالات'],['journey','خطوات الرحلة'],['tools','أدوات المعتمر'],['stay','الإقامة والفنادق'],
 ['packages','الباقات'],['planner','مخطط الرحلة'],['films','الفيديوهات'],
 ['gallery','معرض الصور'],['why','لماذا الدهمة'],['ask','الأسئلة والتواصل']
];
const heroDefaults = {
 "الفنادق": {crumb:"الفنادق",title:"إقامة مختارة لرحلتك",lead:"تعرّف على خيارات الإقامة التي يضيفها فريق الدهمة واستفسر عن التوفر.",image:"@roomView",cta:"استفسر عن الإقامة"},
 "النقل والانتقالات": {crumb:"النقل والانتقالات",title:"انتقالات تُسهّل رحلتك",lead:"تعرّف على وسائل النقل المتاحة ضمن برامجنا.",image:"@trainHaramain",cta:"استفسر عن النقل"},
 "دليل السفر والمقالات": {crumb:"دليل السفر والمقالات",title:"معك قبل السفر",lead:"معلومات وأخبار ونصائح ينشرها فريق الدهمة.",image:"@passport",cta:"تواصل معنا"},
 "آراء العملاء": {crumb:"آراء العملاء",title:"تجارب ضيوفنا",lead:"آراء وتجارب يشاركها فريق الدهمة بإذن أصحابها.",image:"@madinahSunset",cta:"تواصل معنا"},
 "المدينة المنورة": {crumb:"المدينة المنورة",title:"المدينة المنورة، حيث السكينة",lead:"اكتشف زيارات المدينة، من المسجد النبوي إلى المزارات، واختر البرنامج المناسب لك.",cta:"استفسر عن زيارتك",image:"@madinahSunset"},
 "الرحلات والعروض": {crumb:"الرحلات والعروض",title:"ابحث عن رحلتك القادمة",lead:"تصفح البرامج والعروض المتاحة، واحفظ اختياراتك ثم اطلب التواصل مع فريق الدهمة.",cta:"تحدث إلى فريقنا",image:"@kaabaArch"},
  "عن الدهمة": {crumb:"عن الدهمة",title:"صدق نرتقي به",lead:"نحن الدهمة للسياحة. منذ 17 عامًا نرافق ضيوف الرحمن إلى مكة والمدينة، ونحمل عنهم كل ما يشغلهم عن الطواف والدعاء.",cta:"احجز مقعدك الآن",image:"@kaabaNight"},
  "السياحة": {
    "crumb": "السياحة",
    "title": "إجازتك القادمة، على مقاسك",
    "lead": "رحلات داخل مصر وخارجها، نرتبها لك من التذكرة إلى الفندق إلى الانتقالات.",
    "image": "@sea"
  },
  "الخدمات": {
    "crumb": "الخدمات",
    "title": "خدمات سفر كاملة في مكان واحد",
    "lead": "طيران، فنادق، انتقالات، تأشيرات. نرتبها معًا فلا تتشتت بين أكثر من جهة.",
    "image": "@wing"
  },
  "تواصل معنا": {
    "crumb": "تواصل معنا",
    "title": "نردّ عليك بنفسنا",
    "lead": "اكتب لنا على واتساب أو اتصل بنا، وسنساعدك في اختيار الأنسب.",
    "cta": "راسلنا الآن",
    "image": "@toHaram"
  },
  "العمرة": {
    "crumb": "العمرة",
    "title": "عمرة تبدأ في مكة وتكتمل في المدينة",
    "lead": "نرتب لك الطواف والسعي، ثم نصحبك إلى المدينة المنورة بجدول هادئ وإقامة مريحة.",
    "cta": "احجز عمرتك",
    "image": "@kaabaArch"
  },
  "الحج": {
    "crumb": "الحج",
    "title": "الحج، رحلة العمر بتنظيم يُطمئنك",
    "lead": "من يوم التروية إلى طواف الوداع، فريق يرافقك في كل مشعر ويشرح لك كل خطوة.",
    "cta": "احجز مقعدك في الحج",
    "image": "@arafatDusk"
  },
  "دليل المعتمر": {
    "crumb": "دليل المعتمر",
    "title": "دليلك قبل أن تحزم حقيبتك",
    "lead": "قائمة تجهيز تفاعلية، وأماكن تزورها، وأجوبة عن أكثر الأسئلة تكرارًا.",
    "cta": "اسأل عن رحلتك",
    "image": "@passport"
  },
  "أدوات المعتمر": {
    "crumb": "أدوات المعتمر",
    "title": "أدوات صغيرة تسهّل رحلتك",
    "lead": "اختر برنامجك في دقيقة، وعدّ أشواطك، واحسب ميزانيتك، واحفظ أدعيتك.",
    "cta": "اسأل الفريق",
    "image": "@kaabaArch"
  }
};
for (const hero of Object.values(heroDefaults)) hero.image = img[hero.image.slice(1)];
const sacredHeroImages={'العمرة':{old:img.kaabaArch,next:real('p1-03.jpg')},'الحج':{old:img.arafatDusk,next:real('p2-03.jpg')},'المدينة المنورة':{old:img.madinahSunset,next:real('p2-02.jpg')}};
for(const [key,v] of Object.entries(sacredHeroImages))heroDefaults[key].image=v.next;
const originalGallery = [
  { id: 'photo-1', src: img.kaabaArch, title: "الكعبة المشرفة من نافذة المحراب" },
  { id: 'photo-2', src: img.madinah, title: "المسجد النبوي" },
  { id: 'photo-3', src: img.arafatDusk, title: "جبل عرفة عند الغروب" },
  { id: 'photo-4', src: img.toHaram, title: "الطريق إلى الحرم" },
  { id: 'photo-5', src: img.wing, title: "رحلة الطيران" },
  { id: 'photo-6', src: img.madinahSunset, title: "المسجد النبوي وقت الغروب" },
  { id: 'photo-7', src: img.trainStation, title: "قطار الحرمين السريع" },
  { id: 'photo-8', src: img.carAirport, title: "استقبال من المطار" },
  { id: 'photo-9', src: img.quranCourt, title: "ساعة مع القرآن" },
  { id: 'photo-10', src: img.towers, title: "أبراج الفنادق" },
  { id: 'photo-11', src: img.haramHall, title: "داخل أروقة الحرم" },
  { id: 'photo-12', src: img.beach, title: "شواطئ الغروب" },
  { id: 'photo-13', src: img.streetNight, title: "ليالي مكة" },
  { id: 'photo-14', src: img.roomKaaba, title: "غرفة بإطلالة على الكعبة" },
  { id: 'photo-15', src: img.kaabaSunset, title: "الكعبة وقت الغروب" },
  { id: 'photo-16', src: img.madinahBirds, title: "المسجد النبوي والحمام" },
  { id: 'photo-17', src: img.makkahTowers, title: "أبراج مكة" },
  { id: 'photo-18', src: img.saiCrowd, title: "نحو المسعى" },
  { id: 'photo-19', src: img.crowdRoad, title: "الطريق إلى الحرم يوم الجمعة" },
 ];
// الرئيسية الكاملة: كل الأقسام ظاهرة بهذا الترتيب، ويقدر المحرر يخفي أي قسم من اللوحة.
export const fullHome = ['about','facts','hadith','services','programs','talbiyah','transport','journey','tools','stay','packages','planner','films','gallery','why','memories','ask'];
const fullSections = () => [...fullHome,...sectionOptions.map(([key])=>key).filter(key=>!fullHome.includes(key))].map(key=>({key,visible:true}));
export const defaultContent = {
  realMediaEdition: 1,
  calmHomeEdition: 1,
  fullHomeEdition: 1,
  home: {
    title: 'رحلتك إلى بيت الله،',
    subtitle: 'بطمأنينة تبدأ من أول خطوة',
    lead: 'أكثر من 17 عامًا ونحن نرافق ضيوف الرحمن في الحج والعمرة، بفنادق وطيران ونقل وإشراف ديني وإداري نختاره بأنفسنا.',
    animateStats: true,
    sections: fullSections(),
    stats: stats.map((s,i)=>({ ...s, id: 'stat-'+i })),
    slides: heroSlides.map((s,i)=>({...s,id:'slide-'+i})).map(s=>s.id==='slide-3'?{...s,src:real('p2-03.jpg'),place:'المسجد الحرام',line:'من رحلاتنا'}:s),
    hadith: '«العُمْرَةُ إِلَى العُمْرَةِ كَفَّارَةٌ لِمَا بَيْنَهُمَا، وَالحَجُّ المَبْرُورُ لَيْسَ لَهُ جَزَاءٌ إِلَّا الجَنَّةُ»',
    hadithSource: 'متفق عليه'
  },
  pageHeroes: Object.fromEntries(Object.entries(heroDefaults).map(([k,v])=>[k,{cta:'اسأل عن هذا البرنامج',...v}])),
  announcement: { enabled:false, text:'', cta:'عرض الرحلات', link:'/trips',startOn:'',endOn:'' },
  siteSettings: {name:brand.name,motto:brand.motto,phone:brand.phone,phoneIntl:brand.phoneIntl,hotline:brand.hotline,whatsapp:'201555559795',facebook:brand.facebook,hours:brand.hours,branches:brand.branches.map(([name,address],i)=>({id:'branch-'+i,name,address})),logo:''},
  seo:Object.fromEntries(seoRoutes.map(([route,label])=>[route,{title:label+' | '+brand.name,description:''}])),
  hotels:[],transportOptions:[],reviews:[],articles:[],
  editorialServices:services.map((v,i)=>({id:'service-'+i,title:v.t,summary:v.d,image:v.img,link:v.to,size:v.size,pos:v.pos||''})),
  editorialJourney:journey.map((v,i)=>({id:'journey-'+i,title:v.t,summary:v.d,image:v.img})),
  editorialWhy:why.map(([title,summary],i)=>({id:'why-'+i,title,summary})), 
  madinah: [
    {id:'madinah-1',title:'المسجد النبوي',summary:'زيارة المسجد النبوي والصلاة فيه.',image:img.madinahDome,enabled:true},
    {id:'madinah-2',title:'الروضة الشريفة',summary:'استفسر من فريق الرحلة عن إجراءات التصريح والزيارة.',image:img.madinahSign,enabled:true},
    {id:'madinah-3',title:'مسجد قباء',summary:'زيارة مسجد قباء ضمن برنامج المزارات المتفق عليه.',image:'',enabled:true},
    {id:'madinah-5',title:'جبل أحد',summary:'زيارة جبل أحد والتعرف على تاريخه.',image:real('p4-04.jpg'),enabled:true},
    {id:'madinah-dates',title:'مزارع التمور',summary:'زيارة مزارع التمور والتعرف على تمور المدينة ضمن البرنامج المتفق عليه.',image:'',enabled:true}
  ],
  faqs: faq.map(([title,summary],i)=>({id:'faq-'+i,title,summary})),
  packages: packages.map((s,i)=>({...s,featured: !!s.featured,id:'package-'+i})),
  trips: [],
  offers: [],
  gallery: [...tripPhotos,...reviewArtwork],
  films: tripFilms,
  assetOverrides: {},
  textOverrides: {}, imageOverrides: {}, focus: {}, hiddenSections: {}, lists: {}, blocks: [],
  media: []
};
export const freshContent = () => structuredClone(defaultContent);
// Add V2 fields without replacing an existing account, trip, upload or published copy.
export function upgradeContent(value) {
  const old = value || {};
  const merged = {...freshContent(), ...old};
  merged.home = {...defaultContent.home,...old.home};
  merged.pageHeroes = {...defaultContent.pageHeroes,...old.pageHeroes};
  merged.announcement={...defaultContent.announcement,...old.announcement};
  merged.siteSettings={...defaultContent.siteSettings,...old.siteSettings};
  merged.seo={...defaultContent.seo,...old.seo};
  // مسجد القبلتين اتشال من المزارات بطلب الإدارة (ديسمبر 2026). لو اتضاف تاني من اللوحة بياخد id جديد ويفضل.
  if (Array.isArray(merged.madinah)) merged.madinah = merged.madinah.filter(x => !(x.id==='madinah-4' && x.title==='مسجد القبلتين'));
  if (old.realMediaEdition !== 1) {
    const untouched = (row, seed, collection) => seed && Object.keys(seed).every(k => row[k] === seed[k])
      && !old.assetOverrides?.[row.src] && !old.assetOverrides?.[row.poster]
      && ![old.textOverrides,old.imageOverrides,old.focus].some(map=>Object.keys(map||{}).some(k=>k.includes(collection+'#'+row.id+'.')));
    const append = (rows, seeds) => [...rows, ...seeds.filter(seed => !rows.some(row => row.id === seed.id)).slice(0,Math.max(0,150-rows.length))];
    const originalFilms = ['makkah','madinah','street'].map(k=>({id:'film-'+k,title:videoLabels[k],...video[k]}));
    if (old.gallery) merged.gallery = append(old.gallery.filter(row => !untouched(row,originalGallery.find(seed=>seed.id===row.id),'gallery')),[...tripPhotos,...reviewArtwork]);
    if (old.films) merged.films = append(old.films.filter(row => !untouched(row,originalFilms.find(seed=>seed.id===row.id),'films')),tripFilms);
    if (old.madinah) merged.madinah = append(old.madinah,defaultContent.madinah.filter(x=>x.id==='madinah-dates')).map(x=> x.id==='madinah-5'&&!x.image?{...x,image:real('p4-04.jpg')}:x);
    if (old.home?.slides) merged.home.slides = old.home.slides.map(s=>s.id==='slide-3' && s.src===img.arafatDusk && !old.assetOverrides?.[s.src] && s.place==='جبل عرفة' ? {...s,src:real('p2-03.jpg'),place:'المسجد الحرام',line:'من رحلاتنا'} : s);
    for(const [key,v] of Object.entries(sacredHeroImages)){
      const hero=merged.pageHeroes[key];
      if(hero?.image===v.old&&!old.assetOverrides?.[v.old])merged.pageHeroes[key]={...hero,image:v.next};
    }
    const order=['hadith','facts'];
    const sections=merged.home.sections || defaultContent.home.sections;
    merged.home.sections=[...order.map(key=>({...sections.find(x=>x.key===key),key,visible:true})),...sections.filter(x=>!order.includes(x.key))];
    merged.realMediaEdition=1;
  }
  // أي قسم جديد يتضاف للقائمة المحفوظة عشان الترتيب يفضل كامل
  const known=(merged.home.sections||[]).filter(x=>sectionOptions.some(([key])=>key===x.key));
  merged.home.sections=[...known,...sectionOptions.filter(([key])=>!known.some(x=>x.key===key)).map(([key])=>({key,visible:false}))];
  if (old.calmHomeEdition !== 1) {
    if (Array.isArray(merged.gallery)) merged.gallery=[...merged.gallery,...tripPhotos.filter(p=>!merged.gallery.some(x=>x.id===p.id))].slice(0,150);
    merged.calmHomeEdition=1;
  }
  // ديسمبر 2026: الإدارة طلبت رجوع كل أقسام الرئيسية. مرة واحدة فقط، وبعدها اختيارات المحرر تثبت.
  if (old.fullHomeEdition !== 1) {
    merged.home={...merged.home,sections:fullSections()};
    merged.fullHomeEdition=1;
  }
  return merged;
}
export const blockTypes = ['split','text','images','cta'];
export const linkRoutes = ['/memories','/trips','/umrah','/hajj','/madinah','/tourism','/services','/guide','/tools','/about','/contact','/request','/hotels','/transport','/blog','/reviews'];
export const builtinImages = [...new Set([...Object.values(img), ...Object.values(video).map(v=>v.poster),...tripPhotos.map(x=>x.src),...extraOriginalPhotos,...tripFilms.map(x=>x.poster),...reviewArtwork.map(x=>x.src),real('p2-03.jpg'),real('p4-04.jpg'),real('p1-03.jpg'),real('p2-02.jpg'),real('p1-01.jpg')])];
export const builtinVideos = [...Object.values(video).map(v=>v.src),...tripFilms.map(x=>x.src)];
export const isMediaPath = (path, type) => typeof path === 'string' && (
  (type==='image' && builtinImages.includes(path)) || (type==='video' && builtinVideos.includes(path)) ||
  (type==='image' ? /^\/uploads\/[a-f0-9-]{36}\.(jpg|png|webp)$/ : /^\/uploads\/[a-f0-9-]{36}\.(mp4|webm)$/).test(path)
);
