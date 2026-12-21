import { useCallback, useEffect, useRef, useState } from 'react';
import { api, applyContent } from '../content';
import { createHistory, record, redo, undo } from './draft-core';
const KEY = 'dahma_draft_backup';
const local = { read: () => { try { return JSON.parse(localStorage.getItem(KEY)); } catch { return null; } }, write: v => { try { localStorage.setItem(KEY, JSON.stringify(v)); } catch {} }, clear: () => { try { localStorage.removeItem(KEY); } catch {} } };

/* المسودة: تراجع، حفظ تلقائي بعد ثانيتين، ونسخة في المتصفح لحد ما الخادم يأكد الحفظ */
export function useDraft(email) {
  const [store, setStore] = useState(null), [h, setH] = useState(null), [status, setStatus] = useState('saved'), [message, setMessage] = useState(''), [recovery, setRecovery] = useState(null);
  const now = useRef(null), saved = useRef(null), revision = useRef(0), chain = useRef(Promise.resolve()), blocked = useRef(false);
  now.current = h?.now;
  const adopt = useCallback(data => { setStore(data); setH(createHistory(data.draft)); saved.current = data.draft; now.current = data.draft; revision.current = data.revision; blocked.current = false; setStatus('saved'); setMessage(''); }, []);
  const load = useCallback(async () => { const data = await api('/admin/content'); adopt(data); const b = local.read(); if (b?.email === email && b.draft && JSON.stringify(b.draft) !== JSON.stringify(data.draft)) setRecovery(b); else local.clear(); }, [adopt, email]);
  const send = useCallback((publish = false) => {
    const work = chain.current.then(async () => {
      const draft = now.current; if (!publish && draft === saved.current) return null;
      setStatus('saving');
      try {
        const data = await api('/admin/content' + (publish ? '' : '?auto=1'), { method: publish ? 'POST' : 'PUT', body: JSON.stringify({ content: draft, revision: revision.current }) });
        revision.current = data.revision; saved.current = draft; setStore(data); setMessage('');
        if (now.current === draft) { local.clear(); setStatus('saved'); } else setStatus('dirty');
        if (publish) applyContent(data.published); return data;
      } catch (e) {
        const conflict = /جلسة أخرى|النسخة تغيرت/.test(e.message), invalid = /غير صالحة|يلزم|غير موجود/.test(e.message);
        blocked.current = conflict; setStatus(conflict ? 'conflict' : invalid ? 'invalid' : 'offline'); setMessage(e.message); throw e;
      }
    });
    chain.current = work.catch(() => {}); return work;
  }, []);
  useEffect(() => {
    if (!h) return;
    if (h.now === saved.current) { local.clear(); if (!blocked.current) { setStatus('saved'); setMessage(''); } return; }
    if (!blocked.current) setStatus('dirty');
    const a = setTimeout(() => local.write({ email, draft: h.now, at: Date.now() }), 300), b = blocked.current ? 0 : setTimeout(() => send().catch(() => {}), 2000);
    return () => { clearTimeout(a); clearTimeout(b); };
  }, [h?.now, send, email]);
  useEffect(() => { if (status !== 'offline') return; const t = setInterval(() => send().catch(() => {}), 15000); return () => clearInterval(t); }, [status, send]);
  useEffect(() => { const warn = e => { if (now.current && now.current !== saved.current) { local.write({ email, draft: now.current, at: Date.now() }); e.preventDefault(); e.returnValue = ''; } }; addEventListener('beforeunload', warn); return () => removeEventListener('beforeunload', warn); }, [email]);
  return {
    store, draft: h?.now, status, message, recovery, load, adopt, flush: () => send(), publish: () => send(true), dirty: !!h && h.now !== saved.current,
    update: useCallback((fn, tag) => setH(x => record(x, fn(x.now), tag)), []),
    undo: useCallback(() => setH(undo), []), redo: useCallback(() => setH(redo), []), canUndo: !!h?.past.length, canRedo: !!h?.future.length,
    recover: yes => { if (yes) setH(x => record(x, recovery.draft)); else local.clear(); setRecovery(null); }, forget: local.clear
  };
}
