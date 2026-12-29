import React,{useCallback,useEffect,useMemo,useRef,useState} from 'react';
import { api } from '../content';
import { seoRoutes } from '../content-model';
import { getPath, setPath } from '../paths';
import { Icon } from '../ui';
import './admin.css';
import {LayoutEditor,AnnouncementEditor,History,Inquiries,Analytics,CalendarEditor,Activity,Accounts,ReviewsModeration} from './Advanced';
import { AdminContext, Button, Field, TextField } from './ui';
import { Collection, MediaField, ReplaceAssets } from './Collections';
import { useDraft } from './useDraft';
import Dashboard from './Dashboard';
import Studio from './Studio';
import Library from './Library';
import MediaPicker from './MediaPicker';
import ImageStudio from './ImageStudio';
import Publish from './Publish';
import Palette from './Palette';

const groups=[
 ['الأساس',[['overview','الصفحة الأولى','compass'],['site','تعديل الموقع','edit'],['library','مكتبة الصور','image']]],
 ['البرامج',[['trips','برامج العمرة والحج','kaaba'],['journeys','من رحلاتنا (رحلات منفذة)','calendar'],['offers','العروض','star'],['destinations','وجهات السياحة','globe'],['packages','الباقات','star'],['sheikhs','شيوخ الدهمة','users'],['camps','صور مخيمات الحج','moon'],['hotels','الفنادق والإقامة','hotel'],['transportOptions','النقل والانتقالات','bus']]],
 ['محتوى الموقع',[['home','الواجهة والأرقام','globe'],['pages','عناوين الصفحات','id'],['announcement','شريط الإعلان','star'],['articles','المقالات','id'],['reviews','آراء العملاء','star'],['faqs','الأسئلة الشائعة','id'],['madinah','مزارات المدينة','pin'],['gallery','معرض الصور','image'],['films','الفيديوهات','play'],['editorialServices','خدمات الرئيسية','globe'],['editorialJourney','خطوات الرحلة','compass'],['editorialWhy','لماذا الدهمة','shield'],['layout','ترتيب أقسام الرئيسية','menu'],['replace','تغيير صورة في كل الموقع','image']]],
 ['الزوار',[['inbox','طلبات العملاء','mail'],['moderation','تقييمات للمراجعة','star'],['analytics','أرقام الموقع','globe']]],
 ['النشر والإعدادات',[['calendar','جدولة النشر','calendar'],['history','سجل النسخ','clock'],['activity','سجل النشاط','clock'],['settings','بيانات الشركة','id'],['seo','الظهور في البحث','globe'],['accounts','الحسابات','users']]]
];
const allTabs=groups.flatMap(g=>g[1]),titleOf=tab=>allTabs.find(t=>t[0]===tab)?.[1];
const lists=['sheikhs','camps','journeys','destinations','trips','offers','packages','gallery','films','madinah','faqs','hotels','transportOptions','reviews','articles','editorialServices','editorialJourney','editorialWhy'];
const saved={get:(k,d)=>{try{return localStorage.getItem(k)??d}catch{return d}},set:(k,v)=>{try{localStorage.setItem(k,v)}catch{}}};
const statusText={saved:'كله محفوظ',dirty:'بنحفظ بعد لحظة',saving:'بنحفظ…',offline:'مفيش اتصال. التعديلات محفوظة على جهازك',invalid:'فيه خانة محتاجة مراجعة',conflict:'حد تاني عدّل المحتوى'};
function Login({onLogin,configured}){
  const [email,setEmail]=useState(''),[password,setPassword]=useState(''),[busy,setBusy]=useState(false),[error,setError]=useState('');
  async function submit(e){e.preventDefault();setBusy(true);setError('');try{await api('/login',{method:'POST',body:JSON.stringify({email,password})});onLogin()}catch(e){setError(e.message)}finally{setBusy(false)}}
  return <div className="cms-login"><div className="cms-login-photo"><div><img src="logo.svg" alt="الدهمة للسياحة"/><h2>محتوى يصنع<br/>رحلة لا تُنسى.</h2><p>الدهمة للسياحة</p></div></div>
    <div className="cms-login-form"><a href="./" className="cms-link">‹ العودة للموقع</a><div className="cms-login-box"><img src="logo.svg" alt="الدهمة" className="cms-login-logo"/><h1>إدارة المحتوى</h1><p>سجّلي الدخول لإدارة محتوى موقع الدهمة.</p>
      {configured===false&&<p className="cms-error">الحساب غير مُهيّأ. شغّلي أمر إعداد الحساب من المشروع أولاً.</p>}
      <form onSubmit={submit}>
        <Field label="البريد الإلكتروني"><input dir="ltr" type="email" autoComplete="username" required value={email} onChange={e=>setEmail(e.target.value)} placeholder="content@example.com"/></Field>
        <Field label="كلمة المرور"><input dir="ltr" type="password" autoComplete="current-password" required value={password} onChange={e=>setPassword(e.target.value)} placeholder="••••••••••••"/></Field>
        {error&&<p className="cms-error" role="alert">{error}</p>}
        <button className="cms-btn cms-primary cms-login-submit" disabled={busy||configured===false} type="submit">{busy?'جاري تسجيل الدخول…':'تسجيل الدخول'}</button>
      </form></div></div>
  </div>
}

export default function Admin(){
  const [session,setSession]=useState(null),[loadError,setLoadError]=useState('');
  const load=useCallback(async()=>{setLoadError('');try{setSession(await api('/session'))}catch(e){setLoadError(e.message)}},[]);
  useEffect(()=>{load()},[load]);
  if(loadError)return <div className="cms-loading"><h2>مش قادرين نوصل لنظام المحتوى</h2><p>{loadError}</p><p>اتأكدي إن السيرفر شغال، وبعدين حاولي تاني.</p><Button className="cms-primary" onClick={load}>حاولي تاني</Button><a href="./">الرجوع للموقع</a></div>;
  if(!session)return <div className="cms-loading">بنفتح اللوحة…</div>;
  if(!session.authenticated)return <Login onLogin={load} configured={session.configured}/>;
  return <Panel key={session.email} session={session} onOut={()=>setSession(s=>({...s,authenticated:false}))}/>;
}
function Panel({session,onOut}){
  const d=useDraft(session.email),{draft,store,update,undo,redo}=d;
  const [tab,show]=useState('overview'),[route,setRouteState]=useState(()=>saved.get('dahma_last_route','/')),[reveal,setReveal]=useState(null),[theme,setTheme]=useState(()=>saved.get('dahma_admin_theme','light')),[error,setError]=useState(''),[menu,setMenu]=useState(false);
  const [picker,setPicker]=useState(null),[studio,setStudio]=useState(null),[reviewing,setReviewing]=useState(false),[searching,setSearching]=useState(false),[toasts,setToasts]=useState([]),[busy,setBusy]=useState(false),[fresh,setFresh]=useState(0);
  useEffect(()=>{d.load().catch(e=>setError(e.message))},[]);
  useEffect(()=>{const get=()=>api('/admin/inquiries').then(r=>{const n=r.items.filter(i=>i.status==='new');setFresh(n.length);announce(n)},()=>{});get();const t=setInterval(get,30000);return()=>clearInterval(t)},[tab]);
  const toast=useCallback((text,o={})=>{const id=Date.now()+Math.random();setToasts(t=>[...t.slice(-1),{id,text,...o}]);setTimeout(()=>setToasts(t=>t.filter(x=>x.id!==id)),o.undo||o.error?7000:4500)},[]);
  // إشعار بالطلب الجديد: رسالة داخل اللوحة، وإشعار من المتصفح لو مريم سمحت بيه من شاشة الطلبات
  const seen=useRef(null);
  function announce(rows){const ids=rows.map(i=>i.id),added=seen.current?rows.filter(i=>!seen.current.has(i.id)):[];seen.current=new Set([...(seen.current||[]),...ids]);if(!added.length)return;
    const text=added.length===1?'طلب جديد من '+added[0].name+' ('+(added[0].ref||'')+')':'وصل '+added.length+' طلبات جديدة';toast(text);
    try{if('Notification' in window&&Notification.permission==='granted')new Notification('الدهمة للسياحة',{body:text,icon:'logo.svg',tag:'dahma-inquiry'})}catch{}}
  const setTab=useCallback(k=>{show(k);setMenu(false);window.scrollTo({top:0,behavior:'instant'})},[]);
  const setRoute=useCallback(r=>{setRouteState(r);saved.set('dahma_last_route',r)},[]);
  const openSite=useCallback((r,to)=>{setRoute(r);setReveal(to?{...to}:null);setTab('site')},[setRoute,setTab]);
  const saveNow=useCallback(()=>d.flush().then(()=>toast('المسودة محفوظة'),e=>toast(e.message,{error:true})),[d.flush,toast]);
  const review=()=>setReviewing(true),palette=()=>setSearching(true),flipTheme=()=>setTheme(t=>{const n=t==='dark'?'light':'dark';saved.set('dahma_admin_theme',n);return n});
  useEffect(()=>{const key=e=>{if(!(e.ctrlKey||e.metaKey))return;const typing=/input|textarea|select/i.test(e.target.localName);
    if(e.code==='KeyK'){e.preventDefault();setSearching(v=>!v)}else if(e.code==='KeyS'){e.preventDefault();saveNow()}else if(!typing&&!document.querySelector('dialog[open]')&&(e.code==='KeyZ'||e.code==='KeyY')){e.preventDefault();(e.code==='KeyY'||e.shiftKey?redo:undo)()}};
    addEventListener('keydown',key);return()=>removeEventListener('keydown',key)},[saveNow,undo,redo]);
  async function logout(){try{if(d.dirty)await d.flush()}catch(e){if(!confirm('فيه تعديلات ما اتحفظتش: '+e.message+'. تخرجي وتسيبيها؟'))return}try{await api('/logout',{method:'POST'});d.forget();onOut()}catch(e){toast(e.message,{error:true})}}
  async function restore(id){if(!confirm('نحط النسخة دي في المسودة؟ الموقع المنشور مش هيتغير غير لما تنشري.'))return;setBusy(true);try{const data=await api('/admin/restore',{method:'POST',body:JSON.stringify({id,revision:store.revision})});d.adopt(data);toast('النسخة رجعت في المسودة. راجعيها قبل النشر.')}catch(e){toast(e.message,{error:true})}finally{setBusy(false)}}
  const setCollection=(path,fn,tag)=>update(x=>setPath(x,path,fn(getPath(x,path))),tag);
  const tabs=useMemo(()=>allTabs.filter(([k])=>k!=='accounts'||session.role==='admin').map(([k,l])=>[k,l]),[session.role]);
  if(error)return <div className="cms-loading"><h2>المحتوى ما اتفتحش</h2><p>{error}</p><Button className="cms-primary" onClick={()=>{setError('');d.load().catch(e=>setError(e.message))}}>حاولي تاني</Button></div>;
  if(!draft||!store)return <div className="cms-loading">بنجيب المحتوى…</div>;
  const status=<span className={'cms-state '+d.status} role="status" title={d.message}><i/>{statusText[d.status]}{d.status==='invalid'&&': '+d.message.replace(/^بيانات غير صالحة: /,'')}{d.status==='conflict'&&<button type="button" onClick={()=>{if(confirm('هنفتح آخر نسخة محفوظة، وتعديلاتك هتفضل على جهازك وتقدري ترجعيها. نكمل؟'))d.load().catch(e=>toast(e.message,{error:true}))}}>افتحي آخر نسخة</button>}</span>;
  const ctx={draft,store,update,undo,redo,canUndo:d.canUndo,canRedo:d.canRedo,toast,setTab,openSite,review,palette,saveNow,status,flush:d.flush,publish:d.publish,pickMedia:setPicker,editImage:setStudio,addMedia:list=>update(x=>({...x,media:[...x.media,...list.map(({before,...m})=>m)]}))};
  return <AdminContext.Provider value={ctx}><div className={'cms-shell '+(tab==='site'?'in-site':'')} dir="rtl" data-theme={theme}>
    {tab==='site'?<Studio route={route} setRoute={setRoute} reveal={reveal} onLeave={()=>setTab('overview')}/>:<>
    <aside className={'cms-sidebar'+(menu?' open':'')}>
      <div className="cms-brand"><img src="logo.svg" alt=""/><div><b>الدهمة للسياحة</b><small>استوديو المحتوى</small></div><button type="button" className="cms-x cms-menu" aria-expanded={menu} aria-label={menu?'إغلاق القائمة':'فتح القائمة'} onClick={()=>setMenu(v=>!v)}><Icon name={menu?'close':'menu'}/></button></div>
      <nav aria-label="أقسام اللوحة">{groups.map(([name,items],i)=>{const rows=items.filter(([k])=>tabs.some(t=>t[0]===k)),has=rows.some(([k])=>k===tab);return <details key={name+(has?'1':'0')} open={has||i<2}><summary>{name}</summary>{rows.map(([key,label,ic])=><button type="button" key={key} aria-current={tab===key?'page':undefined} className={tab===key?'on':''} onClick={()=>key==='site'?openSite(route):setTab(key)}><Icon name={ic} size={19}/><span>{label}</span>{key==='inbox'&&fresh>0&&<em>{fresh}</em>}</button>)}</details>})}</nav>
      <div className="cms-sidebar-foot"><a href="./#/" target="_blank" rel="noreferrer">افتحي الموقع المنشور</a><button type="button" onClick={flipTheme}>{theme==='dark'?'الوضع الفاتح':'الوضع الليلي'}</button><button type="button" onClick={logout}>تسجيل الخروج</button></div>
    </aside>
    <main className="cms-main">
      <header className="cms-top"><h1>{tab==='overview'?'':titleOf(tab)}</h1><div className="cms-top-actions">{status}<div className="stu-undo"><button type="button" className="cms-x" disabled={!d.canUndo} onClick={undo} aria-label="تراجع" title="تراجع (Ctrl+Z)">↶</button><button type="button" className="cms-x" disabled={!d.canRedo} onClick={redo} aria-label="إعادة" title="إعادة (Ctrl+Y)">↷</button></div><button type="button" className="cms-find" onClick={palette}>بحث سريع <kbd>Ctrl K</kbd></button><Button className="cms-primary" onClick={review}>مراجعة ونشر</Button></div></header>
      {d.recovery&&<div className="cms-recover" role="alert"><p>لقينا تعديلات على الجهاز ده ما اتحفظتش، من {new Intl.DateTimeFormat('ar-EG',{dateStyle:'medium',timeStyle:'short'}).format(d.recovery.at)}.</p><Button className="cms-primary" onClick={()=>d.recover(true)}>رجّعيها</Button><Button onClick={()=>d.recover(false)}>امسحيها</Button></div>}
      <div className="cms-main-content">
        {tab==='overview'&&<Dashboard lastRoute={route}/>}
        {tab==='library'&&<Library/>}
        {lists.includes(tab)&&<Collection key={tab} kind={tab} items={draft[tab]} setItems={(fn,tag)=>setCollection(tab,fn,tag)}/>}
        {tab==='layout'&&<LayoutEditor sections={draft.home.sections} onChange={sections=>update(d=>({...d,home:{...d.home,sections}}))}/>}
        {tab==='announcement'&&<AnnouncementEditor value={draft.announcement} onChange={announcement=>update(d=>({...d,announcement}),'announcement')}/>}
        {tab==='inbox'&&<Inquiries/>}
        {tab==='moderation'&&<ReviewsModeration/>}
        {tab==='analytics'&&<Analytics/>}
        {tab==='calendar'&&<CalendarEditor store={store} dirty={d.dirty} onUpdate={d.adopt}/>}
        {tab==='activity'&&<Activity store={store}/>}
        {tab==='accounts'&&session.role==='admin'&&<Accounts/>}
        {tab==='history'&&<History store={store} dirty={d.dirty} busy={busy} onRestore={restore}/>}
        {tab==='replace'&&<ReplaceAssets/>}
        {tab==='seo'&&<div className="cms-page-heroes"><p className="cms-note">عناوين الصفحات ووصفها في المتصفح. صفحات الموقع الحالية تستخدم مسارات Hash؛ تحسين الفهرسة الكامل يحتاج صفحات HTML مستقلة.</p>{seoRoutes.map(([route,label])=><details key={route} className="cms-panel"><summary>{label}</summary><div className="cms-fields">{[['title','عنوان الصفحة لمحركات البحث'],['description','وصف الصفحة','textarea']].map(([k,l,t])=><TextField key={k} label={l} type={t} value={draft.seo[route][k]} onChange={v=>update(d=>({...d,seo:{...d.seo,[route]:{...d.seo[route],[k]:v}}}))}/>)}</div></details>)}</div>}
        {tab==='settings'&&<><section className="cms-panel"><h2>هوية الموقع وقنوات التواصل</h2><div className="cms-fields">
          {[['name','اسم الشركة'],['motto','الشعار النصي'],['phone','الهاتف المحلي'],['phoneIntl','الهاتف الدولي'],['hotline','الخط الساخن'],['whatsapp','رقم واتساب دولي (أرقام فقط)'],['facebook','صفحة فيسبوك HTTPS'],['hours','مواعيد العمل']].map(([k,l])=><TextField key={k} label={l} value={draft.siteSettings[k]} onChange={v=>update(d=>({...d,siteSettings:{...d.siteSettings,[k]:v}}))}/>)}
          <MediaField label="شعار بديل للموقع (صورة، اختياري)" type="image" value={draft.siteSettings.logo} onChange={v=>update(d=>({...d,siteSettings:{...d.siteSettings,logo:v}}))}/>
        </div></section><section className="cms-panel"><h2>الفروع والعناوين</h2><Collection kind="branches" path="siteSettings.branches" items={draft.siteSettings.branches} setItems={(fn,tag)=>setCollection('siteSettings.branches',fn,tag)}/></section></>}

        {tab==='home'&&<>
          <section className="cms-panel"><h2>المحتوى الرئيسي</h2><div className="cms-fields">
            {[['title','العنوان الرئيسي'],['subtitle','العنوان الفرعي'],['lead','مقدمة الموقع','textarea'],['hadith','نص الحديث','textarea'],['hadithSource','مصدر الحديث']].map(([k,l,t])=><TextField key={k} label={l} type={t} value={draft.home[k]} onChange={v=>update(d=>({...d,home:{...d.home,[k]:v}}))}/>)}
            <label className="cms-check"><input type="checkbox" checked={draft.home.animateStats} onChange={e=>update(d=>({...d,home:{...d.home,animateStats:e.target.checked}}))}/> تفعيل حركة الأرقام الإحصائية</label>
          </div></section><section className="cms-panel"><h2>الأرقام والإحصائيات</h2><Collection kind="stats" path="home.stats" items={draft.home.stats} setItems={(fn,tag)=>setCollection('home.stats',fn,tag)}/></section>
          <section className="cms-panel"><h2>صور الواجهة الرئيسية</h2><Collection kind="slides" path="home.slides" items={draft.home.slides} setItems={(fn,tag)=>setCollection('home.slides',fn,tag)}/></section>
        </>}
        {tab==='pages'&&<div className="cms-page-heroes">{Object.entries(draft.pageHeroes).map(([key,value])=><details key={key} className="cms-panel"><summary>{key}</summary><div className="cms-fields">{[['title','عنوان الصفحة'],['lead','مقدمة الصفحة','textarea'],['cta','نص زر الاستفسار']].map(([k,l,t])=><TextField key={k} type={t} label={l} value={value[k]??(k==='cta'?'اسأل عن هذا البرنامج':'')} onChange={v=>update(d=>({...d,pageHeroes:{...d.pageHeroes,[key]:{...d.pageHeroes[key],[k]:v}}}))}/>)}
          <MediaField label="صورة الصفحة" type="image" value={value.image} onChange={v=>update(d=>({...d,pageHeroes:{...d.pageHeroes,[key]:{...d.pageHeroes[key],image:v}}}))}/></div></details>)}</div>}
      </div>
    </main></>}
    {picker&&<MediaPicker {...picker} onClose={()=>setPicker(null)}/>}
    {studio&&<ImageStudio {...studio} onClose={()=>setStudio(null)}/>}
    {reviewing&&<Publish onClose={()=>setReviewing(false)}/>}
    {searching&&<Palette tabs={tabs} commands={[['مراجعة ونشر',review],['تراجع عن آخر خطوة',undo],[theme==='dark'?'الوضع الفاتح':'الوضع الليلي',flipTheme]]} onClose={()=>setSearching(false)}/>}
    <div className="cms-toasts" role="status" aria-live="polite">{toasts.map(t=><div key={t.id} className={t.error?'error':''}><span>{t.text}</span>{t.undo&&<button type="button" onClick={()=>{t.undo();setToasts(x=>x.filter(y=>y.id!==t.id))}}>تراجع</button>}</div>)}</div>
  </div></AdminContext.Provider>;
}
