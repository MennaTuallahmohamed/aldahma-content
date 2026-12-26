import {Editorial,Article,EditorialLinks} from './pages/Editorial';
import { api, applyContent, markPreview, markEditing, pageSlug, content } from './content';
import { Blocks } from './editable';
import { PublishedDetail, Catalog } from './pages/PublishedContent';
import { Madinah, RequestPage, Announcement } from './pages/Discovery';
import { createRoot } from 'react-dom/client';
import React, { lazy, Suspense, useEffect, useState } from 'react';
import { ArchDefs, Header, Footer, Float, Path, useRoute } from './ui';
import Home from './pages/Home';
import { Tourism, Services, Contact } from './pages/Inner';
import { Tools } from './pages/Tools';
import About from './pages/About';
import Umrah from './pages/Umrah';
import Hajj from './pages/Hajj';
import Guide from './pages/Guide';
import JourneyGallery from './pages/JourneyGallery';
import './styles.css';
import './theme.css';
import './blocks.css';
import './delight.css';
import './elevate.css';

const Admin = lazy(() => import('./admin/Admin'));
const pages = { '/': Home, '/memories': JourneyGallery, '/umrah': Umrah, '/hajj': Hajj, '/tourism': Tourism, '/services': Services, '/guide': Guide, '/tools': Tools, '/about': About, '/contact': Contact, '/trips': Catalog, '/madinah': Madinah, '/request': RequestPage, '/hotels':()=> <Editorial kind="hotels"/>, '/transport':()=> <Editorial kind="transport"/>, '/blog':()=> <Editorial kind="blog"/>, '/reviews':()=> <Editorial kind="reviews"/> };

function Splash() {
  const [gone, setGone] = useState(() => { try { return !!sessionStorage.getItem('dahma_splash') || matchMedia('(prefers-reduced-motion: reduce)').matches; } catch { return false; } });
  useEffect(() => {
    if (gone) return;
    const t = setTimeout(() => { setGone(true); try { sessionStorage.setItem('dahma_splash', '1'); } catch {} }, 2300);
    return () => clearTimeout(t);
  }, [gone]);
  if (gone) return null;
  return (
    <div className="splash" aria-hidden="true">
      <img src="logo.svg" alt="" />
      <b>الدهمة للسياحة</b>
      <small className="en">AL DAHMA TOURS</small>
      <em>صدق نرتقي به</em>
      <Path className="splash-path" />
    </div>
  );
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
  const route = useRoute();
  useReveal(route+'|'+version, edit);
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
  const Page = pages[route];
  const detail = /^\/(trip|offer)\/([-a-zA-Z0-9]+)$/.exec(route);
  const article=/^\/article\/([-a-zA-Z0-9]+)$/.exec(route);
  if(route==='/admin') return live?<section className="sec wrap">اختار صفحة الموقع من لوحة المعاينة.</section>:<Suspense fallback={<div className="cms-loading">جاري فتح اللوحة…</div>}><Admin /></Suspense>;
  return (
    <>
      {preview && !live && !quiet && <div className="cms-preview-banner">معاينة المسودة المحفوظة · غير منشورة <a href="./#/admin">العودة للوحة</a></div>}
      {!preview&&!quiet&&<Splash />}
      <ArchDefs />
      <Header route={route} />
      <main key={route} className="page">{offline&&<div className="discovery-announcement" role="status">تعذّر تحديث البيانات من الخادم. يرجى تحديث الصفحة أو التواصل مع الشركة للتأكد من تفاصيل الرحلات.</div>}<Announcement/>{Page ? <Page /> : article ? <Article id={article[1]}/> : detail ? <PublishedDetail id={detail[2]} offer={detail[1]==='offer'} /> : <section className="sec wrap"><h1>الصفحة غير موجودة</h1><a className="btn btn-dark" href="#/">العودة للرئيسية</a></section>}{['/','/services'].includes(route)&&<EditorialLinks/>}{!/^\/(trip|offer|article)\//.test(route)&&<Blocks place={'end@'+pageSlug()}/>}</main>
      <Footer />
      <Float />
    </>
  );
}
const root = createRoot(document.getElementById('root'));
async function boot(){
  let preview=false,offline=false,edit=false;
  const search=new URLSearchParams(location.search);
  if(search.get('preview')==='1'){
    try{const data=await api('/admin/content');applyContent(data.draft);preview=true;markPreview(true);
     if(search.get('edit')==='1'&&window.parent!==window){edit=true;markEditing(true);(await import('./edit-bridge')).startBridge()}}catch{}
  }
  if(!preview){try{const data=await api('/content');applyContent(data.content)}catch{offline=true}}
  root.render(<App edit={edit} quiet={search.get('quiet')==='1'} offline={offline} preview={preview} live={preview&&search.get('live')==='1'&&window.parent!==window}/>);
}
boot();
