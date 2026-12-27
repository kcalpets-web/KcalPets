// ฉากเล่นในบทที่ 1 (ผู้ออกแบบยืนยันผัง docs/CH1-PLAN.md): เห็น → ลงมือ → ได้อะไรกลับมา · ไม่มีข้อความ ปุ่มโผล่ตามฉาก
// ช่วงที่ 1: ขอนกลวง (มุด) · ทางแยกกลิ่น (ดม) · บันไดหิน (กระโจน) · ฝนกลับมา (วิ่งหลบทีละชะง่อน)
import * as THREE from 'three';
import { height, JAM, STAIR, SHELTER, DECKS } from './world.js';
import { makeDirector } from './director.js';
import { makeHollow } from './hollow.js';
import { rockTop, rockAt } from './bump.js';
const cl = (v, a, b) => Math.min(b, Math.max(a, v)), ss = (a, b, v) => { v = cl((v - a) / (b - a), 0, 1); return v * v * (3 - 2 * v); }, hyp = Math.hypot;
export const FORK = [12.4, -33]; // กลางทางแยกกลิ่น
const H = JAM, IN = H.z0 + .55, OUT = H.z1 - .55, TOP = STAIR.length - 1, EVERY = 8.5, WARN = 2.4;
export const TOPS = STAIR.map(([x, z]) => [x, z]); // จุดยืนบนหินแต่ละก้อน (ปรับด้วย flat() ตอนโหลด)
// จุดที่ราบสุดใกล้กลางก้อน: [x, z, สูง]
function flat(x, z, R, pad) { const top = (a, b) => rockTop(a, b); let best = [x, z, top(x, z)], B = 1e9; for (let i = 0; i < 90; i++) { const a = i * 2.4, d = R * Math.sqrt(i / 90), X = x + Math.cos(a) * d, Z = z + Math.sin(a) * d, y = top(X, Z); let c = d * .25; for (let k = 0; k < 8; k++) { const q = k * .785, h = top(X + Math.cos(q) * pad, Z + Math.sin(q) * pad); c += Math.min(2, Math.abs(h - y)) * (h < y ? 1 : 1.5); } if (c < B) { B = c; best = [X, Z, y]; } } return best; }
export function stairs() { const T = STAIR.map(([x, z], i) => flat(x, z, i === STAIR.length - 1 ? .9 : .3, i === STAIR.length - 1 ? .6 : .16)); T.forEach((q, i) => { TOPS[i] = q; }); return T; }
export function makeScenes({ me, walk, post, solid, camera, sky, group, bark, hooks }) {
  const dir = makeDirector({ me, walk, post, solid, camera }), shot0 = dir.shot, p = walk.p, api = { get on() { return !!k; }, get name() { return dir.name; }, get kind() { return k; }, get quiet() { return k === 'in' || k === 'eyes' || k === 'fear'; }, low: false, nose: false, get safe() { return safe; }, get T() { return T; } };
  let k = '', t = 0, S = null, T = 0, safe = -1, fear = 0, rest = 0, free = 0, V = null, hb = 0, sun = 0;
  dir.shot = (n, pos, at, dt, o) => shot0(n, pos, at, dt, { hold: !o.eye, ...o });
  const log = makeHollow({ a: [H.x, H.y0, H.z0], b: [H.x, H.y1, H.z1], bark, M: 64, flare: 0 }); group.add(log); DECKS.push({ a: [H.x, H.y0, H.z0], b: [H.x, H.y1, H.z1], w: .42, k: 'hollow' });
  const g = (x, z, h) => height(x, z) + h, go = n => { k = n; t = 0; V = null; }, end = yaw => { k = ''; dir.end(yaw ?? p.face); };
  api.stop = () => { walk.rail = null; if (sky.shelter) sky.shelter = false; api.low = api.nose = false; if (k === 'in' || k === 'eyes' || k === 'fear') { walk.lock = false; walk.dash = null; } if (k) end(); safe = -1; fear = 0; };
  api.reset = () => { api.stop(); S = null; T = EVERY; sun = 0; free = 0; };
  // ด่านขอนกลวง: กองหินน้ำหลากปิดทาง ผ่านได้ทางเดียวคือมุด
  api.gate = z => k === 'in' || k === 'eyes' || p.z > 30 || p.z < -40 ? z : p.z > (H.z0 + H.z1) / 2 ? Math.max(z, IN) : Math.min(z, OUT);
  walk.shut = z => S && !api.off ? api.gate(z) : z;
  const mouth = () => !k || k === 'see' ? hyp(p.x - H.x, p.z - IN) < 1.15 && p.z > IN - .1 && S?.step === 1 : false;
  api.label = () => mouth() ? 'มุด' : '';
  api.act = () => { if (!mouth()) return false; go('in'); walk.lock = true; V = [p.x, p.z]; walk.sfx({ noise: 1, f: 900, to: 400, d: .4, v: .05 }); hooks.acts(); return true; };
  // หินก้อนถัดไปที่ควรกระโจนขึ้น: ช่วยเล็งให้ ไม่ต้องหันตรงเป๊ะ
  const step = () => { if (S?.step !== 1 || p.z < -66 || p.z > -53) return -1; let on = -1; for (let i = 0; i <= TOP; i++) if (hyp(p.x - TOPS[i][0], p.z - TOPS[i][1]) < (i === TOP ? 1.4 : .75) && p.y > TOPS[i][2] - .28) on = i; return on; };
  api.aim = () => { if (api.off || S?.step !== 1 || !S.bed0) return null; const i = step() + 1; if (i > TOP) return null; const [x, z, y] = TOPS[i], dx = x - p.x, dz = z - p.z, l = hyp(dx, dz), f = p.face ?? p.yaw; if (l > 2.5 || y - p.y > .8 || y - p.y < .12) return null; if ((-Math.sin(f) * dx - Math.cos(f) * dz) / l < .1) return null; const e = i === TOP ? Math.min(l, Math.max(.7, l - .5)) : l, X = dx / l, Z = dz / l; return { X, Z, e, y1: i === TOP ? rockTop(p.x + X * e, p.z + Z * e) : y, o: rockAt(p.x + X * e, p.z + Z * e) }; };
  const thunder = v => { sky.flash(.5 + v * .6); setTimeout(() => { walk.sfx({ noise: 1, f: 150, mid: 90, to: 45, d: 3.2, v: .28 * v + .06, q: .5, p: Math.random() - .5 }); if (v > .7) walk.sfx({ noise: 1, f: 900, to: 120, d: .5, v: .09, q: .4 }); }, (1.05 - v) * 1200); };
  function hollow(dt) { t += dt;
    if (!k) { if (p.z > IN - .1 && hyp(p.x - H.x, p.z - H.z0) < 5.2 && !S.see) { S.see = 1; go('see'); } else if (p.z > IN - .1 && S.see && hyp(p.x - H.x, p.z - H.z0) < 3) { go('see'); t = 3; } }
    if (k === 'see') { if (hyp(p.x - H.x, p.z - H.z0) > 6.5 || p.z < IN - .3) return end(); // ปากขอนมืด ๆ กลางกองหิน กล้องต่ำหลังน้อง ค่อย ๆ เข้าใกล้
      const q = ss(0, 4, t), d = 2.5 - q * .8, a = Math.atan2(p.x - H.x, p.z - H.z0) * .5, P = dir.clear(dir.ground(p.x + Math.sin(a) * d + .5, p.z + Math.cos(a) * d, .42 + q * .1), [p.x, 0, p.z]); dir.shot('h_see', P, [H.x * .7 + p.x * .3, H.y0 + .42, H.z0], dt, { k: 2.6, zoom: 1.05 }); walk.eye = Math.atan2(p.x - H.x, p.z - IN); return; }
    if (k === 'in') { const q = ss(0, .8, t); p.x = V[0] + (H.x - V[0]) * q; p.z = V[1] + (H.z0 - .35 - V[1]) * q; p.vx = p.vz = 0; p.face = p.yaw = 0; api.low = true; dir.shot('h_in', [H.x + .75, g(H.x, H.z0 + 1.5, .5), H.z0 + 1.6], [H.x, H.y0 + .3, H.z0 - .2], dt, {}); if (t > .95) { go('eyes'); walk.lock = false; hb = 0; hooks.acts(); } return; }
    if (k === 'eyes') { const u = cl((H.z0 - p.z) / (H.z0 - H.z1), 0, 1); walk.rail = { x: cl((H.x - p.x) * 3, -.5, .5), z: -1 }; walk.speed = .42; p.x += (H.x - p.x) * Math.min(1, dt * 6); p.face = p.yaw = 0; sky.shelter = true;
      if ((hb -= dt) < 0) { hb = 1.7 - u * .5; walk.sfx({ f: 62, to: 40, d: .16, v: .10 * (1 - u * .6), type: 'triangle' }); setTimeout(() => k === 'eyes' && walk.sfx({ f: 56, to: 38, d: .14, v: .07 * (1 - u * .6), type: 'triangle' }), 230); if (Math.random() < .5) walk.sfx({ f: 1900, to: 900, d: .06, v: .012, type: 'triangle', p: Math.random() - .5 }); } // ใจเต้น หยดน้ำในขอน
      const y = H.y0 + (H.y1 - H.y0) * u, b = Math.sin(p.bob) * .018; dir.shot('h_eye', [p.x, y + .30 + b, p.z + .05], [p.x + Math.sin(p.bob * .5) * .06, y + .31 - .12 * Math.sin(u * 3), p.z - 3], dt, { k: 14, eye: true, zoom: .9 }); walk.eye = 0; if (p.z < H.z1 - .15) { p.z = OUT - .1; p.y = height(p.x, p.z); walk.rail = null; walk.speed = 1; sky.shelter = false; api.low = false; S.out = 1; go('out'); hooks.acts(); } return; }
    if (k === 'out') { const q = ss(0, 6, t); if (t > 7 || p.z < H.z1 - 11) return end(); dir.shot('h_out', [H.x - 1.0 + q * .4, H.y1 + 1.35 + q * 1.3, H.z1 + .35 + q * .5], [p.x * .45 + 8.6 * .55, height(p.x, p.z) + .35 + q * .9, p.z * .5 + (H.z1 - 9) * .5], dt, { k: 2, zoom: .85 }); walk.eye = Math.atan2(-(8 - H.x), 5); } } // ออกมาเจอป่าใหญ่ เครนขึ้นเหนือขอน
  // ทางแยก: กลิ่นแม่กับกลิ่นสัตว์อื่นแยกกันตรงนี้ กล้องนิ่งเห็นทั้งสองทาง
  function fork(dt) { const d = hyp(p.x - FORK[0], p.z - FORK[1]); if (!k) { if (!S.fork && d < 3.4) { S.fork = 1; go('fork'); hooks.cue('Q'); } else return; } t += dt; if (t > 9 || d > 5 || t > 3 && me.nose && t > 5) return end(); const q = ss(0, 6, t); dir.shot('k_fork', dir.ground(10.1 + q * .3 + (p.x - 10.4) * .4, -29.9 - q * .3 + (p.z + 30.4) * .4, .9 + q * .6), [p.x * .5 + 7.1, height(14, -36) + .1, p.z * .5 - 18], dt, { k: 2, zoom: .85 }); walk.eye = -Math.atan2(1.2, 4); }
  // บันไดหิน: เห็นยอดก่อน แล้วกล้องไต่ตามขึ้นไป
  function climb(dt) { const top = TOPS[TOP], i = step(), d0 = hyp(p.x - TOPS[0][0], p.z - TOPS[0][1]), near = i >= 0 || d0 < 3.4 || p.y > TOPS[0][2] - .3 && TOPS.some(q => hyp(p.x - q[0], p.z - q[1]) < 2.4); if (!S.bed0 && d0 < 4.3) { S.bed0 = 1; go('look'); }
    if (k === 'look') { t += dt; const q = ss(0, 4, t); if (t > 4.6) return end(near ? undefined : p.face); const a = Math.atan2(p.x - top[0], p.z - top[1]); dir.shot('c_look', dir.clear(dir.ground(p.x + Math.sin(a) * 1.7 - .4, p.z + Math.cos(a) * 1.7, .8), [p.x, 0, p.z]), [top[0] * .5 + p.x * .5, top[2] * .5 + p.y * .5 + q * .2, top[1] * .5 + p.z * .5], dt, { k: 2, zoom: .9 }); walk.eye = a; return; }
    if (!k) { if (S.bed0 && near && free <= 0) { go('up'); walk.tug = 0; } else return; }
    if (k !== 'up') return; t += dt; if (!near && d0 > 4.6) return end(); if (walk.tug > (walk.mouse ? 500 : 45)) { free = 7; walk.tug = 0; return end(); }
    V ||= { i: -1 }; if (i >= 0 || !walk.hop && !walk.lift) V.i = i; const n = TOPS[Math.min(TOP, V.i + 1)], dx = n[0] - p.x, dz = n[1] - p.z, l = hyp(dx, dz) || 1; V.a ??= Math.atan2(-dx, -dz); let w = Math.atan2(-dx, -dz) - V.a; w = Math.atan2(Math.sin(w), Math.cos(w)); if (l > .9 && V.i < TOP) V.a += w * (1 - Math.exp(-dt * 2.2)); const s = Math.sin(V.a), c = Math.cos(V.a), y = p.y + walk.lift, up = (V.i + 1) / (TOP + 1);
    dir.shot('c_up', [p.x + s * (2.0 + up * .5) + c * .7, Math.max(y + .55 + up * .35, g(p.x + s * 2.2 + c * .7, p.z + c * 2.2 - s * .7, .25)), p.z + c * (2.0 + up * .5) - s * .7], [p.x - s * .9, y + .32, p.z - c * .9], dt, { k: 3.2, zoom: .95 }); walk.eye = V.a; }
  // ฝนกลับมา: ฟ้าร้องเป็นจังหวะ อยู่ใต้ชะง่อน = ปลอดภัย อยู่กลางแจ้ง = ตกใจหมอบ · หลบครบสามที่ ฟ้าเปิด
  function rain(dt) { if (S.brave || p.z < -92 || !S.fell && p.z > -63.5) { if (!S.brave && p.z < -92) clearUp(); if (k) api.stop(); return; } if (!S.fell) { S.fell = 1; T = 5; sky.set('noon', 1, false, 3); }
    let s = -1; SHELTER.forEach(([x, z], i) => { if (hyp(p.x - x, p.z - z) < 1.15) s = i; }); if (s !== safe) { safe = s; if (s >= 0) { S.dry = (S.dry || 0) | 1 << s; rest = 0; } hooks.acts(); } rest += dt;
    const T0 = T; T -= dt; if (T0 > WARN && T <= WARN) { sky.flash(.16); walk.sfx({ noise: 1, f: 90, mid: 130, to: 60, d: 2.4, v: .10, q: .5 }); } // เตือนก่อน: ฟ้าครางเบา ๆ
    if (T <= 0) { T = EVERY; thunder(.92); dir.shake = .04; if (safe < 0 && fear <= 0) { fear = 1.9; walk.lock = true; walk.sfx({ f: 820, mid: 1200, to: 620, d: .22, v: .05, type: 'triangle' }); } else if (safe >= 0) S.calm = (S.calm || 0) + 1; }
    if (fear > 0) { fear -= dt; api.low = true; if (k !== 'fear') go('fear'); t += dt; const f = p.face ?? p.yaw, a = f + .5; dir.shot('r_fear', dir.ground(p.x - Math.sin(a) * 1.0, p.z - Math.cos(a) * 1.0, .3), [p.x - Math.sin(f) * .12, height(p.x, p.z) + .26, p.z - Math.cos(f) * .12], dt, { zoom: 1.2 }); if (fear <= 0) { api.low = false; walk.lock = false; end(p.face); } return; }
    if (safe >= 0) { if (k !== 'safe') { go('safe'); V = SHELTER[safe]; } t += dt; const s = Math.sin(V[2]), c = Math.cos(V[2]); api.low = rest > 1 && T > EVERY - 2.2; // กล้องอยู่กลางฝน มองเข้าไปเห็นน้องหลบอยู่ใต้หิน · ฟ้าเปิด = ถอยออกให้เห็นแดดลงรอบตัว
      if (S.dry === 7 && !sun && S.calm && rest > 2.5) { sun = 1; clearUp(); } if (sun) sun += dt; const q = ss(1, 6, sun); const sd = V[1] < -80 ? -1 : 1, P = (f, r, h) => { const x = V[0] + s * f + c * r * sd, z = V[1] + c * f - s * r * sd; return [x, g(x, z, h), z]; }; if (sun > 1) dir.shot('r_sun', dir.clear(P(3.0 + q * 1.5, -1.0, .5 + q * .8), [p.x, 0, p.z]), [p.x, p.y + .4 + q * .35, p.z], dt, { k: 2.5, zoom: .95 }); else dir.shot('r_safe', dir.clear(P(2.7 - Math.min(.7, t * .08), 1.0, .42), [p.x, 0, p.z]), [p.x - s * .2, p.y + .42, p.z - c * .2], dt, { k: 3 }); walk.eye = Math.atan2(-s, -c); if (sun > 7) { S.brave = 1; api.stop(); hooks.save(); } return; }
    if (k === 'safe') { end(p.face); if (sun) { S.brave = 1; hooks.save(); } } }
  const clearUp = () => { sky.set('noon', 0, false, 7); S.brave = p.z < -92 ? 1 : S.brave; walk.sfx({ f: 2600, mid: 3400, to: 2900, d: .3, v: .02, type: 'triangle', p: .4 }); };
  // ok = ไม่มีคัตซีน/อันตราย · คืน true เมื่อฉากถือกล้องอยู่
  api.tick = (dt, s, ok) => { S = s; free -= dt; if (!ok || api.off) { if (k) api.stop(); return false; } if (s.step === 1) { if (p.z > -28 || ['see', 'in', 'eyes', 'out'].includes(k)) hollow(dt); else if (p.z > -45) fork(dt); else climb(dt); } else if (s.step === 2) rain(dt); else if (k) api.stop(); return !!k; };
  api.camera = dir; return api; }
