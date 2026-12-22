import { T, E, R, Sec, Add, rowsOf, at, pathOf } from '../editable';
import { editing } from '../content';
import { PublishedSections } from './PublishedContent';
import React, { useState } from 'react';
import { Arch, Icon, PageHero, Ticks, InquiryForm, Counter, SocialHub, waLink } from '../ui';
import { Transport } from './Transport';
import { Vid } from './Home';
import { useEffect } from 'react';
import { video } from '../data';
import { brand, img, rites, hajjDays, miqats, ziyarat, checklist, serviceRows, destinations, faq, stats } from '../data';

/* ---------- السياحة ---------- */
const ticks1 = ['طيران وفنادق بأسعار واضحة ومكتوبة', 'برامج للعائلات والأزواج والمجموعات', 'انتقالات ومزارات منظمة'];

export function Tourism() {
  const [tab, setTab] = useState('domestic');
  const places = rowsOf('tourism-' + tab, destinations[tab]);
  return (
    <>
      <PageHero crumb="السياحة" title="إجازتك القادمة، على مقاسك" lead="رحلات داخل مصر وخارجها، نرتبها لك من التذكرة إلى الفندق إلى الانتقالات." image={img.sea} />
      <PublishedSections filter={["tourism"]} />
      <Sec k="inner-1" className="sec">
        <div className="wrap">
          <div className="sec-head"><h2><T>اختر وجهتك</T></h2></div>
          <div className="seg" role="tablist">
            <button role="tab" aria-selected={tab === 'domestic'} className={tab === 'domestic' ? 'on' : ''} onClick={() => setTab('domestic')}><T>داخل مصر</T></button>
            <button role="tab" aria-selected={tab === 'international'} className={tab === 'international' ? 'on' : ''} onClick={() => setTab('international')}><T>حول العالم</T></button>
          </div>
          <div className="dest-grid">
            {places.map((d) => (
              <a key={d.id} {...at(d)} className="dest" href={waLink(`السلام عليكم، أرغب في الاستفسار عن رحلة إلى ${d.t}.`)} target="_blank" rel="noreferrer">
                <span className="dest-arch" aria-hidden="true" />
                <h3><R o={d} f="t" /></h3>
                <p><R o={d} f="tag" /></p>
                <span className="dest-go"><T>اسأل عن الرحلة</T> <Icon name="arrow" size={16} /></span>
              </a>
            ))}
          </div>
          <Add to={'lists.tourism-' + tab} label="وجهة" />
        </div>
      </Sec>
      <Sec k="inner-2" className="sec sea">
        <div className="wrap sea-in">
          <div className="sea-copy">
            <h2><T>إجازة تبدأ من البحر</T></h2>
            <p className="para"><T>شواطئ وهواء وأفق مفتوح. نرتب لك الإقامة والانتقالات والرحلات البحرية، وتختار أنت إيقاع الإجازة.</T></p>
            <a className="btn btn-gold lg" href={waLink('السلام عليكم، أرغب في الاستفسار عن رحلة بحرية أو شاطئية.')} target="_blank" rel="noreferrer"><T>اسأل عن رحلات الشواطئ</T></a>
          </div>
          <div className="sea-vid"><Vid v={video.sea} label="رحلة بحرية" /></div>
        </div>
      </Sec>
      <Sec k="inner-3" className="sec sand">
        <div className="wrap two">
          <div>
            <h2><T>رحلة تُصمَّم حولك</T></h2>
            <p className="para"><T>أخبرنا بميزانيتك ومدة إجازتك ومن سيسافر معك، ونقترح عليك وجهة وبرنامجًا مناسبين. نحجز الطيران والفندق والانتقالات في مكان واحد.</T></p>
            <Ticks k="tourism-ticks1" items={ticks1} />
          </div>
          <InquiryForm compact title="اطلب رحلتك" />
        </div>
      </Sec>
    </>
  );
}

const rowsA = serviceRows.slice(0, 2), rowsB = serviceRows.slice(3);
function Row({ s, i }) {
  return (
    <article {...at(s)} className={'srow' + (i % 2 ? ' rev' : '')}>
      <div className="srow-imgs">
        <Arch src={s.img} p={pathOf(s, 'img')} ratio="3 / 4" className="s1" />
        <Arch src={s.img2} p={pathOf(s, 'img2')} ratio="3 / 4" line={false} className="s2" />
      </div>
      <div className="srow-txt">
        <h2><R o={s} f="t" /></h2>
        <p><R o={s} f="d" /></p>
        <ul className="ticks">{s.list.map((l, i) => <li key={i}><Icon name="check" size={20} /><R o={s} f={'list.' + i} /></li>)}</ul>
        <a className="btn btn-dark" href={waLink(`السلام عليكم، أرغب في الاستفسار عن ${s.t}.`)} target="_blank" rel="noreferrer"><T>اطلب</T> <R o={s} f="t" /></a>
      </div>
    </article>
  );
}

/* ---------- الخدمات ---------- */
export function Services() {
  return (
    <>
      <PageHero crumb="الخدمات" title="خدمات سفر كاملة في مكان واحد" lead="طيران، فنادق، انتقالات، تأشيرات. نرتبها معًا فلا تتشتت بين أكثر من جهة." image={img.wing} />
      <Sec k="inner-4" className="sec">
        <div className="wrap">{rowsOf('services-main', rowsA).map((s, i) => <Row key={s.id} s={s} i={i} />)}<Add to="lists.services-main" label="خدمة" /></div>
      </Sec>
      <Transport />
      <Sec k="inner-5" className="sec">
        <div className="wrap">{rowsOf('services-more', rowsB).map((s, i) => <Row key={s.id} s={s} i={i} />)}<Add to="lists.services-more" label="خدمة" /></div>
      </Sec>
    </>
  );
}

/* ---------- تواصل ---------- */

const branch = (id) => editing ? { 'data-item': 'siteSettings.branches#' + id } : {};
function Branches() {
  const [now, setNow] = useState(() => new Date());
  useEffect(() => { const id = setInterval(() => setNow(new Date()), 60000); return () => clearInterval(id); }, []);
  const f = new Intl.DateTimeFormat('en-US', { timeZone: 'Africa/Cairo', weekday: 'short', hour: 'numeric', hour12: false }).formatToParts(now);
  const day = f.find((p) => p.type === 'weekday').value; const hr = +f.find((p) => p.type === 'hour').value % 24;
  const open = day !== 'Fri' && hr >= 10 && hr < 21;
  const label = open ? 'مفتوح الآن حتى 9 مساءً' : day === 'Thu' && hr >= 21 || day === 'Fri' ? 'مغلق الآن، نفتح السبت 10 صباحًا' : 'مغلق الآن، نفتح 10 صباحًا';
  return (
    <Sec k="inner-6" className="sec sand">
      <div className="wrap">
        <div className="sec-head"><h2><T>فروعنا</T></h2><p><E p="siteSettings.hours">{brand.hours}</E><T>. بتوقيت القاهرة.</T></p></div>
        <span className={'br-state' + (open ? ' on' : '')}><i /><T>{label}</T></span>
        <div className="br-grid">
          {brand.branches.map(([c, a, id]) => (
            <article key={id || c} {...branch(id)} className="br">
              <Icon name="pin" size={24} />
              <h3><T>فرع</T> <E p={'siteSettings.branches#' + id + '.name'}>{c}</E></h3>
              <p><E p={'siteSettings.branches#' + id + '.address'}>{a}</E></p>
              <a className="btn btn-dark sm" href={'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent('الدهمة للسياحة ' + a + ' ' + c)} target="_blank" rel="noreferrer"><T>افتح الخريطة</T></a>
            </article>
          ))}
        </div>
        <Add to="siteSettings.branches" label="فرع" />
        <p className="br-hot"><T>الخط الساخن</T> <bdi dir="ltr"><E p="siteSettings.hotline">{brand.hotline}</E></bdi></p>
      </div>
    </Sec>
  );
}
export function Contact() {
  return (
    <>
      <PageHero crumb="تواصل معنا" title="نردّ عليك بنفسنا" lead="اكتب لنا على واتساب أو اتصل بنا، وسنساعدك في اختيار الأنسب." image={img.toHaram} cta="راسلنا الآن" />
      <Sec k="inner-7" className="sec">
        <div className="wrap two">
          <div className="contact-list">
            <a href={waLink('السلام عليكم')} target="_blank" rel="noreferrer"><Icon name="whatsapp" size={26} /><div><b><T>واتساب</T></b><span dir="ltr"><E p="siteSettings.phoneIntl">{brand.phoneIntl}</E></span></div></a>
            <a href={'tel:+2' + brand.phone}><Icon name="phone" size={26} /><div><b><T>اتصال هاتفي</T></b><span dir="ltr"><E p="siteSettings.phone">{brand.phone}</E></span></div></a>
            <a href={brand.facebook} target="_blank" rel="noreferrer"><Icon name="facebook" size={26} /><div><b><T>فيسبوك</T></b><span><T>الدهمة للسياحة</T></span></div></a>
            <a href={brand.website} target="_blank" rel="noreferrer"><Icon name="globe" size={26} /><div><b><T>الموقع الرسمي</T></b><span dir="ltr">aldahmatours.com</span></div></a>
            <div className="lic"><Icon name="shield" size={26} /><div><b><T>ترخيص رقم</T> <T force s="company">{brand.license}</T></b><span><T>الفئة (</T><T s="company">{brand.licenseClass}</T>)</span></div></div>
          </div>
          <InquiryForm />
        </div>
      </Sec>
      <SocialHub />
      <Branches />
    </>
  );
}
