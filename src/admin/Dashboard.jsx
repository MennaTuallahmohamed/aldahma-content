import React, { useEffect, useMemo, useRef, useState } from 'react';
import { api } from '../content';
import { builtinImages, seoRoutes } from '../content-model';
import { img } from '../data';
import { Icon } from '../ui';
import { diffContent } from './draft-core';
import { checks } from './checks';
import { Drop, UploadList, useUploads } from './MediaPicker';
import { Button, cairoDay, dateTime, useAdmin } from './ui';

const heroKey = { '/trips': 'الرحلات والعروض', '/umrah': 'العمرة', '/hajj': 'الحج', '/madinah': 'المدينة المنورة', '/tourism': 'السياحة', '/services': 'الخدمات', '/hotels': 'الفنادق', '/transport': 'النقل والانتقالات', '/blog': 'دليل السفر والمقالات', '/reviews': 'آراء العملاء', '/guide': 'دليل المعتمر', '/tools': 'أدوات المعتمر', '/about': 'عن الدهمة', '/contact': 'تواصل معنا' };
const num = n => n.toLocaleString('en-US');

// الموقع نفسه، حي ومصغّر
function LiveHome() {
  const box = useRef(null), [w, setW] = useState(0);
  useEffect(() => { const o = new ResizeObserver(([e]) => setW(e.contentRect.width)); o.observe(box.current); return () => o.disconnect(); }, []);
  return <div className="dash-live" ref={box}>{w > 0 && <iframe title="معاينة الصفحة الرئيسية" src="./?preview=1&quiet=1#/" tabIndex={-1} aria-hidden="true" loading="lazy" style={{ width: 1280, height: 760, transform: `scale(${w / 1280})` }} />}</div>;
}
function Week({ days }) {
  const rows = Array.from({ length: 14 }, (_, i) => { const d = new Date(Date.now() - (13 - i) * 864e5), key = cairoDay(d), day = days[key] || {}; let views = 0, wa = 0; for (const [k, v] of Object.entries(day)) { if (k.startsWith('view:')) views += v; else if (k.startsWith('whatsapp:')) wa += v; } return { key, views, wa, name: new Intl.DateTimeFormat('ar-EG', { weekday: 'long', timeZone: 'Africa/Cairo' }).format(d) }; });
  const now = rows.slice(7), sum = (a, k) => a.reduce((s, x) => s + x[k], 0), views = sum(now, 'views'), before = sum(rows.slice(0, 7), 'views'), top = Math.max(1, ...now.map(x => x.views));
  return <><div className="dash-stat"><b>{num(views)}</b><span>مشاهدة في آخر 7 أيام{before ? views === before ? '، زي الأسبوع اللي قبله' : '، ' + (views > before ? 'أكتر' : 'أقل') + ' من اللي قبله بـ ' + num(Math.abs(views - before)) : ''}</span></div>
    {views > 0 && <ul className="dash-bars" aria-label="المشاهدات كل يوم">{now.map(x => <li key={x.key} tabIndex={0} aria-label={x.name + ': ' + x.views + ' مشاهدة'}><span className="tip">{x.name}: {num(x.views)}</span><i style={{ height: Math.max(3, x.views / top * 52) }} /></li>)}</ul>}
    <div className="dash-stat"><b>{num(sum(now, 'wa'))}</b><span>ضغطة على واتساب في آخر 7 أيام</span></div></>;
}

export default function Dashboard({ lastRoute, name }) {
  const { draft, store, openSite, setTab, review, addMedia, editImage } = useAdmin(), up = useUploads(addMedia);
  const [days, setDays] = useState(null), [fresh, setFresh] = useState(null);
  useEffect(() => { api('/admin/analytics').then(d => setDays(d.days), () => setDays({})); api('/admin/inquiries').then(d => setFresh(d.items.filter(i => i.status === 'new').length), () => {}); }, []);
  const changes = useMemo(() => diffContent(store.published, draft).length, [store.published, draft]), notes = useMemo(() => checks(draft).filter(n => n.tab), [draft]);
  const hour = +new Intl.DateTimeFormat('en-US', { hour: 'numeric', hour12: false, timeZone: 'Africa/Cairo' }).format(new Date()) % 24;
  const mine = draft.media.filter(m => m.type === 'image').slice(-6).reverse(), photos = mine.length ? mine : builtinImages.slice(0, 6).map(s => ({ id: s, src: s, name: 'صورة من الموقع' })), src = r => { const p = r === '/' ? draft.home.slides[0]?.src : r === '/request' ? img.passport : draft.pageHeroes[heroKey[r]]?.image; return draft.assetOverrides[p] || p; };
  const last = seoRoutes.find(([r]) => r === lastRoute);
  return <div className="dash">
    <section className="dash-hero">
      <div className="dash-hello"><h1>{hour < 12 ? 'صباح الخير' : 'مساء الخير'}{name ? ' يا ' + name : ''}</h1><p>{changes ? 'عندك ' + (changes === 1 ? 'تعديل واحد' : changes === 2 ? 'تعديلين' : num(changes) + (changes > 10 ? ' تعديل' : ' تعديلات')) + ' لسه ما ظهرش للزوار.' : 'الموقع المنشور فيه كل تعديلاتك.'}</p>
        <div className="cms-row"><Button className="cms-primary big" onClick={() => openSite('/')}>عدّلي الموقع</Button>{changes > 0 && <Button className="big" onClick={review}>راجعي وانشري</Button>}</div>
        {last && last[0] !== '/' && <button type="button" className="dash-last" onClick={() => openSite(last[0])}>كمّلي من مكانك: صفحة {last[1]}</button>}
        <small>{store.publishedAt ? 'آخر نشر: ' + dateTime(store.publishedAt) : 'لسه ما نشرتيش من اللوحة'}</small></div>
      <button type="button" className="dash-window" onClick={() => openSite('/')} aria-label="افتحي الصفحة الرئيسية للتعديل"><LiveHome /><span>اضغطي على أي كلمة أو صورة وغيّريها</span></button>
    </section>
    <section><h2>صفحات الموقع</h2><div className="dash-pages">{seoRoutes.map(([r, l]) => <button type="button" key={r} onClick={() => openSite(r)}><span className="dash-arch">{src(r) && <img src={src(r)} alt="" loading="lazy" />}</span><b>{l}</b></button>)}</div></section>
    <div className="dash-two">
      <section className="cms-panel"><h2>صور جديدة</h2><Drop onFiles={up.add}>اسحبي صور الرحلات هنا</Drop><UploadList up={up} /><h3>{mine.length ? 'آخر صور رفعتيها' : 'جرّبي استوديو الصور على صورة من الموقع'}</h3><div className="dash-photos">{photos.map(m => <button type="button" key={m.id} aria-label={'تعديل ' + (m.alt || m.name)} onClick={() => editImage({ src: m.src, onDone: () => {} })}><img src={m.src} alt="" loading="lazy" /></button>)}</div><Button onClick={() => setTab('library')}>افتحي المكتبة</Button></section>
      <div className="dash-col">
        <section className="cms-panel"><h2>محتاج انتباهك</h2>{fresh > 0 || notes.length ? <ul className="dash-notes">{fresh > 0 && <li><button type="button" onClick={() => setTab('inbox')}><Icon name="mail" size={19} />{fresh === 1 ? 'طلب جديد من زائر' : num(fresh) + ' طلبات جديدة من الزوار'}</button></li>}{notes.slice(0, 5).map((n, i) => <li key={i}><button type="button" onClick={() => setTab(n.tab)}><Icon name="compass" size={19} />{n.text}</button></li>)}</ul> : <p className="cms-note">كله تمام. مفيش حاجة ناقصة في المحتوى الظاهر.</p>}</section>
        <section className="cms-panel"><h2>الزوار</h2>{days ? <Week days={days} /> : <p className="cms-note">بنجيب الأرقام…</p>}<Button onClick={() => setTab('analytics')}>كل الأرقام</Button></section>
      </div>
    </div>
  </div>;
}
