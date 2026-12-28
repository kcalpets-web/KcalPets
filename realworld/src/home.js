// ฉาก 10-14 บทที่ 1 (ผัง docs/CH1-PLAN.md ช่วงที่ 3): ลุยลำธาร · เนินสุดท้าย (วิ่งสุดแรง) · ทุ่งบ้านที่เงียบ (ดม 3 จุด) · ที่นอนว่าง · รอยเล็บแม่
// scenes.js เรียกใช้ · กล้องอยู่หลังน้องตลอดตอนบังคับ ล็อกเฉพาะตอนได้กลิ่นบ้านกับตอนดม (walk.lock)
import * as THREE from 'three';
import { height, HOME, HOLLOW, CREST, RISE } from './world.js';
import { pawSet } from './paws.js';
const ss = (a, b, v) => { v = Math.min(1, Math.max(0, (v - a) / (b - a))); return v * v * (3 - 2 * v); }, hyp = Math.hypot, R = Math.random;
// จุดที่เคยเล่นกัน เรียงตามทางเดิน (เป็นวงโค้ง ไม่ย้อนทางเดิม): ที่ซุกตัวในหญ้า · ที่ที่ขอนกลวงเคยอยู่ (น้ำพัดไปแล้ว) · ลานไล่จับ (รอยเท้าเล็ก ๆ วนเป็นวง)
export const PLAY = [[14.5, 191], [HOLLOW.a[0] + .9, HOLLOW.a[2] + .9], [HOME.x - 1, HOME.z - 1]];
const END = [.64, -.77]; // ทิศที่ข้ามยอดเนินออกไป
// วาดของในทุ่ง: รอยเท้าเล็กวนเป็นวง · ร่องดินที่ขอนเคยวาง · ที่ซุกตัว
export function dress({ group, signs, rng, tuft, nest, put }) {
  const q = rng(515), W = pawSet(q, height), [bx, bz] = PLAY[2], ring = []; for (const [r0, s, dir] of [[1.15, .036, 1], [1.5, .036, -1], [.8, .032, 1]]) for (let a = q(); a < 6.1; a += .15 / r0) { const r = r0 + Math.sin(a * 3) * .14 + (Math.round(a * 20) % 2 ? .02 : -.02), x = bx + Math.cos(a) * r, z = bz + Math.sin(a) * r; W.foot(x, z, -Math.sin(a) * dir, Math.cos(a) * dir, s); } ring.push(W.mesh());
  const [cx, cz] = [HOLLOW.a[0] - .4, HOLLOW.a[2]], T = { c: [cx, cz], d: [-1, 0] }; const mud = [signs.bare(T, -1.2, 4.6, -.42, .42), signs.bare({ c: [bx, bz], d: [1, 0] }, -1.5, 1.5, -1.35, 1.35)];
  signs.clear(T, -1.4, 4.8, .8); signs.clear({ c: [bx, bz], d: [1, 0] }, -1.9, 1.9, 1.85); signs.clear({ c: PLAY[0], d: [1, 0] }, -.7, .7, .7); group.add(...ring, ...mud); signs.fits.push(...ring, ...mud);
  put(nest(.5), PLAY[0]); put(tuft(150, .3, .05), PLAY[0], .03); }
// ปลาตัวเล็กในน้ำตื้น ว่ายหนีเมื่อน้องลุยเข้าไป
function shoal(scene) { const m = new THREE.MeshStandardMaterial({ color: 0x39402e, roughness: .5 }), g = new THREE.SphereGeometry(1, 10, 6), L = []; for (const [x, z] of [[-.6, -150], [-.9, -150.6], [3, -153.6], [2.6, -154.2], [2.4, -158.4], [2.9, -158], [-.3, -161.8], [-.6, -166], [2.4, -165.4], [-4, -172.4], [-3.9, -175.4], [-.6, -176], [-.4, -175.2]]) { const o = new THREE.Mesh(g, m); o.scale.set(.012, .016, .055); o.visible = false; scene.add(o); L.push({ o, x, z, hx: x, hz: z, a: R() * 6, v: 0, t: R() * 3 }); }
  return (dt, p, on) => { for (const f of L) { f.o.visible = on; if (!on) continue; const dx = f.x - p.x, dz = f.z - p.z, d = hyp(dx, dz); if (d < 1.5) { f.a = Math.atan2(-dx, -dz) + (R() - .5) * .6; f.v = 1.7; } else if ((f.t -= dt) < 0) { f.t = 1 + R() * 3; f.a = Math.atan2(f.x - f.hx, f.z - f.hz) + (R() - .5) * 1.5; f.v = Math.max(f.v, .25); } f.v *= Math.exp(-dt * 1.4); const x = f.x - Math.sin(f.a) * f.v * dt, z = f.z - Math.cos(f.a) * f.v * dt; if (height(x, z) < -.16) { f.x = x; f.z = z; } else f.a += 2; f.o.position.set(f.x, Math.max(-.12, height(f.x, f.z) + .05), f.z); f.o.rotation.y = f.a + Math.sin(performance.now() * .02 * (.4 + f.v) + f.hx) * .18; } }; }
export function makeHome({ me, walk, sky, dir, hooks, scene, solid }) {
  const p = walk.p, fish = shoal(scene); let k = '', t = 0, S = null, V = null, gust = 3, low = false, nose = false;
  const api = { get on() { return !!k; }, get kind() { return k; }, get quiet() { return !!k; }, get low() { return low; }, get nose() { return nose; }, get full() { return S?.step === 4 && !!S.scent; } };
  const go = n => { k = n; t = 0; walk.lock = true; p.vx = p.vz = 0; hooks.acts(); }, end = yaw => { k = ''; low = nose = false; walk.lock = false; dir.end(yaw ?? p.face); hooks.acts(); }, once = (a, dt) => t >= a && t - dt < a, g = (x, z, h) => height(x, z) + h;
  api.stop = () => { if (k) end(); low = nose = false; fish(0, p, false); }; api.reset = () => { api.stop(); S = null; };
  const turn = (a, dt, r = 3) => { const d = a - p.face; p.face = p.yaw = p.face + Math.atan2(Math.sin(d), Math.cos(d)) * (1 - Math.exp(-dt * r)); };
  // กล้องหลังน้อง เฉียงข้าง ไม่มีของบัง: ลองหลายมุมจากมุมที่อยากได้
  const side = (want, d) => { let b = want, B = 1e9; for (let i = 0; i < 14; i++) { const a = want + (i % 2 ? 1 : -1) * Math.ceil(i / 2) * .22; let c = i * .25; for (let u = .4; u <= d + .3; u += .3) { const x = p.x + Math.sin(a) * u, z = p.z + Math.cos(a) * u; if (solid.near(x, z, o => hyp(o[0] - x, o[1] - z) < o[2] + .2)) c += 4; } if (c < B) { B = c; b = a; } } return b; };
  // ---- ลำธารตอนเช้า: ขึ้นจากน้ำแล้วได้กลิ่นบ้าน เห็นแสงบนเนิน ----
  function stream(dt) { fish(dt, p, p.z < -138 && p.z > -189); sky.glow(Math.round((1 + .8 * ss(136, 147, -p.z)) * 20) / 20); // เช้าขึ้นเรื่อย ๆ น้องไม่จมในเงา
    if (k === 'scent') { const a = Math.atan2(p.x - RISE[2][0], p.z - RISE[2][1]); turn(a, dt); if (once(.7, dt)) me.idle.play('wind'); if (once(2.4, dt)) walk.sfx({ f: 760, mid: 1350, to: 880, d: .2, v: .05, type: 'triangle' }); V ??= side(a + .35, 1.7); const q = ss(0, 4, t); dir.shot('l_scent', dir.ground(p.x + Math.sin(V) * (1.7 + q * .3), p.z + Math.cos(V) * (1.7 + q * .3), .5 + q * .2), [p.x - Math.sin(a) * 1.6, height(p.x, p.z) + .5 + q * .25, p.z - Math.cos(a) * 1.6], dt, { k: 2.4, zoom: 1 }); if (t > 4) { S.scent = 1; end(a); hooks.save(); } return; }
    if (!S.scent && (hyp(p.x - 5.6, p.z + 185) < 1.7 || p.x > 7 && p.z < -182) && !walk.hop) { V = null; go('scent'); } }
  // ---- ทุ่งบ้านที่เงียบ: ดมที่ที่เคยเล่นกัน เรียกแล้วไม่มีใครตอบ ----
  const spot = () => S?.step === 5 && !k ? PLAY.findIndex((q, i) => !((S.play || 0) >> i & 1) && hyp(p.x - q[0], p.z - q[1]) < 1.7) : -1;
  api.label = () => spot() >= 0 ? 'ดมใกล้ ๆ' : ''; api.act = () => { const i = spot(); if (i < 0) return false; const [x, z] = PLAY[i], f = Math.atan2(p.x - x, p.z - z); V = { i, f, x: p.x, z: p.z, c: null }; go('play'); return true; };
  function play(dt) { const { i, f } = V, [X, Z] = PLAY[i], n = PLAY[i + 1] || [HOME.den.x, HOME.den.z], w = Math.atan2(p.x - n[0], p.z - n[1]), q = ss(0, 1, t); const F = i === 1 ? Math.atan2(p.x - HOLLOW.a[0] + 1.6, p.z - HOLLOW.a[2]) : f; if (t < 1) { p.x = V.x + (X + Math.sin(f) * .5 - V.x) * q; p.z = V.z + (Z + Math.cos(f) * .5 - V.z) * q; } V.c ??= side(f + .8, 1.4); nose = t > .4 && t < 2.6;
    if (t < 4.6) turn(F, dt, 5); else turn(w, dt, 2.6);
    if (i === 0) { if (once(2.9, dt)) me.idle.play('tilt'); } else if (i === 2) { if (once(2.8, dt)) me.idle.play('bow'); if (once(3.2, dt)) for (const d of [0, 300]) setTimeout(() => k && walk.sfx({ f: 760, mid: 1350, to: 880, d: .2, v: .06, type: 'triangle' }), d); } else { low = t > 2.8 && t < 4.8; if (once(3.2, dt)) walk.sfx({ f: 900, mid: 1100, to: 520, d: .6, v: .035, type: 'triangle' }); }
    if (i === 1 && t < 4.4) { const u = ss(0, 4.4, t); dir.shot('m_find', dir.ground(X + 2.3 - u * .3, Z + 1.5, 1.15 + u * .25), [HOLLOW.a[0] - 1.6, height(HOLLOW.a[0] - 1.6, HOLLOW.a[2]) + .05, HOLLOW.a[2]], dt, { k: 2.6, zoom: 1 }); } // เห็นร่องดินยาวลงไปทางลำธาร ขอนไม่อยู่แล้ว
    else if (t < 2.8) dir.shot('m_find', dir.ground(p.x + Math.sin(V.c) * 1.15, p.z + Math.cos(V.c) * 1.15, .55), [X * .6 + p.x * .4, g(p.x, p.z, .08), Z * .6 + p.z * .4], dt, { k: 3, zoom: 1.2 });
    else { const b = i < 2 ? 2.4 : 2.1, r = ss(2.8, 6.4, t); dir.shot('m_none', dir.ground(p.x + Math.sin(w + .3) * (b + r * .9), p.z + Math.cos(w + .3) * (b + r * .9), .7 + r * .5), [p.x - Math.sin(w) * .8, g(p.x, p.z, .4), p.z - Math.cos(w) * .8], dt, { k: 2.2, zoom: .95 }); } // กล้องถอย เห็นทุ่งกว้างว่างเปล่า ทางที่ต้องไปอยู่ข้างหน้า
    if (t > 6.4) { S.play = (S.play || 0) | 1 << i; end(w); hooks.save(); } }
  const wind = dt => { if ((gust -= dt) < 0) { gust = 3.5 + R() * 3; walk.sfx({ noise: 1, f: 380, mid: 900, to: 300, d: 2.6, v: .05, q: .5, p: R() - .5 }); } }; // ฉาก 14: ลมแรงขึ้น
  api.tick = (dt, s) => { S = s; t += dt; if (s.step !== 4) sky.glow(); if (s.step === 4) stream(dt); else if (s.step === 5) { if (k === 'play') play(dt); } else { if (k) api.stop(); if (s.step === 6) wind(dt); }
    if (s.step === 4 || s.step === 7) { const f = (p.x - CREST[0]) * END[0] + (p.z - CREST[1]) * END[1]; if (f > 1.8 && f < 12 && p.x > 30) { p.x -= END[0] * (f - 1.8); p.z -= END[1] * (f - 1.8); } } // เลยยอดเนินไม่ได้
    return !!k; };
  return api; }
