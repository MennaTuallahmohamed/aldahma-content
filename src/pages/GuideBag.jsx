import React, { useEffect, useRef, useState } from 'react';
import { T, R, Add, rowsOf, at } from '../editable';
import { Icon, waLink } from '../ui';
import { checklist } from '../data';
import { editing } from '../content';
import { CuteBag, Thing } from './BagArt';

/* أداتين جديدتين في «دليل الحاج والمعتمر»، وكل اللي الزائر بيكتبه بيتحفظ على جهازه بس (localStorage):
   ١) «شنطتي»: شنطة كيوت بتحط فيها الأساسيات بلمسة، والقائمة الكاملة (guide-checklist) مقفولة تحتها ومعاها حاجات من عنده.
   ٢) «أدعيتي وأمانة الدعاء»: دعواته هو، والدعوات اللي أهله وصحابه وصّوه بيها، وقراءة بخط كبير في الحرم،
      ورابط يبعته أي حد لمسافر فتتحفظ الأمانة عنده. */

export const load = (k, d) => { try { const v = JSON.parse(localStorage.getItem(k) || 'null'); return Array.isArray(v) ? v : d; } catch { return d; } };
const keep = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} };
const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
export const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);

/* ==================== شنطتي ==================== */
const more = [
  { g: 'للعبادة', items: ['مصلية سفر خفيفة', 'سبحة أو عدّاد تسبيح', 'مصحف صغير بخط واضح', 'ورقة أدعيتك وأمانات الدعاء'] },
  { g: 'لعينك وراحتك', items: ['نضارتك الطبية ونضارة احتياطي', 'نضارة شمس', 'شمسية خفيفة للحر', 'مروحة يد صغيرة', 'مخدة رقبة للطريق'] },
  { g: 'للحرم والطريق', items: ['كيس قماش صغير للحذاء', 'زجاجة رش ماء', 'كارت الفندق ورقم المشرف', 'محول فيشة بثلاث سنون', 'كمامات ومعقم يدين'] },
];
export const bagDefaults = [...checklist, ...more];
export const bagGroups = () => rowsOf('guide-checklist', bagDefaults, 1);
const icons = { 'الوثائق': 'id', 'الملابس': 'star', 'الصحة': 'shield', 'متفرقات': 'compass', 'للعبادة': 'moon', 'لعينك وراحتك': 'sun', 'للحرم والطريق': 'kaaba', 'حاجاتي': 'pen' };
const DONE = 'dahma_check', OWN = 'dahma_bag_own';

/* الأساسيات اللي بتتحط في الشنطة بلمسة. كل واحدة هي نفسها صف في القائمة الكاملة (بندوّر عليه بكلمة منه)،
   فلو مريم غيّرت نص الصف تفضل مربوطة، ولو مسحته الحاجة بتختفي من هنا. */
const essentials = [
  ['passport', 'الجواز', /جواز/], ['ihram', 'الإحرام', /إحرام/], ['mat', 'المصلية', /مصلي|سجاد/], ['beads', 'السبحة', /سبح/],
  ['quran', 'المصحف', /مصحف/], ['pills', 'الأدوية', /أدوي|دوا/], ['glasses', 'النضارة', /نضار|نظار/], ['duas', 'أدعيتي', /أدعي/],
];
const things = n => n === 1 ? 'حاجة واحدة' : n === 2 ? 'حاجتين' : n <= 10 ? n + ' حاجات' : n + ' حاجة';

// الحاجة بتنط من مكانها لفوق الشنطة، وبعدها بتنزل جواها (gb-peek.drop في guide3.css)
function fly(from, bag) {
  const svg = from.querySelector('svg'); if (!svg || !bag || !svg.animate || calm()) return;
  const a = svg.getBoundingClientRect(), b = bag.getBoundingClientRect(), x = svg.cloneNode(true);
  Object.assign(x.style, { position: 'fixed', left: a.left + 'px', top: a.top + 'px', width: a.width + 'px', height: a.height + 'px', zIndex: 60, pointerEvents: 'none' });
  document.body.append(x);
  const dx = b.left + b.width / 2 - a.left - a.width / 2, dy = b.top - a.top - a.height * .2;
  x.animate([{ transform: 'none' }, { transform: `translate(${dx * .55}px,${dy - 34}px) scale(1.12) rotate(-10deg)`, offset: .62 }, { transform: `translate(${dx}px,${dy}px) rotate(6deg)` }], { duration: 420, easing: 'cubic-bezier(.3,.6,.4,1)' }).finished.catch(() => {}).then(() => x.remove());
}

export function Bag({ go, list = 0, bare = false }) {
  const groups = bagGroups();
  const [done, setDone] = useState(() => load(DONE, []));
  const [own, setOwn] = useState(() => load(OWN, []));
  const [text, setText] = useState(''), [fresh, setFresh] = useState('');
  const [open, setOpen] = useState(editing || list > 0);
  const art = useRef(null);
  useEffect(() => { if (list) setOpen(true); }, [list]); // جاي من البحث على حاجة في القائمة الكاملة
  const all = [...groups, ...(own.length ? [{ id: 'own', g: 'حاجاتي', items: own, own: true }] : [])];
  const keys = all.flatMap(g => g.items.map(i => g.g + '|' + i));
  const ess = essentials.map(([id, name, re]) => ({ id, name, k: groups.flatMap(g => g.items.filter(i => re.test(i)).map(i => g.g + '|' + i))[0] })).filter(x => x.k);
  const packed = ess.filter(x => done.includes(x.k)), miss = ess.filter(x => !done.includes(x.k));
  const full = ess.length > 0 && !miss.length, count = keys.filter(k => done.includes(k)).length;
  const save = n => { setDone(n); keep(DONE, n); };
  const toggle = k => save(done.includes(k) ? done.filter(x => x !== k) : [...done, k]);
  const put = (x, e) => {
    const on = done.includes(x.k); setFresh(on ? '' : x.id); toggle(x.k);
    if (!on) { fly(e.currentTarget, art.current); if (!calm()) art.current?.animate?.([{ transform: 'none' }, { transform: 'scale(1.06,.92)' }, { transform: 'scale(.97,1.04)' }, { transform: 'none' }], { duration: 460, delay: 620, easing: 'ease-out' }); }
  };
  const addOwn = e => { e.preventDefault(); const t = text.trim().slice(0, 80); if (!t) return; if (!own.includes(t)) { const n = [...own, t]; setOwn(n); keep(OWN, n); } setText(''); };
  const dropOwn = t => { const n = own.filter(x => x !== t); setOwn(n); keep(OWN, n); save(done.filter(x => x !== 'حاجاتي|' + t)); };
  const left = all.map(g => { const r = g.items.filter(i => !done.includes(g.g + '|' + i)); return r.length ? `${g.g}: ${r.join('، ')}` : ''; }).filter(Boolean).join('\n');
  return (
    <div className="gx-panel gb">
      {!bare && <div className="gb-top">
        <div className="gb-msg">
          <h2>{full ? <T>شنطتك جاهزة</T> : <T>هنساعدك تحضّر شنطتك</T>}</h2>
          <p role="status">{full ? <T>تقبّل الله منك، وترجع لنا بالسلامة.</T> : packed.length ? `في الشنطة ${things(packed.length)}، وفاضل ${things(miss.length)}.` : <T>اضغط على أي حاجة وهتدخل الشنطة.</T>}</p>
        </div>
        <div className="gb-art" ref={art}><CuteBag packed={packed.map(x => x.id)} fresh={fresh} mood={full ? 'happy' : packed.length ? 'awake' : 'sleep'} /></div>
        <div className="gb-pick">
          <ul className="gb-tray">
            {ess.map(x => { const on = done.includes(x.k); return (
              <li key={x.id}><button type="button" aria-pressed={on} className={on ? 'on' : ''} onClick={e => put(x, e)}>
                <span className="gb-dot"><Thing id={x.id} />{on && <i aria-hidden="true"><Icon name="check" size={15} /></i>}</span><b><T>{x.name}</T></b>
              </button></li>); })}
          </ul>
          <div className="gb-act">
            {full
              ? <a className="btn btn-gold" href={waLink('السلام عليكم، جهّزت شنطتي وأرغب في تأكيد حجز رحلتي.')} target="_blank" rel="noreferrer"><Icon name="whatsapp" size={18} /> <T>أكّد حجزك الآن</T></a>
              : <a className="btn btn-gold" href={waLink('السلام عليكم، بجهّز شنطتي للرحلة، وفاضل لي: ' + miss.map(x => x.name).join('، ') + '.\nممكن تساعدوني؟')} target="_blank" rel="noreferrer"><Icon name="whatsapp" size={18} /> <T>محتاج مساعدة؟ كلّمنا</T></a>}
            <button type="button" className="btn btn-ghost" onClick={() => go?.('mine')}><Icon name="pen" size={18} /> <T>اكتب أدعيتي وأمانة الدعاء</T></button>
          </div>
        </div>
      </div>}
      <details className="gb-all" open={open} onToggle={e => setOpen(e.currentTarget.open)}>
        <summary><span><T>القائمة الكاملة</T></span><em>{count} <T>من</T> {keys.length}</em><i className="gb-chev" aria-hidden="true" /></summary>
        <div className="gb-grid">
          {all.map(g => {
            const n = g.items.filter(i => done.includes(g.g + '|' + i)).length;
            return (
              <div key={g.id} {...(g.own ? {} : at(g))} className={'gb-col' + (n === g.items.length ? ' all' : '')}>
                <header><span className="gb-ic"><Icon name={icons[g.g] || 'bag'} size={22} /></span><h3>{g.own ? <T>حاجاتي</T> : <R o={g} f="g" />}</h3><em dir="ltr">{n}/{g.items.length}</em></header>
                {g.items.map((it, i) => {
                  const k = g.g + '|' + it, on = done.includes(k);
                  return (
                    <div key={k} className={'gb-row' + (on ? ' on' : '')}>
                      <label><input type="checkbox" checked={on} onChange={() => toggle(k)} /><span className="box" aria-hidden="true"><Icon name="check" size={15} /></span><span className="gb-t">{g.own ? it : <R o={g} f={'items.' + i} />}</span>{on && <small className="gb-in"><T>في الشنطة</T></small>}</label>
                      {g.own && <button type="button" className="gb-x" onClick={() => dropOwn(it)} aria-label={'شيل ' + it + ' من القائمة'}><Icon name="close" size={16} /></button>}
                    </div>
                  );
                })}
              </div>
            );
          })}
          <form className="gb-col gb-own" onSubmit={addOwn}>
            <header><span className="gb-ic"><Icon name="plus" size={22} /></span><h3><T>حاجة من عندك</T></h3></header>
            <p><T>جهاز الضغط، دوا معين، هدية لحد… اكتبها وهتتضاف لشنطتك.</T></p>
            <input value={text} onChange={e => setText(e.target.value)} maxLength={80} placeholder="مثلًا: جهاز قياس السكر" aria-label="اسم الحاجة" />
            <button type="submit" className="btn btn-gold" disabled={!text.trim()}><Icon name="plus" size={18} /> <T>ضيفها للشنطة</T></button>
          </form>
        </div>
        <Add to="lists.guide-checklist" label="قائمة" />
        <div className="gb-act">
          {count < keys.length && <a className="btn btn-ghost" href={waLink('السلام عليكم، هذه الأشياء التي لم أجهزها بعد لرحلتي:\n' + left + '\nأرجو مساعدتي.')} target="_blank" rel="noreferrer"><Icon name="whatsapp" size={18} /> <T>أرسل المتبقي لفريقنا</T></a>}
          {count > 0 && <button type="button" className="btn btn-ghost" onClick={() => { setFresh(''); save([]); }}><T>فضّي الشنطة وابدأ من جديد</T></button>}
        </div>
      </details>
    </div>
  );
}

/* ==================== أدعيتي وأمانة الدعاء ==================== */
export const MINE = 'dahma_my_duas', AMANA = 'dahma_amanat';
export const intents = ['لوالديّ', 'لأهل بيتي', 'لأولادي', 'بالشفاء', 'بالرزق والبركة', 'بالقبول'];
export function useSaved(key) {
  const [rows, setRows] = useState(() => load(key, []).filter(x => x && typeof x.t === 'string'));
  return [rows, n => { setRows(n); keep(key, n); }];
}
// رابط أمانة جاي من حد: ‎#/guide?tab=mine&from=...&dua=...
export const fromLink = () => { const q = new URLSearchParams(location.hash.split('?')[1] || ''), t = (q.get('dua') || '').trim(); return t ? { who: (q.get('from') || '').trim().slice(0, 60), t: t.slice(0, 500) } : null; };
export const wa = text => 'https://wa.me/?text=' + encodeURIComponent(text);

export function Reader({ items, close, mark }) {
  const d = useRef(null), [i, setI] = useState(0);
  useEffect(() => {
    const x = d.current; if (x && !x.open) x.showModal();
    // الشاشة تفضل منورة وانت بتقرا
    let lock = null; navigator.wakeLock?.request?.('screen').then(l => { lock = l; }).catch(() => {});
    return () => { lock?.release?.().catch(() => {}); };
  }, []);
  const x = items[Math.min(i, items.length - 1)];
  if (!x) return null;
  const go = n => setI(v => (v + n + items.length) % items.length);
  return (
    <dialog ref={d} className="gm2-read" aria-label="قراءة أدعيتي بخط كبير" onClose={close}>
      <div className="gm2-read-in">
        <header><span dir="ltr">{i + 1} / {items.length}</span><button type="button" className="gm2-close" onClick={() => d.current.close()}><Icon name="close" size={20} /> <T>إغلاق</T></button></header>
        <p className="gm2-who">{x.kind === 'amana' ? 'أمانة من ' + (x.who || 'غير مذكور الاسم') : 'من أدعيتي'}</p>
        <p className="gm2-big">{x.t}</p>
        <div className="gm2-nav">
          <button type="button" className="btn btn-ghost" onClick={() => go(-1)} disabled={items.length < 2}><T>السابق</T></button>
          <button type="button" className={'btn ' + (x.done ? 'btn-ghost' : 'btn-gold')} onClick={() => mark(x)}><Icon name="check" size={18} /> {x.done ? <T>دعوت بها</T> : <T>علّم إني دعوت بها</T>}</button>
          <button type="button" className="btn btn-ghost" onClick={() => go(1)} disabled={items.length < 2}><T>التالي</T></button>
        </div>
      </div>
    </dialog>
  );
}

function Rows({ rows, put, amana }) {
  if (!rows.length) return <p className="gm2-empty">{amana ? <T>لسه مفيش أمانات. لما حد يوصيك بدعوة اكتبها هنا عشان ما تنساهاش.</T> : <T>لسه مفيش. اكتب أول دعوة في قلبك.</T>}</p>;
  return (
    <ul className="gm2-list">
      {rows.map(x => (
        <li key={x.id} className={x.done ? 'done' : ''}>
          <label><input type="checkbox" checked={!!x.done} onChange={() => put(rows.map(y => y.id === x.id ? { ...y, done: !y.done } : y))} /><span className="box" aria-hidden="true"><Icon name="check" size={15} /></span>
            <span className="gm2-t">{amana && x.who && <b>{x.who}</b>}{x.t}</span></label>
          <button type="button" className="gb-x" onClick={() => put(rows.filter(y => y.id !== x.id))} aria-label="امسح"><Icon name="close" size={16} /></button>
        </li>
      ))}
    </ul>
  );
}

export function MyDuas() {
  const [mine, setMine] = useSaved(MINE), [amana, setAmana] = useSaved(AMANA);
  const [t, setT] = useState(''), [who, setWho] = useState(''), [req, setReq] = useState('');
  const [from, setFrom] = useState(''), [ask, setAsk] = useState('');
  const [gift, setGift] = useState(fromLink), [reading, setReading] = useState(false), [copied, setCopied] = useState(false);
  useEffect(() => { const f = () => setGift(fromLink()); addEventListener('hashchange', f); return () => removeEventListener('hashchange', f); }, []);
  const addMine = e => { e.preventDefault(); const v = t.trim().slice(0, 500); if (!v) return; setMine([...mine, { id: uid(), t: v, done: false }]); setT(''); };
  const addAmana = e => { e.preventDefault(); const v = req.trim().slice(0, 500); if (!v) return; setAmana([...amana, { id: uid(), who: who.trim().slice(0, 60), t: v, done: false }]); setWho(''); setReq(''); };
  const takeGift = () => { if (!amana.some(x => x.t === gift.t && x.who === gift.who)) setAmana([...amana, { id: uid(), who: gift.who, t: gift.t, done: false }]); setGift(null); history.replaceState(null, '', '#/guide?tab=mine'); };
  const skipGift = () => { setGift(null); history.replaceState(null, '', '#/guide?tab=mine'); };
  const items = [...mine.map(x => ({ ...x, kind: 'mine' })), ...amana.map(x => ({ ...x, kind: 'amana' }))];
  const mark = x => (x.kind === 'amana' ? setAmana(amana.map(y => y.id === x.id ? { ...y, done: !y.done } : y)) : setMine(mine.map(y => y.id === x.id ? { ...y, done: !y.done } : y)));
  const asText = () => [mine.length ? 'أدعيتي:\n' + mine.map((x, i) => `${i + 1}. ${x.t}`).join('\n') : '', amana.length ? 'أمانة الدعاء:\n' + amana.map((x, i) => `${i + 1}. ${x.who ? x.who + ': ' : ''}${x.t}`).join('\n') : ''].filter(Boolean).join('\n\n');
  const copy = async () => { try { await navigator.clipboard.writeText(asText()); setCopied(true); setTimeout(() => setCopied(false), 2200); } catch { /* المتصفح رافض النسخ */ } };
  const link = location.origin + location.pathname + '#/guide?tab=mine&from=' + encodeURIComponent(from.trim()) + '&dua=' + encodeURIComponent(ask.trim());
  const sendText = `السلام عليكم، دي أمانة دعاء ليك وانت هناك:\n«${ask.trim()}»${from.trim() ? '\n' + from.trim() : ''}\n\nافتح الرابط وهتتحفظ عندك في «أمانة الدعاء» في دليل الدهمة:\n${link}`;
  const doneCount = items.filter(x => x.done).length;
  return (
    <div className="gx-panel gm2">
      <div className="gm-intro">
        <h3><T>أدعيتي وأمانة الدعاء</T></h3>
        <p><T>اكتب ما تريد أن تدعو به، وما أوصاك به أهلك وأصحابك، واقرأه بخط كبير وأنت هناك. كل ما تكتبه محفوظ على جهازك فقط، ولا يصل إلينا.</T></p>
      </div>
      {gift && (
        <div className="gm2-gift" role="status">
          <p><b>{gift.who ? 'وصلتك أمانة دعاء من ' + gift.who : 'وصلتك أمانة دعاء'}</b>«{gift.t}»</p>
          <div className="gb-act"><button type="button" className="btn btn-gold" onClick={takeGift}><Icon name="check" size={18} /> <T>احفظها في أماناتي</T></button><button type="button" className="btn btn-ghost" onClick={skipGift}><T>لا، شكرًا</T></button></div>
        </div>
      )}
      <div className="gm2-two">
        <section className="gm2-card">
          <h4><span className="gb-ic"><Icon name="pen" size={20} /></span><T>أدعيتي</T><em dir="ltr">{mine.length}</em></h4>
          <form onSubmit={addMine} className="gm2-form">
            <div className="gm2-chips" aria-label="أفكار تبدأ بها">{intents.map(x => <button key={x} type="button" onClick={() => setT(v => (v ? v + ' ' : '') + x + ' ')}>{x}</button>)}</div>
            <textarea value={t} onChange={e => setT(e.target.value)} rows={3} maxLength={500} placeholder="اكتب دعوتك هنا…" aria-label="دعوة جديدة" />
            <button type="submit" className="btn btn-gold" disabled={!t.trim()}><Icon name="plus" size={18} /> <T>أضف لأدعيتي</T></button>
          </form>
          <Rows rows={mine} put={setMine} />
        </section>
        <section className="gm2-card">
          <h4><span className="gb-ic"><Icon name="users" size={20} /></span><T>أمانة الدعاء</T><em dir="ltr">{amana.length}</em></h4>
          <form onSubmit={addAmana} className="gm2-form">
            <input value={who} onChange={e => setWho(e.target.value)} maxLength={60} placeholder="اسم صاحب الأمانة (مثلًا: خالتي سعاد)" aria-label="اسم صاحب الأمانة" />
            <textarea value={req} onChange={e => setReq(e.target.value)} rows={3} maxLength={500} placeholder="وصّاك تدعي له بإيه؟" aria-label="الدعوة المطلوبة" />
            <button type="submit" className="btn btn-gold" disabled={!req.trim()}><Icon name="plus" size={18} /> <T>احفظ الأمانة</T></button>
          </form>
          <Rows rows={amana} put={setAmana} amana />
        </section>
      </div>
      {items.length > 0 && (
        <div className="gm2-bar">
          <p><b dir="ltr">{doneCount} / {items.length}</b> <T>دعوت بها</T></p>
          <div className="gb-act">
            <button type="button" className="btn btn-gold" onClick={() => setReading(true)}><Icon name="moon" size={18} /> <T>اقرأها بخط كبير</T></button>
            <button type="button" className="btn btn-ghost" onClick={copy}>{copied ? <T>اتنسخت</T> : <T>انسخ القائمة</T>}</button>
            <a className="btn btn-ghost" href={wa(asText())} target="_blank" rel="noreferrer"><Icon name="whatsapp" size={18} /> <T>ابعتها لنفسك</T></a>
          </div>
        </div>
      )}
      <section className="gm2-send">
        <div>
          <h4><T>حد قريب منك مسافر؟</T></h4>
          <p><T>اكتب أمانتك وابعتها له على واتساب. لما يفتح الرابط هتتحفظ عنده في «أمانة الدعاء».</T></p>
        </div>
        <div className="gm2-form">
          <input value={from} onChange={e => setFrom(e.target.value)} maxLength={60} placeholder="اسمك كما يعرفك (اختياري)" aria-label="اسمك" />
          <textarea value={ask} onChange={e => setAsk(e.target.value)} rows={2} maxLength={400} placeholder="ادعيلي بـ…" aria-label="الأمانة" />
          {ask.trim() ? <a className="btn btn-gold" href={wa(sendText)} target="_blank" rel="noreferrer"><Icon name="whatsapp" size={18} /> <T>ابعت الأمانة على واتساب</T></a> : <button type="button" className="btn btn-gold" disabled><Icon name="whatsapp" size={18} /> <T>ابعت الأمانة على واتساب</T></button>}
        </div>
      </section>
      {reading && items.length > 0 && <Reader items={items} close={() => setReading(false)} mark={mark} />}
    </div>
  );
}
