import React from 'react';
import { T, Sec } from '../editable';
import { Icon } from '../ui';
import { brand } from '../data';
import { Sheet, saveFile } from './shared';

const fields = [['hotel', 'اسم الفندق'], ['address', 'عنوان الفندق'], ['supervisor', 'اسم المشرف'], ['phone', 'رقم المشرف']];
const tel = v => 'tel:' + String(v).replace(/[^\d+]/g, '');

// البطاقة نفسها هي النموذج: تكتب عليها مباشرة، وتفضل محفوظة على الجهاز
export function SafetyCard({ state, setState, show }) {
  const c = state.card, any = fields.some(([k]) => c[k]);
  return (
    <Sec k="companion-safety" className="cd-sec" id="gd-card">
      <div className="wrap cd-row">
        <div className="cd-copy">
          <h2><T>بطاقتك في الطريق</T></h2>
          <p><T>اكتب عنوان الفندق ورقم مشرفك مرة واحدة. لو احتجت إليهما في الزحام، تفتح البطاقة بضغطة وتتصل منها أو تريها لمن يساعدك.</T></p>
          <button type="button" className="btn btn-gold lg" onClick={show}><T>اعرضها بخط كبير</T></button>
          <div className="gd-acts"><button type="button" onClick={() => saveFile(state, 'card', true)}><T>اطبع البطاقة</T></button><button type="button" onClick={() => saveFile(state, 'card')}><T>نزّلها بدون إنترنت</T></button></div>
        </div>
        <div className="cd">
          <i className="cd-hole" aria-hidden="true" />
          <header><img src="logo.svg" alt="" width="62" height="54" /><p><b>{brand.name}</b><span><T>أنا من ضيوف الدهمة</T></span></p></header>
          {fields.map(([k, t]) => <label key={k} className={'cd-' + k}><span><T>{t}</T></span><input type={k === 'phone' ? 'tel' : 'text'} dir={k === 'phone' ? 'ltr' : 'auto'} autoComplete="off" maxLength={k === 'phone' ? 40 : 180} value={c[k]} placeholder={k === 'phone' ? '+966' : 'اكتب هنا'} onChange={e => setState(s => ({ ...s, card: { ...s.card, [k]: e.target.value } }))} /></label>)}
          <footer><span><T>الخط الساخن للدهمة</T></span><a href={'tel:' + brand.hotline} dir="ltr">{brand.hotline}</a></footer>
        </div>
      </div>
      {!any && <p className="sr-only"><T>البطاقة فارغة</T></p>}
    </Sec>
  );
}

export function CardSheet({ state, close, edit }) {
  const c = state.card, any = fields.some(([k]) => c[k]);
  return (
    <Sheet title="بطاقتي" close={close} className="cd-big">
      {!any && <p className="cd-none"><T>لم تكتب بيانات الفندق والمشرف بعد.</T> <button type="button" onClick={edit}><T>اكتبها الآن</T></button></p>}
      <dl>{fields.map(([k, t]) => c[k] && <div key={k}><dt><T>{t}</T></dt><dd dir={k === 'phone' ? 'ltr' : 'auto'}>{c[k]}</dd></div>)}</dl>
      <div className="cd-call">
        {c.phone && <a className="btn btn-gold lg" href={tel(c.phone)}><Icon name="phone" size={22} /> <T>اتصل بالمشرف</T></a>}
        <a className="btn btn-line lg" href={'tel:' + brand.hotline}><Icon name="phone" size={22} /> <T>الخط الساخن</T> <b dir="ltr">{brand.hotline}</b></a>
        {c.address && <a className="btn btn-line lg" target="_blank" rel="noreferrer" href={'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent([c.hotel, c.address].filter(Boolean).join(' '))}><Icon name="pin" size={22} /> <T>الطريق إلى الفندق</T></a>}
      </div>
    </Sheet>
  );
}
