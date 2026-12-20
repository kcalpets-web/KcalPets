/* มอสบนหิน — สไตล์ ข. สมจริง (เลือก 19 ธ.ค. 2026)
   makeRealRock({ seed, kind, size }) → { group, set({ cover, state, spores }) }
   cover 0..1 = มอสคลุมหินแค่ไหน · state: fresh | thirsty | wilt | dormant | dim | burnt · mold 0..1 · patch 0..1 = ปื้นเหลืองเป็นหย่อม */
import * as THREE from '../lib/three.module.min.js';
export { THREE };
export const C = h => new THREE.Color(h);
export const dice = s => () => (s = (s * 16807) % 2147483647) / 2147483647;
const hash = (x, y, z) => { let h = (x * 374761393 + y * 668265263 + z * 1274126177) | 0; h = (h ^ (h >>> 13)) * 1274126177 | 0; return ((h ^ (h >>> 16)) >>> 0) / 4294967295 };
const fade = t => t * t * (3 - 2 * t), lerp = (a, b, t) => a + (b - a) * t;
function vnoise(x, y, z) { const X = Math.floor(x), Y = Math.floor(y), Z = Math.floor(z), u = fade(x - X), v = fade(y - Y), w = fade(z - Z), c = (i, j, k) => hash(X + i, Y + j, Z + k);
  return lerp(lerp(lerp(c(0, 0, 0), c(1, 0, 0), u), lerp(c(0, 1, 0), c(1, 1, 0), u), v), lerp(lerp(c(0, 0, 1), c(1, 0, 1), u), lerp(c(0, 1, 1), c(1, 1, 1), u), v), w) * 2 - 1 }
export const fbm = (x, y, z, o = 5) => { let s = 0, a = .5, f = 1; for (let i = 0; i < o; i++) { s += a * vnoise(x * f, y * f, z * f); a *= .5; f *= 2.03 } return s };

/* ชนิดหิน (ข้อ 3 ในสเปก) */
export const KINDS = {
  river: { name: 'หินแม่น้ำ', lo: '#5f6466', hi: '#a9aca6', speck: '#d8d4cc', rough: .12, w: .5, h: .34, d: .42 },
  lava: { name: 'หินภูเขาไฟ', lo: '#2b2726', hi: '#665249', speck: '#8a3f2c', rough: .22, w: .4, h: .32, d: .36 },
  lime: { name: 'หินปูน', lo: '#8f877a', hi: '#d9d2c2', speck: '#f2ede2', rough: .1, w: .46, h: .38, d: .4 },
  sand: { name: 'หินทราย', lo: '#8a5f40', hi: '#d2a27a', speck: '#e8c49c', rough: .14, w: .48, h: .3, d: .44 },
};
/* สีมอสตามอาการ: [เข้ม → อ่อน] · ยาว = ความยาวกิ่ง · เอียง = ใบหุบ/ล้ม */
const PATCH = ['#b9a64a', '#a98f3c', '#c8b75c', '#9c7f38', '#d2c16a'];   /* ปื้นเหลือง (แดดไหม้ / เคยเหี่ยว) */
const MOLD_C = C('#ecebe3');
const LOOK = {
  fresh: { g: ['#2f5a22', '#477a2c', '#62973a', '#8bbf4f', '#a9d462'], len: 1, lean: .35 },
  thirsty: { g: ['#355a26', '#4b732f', '#5f873a', '#7ea24a', '#93b257'], len: .95, lean: .4 },
  wilt: { g: ['#4e5a24', '#6b7430', '#8a8a3c', '#a6a04c', '#b9ae5e'], len: .8, lean: .7 },
  dormant: { g: ['#4a4330', '#5d5338', '#6e6442', '#827552', '#958763'], len: .65, lean: .85 },
  dim: { g: ['#4f7a3a', '#6b9447', '#8aae56', '#a9c66c', '#c3d98a'], len: 1.45, lean: .55 },   /* แสงน้อย: ซีด ยืด */
  burnt: { g: ['#3a5a24', '#557a2e', '#7a6a30', '#8e5e2c', '#a06a38'], len: .85, lean: .45 },   /* แดดแรง: ปลายไหม้ */
};
/* ชนิดมอส (ร่าง · ตัวอย่างภาพ) · g = สีตอนสด · len/wd = ยาว/กว้างกิ่ง · lean = ล้ม · sweep = ล้มไปทางเดียว · mound = ทรงหมอน · flat = แบน (เฟิร์น) · tip = ปลายสว่าง */
export const SPECIES = {
  hypnum: { name: 'มอสแผ่น', g: null, len: 1, wd: 1, lean: 1, sweep: 0, mound: 0, flat: 1, tip: 0 },
  leucobryum: { name: 'มอสหมอน', g: ['#5b7f4c', '#759a62', '#90b27a', '#adc795', '#c6d9ad'], len: .6, wd: 1.1, lean: .25, sweep: 0, mound: .16, flat: 1, tip: .2 },
  thuidium: { name: 'มอสเฟิร์น', g: ['#3f6a1c', '#5b8a26', '#7aa831', '#9cc23f', '#bcd657'], len: 1.25, wd: .9, lean: 1.9, sweep: 0, mound: 0, flat: 3.2, tip: 0 },
  dicranum: { name: 'มอสหวีลม', g: ['#24501f', '#376a29', '#4c8233', '#699d42', '#86b452'], len: 1.6, wd: .65, lean: .8, sweep: .9, mound: .02, flat: 1, tip: 0 },
  polytrichum: { name: 'มอสขนสน', g: ['#1f4419', '#2d5a20', '#3f7329', '#578d33', '#74a83e'], len: 1.9, wd: .55, lean: .12, sweep: 0, mound: 0, flat: 1, tip: .5 },
};
const up = new THREE.Vector3(0, 1, 0);
const sprigGeo = new THREE.ConeGeometry(1, 1, 5).translate(0, .5, 0);
const sprigMat = new THREE.MeshPhysicalMaterial({ roughness: .85, sheen: 1, sheenRoughness: .4, sheenColor: C('#d9ffb0') });
const moldGeo = new THREE.SphereGeometry(1, 7, 5), moldMat = new THREE.MeshPhysicalMaterial({ color: '#f4f2ea', roughness: 1, sheen: 1, sheenColor: C('#ffffff'), transparent: true, opacity: .75 });

export function makeRealRock({ seed = 3, kind = 'river', size = 1, species = 'hypnum' } = {}) {
  const SPC = SPECIES[species] || SPECIES.hypnum, K = KINDS[kind], r = dice(seed * 7919 + 17), ox = r() * 50, w = K.w * (.9 + .2 * r()), h = K.h * (.9 + .2 * r()), d = K.d * (.9 + .2 * r());
  const shape = v => 1 + K.rough * fbm(v.x * 1.3 + ox, v.y * 1.3, v.z * 1.3, 3) + .035 * fbm(v.x * 6 + ox, v.y * 6, v.z * 6, 3);
  const at = v => { const s = shape(v); return new THREE.Vector3(v.x * s * w, Math.max(v.y * s * h, -h * .35) + h * .35, v.z * s * d) };
  const g = new THREE.SphereGeometry(1, 128, 96), p = g.attributes.position, col = [], v = new THREE.Vector3(), c = new THREE.Color(), L = C(K.lo), H = C(K.hi), S = C(K.speck);
  for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i).normalize(); const q = at(v); p.setXYZ(i, q.x, q.y, q.z);
    c.copy(L).lerp(H, Math.min(1, Math.max(0, .55 + v.y * .35 + fbm(v.x * 4 + ox, v.y * 4, v.z * 4, 4) * .6))); if (hash(i, seed, 3) > .93) c.lerp(S, .6); col.push(c.r, c.g, c.b) }
  g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.computeVertexNormals();
  const group = new THREE.Group(), body = new THREE.Mesh(g, new THREE.MeshPhysicalMaterial({ vertexColors: true, roughness: .92 })); body.castShadow = body.receiveShadow = true; group.add(body); group.scale.setScalar(size);

  /* จุดที่มอสขึ้นได้ เรียงตามลำดับที่มอสแผ่ไปถึง (ยอดก่อน แล้วลามลงตามร่องชื้น) */
  const SP = [];
  for (let i = 0; i < 40000 && SP.length < 14000; i++) {
    const dv = new THREE.Vector3(r() * 2 - 1, r() * 2 - 1, r() * 2 - 1); if (dv.lengthSq() > 1 || dv.lengthSq() < .01) continue; dv.normalize();
    const pos = at(dv); if (pos.y < .02) continue;
    SP.push({ pos, nrm: new THREE.Vector3(dv.x / w, dv.y / h, dv.z / d).normalize(), order: -dv.y - .55 * fbm(dv.x * 2 + ox, dv.y * 2, dv.z * 2, 3) + .05 * r(), a: r(), b: r(), c: r(), e: r() });
  }
  SP.sort((a, b) => a.order - b.order);
  return { group, set: mossLayer(group, SP, { seed, SPC, h, ox }), kind: K };
}
/* ชั้นมอสบนจุดที่เรียงลำดับแล้ว (ใช้ทั้งหินและวัสดุอื่นใน props.js) · SP = [{pos,nrm,order,a,b,c,e}] · sz = ขนาดกิ่งเทียบหิน · h = ความสูงชิ้น (ด้านโดนแดด) */
export function mossLayer(group, SP, { seed = 1, SPC = SPECIES.hypnum, h = .34, sz = 1, ox = 0 } = {}) {
  const moss = new THREE.InstancedMesh(sprigGeo, sprigMat, Math.max(1, SP.length)); moss.castShadow = moss.receiveShadow = true; group.add(moss);
  const mold = new THREE.InstancedMesh(moldGeo, moldMat, 900); group.add(mold);
  const extras = new THREE.Group(); group.add(extras);
  const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), SC = new THREE.Vector3(), N = new THREE.Vector3(), cc = new THREE.Color();

  function set({ cover = .5, state = 'fresh', spores = 0, mold: mo = 0, patch = 0 } = {}) {
    const lk = LOOK[state], n = Math.round(SP.length * Math.min(1, cover)); let k = 0;
    for (let i = 0; i < n; i++) {
      const s = SP[i], edge = 1 - i / Math.max(1, n), thick = Math.min(1, edge * 2.5 + .25);   /* ขอบกอเตี้ย กลางกอหนา */
      const ln = Math.min(1.6, lk.lean * SPC.lean);
      N.copy(s.nrm).add(new THREE.Vector3(s.a - .5 + SPC.sweep, 0, s.b - .5 + SPC.sweep * .4).multiplyScalar(ln * 2)).normalize(); Q.setFromUnitVectors(up, N);
      Q.multiply(new THREE.Quaternion().setFromAxisAngle(up, s.a * 6.28));
      const mound = SPC.mound ? 1 + SPC.mound / .05 * Math.max(0, fbm(s.pos.x * 5 + ox, s.pos.y * 5, s.pos.z * 5, 2) + .15) : 1;
      const len = (.05 + .07 * s.c) * thick * lk.len * SPC.len * mound * Math.min(1, .3 + cover * 6) * sz, wd = (.012 + .008 * s.e) * (state === 'dim' ? .75 : 1) * SPC.wd * sz;
      M.compose(s.pos, Q, SC.set(wd * SPC.flat, len, wd / Math.sqrt(SPC.flat))); moss.setMatrixAt(k, M);
      let gi = Math.min(lk.g.length - 1, Math.floor(s.c * lk.g.length * (.6 + .4 * thick)));
      if (SPC.tip && s.e < SPC.tip * .6) gi = Math.min(lk.g.length - 1, gi + 2);
      if (state === 'burnt' && s.pos.x < 0 && s.pos.y > h * .6) gi = Math.max(gi, 3);   /* ด้านที่โดนแดดไหม้ */
      const pv = .5 + .5 * Math.sin(s.pos.x * 11 + s.pos.z * 7) * Math.cos(s.pos.z * 9 - s.pos.x * 3);
      cc.set(patch > 0 && pv < patch * .6 ? PATCH[gi % PATCH.length] : lk.g[gi]); if (SPC.g) cc.lerp(C(SPC.g[gi]), { fresh: 1, dim: .7, thirsty: .7, burnt: .5, wilt: .35, dormant: .15 }[state] ?? .5);
      if (mo > 0 && i < n * .7 && .5 + .5 * Math.sin(s.pos.x * 6 + 1) * Math.cos(s.pos.z * 5 - 2) < .2 + .35 * mo) cc.lerp(MOLD_C, .45 + .3 * s.e);   /* ใต้ปุยรา ปลายมอสขาวหม่น */
      moss.setColorAt(k, cc); k++;
    }
    moss.count = k; moss.instanceMatrix.needsUpdate = true; if (moss.instanceColor) moss.instanceColor.needsUpdate = true;
    /* รา: ปุยขาวเป็นหย่อม ๆ บนมอสโคนกอ */
    let m = 0; const mr = dice(seed + 5);
    for (let j = 0; j < 2400 && m < Math.min(900, n * .4) * mo && n; j++) { const s = SP[Math.floor(mr() * n * .7)], ms = (.009 + .016 * mr()) * Math.sqrt(sz), hv = .5 + .5 * Math.sin(s.pos.x * 6 + 1) * Math.cos(s.pos.z * 5 - 2); if (hv > .2 + .35 * mo) continue;   /* เป็นหย่อม โตออกตาม mo */
      M.compose(s.pos.clone().addScaledVector(s.nrm, (.06 + .06 * mr()) * sz), Q.identity(), SC.set(ms, ms * .6, ms)); mold.setMatrixAt(m++, M) }
    mold.count = m; mold.instanceMatrix.needsUpdate = true;
    /* ก้านสปอร์ */
    extras.clear();
    const sr = dice(seed + 9), stalk = new THREE.MeshPhysicalMaterial({ color: state === 'dormant' ? '#6b5640' : '#a06b37', roughness: .6 }), capM = new THREE.MeshPhysicalMaterial({ color: state === 'wilt' || state === 'dormant' ? '#6e4a34' : '#a3452a', roughness: .4, clearcoat: .3 });
    for (let j = 0; j < spores && n; j++) { const s = SP[Math.floor(sr() * n * .5)], hh = (.12 + .1 * sr()) * (state === 'dim' ? 1.3 : 1) * Math.sqrt(sz), t = new THREE.Group();
      t.position.copy(s.pos); t.quaternion.setFromUnitVectors(up, s.nrm.clone().lerp(up, .7).normalize()); t.rotateX((sr() - .5) * .4); t.rotateZ((sr() - .5) * (state === 'wilt' ? 1.4 : .4));
      const a = new THREE.Mesh(new THREE.CylinderGeometry(.005, .007, hh, 5), stalk); a.position.y = hh / 2; a.castShadow = true; t.add(a);
      const b = new THREE.Mesh(new THREE.SphereGeometry(.018, 10, 8), capM); b.scale.set(.7, 1.4, .7); b.position.y = hh + .015; b.rotation.z = state === 'wilt' ? 1.2 : .4; b.castShadow = true; t.add(b); extras.add(t) }
  }
  return set;
}
/* ขั้น → ค่าที่ใช้วาด (ตามสเปกข้อ 1) */
export const STAGES = ['สปอร์', 'มอสจิ๋ว', 'มอสแตกกอ', 'มอสแผ่', 'ก้านสปอร์', 'พรมมอส'];
export const STAGE_VIEW = [{ cover: .015, spores: 0 }, { cover: .07, spores: 0 }, { cover: .2, spores: 0 }, { cover: .42, spores: 0 }, { cover: .66, spores: 5 }, { cover: .92, spores: 12 }];
