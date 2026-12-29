import { useEffect, useState } from 'react';
import { api, authorizedPreview } from './content';

/* حساب العميل في المتصفح: نسأل السيرفر مرة واحدة، والجلسة نفسها في كوكي HttpOnly محدش يقدر يقراها من الصفحة.
   التصفح مش محتاج تسجيل دخول خالص. */
let current, loading = null;
const listeners = new Set();
const emit = () => listeners.forEach(f => f(current));
export function refreshAccount() {
  if (authorizedPreview) { current = null; emit(); return Promise.resolve(null); }
  loading = api('/account/me').then(r => (current = r.user || null), () => (current = null)).finally(() => { loading = null; emit(); });
  return loading;
}
export function setAccount(user) { current = user || null; emit(); }
export function useAccount() {
  const [user, setUser] = useState(current);
  useEffect(() => {
    listeners.add(setUser);
    if (current === undefined && !loading) refreshAccount(); else setUser(current);
    return () => listeners.delete(setUser);
  }, []);
  return user; // undefined = لسه بنسأل، null = زائر، كائن = عميل مسجل
}

/* المفضلة: محفوظة على الجهاز دايمًا، ولو العميل مسجل بتتزامن مع حسابه */
const FAV = 'dahma_favorites';
const readLocal = () => { try { const v = JSON.parse(localStorage.getItem(FAV) || '[]'); return Array.isArray(v) ? v.filter(x => typeof x === 'string') : []; } catch { return []; } };
const writeLocal = list => { try { localStorage.setItem(FAV, JSON.stringify(list)); } catch {} window.dispatchEvent(new Event('dahma:favorites')); };
export function useFavorites() {
  const user = useAccount();
  const [local, setLocal] = useState(readLocal);
  useEffect(() => { const f = () => setLocal(readLocal()); addEventListener('dahma:favorites', f); addEventListener('storage', f); return () => { removeEventListener('dahma:favorites', f); removeEventListener('storage', f); }; }, []);
  // أول مرة بعد تسجيل الدخول: ندمج مفضلة الجهاز مع الحساب
  useEffect(() => {
    if (!user) return;
    const merged = [...new Set([...(user.favorites || []), ...readLocal()])].slice(-100);
    if (merged.length !== (user.favorites || []).length) api('/account/favorites', { method: 'PUT', body: JSON.stringify({ favorites: merged }) }).then(r => setAccount(r.user), () => {});
    writeLocalSilently(merged);
  }, [user?.id]);
  const list = user ? (user.favorites || []) : local;
  const toggle = key => {
    const next = list.includes(key) ? list.filter(x => x !== key) : [...list, key].slice(-100);
    writeLocal(next);
    if (user) { setAccount({ ...user, favorites: next }); api('/account/favorites', { method: 'PUT', body: JSON.stringify({ favorites: next }) }).then(r => setAccount(r.user), () => {}); }
  };
  return { favorites: list, toggle, has: key => list.includes(key) };
}
function writeLocalSilently(list) { try { localStorage.setItem(FAV, JSON.stringify(list)); } catch {} }
