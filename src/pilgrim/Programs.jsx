import React, { useEffect, useRef, useState } from 'react';
import { editing, resolveMedia } from '../content';
import { T, R, Pic, Sec, Add, at, pathOf } from '../editable';
import { Icon } from '../ui';
import { Lightbox } from '../Lightbox';
import { RequestBox } from '../RequestBox';
import { useFavorites } from '../account';
import { track } from '../request';
import { programLevels, availabilities, labelOf, nightsOf, lengthOf, lengthBands, filterPrograms, budgetSteps, bookable, cairoToday } from '../programs';
import { usePrograms, hashParam, setHashParam, dateText, monthText, goTo } from './util';
import { Head } from './parts';
import { peopleText, nightsText } from './draft';
import { Count } from './Builder';

const num = n => new Intl.NumberFormat('en-US').format(n);
const nights = p => [p.nightsMakkah && num(p.nightsMakkah) + ' في مكة', p.nightsMadinah && num(p.nightsMadinah) + ' في المدينة'].filter(Boolean).join('، ');
// الخانة الفاضية عند مريم مابتظهرش للزائر خالص
const facts = p => [
  ['السفر', dateText(p.startDate)], ['العودة', dateText(p.returnDate)], ['المدة', p.duration || (lengthOf(p) ? nightsText(lengthOf(p)) : '')], ['الليالي', nights(p)],
  ['فندق مكة', p.hotelMakkah], ['فندق المدينة', p.hotelMadinah], ['مستوى الإقامة', labelOf(programLevels, p.level)], ['الغرف', p.roomType], ['المخيمات', p.camp], ['الطيران', p.airline], ['الانتقالات', p.transport],
].filter(x => x[1]);

function Save({ id, fav, wide }) {
  const on = fav.has('trip:' + id);
  return <button type="button" className={'pgm-save' + (on ? ' on' : '') + (wide ? ' wide' : '')} aria-pressed={on} onClick={() => fav.toggle('trip:' + id)}><Icon name="heart" size={20} fill={on} />{on ? <T>محفوظ</T> : <T>احفظ البرنامج</T>}</button>;
}
function Details({ p, kind, fav, onClose }) {
  const ref = useRef(null), [shot, setShot] = useState(null), [adults, setAdults] = useState(2), [kids, setKids] = useState(0), ok = bookable(p, cairoToday());
  useEffect(() => { ref.current?.showModal(); track('program', '/trip/' + p.id); }, []);
  const shots = [...new Set([p.image, ...p.photos, p.brochure].filter(Boolean))].map(src => ({ src, title: src === p.brochure ? 'بروشور ' + p.title : p.title }));
  const build = () => ({ kind, people: adults + kids, when: dateText(p.startDate), program: p.title, reference: 'trip/' + p.id, details: { 'المسافرون': peopleText(adults, kids), 'السعر المنشور': p.price } });
  return (
    <dialog ref={ref} className="pgm-dialog" onClose={onClose} onClick={e => { if (e.target === ref.current) ref.current.close(); }} aria-labelledby="pgm-d-title">
      <button type="button" className="lbx-x" onClick={() => ref.current.close()} aria-label="إغلاق"><Icon name="close" size={22} /></button>
      {shots.length > 0 && <div className={'pgm-d-pics n' + Math.min(3, shots.length)}>{shots.slice(0, 3).map((s, i) => <button key={s.src} type="button" onClick={() => setShot(i)} aria-label="تكبير الصورة"><img src={resolveMedia(s.src)} alt="" />{i === 2 && shots.length > 3 && <span>{num(shots.length - 3)} +</span>}</button>)}</div>}
      <div className="pgm-d-body">
        <div>
          <p className={'pgm-state ' + p.availability}>{labelOf(availabilities, p.availability)}</p>
          <h2 id="pgm-d-title">{p.title}</h2>
          {p.summary && <p className="pgm-d-lead">{p.summary}</p>}
          <dl className="pgm-facts">{facts(p).map(([l, v]) => <div key={l}><dt>{l}</dt><dd>{v}</dd></div>)}</dl>
          {p.includes?.length > 0 && <><h3><T>يشمل البرنامج</T></h3><ul className="ticks">{p.includes.map(x => <li key={x}><Icon name="check" />{x}</li>)}</ul></>}
          {p.details && <><h3><T>تفاصيل البرنامج</T></h3><p className="pgm-d-text">{p.details}</p></>}
          {p.brochure && <button type="button" className="pg-link" onClick={() => setShot(shots.findIndex(s => s.src === p.brochure))}><T>افتح البروشور</T></button>}
          {p.video && <video controls playsInline preload="none" src={resolveMedia(p.video)} poster={p.image ? resolveMedia(p.image) : undefined} />}
        </div>
        <aside>
          <p className="pgm-price">{p.price ? <><small><T>السعر المنشور</T></small><b>{p.price}</b></> : <b className="ask"><T>السعر يصلك في عرض مكتوب</T></b>}</p>
          <Save id={p.id} fav={fav} wide />
          {ok ? <><h3><T>اطلب هذا البرنامج</T></h3>
            <Count v={adults} set={setAdults} min={1} max={40} label="البالغون" /><Count v={kids} set={setKids} min={0} max={20} label="الأطفال" />
            <RequestBox build={build} source={kind + '-program'} /></>
            : <p className="pgm-full"><T>اكتمل العدد في هذا البرنامج. يمكنك تصميم رحلة بموعد آخر وسنرد عليك بالمتاح.</T> <button type="button" className="pg-link" onClick={() => { ref.current.close(); goTo('planner'); }}><T>صمّم رحلتك</T></button></p>}
        </aside>
      </div>
      {shot !== null && <Lightbox items={shots} index={shot} setIndex={setShot} />}
    </dialog>
  );
}
function Compare({ rows, onClose, onOpen }) {
  const ref = useRef(null); useEffect(() => { ref.current?.showModal(); }, []);
  const labels = [...new Set(rows.flatMap(p => facts(p).map(f => f[0])))];
  return <dialog ref={ref} className="pgm-dialog pgm-cmp" onClose={onClose} aria-label="مقارنة البرامج"><button type="button" className="lbx-x" onClick={() => ref.current.close()} aria-label="إغلاق"><Icon name="close" size={22} /></button>
    <h2><T>مقارنة البرامج</T></h2>
    <div className="pgm-cmp-scroll" tabIndex={0}><table><thead><tr><td />{rows.map(p => <th key={p.id} scope="col">{p.title}</th>)}</tr></thead><tbody>
      {[['السعر', p => p.price || 'يصلك في عرض مكتوب'], ['التوفر', p => labelOf(availabilities, p.availability)], ...labels.map(l => [l, p => facts(p).find(f => f[0] === l)?.[1] || 'غير محدد']), ['يشمل', p => p.includes.join('، ') || 'غير محدد']].map(([l, f]) => <tr key={l}><th scope="row">{l}</th>{rows.map(p => <td key={p.id}>{f(p)}</td>)}</tr>)}
      <tr><td />{rows.map(p => <td key={p.id}><button type="button" className="btn btn-gold" onClick={() => { ref.current.close(); onOpen(p.id); }}><T>التفاصيل والطلب</T></button></td>)}</tr>
    </tbody></table></div></dialog>;
}

export function Programs({ kind, title, lead }) {
  const all = usePrograms(kind), fav = useFavorites();
  const [f, setF] = useState({ month: '', level: '', length: '', budget: 0, mine: false }), [open, setOpen] = useState(() => hashParam('program')), [cmp, setCmp] = useState([]), [comparing, setComparing] = useState(false);
  useEffect(() => { const on = () => setOpen(hashParam('program')); addEventListener('hashchange', on); return () => removeEventListener('hashchange', on); }, []);
  const show = id => { setOpen(id); setHashParam('program', id); }, close = () => { setOpen(null); setHashParam('program', ''); };
  const current = all.find(p => p.id === open), budgets = budgetSteps(all);
  const months = [...new Set(all.map(p => p.startDate?.slice(0, 7)).filter(Boolean))].sort(), levels = programLevels.filter(l => all.some(p => p.level === l.key)), bands = lengthBands.filter(b => all.some(p => lengthOf(p) >= b[2] && lengthOf(p) <= b[3]));
  const shown = filterPrograms(all, { ...f, saved: f.mine ? fav.favorites : null }), filtered = f.month || f.level || f.length || f.budget || f.mine;
  const pick = id => setCmp(c => c.includes(id) ? c.filter(x => x !== id) : c.length < 3 ? [...c, id] : c);
  const sel = (label, key, options, any) => options.length > 1 && <label><T>{label}</T><select value={f[key]} onChange={e => setF({ ...f, [key]: key === 'budget' ? +e.target.value : e.target.value })}><option value={key === 'budget' ? 0 : ''}>{any}</option>{options.map(([v, l]) => <option key={v} value={v}>{l}</option>)}</select></label>;
  return (
    <Sec k={kind + '-programs'} className="pgm" id="programs" tabIndex={-1} noadd>
      <div className="wrap">
        {title && <Head t={title} d={lead} />}
        {(all.length > 3 || filtered) && <div className="pgm-filters">
          {sel('شهر السفر', 'month', months.map(m => [m, monthText(m)]), 'كل المواعيد')}{sel('المستوى', 'level', levels.map(l => [l.key, l.label]), 'كل المستويات')}
          {sel('المدة', 'length', bands.map(b => [b[0], b[1]]), 'كل المدد')}{sel('الميزانية', 'budget', budgets.map(b => [b, 'حتى ' + num(b)]), 'كل الأسعار')}
          <button type="button" className={'pgm-mine' + (f.mine ? ' on' : '')} aria-pressed={f.mine} onClick={() => setF({ ...f, mine: !f.mine })}><Icon name="heart" size={18} fill={f.mine} /><T>المحفوظة فقط</T></button>
        </div>}
        <ul className="pgm-list">
          {shown.map(p => (
            <li key={p.id} {...at(p)} className="pgm-row">
              <button type="button" className="pgm-pic" onClick={() => show(p.id)} aria-label={'تفاصيل ' + p.title}>{p.image ? <Pic src={p.image} p={pathOf(p, 'image')} alt="" loading="lazy" /> : <Icon name="kaaba" size={48} />}</button>
              <div className="pgm-main">
                <p className={'pgm-state ' + p.availability}>{labelOf(availabilities, p.availability)}{editing && !p.enabled && ' (مخفي عن الزوار)'}</p>
                <h3><R o={p} f="title" /></h3>
                {p.startDate && <p className="pgm-when">{dateText(p.startDate)}{p.returnDate && <> <T>حتى</T> {dateText(p.returnDate)}</>}</p>}
                <dl className="pgm-facts">{facts(p).filter(x => !['السفر', 'العودة'].includes(x[0])).slice(0, 6).map(([l, v]) => <div key={l}><dt>{l}</dt><dd>{v}</dd></div>)}</dl>
              </div>
              <div className="pgm-act">
                <p className="pgm-price">{p.price ? <b><R o={p} f="price" /></b> : <b className="ask"><T>السعر في عرض مكتوب</T></b>}</p>
                <button type="button" className="btn btn-gold lg block" onClick={() => show(p.id)}><T>التفاصيل والطلب</T></button>
                <Save id={p.id} fav={fav} />
                {all.length > 1 && <label className="pgm-cmp-in"><input type="checkbox" checked={cmp.includes(p.id)} disabled={cmp.length > 2 && !cmp.includes(p.id)} onChange={() => pick(p.id)} /><T>أضف للمقارنة</T></label>}
              </div>
            </li>
          ))}
        </ul>
        {!shown.length && <div className="pgm-empty">
          <Pic src={kind === 'hajj' ? 'real/scenes/group-haram.jpg' : 'real/p2-03.jpg'} k="empty" alt="" loading="lazy" />
          <div>{all.length ? <><h3><T>لا يوجد برنامج بهذه الاختيارات</T></h3><p><T>غيّر الفلاتر، أو صمّم رحلتك وسنرد عليك بالمتاح.</T></p></> : <><h3><T>البرامج القادمة تُعلن هنا فور اعتمادها</T></h3><p><T>لا يوجد برنامج منشور الآن. اكتب لنا ما يناسبك، ويرد عليك الفريق بعرض مكتوب بالموعد والفنادق والسعر.</T></p></>}
            <div className="pg-row">{filtered && <button type="button" className="btn btn-ghost" onClick={() => setF({ month: '', level: '', length: '', budget: 0, mine: false })}><T>اعرض كل البرامج</T></button>}<button type="button" className="btn btn-gold lg" onClick={() => goTo('planner')}><T>صمّم رحلتك بنفسك</T></button></div></div>
        </div>}
        {cmp.length > 0 && <div className="pgm-cmpbar" role="status"><span>{num(cmp.length)} <T>للمقارنة</T></span><button type="button" className="btn btn-gold" disabled={cmp.length < 2} onClick={() => setComparing(true)}>{cmp.length < 2 ? <T>اختر برنامجًا آخر</T> : <T>قارن الآن</T>}</button><button type="button" className="pg-link" onClick={() => setCmp([])}><T>إلغاء</T></button></div>}
        <Add to="trips" label="برنامج" />
      </div>
      {current && <Details key={current.id} p={current} kind={kind} fav={fav} onClose={close} />}
      {comparing && <Compare rows={all.filter(p => cmp.includes(p.id))} onClose={() => setComparing(false)} onOpen={show} />}
    </Sec>
  );
}
