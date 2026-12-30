import React, { useEffect, useRef, useState } from 'react';
import { T, R, Pic, Sec, Add, list, rowsOf, at, pathOf } from '../editable';
import { content } from '../content';
import { Icon, waLink } from '../ui';
import { rites, hajjDays } from '../data';
import { Duas, Tally, duas } from '../pages/Tools';
import { Sheet, TripPick } from './shared';

/* أثناء الرحلة: محطة واحدة على الشاشة، ومعاها الأداة اللي تحتاجها فيها. نفس نصوص المناسك المراجعة (تتعدل من لوحة مريم). */
const helpers = [[/طواف|النحر/, 'tawaf'], [/السعي/, 'sai'], [/الإحرام|التروية/, 'talbiyah'], [/عرفة/, 'arafah']];
const duaFor = { talbiyah: /التلبية/, arafah: /عرفة/ };
function Helper({ step }) {
  const kind = helpers.find(([re]) => re.test(step.t))?.[1]; if (!kind) return null;
  if (kind === 'tawaf' || kind === 'sai') return <div className="rw-tool"><Tally key={kind} start={kind === 'sai' ? 'السعي' : 'الطواف'} /></div>;
  const d = rowsOf('tools-duas', duas, 1).find(x => duaFor[kind].test(x.t)); if (!d) return null;
  return <blockquote className="rw-dua" {...at(d)}><small><R o={d} f="t" /></small><R o={d} f="d" /></blockquote>;
}

function Journey({ state, setState }) {
  const hajj = state.type === 'hajj', rows = hajj ? rowsOf('guide-hajj-days', hajjDays, 1) : rowsOf('umrah-rites', rites, 1), key = hajj ? 'hajj' : 'umrah';
  const i = Math.min(state.step[key] || 0, rows.length - 1), x = rows[i], rail = useRef(null);
  const to = n => setState(s => ({ ...s, step: { ...s.step, [key]: Math.max(0, Math.min(rows.length - 1, n)) } }));
  useEffect(() => { const r = rail.current, b = r?.children[i]; if (b && r.scrollWidth > r.clientWidth) { const p = r.getBoundingClientRect(), q = b.getBoundingClientRect(); r.scrollBy({ left: q.left + q.width / 2 - p.left - p.width / 2, behavior: 'smooth' }); } }, [i, key]);
  return (
    <div className="rw">
      <ol className="rw-rail" ref={rail} style={{ '--n': rows.length }}>
        {rows.map((r, n) => <li key={r.id} className={n === i ? 'on' : n < i ? 'past' : ''}><button type="button" aria-current={n === i ? 'step' : undefined} onClick={() => to(n)}><i>{n + 1}</i><span><R o={r} f="t" /></span></button></li>)}
      </ol>
      <article className="rw-step" key={key + i} {...at(x)}>
        <figure><Pic src={x.img} p={pathOf(x, 'img')} alt="" decoding="async" /></figure>
        <div>
          {x.day && <p className="rw-day"><R o={x} f="day" /></p>}
          <h2><R o={x} f="t" /></h2>
          <p className="rw-text"><R o={x} f="d" /></p>
          {x.tip && <p className="rw-tip"><R o={x} f="tip" /></p>}
          <Helper step={x} />
          <nav className="rw-nav" aria-label="التنقل بين المحطات">
            <button type="button" className="btn btn-line lg" disabled={!i} onClick={() => to(i - 1)}><T>السابق</T></button>
            {i < rows.length - 1 ? <button type="button" className="btn btn-gold lg" onClick={() => to(i + 1)}><T>التالي:</T> {rows[i + 1].t}</button> : <span className="rw-end"><T>تقبّل الله منك.</T></span>}
          </nav>
        </div>
      </article>
      <Add to={'lists.' + (hajj ? 'guide-hajj-days' : 'umrah-rites')} label="محطة" />
      <p className="rw-note"><T>المحتوى للتعريف العام وليس فتوى. يُرجع لأهل العلم ولمرشد المجموعة في التفاصيل الشرعية.</T></p>
    </div>
  );
}

const about = { tally: 'عُدّ أشواطك بلمسة', prayer: 'مكة والمدينة اليوم، بتقويم أم القرى', duas: 'التلبية ودعاء كل موضع', card: 'الفندق والمشرف والخط الساخن', ihram: 'الخطوات والمحظورات والمواقيت', docs: 'الأوراق ونصائح الطريق', health: 'الحر والمشي وأرقام الطوارئ', glossary: 'كلمات تسمعها هناك', quiz: 'ثمانية أسئلة قبل أن تسافر', faq: 'أكثر ما نُسأل عنه', countdown: 'كم بقي على الموعد', currency: 'الريال بالجنيه' };
export function toolList(Prayer, extras) {
  return [['tally', 'compass', 'عداد الطواف والسعي', Tally], ['prayer', 'clock', 'مواقيت الصلاة', Prayer], ['duas', 'moon', 'الأدعية والأذكار', Duas], ...extras];
}
export function During({ state, setState, tools, tool, setTool, card }) {
  const [more, setMore] = useState(false);
  const rows = tools.filter(([k]) => state.type !== 'madinah' || !['tally', 'ihram'].includes(k)), main = rows.filter(([k]) => ['tally', 'prayer', 'duas'].includes(k)), rest = rows.filter(r => !main.includes(r));
  const Row = ([k, ic, t]) => <li key={k}><button type="button" onClick={() => setTool(k)}><Icon name={ic} size={26} /><span><b><T>{t}</T></b><small><T>{about[k] || ''}</T></small></span></button></li>;
  return (
    <>
      <Sec k="companion-journey" className="rw-sec">
        <div className="wrap">
          <header className="gd-head"><h1><T>أثناء الرحلة</T></h1><TripPick compact value={state.type} onPick={k => setState(s => ({ ...s, type: k }))} /></header>
          {state.type === 'hajj' || state.type === 'umrah' ? <Journey state={state} setState={setState} /> : <p className="gd-choose">{state.type ? <T>لزيارة المدينة محطات خاصة بها، تجدها في مرحلة «في المدينة المنورة».</T> : <T>اختر رحلتك لتظهر لك محطاتها.</T>}</p>}
        </div>
      </Sec>
      <Sec k="companion-tools" className="tls-sec">
        <div className="wrap">
          <h2><T>ما تحتاجه الآن</T></h2>
          <ul className="tls main">{main.map(Row)}<li><button type="button" onClick={card}><Icon name="id" size={26} /><span><b><T>بطاقتي</T></b><small><T>{about.card}</T></small></span></button></li></ul>
          <button type="button" className="tls-more" aria-expanded={more} onClick={() => setMore(v => !v)}><T>إرشادات وأدوات أخرى</T></button>
          {more && <ul className="tls">{rest.map(Row)}</ul>}
          <p className="tls-ask"><T>لم تجد ما تبحث عنه؟</T> <a href={waLink('السلام عليكم، عندي استفسار عن رحلتي من الموقع الإلكتروني.')} target="_blank" rel="noreferrer"><T>اسأل فريق الدهمة على واتساب</T></a></p>
        </div>
      </Sec>
    </>
  );
}
export function ToolSheet({ tools, tool, close, start }) {
  const x = tools.find(([k]) => k === tool); if (!x) return null; const Panel = x[3];
  return <Sheet title={x[2]} close={close} className="tls-sheet"><Panel start={start} /></Sheet>;
}

/* في المدينة: نفس مزارات صفحة المدينة (من اللوحة)، مختصرة */
export function Madinah() {
  const rows = list('madinah', (content.madinah || []).filter(x => x.enabled && x.image)), [i, setI] = useState(0), x = rows[Math.min(i, rows.length - 1)];
  return (
    <Sec k="companion-madinah" className="mdn-sec">
      <div className="wrap">
        <header className="gd-head"><h1><T>في المدينة المنورة</T></h1></header>
        {x && <div className="mdn">
          <figure key={x.id}><Pic src={x.image} p={pathOf(x, 'image')} alt={x.title} decoding="async" /></figure>
          <ul>{rows.map((r, n) => <li key={r.id} className={r === x ? 'on' : ''} {...at(r)}><button type="button" aria-expanded={r === x} onClick={() => setI(n)}><R o={r} f="title" /></button>{r === x && <p><R o={r} f="summary" /></p>}</li>)}</ul>
        </div>}
        <a className="btn btn-gold lg" href="#/madinah"><T>صفحة المدينة المنورة كاملة</T></a>
      </div>
    </Sec>
  );
}
