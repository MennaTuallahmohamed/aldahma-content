import {SacredHero,TripCare,TripMemories} from './Experience';
import { T, E, R, Pic, Sec, Add, list, at, pathOf } from '../editable';
import React from 'react';
import {content,authorizedPreview} from '../content';
import {img} from '../data';
import {PageHero,Icon,waLink} from '../ui';
import {PublishedSections} from './PublishedContent';
import Inquiry from './Inquiry';
import {Ziyarat} from './Ziyarat';
import './discovery.css';
import {routeAvailable,features} from '../features';
export const isPreview=()=>authorizedPreview;
const navs=[['العمرة','/umrah',img.kaabaNight],['الحج','/hajj',img.arafatDusk],['المدينة المنورة','/madinah',img.madinahDome],['السياحة','/tourism',img.sea]];
export function DestinationsStrip(){
  return <Sec k="discovery-1" className="sec discovery-dest"><div className="wrap"><div className="discovery-heading"><div><h2><T>إلى أين تتمنى أن تسافر؟</T></h2><p><T>اختر وجهتك واكتشف البرامج المناسبة لك.</T></p></div>{features.tripsCatalog&&<a className="btn btn-dark" href="#/trips"><T>كل الرحلات والعروض ←</T></a>}</div><div className="discovery-dest-grid">{navs.map(([name,path,src])=><a key={path} href={'#'+path}><Pic loading="lazy" src={src} alt={name}/><span><b><T>{name}</T></b><i>←</i></span></a>)}</div></div></Sec>;
}
export function Madinah(){
  return <><SacredHero kind="madinah"/><TripCare kind="madinah"/><Ziyarat k="discovery-ziyarat" only="madinah" title="المدينة كما عاشتها مجموعاتنا" lead="الروضة الشريفة، ومسجد قباء، وجبل أحد، ومزارع التمور. شاهد كل مزار بفيديو وصور من رحلاتنا، ثم اختر ما تريده في برنامجك."/><TripMemories kind="madinah"/>
    <PublishedSections filter={['madinah']}/>
    <Sec k="discovery-2" className="sec"><div className="wrap"><div className="discovery-heading"><div><h2><T>مزارات المدينة المنورة</T></h2><p><T>اختر الأماكن التي ترغب في زيارتها ضمن برنامجك.</T></p></div><a className="btn btn-gold" href="#/request"><T>اطلب برنامج زيارة</T></a></div>
      <div className="madinah-grid">{list('madinah',content.madinah.filter(x=>x.enabled)).map(x=><article key={x.id} {...at(x)}>{x.image?<Pic src={x.image} p={pathOf(x,'image')} alt={x.title} loading="lazy"/>:<div className="madinah-no-img"><Icon name="pin" size={34}/></div>}<div><h3><R o={x} f="title"/></h3><p><R o={x} f="summary"/></p><a target="_blank" rel="noreferrer" href={'https://www.google.com/maps/search/?api=1&query='+encodeURIComponent(x.title+' المدينة المنورة السعودية')}><T>الموقع على الخريطة ↗</T></a></div></article>)}</div><Add to="madinah" label="مزار"/>
    </div></Sec>
    <Sec k="discovery-3" className="sec sand"><div className="wrap"><Inquiry preview={isPreview()}/></div></Sec>
  </>;
}
export function RequestPage(){return <Sec k="discovery-4" className="sec"><div className="wrap"><Inquiry preview={isPreview()}/></div></Sec>}
export function Announcement(){const a=content.announcement;if(!a?.enabled||!a.text.trim())return null;return <div className="discovery-announcement"><Icon name="star" size={17}/><span><E p="announcement.text">{a.text}</E></span>{a.cta&&routeAvailable(a.link)&&<a href={'#'+a.link}><E p="announcement.cta">{a.cta}</E> ←</a>}</div>}
