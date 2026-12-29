import React,{useEffect,useMemo,useState} from 'react';
import {api} from '../content';
import {categories} from '../content-model';
import {requestStatuses,statusOf} from '../request-status';
import {whatsappNumber} from '../request';
import './inquiries.css';

/* طلبات الموقع: كل طلب هنا متسجل في قاعدة البيانات برقم مرجعي. فتح واتساب بيتسجل لوحده ومش معناه إن الرسالة اتبعتت. */
const sources={'umrah-designer':'صمّم عمرتك','hajj-designer':'صمّم رحلة حجك','umrah-program':'برنامج عمرة منشور','hajj-program':'برنامج حج منشور','home-planner':'مخطط الرحلة (الرئيسية)','tourism-custom':'رحلة سياحية مخصصة','services-offer':'استفسار عن عرض','services-trip':'الخدمات: طلب واحد','services-flight':'طلب تذكرة طيران','services-hotel':'طلب حجز فندق','services-limo':'طلب ليموزين','services-other':'طلب خدمة',contact:'نموذج التواصل',planner:'صمّم رحلتك'};
const custom=i=>/-designer$/.test(i.source||'');
const dateTime=v=>v?new Intl.DateTimeFormat('ar-EG',{dateStyle:'medium',timeStyle:'short',timeZone:'Africa/Cairo'}).format(new Date(v)):'—';
const day=v=>new Intl.DateTimeFormat('en-CA',{timeZone:'Africa/Cairo',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date(v));
const category=key=>categories.find(x=>x.key===key)?.label||'استفسار آخر';
const channel=i=>i.channel==='whatsapp'?'عبر واتساب':i.channel==='website'?'من الموقع مباشرة':'—';
const titleOf=i=>i.referenceTitle||(custom(i)?'رحلة مخصصة، ':'')+category(i.category);

function AlertButton(){
  const [state,setState]=useState(()=>'Notification' in window?Notification.permission:'none');
  if(state!=='default')return state==='granted'?<small className="cms-note">إشعارات الطلبات الجديدة مفعّلة على الجهاز ده.</small>:null;
  return <button className="cms-btn cms-secondary" onClick={()=>Notification.requestPermission().then(setState)}>فعّلي إشعار الطلبات الجديدة</button>;
}
function Details({item,busy,onClose,onStatus}){
  const rows=[['رقم الطلب',<b dir="ltr">{item.ref||'—'}</b>],['مصدر الطلب','Website، '+(sources[item.source]||item.source||'—')],['طريقة الإرسال',channel(item)],['فتح واتساب',item.whatsappOpenedAt?dateTime(item.whatsappOpenedAt):'لم يُفتح'],['عميل مسجل',item.customerId?'نعم':'لا'],['الهاتف',<bdi dir="ltr">{item.phone}</bdi>],['البريد',item.email||'—'],['البرنامج',titleOf(item)],['المسافرون',item.people],['تاريخ الطلب',dateTime(item.createdAt)],['ملاحظات',item.message||'—'],...Object.entries(item.details||{})];
  return <div className="cms-inquiry-details"><div className="cms-panel-head"><h2>{item.name}</h2><button className="cms-btn" onClick={onClose}>إغلاق</button></div>
    <div className="cms-status-row" role="group" aria-label="حالة الطلب">{requestStatuses.filter(s=>!s.legacy||s.key===item.status).map(s=><button key={s.key} type="button" disabled={busy} aria-pressed={item.status===s.key} className={'cms-status-btn '+s.key+(item.status===s.key?' on':'')} onClick={()=>onStatus(item.id,s.key)}>{s.label}</button>)}</div>
    <p className="cms-note">«حجز مؤكد» تختاريها بعد التأكيد الفعلي مع العميل. فتح واتساب معناه إن الزائر فتح المحادثة، مش إنه بعت الرسالة.</p>
    <dl>{rows.map(([k,v])=><div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>
    {item.log?.length>0&&<details className="cms-log"><summary>سجل الحالات</summary><ul>{[...item.log].reverse().map((l,i)=><li key={i}>{statusOf(l.status).label} <small>{dateTime(l.at)}</small></li>)}</ul></details>}
    <div className="cms-inquiry-actions"><a className="cms-btn cms-secondary" href={'tel:'+item.phone.replace(/[^+0-9]/g,'')}>اتصال هاتفي</a><a className="cms-btn cms-primary" target="_blank" rel="noreferrer" href={'https://wa.me/'+whatsappNumber(item.phone)+'?text='+encodeURIComponent('السلام عليكم '+item.name+'، معك الدهمة للسياحة بخصوص طلبك رقم '+(item.ref||'')+'.')}>راسلي العميل على واتساب</a></div>
  </div>;
}
export function Inquiries(){
  const [items,setItems]=useState([]),[loading,setLoading]=useState(true),[error,setError]=useState(''),[q,setQ]=useState(''),[status,setStatus]=useState('all'),[kind,setKind]=useState('all'),[way,setWay]=useState('all'),[from,setFrom]=useState(''),[to,setTo]=useState(''),[selected,setSelected]=useState(null),[busy,setBusy]=useState(false);
  async function load(quiet){if(!quiet)setLoading(true);setError('');try{setItems((await api('/admin/inquiries')).items)}catch(e){setError(e.message)}finally{setLoading(false)}}
  useEffect(()=>{load();const t=setInterval(()=>load(true),30000);return()=>clearInterval(t)},[]);
  const visible=useMemo(()=>items.filter(i=>(status==='all'||i.status===status)&&(kind==='all'||(kind==='custom'?custom(i):kind==='program'?!!i.reference:i.category===kind))&&(way==='all'||i.channel===way)&&(!from||day(i.createdAt)>=from)&&(!to||day(i.createdAt)<=to)
    &&[i.name,i.phone,i.phone?.replace(/\D/g,''),i.referenceTitle,i.ref].join(' ').toLowerCase().includes(q.trim().toLowerCase())),[items,status,kind,way,from,to,q]);
  const current=items.find(i=>i.id===selected);
  async function changeStatus(id,next){setBusy(true);setError('');try{const {item}=await api('/admin/inquiries',{method:'PATCH',body:JSON.stringify({id,status:next})});setItems(old=>old.map(x=>x.id===item.id?item:x))}catch(e){setError(e.message)}finally{setBusy(false)}}
  const legacy=items.some(i=>i.status==='closed');
  return <div className="cms-inbox">
    <div className="cms-inbox-metrics">{[{key:'all',label:'كل الطلبات'},...requestStatuses.filter(s=>!s.legacy||legacy)].map(s=><button key={s.key} className={status===s.key?'selected':''} aria-pressed={status===s.key} onClick={()=>setStatus(s.key)}><small>{s.label}</small><b>{items.filter(i=>s.key==='all'||i.status===s.key).length}</b></button>)}</div>
    <section className="cms-panel"><div className="cms-collection-head"><div className="cms-search"><input aria-label="البحث في الطلبات" placeholder="الاسم أو الهاتف أو البرنامج أو رقم الطلب" value={q} onChange={e=>setQ(e.target.value)}/></div><AlertButton/><button className="cms-btn cms-secondary" onClick={()=>load()} disabled={loading}>تحديث الطلبات</button></div>
    <div className="cms-inbox-filters"><label>نوع الطلب<select value={kind} onChange={e=>setKind(e.target.value)}><option value="all">الكل</option><option value="program">برنامج منشور</option><option value="custom">رحلة مخصصة</option>{categories.map(c=><option key={c.key} value={c.key}>{c.label}</option>)}<option value="other">استفسار آخر</option></select></label>
      <label>طريقة الإرسال<select value={way} onChange={e=>setWay(e.target.value)}><option value="all">الكل</option><option value="website">من الموقع مباشرة</option><option value="whatsapp">عبر واتساب</option></select></label>
      <label>من تاريخ<input type="date" value={from} onChange={e=>setFrom(e.target.value)}/></label><label>إلى تاريخ<input type="date" value={to} onChange={e=>setTo(e.target.value)}/></label></div>
    {error&&<p className="cms-error" role="alert">{error}</p>}
    {current&&<Details item={current} busy={busy} onClose={()=>setSelected(null)} onStatus={changeStatus}/>}
    {loading?<p>جاري التحميل…</p>:visible.length?<div className="cms-history-list">{visible.map(i=><article key={i.id}><div><b>{i.ref?<span dir="ltr">{i.ref}</span>:null}{i.ref?'، ':''}{i.name}</b><small>{titleOf(i)} · {dateTime(i.createdAt)} · {channel(i)}</small></div><span className={'cms-inbox-status '+i.status}>{statusOf(i.status).label}</span><button className="cms-btn cms-secondary" onClick={()=>{setSelected(i.id);window.scrollTo({top:0,behavior:'smooth'})}}>التفاصيل</button></article>)}</div>:<div className="cms-empty"><h3>لا توجد طلبات بهذه الاختيارات</h3><p>الطلبات المرسلة من الموقع تظهر هنا فور تسجيلها.</p></div>}
    </section></div>;
}

/* أرقام الحجز: ثلاثة أشياء مختلفة لا تتجمع مع بعض (ضغطة واتساب، طلب مسجل، حجز مؤكد) */
export function BookingStats({days,dates,period}){
  const [items,setItems]=useState(null);
  useEffect(()=>{api('/admin/inquiries').then(r=>setItems(r.items),()=>setItems([]))},[]);
  if(!items)return null;
  const since=dates[0],rows=items.filter(i=>day(i.createdAt)>=since),opens={};let clicks=0;
  for(const d of dates)for(const [k,v] of Object.entries(days[d]||{})){if(k.startsWith('program:/trip/'))opens[k.slice(14)]=(opens[k.slice(14)]||0)+v;if(k==='whatsapp:/umrah'||k==='whatsapp:/hajj')clicks+=v}
  const programs={};
  for(const i of rows)if(i.reference?.startsWith('trip/')){const id=i.reference.slice(5);(programs[id]??={title:i.referenceTitle,asked:0,sure:0}).asked++;if(i.status==='confirmed')programs[id].sure++}
  for(const id of Object.keys(opens))programs[id]??={title:'',asked:0,sure:0};
  const top=Object.entries(programs).map(([id,p])=>({id,...p,opens:opens[id]||0})).sort((a,b)=>b.asked-a.asked||b.opens-a.opens).slice(0,8);
  const cards=[['طلبات عمرة مسجلة',rows.filter(i=>i.category==='umrah').length],['طلبات حج مسجلة',rows.filter(i=>i.category==='hajj').length],['رحلات صممها العملاء',rows.filter(custom).length],['ضغطات واتساب من العمرة والحج',clicks],['حجوزات مؤكدة من طلبات الموقع',rows.filter(i=>i.status==='confirmed').length]];
  return <div className="cms-booking-stats"><h3>العمرة والحج: من الزيارة إلى الحجز، آخر {period} يومًا</h3>
    <div className="cms-inbox-metrics">{cards.map(([l,n])=><div className="cms-analytic-stat" key={l}><small>{l}</small><b>{n}</b></div>)}</div>
    <p className="cms-note">ضغطة واتساب يعني الزائر فتح المحادثة. الطلب المسجل محفوظ عندك برقم. الحجز المؤكد هو اللي علّمتي عليه «حجز مؤكد» بنفسك.</p>
    {top.length>0&&<table className="cms-table"><thead><tr><th>أكثر البرامج اهتمامًا</th><th>فتح التفاصيل</th><th>طلبات</th><th>مؤكد</th></tr></thead><tbody>{top.map(p=><tr key={p.id}><td><ProgramName id={p.id} title={p.title}/></td><td>{p.opens}</td><td>{p.asked}</td><td>{p.sure}</td></tr>)}</tbody></table>}
  </div>;
}
let names=null;
function ProgramName({id,title}){
  const [n,setN]=useState(title);
  useEffect(()=>{if(title)return;(names??=api('/admin/content').then(s=>Object.fromEntries([...s.published.trips,...s.draft.trips].map(t=>[t.id,t.title])))).then(m=>setN(m[id]||'برنامج محذوف'),()=>setN('برنامج'))},[id,title]);
  return n||'…';
}
