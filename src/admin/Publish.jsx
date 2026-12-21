import React, { useEffect, useMemo, useRef, useState } from 'react';
import { seoRoutes } from '../content-model';
import { Icon, Path } from '../ui';
import { diffContent } from './draft-core';
import { areas, changeName } from './labels';
import { assetName } from './media';
import { Button, Modal, useAdmin } from './ui';
import { blanks, checks } from './checks';

const verbs = { add: 'إضافة', edit: 'تعديل', delete: 'مسح', move: 'ترتيب جديد' };

function Compare({ route }) {
  const [at, setAt] = useState(50), [scale, setScale] = useState(.6), old = useRef(null), next = useRef(null), wrap = useRef(null);
  useEffect(() => { const o = new ResizeObserver(([e]) => setScale(e.contentRect.width / 1280)); o.observe(wrap.current); return () => o.disconnect(); }, []);
  // الصفحتين بيتحركوا مع بعض
  useEffect(() => {
    const t = setInterval(() => { const x = old.current?.contentWindow, y = next.current?.contentWindow; try { if (x && y && Math.abs(x.scrollY - y.scrollY) > 1) x.scrollTo({ top: y.scrollY, behavior: 'instant' }); } catch {} }, 40);
    return () => clearInterval(t);
  }, []);
  const size = { width: 1280, height: 600 / scale, transform: `scale(${scale})` };
  return <><div className="cmp" ref={wrap}>
    <iframe ref={next} title="بعد التعديل" src={'./?preview=1&quiet=1#' + route} style={size} />
    <div className="cmp-old" style={{ clipPath: `inset(0 ${100 - at}% 0 0)` }}><iframe ref={old} title="الموقع دلوقتي" src={'./?quiet=1#' + route} style={size} tabIndex={-1} /></div>
    <i style={{ left: at + '%' }} /><span className="b">الموقع دلوقتي</span><span className="a">بعد النشر</span>
  </div><input className="cmp-range" type="range" dir="ltr" min="0" max="100" value={at} onChange={e => setAt(+e.target.value)} aria-label="المقارنة بين الموقع دلوقتي وبعد النشر" /></>;
}

export default function Publish({ onClose }) {
  const { draft, store, flush, publish, setTab } = useAdmin();
  const [state, setState] = useState('saving'), [error, setError] = useState(''), [tab, setView] = useState('list'), [route, setRoute] = useState('/');
  const changes = useMemo(() => diffContent(store.published, draft), [store.published, draft]), notes = useMemo(() => checks(draft), [draft]);
  useEffect(() => { flush().then(() => setState('ready'), e => { setError(e.message); setState('blocked'); }); }, []);
  const groups = Object.entries(changes.reduce((o, c) => { (o[c.area] ??= []).push(c); return o; }, {}));
  async function go() { setState('publishing'); setError(''); try { await publish(); setState('done'); } catch (e) { setError(e.message); setState('blocked'); } }
  if (state === 'done') return <Modal title="اتنشر" onClose={onClose}><div className="pub-done" role="status"><Path /><h3>التعديلات ظاهرة للزوار دلوقتي</h3><p>النسخة اللي قبلها محفوظة في سجل النسخ لو احتجتي ترجعي لها.</p><div className="cms-row"><a className="cms-btn cms-primary" href="./#/" target="_blank" rel="noreferrer">افتحي الموقع</a><Button onClick={onClose}>كمّلي شغل</Button></div></div></Modal>;
  return <Modal title="مراجعة ونشر" className="wide" onClose={onClose} actions={<Button className="cms-primary" disabled={state !== 'ready' || !changes.length} onClick={go}>{state === 'publishing' ? 'بننشر…' : 'انشري للزوار'}</Button>}>
    {error && <div className="cms-error" role="alert"><p>ما ينفعش ننشر دلوقتي: {error.replace('بيانات غير صالحة: ', 'فيه خانة ناقصة أو مش مظبوطة، ')}</p>{blanks(draft).map((n, i) => <p key={i}>{n.text} <button type="button" onClick={() => { onClose(); setTab(n.tab); }}>افتحيها</button></p>)}</div>}
    <div className="cms-tabs" role="tablist">{[['list', 'التغييرات (' + changes.length + ')'], ['compare', 'قبل وبعد']].map(([k, l]) => <button type="button" role="tab" key={k} aria-selected={tab === k} className={tab === k ? 'on' : ''} onClick={() => setView(k)}>{l}</button>)}</div>
    {tab === 'compare' ? state === 'saving' ? <p className="cms-note">بنحفظ آخر تعديل…</p> : <><label className="cms-field pub-page"><span>الصفحة</span><select value={route} onChange={e => setRoute(e.target.value)}>{seoRoutes.map(([r, l]) => <option key={r} value={r}>{l}</option>)}</select></label><Compare key={route} route={route} /></>
      : <>
        {!changes.length ? <p className="cms-note">مفيش تغييرات. الموقع المنشور زي المسودة بالظبط.</p> : <div className="pub-list">{groups.map(([area, rows]) => <section key={area}><h3>{areas[area] || area}</h3><ul>{rows.slice(0, 12).map((c, i) => <li key={i}><span className={'pub-' + c.type}>{verbs[c.type]}</span>{(c.area === 'assetOverrides' ? assetName(c.name) : changeName(c)).slice(0, 90)}</li>)}{rows.length > 12 && <li>و{rows.length - 12} كمان</li>}</ul></section>)}</div>}
        {notes.length > 0 && <section className="pub-notes"><h3>بصّي على دول قبل النشر</h3><ul>{notes.map((n, i) => <li key={i}><Icon name="compass" size={17} /><span>{n.text}</span>{n.tab && <button type="button" onClick={() => { onClose(); setTab(n.tab); }}>افتحي</button>}</li>)}</ul></section>}
      </>}
  </Modal>;
}
