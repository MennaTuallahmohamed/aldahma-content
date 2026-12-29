import React, { useEffect, useRef, useState } from 'react';
import { editing, resolveMedia } from '../content';
import { T, R, Pic, Sec, Add, rowsOf, at, pathOf, useMedia } from '../editable';
import { Icon, waLink } from '../ui';
import { calm } from '../pages/Wow';
import { LIVE_BEAT, liveClip, liveIcon, liveRide } from './live-data';
import { goTo } from './util';
import './live.css';

/* خدمات الرحلة وهي شغالة: كليب قصير لكل خدمة، وتحته الدهمة بتعمل إيه خطوة خطوة.
   الفيديو مايشتغلش لوحده: الزائر هو اللي بيشغّله. الخطوة بتنوّر مع لحظتها في الفيديو، والضغط على خطوة بيودّي الفيديو للحظتها. */
const MAX = 5, nums = Array.from({ length: MAX }, (_, i) => i + 1);
const stepsOf = r => nums.filter(n => r['s' + n] || (editing && r['s' + n] !== undefined));

/* خط الرحلة: المركبة بتمشي من أول محطة لآخر محطة مع الفيديو */
const Way = ({ r }) => {
  const stops = (r.way || '').split('|').map(s => s.trim()).filter(Boolean);
  return stops.length > 1 && <div className="lv-way" aria-hidden="true"><i /><b><Icon name={liveRide(r.k)} size={20} /></b><ol>{stops.map((s, i) => <li key={i} style={{ '--at': i / (stops.length - 1) }}>{s}</li>)}</ol></div>;
};

const Steps = ({ r, now, onPick }) => (
  <ol className={'lv-steps' + (r.paper ? ' paper' : '')}>
    {r.paper && <li className="lv-paper"><Icon name="edit" size={18} /><R o={r} f="paper" /></li>}
    {stepsOf(r).map((n, i) => {
      const body = <><i aria-hidden="true">{r.paper ? <Icon name="check" size={18} /> : i + 1}</i><span><b><R o={r} f={'s' + n} /></b><small><R o={r} f={'e' + n} /></small></span></>;
      return <li key={n} className={i === now ? 'on' : i < now ? 'past' : ''}>{onPick ? <button type="button" aria-current={i === now ? 'step' : undefined} onClick={() => onPick(i)}>{body}</button> : <div>{body}</div>}</li>;
    })}
  </ol>
);

const Acts = ({ r, book }) => (
  <div className="lv-acts">
    <button type="button" className="btn btn-gold lg" onClick={() => goTo('start')}><T>{book}</T></button>
    {r.ask ? <a className="btn lg lv-alt" href={waLink(r.ask)} target="_blank" rel="noreferrer"><Icon name="whatsapp" size={20} /><R o={r} f="cta" /></a>
      : r.go && <button type="button" className="btn lg lv-alt" onClick={() => goTo(r.go)}><R o={r} f="cta" /></button>}
  </div>
);

function Stage({ r, book, near, onSwipe, children }) {
  const media = useMedia(r.img, { p: pathOf(r, 'img') }), film = media.changed || media.hidden ? null : liveClip(r.k, r.img);
  const root = useRef(null), vid = useRef(null), touch = useRef(null), count = stepsOf(r).length;
  const [now, setNow] = useState(0), [stopped, setStopped] = useState(true), [seen, setSeen] = useState(false), [ready, setReady] = useState(false);
  useEffect(() => {
    if (!('IntersectionObserver' in window)) return void setSeen(true);
    const io = new IntersectionObserver(([e]) => setSeen(e.isIntersecting), { threshold: .3 }); io.observe(root.current.querySelector('.lv-media')); return () => io.disconnect();
  }, []);
  useEffect(() => { const v = vid.current; if (!v) return; if (seen && !stopped) v.play().catch(() => setStopped(true)); else v.pause(); }, [seen, stopped, near]);
  // زر الواتساب والرجوع لفوق بيستخبوا هنا عشان ما يغطوش الخطوات
  useEffect(() => { if (editing) return; const c = document.documentElement.classList; c.toggle('in-live', seen); return () => c.remove('in-live'); }, [seen]);
  // الوقت بيتقري من الفيديو نفسه، فالخطوة عمرها ما تسبق الصورة
  const paint = () => {
    const v = vid.current; if (!v || !root.current) return;
    const len = v.duration || count * LIVE_BEAT, i = Math.min(count - 1, Math.floor(v.currentTime / LIVE_BEAT + .02));
    root.current.style.setProperty('--p', Math.min(1, v.currentTime / (len - .1)).toFixed(4)); root.current.style.setProperty('--b', Math.min(1, v.currentTime / LIVE_BEAT - i).toFixed(3)); setNow(i);
  };
  useEffect(() => {
    if (!film || !seen || stopped) return; let id; const f = () => { paint(); id = requestAnimationFrame(f); }; id = requestAnimationFrame(f); return () => cancelAnimationFrame(id);
  }, [seen, stopped, !!film]);
  const pick = i => {
    setNow(i); const v = vid.current; if (!v) return;
    v.currentTime = i * LIVE_BEAT + .04; if (!calm()) setStopped(false);
  };
  const down = e => { touch.current = [e.touches[0].clientX, e.touches[0].clientY]; };
  const up = e => { const t = touch.current; touch.current = null; if (!t) return; const x = e.changedTouches[0].clientX - t[0], y = e.changedTouches[0].clientY - t[1]; if (Math.abs(x) > 56 && Math.abs(x) > Math.abs(y) * 1.6) onSwipe(x > 0 ? 1 : -1); };
  return (
    <div className="lv-stage" ref={root} {...at(r)}>
      <div className="lv-media" onTouchStart={down} onTouchEnd={up}>
        <div className="lv-pic" style={film ? { '--x': film.x[now] + '%' } : undefined}>
          <Pic src={r.img} p={pathOf(r, 'img')} alt="" loading="lazy" />
          {film && near && <video ref={vid} src={film.src} poster={media.src} muted playsInline loop preload="auto" aria-hidden="true" tabIndex={-1} className={ready ? 'on' : ''} onLoadedData={() => setReady(true)} onSeeked={paint} />}
        </div>
        {film && <div className="lv-segs" aria-hidden="true">{stepsOf(r).map((n, i) => <i key={n} className={i < now ? 'past' : i === now ? 'on' : ''} />)}</div>}
        <Way r={r} />
        <div className="lv-top">{film && <button type="button" className="lv-play" onClick={() => setStopped(!stopped)} aria-label={stopped ? 'تشغيل اللقطات' : 'إيقاف اللقطات'}><Icon name={stopped ? 'play' : 'pause'} size={20} fill /></button>}
          {r.note && <small className="lv-note">{film?.ours && <Icon name="check" size={16} />}<R o={r} f="note" /></small>}</div>
      </div>
      <div className="lv-copy"><h3><R o={r} f="t" /></h3><p><R o={r} f="d" /></p><Steps r={r} now={film && !stopped ? now : -1} onPick={film ? pick : null} /><Acts r={r} book={book} />{children}</div>
    </div>
  );
}

export function Live({ k, listKey, rows: defaults, title, lead, book, more }) {
  const rows = rowsOf(listKey, defaults, 1), [i, setI] = useState(0), [near, setNear] = useState(false), box = useRef(null), bar = useRef(null), cur = rows[Math.min(i, rows.length - 1)], next = rows[i + 1];
  useEffect(() => {
    if (!('IntersectionObserver' in window)) return void setNear(true);
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setNear(true); io.disconnect(); } }, { rootMargin: '500px 0px' }); io.observe(box.current); return () => io.disconnect();
  }, []);
  // صور باقي الخدمات بتجهز بدري، فالتنقل بينها يبقى فوري
  useEffect(() => { if (near) rows.forEach(r => { if (r.img) new Image().src = resolveMedia(r.img); }); }, [near]);
  const show = (n, back) => {
    if (n < 0 || n >= rows.length) return; setI(n);
    const b = bar.current.children[n]; bar.current.scrollTo({ left: b.offsetLeft - (bar.current.clientWidth - b.clientWidth) / 2, behavior: calm() ? 'instant' : 'smooth' });
    if (back) bar.current.scrollIntoView({ behavior: calm() ? 'instant' : 'smooth', block: 'start' });
  };
  const keys = e => { const d = { ArrowLeft: 1, ArrowRight: -1 }[e.key]; if (!d || !rows[i + d]) return; e.preventDefault(); show(i + d); bar.current.children[i + d].focus(); };
  return (
    <Sec k={k} className="lv" id="details" tabIndex={-1}>
      <div className="wrap" ref={box}>
        <div className="lv-bar"><div className="lv-head"><h2><T>{title}</T></h2><p><T>{lead}</T></p></div>
        {!editing && <div className="lv-tabs" ref={bar} role="tablist" aria-label={title} onKeyDown={keys}>{rows.map((r, n) => <button key={r.id} type="button" role="tab" id={listKey + '-t' + n} aria-controls={listKey + '-p'} aria-selected={r === cur} tabIndex={r === cur ? 0 : -1} onClick={() => show(n)}><Icon name={liveIcon(r.k)} size={20} />{r.tab || r.t}</button>)}</div>}</div>
        {editing ? rows.map(r => <div className="lv-edit" key={r.id}><Stage r={r} book={book} onSwipe={() => {}} /></div>) : (
          <div role="tabpanel" id={listKey + '-p'} aria-labelledby={listKey + '-t' + rows.indexOf(cur)}>
            <Stage key={cur.id} r={cur} book={book} near={near} onSwipe={d => show(i + d)}>
              {next && <button type="button" className="lv-next" onClick={() => show(i + 1, true)}><T>التالي:</T> <b>{next.tab || next.t}</b><Icon name="arrow" size={18} /></button>}
            </Stage>
          </div>)}
        <Add to={'lists.' + listKey} label="خدمة" />
        {more && <button type="button" className="lv-more" onClick={() => goTo(more[0])}><T>{more[1]}</T><Icon name="arrow" size={18} /></button>}
      </div>
    </Sec>
  );
}
