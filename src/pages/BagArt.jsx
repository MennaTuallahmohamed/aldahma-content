import React from 'react';

/* رسومات «شنطتي»: شنطة مدوّرة بوش صغير، والحاجات اللي بتدخلها.
   ألوان الهوية بس: برتقالي #EE9421، ذهبي #EFC87D، كريمي #FFE7CC، أبيض، والخط أسود. */
const O = '#EE9421', G = '#EFC87D', C = '#FFE7CC', W = '#fff', K = '#000';
const heart = 'M32 35c-7.500-5-11-8.500-11-13a6 6 0 0 1 11-3.300A6 6 0 0 1 43 22c0 4.500-3.500 8-11 13Z';
const beads = Array.from({ length: 11 }, (_, i) => { const a = (i / 11) * Math.PI * 2 + Math.PI / 2 + Math.PI / 11; return [32 + Math.cos(a) * 17, 25 + Math.sin(a) * 17, i]; });

// كل رسمة في مربع 64×64
const things = {
  passport: <><rect x="13" y="7" width="38" height="50" rx="8" fill={O} /><circle cx="32" cy="28" r="10" fill={C} /><path d="M22 28h20M32 18c-5.500 6-5.500 14 0 20 5.500-6 5.500-14 0-20Z" fill="none" /><path d="M25 48h14" /></>,
  ihram: <><rect x="8" y="33" width="48" height="19" rx="9.500" fill={W} /><rect x="12" y="15" width="40" height="19" rx="9.500" fill={W} /><path d="M18 24.500h7M14 42.500h9M41 42.500h7" /><path d="M27 15h10v37H27z" fill={G} /></>,
  mat: <><path d="M19 9V4M27.500 9V4M36.500 9V4M45 9V4M19 60v-5M27.500 60v-5M36.500 60v-5M45 60v-5" /><rect x="13" y="9" width="38" height="46" rx="5" fill={G} /><path d="M22 49V32c0-8 10-14 10-14s10 6 10 14v17Z" fill={W} /><circle cx="32" cy="35" r="2.400" fill={O} /></>,
  beads: <>{beads.map(([x, y, i]) => <circle key={i} cx={x} cy={y} r="5" fill={i % 2 ? G : O} />)}<path d="M32 43v6" /><path d="M32 48l-5 12h10Z" fill={O} /></>,
  quran: <><rect x="11" y="7" width="42" height="50" rx="7" fill={W} /><path d="M11 14a7 7 0 0 1 7-7h3v50h-3a7 7 0 0 1-7-7Z" fill={G} /><g fill={O}><rect x="30" y="25" width="14" height="14" rx="1.500" /><rect x="30" y="25" width="14" height="14" rx="1.500" transform="rotate(45 37 32)" /></g><circle cx="37" cy="32" r="3.600" fill={C} /></>,
  pills: <><g transform="rotate(-38 30 28)"><rect x="6" y="17" width="48" height="22" rx="11" fill={W} /><path d="M30 17h13a11 11 0 0 1 0 22H30Z" fill={O} /></g><circle cx="47" cy="48" r="9" fill={G} /><path d="M42.500 48h9" /></>,
  glasses: <><path d="M7 33 4 22M57 33l3-11" /><circle cx="18.500" cy="36" r="12" fill={W} /><circle cx="45.500" cy="36" r="12" fill={W} /><path d="M30 33.500q2-3 4 0" fill="none" /><path d="M13 35l5-5M40 35l5-5" stroke={G} /></>,
  duas: <><rect x="12" y="6" width="40" height="52" rx="7" fill={W} /><path d={heart} fill={O} /><path d="M22 43h20M22 50h12" /></>,
};
const Lines = ({ children }) => <g stroke={K} strokeWidth="2.600" strokeLinecap="round" strokeLinejoin="round">{children}</g>;
export const Thing = ({ id }) => <svg className="gb-thing" viewBox="0 0 64 64" aria-hidden="true"><Lines>{things[id]}</Lines></svg>;

// مكان كل حاجة وهي طالعة من فتحة الشنطة: [س، ص، الميل، الحجم]. الأربعة الأولانيين ورا
const slots = {
  mat: [48, 48, -8, 1.1], quran: [83, 34, 0, 1.1], passport: [120, 37, 5, 1.1], duas: [152, 50, 10, 1.1],
  ihram: [50, 82, -5, .95], beads: [86, 72, 0, .95], pills: [122, 77, 6, .95], glasses: [152, 80, 6, .95],
};
const order = Object.keys(slots);

// mood: sleep وهي فاضية، awake وانت بتملاها، happy لما تجهز
export function CuteBag({ packed = [], fresh = '', mood = 'awake', className = '' }) {
  return (
    <svg className={'gb-svg ' + className} viewBox="0 0 260 272" aria-hidden="true">
      <ellipse cx="130" cy="262" rx="86" ry="7" fill={G} />
      <g className="gb-bag" stroke={K} strokeWidth="4" strokeLinecap="round" strokeLinejoin="round">
        <path d="M96 84V62a34 34 0 0 1 68 0v22" fill="none" strokeWidth="17" /><path d="M96 84V62a34 34 0 0 1 68 0v22" fill="none" stroke={G} strokeWidth="9" />
        <rect x="14" y="160" width="44" height="66" rx="22" fill={G} /><rect x="202" y="160" width="44" height="66" rx="22" fill={G} />
        <rect x="42" y="82" width="176" height="90" rx="38" fill={G} />
        {order.filter(id => packed.includes(id)).map(id => { const [x, y, r, s] = slots[id]; return <g key={id} transform={`translate(${x} ${y}) rotate(${r} 32 32) scale(${s})`}><g className={'gb-peek' + (fresh === id ? ' drop' : '')}><Lines>{things[id]}</Lines></g></g>; })}
        <path d="M32 176c0-34 14-54 48-54h100c34 0 48 20 48 54v26c0 36-18 54-54 54H86c-36 0-54-18-54-54Z" fill={O} />
        <path d="M58 141c6-5 14-7 24-7h96c10 0 18 2 24 7" fill="none" stroke={C} strokeWidth="3" strokeDasharray="7 8" />
        <g className="gb-face" key={mood} transform="translate(0 18)">
          <ellipse cx="80" cy="187" rx="10" ry="6.500" fill={C} stroke="none" /><ellipse cx="180" cy="187" rx="10" ry="6.500" fill={C} stroke="none" />
          {mood === 'sleep' && <path d="M91 174q8 7 16 0M153 174q8 7 16 0M125 187h10" fill="none" />}
          {mood === 'awake' && <><g stroke="none"><circle cx="99" cy="173" r="7.500" fill={K} /><circle cx="161" cy="173" r="7.500" fill={K} /><circle cx="101.500" cy="170" r="2.600" fill={W} /><circle cx="163.500" cy="170" r="2.600" fill={W} /></g><path d="M120 184q10 10 20 0" fill="none" /></>}
          {mood === 'happy' && <><path d="M91 177q8-11 16 0M153 177q8-11 16 0" fill="none" /><path d="M118 182h24a12 12 0 0 1-24 0Z" fill={W} /></>}
        </g>
      </g>
      {mood === 'happy' && <g className="gb-hearts" stroke={K} strokeWidth="2.600" strokeLinejoin="round"><path d={heart} transform="translate(204 26)" fill={O} /><path d={heart} transform="translate(6 58) scale(.72)" fill={W} /></g>}
    </svg>
  );
}
