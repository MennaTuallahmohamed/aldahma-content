import { T, R, Sec, Add, rowsOf, at, pathOf } from '../editable';
import React, { useState } from 'react';
import { Arch, Icon, waLink } from '../ui';
import { transport } from '../data';

/* قسم النقل والانتقالات: قطار الحرمين + ليموزين + ميني فان */
export function Transport() {
  const [k, setK] = useState(0);
  const ways = rowsOf('transport-ways', transport, 1);
  const m = ways[k] || ways[0];
  return (
    <Sec k="transport-1" className="sec dark trn" id="transport">
      <div className="pattern bg-pattern" />
      <div className="wrap">
        <div className="sec-head light">
          <h2><T>تنقّل مريح من لحظة وصولك حتى عودتك</T></h2>
          <p><T>اختر وسيلتك، ونحجزها وننسّق موعدها مع باقي رحلتك.</T></p>
        </div>

        <div className="route" aria-hidden="true">
          <div className="route-node"><i /><span><T>مطار جدة</T></span></div>
          <div className="route-line"><b key={m.k} className={'route-go ' + m.k}><Icon name={m.icon} size={20} /></b></div>
          <div className="route-node"><i /><span><T>مكة المكرمة</T></span></div>
          <div className="route-line"><b key={m.k + 'b'} className={'route-go ' + m.k}><Icon name={m.icon} size={20} /></b></div>
          <div className="route-node"><i /><span><T>المدينة المنورة</T></span></div>
        </div>

        <div className="trn-grid">
          <div className="trn-tabs" role="tablist">
            {ways.map((x, i) => (
              <button key={x.id} {...at(x)} role="tab" aria-selected={i === k} className={i === k ? 'on' : ''} onClick={() => setK(i)}>
                <Icon name={x.icon} size={22} />
                <span><b><R o={x} f="t" /></b><small><R o={x} f="tag" /></small></span>
              </button>
            ))}
            <Add to="lists.transport-ways" label="وسيلة" />
          </div>

          <div className="trn-view" key={m.id} {...at(m)}>
            <div className="trn-txt">
              <h3><R o={m} f="t" /></h3>
              <p><R o={m} f="d" /></p>
              <ul className="ticks light">{m.list.map((l, i) => <li key={i}><Icon name="check" size={20} /><R o={m} f={'list.' + i} /></li>)}</ul>
              <a className="btn btn-gold lg" href={waLink(`السلام عليكم، أرغب في حجز: ${m.t}.`)} target="_blank" rel="noreferrer"><Icon name="whatsapp" /> <T>احجز</T> <R o={m} f="t" /></a>
            </div>
            <div className="trn-pics">
              <Arch src={m.img} p={pathOf(m, 'img')} ratio="3 / 4" className="t1" position={m.pos} />
              <Arch src={m.img2} p={pathOf(m, 'img2')} ratio="3 / 4" line={false} className="t2" />
            </div>
          </div>
        </div>
      </div>
    </Sec>
  );
}
