import React from 'react';
import { T, E, Pic, Sec, Add } from '../editable';
import { editing } from '../content';
import { Icon, useInView } from '../ui';
import { services, img } from '../data';
import '../bento.css';

/* ==========================================================
   «كل ما تحتاجه رحلتك، تحت مظلة واحدة» — شبكة الخدمات (رجعت للرئيسية بطلب الإدارة)
   - أول ما القسم يظهر: كل بلاطة بتتفتح زي شباك على شكل قوس، وراء بعض، مرة واحدة.
   - الوقوف على بلاطة: الباقي بيهدى شوية، وصورتها بتتحرك، وإطار دهبي، والوصف بيظهر.
   البيانات من «خدمات الرئيسية» في اللوحة (editorialServices).
   ========================================================== */
const mark = (path, id) => editing ? { 'data-item': path + '#' + id } : {};
// صورة الشاطئ القديمة شكلها مولّد، فبنعرض صورة البحر الحقيقية مكانها
const realOnly = src => src === img.beach ? 'images/sea-real.jpg' : src;

export function ServicesBento() {
  const [ref, seen] = useInView({ threshold: .15 });
  return (
    <Sec k="home-2" className={'sec sv' + (seen || editing ? ' in' : '')} id="services">
      <div className="wrap">
        <div className="sv-head">
          <h2><T>كل ما تحتاجه رحلتك، تحت مظلة واحدة</T></h2>
          <p><T>من التذكرة إلى الغرفة إلى الطواف، نتولى التفاصيل حتى تتفرغ للمعنى.</T></p>
        </div>
        <div className="sv-grid" ref={ref}>
          {services.map((s, k) => (
            <a key={s.id || s.t} {...mark('editorialServices', s.id)} href={'#' + s.to} className={'sv-tile ' + (s.size || 'std')} style={{ '--i': k }}>
              <span className="sv-win">
                <Pic src={realOnly(s.img)} p={'editorialServices#' + s.id + '.image'} alt="" loading="lazy" decoding="async" style={{ objectPosition: s.pos || 'center' }} />
              </span>
              <span className="sv-txt">
                <h3><E p={'editorialServices#' + s.id + '.title'}>{s.t}</E></h3>
                <span className="sv-d"><E p={'editorialServices#' + s.id + '.summary'}>{s.d}</E></span>
              </span>
              <span className="sv-go" aria-hidden="true"><Icon name="arrowUp" size={18} /></span>
            </a>
          ))}
        </div>
        <Add to="editorialServices" label="خدمة" />
      </div>
    </Sec>
  );
}
