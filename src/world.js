/* ==========================================================
   الدهمة — لمسات «عالمية» (28 ديسمبر 2026)
   ١) مؤشر ذهبي يتبع الماوس (المؤشر العادي يفضل موجود عشان كبار السن)
      ويكبر فوق الروابط، ويكتب «شاهد» فوق الصور اللي بتتفتح.
   ٢) ستارة ذهبية بين الصفحات (في main.jsx).
   مقفول مع «تقليل الحركة» واللمس ووضع التعديل.
   ========================================================== */
const VIEW = '.jt-card, .stay2-pic, .g-item, .mp figure, .mp button, .jh-card, .gx-photo, [data-view]';
const LINK = 'a, button, .btn, [role="button"], input[type="submit"], select, label';

let cursorOn = false;
export function startCursor() {
  if (cursorOn) return;
  if (matchMedia('(prefers-reduced-motion: reduce)').matches || !matchMedia('(hover: hover) and (pointer: fine)').matches) return;
  cursorOn = true;
  const ring = document.createElement('div');
  ring.className = 'cur';
  ring.setAttribute('aria-hidden', 'true');
  // فوق الصور: دايرة برتقالي فيها «شاهد» وأيقونة تشغيل، وحواليها كتابة بتلف ونبض
  ring.innerHTML = '<svg class="cur-txt" viewBox="0 0 140 140"><defs><path id="cur-c" d="M70,70 m-56,0 a56,56 0 1,1 112,0 a56,56 0 1,1 -112,0"/></defs><text text-anchor="middle"><textPath href="#cur-c" startOffset="50%">شاهد التفاصيل ✦ شاهد الصور ✦ شاهد التفاصيل ✦ </textPath></text></svg><i class="cur-pulse"></i><span><svg viewBox="0 0 24 24" width="18" height="18"><path d="M8 5v14l11-7z" fill="currentColor"/></svg>شاهد</span>';
  const dot = document.createElement('div');
  dot.className = 'cur-dot';
  dot.setAttribute('aria-hidden', 'true');
  document.body.append(ring, dot);
  let x = innerWidth / 2, y = innerHeight / 2, rx = x, ry = y, shown = false, raf = 0;
  const loop = () => {
    rx += (x - rx) * .2; ry += (y - ry) * .2;
    ring.style.transform = `translate3d(${rx}px,${ry}px,0)`;
    dot.style.transform = `translate3d(${x}px,${y}px,0)`;
    raf = Math.abs(x - rx) + Math.abs(y - ry) > .3 ? requestAnimationFrame(loop) : 0;
  };
  addEventListener('pointermove', e => {
    if (e.pointerType !== 'mouse') return;
    x = e.clientX; y = e.clientY;
    if (!shown) { shown = true; rx = x; ry = y; document.documentElement.classList.add('cur-on'); }
    const t = e.target;
    const view = t.closest && t.closest(VIEW);
    const link = !view && t.closest && t.closest(LINK);
    const dark = t.closest && t.closest('.hx-hero, .phero, .ab-hero, .footer, .dark, .impact, .hadith, .scenes, .acc-side');
    ring.classList.toggle('is-view', !!view);
    ring.classList.toggle('is-link', !!link);
    ring.classList.toggle('is-dark', !!dark);
    if (!raf) raf = requestAnimationFrame(loop);
  }, { passive: true });
  document.addEventListener('pointerleave', () => { shown = false; document.documentElement.classList.remove('cur-on'); });
  addEventListener('pointerdown', () => ring.classList.add('is-down'));
  addEventListener('pointerup', () => ring.classList.remove('is-down'));
}
