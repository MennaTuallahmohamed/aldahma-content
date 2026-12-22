import React, {useEffect, useRef, useState} from 'react';
import {editing} from '../content';
import {T,R,Pic,Sec,Add,rowsOf,at,pathOf,useMedia} from '../editable';
import {Icon,waLink} from '../ui';
import {img} from '../data';
import {real} from '../real-media';
import {pauseOthers} from './Experience';

/* المزارات: صور وفيديوهات حقيقية من رحلات الدهمة */
const places = [
  {city:'makkah', t:'الطواف بالبيت', d:'تطوف مع مجموعتك والمرشد بجوارك يذكّرك بالأدعية ويحفظ مكانكم في الزحام، ثم تسعون معًا بين الصفا والمروة.', tip:'نختار لك وقتًا أخف زحامًا للطواف.', img:real('p4-12.jpg'), video:real('whatsapp-1.mp4'), poster:real('whatsapp-1.jpg'), gallery:[real('p4-12.jpg'),real('p1-01.jpg'),real('p4-06.jpg')]},
  {city:'makkah', t:'المسجد الحرام من فوق', d:'إطلالة على ساحات الحرم وصفوف المصلين، ووقت حر للصلاة في الحرم بين المناسك بحسب قرب فندقك.', tip:'نوضح لك المسافة من الفندق إلى الحرم قبل الحجز.', img:real('p2-01.jpg'), video:real('makkah-nov.mp4'), poster:real('makkah-nov.jpg'), gallery:[real('p2-01.jpg'),real('p1-03.jpg'),real('p2-03.jpg')]},
  {city:'makkah', t:'عرفات وجبل الرحمة', d:'جولة في المشاعر المقدسة: عرفات ومسجد نمرة ومنى ومزدلفة، مع شرح لمكان كل منسك في أيام الحج.', tip:'تُرتّب ضمن برنامج المزارات حسب الموسم.', img:img.arafatRock, gallery:[img.arafatRock,img.namira,img.arafatDusk]},
  {city:'makkah', t:'قطار الحرمين إلى المدينة', d:'تنتقل من مكة إلى المدينة بالقطار السريع مع المجموعة، والمشرف يتابع التذاكر والحقائب حتى تصل الفندق.', tip:'أو سيارة خاصة بموعد ترتبه معنا.', img:img.trainStation, video:real('umrah-03.mp4'), poster:real('umrah-03.jpg'), gallery:[img.trainStation,img.trainInside]},
  {city:'madinah', t:'الروضة الشريفة', d:'ما بين بيت النبي ﷺ ومنبره. نصطحب المعتمرين إليها بعد حجز التصريح عبر القنوات الرسمية، ونرتب الموعد مع المجموعة.', tip:'الدخول بتصريح مسبق، ونساعدك في حجزه.', img:img.madinahSign, video:real('umrah-dec.mp4'), poster:real('umrah-dec.jpg'), gallery:[img.madinahSign,real('p2-02.jpg'),img.madinahDome]},
  {city:'madinah', t:'مسجد قباء', d:'أول مسجد بُني في الإسلام. نزوره مع المجموعة صباحًا، ومن تطهّر في بيته ثم صلى فيه كان له أجر عمرة.', tip:'توضّأ في الفندق قبل الخروج.', img:real('p4-13.jpg'), gallery:[real('p4-13.jpg'),real('p4-10.jpg'),real('p4-03.jpg'),real('p4-07.jpg')]},
  {city:'madinah', t:'جبل أحد وشهداؤه', d:'موضع غزوة أحد ومقبرة الشهداء وجبل الرماة. يقف المرشد مع المجموعة ويحكي ما جرى في هذا المكان.', tip:'زيارة قصيرة للاعتبار والدعاء والسلام على الشهداء.', img:real('p4-04.jpg'), video:real('uhud.mp4'), poster:real('uhud.jpg'), gallery:[real('p4-04.jpg'),real('p4-05.jpg'),real('p4-01.jpg')]},
  {city:'madinah', t:'مزارع وأسواق التمور', d:'تمر المدينة بأصنافه: العجوة والصفاوي والعنبرة. نمر على المزارع والأسواق لتتذوق وتختار هدايا العودة.', tip:'ضمن برنامج المزارات المتفق عليه.', img:real('p4-11.jpg'), pos:'85% 70%', gallery:[real('p4-11.jpg'),real('p4-09.jpg')]},
];
const cities = [['makkah','مكة المكرمة'],['madinah','المدينة المنورة']];
const reduced=()=>matchMedia('(prefers-reduced-motion: reduce)').matches;

function Stage({p}){
  const video=useMedia(p.video,{p:pathOf(p,'video'),kind:'video'}), poster=useMedia(p.poster,{p:pathOf(p,'poster')});
  const gallery=(p.gallery||[]).filter(Boolean);
  const hasVideo=!!video.src&&!(video.hidden&&!editing);
  const [shot,setShot]=useState(hasVideo?-1:0);
  const [sound,setSound]=useState(false);
  const ref=useRef(null);
  const box=useRef(null);
  useEffect(()=>{
    const v=ref.current, el=box.current; if(!v||!el||shot!==-1)return;
    if(reduced()||editing){v.preload='metadata';return}
    const io=new IntersectionObserver(([e])=>{if(e.isIntersecting)v.play().catch(()=>{});else v.pause()},{threshold:.35});
    io.observe(el); return ()=>io.disconnect();
  },[shot]);
  const toggleSound=()=>{const v=ref.current;if(!v)return;const next=!sound;v.muted=!next;setSound(next);if(next){pauseOthers(v);v.play().catch(()=>{})}};
  return <div className="zy-stage" ref={box}>
    <div className="zy-media">
      {shot===-1&&hasVideo?
        <video ref={ref} src={video.src} poster={poster.src} muted={!sound} loop playsInline preload="none" {...video.attrs}/>:
        <Pic key={shot} className="zy-photo" src={gallery[shot]||p.img} p={gallery[shot]?pathOf(p,'gallery.'+shot):pathOf(p,'img')} alt={p.t} style={{objectPosition:p.pos||'center'}}/>}
      <div className="zy-shade"/>
      <div className="zy-cap"><small><T>{p.city==='madinah'?'المدينة المنورة':'مكة المكرمة'}</T></small><h3><R o={p} f="t"/></h3></div>
      {shot===-1&&hasVideo&&<button type="button" className="zy-sound" onClick={toggleSound} aria-pressed={sound}><Icon name={sound?'pause':'play'} size={16} fill/><T>{sound?'كتم الصوت':'شاهد بالصوت'}</T></button>}
    </div>
    {(gallery.length>0||hasVideo)&&<div className="zy-shots" aria-label="صور المكان">
      {hasVideo&&<button type="button" className={shot===-1?'on':''} onClick={()=>setShot(-1)} aria-label="الفيديو"><img src={poster.src} alt=""/><i><Icon name="play" fill size={13}/></i></button>}
      {gallery.map((g,k)=><button type="button" key={k} className={shot===k?'on':''} onClick={()=>setShot(k)} aria-label={'صورة '+(k+1)}><Pic src={g} p={pathOf(p,'gallery.'+k)} alt="" loading="lazy"/></button>)}
    </div>}
  </div>;
}

export function Ziyarat({k='ziyarat', only=null, title='مزارات نرافقك إليها', lead='اختر المكان لتراه كما رأته مجموعاتنا: فيديو وصور حقيقية من رحلات الدهمة، ومرشد يشرح لك قصة كل موضع.'}){
  const all=rowsOf('ziyarat',places);
  const [city,setCity]=useState(only||'makkah');
  const rows=all.filter(x=>x.city===city);
  const [i,setI]=useState(0);
  const p=rows[Math.min(i,rows.length-1)];
  const pickCity=c=>{setCity(c);setI(0)};
  return <Sec k={k} className="sec zy">
    <div className="wrap">
      <div className="zy-head">
        <div><h2><T>{title}</T></h2><p><T>{lead}</T></p></div>
        {!only&&<div className="zy-cities" role="tablist" aria-label="المدينة">{cities.map(([c,n])=><button key={c} role="tab" aria-selected={city===c} className={city===c?'on':''} onClick={()=>pickCity(c)}><Icon name={c==='makkah'?'kaaba':'moon'} size={18}/><T>{n}</T></button>)}</div>}
      </div>
      {p&&<div className="zy-grid">
        <Stage key={p.id} p={p}/>
        <div className="zy-side">
          <ul className="zy-list" role="tablist" aria-label="المزارات">
            {rows.map((x,k)=><li key={x.id} {...at(x)}><button role="tab" aria-selected={x===p} className={x===p?'on':''} onClick={()=>setI(k)}>
              <span className="zy-ic"><Icon name={x.video?'play':'pin'} size={16} fill={!!x.video}/></span><b><R o={x} f="t"/></b>{x.video&&<em><T>فيديو</T></em>}
            </button></li>)}
          </ul>
          <div className="zy-detail" key={p.id} {...at(p)}>
            <p><R o={p} f="d"/></p>
            <p className="zy-tip"><Icon name="compass" size={18}/><R o={p} f="tip"/></p>
            <a className="btn btn-gold" href={waLink('السلام عليكم، أرغب في برنامج يشمل زيارة '+p.t+'.')} target="_blank" rel="noreferrer"><Icon name="whatsapp" size={18}/><T>أريد برنامجًا يشمل هذه الزيارة</T></a>
          </div>
        </div>
      </div>}
      <Add to="lists.ziyarat" label="مزار"/>
      <small className="note c"><T>المزارات تُرتّب ضمن البرنامج المتفق عليه، وتتغير تنظيمات الدخول والتصاريح فنؤكدها لك قبل السفر.</T></small>
    </div>
  </Sec>;
}
