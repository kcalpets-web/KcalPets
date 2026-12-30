// บทที่ 1 ฉากตื่น (step 0): เศษขอนที่พาน้องมาเกยอยู่ริมน้ำ → ยืนเรียกหาบ้าน เงียบ แล้วลมพากลิ่นแม่มา (ได้ดมครั้งแรกตรงนี้)
// ไม่บังคับ ไม่มีข้อความ · เดินเลยไปก็ได้กลิ่นเอง
import * as THREE from 'three';
import { height } from './world.js';
import { makeHollow } from './hollow.js';
const ss = (a, b, v) => { v = Math.min(1, Math.max(0, (v - a) / (b - a))); return v * v * (3 - 2 * v); }, hyp = Math.hypot;
export const SHARD = { a: [.75, -.10, 2.35], b: [2.5, .06, 1.5] }, WAKES = [[3.3, 1.15], [3.75, -3.2]]; // เศษขอน (b = ปากที่หันหาทาง) · จุดดม · จุดเรียก
export function dressWake({ group, bark, rng }) { const G = new THREE.Group(), q = rng(303), o = makeHollow({ a: SHARD.a, b: SHARD.b, bark, M: 40, flare: 0, holes: [[.35, 1.5, .24, .42]] }); G.add(o);
  for (const [x, z, a, l] of [[2.75, .35, .7, .62], [2.95, 2.75, 2.2, .44], [2.5, -.55, 1.3, .52], [3.0, 4.0, .2, .36]]) { const g = new THREE.CylinderGeometry(.012, .055, l, 7, 5), P = g.attributes.position; for (let i = 0; i < P.count; i++) { const y = P.getY(i); P.setX(i, P.getX(i) * (.8 + q() * .4) + Math.sin(y * 7) * .012); P.setZ(i, P.getZ(i) * .45); } g.computeVertexNormals(); const m = new THREE.Mesh(g, bark); m.position.set(x, height(x, z) + .025, z); m.rotation.set(Math.PI / 2, 0, a, 'YXZ'); m.rotation.y = a; m.castShadow = m.receiveShadow = true; G.add(m); } // เสี้ยนไม้ที่แตกกระจาย
  group.add(G); return G; }
export function makeWake({ me, walk, dir, hooks }) {
  const p = walk.p; let k = '', t = 0, S = null, V = null, low = false, nose = false; const g = (x, z, h) => height(x, z) + h, once = (a, dt) => t >= a && t - dt < a, has = i => (S?.woke || 0) >> i & 1, to = (x, z) => Math.atan2(p.x - x, p.z - z);
  const api = { get on() { return !!k; }, get kind() { return k; }, get quiet() { return !!k; }, get low() { return low; }, get nose() { return nose; } };
  api.stop = () => { if (k) { k = ''; walk.lock = false; dir.end(p.face); } low = nose = false; }; api.reset = () => { api.stop(); S = null; };
  const turn = (a, dt, r = 3) => { const d = a - p.face; p.face = p.yaw = p.face + Math.atan2(Math.sin(d), Math.cos(d)) * (1 - Math.exp(-dt * r)); };
  const spot = () => S?.step === 0 && !k ? WAKES.findIndex((q, i) => !has(i) && hyp(p.x - q[0], p.z - q[1]) < (i ? 1.5 : 1.35)) : -1;
  api.label = () => ['ดมใกล้ ๆ', 'เรียก'][spot()] || ''; api.act = () => { const i = spot(); if (i < 0) return false; V = { x: p.x, z: p.z }; k = i ? 'call' : 'log'; t = 0; walk.lock = true; p.vx = p.vz = 0; hooks.acts(); return true; };
  const end = (i, a) => { S.woke = (S.woke || 0) | 1 << i; k = ''; low = nose = false; walk.lock = false; dir.end(a); hooks.save(); hooks.acts(); }, slide = (i, X, Z) => { const q = ss(0, 1.2, t); if (t < 1.3) { p.x = V.x + (X - V.x) * q; p.z = V.z + (Z - V.z) * q; } };
  const yip = (v, f = 1) => { for (let i = 0; i < 3; i++) setTimeout(() => k && walk.sfx({ f: 760 * f, mid: 1350 * f, to: 880 * f, d: .22, v, type: 'triangle', p: v < .03 ? -.5 : 0 }), i * 330); };
  // เศษขอน: กล้องอยู่ในโพรงไม้มืด ๆ มองออกมาเห็นน้องชะโงกเข้ามา (เคยติดอยู่ข้างในนี้)
  function log(dt) { const { a, b } = SHARD, l = hyp(b[0] - a[0], b[2] - a[2]), ux = (b[0] - a[0]) / l, uz = (b[2] - a[2]) / l, up = to(WAKES[1][0], WAKES[1][1]); slide(0, b[0] + ux * .62, b[2] + uz * .62); nose = t > 1 && t < 2.8; low = t > 2.9 && t < 5.2; turn(t < 4.4 ? to(b[0], b[2]) : up, dt, t < 4.4 ? 5 : 2.4);
    if (once(3, dt)) walk.sfx({ f: 900, mid: 1050, to: 540, d: .5, v: .035, type: 'triangle' }); if (once(1.4, dt)) walk.sfx({ noise: 1, f: 240, mid: 420, to: 160, d: 2.6, v: .06, q: .5 });
    if (t < 4.4) { const u = ss(0, 4.4, t), m = [a[0] + (b[0] - a[0]) * (.64 - u * .08), a[1] + .42, a[2] + (b[2] - a[2]) * (.64 - u * .08)]; dir.shot('w_log', m, [b[0] + ux * .6, Math.max(b[1], height(p.x, p.z)) + .27, b[2] + uz * .6], dt, { k: 6, zoom: .82 }); }
    else { const r = ss(4.4, 7, t); dir.shot('w_way', dir.ground(p.x + Math.sin(up + .62) * (1.6 + r * .7), p.z + Math.cos(up + .62) * (1.6 + r * .7), .62 + r * .35), [p.x - Math.sin(up) * 1.4, g(p.x, p.z, .36), p.z - Math.cos(up) * 1.4], dt, { k: 2.4, zoom: .95 }); }
    if (t > 7) end(0, up); }
  // เรียกหาบ้าน: ภาพกว้างจากต้นน้ำ น้องตัวนิดเดียวกลางหุบ เสียงสะท้อนกลับมาแล้วเงียบ → ลมพัดมา ได้กลิ่น
  function call(dt) { const up = Math.atan2(-.9, 8); slide(1, WAKES[1][0], WAKES[1][1]); turn(up, dt, 4); if (once(1, dt)) { me.idle.play('tilt'); yip(.09); } if (once(2.5, dt)) yip(.022, .97); if (once(3.9, dt)) yip(.008, .94); low = t > 4.6 && t < 6.4; if (once(6.3, dt)) walk.sfx({ noise: 1, f: 380, mid: 1000, to: 320, d: 3, v: .08, q: .5, p: -.3 }); if (once(6.8, dt)) me.idle.play('wind'); nose = t > 8.4;
    if (t < 6.2) { const u = ss(0, 6.2, t); dir.shot('w_call', dir.ground(4.15 + u * .4, -5.1 - u * 4.6, .55 + u * 1.5), [p.x, g(p.x, p.z, .30 + u * .4), p.z], dt, { k: 2.4, zoom: 1.05 - u * .1 }); }
    else { const r = ss(6.2, 9.4, t); dir.shot('w_wind', dir.ground(p.x + Math.sin(up + .2) * (1.7 + r * .8), p.z + Math.cos(up + .2) * (1.7 + r * .8), .55 + r * .4), [p.x - Math.sin(up) * 1.6, g(p.x, p.z, .4), p.z - Math.cos(up) * 1.6], dt, { k: 2.4, zoom: .95 }); }
    if (t > 9.4) { end(1, up); smell(); } }
  const smell = () => { if (!S.nosed) { S.nosed = 1; hooks.cue('Q'); hooks.save(); } };
  // เดินทะลุเศษขอนไม่ได้
  const push = () => { const { a, b } = SHARD, dx = b[0] - a[0], dz = b[2] - a[2], u = Math.min(1, Math.max(0, ((p.x - a[0]) * dx + (p.z - a[2]) * dz) / (dx * dx + dz * dz))), x = p.x - a[0] - dx * u, z = p.z - a[2] - dz * u, d = hyp(x, z); if (d < .72 && d > .001) { p.x += x / d * (.72 - d); p.z += z / d * (.72 - d); } };
  api.tick = (dt, s) => { S = s; t += dt; if (s.step !== 0) { if (k) api.stop(); return false; } if (k) { hooks.calm(); ({ log, call })[k](dt); } else { push(); if (p.z < -5.2) smell(); } return !!k; };
  return api; }
