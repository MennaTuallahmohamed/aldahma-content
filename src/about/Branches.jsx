import React, { useEffect, useState } from 'react';
import { T, E, Sec, Add } from '../editable';
import { brand } from '../data';
import { Icon, mapOf } from '../ui';
import { BranchMap } from './BranchMap';
import './branches.css';

const usual = 'يوميًا من 10 صباحًا إلى 9 مساءً، والجمعة إجازة';
export function hoursNow(now) {
  const f = new Intl.DateTimeFormat('en-US', { timeZone: 'Africa/Cairo', weekday: 'short', hour: 'numeric', hourCycle: 'h23' }).formatToParts(now), of = t => f.find(p => p.type === t)?.value, day = of('weekday'), h = Number(of('hour'));
  if (day !== 'Fri' && h >= 10 && h < 21) return [true, 'مفتوح الآن حتى 9 مساءً'];
  return [false, day === 'Thu' && h >= 21 || day === 'Fri' ? 'مغلق الآن، نفتح السبت 10 صباحًا' : h < 10 ? 'مغلق الآن، نفتح 10 صباحًا' : 'مغلق الآن، نفتح غدًا 10 صباحًا'];
}

/* فروعنا: ضغطة واحدة على المدينة والخريطة تقرّب لحد شارع الفرع، ومعاها كارت العنوان والمواعيد والاتجاهات */
export function Branches() {
  const rows = brand.branches || [], [id, setId] = useState(''), [now, setNow] = useState(() => new Date());
  useEffect(() => { const t = setInterval(() => setNow(new Date()), 60000); return () => clearInterval(t); }, []);
  if (!rows.length) return null;
  const row = rows.find(r => r[2] === id), state = brand.hours === usual ? hoursNow(now) : null;
  return (
    <Sec k="inner-6" className="sec sand brm" id="branches">
      <div className="wrap">
        <div className="sec-head"><h2><T>فروعنا</T></h2><p><T>اختر مدينتك، والخريطة تأخذك إلى مكان الفرع.</T></p></div>
        <div className="brm-tabs" role="group" aria-label="اختر الفرع">
          {rows.map(([name, , k]) => <button key={k} type="button" aria-pressed={k === id} className={k === id ? 'on' : ''} onClick={() => setId(k)}><E p={'siteSettings.branches#' + k + '.name'}>{name}</E></button>)}
        </div>
        <BranchMap branches={rows} selected={id} onPick={setId}>
          {row && <>
            <p className="brm-city" key={'c' + id} aria-hidden="true">{row[0]}</p>
            <button type="button" className="brm-back" onClick={() => setId('')}><Icon name="globe" size={18} /> <T>كل الفروع</T></button>
            <div className="brm-card" key={id} aria-live="polite">
              <h3><T>فرع</T> {row[0]}</h3>
              <p className="brm-adr"><E p={'siteSettings.branches#' + id + '.address'}>{row[1]}</E></p>
              <p className="brm-hrs"><E p="siteSettings.hours">{brand.hours}</E>{state && <span className={state[0] ? 'yes' : ''}>{state[1]}</span>}</p>
              <div className="brm-go">
                <a className="btn btn-gold" href={mapOf(row[0], row[1], row[3])} target="_blank" rel="noreferrer" aria-label={'الاتجاهات إلى فرع ' + row[0] + ' على خرائط Google'}><Icon name="pin" size={18} /> <T>الاتجاهات</T></a>
                <a className="brm-tel" href={'tel:' + brand.hotline} aria-label={'اتصل بالخط الساخن ' + brand.hotline}><Icon name="phone" size={18} /> <b dir="ltr">{brand.hotline}</b></a>
              </div>
            </div>
          </>}
        </BranchMap>
        <p className="brm-src"><T>بيانات الخريطة</T> <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noreferrer" dir="ltr">© OpenStreetMap contributors</a></p>
        <Add to="siteSettings.branches" label="فرع" />
      </div>
    </Sec>
  );
}
