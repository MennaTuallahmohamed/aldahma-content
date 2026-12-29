import { T, R, Pic, Sec, Add, list, at, pathOf } from '../editable';
import React,{useState,useEffect} from 'react';
import { content, resolveMedia, authorizedPreview } from '../content';
import { categories } from '../content-model';
import { Arch, Icon, waLink, PageHero } from '../ui';
import './published-content.css';
import './discovery.css';
import Inquiry from './Inquiry';
import {features} from '../features';
import {img} from '../data';

const categoryName = key => categories.find(c=>c.key===key)?.label || '';
const currentDate = () => new Intl.DateTimeFormat('en-CA',{timeZone:'Africa/Cairo',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date());
const active = (item,offer) => item.enabled && (!offer || !item.endDate || item.endDate>=currentDate());
const routeFor = category => '/'+category;
const fmt = s => s ? new Intl.DateTimeFormat('ar-EG',{day:'numeric',month:'long',year:'numeric',timeZone:'UTC'}).format(new Date(s+'T00:00:00Z')) : '';
const itemKey=(item,offer)=>(offer?'offer/':'trip/')+item.id;
function useFavorites(){
  const get=()=>{try{const saved=JSON.parse(localStorage.getItem('dahma_favorites')||'[]');return Array.isArray(saved)?saved:[]}catch{return []}};
  const [favorites,setFavorites]=useState(get);
  useEffect(()=>{const update=()=>setFavorites(get());window.addEventListener('dahma:favorites',update);window.addEventListener('storage',update);return()=>{window.removeEventListener('dahma:favorites',update);window.removeEventListener('storage',update)}},[]);
  const toggle=id=>{const old=get(),next=old.includes(id)?old.filter(x=>x!==id):[...old,id].slice(-100);try{localStorage.setItem('dahma_favorites',JSON.stringify(next));window.dispatchEvent(new Event('dahma:favorites'))}catch{setFavorites(next)}};
  return {favorites,toggle};
}
function ItemCard({ item,offer,comparison,onCompare }) {
  const {favorites,toggle}=useFavorites(),key=itemKey(item,offer),saved=favorites.includes(key);
  return <article className="published-card" {...at(item)}>
    <a className="published-img" href={'#/'+(offer?'offer':'trip')+'/'+item.id} aria-label={item.title}>
      {item.image?<Pic src={item.image} p={pathOf(item,'image')} alt={item.title} loading="lazy" />:<span><Icon name={offer?'star':'compass'} size={46}/></span>}
      <span className="published-badge">{offer ? item.badge?<R o={item} f="badge"/>:'عرض' : categoryName(item.category)}</span>
    </a>
    <button className={'favorite-toggle '+(saved?'saved':'')} onClick={()=>toggle(key)} aria-pressed={saved} aria-label={saved?'إزالة من المفضلة':'حفظ في المفضلة'} title={saved?'إزالة من المفضلة':'حفظ في المفضلة'}>{saved?'♥':'♡'}</button>
    <div className="published-copy">
      <h3><R o={item} f="title"/></h3><p><R o={item} f="summary"/></p>
      <div className="published-meta">
        {item.duration&&<span><Icon name="clock" size={17}/><R o={item} f="duration"/></span>}
        {item.startDate&&<span><Icon name="calendar" size={17}/>{fmt(item.startDate)}</span>}
      </div>
      <div className="published-bottom"><div className="published-price">{offer&&item.previousPrice&&<del><R o={item} f="previousPrice"/></del>}<b>{item.price?<R o={item} f="price"/>:'اسأل عن السعر'}</b></div>
        <a className="btn btn-gold" href={'#/'+key}><T>التفاصيل</T></a></div>
      {onCompare&&<label className="compare-check"><input type="checkbox" checked={comparison.includes(key)} onChange={()=>onCompare(key)}/> <T>إضافة للمقارنة</T></label>}
    </div>
  </article>
}
export function PublishedSections({ filter=null }) {
  // البرامج بتودي لصفحات التفاصيل؛ طول ما صفحة الرحلات مخفية مانعرضهاش (العروض ليها قسم في صفحة الخدمات)
  if(!features.tripsCatalog&&!authorizedPreview)return null;
  const group=(items,offer)=>items.filter(i=>active(i,offer)&&(!filter||filter.includes(i.category)));
  const trips=list('trips',group(content.trips,false)),offers=list('offers',group(content.offers,true));
  return <>{offers.length>0&&<Sec k="publishedcontent-1" noadd className="sec sand"><div className="wrap"><div className="sec-head"><h2><T>أحدث العروض</T></h2></div><div className="published-grid">{offers.map(i=><ItemCard key={i.id} item={i} offer/>)}</div></div></Sec>}
    {trips.length>0&&<Sec k="publishedcontent-2" noadd className="sec"><div className="wrap"><div className="sec-head"><h2><T>الرحلات المتاحة</T></h2></div><div className="published-grid">{trips.map(i=><ItemCard key={i.id} item={i}/>)}</div></div></Sec>}</>;
}
export function PublishedDetail({id,offer}) {
  const {favorites,toggle}=useFavorites();
  const item=list(offer?'offers':'trips',offer?content.offers:content.trips).find(i=>i.id===id&&(authorizedPreview||active(i,offer)));
  if(!item)return <Sec k="publishedcontent-3" noadd className="sec wrap published-detail"><h1><T>هذه الرحلة أو العرض غير متاح حالياً</T></h1><a className="btn btn-gold" href="#/"><T>العودة للرئيسية</T></a></Sec>;
  return <Sec k="publishedcontent-4" noadd className="sec"><div className="wrap published-detail">
    <a href={'#'+routeFor(item.category)} className="published-back"><T>‹ العودة إلى</T> {categoryName(item.category)}</a>
    <div className="published-detail-grid">
      {item.image&&<Arch src={item.image} p={pathOf(item,'image')} alt={item.title} ratio="4 / 4.2"/>}
      <div><small className="published-category">{categoryName(item.category)} {offer&&item.badge?' · '+item.badge:''}</small>
        <h1><R o={item} f="title"/></h1><p className="para"><R o={item} f="summary"/></p>
        <div className="published-meta">{item.duration&&<span><R o={item} f="duration"/></span>}{item.startDate&&<span><T>موعد السفر:</T> {fmt(item.startDate)}</span>}{offer&&item.endDate&&<span><T>العرض حتى</T> {fmt(item.endDate)}</span>}</div>
        <div className="published-price detail">{offer&&item.previousPrice&&<del><R o={item} f="previousPrice"/></del>}<b>{item.price?<R o={item} f="price"/>:'اسأل عن السعر'}</b></div>
        <a className="btn btn-gold lg" href={waLink('السلام عليكم، أرغب في الاستفسار عن '+item.title)} target="_blank" rel="noreferrer"><Icon name="whatsapp"/> <T>استفسر عبر واتساب</T></a>
        <button className="btn btn-dark lg" onClick={()=>document.getElementById('request')?.scrollIntoView({behavior:'smooth'})}><T>إرسال طلب تواصل</T></button>
        <button className="save-detail" aria-pressed={favorites.includes(itemKey(item,offer))} onClick={()=>toggle(itemKey(item,offer))}>{favorites.includes(itemKey(item,offer))?'♥ محفوظ في المفضلة':'♡ احفظ في المفضلة'}</button></div>
    </div>
    {item.details&&<div className="published-body"><h2><T>تفاصيل</T> {offer?'العرض':'الرحلة'}</h2><p><R o={item} f="details"/></p></div>}
    {item.includes.length>0&&<div className="published-body"><h2><T>ماذا يشمل البرنامج؟</T></h2><ul className="ticks">{item.includes.map((s,k)=><li key={k}><Icon name="check"/><R o={item} f={'includes.'+k}/></li>)}</ul></div>}
    {item.video&&<div className="published-body"><h2><T>فيديو الرحلة</T></h2><video className="published-video" controls playsInline preload="metadata" src={resolveMedia(item.video)} poster={item.image?resolveMedia(item.image):undefined}/></div>}
    <Inquiry item={item} offer={offer} preview={authorizedPreview}/>
  </div></Sec>
}


export function Catalog(){
  const [q,setQ]=useState(''),[category,setCategory]=useState('all'),[type,setType]=useState('all'),[sort,setSort]=useState('default'),[comparison,setComparison]=useState([]),[compareOpen,setCompareOpen]=useState(false),[compareError,setCompareError]=useState('');
  const {favorites}=useFavorites();
  const rows=[...list('offers',content.offers.filter(i=>active(i,true))).map(item=>({item,offer:true,key:itemKey(item,true)})),...list('trips',content.trips.filter(i=>active(i,false))).map(item=>({item,offer:false,key:itemKey(item,false)}))];
  const matching=rows.filter(({item,offer,key})=>(category==='all'||category===item.category)&&(type==='all'||type==='favorite'&&favorites.includes(key)||type==='offers'&&offer||type==='trips'&&!offer)&&(item.title+' '+item.summary+' '+categoryName(item.category)).toLowerCase().includes(q.trim().toLowerCase()));
  if(sort==='date')matching.sort((a,b)=>(a.item.startDate||'9999').localeCompare(b.item.startDate||'9999'));
  const compared=rows.filter(x=>comparison.includes(x.key));
  function select(key){setCompareError('');if(comparison.includes(key))setComparison(old=>old.filter(x=>x!==key));else if(comparison.length>=3)setCompareError('يمكن مقارنة ثلاثة برامج فقط في المرة الواحدة.');else setComparison(old=>[...old,key]);}
  return <><PageHero crumb="الرحلات والعروض" title="ابحث عن رحلتك القادمة" lead="تصفح البرامج والعروض المتاحة." image={img.kaabaArch}/>
  <Sec k="publishedcontent-5" className="sec discovery-catalog"><div className="wrap">
    <div className="catalog-controls">
      <div className="catalog-tabs">{[['all','الكل'],['trips','الرحلات'],['offers','العروض'],['favorite','♡ المفضلة']].map(([k,l])=><button key={k} className={type===k?'selected':''} onClick={()=>setType(k)}><T>{l}</T>{k==='favorite'&&' ('+favorites.length+')'}</button>)}</div>
      <div className="catalog-filters"><label className="catalog-search"><T>بحث</T><input aria-label="ابحث عن رحلة" value={q} onChange={e=>setQ(e.target.value)} placeholder="اسم الرحلة أو الوجهة"/></label>
      <label><T>الوجهة</T><select value={category} onChange={e=>setCategory(e.target.value)}><option value="all">كل الوجهات</option>{categories.map(c=><option key={c.key} value={c.key}>{c.label}</option>)}</select></label>
      <label><T>الترتيب</T><select value={sort} onChange={e=>setSort(e.target.value)}><option value="default">ترتيب الموقع</option><option value="date">موعد السفر الأقرب</option></select></label></div>
    </div>
    <div className="catalog-result"><b>{matching.length} <T>برنامج متاح</T></b><button className="btn btn-dark" onClick={()=>{setQ('');setCategory('all');setType('all');setSort('default')}}><T>إعادة ضبط الفلاتر</T></button></div>
    {compareError&&<p role="alert" className="request-error">{compareError}</p>}
    {compared.length>0&&<div className="compare-bar"><span>{compared.length} <T>برنامج للمقارنة</T></span><button className="btn btn-gold" disabled={compared.length<2} onClick={()=>setCompareOpen(!compareOpen)}>{compareOpen?'إغلاق المقارنة':'عرض المقارنة'}</button><button className="btn btn-dark" onClick={()=>{setComparison([]);setCompareOpen(false)}}><T>مسح</T></button></div>}
    {compareOpen&&compared.length>=2&&<div className="compare-table"><table><thead><tr><th><T>البيانات</T></th>{compared.map(({item,key})=><th key={key}>{item.title}</th>)}</tr></thead><tbody>
      {[['الوجهة',r=>categoryName(r.item.category)],['السعر',r=>r.item.price||'حسب البرنامج'],['المدة',r=>r.item.duration||'غير محددة'],['موعد السفر',r=>fmt(r.item.startDate)||'حسب الاتفاق'],['يشمل',r=>r.item.includes.join('، ')||'اسأل الفريق']].map(([label,fn])=><tr key={label}><th>{label}</th>{compared.map(r=><td key={r.key}>{fn(r)}</td>)}</tr>)}
      <tr><th><T>التفاصيل</T></th>{compared.map(r=><td key={r.key}><a className="btn btn-gold" href={'#/'+r.key}><T>عرض</T></a></td>)}</tr></tbody></table></div>}
    {matching.length?<div className="published-grid">{matching.map(r=><ItemCard key={r.key} {...r} comparison={comparison} onCompare={select}/>)}</div>:<div className="catalog-empty"><Icon name="compass" size={46}/><h3>{type==='favorite'?'لم تحفظ رحلات بعد':'لا توجد برامج بهذه الاختيارات حالياً'}</h3><p><T>يمكنك طلب برنامج مخصص والتواصل مع الفريق.</T></p><a className="btn btn-gold" href="#/request"><T>اطلب برنامجك</T></a></div>}
  <Add to="trips" label="رحلة"/><Add to="offers" label="عرض"/>
  </div></Sec></>;
}
