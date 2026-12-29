/* ==========================================================
   الدهمة — طبقة الإبهار (ديسمبر 2026)
   سكربت واحد للموقع كله:
   ١) البطاقات تميل وتلمع مع المؤشر
   ٢) الأزرار الكبيرة تنجذب للمؤشر بهدوء
   ٣) الواجهة تتحرك مع الماوس (عمق)
   ٤) الصور والعناوين تنكشف أول ما تظهر في الشاشة
   كله بيتقفل لو الزائر مفعّل «تقليل الحركة»، وما بيشتغلش في وضع التعديل من اللوحة.
   ما بنلمسش نصوص React: بنضيف كلاسات ومتغيرات CSS بس.
   ========================================================== */

// ميل البطاقات مع المؤشر اتقفل في التحول الشامل (28 ديسمبر): الحركة بقت Hover بسيط بس. لرجوعه حط القايمة القديمة هنا
const TILT = '.wv-tilt';
// الأزرار ثابتة مكانها بطلب الإدارة (28 ديسمبر): مفيش انجذاب للمؤشر
const MAGNET = '.wv-magnet';
const REVEAL = [
  '.sec-head', '.why-side', '.stay2-head', '.jt-head', '.impact-head', '.ab2-copy', '.discovery-heading', '.tr-head', '.mp-head', '.jh-head',
  '.ab2-pic', '.stay2-card', '.phero-arch', '.ab-hero-win', '.why-arch', '.tile', '.jt-card', '.impact-n', '.ab2-stats > div',
  '.hadith blockquote', '.footer-cta', '.fact', '.stay2-stage', '.why2-in', '.stay2-hotel-grid > article', '.vid', '.films-copy',
].join(',');

const reduced = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
const finePointer = () => matchMedia('(hover: hover) and (pointer: fine)').matches;

let started = false;
let io = null;

export function startWow() {
  if (started) return;
  started = true;
  const root = document.documentElement;
  root.classList.add('wv');
  if (reduced()) { root.classList.add('wv-still'); return; }

  io = 'IntersectionObserver' in window
    ? new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('wv-in'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -10% 0px', threshold: .12 })
    : null;

  if (!finePointer()) return;
  let raf = 0, ev = null, card = null, btn = null;
  const clearCard = c => { c.classList.remove('tilting'); c.style.setProperty('--rx', '0deg'); c.style.setProperty('--ry', '0deg'); };
  const clearBtn = b => { b.style.setProperty('--tx', '0px'); b.style.setProperty('--ty', '0px'); };
  const frame = () => {
    raf = 0;
    const e = ev, t = e.target;
    const c = t.closest ? t.closest(TILT) : null;
    if (card && card !== c) clearCard(card);
    if (c) {
      const r = c.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
      // البطاقات الكبيرة تميل أقل عشان ما تبقاش مزعجة
      const k = Math.min(1, 380 / Math.max(r.width, r.height));
      c.style.setProperty('--gx', (x * 100).toFixed(1) + '%');
      c.style.setProperty('--gy', (y * 100).toFixed(1) + '%');
      c.style.setProperty('--rx', ((.5 - y) * 8 * k).toFixed(2) + 'deg');
      c.style.setProperty('--ry', ((x - .5) * 10 * k).toFixed(2) + 'deg');
      c.classList.add('tilting');
    }
    card = c;
    const b = t.closest ? t.closest(MAGNET) : null;
    if (btn && btn !== b) clearBtn(btn);
    if (b) {
      const r = b.getBoundingClientRect();
      const dx = e.clientX - (r.left + r.width / 2), dy = e.clientY - (r.top + r.height / 2);
      b.style.setProperty('--tx', (dx * .18).toFixed(1) + 'px');
      b.style.setProperty('--ty', (dy * .28).toFixed(1) + 'px');
      b.style.setProperty('--bx', ((e.clientX - r.left) / r.width * 100).toFixed(1) + '%');
    }
    btn = b;
    // حركة الواجهة مع الماوس اتقفلت كمان (قواعد الحركة الجديدة)
    const hero = null;
    if (hero) {
      hero.style.setProperty('--px', (e.clientX / innerWidth - .5).toFixed(3));
      hero.style.setProperty('--py', (e.clientY / innerHeight - .5).toFixed(3));
    }
  };
  document.addEventListener('pointermove', e => { ev = e; if (!raf) raf = requestAnimationFrame(frame); }, { passive: true });
  document.addEventListener('pointerleave', () => { if (card) clearCard(card); if (btn) clearBtn(btn); card = btn = null; });
}

/* بعد كل تغيير صفحة: نعلّم العناصر الجديدة عشان تنكشف وهي داخلة الشاشة */
export function scanWow() {
  if (!io) return;
  document.querySelectorAll(REVEAL).forEach(el => {
    if (el.classList.contains('wv-r')) return;
    el.classList.add('wv-r');
    io.observe(el);
  });
}
