// บทที่ 2 ทางกดดัน: วิ่งหนีหมาป่าในก้นหุบ จากปากหุบถึงหลังม่านน้ำ · เห็นแค่เงากับดวงตา (เก็บตัวเต็มไว้บทที่ 6)
// ด่าน J = ขอนเตี้ย ต้องกระโจน · D = ไม้ล้มขวาง ต้องหมอบลอด (วิ่งหมอบได้เต็มฝีเท้า) · พลาดได้ MISS ครั้ง แล้วถูกจับ เริ่มใหม่จากปากหุบ
import * as THREE from 'three';
import { height, streamX, rng, noise, RUN, runX, FALLS, seen } from './world.js';
import { makeDirector } from './director.js';
export const GATES = [{ z: -331, k: 'J' }, { z: -342.5, k: 'D' }, { z: -365, k: 'J' }, { z: -380, k: 'D' }, { z: -396, k: 'J' }];
const MISS = 2, FULL = 7, cl = (v, a, b) => Math.min(b, Math.max(a, v)), JY = .30, DY = .36; // ขอนเตี้ยสูง / ใต้ท้องไม้สูง
export function makeChase({ me, walk, post, solid, camera, group, wood, sky, wolf, hooks }) {
  const p = walk.p, dir = makeDirector({ me, walk, post, solid, camera }), api = { on: false, stage: '', gap: FULL, miss: 0, passed: 0, armed: true, runs: 0, GATES };
  api.wolf = w => { wolf = w; };
  let t = 0, st = 0, X0 = 0, last = 0, lunge = 0, look = 0, looked = false, snd = 0, side = 1;
  // ---------- ขอนและไม้ล้มขวางหุบ ----------
  const trunk = (a, b, r0, r1, seed) => { const L = a.distanceTo(b), g = new THREE.CylinderGeometry(1, 1, L, 18, Math.ceil(L * 5)), P = g.attributes.position, U = g.attributes.uv; for (let i = 0; i < P.count; i++) { const y = P.getY(i), u = y / L + .5, q = Math.atan2(P.getZ(i), P.getX(i)), l = Math.hypot(P.getX(i), P.getZ(i)), r = l * (r0 + (r1 - r0) * u) * (1 + (noise(Math.cos(q) * 1.7 + seed, y * 1.3 + Math.sin(q) * 1.7) - .5) * .34); P.setXYZ(i, Math.cos(q) * r, y, Math.sin(q) * r); U.setXY(i, U.getX(i) * 2, y * .6); } g.computeVertexNormals(); const m = new THREE.Mesh(g, wood); m.castShadow = m.receiveShadow = true; m.position.copy(a).lerp(b, .5); m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), b.clone().sub(a).normalize()); return m; };
  const V = (x, y, z) => new THREE.Vector3(x, y, z), wall = (s, z) => { let x = streamX(z); for (let i = 0; i < 90 && height(x, z) < 1.5; i++) x += s * .1; return x; };
  for (const [n, g] of GATES.entries()) { const q = rng(610 + n * 7), z = g.z, e = wall(1, z), w = wall(-1, z), y = height(runX(z), z); g.y = y; g.w = w; g.e = e;
    if (g.k === 'J') group.add(trunk(V(e + .5, y + JY - .13 + .22, z + .06), V(w - .4, y + JY - .13 - .10, z - .06), .19, .13, n * 3));
    else { const Y = y + DY + .27; group.add(trunk(V(e + .7, Y + .16, z + .1), V(w - .6, Y - .06, z - .1), .33, .25, n * 3)); // ท่อนใหญ่พาดสองฝั่ง กิ่งหักห้อยลง เห็นแล้วรู้ว่าต้องมุด
      for (let i = 0; i < 7; i++) { const x = w + (e - w) * (i + .3 + q() * .5) / 7; if (Math.abs(x - runX(z)) < .55) continue; const h = height(x, z); group.add(trunk(V(x, Y, z), V(x + (q() - .5) * .5, h - .06, z + (q() - .5) * .5), .045, .02, i)); } for (let i = 0; i < 6; i++) { const x = w + (e - w) * q(); group.add(trunk(V(x, Y + .2, z), V(x + (q() - .5) * .9, Y + .7 + q() * .6, z + (q() - .5) * .9), .04, .008, i + 20)); } } }
  // ผ่านด่านไม่ได้ = ติดหน้าขอน · ใช้ตลอด ไม่ว่ากำลังหนีอยู่หรือไม่
  walk.gate = (x, z) => { if (p.z > RUN.mouth || p.z < RUN.foot || p.y > 2.2 || !walk.p) return [x, z]; for (const g of GATES) { const f = p.z > g.z; if (f ? z < g.z + .3 && p.z >= g.z + .3 : z > g.z - .3 && p.z <= g.z - .3) { if (g.k === 'J' ? walk.lift > .13 || p.y > g.y + .18 : hooks.crouch()) continue; if (api.on && api.stage === 'run' && st > .3) bump(g); return [x, f ? g.z + .3 : g.z - .3]; } } return [x, z]; };
  api.next = () => { const g = api.stage === 'run' && GATES[api.passed], d = g ? p.z - g.z : 9; return d < 4.6 && d > -.3 ? g.k === 'J' ? 'E' : 'C' : ''; }; /* ปุ่มของไม้ล้มท่อนถัดไป */
  let hitT = 0; function bump(g) { if (hitT > 0) return; hitT = .8; dir.shake = .05; hooks.cue(g.k === 'J' ? 'E' : 'C'); walk.sfx({ noise: 1, f: 420, to: 160, d: .16, v: .08 }); }
  const growl = v => walk.sfx({ f: 105, to: 66, d: .9, v, type: 'sawtooth', vib: 15 });
  function set(s) { api.stage = s; st = 0; }
  api.start = () => { api.on = true; api.runs++; api.miss = 0; api.gap = FULL + 2; api.passed = GATES.filter(g => g.z > p.z).length; t = 0; hitT = 0; lunge = 0; look = 0; looked = p.z < -350; X0 = p.x; last = p.z; walk.hop = walk.dash = null; hooks.stand(); walk.lock = true; sky.set('night', 0, false, 7); hooks.moon(GATES.map(g => [runX(g.z - 1.8), g.z - 1.8, 1.7]).concat([[runX(-322), -322, 1.5], [runX(-405), -405, 1.6], [runX(-417), -417, 1.7]])); walk.sfx({ f: 260, mid: 470, to: 320, d: 2.6, v: .08, vib: 7 }); set('see'); };
  api.stop = () => { if (!api.on) return; api.on = false; api.stage = ''; walk.lock = false; walk.dash = null; walk.roar = 0; dir.end(0); };
  // กล้องหลังน้อง มองไปข้างหน้าตามแนวหุบ
  const follow = dt => { const z = p.z, a = runX(Math.min(RUN.mouth, z + 2)), b = runX(z - 4); dir.shot('run', dir.ground(p.x * .75 + a * .25, z + 1.75, .92 + p.y - Math.max(0, height(p.x, z + 1.75))), [p.x * .5 + b * .5, Math.max(p.y, height(b, z - 3) * .8) + .28, z - 3.2], dt, { k: 7 }); };
  const front = (dt, n, d = 1.5) => { dir.shot(n, dir.ground(p.x + side * .55, p.z - d, .34), [p.x * .7 + wolf.x * .3, p.y + .42, p.z + 1.6], dt, { k: 9, zoom: 1.1 }); walk.eye = 0; }; // กล้องหันกลับ แต่ปุ่มเดินหน้ายังพาไปข้างหน้าเสมอ
  api.tick = (dt, n) => { if (!api.on) return; t += dt; st += dt; hitT -= dt; const w = wolf;
    if (api.stage === 'see') { const T = api.runs > 1 ? 1.5 : 3.1; p.vx = p.vz = 0; p.face = p.yaw = 0; api.gap = FULL + 2.5 - st * .5; if (st > T * .55) me.idle.play?.('tilt'); front(dt, 'see', 1.25); if (st >= T) { set('run'); walk.lock = false; hooks.cue(''); hooks.acts(); p.yaw = 0; growl(.12); } }
    else if (api.stage === 'run') { const v = (last - p.z) / Math.max(dt, .001); let W = 2.22 + Math.max(0, api.gap - FULL) * .55; if (sky.now.night < .5) W = Math.min(W, 1.6); if (w.wait > 0) { w.wait -= dt; W *= .25; } api.gap = Math.min(13, api.gap + (v - W) * dt);
      const g = GATES[api.passed]; if (g) { const d = p.z - g.z; if (d < 4.2 && d > 0 && api.miss + api.passed < 3) hooks.cue(g.k === 'J' ? 'E' : 'C'); if (d < -.9) { api.passed++; if (g.k === 'D') { hooks.stand(); w.wait = 1.3; } } } // มันต้องอ้อมไม้ล้ม ห่างออกไป = รางวัล
      if (!looked && !api.quiet && p.z < -350 && api.gap > 4) { looked = true; look = 1.15; side = p.x > runX(p.z) ? -1 : 1; }
      if (lunge > 0) { lunge -= dt; if (g && p.z - g.z < 2.6) { dir.shot('lunge', dir.ground(p.x + side * 1.5, p.z - .15, .5), [p.x * .6 + w.x * .4, p.y + .38, p.z + .7], dt, { k: 9 }); walk.eye = 0; } /* ติดหน้าขอน: ถ่ายจากข้าง */ else front(dt, 'lunge', 2.0); walk.dash = lunge > .25 ? { x: (runX(p.z - 1) - p.x) * 1.5, z: -2.3 } : null; if (g && p.z - g.z < .75) walk.dash = null; api.gap = 1.9 + (1 - lunge) * 3.0; if (lunge <= 0) { walk.dash = null; api.gap = Math.max(api.gap, 5.2); } }
      else if (look > 0) { look -= dt; front(dt, 'look'); }
      else { follow(dt); if (api.gap < 2.7 && t > 2) { if (api.miss++ < MISS) { lunge = 1; side = p.x > runX(p.z) ? -1 : 1; dir.shake = .06; growl(.16); walk.sfx({ noise: 1, f: 1900, to: 500, d: .14, v: .12 }); } else { hooks.caught(); return; } } }
      walk.roar = cl((RUN.foot + 12 - p.z) / 20, 0, 1); if ((snd -= dt) < 0) { const d = api.gap; snd = .30 + d * .012; walk.sfx({ noise: 1, f: 210, to: 120, d: .10, v: .13 / (1 + d * .22) }); if (Math.sin(t * 2.1) > .4) walk.sfx({ noise: 1, f: 620, to: 380, d: .22, v: .05 / (1 + d * .15) }); }
      if (p.z < RUN.top + .6 && p.y > 4.4) { api.stop(); hooks.done(); return; } }
    last = p.z; // หมาป่าวิ่งตามแนวเดียวกัน กระโจนข้ามขอนเตี้ย
    const wz = Math.min(RUN.mouth + 3, p.z + api.gap), k = 1 - Math.exp(-dt * 5); w.x += ((wz > RUN.mouth ? runX(RUN.mouth) : runX(wz) * .6 + p.x * .4) - w.x) * k; w.z = wz; const J = GATES.find(g => g.k === 'J' && Math.abs(wz - g.z) < 1.1), lift = J ? .5 * (1 - ((wz - J.z) / 1.1) ** 2) : 0; hooks.wolf(dt, api.gap, n, lift); };
  api.camera = dir; return api; }
