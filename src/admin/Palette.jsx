import React, { useEffect, useMemo, useRef, useState } from 'react';
import { api } from '../content';
import { seoRoutes } from '../content-model';
import { areas } from './labels';
import { useAdmin } from './ui';

// توحيد الحروف العربية عشان البحث ما يقفش على همزة أو تاء مربوطة
const plain = s => String(s).toLowerCase().replace(/[\u064B-\u0652\u0640]/g, '').replace(/[أإآ]/g, 'ا').replace(/ة/g, 'ه').replace(/ى/g, 'ي');
const lists = ['trips', 'offers', 'packages', 'hotels', 'articles', 'madinah', 'faqs', 'transportOptions', 'reviews', 'gallery', 'films'];

export default function Palette({ tabs, commands, onClose }) {
  const { draft, setTab, openSite } = useAdmin(), [q, setQ] = useState(''), [on, setOn] = useState(0), [people, setPeople] = useState([]), ref = useRef(null), list = useRef(null);
  useEffect(() => { const d = ref.current; d.showModal(); api('/admin/inquiries').then(r => setPeople(r.items), () => {}); return () => d.close(); }, []);
  const all = useMemo(() => [
    ...commands.map(([name, run]) => ({ name, group: 'أمر', run })),
    ...seoRoutes.map(([r, l]) => ({ name: 'تعديل صفحة ' + l, group: 'صفحة', run: () => openSite(r) })),
    ...tabs.map(([k, l]) => ({ name: l, group: 'شاشة', run: () => setTab(k) })),
    ...lists.flatMap(k => draft[k].map(x => ({ name: x.title || x.name, group: areas[k], run: () => setTab(k) }))),
    ...draft.media.map(m => ({ name: m.alt || m.name, group: 'ملف', run: () => setTab('library') })),
    ...people.map(p => ({ name: p.name + ' ' + p.phone, group: 'عميل', run: () => setTab('inbox') }))
  ], [draft, people, tabs, commands]);
  const words = plain(q).split(/\s+/).filter(Boolean), hits = all.filter(x => words.every(w => plain(x.name + ' ' + x.group).includes(w))).slice(0, 40);
  const go = x => { if (x) { onClose(); x.run(); } };
  useEffect(() => { list.current?.querySelector('[aria-selected=true]')?.scrollIntoView({ block: 'nearest' }); }, [on]);
  function key(e) {
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); setOn(i => Math.max(0, Math.min(hits.length - 1, i + (e.key === 'ArrowDown' ? 1 : -1)))); }
    if (e.key === 'Enter') { e.preventDefault(); go(hits[on]); }
  }
  return <dialog ref={ref} className="cms-palette" aria-label="بحث سريع" onCancel={e => { e.preventDefault(); onClose(); }} onClick={e => e.target === ref.current && onClose()}><div>
    <input autoFocus role="combobox" aria-expanded="true" aria-controls="cms-hits" aria-label="بحث" placeholder="صفحة، رحلة، عميل، أو أمر" value={q} onChange={e => { setQ(e.target.value); setOn(0); }} onKeyDown={key} />
    <ul id="cms-hits" role="listbox" ref={list}>{hits.map((x, i) => <li key={i} role="option" aria-selected={i === on} onMouseMove={() => setOn(i)} onClick={() => go(x)}><b>{x.name}</b><small>{x.group}</small></li>)}{!hits.length && <li className="none">مفيش نتيجة. جرّبي كلمة تانية.</li>}</ul>
  </div></dialog>;
}
