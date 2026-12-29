import React, {useEffect, useRef, useState} from 'react';
import {createPortal} from 'react-dom';
import {content, editing, resolveMedia} from '../content';
import {T,E,R,Pic,Sec,Add,list,at,pathOf,useMedia} from '../editable';
import {Icon,waLink,useInView} from '../ui';
import {img} from '../data';
import {real} from '../real-media';
import './experience.css';
import './wow.css';
import {HeroFilm,calm} from './Wow';
import {testimonials} from '../testimonials';
import {features} from '../features';

const sacred = {
  umrah: {crumb:'العمرة', quote:'وَأَتِمُّوا الْحَجَّ وَالْعُمْرَةَ لِلَّهِ', reference:'البقرة · ١٩٦', reciter:'الشيخ ياسر الدوسري', image:real('p1-03.jpg'), old:img.kaabaArch},
  hajj: {crumb:'الحج', quote:'وَأَذِّنْ فِي النَّاسِ بِالْحَجِّ يَأْتُوكَ رِجَالًا', reference:'الحج · ٢٧', reciter:'الشيخ بدر التركي', image:real('p2-03.jpg'), old:img.arafatDusk},
  madinah: {crumb:'المدينة المنورة',quote:'إِنَّ اللَّهَ وَمَلَائِكَتَهُ يُصَلُّونَ عَلَى النَّبِيِّ',reference:'الأحزاب · ٥٦', reciter:'الشيخ ماهر المعيقلي',image:real('p2-02.jpg'),old:img.madinahSunset}
};
const care={
 umrah:{title:'مشرف معك، خطوة بخطوة', intro:'من الاستعداد للسفر حتى عودتك، نرافقك في تفاصيل الرحلة لتتفرغ للعبادة.', items:[
  ['مكة المكرمة','الإرشاد في الإحرام والطواف والسعي، ومتابعة المجموعة خلال المناسك.'],
  ['الجعرانة وعمرة أخرى','زيارة مسجد الجعرانة والإحرام لعمرة أخرى والعودة إلى المسجد الحرام، وفق البرنامج والتصاريح المتاحة.'],
  ['المدينة المنورة','زيارة المسجد النبوي ومسجد قباء وجبل أحد ومزارع التمور ضمن برنامج المزارات.']
 ],photo:real('p4-06.jpg')},
 hajj:{title:'رفقة تطمئنك طوال رحلة الحج',intro:'مشرف ديني وإداري مع المجموعة يوضح الخطوات ويُنسق التنقلات والإقامة وفق البرنامج المعتمد.',items:[
  ['قبل السفر','شرح الاستعداد للمناسك وما يلزم حمله وتجهيزه.'],
  ['معك في المشاعر','متابعة المجموعة وتوضيح خطوات المناسك والتنسيق حسب التعليمات والتصاريح.'],
  ['حتى العودة','متابعة التنقلات ومواعيد المجموعة حتى نهاية البرنامج.']
 ],photo:real('p2-03.jpg')},
 madinah:{title:'مزارات المدينة مع مشرف الرحلة',intro:'زيارات منظمة ووقت للعبادة والسكينة، مع مرشد يرافق المجموعة ويشرح الأماكن حسب البرنامج.',items:[
  ['مسجد قباء','زيارة المسجد والصلاة فيه حسب برنامج الرحلة.'],
  ['جبل أحد','زيارة جبل أحد والتعرف على تاريخ المكان.'],
  ['مزارع التمور','التعرف على تمور المدينة وزيارة المزارع ضمن البرنامج المتفق عليه.'],
  ['الروضة الشريفة','نرتب موعد الزيارة مع المجموعة بعد حجز التصريح عبر القنوات الرسمية.']
 ],photo:real('p4-13.jpg')}
};
export function pauseOthers(current){document.querySelectorAll('audio,video').forEach(el=>{if(el!==current&&!el.paused&&!el.muted)el.pause()})}
const reduced=()=>typeof matchMedia!=='undefined'&&matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ---------- التلاوة: تبدأ تلقائيًا، ويقدر الزائر يوقفها أو يقفلها ---------- */
const RECITE_OFF='dahma_recite_off';
const fmt=s=>!isFinite(s)?'0:00':Math.floor(s/60)+':'+String(Math.floor(s%60)).padStart(2,'0');
function useRecitation(audio){
 const [state,setState]=useState('idle'); // idle | waiting | playing | paused | closed
 const [time,setTime]=useState({at:0,len:0});
 useEffect(()=>{
  const a=audio.current; if(!a||editing)return;
  let off=false; try{off=sessionStorage.getItem(RECITE_OFF)==='1'}catch{}
  if(off){setState('closed');return}
  let gone=false;
  const events=['pointerdown','keydown','touchstart'];
  const unhook=()=>events.forEach(n=>removeEventListener(n,onGesture,true));
  function onGesture(e){unhook();if(gone||e.target.closest?.('.recite-ui'))return;a.play().catch(()=>{})}
  // المتصفحات تمنع الصوت قبل أول تفاعل: نجرب فورًا، ولو اتمنع نبدأ مع أول لمسة أو ضغطة
  a.play().catch(()=>{if(gone)return;setState(s=>s==='idle'?'waiting':s);events.forEach(n=>addEventListener(n,onGesture,{capture:true,passive:true}))});
  return ()=>{gone=true;unhook();a.pause()};
 },[]);
 const on={
  onPlay:e=>{pauseOthers(e.currentTarget);setState('playing')},
  onPause:()=>setState(s=>s==='closed'?s:'paused'),
  onEnded:()=>setState('paused'),
  onTimeUpdate:e=>setTime({at:e.currentTarget.currentTime,len:e.currentTarget.duration}),
  onLoadedMetadata:e=>{const len=e.currentTarget.duration;setTime(t=>({...t,len}))}
 };
 const toggle=()=>{const a=audio.current;if(!a)return;if(a.paused){a.play().catch(()=>{})}else a.pause()};
 const close=()=>{audio.current?.pause();setState('closed');try{sessionStorage.setItem(RECITE_OFF,'1')}catch{}};
 const seek=v=>{const a=audio.current;if(a&&isFinite(a.duration))a.currentTime=v};
 return {state,time,on,toggle,close,seek};
}
function Bars({on}){return <span className={'recite-bars'+(on?' on':'')} aria-hidden="true"><i/><i/><i/><i/><i/></span>}

export function SacredHero({kind}){
 const cfg=sacred[kind], base='pageHeroes.'+cfg.crumb+'.', hero=content.pageHeroes[cfg.crumb];
 const chosen=hero.image===cfg.old&&!content.assetOverrides[cfg.old]?cfg.image:hero.image;
 const audio=useRef(null), mark=useRef(null);
 const r=useRecitation(audio);
 const [away,setAway]=useState(false);
 useEffect(()=>{const el=mark.current;if(!el||!('IntersectionObserver' in window))return;const io=new IntersectionObserver(([e])=>setAway(!e.isIntersecting));io.observe(el);return()=>io.disconnect()},[]);
 const playing=r.state==='playing';
 const status=r.state==='waiting'?'تبدأ التلاوة مع أول لمسة للصفحة':r.state==='closed'?'التلاوة متوقفة، اضغط للاستماع':playing?'تُتلى الآن':'متوقفة مؤقتًا';
 const showPill=away&&(r.state==='playing'||r.state==='paused');
 return <Sec k="hero" fixed className={'sacred-hero sacred-'+kind}>
  <Pic className="sacred-bg" src={chosen} p={base+'image'} alt="" loading="eager" fetchPriority="high"/>
  <HeroFilm kind={kind} p={base+'video'}/>
  <div className="sacred-shade"/>
  <div className="wrap sacred-in">
   <p className="sacred-crumb"><a href="#/"><T>الرئيسية</T></a> / <T>{cfg.crumb}</T></p>
   <div className={'sacred-quote'+(playing?' is-reciting':'')}><span className="sacred-mark" aria-hidden="true">✦</span><p className="ink"><T s={'verse-'+kind}>{cfg.quote}</T></p><small>{cfg.reference}</small></div>
   <div className="sacred-main"><div><h1><E p={base+'title'}>{hero.title}</E></h1><p><E p={base+'lead'}>{hero.lead}</E></p>
   <a className="btn btn-gold lg" href={waLink(kind==='madinah'?'السلام عليكم، أرغب في برنامج عمرة يشمل زيارة المدينة المنورة.':'السلام عليكم، أرغب في الاستفسار عن '+cfg.crumb)} target="_blank" rel="noreferrer"><Icon name="whatsapp"/><E p={base+'cta'}>{hero.cta}</E></a></div>
   <div className={'sacred-listen recite-ui'+(playing?' playing':'')} ref={mark}>
    <div className="recite-top">
     <button type="button" className="recite-play" onClick={r.toggle} aria-label={playing?'إيقاف التلاوة مؤقتًا':'تشغيل التلاوة'}><Icon name={playing?'pause':'play'} size={22} fill/></button>
     <div className="recite-meta"><b><T>تلاوة مباركة</T></b><small>{cfg.reciter}</small></div>
     <Bars on={playing}/>
    </div>
    <div className="recite-line">
     <input type="range" min="0" max={r.time.len||0} step="0.1" value={r.time.at} onChange={e=>r.seek(+e.target.value)} aria-label="موضع التلاوة" style={{'--p':(r.time.len?r.time.at/r.time.len*100:0)+'%'}}/>
     <span dir="ltr">{fmt(r.time.at)} / {fmt(r.time.len)}</span>
    </div>
    <div className="recite-foot"><small className="recite-status"><T>{status}</T></small>{r.state!=='closed'&&<button type="button" className="recite-x" onClick={r.close}><Icon name="close" size={15}/><T>إيقاف التشغيل التلقائي</T></button>}</div>
    <audio ref={audio} src={real(kind+'-recitation.mp3')} preload="auto" {...r.on} aria-label={'تلاوة '+cfg.crumb}/>
   </div></div>
  </div>
  {showPill&&createPortal(<div className="recite-pill recite-ui" role="region" aria-label="التلاوة">
   <button type="button" onClick={r.toggle} aria-label={playing?'إيقاف التلاوة مؤقتًا':'تشغيل التلاوة'}><Icon name={playing?'pause':'play'} size={18} fill/></button>
   <Bars on={playing}/><span><T s={'verse-'+kind}>{cfg.quote}</T></span>
   <button type="button" className="x" onClick={r.close} aria-label="إغلاق التلاوة"><Icon name="close" size={16}/></button>
  </div>,document.body)}
 </Sec>
}
export function TripCare({kind}){
 const cfg=care[kind];
 return <Sec k={'care-'+kind} className="sec experience-care"><div className="wrap care-grid">
  <div className="care-picture"><Pic src={cfg.photo} alt="" loading="lazy"/><div><Icon name="users" size={25}/><T>معك في كل خطوة</T></div></div>
  <div><h2><T>{cfg.title}</T></h2><p className="care-intro"><T>{cfg.intro}</T></p><div className="care-rows">{cfg.items.map(([title,body],i)=><article key={title}><span className="care-dot">{i+1}</span><div><h3><T>{title}</T></h3><p><T>{body}</T></p></div></article>)}</div></div>
 </div></Sec>
}

/* ---------- من رحلاتنا: شاشة عرض كبيرة وقائمة تشغيل ---------- */
/* ضوء محيط: ألوان الفيديو نفسه تنعكس حول الشاشة */
function Glow({video}){
 const c=useRef(null);
 useEffect(()=>{
  const cv=c.current;if(!cv||calm())return;
  const g=cv.getContext('2d');let id=0,last=0;
  const draw=t=>{id=requestAnimationFrame(draw);const v=video.current;if(!v||v.paused||v.readyState<2||t-last<120)return;last=t;try{g.drawImage(v,0,0,cv.width,cv.height);cv.classList.add('on')}catch{}};
  id=requestAnimationFrame(draw);return()=>cancelAnimationFrame(id);
 },[]);
 return <canvas ref={c} width="64" height="36" className="cinema-glow live" aria-hidden="true"/>
}
function Screen({v,playing,onPlay}){
 const media=useMedia(v.src,{p:pathOf(v,'src'),kind:'video'}), poster=useMedia(v.poster,{p:pathOf(v,'poster')});
 const ref=useRef(null);
 useEffect(()=>{if(!playing)ref.current?.pause()},[playing]);
 return <div className="cinema-stage">
  {poster.src&&<img className="cinema-glow" src={poster.src} alt="" aria-hidden="true"/>}
  {playing&&<Glow video={ref}/>}
  <div className="cinema-screen" {...at(v)}>
  {playing?<video ref={ref} controls playsInline autoPlay preload="auto" src={media.src} poster={poster.src} {...media.attrs} onPlay={e=>pauseOthers(e.currentTarget)}/>:
  <button className="cinema-poster" onClick={onPlay} aria-label={'تشغيل '+v.title}>
   {poster.src&&<img src={poster.src} alt="" {...poster.attrs}/>}
   <span className="cinema-play"><Icon name="play" fill size={30}/></span>
   <span className="cinema-cap"><small><T>من رحلات الدهمة</T></small><b><R o={v} f="title"/></b></span>
  </button>}
  </div>
 </div>
}
function Thumb({v,on,onPick}){
 const poster=useMedia(v.poster,{p:pathOf(v,'poster')});
 return <li {...at(v)}><button className={on?'on':''} aria-current={on?'true':undefined} onClick={onPick}>
  <span className="cinema-thumb">{poster.src&&<img src={poster.src} alt="" loading="lazy"/>}<i><Icon name="play" fill size={14}/></i></span>
  <span className="cinema-t"><R o={v} f="title"/></span>
 </button></li>
}
export function TripMemories({kind=null}){
 const ids={umrah:['umrah-02','umrah-03','makkah-nov','umrah-dec','whatsapp-1'],madinah:['umrah-dec','uhud','umrah-02'],hajj:['september','umrah-03']};
 const rows=list('films',content.films.filter(v=>!kind||ids[kind].some(k=>v.id==='real-film-'+k)));
 const [cur,setCur]=useState(0);
 const [playing,setPlaying]=useState(false);
 if(!rows.length&&!editing)return null;
 const i=Math.min(cur,Math.max(0,rows.length-1)), v=rows[i];
 const pick=k=>{setCur(k);setPlaying(true)};
 return <Sec k={'memories-'+(kind||'home')} className="sec experience-memories cinema-sec"><div className="wrap">
  <div className="experience-head"><div><h2><T>من رحلاتنا، بالصوت والصورة</T></h2><p><T>لا نصف لك الرحلة، نريك إياها. لقطات صوّرتها مجموعاتنا في مكة والمدينة.</T></p></div>{kind?<a href="#/memories" className="btn btn-ghost"><T>كل الرحلات المصورة</T></a>:features.tripsCatalog?<a href="#/trips" className="btn btn-gold"><T>اكتشف البرامج والعروض</T></a>:<a href="#/umrah" className="btn btn-gold"><T>اكتشف برامج العمرة</T></a>}</div>
  {v&&<div className={'cinema'+(rows.length<2?' solo':'')}>
   <Screen key={v.id} v={v} playing={playing} onPlay={()=>setPlaying(true)}/>
   {rows.length>1&&<ol className="cinema-list" aria-label="قائمة الفيديوهات">{rows.map((x,k)=><Thumb key={x.id} v={x} on={k===i} onPick={()=>pick(k)}/>)}</ol>}
  </div>}
  {!kind&&<Add to="films" label="فيديو رحلة"/>}
 </div></Sec>
}

/* ---------- آراء العملاء: مسرح الشهادات ---------- */
const norm=s=>s.replace(/[\u064B-\u0652\u0640]/g,'').replace(/[أإآ]/g,'ا').replace(/ة/g,'ه').replace(/ى/g,'ي');
// النمط مكتوب بحروف موحّدة، وهنا نخليه يطابق النص الأصلي بكل أشكال الهمزة والتاء المربوطة والياء
const loose=p=>p.replace(/ا/g,'[اأإآ]').replace(/ه/g,'[هة]').replace(/ي/g,'[يى]');
const themes=[
 {id:'respect',label:'شركة محترمة',p:'محترم'},
 {id:'thanks',label:'جزاكم الله خيرًا',p:'جزاكم الله|جزاهم الله|جزاك الله'},
 {id:'care',label:'المشرفين',p:'مشرف'},
 {id:'order',label:'التنظيم والإدارة',p:'تنظيم|ترتيب|اداره|اشراف'},
 {id:'truth',label:'الصدق',p:'صدق|مصداقيه|امانه'},
 {id:'life',label:'رحلة العمر',p:'رحله العمر|اجمل رحله|احلي رحله'},
 {id:'again',label:'نطلع معاكم تاني',p:'تاني|مره كمان|الموسم الجاي|العام القادم|العوده|اطلع الحج|نتشرف'},
].map(t=>({...t,re:new RegExp(t.p)}));
const anyTheme=new RegExp('('+themes.map(t=>loose(t.p)).join('|')+')','g');
const themeOf=w=>themes.find(t=>t.re.test(norm(w)));
const has=(x,t)=>!!t&&t.re.test(norm(x.text));
function Marked({text,active}){
 return text.split(anyTheme).map((part,k)=>k%2?<mark key={k} className={active&&themeOf(part)===active?'on':''}>{part}</mark>:part);
}
const hues=['#EE9421','#d9a24a','#c4702a','#e0b25e','#b8853a'];
function Avatar({name,big}){
 const words=name.split(/\s+/).filter(w=>!/^(الحاج|د\.|ام|أم)$/.test(w));
 let w=words[0]||name; if(/^ال/.test(w)&&w.length>3)w=w.slice(2);
 const h=[...name].reduce((a,c)=>a+c.charCodeAt(0),0);
 return <span className={'rv-av'+(big?' big':'')} style={{'--h':hues[h%hues.length]}} aria-hidden="true">{w.charAt(0).toUpperCase()}</span>
}
const SPOT_MS=8000;
function Spotlight({items,cur,go,openArt,still,active}){
 const [hold,setHold]=useState(false);
 const t=items[cur];
 useEffect(()=>{if(still||hold)return;const id=setTimeout(()=>go(1),SPOT_MS);return()=>clearTimeout(id)},[cur,hold,still]);
 return <div className="rv-spot" onMouseEnter={()=>setHold(true)} onMouseLeave={()=>setHold(false)} onFocusCapture={()=>setHold(true)} onBlurCapture={()=>setHold(false)}>
  <i className="rv-ghost g1" aria-hidden="true"/><i className="rv-ghost g2" aria-hidden="true"/>
  <figure className="rv-hero-card" key={cur} aria-live="polite">
   <span className="rv-bigq" aria-hidden="true">”</span>
   <blockquote dir="auto"><Marked text={t.text} active={active}/></blockquote>
   <figcaption>
    <Avatar name={t.name} big/>
    <div><b dir="auto">{t.name}</b><small><Icon name="sparkle" size={13} fill/><T>شهادة صادقة</T></small></div>
    {t.artIndex>=0&&<button type="button" className="rv-proof" onClick={()=>openArt(t.artIndex)}><Icon name="image" size={16}/><T>شاهد التعليق الأصلي</T></button>}
   </figcaption>
  </figure>
  <div className="rv-nav">
   <button type="button" onClick={()=>go(-1)} aria-label="الشهادة السابقة"><Icon name="arrow" size={18} className="flip"/></button>
   <span className="rv-timer" aria-hidden="true"><i key={cur} className={still?'':'run'} style={{animationDuration:SPOT_MS+'ms',animationPlayState:hold?'paused':'running'}}/></span>
   <span className="rv-count" dir="ltr">{cur+1} / {items.length}</span>
   <button type="button" onClick={()=>go(1)} aria-label="الشهادة التالية"><Icon name="arrow" size={18}/></button>
  </div>
 </div>
}
function Column({rows,speed,dir,pick,active,still}){
 const card=(x,copy)=><button type="button" key={x.k+copy} className={'rv-mini'+(active?has(x,active)?' hit':' dim':'')} onClick={()=>pick(x.k)} tabIndex={copy?-1:undefined} aria-hidden={copy?'true':undefined}>
  <span className="rv-mini-q" aria-hidden="true">”</span>
  <p dir="auto"><Marked text={x.text} active={active}/></p>
  <span className="rv-mini-by"><Avatar name={x.name}/><b dir="auto">{x.name}</b></span>
 </button>;
 return <div className={'rv-col '+dir+(still?' still':'')} style={{'--d':speed+'s'}}><div className="rv-col-track">{rows.map(x=>card(x,''))}{!still&&rows.map(x=>card(x,'-b'))}</div></div>
}
function useCols(){
 const get=()=>typeof innerWidth==='undefined'?2:innerWidth<720?1:2;
 const [n,setN]=useState(get);
 useEffect(()=>{const f=()=>setN(get());addEventListener('resize',f);return()=>removeEventListener('resize',f)},[]);
 return n;
}
function Wall({items,open,dir}){
 const row=(copy)=>items.map(({x,k})=><button key={x.id+copy} {...(copy?{}:at(x))} tabIndex={copy?-1:undefined} aria-hidden={copy?'true':undefined} onClick={()=>open(k)} aria-label={'تكبير '+x.title}><Pic loading="lazy" src={x.src} p={pathOf(x,'src')} alt={copy?'':x.title}/></button>);
 return <div className={'wall-row '+dir}><div className="wall-track">{row('')}{row('-b')}</div></div>
}
export function CustomerReviews({standalone=false,more=true}){
 const [chosen,setChosen]=useState(null);
 const [cur,setCur]=useState(0);
 const [active,setActive]=useState(null);
 const dialog=useRef(null), stage=useRef(null);
 const artwork=list('gallery',content.gallery.filter(x=>x.id.startsWith('review-art-')));
 const reviews=list('reviews',content.reviews.filter(x=>x.enabled&&x.consent));
 const words=testimonials.map((x,k)=>({...x,k,artIndex:artwork.findIndex(a=>a.id==='review-art-'+x.art)}));
 const [ref,seen]=useInView({threshold:.12});
 const cols=useCols();
 useEffect(()=>{if(chosen!==null&&dialog.current&&!dialog.current.open)dialog.current.showModal()},[chosen]);
 useEffect(()=>{
  if(chosen===null)return;
  const k=e=>{if(e.key==='ArrowLeft')setChosen(c=>(c+1)%artwork.length);if(e.key==='ArrowRight')setChosen(c=>(c-1+artwork.length)%artwork.length)};
  addEventListener('keydown',k);return()=>removeEventListener('keydown',k);
 },[chosen,artwork.length]);
 const still=editing||reduced();
 const go=d=>setCur(c=>(c+d+words.length)%words.length);
 const pickCard=k=>{setCur(k);const el=stage.current;if(el&&el.getBoundingClientRect().top<0)el.scrollIntoView({behavior:still?'auto':'smooth',block:'start'})};
 const glow=e=>{const el=stage.current;if(!el)return;const r=el.getBoundingClientRect();el.style.setProperty('--mx',(e.clientX-r.left)+'px');el.style.setProperty('--my',(e.clientY-r.top)+'px')};
 const indexed=artwork.map((x,k)=>({x,k}));
 const rows=[indexed.filter((_,k)=>k%2===0),indexed.filter((_,k)=>k%2===1)];
 const colRows=Array.from({length:cols},(_,c)=>words.filter((_,k)=>k%cols===c));
 const pic=chosen!==null?artwork[chosen]:null;
 const counts=themes.map(t=>({t,n:words.filter(x=>has(x,t)).length})).filter(x=>x.n>1);
 return <Sec k="customer-reviews" className={'sec customer-reviews voices rv'+(seen?' seen':'')}><div ref={ref}>
  <div className="rv-orbs" aria-hidden="true"><i/><i/><i/></div>
  <div className="wrap voices-head">
   <span className="voices-quote" aria-hidden="true">”</span>
   <div><p className="rv-kicker"><Icon name="heart" size={16} fill/><T>بكلماتهم هم، مش بكلامنا</T></p><h2><T>ضيوفنا يحكون عن رحلتهم</T></h2><p><T>رسائل وصلتنا بعد العودة، ننشرها بإذن أصحابها كما كتبوها. اضغط على أي شهادة لقراءتها كاملة.</T></p></div>
   <div className="voices-cta">{!standalone&&more&&<a className="btn btn-dark" href="#/reviews"><T>كل التقييمات</T></a>}<a className="btn btn-gold" href={waLink('السلام عليكم، قرأت تجارب عملائكم وأرغب في حجز رحلة.')} target="_blank" rel="noreferrer"><Icon name="whatsapp" size={18}/><T>احجز رحلتك القادمة</T></a></div>
  </div>
  {words.length>0&&<div className="wrap">
   <div className="rv-themes" role="group" aria-label="أكثر ما تكرر في كلامهم">
    <span className="rv-themes-t"><T>أكثر ما تكرر في كلامهم</T></span>
    {counts.map(({t,n})=><button type="button" key={t.id} className={active===t?'on':''} aria-pressed={active===t} onClick={()=>setActive(a=>a===t?null:t)} onMouseEnter={()=>setActive(t)} onMouseLeave={()=>setActive(null)}>
     <T>{t.label}</T><em>{n.toLocaleString('ar-EG')}</em></button>)}
   </div>
   <div className="rv-stage" ref={stage} onPointerMove={glow}>
    <Spotlight items={words} cur={cur} go={go} openArt={setChosen} still={still} active={active}/>
    <div className="rv-cols" aria-label="كل الشهادات">{colRows.map((r,c)=><Column key={c+'/'+cols} rows={r} speed={64+c*14} dir={c%2?'down':'up'} pick={pickCard} active={active} still={still}/>)}</div>
   </div>
   <p className="rv-total"><b>{words.length.toLocaleString('ar-EG')}</b><T>شهادة منقولة حرفيًا من تصميمات «شهادات صادقة»</T>{artwork.length>0&&<><span aria-hidden="true">·</span><T>والتصميمات الأصلية بالأسفل</T></>}</p>
  </div>}
  {artwork.length>0&&(still?
   <div className="wrap"><div className="review-art-grid">{artwork.map((x,k)=><button key={x.id} {...at(x)} onClick={()=>setChosen(k)} aria-label={'تكبير '+x.title}><Pic loading="lazy" src={x.src} p={pathOf(x,'src')} alt={x.title}/><span><R o={x} f="title"/><span aria-hidden="true">＋</span></span></button>)}</div></div>:
   <div className="wall" aria-label="رسائل العملاء">{rows.map((r,k)=>r.length>0&&<Wall key={k} items={r} open={setChosen} dir={k?'rev':'fwd'}/>)}</div>)}
  <div className="wrap">
   {!standalone&&reviews.length>0&&<div className="review-text-grid">{reviews.map(x=><article key={x.id} {...at(x)}><p className="review-stars" aria-label={'التقييم '+x.rating+' من خمسة'}>{'★'.repeat(x.rating)}{'☆'.repeat(5-x.rating)}</p><p><R o={x} f="summary"/></p>{x.image&&<Pic src={x.image} p={pathOf(x,'image')} alt="" loading="lazy"/>}<b><R o={x} f="title"/></b></article>)}</div>}
   {!artwork.length&&!reviews.length&&!words.length&&!standalone&&<p className="review-pending"><T>سيتم إضافة تجارب عملائنا بعد اعتماد نشرها.</T></p>}
   {!standalone&&<Add to="reviews" label="تقييم عميل"/>}
  </div>
  {pic&&<dialog ref={dialog} className="review-dialog" onClose={()=>setChosen(null)} onClick={e=>{if(e.target===dialog.current)dialog.current.close()}}>
   <button className="rd-x" onClick={()=>dialog.current.close()} aria-label="إغلاق">×</button>
   <img src={resolveMedia(pic.src)} alt={pic.title}/>
   {artwork.length>1&&<div className="rd-nav"><button onClick={()=>setChosen((chosen-1+artwork.length)%artwork.length)} aria-label="الرسالة السابقة">›</button><span dir="ltr">{chosen+1} / {artwork.length}</span><button onClick={()=>setChosen((chosen+1)%artwork.length)} aria-label="الرسالة التالية">‹</button></div>}
  </dialog>}
 </div></Sec>
}
