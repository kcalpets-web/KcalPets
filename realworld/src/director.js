// ผู้กำกับกล้อง: ทุกฉากกำหนดมุมเอง ผู้เล่นคุมแค่ตัวน้อง (ผู้ออกแบบเลือก) · shot(ชื่อ, กล้องอยู่, มองไป, dt, {k ความไว, zoom มุมแคบ, eye ผ่านตาน้อง})
// เปลี่ยนชื่อ = ตัดภาพ · ชื่อเดิม = ไหลตามแบบนุ่ม · walk.eye ให้ทิศนิ้วอิงกล้องนั้น (ตัดมุมแล้ววิ่งทิศเดิมต่อ ดู aim ใน walk.js)
import { height } from './world.js';
export function makeDirector({ me, walk, post, solid, camera }) {
  const FIT = new Set(['wide', 'family', 'hug', 'invite', 'gone', 'sky', 'vine', 'last', 'rest']); // จอแนวตั้ง: ถอยกล้องให้เห็นครบทุกตัว
  let name = '', c = null, t = 0; const d = { shake: 0, get name() { return name; },
    ground: (x, z, h) => [x, Math.max(height(x, z) + h, .2), z],
    shot(n, pos, at, dt, { k = 3.2, zoom = 1, eye = false, hold = false } = {}) { if (camera.aspect < .8 && FIT.has(n)) { const f = n === 'wide' || n === 'gone' ? 1.12 : 1.4, q = pos.map((v, i) => at[i] + (v - at[i]) * f); pos = [q[0], Math.max(q[1], height(q[0], q[2]) + .2), q[2]]; zoom = 1; } t += dt; d.shake *= Math.exp(-dt * 2.6); const cut = n !== name; if (cut) { name = n; c = { p: [...pos], at: [...at] }; } else { const e = 1 - Math.exp(-dt * k); for (let i = 0; i < 3; i++) { c.p[i] += (pos[i] - c.p[i]) * e; c.at[i] += (at[i] - c.at[i]) * e; } }
      const o = me.cine = { p: [...c.p], at: [...c.at], zoom, eye }; if (hold) { /* น้องต้องอยู่ในจอ: จอแคบแล้วน้องใกล้ขอบ หันกล้องตามแค่ส่วนที่เกิน */ const X = c.at[0] - c.p[0], Z = c.at[2] - c.p[2], half = Math.atan(Math.tan(camera.fov * Math.PI / 360) * camera.aspect) * .6, w0 = Math.atan2(walk.p.x - c.p[0], walk.p.z - c.p[2]) - Math.atan2(X, Z), w = Math.atan2(Math.sin(w0), Math.cos(w0)), e = Math.sign(w) * Math.min(1, Math.max(0, Math.abs(w) - half)), s = Math.sin(e), q = Math.cos(e); o.at[0] = c.p[0] + X * q + Z * s; o.at[2] = c.p[2] + Z * q - X * s; } if (d.shake > .001) for (let i = 0; i < 3; i++) o.at[i] += Math.sin(t * (41 + i * 13)) * d.shake; walk.eye = Math.atan2(-(c.at[0] - c.p[0]), -(c.at[2] - c.p[2])); if (cut) { me.show(); post.cut(); walk.refresh(); } },
    // กล้องต้องไม่จมในต้นไม้หรือหิน: ขยับเข้าหาจุดที่มองจนพ้น
    clear(pos, at) { for (let i = 0; i <= 8; i++) { const u = i / 10, x = pos[0] + (at[0] - pos[0]) * u, z = pos[2] + (at[2] - pos[2]) * u; if (!solid.near(x, z, o => Math.hypot(o[0] - x, o[1] - z) < o[2] * (o[3] ? .8 : 1.1) + .25)) return i ? d.ground(x, z, pos[1] - height(pos[0], pos[2])) : pos; } return pos; },
    forget() { name = ''; c = null; }, // ฉากอื่นรับกล้องต่อแล้ว ไม่ต้องคืน
    end(yaw) { if (!name) return; name = ''; c = null; me.cine = null; walk.eye = null; d.shake = 0; if (yaw !== undefined) walk.p.yaw = yaw; me.show(); post.cut(); walk.refresh(); } };
  return d; }
