import { real, scene, sceneNames, tripFilms, tripPhotos, extraOriginalPhotos } from './real-media.js';
import { filmStills } from './pilgrim/film-data.js';
import { journeyStills } from './pilgrim/journey-data.js';
import { placeStills } from './pilgrim/places.js';
import { liveStills } from './pilgrim/live-data.js';
import { reviewArtwork } from './review-artwork.js';
import { img, video, stats, packages, heroSlides, faq, brand, services, journey, why, destinations as tourismSeeds } from './data.js';

export const categories = [
  { key: 'umrah', label: 'العمرة' }, { key: 'hajj', label: 'الحج' },
  { key: 'madinah', label: 'المدينة المنورة' }, { key: 'tourism', label: 'السياحة' }
];
// أنواع رحلات صفحة «من رحلاتنا»
export const journeyTypes = [
  { key: 'hajj', label: 'الحج' }, { key: 'umrah', label: 'العمرة' },
  { key: 'ziyarat', label: 'المزارات' }, { key: 'tourism', label: 'السياحة' }
];
// خيارات تصنيف وجهات السياحة (كلها اختيارية، والوجهة بدونها تظهر في «الكل»)
export const tourismScopes = [{ key: 'domestic', label: 'داخل مصر' }, { key: 'international', label: 'حول العالم' }];
export const tourismBudgets = [{ key: 'economy', label: 'اقتصادية' }, { key: 'mid', label: 'متوسطة' }, { key: 'premium', label: 'مميزة' }];
export const tourismTypes = [{ key: 'beach', label: 'شواطئ' }, { key: 'culture', label: 'تاريخ وثقافة' }, { key: 'city', label: 'مدن وتسوق' }, { key: 'nature', label: 'طبيعة' }, { key: 'family', label: 'عائلية' }];
export const seoRoutes=[['/','الرئيسية'],['/memories','من رحلاتنا'],['/trips','الرحلات والعروض'],['/umrah','العمرة'],['/hajj','الحج'],['/madinah','المدينة'],['/tourism','السياحة'],['/services','الخدمات'],['/account','حسابي'],['/hotels','الفنادق'],['/transport','النقل'],['/blog','دليل السفر والمقالات'],['/reviews','آراء العملاء'],['/guide','دليل المعتمر'],['/tools','الأدوات'],['/about','عن الدهمة'],['/contact','التواصل'],['/request','طلب تواصل']];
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
 ['hadith','الحديث الشريف'],['facts','الأرقام والإحصائيات'],['talbiyah','شريط التلبية'],['services','اختر رحلتك (العمرة والحج والمدينة والسياحة)'],['servicesGrid','شبكة الخدمات القديمة'],['programs','الرحلات والعروض'],
 ['transport','النقل والانتقالات'],['journey','خطوات الرحلة'],['tools','مخطط الرحلة التفاعلي'],['stay','الإقامة والفنادق'],
 ['packages','الباقات'],['planner','مخطط الرحلة'],['films','الفيديوهات'],
 ['gallery','معرض الصور'],['why','لماذا الدهمة'],['ask','الأسئلة والتواصل']
];
const heroDefaults = {
 "الفنادق": {crumb:"الفنادق",title:"إقامة مختارة لرحلتك",lead:"تعرّف على خيارات الإقامة التي يضيفها فريق الدهمة واستفسر عن التوفر.",image:"@roomView",cta:"استفسر عن الإقامة"},
 "النقل والانتقالات": {crumb:"النقل والانتقالات",title:"انتقالات تُسهّل رحلتك",lead:"تعرّف على وسائل النقل المتاحة ضمن برامجنا.",image:"@trainHaramain",cta:"استفسر عن النقل"},
 "دليل السفر والمقالات": {crumb:"دليل السفر والمقالات",title:"معك قبل السفر",lead:"معلومات وأخبار ونصائح ينشرها فريق الدهمة.",image:"@passport",cta:"تواصل معنا"},
 "آراء العملاء": {crumb:"آراء العملاء",title:"تجارب ضيوفنا",lead:"آراء وتجارب يشاركها فريق الدهمة بإذن أصحابها.",image:"@madinahSunset",cta:"تواصل معنا"},
 "المدينة المنورة": {crumb:"المدينة المنورة",title:"المدينة المنورة، حيث السكينة",lead:"المسجد النبوي وموعد الروضة والمزارات، ومعك مرشد ومشرف. كلها داخل رحلة عمرتك أو حجك.",cta:"اسأل عن عمرة مع المدينة",image:"@madinahSunset"},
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
    "title": "سفرك كله من جهة واحدة",
    "lead": "فندق، وليموزين، وتذاكر طيران، ومشرفون معك في الحج والعمرة. وتجد هنا أيضًا أحدث عروضنا.",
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
    "lead": "المناسك خطوة بخطوة، والأدعية، وعداد الطواف والسعي، ومواقيت الصلاة، وقائمة التجهيز، في صفحة واحدة.",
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
// الرئيسية الكاملة القديمة (نوفمبر 2026). تفضل هنا لأن ترقية المحتوى القديم بتعدي عليها.
export const fullHome = ['about','facts','hadith','services','programs','talbiyah','transport','journey','tools','stay','packages','planner','films','gallery','why','memories','ask'];
const fullSections = () => [...fullHome,...sectionOptions.map(([key])=>key).filter(key=>!fullHome.includes(key))].map(key=>({key,visible:true}));
// إعادة تصميم ديسمبر 2026: الخدمات والأرقام بعد الواجهة مباشرة، والأقسام المكررة مخفية (مش ممسوحة).
// مريم تقدر ترجّع أي قسم من «ترتيب الرئيسية» في اللوحة.
// التحول الشامل (28 ديسمبر): الثقة أولًا، ثم اختيار الرحلة، ثم من نحن والرحلة بالصور، ثم المخطط والفنادق
export const homeLayout = ['facts','services','about','tools','stay','why','hadith'];
export const homeHidden = ['packages','planner','programs','talbiyah','transport','journey','films','gallery','memories','ask','servicesGrid'];
const redesignSections = () => [...homeLayout.map(key=>({key,visible:true})),...homeHidden.map(key=>({key,visible:false})),...sectionOptions.map(([key])=>key).filter(key=>!homeLayout.includes(key)&&!homeHidden.includes(key)).map(key=>({key,visible:false}))];
const branchMaps = Object.fromEntries(brand.branches.map(([name,,id,map])=>[id,{name,map}]));
// نص الخدمات قبل إضافة الليموزين والمشرفين: بيتحدّث بس لو لسه زي ما هو، ولو الإدارة كتبت نص تاني بيفضل نصها
const servicesHeroBefore = {title:'حجز الطيران والفنادق، وعروض مختارة',lead:'نحجز لك تذكرة الطيران والفندق المناسبين بوضوح، وتجد هنا أحدث عروض الدهمة بتفاصيلها ومدة صلاحيتها.'};
const madinahHeroBefore = {lead:'اكتشف زيارات المدينة، من المسجد النبوي إلى المزارات، واختر البرنامج المناسب لك.',cta:'استفسر عن زيارتك'};
const oldHeroText = {
  'الخدمات': {title:'خدمات سفر كاملة في مكان واحد',lead:'طيران، فنادق، انتقالات، تأشيرات. نرتبها معًا فلا تتشتت بين أكثر من جهة.'},
  'دليل المعتمر': {lead:'قائمة تجهيز تفاعلية، وأماكن تزورها، وأجوبة عن أكثر الأسئلة تكرارًا.'}
};
// مسودات رحلات من الفيديوهات الحقيقية: مخفية لحد ما مريم تكتب التاريخ والتفاصيل وتظهرها
const journeySeeds = [
  ['umrah-dec','umrah'],['makkah-nov','umrah'],['september','umrah'],['umrah-02','umrah'],['umrah-03','umrah'],['uhud','ziyarat']
].map(([key,category])=>{const film=tripFilms.find(f=>f.id==='real-film-'+key);return {id:'journey-'+key,title:film.title,category,date:'',summary:'',program:'',highlights:[],image:film.poster,photos:[],videos:[film.src],enabled:false}});
const tourismTypeOf = {'شرم الشيخ':'beach','الغردقة':'beach','الأقصر وأسوان':'culture','الإسكندرية':'city','إسطنبول':'culture','دبي':'city','الرياض':'city','القوقاز':'nature'};
const destinationSeeds = Object.entries(tourismSeeds).flatMap(([scope,rows])=>rows.map((d,i)=>({id:'destination-'+scope+'-'+i,title:d.t,scope,summary:d.tag,image:'',durationDays:0,budget:'',tripType:tourismTypeOf[d.t]||'',hotels:'',activities:[],price:'',enabled:true})));
// شيوخ الدهمة: الأسماء والصور من public/images/sheikhs/sheikhs.json. مفيش سيرة ذاتية ولا مؤهلات غير اللي الإدارة تكتبه.
// confirmed = الشركة أكدت مشاركته في الموسم الجديد (مريم بتعلّم عليها، والأصل إنها مقفولة).
const sheikhSeeds = [['shaban-mahmoud','الشيخ شعبان محمود'],['waheed-baly','الشيخ وحيد بالي'],['samir-shaarawy','الدكتور سمير شعراوي'],['mohamed-khairy','الشيخ محمد خيري'],['alaa-hamed','الشيخ علاء حامد'],['salah-al-bagouri','الشيخ صلاح الباجوري'],['mohamed-hassan-alya','الشيخ محمد حسن عليا']]
  .map(([key,title])=>({id:'sheikh-'+key,title,summary:'',image:'images/sheikhs/'+key+'.jpg',video:'',confirmed:false,enabled:true}));
export const campPlaces = [{key:'mina',label:'منى'},{key:'arafat',label:'عرفات'},{key:'muzdalifah',label:'مزدلفة'}];
export const campViews = [{key:'inside',label:'من الداخل'},{key:'outside',label:'من الخارج'},{key:'food',label:'الإعاشة'},{key:'service',label:'التجهيزات والخدمات'}];
// مزارات المدينة: [النص القديم، النص الجديد المختصر والموثوق]. التحديث بيحصل بس لو النص لسه زي القديم.
const madinahInfo = {
  'madinah-1': ['زيارة المسجد النبوي والصلاة فيه.', 'ثاني الحرمين الشريفين، بناه النبي ﷺ بعد الهجرة، وفيه قبره ﷺ وقبرا صاحبيه أبي بكر وعمر رضي الله عنهما.'],
  'madinah-2': ['استفسر من فريق الرحلة عن إجراءات التصريح والزيارة.', 'ما بين بيت النبي ﷺ ومنبره، قال ﷺ: «ما بين بيتي ومنبري روضة من رياض الجنة». الزيارة بتصريح مسبق عبر القنوات الرسمية، ونرتب موعدها مع المجموعة.'],
  'madinah-3': ['زيارة مسجد قباء ضمن برنامج المزارات المتفق عليه.', 'أول مسجد بُني في الإسلام، أسسه النبي ﷺ عند قدومه المدينة مهاجرًا. ومن تطهّر في بيته ثم صلى فيه كان له كأجر عمرة.'],
  'madinah-5': ['زيارة جبل أحد والتعرف على تاريخه.', 'جبل شمال المدينة شهد غزوة أحد سنة 3 هـ، وعنده مقبرة شهداء أحد وفيها حمزة بن عبد المطلب رضي الله عنه، وجبل الرماة.'],
  'madinah-dates': ['زيارة مزارع التمور والتعرف على تمور المدينة ضمن البرنامج المتفق عليه.', 'تشتهر المدينة بتمورها كالعجوة والصفاوي والعنبرة، ونزور المزارع والأسواق ضمن البرنامج حسب الاتفاق.'],
};
export const defaultContent = {
  realMediaEdition: 1,
  calmHomeEdition: 1,
  fullHomeEdition: 1,
  redesignEdition: 1,
  transformEdition: 1,
  home: {
    title: 'رحلتك إلى بيت الله،',
    subtitle: 'بطمأنينة تبدأ من أول خطوة',
    lead: 'أكثر من 17 عامًا ونحن نرافق ضيوف الرحمن في الحج والعمرة، بفنادق وطيران ونقل وإشراف ديني وإداري نختاره بأنفسنا.',
    animateStats: true,
    sections: redesignSections(),
    stats: stats.map((s,i)=>({ ...s, id: 'stat-'+i })),
    slides: heroSlides.map((s,i)=>({...s,id:'slide-'+i})).map(s=>s.id==='slide-3'?{...s,src:real('p2-03.jpg'),place:'المسجد الحرام',line:'من رحلاتنا'}:s),
    hadith: '«العُمْرَةُ إِلَى العُمْرَةِ كَفَّارَةٌ لِمَا بَيْنَهُمَا، وَالحَجُّ المَبْرُورُ لَيْسَ لَهُ جَزَاءٌ إِلَّا الجَنَّةُ»',
    hadithSource: 'متفق عليه'
  },
  pageHeroes: Object.fromEntries(Object.entries(heroDefaults).map(([k,v])=>[k,{cta:'اسأل عن هذا البرنامج',...v}])),
  announcement: { enabled:false, text:'', cta:'عرض الرحلات', link:'/trips',startOn:'',endOn:'' },
  siteSettings: {name:brand.name,motto:brand.motto,phone:brand.phone,phoneIntl:brand.phoneIntl,hotline:brand.hotline,whatsapp:'201555559795',facebook:brand.facebook,hours:brand.hours,branches:brand.branches.map(([name,address,id,map])=>({id,name,address,map})),logo:''},
  seo:Object.fromEntries(seoRoutes.map(([route,label])=>[route,{title:label+' | '+brand.name,description:''}])),
  hotels:[],transportOptions:[],reviews:[],articles:[],
  editorialServices:services.map((v,i)=>({id:'service-'+i,title:v.t,summary:v.d,image:v.img,link:v.to,size:v.size,pos:v.pos||''})),
  editorialJourney:journey.map((v,i)=>({id:'journey-'+i,title:v.t,summary:v.d,image:v.img})),
  editorialWhy:why.map(([title,summary],i)=>({id:'why-'+i,title,summary})), 
  madinah: [
    {id:'madinah-1',title:'المسجد النبوي',summary:madinahInfo['madinah-1'][1],image:img.madinahDome,enabled:true},
    {id:'madinah-2',title:'الروضة الشريفة',summary:madinahInfo['madinah-2'][1],image:img.madinahSign,enabled:true},
    {id:'madinah-3',title:'مسجد قباء',summary:madinahInfo['madinah-3'][1],image:real('p4-13.jpg'),enabled:true},
    {id:'madinah-5',title:'جبل أحد',summary:madinahInfo['madinah-5'][1],image:real('p4-04.jpg'),enabled:true},
    {id:'madinah-dates',title:'مزارع التمور',summary:madinahInfo['madinah-dates'][1],image:'',enabled:true}
  ],
  faqs: faq.map(([title,summary],i)=>({id:'faq-'+i,title,summary})),
  packages: packages.map((s,i)=>({...s,featured: !!s.featured,id:'package-'+i})),
  trips: [],
  offers: [],
  journeys: journeySeeds,
  sheikhs: sheikhSeeds,
  camps: [],
  destinations: destinationSeeds,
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
  // إعادة التصميم (27 ديسمبر 2026): ترتيب جديد للرئيسية مرة واحدة. لا شيء يتمسح، والنصوص والصور المعدلة تفضل زي ما هي.
  if (old.redesignEdition !== 1) {
    merged.home={...merged.home,sections:redesignSections()};
    for(const [key,texts] of Object.entries(oldHeroText)){
      const hero=merged.pageHeroes[key];if(!hero)continue;
      const next={...hero};for(const [field,value] of Object.entries(texts))if(hero[field]===value)next[field]=heroDefaults[key][field];
      merged.pageHeroes[key]=next;
    }
    if(Array.isArray(merged.madinah))merged.madinah=merged.madinah.map(x=>{
      const info=madinahInfo[x.id];if(!info)return x;
      return {...x,summary:x.summary===info[0]?info[1]:x.summary,image:x.id==='madinah-3'&&!x.image?real('p4-13.jpg'):x.image};
    });
    merged.redesignEdition=1;
  }
  // التحول الشامل (28 ديسمبر 2026): ترتيب الأقسام الظاهرة بس بيتغير مرة واحدة. الأقسام اللي مريم مخفياها تفضل مخفية،
  // والأقسام اللي ظاهرة ومش في الترتيب الجديد تفضل ظاهرة في آخر الصفحة. مفيش نص أو صورة بتتغير.
  if (old.transformEdition !== 1) {
    const cur=Array.isArray(merged.home?.sections)?merged.home.sections:redesignSections();
    const vis=new Map(cur.map(s=>[s.key,s.visible]));
    const first=homeLayout.filter(k=>vis.get(k)!==false).map(key=>({key,visible:true}));
    const rest=cur.filter(s=>!first.some(f=>f.key===s.key));
    const known=new Set([...first,...rest].map(s=>s.key));
    const extra=sectionOptions.map(([key])=>key).filter(k=>!known.has(k)).map(key=>({key,visible:false}));
    merged.home={...merged.home,sections:[...first,...rest,...extra]};
    merged.transformEdition=1;
  }
  // المدينة بقت جزء من برامج العمرة والحج، ومفيش حجز ليها لوحدها: النص القديم بس هو اللي بيتغير، وكلام الإدارة بيفضل
  if(merged.pageHeroes?.['المدينة المنورة']){
    const hero={...merged.pageHeroes['المدينة المنورة']};
    for(const [field,value] of Object.entries(madinahHeroBefore))if(hero[field]===value)hero[field]=heroDefaults['المدينة المنورة'][field];
    merged.pageHeroes={...merged.pageHeroes,'المدينة المنورة':hero};
  }
  if(merged.pageHeroes?.['الخدمات']){
    const hero={...merged.pageHeroes['الخدمات']};
    for(const [field,value] of Object.entries(servicesHeroBefore))if(hero[field]===value)hero[field]=heroDefaults['الخدمات'][field];
    merged.pageHeroes={...merged.pageHeroes,'الخدمات':hero};
  }
  // رابط الخريطة لكل فرع من الفروع الأصلية لو مكتوبش
  if (Array.isArray(merged.siteSettings.branches)) merged.siteSettings.branches=merged.siteSettings.branches.map(b=>({...b,map:b.map??(branchMaps[b.id]?.name===b.name?branchMaps[b.id].map:'')}));
  return merged;
}
export const blockTypes = ['split','text','images','cta'];
export const linkRoutes = ['/memories','/trips','/umrah','/hajj','/madinah','/tourism','/services','/guide','/tools','/about','/contact','/request','/hotels','/transport','/blog','/reviews'];
export const builtinImages = [...new Set([...Object.values(img), ...Object.values(video).map(v=>v.poster),...tripPhotos.map(x=>x.src),...extraOriginalPhotos,...tripFilms.map(x=>x.poster),...reviewArtwork.map(x=>x.src),real('p2-03.jpg'),real('p4-04.jpg'),real('p1-03.jpg'),real('p2-02.jpg'),real('p1-01.jpg'),...sceneNames.map(scene),...filmStills,...journeyStills,...placeStills,...liveStills,...sheikhSeeds.map(x=>x.image)])];
export const builtinVideos = [...Object.values(video).map(v=>v.src),...tripFilms.map(x=>x.src)];
export const isMediaPath = (path, type) => typeof path === 'string' && (
  (type==='image' && builtinImages.includes(path)) || (type==='video' && builtinVideos.includes(path)) ||
  (type==='image' ? /^\/uploads\/[a-f0-9-]{36}\.(jpg|png|webp)$/ : /^\/uploads\/[a-f0-9-]{36}\.(mp4|webm)$/).test(path)
);
