import React, { useEffect, useMemo, useRef, useState } from 'react';
import { T } from '../editable';
import { Icon } from '../ui';
import { editing } from '../content';
import { storageKey, readState } from '../companion/guide-model';
import { MINE } from '../pages/GuideBag';
import { Packing } from './Packing';
import { Journal } from './Journal';
import { SafetyCard, CardSheet } from './Card';
import { During, Madinah, ToolSheet, toolList } from './Road';
import { toView } from './shared';
import './guide.css';

const names = [['before', 'قبل السفر'], ['during', 'أثناء الرحلة'], ['madinah', 'في المدينة المنورة']];
// الروابط القديمة (#/guide?tab=... و #/tools) بتفتح على مكانها في الدليل الجديد
const tabs = { rites: ['during'], tally: ['during', 'tally'], prayer: ['during', 'prayer'], duas: ['during', 'duas'], ihram: ['during', 'ihram'], docs: ['during', 'docs'], health: ['during', 'health'], glossary: ['during', 'glossary'], quiz: ['during', 'quiz'], faq: ['during', 'faq'], checklist: ['before', 'list'], mine: ['before', 'journal'] };
const target = () => { const m = /[?&]tab=([a-z]+)/.exec(location.hash)?.[1]; return tabs[m] || (location.hash.startsWith('#/tools') ? ['during'] : null); };

function initial() {
  const s = readState({ getItem: k => localStorage.getItem(k) }), t = target();
  // دعوات كانت مكتوبة في خانة النص القديمة: تتنقل لأول صفحة في الدفتر مرة واحدة
  if (s.duas.trim()) { try { const r = JSON.parse(localStorage.getItem(MINE) || '[]'), rows = Array.isArray(r) ? r : []; if (!rows.some(x => x?.t === s.duas.trim())) localStorage.setItem(MINE, JSON.stringify([...rows, { id: 'old-' + Date.now().toString(36), t: s.duas.trim(), done: false }])); s.duas = ''; } catch { /* التخزين مقفول: النص يفضل مكانه */ } }
  if (t) s.stage = t[0]; if (editing && !s.type) s.type = 'umrah';
  return s;
}
export default function Guide({ Prayer, extras = [] }) {
  const [state, setState] = useState(initial), [spot, setSpot] = useState(() => target()?.[1] || ''), [large, setLarge] = useState(false), [failed, setFailed] = useState(false);
  const [tool, setTool] = useState(() => { const t = target(); return t?.[0] === 'during' ? t[1] || '' : ''; }), [card, setCard] = useState(false);
  const top = useRef(null), tools = useMemo(() => toolList(Prayer, extras), []);
  useEffect(() => { try { localStorage.setItem(storageKey, JSON.stringify(state)); setFailed(false); } catch { setFailed(true); } }, [state]);
  useEffect(() => {
    const f = () => { const t = target(); if (!t) return; setState(s => ({ ...s, stage: t[0] })); setSpot(t[1] || ''); setTool(t[0] === 'during' ? t[1] || '' : ''); };
    addEventListener('hashchange', f); return () => removeEventListener('hashchange', f);
  }, []);
  useEffect(() => { if (spot !== 'journal' && spot !== 'list') return; const t = setTimeout(() => toView(spot === 'journal' ? document.getElementById('gd-duas') : document.querySelector('.gd-more')), 420); return () => clearTimeout(t); }, [spot]);
  const go = where => {
    if (where === 'duas') { setSpot(''); requestAnimationFrame(() => setSpot('journal')); return; }
    if (where === 'card') { setCard(false); setState(s => ({ ...s, stage: 'before' })); setTimeout(() => toView(document.getElementById('gd-card')), 60); return; }
    setState(s => ({ ...s, stage: where })); requestAnimationFrame(() => top.current?.scrollIntoView({ block: 'start' }));
  };
  const n = names.findIndex(([k]) => k === state.stage), next = names[n + 1];
  return (
    <div className={'gd' + (large ? ' large' : '') + ' at-' + state.stage} dir="rtl" ref={top}>
      <div className="gd-nav"><div className="wrap">
        <nav aria-label="مراحل الرحلة">{names.map(([k, t]) => <button key={k} type="button" aria-current={state.stage === k ? 'step' : undefined} className={state.stage === k ? 'on' : ''} onClick={() => go(k)}><T>{t}</T></button>)}</nav>
        <div><button type="button" aria-pressed={large} onClick={() => setLarge(v => !v)}>{large ? <T>خط عادي</T> : <T>خط أكبر</T>}</button><button type="button" onClick={() => setCard(true)}><Icon name="id" size={19} /> <T>بطاقتي</T></button></div>
      </div></div>
      {failed && <p className="gd-warn" role="alert"><T>المتصفح لا يسمح بالحفظ. نزّل نسخة من قائمتك قبل إغلاق الصفحة.</T></p>}
      {state.stage === 'before' && <>
        <Packing state={state} setState={setState} go={go} openList={spot === 'list' || editing} />
        <Journal state={state} start={spot === 'journal' || editing} />
        <SafetyCard state={state} setState={setState} show={() => setCard(true)} />
      </>}
      {state.stage === 'during' && <During state={state} setState={setState} tools={tools} setTool={setTool} card={() => setCard(true)} />}
      {state.stage === 'madinah' && <Madinah />}
      {next && <div className="wrap gd-next"><button type="button" onClick={() => go(next[0])}><small><T>المرحلة التالية</T></small><b><T>{next[1]}</T></b><Icon name="arrow" size={26} /></button></div>}
      {tool && <ToolSheet tools={tools} tool={tool} close={() => { setTool(''); if (/[?&]tab=/.test(location.hash)) history.replaceState(null, '', '#/guide'); }} />}
      {card && <CardSheet state={state} close={() => setCard(false)} edit={() => go('card')} />}
    </div>
  );
}
