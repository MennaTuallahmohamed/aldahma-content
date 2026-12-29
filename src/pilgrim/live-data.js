import { real } from '../real-media.js';

const file = (k, ext) => real('film/live/' + k + '.' + ext);
export const LIVE_BEAT = 3; // كل خطوة 3 ثواني بالظبط جوه الكليب
/* كليبات الخدمات: مقصوصة من فيديوهات رحلات الدهمة. x = مركز الاهتمام في كل لقطة (٪) لما الشاشة تكون ضيقة.
   ours = كل لقطات الكليب من رحلاتنا، فبنكتب عليها كده */
const clips = {
  travel: { icon: 'plane', ride: 'bus', x: [50, 42, 62, 46, 50], ours: true }, team: { icon: 'users', x: [42, 72, 45, 38, 50], ours: true }, train: { icon: 'train', ride: 'train', x: [52, 50, 52, 60, 46], ours: true },
  stay: { icon: 'hotel', x: [70, 60, 55, 50] }, madinah: { icon: 'pin', x: [62, 60, 46, 40], ours: true }, care: { icon: 'heart', x: [62, 78, 45], ours: true },
  prep: { icon: 'calendar', x: [52, 48, 38, 50], ours: true }, moves: { icon: 'bus', ride: 'bus', x: [70, 45, 50, 45], ours: true }, camps: { icon: 'shield', x: [50, 50, 50] },
};
export const livePoster = k => file(k, 'webp');
export const liveStills = Object.keys(clips).map(livePoster);
// الكليب بيشتغل طول ما صورة الخدمة هي الأصلية. لو مريم غيّرت الصورة، صورتها هي اللي بتظهر
export const liveClip = (k, img) => clips[k] && img === livePoster(k) ? { ...clips[k], src: file(k, 'mp4') } : null;
export const liveIcon = k => clips[k]?.icon || 'check';
export const liveRide = k => clips[k]?.ride || 'bus';
