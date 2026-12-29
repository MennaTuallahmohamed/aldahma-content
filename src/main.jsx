import './all-css';
import {Editorial,Article} from './pages/Editorial';
import { api, applyContent, markPreview, markEditing, pageSlug, content } from './content';
import { Blocks } from './editable';
import { PublishedDetail, Catalog } from './pages/PublishedContent';
import { RequestPage, Announcement } from './pages/Discovery';
import { createRoot } from 'react-dom/client';
import React, { lazy, Suspense, useEffect, useState } from 'react';
import { ArchDefs, Header, Footer, Float, Path, useRoute } from './ui';
// الرئيسية «من النهار لليل». الرئيسية القديمة (pages/Home.jsx) فاضلة في الكود كما هي
import Home from './day/HomeDay';
import { Contact } from './pages/Inner';
import { hiddenRoute } from './features';
import { startWow, scanWow } from './wow2';
// المؤشر الذهبي اتقفل في التحول الشامل (ملف world.js لسه موجود)
import { KaabaDoor, DoorIntro } from './KaabaDoor';

const Admin = lazy(() => import('./admin/Admin'));
// الرئيسية الجديدة «من النهار لليل»: نسخة تجريبية على رابط منفصل لحد موافقة الإدارة. الرئيسية الحالية «/» زي ما هي.
/* كل صفحة كبيرة ملف لوحدها وبتتحمل عند الحاجة، فأول زيارة أخف. التنسيقات كلها في all-css.js بترتيبها الأصلي.
   الصفحة القديمة بتفضل ظاهرة لحد ما الجديدة تجهز، فمفيش شاشة بيضا في النص */
// النسخ القديمة فاضلة في الكود كما هي: pages/Tourism.jsx و pages/Umrah.jsx و pages/Hajj.jsx و Madinah في pages/Discovery.jsx و Services في pages/Inner.jsx
const guide = () => import('./pages/PilgrimGuide');
const loaders = {
  '/umrah': () => import('./pilgrim/Umrah'), '/hajj': () => import('./pilgrim/Hajj'), '/tourism': () => import('./pilgrim/Tourism'), '/madinah': () => import('./pilgrim/Madinah'), '/services': () => import('./pilgrim/Services'),
  '/memories': () => import('./pages/JourneyGallery'), '/about': () => import('./pages/About'), '/guide': guide, '/tools': guide, '/account': () => import('./pages/Account'),
};
const waiting = route => loaders[route] && !pages[route];
const load = route => waiting(route) ? loaders[route]().then(m => { pages[route] = m.default; }) : Promise.resolve();
const loadAll = () => Promise.all(Object.keys(loaders).map(load));
// لو نسخة جديدة اتنشرت والزائر فاتح القديمة، ملف الصفحة القديم مايبقاش موجود: تحديث واحد بيجيب الجديد
const refresh = () => { try { if (sessionStorage.getItem('dahma_reload')) return; sessionStorage.setItem('dahma_reload', '1'); location.reload(); } catch { /* التصفح الخاص */ } };
function usePage() {
  const target = useRoute(), [route, setRoute] = useState(target);
  useEffect(() => {
    if (!waiting(target)) { setRoute(target); return; }
    let on = true; load(target).then(() => { if (!on) return; setRoute(target); scrollTo({ top: 0, behavior: 'instant' }); }, refresh); return () => { on = false; };
  }, [target]);
  return waiting(target) ? route : target;
}
const pages = { '/': Home, '/contact': Contact, '/trips': Catalog, '/request': RequestPage, '/hotels':()=> <Editorial kind="hotels"/>, '/transport':()=> <Editorial kind="transport"/>, '/blog':()=> <Editorial kind="blog"/>, '/reviews':()=> <Editorial kind="reviews"/> };

function Splash() {
  const [gone, setGone] = useState(() =>
    window.matchMedia('(prefers-reduced-motion: reduce)').matches
  );

  useEffect(() => {
    if (gone) return;
    const timer = setTimeout(() => setGone(true), 1500);
    return () => clearTimeout(timer);
  }, [gone]);

  if (gone) return null;

  return (
    <div
      className="splash"
      aria-hidden="true"
      style={{
        animationDelay: '1100ms',
        animationDuration: '400ms'
      }}
    >
      <img
        src={content.siteSettings.logo || 'logo.svg'}
        alt=""
      />
      <b>{content.siteSettings.name || 'الدهمة للسياحة'}</b>
      <small className="en">AL DAHMA TOURS</small>
      <em>صدق نرتقي به</em>
      <Path className="splash-path" />
    </div>
  );
}
// ستارة ذهبية بين الصفحات: بتتعمل في نفس لحظة ظهور الصفحة الجديدة وبتترفع لفوق
function Curtain({ route }) {
  const [prev, setPrev] = useState(route);
  const [n, setN] = useState(0);
  const [done, setDone] = useState(0);
  if (route !== prev) { setPrev(route); setN(n + 1); }
  if (!n || done === n) return null;
  // صفحة الحساب نفسها بقت باب الكعبة اللي بيتفتح، فمفيش ستارة قبلها (عشان الباب مايتكررش)
  if (route.startsWith('/account')) return null;
  return <div key={n} className="pc" aria-hidden="true"><div className="pc-in"><img src={content.siteSettings.logo || 'logo.svg'} alt="" /><b>{content.siteSettings.name}</b><i /></div></div>;
}
// صفحة مخفية مؤقتًا (الرحلات والعروض): رسالة واضحة بدل صفحة فاضية
function Unavailable() {
  return <section className="sec wrap nf"><h1>هذه الصفحة غير متاحة حاليًا</h1><p className="para">يمكنك تصفح برامجنا أو مراسلتنا مباشرة على واتساب.</p><div className="hero-cta"><a className="btn btn-gold" href="#/umrah">برامج العمرة</a><a className="btn btn-ghost" href="#/hajj">برامج الحج</a><a className="btn btn-ghost" href="#/services">الخدمات والعروض</a></div></section>;
}
function useReveal(route, off) {
  useEffect(() => {
    if (off) return;
    if (!('IntersectionObserver' in window)) return;
    const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -8% 0px' });
    const id = setTimeout(() => document.querySelectorAll('.sec-head, .pk, .why-list li, .crowd-row figure, .teaser, .tool, .dest, .vals > div, .br, .zi, .pl-form, .pl-sum').forEach((el) => { el.classList.add('rvh'); io.observe(el); }), 60);
    return () => { clearTimeout(id); io.disconnect(); };
  }, [route]);
}
function App({preview=false,live=false,edit=false,quiet=false,offline=false}) {
  const [version,setVersion]=useState(0);
  useEffect(()=>{
    if(!live)return;
    const listener=e=>{if(e.origin===location.origin&&e.source===window.parent&&e.data?.type==='dahma:preview'&&e.data.content){if(window.dahmaHold?.(e.data.content))return;applyContent(e.data.content);setVersion(v=>v+1)}};
    window.addEventListener('message',listener);
    window.parent.postMessage({type:'dahma:ready'},location.origin);
    return ()=>window.removeEventListener('message',listener);
  },[live]);
  const route = usePage();
  useReveal(route+'|'+version, edit);
  // طبقة الإبهار: مرة واحدة للموقع، وبعد كل صفحة نعلّم العناصر الجديدة (مش في وضع التعديل)
  useEffect(()=>{if(edit)return;startWow();const id=setTimeout(scanWow,80);return ()=>clearTimeout(id)},[route,version,edit]);
  useEffect(()=>{if(edit)window.dispatchEvent(new Event('dahma:rendered'))});
  useEffect(()=>{
   const info=content.seo[route];
   const detail=/^\/(trip|offer|article)\/([-a-zA-Z0-9]+)$/.exec(route);
   const item=detail&&content[{trip:'trips',offer:'offers',article:'articles'}[detail[1]]].find(x=>x.id===detail[2]&&x.enabled);
   document.title=route==='/admin'?'إدارة المحتوى | الدهمة':item?item.title+' | '+content.siteSettings.name:info?.title||content.siteSettings.name;
   let meta=document.querySelector('meta[name="description"]');if(!meta){meta=document.createElement('meta');meta.name='description';document.head.appendChild(meta)}
   meta.content=item?.summary?.slice(0,300)||info?.description||content.home.lead;
  },[route,version]);
  useEffect(()=>{
   if(preview||quiet||route==='/admin')return;
   const submit=event=>fetch('/api/event',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({event,route}),keepalive:true}).catch(()=>{});
   submit('view');
   const click=e=>{const a=e.target.closest?.('a');if(a&&a.href.startsWith('https://wa.me/'))submit('whatsapp')};
   document.addEventListener('click',click);return ()=>document.removeEventListener('click',click);
  },[route,preview]);
  // مريم تقدر تعاين الصفحات المخفية من اللوحة؛ الزائر لا
  const hidden = !preview && hiddenRoute(route);
  const Page = hidden ? null : pages[route];
  const detail = /^\/(trip|offer)\/([-a-zA-Z0-9]+)$/.exec(route);
  const article=/^\/article\/([-a-zA-Z0-9]+)$/.exec(route);
  if(route==='/admin') return live?<section className="sec wrap">اختار صفحة الموقع من لوحة المعاينة.</section>:<Suspense fallback={<div className="cms-loading">جاري فتح اللوحة…</div>}><Admin /></Suspense>;
  return (
    <>
      {preview && !live && !quiet && <div className="cms-preview-banner">معاينة المسودة المحفوظة · غير منشورة <a href="./#/admin">العودة للوحة</a></div>}
      {!preview&&!quiet&&<Splash />}
      {/* ستارة الانتقال بين الصفحات اتقفلت: كانت بتأخر الزائر. الكود فاضل في Curtain */}
      <ArchDefs />
      <Header route={route} />
      <main key={route} className="page">{offline&&<div className="discovery-announcement" role="status">تعذّر تحديث البيانات من الخادم. يرجى تحديث الصفحة أو التواصل مع الشركة للتأكد من تفاصيل الرحلات.</div>}<Announcement/>{hidden ? <Unavailable/> : Page ? <Page /> : article ? <Article id={article[1]}/> : detail ? <PublishedDetail id={detail[2]} offer={detail[1]==='offer'} /> : <section className="sec wrap nf"><h1>الصفحة غير موجودة</h1><a className="btn btn-dark" href="#/">العودة للرئيسية</a></section>}{!/^\/(trip|offer|article)\//.test(route)&&<Blocks place={'end@'+pageSlug()}/>}</main>
      <Footer />
      <Float route={route} />
    </>
  );
}
const root = createRoot(document.getElementById('root'));
async function boot(){
  let preview=false,offline=false,edit=false;
  const search=new URLSearchParams(location.search);
  // رابط استعادة كلمة المرور من Supabase بيرجع التوكن في الـ hash؛ ننقله لصفحة الحساب ونمسحه من شريط العنوان
  if(/access_token=|error_description=/.test(location.hash)){
    const h=new URLSearchParams(location.hash.slice(1));
    try{if(h.get('type')==='recovery'&&h.get('access_token'))sessionStorage.setItem('dahma_reset',h.get('access_token'))}catch{}
    history.replaceState(null,'',location.pathname+'#/account?'+(h.get('type')==='recovery'?'reset=1':h.get('error_description')?'error=link':'confirmed=1'));
  }
  if(search.get('preview')==='1'){
    try{const data=await api('/admin/content');applyContent(data.draft);preview=true;markPreview(true);
     if(search.get('edit')==='1'&&window.parent!==window){edit=true;markEditing(true);(await import('./edit-bridge')).startBridge()}}catch{}
  }
  if(!preview){try{const data=await api('/content');applyContent(data.content)}catch{offline=true}}
  // الصفحة المطلوبة بتجهز قبل أول ظهور. وفي معاينة اللوحة كل الصفحات بتتحمل عشان التنقل والتعديل يبقوا فوريين
  const first=decodeURIComponent((location.hash||'#/').slice(1).split('?')[0]||'/');
  try{await (preview?loadAll():load(first))}catch{refresh()}
  root.render(<App edit={edit} quiet={search.get('quiet')==='1'} offline={offline} preview={preview} live={preview&&search.get('live')==='1'&&window.parent!==window}/>);
}
boot().then(()=>{
  // باقي الصفحات بتتحمل بهدوء بعد ما الأولى تخلص، إلا مع توفير البيانات
  if(navigator.connection?.saveData||location.hash.startsWith('#/admin'))return;
  const idle=window.requestIdleCallback||(f=>setTimeout(f,1500));
  setTimeout(()=>idle(()=>{try{sessionStorage.removeItem('dahma_reload')}catch{}loadAll().catch(()=>{})}),3500);
});
