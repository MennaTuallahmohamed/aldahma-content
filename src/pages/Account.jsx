import React, { useEffect, useState } from 'react';
import { api, content, authorizedPreview } from '../content';
import { useAccount, setAccount, refreshAccount, useFavorites } from '../account';
import { kindLabels, requestMessage } from '../request';
import { StatusLine } from '../RequestBox';
import { Icon, waLink } from '../ui';
import { targets } from './Tools';
import '../account.css';
import '../kaaba-enter.css';

/* حسابي: تسجيل حقيقي (Supabase Authentication في السحابة). التصفح والطلب من غير حساب متاح دايمًا. */
const q = () => new URLSearchParams((location.hash.split('?')[1]) || '');
const dateText = iso => { try { return new Intl.DateTimeFormat('ar-EG', { dateStyle: 'medium', timeStyle: 'short', timeZone: 'Africa/Cairo' }).format(new Date(iso)); } catch { return iso; } };
const reviewState = { pending: 'قيد المراجعة', approved: 'منشور', hidden: 'مخفي', rejected: 'لم يُعتمد' };

function Field({ label, hint, ...props }) {
  return <label className="acc-field"><span>{label}</span><input {...props} />{hint && <small>{hint}</small>}</label>;
}
function Notice({ kind = 'ok', children }) { return children ? <p className={'acc-note ' + kind} role={kind === 'error' ? 'alert' : 'status'}>{children}</p> : null; }

function useSubmit() {
  const [busy, setBusy] = useState(false), [error, setError] = useState(''), [done, setDone] = useState('');
  const run = async (fn) => { setBusy(true); setError(''); setDone(''); try { await fn(setDone); } catch (e) { setError(e.message || 'حدث خطأ، حاول مرة أخرى.'); } finally { setBusy(false); } };
  return { busy, error, done, run, setError };
}

/* ---------- زائر: دخول / تسجيل / نسيت كلمة المرور / كلمة مرور جديدة ---------- */
function Guest() {
  const params = q();
  const resetToken = (() => { if (params.get('local')) return params.get('local'); try { return params.get('reset') ? sessionStorage.getItem('dahma_reset') || '' : ''; } catch { return ''; } })();
  const [view, setView] = useState(params.get('reset') ? 'reset' : params.get('register') ? 'register' : 'login');
  const f = useSubmit();
  const [form, setForm] = useState({ name: '', phone: '', email: '', password: '', password2: '', consent: false, website: '' });
  const set = k => e => setForm({ ...form, [k]: e.target.type === 'checkbox' ? e.target.checked : e.target.value });
  const go = v => { setView(v); f.setError(''); };
  const intro = params.get('confirmed') ? 'تم تأكيد بريدك الإلكتروني. سجّل الدخول الآن.' : params.get('error') ? 'الرابط غير صالح أو انتهت صلاحيته. اطلب رابطًا جديدًا.' : '';

  const submit = e => {
    e.preventDefault();
    if (authorizedPreview) return f.setError('هذه معاينة فقط.');
    f.run(async (done) => {
      if (view === 'login') { const r = await api('/account/login', { method: 'POST', body: JSON.stringify({ email: form.email, password: form.password }) }); setAccount(r.user); }
      if (view === 'register') {
        if (form.password !== form.password2) throw new Error('كلمتا المرور غير متطابقتين.');
        const r = await api('/account/register', { method: 'POST', body: JSON.stringify({ name: form.name, phone: form.phone, email: form.email, password: form.password, consent: form.consent, website: form.website }) });
        if (r.user) setAccount(r.user); else { setView('sent'); done('أرسلنا رسالة تأكيد إلى ' + form.email + '. افتحها واضغط الرابط، ثم سجّل الدخول.'); }
      }
      if (view === 'forgot') { await api('/account/recover', { method: 'POST', body: JSON.stringify({ email: form.email }) }); done('لو كان البريد مسجلًا لدينا، ستصلك رسالة فيها رابط لتعيين كلمة مرور جديدة خلال دقائق. تحقق من البريد غير الهام أيضًا.'); }
      if (view === 'reset') {
        if (form.password !== form.password2) throw new Error('كلمتا المرور غير متطابقتين.');
        await api('/account/reset', { method: 'POST', body: JSON.stringify({ token: resetToken, password: form.password }) });
        try { sessionStorage.removeItem('dahma_reset'); } catch {}
        history.replaceState(null, '', location.pathname + '#/account'); setView('login'); done('تم تغيير كلمة المرور. سجّل الدخول بكلمة المرور الجديدة.');
      }
    });
  };

  const titles = { login: 'تسجيل الدخول', register: 'إنشاء حساب جديد', forgot: 'استعادة كلمة المرور', reset: 'تعيين كلمة مرور جديدة', sent: 'تحقق من بريدك' };
  const guestName = form.name.trim().split(/\s+/)[0] || '';
  const next = useNextDate();
  // بعد ما مشهد الدخول يخلص، أي تغيير في السطر (زي كتابة الاسم) بيظهر على طول
  const [entered, setEntered] = useState(false);
  useEffect(() => { const t = setTimeout(() => setEntered(true), 4300); return () => clearTimeout(t); }, []);
  return (
    <div className={'kz' + (entered ? ' done' : '')}>
      {/* المشهد: الزائر واقف ورا أروقة الحرم، الكاميرا بتمشي من القوس لحد الكعبة، وبعدين بيبص لفوق على الكسوة */}
      <div className="kz-film" aria-hidden="true">
        <img className="kz-arch" src="real/p1-08.jpg" alt="" decoding="async" fetchPriority="high" />
        <img className="kz-kaaba" src="real/p1-05.jpg" alt="" decoding="async" fetchPriority="high" />
        <i className="kz-shade" />
      </div>
      <div className="kz-in">
        <div className="kz-copy">
          <h1>لَبَّيْكَ اللَّهُمَّ لَبَّيْكَ</h1>
          <p key={view === 'register' && guestName ? guestName : 'x'} className="kz-sub">{view === 'register' && guestName ? <>أهلًا بك يا <b>{guestName}</b>، أنت على بُعد خطوة من رحلتك إلى بيت الله.</> : view === 'register' ? 'أنشئ حسابك في دقيقة، وابدأ رحلتك إلى بيت الله.' : 'أهلًا بضيف الرحمن. ادخل حسابك وتابع رحلتك خطوة بخطوة.'}</p>
          {next && <p className="kz-count"><b>{arNum(next.days)}</b><span>{next.days === 1 ? 'يوم' : next.days <= 10 ? 'أيام' : 'يومًا'} على {next.t}<small>{next.note}</small></span></p>}
          <a className="kz-wa" href={waLink('السلام عليكم، أرغب في حجز رحلة عمرة.')} target="_blank" rel="noreferrer">
            <Icon name="whatsapp" size={20} />
            <span><b>مش عايز حساب دلوقتي؟</b> احجز مباشرة برسالة واتساب.</span>
          </a>
        </div>
          <form className="kz-card" onSubmit={submit} noValidate>
        {(view === 'login' || view === 'register') && <div className="seg acc-seg" role="group" aria-label="نوع الدخول">
          <button type="button" className={view === 'login' ? 'on' : ''} aria-pressed={view === 'login'} onClick={() => go('login')}>دخول</button>
          <button type="button" className={view === 'register' ? 'on' : ''} aria-pressed={view === 'register'} onClick={() => go('register')}>حساب جديد</button>
        </div>}
        <h2>{titles[view]}</h2>
        <Notice>{intro && view === 'login' && !f.done ? intro : ''}</Notice>
        <Notice>{f.done}</Notice>
        <Notice kind="error">{f.error}</Notice>
        {view === 'register' && <>
          <Field label="الاسم" value={form.name} onChange={set('name')} autoComplete="name" required maxLength={80} />
          <Field label="رقم الموبايل" hint="اختياري، يسهّل علينا التواصل معك" type="tel" dir="ltr" inputMode="tel" value={form.phone} onChange={set('phone')} autoComplete="tel" maxLength={35} />
        </>}
        {view !== 'reset' && view !== 'sent' && <Field label="البريد الإلكتروني" type="email" dir="ltr" value={form.email} onChange={set('email')} autoComplete="email" required maxLength={160} />}
        {(view === 'login' || view === 'register' || view === 'reset') && <Field label={view === 'reset' ? 'كلمة المرور الجديدة' : 'كلمة المرور'} hint={view !== 'login' ? '8 أحرف على الأقل' : ''} type="password" dir="ltr" value={form.password} onChange={set('password')} autoComplete={view === 'login' ? 'current-password' : 'new-password'} required minLength={8} maxLength={200} />}
        {(view === 'register' || view === 'reset') && <Field label="تأكيد كلمة المرور" type="password" dir="ltr" value={form.password2} onChange={set('password2')} autoComplete="new-password" required maxLength={200} />}
        {view === 'register' && <label className="acc-consent"><input type="checkbox" checked={form.consent} onChange={set('consent')} /> <span>أوافق على استخدام بياناتي لإدارة حسابي والتواصل معي بخصوص طلباتي.</span></label>}
        <input className="hp" tabIndex={-1} autoComplete="off" aria-hidden="true" value={form.website} onChange={set('website')} name="website" />
        {view === 'reset' && !resetToken && <Notice kind="error">افتح هذه الصفحة من الرابط الذي وصلك على البريد، أو اطلب رابطًا جديدًا.</Notice>}
        {view !== 'sent' && <button className="btn btn-gold block lg" disabled={f.busy || (view === 'reset' && !resetToken)}>{f.busy ? 'جاري التنفيذ…' : { login: 'دخول', register: 'إنشاء الحساب', forgot: 'أرسل رابط الاستعادة', reset: 'احفظ كلمة المرور' }[view]}</button>}
        <div className="acc-links">
          {view === 'login' && <button type="button" onClick={() => go('forgot')}>نسيت كلمة المرور؟</button>}
          {view !== 'login' && view !== 'register' && <button type="button" onClick={() => go('login')}>العودة لتسجيل الدخول</button>}
          {view === 'reset' && <button type="button" onClick={() => go('forgot')}>اطلب رابطًا جديدًا</button>}
        </div>
          </form>
      </div>
    </div>
  );
}

/* ---------- العدّ التنازلي لرمضان (من نفس تواريخ أداة العدّ في الموقع) ---------- */
const arNum = n => Number(n).toLocaleString('en-US');
function useNextDate() {
  const [now, setNow] = useState(Date.now());
  useEffect(() => { const id = setInterval(() => setNow(Date.now()), 60000); return () => clearInterval(id); }, []);
  const next = targets.map(([t, d, note]) => ({ t, at: new Date(d).getTime(), note })).find(x => x.at > now);
  return next ? { ...next, days: Math.ceil((next.at - now) / 864e5) } : null;
}
/* ---------- عميل مسجل ---------- */
// رسالة واتساب جديدة لنفس الطلب بنفس رقمه (مش طلب جديد)
const again = (r, user) => waLink(requestMessage({ intro: `السلام عليكم، أتابع معكم طلبي رقم ${r.ref}.`, ref: r.ref, kind: r.category, name: user.name, people: r.people, when: r.details?.['موعد السفر'], program: r.referenceTitle || r.details?.['البرنامج المختار'], details: Object.fromEntries(Object.entries(r.details || {}).filter(([k]) => !['موعد السفر', 'البرنامج المختار'].includes(k))) }));
export const isDesign = r => /-designer$/.test(r.source || '');
function Requests({ items, user, designs }) {
  if (!items) return <p className="acc-muted" role="status">جاري التحميل…</p>;
  if (!items.length) return <div className="acc-empty"><Icon name="compass" size={28} /><p>{designs ? 'لم ترسل رحلة من تصميمك بعد. صمّم رحلتك وأرسلها وأنت مسجل الدخول لتظهر هنا.' : 'لا توجد طلبات مرتبطة بحسابك حتى الآن. الطلبات التي ترسلها وأنت مسجل الدخول تظهر هنا.'}</p><a className="btn btn-gold" href="#/umrah?go=planner">صمّم رحلة عمرتك</a></div>;
  return (
    <ul className="acc-reqs">
      {items.map(r => (
        <li key={r.id}>
          <div className="acc-req-head"><b dir="ltr">{r.ref || '—'}</b><span>{r.referenceTitle || kindLabels[r.category] || 'طلب'}{r.people ? ' · ' + r.people + ' مسافر' : ''}</span><time dateTime={r.createdAt}>{dateText(r.createdAt)}</time></div>
          <StatusLine status={r.status} />
          {Object.keys(r.details || {}).length > 0 && <details><summary>تفاصيل الطلب</summary><dl>{Object.entries(r.details).map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl></details>}
          <a className="btn btn-ghost acc-again" href={again(r, user)} target="_blank" rel="noreferrer"><Icon name="whatsapp" size={18} /> تواصل بشأن هذا الطلب</a>
        </li>
      ))}
    </ul>
  );
}
function Favorites() {
  const { favorites, toggle } = useFavorites();
  const label = key => {
    const [type, id] = key.split(':');
    if (type === 'journey') { const j = (content.journeys || []).find(x => x.id === id); return j ? [j.title, '#/memories?trip=' + id] : null; }
    if (type === 'place') { const d = (content.destinations || []).find(x => x.id === id); return d ? [d.title, '#/tourism'] : null; }
    if (type === 'trip') { const p = (content.trips || []).find(x => x.id === id); return p ? [p.title, '#/' + (p.category === 'hajj' ? 'hajj' : 'umrah') + '?program=' + id] : null; }
    if (type === 'page') return [{ umrah: 'برامج العمرة', hajj: 'برامج الحج', madinah: 'المدينة المنورة', tourism: 'السياحة' }[id] || id, '#/' + id];
    return null;
  };
  const rows = favorites.map(k => [k, label(k)]).filter(([, v]) => v);
  if (!rows.length) return <div className="acc-empty"><Icon name="star" size={28} /><p>لم تحفظ شيئًا بعد. اضغط على زر الحفظ بجانب أي برنامج أو رحلة أو وجهة لتجدها هنا.</p></div>;
  return <ul className="acc-favs">{rows.map(([k, [t, href]]) => <li key={k}><a href={href}>{t}</a><button type="button" className="acc-x" onClick={() => toggle(k)} aria-label={'إزالة ' + t + ' من المفضلة'}><Icon name="close" size={16} /></button></li>)}</ul>;
}
function Profile({ user }) {
  const f = useSubmit();
  const [form, setForm] = useState({ name: user.name, phone: user.phone, email: user.email, password: '', current: '' });
  const set = k => e => setForm({ ...form, [k]: e.target.value });
  const sensitive = form.password || form.email.trim().toLowerCase() !== user.email;
  const submit = e => { e.preventDefault(); f.run(async done => { const r = await api('/account/profile', { method: 'PUT', body: JSON.stringify(form) }); setAccount(r.user); setForm(x => ({ ...x, password: '', current: '' })); done(r.emailPending ? 'تم الحفظ. أرسلنا رابط تأكيد إلى البريد الجديد، ويتغير البريد بعد الضغط عليه.' : 'تم حفظ بياناتك.'); }); };
  return (
    <form className="acc-form" onSubmit={submit} noValidate>
      <Notice>{f.done}</Notice><Notice kind="error">{f.error}</Notice>
      <div className="acc-row"><Field label="الاسم" value={form.name} onChange={set('name')} autoComplete="name" maxLength={80} /><Field label="رقم الموبايل" type="tel" dir="ltr" value={form.phone} onChange={set('phone')} autoComplete="tel" maxLength={35} /></div>
      <div className="acc-row"><Field label="البريد الإلكتروني" type="email" dir="ltr" value={form.email} onChange={set('email')} autoComplete="email" maxLength={160} /><Field label="كلمة مرور جديدة" hint="اتركها فارغة إن لم ترد تغييرها" type="password" dir="ltr" value={form.password} onChange={set('password')} autoComplete="new-password" maxLength={200} /></div>
      {user.pendingEmail && <Notice>في انتظار تأكيد البريد الجديد: {user.pendingEmail}</Notice>}
      {sensitive && <Field label="كلمة المرور الحالية" hint="مطلوبة لتغيير البريد أو كلمة المرور" type="password" dir="ltr" value={form.current} onChange={set('current')} autoComplete="current-password" maxLength={200} />}
      <button className="btn btn-gold" disabled={f.busy}>{f.busy ? 'جاري الحفظ…' : 'احفظ التعديلات'}</button>
    </form>
  );
}
function Member({ user }) {
  const [tab, setTab] = useState('requests');
  const [data, setData] = useState(null), [err, setErr] = useState('');
  useEffect(() => { api('/account/requests').then(setData, e => setErr(e.message)); }, []);
  const out = async () => { await api('/account/logout', { method: 'POST' }).catch(() => {}); setAccount(null); };
  const tabs = [['requests', 'طلباتي', 'compass'], ['designs', 'رحلات صممتها', 'edit'], ['favorites', 'المفضلة', 'star'], ['reviews', 'تقييماتي', 'moon'], ['profile', 'بياناتي', 'id']];
  return (
    <div className="acc-member">
      <header className="acc-hello">
        <div><small>حسابي</small><h1>أهلًا {user.name || ''}</h1><p dir="ltr">{user.email}</p></div>
        <button type="button" className="btn btn-ghost" onClick={out}><Icon name="close" size={16} /> تسجيل الخروج</button>
      </header>
      <div className="acc-tabs" role="tablist" aria-label="أقسام الحساب">
        {tabs.map(([k, t, ic]) => <button key={k} type="button" role="tab" aria-selected={tab === k} className={tab === k ? 'on' : ''} onClick={() => setTab(k)}><Icon name={ic} size={18} /> {t}</button>)}
      </div>
      <section className="acc-panel" role="tabpanel">
        {err && <Notice kind="error">{err}</Notice>}
        {tab === 'requests' && <><p className="acc-muted">فتح واتساب لا يعني أن الرسالة أُرسلت، والطلب يكون مؤكدًا فقط عندما يؤكده فريق الدهمة.</p><Requests items={data?.items} user={user} /></>}
        {tab === 'designs' && <Requests designs items={data?.items?.filter(isDesign)} user={user} />}
        {tab === 'favorites' && <Favorites />}
        {tab === 'reviews' && (data?.reviews?.length
          ? <ul className="acc-reqs">{data.reviews.map(r => <li key={r.id}><div className="acc-req-head"><b>{r.tripTitle}</b><span className="acc-stars" aria-label={r.rating + ' من 5'}>{'★'.repeat(r.rating)}{'☆'.repeat(5 - r.rating)}</span><em className={'acc-badge ' + r.status}>{reviewState[r.status]}</em></div><p>{r.comment}</p></li>)}</ul>
          : <div className="acc-empty"><Icon name="moon" size={28} /><p>لم تكتب تقييمات بعد. بعد رحلتك، شاركنا تجربتك من صفحة «من رحلاتنا»، ويظهر التقييم بعد مراجعته.</p><a className="btn btn-gold" href="#/memories?review=1">اكتب تقييمك</a></div>)}
        {tab === 'profile' && <Profile user={user} />}
      </section>
    </div>
  );
}

export default function Account() {
  const user = useAccount();
  useEffect(() => { if (q().get('confirmed')) refreshAccount(); }, []);
  return (
    <section className={'sec acc' + (user === null ? ' kz-sec' : '')}>
      <div className="wrap">
        {user === undefined ? <p className="acc-muted" role="status">جاري التحميل…</p> : user ? <Member user={user} /> : <Guest />}
      </div>
    </section>
  );
}
