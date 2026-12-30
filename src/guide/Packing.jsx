import React, { useEffect, useRef, useState } from 'react';
import { T, Sec } from '../editable';
import { Icon } from '../ui';
import { tripTypes, packingItems, toggleItem } from '../companion/guide-model';
import { Bag as FullList } from '../pages/GuideBag';
import { Suitcase, artOf, ratioOf } from './Suitcase';
import { TripPick, saveFile, calm, toView } from './shared';

const names = { hajj: 'شنطة الحج', umrah: 'شنطة العمرة', madinah: 'شنطة المدينة' };

/* الحاجة بتطير من الرف لمكانها الحقيقي جوه الشنطة في قوس، وبتصغر أو تكبر لمقاسها هناك */
function fly(src, ratio, from, to, back) {
  if (calm() || !from?.width || !to?.width) return Promise.resolve();
  const fit = r => { const w = Math.min(r.width, r.height * ratio); return { x: r.left + r.width / 2, y: r.top + r.height / 2, w }; };
  const a = fit(from), b = fit(to), i = new Image(); i.src = src; i.alt = '';
  Object.assign(i.style, { position: 'fixed', left: 0, top: 0, width: a.w + 'px', height: a.w / ratio + 'px', margin: 0, zIndex: 70, pointerEvents: 'none', willChange: 'transform' });
  document.body.append(i);
  const rise = Math.min(120, 40 + Math.abs(a.x - b.x) * .16), steps = [];
  for (let n = 0; n <= 14; n++) {
    const t = n / 14, e = t * t * (3 - 2 * t), x = a.x + (b.x - a.x) * e, y = a.y + (b.y - a.y) * e - Math.sin(t * Math.PI) * rise, k = (a.w + (b.w - a.w) * e) / a.w;
    steps.push({ transform: `translate(${(x - a.w / 2).toFixed(1)}px,${(y - a.w / ratio / 2).toFixed(1)}px) scale(${k.toFixed(3)}) rotate(${(Math.sin(t * Math.PI) * (back ? 5 : -7)).toFixed(1)}deg)`, offset: t });
  }
  return i.animate(steps, { duration: 620, easing: 'linear', fill: 'forwards' }).finished.catch(() => {}).then(() => { i.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 150, fill: 'forwards' }).finished.catch(() => {}).then(() => i.remove()); });
}

export function Packing({ state, setState, go, openList }) {
  const type = state.type, items = packingItems(type, state.custom[type] || []), done = type ? state.bags[type] || [] : [];
  const left = items.filter(([id]) => !done.includes(id)), count = items.length - left.length, full = !!type && !left.length;
  const [phase, setPhase] = useState('closed'); // closed → opening → open → closing → closed | ready
  const [text, setText] = useState(''), [onlyLeft, setOnlyLeft] = useState(false), [said, setSaid] = useState(''), [ask, setAsk] = useState(false);
  const bag = useRef(null), hero = useRef(null), tray = useRef(null), wasFull = useRef(full);
  const open = phase === 'opening' || phase === 'open', ready = phase === 'ready' || phase === 'closing' && full;

  const unlock = () => {
    if (!type) { setAsk(true); return; }
    setPhase('opening'); wasFull.current = full;
  };
  const pick = k => { setAsk(false); setOnlyLeft(false); wasFull.current = false; setState(s => ({ ...s, type: k })); if (phase === 'ready') setPhase('closed'); bag.current?.preload(); };
  // آخر حاجة دخلت: لحظة هدوء، وبعدها الشنطة تتقفل وتقف جاهزة للسفر
  useEffect(() => {
    if (phase !== 'open' || !full || wasFull.current) { if (!full) wasFull.current = false; return; }
    const t = setTimeout(() => { wasFull.current = true; setPhase('closing'); }, 1150); return () => clearTimeout(t);
  }, [full, phase]);

  // الشنطة والرف في شاشة واحدة أول ما تفتح، ونفس الشيء لحظة ما تجهز
  useEffect(() => { if (phase === 'opening' || phase === 'closing') toView(hero.current); }, [phase]);

  const toggle = (id, label, el) => {
    const on = done.includes(id), pic = el || tray.current?.querySelector(`[data-pack="${CSS.escape(id)}"] img`), c = bag.current;
    const from = pic?.getBoundingClientRect(), to = c?.slot(id), known = !on;
    const customs = (state.custom[type] || []).map(x => x.id), sharesPouch = customs.includes(id) && customs.some(x => x !== id && done.includes(x));
    if (known && c && !calm()) { if (!sharesPouch) c.wait(id); fly(artOf(id), ratioOf(id), from, to).then(() => c.land(id)); }
    else if (!known && c) fly(artOf(id), ratioOf(id), to, from, true);
    setSaid(on ? label + ' خرج من الشنطة' : label + ' دخل الشنطة'); setState(s => toggleItem(s, id));
  };
  const add = e => { e.preventDefault(); const label = text.trim().slice(0, 60); if (!label) return; const id = 'custom-' + Date.now().toString(36); setState(s => ({ ...s, custom: { ...s.custom, [type]: [...(s.custom[type] || []), { id, label }] } })); setText(''); setSaid('أضفنا ' + label + ' إلى القائمة'); };
  const drop = id => setState(s => ({ ...s, custom: { ...s.custom, [type]: (s.custom[type] || []).filter(x => x.id !== id) }, bags: { ...s.bags, [type]: (s.bags[type] || []).filter(x => x !== id) } }));
  const empty = () => setState(s => ({ ...s, bags: { ...s.bags, [type]: [] } }));
  const shown = onlyLeft && left.length ? left : items;

  return (
    <Sec k="companion-packing" fixed className={'gd-hero is-' + phase}>
      <div className="wrap gd-hero-in" ref={hero}>
        <div className="gd-side">
          {(phase === 'closed' || phase === 'opening') && (
            <div className="gd-intro">
              <h1><T>كل رحلة عظيمة تبدأ بخطوة</T></h1>
              <p className="gd-lead"><T>خلّينا نجهز شنطتك مع بعض.</T></p>
              <p className={'gd-ask' + (ask ? ' now' : '')} role={ask ? 'alert' : undefined}><T>رحلتك إلى أين؟</T></p>
              <TripPick value={type} onPick={pick} />
              <button type="button" className="btn btn-gold lg gd-open" onClick={unlock} onPointerEnter={() => bag.current?.preload()} disabled={phase === 'opening'}>{count ? <T>كمّل تجهيز شنطتك</T> : <T>افتح شنطتك</T>}</button>
              {count > 0 && <p className="gd-kept"><T>آخر مرة جهّزت</T> {count} <T>من</T> {items.length}. <T>محفوظة على جهازك.</T></p>}
            </div>
          )}
          {(phase === 'open' || phase === 'closing' && !full) && (
            <div className="gd-pack">
              <header>
                <h1>{names[type]}</h1>
                <p><span><T>في الشنطة</T></span> <b>{count}</b> <span><T>من</T> {items.length}</span></p>
                <i className="gd-bar" role="progressbar" aria-label="ما تم تجهيزه" aria-valuemin={0} aria-valuemax={items.length} aria-valuenow={count}><s style={{ transform: `scaleX(${count / items.length})` }} /></i>
              </header>
              <ul className="gd-tray" ref={tray}>
                {shown.map(([id, name, , short], i) => { const on = done.includes(id); return (
                  <li key={id} style={{ '--i': i }}>
                    <button type="button" data-pack={id} aria-pressed={on} className={on ? 'on' : ''} title={name} onClick={() => toggle(id, short)}>
                      <span className="gd-pic"><img src={artOf(id)} alt="" decoding="async" draggable="false" />{on && <i aria-hidden="true"><Icon name="check" size={18} /></i>}</span>
                      <b>{short}</b>
                    </button>
                    {id.startsWith('custom-') && <button type="button" className="gd-drop" onClick={() => drop(id)} aria-label={'احذف ' + short + ' من القائمة'}><Icon name="close" size={15} /></button>}
                  </li>); })}
              </ul>
              <form className="gd-add" onSubmit={add}>
                <input value={text} maxLength={60} onChange={e => setText(e.target.value)} placeholder="حاجة تخصك؟ اكتبها هنا" aria-label="حاجة تضيفها إلى الشنطة" />
                <button type="submit" className="btn btn-line" disabled={!text.trim()}><T>أضفها</T></button>
              </form>
              <div className="gd-acts">
                {left.length > 0 && count > 0 && <button type="button" aria-pressed={onlyLeft} onClick={() => setOnlyLeft(v => !v)}>{onlyLeft ? <T>اعرض كل الحاجات</T> : <><T>اعرض الناقص فقط</T> ({left.length})</>}</button>}
                <button type="button" onClick={() => saveFile(state, 'pack', true)}><T>اطبع القائمة</T></button>
                <button type="button" onClick={() => saveFile(state, 'pack')}><T>نزّلها بدون إنترنت</T></button>
                <button type="button" onClick={() => { wasFull.current = true; setPhase('closing'); }}><T>اقفل الشنطة</T></button>
                {count > 0 && <button type="button" onClick={empty}><T>فضّي الشنطة</T></button>}
              </div>
            </div>
          )}
          {ready && (
            <div className="gd-ready" role="status">
              <h1><T>شنطتك جاهزة، تقبّل الله منك.</T></h1>
              <p className="gd-lead"><T>كل ما تحتاجه معك. راجع جواز سفرك مرة أخيرة قبل الخروج من البيت.</T></p>
              <div className="gd-ready-acts">
                <button type="button" className="btn btn-gold lg" onClick={() => go('duas')}><T>اكتب دعواتك</T></button>
                <button type="button" className="btn btn-line lg" onClick={() => { wasFull.current = true; setPhase('opening'); }}><T>افتحها تاني</T></button>
              </div>
              <div className="gd-acts"><button type="button" onClick={() => saveFile(state, 'pack', true)}><T>اطبع القائمة</T></button><button type="button" onClick={() => saveFile(state, 'pack')}><T>نزّلها بدون إنترنت</T></button></div>
            </div>
          )}
        </div>
        <div className="gd-stage">
          <Suitcase ref={bag} open={open} done={ready} packed={done}
            label={phase === 'open' ? `شنطة مفتوحة وفيها ${count} من ${items.length}` : phase === 'ready' ? 'شنطة سفر مقفولة وواقفة على عجلها وجاهزة' : 'شنطة سفر برتقالية مقفولة وعليها بطاقة الدهمة'}
            onPick={phase === 'open' ? id => { const real = items.filter(([x]) => done.includes(x) && (x === id || id === 'custom' && x.startsWith('custom-'))).pop(); if (real) toggle(real[0], real[3]); } : null}
            onSettled={s => setPhase(p => s === 'open' ? 'open' : s === 'ready' ? 'ready' : p === 'closing' ? 'closed' : p)} />
        </div>
      </div>
      <p className="sr-only" aria-live="polite">{said}</p>
      {type && <div className="wrap"><details className="gd-more" open={openList || undefined}><summary><T>قائمة التجهيز الكاملة</T> <small><T>للمراجعة قبل السفر بيوم</T></small></summary><FullList bare list={openList ? 1 : 0} /></details></div>}
    </Sec>
  );
}
