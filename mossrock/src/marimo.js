/* มอสบนหิน v0.8 — ภาพมาริโมะ + โหลน้ำ (ต้นแบบ tools/art/marimo.html)
   makeMarimo({r,seed}).set({brown,pale,flat}) · makeWaterJar().setClean(0..1) */
import { THREE, C, dice, fbm } from './real.js';
const UP = new THREE.Vector3(0, 1, 0), fil = new THREE.ConeGeometry(1, 1, 4).translate(0, .5, 0);
const filMat = new THREE.MeshPhysicalMaterial({ roughness: .9, sheen: 1, sheenRoughness: .5, sheenColor: C('#b8e08a') });
const GREEN = ['#14361a', '#1c4520', '#265427', '#30632c', '#3f7433'].map(C), BROWN = ['#4a3a1c', '#5e4822', '#735a2b', '#86683a', '#9a7a48'].map(C), PALE = ['#6f8f5a', '#87a46f', '#a0b986', '#bccd9f', '#d5dfbb'].map(C);

export function makeMarimo({ r = .2, seed = 1 } = {}) {
  const g = new THREE.Group(), rnd = dice(seed * 13 + 1);
  const coreMat = new THREE.MeshPhysicalMaterial({ color: '#163a1a', roughness: 1 }), core = new THREE.Mesh(new THREE.SphereGeometry(r * .93, 40, 28), coreMat); core.castShadow = true; g.add(core);
  const N = Math.round(12000 * (r / .22) ** 2), im = new THREE.InstancedMesh(fil, filMat, N); im.castShadow = true; g.add(im);
  const F = [];   /* เส้นสาหร่าย: ทิศ · ทิศเส้น · ขนาด · ค่าสุ่มสำหรับสี */
  for (let i = 0; i < N; i++) {
    const d = new THREE.Vector3(); do d.set(rnd() * 2 - 1, rnd() * 2 - 1, rnd() * 2 - 1); while (d.lengthSq() > 1 || d.lengthSq() < .05); d.normalize();
    const dir = d.clone().add(new THREE.Vector3(rnd() - .5, rnd() - .5, rnd() - .5).multiplyScalar(.6)).normalize();
    F.push({ d, q: new THREE.Quaternion().setFromUnitVectors(UP, dir), bump: 1 + .05 * (fbm(d.x * 3 + seed, d.y * 3, d.z * 3, 3) - .5), len: r * (.05 + .05 * rnd()), wd: .003 + .002 * rnd(), k: Math.min(4, Math.floor(rnd() * 3 + (d.y > .3 ? 1.5 : 0))), spot: fbm(d.x * 2.5 + seed, d.y * 2.5, d.z * 2.5, 3), j: rnd() });
  }
  const M = new THREE.Matrix4(), p = new THREE.Vector3(), s = new THREE.Vector3(), c = new THREE.Color();
  let key = '';
  function set({ brown = 0, pale = 0, flat = 0 } = {}) {
    const k = [brown, pale, flat].map(v => Math.round(v * 20)).join(); if (k === key) return; key = k;
    const fy = 1 - .22 * flat; core.scale.y = fy;
    for (let i = 0; i < N; i++) {
      const f = F[i]; p.set(f.d.x * r * .94 * f.bump, f.d.y * r * .94 * f.bump * fy, f.d.z * r * .94 * f.bump);
      M.compose(p, f.q, s.set(f.wd, f.len, f.wd)); im.setMatrixAt(i, M);
      c.copy(GREEN[f.k]);
      if (pale > 0 && f.d.y > .55 - pale * 1.2 + (f.j - .5) * .5) c.lerp(PALE[f.k], Math.min(1, pale * 1.4));   /* ซีดจากด้านบน (ด้านที่โดนแสง) */
      if (brown > 0 && f.spot > .45 - brown * .45 + f.j * .06) c.copy(BROWN[f.k]);   /* จุดน้ำตาลขยายตามค่า */
      if (flat > .3 && f.d.y < -.75 + flat * .45 + (f.j - .5) * .3) c.lerp(BROWN[f.k], .8);   /* ก้นแบนไม่ได้แสง: คล้ำ */
      im.setColorAt(i, c);
    }
    im.instanceMatrix.needsUpdate = true; im.instanceColor.needsUpdate = true; coreMat.color.set(pale > .5 ? '#5d7a48' : '#163a1a');
  }
  set(); return { group: g, set, r };
}

/* โหลน้ำ: แก้วทรงกระบอก · น้ำใสอมเขียว (ขุ่นเมื่อสกปรก) · ทรายขาว + กรวด · ฝาไม้ก๊อกวางข้าง */
export const WJ = { r: .62, h: 1.5, water: 1.18, sand: .11 };
export function makeWaterJar() {
  const g = new THREE.Group(), JR = WJ.r, JH = WJ.h, WL = WJ.water;
  const glass = new THREE.MeshPhysicalMaterial({ color: '#eaf7f3', roughness: .03, clearcoat: 1, clearcoatRoughness: .02, transparent: true, opacity: .16, side: THREE.DoubleSide, depthWrite: false });
  const water = new THREE.MeshPhysicalMaterial({ color: '#bfe0d6', roughness: .05, transparent: true, opacity: .18, side: THREE.DoubleSide, depthWrite: false });
  const surfM = new THREE.MeshPhysicalMaterial({ color: '#d9efe8', roughness: .02, transparent: true, opacity: .35, clearcoat: 1, side: THREE.DoubleSide, depthWrite: false });
  g.add(new THREE.Mesh(new THREE.LatheGeometry([[0, 0], [JR, 0], [JR + .02, .03], [JR + .02, JH], [JR - .03, JH + .02]].map(([x, y]) => new THREE.Vector2(x, y)), 72), glass));
  const w = new THREE.Mesh(new THREE.CylinderGeometry(JR - .01, JR - .01, WL - .02, 64, 1, true), water); w.position.y = WL / 2 + .01; g.add(w);
  const surf = new THREE.Mesh(new THREE.CircleGeometry(JR - .01, 64), surfM); surf.rotation.x = -Math.PI / 2; surf.position.y = WL; g.add(surf);
  const sand = new THREE.Mesh(new THREE.CylinderGeometry(JR - .01, JR - .01, .1, 64), new THREE.MeshPhysicalMaterial({ color: '#e4ddcd', roughness: 1 })); sand.position.y = .06; sand.receiveShadow = true; g.add(sand);
  const r = dice(4), pg = new THREE.IcosahedronGeometry(1, 1);
  for (let i = 0; i < 50; i++) { const a = r() * 6.28, dd = (JR - .08) * Math.sqrt(r()), s = .015 + r() * .03, m = new THREE.Mesh(pg, new THREE.MeshPhysicalMaterial({ color: ['#cfc8bb', '#a8a397', '#e9e4d8', '#8b8f8c'][i % 4], roughness: .8 })); m.scale.set(s * 1.2, s * .7, s); m.position.set(Math.cos(a) * dd, WJ.sand + s * .3, Math.sin(a) * dd); m.castShadow = true; g.add(m) }
  const cork = new THREE.Mesh(new THREE.CylinderGeometry(.6, .57, .2, 48), new THREE.MeshPhysicalMaterial({ color: '#b98d5e', roughness: .95 })); cork.position.set(.95, .1, -.55); cork.castShadow = true; g.add(cork);
  const bubM = new THREE.MeshPhysicalMaterial({ color: '#ffffff', roughness: .05, transparent: true, opacity: .55, clearcoat: 1 }), bubbles = new THREE.Group(); g.add(bubbles);
  for (let i = 0; i < 24; i++) { const d = new THREE.Vector3(r() - .5, r() - .7, r() - .5).normalize(), s = .007 + r() * .012, m = new THREE.Mesh(new THREE.SphereGeometry(s, 8, 6), bubM); m.position.copy(d); bubbles.add(m) }
  /* clean 1 = ใส · 0 = ขุ่นเขียวเหลือง */
  const CL = C('#bfe0d6'), DT = C('#a9b46a');
  function setClean(v) { water.color.copy(CL).lerp(DT, 1 - v); water.opacity = .18 + .32 * (1 - v); surfM.color.copy(C('#d9efe8')).lerp(DT, (1 - v) * .7) }
  /* ฟองเกาะลูกที่ลอย: ball = {group, r} หรือ null */
  function setBubbles(ball) { bubbles.visible = !!ball; if (ball) { bubbles.position.copy(ball.group.position); bubbles.scale.setScalar(ball.r * 1.08) } }
  return { group: g, setClean, setBubbles };
}
