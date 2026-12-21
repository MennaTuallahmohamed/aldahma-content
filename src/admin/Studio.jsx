import React, { useCallback, useEffect, useRef, useState } from 'react';
import { seoRoutes, builtinImages, builtinVideos } from '../content-model';
import { getPath, insertAfter, moveItem, removeItem, setPath } from '../paths';
import { Icon } from '../ui';
import { applyEdit, ensureList, hideEdit, replaceMedia, setFocus, showEdit } from './draft-core';
import { EditFields, specOf } from './Collections';
import { limitOf, newBlock, newId, newItem } from './templates';
import { assetName, upload } from './media';
import { sectionLabel } from './labels';
import { Button, Modal, useAdmin } from './ui';

const widths = { desktop: 1280, tablet: 768, mobile: 390 };
const blockKinds = [['split', 'نص وصورة', 'كلام وجنبه صورة جوه قوس الدهمة'], ['images', 'مجموعة صور', 'صور من رحلة أو مكان واحد'], ['text', 'نص', 'عنوان وكلام'], ['cta', 'دعوة للتواصل', 'جملة قصيرة وزر']];
const links = [['', 'من غير زر'], ...seoRoutes.filter(([r]) => r !== '/')];
const sensitive = addr => /talbiyah|hadith|duas|umrah-rites|umrah-plan|hajj-|company/.test(addr || '');

export default function Studio({ route, setRoute, reveal, onLeave }) {
  const { draft, update, undo, redo, canUndo, canRedo, toast, pickMedia, editImage, addMedia, review, palette, saveNow, status } = useAdmin();
  const frame = useRef(null), stage = useRef(null), field = useRef(null), first = useRef(route), latest = useRef(draft);
  latest.current = draft;
  const [device, setDevice] = useState(innerWidth < 760 ? 'mobile' : 'desktop'), [mode, setMode] = useState('edit'), [box, setBox] = useState({ w: 1000, h: 700 });
  const [ready, setReady] = useState(false), [target, setTarget] = useState(null), [sections, setSections] = useState([]), [side, setSide] = useState('item');
  const [adding, setAdding] = useState(null), [sheet, setSheet] = useState(false), [dragSec, setDragSec] = useState(null);

  const post = useCallback((type, data = {}) => frame.current?.contentWindow?.postMessage({ type: 'dahma:' + type, ...data }, location.origin), []);
  const show = useCallback(() => post('preview', { content: latest.current }), [post]);
  useEffect(() => { const t = setTimeout(show, 40); return () => clearTimeout(t); }, [draft, show]);
  useEffect(() => { const o = new ResizeObserver(([e]) => setBox({ w: e.contentRect.width, h: e.contentRect.height })); o.observe(stage.current); return () => o.disconnect(); }, []);
  const scale = Math.min(1, box.w / widths[device]);
  useEffect(() => { if (ready) post('zoom', { zoom: Math.min(1.9, 1 / scale) }); }, [scale, ready, post]);
  useEffect(() => { if (ready) post('mode', { mode }); }, [mode, ready, post]);
  useEffect(() => { if (ready) post('goto', { route }); setTarget(null); }, [route, ready, post]);
  useEffect(() => { if (ready && reveal) post('reveal', reveal); }, [ready, reveal, post]);

  // القيمة الحالية من المسودة، مش من آخر رسالة
  const valueOf = t => {
    if (t.addr[0] === 't') return latest.current.textOverrides[t.addr] ?? t.original;
    if (t.addr[0] === 'i') return latest.current.imageOverrides[t.addr] || t.original;
    const v = getPath(latest.current, t.addr.slice(2)); return t.kind === 'text' ? v ?? t.original : v || t.original || t.value;
  };
  const isHidden = t => (t.kind === 'text' ? latest.current.textOverrides : latest.current.imageOverrides)[t.addr] === '';
  const shownSrc = t => { const v = valueOf(t); return latest.current.assetOverrides[v] || v; };
  const setText = (t, v) => update(d => applyEdit(d, t.addr, v, t), t.addr);
  const setMedia = (t, src) => { update(d => applyEdit(d, t.addr, src, t)); post('reveal', { addr: t.addr }); };
  function everywhere(t, src) {
    const old = valueOf(t), built = [...builtinImages, ...builtinVideos].includes(old);
    update(d => built ? { ...d, assetOverrides: { ...d.assetOverrides, [old]: src } } : replaceMedia(d, old, src));
    toast('اتغيّرت في كل مكان بيستخدمها', { undo });
  }
  const chooseMedia = (t, all) => pickMedia({ type: t.kind, onPick: src => all ? everywhere(t, src) : setMedia(t, src) });
  const openEditor = t => editImage({ src: shownSrc(t), ratio: t.ratio, onDone: src => setMedia(t, src) });

  /* ---------- العناصر المتكررة ---------- */
  function changeItem(act, it) {
    const full = it.list + '#' + it.id, [lo, hi] = limitOf(it.list), min = it.min ?? lo, rows = getPath(ensureList(latest.current, it.list, it.rows), it.list) || [];
    const edit = fn => update(d => fn(ensureList(d, it.list, it.rows)));
    if (act === 'up' || act === 'down') { edit(d => moveItem(d, it.list, it.id, act === 'up' ? -1 : 1)); post('reveal', { item: full }); }
    if (act === 'copy') {
      if (rows.length >= hi) return toast('وصلتي لأقصى عدد هنا: ' + hi);
      const id = newId(); edit(d => insertAfter(d, it.list, it.id, { ...structuredClone(rows.find(r => r.id === it.id)), id })); post('reveal', { item: it.list + '#' + id });
    }
    if (act === 'remove') {
      if (rows.length <= min) return toast(min === 1 ? 'لازم يفضل واحد على الأقل هنا. ضيفي الجديد الأول وبعدين امسحي ده.' : 'الموقع محتاج ' + min + ' على الأقل هنا. ضيفي واحد جديد الأول.');
      edit(d => removeItem(d, it.list, it.id)); setTarget(null); toast('اتمسح من المسودة', { undo });
    }
    if (act === 'fields') { setSide('item'); setSheet(true); }
  }
  function addItem(list, rows) {
    const now = getPath(ensureList(latest.current, list, rows), list) || [], [, hi] = limitOf(list);
    if (now.length >= hi) return toast('وصلتي لأقصى عدد هنا: ' + hi);
    const put = patch => {
      const item = { ...newItem(list, now[0]), ...patch };
      if ('enabled' in item && !('consent' in item)) item.enabled = true;
      update(d => insertAfter(ensureList(d, list, rows), list, null, item));
      if (item.enabled === false) toast('اتضاف كمسودة. اكتبي الرأي وعلّمي على موافقة العميل عشان يظهر.');
      else post('reveal', { item: list + '#' + item.id });
      setTarget({ item: { list, id: item.id, rows, label: 'العنصر الجديد' } }); setSide('item');
    };
    if (/gallery|slides|\.images$/.test(list)) pickMedia({ type: 'image', onPick: src => put({ src }) });
    else if (list === 'films') pickMedia({ type: 'video', onPick: src => put({ src, poster: '' }) });
    else put({});
  }

  /* ---------- الأقسام ---------- */
  const places = sections.filter(s => !s.block && !s.noadd).map(s => s.place);
  function moveBlock(d, id, delta) {
    const b = d.blocks.find(x => x.id === id), same = d.blocks.filter(x => x.place === b.place), swap = same[same.indexOf(b) + delta];
    if (swap) return { ...d, blocks: d.blocks.map(x => x === b ? swap : x === swap ? b : x) };
    const all = [...new Set([...places, 'end@' + b.place.split('@')[1]])], to = all[all.indexOf(b.place) + delta];
    if (!to) return d;
    const rest = d.blocks.filter(x => x !== b), moved = { ...b, place: to };
    return { ...d, blocks: delta > 0 ? [moved, ...rest] : [...rest, moved] };
  }
  function moveSection(s, delta) {
    if (s.block) update(d => moveBlock(d, s.block, delta));
    else update(d => {
      const a = [...d.home.sections], i = a.findIndex(x => x.key === s.place.split('@')[0]); let j = i + delta;
      while (a[j] && !a[j].visible) j += delta;
      if (i < 0 || !a[j]) return d;
      a.splice(j, 0, a.splice(i, 1)[0]); return { ...d, home: { ...d.home, sections: a } };
    });
    post('reveal', { sec: s.place, quiet: true });
  }
  function toggleSection(place, off) {
    const [key, slug] = place.split('@');
    update(d => {
      if (slug === 'home' && sectionLabel(key)) return { ...d, home: { ...d.home, sections: d.home.sections.map(x => x.key === key ? { ...x, visible: !off } : x) } };
      const { [place]: _, ...rest } = d.hiddenSections; return { ...d, hiddenSections: off ? { ...rest, [place]: true } : rest };
    });
    if (off) toast('القسم اتشال من الصفحة. تقدري ترجعيه من «الأقسام».', { undo }); else post('reveal', { sec: place, quiet: true });
  }
  function dropSection(to) {
    if (!dragSec || dragSec === to) return;
    update(d => { const a = [...d.home.sections], idx = a.findIndex(x => x.key === to), [x] = a.splice(a.findIndex(y => y.key === dragSec), 1); a.splice(idx, 0, x); return { ...d, home: { ...d.home, sections: a } }; });
    setDragSec(null);
  }
  function addSection(type) {
    const b = newBlock(type, adding); update(d => ({ ...d, blocks: [b, ...d.blocks] })); setAdding(null);
    post('reveal', { sec: 'blocks#' + b.id }); toast('القسم اتضاف. اضغطي على أي كلمة أو صورة فيه وغيّريها.');
  }
  const patchBlock = (id, p, tag) => update(d => ({ ...d, blocks: d.blocks.map(b => b.id === id ? { ...b, ...p } : b) }), tag);

  /* ---------- الأوامر الجاية من الموقع ---------- */
  function command({ act, target: t, section: s, list, rows, src }) {
    if (s) {
      if (act === 'sec-up') return moveSection(s, -1);
      if (act === 'sec-down') return moveSection(s, 1);
      if (act === 'sec-add') return setAdding(s.after);
      if (act === 'sec-hide' || act === 'sec-show') return toggleSection(s.place, act === 'sec-hide');
      if (act === 'sec-delete') { update(d => removeItem(d, 'blocks', s.block)); setTarget(null); return toast('القسم اتمسح', { undo }); }
      return;
    }
    if (act === 'add') return addItem(list, rows);
    if (act === 'hide' && t.addr) {
      // النص المتخزن يرجع لقيمته قبل المسح، عشان «رجّعيه» يرجعه كامل
      update(d => hideEdit(t.addr[0] === 'p' && t.kind === 'text' ? applyEdit(d, t.addr, t.value, t) : d, t.addr, t.kind !== 'text'));
      return toast(t.kind === 'text' ? 'النص اتمسح من الصفحة' : 'اتشالت من الصفحة', { undo });
    }
    if (act === 'show') return update(d => showEdit(d, t.addr, t.kind !== 'text'));
    if (act === 'reset') return update(d => applyEdit(d, t.addr, t.original, t));
    if (act === 'change') return chooseMedia(t);
    if (act === 'edit') return openEditor(t);
    if (act === 'set') return setMedia(t, src);
    if (t?.item) changeItem(act, t.item);
  }
  async function dropped({ target: t, files }) {
    const file = files[0];
    if ((t.kind === 'video') !== file.type.startsWith('video/')) return toast(t.kind === 'video' ? 'المكان ده محتاج فيديو.' : 'المكان ده محتاج صورة.', { error: true });
    toast('بنرفع «' + file.name + '»…');
    try { const m = await upload(file); addMedia([m]); setMedia(t, m.src); toast(t.kind === 'video' ? 'الفيديو الجديد في مكانه' : 'الصورة الجديدة في مكانها', { undo }); } catch (e) { toast(e.message, { error: true }); }
  }
  const handler = useRef(null);
  handler.current = m => {
    const small = innerWidth < 760;
    switch (m.type) {
      case 'dahma:ready': setReady(true); show(); break;
      case 'dahma:resend': show(); break;
      case 'dahma:pick': setTarget(m.target); if (m.target) { setSide('item'); if (small && m.target.kind && m.target.kind !== 'text') setSheet(true); } break;
      case 'dahma:text': setText(m.target, m.value); break;
      case 'dahma:act': command(m); break;
      case 'dahma:files': dropped(m); break;
      case 'dahma:focus': setSheet(true); setSide('item'); setTimeout(() => field.current?.focus(), 60); break;
      case 'dahma:map': setSections(m.sections); if (m.route !== route && seoRoutes.some(([r]) => r === m.route)) setRoute(m.route); break;
      case 'dahma:key': ({ undo, redo, save: saveNow, palette })[m.key]?.(); break;
      default:
    }
  };
  useEffect(() => {
    const on = e => { if (e.origin === location.origin && e.source === frame.current?.contentWindow && String(e.data?.type).startsWith('dahma:')) handler.current(e.data); };
    addEventListener('message', on); return () => removeEventListener('message', on);
  }, []);

  /* ---------- الشكل ---------- */
  const slug = route === '/' ? 'home' : route.slice(1), it = target?.item;
  const gone = slug === 'home' ? draft.home.sections.filter(s => !s.visible).map(s => s.key + '@home') : [];
  const seen = new Set(), found = sections.filter(s => !seen.has(s.place) && seen.add(s.place));
  // أقسام الرئيسية من ترتيبها في المسودة، حتى لو واحد فيهم فاضي ومش ظاهر
  const homeKeys = slug === 'home' ? draft.home.sections.filter(s => s.visible).map(s => s.key + '@home') : [], blocksAt = p => found.filter(s => s.block && s.after === p);
  const firstKey = found.findIndex(s => homeKeys.includes(s.place)), extra = after => found.filter((s, i) => !s.block && !homeKeys.includes(s.place) && after === (firstKey >= 0 && i > firstKey));
  const listed = slug === 'home' ? [...extra(false), ...homeKeys.flatMap(p => [found.find(s => s.place === p) || { place: p, title: '' }, ...blocksAt(p)]), ...extra(true), ...blocksAt('end@home')] : found;
  const row = it && getPath(ensureList(draft, it.list, it.rows), it.list)?.find(r => r.id === it.id);
  const block = target?.section?.block && draft.blocks.find(b => b.id === target.section.block);
  const src = target?.kind && target.kind !== 'text' ? shownSrc(target) : '';
  const [fx, fy] = ((target?.addr && draft.focus[target.addr]) || target?.pos || '50% 50%').split(' ');
  function focusAt(e) {
    if (!e.detail) return; const b = e.currentTarget.getBoundingClientRect(), pct = (v, size) => Math.max(0, Math.min(100, Math.round(v / size * 100))) + '%';
    update(d => setFocus(d, target.addr, pct(e.clientX - b.left, b.width) + ' ' + pct(e.clientY - b.top, b.height)), 'f' + target.addr);
  }
  return <div className="stu">
    <header className="stu-top">
      <button type="button" className="cms-x" aria-label="رجوع للوحة" onClick={onLeave}><Icon name="arrow" size={20} className="flip" /></button>
      <select aria-label="الصفحة" className="stu-page" value={seoRoutes.some(([r]) => r === route) ? route : '/'} onChange={e => setRoute(e.target.value)}>{seoRoutes.map(([r, l]) => <option key={r} value={r}>{l}</option>)}</select>
      <div className="cms-seg stu-devices" role="group" aria-label="مقاس الشاشة">{[['desktop', 'كمبيوتر'], ['tablet', 'تابلت'], ['mobile', 'موبايل']].map(([k, l]) => <button type="button" key={k} aria-pressed={device === k} className={device === k ? 'on' : ''} onClick={() => setDevice(k)}>{l}</button>)}</div>
      <div className="cms-seg" role="group" aria-label="طريقة العمل">{[['edit', 'تعديل'], ['browse', 'تصفح']].map(([k, l]) => <button type="button" key={k} aria-pressed={mode === k} className={mode === k ? 'on' : ''} onClick={() => setMode(k)}>{l}</button>)}</div>
      <div className="stu-undo"><button type="button" className="cms-x" disabled={!canUndo} onClick={undo} aria-label="تراجع" title="تراجع (Ctrl+Z)">↶</button><button type="button" className="cms-x" disabled={!canRedo} onClick={redo} aria-label="إعادة" title="إعادة (Ctrl+Y)">↷</button></div>
      <span className="stu-status">{status}</span>
      <Button className="cms-primary" onClick={review}>مراجعة ونشر</Button>
    </header>
    <div className="stu-body">
      <div className={'stu-stage ' + device} ref={stage}>
        <div className="stu-frame" style={{ width: widths[device] * scale }}>
          <iframe ref={frame} title="الموقع مفتوح للتعديل" src={'./?preview=1&live=1&edit=1#' + first.current} style={{ width: widths[device], height: box.h / scale, transform: `scale(${scale})` }} />
          {!ready && <div className="stu-wait">بنفتح الموقع للتعديل…</div>}
        </div>
      </div>
      <aside className={'stu-side' + (sheet ? ' open' : '')} aria-label="تفاصيل العنصر المحدد">
        <button type="button" className="stu-handle" onClick={() => setSheet(v => !v)} aria-expanded={sheet}>{sheet ? 'إخفاء التفاصيل' : 'التفاصيل وأقسام الصفحة'}</button>
        <div className="cms-tabs" role="tablist">{[['item', 'المحدد'], ['sections', 'الأقسام'], ['photos', 'الصور']].map(([k, l]) => <button type="button" role="tab" key={k} aria-selected={side === k} className={side === k ? 'on' : ''} onClick={() => setSide(k)}>{l}</button>)}</div>
        {side === 'item' ? <div className="stu-pane">
          {!target?.kind && !row && !block && <div className="stu-hint"><h2>اضغطي على أي حاجة في الموقع</h2><ul><li>كلمة: اكتبي في مكانها، وEnter لما تخلصي.</li><li>صورة: غيّريها، عدّليها، أو اسحبي صورة من جهازك فوقها.</li><li>كارت أو سؤال: رتّبيه، انسخيه، أو امسحيه.</li><li>زر ＋ بيضيف جديد في نفس المكان.</li></ul><p className="cms-note">كل تعديل بيتحفظ لوحده، ومش بيظهر للزوار غير لما تنشري.</p></div>}
          {target?.kind === 'text' && <section><h2>النص</h2>
            <label className="cms-field"><textarea ref={field} aria-label="النص المحدد" rows={5} value={isHidden(target) ? '' : valueOf(target)} placeholder="النص ده ممسوح. اكتبي عشان يرجع." onChange={e => setText(target, e.target.value)} /></label>
            <p className="cms-note">{String(isHidden(target) ? '' : valueOf(target)).length} حرف{target.count > 1 ? '. النص ده ظاهر في ' + target.count + ' أماكن في الصفحة وهيتغير فيهم كلهم.' : ''}</p>
            {sensitive(target.addr) && <p className="cms-tip">النص ده ديني أو رسمي. راجعي دقته قبل النشر.</p>}
            <div className="cms-row">{isHidden(target) ? <Button onClick={() => command({ act: 'show', target })}>رجّعي النص</Button> : <Button className="cms-danger" onClick={() => command({ act: 'hide', target: { ...target, value: valueOf(target) } })}>مسح النص</Button>}{target.addr[0] === 't' && valueOf(target) !== target.original && <Button onClick={() => command({ act: 'reset', target })}>النص الأصلي</Button>}</div>
          </section>}
          {src && <section><h2>{target.kind === 'video' ? 'الفيديو' : 'الصورة'}</h2>
            {target.kind === 'video' ? <video className="stu-media" src={src} controls muted playsInline /> : <><button type="button" className="stu-focus" aria-label="اضغطي على أهم جزء في الصورة" onClick={focusAt}><img src={src} alt="" /><i style={{ left: fx, top: fy }} /></button><p className="cms-note">اضغطي على أهم جزء في الصورة عشان يفضل ظاهر على كل المقاسات.</p></>}
            <div className="cms-row"><Button className="cms-primary" onClick={() => chooseMedia(target)}>تغيير هنا بس</Button>{target.kind === 'image' && <Button onClick={() => openEditor(target)}>تعديل الصورة</Button>}<Button onClick={() => chooseMedia(target, true)}>تغيير في كل الموقع</Button></div>
            <div className="cms-row">{isHidden(target) ? <Button onClick={() => command({ act: 'show', target })}>رجّعيها للصفحة</Button> : <Button className="cms-danger" onClick={() => command({ act: 'hide', target })}>مسح من الصفحة</Button>}{target.addr[0] === 'i' && draft.imageOverrides[target.addr] && <Button onClick={() => update(d => showEdit(d, target.addr, true))}>الصورة الأصلية</Button>}{draft.focus[target.addr] && <Button onClick={() => update(d => setFocus(d, target.addr, ''))}>إلغاء التركيز</Button>}</div>
            <small className="cms-note">{assetName(valueOf(target))}</small>
          </section>}
          {row && <section><h2>كل بيانات {it.label || 'العنصر'}</h2>
            <EditFields key={it.list + it.id} item={row} spec={specOf(it.list, row)} onChange={(k, v) => update(d => setPath(ensureList(d, it.list, it.rows), it.list + '#' + it.id + '.' + k, v), it.id + k)} />
            <div className="cms-row">{[['up', '↑ تقديم'], ['down', '↓ تأخير'], ['copy', 'نسخ']].map(([k, l]) => <Button key={k} onClick={() => changeItem(k, it)}>{l}</Button>)}<Button className="cms-danger" onClick={() => changeItem('remove', it)}>مسح</Button></div>
          </section>}
          {block && <section><h2>زر القسم</h2><div className="cms-fields">
            <label className="cms-field"><span>يفتح صفحة</span><select value={block.link} onChange={e => patchBlock(block.id, { link: e.target.value, cta: block.cta || 'اعرف أكتر' })}>{links.map(([k, l]) => <option key={k} value={k}>{l}</option>)}</select></label>
            {block.link && <label className="cms-field"><span>كلام الزر</span><input maxLength={120} value={block.cta} onChange={e => patchBlock(block.id, { cta: e.target.value }, 'cta' + block.id)} /></label>}
          </div></section>}
        </div> : side === 'photos' ? <div className="stu-pane"><p className="cms-note">اسحبي أي صورة وسيبيها على مكانها في الموقع{target?.kind === 'image' ? '، أو اضغطي عليها عشان تتحط مكان الصورة المحددة.' : '.'}</p>
          <Button className="cms-primary" onClick={() => pickMedia({ type: 'image', title: 'ارفعي صور جديدة', onPick: src => target?.kind === 'image' && setMedia(target, src) })}>رفع صور جديدة</Button>
          <div className="stu-photos">{[...draft.media.filter(m => m.type === 'image').map(m => m.src).reverse().slice(0, 60), ...builtinImages].map(s => <button type="button" key={s} draggable aria-label={assetName(s)} title={assetName(s)} onDragStart={e => { e.dataTransfer.setData('text/plain', 'dahma:' + s); e.dataTransfer.effectAllowed = 'copy'; }} onClick={() => target?.kind === 'image' ? setMedia(target, s) : toast('اضغطي على صورة في الموقع الأول، أو اسحبي دي فوقها.')}><img src={s} alt="" loading="lazy" draggable={false} /></button>)}</div>
        </div> : <div className="stu-pane">
          <ol className="stu-secs">{listed.map(s => {
            const key = s.place.split('@')[0], movable = slug === 'home' && !!sectionLabel(key);
            return <li key={s.place} draggable={movable} className={dragSec === key ? 'dragging' : ''} onDragStart={() => setDragSec(key)} onDragEnd={() => setDragSec(null)} onDragOver={e => movable && e.preventDefault()} onDrop={() => movable && dropSection(key)}>
              <span className="cms-grip" aria-hidden="true">{movable ? '⠿' : ''}</span>
              <button type="button" className="name" onClick={() => post('reveal', { sec: s.place, quiet: true })}>{movable ? sectionLabel(key) : s.title}{s.block && <small>قسم مضاف</small>}</button>
              {(movable || s.block) && <><button type="button" className="cms-x" aria-label="رفع القسم" onClick={() => moveSection(s, -1)}>↑</button><button type="button" className="cms-x" aria-label="تنزيل القسم" onClick={() => moveSection(s, 1)}>↓</button></>}
              {!s.fixed && <button type="button" className="cms-x del" onClick={() => command({ act: s.block ? 'sec-delete' : s.off ? 'sec-show' : 'sec-hide', section: s })}>{s.off ? 'إظهار' : 'مسح'}</button>}
            </li>;
          })}</ol>
          <Button className="cms-primary" onClick={() => setAdding('end@' + slug)}>＋ قسم جديد في آخر الصفحة</Button>
          {gone.length > 0 && <><h3>أقسام اتشالت</h3><ul className="stu-secs">{gone.map(p => <li key={p}><span className="name">{sectionLabel(p.split('@')[0])}</span><button type="button" className="cms-x del" onClick={() => toggleSection(p, false)}>إظهار</button></li>)}</ul></>}
        </div>}
      </aside>
    </div>
    {adding && <Modal title="ضيفي قسم جديد" onClose={() => setAdding(null)}><div className="stu-kinds">{blockKinds.map(([k, t, d]) => <button type="button" key={k} onClick={() => addSection(k)}><span className={'mini ' + k} aria-hidden="true"><i /><i /><i /></span><b>{t}</b><small>{d}</small></button>)}</div></Modal>}
  </div>;
}
