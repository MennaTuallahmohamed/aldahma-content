import React, { useEffect, useRef, useState } from 'react';
import { T } from './editable';
import { Icon } from './ui';
import { useAccount } from './account';
import { saveRequest, markOpened, requestMessage, whatsappUrl, newRequestKey, track, trackRequest } from './request';
import { clientSteps, statusOf } from './request-status';
import { authorizedPreview } from './content';

/* خطوة الإرسال المشتركة لكل نماذج الموقع، وفيها طريقتين:
   1) من الموقع مباشرة: الطلب يتسجل ويظهر رقمه المرجعي، ومن غير واتساب.
   2) عبر واتساب: الطلب يتسجل الأول عشان الرسالة تحمل رقمه، وبعدها واتساب يتفتح برسالة جاهزة.
   الاتنين مش تأكيد حجز. ومفتاح الطلب بيمنع التكرار لو الزائر ضغط مرتين أو النت قطع في النص. */
export function RequestBox({ build, source, compact = false, disabled = false, note: showNote = true, onSent }) {
  const user = useAccount();
  const [f, setF] = useState({ name: '', phone: '', note: '', consent: false });
  const [busy, setBusy] = useState(''), [error, setError] = useState(''), [receipt, setReceipt] = useState(null), [opened, setOpened] = useState(false);
  const attempt = useRef({ body: '', key: '' }), done = useRef(null), form = useRef(null);
  useEffect(() => { if (user) setF(x => ({ ...x, name: x.name || user.name || '', phone: x.phone || user.phone || '' })); }, [user?.id]);
  useEffect(() => { if (receipt) done.current?.focus({ preventScroll: true }); }, [receipt]);
  const set = k => e => setF({ ...f, [k]: k === 'consent' ? e.target.checked : e.target.value });

  async function send(channel) {
    if (busy || !form.current.reportValidity()) return;
    setBusy(channel); setError('');
    const p = { ...build(), name: f.name.trim(), phone: f.phone.trim(), note: [build().note, f.note.trim()].filter(Boolean).join('\n') };
    // نفس البيانات = نفس المفتاح حتى لو الزائر غيّر طريقة الإرسال؛ أي تعديل = طلب جديد
    const body = JSON.stringify(p); if (attempt.current.body !== body) attempt.current = { body, key: newRequestKey() };
    // نافذة واتساب لازم تتفتح في لحظة الضغطة نفسها، وإلا المتصفح بيمنعها؛ بعد حفظ الطلب بنحط فيها الرابط
    const tab = channel === 'whatsapp' && !authorizedPreview ? window.open('', '_blank') : null;
    try {
      const r = await saveRequest({ ...p, source, channel, consent: f.consent, requestKey: attempt.current.key });
      const next = { ...r, channel, text: requestMessage({ ...p, ref: r.ref }) };
      if (channel === 'whatsapp') {
        track('whatsapp');
        if (tab) { tab.opener = null; tab.location.href = whatsappUrl(next.text); setOpened(true); markOpened(r); }
      }
      setReceipt(next); onSent?.(next);
    } catch (err) {
      tab?.close();
      setError(err.message || 'تعذّر حفظ الطلب.');
      if (!err.preview && channel === 'whatsapp') setReceipt({ failed: true, channel, text: requestMessage(p) });
    } finally { setBusy(''); }
  }
  const open = () => { setOpened(true); if (!receipt.failed) markOpened(receipt); };

  if (receipt) return (
    <div className={'rq-done' + (receipt.failed ? ' warn' : '')} role="status" tabIndex={-1} ref={done}>
      {receipt.failed ? <>
        <span className="rq-ic"><Icon name="close" size={26} /></span>
        <h3><T>لم نتمكن من حفظ الطلب الآن</T></h3>
        <p>{error} <T>يمكنك إرسال نفس التفاصيل عبر واتساب مباشرة.</T></p>
      </> : <>
        <span className="rq-ic"><Icon name="check" size={26} /></span>
        <h3><T>استلمنا طلبك</T></h3>
        <p className="rq-ref"><T>رقم الطلب</T> <b dir="ltr">{receipt.ref}</b></p>
        <p>{receipt.channel === 'whatsapp'
          ? <T>طلبك محفوظ لدينا. افتح واتساب واضغط إرسال على الرسالة الجاهزة ليبدأ الحديث مع الفريق.</T>
          : <T>طلبك محفوظ لدى فريق الدهمة، وسنتصل بك على الرقم الذي كتبته. احتفظ برقم الطلب للمتابعة.</T>}</p>
        <p className="rq-hint"><T>هذا طلب وليس حجزًا مؤكدًا. السعر النهائي والتأكيد من الشركة بعد مراجعة التوفر.</T></p>
      </>}
      <a className={'btn lg block ' + (receipt.channel === 'whatsapp' ? 'btn-gold' : 'btn-ghost')} href={whatsappUrl(receipt.text)} target="_blank" rel="noreferrer" onClick={open}><Icon name="whatsapp" /> {opened ? <T>افتح واتساب مرة أخرى</T> : receipt.channel === 'whatsapp' ? <T>افتح واتساب وأرسل الرسالة</T> : <T>أرسل نفس الطلب على واتساب أيضًا</T>}</a>
      {opened && !receipt.failed && <small className="rq-hint"><T>فتح واتساب لا يعني إرسال الرسالة. تأكد من الضغط على زر الإرسال داخل واتساب.</T></small>}
      {!receipt.failed && user && <a className="rq-again" href="#/account"><T>تابع الطلب من حسابك</T></a>}
      <button type="button" className="rq-again" onClick={() => { setReceipt(null); setOpened(false); setError(''); }}><T>تعديل الطلب أو إرسال طلب جديد</T></button>
    </div>
  );
  return (
    <form ref={form} className={'rq-form' + (compact ? ' compact' : '')} onSubmit={e => { e.preventDefault(); send('website'); }}>
      <div className="rq-row">
        <label><span><T>الاسم</T></span><input required maxLength={120} autoComplete="name" value={f.name} onChange={set('name')} placeholder="اسمك الكريم" /></label>
        <label><span><T>رقم الهاتف</T></span><input required maxLength={35} type="tel" dir="ltr" inputMode="tel" autoComplete="tel" pattern="[+0-9 \(\)\-]{7,35}" title="اكتب رقم هاتف صحيح، أرقام فقط" value={f.phone} onChange={set('phone')} placeholder="01XXXXXXXXX" /></label>
      </div>
      {showNote && !compact && <label><span><T>ملاحظات (اختياري)</T></span><textarea rows="2" maxLength={1000} value={f.note} onChange={set('note')} placeholder="أي طلب خاص" /></label>}
      <label className="rq-consent"><input type="checkbox" required checked={f.consent} onChange={set('consent')} /> <span><T>أوافق على تواصل الدهمة معي بخصوص هذا الطلب.</T></span></label>
      {error && <p className="rq-error" role="alert">{error}</p>}
      <div className="rq-ways">
        <button className="btn btn-gold lg block" type="submit" disabled={!!busy || disabled}><Icon name="mail" /> {busy === 'website' ? <T>جارٍ إرسال الطلب…</T> : <T>أرسل الطلب من الموقع</T>}</button>
        <button className="btn btn-ghost lg block" type="button" disabled={!!busy || disabled} onClick={() => send('whatsapp')}><Icon name="whatsapp" /> {busy === 'whatsapp' ? <T>جارٍ تجهيز الرسالة…</T> : <T>أرسله عبر واتساب</T>}</button>
      </div>
      <small className="rq-hint"><T>في الحالتين نحفظ طلبك برقم مرجعي تتابع به. الطلب ليس حجزًا مؤكدًا، ولا يلزم إنشاء حساب.</T></small>
    </form>
  );
}

/* خط حالة الطلب، مشترك بين المتابعة بالرقم وحساب العميل */
export function StatusLine({ status }) {
  const s = statusOf(status);
  if (!s.step) return <p className="acc-closed">{s.client}</p>;
  return <ol className="rq-line">{clientSteps.map(x => <li key={x.key} className={x.step < s.step ? 'past' : x.step === s.step ? 'now' : ''} aria-current={x.step === s.step ? 'step' : undefined}>{x.client}</li>)}</ol>;
}
/* متابعة طلب بالرقم المرجعي ورقم الهاتف، من غير حساب */
export function TrackRequest() {
  const [ref, setRef] = useState(''), [phone, setPhone] = useState(''), [busy, setBusy] = useState(false), [error, setError] = useState(''), [found, setFound] = useState(null);
  async function submit(e) {
    e.preventDefault(); if (busy) return; setBusy(true); setError(''); setFound(null);
    try { setFound(await trackRequest(ref.trim(), phone.trim())); } catch (err) { setError(err.message); } finally { setBusy(false); }
  }
  return (
    <details className="rq-track">
      <summary><Icon name="search" size={18} /><T>أرسلت طلبًا من قبل؟ تابعه برقمه</T></summary>
      <form className="rq-form" onSubmit={submit}>
        <div className="rq-row">
          <label><span><T>رقم الطلب</T></span><input required dir="ltr" maxLength={20} value={ref} onChange={e => setRef(e.target.value)} placeholder="DAH-1001" /></label>
          <label><span><T>الهاتف المكتوب في الطلب</T></span><input required dir="ltr" type="tel" inputMode="tel" maxLength={35} value={phone} onChange={e => setPhone(e.target.value)} placeholder="01XXXXXXXXX" /></label>
        </div>
        <button className="btn btn-dark" disabled={busy}>{busy ? <T>جارٍ البحث…</T> : <T>اعرض حالة الطلب</T>}</button>
        {error && <p className="rq-error" role="alert">{error}</p>}
        {found && <div role="status"><p className="rq-ref"><b dir="ltr">{found.ref}</b> {found.program}</p><StatusLine status={found.status} /></div>}
      </form>
    </details>
  );
}
