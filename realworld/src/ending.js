// คัตซีนท้ายบท: ใกล้ → หน้าน้อง → กว้าง → จอมืด ขึ้นชื่อบทใหม่ (โหลดฉากต่อไปตอนมืด) → เล่นต่อ · เรียกจาก finish() ใน fox.js
import * as THREE from 'three';
import { height as ground0, bank, streamX, fallsX, FALLS, HOME, runX, BURROW } from './world.js';
import { rockTop } from './bump.js';
import { spot } from './burrow.js';
import { makeDirector } from './director.js';
const cl = (v, a, b) => Math.min(b, Math.max(a, v)), ss = (a, b, v) => { v = cl((v - a) / (b - a), 0, 1); return v * v * (3 - 2 * v); }, R = Math.random;
export function makeEnding({ me, walk, post, solid, camera, scene, sky, next }) {
  let wolfAt = null; const height = (x, z) => V?.k === 'bed' && Math.hypot(x - V.at[0], z - V.at[1]) < 2.6 ? Math.max(ground0(x, z), rockTop(x, z)) : ground0(x, z); /* ที่นอนแม่อยู่บนยอดหิน */ const dir = makeDirector({ me, walk, post, solid, camera }), p = walk.p; let k = '', t = 0, V = null, moved = false;
  const api = { get on() { return !!k; }, get kind() { return k; }, get name() { return dir.name; }, get t() { return t; }, set wolf(f) { wolfAt = f; }, black: 0, nose: false, low: 0, card: document.getElementById('card') || Object.assign(document.createElement('div'), { id: 'card' }) };
  if (!api.card.parentNode) { api.card.setAttribute('role', 'status'); document.body.append(api.card); }
  const title = (a, b) => { if (a) api.card.innerHTML = `<b>${a}</b><span>${b}</span>`; api.card.classList.toggle('on', !!a); };
  // ทางโล่งจากกล้องถึงจุดนั้น (นับต้นไม้ที่บัง)
  const block = (x0, z0, x1, z1) => { const d = Math.hypot(x1 - x0, z1 - z0), n = Math.ceil(d / .5); let b = 0; for (let i = 1; i <= n; i++) { const x = x0 + (x1 - x0) * i / n, z = z0 + (z1 - z0) * i / n; if (solid.near(x, z, o => Math.hypot(o[0] - x, o[1] - z) < o[2] * (o[3] ? .8 : 1.25) + .25)) b++; } return b; };
  // มุมใกล้ที่ไม่มีต้นไม้บัง: ลองรอบตัวจากมุมที่อยากได้
  const near = (want, d, h, at) => { let b = want, B = 1e9; for (let i = 0; i < 12; i++) for (const s of [1, -1]) { const a = want + s * i * .22, x = p.x - Math.sin(a) * d, z = p.z - Math.cos(a) * d, c = block(x, z, p.x, p.z) * 4 + (height(x, z) + h < .15 ? 9 : 0) + Math.abs(height(x, z) - height(p.x, p.z)) * 4 + i * .3; if (c < B) { B = c; b = a; } } return b; };
  const pos = (a, d, h) => dir.ground(p.x - Math.sin(a) * d, p.z - Math.cos(a) * d, h), face = a => { p.face = p.yaw = a; };
  const once = (a, dt) => t >= a && t - dt < a, tall = () => camera.aspect < .8, ahead = (d, s = 0) => [p.x - Math.sin(p.face) * d + Math.cos(p.face) * s, p.z - Math.cos(p.face) * d - Math.sin(p.face) * s];
  const yip = v => { for (let i = 0; i < 3; i++) setTimeout(() => k && walk.sfx({ f: 760, mid: 1350, to: 880, d: .2, v, type: 'triangle' }), i * 330); };
  const open = (d, w0 = 0) => { let b = w0, B = 1e9; for (let i = 0; i < 16; i++) for (const s of [1, -1]) { const a = w0 + s * i * .2, x = p.x - Math.sin(a) * d, z = p.z - Math.cos(a) * d, c = block(x, z, p.x, p.z) * 3 + (bank(x, z) < .5 ? 20 : 0) + i * .25; if (c < B) { B = c; b = a; } } return b; };
  api.start = (kind, info) => { k = kind; t = 0; moved = false; V = info; api.black = 0; walk.lock = true; walk.hop = walk.dash = walk.fall = null; walk.lift = 0; p.vx = p.vz = 0; me.idle.down = false; me.idle.act = '';
    if (k === 'trace') { const [x, z] = V.at, R0 = { fur: .44, bed: .7, prints: .55 }[V.k]; if (R0) { const a0 = Math.atan2(p.x - x, p.z - z); for (let i = 0, ok = 0; i < 12 && !ok; i++) { const a = a0 + (i % 2 ? 1 : -1) * Math.ceil(i / 2) * .5, X = x + Math.sin(a) * R0, Z = z + Math.cos(a) * R0; if (bank(X, Z) < .2 || solid.near(X, Z, o => Math.hypot(o[0] - X, o[1] - Z) < o[2] * .8 + .2)) continue; ok = 1; p.x = X; p.z = Z; p.y = height(X, Z); face(a); } }
      V.a = V.k === 'bed' ? near(p.face + 1.2, 1.5, .75) : near(p.face + 1.25, 1.0, .4); V.f = near(p.face + .5, .95, .36); turn(); }
    else if (k === 'back') { sky.set('dawn', 0, false, 5); face(open(4, 0)); V.a = near(p.face + .55, 1.3, .36); V.b = open(1.7, p.face + Math.PI); }
    else if (k === 'empty') { V.c = open(6, Math.atan2(-(HOME.x - p.x), -(HOME.z - p.z))); const a = V.c + 1.0; /* กล้องอยู่ฝั่งทุ่งเสมอ หลังที่นอนเป็นหิน */ p.x = V.at[0] + Math.sin(a) * .5; p.z = V.at[1] + Math.cos(a) * .5; p.y = height(p.x, p.z); face(a); V.a = V.c - .2; V.d = V.c + .5; turn(); }
    else if (k === 'mark') { [p.x, p.z] = V.TH.p; p.y = height(p.x, p.z); face(Math.atan2(V.TH.dx, V.TH.dz)); V.a = near(p.face + Math.PI * .62, .85, .42); V.b = near(p.face + 1.25, 1.2, .34); V.d = open(5, Math.atan2(-V.TR.d[0], -V.TR.d[1])); let B = 1e9; for (const m of [1, -1]) for (let i = 1; i < 6; i++) { const a = V.d + Math.PI + m * i * .16, x = p.x + V.TH.dx * .8, z = p.z + V.TH.dz * .8, cx = x - Math.sin(a) * 2.3, cz = z - Math.cos(a) * 2.3; let c = i * .2; for (const q of [0, 2.5, 5]) c += block(cx, cz, x - Math.sin(V.d) * q, z - Math.cos(V.d) * q) * 2; if (c < B) { B = c; V.l = [a, x, z]; } } }
    else if (k === 'fork') { face(0); V.w = 0; turn(); V.p = [p.x, p.z]; }
    else if (V.chase) { V.x = p.x; V.z = p.z; face(0); }
    else dawn(); };
  const dawn = () => { { sky.set('morning', 0, true); p.x = fallsX() - .5; p.z = FALLS.z - 2.4; p.y = height(p.x, p.z); face(0); } };
  // หันไปทางที่ต้องไปต่อ กล้องไปอยู่ข้างหลังน้อง แล้วคืนให้ผู้เล่นทั้งที่มองทางนั้นอยู่ (แทนคำบอกทาง)
  const turn = () => { V.w = Math.atan2(-(V.to[0] - p.x), -(V.to[1] - p.z)); V.b = near(V.w + Math.PI + (V.k === 'fur' ? .4 : 0), 1.7, .62); };
  function next1(dt, t0) { let d = V.w - p.face; d = Math.atan2(Math.sin(d), Math.cos(d)); face(p.face + d * (1 - Math.exp(-dt * 3.4))); const x = p.x - Math.sin(V.w) * 5, z = p.z - Math.cos(V.w) * 5; dir.shot('next', pos(V.b, 1.7 + (t - t0) * .05, .62 + (t - t0) * .03), [x, height(x, z) + .55, z], dt, { zoom: 1 }); if (t < t0 + 3.2) return false; face(V.w); return true; }
  // กล้องไล่ไปตามแนวรอยเท้า: u = เมตรตามแนว
  const along = (T, u, side, dt) => { const [dx, dz] = T.d, x = T.c[0] + dx * u, z = T.c[1] + dz * u, n = side * .75; dir.shot('tracks', dir.clear(dir.ground(x - dz * n - dx * .55, z + dx * n - dz * .55, .62), [x, 0, z]), [x + dx * .15, height(x, z), z + dz * .15], dt, { zoom: 1.1 }); };
  const howl = (v, f = 285) => walk.sfx({ f, mid: f * 1.65, to: f * 1.18, d: 3, v, vib: 7, p: -.5 });
  // เจอร่องรอย (ไม่มีบทพูด): ใกล้ของที่เจอ → หันไปทางที่แม่ไป
  function trace(dt) { const h = height(p.x, p.z), [x, z] = V.at, s = Math.sin(p.face), c = Math.cos(p.face);
    if (V.k === 'prints') { if (t < 4) { api.nose = true; along(V.TR, -1.3 + t * .42, 1, dt); return; } api.nose = false; if (once(4.3, dt)) howl(.05); api.low = t > 4.9 && t < 7.6 ? 1 : 0; if (t < 7.2) { dir.shot('fear', pos(V.f, .95, .36), [p.x - s * .13, h + .32, p.z - c * .13], dt, { zoom: 1.35 }); return; } return next1(dt, 7.2); }
    // คาบกิ่งไม้ของพี่น้อง ขดตัวหลับในโพรง · ฟ้าเปลี่ยนจากคืนเป็นเช้าตอนกล้องอยู่ข้างนอก · ตื่นแล้วออกมายืนหน้าโพรง
    if (V.k === 'stick') { const B = BURROW, C = (f, r, H) => { const [X, Z] = spot(f, r); return [X, ground0(X, Z) + H, Z]; }; if (t < 15.4) { [p.x, p.z] = spot(B.r0 + .30); face(B.a + Math.PI); if (once(.25, dt)) me.idle.grabbed(false); if (once(6.4, dt)) sky.set('dawn', 0, false, 6.5); if (once(8, dt)) howl(.02, 330); if (once(12.9, dt)) walk.sfx({ f: 2700, mid: 3500, to: 2900, d: .25, v: .02, type: 'triangle', p: .5 });
        const ly = ss(3.4, 5.2, t) * (1 - ss(14, 15.2, t)); me.idle.lie = ly; me.flat = ly; me.doze = t > 5.6 && t < 13.8; const q = ss(0, 6, t);
        sky.glow(t < 6.2 ? 4 : t < 12.8 ? 1 : 1.9);
        if (t < 6.2) dir.shot('hold', C(B.r0 + 1.45 - q * .3, .16, .30 + q * .10), C(B.r0 + .52, 0, .24 - ss(3.4, 5.4, t) * .12), dt, { k: 3, zoom: 1.2 }); else if (t < 12.8) dir.shot('lapse', C(7.4, 2.2, 1.25 + (t - 6.2) * .07), C(3.4, -.2, 1.5), dt, { k: 2, zoom: .85 }); else dir.shot('wake', C(B.r0 + 1.3, -.2, .26), C(B.r0 + .5, 0, .16 + ss(14, 15.2, t) * .1), dt, { k: 3, zoom: 1.25 }); return; }
      if (!V.up) { V.up = 1; sky.glow(); me.idle.lie = me.flat = 0; me.doze = false; [p.x, p.z] = spot(B.r1 + .9); p.y = ground0(p.x, p.z); turn(); face(B.a + Math.PI); } return next1(dt, 15.4); }
    api.nose = V.k === 'bed' && t < 3; if (t < 3.6) { const g = height(x, z), u = V.k === 'bed' ? .62 : .55; const A = V.a + t * .02; dir.shot('find', V.k === 'bed' ? [p.x - Math.sin(A) * 1.5, Math.max(p.y + .62, height(p.x - Math.sin(A) * 1.5, p.z - Math.cos(A) * 1.5) + .3), p.z - Math.cos(A) * 1.5] : pos(A, 1.0, .4), [x * u + p.x * (1 - u), (V.k === 'bed' ? .1 : .33) + g * u + h * (1 - u), z * u + p.z * (1 - u)], dt, { zoom: V.k === 'bed' ? 1.05 : 1.45 }); return; }
    if (V.k !== 'bed') return next1(dt, 3.6); if (t < 9) { const q = ss(3.6, 8.6, t), a = V.w, S = Math.sin(a), C = Math.cos(a); if (dir.name !== 'vista') face(a); if (once(5, dt)) me.idle.play('wind'); dir.shot('vista', [p.x + S * (1.5 + q * 1.3) + C * .8, p.y + .55 + q * 1.5, p.z + C * (1.5 + q * 1.3) - S * .8], [p.x - S * 4, p.y - .1 + q * .1, p.z - C * 4], dt, { k: 2, zoom: .85 }); return; } face(V.w); return true; } // จากยอดหินเห็นป่าทั้งผืน
  // ได้กลิ่นบ้าน → วิ่งไป → จอมืด ย้ายไปทุ่งบ้านเกิด → เดินออกจากป่าเห็นทุ่ง
  function back(dt) { const h = height(p.x, p.z); if (once(.4, dt)) me.idle.play('wind');
    if (t < 4.4) return void dir.shot('sense', pos(V.a + t * .015, 1.3, .36), [p.x - Math.sin(p.face) * .15, h + .34, p.z - Math.cos(p.face) * .15], dt, { zoom: 1.3 });
    if (!moved) { const q = ss(4.4, 5.4, t) * 2.1; walk.dash = { x: -Math.sin(p.face) * q, z: -Math.cos(p.face) * q }; if (dir.name !== 'run') V.r = pos(V.b, 1.7, .42); dir.shot('run', V.r, [p.x, h + .4, p.z], dt, { zoom: 1 }); if (t > 6.6) api.black = 1.6; if (t > 7.7) { moved = true; walk.dash = null; dir.end(p.face); next('home'); V.f = p.face; V.p = [p.x, p.z]; } return; }
    if (t > 8.2) api.black = 0; const q = t < 12.6 ? 1.1 * ss(8, 8.6, t) * (1 - ss(11.4, 12.4, t)) : 0; walk.dash = q ? { x: -Math.sin(V.f) * q, z: -Math.cos(V.f) * q } : null; const s = Math.sin(V.f), c = Math.cos(V.f), up = ss(8, 13, t); dir.shot('meadow', dir.ground(V.p[0] + s * 1.3 + c * .8, V.p[1] + c * 1.3 - s * .8, .6 + up * .9), [V.p[0] - s * 7, height(V.p[0] - s * 7, V.p[1] - c * 7) + .7, V.p[1] - c * 7], dt, { zoom: tall() ? .9 : 1.05 }); return t > 13.6; }
  // ที่นอนว่างเปล่า: วางกิ่งไม้ → เงยมองหา → ทุ่งกว้าง เรดอยู่ตัวเดียว เรียกแล้วเงียบ
  function empty(dt) { const h = height(p.x, p.z), D = HOME.den; api.nose = t < 3.4; if (once(4.4, dt)) me.idle.play('tilt'); if (once(5.4, dt)) yip(.07); if (once(10.2, dt)) yip(.03); if (once(9, dt)) me.idle.play('sit'); if (once(14.6, dt)) me.idle.play('stand'); api.low = t > 7.2 && t < 14.6 ? 1 : 0;
    if (t < 4.3) dir.shot('drop', pos(V.a + t * .02, 1.35, .42), [p.x - Math.sin(p.face) * .3, h + .13, p.z - Math.cos(p.face) * .3], dt, { zoom: 1.15 });
    else if (t < 8.8) dir.shot('look', pos(V.d, 1.15, .35), [p.x - Math.sin(p.face) * .14, h + .34, p.z - Math.cos(p.face) * .14], dt, { zoom: 1.3 });
    else if (t < 15) { const q = t - 8.8; dir.shot('alone', dir.ground(p.x - Math.sin(V.c) * (3.4 + q * .42), p.z - Math.cos(V.c) * (3.4 + q * .42), .8 + q * .16), [p.x, h + .6, p.z], dt, { zoom: 1 }); } else { if (dir.name !== 'next') { p.x = D.x - Math.sin(V.c) * 2.4; p.z = D.z - Math.cos(V.c) * 2.4; p.y = height(p.x, p.z); turn(); face(V.w + 1.1); } return next1(dt, 15); } }
  // รอยเล็บแม่ → ได้กลิ่นตัวล่า → ออกเดินทางขึ้นต้นน้ำ → จอมืด ขึ้นบทที่ 2
  function mark(dt) { if (moved) { if (t > 21.8) { title(); return true; } return; } const h = height(p.x, p.z), C = V.TH.c; api.nose = t > .8 && t < 8.2; if (once(7.6, dt)) howl(.05); if (once(8.6, dt)) me.idle.play('wind'); api.low = t > 10.4 && t < 11.8 ? .7 : 0;
    if (t < 4.2) dir.shot('claw', pos(V.a + t * .02, .85, .44), [C[0] * .7 + p.x * .3, C[1] - .12, C[2] * .7 + p.z * .3], dt, { zoom: tall() ? 1.05 : 1.45 });
    else if (t < 8.2) along(V.TR, -.9 + (t - 4.2) * .5, V.TR.d[0] * V.TH.dz - V.TR.d[1] * V.TH.dx > 0 ? 1 : -1, dt);
    else if (t < 11.8) dir.shot('smell', pos(V.b, 1.15, .36), [p.x - Math.sin(p.face) * .12, h + .35, p.z - Math.cos(p.face) * .12], dt, { zoom: 1.25 });
    else { if (dir.name !== 'leave') { const [a, x, z] = V.l; p.x = x; p.z = z; p.y = height(x, z); face(V.d); V.q = pos(a, 2.3, .5); } const q = 1.5 * ss(12, 12.8, t); walk.dash = { x: -Math.sin(V.d) * q, z: -Math.cos(V.d) * q }; dir.shot('leave', V.q, [p.x, h + .5, p.z], dt, { zoom: 1 }); }
    if (t > 16.2) api.black = 1.5; if (t > 17.4) { walk.dash = null; moved = true; dir.end(p.face); next('chapter'); title('บทที่ 2', 'สะพานขาด'); } }
  // จบบทที่ 2: หลังม่านน้ำ → ลมจากถ้ำ → เดินเข้าไปในความมืด
  // หนีทัน: พุ่งลอดม่านน้ำเข้าหลังผา → ตาคู่นั้นหยุดอยู่นอกม่านน้ำ → จอมืด เช้าแล้วมันไปแล้ว
  function hide(dt) { const X = fallsX(), q = ss(0, 1.5, t), g = height(p.x, p.z); p.x = V.x + (X - 1.1 - V.x) * q; p.z = V.z + (FALLS.z - 3.1 - V.z) * q; p.y = g; face(t < 1.9 ? Math.atan2(-(X - 1.1 - V.x), -(FALLS.z - 3.1 - V.z)) : Math.PI - .5); api.low = t > 2.4 ? 1 : 0; const M = wolfAt; if (M) M(X + 2.75 - ss(3.4, 6, t) * .35, FALLS.z + 2.5, p, dt); if (once(1.1, dt)) walk.sfx({ noise: 1, f: 1500, to: 500, d: .8, v: .12 }); if (once(3, dt)) walk.sfx({ f: 100, to: 64, d: 1.4, v: .10, type: 'sawtooth', vib: 14 });
    if (t < 2.3) dir.shot('burst', dir.ground(X - 1.9, FALLS.z - 4.2, .5), [p.x, g + .3, p.z], dt, { k: 5 }); else dir.shot('eyes', dir.ground(X - 1.7, FALLS.z - 4.1, .42), [X + 1.9, height(X, FALLS.z - 3) + .6, FALLS.z + 2.5], dt, { zoom: 1.15 });
    if (t > 6.6) api.black = 1.6; if (t > 7.8) { V.chase = false; api.black = 0; api.low = 0; api.gone?.(); t = 0; dir.end(0); dawn(); } }
  // ทางแยก (ไม่มีคำบอก): กล้องพาดูทีละทาง ขอนไม้ → ก้นหุบกับรอยเท้าใหญ่ → ป่าฝั่งตะวันตก → กลับมาข้างหลังน้อง
  function fork(dt) { const X = streamX(-300), g = (x, z, h) => [x, height(x, z) + h, z]; if (once(.2, dt)) me.idle.play('wind');
    if (t < 3.8) { const z = -309 - t * .9, x = streamX(z) + 6.5; dir.shot('log', g(x, z, 2.5), g(streamX(FALLS.log) + 1, FALLS.log, 4.6).map((v, i) => i === 1 ? 5.6 : v), dt, { zoom: 1.7 }); }
    else if (t < 7.4) { const q = V.S1?.[1]?.p || [runX(-308), -308], z = q[1] + 1.9 - (t - 3.8) * .45; if (once(5, dt)) howl(.04, 200); dir.shot('gorge', g(q[0] + .5, z, .62), [runX(-320), .15, q[1] - 6], dt, { zoom: 1.05 }); }
    else if (t < 10.8) { const s = (t - 7.4) * .5, L = V.S3 || [], i = L.findIndex(q => q.k === 'grass'), a = L[i]?.p || [X - 9, -296], b = L[i + 1]?.p || [X - 16, -296], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, dx = (b[0] - a[0]) / l, dz = (b[1] - a[1]) / l; dir.shot('wood', dir.clear(g(a[0] - dx * (2.6 - s) - dz * .5, a[1] - dz * (2.6 - s) + dx * .5, .95), g(a[0], a[1], .3)), g(a[0] + dx * 3.5, a[1] + dz * 3.5, .1), dt, { zoom: 1 }); }
    else return next1(dt, 10.8); }
  function two(dt) { if (V.chase) return hide(dt); if (t >= 4.6 && t - dt < 4.6) me.idle.play('wind'); const X = p.x, h = height(p.x, p.z); if (t < 5) dir.shot('veil', dir.ground(X + .75 - t * .05, FALLS.z - 5.3, .42), [X - .1, h + .55, p.z + 1.2], dt, { zoom: 1 });
    else if (t < 9) dir.shot('breath', dir.ground(X + .55, p.z - 1.05, .33), [X, h + .33, p.z - .12], dt, { zoom: 1.3 });
    else { walk.dash = t < 14.8 ? { x: (fallsX() - .5 - p.x) * .4, z: -.85 * ss(9.6, 10.6, t) } : null; dir.shot('dark', dir.ground(fallsX() - .1, FALLS.z - 1.2, .55), [X, h + .42, p.z - 1.4], dt, { zoom: 1.1, k: 1.6 }); }
    if (t > 13) api.black = 1.3; if (t > 15.2) return true; }
  // ปากถ้ำหลังม่านน้ำ: เงามืดแนบไปกับผิวผา ขอบไม่เรียบ
  { const N = 26, g = new THREE.PlaneGeometry(1, 1, N, N), P = g.attributes.position, U = g.attributes.uv, X = fallsX() - .5, y0 = height(X, FALLS.z - 3.4); for (let i = 0; i < P.count; i++) { const x = X + (U.getX(i) - .5) * 3.1, y = y0 + U.getY(i) * 2.3; let z = FALLS.z - 5; for (let n = 0; n < 160 && height(x, z) < y; n++) z -= .04; P.setXYZ(i, x, Math.max(y, height(x, z + .08) + .02), z + .09); } g.computeVertexNormals(); g.computeBoundingSphere();
    const m = new THREE.Mesh(g, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4, vertexShader: 'varying vec2 u;void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: `varying vec2 u;float h(vec2 p){return fract(sin(dot(p,vec2(12.98,78.23)))*43758.5);}float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
      void main(){vec2 q=vec2((u.x-.5)*2.,max(0.,u.y-.02)*1.08);q.x*=1.12+.25*u.y;float e=length(vec2(q.x,q.y))+(n(u*9.)-.5)*.16+(n(u*28.)-.5)*.06;float a=1.-smoothstep(.70,.86,e);a*=smoothstep(.0,.05,u.y);if(a<.01)discard;gl_FragColor=vec4(vec3(.004,.005,.006),a*.985);}` })); m.renderOrder = 2; api.mouth = m; scene.add(m); }
  api.tick = dt => { t += dt; me.idle.low = api.low; walk.lock = true; walk.dash = null; if ({ trace, back, empty, mark, fork, two }[k](dt)) { const q = k; api.stop(); next(q === 'two' ? 'end' : q); } };
  api.stop = () => { if (!k) return; k = ''; api.black = 0; api.nose = false; api.low = me.idle.low = 0; title(); walk.dash = null; dir.end(p.face); };
  return api; }
