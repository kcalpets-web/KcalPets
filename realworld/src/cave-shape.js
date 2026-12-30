// รูปทรงถ้ำบทที่ 3 (ทดลอง): s = ระยะจากปากถ้ำ (z = CAVE.z - s) · กลางทาง ความกว้าง เพดาน พื้น · world.js เรียก floor เมื่อเลย z -600
import { noise, fbm } from './world.js';
export const CAVE = { z: -700, len: 61, hall: 34, end: 57 };
const line = L => s => { let i = 1; while (i < L.length - 1 && L[i][0] < s) i++; const [a, A] = L[i - 1], [b, B] = L[i], u = Math.min(1, Math.max(0, (s - a) / (b - a))); return A + (B - A) * u * u * (3 - 2 * u); };
export const half = line([[-3, 1.7], [4, 1.5], [11, 1.12], [19, 1.0], [26, 1.35], [31, 1.05], [40, 4.8], [48, 5.8], [55, 4.2], [61, .2]]), top = line([[-3, 2.3], [5, 2.0], [12, 1.55], [20, 1.4], [26, 1.9], [31, 1.45], [40, 5.0], [49, 6.2], [56, 3.8], [61, .3]]);
export const mid = s => 1.5 * Math.sin(s * .13) * Math.min(1, s / 6) * (s > 34 ? Math.max(0, 1 - (s - 34) / 10) : 1), aim = s => Math.atan2(-(mid(s + 1.2) - mid(s)), 1.2);
export const COLS = [[-2.6, 41.5, .42], [2.9, 43.5, .5], [-3.6, 48, .55], [1.7, 50.5, .36], [3.9, 49.5, .4]], HOLES = [[-2.9, 54.6], [.1, 57.6], [2.9, 54.8]]; // เสา [ข้าง, s, รัศมี] · ช่องทางไป 3 ช่อง
export function floor(x, z) { const s = CAVE.z - z, d = Math.abs(x - mid(s)) / half(Math.min(58, s)), e = Math.min(1, Math.max(0, (d - .55) / .6)); return 1.6 - .012 * Math.max(0, s) + (fbm(x * .7, z * .7) - .5) * .22 + (noise(x * 3.1, z * 3.1) - .5) * .05 + e * e * .42; }
