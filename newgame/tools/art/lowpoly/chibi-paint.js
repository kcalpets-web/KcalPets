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
      const a = o.open ? gap + (Math.PI * 2 - 2 * gap) * k / n : Math.PI * 2 * k / n + rot, ca = Math.cos(a), sa = Math.sin(a), rr = 1 + ((k & 1) ? (sc.sp || 0) : 0) + (o.jit || 0) * (R() - .5) * 2;
      ring.push(vx(P[i].clone().addScaledVector(F, ca * (ca > 0 ? sc.f : (sc.b ?? sc.f)) * rr).addScaledVector(S, sa * sc.s * rr), t, a));
    }
    rings.push(ring); cen.push(P[i]);
  }
  const Tr = [];
  for (let i = 0; i < N - 1; i++) { const oc = cen[i].clone().add(cen[i + 1]).multiplyScalar(.5);
    for (let k = 0; k < n; k++) { const k1 = o.open ? k + 1 : (k + 1) % n, a = rings[i][k], b = rings[i][k1], c = rings[i + 1][k1], d = rings[i + 1][k]; Tr.push([a, b, c, oc], [a, c, d, oc]) } }
  const cap = (i, j, len) => { const d = P[i].clone().sub(P[j]).normalize(), tip = vx(P[i].clone().addScaledVector(d, len), i ? 1 : 0, 0), oc = P[i].clone().addScaledVector(d, -.01);
    for (let k = 0; k < n; k++) Tr.push([tip, rings[i][k], rings[i][(k + 1) % n], oc]) };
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
  constructor(seed) { this.R = rng(seed); this.L = { b: { p: [], c: [] }, f: { p: [], c: [] }, s: { p: [], c: [] }, h: { p: [], c: [] } } }
  /* o: base (Color | fn(p,n,t,a) → Color) · y0,y1 gradient span · lo,hi gradient values · ao [[y, width, amt]] · vr jitter · layer 'b' (outlined) | 'f' (no outline) · flat (no baked light) */
  add(T, o) {
    const K = this.L[o.layer || 'b'], vr = o.vr ?? .035;
    for (const [A, B, C, io] of T) {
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
        K.p.push(p.x, p.y, p.z); c.toArray(K.c, K.c.length);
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
  smooth(g) {
    const p = g.attributes.position.array, n = g.attributes.normal.array, map = new Map(), key = i => Math.round(p[i] * 2e4) + ',' + Math.round(p[i + 1] * 2e4) + ',' + Math.round(p[i + 2] * 2e4);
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
    if (this.L.h.p.length) { const hm = new THREE.Mesh(this.geo('h'), mat); hm.castShadow = hm.receiveShadow = true; G.add(hm) }
    if (this.L.s.p.length) { const sm = mat.clone(); sm.flatShading = false; sm.onBeforeCompile = sh => { mat.onBeforeCompile(sh); sh.fragmentShader = sh.fragmentShader.replace('totalEmissiveRadiance += vColor', 'totalEmissiveRadiance += vColor * 2.0 * vColor') }; const m2 = new THREE.Mesh(this.smooth(this.geo('s')), sm); m2.castShadow = m2.receiveShadow = true; G.add(m2);
      if (o.outline) { const ol2 = new THREE.Mesh(this.hull(m2.geometry, o.outline), new THREE.MeshBasicMaterial({ color: o.olCol || '#2e2019', side: THREE.BackSide })); G.add(ol2) } }
    const fm = new THREE.MeshStandardMaterial({ vertexColors: true, flatShading: true, roughness: .9, metalness: 0, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 });
    if (this.L.f.p.length) G.add(new THREE.Mesh(this.geo('f'), fm));
    if (o.outline) { const ol = new THREE.Mesh(this.hull(body.geometry, o.outline), new THREE.MeshBasicMaterial({ color: o.olCol || '#2e2019', side: THREE.BackSide })); G.add(ol); G.userData.olTris = ol.geometry.attributes.position.count / 3 + this.L.s.p.length / 9 }
    G.userData.tris = (this.L.b.p.length + this.L.f.p.length + this.L.s.p.length + this.L.h.p.length) / 9; return G;
  }
}

/* ---------------- the head + hair ---------------- */
const HC = new V(0, .835, .0), HR = new V(.142, .148, .136);
/* head profile: dy, side, front, back, cz */
const HEADP = [[-.15, .018, .02, .02, .03], [-.138, .045, .045, .04, .028], [-.117, .074, .078, .068, .022], [-.088, .104, .106, .098, .015], [-.052, .13, .126, .12, .008], [-.012, .143, .134, .132, .004],
  [.03, .146, .134, .137, 0], [.07, .14, .126, .136, -.002], [.105, .122, .108, .124, -.004], [.13, .094, .082, .1, -.006], [.147, .055, .046, .06, -.008]];
function headTris(R) { return tube(HEADP.map(([dy, s, f, b, cz]) => ({ p: [0, HC.y + dy, HC.z + cz], f, b, s })), 22, { ref: new V(0, 0, 1), rot: Math.PI / 22, cap0: -.004, cap1: .006, R }) }
/* point on the hair shell at yaw th (0 = front, + = her left = +x), pitch ph · below the equator the hair falls straight (bob) */
function shell(th, ph, sc = 1) {
  const below = ph < 0, hz = below ? 1 - .1 * Math.sin(-ph) : Math.cos(ph), hy = Math.sin(ph) * (below ? 1.25 : 1);
  return new V(Math.sin(th) * HR.x * 1.1 * hz * sc, HC.y + .006 + hy * HR.y * 1.1 * (below ? 1 : sc), HC.z + Math.cos(th) * HR.z * 1.12 * hz * sc);
}
const outw = (th, ph) => new V(Math.sin(th) * Math.cos(Math.max(ph, -.2)), Math.sin(Math.max(ph, -.2)) * .8, Math.cos(th) * Math.cos(Math.max(ph, -.2))).normalize();
/* one planar lock: from (th0,ph0) to (th1,ph1) · w width · th thickness · lift puff · curl tip outward · bend sideways (yaw wobble) */
function lock(L, R) {
  const N = L.n || 6, secs = [], refs = [];
  for (let i = 0; i < N; i++) {
    const t = i / (N - 1), e = L.ease ? t ** L.ease : t, th = L.a[0] + (L.b[0] - L.a[0]) * e + (L.bend || 0) * Math.sin(Math.PI * t), ph = L.a[1] + (L.b[1] - L.a[1]) * t;
    const p = shell(th, ph, 1 + (L.lift ?? .05) * Math.sin(Math.PI * Math.min(1, t * 1.25)) + (L.root ?? -.07) * (1 - t) ** 2);
    const ow = outw(th, ph); p.addScaledVector(ow, (L.curl || 0) * t ** 2.2);
    const w = L.w * (1 - .62 * t ** (L.tp ?? 2.2)) * Math.min(1, .35 + t * 2.6) + .002, h = (L.h ?? .016) * (1 - .6 * t) + .002;
    secs.push({ p: p.toArray(), f: h, b: h * .55, s: w }); refs.push(ow);
  }
  return tube(secs, 4, { ref: i => refs[i].clone(), cap0: false, cap1: .012, R });
}
/* spiral locks around a centre on the back of the head */
function swirl(c0, c1, R, k = 7, sz = .55) {
  const T = [];
  for (let j = 0; j < k; j++) {
    const a0 = j / k * Math.PI * 2, secs = [], refs = [];
    for (let i = 0; i < 6; i++) {
      const t = i / 5, rr = .05 + sz * t, a = a0 + 2.3 * t, th = c0 + Math.cos(a) * rr * 1.05, ph = c1 + Math.sin(a) * rr * .95;
      const p = shell(th, ph, 1.09 + .025 * Math.sin(Math.PI * t) - .06 * t * t); refs.push(outw(th, ph));
      secs.push({ p: p.toArray(), f: .018 * (1 - .5 * t) + .003, b: .007, s: .05 * (1 - .75 * t) + .004 });
    }
    T.push(tube(secs, 4, { ref: i => refs[i].clone(), cap0: .004, cap1: .004, R }));
  }
  return T;
}
/* face features via raycast onto the head */
function faceOn(headT, th, ph) {
  const g = new THREE.BufferGeometry(), p = []; for (const [a, b, c] of headT) p.push(...a.p.toArray(), ...b.p.toArray(), ...c.p.toArray());
  g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ side: THREE.DoubleSide }));
  const rc = new THREE.Raycaster(), d = new V(Math.sin(th) * Math.cos(ph), Math.sin(ph), Math.cos(th) * Math.cos(ph)).normalize();
  rc.set(HC.clone().addScaledVector(d, .5), d.clone().negate()); const h = rc.intersectObject(m)[0];
  const n = h.face.normal.clone(); if (n.dot(d) < 0) n.negate(); return { p: h.point, n };
}
/* a flat decal polygon (pts in local 2D [x,y]) sitting on the surface */
function decal(at, pts, off = .0015, roll = 0) {
  const n = at.n, X = new V(0, 1, 0).cross(n).normalize(), Y = n.clone().cross(X), cr = Math.cos(roll), sr = Math.sin(roll);
  const P = pts.map(([x, y]) => vx(at.p.clone().addScaledVector(X, x * cr - y * sr).addScaledVector(Y, x * sr + y * cr).addScaledVector(n, off + .0006 * (1 - Math.hypot(x, y) * 30))));
  const c = at.p.clone().addScaledVector(n, -.01), T = []; for (let i = 1; i < P.length - 1; i++) T.push([P[0], P[i], P[i + 1], c]); return T;
}
const almond = (w, hU, hD, k = 9) => { const r = []; for (let i = 0; i < k; i++) { const a = Math.PI * 2 * i / k, s = Math.sin(a); r.push([Math.cos(a) * w, s > 0 ? s * hU : s * hD]) } return r };

/* ---------------- the KEALEE wanderer (girl) ---------------- */
const PAL = {
  skin: '#f4d6c0', skinD: '#d9a48a', blush: '#ee9c8e', lip: '#a4524a', eye: '#2a1a17', eyeL: '#6b3a2a', brow: '#5a2c1c',
  hair: '#6c341f', hairL: '#b4653c', hairD: '#36170e', tie: '#d8a243',
  shirt: '#f1e6cf', shirtD: '#c9b496', vest: '#7d9862', vestL: '#a2b97f', lace: '#5a3a26', scarf: '#dea14a', scarfD: '#b0702c',
  skirt: '#3f6f7d', skirtL: '#5d93a0', trim: '#dcb056', belt: '#5c3522', buckle: '#e0b558', pouch: '#87603c', satchel: '#a07444', strap: '#6d4229',
  leg: '#4a3e4c', boot: '#6b4330', cuff: '#94643f', sole: '#3a261c', bracer: '#7c4a2c', glove: '#5e3a26',
  sheath: '#4a2a1c', brass: '#d6ad55', grip: '#3f6f7d', steel: '#c9d0d4',
};
export function girl(o = {}) {
  const C = {}; for (const k in PAL) C[k] = col(PAL[k]);
  const B = new Painter(7), R = B.R, X = (a, b) => b;
  /* --- head --- */
  const HT = headTris(R);
  B.add(HT, { base: (p) => { const c = C.skin.clone(); const ch = Math.exp(-(((Math.abs(p.x) - .078) / .035) ** 2) - (((p.y - HC.y + .045) / .03) ** 2)) * (p.z > .05 ? 1 : 0); return c.lerp(C.blush, ch * .45) },
    y0: HC.y - .16, y1: HC.y + .06, lo: .97, hi: 1.02, cool: col('#f6b49a'), coolMax: .25, ao: [[HC.y - .15, .015, .1], [HC.y + .1, .05, .22]], layer: 's', hj: .02 });
  /* eyes · brows · mouth (decals) */
  for (const s of [-1, 1]) {
    const e = faceOn(HT, s * .37, -.11);
    B.add(decal(e, almond(.0175, .0165, .0125, 14), .0012, s * .03), { base: C.eye, flat: true, layer: 'f' });
    B.add(decal(e, almond(.0105, .0105, .0095, 10).map(([x, y]) => [x - s * .001, y - .002]), .0021, 0), { base: C.eyeL, flat: true, layer: 'f' });
    B.add(decal(e, almond(.0035, .0035, .0035, 6).map(([x, y]) => [x + s * .005 * 0 - .004 * s, y + .005]), .0028), { base: col('#fff6ea'), flat: true, layer: 'f' });
    B.add(decal(e, [[-.019, .0125], [.016, .014], [.023, .0185], [-.017, .0168]].map(([x, y]) => [x * s, y + .0005]), .0016, s * .02), { base: C.eye, flat: true, layer: 'f' });   /* upper lash line */
    const b2 = faceOn(HT, s * .37, .095);
    B.add(decal(b2, [[-.016, .0], [.0, .004], [.016, .001], [.016, .0045], [.0, .0075], [-.016, .0035]].map(([x, y]) => [x * s, y]), .0016), { base: C.brow, flat: true, layer: 'f' });
  }
  { const m = faceOn(HT, 0, -.43); B.add(decal(m, [[-.011, .001], [0, -.0025], [.011, .001], [0, -.0005]], .0012), { base: C.lip, flat: true, layer: 'f' }) }
  { const n2 = faceOn(HT, 0, -.27); B.add(decal(n2, [[-.004, -.002], [.004, -.002], [0, .004]], .0012), { base: C.skinD, flat: true, layer: 'f' }) }
  /* --- hair --- */
  const hairCol = (p, n, t, a) => {   /* painted strands: ridge light, edges mid, underside dark · root dark → sheen band → tip */
    const ridge = Math.cos(a), sheen = Math.exp(-(((p.y - (HC.y + .085)) / .045) ** 2)) * Math.max(0, n.y * .5 + .6);
    let c = C.hair.clone().lerp(C.hairD, Math.max(0, -ridge) * .55 + (1 - sstep(.0, .35, t)) * .2);
    c.lerp(C.hairL, Math.max(0, ridge) * .35 + sheen * .55 * Math.max(0, ridge + .3));
    return c.lerp(C.hairD, sstep(HC.y - .05, HC.y - .22, p.y) * .45);
  };
  const H = { base: hairCol, y0: HC.y - .25, y1: HC.y + .16, lo: .82, hi: 1.05, vr: .06, layer: 'h' };
  /* scalp cap (hidden under locks, fills gaps) */
  { const cap = tube([[-.07, .13], [-.03, .138], [.02, .143], [.06, .137], [.095, .118], [.125, .088], [.145, .05], [.156, .0]].map(([dy, r]) => ({ p: [0, HC.y + .008 + dy * 1.08, HC.z - .004], f: r * 1.07 * 1.0, b: r * 1.12, s: r * 1.1 })), 18, { cap0: false, cap1: .004, rot: Math.PI / 18, R });
    B.add(cap, Object.assign({}, H, { keep: (c) => { const d = c.clone().sub(HC), th = Math.atan2(d.x, d.z), ph = Math.asin(Math.max(-1, Math.min(1, d.y / d.length()))); return !(Math.abs(th) < 1.35 && ph < .42) } })) }
  const locks = [];
  /* fringe: parted at her right, three big locks swoop across to her left + one short lock on the right */
  locks.push({ g: 'fringe', a: [-.32, 1.12], b: [.42, .16], w: .105, h: .016, lift: .12, ease: .75, n: 8, bend: .12, curl: -.01 });
  locks.push({ g: 'fringe', a: [-.2, 1.2], b: [.92, -.05], w: .1, h: .016, lift: .13, ease: .8, n: 8, bend: .1, curl: .01 });
  locks.push({ g: 'fringe', a: [-.42, 1.05], b: [-.12, .2], w: .08, h: .016, lift: .1, ease: .8, n: 7, bend: .06 });
  locks.push({ g: 'fringe', a: [-.5, 1.0], b: [-.8, .08], w: .075, h: .016, lift: .1, n: 7, bend: -.06, curl: .01 });
  /* face-framing locks to the jaw */
  for (const s of [-1, 1]) locks.push({ a: [s * .95, .85], b: [s * 1.02, -.62], w: .065, h: .016, lift: .1, n: 8, curl: .035, bend: s * .05 });
  /* sides + back: a short bob, ends flicking out */
  for (const [th, ph, w, c] of [[1.35, -.6, .1, .05], [1.75, -.66, .11, .06], [2.2, -.62, .11, .05], [2.65, -.68, .11, .06], [3.0, -.62, .1, .05]]) for (const s of [-1, 1])
    locks.push({ a: [s * (th - .12), th > 2.1 ? .08 : .62], b: [s * (th + .08), ph], w, h: .018, lift: th > 2.1 ? .09 : .13, n: 8, curl: c, bend: s * .06 });
  /* crown: locks from the parting back over the top */
  for (let i = 0; i < 7; i++) { const th = -.3 + 1.15 + i * .62; locks.push({ g: 'crown', a: [th - .25, 1.3], b: [th + .15, .32], w: .11, h: .016, lift: .03, n: 7, bend: .1 }) }
  const SKIP = globalThis.__skip || '';
  for (const L of locks) if (!SKIP.includes(L.g || '-')) B.add(lock(L, R), H);
  /* back swirl */
  for (const T of swirl(Math.PI, .24, R, 7, .5)) B.add(T, Object.assign({}, H, { lo: .9, hi: 1.06 }));
  /* short tail at the nape with an ochre tie */
  { const top = shell(Math.PI, -.45, 1.0).add(new V(0, 0, -.01)); const tail = tube([[0, 0, .012, .028, .034], [-.004, -.035, -.002, .032, .038], [-.002, -.075, -.006, .028, .032], [.004, -.115, .0, .018, .022], [.008, -.145, .01, .007, .009]].map(([x, y, z, f, s]) => ({ p: [top.x + x, top.y + y, top.z + z], f, b: f, s, sp: .12 })), 8, { ref: new V(0, 0, -1), cap0: .004, cap1: .01, R });
    B.add(tail, Object.assign({}, H, { y0: top.y - .2, y1: top.y })); const tie = tube([[0, .004, 0], [0, -.012, -.003]].map(([x, y, z]) => ({ p: [top.x + x, top.y - .028 + y, top.z - .022 + z], f: .036, s: .04 })), 10, { ref: new V(0, 0, -1), cap0: false, cap1: false, R });
    B.add(tie, { base: C.tie, y0: top.y - .05, y1: top.y, lo: .85, hi: 1.05 }) }
  /* --- neck + torso --- */
  B.add(tube([[0, .64, .0, .03], [0, .7, .002, .03], [0, .725, .006, .028]].map(([x, y, z, r]) => ({ p: [x, y, z], f: r, s: r * 1.05 })), 8, { cap0: false, cap1: false, R }), { base: C.skin, y0: .64, y1: .72, lo: .7, hi: .95 });
  const TOR = [[.455, .0, .084, .078, .104, .05], [.49, .0, .072, .068, .092], [.54, .002, .066, .064, .086], [.59, .004, .07, .066, .093], [.625, .002, .074, .066, .102], [.652, .0, .062, .058, .094], [.672, .0, .044, .042, .062], [.684, .0, .03, .03, .036]];
  const torso = tube(TOR.map(([y, z, f, b, s, sp]) => ({ p: [0, y, z], f, b, s, sp })), 16, { cap0: false, cap1: false, rot: Math.PI / 16, R });
  B.add(torso, { base: (p) => C.shirt, y0: .45, y1: .68, lo: .78, hi: 1.04, ao: [[.49, .025, .15], [.675, .012, .2]] });
  /* sage vest over it, open V at the front with laces */
  const vest = tube([[.455, .0, .09, .084, .11, .04], [.5, .0, .079, .074, .099], [.545, .002, .073, .07, .093], [.59, .004, .077, .072, .099], [.625, .002, .08, .072, .107], [.648, .0, .068, .064, .1]].map(([y, z, f, b, s, sp]) => ({ p: [0, y, z], f, b, s, sp })), 16, { cap0: false, cap1: false, open: i => .04 + Math.max(0, [.455, .5, .545, .59, .625, .648][i] - .49) * 3.2, R });
  B.add(vest, { base: (p) => C.vest.clone().lerp(C.vestL, sstep(.56, .64, p.y) * .3), y0: .45, y1: .65, lo: .75, hi: 1.02, ao: [[.48, .03, .18]], keep: (c) => !(c.y > .615 && Math.abs(c.x) > .07) });
  for (let i = 0; i < 3; i++) { const y = .515 + i * .028, w = .006 + (y - .49) * .25; B.add(tube([[-w, y + .01, .0752 + .001 * i], [w, y - .006, .0752 + .001 * i]].map(p => ({ p, f: .0025, s: .0025 })), 4, { R }), { base: C.lace, flat: true }) }
  /* big folded collar */
  for (const s of [-1, 1]) {
    const pts = [new V(s * .008, .684, .036), new V(s * .055, .672, .03), new V(s * .066, .645, .045), new V(s * .03, .628, .07)].map(p => p);
    B.add(slab(pts, new V(s * .15, .9, .45).normalize(), .006), { base: C.shirt, y0: .62, y1: .69, lo: .92, hi: 1.06 });
  }
  B.add(tube([[0, .672, -.004], [0, .698, -.008]].map(p => ({ p, f: .044, b: .05, s: .058 })), 12, { cap0: false, cap1: false, rot: Math.PI / 12, R }), { base: C.scarf, y0: .66, y1: .7, lo: .82, hi: 1.04 });
  /* ochre neckerchief: a knot + a small triangle */
  B.add(box(new V(-.03, .672, .046), [.012, .01, .008], new V(1, 0, 0), new V(0, 1, 0), new V(0, 0, 1), .8), { base: C.scarf, y0: .645, y1: .665, lo: .85, hi: 1.05 });
  /* --- arms --- */
  for (const s of [-1, 1]) {
    const sh = [s * .088, .648, -.004], el = [s * .128, .545, .0], wr = [s * .156, .45, .014], ha = [s * .162, .415, .02];
    B.add(tube([[...sh, .036, .038], [s * .104, .615, -.002, .044, .044], [s * .114, .585, -.001, .044, .044, .1], [s * .118, .572, -.001, .036, .036]].map(([x, y, z, f, s2, sp]) => ({ p: [x, y, z], f, s: s2, sp })), 10, { ref: new V(0, 0, 1), cap0: .01, cap1: false, R }),
      { base: C.shirt, y0: .56, y1: .66, lo: .78, hi: 1.04, ao: [[.575, .01, .15]] });
    B.add(tube([[s * .112, .59, 0, .022], el.concat(.021), [s * .142, .5, .006, .02]].map(([x, y, z, r]) => ({ p: [x, y, z], f: r, s: r })), 8, { cap0: false, cap1: false, R }), { base: C.skin, y0: .5, y1: .58, lo: .82, hi: .98 });
    /* bracer + fingerless glove + hand */
    B.add(tube([[s * .138, .515, .004, .024], [s * .148, .485, .009, .027], [s * .156, .452, .014, .026]].map(([x, y, z, r]) => ({ p: [x, y, z], f: r, s: r * 1.05, sp: .04 })), 10, { cap0: false, cap1: false, R }),
      { base: (p, n, t) => C.bracer.clone().lerp(C.cuff, t > .9 || t < .1 ? .5 : 0), y0: .45, y1: .52, lo: .8, hi: 1.08 });
    B.add(tube([[s * .155, .456, .014, .022, .025], [s * .16, .432, .018, .024, .028], [s * .163, .41, .022, .021, .024], [s * .164, .392, .024, .015, .017]].map(([x, y, z, f, s2]) => ({ p: [x, y, z], f, s: s2 })), 8, { cap0: false, cap1: .008, ref: new V(s, 0, 0), R }),
      { base: (p) => p.y > .418 ? C.glove : C.skin, y0: .39, y1: .45, lo: .85, hi: 1.02 });
    B.add(tube([[s * .148 + s * -.004, .43, .03, .007], [s * .146, .414, .036, .007], [s * .148, .404, .036, .006]].map(([x, y, z, r]) => ({ p: [x, y, z], f: r, s: r })), 6, { cap0: false, cap1: .004, R }), { base: C.skin, y0: .4, y1: .43, lo: .85, hi: 1 });   /* thumb */
  }
  /* --- belt, buckle, pouches --- */
  const belt = tube([[.442, .094, .088, .114], [.452, .095, .089, .115], [.478, .092, .086, .112], [.49, .089, .083, .108]].map(([y, f, b, s]) => ({ p: [0, y, .0], f, b, s })), 18, { cap0: false, cap1: false, rot: Math.PI / 18, R });
  B.add(belt, { base: (p, n, t) => C.belt.clone().lerp(C.cuff, (t > .85 || t < .12) ? .35 : 0), y0: .44, y1: .49, lo: .82, hi: 1.08 });
  { const ring = []; for (let i = 0; i <= 12; i++) { const a = i / 12 * Math.PI * 2; ring.push({ p: [Math.cos(a) * .019, .466 + Math.sin(a) * .016, .099], f: .0045, s: .0045 }) } B.add(tube(ring, 6, { ref: new V(0, 0, 1), cap0: false, cap1: false, R }), { base: C.buckle, y0: .45, y1: .485, lo: .8, hi: 1.12, vr: .02 });
    B.add(box(new V(0, .466, .099), [.004, .015, .004]), { base: C.buckle, y0: .45, y1: .485, lo: .85, hi: 1.1 }) }
  const pouch = (x, z, yaw, w = .026, h = .028, d = .016) => { const Xa = new V(Math.cos(yaw), 0, -Math.sin(yaw)), Za = new V(Math.sin(yaw), 0, Math.cos(yaw)), c = new V(x, .45, z);
    B.add(box(c, [w, h, d], Xa, new V(0, 1, 0), Za, .92), { base: C.pouch, y0: .42, y1: .48, lo: .78, hi: 1.05, ao: [[.475, .01, .1]] });
    B.add(box(c.clone().add(new V(0, .016, 0)).addScaledVector(Za, .006), [w * 1.05, .013, d * .8], Xa, new V(0, 1, 0), Za, 1), { base: C.cuff, y0: .44, y1: .48, lo: .85, hi: 1.08 });
    B.add(box(c.clone().add(new V(0, .006, 0)).addScaledVector(Za, d + .002), [.004, .004, .002], Xa, new V(0, 1, 0), Za), { base: C.buckle, flat: true }) };
  pouch(-.075, .07, -.75); pouch(-.1, -.05, -2.0, .02, .024, .014);
  /* --- pleated skirt with an ochre hem --- */
  const SK = [[.475, .086, .081, .108, 0], [.44, .1, .094, .124, .05], [.39, .123, .116, .148, .1], [.345, .142, .136, .168, .13], [.333, .147, .141, .173, .13], [.318, .15, .144, .177, .13]];
  B.add(tube(SK.map(([y, f, b, s, sp]) => ({ p: [0, y, -.004], f, b, s, sp })), 24, { cap0: false, cap1: false, R }),
    { base: (p, n, t, a, cen) => (cen.y < .336 ? C.trim : C.skirt.clone().lerp(C.skirtL, (Math.cos(a * 12) * .5 + .5) * .3)), y0: .32, y1: .47, lo: .74, hi: 1.08, ao: [[.465, .02, .22]] });
  /* --- legs + boots --- */
  for (const s of [-1, 1]) {
    const x = s * .048;
    B.add(tube([[x, .42, 0, .027], [x * 1.0, .3, 0, .022], [x * 1.0, .2, .002, .02], [x * 1.0, .14, .002, .02]].map(([x1, y, z, r]) => ({ p: [x1, y, z], f: r, s: r })), 10, { cap0: false, cap1: false, R }), { base: C.leg, y0: .14, y1: .34, lo: .7, hi: 1.0 });
    B.add(tube([[x, .02, .0, .026, .028], [x, .08, .0, .024, .025], [x, .12, 0, .023, .024], [x, .135, 0, .025, .026]].map(([x1, y, z, f, s2]) => ({ p: [x1, y, z], f, b: f, s: s2 })), 10, { cap0: false, cap1: false, R }), { base: C.boot, y0: .0, y1: .15, lo: .75, hi: 1.02 });
    B.add(tube([[x, .118, 0, .028, .03, .05], [x, .132, 0, .032, .034, .08], [x, .152, 0, .034, .036, .08], [x, .157, 0, .028, .03]].map(([x1, y, z, f, s2, sp]) => ({ p: [x1, y, z], f, b: f, s: s2, sp })), 12, { cap0: false, cap1: false, R }), { base: C.cuff, y0: .13, y1: .178, lo: .8, hi: 1.08 });
    B.add(tube([[x, .03, -.026, .024, .026], [x, .027, .005, .025, .028], [x * 1.02, .022, .036, .018, .024], [x * 1.03, .016, .054, .011, .016]].map(([x1, y, z, f, s2]) => ({ p: [x1, y, z], f, b: f * .9, s: s2 })), 8, { ref: new V(0, 1, 0), cap0: .01, cap1: .008, R }), { base: C.boot, y0: .0, y1: .06, lo: .8, hi: 1.05 });
    B.add(box(new V(x, .004, .012), [.026, .004, .046]), { base: C.sole, flat: true });
  }
  /* --- satchel on her left hip · strap over the right shoulder --- */
  { const c = new V(.118, .405, .035), Xa = new V(.94, 0, -.34).normalize(), Za = new V(.34, 0, .94).normalize();
    B.add(box(c, [.05, .042, .02], Xa, new V(0, 1, 0), Za, .95), { base: C.satchel, y0: .37, y1: .45, lo: .76, hi: 1.05, ao: [[.37, .01, .12]] });
    B.add(slab([c.clone().addScaledVector(Za, .021).add(new V(0, .043, 0)).addScaledVector(Xa, -.052), c.clone().addScaledVector(Za, .021).add(new V(0, .043, 0)).addScaledVector(Xa, .052), c.clone().addScaledVector(Za, .025).add(new V(0, -.005, 0)).addScaledVector(Xa, .05), c.clone().addScaledVector(Za, .025).add(new V(0, -.018, 0)), c.clone().addScaledVector(Za, .025).add(new V(0, -.005, 0)).addScaledVector(Xa, -.05)], Za, .004),
      { base: C.cuff, y0: .39, y1: .45, lo: .85, hi: 1.08 });
    B.add(box(c.clone().addScaledVector(Za, .028).add(new V(0, -.012, 0)), [.007, .007, .003], Xa, new V(0, 1, 0), Za), { base: C.buckle, y0: .39, y1: .41, lo: .9, hi: 1.1 });
    B.add(box(c.clone().add(new V(0, .05, 0)).addScaledVector(Za, -.004), [.008, .016, .022], Xa, new V(0, 1, 0), Za), { base: C.strap, y0: .44, y1: .48, lo: .85, hi: 1.05 }) }
  /* --- travel sword in a sheath, diagonal on the back (hilt over her left shoulder) --- */
  { const a = new V(-.17, .25, -.16), b = new V(.13, .72, -.105), d = b.clone().sub(a).normalize(), side = d.clone().cross(new V(0, 0, -1)).normalize();
    const P = t => a.clone().lerp(b, t);
    B.add(tube([0, .04, .06, .07, .49, .5, .53, .54, .94, .95, 1].map((t, i) => ({ p: P(t).toArray(), f: Math.min(.014, .007 + t * .1) + (t > .93 || (t >= .5 && t <= .53) || t < .065 ? .0015 : 0), s: Math.min(.026, .012 + t * .25) + (t > .93 || (t >= .5 && t <= .53) || t < .065 ? .002 : 0) })), 6, { ref: new V(0, 0, -1), cap0: .012, cap1: false, R }),
      { base: (p, n, t, aa, cen) => { const tt = cen.clone().sub(a).dot(d) / b.distanceTo(a); return (tt < .06 || (tt > .5 && tt < .53) || tt > .95) ? C.brass : C.sheath }, y0: .25, y1: .72, lo: .78, hi: 1.08 });
    const g0 = b.clone().addScaledVector(d, .006);
    B.add(box(g0.clone().addScaledVector(d, .006), [.044, .008, .011], side, d, new V(0, 0, -1).addScaledVector(d, 0)), { base: C.brass, y0: .7, y1: .75, lo: .85, hi: 1.12 });
    B.add(tube([.014, .03, .05, .07, .085].map(u => ({ p: g0.clone().addScaledVector(d, u).toArray(), f: .009, s: .009, sp: .1 })), 8, { cap0: false, cap1: false, R }), { base: (p, n, t) => (Math.floor(t * 8) % 2 ? C.grip : C.grip.clone().multiplyScalar(.7)), y0: .7, y1: .8, lo: .9, hi: 1.05 });
    const pm = g0.clone().addScaledVector(d, .098); B.add(tube([[-.0, .0], [.012, .013], [.026, .0]].map(([u, r]) => ({ p: pm.clone().addScaledVector(d, u - .004).toArray(), f: r * .8 + .002, s: r + .002 })), 6, { cap0: .004, cap1: .006, R }), { base: C.brass, y0: .76, y1: .83, lo: .85, hi: 1.12 });
    /* sword strap: back of the sheath to her right shoulder, across the chest */
    const sp2 = [[.07, .63, -.09], [.075, .66, -.04], [.068, .658, .025], [.05, .62, .08], [-.01, .555, .087], [-.07, .5, .083], [-.105, .465, .04]];
    B.add(tube(sp2.map(p => ({ p, f: .0035, s: .008 })), 4, { ref: i => new V(0, .3, sp2[i][2] >= 0 ? 1 : -1).normalize(), cap0: false, cap1: false, R }), { base: C.belt, y0: .44, y1: .66, lo: .85, hi: 1.05 }) }
  const G = B.group({ outline: o.outline ?? .0035, rim: .2 });
  G.userData.name = ['คีลี นักเดินทาง', 'KEALEE wanderer']; G.userData.h = 1.0; return G;
}
export const CHIBI = { girl };
