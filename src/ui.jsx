import { T, E, R, Pic, Sec, Add, Scope, useMedia, list, rowsOf, at, pathOf } from './editable';
import { content, editing } from './content';
import React, { useEffect, useRef, useState } from 'react';
import { brand, nav, social, waLines, waOf } from './data';

/* ---------- أيقونات (SVG داخلي بدون مكتبات) ---------- */
const P = {
  whatsapp: 'M20 11.5a8 8 0 0 1-11.9 7L4 20l1.5-4A8 8 0 1 1 20 11.5ZM9 8.5c.3 2.5 2.7 5 5.5 6l1.2-1.2-1.8-1-.8.7c-.9-.4-1.8-1.3-2.2-2.2l.7-.8-1-1.8Z',
  phone: 'M5 4h4l1.5 4-2 1.5a11 11 0 0 0 5 5l1.5-2 4 1.5v4a2 2 0 0 1-2 2A15 15 0 0 1 3 6a2 2 0 0 1 2-2Z',
  plane: 'M2 13l8-2-3-7h2l6 6 6-2c1.5-.4 2.5 1 1 2l-6 3 1 8h-2l-3-6-6 1 1-3Z',
  hotel: 'M3 21V5a1 1 0 0 1 1-1h9a1 1 0 0 1 1 1v16M14 10h6a1 1 0 0 1 1 1v10M3 21h18M7 8h3M7 12h3M7 16h3M17 14h1M17 18h1',
  bus: 'M5 4h14a1 1 0 0 1 1 1v12H4V5a1 1 0 0 1 1-1ZM4 11h16M7 21v-4M17 21v-4M8 14.5h.01M16 14.5h.01',
  id: 'M5 3h14v18H5zM12 9a2 2 0 1 0 0 .01M8.5 15.5c.6-1.6 1.9-2.5 3.5-2.5s2.9.9 3.5 2.5',
  image: 'M4 5h16v14H4zM4 16l5-5 4 4 3-3 4 4M15.500 9h.01',
  edit: 'M4 20h4L19 9l-4-4L4 16zM13 7l4 4',
  search: 'M10.500 4a6.500 6.500 0 1 0 0 13 6.500 6.500 0 0 0 0-13ZM15.500 15.500 20 20',
  moon: 'M20 14.5A8 8 0 0 1 9.5 4 8 8 0 1 0 20 14.5Z',
  kaaba: 'M4 8l8-4 8 4v10l-8 3-8-3ZM4 8l8 3 8-3M12 11v10M4 13l8 3 8-3',
  globe: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18ZM3 12h18M12 3c2.5 2.5 3.5 5.5 3.5 9S14.500 18.500 12 21c-2.500-2.500-3.500-5.500-3.500-9S9.500 5.500 12 3Z',
  palm: 'M12 21V10M12 10c-1-3-4-4-7-3 2 .5 4 1.500 5 3M12 10c1-3 4-4 7-3-2 .5-4 1.500-5 3M12 10c0-3 1-5 3-6-1 2-1 4-2 6M12 10c0-3-1-5-3-6 1 2 1 4 2 6M8 21h8',
  arrow: 'M19 12H5M11 6l-6 6 6 6',
  arrowUp: 'M7 17 17 7M8 7h9v9',
  menu: 'M4 7h16M4 12h16M4 17h10',
  close: 'M6 6l12 12M18 6 6 18',
  check: 'm5 12.500 4.500 4.500L19 7.500',
  plus: 'M12 5v14M5 12h14',
  minus: 'M5 12h14',
  pin: 'M12 21s7-6.500 7-12a7 7 0 1 0-14 0c0 5.500 7 12 7 12ZM12 11.500a2.500 2.500 0 1 0 0-5 2.500 2.500 0 0 0 0 5Z',
  clock: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18ZM12 7v5l3 2',
  shield: 'M12 3l8 3v6c0 4.500-3.200 8-8 9-4.800-1-8-4.500-8-9V6Z M9 12l2 2 4-4',
  users: 'M9 11a3.500 3.500 0 1 0 0-7 3.500 3.500 0 0 0 0 7ZM2.500 20c.5-3.500 3-5.500 6.500-5.500s6 2 6.500 5.500M16 4.500a3.500 3.500 0 0 1 0 6.500M18 14.700c2 .6 3.200 2.300 3.500 5.300',
  calendar: 'M4 6h16v14H4zM4 10h16M8 3v4M16 3v4',
  star: 'm12 3 2.700 5.600 6.100.8-4.500 4.200 1.100 6.100L12 16.800 6.600 19.700l1.100-6.100L3.200 9.400l6.100-.8Z',
  up: 'M12 19V5M6 11l6-6 6 6',
  mail: 'M3 6h18v12H3zM3 7l9 6 9-6',
  facebook: 'M14 8h3V4h-3a4 4 0 0 0-4 4v2H7v4h3v6h4v-6h3l1-4h-4V8.500c0-.3.200-.5.500-.5Z',
  play: 'M7 4.500v15l13-7.500Z',
  pause: 'M7 5h3v14H7zM14 5h3v14h-3z',
  train: 'M7 3h10a2 2 0 0 1 2 2v10a3 3 0 0 1-3 3H8a3 3 0 0 1-3-3V5a2 2 0 0 1 2-2ZM5 11h14M8 21l2-3M16 21l-2-3M9 15h.01M15 15h.01',
  car: 'M4 16v-4l2-5h12l2 5v4M3 16h18M3 16v2h3v-2M18 16v2h3v-2M7 13h.01M17 13h.01M6 11h12',
  instagram: 'M7 3h10a4 4 0 0 1 4 4v10a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4V7a4 4 0 0 1 4-4ZM12 8.500a3.500 3.500 0 1 0 0 7 3.500 3.500 0 0 0 0-7ZM17.500 6.500h.01',
  youtube: 'M21.500 8.200a2.600 2.600 0 0 0-1.800-1.900C18.100 5.900 12 5.900 12 5.900s-6.100 0-7.700.4A2.600 2.600 0 0 0 2.500 8.200 27 27 0 0 0 2.100 12a27 27 0 0 0 .4 3.800 2.600 2.600 0 0 0 1.800 1.900c1.600.4 7.700.4 7.700.4s6.100 0 7.700-.4a2.600 2.600 0 0 0 1.800-1.900 27 27 0 0 0 .4-3.800 27 27 0 0 0-.4-3.800ZM10 15V9l5.200 3Z',
  heart: 'M12 20s-7-4.400-7-10a4 4 0 0 1 7-2.600A4 4 0 0 1 19 10c0 5.600-7 10-7 10Z',
  sparkle: 'M12 3c.6 4.200 2.800 6.400 7 7-4.200.6-6.400 2.800-7 7-.6-4.200-2.800-6.400-7-7 4.200-.6 6.400-2.800 7-7Z',
  compass: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18ZM15.500 8.500l-2 5-5 2 2-5Z',
};
export function Icon({ name, size = 20, className = '', fill = false }) {
  return (
    <svg className={'ic ' + className} width={size} height={size} viewBox="0 0 24 24" fill={fill ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="1.600" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={P[name] || P.compass} />
    </svg>
  );
}

/* ---------- القوس (الهوية البصرية): نافذة المحراب ---------- */
export function ArchDefs() {
  return (
    <svg width="0" height="0" style={{ position: 'absolute' }} aria-hidden="true">
      <defs>
        <linearGradient id="path-grad" x1="1" y1="1" x2="0" y2="0"><stop offset="0" stopColor="#EFC87D" /><stop offset="1" stopColor="#F09410" /></linearGradient>
        <clipPath id="arch-clip" clipPathUnits="objectBoundingBox">
          <path d="M0,0 H1 V1 C0.74,0.99 0.38,0.95 0,0.86 Z" />
        </clipPath>
      </defs>
    </svg>
  );
}
export function Path({ className = '' }) {
  return (
    <div className={'path-wrap ' + className} aria-hidden="true">
      <svg viewBox="0 0 640 260" preserveAspectRatio="none"><path d="M640,118 C510,150 410,240 280,196 C180,160 130,60 40,50 L40,66 C122,74 160,170 270,214 C410,262 520,196 640,172 Z" /></svg>
      <i className="path-dot" />
    </div>
  );
}
export function Arch({ src, alt = '', ratio = '3 / 4.4', className = '', children, line = true, position = 'center', style, p, k }) {
  const m = useMedia(src, { p, k });
  return (
    <div className={'arch ' + className} style={{ aspectRatio: ratio, ...style }}>
      {line && <i className="arch-dot" aria-hidden="true" />}
      <div className="arch-clip">
        {m.src && !(m.hidden && !editing) && <img src={m.src} alt={alt} loading="lazy" style={{ objectPosition: m.pos || position }} {...m.attrs} />}
        {children}
      </div>
    </div>
  );
}

/* ---------- هوكس ---------- */
export function useRoute() {
  const get = () => decodeURIComponent((location.hash || '#/').slice(1).split('?')[0] || '/');
  const [route, setRoute] = useState(get);
  useEffect(() => {
    const f = () => { setRoute(get()); window.scrollTo({ top: 0, behavior: 'instant' }); };
    window.addEventListener('hashchange', f);
    return () => window.removeEventListener('hashchange', f);
  }, []);
  return route;
}
export function useInView(opts = { threshold: 0.35 }) {
  const ref = useRef(null);
  const [seen, setSeen] = useState(false);
  useEffect(() => {
    const el = ref.current; if (!el) return;
    if (!('IntersectionObserver' in window)) { setSeen(true); return; }
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setSeen(true); io.disconnect(); } }, opts);
    io.observe(el); return () => io.disconnect();
  }, []);
  return [ref, seen];
}
export function Counter({ to, suffix = '' }) {
  const [ref, seen] = useInView();
  const [v, setV] = useState(content.home.animateStats ? 0 : to);
  useEffect(() => {
    if (!content.home.animateStats) { setV(to); return; }
    if (!seen) return;
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) { setV(to); return; }
    let raf, t0;
    const step = (t) => { t0 ??= t; const p = Math.min((t - t0) / 1600, 1); setV(Math.round(to * (1 - Math.pow(1 - p, 3)))); if (p < 1) raf = requestAnimationFrame(step); };
    raf = requestAnimationFrame(step); return () => cancelAnimationFrame(raf);
  }, [seen, to]);
  return <span ref={ref} className="num">{v.toLocaleString('en-US')}<T>{suffix}</T></span>;
}

export const waLink = (text) => `${brand.wa}?text=${encodeURIComponent(text)}`;


/* ---------- الشريط العلوي: تاريخ هجري + وقت مكة ---------- */
function TopBar() {
  const [now, setNow] = useState(new Date());
  useEffect(() => { const id = setInterval(() => setNow(new Date()), 30000); return () => clearInterval(id); }, []);
  let hijri = '', time = '';
  try {
    hijri = new Intl.DateTimeFormat('ar-SA-u-ca-islamic-umalqura', { day: 'numeric', month: 'long', year: 'numeric' }).format(now);
    time = new Intl.DateTimeFormat('ar-EG', { hour: 'numeric', minute: '2-digit', timeZone: 'Asia/Riyadh' }).format(now);
  } catch {}
  const days = Math.ceil((new Date('2027-02-08T00:00:00') - now) / 864e5);
  return (
    <div className="topbar">
      <Scope.Provider value="header"><div className="wrap topbar-in">
        <span><Icon name="calendar" size={15} /> {hijri}</span>
        <span><Icon name="clock" size={15} /> <T>الآن في مكة المكرمة</T> {time}</span>
        {days > 0 && days < 400 && <a href="#/tools" className="hide-m"><T>رمضان بعد نحو</T> {days.toLocaleString('ar-EG')} <T>يومًا</T></a>}
        <a href={"tel:" + brand.hotline} className="topbar-hot"><Icon name="phone" size={15} /> <T>الخط الساخن</T> <bdi dir="ltr"><E p="siteSettings.hotline">{brand.hotline}</E></bdi></a>
        <a href={"tel:"+brand.phoneIntl.replace(/[^+0-9]/g,"")} className="topbar-tel"><Icon name="phone" size={15} /> <bdi dir="ltr"><E p="siteSettings.phone">{brand.phone}</E></bdi></a>
      </div></Scope.Provider>
    </div>
  );
}

/* ---------- الهيدر ---------- */
export function Header({ route }) {
  const [open, setOpen] = useState(false);
  const [solid, setSolid] = useState(false);
  useEffect(() => { setOpen(false); }, [route]);
  useEffect(() => {
    const f = () => setSolid(window.scrollY > 40);
    f(); window.addEventListener('scroll', f, { passive: true });
    return () => window.removeEventListener('scroll', f);
  }, []);
  useEffect(() => { document.body.style.overflow = open ? 'hidden' : ''; }, [open]);
  return (
    <header className={'header' + (solid || open ? ' solid' : '')}>
      <TopBar />
      <div className="wrap header-in">
        <a href="#/" className="brand" aria-label="الدهمة للسياحة - الرئيسية">
          <span className="brand-mark"><Pic src={content.siteSettings.logo||"logo.svg"} p="siteSettings.logo" alt="" /></span>
          <span className="brand-text"><b><E p="siteSettings.name">{brand.name}</E></b><small className="en">AL DAHMA TOURS</small></span>
        </a>
        <Scope.Provider value="header"><nav className={'nav' + (open ? ' open' : '')} aria-label="القائمة الرئيسية">
          {nav.map(([n, u]) => (
            <a key={u} href={'#' + u} className={route === u ? 'on' : ''}><T>{n}</T></a>
          ))}
          <a className="nav-cta-m" href="#/contact"><T>تواصل معنا</T></a>
        </nav></Scope.Provider>
        <div className="header-act">
          <a className="btn btn-gold sm hide-m" href={waLink('السلام عليكم، أرغب في الاستفسار عن برامج الحج والعمرة.')} target="_blank" rel="noreferrer">
            <Icon name="whatsapp" size={18} /> <T>تواصل واتساب</T>
          </a>
          <button className="burger" onClick={() => setOpen(!open)} aria-label={open ? 'إغلاق القائمة' : 'فتح القائمة'} aria-expanded={open}>
            <Icon name={open ? 'close' : 'menu'} size={24} />
          </button>
        </div>
      </div>
    </header>
  );
}


/* ---------- شريط التلبية المتحرك + لوحة الحديث (أجواء الحج والعمرة) ---------- */
export function Talbiyah() {
  const t = 'لَبَّيْكَ اللَّهُمَّ لَبَّيْكَ، لَبَّيْكَ لَا شَرِيكَ لَكَ لَبَّيْكَ، إِنَّ الْحَمْدَ وَالنِّعْمَةَ لَكَ وَالْمُلْكَ، لَا شَرِيكَ لَكَ';
  return (
    <Sec k="talbiyah" as="div" className="talb" aria-label="التلبية">
      <div className="talb-track" aria-hidden="true">
        {[0, 1, 2, 3].map((k) => <span key={k}><T s="talbiyah">{t}</T><i>✦</i></span>)}
      </div>
    </Sec>
  );
}
export function HadithBand() {
  return (
    <Sec k="shared-1" className="hadith">
      <Pic src="images/madinah-birds.jpg" alt="" loading="lazy" />
      <div className="hadith-shade" />
      <div className="wrap hadith-in">
        <span className="hadith-orn" aria-hidden="true"><i />✦<i /></span>
        <blockquote>
          <p className="ink"><E p="home.hadith">{content.home.hadith}</E></p>
          <footer><E p="home.hadithSource">{content.home.hadithSource}</E></footer>
        </blockquote>
        <a className="btn btn-gold lg" href={waLink('السلام عليكم، أرغب في حجز رحلة عمرة.')} target="_blank" rel="noreferrer"><Icon name="whatsapp" size={18} /> <T>ابدأ رحلتك إليها</T></a>
      </div>
    </Sec>
  );
}

/* ---------- حسابات التواصل: فقاعات لطيفة ---------- */
const socials = () => [
  { k: 'whatsapp', label: 'واتساب', href: waLink('السلام عليكم، أرغب في الاستفسار.'), cls: 'wa' },
  { k: 'facebook', label: 'فيسبوك', href: brand.facebook, cls: 'fb' },
  { k: 'instagram', label: 'إنستجرام', href: social.instagram, cls: 'ig' },
  { k: 'youtube', label: 'يوتيوب', href: social.youtube, cls: 'yt' },
];
export function SocialBubbles({ className = '', size = 20 }) {
  return (
    <div className={'bubbles ' + className}>
      {socials().map((x, i) => (
        <a key={x.k} className={'bubble ' + x.cls} href={x.href} target="_blank" rel="noreferrer" aria-label={x.label} style={{ '--i': i }}>
          <Icon name={x.k} size={size} /><span className="bubble-tip"><T>{x.label}</T></span>
        </a>
      ))}
    </div>
  );
}
const hubChat = ['السلام عليكم 👋', 'عايز أعرف مواعيد العمرة الجاية', 'أهلًا بيك! هنبعتلك البرنامج والأسعار حالًا ✨'];
export function SocialHub() {
  const [ref, seen] = useInView({ threshold: .25 });
  const logo = content.siteSettings.logo || 'logo.svg';
  return (
    <Sec k="social-hub" className={'sec social-hub' + (seen ? ' seen' : '')}>
      <div className="wrap" ref={ref}>
        <div className="sh-head">
          <span className="sh-kicker"><Icon name="sparkle" size={14} fill /> <T>خليك قريب مننا</T> <Icon name="sparkle" size={14} fill /></span>
          <h2><T>إحنا على بُعد رسالة واحدة</T></h2>
          <p><T>تابع رحلاتنا لحظة بلحظة من مكة والمدينة، واسألنا على واتساب، نرد عليك بنفسنا.</T></p>
        </div>
        <div className="sh-grid">
          <article className="sh-card sh-wa">
            <div className="sh-top"><span className="sh-ic wa"><Icon name="whatsapp" size={30} /></span><div><h3><T>واتساب</T></h3><small><T>الأسرع للحجز والاستفسار</T></small></div><span className="sh-online"><i /><T>متاحين</T></span></div>
            <div className="sh-chat" aria-hidden="true">
              {hubChat.slice(0, 2).map((c, i) => <p key={i} className="me" style={{ '--i': i }}><T>{c}</T></p>)}
              <p className="typing" style={{ '--i': 2 }}><i /><i /><i /></p>
              <p style={{ '--i': 3 }}><T>{hubChat[2]}</T></p>
            </div>
            <div className="sh-lines">
              {waLines.map((n, i) => (
                <a key={n} href={waOf(n, 'السلام عليكم، أرغب في الاستفسار عن رحلة.')} target="_blank" rel="noreferrer" style={{ '--i': i }}>
                  <Icon name="whatsapp" size={18} /><bdi dir="ltr">{n}</bdi>{i === 0 && <em><T>الرئيسي</T></em>}
                </a>
              ))}
            </div>
            <a className="sh-hot" href={'tel:' + brand.hotline}><Icon name="phone" size={18} /> <T>الخط الساخن</T> <b dir="ltr">{brand.hotline}</b></a>
          </article>
          <a className="sh-card sh-fb" href={brand.facebook} target="_blank" rel="noreferrer">
            <span className="sh-ic fb"><Icon name="facebook" size={30} /></span>
            <h3><T>فيسبوك</T></h3>
            <p><T>عروض الرحلات أول بأول، وتعليقات ضيوفنا بعد كل رحلة.</T></p>
            <span className="sh-btn"><T>تابع صفحتنا</T> <Icon name="arrow" size={16} /></span>
            <span className="sh-float" aria-hidden="true"><i>👍</i><i>❤️</i><i>👍</i><i>❤️</i><i>😍</i></span>
          </a>
          <a className="sh-card sh-ig" href={social.instagram} target="_blank" rel="noreferrer">
            <span className="sh-ring"><img src={logo} alt="" /></span>
            <h3><T>إنستجرام</T></h3>
            <small dir="ltr">{social.instagramHandle}</small>
            <p><T>صور وستوري من قلب الحرمين.</T></p>
            <span className="sh-btn"><T>شوف صورنا</T> <Icon name="arrow" size={16} /></span>
          </a>
          <a className="sh-card sh-yt" href={social.youtube} target="_blank" rel="noreferrer">
            <span className="sh-ic yt"><Icon name="youtube" size={32} /></span>
            <div><h3><T>يوتيوب</T></h3><small dir="ltr">{social.youtubeHandle}</small>
            <p><T>فيديوهات رحلاتنا كاملة، بالصوت والصورة.</T></p></div>
            <span className="sh-btn"><T>اشترك في القناة</T> <Icon name="arrow" size={16} /></span>
          </a>
        </div>
      </div>
    </Sec>
  );
}

/* ---------- الفوتر ---------- */
export function Footer() {
  return (
    <Scope.Provider value="footer"><footer className="footer">
      <div className="footer-cta wrap">
        <div>
          <h2><T>جاهز لرحلتك؟ نبدأ بمحادثة واحدة.</T></h2>
          <p><T>أخبرنا بموعد سفرك وعدد المسافرين، ونرجع إليك ببرنامج واضح.</T></p>
        </div>
        <a className="btn btn-gold lg" href={waLink('السلام عليكم، أرغب في الاستفسار عن برنامج رحلة.')} target="_blank" rel="noreferrer">
          <Icon name="whatsapp" /> <T>ابدأ المحادثة على واتساب</T>
        </a>
      </div>
      <div className="wrap footer-grid">
        <div className="f-brand">
          <div className="brand"><span className="brand-mark"><Pic src={content.siteSettings.logo||"logo.svg"} p="siteSettings.logo" alt="" /></span><span className="brand-text"><b><E p="siteSettings.name">{brand.name}</E></b><small className="en">AL DAHMA TOURS</small></span></div>
          <p className="f-motto"><E p="siteSettings.motto">{brand.motto}</E>.</p>
          <SocialBubbles className="f-social" />
          <p><T>شركة سياحة مرخصة برقم</T> <T force s="company">{brand.license}</T> <T>من الفئة (</T><T s="company">{brand.licenseClass}</T><T>)، متخصصة في الحج والعمرة وكل خدمات السفر.</T></p>
        </div>
        <div><h4><T>البرامج</T></h4><a href="#/memories"><T>من رحلاتنا</T></a><a href="#/umrah"><T>العمرة</T></a><a href="#/hajj"><T>الحج</T></a><a href="#/tourism"><T>السياحة الداخلية</T></a><a href="#/tourism"><T>السياحة الخارجية</T></a></div>
        <div><h4><T>الخدمات</T></h4><a href="#/services"><T>حجز الطيران</T></a><a href="#/hotels"><T>الفنادق والإقامة</T></a><a href="#/transport"><T>النقل والانتقالات</T></a><a href="#/blog"><T>دليل السفر والمقالات</T></a><a href="#/reviews"><T>آراء العملاء</T></a><a href="#/services"><T>التأشيرات</T></a></div>
        <div>
          <h4><T>تواصل معنا</T></h4>
          <a href={"tel:" + brand.hotline}><Icon name="phone" size={16} /> <T>الخط الساخن</T> <bdi dir="ltr"><E p="siteSettings.hotline">{brand.hotline}</E></bdi></a>
          <a href={waLink('السلام عليكم')} target="_blank" rel="noreferrer"><Icon name="whatsapp" size={16} /> <T>واتساب</T> <bdi dir="ltr"><E p="siteSettings.phoneIntl">{brand.phoneIntl}</E></bdi></a>
          <a href={'tel:'+brand.phoneIntl.replace(/[^+0-9]/g,'')}><Icon name="phone" size={16} /> <E p="siteSettings.phone">{brand.phone}</E></a>
          {waLines.slice(1).map((n) => <a key={n} href={waOf(n, 'السلام عليكم')} target="_blank" rel="noreferrer"><Icon name="whatsapp" size={16} /> <T>واتساب</T> <bdi dir="ltr">{n}</bdi></a>)}
          <a href={brand.facebook} target="_blank" rel="noreferrer"><Icon name="facebook" size={16} /> <T>صفحة فيسبوك</T></a>
          <a href={social.instagram} target="_blank" rel="noreferrer"><Icon name="instagram" size={16} /> <T>إنستجرام</T></a>
          <a href={social.youtube} target="_blank" rel="noreferrer"><Icon name="youtube" size={16} /> <T>يوتيوب</T></a>
          <a href={brand.website} target="_blank" rel="noreferrer"><Icon name="globe" size={16} /> aldahmatours.com</a>
        </div>
        <div className="f-branches">
          <h4><T>الفروع</T></h4>
          {brand.branches.map(([c, a, id]) => <p key={id || c}><b><E p={'siteSettings.branches#' + id + '.name'}>{c}</E></b><E p={'siteSettings.branches#' + id + '.address'}>{a}</E></p>)}
          <p className="f-hours"><E p="siteSettings.hours">{brand.hours}</E></p>
        </div>
      </div>
      <div className="wrap footer-bottom">
        <span>© {new Date().getFullYear()} <T>الدهمة للسياحة. جميع الحقوق محفوظة.</T></span>
        <a href="#/admin"><T>إدارة المحتوى</T></a>
        <span><T>ترخيص رقم</T> <T force s="company">{brand.license}</T> <T>· الفئة (</T><T s="company">{brand.licenseClass}</T>)</span>
      </div>
    </footer></Scope.Provider>
  );
}

/* ---------- عناصر عامة ---------- */
export function Float() {
  const [top, setTop] = useState(false);
  const [pct, setPct] = useState(0);
  const [chat, setChat] = useState(false);
  const [hi, setHi] = useState(false);
  useEffect(() => {
    const f = () => {
      const h = document.documentElement; const max = h.scrollHeight - innerHeight;
      setPct(max > 0 ? scrollY / max : 0); setTop(scrollY > 700);
    };
    f(); addEventListener('scroll', f, { passive: true }); return () => removeEventListener('scroll', f);
  }, []);
  useEffect(() => {
    const k = (e) => e.key === 'Escape' && setChat(false); const c = () => setChat(false);
    addEventListener('keydown', k); addEventListener('hashchange', c); return () => { removeEventListener('keydown', k); removeEventListener('hashchange', c); };
  }, []);
  // تحية صغيرة بجانب زر واتساب، مرة واحدة في الزيارة
  useEffect(() => {
    if (editing) return;
    try { if (sessionStorage.getItem('dahma_hi')) return; } catch {}
    const show = setTimeout(() => setHi(true), 14000), hide = setTimeout(() => setHi(false), 14000 + 7000);
    return () => { clearTimeout(show); clearTimeout(hide); };
  }, []);
  const seen = () => { setHi(false); try { sessionStorage.setItem('dahma_hi', '1'); } catch {} };
  const open = () => { seen(); setChat(!chat); };
  const q = [['العمرة', 'أرغب في الاستفسار عن برامج العمرة.', 'kaaba'], ['الحج', 'أرغب في الاستفسار عن برامج الحج.', 'moon'], ['السياحة', 'أرغب في الاستفسار عن رحلة سياحية.', 'globe'], ['الطيران والفنادق', 'أرغب في حجز طيران أو فندق.', 'plane']];
  const logo = content.siteSettings.logo || 'logo.svg';
  return (
    <Scope.Provider value="float">
      <div className="progress" style={{ transform: `scaleX(${pct})` }} />
      {chat && (
        <div className="chat cute" role="dialog" aria-label="تواصل سريع">
          <div className="chat-h">
            <span className="chat-face"><img src={logo} alt="" /><i /></span>
            <div><b><T>أهلًا بيك 👋</T></b><small><T>نرد من 10 صباحًا إلى 9 مساءً، والجمعة إجازة.</T></small></div>
            <button type="button" className="chat-x" onClick={() => setChat(false)} aria-label="إغلاق"><Icon name="close" size={18} /></button>
          </div>
          <p className="chat-bubble"><T>تحب تسألنا عن إيه؟ اختار وهنكمل معاك على واتساب.</T></p>
          <div className="chat-q">
            {q.map(([t, m, ic], i) => <a key={t} href={waLink('السلام عليكم، ' + m)} target="_blank" rel="noreferrer" style={{ '--i': i }}><Icon name={ic} size={20} /><T>{t}</T><Icon name="arrow" size={16} className="go" /></a>)}
          </div>
          <div className="chat-lines">
            <small><T>أو كلّمنا على أي رقم واتساب</T></small>
            <div>{waLines.map((n) => <a key={n} href={waOf(n, 'السلام عليكم')} target="_blank" rel="noreferrer"><Icon name="whatsapp" size={15} /><bdi dir="ltr">{n}</bdi></a>)}</div>
          </div>
          <div className="chat-follow"><small><T>تابعنا</T></small><SocialBubbles size={18} /></div>
          <a className="chat-call" href={'tel:' + brand.hotline}><Icon name="phone" size={18} /> <T>أو اتصل بالخط الساخن</T> <bdi dir="ltr"><E p="siteSettings.hotline">{brand.hotline}</E></bdi></a>
        </div>
      )}
      {hi && !chat && (
        <div className="fab-hi" role="status">
          <button type="button" className="fab-hi-msg" onClick={open}><T>السلام عليكم 👋 تحب نساعدك تختار رحلتك؟</T></button>
          <button type="button" className="fab-hi-x" onClick={seen} aria-label="إخفاء"><Icon name="close" size={13} /></button>
        </div>
      )}
      <button className={'fab' + (chat ? ' open' : '')} onClick={open} aria-expanded={chat} aria-label={chat ? 'إغلاق' : 'تواصل سريع'}><Icon name={chat ? 'close' : 'whatsapp'} size={28} /></button>
      <button className={'to-top' + (top ? ' show' : '')} onClick={() => scrollTo({ top: 0, behavior: 'smooth' })} aria-label="للأعلى"><Icon name="up" /></button>
      <nav className="mbar four" aria-label="تواصل سريع">
        <a href={'tel:' + brand.hotline}><Icon name="phone" size={20} /> <T>اتصل</T></a>
        <a className="main" href={waLink('السلام عليكم، أرغب في الاستفسار.')} target="_blank" rel="noreferrer"><Icon name="whatsapp" size={20} /> <T>واتساب</T></a>
        <button type="button" onClick={open} aria-expanded={chat}><Icon name="heart" size={20} /> <T>تابعنا</T></button>
        <a href="#/tools"><Icon name="compass" size={20} /> <T>صمّم رحلتك</T></a>
      </nav>
    </Scope.Provider>
  );
}

export function PageHero({ title, lead, image, crumb, position, cta = 'اسأل عن هذا البرنامج' }) {
  const custom = content.pageHeroes[crumb];
  const base = 'pageHeroes.' + crumb + '.';
  if(custom) ({title,lead,image,cta=cta}=custom);
  return (
    <Sec k="hero" fixed className="phero">
      <Path className="phero-path" />
      <div className="wrap phero-in">
        <div className="phero-copy">
          <p className="crumb"><a href="#/"><T>الرئيسية</T></a> / <T>{crumb}</T></p>
          <h1><E p={base + 'title'}>{title}</E></h1>
          <p className="lead"><E p={base + 'lead'}>{lead}</E></p>
          <a className="btn btn-gold lg" href={waLink(`السلام عليكم، أرغب في الاستفسار عن: ${crumb}`)} target="_blank" rel="noreferrer"><Icon name="whatsapp" /> <E p={base + 'cta'}>{cta}</E></a>
        </div>
        <Arch src={image} ratio="3 / 3.7" className="phero-arch" position={position} p={custom && base + 'image'} />
      </div>
    </Sec>
  );
}

export function Faq() {
  const items = list('faqs', content.faqs);
  const [cur, setCur] = useState(0);
  return (
    <div className="faq">
      {items.map((x, i) => (
        <div key={x.id} {...at(x)} className={'faq-i' + (cur === i ? ' open' : '')}>
          <button onClick={() => setCur(cur === i ? -1 : i)} aria-expanded={cur === i}>
            <span><R o={x} f="title" /></span><Icon name={cur === i ? 'minus' : 'plus'} size={20} />
          </button>
          <div className="faq-a"><p><R o={x} f="summary" /></p></div>
        </div>
      ))}
      <Add to="faqs" label="سؤال" />
    </div>
  );
}

/* نقاط بعلامة صح، قابلة للإضافة والمسح */
export function Ticks({ k, items, className = 'ticks', size = 20 }) {
  const rows = rowsOf(k, items);
  return <><ul className={className}>{rows.map((x) => <li key={x.id} {...at(x)}><Icon name="check" size={size} /><T>{size === 18 || className === 'ab-quick' ? ' ' : ''}</T><R o={x} f="t" /></li>)}</ul><Add to={'lists.' + k} label="نقطة" /></>;
}

export function InquiryForm({ title = 'أخبرنا عن رحلتك', compact = false }) {
  const [f, setF] = useState({ name: '', type: 'عمرة', when: '', people: '2', note: '' });
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });
  const submit = (e) => {
    e.preventDefault();
    const msg = `السلام عليكم، أرغب في الاستفسار عن رحلة.\nالاسم: ${f.name || '-'}\nنوع الرحلة: ${f.type}\nالموعد المتوقع: ${f.when || '-'}\nعدد المسافرين: ${f.people}\n${f.note ? 'ملاحظات: ' + f.note : ''}`;
    const a = document.createElement('a'); a.href = waLink(msg); a.target = '_blank'; a.rel = 'noopener'; document.body.appendChild(a); a.click(); a.remove();
  };
  return (
    <form className={'form' + (compact ? ' compact' : '')} onSubmit={submit}>
      <h3><T>{title}</T></h3>
      <label><T>الاسم</T><input value={f.name} onChange={set('name')} placeholder="اسمك الكريم" required /></label>
      <div className="row2">
        <label><T>نوع الرحلة</T>
          <select value={f.type} onChange={set('type')}>
            {['عمرة', 'حج', 'زيارة المدينة المنورة', 'سياحة داخلية', 'سياحة خارجية', 'حجز طيران', 'حجز فندق', 'تأشيرة'].map((o) => <option key={o}>{o}</option>)}
          </select>
        </label>
        <label><T>عدد المسافرين</T><input type="number" min="1" max="99" value={f.people} onChange={set('people')} /></label>
      </div>
      <label><T>الموعد المتوقع</T><input value={f.when} onChange={set('when')} placeholder="مثال: رمضان القادم" /></label>
      {!compact && <label><T>ملاحظات</T><textarea rows="3" value={f.note} onChange={set('note')} placeholder="مستوى الإقامة، عدد الليالي، أي طلب خاص" /></label>}
      <button className="btn btn-gold lg block" type="submit"><Icon name="whatsapp" /> <T>أرسل الطلب عبر واتساب</T></button>
      <small className="hint"><T>سيفتح تطبيق واتساب برسالة جاهزة، وليس عليك إلا الإرسال.</T></small>
    </form>
  );
}
