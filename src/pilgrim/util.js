import { useEffect, useState } from 'react';
import { content, editing, authorizedPreview } from '../content';
import { list } from '../editable';
import { useMedia, pathOf } from '../editable';
import { program, visible, byDate, cairoToday } from '../programs';

export const hashParam = k => new URLSearchParams(location.hash.split('?')[1] || '').get(k);
export const setHashParam = (k, v) => {
  const [path, qs] = location.hash.slice(1).split('?'), p = new URLSearchParams(qs || '');
  if (v) p.set(k, v); else p.delete(k);
  const s = p.toString(); history.replaceState(null, '', '#' + path + (s ? '?' + s : ''));
};
export const still = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
// انتقال لقسم في نفس الصفحة، ولو القسم جوه نافذة أو تبويب مقفول بنطلب فتحه (مع نقل التركيز لمستخدمي الكيبورد وقارئ الشاشة)
export function goTo(id, now) {
  const el = document.getElementById(id), box = document.querySelector('dialog.fs[open]');
  if (!el) return void dispatchEvent(new CustomEvent('pg-open', { detail: id }));
  if (box && !box.contains(el)) box.close();
  el.scrollIntoView({ behavior: now || still() || Math.abs(el.getBoundingClientRect().top) > innerHeight * 2.5 ? 'instant' : 'smooth', block: 'start' });
  el.focus?.({ preventScroll: true });
}
export const dateText = s => s ? new Intl.DateTimeFormat('ar-EG-u-nu-latn', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' }).format(new Date(s + 'T00:00:00Z')) : '';
export const monthText = s => new Intl.DateTimeFormat('ar-EG-u-nu-latn', { month: 'long', year: 'numeric', timeZone: 'UTC' }).format(new Date(s + '-01T00:00:00Z'));
// فيديو يبدأ من لحظة معينة (ثانية) جوه نفس الملف الأصلي
export const clip = (src, second) => src && second ? src + '#t=' + parseInt(second, 10) : src;

// برامج القسم من لوحة مريم: المنشور اللي ميعاده ماعداش، الأقرب الأول. في وضع التعديل بيبان كله
export function usePrograms(kind) {
  const rows = (content.trips || []).filter(p => p.category === kind && (editing || visible(p, cairoToday())));
  return list('trips', rows.map(program)).sort(byDate);
}
// رابط زي #/umrah?go=planner بيوصل للقسم بعد ما الصفحة تترسم
export function useJump() {
  useEffect(() => {
    let t; const run = () => { const id = hashParam('go'); if (id) t = setTimeout(() => goTo(id, true), 250); };
    const go = e => goTo(e.detail);
    run(); addEventListener('hashchange', run); addEventListener('pg-go', go); return () => { clearTimeout(t); removeEventListener('hashchange', run); removeEventListener('pg-go', go); };
  }, []);
}
// زر الواتساب والرجوع لفوق بيستخبوا والزائر جوه الأقسام دي عشان ما يغطوش اختياراته
export function useQuiet(ids) {
  useEffect(() => {
    if (editing || !('IntersectionObserver' in window)) return; const c = document.documentElement.classList, seen = new Set();
    const io = new IntersectionObserver(es => { es.forEach(e => e.isIntersecting ? seen.add(e.target) : seen.delete(e.target)); c.toggle('in-live', seen.size > 0); }, { rootMargin: '-45% 0px -45% 0px' });
    ids.map(id => document.getElementById(id)).filter(Boolean).forEach(e => io.observe(e)); return () => { io.disconnect(); c.remove('in-live'); };
  }, []);
}
// أكتر من مشهد ملء الشاشة في نفس الصفحة: الهيدر يفضل شفاف طول ما أي واحد فيهم ظاهر
const zones = new Set();
export const filmZone = (key, on) => { if (on) zones.add(key); else zones.delete(key); document.documentElement.classList.toggle('in-film', zones.size > 0); };
// أنهي عنصر في نص الشاشة دلوقتي؟ للقصة اللي بتتحرك مع القراءة
export function useCurrent(ref, selector, count) {
  const [cur, setCur] = useState(0);
  useEffect(() => {
    const root = ref.current; if (!root || !('IntersectionObserver' in window)) return;
    const els = [...root.querySelectorAll(selector)];
    const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) setCur(els.indexOf(e.target)); }), { rootMargin: '-48% 0px -48% 0px' });
    els.forEach(e => io.observe(e)); return () => io.disconnect();
  }, [count]);
  return [cur, setCur];
}
export { useMedia, pathOf };

// عدد ضيوف الشركة زي ما هو مكتوب في اللوحة، بصيغة تنفع رقم كبير على الشاشة
export const guests = n => n % 1000 ? { n: n.toLocaleString('en-US'), when: 'حاج ومعتمر' } : { n: String(n / 1000), when: 'ألف حاج ومعتمر' };

// اختيارات من أي قسم بتنزل في «صمّم رحلتك»: مباشرة لو ظاهر، وفي المسودة المحفوظة لو لسه ما اتفتحش
export function sendDraft(kind, part) {
  const key = 'dahma_trip_' + kind;
  if (!authorizedPreview) try { localStorage.setItem(key, JSON.stringify({ ...JSON.parse(localStorage.getItem(key) || '{}'), ...part })); } catch { /* التصفح الخاص */ }
  dispatchEvent(new CustomEvent('pg-draft', { detail: { kind, part } }));
}
