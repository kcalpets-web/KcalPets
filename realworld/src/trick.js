// บทที่ 2 ลานรอยหลอก (ก่อนถึงทางแยก): ตัวล่าตามรอยแม่มาถึงตรงนี้แล้วหลงไปวนอยู่ข้างทาง · แม่กระโจนข้ามหินให้กลิ่นขาด
// เห็น (รอยเท้าใหญ่เลี้ยวออกไป รอยแม่หายที่ตีนหิน) → ดมแยกกลิ่น ทอง = แม่ แดง = ตัวล่า → กระโจนขึ้นหิน เจอรอยเล็บแม่ · ไปผิดทางได้ เจอวงรอยเท้าใหญ่แล้วหันกลับ
import * as THREE from 'three';
import { height, RUSE, RING, SPUR, rng } from './world.js';
import { rockTop, rockAt } from './bump.js';
import { pawSet } from './paws.js';
import { claw } from './claw.js';
const ss = (a, b, v) => { v = Math.min(1, Math.max(0, (v - a) / (b - a))); return v * v * (3 - 2 * v); }, hyp = Math.hypot, CX = 14.5, CZ = -242.6;
export const KNEE = [RUSE[0], RUSE[1], 0]; // จุดยืนบนหิน [x, z, สูง] ปรับด้วย flat() ตอนโหลด
export function dressTrick({ group, signs, near2, flat, put, tuft, cum }) { const q = rng(727), W = pawSet(q, height), [x0, z0] = RING; Object.assign(KNEE, flat(RUSE[0], RUSE[1], .35, .2));
  for (const [r0, dir, a0] of [[1.15, 1, 0], [1.65, -1, 2], [.7, 1, 4]]) for (let a = 0; a < 6; a += .40 / r0) { const n = Math.round(a * r0 / .40), r = r0 + Math.sin(a * 2 + a0) * .16 + (n % 2 ? .06 : -.06), A = a + a0; W.foot(x0 + Math.cos(A) * r, z0 + Math.sin(A) * r, -Math.sin(A) * dir, Math.cos(A) * dir, .098); } // วนหาจนดินเป็นรอย
  const m = W.mesh(), M = pawSet(q, height); for (let i = 0; i < 6; i++) { const u = i / 5, x = 14.4 + (KNEE[0] - 14.4) * u, z = -243.6 + (RUSE[1] + 1.15 + 243.6) * u; M.foot(x + (i % 2 ? .035 : -.035), z, 0, -1, .06); } const mm = M.mesh(); // รอยแม่ตรงไปที่หินแล้วหายไป
  const mud = [signs.bare({ c: RING, d: [1, 0] }, -1.9, 1.9, -1.7, 1.7)]; group.add(m, mm, ...mud); signs.fits.push(m, mm, ...mud); const t = SPUR.map(v => [...v]); cum(t); signs.lay(24, t, { big: 1 });
  const [kx, kz] = KNEE, c = claw((u, v) => { const x = kx + .04 + (u - .5) * .3, z = kz - .34 - (v - .5) * .32; return [x, rockTop(x, z) + .012, z]; }, { kind: 'stone', seed: 21 }); group.add(c); near2.push(c); put(tuft(90, .1, .05), [kx + .16, kz + .12], KNEE[2] - height(kx + .16, kz + .12) + .01); }
export function makeTrick({ me, walk, dir, hooks, solid }) {
  const p = walk.p; let k = '', t = 0, S = null, low = false, nose = false;
  const api = { get on() { return !!k; }, get kind() { return k; }, get quiet() { return !!k; }, get low() { return low; }, get nose() { return nose; } }, g = (x, z, h) => height(x, z) + h, once = (a, dt) => t >= a && t - dt < a;
  const go = n => { k = n; t = 0; walk.lock = true; p.vx = p.vz = 0; hooks.acts(); }, end = yaw => { k = ''; low = nose = false; walk.lock = false; dir.end(yaw ?? p.face); hooks.save(); hooks.acts(); };
  api.stop = () => { if (k) { k = ''; walk.lock = false; dir.end(p.face); } low = nose = false; }; api.reset = () => { api.stop(); S = null; };
  const turn = (a, dt, r = 3) => { const d = a - p.face; p.face = p.yaw = p.face + Math.atan2(Math.sin(d), Math.cos(d)) * (1 - Math.exp(-dt * r)); }, to = (x, z) => Math.atan2(p.x - x, p.z - z);
  const top = () => hyp(p.x - KNEE[0], p.z - KNEE[1]) < .75 && p.y > KNEE[2] - .28;
  // หินขวางทั้งร่องทาง: ผ่านได้เฉพาะข้ามก้อนกลาง
  api.gate = (x, z) => { if (hyp(p.x - RUSE[0], p.z - RUSE[1]) > 9 || Math.abs(x - KNEE[0]) < .95 && (walk.hop || p.y > KNEE[2] - .3)) return z; const f = RUSE[1] + .5, b = RUSE[1] - .5; return p.z >= f && z < f ? f : p.z <= b && z > b ? b : z; };
  // ซอกข้างหิน (ตกลงไปแล้วเดินออกไม่ได้): กระโจนกลับขึ้นหินได้เสมอ ไม่ว่าหันไปทางไหน
  const pit = () => Math.abs(p.z - RUSE[1]) < 1.25 && Math.abs(p.x - KNEE[0]) < 2 && p.y < KNEE[2] - .3 && p.z < RUSE[1] + .5;
  api.aim = () => { if (S?.step !== 8 || top()) return null; const [x, z, y] = KNEE, dx = x - p.x, dz = z - p.z, l = hyp(dx, dz) || 1, f = p.face ?? p.yaw; if (l > 2 || y - p.y > .95 || y - p.y < .12 || !pit() && (-Math.sin(f) * dx - Math.cos(f) * dz) / l < .1) return null; return { X: dx / l, Z: dz / l, e: l, y1: y, o: rockAt(x, z) }; };
  function two(dt) { const a = to(16.4, -245.4), q = ss(0, 3.6, t); turn(t < 1.8 ? to(RING[0], RING[1]) : to(KNEE[0], KNEE[1]), dt, 2.4); if (once(.3, dt)) me.idle.play('wind'); const w = a + .1; dir.shot('k_two', dir.clear(dir.ground(p.x + Math.sin(w) * (1.9 + q * .5), p.z + Math.cos(w) * (1.9 + q * .5), .85 + q * .35), [p.x, 0, p.z]), [16, g(16, -245, .1), -245], dt, { k: 2.4, zoom: .92 }); if (t > 3.6) { S.two = 1; end(to(KNEE[0], KNEE[1])); hooks.cue('Q'); } }
  function ring(dt) { const [x, z] = RING, a = to(KNEE[0], KNEE[1]); if (once(.1, dt)) walk.sfx({ f: 58, mid: 74, to: 46, d: 3.4, v: .15, type: 'sawtooth' }); low = t > 1.6 && t < 4.4; nose = t < 1.4; if (t > .8) hooks.calm();
    if (t < 3) { const q = ss(0, 3, t), b = to(x, z); dir.shot('k_ring', dir.ground(p.x + Math.sin(b) * (1.7 + q * .5), p.z + Math.cos(b) * (1.7 + q * .5), 1.8 + q * .7), [(x + p.x) / 2, g(x, z, 0), (z + p.z) / 2], dt, { k: 2.4, zoom: .95 }); } else { turn(a, dt, 2.6); const q = ss(3, 5.2, t); dir.shot('k_back', dir.clear(dir.ground(p.x + Math.sin(a) * (1.7 + q * .3), p.z + Math.cos(a) * (1.7 + q * .3), .75), [p.x, 0, p.z]), [p.x - Math.sin(a) * 2, g(p.x, p.z, .3), p.z - Math.cos(a) * 2], dt, { k: 2.6, zoom: 1 }); }
    if (t > 5.2) { S.ring = 1; end(a); } }
  function found(dt) { const n = [13.2, -249], a = to(n[0], n[1]), q = ss(0, 4, t); nose = t > .3 && t < 2; hooks.calm(); turn(t < 2.2 ? to(KNEE[0] + .04, KNEE[1] - .5) : a, dt, 2.4); if (t < 1) { const e = Math.min(1, dt * 5); p.x += (KNEE[0] - .1 - p.x) * e; p.z += (KNEE[1] + .16 - p.z) * e; } if (once(2.3, dt)) { me.idle.play('wind'); walk.sfx({ f: 760, mid: 1350, to: 880, d: .2, v: .05, type: 'triangle' }); }
    if (t < 2.2) dir.shot('k_claw', [KNEE[0] + .62, KNEE[2] + .95, KNEE[1] + .12], [KNEE[0] + .02, KNEE[2] + .02, KNEE[1] - .2], dt, { k: 2.6, zoom: 1.1 }); else { const w = a + .25; dir.shot('k_way', [p.x + Math.sin(w) * (1.5 + q * .5), KNEE[2] + .7 + q * .2, p.z + Math.cos(w) * (1.5 + q * .5)], [p.x - Math.sin(a) * 1.5, KNEE[2] + .1, p.z - Math.cos(a) * 1.5], dt, { k: 2.4, zoom: .95 }); }
    if (t > 4.2) { S.over = 1; end(a); } }
  api.tick = (dt, s) => { S = s; t += dt; if (s.step !== 8) { if (k) api.stop(); return false; } if (!k && !walk.hop && top()) p.x = Math.min(KNEE[0] + .4, Math.max(KNEE[0] - .4, p.x)); /* ไม่ไหลตกข้างหิน ลงได้แค่หน้ากับหลัง */ if (k) ({ two, ring, found })[k](dt); else if (!walk.hop && !walk.fall) { if (!s.over && top()) go('found'); else if (!s.two && !s.over && hyp(p.x - CX, p.z - CZ) < 2.6 && p.z > RUSE[1]) go('two'); else if (!s.ring && hyp(p.x - RING[0], p.z - RING[1]) < 2) go('ring'); } return !!k; };
  return api; }
