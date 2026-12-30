import {CustomerReviews} from './Experience';
import ClientReviews from '../ClientReviews';
import { T, R, Pic, Sec, Add, list, at, pathOf, useMedia } from '../editable';
import React,{useState} from 'react';
import {content,resolveMedia,authorizedPreview} from '../content';
import {PageHero,Icon,waLink} from '../ui';
import {img} from '../data';
import './discovery.css';
const configurations={
 hotels:{name:'الفنادق',image:img.roomView,key:'hotels',icon:'hotel'},
 transport:{name:'النقل والانتقالات',image:img.trainHaramain,key:'transportOptions',icon:'bus'},
 blog:{name:'دليل السفر والمقالات',image:img.passport,key:'articles',icon:'id'},
 reviews:{name:'آراء العملاء',image:img.madinahSunset,key:'reviews',icon:'star'}
};
const addLabel={hotels:'فندق',transport:'وسيلة نقل',blog:'مقال',reviews:'رأي عميل'};
const rows=kind=>list(configurations[kind].key,content[configurations[kind].key].filter(x=>x.enabled));
export function Editorial({kind}){
 const c=configurations[kind],[q,setQ]=useState('');
 const matches=rows(kind).filter(x=>(x.title+' '+x.summary+' '+(x.location||'')).toLowerCase().includes(q.trim().toLowerCase()));
 return <><PageHero crumb={c.name} title={c.name} lead="" image={c.image}/>{kind==='reviews'&&<><ClientReviews k="reviews-page" limit={9}/><CustomerReviews standalone/></>}<Sec k="editorial-1" className="sec"><div className="wrap">
 <div className="discovery-heading"><h2><T>{c.name}</T></h2><label className="catalog-search"><T>بحث</T><input placeholder="ابحث بالاسم أو الوصف" value={q} onChange={e=>setQ(e.target.value)}/></label></div>
 {matches.length?<div className="madinah-grid editorial-grid">{matches.map(x=><article key={x.id} {...at(x)}>
 {x.image?<Pic loading="lazy" src={x.image} p={pathOf(x,'image')} alt={x.title}/>:<div className="madinah-no-img"><Icon name={c.icon} size={36}/></div>}
 <div><h3><R o={x} f="title"/></h3>{x.rating>0&&<p className="editorial-rating" aria-label={'التقييم '+x.rating+' من خمسة'}>{'★'.repeat(x.rating)}{'☆'.repeat(5-x.rating)}</p>}
 {x.location&&<p><Icon name="pin" size={15}/> <R o={x} f="location"/></p>}{x.capacity&&<p><T>السعة:</T> <R o={x} f="capacity"/></p>}{x.price&&<b><R o={x} f="price"/></b>}
 {x.author&&<small><R o={x} f="author"/></small>}<p className="editorial-summary">{kind==='blog'?x.summary.slice(0,180)+(x.summary.length>180?'…':''):<R o={x} f="summary"/>}</p>
 {kind==='blog'?<a href={'#/article/'+x.id}><T>اقرأ المقال ←</T></a>:kind==='reviews'?null:<a href={waLink('السلام عليكم، أرغب في الاستفسار عن '+x.title)} target="_blank" rel="noreferrer"><T>استفسر الآن ←</T></a>}
 </div></article>)}</div>:<div className="catalog-empty"><Icon name={c.icon} size={40}/><h3>{q?'لا توجد نتائج للبحث':<T>لا يوجد محتوى منشور بعد</T>}</h3><a href="#/contact" className="btn btn-gold"><T>تواصل معنا</T></a></div>}
 <Add to={c.key} label={addLabel[kind]}/>
 </div></Sec></>;
}
export function Article({id}){
 const x=list('articles',content.articles.filter(x=>x.enabled)).find(x=>x.id===id);
 if(!x)return <Sec k="editorial-2" noadd className="sec wrap"><h1><T>المقال غير متاح</T></h1><a className="btn btn-dark" href="#/blog"><T>العودة للمقالات</T></a></Sec>;
 return <Sec k="editorial-3" noadd className="sec wrap editorial-article"><a href="#/blog"><T>← دليل السفر والمقالات</T></a><h1><R o={x} f="title"/></h1>{x.author&&<p><R o={x} f="author"/></p>}{x.image&&<Pic src={x.image} p={pathOf(x,'image')} alt={x.title}/>}<p className="editorial-body"><R o={x} f="summary"/></p>{x.video&&<video className="published-video" controls playsInline preload="metadata" src={resolveMedia(x.video)}/>}</Sec>;
}
export function EditorialLinks(){return <Sec k="editorial-4" className="sec"><div className="wrap"><div className="discovery-heading"><h2><T>خطط لرحلتك مع الدهمة</T></h2></div><div className="editorial-links">{Object.entries(configurations).map(([k,c])=><a key={k} href={'#/'+k}><Icon name={c.icon} size={26}/><b><T>{c.name}</T></b><span>←</span></a>)}</div></div></Sec>}
