import React, { useEffect, useRef, useState } from 'react';
import { content, editing, resolveMedia } from '../content';
import { T, R, Pic, Sec, at, list } from '../editable';
import { Icon } from '../ui';
import { still } from './film-data';
import { TrackRequest } from '../RequestBox';
import { Programs } from './Programs';
import { Builder } from './Builder';
import { goTo, hashParam, usePrograms } from './util';

// أرقام الشركة مفرغة على صور رحلاتها
const fills = [still('hand'), still('group'), still('bus')];
/* مكان واحد للحجز بطريقين. لو مفيش برامج منشورة بنبدأ بالتصميم بدل قسم فاضي */
export function Booking({ kind, title, ways, programs, builder, proof }) {
  const count = usePrograms(kind).length, [tab, setTab] = useState(() => count || hashParam('program') ? 'programs' : 'planner');
  const pending = useRef(null);
  useEffect(() => {
    const on = e => {
      if (e.detail !== 'programs' && e.detail !== 'planner') return;
      // If the panel is already selected but hidden by the CMS, do not dispatch
      // another pg-open event; otherwise a hidden panel would loop indefinitely.
      if (e.detail === tab && !document.getElementById(e.detail)) {
        document.getElementById('start')?.focus({preventScroll:true});
        return;
      }
      pending.current = e.detail;
      setTab(e.detail);
    };
    addEventListener('pg-open', on); return () => removeEventListener('pg-open', on);
  }, [tab]);
  useEffect(() => {
    if (pending.current !== tab) return;
    pending.current = null;
    const id = document.getElementById(tab) ? tab : 'start';
    if (document.getElementById(id)) goTo(id);
  }, [tab]);
  const hash = () => { if (hashParam('program')) setTab('programs'); };
  useEffect(() => { addEventListener('hashchange', hash); return () => removeEventListener('hashchange', hash); }, []);
  return (
    <>
      <Sec k={kind + '-booking'} className="bk" id="start" tabIndex={-1} noadd>
        <div className="wrap">
          <h2><T>{title}</T></h2>
          {proof && <dl className="bk-proof">{list('home.stats', content.home.stats).filter(x => x.suffix !== '/7').map((x, i) => <div key={x.id} {...at(x)}><dt><R o={x} f="label" /></dt><dd dir="ltr" style={{ backgroundImage: `linear-gradient(rgba(80,36,0,.5),rgba(50,20,0,.6)),url(${resolveMedia(fills[i % fills.length])})` }}>{x.n > 9999 ? Number(x.n).toLocaleString('en-US') : x.n}{x.suffix}</dd></div>)}</dl>}
          <div className="bk-ways" role="tablist" aria-label="طريقة الحجز">
            {ways.map(([id, t, d, icon, img]) => <button key={id} type="button" role="tab" id={'bk-' + id} aria-selected={tab === id} className={tab === id ? 'on' : ''} onClick={() => setTab(id)}><Pic src={img} k={'way-' + id} alt="" loading="lazy" /><i aria-hidden="true"><Icon name={icon} size={26} /></i><span><b><T>{t}</T></b><small>{id === 'programs' && !count ? <T>لا يوجد برنامج منشور الآن</T> : <T>{d}</T>}</small></span></button>)}
          </div>
        </div>
      </Sec>
      {(editing || tab === 'programs') && <Programs kind={kind} {...programs} />}
      {(editing || tab === 'planner') && <Builder kind={kind} {...builder} />}
      <div className="bk-track"><div className="wrap"><TrackRequest /></div></div>
    </>
  );
}
