// ภูมิประเทศ + การจัดวาง (ตัวเลขล้วน ไม่มีภาพ)
export function rng(seed) { let s = seed >>> 0; return () => { s = (s + 0x6D2B79F5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
const h2 = (x, y) => { const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return s - Math.floor(s); };
export function noise(x, y) { const i = Math.floor(x), j = Math.floor(y); let f = x - i, g = y - j; f = f*f*(3-2*f); g = g*g*(3-2*g); return (h2(i,j)*(1-f)+h2(i+1,j)*f)*(1-g)+(h2(i,j+1)*(1-f)+h2(i+1,j+1)*f)*g; }
export const fbm = (x, y) => noise(x,y)*.55 + noise(x*2.1+7,y*2.1)*.3 + noise(x*4.3,y*4.3+3)*.15;
import { floor as caveFloor } from './cave-shape.js';
export const streamX = z => 1.5*Math.sin(z*.15+.4) + .6*Math.sin(z*.37) - (z < -158 && z > -190 ? 1.3 * Math.exp(-(((z + 174) / 5) ** 2)) : 0); // โค้งน้ำฉาก 10
// จุดเด่นในหุบเขา (x, z, รัศมี) · k: m ทุ่งโล่ง g ต้นยักษ์ r หิน f ดงเฟิร์น l ไม้ล้ม
export const PLACES = [{ n: 'สระในป่า', x: 0, z: -98, r: 15 }, { n: 'ทุ่งแดด', x: -37, z: -128, r: 13, k: 'm' }, { n: 'ต้นไม้ยักษ์', x: 28, z: -122, r: 9, k: 'g' }, { n: 'สวนหินมอส', x: 30, z: -72, r: 11 },
  { n: 'หุบน้ำตก', x: 0, z: -404, r: 24 }, { n: 'วงหินเก่า', x: -150, z: -62, r: 13, k: 'r' }, { n: 'ดงเฟิร์น', x: 118, z: -34, r: 20, k: 'f' }, { n: 'ยักษ์คู่', x: 168, z: -186, r: 14, k: 'g' }, { n: 'ทุ่งดอกไม้', x: -176, z: -226, r: 26, k: 'm' }, { n: 'ป่าไม้ล้ม', x: 104, z: -286, r: 20, k: 'l' }, { n: 'ทุ่งบ้านเกิด', x: 25, z: 180, r: 23, k: 'm' }];
// ทุ่งบ้านเกิด (ฉากเปิด): อยู่นอกแผนที่เล่นปกติ (z > 90) · play = รัศมีที่วิ่งเล่น · den = ที่นอนพ่อแม่
export const HOME = { x: 25, z: 180, r: 23, play: 11, den: { x: 33.5, z: 186, face: 1.15 }, area: { x0: 1, x1: 52, z0: 156, z1: 204 } };
// ท่าข้ามขอนในฉากเปิด: ลำธารกว้างขึ้นตั้งแต่ตรงนี้ลงไปตลอดทุ่ง
// จุดตามหากลิ่นแม่รอบที่นอนว่าง (search.js): มื้อที่ค้าง · รอยตัวล่า · รอยทั้งบ้านวิ่ง · ดินเปิดเป็นแนว [x0, z0, x1, z1, รัศมี]
export const SEEK = [[29.6, 180.2], [24.2, 174], [34.2, 167]], BARE = [[29.45, 180.2, 29.75, 180.2, .55], [23.5, 172.7, 25.1, 175.7, .42], [33.4, 168, 36.6, 163.8, .55]];
export const HOLLOW = { a: [9.8, 0, 168], b: [4.2, 0, 168] }; // แนวขอนกลวงบนตลิ่ง ไม่ให้หญ้าขึ้นทะลุ
export const inHollow = (x, z) => { if (Math.hypot(x + 5.7, z - 167.9) < 1.5) return true; /* แผงราก */ const { a, b } = HOLLOW, dx = b[0] - a[0], dz = b[2] - a[2], t = ((x - a[0]) * dx + (z - a[2]) * dz) / (dx * dx + dz * dz); return t > -.03 && t < 1.03 && Math.hypot(a[0] + dx * t - x, a[2] + dz * t - z) < .58; };
export const FORD = { z: 168 }; export const atFord = (x, z) => z > 161 && z < 178 && x > -13 && x < 16;
export const BOUNDS = { x: 300, z0: 90, z1: -470 };
export const pool = z => Math.exp(-(((z + 98) / 8.5) ** 2));
export const inPlace = (i, x, z, m = 0) => Math.hypot(x - PLACES[i].x, z - PLACES[i].z) < PLACES[i].r + m;
export const kindAt = (k, x, z, m = 0) => PLACES.some(o => k.includes(o.k || '-') && Math.abs(x - o.x) < o.r + m && Math.hypot(x - o.x, z - o.z) < o.r + m);
const fst = (a, b, v) => { v = Math.min(1, Math.max(0, (v - a) / (b - a))); return v * v * (3 - 2 * v); }, mix = (a, b, t) => a + (b - a) * t;
// ---------- หุบน้ำตก: ฝั่งตะวันออกค่อย ๆ สูงขึ้นเดินได้ · ฝั่งตะวันตกเป็นผากั้น มีทางลาดลับที่ RAMP ----------
export const FALLS = { z: -430, top: 17, rim: 5, rimW: 6, bridge: -407, log: -347, terrace: -338, ramp: -95, pinch: -357 };
const deep = z => fst(-290, -340, z);
const streamW0 = z => 9 * pool(z) + 1.0 + .3*Math.sin(z*.55+1) + .2*Math.sin(z*1.3);
const broad = z => fst(150, 163, z) * fst(226, 206, z);
const ford10 = z => fst(-144.5, -148, z) * fst(-184, -180.5, z); // ฉาก 10: ลำธารบานออกให้ลุย
export const streamW = z => { if (z < -144 && z > -185) return streamW0(z) + 1.7 * ford10(z); if (z > 130) return streamW0(z) + 3.6 * broad(z); const g = deep(z); return g ? mix(streamW0(z), 2 + 5.5 * Math.exp(-(((z - FALLS.z - 7) / 7) ** 2)) + .4 * Math.sin(z * .5), g) : streamW0(z); };
// ระยะจากขอบน้ำ (ติดลบ = ในลำธาร)
const wide = (x, z) => Math.abs(x - streamX(z)) - streamW(z) + (noise(x*1.7, z*1.7)-.5)*.7;
// ก้นหุบบทที่ 2: น้ำบีบไปชิดฝั่งตะวันตก ที่เหลือเป็นหาดกรวดให้วิ่งหนี · bank = ขอบน้ำจริง · gravel = เลยขอบท้องน้ำเดิมกี่เมตร
const dry = z => z > -302 || z < -421 ? 0 : fst(-302, -312, z) * fst(-421, -412, z);
export const bank = (x, z) => { if (z < -600) return caveFloor(x, z) * 3; const k = dry(z), d = wide(x, z); return k ? mix(d, Math.abs(x - streamX(z) + streamW(z) - .85) - .85 + (noise(x*1.7, z*1.7)-.5)*.5, k) : d; };
export const gravel = (x, z) => dry(z) ? wide(x, z) : bank(x, z);
// แนววิ่งหนี: กลางหาดกรวด แล้วไต่เนินหินถล่มขึ้นไปหลังม่านน้ำ
export const RUN = { mouth: -308, start: -318, foot: -409, top: -428 };
export const runX = z => { const f = Math.max(z, RUN.foot), a = streamX(f) - streamW(Math.max(f, -409)) + 3.1; return z >= RUN.foot ? a : mix(a, streamX(-430) + 2.1, fst(RUN.foot, -426, z)); };
export const onRun = (x, z, m = 1.1) => z < -304 && z > -432 && Math.abs(x - runX(z)) < m;
export const forkX = z => { const k = Math.min(1, Math.max(0, (-301 - z) / 7)); return (streamX(z) + 3.6) * (1 - k) + runX(z) * k; }; // จากทางแยกลงปากหุบ
export const atFork = (x, z) => Math.hypot(x - streamX(-300) - 5, z + 300) < 9 || (z < -298 && z > -352 && x > streamX(z) - 2 && x < streamX(z) + 13);
export const fallsX = () => streamX(FALLS.z);
export const cliffZ = x => FALLS.z + Math.min(9, .03 * (x - fallsX()) ** 2) + (fbm(x * .22 + 5, 2) - .5) * 4 * fst(1.5, 5, Math.abs(x - fallsX()));
// ผาเว้าเข้าไปเป็นชานเดิน แล้วเป็นถ้ำหลังม่านน้ำ
const shelf = dx => fst(-20, -16, dx) * fst(4.4, 3.2, dx), hollow = dx => fst(-5, -3.4, dx) * fst(4.4, 3.2, dx);
export const wallZ = x => { const dx = x - fallsX(); return cliffZ(x) - 2 * shelf(dx) - 5 * hollow(dx); };
const slopeF = f => f < 48 ? .075 * Math.pow(f, 1.32) : 12.43 + 7 * (1 - Math.exp(-(f - 48) * .0489)); // ไกลจากลำธารแล้วค่อยราบ เป็นเนินสลับ
function shoal(x, z) { let b = 9; for (let i = 1; i < WADE.length; i++) { const [ax, az] = WADE[i - 1], [bx, bz] = WADE[i], dx = bx - ax, dz = bz - az, t = Math.min(1, Math.max(0, ((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz))); b = Math.min(b, Math.hypot(ax + dx * t - x, az + dz * t - z)); } return b; } // ห่างจากแนวน้ำตื้นกี่เมตร
function valley(x, z, d) {
  if (d < 0 && z < -145 && z > -184) { const k = ford10(z), s = fst(.5, 1.7, shoal(x, z)); return -(mix(.34, .15 + .55 * s, k)) * (1 - Math.exp(d * 2.2)) + (noise(x * 3, z * 3) - .5) * .1; }
  if (d < 0) return -(.34 + .75*pool(z)*Math.min(1, -d/4))*(1-Math.exp(d*2.2)) + (noise(x*3,z*3)-.5)*.1;
  const far = Math.max(0, d-2.5);
  return .55*(1-Math.exp(-d*.9)) + slopeF(far) + (far > 50 ? (fbm(x*.021+3,z*.021)-.5)*17*fst(50, 95, far) : 0) + (fbm(x*.28,z*.28)-.5)*1.3*Math.min(1,d*.22) + (fbm(x*1.5,z*1.5)-.5)*.22*Math.min(1,d);
}
function gorge(x, z, d, west, b) {
  const n = fbm(x * .28, z * .28) - .5; let h = b < 0 ? -.75 * (1 - Math.exp(b * 1.1)) + (noise(x * 3, z * 3) - .5) * .12 : .35 * (1 - Math.exp(-b)) + (noise(x * 1.6, z * 1.6) - .5) * .25 * Math.min(1, b * 2) * (onRun(x, z, 1.6) ? .6 : 1);
  const side = (2.1 + 2.6 * noise(z * .16 + (west ? 40 : 9), 3)) * (1 - .93 * Math.exp(-(((z - FALLS.pinch) / 7) ** 2)));
  return h + fst(side, side + 1.9, d) * ((west ? FALLS.rimW : FALLS.rim) + n * 1.6) + fst(side + 2, side + 26, d) * 3.5 + Math.max(0, slopeF(Math.max(0, d - 2.5)) - 5.6) + (d > 52 ? (fbm(x*.021+3,z*.021)-.5)*17*fst(52, 97, d) : 0) + (fbm(x * 1.5, z * 1.5) - .5) * .25 * fst(side + 1, side + 3, d);
}
// ทุ่งบ้านเกิดราบกว่าหุบเขา เป็นเนินอ่อน ๆ ลาดลงลำธาร
function home(x, z, d) { const b = broad(z), v = valley(x, z, d) + (d > 0 ? .42 * b * (1 - Math.exp(-d * 1.6)) * fst(9, 4, d) : -.45 * b * Math.min(1, -d / 2)), w = fst(36, 17, Math.hypot(x - HOME.x, z - HOME.z)) * fst(0, 3, d); return w ? mix(v, .45 + .42 * b * fst(9, 4, d) + .045 * d + (fbm(x * .11, z * .11 + 3) - .5) * 1.5 + (fbm(x * 1.5, z * 1.5) - .5) * .08, w) : v; }
// ---------- ร่องทางบทที่ 1 ----------
// ผู้ออกแบบ: แผนที่กว้างไป ผู้เล่นไม่รู้จะไปทางไหน → สองข้างทางเป็นเนินมอสชันปีนไม่ได้ กว้างแคบสลับ เปิดเป็นลานตรงร่องรอย
// แถวละ [x, z, ครึ่งความกว้าง] · lane() = เลยขอบทางไปกี่เมตร (ติดลบ = อยู่ในทาง)
const LANE = [[3.2, 7, 4.4], [3.4, 2, 2.1], [4.2, -6, 1.9], [4.6, -11.5, 3.6], [5.2, -15, 2.6], [6, -21, 3.4], [7.6, -27, 3], [10.6, -31, 2], [12.8, -36, 2], [13.6, -42, 2.6], [16.4, -46.5, 1.9], [17.9, -51.5, 2.2], [18.6, -55, 4.4], [20.5, -59, 7], [19.4, -65, 3.4], [17.8, -69.5, 2.6], [16.6, -74, 2.3], [16, -78.5, 3.2], [14.6, -83, 2.2], [12.8, -86.8, 3.4], [10.2, -88.4, 3], [6.8, -90.4, 3.8], [-.4, -95.2, 3.2], [-1.4, -98.8, 3], [4, -103.4, 3.4], [8, -105.6, 3.4], [12.4, -105.8, 2.2], [16, -103.8, 2.4], [20.5, -101.5, 6], [26.6, -102, 2.6], [30.6, -106.5, 3.6], [30.6, -110.6, 2.6], [27.4, -114, 3.2], [25, -118.2, 5.4], [21.6, -122.5, 2.4], [19, -128, 2.2], [14.4, -133, 2.6], [11, -138, 2.2], [7.4, -142.5, 2.4], [3.8, -145.4, 2.8], [1, -148.6, 3], [1.2, -156, 3], [1.6, -161.5, 3.1], [.6, -167.5, 3], [-2, -173, 3], [-2.2, -177, 3], [.4, -181, 3.4], [4.2, -184.6, 3.8], [3.6, -192, 4.2], [8, -202, 5.4], [7.5, -214, 5], [7.6, -224, 5], [7, -228.5, 2.6], [9.2, -232.5, 2.1], [12, -237.5, 2.2], [14.2, -243.6, 3.2], [13.2, -247.6, 2.2], [9.4, -250, 2.1], [8.6, -253, 2.1], [6.2, -257.6, 3.4], [5.2, -262, 3.4], [7.4, -267, 2.2], [11, -271, 2.1], [13.4, -276, 2.6], [12.6, -281, 3], [10, -286, 5], [7, -294, 9], [4, -302, 9]];
// ทางตันที่ผู้เล่นดมผิดกลิ่น (ฉาก 3): แอ่งเล็กทางขวา
const POCKET = [[13, -34, 3.4], [18.5, -35.6, 2.6], [23.5, -37.8, 3.0], [28, -36.6, 2.2], [32.5, -38.6, 3.6]];
// ฉาก 11: เนินสุดท้ายก่อนถึงบ้าน แยกขึ้นขวาจากลำธาร · WADE = แนวน้ำตื้นที่ลุยได้สบาย (ฉาก 10)
export const RISE = [[4.4, -184, 3.8], [9.5, -187.6, 2.9], [16, -189.4, 2.5], [22, -193, 2.6], [27, -198.5, 2.7], [32, -205, 3], [36.5, -211, 4.6]], CREST = [36, -210.4], WADE = [[4.4, -144.6], [2.2, -147], [.9, -149.6], [1.9, -152.6], [.8, -155.6], [.5, -158.4], [1.8, -161.4], [1, -164.6], [.6, -168], [-1.4, -171], [-2.6, -174], [-2.7, -176.6], [-1.6, -179], [.4, -180.8], [2.8, -182.6]];
const NOOK = [[16, -57, 3.2], [15.2, -61.5, 3.6], [18, -64, 3.2], [21.5, -66.5, 3.4]]; // ลานหินฝั่งตะวันตกของทางปีน
// ลานรอยหลอก (src/trick.js): หินที่แม่กระโจนข้าม [x, z, สูง, แบบ, ขนาด, หมุน] กับก้อนข้างที่ปิดร่องทาง · RING = ที่ตัวล่าวนหา · SPUR = ทางที่มันหลงไป
export const RUSE = [14, -246, 2.95, 5, 1.05, .4], WALLS = [[16, -246.5, 3.75, 1, 1.15, 1.3], [18, -246.6, 4.3, 3, 1.3, 2.4], [12.1, -246.9, 3.6, 2, 1.05, .7]], RING = [20.6, -241.4], SPUR = [[14.6, -243], [16.2, -242.6], [17.8, -242.1], [19.4, -241.7]];
const WRONG = [[14.6, -243.2, 3.3], [17.6, -242.3, 2.2], [20.6, -241.4, 3.1]];
const LX = -60, LZ = -306, LW = 146, LH = 382, LG = new Float32Array(LW * LH).fill(1e3); for (let j = 0; j < LH; j++) for (let i = 0; i < LW; i++) { const x = LX + i, z = LZ + j; let b = 1e3; for (const Q of [LANE, POCKET, NOOK, RISE, WRONG]) for (let k = 1; k < Q.length; k++) { const [ax, az, aw] = Q[k - 1], [bx, bz, bw] = Q[k], dx = bx - ax, dz = bz - az, t = Math.min(1, Math.max(0, ((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz))); b = Math.min(b, Math.hypot(ax + dx * t - x, az + dz * t - z) - aw - (bw - aw) * t); } LG[j * LW + i] = b; }
export function lane(x, z) { const u = x - LX, v = z - LZ, i = Math.floor(u), j = Math.floor(v); if (i < 0 || j < 0 || i >= LW - 1 || j >= LH - 1) return 1e3; const f = u - i, g = v - j, k = j * LW + i; return (LG[k] * (1 - f) + LG[k + 1] * f) * (1 - g) + (LG[k + LW] * (1 - f) + LG[k + LW + 1] * f) * g; }
// ---------- ของในฉาก 2-5 ของบทที่ 1 (ตรรกะอยู่ใน scenes.js) ----------
// ขอนกลวงที่พาเรดมา: x กลางขอน · z0 ปากเข้า · z1 ปากออก · y0,y1 พื้นข้างใน
export const JAM = { x: 6, z0: -17.4, z1: -24.6, y0: 1.1, y1: .88 };
export const DEAD = [32.4, -38.4]; // สุดแอ่งทางตัน: ที่นอนเก่าของตัวล่า
export const THICK = { z0: -37.4, z1: -42.4, w: 3.7 }; // ดงเฟิร์นทึบขวางทางแม่ ต้องแหวกเข้าไป
// บันไดหินขึ้นที่นอนแม่: [x, z, ความสูงยอด, แบบหิน, ขนาด, หมุน] ก้อนสุดท้าย = ยอด
export const LEDGE = 4; // ก้อนที่ห้า = ชานพักกลางทาง
export const STAIR = [[17.0, -57.0, 3.5, 5, .62, .3], [15.0, -57.5, 3.85, 5, .64, 1.2], [13.9, -59.3, 4.25, 5, .66, 2.0], [14.3, -61.4, 4.65, 5, .7, 4.1], [15.7, -63.2, 5.0, 2, 1.2, 1.7], [17.4, -61.7, 4.72, 5, .64, 3.3], [18.7, -60.4, 5.0, 5, .68, 2.0], [20.4, -61.7, 5.4, 5, .7, .9], [22.9, -61.2, 5.75, 3, 1.55, .5]];
// ---------- ของในฉาก 6-9 (ตรรกะอยู่ใน night.js) ----------
// หินข้ามสระ: แบบเดียวกับ STAIR · ก้อนที่ SLAB = แผ่นใหญ่กลางสระ น้องก้มมองเงาตัวเอง
export const SLAB = 4, STONES = [[3.4, -92.3, 0.39, 5, 0.62, 0.4], [1.7, -93.4, 0.45, 5, 0.6, 1.9], [-0.1, -94.4, 0.37, 5, 0.64, 3.1], [-1.7, -95.7, 0.47, 5, 0.6, 4.4], [-2.2, -97.8, 0.42, 5, 1.05, 0.8], [-1.1, -99.9, 0.49, 5, 0.62, 2.3], [0.7, -101, 0.39, 5, 0.6, 5.2], [2.5, -101.9, 0.45, 5, 0.62, 1.1], [4.2, -102.9, 0.41, 5, 0.6, 3.6]];
export const SHORE = [[5.6, -91.2], [6, -104.1]]; // ตลิ่งก่อนข้ามและหลังข้าม
export const GLADE = { x: 20.5, z: -101.5, r: 5.6 }; // ลานหญ้าสูง: มื้อแรก
export const MARKED = [[25.4, -103.9, .95, 1]]; // ต้นไม้ริมทางออกลานหญ้า แม่ข่วนไว้ให้
export const HIDE = [30.4, -105.6]; // ดงเฟิร์นที่หมอบรอให้ตัวล่าเดินผ่าน
export const BURROW = { x: 28, z: -122, a: -.507, r0: 3.1, r1: 5.4 }; // โพรงใต้รากต้นไม้ยักษ์: กลางลำต้น · มุมจากลำต้นไปปากโพรง · ก้นโพรงถึงปาก
// ช่องโล่งหน้าหนูตัวแรก กล้องระดับพื้นเห็นน้องโผล่มาไกล ๆ
export const PREY = [21.2, -100.4], peek = (x, z) => { const s = .854, c = -.52, dx = PREY[0] - x, dz = PREY[1] - z, f = dx * s - dz * c, r = -dx * c - dz * s; return f > -1.1 && f < 6 && Math.abs(r) < .28 + Math.max(0, f) * .05 + (Math.abs(f) < .9 ? .25 : 0); };
// ต้นไม้กับหินธรรมชาติที่ขวางฉาก 6-9 (เอาออก)
export const cleared = (x, z) => { const a = Math.hypot(x - GLADE.x, z - GLADE.z) < 6.4, dx = x - BURROW.x, dz = z - BURROW.z, s = Math.sin(BURROW.a), c = Math.cos(BURROW.a), f = dx * s + dz * c, r = dx * c - dz * s; return a || f > 1.5 && f < 10 && Math.abs(r) < 2.8 && Math.hypot(dx, dz) > 1 || Math.hypot(x - HIDE[0], z - HIDE[1]) < 1.7 || Math.hypot(x - 21.4, z + 66.1) < .6 || Math.hypot(x - 19.8, z + 108) < .6 || Math.hypot(x - 3.8, z + 183.6) < 2.9 || Math.hypot(x - 8, z + 186.6) < 2.4 || Math.hypot(x - RING[0], z - RING[1]) < 2.9 || z < -240 && z > -245 && x > 13 && x < 20 || z < -182 && z > -213 && x > 4 && worn(x, z) < 1; }; // ท้าย: จุดขึ้นจากน้ำกับทางขึ้นเนิน ต้องเห็นเนินโล่ง
// ชะง่อนหลบฝน: [x, z, หมุนให้ด้านเปิดหันไปทางไหน]
export const SHELTER = [[15.2, -70.5, 1.2], [17.6, -78.5, -1.3], [11.9, -89.4, .35]];
// ที่ที่พืชไม่ขึ้น: ในขอนกลวง บนบันไดหิน ใต้ชะง่อน
export const bare = (x, z) => z < -16 && z > -90 && (Math.abs(x - JAM.x) < .75 && z < JAM.z0 + .5 && z > JAM.z1 - .5 || SHELTER.some(s => Math.hypot(x - s[0], z - s[1]) < .95));
// เส้นนำสายตา: ทางดินที่สัตว์เดินจนหญ้าบาง (ตามแนวกลิ่นจริงช่วงสวนหินมอส) · worn = ห่างจากกลางทางกี่เมตร
export const WORN = [[6, -25], [6.8, -26.2], [8.1, -28], [9.9, -30], [11.4, -32], [12.3, -33.4], [12.7, -35], [13, -37], [13, -39], [13.4, -41], [14.4, -43], [15.8, -45], [16.9, -47], [17.6, -49], [18, -51], [18, -53], [17.5, -55.4]];
export const WAKE = [[3.1, 6], [3.2, 3.3], [3.4, -.4], [3.7, -2.6], [4.1, -5], [4.5, -7.7], [4.6, -11], [4.7, -13.8], [5.6, -16], [6, -17.2]]; // จากริมน้ำที่ตื่นถึงปากขอนกลวง
// ต่อจากที่นอนแม่: ทางหลบฝน → สระ · รอยเท้า → ลานหญ้า · ลานหญ้า → โพรง · โพรง → เนินสุดท้าย · ออกเดินทางหลังกลับบ้าน
// บทที่ 2 หลังทางแยก: ทางอ้อมป่าตะวันตก · เลียบขอบหุบไปขอนไม้ · ฝั่งตะวันตกจากขอนไม้ถึงสะพานและหลังม่านน้ำ (กล้องหันตามแนวนี้ด้วย)
export const DETOUR = [[3.4, -299.4], [0, -302.2], [-3, -302.3], [-6.4, -301.6], [-9, -298.6], [-12, -295.4], [-14, -295.2], [-17, -296.3], [-22, -297], [-28, -298], [-34, -300], [-40, -300], [-46, -300.4], [-50, -301.5], [-53, -301.3], [-58, -301], [-64, -302], [-70, -302.3], [-76, -305.3], [-82, -308.8], [-88, -309.8], [-93, -313], [-94.6, -316.4], [-94, -322], [-94.8, -328], [-94.8, -334], [-96, -340], [-96, -346], [-95, -352], [-92, -356], [-86, -362], [-81, -367.8], [-77.8, -369.8], [-74, -370.8], [-69, -372.4], [-66.4, -375.4], [-63, -376], [-58, -377.2], [-54.4, -378.2], [-52, -378.1], [-46, -380.9], [-40, -383.4], [-34, -385.8], [-29, -392], [-23, -397.2], [-20, -398.6], [-17, -401], [-11, -405.3], [-8.9, -407]];
export const EASTRIM = [[3.4, -299.4], [4.8, -301.6], [5, -305], [5.2, -308.6], [6.6, -311], [7, -314.4], [8.2, -319], [9, -323], [9.6, -328.6], [10, -333], [9.4, -338], [8.9, -342], [7.9, -345], [6.9, -346.6]], WESTRIM = [[-12.1, -347.6], [-11.2, -349.4], [-11, -351.6], [-10.8, -354], [-10, -359], [-9.3, -362], [-10, -368], [-11.6, -373], [-12, -379], [-12, -385], [-11.9, -391], [-11, -396], [-11, -401], [-10, -405], [-8.9, -407]], CAVEWAY = [[-8.9, -407], [-10.3, -410], [-12, -414], [-12.9, -418], [-14.1, -422]];
export const SHARED = [[4.8, -184.4], [3.9, -187.6], [3.6, -190.6], [6, -194.2], [7.8, -197.4], [8, -202], [8, -209], [7.7, -215], [7.2, -219.5], [6.9, -222.4], [6.6, -223.8], [5.9, -225.6], [6.8, -228], [8.9, -231], [9.4, -233.2], [11.4, -236.5], [13.4, -239.6], [14.4, -243.6], [13.6, -247.2], [11.4, -248.7], [9.3, -250], [8.6, -252.5], [7.8, -255.2], [6, -258], [5.2, -262], [7.4, -267], [11, -271], [13.4, -276], [12.6, -281], [9.6, -285.5], [6.4, -290], [4.6, -295], [3.4, -299.4]]; // จากลำธารถึงทางแยก
export const PATHS = [WAKE, WORN, [[21.6, -64.6], [21, -66.2], [19, -67.9], [18, -69.3], [17.7, -71.9], [16.5, -74.2], [16.1, -77.2], [15.9, -79.4], [14.8, -82], [13.9, -85.2], [12.7, -86.7], [10.9, -87.9], [7.8, -89.6], [5.6, -91]], [[6.2, -104.2], [7.2, -105.1], [8.6, -105.6], [11, -106], [13.8, -105.4], [15.8, -104.1]], [[24.6, -101.1], [27, -102], [28.4, -102.9], [29.8, -104.6]], [[30.4, -107.2], [30.7, -109.6], [29.3, -111.3], [27.2, -113.9], [25.3, -116.2], [24, -118.3], [22, -121], [21, -124], [19.4, -127], [17.9, -130], [15, -132.3], [12.3, -135], [10.7, -138], [8.3, -141], [6.6, -143.2], [4.6, -144.7]], [[2.6, -182.6], [4.8, -184.4], [9.5, -187.6], [16, -189.4], [22, -193], [27, -198.5], [32, -205], [36, -210.4]], SHARED, SPUR, DETOUR, EASTRIM, WESTRIM, CAVEWAY].map(T => ({ T, x0: Math.min(...T.map(q => q[0])) - 4, x1: Math.max(...T.map(q => q[0])) + 4, z0: Math.max(...T.map(q => q[1])) + 2, z1: Math.min(...T.map(q => q[1])) - 2 }));
export function worn(x, z) { if (z > 161 && x > 21 && x < 39 && z < 183) { let b = 9; for (const [ax, az, bx, bz, r] of BARE) { const X = bx - ax, Z = bz - az, t = Math.min(1, Math.max(0, ((x - ax) * X + (z - az) * Z) / (X * X + Z * Z))); b = Math.min(b, Math.max(0, Math.hypot(ax + X * t - x, az + Z * t - z) - r) * 1.5); } if (b < 1.5) return b; } if (z > 164 && z < 172) { /* ร่องดินที่ขอนกลวงเคยวางในทุ่งบ้าน */ const [ax, , az] = HOLLOW.a, bx = HOLLOW.b[0]; return Math.hypot(Math.max(0, x - ax - .2, bx - x), z - az) * .72; } if (z > 174) { const d = Math.hypot(x - HOME.x + 1, z - HOME.z + 1); return d < 5 ? Math.abs(d - 1.15) * .8 : 9; } /* วงที่ลูกจิ้งจอกวิ่งไล่จับจนหญ้าสึก */ if (z > 8 || z < -424 || x < (z < -290 ? -100 : -3) || x > 40 || z < -17.4 && z > -24.4) return 9; let b = 9; if (z < -237 && z > -246 && x > 16) { const d = Math.hypot(x - RING[0], z - RING[1]); if (d < 4) b = Math.max(0, d - 1.55) * .8 + (d < .45 ? .5 : 0); } /* ดินที่ตัวล่าวนจนเละ */ for (const Q of PATHS) { if (x < Q.x0 || x > Q.x1 || z > Q.z0 || z < Q.z1) continue; const T = Q.T; for (let i = 1; i < T.length; i++) { const [ax, az] = T[i - 1], [bx, bz] = T[i]; if (Math.abs(z - az) > 6) continue; const dx = bx - ax, dz = bz - az, t = Math.min(1, Math.max(0, ((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz))); b = Math.min(b, Math.hypot(ax + dx * t - x, az + dz * t - z)); } } return b; }
const ridge = (x, z, d) => { if (d < 1) return 0; const e = lane(x, z) + (noise(x * .35, z * .35) - .5) * 1.1; return e < 0 || e > 40 ? 0 : fst(0, 2.3, e) * fst(40, 18, e) * fst(1, 3, d) * fst(-290, -280, z) * (2.7 + 1.5 * noise(x * .13 + 8, z * .13)); };
// ร่องใต้ขอนกลวง: ดินไม่โผล่เข้าไปในขอน
const dent = (x, z, h) => { if (z > -16.6 || z < -25.4 || x < 4.6 || x > 7.4) return h; const f = JAM.y0 + (JAM.y1 - JAM.y0) * (JAM.z0 - z) / (JAM.z0 - JAM.z1) - .24; return h > f ? mix(h, f, fst(1.35, .75, Math.abs(x - JAM.x)) * fst(-16.6, -17.2, z) * fst(-25.4, -24.8, z)) : h; };
// เลยยอดเนินสุดท้าย พื้นลาดลง เห็นฟ้าเปิดรออยู่
const RY = [.45, 1.1, 2.9, 4.4, 5.5, 6.7, 7.6]; // เนินไต่ขึ้นเรียบ ๆ ไม่มีโหนกบังทาง
const smooth = (x, z, h) => { if (z > -182 || z < -216 || x < 5 || x > 41) return h; let b = 9, y = h; for (let i = 1; i < RISE.length; i++) { const [ax, az] = RISE[i - 1], [bx, bz] = RISE[i], dx = bx - ax, dz = bz - az, t = Math.min(1, Math.max(0, ((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz))), d = Math.hypot(ax + dx * t - x, az + dz * t - z); if (d < b) { b = d; y = mix(RY[i - 1], RY[i], t); } } return b < 3 ? mix(h, y + (h - y) * .22, fst(3, 1.1, b) * fst(5, 8, x)) : h; };
const drop = (x, z, h) => { h = smooth(x, z, h); if (z > -206 || z < -253 || x < 25 || x > 80) return h; const a = x - CREST[0], b = z - CREST[1], f = a * .64 - b * .77, k = f < 3 ? 0 : fst(3, 8, f) * fst(42, 28, f) * fst(11, 5, Math.abs(a * .77 + b * .64)); return k ? mix(h, Math.min(h, 7.5 - (f - 3) * .22), k) : h; };
export function height(x, z) { if (z < -600) return caveFloor(x, z); /* ถ้ำบทที่ 3 อยู่แยกไกลจากป่า */
  const d = bank(x, z); if (z > 130) return home(x, z, d); if (z > -290) { const w = worn(x, z); return drop(x, z, dent(x, z, valley(x, z, d) + ridge(x, z, d) - (w < .8 ? .035 * fst(.8, .1, w) : 0))); }
  const west = x < streamX(z), g = deep(z), v = valley(x, z, d), q = gorge(x, z, wide(x, z), west, d); let h;
  if (west && d > 0) { const nt = Math.exp(-(((x - FALLS.ramp) / 7) ** 2)), zc = FALLS.terrace + (fbm(x * .09, 7) - .5) * 9 * fst(12, 30, d); h = mix(v, q, fst(-10 * nt, 2.1 + 14 * nt, zc - z)); } else h = mix(v, q, g);
  if (z < RUN.foot && z > -430) { const t = fst(3.3, 1.35, Math.abs(x - runX(z)) + (noise(x * .7 + 4, z * .7) - .5) * 1.2), y = mix(.3, 5.5, Math.min(1, (RUN.foot - z) / (RUN.foot - RUN.top))) + (fbm(x * 1.1, z * 1.1) - .5) * .55; if (t > 0 && y > h) h = mix(h, y, t); }
  if (z < FALLS.z + 24) { const dx = x - fallsX(), cz = cliffZ(x), sh = shelf(dx); if (sh > 0) h = mix(h, 5.5, sh * fst(cz + 1.7, cz + .7, z));
    const t = fst(0, 2, wallZ(x) - z); if (t > 0) { const lip = 1.6 * (1 - fst(1.1, 2.6, Math.abs(dx))); h = mix(h, Math.max(h + 9, FALLS.top + (fbm(x * .28, z * .28) - .5) * 3 - lip), t); } }
  return h;
}
export const steep = (x, z) => Math.hypot(height(x + .4, z) - height(x - .4, z), height(x, z + .4) - height(x, z - .4)) / .8;
// ของที่เดินบนได้เหนือพื้น (ขอนไม้ สะพาน): เส้นจาก a ไป b กว้างข้างละ w
export const DECKS = [];
export function floorAt(x, z, y = 1e9) { let g = height(x, z); for (const o of DECKS) { const [ax, ay, az] = o.a, dx = o.b[0] - ax, dz = o.b[2] - az; let t = ((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz); if (t < 0 || t > 1 || Math.hypot(ax + dx * t - x, az + dz * t - z) > o.w) continue; const Y = ay + (o.b[1] - ay) * t; if (Y > g && Y < y + .5) g = Y; } return g; }
export const deckAt = (x, z, y) => DECKS.find(o => { const [ax, ay, az] = o.a, dx = o.b[0] - ax, dz = o.b[2] - az, t = ((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz); return t > 0 && t < 1 && Math.hypot(ax + dx * t - x, az + dz * t - z) < o.w && Math.abs(ay + (o.b[1] - ay) * t - y) < .3; });
// ขอบหุบแต่ละฝั่งที่ตำแหน่ง z (sd 1 = ตะวันออก)
export const rimX = (sd, z) => { let x = streamX(z) + sd * 2.5; for (let i = 0; i < 160 && !(height(x, z) > 4 && steep(x, z) < .7); i++) x += sd * .1; return x; };
// กลุ่มของแข็งแบบตาราง ค้นเร็วแม้โลกกว้าง
export function makeSolids() { const C = 6, m = new Map(), all = []; const key = (x, z) => Math.floor(x / C) + ',' + Math.floor(z / C);
  return { all, push(...os) { for (const o of os) { all.push(o); const k = key(o[0], o[1]); m.has(k) ? m.get(k).push(o) : m.set(k, [o]); } },
    drop(f) { for (const L of [all, ...m.values()]) for (let i = L.length; i--;) if (f(L[i])) L.splice(i, 1); },
    near(x, z, f) { const i = Math.floor(x / C), j = Math.floor(z / C); for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) { const l = m.get((i + a) + ',' + (j + b)); if (l) for (const o of l) if (f(o)) return true; } return false; } }; }

// ผิวดินที่มองเห็นจริง (ตาข่ายสามเหลี่ยม) ต่างจาก height() ได้หลายซม. ใช้วางเท้าเรด · main.js ใส่ให้
export const seen = { at: null };
// ทางที่มีตัวเดินผ่านในทุ่ง: พืชเล็กไม่ขึ้นตรงนี้ (ช่องละ .25 ม.)
export const trod = new Set(), trodKey = (x, z) => Math.floor(x * 4) * 100003 + Math.floor(z * 4);
