// มุมสวยระหว่างเดิน: ถึงจุดแล้วกล้องล็อกมุมกว้างให้เห็นทั้งน้องและสถานที่ ผู้เล่นยังเดินได้ ครบเวลาแล้วคืนกล้อง (จุดละครั้งต่อเซฟ) · log = ล็อกตลอดที่อยู่บนขอนไม้
import { height, rimX, streamX, fallsX, FALLS } from './world.js';
import { makeDirector } from './director.js';
// fix = กล้องตั้งนิ่ง (เหมือนกล้องวงจรปิด) น้องเดินห่างออกไปจนตัวเล็กลง โลกกว้างขึ้น: [{ c กล้อง [x, สูงจากพื้น, z], at มองไป, to ตัดไปมุมถัดไปเมื่อน้องห่างเท่านี้ }]
// from = ช่วงของเรื่อง · x,z,r = จุดที่เริ่ม · to = สิ่งที่อยากให้เห็น [x, สูงจากพื้น, z] · d,h = กล้องห่าง/สูง · s = วินาที
export const VIEWS = [
  { k: 'rocks', from: [1], x: 19.5, z: -53, r: 4, to: [25, 1, -66], d: 2.6, h: .8, s: 4.5 },
  { k: 'pool', from: [2], x: 14.5, z: -85, r: 4, to: [2, .3, -99], d: 2.4, h: .6, s: 5 },
  { k: 'giant', from: [3], x: 22, z: -108, r: 3.6, to: [28, 5.5, -122], d: 2.3, h: .4, s: 5, zoom: .85 },
  { k: 'alone', from: [7], x: 4.1, z: -162, r: 2.2, s: 16, fix: [{ c: [4.4, .45, -159.6], at: [4.6, 1.9, -172], to: 7 }, { c: [4.6, 3.6, -159.6], at: [3.7, .2, -170.5], to: 14, zoom: 1.25 }] },
  { k: 'falls', from: [9], x: rimX(-1, -392) - 3.5, z: -392, r: 5, to: [fallsX(), 3, FALLS.z], d: 2.7, h: 1.0, s: 5.5 } ];
export function makeViews({ me, walk, post, solid, camera }) {
  const dir = makeDirector({ me, walk, post, solid, camera }), p = walk.p, api = { VIEWS, get on() { return !!cur; }, get name() { return cur?.k || ''; } }; let cur = null, t = 0, V = null;
  const g = (x, z, h) => height(x, z) + h;
  // นับสิ่งที่บังระหว่างกล้องกับจุดที่มอง
  const block = (a, b) => { const d = Math.hypot(b[0] - a[0], b[2] - a[2]), n = Math.ceil(d / .5); let c = 0; for (let i = 1; i < n; i++) { const u = i / n, x = a[0] + (b[0] - a[0]) * u, z = a[2] + (b[2] - a[2]) * u, y = a[1] + (b[1] - a[1]) * u; if (height(x, z) > y) c += 2; if (solid.near(x, z, o => Math.hypot(o[0] - x, o[1] - z) < o[2] * (o[3] ? .8 : 1) + .2 && (o[3] || y < height(o[0], o[1]) + o[2]))) c++; } return c; };
  function plan(v) { const L = [v.to[0], g(v.to[0], v.to[2], v.to[1]), v.to[2]], a0 = Math.atan2(p.x - L[0], p.z - L[2]), me0 = [p.x, p.y + .35, p.z]; let best = null, B = 1e9; for (let i = 0; i < 9; i++) for (const s of i ? [1, -1] : [1]) for (const d of [v.d, v.d * .75]) { const a = a0 + s * i * .13, x = p.x + Math.sin(a) * d, z = p.z + Math.cos(a) * d, c = [x, Math.max(g(x, z, v.h), p.y + .3), z], q = block(c, me0) * 4 + block(c, L) * .7 + i * .35 + (d < v.d ? .4 : 0) + (solid.near(x, z, o => Math.hypot(o[0] - x, o[1] - z) < o[2] + .4) ? 20 : 0); if (q < B) { B = q; best = c; } } return { c: best, L, B }; }
  api.stop = () => { if (!cur) return; const lg = cur.k === 'log'; cur = null; dir.end(p.face); if (lg) p.pitch = -.08; };
  // ok = ไม่มีอันตราย/คัตซีน
  api.tick = (dt, S, ok) => { if (api.off) return; const log = walk.deck?.k === 'log' && ok;
    if (cur?.k === 'log') { if (!log) { if ((t += dt) > .35 || !ok) api.stop(); } else t = 0; }
    else if (cur?.fix) { t += dt; const F = cur.fix[V.n], l = Math.hypot(p.x - F.c[0], p.z - F.c[2]), f = Math.hypot(F.at[0] - F.c[0], F.at[2] - F.c[2]), ahead = ((p.x - F.c[0]) * (F.at[0] - F.c[0]) + (p.z - F.c[2]) * (F.at[2] - F.c[2])) / f; V.idle = walk.moving > .3 ? 0 : (V.idle || 0) + dt; if (!ok || log || t > cur.s || V.idle > 3 || ahead < 1.2) api.stop(); else if (l > F.to && ++V.n >= cur.fix.length) api.stop(); }
    else if (cur) { t += dt; if (!ok || log || t > cur.s || Math.hypot(p.x - V.c[0], p.z - V.c[2]) > 11) api.stop(); }
    if (!cur && ok) { if (log) { cur = { k: 'log' }; t = 0; } else for (const v of VIEWS) if (v.from.includes(S.step) && !S['v_' + v.k] && Math.hypot(p.x - v.x, p.z - v.z) < v.r && walk.moving > .3) { S['v_' + v.k] = 1; if (v.fix) { const F = v.fix[0], q = Math.hypot(F.at[0] - F.c[0], F.at[2] - F.c[2]); if (((p.x - F.c[0]) * (F.at[0] - F.c[0]) + (p.z - F.c[2]) * (F.at[2] - F.c[2])) / q < 1.7) { S['v_' + v.k] = 0; continue; } /* รอให้น้องเดินพ้นหน้ากล้องก่อน */ cur = v; V = { n: 0 }; t = 0; break; } V = plan(v); if (V.B > 14) continue; cur = v; V.p = [p.x, p.z]; t = 0; break; } }
    if (!cur) return;
    if (cur.k === 'log') { const z = FALLS.log; dir.shot('v_log', [p.x * .75 + streamX(z) * .25 + .6, p.y + 1.25, z + 4.6], [p.x * .85 + streamX(z) * .15, p.y - .1, z - 2], dt, { k: 3.5 }); return; }
    if (cur.fix) { const F = cur.fix[V.n]; dir.shot('v_' + cur.k + V.n, [F.c[0], g(F.c[0], F.c[2], F.c[1]), F.c[2]], [F.at[0], g(F.c[0], F.c[2], F.at[1]), F.at[2]], dt, { zoom: F.zoom || 1 }); return; }
    const u = Math.min(1, t / cur.s), f = .72, x = V.c[0] + (p.x - V.p[0]) * f, z = V.c[2] + (p.z - V.p[1]) * f, l = Math.hypot(V.L[0] - p.x, V.L[2] - p.z) || 1, m = Math.min(3, l), up = Math.min(.5, Math.max(-.2, (V.L[1] - p.y) * .12)); /* กล้องค่อย ๆ ตามไปช้ากว่าน้อง */ dir.shot('v_' + cur.k, dir.clear([x, Math.max(g(x, z, cur.h + u * .3), p.y + .25), z], [p.x, 0, p.z]), [p.x + (V.L[0] - p.x) / l * m * .5, p.y + .22 + up, p.z + (V.L[2] - p.z) / l * m * .5], dt, { k: 2.4, zoom: cur.zoom || 1 }); };
  api.camera = dir; return api; }
