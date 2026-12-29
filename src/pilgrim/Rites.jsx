import React, { useEffect, useRef, useState } from 'react';
import { T, R, Pic, Sec, Add, rowsOf, at, pathOf } from '../editable';
import { Icon } from '../ui';
import { calm } from '../pages/Wow';
import { real, scene } from '../real-media';
import { Head } from './parts';

/* الشرح عام ومختصر ولازم مرشد الدهمة يراجعه قبل النشر. كل نص هنا قابل للتعديل من اللوحة (قائمة umrah-rites). */
const rites = [
  { t: 'الإحرام', d: 'تنوي العمرة من الميقات أو قبل محاذاته، بعد الاغتسال ولبس ملابس الإحرام.', tip: 'ضع ملابس الإحرام في حقيبة اليد، فقد تُحرم وأنت في الطائرة.', img: real('p4-12.jpg') },
  { t: 'التلبية', d: 'لبيك اللهم لبيك، لبيك لا شريك لك لبيك، إن الحمد والنعمة لك والملك، لا شريك لك.', tip: 'تبدأ مع الإحرام وتستمر حتى تبدأ الطواف، والمطوف يرددها مع المجموعة.', img: scene('bus-guide') },
  { t: 'الطواف', d: 'سبعة أشواط حول الكعبة، والكعبة عن يسارك. يبدأ كل شوط من الحجر الأسود وينتهي عنده.', tip: 'المطوف يعدّ الأشواط مع المجموعة، ويمكن أداؤه بالكرسي المتحرك.', img: scene('tawaf-flag') },
  { t: 'السعي', d: 'سبعة أشواط تبدأ من الصفا وتنتهي بالمروة. الذهاب شوط، والعودة شوط.', tip: 'بين العلمين الأخضرين يُسرع الرجال لمن استطاع، ويمكن الاستراحة عند الحاجة.', img: scene('saee-lights') },
  { t: 'الحلق أو التقصير', d: 'يحلق الرجل رأسه أو يقصّر شعره، وتقصّر المرأة قدر أنملة، وبذلك تتم العمرة.', tip: 'اتفق مع المشرف على مكان التجمع قبل أن تتحرك.', img: scene('ihram-group') },
];
const sceneOf = t => /طواف/.test(t) ? 'tawaf' : /سعي/.test(t) ? 'saee' : '';
const RX = [186, 202, 218, 234, 250, 266, 282], cx = 320, cy = 300;
const ring = rx => { const ry = rx * .46; return `M${cx} ${cy + ry}A${rx} ${ry} 0 0 0 ${cx} ${cy - ry}A${rx} ${ry} 0 0 0 ${cx} ${cy + ry}`; };
const legY = i => 118 + i * 34;

/* مجسم مبسط للكعبة: ركن الحجر الأسود في المقدمة والباب على يمينه، فالطواف يتحرك عكس عقارب الساعة */
function Kaaba() {
  return <g className="kb">
    <path className="kb-hijr" d="M424 298C462 290 474 262 440 240" />
    <path className="kb-base" d="M320 356 206 300 320 244 434 300Z" />
    <path className="kb-l" d="M320 346 214 294V148L320 200Z" /><path className="kb-r" d="M320 346 426 294V148L320 200Z" />
    <path className="kb-top" d="M320 200 214 148 320 96 426 148Z" />
    <path className="kb-band" d="M320 238 214 186V172L320 224ZM320 238 426 186V172L320 224Z" />
    <path className="kb-door" d="M342 322V258L368 245V309Z" />
    <path className="kb-stone" d="M320 326l-6-3v-11l6 3 6-3v11Z" />
  </g>;
}
function Walk({ kind }) {
  const total = 7, [done, setDone] = useState(0), [p, setP] = useState(0), run = useRef(0), dot = useRef(null), line = useRef(null);
  useEffect(() => () => cancelAnimationFrame(run.current), []);
  const busy = p > 0;
  function next() {
    if (busy) return; if (done === total) return setDone(0);
    if (calm()) return setDone(done + 1);
    const t0 = performance.now(), tick = t => { const x = Math.min(1, (t - t0) / 2200); if (x < 1) { setP(Math.max(.001, x)); run.current = requestAnimationFrame(tick); } else { setP(0); setDone(n => n + 1); } };
    run.current = requestAnimationFrame(tick);
  }
  const leg = Math.min(done, total - 1), back = leg % 2 === 1, x0 = 540, x1 = 100, y = legY(leg);
  // النقطة بتمشي على نفس المسار: الطواف على الحلقة، والسعي بين الجبلين
  const a = Math.PI / 2 - p * Math.PI * 2, rx = RX[leg];
  const pos = kind === 'tawaf' ? [cx + rx * Math.cos(a), cy + rx * .46 * Math.sin(a)] : [back ? x1 + (x0 - x1) * p : x0 - (x0 - x1) * p, y];
  const start = kind === 'tawaf' ? [cx, cy + RX[leg] * .46] : [back ? x1 : x0, y], [dx, dy] = done === total ? (kind === 'tawaf' ? [cx, cy + RX[6] * .46] : [x1, legY(6)]) : busy ? pos : start;
  const names = kind === 'tawaf' ? 'الحجر الأسود إلى الحجر الأسود' : back ? 'المروة إلى الصفا' : 'الصفا إلى المروة';
  return (
    <div className="rt-walk">
      <svg viewBox="0 0 640 450" role="img" aria-label={kind === 'tawaf' ? 'رسم مبسط للكعبة ومسار الطواف عكس عقارب الساعة' : 'رسم مبسط لمسار السعي بين الصفا والمروة'}>
        {kind === 'tawaf' ? <>
          {RX.map((rx, i) => <g key={rx}><path className="rt-ring" d={ring(rx)} /><path className="rt-go" pathLength="1" d={ring(rx)} strokeDasharray={`${i < done ? 1 : i === done ? p : 0} 1`} style={{ opacity: i < done || (i === done && busy) ? 1 : 0 }} /></g>)}
          <circle ref={dot} className="rt-dot" cx={dx} cy={dy} r="9" /><Kaaba />
          <text x="320" y="444">بداية كل شوط عند الحجر الأسود</text>
        </> : <>
          <rect className="rt-green" x="368" y="98" width="84" height="248" /><text x="410" y="378">العلمان الأخضران</text>
          {RX.map((_, i) => { const l = i % 2 === 0, f = i < done ? 1 : i === done ? p : 0; return <g key={i} ref={line}><path className="rt-ring" d={`M${x0} ${legY(i)}H${x1}`} /><path className="rt-go" d={l ? `M${x0} ${legY(i)}H${x0 - (x0 - x1) * f}` : `M${x1} ${legY(i)}H${x1 + (x0 - x1) * f}`} style={{ opacity: f ? 1 : 0 }} /></g>; })}
          <path className="rt-hill" d="M556 356c0-120 10-262 34-262s34 142 34 262ZM16 356c0-120 10-262 34-262s34 142 34 262Z" />
          <text x="590" y="78">الصفا</text><text x="50" y="78">المروة</text><circle ref={dot} className="rt-dot" cx={dx} cy={dy} r="9" />
        </>}
      </svg>
      <div className="rt-ctl"><p aria-live="polite"><b>{done === total ? 7 : done + 1}</b><span>{done === total ? <T>اكتملت سبعة أشواط</T> : <><T>الشوط من</T> {names}</>}</span></p>
        <button type="button" className="btn btn-gold" onClick={next} disabled={busy}>{done === total ? <T>من البداية</T> : done ? <T>الشوط التالي</T> : <T>ابدأ الشوط الأول</T>}</button></div>
    </div>
  );
}
export function Rites() {
  const rows = rowsOf('umrah-rites', rites, 1), [i, setI] = useState(2), r = rows[Math.min(i, rows.length - 1)], kind = sceneOf(r.t);
  return (
    <Sec k="umrah-rites-live" className="rt" id="rites" tabIndex={-1}>
      <div className="wrap">
        <Head t="مناسك العمرة، قبل أن تعيشها" d="اختر خطوة لترى معناها ومكانها. وفي الطواف والسعي، تحرّك مع كل شوط بنفسك." />
        <div className="rt-tabs" role="tablist" aria-label="خطوات العمرة">{rows.map((x, n) => <button key={x.id} type="button" role="tab" aria-selected={x === r} className={x === r ? 'on' : ''} onClick={() => setI(n)}><i>{n + 1}</i>{x.t}</button>)}</div>
        <div className={'rt-stage' + (kind ? '' : ' photo')} key={r.id} {...at(r)}>
          {kind && <Walk kind={kind} />}
          <div className="rt-side"><Pic src={r.img} p={pathOf(r, 'img')} alt="" loading="lazy" />
            <div><h3><R o={r} f="t" /></h3><p className={/^لبيك/.test(r.d) ? 'rt-say' : ''}><R o={r} f="d" /></p>{r.tip && <p className="rt-tip"><Icon name="users" size={19} /><span><R o={r} f="tip" /></span></p>}</div></div>
        </div>
        <p className="pg-note"><T>شرح تعريفي مختصر، والرسم لتوضيح الاتجاه فقط. مرشد المجموعة هو مرجعك في الأحكام والتفاصيل.</T></p>
        <Add to="lists.umrah-rites" label="خطوة" />
      </div>
    </Sec>
  );
}
