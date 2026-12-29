import React, { useEffect, useState } from 'react';
import { content, editing } from '../content';
import { T, R, Pic, Sec, Add, list, rowsOf, at, pathOf, useMedia } from '../editable';
import { Icon } from '../ui';
import { Lightbox } from '../Lightbox';
import { sheikhSteps } from './journey-data';
import './sheikhs.css';

/* رواق الشيوخ: كل شيخ في عقد من عقود المسجد النبوي، باسمه كامل تحته، وكلهم ظاهرين من أول نظرة.
   تحت الرواق دورهم مع الضيف خطوة بخطوة. مفيش سيرة ذاتية ولا تأكيد موسم إلا اللي الإدارة تكتبه من اللوحة. */
// [مكان الوش في الصورة، التقريب] عشان الوشوش كلها تبقى بنفس الحجم تقريبًا
const face = {
  'shaban-mahmoud': ['47% 50%', 1, '50% 30%'], 'waheed-baly': ['50% 42%', 1.12, '50% 42%'], 'samir-shaarawy': ['52% 50%', 1.02, '50% 34%'], 'mohamed-khairy': ['44% 50%', 1.06, '50% 30%'],
  'alaa-hamed': ['51% 50%', 1.24, '50% 26%'], 'salah-al-bagouri': ['46% 30%', 1.36, '47% 32%'], 'mohamed-hassan-alya': ['45% 50%', 1.04, '50% 26%'],
};
// الصور بتتحمل بهدوء بعد ما الصفحة تفتح، عشان وشوش الشيوخ تكون ظاهرة أول ما الزائر يوصل
function useReady() {
  const [ready, setReady] = useState(false);
  useEffect(() => {
    if (navigator.connection?.saveData) return; let t;
    const go = () => { t = setTimeout(() => setReady(true), 900); };
    if (document.readyState === 'complete') go(); else addEventListener('load', go, { once: true });
    return () => { clearTimeout(t); removeEventListener('load', go); };
  }, []);
  return ready;
}
function Arch({ s, open, ready }) {
  const m = useMedia(s.image || '', { p: pathOf(s, 'image') }), [pos, z, from] = !m.changed && face[s.image?.split('/').pop().replace('.jpg', '')] || [m.pos || '50% 28%', 1, '50% 30%'];
  return <li {...at(s)}>
    <button type="button" className="shk-arch" onClick={open} aria-label={(s.video ? 'شاهد لقاء ' : 'كبّر صورة ') + s.title}><span>{m.src && !m.hidden && <img src={m.src} alt="" loading={ready ? 'eager' : 'lazy'} decoding="async" style={{ objectPosition: pos, transform: `scale(${z})`, transformOrigin: from }} {...m.attrs} />}</span>{s.video && <i><Icon name="play" size={22} fill /></i>}</button>
    <h3><R o={s} f="title" /></h3>{(s.summary || editing) && <p><R o={s} f="summary" /></p>}{s.confirmed && <p className="shk-ok"><Icon name="check" size={18} /><T>معنا في الموسم القادم</T></p>}
  </li>;
}
const words = {
  umrah: { t: 'شيوخ الدهمة معك خطوة بخطوة', d: 'لا تؤدي خطوة في عمرتك وأنت لا تعرفها. معك من يشرحها قبلها، ومن يؤديها معك.' },
  hajj: { t: 'شيوخ الدهمة معك خطوة بخطوة', d: 'من أول لقاء قبل السفر إلى طواف الوداع. في الحافلة والمخيم وعند كل منسك، معك من تسأله.' },
};
export function Sheikhs({ kind }) {
  const src = s => content.imageOverrides['p|' + pathOf(s, 'image')] ?? s.image, [shot, setShot] = useState(null), ready = useReady(), w = words[kind];
  const rows = list('sheikhs', (content.sheikhs || []).filter(s => editing || (s.enabled && src(s)))), steps = rowsOf(kind + '-sheikh-steps', sheikhSteps[kind], 1);
  if (!rows.length) return null;
  return (
    <Sec k={kind + '-sheikhs'} className="shk" id="sheikhs" tabIndex={-1}>
      <header className="wrap"><h2><T s={kind + '-shk-t'}>{w.t}</T></h2><p><T s={kind + '-shk-d'}>{w.d}</T></p></header>
      <ul className="shk-arcade" style={{ '--n': Math.min(rows.length, 8) }}>{rows.map((s, i) => <Arch key={s.id} s={s} ready={ready} open={() => setShot(i)} />)}</ul>
      <Add to="sheikhs" label="شيخ" />
      <ol className="wrap shk-steps">{steps.map(r => <li key={r.id} {...at(r)}><h3><R o={r} f="t" /></h3><p><R o={r} f="d" /></p></li>)}</ol>
      <Add to={'lists.' + kind + '-sheikh-steps'} label="خطوة" />
      <p className="wrap shk-note"><T>تعلن الدهمة أسماء المرافقين لكل رحلة بعد تأكيدها.</T></p>
      {shot !== null && <Lightbox items={rows.map(s => ({ src: src(s), title: s.title, ...(s.video ? { video: s.video, poster: src(s) } : {}) }))} index={shot} setIndex={setShot} label="شيوخ الدهمة" />}
    </Sec>
  );
}
