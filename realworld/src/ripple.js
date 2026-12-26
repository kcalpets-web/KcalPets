// คลื่นบนผิวน้ำตอนเรดเดิน: ทุกก้าวในน้ำหย่อนวงคลื่นหนึ่งวง วงซ้อนกันเป็นรอยตามหลังเอง · วาดใน post.js (ฟังก์ชัน wake)
export const RN = 14; const SIDE = [[.05, -.13], [-.05, .15], [-.05, -.13], [.05, .15]];
export function makeRipple({ walk, post, height }) { const U = post.lit.uniforms, rp = U.rp.value, p = walk.p; let i = 0, go = 0, idle = .4, foot = 0, air = 0, live = 0;
  const drop = (x, z, s) => { if (height(x, z) > -.01) return; rp[i].set(x, z, 0, s); i = (i + 1) % RN; live = 3; };
  return { drop, tick(dt) { if (live > 0) { live -= dt; for (const r of rp) if (r.w > 0 && (r.z += dt) > 2.6) r.w = 0; else if (r.w > 0) r.y += dt * .10; } U.rpc.value.set(p.x, p.z, live > 0 ? 1 : 0);
    const inW = height(p.x, p.z) < -.01 && p.y < .3 && !(walk.rock && p.y > -.04), sn = Math.sin(p.face ?? p.yaw), cs = Math.cos(p.face ?? p.yaw), v = Math.hypot(p.vx, p.vz), paw = s => { const [a, b] = SIDE[foot++ % 4]; drop(p.x + a * cs + b * sn, p.z - a * sn + b * cs, s); };
    if (walk.lift > .02 || walk.fall) { air = 1; return; } if (!inW) { air = 0; return; }
    if (air) { air = 0; drop(p.x, p.z, 2.4); paw(1.5); paw(1.5); go = 0; return; } // กระโดดลงน้ำ
    if (v > .15) { idle = .5; if ((go += v * dt) > .20) { go = 0; paw(Math.min(1.5, .7 + v * .32)); } } else if ((idle -= dt) < 0) { idle = 1.1 + Math.random() * 1.2; paw(.32); } } }; }
