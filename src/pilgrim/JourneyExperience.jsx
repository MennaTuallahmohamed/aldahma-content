import React from 'react';
import { editing } from '../content';
import { T } from '../editable';
import { Icon } from '../ui';
import { Film } from './Film';
import { goTo } from './util';
import './journey-experience.css';

/* رحلة العمرة أو الحج بملء الشاشة. الزائر هو اللي بينقل المشهد (زر أو سحبة أو سهم)، والصفحة بتنزل عادي في أي لحظة.
   تحتها فهرس قصير بيفتح التفاصيل الكاملة. الأسماء هنا روابط لنفس النوافذ، مش محتوى تاني. */
const index = {
  umrah: [['sheikhs', 'شيوخ الدهمة'], ['train', 'قطار الحرمين'], ['team', 'المشرف والمطوف'], ['stay', 'الفنادق والغرف'], ['rites', 'مناسك العمرة'], ['miqat', 'المواقيت والجعرانة'], ['madinah-visit', 'مزارات المدينة']],
  hajj: [['sheikhs', 'شيوخ الدهمة'], ['moves', 'التنقل بين المشاعر'], ['train', 'قطار الحرمين'], ['camps', 'المخيمات'], ['prep', 'الاستعداد للسفر']],
};

export const Index = ({ kind }) => !editing && <nav className="ji" aria-label="تفاصيل الرحلة"><div className="wrap">
  <b><T>اعرف أكثر عن</T></b>
  <ul>{index[kind].map(([id, label]) => <li key={id}><button type="button" onClick={() => goTo(id)}><T>{label}</T><Icon name="arrow" size={18} /></button></li>)}</ul>
</div></nav>;
export function JourneyExperience({ kind, ...film }) {
  return <><Film manual {...film} /><Index kind={kind} /></>;
}
