// تعديل الألوان على البكسل نفسه عشان النتيجة واحدة في كل المتصفحات
export const NEUTRAL = { light: 0, contrast: 0, color: 0, warm: 0 };
export function adjust(px, { light, contrast, color, warm }) {
  if (!light && !contrast && !color && !warm) return px;
  const l = light * 1.1, c = 1 + contrast / 100, s = 1 + color / 100, w = warm * .45;
  for (let i = 0; i < px.length; i += 4) {
    let r = (px[i] - 128) * c + 128 + l + w, g = (px[i + 1] - 128) * c + 128 + l + w * .25, b = (px[i + 2] - 128) * c + 128 + l - w;
    const y = .299 * r + .587 * g + .114 * b;
    px[i] = y + (r - y) * s; px[i + 1] = y + (g - y) * s; px[i + 2] = y + (b - y) * s;
  }
  return px;
}
// تحسين تلقائي: يوسّع مدى الإضاءة حسب الصورة نفسها، بحدود هادية
export function suggest(px) {
  const h = new Uint32Array(256); let n = 0;
  for (let i = 0; i < px.length; i += 16) { h[Math.round(.299 * px[i] + .587 * px[i + 1] + .114 * px[i + 2])]++; n++; }
  const at = q => { let t = 0; for (let i = 0; i < 256; i++) { t += h[i]; if (t >= n * q) return i; } return 255; };
  const lo = at(.02), hi = at(.98), mid = at(.5), clamp = (v, a) => Math.round(Math.max(-a, Math.min(a, v)));
  return { light: clamp((122 - mid) * .35, 22), contrast: Math.max(0, clamp((225 / Math.max(60, hi - lo) - 1) * 60, 25)), color: 10, warm: 0 };
}
export function fitCrop(w, h, ratio) { // أكبر قص بالنسبة دي في نص الصورة، كنسب من 0 إلى 1
  if (!ratio) return { x: 0, y: 0, w: 1, h: 1 }; const r = w / h; return r > ratio ? { w: ratio / r, h: 1, x: (1 - ratio / r) / 2, y: 0 } : { w: 1, h: r / ratio, x: 0, y: (1 - r / ratio) / 2 };
}
export function dragCrop(c, handle, dx, dy, ratio) { // ratio هنا بوحدة النسب نفسها
  const min = .08, hold = (v, a, b) => Math.max(a, Math.min(b, v));
  if (handle === 'move') return { ...c, x: hold(c.x + dx, 0, 1 - c.w), y: hold(c.y + dy, 0, 1 - c.h) };
  const left = handle.includes('l'), top = handle.includes('t'), ax = left ? c.x + c.w : c.x, ay = top ? c.y + c.h : c.y, maxW = left ? ax : 1 - ax, maxH = top ? ay : 1 - ay;
  let w = hold(c.w + (left ? -dx : dx), min, maxW), h = hold(c.h + (top ? -dy : dy), min, maxH);
  if (ratio) { h = w / ratio; if (h > maxH) { h = maxH; w = h * ratio; } }
  return { x: left ? ax - w : ax, y: top ? ay - h : ay, w, h };
}
