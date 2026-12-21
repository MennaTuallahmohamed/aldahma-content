import { T, R, Sec, Add, rowsOf, at, pathOf } from '../editable';
import React, { useState } from 'react';
import { Arch, Icon, PageHero, Faq, waLink } from '../ui';
import { img, checklist, ziyarat, faq } from '../data';

const icons = { 'الوثائق': 'id', 'الملابس': 'star', 'الصحة': 'shield', 'متفرقات': 'compass' };
const msg = (p) => p === 100 ? 'جاهز للسفر. تقبل الله منك' : p >= 70 ? 'اقتربت، بقيت أشياء قليلة' : p >= 30 ? 'أنت في منتصف الطريق' : p > 0 ? 'بداية موفقة، تابع بالوثائق' : 'ابدأ بالوثائق، فهي الأهم';

export default function Guide() {
  const groups = rowsOf('guide-checklist', checklist, 1);
  const all = groups.flatMap((g) => g.items.map((i) => g.g + '|' + i));
  const [done, setDone] = useState(() => { try { return JSON.parse(localStorage.getItem('dahma_check') || '[]'); } catch { return []; } });
  const save = (n) => { setDone(n); try { localStorage.setItem('dahma_check', JSON.stringify(n)); } catch {} };
  const toggle = (k) => save(done.includes(k) ? done.filter((x) => x !== k) : [...done, k]);
  const pct = Math.round((done.length / all.length) * 100);
  const left = all.filter((k) => !done.includes(k));
  const ring = 78, L = 2 * Math.PI * ring;
  const leftText = groups.map((g) => {
    const r = g.items.filter((i) => !done.includes(g.g + '|' + i));
    return r.length ? `${g.g}: ${r.join('، ')}` : '';
  }).filter(Boolean).join('\n');
  return (
    <>
      <PageHero crumb="دليل المعتمر" title="دليلك قبل أن تحزم حقيبتك" lead="قائمة تجهيز تفاعلية، وأماكن تزورها، وأجوبة عن أكثر الأسئلة تكرارًا." image={img.passport} cta="اسأل عن رحلتك" />

      <Sec k="guide-1" className="sec gd">
        <div className="wrap">
          <div className={'gd-top' + (pct === 100 ? ' full' : '')}>
            <div className="gd-ring" role="img" aria-label={`الجاهزية ${pct} بالمئة`}>
              <svg viewBox="0 0 200 200" aria-hidden="true">
                <circle cx="100" cy="100" r={ring} className="gd-bg" />
                <circle cx="100" cy="100" r={ring} className="gd-fg" strokeDasharray={L} strokeDashoffset={L * (1 - pct / 100)} />
              </svg>
              <b><T>{pct}</T><small>%</small></b>
            </div>
            <div className="gd-msg">
              <h2><T>{msg(pct)}</T></h2>
              <p>{done.length} <T>من</T> {all.length} <T>جاهز. يُحفظ تقدمك في هذا المتصفح.</T></p>
              <div className="gd-act">
                {left.length > 0
                  ? <a className="btn btn-gold" href={waLink('السلام عليكم، هذه الأشياء التي لم أجهزها بعد لرحلتي:\n' + leftText + '\nأرجو مساعدتي.')} target="_blank" rel="noreferrer"><Icon name="whatsapp" size={18} /> <T>أرسل المتبقي لفريقنا</T></a>
                  : <a className="btn btn-gold" href={waLink('السلام عليكم، جهّزت كل شيء وأرغب في تأكيد حجز رحلتي.')} target="_blank" rel="noreferrer"><Icon name="whatsapp" size={18} /> <T>أكّد حجزك الآن</T></a>}
                <button className="btn btn-ghost" onClick={() => save([])}><T>ابدأ من جديد</T></button>
              </div>
            </div>
          </div>

          <div className="gd-grid">
            {groups.map((g) => {
              const n = g.items.filter((i) => done.includes(g.g + '|' + i)).length;
              return (
                <div key={g.id} {...at(g)} className={'gd-col' + (n === g.items.length ? ' all' : '')}>
                  <header>
                    <span className="gd-ic"><Icon name={icons[g.g] || 'check'} size={22} /></span>
                    <h3><R o={g} f="g" /></h3>
                    <em><T>{n}</T>/{g.items.length}</em>
                  </header>
                  <div className="gd-bar"><i style={{ width: (n / g.items.length) * 100 + '%' }} /></div>
                  {g.items.map((it, i) => {
                    const k = g.g + '|' + it; const on = done.includes(k);
                    return (
                      <label key={k} className={on ? 'on' : ''}>
                        <input type="checkbox" checked={on} onChange={() => toggle(k)} />
                        <span className="box"><Icon name="check" size={15} /></span>
                        <span className="gd-t"><R o={g} f={'items.' + i} /></span>
                      </label>
                    );
                  })}
                </div>
              );
            })}
          </div>
          <Add to="lists.guide-checklist" label="قائمة" />
        </div>
      </Sec>

      <Sec k="guide-2" className="sec sand">
        <div className="wrap">
          <div className="sec-head"><h2><T>أماكن تستحق الزيارة</T></h2></div>
          <div className="zi-grid">
            {rowsOf('guide-ziyarat', ziyarat).map((z) => (
              <article key={z.id} {...at(z)} className="zi">
                <Arch src={z.img} p={pathOf(z, 'img')} ratio="3 / 3.6" line={false} />
                <small><R o={z} f="c" /></small><h3><R o={z} f="t" /></h3><p><R o={z} f="d" /></p>
              </article>
            ))}
          </div>
          <Add to="lists.guide-ziyarat" label="مكان" />
        </div>
      </Sec>
      <Sec k="guide-3" className="sec"><div className="wrap narrow"><div className="sec-head"><h2><T>أسئلة شائعة</T></h2></div><Faq /></div></Sec>
    </>
  );
}
