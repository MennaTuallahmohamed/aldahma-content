import React, {useEffect, useRef, useState} from 'react';
import {editing} from '../content';
import {T,R,Pic,Sec,Add,at,pathOf,useMedia} from '../editable';
import {Icon,waLink} from '../ui';
import {img} from '../data';
import {real} from '../real-media';

const reduced=()=>typeof matchMedia!=='undefined'&&matchMedia('(prefers-reduced-motion: reduce)').matches;
const saveData=()=>typeof navigator!=='undefined'&&!!navigator.connection?.saveData;
export const calm=()=>editing||reduced()||saveData();
const clamp=(v,a=0,b=1)=>Math.min(b,Math.max(a,v));
const ease=t=>1-Math.pow(1-t,3);
const span=(p,a,b)=>clamp((p-a)/(b-a));

/* تقدّم التمرير داخل قسم طويل مثبت: 0 عند بدايته و1 عند نهايته */
export function useScrollProgress(ref,on=true){
  const [p,setP]=useState(0);
  useEffect(()=>{
    if(!on)return;
    let raf=0;
    const f=()=>{raf=0;const el=ref.current;if(!el)return;const r=el.getBoundingClientRect(),run=el.offsetHeight-innerHeight;setP(run>0?clamp(-r.top/run):0)};
    const q=()=>{if(!raf)raf=requestAnimationFrame(f)};
    f();addEventListener('scroll',q,{passive:true});addEventListener('resize',q);
    return()=>{removeEventListener('scroll',q);removeEventListener('resize',q);cancelAnimationFrame(raf)};
  },[on]);
  return p;
}
function useViewport(){
  const [v,setV]=useState(()=>({w:typeof document!=='undefined'?document.documentElement.clientWidth:1280,h:typeof innerHeight!=='undefined'?innerHeight:800}));
  useEffect(()=>{const f=()=>setV({w:document.documentElement.clientWidth,h:innerHeight});addEventListener('resize',f);return()=>removeEventListener('resize',f)},[]);
  return v;
}
/* فيديو صامت يشتغل وهو ظاهر ويقف لما يختفي */
function useAutoVideo(ref,box,on=true){
  useEffect(()=>{
    const v=ref.current,el=box.current;if(!v||!el||!on)return;
    const io=new IntersectionObserver(([e])=>{if(e.isIntersecting)v.play().catch(()=>{});else v.pause()},{threshold:.05});
    io.observe(el);return()=>io.disconnect();
  },[on]);
}

/* ---------- خلفية فيديو لأبطال العمرة والحج والمدينة ---------- */
// [الفيديو، بداية المقطع، نهايته] بالثواني. اخترنا مقاطع الكعبة فقط من فيديوهات الرحلات.
const heroFilms={umrah:['whatsapp-1',28,46],hajj:['makkah-nov',14,22]};
export function HeroFilm({kind,p}){
  const [name,from,to]=heroFilms[kind]||[];
  const m=useMedia(name&&real(name+'.mp4'),{p,kind:'video'});
  const ref=useRef(null),[ready,setReady]=useState(false);
  if(!name||!m.src||(m.hidden&&!editing)||calm())return null;
  const own=m.changed; // لو الإدارة غيّرت الفيديو نشغله كاملًا
  const loop=e=>{const v=e.currentTarget;if(!own&&v.currentTime>=to)v.currentTime=from};
  return <video ref={ref} className={'sacred-film'+(ready?' on':'')} src={own?m.src:m.src+'#t='+from} muted loop playsInline autoPlay preload="auto" onPlaying={()=>setReady(true)} onTimeUpdate={loop} aria-hidden="true" {...m.attrs}/>;
}

/* ---------- الرئيسية: باب المحراب ينفتح على المطاف ---------- */
export function Portal(){
  const run=useRef(null),box=useRef(null),vid=useRef(null);
  const still=calm();
  const p=useScrollProgress(run,!still);
  const {w,h}=useViewport();
  const film=useMedia(real('whatsapp-1.mp4'),{k:'film',kind:'video'});
  const poster=useMedia(real('whatsapp-1.jpg'),{k:'poster'});
  useAutoVideo(vid,box,!!film.src);
  const open=ease(span(p,.04,.62));
  const aw=Math.min(w*.62,330),ah=Math.min(h*.6,aw*1.42);
  const cw=aw+(w-aw)*open,ch=ah+(h-ah)*open;
  const ix=(w-cw)/2,iy=(h-ch)/2,off=h*.11*(1-open),rad=(cw/2)*(1-open);
  const top=iy+off,bot=iy-off;
  const clip=still?'none':`inset(${top}px ${ix}px ${bot}px ${ix}px round ${rad}px ${rad}px 0 0)`;
  const a=1-span(p,.05,.3), b=span(p,.6,.7)-span(p,.8,.86), c=span(p,.86,.95);
  const lines=[
    ['كل رحلة إلى البيت تبدأ من باب.','انزل بهدوء لتدخل.'],
    ['لحظات عاشها ضيوفنا بأنفسهم','من قطار الحرمين إلى صحن المطاف، بعدسة ضيوفنا ومشرفينا في رحلاتنا.'],
    ['ونحن معك من باب بيتك','إلى صحن المطاف، ثم إلى أهلك بالسلامة.'],
  ];
  return <Sec k="home-portal" className={'portal'+(still?' still':'')}>
    <div ref={run} className="portal-run">
      <div className="portal-pin" ref={box}>
        <div className="portal-intro" style={still?undefined:{opacity:a,transform:`translateY(${-40*(1-a)}px)`}}>
          <h2><T>{lines[0][0]}</T></h2><p><T>{lines[0][1]}</T></p>
        </div>
        {!still&&<span className="portal-hint" aria-hidden="true" style={{opacity:a}}><i/></span>}
        <div className="portal-window" style={{clipPath:clip,WebkitClipPath:clip}}>
          {film.src&&!(film.hidden&&!editing)?
            <video ref={vid} src={film.src} poster={poster.src} muted loop playsInline preload="metadata" style={still?undefined:{transform:`scale(${1.08-.08*open})`}} {...film.attrs}/>:
            <Pic src={real('whatsapp-1.jpg')} k="poster" alt=""/>}
          <div className="portal-shade" style={still?undefined:{opacity:.25+.5*span(p,.5,.7)}}/>
          <div className="portal-lines">
            <p className="pl-b" style={still?undefined:{opacity:b,transform:`translateY(${24*(1-b)}px)`}}><b><T>{lines[1][0]}</T></b><span><T>{lines[1][1]}</T></span></p>
            <p className="pl-c" style={still?undefined:{opacity:c,transform:`translateY(${24*(1-c)}px)`}}><b><T>{lines[2][0]}</T></b><span><T>{lines[2][1]}</T></span>
              <a className="btn btn-gold lg" href={waLink('السلام عليكم، أرغب في حجز رحلة عمرة.')} target="_blank" rel="noreferrer" tabIndex={still||c>.5?undefined:-1}><Icon name="whatsapp"/><T>احجز عمرتك الآن</T></a></p>
          </div>
        </div>
        {!still&&<div className="portal-frame" aria-hidden="true" style={{left:ix-12,top:top-12,width:cw+24,height:ch+12,borderRadius:`${rad+12}px ${rad+12}px 0 0`,opacity:1-open*1.6}}/>}
      </div>
    </div>
  </Sec>;
}

/* ---------- العمرة: أربعة مشاهد بملء الشاشة ---------- */
export function RitesStory({rows}){
  const run=useRef(null);
  const still=calm();
  const p=useScrollProgress(run,!still);
  const n=rows.length;
  const act=still?0:Math.min(n-1,Math.floor(p*n*0.9999));
  const [pick,setPick]=useState(0);
  const cur=still?pick:act;
  const r=rows[cur]||rows[0];
  const jump=k=>{if(still){setPick(k);return}const el=run.current;if(!el)return;const top=el.getBoundingClientRect().top+scrollY,len=el.offsetHeight-innerHeight;scrollTo({top:top+len*((k+.5)/n),behavior:'smooth'})};
  return <Sec k="umrah-2" className={'story'+(still?' still':'')}>
    <div ref={run} className="story-run" style={still?undefined:{height:`${n*100}vh`}}>
      <div className="story-pin">
        {rows.map((x,k)=><Pic key={x.id} className={'story-bg'+(k===cur?' on':'')} src={x.img} p={pathOf(x,'img')} alt="" loading={k?'lazy':'eager'}/>)}
        <div className="story-shade"/>
        <div className="wrap story-in">
          <div className="story-top"><h2><T>عمرتك في أربعة مشاهد</T></h2><p><T>انزل بالصفحة لتعيش أعمال العمرة بالترتيب، وكيف نكون معك في كل واحد منها.</T></p></div>
          <div className="story-card" key={r.id} {...at(r)}>
            <span className="story-n"><b>{cur+1}</b>/ {n}</span>
            <h3><R o={r} f="t"/></h3>
            <p><R o={r} f="d"/></p>
            <p className="story-tip"><Icon name="compass" size={18}/><R o={r} f="tip"/></p>
          </div>
          <ol className="story-steps" aria-label="أعمال العمرة">
            {rows.map((x,k)=><li key={x.id}><button type="button" className={k===cur?'on':k<cur?'done':''} onClick={()=>jump(k)} aria-current={k===cur?'step':undefined}><i/><R o={x} f="t"/></button></li>)}
          </ol>
          <small className="story-note"><T>المحتوى للتعريف العام، وليس فتوى. يُرجع لأهل العلم والمرشد الشرعي في التفاصيل.</T></small>
          <Add to="lists.umrah-rites" label="خطوة"/>
        </div>
        {!still&&<div className="story-bar" aria-hidden="true"><i style={{transform:`scaleX(${p})`}}/></div>}
      </div>
    </div>
  </Sec>;
}

/* ---------- الحج: عدّ تنازلي حي ليوم عرفة ---------- */
const ARAFAH='2027-05-15T00:00:00+03:00';
const pad=v=>String(v).padStart(2,'0');
function Digit({v,label}){return <div className="cd-cell"><b key={v}>{v}</b><span><T>{label}</T></span></div>}
export function ArafahCountdown(){
  const [now,setNow]=useState(()=>Date.now());
  useEffect(()=>{const id=setInterval(()=>setNow(Date.now()),1000);return()=>clearInterval(id)},[]);
  const left=new Date(ARAFAH).getTime()-now;
  if(left<=0&&!editing)return null;
  const s=Math.max(0,Math.floor(left/1000));
  const d=Math.floor(s/86400),hh=Math.floor(s%86400/3600),mm=Math.floor(s%3600/60),ss=s%60;
  return <Sec k="hajj-countdown" className="countdown">
    <Pic className="cd-bg" k="bg" src={img.arafatDusk} alt="" loading="lazy"/>
    <div className="cd-shade"/>
    <div className="wrap cd-in">
      <p className="cd-kicker"><Icon name="star" size={18} fill/><T>يوم عرفة ١٤٤٨هـ، بإذن الله</T></p>
      <h2><T>الوقوف بعرفة يقترب. هل تكون هناك هذا العام؟</T></h2>
      <div className="cd-grid" role="timer" aria-label={`متبقٍ ${d} يومًا و${hh} ساعة`}>
        <Digit v={d} label="يومًا"/><i aria-hidden="true">:</i><Digit v={pad(hh)} label="ساعة"/><i aria-hidden="true">:</i><Digit v={pad(mm)} label="دقيقة"/><i aria-hidden="true">:</i><Digit v={pad(ss)} label="ثانية"/>
      </div>
      <div className="cd-cta">
        <a className="btn btn-gold lg" href={waLink('السلام عليكم، أرغب في الاستفسار عن مقاعد الحج لهذا العام.')} target="_blank" rel="noreferrer"><Icon name="whatsapp"/><T>اسأل عن مقاعد الحج</T></a>
        <small><T>الموعد تقريبي، ويثبت برؤية الهلال.</T></small>
      </div>
    </div>
  </Sec>;
}
