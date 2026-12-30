import React, { useEffect, useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import { T, R, Add, at, pathOf, useMedia } from '../editable';
import { editing } from '../content';
import { Icon, waLink } from '../ui';
import { pauseOthers } from '../pages/Experience';
import { calm } from '../guide/shared';

function Stage({ v, play, setPlay, next, pick }) {
  const video = useRef(null), media = useMedia(v.src, { p: pathOf(v, 'src'), kind: 'video' }), poster = useMedia(v.poster, { p: pathOf(v, 'poster') });
  const [ended, setEnded] = useState(false), [bad, setBad] = useState(false);
  useEffect(() => { setEnded(false); setBad(false); const x = video.current; if (play && x) x.play().catch(() => {}); return () => x?.pause(); }, [v.id, play]);
  return (
    <div className="mc-stage" {...at(v)}>
      {poster.src && <img className="mc-glow" src={poster.src} alt="" aria-hidden="true" />}
      {play
        ? <video ref={video} src={media.src} poster={poster.src || undefined} controls playsInline preload="auto" aria-label={v.title} {...media.attrs} onPlay={e => { pauseOthers(e.currentTarget); setEnded(false); }} onEnded={() => { if (!document.fullscreenElement) setEnded(true); }} onError={() => setBad(true)} />
        : <button type="button" className="mc-play" onClick={() => setPlay(true)} aria-label={'شغّل ' + v.title}>{poster.src && <img src={poster.src} alt="" fetchPriority="high" {...poster.attrs} />}<i aria-hidden="true"><Icon name="play" size={34} fill /></i></button>}
      {ended && next && <button type="button" className="mc-next" onClick={() => pick(next)}><small><T>الفيديو التالي</T></small><b>{next.title}</b><Icon name="play" size={20} fill /></button>}
      {bad && <p className="mc-bad" role="alert"><T>تعذّر تشغيل الفيديو. تأكد من الإنترنت ثم أعد المحاولة.</T> <button type="button" onClick={() => { setBad(false); video.current?.load(); video.current?.play().catch(() => {}); }}><T>إعادة المحاولة</T></button></p>}
    </div>
  );
}
function Reel({ v, facts, on, pick }) {
  const poster = useMedia(v.poster, { p: pathOf(v, 'poster') });
  return <li {...at(v)}><button type="button" className={on ? 'on' : ''} aria-current={on ? 'true' : undefined} onClick={pick}><span className="mc-thumb">{poster.src && <img src={poster.src} alt="" loading="lazy" decoding="async" />}<i aria-hidden="true"><Icon name="play" size={14} fill /></i></span><b><R o={v} f="title" /></b></button></li>;
}

/* فيديو واحد كبير، وباقي الأفلام جنبه. مفيش حاجة بتشتغل لوحدها؛ واللي بيشتغل بيوقف أي صوت تاني */
export function Cinema({ films, total, type, typeLabel, reset }) {
  const [id, setId] = useState(''), [play, setPlay] = useState(false), box = useRef(null);
  const i = Math.max(0, films.findIndex(([v]) => v.id === id)), [v, facts] = films[i] || [];
  useEffect(() => { if (id && !films.some(([x]) => x.id === id)) { setId(''); setPlay(false); } }, [films, id]);
  const pick = x => {
    const f = () => { setId(x.id); setPlay(!editing); };
    if (document.startViewTransition && !calm()) document.startViewTransition(() => flushSync(f)); else f();
    if (matchMedia('(max-width: 899px)').matches) box.current?.scrollIntoView({ block: 'start', behavior: calm() ? 'instant' : 'smooth' });
  };
  return (
    <div className="mc" ref={box} id="films">
      <div className="wrap">
        {v ? <div className={'mc-in' + (films.length < 2 ? ' solo' : '')}>
          <Stage key={v.id} v={v} play={play} setPlay={setPlay} next={films[i + 1]?.[0]} pick={pick} />
          <div className="mc-side">
            <div className="mc-now" key={v.id} aria-live="polite"><h2><R o={v} f="title" /></h2>{(typeLabel(facts.type) || facts.when) && <p>{[typeLabel(facts.type), facts.when && !v.title.includes(facts.when) ? facts.when : ''].filter(Boolean).join('، ')}</p>}</div>
            {films.length > 1 && <ol className="mc-list" aria-label="فيديوهات الرحلات">{films.map(([x, f], n) => <Reel key={x.id} v={x} facts={f} on={n === i} pick={() => pick(x)} />)}</ol>}
          </div>
        </div> : <div className="mc-none" role="status">
          {total ? type === 'hajj' ? <><h2><T>لا توجد فيديوهات حج منشورة هنا بعد.</T></h2><p><T>تعرّف على برنامج الحج، أو اطلب من فريقنا لقطات من المواسم السابقة.</T></p><div><a className="btn btn-gold" href="#/hajj"><T>برنامج الحج</T></a><a className="btn mc-line" href={waLink('السلام عليكم، أريد مشاهدة لقطات من رحلات الحج السابقة.')} target="_blank" rel="noreferrer"><T>اطلب لقطات على واتساب</T></a></div></> : <><h2><T>لا يوجد فيديو بهذه الاختيارات.</T></h2><p><T>جرّب اسمًا أقصر أو موعدًا آخر.</T></p><div><button type="button" className="btn btn-gold" onClick={reset}><T>اعرض كل الفيديوهات</T></button></div></> : <h2><T>لا توجد فيديوهات منشورة بعد.</T></h2>}
        </div>}
        <Add to="films" label="فيديو رحلة" />
      </div>
    </div>
  );
}
