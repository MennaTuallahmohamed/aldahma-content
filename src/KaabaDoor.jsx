import React, { useEffect, useState } from 'react';
import { content } from './content';

/* ==========================================================
   ستارة باب الكعبة: أول ما الزائر يدخل الموقع (مرة في الزيارة)، وعند فتح صفحة الحساب.
   كسوة سوداء منسوجة، حزام ذهبي مكتوب عليه التلبية، والشعار في المنتصف.
   الضفتين بيتفتحوا لبرة زي الباب، ونور ذهبي بيطلع من النص.
   الضغط في أي مكان أو زر Esc يتخطاها. مع «تقليل الحركة» ما بتظهرش أصلاً.
   ========================================================== */
const reduced = () => typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches;

function Panel({ side }) {
  return (
    <div className={'kd-panel kd-' + side}>
      <div className="kd-band kd-band1"><span>لَبَّيْكَ اللَّهُمَّ لَبَّيْكَ</span></div>
      <div className="kd-frame"><i /></div>
      <div className="kd-band kd-band2"><span>لَبَّيْكَ لَا شَرِيكَ لَكَ لَبَّيْكَ</span></div>
      <div className="kd-tassels" />
    </div>
  );
}

export function KaabaDoor({ short = false, onDone }) {
  const [phase, setPhase] = useState('closed');
  useEffect(() => {
    document.documentElement.classList.add('door');
    const t1 = setTimeout(() => { setPhase('open'); document.documentElement.classList.remove('door'); }, short ? 600 : 1000);
    const t2 = setTimeout(() => onDone && onDone(), short ? 2000 : 2700);
    const skip = e => { if (!e.key || e.key === 'Escape' || e.key === 'Enter') { setPhase('open'); document.documentElement.classList.remove('door'); setTimeout(() => onDone && onDone(), 900); } };
    addEventListener('keydown', skip);
    return () => { clearTimeout(t1); clearTimeout(t2); removeEventListener('keydown', skip); document.documentElement.classList.remove('door'); };
  }, []);
  return (
    <div className={'kd ' + phase + (short ? ' short' : '')} aria-hidden="true" onClick={() => { setPhase('open'); document.documentElement.classList.remove('door'); setTimeout(() => onDone && onDone(), 900); }}>
      <div className="kd-light" />
      <Panel side="r" />
      <Panel side="l" />
      <div className="kd-seal">
        <img src={content.siteSettings.logo || 'logo.svg'} alt="" />
        <b>{content.siteSettings.name}</b>
        <small>بسم الله، نبدأ رحلتك</small>
      </div>
    </div>
  );
}

/* أول دخول للموقع: الستارة مرة واحدة في الزيارة */
export function DoorIntro() {
  const [show, setShow] = useState(() => { try { return !sessionStorage.getItem('dahma_door') && !reduced(); } catch { return false; } });
  useEffect(() => { if (show) try { sessionStorage.setItem('dahma_door', '1'); sessionStorage.setItem('dahma_splash', '1'); } catch {} }, [show]);
  return show ? <KaabaDoor onDone={() => setShow(false)} /> : null;
}
