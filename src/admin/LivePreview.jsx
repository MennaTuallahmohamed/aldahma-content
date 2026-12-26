import React,{useEffect,useRef,useState} from 'react';
import './upgrade.css';
const routes=[['/','الرئيسية'],['/memories','من رحلاتنا'],['/trips','الرحلات والعروض'],['/umrah','العمرة'],['/hajj','الحج'],['/madinah','المدينة المنورة'],['/tourism','السياحة'],['/services','الخدمات'],['/guide','الدليل'],['/tools','الأدوات'],['/about','عن الدهمة'],['/contact','التواصل'],['/request','طلب تواصل'],['/hotels','الفنادق'],['/transport','النقل'],['/blog','المقالات'],['/reviews','الآراء']];
const widths={desktop:1280,tablet:768,mobile:390};
export default function LivePreview({draft,tab,onClose}){
  const frame=useRef(null),container=useRef(null),latest=useRef(draft);
  latest.current=draft;
  const [route,setRoute]=useState(tab==='madinah'?'/madinah':tab==='trips'||tab==='offers'?'/trips':'/'),[device,setDevice]=useState('mobile'),[scale,setScale]=useState(1),[ready,setReady]=useState(false);
  function send(){frame.current?.contentWindow?.postMessage({type:'dahma:preview',content:latest.current},location.origin)}
  useEffect(()=>{
    const listener=e=>{if(e.origin===location.origin&&e.source===frame.current?.contentWindow&&e.data?.type==='dahma:ready'){setReady(true);send()}};
    window.addEventListener('message',listener);return()=>window.removeEventListener('message',listener);
  },[]);
  useEffect(()=>{const t=setTimeout(send,100);return()=>clearTimeout(t)},[draft]);
  useEffect(()=>{if(tab==='hotels')setRoute('/hotels');if(tab==='transportOptions')setRoute('/transport');if(tab==='reviews')setRoute('/reviews');if(tab==='articles')setRoute('/blog');if(tab==='madinah')setRoute('/madinah');if(tab==='trips'||tab==='offers')setRoute('/trips');if(tab==='home'||tab==='layout'||tab==='announcement')setRoute('/')},[tab]);
  useEffect(()=>{const element=container.current;if(!element)return;const observer=new ResizeObserver(([entry])=>setScale(Math.min(1,entry.contentRect.width/widths[device])));observer.observe(element);return()=>observer.disconnect()},[device]);
  const visibleRoutes=[...routes,...draft.trips.map(x=>['/trip/'+x.id,'رحلة: '+x.title]),...draft.offers.map(x=>['/offer/'+x.id,'عرض: '+x.title]),...draft.articles.map(x=>['/article/'+x.id,'مقال: '+x.title])];
  return <aside className="cms-live-panel">
    <div className="cms-live-header"><div><span className="cms-live-dot"/> <b>معاينة مباشرة</b><small>تتغير مع كل تعديل · غير منشورة</small></div><button className="cms-btn" onClick={onClose} aria-label="إغلاق المعاينة">×</button></div>
    <div className="cms-live-toolbar"><select aria-label="صفحة المعاينة" value={route} onChange={e=>{setReady(false);setRoute(e.target.value)}}>{visibleRoutes.map(([k,l])=><option key={k} value={k}>{l}</option>)}</select>
      <div className="cms-device-switch" aria-label="مقاس المعاينة">{[['desktop','سطح المكتب'],['tablet','تابلت'],['mobile','موبايل']].map(([k,l])=><button className={device===k?'selected':''} key={k} onClick={()=>setDevice(k)}>{l}</button>)}</div></div>
    <div className="cms-live-stage" ref={container}><div className="cms-live-frame" style={{width:widths[device]*scale,height:600}}><iframe key={route} title="معاينة الموقع المباشرة" src={'./?preview=1&live=1#'+route} onLoad={send} style={{width:widths[device],height:600/scale,transform:'scale('+scale+')'}}/></div></div>
    <small className="cms-live-foot">{ready?'المعاينة متصلة بالمحرر':'جاري توصيل المعاينة…'} · النشر متاح فقط من زر نشر التغييرات.</small>
  </aside>
}
