import React, { useEffect, useMemo, useRef, useState } from 'react';
import { builtinImages, builtinVideos } from '../content-model';
import { Icon } from '../ui';
import { Button, Modal, useAdmin } from './ui';
import { assetName, sizeText, upload } from './media';

// رفع أكتر من ملف: كل ملف له حالته، والفاشل بس يتعاد
export function useUploads(onDone) {
  const [jobs, setJobs] = useState([]), done = useRef(onDone); done.current = onDone;
  const patch = (id, p) => setJobs(old => old.map(j => j.id === id ? { ...j, ...p } : j));
  async function run(list) {
    const queue = [...list];
    const worker = async () => { while (queue.length) { const j = queue.shift(); patch(j.id, { state: 'busy', error: '' }); try { const m = await upload(j.file); patch(j.id, { state: 'done', media: m }); done.current([m]); } catch (e) { patch(j.id, { state: 'error', error: e.message }); } } };
    await Promise.all([worker(), worker(), worker()]);
  }
  const add = files => { const list = [...files].map((file, i) => ({ id: Date.now() + '-' + i + '-' + Math.random(), file, state: 'wait' })); if (!list.length) return; setJobs(old => [...old.filter(j => j.state !== 'done'), ...list]); run(list); };
  return { jobs, add, retry: () => run(jobs.filter(j => j.state === 'error')), clear: () => setJobs(old => old.filter(j => j.state === 'busy' || j.state === 'wait')) };
}
export function UploadList({ up }) {
  if (!up.jobs.length) return null; const failed = up.jobs.filter(j => j.state === 'error').length, left = up.jobs.filter(j => ['busy', 'wait'].includes(j.state)).length;
  return <div className="cms-uploads" role="status"><div className="cms-row"><b>{left ? 'بيترفع ' + left + ' ملف' : failed ? failed + ' ملف ما اترفعش' : 'كل الملفات اترفعت'}</b>{failed > 0 && !left && <Button onClick={up.retry}>إعادة المحاولة</Button>}{!left && <Button onClick={up.clear}>إخفاء</Button>}</div>
    <ul>{up.jobs.map(j => <li key={j.id} className={j.state}><span>{j.file.name}</span><small>{j.state === 'done' ? j.media.size < j.media.before ? sizeText(j.media.before) + ' بقت ' + sizeText(j.media.size) : sizeText(j.media.size) : j.state === 'error' ? j.error : j.state === 'busy' ? 'بيترفع…' : 'مستني'}</small></li>)}</ul></div>;
}
export function Drop({ type = 'all', multiple = true, onFiles, children }) {
  const [over, setOver] = useState(false), accept = { image: 'image/*', video: 'video/mp4,video/webm', all: 'image/*,video/mp4,video/webm' }[type];
  return <label className={'cms-drop' + (over ? ' over' : '')} onDragOver={e => { e.preventDefault(); setOver(true); }} onDragLeave={() => setOver(false)} onDrop={e => { e.preventDefault(); setOver(false); onFiles(e.dataTransfer.files); }}><Icon name="up" size={24} /><b>{children || 'اسحبي الملفات هنا أو اضغطي للاختيار'}</b><small>{type === 'video' ? 'فيديو MP4 أو WebM لحد 45 ميجا' : 'الصور الكبيرة بتتصغّر لوحدها من غير ما تخسر جودتها'}</small><input type="file" accept={accept} multiple={multiple} onChange={e => { onFiles(e.target.files); e.target.value = ''; }} /></label>;
}
export default function MediaPicker({ type, onPick, onClose, title }) {
  const { draft, addMedia } = useAdmin(), [tab, setTab] = useState('all'), [q, setQ] = useState('');
  const up = useUploads(list => { addMedia(list); if (list[0].type === type) { onPick(list[0].src); onClose(); } });
  useEffect(() => { const paste = e => { const f = [...(e.clipboardData?.files || [])]; if (f.length) { e.preventDefault(); up.add(f.slice(0, 1)); } }; addEventListener('paste', paste); return () => removeEventListener('paste', paste); });
  const items = useMemo(() => { const mine = draft.media.filter(m => m.type === type).map(m => ({ src: m.src, name: m.alt || m.name, search: [m.name, m.alt, m.album].join(' '), album: m.album, mine: true })).reverse(), old = (type === 'image' ? builtinImages : builtinVideos).map(src => ({ src, name: assetName(src), search: assetName(src) })); return [...mine, ...old]; }, [draft.media, type]);
  const albums = [...new Set(items.map(i => i.album).filter(Boolean))];
  const shown = items.filter(i => (tab === 'all' || tab === 'mine' && i.mine || tab === 'site' && !i.mine || tab === i.album) && i.search.toLowerCase().includes(q.trim().toLowerCase()));
  return <Modal title={title || (type === 'image' ? 'اختاري صورة' : 'اختاري فيديو')} onClose={onClose} className="wide">
    <Drop type={type} multiple={false} onFiles={f => up.add([...f].slice(0, 1))}>{type === 'image' ? 'اسحبي صورة من جهازك، أو اضغطي، أو الصقيها بـ Ctrl+V' : 'اسحبي فيديو من جهازك أو اضغطي للاختيار'}</Drop><UploadList up={up} />
    <div className="cms-collection-head"><div className="cms-tabs" role="tablist">{[['all', 'الكل'], ['mine', 'اللي رفعناه'], ['site', 'صور الموقع'], ...albums.map(a => [a, a])].map(([k, l]) => <button type="button" role="tab" aria-selected={tab === k} key={k} className={tab === k ? 'on' : ''} onClick={() => setTab(k)}>{l}</button>)}</div><div className="cms-search"><input aria-label="بحث" placeholder="ابحثي بالاسم" value={q} onChange={e => setQ(e.target.value)} /></div></div>
    {shown.length ? <div className="cms-pick-grid">{shown.map(i => <button type="button" key={i.src} onClick={() => { onPick(i.src); onClose(); }}>{type === 'image' ? <img src={i.src} alt="" loading="lazy" /> : <video src={i.src} preload="metadata" muted playsInline onMouseEnter={e => e.currentTarget.play().catch(() => {})} onMouseLeave={e => e.currentTarget.pause()} />}<span>{i.name}</span></button>)}</div> : <p className="cms-note">مفيش ملفات هنا لسه. ارفعي أول ملف من فوق.</p>}
  </Modal>;
}
