// ภูมิประเทศ + การจัดวาง (ตัวเลขล้วน ไม่มีภาพ)
export function rng(seed) { let s = seed >>> 0; return () => { s = (s + 0x6D2B79F5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
const h2 = (x, y) => { const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return s - Math.floor(s); };
export function noise(x, y) { const i = Math.floor(x), j = Math.floor(y); let f = x - i, g = y - j; f = f*f*(3-2*f); g = g*g*(3-2*g); return (h2(i,j)*(1-f)+h2(i+1,j)*f)*(1-g)+(h2(i,j+1)*(1-f)+h2(i+1,j+1)*f)*g; }
export const fbm = (x, y) => noise(x,y)*.55 + noise(x*2.1+7,y*2.1)*.3 + noise(x*4.3,y*4.3+3)*.15;
export const streamX = z => 1.5*Math.sin(z*.15+.4) + .6*Math.sin(z*.37);
// จุดเด่นในหุบเขา (x, z, รัศมี)
export const PLACES = [{ n: 'สระในป่า', x: 0, z: -98, r: 15 }, { n: 'ทุ่งแดด', x: -37, z: -128, r: 13 }, { n: 'ต้นไม้ยักษ์', x: 28, z: -122, r: 9 }, { n: 'สวนหินมอส', x: 30, z: -72, r: 11 }];
export const SHOP = { x: 7, z: 13, r: 4 };
export const BOUNDS = { x: 58, z0: 24, z1: -162 };
export const pool = z => Math.exp(-(((z + 98) / 8.5) ** 2));
export const inPlace = (i, x, z, m = 0) => Math.hypot(x - PLACES[i].x, z - PLACES[i].z) < PLACES[i].r + m;
export const streamW = z => 9 * pool(z) + 1.0 + .3*Math.sin(z*.55+1) + .2*Math.sin(z*1.3);
// ระยะจากขอบน้ำ (ติดลบ = ในลำธาร)
export const bank = (x, z) => Math.abs(x - streamX(z)) - streamW(z) + (noise(x*1.7, z*1.7)-.5)*.7;
export function height(x, z) {
  const d = bank(x, z);
  if (d < 0) return -(.34 + .75*pool(z)*Math.min(1, -d/4))*(1-Math.exp(d*2.2)) + (noise(x*3,z*3)-.5)*.1;
  const far = Math.max(0, d-2.5);
  return .55*(1-Math.exp(-d*.9)) + .075*Math.pow(far,1.32) + (fbm(x*.28,z*.28)-.5)*1.3*Math.min(1,d*.22) + (fbm(x*1.5,z*1.5)-.5)*.22*Math.min(1,d);
}
// กลุ่มของแข็งแบบตาราง ค้นเร็วแม้โลกกว้าง
export function makeSolids() { const C = 6, m = new Map(), all = []; const key = (x, z) => Math.floor(x / C) + ',' + Math.floor(z / C);
  return { all, push(...os) { for (const o of os) { all.push(o); const k = key(o[0], o[1]); m.has(k) ? m.get(k).push(o) : m.set(k, [o]); } },
    near(x, z, f) { const i = Math.floor(x / C), j = Math.floor(z / C); for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) { const l = m.get((i + a) + ',' + (j + b)); if (l) for (const o of l) if (f(o)) return true; } return false; } }; }
