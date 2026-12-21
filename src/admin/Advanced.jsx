import React,{useEffect,useState} from 'react';
import {api} from '../content';
import {categories,sectionOptions} from '../content-model';
const statusMap={new:'جديد',contacted:'تم التواصل',closed:'مغلق'};
const dateTime=value=>value?new Intl.DateTimeFormat('ar-EG',{dateStyle:'medium',timeStyle:'short',timeZone:'Africa/Cairo'}).format(new Date(value)):'النسخة الأصلية';
export function LayoutEditor({sections,onChange}){
  function move(key,delta){const arr=[...sections],i=arr.findIndex(x=>x.key===key),j=i+delta;if(j<0||j>=arr.length)return;[arr[i],arr[j]]=[arr[j],arr[i]];onChange(arr)}
  return <section className="cms-panel"><h2>ترتيب أقسام الصفحة الرئيسية</h2><p className="cms-note">حرّكي الأقسام للأعلى والأسفل أو اخفيها. الواجهة الرئيسية تظل ظاهرة دائماً.</p>
    <div className="cms-layout-list">{sections.map((s,i)=><article key={s.key}><span className="cms-layout-number">{i+1}</span><b>{sectionOptions.find(([key])=>key===s.key)?.[1]}</b><label className="cms-layout-switch"><input type="checkbox" checked={s.visible} onChange={e=>onChange(sections.map(x=>x.key===s.key?{...x,visible:e.target.checked}:x))}/>{s.visible?'ظاهر':'مخفي'}</label><button className="cms-btn" aria-label="تحريك للأعلى" disabled={i===0} onClick={()=>move(s.key,-1)}>↑</button><button className="cms-btn" aria-label="تحريك للأسفل" disabled={i===sections.length-1} onClick={()=>move(s.key,1)}>↓</button></article>)}</div>
    <button className="cms-btn cms-secondary" onClick={()=>onChange(sectionOptions.map(([key])=>({key,visible:true})))}>استعادة الترتيب الأصلي</button>
  </section>
}
export function AnnouncementEditor({value,onChange}){
  const change=(k,v)=>onChange({...value,[k]:v});
  return <section className="cms-panel"><h2>شريط الإعلان أعلى صفحات الموقع</h2><p className="cms-note">استخدميه للإعلانات المؤقتة والتنبيه إلى أحدث العروض.</p><div className="cms-fields">
    <label className="cms-check"><input type="checkbox" checked={value.enabled} onChange={e=>change('enabled',e.target.checked)}/> إظهار الإعلان</label>
    <label className="cms-field">تاريخ بداية الظهور<input type="date" value={value.startOn} onChange={e=>change("startOn",e.target.value)}/></label><label className="cms-field">تاريخ نهاية الظهور<input type="date" value={value.endOn} onChange={e=>change("endOn",e.target.value)}/></label><label className="cms-field">نص الإعلان<input maxLength={220} value={value.text} onChange={e=>change('text',e.target.value)} placeholder="مثلاً: برامج عمرة رمضان متاحة الآن"/></label>
    <label className="cms-field">نص الزر<input maxLength={60} value={value.cta} onChange={e=>change('cta',e.target.value)}/></label>
    <label className="cms-field">توجيه الزر<select value={value.link} onChange={e=>change('link',e.target.value)}>{[['/trips','الرحلات والعروض'],['/umrah','العمرة'],['/hajj','الحج'],['/madinah','المدينة'],['/tourism','السياحة'],['/contact','التواصل']].map(([k,l])=><option key={k} value={k}>{l}</option>)}</select></label>
  </div></section>
}
export function History({store,onRestore,dirty,busy}){
  return <section className="cms-panel"><h2>النسخ المنشورة السابقة</h2><p className="cms-note">استعادة نسخة قديمة تضعها في المسودة. لن تتغير النسخة المنشورة حتى تضغطي نشر التغييرات. يحتفظ النظام بآخر 10 نسخ.</p>
    {dirty&&<p className="cms-error">احفظي التعديلات الحالية أولاً قبل الاستعادة.</p>}
    {(store.history||[]).length?<div className="cms-history-list">{store.history.map(h=><article key={h.id}><div><b>النسخة {h.revision}</b><small>{dateTime(h.at)}</small></div><span>{h.by}</span><button className="cms-btn cms-secondary" disabled={dirty||busy} onClick={()=>onRestore(h.id)}>استعادة كمسودة</button></article>)}</div>:<div className="cms-empty"><h3>لا يوجد سجل إصدارات بعد</h3><p>سيظهر سجل بعد أول نشر للتغييرات.</p></div>}
  </section>
}
export function Inquiries(){
  const [items,setItems]=useState([]),[loading,setLoading]=useState(true),[error,setError]=useState(''),[q,setQ]=useState(''),[status,setStatus]=useState('all'),[selected,setSelected]=useState(null),[busy,setBusy]=useState(false);
  async function load(){setLoading(true);setError('');try{const response=await api('/admin/inquiries');setItems(response.items)}catch(e){setError(e.message)}finally{setLoading(false)}}
  useEffect(()=>{load()},[]);
  const visible=items.filter(i=>(status==='all'||i.status===status)&&(i.name+' '+i.phone+' '+i.referenceTitle).toLowerCase().includes(q.toLowerCase()));
  const current=items.find(i=>i.id===selected);
  async function changeStatus(id,status){setBusy(true);setError('');try{const {item}=await api('/admin/inquiries',{method:'PATCH',body:JSON.stringify({id,status})});setItems(old=>old.map(x=>x.id===item.id?item:x))}catch(e){setError(e.message)}finally{setBusy(false)}}
  const category=key=>categories.find(x=>x.key===key)?.label||'استفسار آخر';
  return <div className="cms-inbox">
    <div className="cms-inbox-metrics">{[['all','إجمالي الطلبات'],['new','طلبات جديدة'],['contacted','تم التواصل'],['closed','طلبات مغلقة']].map(([k,l])=><button key={k} className={status===k?'selected':''} onClick={()=>setStatus(k)}><small>{l}</small><b>{items.filter(i=>k==='all'||i.status===k).length}</b></button>)}</div>
    <section className="cms-panel"><div className="cms-collection-head"><div className="cms-search"><input aria-label="البحث في الطلبات" placeholder="الاسم، الهاتف أو الرحلة" value={q} onChange={e=>setQ(e.target.value)}/></div><button className="cms-btn cms-secondary" onClick={load} disabled={loading}>تحديث الطلبات</button></div>
    {error&&<p className="cms-error" role="alert">{error}</p>}
    {current&&<div className="cms-inquiry-details"><div className="cms-panel-head"><h2>{current.name}</h2><button className="cms-btn" onClick={()=>setSelected(null)}>إغلاق</button></div>
      <dl><div><dt>الهاتف</dt><dd dir="ltr">{current.phone}</dd></div><div><dt>البريد</dt><dd>{current.email||'—'}</dd></div><div><dt>البرنامج</dt><dd>{current.referenceTitle||category(current.category)}</dd></div><div><dt>المسافرون</dt><dd>{current.people}</dd></div><div><dt>تاريخ الطلب</dt><dd>{dateTime(current.createdAt)}</dd></div><div><dt>ملاحظات</dt><dd>{current.message||'—'}</dd></div></dl>
      <div className="cms-inquiry-actions"><a className="cms-btn cms-secondary" href={'tel:'+current.phone.replace(/[^+0-9]/g,'')}>اتصال هاتفي</a><a className="cms-btn cms-primary" target="_blank" rel="noreferrer" href={'https://wa.me/'+current.phone.replace(/\D/g,'').replace(/^00/,'').replace(/^0(?=1\d{9}$)/,'20')}>واتساب</a><label>حالة الطلب <select disabled={busy} value={current.status} onChange={e=>changeStatus(current.id,e.target.value)}>{Object.entries(statusMap).map(([k,l])=><option key={k} value={k}>{l}</option>)}</select></label></div>
    </div>}
    {loading?<p>جاري التحميل…</p>:visible.length?<div className="cms-history-list">{visible.map(i=><article key={i.id}><div><b>{i.name}</b><small>{i.referenceTitle||category(i.category)} · {dateTime(i.createdAt)}</small></div><span className={'cms-inbox-status '+i.status}>{statusMap[i.status]}</span><button className="cms-btn cms-secondary" onClick={()=>{setSelected(i.id);window.scrollTo({top:0,behavior:'smooth'})}}>التفاصيل</button></article>)}</div>:<div className="cms-empty"><h3>لا توجد طلبات بهذه الاختيارات</h3><p>طلبات التواصل المرسلة من الموقع تظهر هنا.</p></div>}
    </section></div>;
}

export function Analytics(){
 const [days,setDays]=useState({}),[period,setPeriod]=useState(7),[error,setError]=useState(''),[loading,setLoading]=useState(true);
 async function load(){setLoading(true);setError('');try{setDays((await api('/admin/analytics')).days)}catch(e){setError(e.message)}finally{setLoading(false)}}
 useEffect(()=>{load()},[]);
 const dates=Array.from({length:period},(_,i)=>{const d=new Date();d.setDate(d.getDate()-period+1+i);return new Intl.DateTimeFormat('en-CA',{timeZone:'Africa/Cairo',year:'numeric',month:'2-digit',day:'2-digit'}).format(d)});
 const totals={},daily=dates.map(date=>{let n=0;for(const [k,v] of Object.entries(days[date]||{})){totals[k]=(totals[k]||0)+v;if(k.startsWith('view:'))n+=v}return {date,n}});
 const views=daily.reduce((s,d)=>s+d.n,0),clicks=Object.entries(totals).filter(([k])=>k.startsWith('whatsapp:')).reduce((s,[,v])=>s+v,0);
 const pages=Object.entries(totals).filter(([k])=>k.startsWith('view:')).sort((a,b)=>b[1]-a[1]).slice(0,10);
 return <section className="cms-panel"><div className="cms-panel-head"><div><h2>أداء الموقع</h2><p className="cms-note">إحصائيات مجمعة فعلية؛ عدد المشاهدات وليس عدد الزوار الفريدين. لا نسجل أسماء أو عناوين IP في التحليلات.</p></div><button className="cms-btn" disabled={loading} onClick={load}>تحديث</button></div>
 <label className="cms-field">الفترة<select value={period} onChange={e=>setPeriod(Number(e.target.value))}><option value={7}>آخر 7 أيام</option><option value={30}>آخر 30 يومًا</option></select></label>
 {error&&<p className="cms-error">{error}</p>}{loading?<p>جاري التحميل…</p>:<><div className="cms-inbox-metrics"><div className="cms-analytic-stat"><small>مشاهدات الصفحات</small><b>{views}</b></div><div className="cms-analytic-stat"><small>نقرات واتساب</small><b>{clicks}</b></div></div>
 <h3>المشاهدات اليومية</h3><div className="cms-chart">{daily.map(d=><div key={d.date} title={d.date+': '+d.n}><small>{d.n}</small><i style={{height:Math.max(2,120*d.n/Math.max(1,...daily.map(x=>x.n)))}}/><small>{d.date.slice(5)}</small></div>)}</div>
 <h3>الصفحات الأكثر مشاهدة</h3>{pages.length?pages.map(([key,n])=><div className="cms-analytics-row" key={key}><span dir="ltr">{key.slice(5)}</span><b>{n}</b></div>):<p className="cms-note">لا توجد مشاهدات مسجلة حتى الآن.</p>}</>}
 </section>
}
export function CalendarEditor({store,dirty,onUpdate}){
 const [when,setWhen]=useState(''),[error,setError]=useState(''),[busy,setBusy]=useState(false);
 async function action(cancel){setBusy(true);setError('');try{const data=await api('/admin/schedule',cancel?{method:'DELETE'}:{method:'POST',body:JSON.stringify({revision:store.revision,at:new Date(when).toISOString()})});onUpdate(data)}catch(e){setError(e.message)}finally{setBusy(false)}}
 const s=store.scheduled;
 const campaigns=[...(store.draft.offers||[]).filter(x=>x.endDate).map(x=>({name:x.title,date:x.endDate,type:'انتهاء العرض'})),...(store.draft.articles||[]).filter(x=>x.startOn).map(x=>({name:x.title,date:x.startOn,type:'بداية المقال'})),...(store.draft.announcement.startOn?[{name:store.draft.announcement.text,date:store.draft.announcement.startOn,type:'بداية الإعلان'}]:[])].sort((a,b)=>a.date.localeCompare(b.date));
 return <><section className="cms-panel"><h2>جدولة نشر المسودة</h2><p className="cms-note">احفظي المسودة ثم اختاري موعداً. تُحفظ نسخة مستقلة للنشر في هذا الموعد؛ أي تعديل لاحق لا يغير النسخة المجدولة. في الاستضافة المجانية النائمة، يتم النشر عند الاستيقاظ أو أول طلب بعد الموعد.</p>
 {s&&<div className="cms-success"><b>موعد النشر: {dateTime(s.at)}</b><p>نسخة {s.revision} · {s.by}</p><button className="cms-btn" disabled={busy||dirty} onClick={()=>action(true)}>إلغاء الجدولة</button></div>}
 <label className="cms-field">التاريخ والوقت بتوقيت جهازك<input type="datetime-local" value={when} onChange={e=>setWhen(e.target.value)}/></label>
 <button className="cms-btn cms-primary" disabled={dirty||busy||!when} onClick={()=>action(false)}>{s?'استبدال الجدولة':'جدولة المسودة المحفوظة'}</button>
 {dirty&&<p className="cms-note">احفظي التعديلات أولاً.</p>}{error&&<p className="cms-error">{error}</p>}</section>
 <section className="cms-panel"><h2>المواعيد في المسودة</h2>{campaigns.length?campaigns.map((c,i)=><div className="cms-analytics-row" key={i}><div><b>{c.name}</b><small>{c.type}</small></div><span dir="ltr">{c.date}</span></div>):<p className="cms-note">لا توجد مواعيد محددة.</p>}</section></>
}
export function Activity({store}){
 const labels={publish:'نشر نسخة',save:'حفظ مسودة',restore:'استعادة نسخة',schedule:'جدولة نشر',cancel:'إلغاء الجدولة'};
 return <section className="cms-panel"><h2>آخر تغييرات المحتوى</h2><p className="cms-note">آخر 100 عملية حفظ أو نشر أو استعادة أو جدولة.</p>{store.activity.length?store.activity.map(a=><div className="cms-analytics-row" key={a.id}><div><b>{labels[a.action]||a.action}</b><small>{a.by}</small></div><small>{dateTime(a.at)}</small></div>):<p>لا توجد عمليات مسجلة.</p>}</section>
}
export function Accounts(){
 const [email,setEmail]=useState(''),[password,setPassword]=useState(''),[admin,setAdmin]=useState(''),[error,setError]=useState(''),[notice,setNotice]=useState(''),[busy,setBusy]=useState(false);
 useEffect(()=>{api('/admin/accounts').then(d=>{setEmail(d.creator||'');setAdmin(d.admin||'')}).catch(e=>setError(e.message))},[]);
 async function save(e){e.preventDefault();setBusy(true);setNotice('');setError('');try{await api('/admin/accounts',{method:'PUT',body:JSON.stringify({email,password})});setPassword('');setNotice('تم تحديث حساب محررة المحتوى وإلغاء جلساتها القديمة.')}catch(e){setError(e.message)}finally{setBusy(false)}}
 return <section className="cms-panel"><h2>إدارة حساب محررة المحتوى</h2><p className="cms-note">المدير فقط يستطيع تغيير بيانات حساب مريم. محررة المحتوى لها كل صلاحيات تحرير ونشر المحتوى، دون إدارة الحسابات أو مفاتيح الاستضافة.</p><p>المدير: {admin}</p><form className="cms-fields" onSubmit={save}><label className="cms-field">البريد الإلكتروني<input type="email" required value={email} onChange={e=>setEmail(e.target.value)}/></label><label className="cms-field">كلمة مرور جديدة<input type="password" required minLength={12} maxLength={1024} autoComplete="new-password" value={password} onChange={e=>setPassword(e.target.value)}/></label><button className="cms-btn cms-primary" disabled={busy}>حفظ الحساب</button></form>{notice&&<p className="cms-success">{notice}</p>}{error&&<p className="cms-error">{error}</p>}</section>
}
