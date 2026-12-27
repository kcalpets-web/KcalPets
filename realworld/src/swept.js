// ฉากเปิด ชุดที่ 3: ไหลไปกับขอน (เบี่ยงหลบหิน) → ตกน้ำตก → จอมืด → ตื่นคนเดียวข้างลำธาร ขึ้นชื่อเกม · เรียกจาก storm.js ใช้ขอนลำเดียวกัน
import * as THREE from 'three';
import { height, streamX, FALLS, fallsX } from './world.js';
import { ns3 } from './rootplate.js';
const clamp = (v, a, b) => Math.min(b, Math.max(a, v)), ss = (a, b, v) => { v = clamp((v - a) / (b - a), 0, 1); return v * v * (3 - 2 * v); }, hyp = Math.hypot, R = Math.random;
const HALF = 7.15; // ครึ่งความยาวขอน: ปากโพรง (แผงราก) นำหน้า
export const STONES = [[194, -1.2], [200.5, 1.3], [207, -.9]]; // หินกลางน้ำ [z, เยื้องจากกลางลำธาร]
export function makeSwept({ G, log, river, at, u, spray, look, G1, walk, me, sky, acts, api, dir, thunder, cry, A }) {
  const p = walk.p, X = fallsX(), LIP = FALLS.top - 1.6, start = () => api.START || [3.2, 7]; let t = 0, z = 0, off = 0, vo = 0, tip = 0, sl = 0, vs = 0, bumps = 0, vy = 0, hitT = -1, up = -1, was = 0; const MU = -HALF, S = { get bumps() { return bumps; }, get off() { return off; } };
  // ---------- หินกลางน้ำ ----------
  const tl = new THREE.TextureLoader(), tx = (n, c) => { const q = tl.load(new URL('../assets/rock_face_03_' + n + '.webp', import.meta.url).href); q.wrapS = q.wrapT = THREE.RepeatWrapping; if (c) q.colorSpace = THREE.SRGBColorSpace; return q; }, rocks = new THREE.Group(); rocks.visible = false; G.add(rocks);
  { const m = new THREE.MeshStandardMaterial({ map: tx('diff', 1), normalMap: tx('nor_gl'), roughness: .55, color: 0x8b8d86, envMapIntensity: .8 }); STONES.forEach(([sz, o], i) => { const g = new THREE.SphereGeometry(1, 44, 30), P = g.attributes.position, U = g.attributes.uv; for (let k = 0; k < P.count; k++) { const a = P.getX(k), b = P.getY(k), c = P.getZ(k), d = .72 + .5 * ns3(a * 1.4 + i * 7, b * 1.4 + 3, c * 1.4) + .14 * ns3(a * 5, b * 5 + i, c * 5); P.setXYZ(k, a * d * .92, b * d * 1.15, c * d * 1.1); U.setXY(k, U.getX(k) * 3, U.getY(k) * 1.6); } g.computeVertexNormals(); const r = new THREE.Mesh(g, m); r.position.set(streamX(sz) + o, .12, sz); r.rotation.y = i * 2; r.castShadow = r.receiveShadow = true; rocks.add(r); }); }
  // ชื่อเกมกับชื่อบท
  const card = document.createElement('div'); card.id = 'card'; card.setAttribute('role', 'status'); document.body.append(card); const title = (a, b, on = true) => { if (on) card.innerHTML = `<b>${a}</b><span>${b}</span>`; card.classList.toggle('on', on); };
  const ride = (cx, cy, cz, yaw, pitch, roll = 0) => { log.rotation.set(0, 0, 0); log.quaternion.setFromEuler(new THREE.Euler(pitch, yaw, roll, 'YXZ')); log.position.set(cx, cy, cz); };
  const seat = du => { const q = at(MU + du); p.x = q.x; p.y = q.y; p.z = q.z; p.vx = p.vz = 0; const m = at(MU), c = at(0); p.face = p.yaw = Math.atan2(-(m.x - c.x), -(m.z - c.z)); };
  S.enter = k => { t = 0; walk.lock = true; walk.ride = k !== 'alone'; walk.dash = walk.rail = null; up = -1; card.classList.remove('on'); Object.values(A).forEach(a => a.show(false)); log.visible = river.visible = k !== 'alone';
    if (k === 'drift') { walk.area = { x0: -20, x1: 30, z0: 140, z1: 246 }; z = 181; off = vo = 0; bumps = 0; rocks.visible = true; was = -1; }
    else if (k === 'fall') { walk.area = null; tip = 0; vy = 0; hitT = -1; rocks.visible = false; p.x = X; p.z = FALLS.z + 6; p.y = LIP; }
    else { walk.area = null; [p.x, p.z] = start(); p.y = height(p.x, p.z); p.face = p.yaw = LIE; me.idle.down = false; me.idle.act = ''; sky.shelter = false; sky.set('dawn', 0, true); walk.roar = 0; }
    walk.fall = null; me.show(); walk.fill(); walk.refresh(); };
  const LIE = Math.PI * .62;
  // ---------- ไหลไปกับน้ำ ----------
  S.drift = dt => { t += dt; api.black = t < .5 ? 1 : 0; const v = 2.7 + .9 * ss(4, 10, t); z += v * dt; const eyes = t > 4.2, raw = walk.raw || [0, 0];
    // ผ่านตาน้อง: ลากซ้ายขวาให้ขอนเบี่ยง
    vo += ((eyes ? -raw[1] : 0) * 2.6 - vo * 1.7 + Math.sin(t * .9) * .25) * dt; off = clamp(off + vo * dt, -2.1, 2.1); if (Math.abs(off) > 2.09) vo = 0;
    STONES.forEach(([sz, o], i) => { const near = z + .35 - sz; if (near > -.4 && near < 1.2 && was < i) { const d = off - o; if (Math.abs(d) < 1.75) { was = i; bumps++; vo = (d >= 0 ? 1 : -1) * 2.4; dir.shake = .16; walk.sfx({ f: 90, to: 42, d: .5, v: .28, type: 'triangle' }); walk.sfx({ noise: 1, f: 700, to: 160, d: .5, v: .2 }); spray(streamX(sz) + o, .6, sz - .8, 40, 1, .8); } } });
    const mx = off + sx(z), bx = sx(z - 2 * HALF) + off * .45, yaw = Math.PI / 2 + Math.atan2(mx - bx, 2 * HALF) , bob = .05 * Math.sin(t * 2.3) + .03 * Math.sin(t * 3.9); ride((mx + bx) / 2, .98 + bob, z - HALF, yaw, .012 * Math.sin(t * 1.7), .012 * Math.sin(t * 2.1) - .055); if (R() < dt * 30) spray(mx + (R() - .5) * 3, .35, z + .3, 3, .7, .6);
    seat(.55); sky.shelter = eyes; u.uI.value = 1;
    if (t - dt < 1.6 && t >= 1.6) { cry(A.mom, 150, .05); } if (t - dt < 3.2 && t >= 3.2) sway(true); if (t - dt < 8.5 && t >= 8.5) sway(false); if (z > 208.5 && z - v * dt <= 208.5) { thunder(.8); } walk.roar = 1 + 1.4 * ss(203, 215, z);
    if (!eyes) { const c = at(MU - 2.5, .30, .75), q = at(MU + .6, -.10); look('drift', G1(c.x, c.z, .3).map((h, i) => i === 1 ? Math.max(h, c.y) : h), q.toArray(), dt, 20, 1.1); } else { const c = at(MU + 1.05, -.06), q = at(MU - 3, -.16); look('eyes', c.toArray(), q.toArray(), dt, 40, 1, true); }
    if (z > 214.5) api.black = 1; if (z > 216.2) return 'fall'; };
  const sway = on => document.getElementById('sway').hidden = !on; // วงจอยขยับซ้ายขวาเอง = ลากซ้ายขวาได้ (แทนข้อความ)
  const sx = z => { let s = 0; for (let i = -2; i <= 2; i++) s += streamX(z + i * 2.5); return s / 5; };
  // ---------- ตกน้ำตก ----------
  // ขอนเลื่อนข้ามขอบผา: sl = ปากโพรงยื่นพ้นขอบไปกี่เมตร หมุนรอบขอบ แล้วหลุดร่วง
  const T0 = 2.9, over = () => { const r = HALF - sl; ride(X, LIP + .95 + Math.sin(tip) * r, FALLS.z + .1 - Math.cos(tip) * r, Math.PI / 2, 0, tip - .048); };
  S.fall = dt => { t += dt; api.black = t < .55 || hitT >= 0 ? 1 : 0; u.uI.value = 0; walk.roar = hitT < 0 ? 2.6 : Math.max(0, 2.6 - (t - hitT) * 5);
    if (t < T0) { sl = .8 + 1.5 * ss(.2, T0, t); tip = .20 * ss(1.2, T0, t); over(); vs = 1.6; } else if (hitT < 0 && sl < 8.4) { vs += 7 * dt; sl += vs * dt; tip = Math.min(1.12, .20 + .92 * ss(2.3, 8.4, sl)); over(); vy = vs * .75; } else if (hitT < 0) { vy += 9.2 * dt; tip = Math.min(1.40, tip + dt * .35); ride(X, log.position.y - vy * dt, log.position.z + dt * 2.0, Math.PI / 2, 0, tip - .048); }
    seat(.55);  if (R() < dt * 50 && t > T0 + .2) { const q = at(MU, -.4); spray(q.x + (R() - .5) * 2, q.y, q.z, 4, .8, 1.2); }
    sky.shelter = t < T0; if (t < T0) { const c = at(MU + 1.0, -.04), q = at(MU - 3, -.22); look('lip', c.toArray(), q.toArray(), dt, 40, 1, true); }
    else { const q = at(MU + 2); if (t - dt < T0) thunder(1); look('plunge', G1(X + 4.6, FALLS.z + 19, 1.5), [X + .1, clamp(q.y - 1, 2, 12.5), FALLS.z + 1], dt, 7, .92); if (hitT < 0 && at(MU).y < .4) { hitT = t; dir.shake = .3; for (let i = 0; i < 9; i++) spray(X + (R() - .5) * 3, .4, FALLS.z + 3 + R() * 2, 34, 2.2, 1.5); walk.sfx({ noise: 1, f: 500, to: 60, d: 1.6, v: .4, q: .4 }); walk.sfx({ f: 70, to: 30, d: 1.2, v: .35, type: 'triangle' }); } }
    if (hitT >= 0 && t - hitT > 2.6) return 'alone'; };
  // ---------- ตื่นคนเดียว ----------
  S.label = () => S.can ? 'ลุกขึ้น' : ''; S.act = () => { if (S.can) { S.can = false; up = t; me.doze = false; walk.sfx({ noise: 1, f: 1500, to: 700, d: .4, v: .04 }); acts(); } };
  let ly = 0, lv = 0; const LICK = 8.2; S.can = false;
  S.alone = dt => { t += dt; api.black = t < 1.2 ? 1 : 0; const id = me.idle, h = height(p.x, p.z), fx = -Math.sin(LIE), fz = -Math.cos(LIE), sx = Math.cos(LIE), sz = -Math.sin(LIE); if (up < 0) { ly = 1; lv = 0; me.doze = t < 8.6; id.act = ''; } else { lv += ((0 - ly) * 26 - lv * 9.5) * dt; ly = Math.max(0, ly + lv * dt); }
    id.lie = ly * (1 - .72 * (up < 0 ? 1 : ss(.25, 1, ly))); me.flat = ly; me.side = up < 0 ? 1 : ss(.25, 1, ly); p.face = LIE; p.vx = p.vz = 0; if (up < 0 || t - up < .9) id.down = false; { const u = t - up; walk.tilt = up >= 0 && u < 3.2 ? .15 * Math.sin((u - .5) * 3.6) * ss(.4, 1, u) * (1 - ss(1.4, 3.1, u)) : 0; } /* ลุกแล้วเซ */
    if (t < 7.2) { look('dawn', G1(p.x + fx * 4.6 + sx * 3.4, p.z + fz * 4.6 + sz * 3.4, 1.05 - t * .03), [p.x - fx * .5, h + .50, p.z - fz * .5], dt, 6, 1.45); if (t > 2.4 && t - dt <= 2.4) title('Red: Homecoming', 'เรด ทางกลับบ้าน'); if (t > 6.4) title('', '', false); }
    else if (up < 0 || t - up < 3.4) { look('lie', G1(p.x + fx * 1.15 + sx * .62, p.z + fz * 1.15 + sz * .62, .36), [p.x + fx * .10, h + .15 + (1 - ly) * .10, p.z + fz * .10], dt, 4, 1.25); if (t > 9.4 && up < 0 && !S.can) { S.can = true; acts(); }  if (up >= 0 && t - up > 1.1 && t - dt - up <= 1.1) { id.play('shake'); for (let i = 0; i < 6; i++) setTimeout(() => api.on && spray(p.x, h + .28, p.z, 14, .55, .3), i * 130); walk.sfx({ noise: 1, f: 1800, to: 700, d: .7, v: .06 }); } }
    else if (t - up < LICK) { if (t - dt - up <= 3.4) id.play('lick'); look('lick', G1(p.x + fx * .95 + sx * .75, p.z + fz * .95 + sz * .75, .27), [p.x + fx * .16, h + .19, p.z + fz * .16], dt, 5, 1.5); } // ยกเท้าที่เจ็บขึ้นมาเลีย
    else { look('alone', G1(p.x - fx * 1.9 - sx * 1.2, p.z - fz * 1.9 - sz * 1.2, .72 + (t - up - LICK) * .10), [p.x + fx * .8, h + .42, p.z + fz * .8], dt, 6);  if (t - up > LICK + 3.8) { title('บทที่ 1', 'ไกลบ้าน'); return 'end'; } } };
  S.leave = () => { sway(false); title('', '', false); me.idle.lie = 0; me.flat = me.side = 0; me.doze = false; walk.tilt = 0; S.can = false; rocks.visible = false; log.visible = true; walk.raw = null; log.rotation.order = 'XYZ'; };
  return S; }
