import React, { useEffect, useRef, useState } from 'react';
import { T, Sec } from '../editable';
import { Icon } from '../ui';
import { MINE, AMANA, intents, useSaved, fromLink, uid, wa, Reader } from '../pages/GuideBag';
import { saveFile, toView, calm } from './shared';

/* «دعوات أحملها معي»: دفتر حقيقي بيتفتح. الصفحة اليمين دعواتي، والشمال أمانات الناس.
   كل حاجة محفوظة على جهاز الزائر بس (نفس مفاتيح الدفتر القديم)، ومفيش أي طلب للسيرفر من هنا. */
function Lines({ rows, put, who }) {
  return (
    <ul className="jb-lines">
      {rows.map(x => (
        <li key={x.id} className={x.done ? 'done' : ''}>
          <button type="button" className="jb-tick" aria-pressed={!!x.done} aria-label={x.done ? 'دعوت بها' : 'علّم أنك دعوت بها'} onClick={() => put(rows.map(y => y.id === x.id ? { ...y, done: !y.done } : y))}>{x.done && <Icon name="check" size={16} />}</button>
          <p>{who && x.who && <b>{x.who}</b>}{x.t}</p>
          <button type="button" className="jb-del" onClick={() => put(rows.filter(y => y.id !== x.id))} aria-label="امسح هذا السطر"><Icon name="close" size={16} /></button>
        </li>
      ))}
    </ul>
  );
}

export function Journal({ state, start = false }) {
  const [mine, setMine] = useSaved(MINE), [amana, setAmana] = useSaved(AMANA);
  const [gift, setGift] = useState(fromLink), [open, setOpen] = useState(() => start || !!fromLink()), [page, setPage] = useState(() => fromLink() ? 'amana' : 'mine');
  const [t, setT] = useState(''), [who, setWho] = useState(''), [req, setReq] = useState(''), [from, setFrom] = useState(''), [ask, setAsk] = useState('');
  const [reading, setReading] = useState(false), [copied, setCopied] = useState(false);
  const book = useRef(null);
  useEffect(() => { const f = () => { const g = fromLink(); if (g) { setGift(g); setOpen(true); setPage('amana'); } }; addEventListener('hashchange', f); return () => removeEventListener('hashchange', f); }, []);
  useEffect(() => { if (start) setOpen(true); }, [start]);
  const items = [...mine.map(x => ({ ...x, kind: 'mine' })), ...amana.map(x => ({ ...x, kind: 'amana' }))], said = items.filter(x => x.done).length;
  const mark = x => { const f = r => r.map(y => y.id === x.id ? { ...y, done: !y.done } : y); x.kind === 'amana' ? setAmana(f(amana)) : setMine(f(mine)); };
  const addMine = e => { e.preventDefault(); const v = t.trim().slice(0, 500); if (v) { setMine([...mine, { id: uid(), t: v, done: false }]); setT(''); } };
  const addAmana = e => { e.preventDefault(); const v = req.trim().slice(0, 500); if (v) { setAmana([...amana, { id: uid(), who: who.trim().slice(0, 60), t: v, done: false }]); setWho(''); setReq(''); } };
  const clean = () => { setGift(null); history.replaceState(null, '', '#/guide'); };
  const keepGift = () => { if (!amana.some(x => x.t === gift.t && x.who === gift.who)) setAmana([...amana, { id: uid(), who: gift.who, t: gift.t, done: false }]); clean(); };
  const asText = () => [mine.length ? 'أدعيتي:\n' + mine.map((x, i) => `${i + 1}. ${x.t}`).join('\n') : '', amana.length ? 'أمانة الدعاء:\n' + amana.map((x, i) => `${i + 1}. ${x.who ? x.who + ': ' : ''}${x.t}`).join('\n') : ''].filter(Boolean).join('\n\n');
  const copy = async () => { try { await navigator.clipboard.writeText(asText()); setCopied(true); setTimeout(() => setCopied(false), 2200); } catch { /* المتصفح رافض النسخ */ } };
  const link = location.origin + location.pathname + '#/guide?tab=mine&from=' + encodeURIComponent(from.trim()) + '&dua=' + encodeURIComponent(ask.trim());
  const send = `السلام عليكم، دي أمانة دعاء ليك وانت هناك:\n«${ask.trim()}»${from.trim() ? '\n' + from.trim() : ''}\n\nافتح الرابط وهتتحفظ عندك في دفتر الدعوات في دليل الدهمة:\n${link}`;
  const show = () => { setOpen(true); setTimeout(() => toView(book.current, 'center'), calm() ? 0 : 120); };

  return (
    <Sec k="companion-prayers" className={'jb-sec' + (open ? ' open' : '')} id="gd-duas">
      <div className="wrap">
        <div className="jb-head">
          <div>
            <h2><T>دعوات أحملها معي</T></h2>
            <p><T>اكتب ما في قلبك، وما أوصاك به أهلك، واقرأه بخط كبير وأنت هناك.</T></p>
            <p className="jb-priv"><Icon name="shield" size={18} /> <T>ما تكتبه يبقى على جهازك وحدك، ولا يصل إلينا.</T></p>
            {!open && <button type="button" className="btn btn-gold lg" onClick={show}><T>افتح الدفتر</T></button>}
          </div>
          {!open && <button type="button" className="jb-shut" onClick={show} aria-label="افتح دفتر الدعوات"><img src="images/bag/journal.webp" width="747" height="700" alt="" loading="lazy" decoding="async" /></button>}
        </div>
        {open && <>
          {gift && <div className="jb-gift" role="status"><p><b>{gift.who ? 'وصلتك أمانة دعاء من ' + gift.who : 'وصلتك أمانة دعاء'}</b>«{gift.t}»</p><div><button type="button" className="btn btn-gold" onClick={keepGift}><T>احفظها في الدفتر</T></button><button type="button" className="btn btn-line" onClick={clean}><T>لا، شكرًا</T></button></div></div>}
          <div className="jb-marks" role="group" aria-label="صفحات الدفتر">
            <button type="button" aria-pressed={page === 'mine'} className={page === 'mine' ? 'on' : ''} onClick={() => setPage('mine')}><T>أدعيتي</T> <small>{mine.length || ''}</small></button>
            <button type="button" aria-pressed={page === 'amana'} className={page === 'amana' ? 'on' : ''} onClick={() => setPage('amana')}><T>أمانة الدعاء</T> <small>{amana.length || ''}</small></button>
          </div>
          <div className={'jb p-' + page} ref={book}>
            <section className="jb-page r">
              <h3><T>أدعيتي</T></h3>
              <form onSubmit={addMine}>
                <textarea rows={2} value={t} maxLength={500} onChange={e => setT(e.target.value)} placeholder="اكتب دعوتك هنا…" aria-label="دعوة جديدة" />
                <div className="jb-ideas" role="group" aria-label="أفكار تبدأ بها">{intents.map(x => <button key={x} type="button" onClick={() => setT(v => (v ? v + ' ' : '') + x + ' ')}>{x}</button>)}</div>
                <button type="submit" className="btn btn-gold" disabled={!t.trim()}><T>اكتبها في الدفتر</T></button>
              </form>
              <Lines rows={mine} put={setMine} />
              {!mine.length && <p className="jb-none"><T>أول سطر في انتظارك.</T></p>}
            </section>
            <section className="jb-page l">
              <h3><T>أمانة الدعاء</T></h3>
              <form onSubmit={addAmana}>
                <input value={who} maxLength={60} onChange={e => setWho(e.target.value)} placeholder="اسم من أوصاك" aria-label="اسم صاحب الأمانة" />
                <textarea rows={2} value={req} maxLength={500} onChange={e => setReq(e.target.value)} placeholder="بماذا أوصاك أن تدعو له؟" aria-label="الدعوة المطلوبة" />
                <button type="submit" className="btn btn-gold" disabled={!req.trim()}><T>احفظ الأمانة</T></button>
              </form>
              <Lines rows={amana} put={setAmana} who />
              {!amana.length && <p className="jb-none"><T>اكتب أسماء من أوصوك بالدعاء، حتى لا تنسى أحدًا.</T></p>}
            </section>
            <i className="jb-lid" aria-hidden="true"><b>دعوات</b><span>أحملها معي</span></i>
          </div>
          <div className="jb-bar">
            <button type="button" className="btn btn-gold lg" disabled={!items.length} onClick={() => setReading(true)}><T>اقرأها بخط كبير</T></button>
            {items.length > 0 && <p><b dir="ltr">{said} / {items.length}</b> <T>دعوت بها</T></p>}
            <div className="gd-acts">
              <button type="button" disabled={!items.length} onClick={() => saveFile(state, 'duas')}><T>نزّل الدفتر بدون إنترنت</T></button>
              <button type="button" disabled={!items.length} onClick={copy}>{copied ? <T>تم النسخ</T> : <T>انسخ الدعوات</T>}</button>
              {items.length > 0 && <a href={wa(asText())} target="_blank" rel="noreferrer"><T>أرسلها لنفسك على واتساب</T></a>}
              <button type="button" onClick={() => setOpen(false)}><T>اقفل الدفتر</T></button>
            </div>
          </div>
          <details className="gd-more jb-send"><summary><T>قريب منك مسافر؟ أرسل له أمانة دعاء</T></summary>
            <div>
              <p><T>اكتب أمانتك وأرسلها على واتساب. حين يفتح الرابط تُحفظ في دفتره.</T></p>
              <input value={from} maxLength={60} onChange={e => setFrom(e.target.value)} placeholder="اسمك (اختياري)" aria-label="اسمك" />
              <textarea rows={2} value={ask} maxLength={400} onChange={e => setAsk(e.target.value)} placeholder="ادعُ لي بـ…" aria-label="الأمانة" />
              {ask.trim() ? <a className="btn btn-gold" href={wa(send)} target="_blank" rel="noreferrer"><Icon name="whatsapp" size={18} /> <T>أرسلها على واتساب</T></a> : <button type="button" className="btn btn-gold" disabled><T>أرسلها على واتساب</T></button>}
            </div>
          </details>
        </>}
      </div>
      {reading && items.length > 0 && <Reader items={items} close={() => setReading(false)} mark={mark} />}
    </Sec>
  );
}
