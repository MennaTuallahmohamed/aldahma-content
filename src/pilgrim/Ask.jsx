import React, { useRef, useState } from 'react';
import { T } from '../editable';
import { Icon } from '../ui';
import { cairoToday } from '../programs';
import { dateText, monthText } from './util';

/* الطلب في جملة واحدة: كل كلمة ملوّنة هي حقل حقيقي (قائمة أو تاريخ أو كتابة)،
   والعنصر الأصلي بتاع المتصفح فوق الكلمة، فالكيبورد وقارئ الشاشة وقوائم الموبايل شغالين زي ما هم. */
const OTHER = '…';
export function Choice({ label, value, set, options }) {
  return <span className="ak-f"><b aria-hidden="true">{value}</b><Icon name="arrow" size={18} /><select aria-label={label} value={value} onChange={e => set(e.target.value)}>{options.map(o => <option key={o}>{o}</option>)}</select></span>;
}
// مكان من القائمة، أو أي مكان تاني يكتبه الزائر
export function Place({ label, value, set, options, other = 'مدينة أخرى', hint = 'اكتب المدينة' }) {
  const [own, setOwn] = useState(!options.length), input = useRef(null);
  if (own) return <span className="ak-own"><input ref={input} autoFocus aria-label={label} value={value} maxLength={60} placeholder={hint} onChange={e => set(e.target.value)} /><button type="button" aria-label="ارجع إلى القائمة" onClick={() => { setOwn(false); set(options[0] || ''); }}><Icon name="close" size={18} /></button></span>;
  return <span className="ak-f"><b aria-hidden="true">{value}</b><Icon name="arrow" size={18} /><select aria-label={label} value={value} onChange={e => { if (e.target.value === OTHER) { setOwn(true); set(''); } else set(e.target.value); }}>{options.map(o => <option key={o}>{o}</option>)}<option value={OTHER}>{other}</option></select></span>;
}
export function Day({ label, value, set, min }) {
  const open = e => { try { e.currentTarget.showPicker?.(); } catch { /* المتصفح بيفتحه بطريقته */ } };
  return <span className={'ak-f' + (value ? '' : ' empty')}><b aria-hidden="true">{value ? dateText(value) : 'اختر اليوم'}</b><Icon name="calendar" size={18} /><input type="date" aria-label={label} value={value} min={min || cairoToday()} onClick={open} onChange={e => set(e.target.value)} /></span>;
}

const count = (one, two, few, many) => n => n === 1 ? one : n === 2 ? two : n <= 10 ? n + ' ' + few : n + ' ' + many;
export const people = count('شخص واحد', 'شخصان', 'أشخاص', 'شخصًا'), nights = count('ليلة واحدة', 'ليلتان', 'ليالٍ', 'ليلة'), rooms = count('غرفة واحدة', 'غرفتان', 'غرف', 'غرفة');
export const upTo = (n, f) => Array.from({ length: n }, (_, i) => f(i + 1));
// رقم من اختيار الزائر: ترتيبه في القائمة + 1
export const numberOf = (text, f, max) => upTo(max, f).indexOf(text) + 1 || 1;
export const ANY = 'أي وقت مناسب';
export const months = (today = cairoToday()) => { const [y, m] = today.split('-').map(Number); return [ANY, ...Array.from({ length: 12 }, (_, i) => monthText(new Date(Date.UTC(y, m - 1 + i, 1)).toISOString().slice(0, 7)))]; };

const after = [['يصلك رقم لطلبك', 'تتابع به في أي وقت.'], ['نرد بعرض مكتوب', 'السعر حسب الموعد والتوفر وقت الطلب.'], ['نحجز بعد موافقتك', 'ولا يُحجز شيء قبل أن توافق.']];
export const After = () => <ol className="ak-after">{after.map(([t, d], i) => <li key={t}><i aria-hidden="true">{i + 1}</i><span><b><T>{t}</T></b><small><T>{d}</T></small></span></li>)}</ol>;
