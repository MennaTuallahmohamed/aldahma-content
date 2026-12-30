import React, { useEffect, useRef } from 'react';
import { T } from '../editable';
import { brand } from '../data';
import { Icon } from '../ui';
import { tripTypes, offlineDocument } from '../companion/guide-model';

export const calm = () => typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches;
export const toView = (el, block = 'start') => el?.scrollIntoView({ block, behavior: calm() ? 'instant' : 'smooth' });

// الدعوات بتتحفظ في قايمتين على جهاز الزائر بس (نفس مفاتيح الصفحة القديمة)
export function savedDuas() {
  const get = k => { try { const r = JSON.parse(localStorage.getItem(k) || '[]'); return Array.isArray(r) ? r : []; } catch { return []; } };
  return [...get('dahma_my_duas').map(x => x?.t), ...get('dahma_amanat').map(x => x?.t ? (x.who ? x.who + ': ' : '') + x.t : '')].filter(Boolean).join('\n\n');
}
// ملف HTML واحد بيفتح من غير إنترنت، أو صفحة جاهزة للطباعة
export function saveFile(state, kind, print = false) {
  const data = kind === 'duas' ? { ...state, duas: savedDuas() } : state;
  const url = URL.createObjectURL(new Blob([offlineDocument({ state: data, kind, hotline: brand.hotline })], { type: 'text/html;charset=utf-8' }));
  const a = document.createElement('a'); a.href = url;
  if (print) { a.target = '_blank'; a.rel = 'noopener'; } else a.download = `dahma-${kind}.html`;
  document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(url), 30000);
}

export function TripPick({ value, onPick, compact }) {
  return (
    <div className={'gd-pick' + (compact ? ' small' : '')} role="group" aria-label="نوع رحلتك">
      {Object.entries(tripTypes).map(([k, t]) => <button key={k} type="button" aria-pressed={value === k} className={value === k ? 'on' : ''} onClick={() => onPick(k)}><T>{t}</T></button>)}
    </div>
  );
}

// نافذة كاملة على الموبايل ولوحة على الكمبيوتر، بزر إغلاق واحد كبير
export function Sheet({ title, close, children, className = '' }) {
  const d = useRef(null);
  useEffect(() => { const x = d.current; if (x && !x.open) x.showModal(); return () => { if (x?.open) x.close(); }; }, []);
  return (
    <dialog ref={d} className={'gd-sheet ' + className} aria-label={title} onClose={close} onClick={e => { if (e.target === d.current) d.current.close(); }}>
      <div className="gd-sheet-in">
        <header><h2><T>{title}</T></h2><button type="button" className="gd-close" onClick={() => d.current.close()}><Icon name="close" size={20} /> <T>إغلاق</T></button></header>
        <div className="gd-sheet-body">{children}</div>
      </div>
    </dialog>
  );
}
