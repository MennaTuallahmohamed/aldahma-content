import React from 'react';
import { content, editing } from '../content';
import { T, R, Pic, Sec, Add, list, rowsOf, at, pathOf } from '../editable';
import { Icon } from '../ui';
import { SacredHero, TripMemories } from '../pages/Experience';
import { PublishedSections } from '../pages/PublishedContent';
import { real } from '../real-media';
import { still } from './film-data';
import { rawdahSteps } from './journey-data';
import { MadinahDay } from './MadinahDay';
import { useJump, useQuiet, goTo } from './util';
import './pilgrim.css';
import './madinah.css';

/* المدينة: يوم فيها مع الدهمة، وبعده حجز الروضة، والمزارات. مفيش حجز للمدينة لوحدها (قرار الإدارة 30 ديسمبر 2026):
   زيارتها جزء من برامج العمرة والحج، فكل الأزرار بتودّي هناك. */
function Rawdah() {
  const steps = rowsOf('madinah-rawdah', rawdahSteps, 1);
  return (
    <Sec k="madinah-rawdah" className="rw2" id="rawdah" tabIndex={-1}>
      <figure className="rw2-pic"><Pic src="images/madinah-sign.jpg" k="sign" alt="لوحة ترشد إلى الروضة الشريفة في ساحة المسجد النبوي" loading="lazy" /></figure>
      <div className="rw2-word">
        <h2><T>نحجز لك موعد الروضة</T></h2>
        <blockquote><p><T>«ما بين بيتي ومنبري روضة من رياض الجنة»</T></p><cite><T>متفق عليه</T></cite></blockquote>
        <ol>{steps.map(r => <li key={r.id} {...at(r)}><h3><R o={r} f="t" /></h3><p><R o={r} f="d" /></p></li>)}</ol><Add to="lists.madinah-rawdah" label="خطوة" />
        <p className="rw2-note"><T>التصريح للشخص مرة كل 365 يومًا، فأخبرنا إن كنت زرتها خلال السنة. والمواعيد والشروط تحددها الجهات الرسمية وقد تتغير.</T></p>
      </div>
    </Sec>
  );
}
function Visits() {
  // المسجد والروضة ليهم مشاهدهم فوق، فهنا باقي المزارات. في التعديل بتبان كلها
  const all = list('madinah', content.madinah.filter(x => x.enabled)), rows = editing ? all : all.filter(x => !['madinah-1', 'madinah-2'].includes(x.id));
  if (!rows.length) return null;
  return (
    <Sec k="madinah-places" className="mz" id="visits" tabIndex={-1}>
      <header className="wrap"><h2><T>المزارات، ومعك من يحكيها</T></h2><p><T>ننتقل معًا بالحافلة، ومعنا مرشد يحكي لك تاريخ المكان وأنت واقف فيه.</T></p></header>
      <ul className="mz-row">{rows.map(x => { const src = content.imageOverrides['p|' + pathOf(x, 'image')] ?? x.image; return (
        <li key={x.id} {...at(x)} className={src ? '' : 'plain'}>{(src || editing) && <Pic src={x.image} p={pathOf(x, 'image')} alt="" loading="lazy" />}
          <div><h3><R o={x} f="title" /></h3><p><R o={x} f="summary" /></p><a target="_blank" rel="noreferrer" href={'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(x.title + ' المدينة المنورة السعودية')}><Icon name="pin" size={18} /><T>الموقع على الخريطة</T></a></div></li>); })}</ul>
      <Add to="madinah" label="مزار" />
    </Sec>
  );
}
const doors = [
  { to: '#/umrah?go=start', t: 'عمرة تكتمل في المدينة', d: 'برامج العمرة ومعها المدينة والمزارات.', cta: 'برامج العمرة', img: still('group') },
  { to: '#/hajj?go=start', t: 'وحج معه الزيارة', d: 'المدينة قبل المناسك أو بعدها، بحسب برنامجك.', cta: 'برامج الحج', img: still('ihram') },
];
const With = () => {
  const rows = rowsOf('madinah-with', doors, 1);
  return (
    <Sec k="madinah-with" className="mwt" id="start" tabIndex={-1}>
      <header className="wrap"><h2><T>المدينة جزء من رحلتك</T></h2><p><T>لا نحجز المدينة وحدها. زيارتها داخل برامج العمرة والحج، بفندقها وقطارها ومزاراتها.</T></p></header>
      <ul>{rows.map((r, i) => <li key={r.id} {...at(r)}><Pic src={r.img} p={pathOf(r, 'img')} alt="" loading="lazy" /><div><h3><R o={r} f="t" /></h3><p><R o={r} f="d" /></p><a className="btn btn-gold lg" href={r.to || doors[i]?.to || '#/umrah?go=start'}><R o={r} f="cta" /><Icon name="arrow" size={18} /></a></div></li>)}</ul>
    </Sec>
  );
};
export default function Madinah() {
  useJump(); useQuiet(['rawdah', 'visits', 'start']);
  return (
    <>
      <SacredHero kind="madinah" />
      <MadinahDay buttons={<div className="fm-ends"><a className="btn btn-gold lg" href="#/umrah?go=start"><T>عمرة مع المدينة</T></a><button type="button" className="btn lg alt" onClick={() => goTo('visits')}><T>شاهد المزارات</T></button></div>} />
      <Rawdah />
      <Visits />
      <With />
      <TripMemories kind="madinah" />
      <PublishedSections filter={['madinah']} />
    </>
  );
}
