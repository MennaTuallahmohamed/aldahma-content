import { T, Sec } from '../editable';
import React,{useState} from 'react';
import {api,editing} from '../content';
import {categories} from '../content-model';
import {Icon} from '../ui';
export default function Inquiry({item=null,offer=false,preview=false}){
  const initial={name:'',phone:'',email:'',people:1,category:item?.category||'umrah',message:'',website:'',consent:false};
  const [form,setForm]=useState(initial),[busy,setBusy]=useState(false),[error,setError]=useState(''),[receipt,setReceipt]=useState('');
  const change=(k,v)=>setForm(old=>({...old,[k]:v}));
  async function submit(e){
    e.preventDefault();if(preview){setError('هذه معاينة فقط، لم يتم إرسال طلب حقيقي.');return}
    setBusy(true);setError('');
    try{const result=await api('/inquiries',{method:'POST',body:JSON.stringify({...form,reference:item?(offer?'offer/':'trip/')+item.id:''})});setReceipt(result.id.slice(0,8).toUpperCase());setForm(initial)}
    catch(e){setError(e.message)}finally{setBusy(false)}
  }
  return <section id="request" className="request-box">
    <div className="request-intro"><span className="request-icon"><Icon name="whatsapp" size={25}/></span><h2><T>خلّينا نرتب رحلتك</T></h2><p>{item?'اطلب التواصل بخصوص '+item.title+'.':<T>اترك بيانات للتواصل مع فريق الدهمة واختيار البرنامج المناسب.</T>}</p><small><T>الطلب استفسار فقط، والتأكيد والسعر النهائي من الشركة.</T></small></div>
    {receipt?<div className="request-success" role="status"><Icon name="check" size={32}/><h3><T>تم استلام طلبك</T></h3><p><T>رقم الطلب:</T> {receipt}</p><button className="btn btn-dark" onClick={()=>setReceipt('')}><T>إرسال طلب آخر</T></button></div>:
    <form className="request-form" onSubmit={submit}>
      <label><T>الاسم الكامل</T><input required maxLength={120} value={form.name} onChange={e=>change('name',e.target.value)} autoComplete="name" placeholder="اسمك"/></label>
      <label><T>رقم الهاتف</T><input required maxLength={35} type="tel" dir="ltr" value={form.phone} onChange={e=>change('phone',e.target.value)} autoComplete="tel" placeholder="01XXXXXXXXX"/></label>
      <label><T>البريد الإلكتروني (اختياري)</T><input type="email" maxLength={160} dir="ltr" value={form.email} onChange={e=>change('email',e.target.value)} autoComplete="email" placeholder="example@email.com"/></label>
      <label><T>عدد المسافرين</T><input type="number" min="1" max="100" required value={form.people} onChange={e=>change('people',e.target.value)}/></label>
      {!item&&<label><T>نوع الرحلة</T><select value={form.category} onChange={e=>change('category',e.target.value)}>{categories.map(x=><option value={x.key} key={x.key}>{x.label}</option>)}<option value="other">استفسار آخر</option></select></label>}
      <label className="request-full"><T>تفاصيل إضافية</T><textarea rows="3" maxLength={2000} value={form.message} onChange={e=>change('message',e.target.value)} placeholder="موعد السفر، نوع الإقامة أو أي طلب خاص"/></label>
      <input className="request-trap" type="text" tabIndex={-1} autoComplete="off" aria-hidden="true" value={form.website} onChange={e=>change('website',e.target.value)}/>
      <label className="request-consent"><input type="checkbox" required checked={form.consent} onChange={e=>change('consent',e.target.checked)}/> <T>أوافق على استخدام البيانات للتواصل بشأن طلبي.</T></label>
      {error&&<p role="alert" className="request-error">{error}</p>}
      <button className="btn btn-gold lg request-full" type="submit" disabled={busy||(preview&&!editing)}>{busy?'جاري الإرسال…':<T>إرسال طلب التواصل</T>}</button>
    </form>}
  </section>
}
