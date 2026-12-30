import React, { useRef, useState } from 'react';
import { programLevels, availabilities } from '../programs';
import { campPlaces, campViews, categories, seoRoutes, builtinImages, builtinVideos, journeyTypes, tourismScopes, tourismBudgets, tourismTypes } from '../content-model';
const choices = { memory: [{ key: '', label: 'غير محدد' }, ...journeyTypes], level: [{ key: '', label: 'غير محدد' }, ...programLevels], availability: availabilities, campPlace: campPlaces, campView: campViews, journey: journeyTypes, scope: tourismScopes, budget: [{ key: '', label: 'غير محددة (حسب الطلب)' }, ...tourismBudgets], type: [{ key: '', label: 'غير محدد' }, ...tourismTypes], yesno: [{ key: 'yes', label: 'نعم' }, { key: 'no', label: 'لا' }], stars: ['5', '4', '3', '2', '1'].map(key => ({ key, label: key + ' من 5' })) };
const journeyName = key => journeyTypes.find(c => c.key === key)?.label || '';
import { Icon } from '../ui';
import { Button, Field, TextField, useAdmin } from './ui';
import { assetName, editableUrl, toBlob, upload } from './media';
import { limits, newId, newItem } from './templates';
const cleanList = x => x.split('\n').map(s => s.trim()).filter(Boolean);
const catName = key => categories.find(c => c.key === key)?.label || '';
const timing=[['startOn','يظهر بداية من (اختياري)','date'],['endOn','يظهر حتى (اختياري)','date'],['enabled','ظاهر في الموقع بعد النشر','checkbox']];
const base=[['title','العنوان'],['summary','المحتوى','textarea'],['image','الصورة','image']];
export const kinds={
 hotels:{label:'فندق',fields:[...base,['photos','صور الغرف والفندق (حقيقية)','images'],['location','المدينة (مكة أو المدينة)'],['distance','المسافة من الحرم (اكتبيها فقط لو مؤكدة)'],['rating','النجوم (0 إلى 5)','number'],['price','السعر والعملة (اختياري)'],...timing]},
 transportOptions:{label:'وسيلة نقل',fields:[...base,['location','مسار الانتقال'],['capacity','السعة'],['price','السعر والعملة'],...timing]},
 reviews:{label:'تقييم',fields:[['title','اسم صاحب التقييم أو اسم مختصر'],['summary','نص التقييم (حقيقي)','textarea'],['rating','التقييم من 1 إلى 5','number'],['image','صورة بموافقة العميل (اختياري)','image'],['consent','لدي موافقة العميل على النشر','checkbox'],...timing]},
 articles:{label:'مقال',fields:[...base,['author','الكاتب'],['video','فيديو اختياري','video'],...timing]},
 editorialServices:{label:'خدمة',min:1,max:50,fields:[...base,['link','صفحة الخدمة','route'],['size','مساحة البطاقة','size']]},
 editorialJourney:{label:'خطوة',min:1,max:50,fields:base},
 editorialWhy:{label:'ميزة',min:1,max:50,fields:[['title','العنوان'],['summary','الوصف','textarea']]},
 branches:{label:'فرع',min:1,max:30,fields:[['name','اسم الفرع'],['address','العنوان','textarea'],['map','رابط خرائط جوجل (مثل https://maps.app.goo.gl/...)']]},
 journeys:{label:'رحلة منفذة',fields:[['title','اسم الرحلة'],['category','نوع الرحلة','choice:journey'],['date','تاريخ الرحلة (مطلوب للظهور)','date'],['summary','نبذة مختصرة','textarea'],['program','برنامج الرحلة','textarea'],['highlights','أبرز ما في الرحلة (كل بند في سطر)','list'],['image','صورة الغلاف','image'],['photos','صور الرحلة','images'],['videos','فيديوهات الرحلة','videos'],['enabled','ظاهرة في «من رحلاتنا» بعد النشر','checkbox']]},
 destinations:{label:'وجهة سياحية',fields:[['title','اسم الوجهة'],['scope','داخل أم خارج مصر','choice:scope'],['summary','وصف قصير','textarea'],['image','صورة حقيقية للوجهة','image'],['durationDays','المدة بالأيام (اتركيها 0 لو حسب الطلب)','number'],['budget','الميزانية','choice:budget'],['tripType','نوع الرحلة','choice:type'],['hotels','الإقامة والفنادق'],['activities','الأنشطة (كل نشاط في سطر)','list'],['price','السعر (اكتبيه فقط لو مؤكد)'],['enabled','ظاهرة في صفحة السياحة بعد النشر','checkbox']]},

 trips:{label:'برنامج',fields:[['title','اسم البرنامج'],['category','القسم (العمرة والحج يظهروا في صفحاتهم)','category'],['availability','حالة التوفر','choice:availability'],['summary','نبذة مختصرة','textarea'],
  ['startDate','تاريخ السفر','date'],['returnDate','تاريخ العودة','date'],['duration','المدة بالكلام (مثلًا: 10 أيام)'],['nightsMakkah','ليالي مكة','number'],['nightsMadinah','ليالي المدينة','number'],
  ['hotelMakkah','فندق مكة'],['hotelMadinah','فندق المدينة'],['level','مستوى الإقامة','choice:level'],['roomType','نوع الغرفة (مثلًا: ثنائية وثلاثية ورباعية)'],['airline','شركة الطيران'],['transport','الانتقالات'],['camp','المخيمات (للحج، المؤكد فقط)'],
  ['price','السعر المعتمد كما يظهر للزائر (مع العملة)'],['priceFrom','نفس السعر بالأرقام فقط (لفلتر الميزانية، 0 لو مفيش سعر)','number'],['includes','يشمل البرنامج (كل بند في سطر)','list'],['details','تفاصيل البرنامج والجدول','textarea'],
  ['image','صورة الغلاف','image'],['photos','صور البرنامج','images'],['brochure','البروشور (صورة)','image'],['video','فيديو البرنامج (اختياري)','video'],['enabled','إظهار البرنامج عند نشر المحتوى','checkbox']]},
 sheikhs:{label:'شيخ',fields:[['title','الاسم كما يُنشر'],['image','صورة واضحة','image'],['summary','نبذة معتمدة (اتركيها فاضية لو مفيش)','textarea'],['video','فيديو لقاء ديني حقيقي (اختياري)','video'],['confirmed','الشركة أكدت مشاركته في الموسم الجديد','checkbox'],['enabled','ظاهر في صفحتي الحج والعمرة بعد النشر','checkbox']]},
 camps:{label:'صورة مخيم',fields:[['title','وصف الصورة'],['image','صورة حقيقية من المخيم','image'],['place','المشعر','choice:campPlace'],['view','الصورة توضح','choice:campView'],['season','الموسم (مثلًا: حج 1446)'],['enabled','ظاهرة في صفحة الحج بعد النشر','checkbox']]},
 offers:{label:'عرض',fields:[['title','اسم العرض'],['category','القسم','category'],['badge','وسم العرض (مثلاً: عرض رمضان)'],['summary','نبذة مختصرة','textarea'],['details','تفاصيل وشروط العرض','textarea'],['duration','المدة'],['startDate','تاريخ السفر','date'],['endDate','صالح حتى','date'],['price','السعر الجديد مع العملة'],['previousPrice','السعر قبل العرض'],['includes','يشمل العرض (كل بند في سطر)','list'],['image','صورة الغلاف','image'],['video','فيديو العرض (اختياري)','video'],['enabled','إظهار العرض عند نشر المحتوى','checkbox']]},
 packages:{label:'باقة',min:3,fields:[['name','اسم الباقة'],['tag','وصف الباقة'],['list','مميزات الباقة (كل بند في سطر)','list'],['img','الصورة','image'],['featured','تمييز الباقة','checkbox']]},
 madinah:{label:'مزار',fields:[['title','اسم المزار'],['summary','وصف المزار','textarea'],['image','صورة المزار (اختياري)','image'],['enabled','إظهار المزار عند النشر','checkbox']]},
 faqs:{label:'سؤال',fields:[['title','السؤال'],['summary','الإجابة','textarea']]},
 gallery:{label:'صورة',fields:[['title','وصف الصورة'],['src','الصورة','image'],['category','نوع الرحلة في فلتر «من رحلاتنا» (اختياري)','choice:memory']]},
 films:{label:'فيديو',fields:[['title','عنوان الفيديو'],['src','ملف الفيديو','video'],['poster','صورة الغلاف (اختياري)','image'],['category','نوع الرحلة في فلتر «من رحلاتنا» (اختياري)','choice:memory'],['date','تاريخ الرحلة (اختياري)','date']]},
 slides:{label:'صورة رئيسية',min:1,max:8,fields:[['place','المكان'],['line','وصف الصورة'],['src','الصورة','image']]},
 clientReviews:{label:'تقييم من Google',fields:[['show','ظاهر في الموقع','choice:yesno'],['name','الاسم كما على Google (اتركيه فاضي لو مش ظاهر)'],['showName','إظهار الاسم للزوار','choice:yesno'],['stars','عدد النجوم كما في Google','choice:stars'],['when','المدة كما على Google (مثلًا: منذ شهر)'],['text','نص التقييم كما هو بدون تعديل','textarea'],['shot','صورة التقييم الأصلية من Google','image'],['shot2','جزء تاني من نفس التقييم (لو طويل)','image'],['showShot','عرض صورة التقييم للزوار (بعد ما تتأكدي إن مفيش فيها وش أو بيانات حد)','choice:yesno']]},
 stats:{label:'رقم إحصائي',min:1,max:4,fields:[['n','العدد','number'],['suffix','اللاحقة، مثل + أو /7'],['label','وصف الرقم']]}
};
// قوائم الصفحات المكتوبة في الكود: الخانات تتحدد من العنصر نفسه
const labels = { t: 'العنوان', g: 'اسم القائمة', d: 'الوصف', day: 'اليوم', tip: 'نصيحة', tag: 'وصف قصير', c: 'المكان', list: 'النقاط (كل نقطة في سطر)', items: 'البنود (كل بند في سطر)', chips: 'كلمات مختصرة (كل كلمة في سطر)', img: 'الصورة', img2: 'الصورة التانية', src: 'الصورة' };
const inner = { 'home.slides': 'slides', 'home.stats': 'stats', 'siteSettings.branches': 'branches', 'lists.client-reviews': 'clientReviews' };
export function specOf(list, item) {
  const known = kinds[inner[list] || list]; if (known) return known;
  if (list.startsWith('blocks#')) return kinds.gallery;
  return { label: 'عنصر', fields: Object.keys(labels).filter(k => k in (item || {})).map(k => [k, labels[k], /^(img|src)/.test(k) ? 'image' : Array.isArray(item[k]) ? 'list' : ['d', 'tip'].includes(k) ? 'textarea' : 'text']) };
}
export function MediaField({ label, type, value, onChange }) {
  const { pickMedia, editImage, addMedia, draft, toast } = useAdmin(), [busy, setBusy] = useState(false), [over, setOver] = useState(false);
  const chosen = draft.assetOverrides[value] || value;
  async function take(file) { if (!file) return; setBusy(true); try { const m = await upload(file); addMedia([m]); onChange(m.src); } catch (e) { toast(e.message, { error: true }); } finally { setBusy(false); } }
  return <div className={'cms-media-field' + (over ? ' over' : '')} onDragOver={e => { e.preventDefault(); setOver(true); }} onDragLeave={() => setOver(false)} onDrop={e => { e.preventDefault(); setOver(false); take(e.dataTransfer.files[0]); }}>
    <span className="cms-label">{label}</span>
    <div className="cms-media-field-inner"><button type="button" className="cms-media-preview" onClick={() => pickMedia({ type, onPick: onChange })} aria-label={'اختيار ' + label}>{chosen ? type === 'image' ? <img src={chosen} alt="" /> : <video src={chosen} preload="metadata" muted playsInline /> : <span><Icon name={type === 'video' ? 'play' : 'plus'} size={26} />لسه مفيش ملف</span>}</button>
      <div className="cms-media-controls"><div className="cms-row"><Button className="cms-primary" onClick={() => pickMedia({ type, onPick: onChange })} disabled={busy}>{busy ? 'جاري الرفع…' : 'اختاري أو ارفعي'}</Button>{value && type === 'image' && <Button onClick={() => editImage({ src: chosen, onDone: onChange })}>تعديل</Button>}{value && <Button className="cms-danger" onClick={() => onChange('')}>إزالة</Button>}</div><small>{value ? assetName(value) : 'ممكن تسحبي الملف هنا من جهازك'}</small></div></div>
  </div>;
}
// صورة غلاف من لقطة في الفيديو نفسه
function PosterFrame({ src, onChange }) {
  const { addMedia, toast, draft } = useAdmin(), ref = useRef(null), [max, setMax] = useState(0), [busy, setBusy] = useState(false);
  async function take() { const v = ref.current; setBusy(true); try { const c = document.createElement('canvas'); c.width = v.videoWidth; c.height = v.videoHeight; c.getContext('2d').drawImage(v, 0, 0); const m = await upload(new File([await toBlob(c)], 'غلاف الفيديو.webp', { type: 'image/webp' })); addMedia([m]); onChange(m.src); toast('اللقطة بقت غلاف الفيديو'); } catch (e) { toast(e.message, { error: true }); } finally { setBusy(false); } }
  return <div className="cms-poster"><span className="cms-label">غلاف من الفيديو نفسه</span><video crossOrigin="anonymous" ref={ref} src={editableUrl(draft.assetOverrides[src] || src)} muted playsInline preload="auto" onLoadedMetadata={e => setMax(e.target.duration || 0)} /><input type="range" dir="ltr" min="0" max={max} step=".1" defaultValue="0" aria-label="اختاري اللقطة" onChange={e => { ref.current.currentTime = +e.target.value; }} /><Button onClick={take} disabled={busy || !max}>{busy ? 'بنحفظ اللقطة…' : 'استخدمي اللقطة دي'}</Button></div>;
}
// قائمة صور أو فيديوهات (صور الرحلة مثلًا)
function MediaList({ label, type, value, onChange, max }) {
  const rows = Array.isArray(value) ? value : [];
  return <div className="cms-media-list"><span className="cms-label">{label} ({rows.length})</span>
    {rows.map((src, i) => <div key={i} className="cms-media-list-row"><MediaField label={(type === 'image' ? 'صورة ' : 'فيديو ') + (i + 1)} type={type} value={src} onChange={v => onChange(v ? rows.map((x, k) => k === i ? v : x) : rows.filter((_, k) => k !== i))} /></div>)}
    {rows.length < max && <Button onClick={() => onChange([...rows, ''])}>＋ إضافة {type === 'image' ? 'صورة' : 'فيديو'}</Button>}
  </div>;
}
function ListInput({ label, value, onChange }) {
  const [raw, setRaw] = useState((value || []).join('\n'));
  return <Field label={label}><textarea rows={5} value={raw} onChange={e => { setRaw(e.target.value); onChange(cleanList(e.target.value)); }} /></Field>;
}
export function EditFields({ item, spec, onChange }) {
  return <div className="cms-fields">{spec.fields.map(([key, label, type = 'text']) => {
    const set = v => onChange(key, v);
    if (type === 'image' || type === 'video') return <MediaField key={key} label={label} type={type} value={item[key] || ''} onChange={set} />;
    if (['route', 'size', 'category'].includes(type)) return <Field key={key} label={label}><select value={item[key]} onChange={e => set(e.target.value)}>{(type === 'route' ? seoRoutes : type === 'size' ? [['std', 'عادية'], ['wide', 'عريضة'], ['tall', 'طويلة']] : categories.map(c => [c.key, c.label])).map(([k, l]) => <option key={k} value={k}>{l}</option>)}</select></Field>;
    if (type.startsWith('choice:')) return <Field key={key} label={label}><select value={item[key] ?? ''} onChange={e => set(e.target.value)}>{choices[type.slice(7)].map(c => <option key={c.key} value={c.key}>{c.label}</option>)}</select></Field>;
    if (type === 'images' || type === 'videos') return <MediaList key={key} label={label} type={type === 'images' ? 'image' : 'video'} max={type === 'images' ? 80 : 20} value={item[key]} onChange={v => set(v.filter((x, i) => x || i === v.length - 1))} />;
    if (type === 'checkbox') return <label className="cms-check" key={key}><input type="checkbox" checked={!!item[key]} onChange={e => set(e.target.checked)} /><span>{label}</span></label>;
    if (type === 'list') return <ListInput key={key} label={label} value={item[key]} onChange={set} />;
    return <TextField key={key} label={label} type={type} value={item[key] ?? (type === 'number' ? 0 : '')} onChange={set} />;
  })}{'poster' in item && item.src && <PosterFrame key={item.src} src={item.src} onChange={v => onChange('poster', v)} />}</div>;
}
export function Collection({ kind, path = kind, items, setItems }) {
  const { toast, draft, undo } = useAdmin(), spec = kinds[kind], [min, max] = limits[path] || [0, 150], [selected, setSelected] = useState(null), [search, setSearch] = useState(''), [drag, setDrag] = useState(null);
  const current = items.find(i => i.id === selected), name = i => i.title || i.name || i.place || i.label || 'عنصر جديد';
  const photo = i => { const p = i.image || i.img || (kind === 'films' ? i.poster : ['gallery', 'slides'].includes(kind) ? i.src : ''); return draft.assetOverrides[p] || p; };
  const shown = items.filter(i => (name(i) + ' ' + catName(i.category)).includes(search.trim()));
  const open = id => { setSelected(id); requestAnimationFrame(() => document.querySelector('.cms-editor')?.scrollIntoView({ block: 'start', behavior: 'smooth' })); };
  function add() { const item = newItem(path); setItems(old => [...old, item]); setSearch(''); open(item.id); }
  function copy(item) { const c = { ...structuredClone(item), id: newId() }; for (const k of ['title', 'name']) if (c[k]) c[k] += ' (نسخة)'; if ('enabled' in c) c.enabled = false; setItems(old => { const i = old.findIndex(x => x.id === item.id); return [...old.slice(0, i + 1), c, ...old.slice(i + 1)]; }); open(c.id); }
  function remove(i) { if (items.length <= min) return toast('الموقع محتاج ' + min + ' على الأقل هنا. ضيفي واحد جديد الأول وبعدين امسحي ده.'); setItems(old => old.filter(x => x.id !== i.id)); if (selected === i.id) setSelected(null); toast('اتمسح «' + name(i) + '»', { undo }); }
  function drop(to) { if (!drag || drag === to) return; setItems(old => { const a = [...old], from = a.findIndex(x => x.id === drag), [x] = a.splice(from, 1); a.splice(old.findIndex(y => y.id === to), 0, x); return a; }); setDrag(null); }
  const move = (id, d) => setItems(old => { const a = [...old], i = a.findIndex(x => x.id === id), j = i + d; if (j < 0 || j >= a.length) return old; [a[i], a[j]] = [a[j], a[i]]; return a; });
  return <div className="cms-collection">
    <div className="cms-collection-head"><div className="cms-search"><Icon name="search" size={17} /><input aria-label="بحث" placeholder="ابحثي بالاسم" value={search} onChange={e => setSearch(e.target.value)} /></div><Button className="cms-primary" onClick={add} disabled={items.length >= max}>＋ إضافة {spec.label}</Button></div>
    {current && <section className="cms-panel cms-editor"><div className="cms-panel-head"><div><h2>تعديل {spec.label}</h2><small>{name(current)}</small></div><Button onClick={() => setSelected(null)}>تم</Button></div><EditFields key={current.id} item={current} spec={spec} onChange={(k, v) => setItems(old => old.map(x => x.id === current.id ? { ...x, [k]: v } : x), current.id + k)} /></section>}
    {!shown.length ? <div className="cms-empty"><Icon name="plus" size={34} /><h3>{items.length ? 'مفيش نتيجة بالاسم ده' : 'لسه مفيش حاجة هنا'}</h3><p>{items.length ? 'جرّبي كلمة تانية.' : 'اضغطي إضافة ' + spec.label + ' وابدئي.'}</p></div> :
      <div className="cms-records">{shown.map(i => <article key={i.id} className={'cms-record' + (drag === i.id ? ' dragging' : '') + (selected === i.id ? ' on' : '')} draggable={!search} onDragStart={e => { setDrag(i.id); e.dataTransfer.effectAllowed = 'move'; }} onDragEnd={() => setDrag(null)} onDragOver={e => e.preventDefault()} onDrop={() => drop(i.id)}>
        <span className="cms-grip" aria-hidden="true">⠿</span><div className="cms-record-image">{photo(i) ? <img src={photo(i)} alt="" loading="lazy" /> : <Icon name={kind === 'films' ? 'play' : 'image'} size={24} />}</div>
        <button type="button" className="cms-record-info" onClick={() => open(i.id)}><b>{name(i)}</b><small>{kind === 'journeys' ? journeyName(i.category) + ' · ' + (i.date || 'بدون تاريخ') : kind === 'trips' ? catName(i.category) + ' · ' + (i.startDate || 'بدون تاريخ') + ' · ' + (availabilities.find(a => a.key === i.availability)?.label || '') : kind === 'sheikhs' ? (i.confirmed ? 'مؤكد للموسم الجديد' : 'مشاركته في الموسم الجديد لسه ما اتأكدتش') : kind === 'destinations' ? (i.scope === 'international' ? 'حول العالم' : 'داخل مصر') : i.category ? catName(i.category) : kind === 'stats' ? i.n.toLocaleString('en-US') + i.suffix : i.tag || i.line || i.location || i.address || ''}</small></button>
        {'enabled' in i && <button type="button" role="switch" aria-checked={i.enabled} className={'cms-switch' + (i.enabled ? ' on' : '')} onClick={() => setItems(old => old.map(x => x.id === i.id ? { ...x, enabled: !x.enabled } : x))}><i />{i.enabled ? 'ظاهر' : 'مخفي'}</button>}
        <div className="cms-record-actions"><Button onClick={() => move(i.id, -1)} disabled={items[0] === i} aria-label="تقديم">↑</Button><Button onClick={() => move(i.id, 1)} disabled={items.at(-1) === i} aria-label="تأخير">↓</Button><Button onClick={() => open(i.id)}>تعديل</Button><Button disabled={items.length >= max} onClick={() => copy(i)}>نسخ</Button><Button className="cms-danger" onClick={() => remove(i)}>مسح</Button></div>
      </article>)}</div>}
  </div>;
}
export function ReplaceAssets() {
  const { draft, update } = useAdmin(), [type, setType] = useState('image'), [q, setQ] = useState(''), [selected, setSelected] = useState(null);
  const assets = (type === 'image' ? builtinImages : builtinVideos).filter(s => (assetName(s) + ' ' + s).includes(q));
  const replace = src => update(d => { const a = { ...d.assetOverrides }; if (!src || src === selected) delete a[selected]; else a[selected] = src; return { ...d, assetOverrides: a }; });
  return <section className="cms-panel"><h2>تغيير صورة في كل الموقع</h2><p className="cms-note">البديل هيظهر في كل صفحة بتستخدم الصورة الأصلية. لو عايزة تغيّري مكان واحد بس، غيّريها من «تعديل الموقع».</p>
    <div className="cms-collection-head"><div className="cms-search"><input aria-label="بحث في الصور" placeholder="اسم الصورة" value={q} onChange={e => setQ(e.target.value)} /></div><select aria-label="النوع" value={type} onChange={e => { setType(e.target.value); setSelected(null); }}><option value="image">الصور</option><option value="video">الفيديوهات</option></select></div>
    {selected && <div className="cms-replace-editor"><MediaField type={type} label={'بديل «' + assetName(selected) + '»'} value={draft.assetOverrides[selected] || selected} onChange={replace} /><div className="cms-row"><Button onClick={() => replace('')}>رجّعي الأصل</Button><Button onClick={() => setSelected(null)}>تم</Button></div></div>}
    <div className="cms-media-grid">{assets.map(s => <button type="button" key={s} className="cms-asset" onClick={() => { setSelected(s); scrollTo({ top: 0, behavior: 'smooth' }); }}>{type === 'image' ? <img src={draft.assetOverrides[s] || s} alt="" loading="lazy" /> : <span className="cms-asset-video"><Icon name="play" size={38} /></span>}<b>{assetName(s)}</b><small>{draft.assetOverrides[s] ? 'متغيّرة' : 'الأصل'}</small></button>)}</div>
  </section>;
}
