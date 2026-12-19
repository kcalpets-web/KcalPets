/* มอสบนหิน — หินดินปั้น 1 ก้อน + มอสที่โตตามขั้น (ใช้ร่วมกันทุกหน้า)
   makeRock({ seed, kind, size }) → { group, grow(stage, mood) }  · หน่วย: หินกว้างราว 2.5 × size */
import * as THREE from '../lib/three.module.min.js';
export { THREE };

export const C = h => new THREE.Color(h);
const sm = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t) };
export const MAT = new THREE.MeshPhysicalMaterial({ vertexColors: true, roughness: .82, sheen: .5, sheenRoughness: .5, sheenColor: C('#fff3e6') });
export const noise = (v, f, s) => (Math.sin(3 * f * v.x + s) + Math.sin(3.7 * f * v.y + s * 2.1) + Math.sin(2.9 * f * v.z + 2 * v.x + s * 3.3)) / 3;
export function blobGeo(lo, hi, A = .05, f = 1.2, seed = 1, seg = 32) {
  const g = new THREE.SphereGeometry(1, seg, Math.round(seg * .7)), p = g.attributes.position, col = [], L = C(lo), H = C(hi), v = new THREE.Vector3(), c = new THREE.Color();
  for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i).normalize(); const n = noise(v, f, seed); p.setXYZ(i, v.x * (1 + A * n), v.y * (1 + A * n), v.z * (1 + A * n)); c.copy(L).lerp(H, sm(-.6, .9, v.y + .25 * n)); col.push(c.r, c.g, c.b) }
  g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.computeVertexNormals(); return g;
}
export const dice = seed => () => (seed = (seed * 16807) % 2147483647) / 2147483647;

/* ชนิดหิน: สีล่าง สีบน สีจุด ความขรุขระ */
export const KINDS = {
  river: { name: 'หินแม่น้ำ', lo: '#6f7c80', hi: '#b9c4c6', spot: '#8e9a96', rough: .09 },
  lava: { name: 'หินภูเขาไฟ', lo: '#3a2f2e', hi: '#7a5a52', spot: '#8a3f2c', rough: .16 },
  lime: { name: 'หินปูน', lo: '#a49a86', hi: '#ece4d2', spot: '#c9bfa8', rough: .07 },
  sand: { name: 'หินทราย', lo: '#a0704e', hi: '#e2b48a', spot: '#c98f62', rough: .1 },
};
export const STAGES = ['สปอร์', 'มอสจิ๋ว', 'มอสแตกกอ', 'มอสแผ่', 'ก้านสปอร์', 'พรมมอส'], STEPS = [0, 1, 3, 7, 14, 21];
const COVER = [0, .06, .16, .34, .55, .78];
const PAL = {
  0: { deep: '#2f6e35', mid: '#4f9a45', lite: '#8cc95a', stalk: '#8a6234', cap: '#b8492c' },
  1: { deep: '#3d7037', mid: '#5f9443', lite: '#9cbf5c', stalk: '#8a6234', cap: '#b8492c' },
  2: { deep: '#6d6f2e', mid: '#8f8d3d', lite: '#b8b35a', stalk: '#7a5a34', cap: '#9a5a3c' },
  3: { deep: '#6b5236', mid: '#8a6b48', lite: '#a88763', stalk: '#5e4630', cap: '#5e4630' },
};
const mossGeo = blobGeo('#ffffff', '#ffffff', .12, 2.2, 3, 12);
const mossMat = new THREE.MeshPhysicalMaterial({ roughness: .95, sheen: 1, sheenRoughness: .35, sheenColor: C('#e9ffd0') });
const up = new THREE.Vector3(0, 1, 0);

export function makeRock({ seed = 7, kind = 'river', size = 1, flat = .82 } = {}) {
  const K = KINDS[kind], rnd = dice(seed * 7919 + 13), ph = rnd() * 6;
  const RS = new THREE.Vector3(1.1 + .3 * rnd(), flat * (.85 + .3 * rnd()), .9 + .3 * rnd()), BOT = -.42 * RS.y / .82;
  const rockR = v => 1 + K.rough * noise(v, 1.1, 2.3 + ph) + .04 * noise(v, 2.6, .7 + ph);
  const rockAt = dir => { const r = rockR(dir); return new THREE.Vector3(dir.x * r * RS.x, Math.max(dir.y * r * RS.y, BOT), dir.z * r * RS.z) };
  const g = new THREE.SphereGeometry(1, 64, 46), p = g.attributes.position, col = [], v = new THREE.Vector3(), c = new THREE.Color(), lo = C(K.lo), hi = C(K.hi), spot = C(K.spot);
  for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i).normalize(); const q = rockAt(v); p.setXYZ(i, q.x, q.y - BOT, q.z);
    c.copy(lo).lerp(hi, sm(-.7, .9, v.y + .2 * noise(v, 2, 1 + ph))); c.lerp(spot, .35 * sm(.3, .9, noise(v, 3.3, 5 + ph))); col.push(c.r, c.g, c.b) }
  g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.computeVertexNormals();
  const group = new THREE.Group(), body = new THREE.Mesh(g, MAT); body.castShadow = body.receiveShadow = true; group.add(body); group.scale.setScalar(size);

  /* จุดที่มอสขึ้นได้ เรียงจากยอดลงล่าง */
  const SPOTS = [];
  for (let i = 0; i < 2600; i++) {
    const d = new THREE.Vector3(rnd() * 2 - 1, rnd() * 2 - 1, rnd() * 2 - 1); if (d.lengthSq() > 1 || d.lengthSq() < .01) continue; d.normalize();
    const pos = rockAt(d); if (pos.y < BOT + .06) continue; pos.y -= BOT;
    SPOTS.push({ pos, nrm: new THREE.Vector3(d.x / RS.x, d.y / RS.y, d.z / RS.z).normalize(), order: -d.y + .35 * noise(d, 1.7, 9 + ph) + .08 * rnd(), s: .05 + .045 * rnd(), shade: rnd() });
  }
  SPOTS.sort((a, b) => a.order - b.order);
  const moss = new THREE.InstancedMesh(mossGeo, mossMat, SPOTS.length * 2); moss.castShadow = moss.receiveShadow = true; group.add(moss);
  const spores = new THREE.Group(); group.add(spores);
  const M4 = new THREE.Matrix4(), QT = new THREE.Quaternion(), SC = new THREE.Vector3(), PS = new THREE.Vector3(), CL = new THREE.Color();

  function grow(st, mood = 0) {
    const pal = PAL[mood], wilt = mood >= 2, n = st === 0 ? 0 : Math.round(SPOTS.length * COVER[st]); let k = 0;
    const put = (pos, nrm, s, fl, colr) => { QT.setFromUnitVectors(up, nrm); SC.set(s, s * fl, s); M4.compose(pos, QT, SC); moss.setMatrixAt(k, M4); moss.setColorAt(k, CL.set(colr)); k++ };
    if (st === 0) for (let i = 0; i < 5; i++) { const s = SPOTS[i]; put(s.pos.clone().addScaledVector(s.nrm, .005), s.nrm, .028, .7, pal.mid) }
    for (let i = 0; i < n; i++) {
      const s = SPOTS[i], sz = s.s * (1.05 - .45 * i / Math.max(1, n)) * (wilt ? .85 : 1);
      put(PS.copy(s.pos).addScaledVector(s.nrm, sz * .15), s.nrm, sz, .62, s.shade < .45 ? pal.deep : pal.mid);
      if (s.shade > .6 && st >= 2) put(PS.copy(s.pos).addScaledVector(s.nrm, sz * .5), s.nrm, sz * .55, .7, pal.lite);
    }
    moss.count = k; moss.instanceMatrix.needsUpdate = true; if (moss.instanceColor) moss.instanceColor.needsUpdate = true;
    spores.clear();
    if (st >= 4 && mood < 3) {
      const cnt = st === 4 ? 7 : 16, sMat = new THREE.MeshPhysicalMaterial({ color: pal.stalk, roughness: .7 }), cMat = new THREE.MeshPhysicalMaterial({ color: pal.cap, roughness: .45, clearcoat: .4 });
      for (let j = 0; j < cnt; j++) {
        const s = SPOTS[Math.floor((j + .5) / cnt * n * .7)], h = .16 + .1 * ((j * 7) % 5) / 5, t = new THREE.Group();
        t.position.copy(s.pos).addScaledVector(s.nrm, .04); t.quaternion.setFromUnitVectors(up, s.nrm.clone().lerp(up, .6).normalize()); if (wilt) t.rotateZ(.5 * (j % 2 ? 1 : -1));
        const a = new THREE.Mesh(new THREE.CylinderGeometry(.009, .013, h, 6), sMat); a.position.y = h / 2; a.castShadow = true; t.add(a);
        const b = new THREE.Mesh(new THREE.SphereGeometry(.03, 12, 8), cMat); b.scale.set(.8, 1.3, .8); b.position.y = h + .02; b.rotation.z = wilt ? .9 : .25; b.castShadow = true; t.add(b);
        spores.add(t);
      }
    }
  }
  return { group, grow, height: (RS.y * 1.1 - BOT) * size };
}
