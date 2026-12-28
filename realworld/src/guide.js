// กล้องตอนผู้เล่นบังคับน้อง (ผู้ออกแบบสั่ง 27 ธ.ค. 2026): 3 แบบเท่านั้น
//   หลังระยะกลาง = มุมหลัก หันตามทางให้เองช้า ๆ (walk.guide) ลากดูรอบ ๆ ได้เสมอ · อิสระ = ลานกว้าง กล้องถอยกว้างขึ้น (me.wide) · ผ่านสายตา = มุดลอด (me.peek)
//   ห้ามหันมาเห็นหน้าน้องตอนผู้เล่นบังคับอยู่ · มุมหนังใช้เฉพาะตอน walk.lock
import { rimX } from './world.js';
const wrap = a => Math.atan2(Math.sin(a), Math.cos(a));
// ลานกว้าง: [ช่วงของเรื่อง, x, z, รัศมี]
export const OPEN = [[0, 3.2, 7, 4], [1, 7, -27, 3.5], [2, 22.9, -61.2, 3], [2, 6, -90.5, 4], [3, 20.5, -101.5, 5], [3, 26, -116, 5], [4, 1, -154, 6], [4, -1.5, -174, 6], [4, 35, -209, 5], [5, 25, 180, 40], [6, 25, 180, 40], [9, rimX(-1, -392) - 3.5, -392, 7]];
export function makeGuide({ me, walk, solid }) {
  const p = walk.p, api = { idle: 0, hints: 0 }; let next = 6, stuck = 0;
  const clear = q => { const l = Math.hypot(q[0] - p.x, q[1] - p.z), n = Math.ceil(l / .4); for (let i = 1; i <= n; i++) { const x = p.x + (q[0] - p.x) * i / n, z = p.z + (q[1] - p.z) * i / n; if (solid.near(x, z, o => Math.hypot(o[0] - x, o[1] - z) < o[2] * (o[3] ? .8 : 1) + .15)) return false; } return true; };
  const point = (tr, m) => { let k = 0; while (k < tr.length - 2 && tr.cum[k + 1] < m) k++; const u = Math.min(1, Math.max(0, (m - tr.cum[k]) / (tr.cum[k + 1] - tr.cum[k] || 1))); return [tr[k][0] + (tr[k + 1][0] - tr[k][0]) * u, tr[k][1] + (tr[k + 1][1] - tr[k][1]) * u]; };
  let T = null, P = 0; api.way = () => { if (!T) return null; for (let a = 6; a >= 2.5; a -= .5) { const q = point(T, Math.min(T.cum[T.length - 1], P + a)); if (clear(q)) return Math.atan2(p.x - q[0], p.z - q[1]); } return null; };
  api.tick = (dt, step, tr, prog) => { T = tr.length > 2 ? tr : null; P = prog; if (api.off) return; me.wide = OPEN.some(o => o[0] === step && Math.hypot(p.x - o[1], p.z - o[2]) < o[3]) ? 1 : 0; if (tr.length < 3) return; const L = tr.cum[tr.length - 1]; stuck = walk.raw && Math.hypot(...walk.raw) > .3 && walk.moving < .25 && !walk.hop ? stuck + dt : Math.max(0, stuck - dt * 1.5); let q = null; for (let a = 5; a >= (stuck > .6 ? -4 : 1.5); a -= .5) { q = point(tr, Math.max(0, Math.min(L, prog + a))); if (clear(q)) break; } /* จุดไกลสุดบนทางที่เดินตรงไปถึงได้ ไม่ตัดโค้งชนหิน */ const dx = q[0] - p.x, dz = q[1] - p.z; if (Math.hypot(dx, dz) < .8) return; const yaw = Math.atan2(-dx, -dz);
    // หยุดนานหรือไปไม่ถูก: น้องหันหน้าไปทางที่ถูก สูดลม แล้วกล้องหันตาม (ไม่มีข้อความ)
    if (walk.moving > .15 || walk.hop || me.nose) { api.idle = 0; next = 6; } else api.idle += dt; const hint = api.idle > 5; if (hint) { if (!me.idle.down) p.face += wrap(yaw - p.face) * (1 - Math.exp(-dt * 2.2)); if (api.idle > next) { next += 15; api.hints++; me.idle.play('wind'); } }
    walk.guide = { yaw, hold: hint }; };
  return api; }
