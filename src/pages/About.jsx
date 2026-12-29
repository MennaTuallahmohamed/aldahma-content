import { T, TCount, E, R, Pic, Sec, Add, useMedia, list, rowsOf, at, pathOf } from '../editable';
import { pilgrimCount } from '../day/model.js';
import { content, resolveMedia } from '../content';
import React, { useEffect, useRef, useState } from 'react';
import { Arch, Icon, Counter, Ticks, InquiryForm, Talbiyah, HadithBand, waLink, useInView } from '../ui';
import { brand, img, video, stats } from '../data';
import { Branches } from './Inner';
import { real } from '../real-media';
import '../about-crew.css';

/* ---------- 1) الهيرو: نافذة حية على الحرم ---------- */
function Hero() {
  const v = useRef(null);
  const hero = content.pageHeroes['عن الدهمة'], base = 'pageHeroes.عن الدهمة.', film = useMedia(video.makkah.src, { kind: 'video' });
  useEffect(() => { v.current && v.current.play().catch(() => {}); }, []);
  return (
    <Sec k="about-1" className="ab-hero">
      <Pic className="ab-hero-bg" src={hero.image} p={base + 'image'} alt="" />
      <div className="ab-hero-shade" />
      <div className="wrap ab-hero-in">
        <div className="ab-hero-copy">
          <p className="hero-badge"><Icon name="shield" size={18} /> <T>ترخيص رقم</T> <T force s="company">{brand.license}</T> <T>· الفئة (</T><T s="company">{brand.licenseClass}</T>)</p>
          <h1><E p={base + 'title'}>{hero.title}</E></h1>
          <p className="ab-sub"><E p={base + 'lead'}>{hero.lead}</E></p>
          <div className="hero-cta">
            <a className="btn btn-gold lg" href={waLink('السلام عليكم، أرغب في حجز مقعد في رحلة عمرة أو حج.')} target="_blank" rel="noreferrer"><Icon name="whatsapp" /> <E p={base + 'cta'}>{hero.cta}</E></a>
            <a className="btn btn-ghost lg" href="#ab-story" onClick={(e) => { e.preventDefault(); document.getElementById('ab-story')?.scrollIntoView({ behavior: 'smooth' }); }}><T>تعرّف علينا</T></a>
          </div>
        </div>
        <div className="ab-hero-win">
          <Arch ratio="478 / 850" className="ab-win">
            <video ref={v} src={film.src} poster={film.changed ? undefined : resolveMedia(video.makkah.poster)} muted loop playsInline autoPlay preload="metadata" {...film.attrs} />
          </Arch>
          <span className="ab-live"><i /> <T>من ساحات الحرم</T></span>
        </div>
      </div>
    </Sec>
  );
}

/* ---------- 2) من نحن + ختم الترخيص ---------- */
const quick = ['نوضح لك ما يشمله البرنامج قبل أن تحجز', 'نجيب على واتساب في أي وقت تحتاجنا فيه', 'نرافقك حتى تعود إلى بيتك سالمًا'];
const early = ['فنادق أقرب إلى الحرم قبل أن تمتلئ', 'مواعيد طيران أنسب وأسعار أهدأ', 'وقت كافٍ لتجهيز التأشيرة والأوراق', 'راحة بال قبل السفر بأسابيع'];
function Story() {
  return (
    <Sec k="about-2" className="sec" id="ab-story">
      <div className="wrap ab-story">
        <div>
          <h2><T>شرف نحمله، وأمانة نؤديها</T></h2>
          <p className="para ab-brief"><TCount n={pilgrimCount(content.home.stats)}>الدهمة للسياحة: أكثر من 17 عامًا من الخبرة في تنظيم رحلات الحج والعمرة والسياحة الدينية، وخدمة أكثر من 50,000 حاج ومعتمر.</TCount></p>
          <p className="para"><T>الدهمة للسياحة شركة مرخصة برقم</T> <T force s="company">{brand.license}</T> <T>من الفئة (</T><T s="company">{brand.licenseClass}</T><T>)، تخصصت في رحلات الحج والعمرة، وتقدم إلى جانبها السياحة الداخلية والخارجية وحجز الطيران والفنادق والنقل.</T></p>
          <p className="para"><T>نؤمن أن خدمة ضيف الرحمن شرف قبل أن تكون عملًا. لذلك نختار الفندق والرحلة والنقل بأنفسنا، ونُرفق بكل مجموعة مرشدًا دينيًا ومشرفًا إداريًا، ونبقى على الهاتف قبل السفر وأثناءه وبعده.</T></p>
          <Ticks k="about-quick" className="ab-quick" items={quick} />
        </div>
        <div className="ab-seal-wrap">
          <Arch src={img.towers} ratio="3 / 4" className="ab-story-arch" />
          <div className="ab-seal" aria-label={`ترخيص رقم ${brand.license} فئة ${brand.licenseClass}`}>
            <svg viewBox="0 0 120 120" aria-hidden="true"><path d="M60 4l10 12 15-5 5 15 15 4-3 16 12 11-12 11 3 16-15 4-5 15-15-5-10 12-10-12-15 5-5-15-15-4 3-16L4 62l12-11-3-16 15-4 5-15 15 5z" /></svg>
            <div><small><T>ترخيص رقم</T></small><b><T force s="company">{brand.license}</T></b><span><T>الفئة (</T><T s="company">{brand.licenseClass}</T>)</span></div>
          </div>
        </div>
      </div>
    </Sec>
  );
}

/* ---------- 3) المشاهد: سكرول يعيشك أجواء الرحلة ---------- */
const scenes = [
  { img: img.kaabaArch, pos: 'center 40%', t: 'أول نظرة إلى الكعبة', d: 'لحظة تنتظرها منذ سنوات. نحرص ألا يشغلك فيها شيء، لا حجز ولا تذكرة ولا موعد.' },
  { img: img.haramHall, pos: 'center', t: 'تطوف مع الآلاف وقلبك واحد', d: 'نرتب لك الإقامة والانتقال، فتصل إلى الطواف بكامل قوتك وهدوئك.' },
  { img: img.streetNight, pos: 'center', t: 'ليالي مكة', d: 'تمشي إلى الحرم في هدوء الليل، ونختار لك مكان إقامة يناسب قدرتك وقدرة من معك.' },
  { img: img.arafatDusk, pos: 'center 70%', t: 'يوم عرفة', d: 'أعظم أيام العمر. يرافقك مرشد ومشرف في كل مشعر، وتتفرغ أنت للدعاء.' },
  { img: img.trainInside, pos: 'center', t: 'بين الحرمين بلا تعب', d: 'قطار سريع أو سيارة خاصة تنقلك من مكة إلى المدينة وأنت مرتاح.' },
  { img: img.madinahSunset, pos: 'center', t: 'ثم المدينة، حيث السكينة', d: 'زيارة المسجد النبوي بجدول مريح وخطوات واضحة، بلا استعجال.' },
  { img: img.quranCourt, pos: 'center', t: 'وقت للقرآن في أروقة النبي ﷺ', d: 'نترك لك ساعات حرة لتجلس مع كتاب الله، فهذه ثمرة الرحلة.' },
];
function Scenes() {
  const items = rowsOf('about-scenes', scenes, 1), count = items.length;
  const ref = useRef(null);
  const [i, setI] = useState(0);
  useEffect(() => {
    const f = () => {
      const el = ref.current; if (!el) return;
      const r = el.getBoundingClientRect();
      const total = r.height - innerHeight;
      const p = total > 0 ? Math.min(0.999, Math.max(0, -r.top / total)) : 0;
      setI(Math.floor(p * count));
    };
    f(); addEventListener('scroll', f, { passive: true }); addEventListener('resize', f);
    return () => { removeEventListener('scroll', f); removeEventListener('resize', f); };
  }, [count]);
  return (
    <Sec k="about-3" id="ab-scenes" ref={ref} className="scenes" style={{ height: `${count * 85 + 15}vh` }}>
      <div className="scenes-stick">
        {items.map((s, k) => (
          <div key={s.id} {...at(s)} className={'scene' + (k === i ? ' on' : '')} aria-hidden={k !== i}>
            <Pic className="scene-bg" src={s.img} p={pathOf(s, 'img')} alt="" />
            <div className="scene-shade" />
            <div className="wrap scene-in">
              <div className="scene-copy">
                <small><T>تخيّل</T></small>
                <h2><R o={s} f="t" /></h2>
                <p><R o={s} f="d" /></p>
              </div>
              <Arch src={s.img} p={pathOf(s, 'img')} ratio="3 / 4.2" className="scene-arch" position={s.pos} />
            </div>
          </div>
        ))}
        <div className="scene-dots" aria-hidden="true">{items.map((s, k) => <i key={s.id} className={k === i ? 'on' : ''} />)}</div>
        <a className="scene-cta btn btn-gold" href={waLink('السلام عليكم، أرغب في حجز رحلة.')} target="_blank" rel="noreferrer"><Icon name="whatsapp" size={18} /> <T>احجز رحلتك</T></a>
      </div>
    </Sec>
  );
}


/* ---------- بين الحرمين ---------- */
const bridge = [
  { t: 'مكة المكرمة', d: 'الطواف والسعي', src: img.kaabaNight, pos: 'center' },
  { t: 'قطار الحرمين', d: 'رحلة مريحة بين المدينتين', src: img.trainStation, pos: '72% center' },
  { t: 'المدينة المنورة', d: 'سكينة المسجد النبوي', src: img.madinahDome, pos: 'center' },
];
function Bridge() {
  const [ref, seen] = useInView({ threshold: 0.25 });
  return (
    <Sec k="about-4" className="sec bridge">
      <div className="wrap">
        <div className="sec-head"><h2><T>نرافقك من الحرم إلى الحرم</T></h2><p><T>من الطواف في مكة، إلى القطار السريع، إلى سكينة المدينة المنورة. رحلة واحدة بإشراف واحد.</T></p></div>
        <div ref={ref} className={'bridge-row' + (seen ? ' seen' : '')}>
          <svg className="bridge-path" viewBox="0 0 1000 120" preserveAspectRatio="none" aria-hidden="true"><path d="M0,60 C160,0 340,120 500,60 S840,0 1000,60" /></svg>
          {rowsOf('about-bridge', bridge, 3).map((x, i) => (
            <div key={x.id} {...at(x)} className="bridge-stop" style={{ '--i': i }}>
              <Arch src={x.src} p={pathOf(x, 'src')} ratio="3 / 4" position={x.pos} />
              <h3><R o={x} f="t" /></h3>
              <p><R o={x} f="d" /></p>
            </div>
          ))}
        </div>
      </div>
    </Sec>
  );
}

/* ---------- 4) ما نعدك به ---------- */
const promises = [
  { icon: 'kaaba', t: 'برنامج واضح قبل الحجز', d: 'تعرف الفندق والمدة والانتقالات وما يشمله السعر قبل أن تقرر.' },
  { icon: 'hotel', t: 'إقامة مختارة بعناية', d: 'نذكر لك المسافة إلى الحرم وطبيعة الغرفة بصراحة.' },
  { icon: 'users', t: 'مرشد ومشرف مع المجموعة', d: 'تسأل فيُجاب عليك في الموقع نفسه، لا عبر الهاتف فقط.' },
  { icon: 'id', t: 'أوراقك على عاتقنا', d: 'نراجع التأشيرة والحجوزات قبل السفر حتى لا تتفاجأ في المطار.' },
  { icon: 'whatsapp', t: 'نردّ عليك بسرعة', d: 'واتساب وهاتف يردّ عليك قبل السفر وأثناءه وبعده.' },
  { icon: 'moon', t: 'نحترم عبادتك', d: 'جدول لا يرهقك، ووقت كافٍ للطواف والصلاة والدعاء.' },
];
function Promises() {
  return (
    <Sec k="about-5" className="sec sand">
      <div className="wrap">
        <div className="sec-head"><h2><T>ما نلتزم به معك</T></h2><p><T>ستة التزامات نعمل بها في كل رحلة، كبيرة كانت أو صغيرة.</T></p></div>
        <div className="prom-grid">
          {rowsOf('about-promises', promises).map((x) => (
            <div key={x.id} {...at(x)} className="prom">
              <span className="prom-ic"><Icon name={x.icon} size={26} /></span>
              <div><h3><R o={x} f="t" /></h3><p><R o={x} f="d" /></p></div>
            </div>
          ))}
        </div>
        <Add to="lists.about-promises" label="التزام" />
      </div>
    </Sec>
  );
}

/* ---------- 5) الحجز المبكر + النموذج ---------- */
function Book() {
  return (
    <Sec k="about-6" className="ab-book">
      <Pic className="ab-book-bg" src={img.roomView} alt="" />
      <div className="ab-book-shade" />
      <div className="wrap ab-book-in">
        <div className="ab-book-copy">
          <h2><T>مقعدك في الرحلة القادمة ينتظرك</T></h2>
          <p className="lead"><T>كلما حجزت مبكرًا اتسعت اختياراتك. هذا ما يمنحك الحجز المبكر:</T></p>
          <Ticks k="about-early" className="ticks light" items={early} />
          <a className="btn btn-gold lg" href={waLink('السلام عليكم، أرغب في حجز مقعد مبكر.')} target="_blank" rel="noreferrer"><Icon name="whatsapp" /> <T>احجز مقعدًا مبكرًا</T></a>
        </div>
        <InquiryForm title="أخبرنا عن رحلتك" compact />
      </div>
    </Sec>
  );
}

/* ---------- الرؤية والرسالة (نص مبدئي قابل للتعديل من لوحة مريم، ويحتاج اعتماد الإدارة) ---------- */
const vision = [
  { icon: 'star', t: 'رؤيتنا', d: 'أن نكون الاختيار الأول للأسرة المصرية في رحلات الحج والعمرة، بخدمة صادقة تليق بضيوف الرحمن.' },
  { icon: 'compass', t: 'رسالتنا', d: 'نرتب رحلة العبادة بكل تفاصيلها: برنامج واضح قبل الحجز، وإقامة مختارة، ومرافقة دينية وإدارية، ومتابعة حتى العودة.' },
  { icon: 'heart', t: 'شعارنا', d: '«صدق نرتقي به»: نقول لك ما نستطيع تنفيذه فعلًا، ونلتزم به.' },
];
function Vision() {
  return (
    <Sec k="about-vision" className="sec ab-vision">
      <div className="wrap">
        <div className="cards3">{rowsOf('about-vision', vision).map(x => <article key={x.id} {...at(x)} className="card-s"><span className="ic-b"><Icon name={x.icon || 'star'} size={22} /></span><h3><R o={x} f="t" /></h3><p><R o={x} f="d" /></p></article>)}</div>
      </div>
    </Sec>
  );
}

export default function About() {
  return (
    <>
      <Hero />
      <Story />
      {/* نفس أرقام اللوحة، بس كسطور جنب صورة حقيقية للفريق، مش نفس شكل الرئيسية */}
      <Sec k="about-7" className="ab-crew">
        <Pic src={real('p4-08.jpg')} alt="مشرف الدهمة يرافق أحد ضيوف الرحلة" loading="lazy" decoding="async" />
        <div>
          <h2><T>معك على الأرض، لا على الهاتف فقط</T></h2>
          <ul>{list('home.stats', content.home.stats).map((s) => <li key={s.id} {...at(s)}><b dir="ltr">{/ترخيص/.test(s.label) ? s.n : Number(s.n).toLocaleString('en-US')}{s.suffix}</b><span><R o={s} f="label" /></span></li>)}</ul>
        </div>
      </Sec>
      <Vision />
      <Promises />
      <Branches />
      <Book />
    </>
  );
}
