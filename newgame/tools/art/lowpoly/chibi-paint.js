/* KEALEE chibi · "hand-painted low-poly" style test · art test only (NOT in the game)
   Our own character: CHIBI.girl() = a young KEALEE wanderer (chestnut hair, back swirl + short tail, sage vest, teal pleated skirt,
   ochre neckerchief, satchel, travel sword on the back). Style only follows a faceted hand-painted chibi look.
   Units: ~1.0 tall, origin on the ground, facing +z.
   Every part = faceted loft; colour is PAINTED into the vertices (gradient top→bottom, baked key light, cool shadows,
   AO bands where parts tuck under each other, strand highlights on hair) so it reads hand-painted under any light. */
import * as THREE from '../../../lib/three.module.min.js';
const V = THREE.Vector3, col = h => new THREE.Color(h);
const sstep = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t) };
function rng(seed) { return () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296 } }

/* ---------------- shapes: a vertex is {p, t (0..1 along), a (ring angle)} · a triangle [A, B, C, inside] ---------------- */
const vx = (p, t = 0, a = 0) => ({ p, t, a });
/* tube through sections [{p:[x,y,z], f, s, b, sp}] · n verts per ring · a=0 at the "front" ref · S = T × F */
function tube(secs, n, o = {}) {
  const P = secs.map(s => new V(...s.p)), rings = [], N = P.length, rot = o.rot ?? 0, R = o.R || Math.random;
  const cen = [];
  for (let i = 0; i < N; i++) {
    const T = P[Math.min(i + 1, N - 1)].clone().sub(P[Math.max(i - 1, 0)]).normalize();
    let ref = typeof o.ref === 'function' ? o.ref(i, P[i]) : (o.ref || new V(0, 0, 1)).clone();
    if (Math.abs(ref.dot(T)) > .98) ref = new V(1, 0, 0);
    const F = ref.addScaledVector(T, -ref.dot(T)).normalize(), S = T.clone().cross(F), sc = secs[i], ring = [], t = N > 1 ? i / (N - 1) : 0, gap = o.open ? o.open(i) : 0;
    for (let k = 0; k < n + (o.open ? 1 : 0); k++) {
      const a = o.open ? gap + (Math.PI * 2 - 2 * gap) * k / n : Math.PI * 2 * k / n + rot, ca = Math.cos(a), sa = Math.sin(a), rr = (1 + ((k & 1) ? (sc.sp || 0) : 0) + (o.jit || 0) * (R() - .5) * 2) * (o.rad ? o.rad(a, i) : 1);
      ring.push(vx(P[i].clone().addScaledVector(F, ca * (ca > 0 ? sc.f : (sc.b ?? sc.f)) * rr).addScaledVector(S, sa * sc.s * rr), t, a));
    }
    rings.push(ring); cen.push(P[i]);
  }
  const Tr = [];
  for (let i = 0; i < N - 1; i++) { const oc = cen[i].clone().add(cen[i + 1]).multiplyScalar(.5);
    for (let k = 0; k < n; k++) { const k1 = o.open ? k + 1 : (k + 1) % n, a = rings[i][k], b = rings[i][k1], c = rings[i + 1][k1], d = rings[i + 1][k]; Tr.push(Object.assign([a, b, c, oc], { k }), Object.assign([a, c, d, oc], { k })) } }
  const cap = (i, j, len) => { const d = P[i].clone().sub(P[j]).normalize(), tip = vx(P[i].clone().addScaledVector(d, len), i ? 1 : 0, 0), oc = P[i].clone().addScaledVector(d, -.01);
    for (let k = 0; k < n; k++) Tr.push(Object.assign([tip, rings[i][k], rings[i][(k + 1) % n], oc], { k: 100 + (i ? 1 : 0) })) };
  if (o.cap0 !== false) cap(0, 1, o.cap0 ?? 0);
  if (o.cap1 !== false) cap(N - 1, N - 2, o.cap1 ?? 0);
  return Tr;
}
/* a flat prism from a polygon (pts in order) pushed by thickness along nrm */
function slab(pts, nrm, th) {
  const A = pts.map(p => vx(p.clone())), B = pts.map(p => vx(p.clone().addScaledVector(nrm, -th))), c = pts.reduce((s, p) => s.add(p), new V()).multiplyScalar(1 / pts.length).addScaledVector(nrm, -th / 2), T = [];
  for (let i = 1; i < pts.length - 1; i++) T.push([A[0], A[i], A[i + 1], c], [B[0], B[i + 1], B[i], c]);
  for (let i = 0; i < pts.length; i++) { const j = (i + 1) % pts.length; T.push([A[i], B[i], B[j], c], [A[i], B[j], A[j], c]) }
  return T;
}
/* box centred at c with half sizes, axes X Y Z (unit vectors) · bevel = corner cut */
function box(c, h, X = new V(1, 0, 0), Y = new V(0, 1, 0), Z = new V(0, 0, 1), top = 1) {
  const pts = [], P = (x, y, z) => vx(c.clone().addScaledVector(X, x * h[0] * (y > 0 ? top : 1)).addScaledVector(Y, y * h[1]).addScaledVector(Z, z * h[2] * (y > 0 ? top : 1)), (y + 1) / 2);
  for (const y of [-1, 1]) for (const z of [-1, 1]) for (const x of [-1, 1]) pts.push(P(x, y, z));
  const F = [[0, 1, 3, 2], [4, 6, 7, 5], [0, 4, 5, 1], [2, 3, 7, 6], [0, 2, 6, 4], [1, 5, 7, 3]], T = [];
  for (const [a, b, d, e] of F) T.push([pts[a], pts[b], pts[d], c], [pts[a], pts[d], pts[e], c]);
  return T;
}

/* ---------------- painter ---------------- */
const KEY = new V(-.45, .78, .55).normalize(), COOL = col('#7d86b8'), WARM = col('#fff0d8');
class Painter {
  constructor(seed) { this.gid = 1; this.R = rng(seed); this.L = { b: { p: [], c: [], g: [] }, f: { p: [], c: [], g: [] }, s: { p: [], c: [], g: [] }, h: { p: [], c: [], g: [] } } }
  /* o: base (Color | fn(p,n,t,a) → Color) · y0,y1 gradient span · lo,hi gradient values · ao [[y, width, amt]] · vr jitter · layer 'b' (outlined) | 'f' (no outline) · flat (no baked light) */
  add(T, o) {
    const K = this.L[o.layer || 'b'], vr = o.vr ?? .035, G0 = this.gid++ * 1000;
    for (const tr of T) { const [A, B, C, io] = tr, grp = G0 + (o.crease ? (tr.k ?? 999) : 0);
      const n = B.p.clone().sub(A.p).cross(C.p.clone().sub(A.p)); if (n.lengthSq() < 1e-16) continue; n.normalize();
      const cen = A.p.clone().add(B.p).add(C.p).multiplyScalar(1 / 3); let vs = [A, B, C];
      if (io && n.dot(cen.clone().sub(io)) < 0) { n.negate(); vs = [A, C, B] }
      if (o.keep && !o.keep(cen, n)) continue;
      const jit = 1 + vr * (this.R() - .5) * 2;
      for (const v of vs) {
        const p = v.p; let c = typeof o.base === 'function' ? o.base(p, n, v.t, v.a, cen) : o.base; c = c.clone();
        if (!o.flat) {
          const g = o.y1 !== undefined ? sstep(o.y0, o.y1, p.y) : v.t, gv = (o.lo ?? .8) + ((o.hi ?? 1.06) - (o.lo ?? .8)) * g;
          c.multiplyScalar(gv * jit);
          let ao = 1; for (const [y, w, amt] of (o.ao || [])) ao -= amt * Math.exp(-(((p.y - y) / w) ** 2)); c.multiplyScalar(Math.max(.35, ao));
          const l = n.dot(KEY);
          if (l < 0) c.lerp(c.clone().multiply(o.cool || COOL).multiplyScalar(1.15), Math.min(o.coolMax ?? .45, -l * .6)); else c.lerp(c.clone().multiply(WARM).multiplyScalar(1.12), l * .35);
          c.multiplyScalar(.86 + .2 * Math.max(0, l));
        }
        if (!o.flat) { const h = (this.R() - .5) * (o.hj ?? .05); c.r *= 1 + h; c.b *= 1 - h }
        const q = o.xf ? p.clone().applyMatrix4(o.xf) : p; K.p.push(q.x, q.y, q.z); c.toArray(K.c, K.c.length); K.g.push(grp);
      }
    }
  }
  geo(k) { const { p, c } = this.L[k], g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(c, 3)); g.computeVertexNormals(); return g }
  /* inverted hull: average face normals per welded position */
  hull(g, w) {
    const p = g.attributes.position.array, n = g.attributes.normal.array, map = new Map(), key = i => Math.round(p[i] * 2e4) + ',' + Math.round(p[i + 1] * 2e4) + ',' + Math.round(p[i + 2] * 2e4);
    for (let i = 0; i < p.length; i += 3) { const k = key(i), a = map.get(k) || [0, 0, 0]; a[0] += n[i]; a[1] += n[i + 1]; a[2] += n[i + 2]; map.set(k, a) }
    const q = new Float32Array(p.length);
    for (let i = 0; i < p.length; i += 3) { const a = map.get(key(i)), l = Math.hypot(...a) || 1; q[i] = p[i] + a[0] / l * w; q[i + 1] = p[i + 1] + a[1] / l * w; q[i + 2] = p[i + 2] + a[2] / l * w }
    const h = new THREE.BufferGeometry(); h.setAttribute('position', new THREE.BufferAttribute(q, 3)); return h;
  }
  smooth(g, G) {
    const p = g.attributes.position.array, n = g.attributes.normal.array, map = new Map(), key = i => G[i / 3] + ':' + Math.round(p[i] * 2e4) + ',' + Math.round(p[i + 1] * 2e4) + ',' + Math.round(p[i + 2] * 2e4);
    for (let i = 0; i < p.length; i += 3) { const k = key(i), a = map.get(k) || [0, 0, 0]; a[0] += n[i]; a[1] += n[i + 1]; a[2] += n[i + 2]; map.set(k, a) }
    for (let i = 0; i < p.length; i += 3) { const a = map.get(key(i)), l = Math.hypot(...a) || 1; n[i] = a[0] / l; n[i + 1] = a[1] / l; n[i + 2] = a[2] / l }
    g.attributes.normal.needsUpdate = true; return g;
  }
  group(o = {}) {
    const G = new THREE.Group(), mat = new THREE.MeshStandardMaterial({ vertexColors: true, flatShading: true, roughness: 1, metalness: 0, side: THREE.DoubleSide });
    mat.onBeforeCompile = sh => { sh.fragmentShader = sh.fragmentShader.replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
      totalEmissiveRadiance += vColor * ${(o.self ?? .14).toFixed(3)};`).replace('#include <dithering_fragment>', `#include <dithering_fragment>
      { vec3 Vd = normalize(vViewPosition); float fr = pow(1.0 - clamp(abs(dot(normal, Vd)), 0.0, 1.0), 3.0); float up = clamp(normal.y * .5 + .5, 0.0, 1.0);
        gl_FragColor.rgb += vec3(1.0, .93, .82) * fr * (.25 + .75 * up) * ${(o.rim ?? .22).toFixed(3)}; }`) };
    const body = new THREE.Mesh(this.geo('b'), mat); body.castShadow = body.receiveShadow = true; G.add(body);
    if (this.L.s.p.length) { const sm = mat.clone(); sm.flatShading = false; sm.onBeforeCompile = sh => { mat.onBeforeCompile(sh); sh.fragmentShader = sh.fragmentShader.replace('totalEmissiveRadiance += vColor', 'totalEmissiveRadiance += vColor * 1.6 * vColor') }; const m2 = new THREE.Mesh(this.smooth(this.geo('s'), this.L.s.g), sm); m2.castShadow = m2.receiveShadow = true; G.add(m2);
      if (o.outline) { const ol2 = new THREE.Mesh(this.hull(m2.geometry, o.outline), new THREE.MeshBasicMaterial({ color: o.olCol || '#2e2019', side: THREE.BackSide })); G.add(ol2) } }
    const fm = new THREE.MeshStandardMaterial({ vertexColors: true, flatShading: true, roughness: .9, metalness: 0, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 });
    if (this.L.f.p.length) G.add(new THREE.Mesh(this.geo('f'), fm));
    if (o.outline) { const ol = new THREE.Mesh(this.hull(body.geometry, o.outline), new THREE.MeshBasicMaterial({ color: o.olCol || '#2e2019', side: THREE.BackSide })); G.add(ol); G.userData.olTris = ol.geometry.attributes.position.count / 3 + this.L.s.p.length / 9 }
    G.userData.tris = (this.L.b.p.length + this.L.f.p.length + this.L.s.p.length + this.L.h.p.length) / 9; return G;
  }
}

