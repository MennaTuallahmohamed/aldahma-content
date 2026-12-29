import React, { useEffect, useRef, useState } from 'react';
import { T, Sec } from '../editable';
import { Icon } from '../ui';
import { cairoToday } from '../programs';
import { dateText } from './util';

/* خانات الطلب الكبيرة. العنصر الأصلي بتاع المتصفح فوق الخانة كلها، فالكيبورد وقارئ الشاشة وقوائم الموبايل شغالين زي ما هم */
const OTHER = '…';
export function Pick({ label, value, set, options, other, hint, icon = 'pin' }) {
  const free = !!other && !options.includes(value), [own, setOwn] = useState(free), input = useRef(null);
  // لو الاختيار اتغيّر من مكان تاني في الصفحة (صورة أو زر مدينة) نرجع للقائمة
  useEffect(() => { if (options.includes(value)) setOwn(false); }, [value]);
  if (own) return <label className="fd own"><span>{label}</span><Icon name={icon} size={20} /><input ref={input} aria-label={label} autoFocus={!free} value={value} maxLength={60} placeholder={hint} onChange={e => set(e.target.value)} /><button type="button" aria-label={'ارجع إلى قائمة ' + label} onClick={() => { setOwn(false); set(options[0] || ''); }}><Icon name="close" size={18} /></button></label>;
  return <label className="fd"><span>{label}</span><Icon name={icon} size={20} /><b aria-hidden="true">{value}</b><i aria-hidden="true"><Icon name="arrow" size={16} /></i><select aria-label={label} value={value} onChange={e => { if (e.target.value === OTHER) { set(''); setOwn(true); } else set(e.target.value); }}>{options.map(o => <option key={o}>{o}</option>)}{other && <option value={OTHER}>{other}</option>}</select></label>;
}
export function When({ label, value, set, min }) {
  const open = e => { try { e.currentTarget.showPicker?.(); } catch { /* المتصفح بيفتحه بطريقته */ } };
  return <label className={'fd' + (value ? '' : ' empty')}><span>{label}</span><Icon name="calendar" size={20} /><b aria-hidden="true">{value ? dateText(value) : 'اختر اليوم'}</b><input type="date" aria-label={label} value={value} min={min || cairoToday()} onClick={open} onChange={e => set(e.target.value)} /></label>;
}
export function Count({ label, value, set, max, say, icon = 'users' }) {
  return <div className="fd count" role="group" aria-label={label}><span>{label}</span><Icon name={icon} size={20} /><b aria-live="polite">{say(value)}</b><button type="button" aria-label={'أنقص ' + label} disabled={value <= 1} onClick={() => set(value - 1)}><Icon name="minus" size={18} /></button><button type="button" aria-label={'زِد ' + label} disabled={value >= max} onClick={() => set(value + 1)}><Icon name="plus" size={18} /></button></div>;
}
export function Chips({ label, value, set, options, big }) {
  return <div className={'ch' + (big ? ' big' : '')} role="group" aria-label={label}>{options.map(o => { const [v, ic] = Array.isArray(o) ? o : [o]; return <button type="button" key={v} aria-pressed={value === v} onClick={() => set(v)}>{ic && <Icon name={ic} size={26} />}<span>{v}</span></button>; })}</div>;
}
export const day = (v, none) => v ? dateText(v) : none;
export const Label = ({ children }) => <p className="fd-t"><T>{children}</T></p>;
export function Faq({ k, title, rows, children }) {
  return <Sec k={k} className="sq"><div className="wrap"><h2><T>{title}</T></h2><div>{rows.map(([q, a]) => <details key={q}><summary><T>{q}</T><Icon name="plus" size={22} /></summary><p><T>{a}</T></p></details>)}</div>{children}</div></Sec>;
}
