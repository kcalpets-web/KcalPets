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
    for (const tr of T) { const [A, B, C, io] = tr, grp = G0 + (o.crease ? ((tr.k ?? 999) < 100 && o.crease === 2 ? Math.floor(tr.k / 2) : (tr.k ?? 999)) : 0);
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
          if (!o.nolight) { if (l < 0) c.lerp(c.clone().multiply(o.cool || COOL).multiplyScalar(1.15), Math.min(o.coolMax ?? .45, -l * .6)); else c.lerp(c.clone().multiply(WARM).multiplyScalar(1.12), l * .35);
            c.multiplyScalar(.86 + .2 * Math.max(0, l)) }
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

/* ---------------- the head + hair ---------------- */
const HC = new V(0, .835, .0), HR = new V(.153, .148, .138);
/* head profile: dy, side, front, back, cz · a near-sphere, a touch wider than tall, soft round chin */
const HEADP = [[-.15, .05, .05, .045, .02], [-.13, .088, .085, .075, .018], [-.1, .12, .112, .102, .012], [-.06, .143, .128, .122, .006], [-.015, .154, .136, .134, .002],
  [.03, .154, .135, .138, 0], [.07, .146, .126, .136, -.002], [.105, .126, .108, .124, -.004], [.13, .097, .082, .1, -.006], [.148, .055, .046, .06, -.008]];
function headTris(R) { return tube(HEADP.map(([dy, s, f, b, cz]) => ({ p: [0, HC.y + dy, HC.z + cz], f, b, s })), 24, { ref: new V(0, 0, 1), rot: Math.PI / 24, cap0: -.006, cap1: .006, R }) }
/* head + hair are built at 1.0 then scaled 1.1 about the chin (bigger chibi head) */
const XF = new THREE.Matrix4().makeTranslation(0, .69, 0).multiply(new THREE.Matrix4().makeScale(1.1, 1.1, 1.1)).multiply(new THREE.Matrix4().makeTranslation(0, -.69, 0));
/* point on the hair shell at yaw th (0 = front, + = her left = +x), pitch ph · below the equator the hair falls straight (bob) */
function shell(th, ph, sc = 1) {
  /* above the equator: an onion dome (crown raised) · below: flares out ~12% at cheek height, then tucks in at the tips */
  let hz, hy;
  if (ph >= 0) { hz = Math.cos(ph); hy = Math.sin(ph) * (1 + .14 * Math.sin(ph) ** 4) }
  else { const u = Math.min(1.2, -ph / .7); hz = 1 + .14 * Math.sin(Math.PI * Math.min(u, 1) * .72) - .1 * u ** 3; hy = Math.sin(ph) * 1.25 }
  return new V(Math.sin(th) * HR.x * 1.1 * hz * sc, HC.y + .006 + hy * HR.y * 1.1 * (ph < 0 ? 1 : sc), HC.z + Math.cos(th) * HR.z * 1.12 * hz * sc);
}
const outw = (th, ph) => new V(Math.sin(th) * Math.cos(Math.max(ph, -.2)), Math.sin(Math.max(ph, -.2)) * .8, Math.cos(th) * Math.cos(Math.max(ph, -.2))).normalize();
/* one BIG planar lock: a diamond section (sharp ridge, flat halves) with 8 verts so strokes can be painted along it · 11 sections */
const DIAMOND = a => 1 / (Math.abs(Math.cos(a)) + Math.abs(Math.sin(a)));
function lock(L, R) {
  const N = L.n || 11, secs = [], refs = [];
  for (let i = 0; i < N; i++) {
    const t = i / (N - 1), e = L.ease ? t ** L.ease : t, th = L.a[0] + (L.b[0] - L.a[0]) * e + (L.bend || 0) * Math.sin(Math.PI * t) + (L.sb || 0) * Math.sin(2 * Math.PI * t), ph = L.a[1] + (L.b[1] - L.a[1]) * t;
    const p = shell(th, ph, 1 + (L.lift ?? .1) * Math.sin(Math.PI * Math.min(1, t * 1.15)) + (L.root ?? -.06) * (1 - t) ** 2);
    const ow = outw(th, ph); p.addScaledVector(ow, (L.curl || 0) * t ** 2.2);
    const w = (L.wt !== undefined ? L.w * ((1 - t) + L.wt * t) * Math.min(1, .7 + t * 3) : L.w * (1 - .5 * t ** 2.2) * Math.min(1, .5 + t * 2.2)) + .003, h = L.h * (1 - .45 * t) + .003;
    secs.push({ p: p.toArray(), f: h, b: h * .6, s: w }); refs.push(ow);
  }
  return tube(secs, 8, { ref: i => refs[i].clone(), rad: DIAMOND, cap0: false, cap1: .014, R });
}
/* the spiral bun (70%), sunk into the hair: a dark dome + one soft ribbon rolled 1.6 turns */
function bun(R) {
  const P0 = shell(Math.PI, .3, 1.0), N = outw(Math.PI, .3), U = new V(1, 0, 0), W = N.clone().cross(U).normalize(), T = {};
  T.dome = tube([[-.035, .07], [-.01, .07], [.008, .06], [.02, .035]].map(([h, r]) => ({ p: P0.clone().addScaledVector(N, h).toArray(), f: r, s: r })), 14, { ref: W.clone(), cap0: false, cap1: .005, R });
  const secs = [], M = 24;
  for (let i = 0; i < M; i++) { const t = i / (M - 1), ang = -.6 + 1.6 * Math.PI * 2 * t, r = .07 * (1 - .86 * t), hgt = -.002 + .03 * t - .008 * t * t;
    secs.push({ p: P0.clone().addScaledVector(N, hgt).addScaledVector(U, Math.cos(ang) * r).addScaledVector(W, Math.sin(ang) * r).toArray(), f: .012 * (1 - .3 * t), b: .011, s: .021 * (1 - .45 * t) }) }
  T.rib = tube(secs, 8, { ref: N.clone(), cap0: .009, cap1: .006, R });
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
const onSurf = (at, x, y, off) => { const n = at.n, X = new V(0, 1, 0).cross(n).normalize(), Y = n.clone().cross(X); return vx(at.p.clone().addScaledVector(X, x).addScaledVector(Y, y).addScaledVector(n, off + .0006 * (1 - Math.hypot(x, y) * 30))) };
/* a flat decal polygon (pts in local 2D [x,y]) sitting on the surface */
function decal(at, pts, off = .0015) {
  const P = pts.map(([x, y]) => onSurf(at, x, y, off)), c = at.p.clone().addScaledVector(at.n, -.01), T = [];
  for (let i = 1; i < P.length - 1; i++) T.push([P[0], P[i], P[i + 1], c]); return T;
}
/* a curved stroke: centre-line pts [x,y,halfWidth] */
function stroke(at, pts, off = .0018) {
  const T = [], c = at.p.clone().addScaledVector(at.n, -.01), L = [], Rr = [];
  pts.forEach(([x, y, w], i) => { const q = pts[Math.min(i + 1, pts.length - 1)], p0 = pts[Math.max(i - 1, 0)], dx = q[0] - p0[0], dy = q[1] - p0[1], l = Math.hypot(dx, dy) || 1;
    L.push(onSurf(at, x - dy / l * w, y + dx / l * w, off)); Rr.push(onSurf(at, x + dy / l * w, y - dx / l * w, off)) });
  for (let i = 0; i < pts.length - 1; i++) T.push([L[i], Rr[i], Rr[i + 1], c], [L[i], Rr[i + 1], L[i + 1], c]); return T;
}
const almond = (w, hU, hD, k = 9) => { const r = []; for (let i = 0; i < k; i++) { const a = Math.PI * 2 * i / k, s = Math.sin(a); r.push([Math.cos(a) * w, s > 0 ? s * hU : s * hD]) } return r };

/* ---------------- the KEALEE wanderer (girl) ---------------- */
const PAL = {
  skin: '#f4d6c0', skinT: '#f7dccb', skinB: '#e8b9a2', skinD: '#dba48c', blush: '#ef9a8c', lip: '#8a3e38', eye: '#2a1a17', eyeL: '#7a4630', brow: '#5a2c1c',
  hair: '#70361f', hairL: '#b8693e', hairD: '#4a2214', tie: '#d8a243',
  shirt: '#f1e6cf', vest: '#7d9862', vestL: '#a2b97f', lace: '#5a3a26', scarf: '#dea14a',
  skirt: '#3f6f7d', skirtL: '#6aa0ab', trim: '#dcb056', belt: '#5c3522', buckle: '#e0b558', pouch: '#87603c', satchel: '#a07444', strap: '#6d4229',
  leg: '#4a3e4c', boot: '#6b4330', cuff: '#94643f', sole: '#3a261c', bracer: '#7c4a2c', glove: '#5e3a26',
  sheath: '#4a2a1c', brass: '#d6ad55', grip: '#3f6f7d',
};
export function girl(o = {}) {
  const C = {}; for (const k in PAL) C[k] = col(PAL[k]);
  const B = new Painter(7), R = B.R, SKIP = globalThis.__skip || '';
  /* --- head (smooth, painted top-down gradient, blush under the eyes, fringe shadow on the forehead) --- */
  const HT = headTris(R);
  B.add(HT, { base: (p) => { const c = C.skinB.clone().lerp(C.skinT, sstep(HC.y - .15, HC.y + .06, p.y));
      const ch = Math.exp(-(((Math.abs(p.x) - .074) / .03) ** 2) - (((p.y - HC.y + .066) / .02) ** 2)) * sstep(.03, .08, p.z); return c.lerp(C.blush, ch * .55) },
    lo: 1, hi: 1, y0: 0, y1: 1, nolight: true, vr: 0, hj: 0, ao: [[HC.y + .075, .04, .15], [HC.y - .15, .012, .08]], layer: 's', xf: XF });
  /* eyes: round dark almonds with a brown iris and a catchlight · a lid stroke flicking up at the outer corner · gentle brows · a tiny smile */
  const F = (T, c) => B.add(T, { base: c, flat: true, layer: 'f', xf: XF });
  for (const s of [-1, 1]) {
    const e = faceOn(HT, s * .3, -.2);
    F(decal(e, almond(.021, .02, .02, 18), .0012), C.eye);
    F(decal(e, almond(.0135, .0135, .0135, 14).map(([x, y]) => [x, y - .002]), .002), C.eyeL);
    F(decal(e, almond(.0042, .0042, .0042, 8).map(([x, y]) => [x - .0045 * s, y + .0025]), .0028), col('#fff8ee'));
    const lid = []; for (let i = 0; i <= 8; i++) { const a = Math.PI * (.95 - .9 * i / 8); lid.push([s * Math.cos(a) * .0225, Math.sin(a) * .0215 + (i === 8 ? .0035 : 0), .0016 + .0008 * Math.sin(Math.PI * i / 8)]) }
    lid.push([s * .027, .0085, .0007]); F(stroke(e, lid, .0019), C.eye);
    const b2 = faceOn(HT, s * .31, .06), br = []; for (let i = 0; i <= 6; i++) { const u = -1 + 2 * i / 6; br.push([u * .015 * s, .0035 * (1 - u * u) - .001 * u, .0018 * (1 - .4 * Math.abs(u))]) }
    F(stroke(b2, br), C.brow);
  }
  { const m = faceOn(HT, 0, -.56), sm = []; for (let i = 0; i <= 6; i++) { const u = -1 + 2 * i / 6; sm.push([u * .0085, .0028 * u * u - .0012, .0011]) } F(stroke(m, sm, .0014), C.lip) }
  { const n2 = faceOn(HT, 0, -.38); F(decal(n2, [[-.003, -.0015], [.003, -.0015], [0, .0025]], .0012), C.skinD) }
  /* --- hair: ~14 big locks, smooth halves with a crisp ridge, gradients painted per lock --- */
  const hairCol = (p, n, t, a) => {
    const ridge = Math.cos(a), sheen = Math.exp(-(((p.y - (HC.y + .08)) / .06) ** 2));
    const c = C.hair.clone().lerp(C.hairD, Math.max(0, -ridge) * .6 + (1 - sstep(0, .3, t)) * .25);
    c.lerp(C.hairL, Math.max(0, ridge) * (.18 + .4 * sheen) + Math.max(0, 1 - Math.abs(ridge)) * 0);
    return c.lerp(C.hairD, sstep(HC.y - .04, HC.y - .2, p.y) * .35 + (1 - Math.abs(ridge)) * .12);
  };
  const H = { base: hairCol, lo: 1, hi: 1, y0: 0, y1: 1, vr: 0, hj: 0, nolight: true, crease: true, layer: 's', xf: XF };
  /* scalp cap under the locks */
  { const cap = tube([[-.07, .13], [-.03, .138], [.02, .143], [.06, .137], [.095, .118], [.125, .088], [.145, .05], [.156, .0]].map(([dy, r]) => ({ p: [0, HC.y + .008 + dy * 1.08, HC.z - .004], f: r * 1.07, b: r * 1.12, s: r * 1.16 })), 20, { cap0: false, cap1: .004, rot: Math.PI / 20, R });
    B.add(cap, Object.assign({}, H, { crease: false, base: (p) => C.hair.clone().lerp(C.hairD, .12), keep: (c) => { const d = c.clone().sub(HC), th = Math.atan2(d.x, d.z), ph = Math.asin(Math.max(-1, Math.min(1, d.y / d.length()))); return !(Math.abs(th) < 1.35 && ph < .42) } })) }
  const locks = [
    /* fringe (parted at her right, sweeping to her left) */
    { g: 'fringe', a: [-.35, 1.2], b: [.42, .1], w: .085, h: .04, lift: .15, ease: .75, bend: .12 },
    { g: 'fringe', a: [-.25, 1.15], b: [1.02, -.18], w: .08, h: .038, lift: .16, ease: .8, bend: .08, curl: .01 },
    { g: 'fringe', a: [-.45, 1.1], b: [-.76, .04], w: .065, h: .035, lift: .1, bend: -.05 },
    { g: 'fringe', a: [-.32, 1.18], b: [.02, .22], w: .075, h: .035, lift: .12, bend: .04 },
    /* crown */
    { g: 'crown', a: [1.05, 1.3], b: [1.5, .35], w: .09, h: .035, lift: .035 },
    { g: 'crown', a: [2.15, 1.3], b: [2.55, .3], w: .09, h: .035, lift: .035 },
    { g: 'crown', a: [-1.75, 1.3], b: [-2.3, .32], w: .09, h: .035, lift: .035 },
  ];
  for (const s of [-1, 1]) {
    locks.push({ g: 'frame', a: [s * .95, .82], b: [s * 1.0, -.62], w: .06, h: .035, lift: .06, curl: .025, bend: s * .04 });
    locks.push({ g: 'frame', a: [s * 1.35, .72], b: [s * 1.45, -.7], w: .075, h: .04, lift: .07, curl: .03, bend: s * .04 });
    for (const th of [1.9, 2.4, 2.85]) locks.push({ g: 'bob', a: [s * (th - .1), th > 2.2 ? .12 : .5], b: [s * (th + .06), -.66 - (th === 2.4 ? .05 : 0)], w: .085, h: .04, lift: .065, curl: .035, bend: s * .05 });
  }
  locks.push({ g: 'bob', a: [Math.PI, .02], b: [Math.PI, -.62], w: .08, h: .04, lift: .06, curl: .035 });
  for (const L of locks) if (!SKIP.includes(L.g)) B.add(lock(L, R), H);
  /* spiral bun */
  { const T = bun(R); B.add(T.dome, Object.assign({}, H, { crease: false, base: (p) => C.hairD.clone().lerp(C.hair, .25) }));
    B.add(T.rib, Object.assign({}, H, { base: (p, n, t, a) => { const r = Math.cos(a), c = C.hair.clone().lerp(C.hairL, Math.max(0, r) * (.25 + .3 * t)); return c.multiplyScalar(1 - .25 * (1 - Math.abs(r)) - .25 * Math.max(0, -r)) } })) }
  /* short tail at the nape with an ochre tie */
  { const top = shell(Math.PI, -.45, 1.0).add(new V(0, 0, -.01)); const tail = tube([[0, 0, .012, .028, .034], [-.004, -.035, -.002, .032, .038], [-.002, -.075, -.006, .028, .032], [.004, -.115, .0, .018, .022], [.008, -.145, .01, .007, .009]].map(([x, y, z, f, s]) => ({ p: [top.x + x, top.y + y, top.z + z], f, b: f, s })), 8, { ref: new V(0, 0, -1), cap0: .004, cap1: .01, R });
    B.add(tail, Object.assign({}, H, { crease: false, base: (p, n, t) => C.hair.clone().lerp(C.hairD, .2 + .3 * t) }));
    B.add(tube([[0, .004, 0], [0, -.012, -.003]].map(([x, y, z]) => ({ p: [top.x + x, top.y - .028 + y, top.z - .022 + z], f: .036, s: .04 })), 10, { ref: new V(0, 0, -1), cap0: false, cap1: false, R }), { base: C.tie, y0: top.y - .05, y1: top.y, lo: .85, hi: 1.05, xf: XF }) }
  /* --- neck + torso --- */
  B.add(tube([[0, .64, .0, .03], [0, .7, .002, .03], [0, .725, .006, .028]].map(([x, y, z, r]) => ({ p: [x, y, z], f: r, s: r * 1.05 })), 8, { cap0: false, cap1: false, R }), { base: C.skin, y0: .64, y1: .71, lo: .78, hi: .95, vr: .01 });
  const TOR = [[.455, .0, .084, .078, .104, .05], [.49, .0, .072, .068, .092], [.54, .002, .066, .064, .086], [.59, .004, .07, .066, .093], [.625, .002, .074, .066, .102], [.652, .0, .062, .058, .094], [.672, .0, .044, .042, .062], [.684, .0, .03, .03, .036]];
  B.add(tube(TOR.map(([y, z, f, b, s, sp]) => ({ p: [0, y, z], f, b, s, sp })), 16, { cap0: false, cap1: false, rot: Math.PI / 16, R }),
    { base: (p) => C.shirt.clone().multiplyScalar(1 - .2 * sstep(.06, .085, Math.abs(p.x)) * Math.exp(-(((p.y - .6) / .03) ** 2))), y0: .45, y1: .68, lo: .8, hi: 1.04, vr: .02, hj: .02, ao: [[.49, .022, .2], [.675, .012, .2]] });
  /* sage vest, open V with laces · seams painted darker */
  const VY = [.455, .5, .545, .59, .625, .648], gapOf = y => .04 + Math.max(0, y - .49) * 3.2;
  B.add(tube([[.455, .0, .09, .084, .11, .04], [.5, .0, .079, .074, .099], [.545, .002, .073, .07, .093], [.59, .004, .077, .072, .099], [.625, .002, .08, .072, .107], [.648, .0, .068, .064, .1]].map(([y, z, f, b, s, sp]) => ({ p: [0, y, z], f, b, s, sp })), 16, { cap0: false, cap1: false, open: i => gapOf(VY[i]), R }),
    { base: (p) => { const ang = Math.abs(Math.atan2(p.x, p.z)), seam = Math.exp(-(((ang - gapOf(p.y)) / .22) ** 2)) + (p.y > .6 ? sstep(.05, .075, Math.abs(p.x)) * .6 : 0) + Math.exp(-(((Math.abs(ang - Math.PI / 2)) / .12) ** 2)) * .5;
        return C.vest.clone().lerp(C.vestL, sstep(.56, .64, p.y) * .3).multiplyScalar(1 - .2 * Math.min(1, seam)) },
      y0: .45, y1: .65, lo: .78, hi: 1.02, vr: .02, hj: .02, ao: [[.48, .03, .2]], keep: (c) => !(c.y > .615 && Math.abs(c.x) > .07) });
  for (let i = 0; i < 3; i++) { const y = .515 + i * .028, w = .009 + (y - .49) * .2, z = .0745 + .0012 * i; B.add(tube([[-w, y + .008, z], [w, y - .006, z]].map(p => ({ p, f: .0022, s: .0022 })), 4, { cap0: .001, cap1: .001, R }), { base: C.lace, flat: true }) }
  /* folded collar + ochre neckerchief with a round knot */
  for (const s of [-1, 1]) B.add(slab([new V(s * .008, .684, .036), new V(s * .055, .672, .03), new V(s * .066, .645, .045), new V(s * .03, .628, .07)], new V(s * .15, .9, .45).normalize(), .006), { base: C.shirt, y0: .62, y1: .69, lo: .92, hi: 1.06, vr: .01 });
  B.add(tube([[0, .672, -.004], [0, .698, -.008]].map(p => ({ p, f: .044, b: .05, s: .058 })), 14, { cap0: false, cap1: false, rot: Math.PI / 14, R }), { base: C.scarf, y0: .66, y1: .7, lo: .82, hi: 1.04, vr: .01 });
  B.add(tube([[-.026, .661, .046, .002], [-.027, .668, .051, .011], [-.028, .677, .05, .009], [-.028, .682, .046, .002]].map(([x, y, z, r]) => ({ p: [x, y, z], f: r, s: r * 1.15 })), 8, { cap0: .001, cap1: .001, R }), { base: C.scarf, y0: .66, y1: .684, lo: .85, hi: 1.08, vr: .01 });
  /* --- arms: tapered, clear wrist, round hands --- */
  for (const s of [-1, 1]) {
    B.add(tube([[s * .088, .648, -.004, .036, .038], [s * .104, .615, -.002, .044, .044], [s * .114, .585, -.001, .044, .044, .1], [s * .118, .572, -.001, .036, .036]].map(([x, y, z, f, s2, sp]) => ({ p: [x, y, z], f, s: s2, sp })), 10, { ref: new V(0, 0, 1), cap0: .01, cap1: false, R }),
      { base: C.shirt, y0: .56, y1: .66, lo: .78, hi: 1.04, vr: .02, ao: [[.575, .01, .2]] });
    B.add(tube([[s * .112, .59, 0, .023], [s * .127, .545, .0, .019], [s * .141, .5, .006, .016], [s * .15, .465, .011, .0145], [s * .154, .452, .013, .0135]].map(([x, y, z, r]) => ({ p: [x, y, z], f: r, s: r })), 8, { cap0: false, cap1: false, R }), { base: C.skin, y0: .46, y1: .58, lo: .85, hi: 1.0, vr: .01 });
    B.add(tube([[s * .134, .525, .003, .02], [s * .141, .5, .006, .0215], [s * .148, .475, .009, .0205], [s * .151, .463, .011, .018]].map(([x, y, z, r]) => ({ p: [x, y, z], f: r, s: r * 1.05 })), 10, { cap0: false, cap1: false, R }),
      { base: (p, n, t, a, cen) => C.bracer.clone().lerp(C.cuff, cen.y > .518 || cen.y < .468 ? .5 : 0), y0: .46, y1: .525, lo: .82, hi: 1.08, vr: .02 });
    B.add(tube([[s * .155, .452, .013, .015, .017], [s * .159, .438, .016, .022, .026], [s * .162, .418, .02, .024, .028], [s * .163, .4, .022, .019, .022], [s * .163, .39, .023, .011, .013]].map(([x, y, z, f, s2]) => ({ p: [x, y, z], f, s: s2 })), 10, { cap0: false, cap1: .006, ref: new V(s, 0, 0), R }),
      { base: (p) => p.y > .426 ? C.glove : C.skin, y0: .39, y1: .45, lo: .88, hi: 1.02, vr: .01 });
    B.add(tube([[s * .152, .432, .03, .008], [s * .149, .418, .038, .0075], [s * .15, .407, .039, .0065]].map(([x, y, z, r]) => ({ p: [x, y, z], f: r, s: r })), 6, { cap0: false, cap1: .005, R }), { base: C.skin, y0: .4, y1: .43, lo: .88, hi: 1, vr: .01 });
  }
  /* --- belt, buckle, pouches --- */
  B.add(tube([[.442, .094, .088, .114], [.452, .095, .089, .115], [.478, .092, .086, .112], [.49, .089, .083, .108]].map(([y, f, b, s]) => ({ p: [0, y, .0], f, b, s })), 18, { cap0: false, cap1: false, rot: Math.PI / 18, R }),
    { base: (p, n, t, a, cen) => C.belt.clone().lerp(C.cuff, (cen.y > .484 || cen.y < .447) ? .35 : 0), y0: .44, y1: .49, lo: .82, hi: 1.08, vr: .02 });
  { const ring = []; for (let i = 0; i <= 12; i++) { const a = i / 12 * Math.PI * 2; ring.push({ p: [Math.cos(a) * .019, .466 + Math.sin(a) * .016, .099], f: .0045, s: .0045 }) } B.add(tube(ring, 6, { ref: new V(0, 0, 1), cap0: false, cap1: false, R }), { base: C.buckle, y0: .45, y1: .485, lo: .8, hi: 1.12, vr: .02 });
    B.add(box(new V(0, .466, .099), [.004, .015, .004]), { base: C.buckle, y0: .45, y1: .485, lo: .85, hi: 1.1 }) }
  const pouch = (x, z, yaw, w = .026, h = .028, d = .016) => { const Xa = new V(Math.cos(yaw), 0, -Math.sin(yaw)), Za = new V(Math.sin(yaw), 0, Math.cos(yaw)), c = new V(x, .45, z);
    B.add(box(c, [w, h, d], Xa, new V(0, 1, 0), Za, .92), { base: C.pouch, y0: .42, y1: .48, lo: .78, hi: 1.05, ao: [[.475, .01, .1]], vr: .02 });
    B.add(box(c.clone().add(new V(0, .016, 0)).addScaledVector(Za, .006), [w * 1.05, .013, d * .8], Xa, new V(0, 1, 0), Za, 1), { base: C.cuff, y0: .44, y1: .48, lo: .85, hi: 1.08, vr: .02 });
    B.add(box(c.clone().add(new V(0, .006, 0)).addScaledVector(Za, d + .002), [.004, .004, .002], Xa, new V(0, 1, 0), Za), { base: C.buckle, flat: true }) };
  pouch(-.075, .07, -.75); pouch(-.1, -.05, -2.0, .02, .024, .014);
  /* --- skirt: 8 soft pleats, darker valleys, lighter waist band, uneven hem flare, ochre trim --- */
  const SK = [[.475, .086, .081, .108], [.455, .094, .088, .117], [.44, .1, .094, .124], [.39, .123, .116, .148], [.345, .142, .136, .168], [.333, .147, .141, .173], [.318, .15, .144, .177]];
  B.add(tube(SK.map(([y, f, b, s]) => ({ p: [0, y, -.004], f, b, s })), 40, { cap0: false, cap1: false, R, rad: (a, i) => 1 + (i < 2 ? 0 : .055 * Math.cos(8 * a) * (.35 + .65 * (i - 2) / 4)) + (i >= 4 ? .035 * Math.sin(3 * a + 1) : 0) }),
    { base: (p, n, t, a, cen) => { if (cen.y < .336) return C.trim; const pl = Math.cos(8 * a); return C.skirt.clone().lerp(C.skirtL, Math.max(0, pl) * .35 + sstep(.43, .455, p.y) * .25).multiplyScalar(1 - .22 * Math.max(0, -pl)) },
      y0: .32, y1: .47, lo: .8, hi: 1.06, vr: .02, hj: .02, ao: [[.468, .016, .22]] });
  /* --- legs (tapered) + boots --- */
  for (const s of [-1, 1]) {
    const x = s * .048;
    B.add(tube([[x, .42, 0, .027], [x, .33, 0, .024], [x, .24, .002, .02], [x, .17, .002, .0175], [x, .14, .002, .017]].map(([x1, y, z, r]) => ({ p: [x1, y, z], f: r, s: r })), 10, { cap0: false, cap1: false, R }), { base: C.leg, y0: .14, y1: .34, lo: .72, hi: 1.0, vr: .015 });
    B.add(tube([[x, .02, .0, .026, .028], [x, .08, .0, .023, .024], [x, .12, 0, .021, .022], [x, .135, 0, .023, .024]].map(([x1, y, z, f, s2]) => ({ p: [x1, y, z], f, b: f, s: s2 })), 10, { cap0: false, cap1: false, R }), { base: C.boot, y0: .0, y1: .15, lo: .75, hi: 1.02, vr: .02 });
    B.add(tube([[x, .118, 0, .026, .028, .05], [x, .132, 0, .03, .032, .08], [x, .152, 0, .032, .034, .08], [x, .157, 0, .026, .028]].map(([x1, y, z, f, s2, sp]) => ({ p: [x1, y, z], f, b: f, s: s2, sp })), 12, { cap0: false, cap1: false, R }), { base: C.cuff, y0: .13, y1: .178, lo: .8, hi: 1.08, vr: .02 });
    B.add(tube([[x, .03, -.026, .024, .026], [x, .027, .005, .025, .028], [x * 1.02, .022, .036, .018, .024], [x * 1.03, .016, .054, .011, .016]].map(([x1, y, z, f, s2]) => ({ p: [x1, y, z], f, b: f * .9, s: s2 })), 8, { ref: new V(0, 1, 0), cap0: .01, cap1: .008, R }), { base: C.boot, y0: .0, y1: .06, lo: .8, hi: 1.05, vr: .02 });
    B.add(box(new V(x, .004, .012), [.026, .004, .046]), { base: C.sole, flat: true });
  }
  /* --- satchel on her left hip (hangs from the belt) --- */
  { const c = new V(.118, .405, .035), Xa = new V(.94, 0, -.34).normalize(), Za = new V(.34, 0, .94).normalize();
    B.add(box(c, [.05, .042, .02], Xa, new V(0, 1, 0), Za, .95), { base: C.satchel, y0: .37, y1: .45, lo: .76, hi: 1.05, ao: [[.37, .01, .12]], vr: .02 });
    B.add(slab([c.clone().addScaledVector(Za, .021).add(new V(0, .043, 0)).addScaledVector(Xa, -.052), c.clone().addScaledVector(Za, .021).add(new V(0, .043, 0)).addScaledVector(Xa, .052), c.clone().addScaledVector(Za, .025).add(new V(0, -.005, 0)).addScaledVector(Xa, .05), c.clone().addScaledVector(Za, .025).add(new V(0, -.018, 0)), c.clone().addScaledVector(Za, .025).add(new V(0, -.005, 0)).addScaledVector(Xa, -.05)], Za, .004),
      { base: C.cuff, y0: .39, y1: .45, lo: .85, hi: 1.08, vr: .02 });
    B.add(box(c.clone().addScaledVector(Za, .028).add(new V(0, -.012, 0)), [.007, .007, .003], Xa, new V(0, 1, 0), Za), { base: C.buckle, y0: .39, y1: .41, lo: .9, hi: 1.1 });
    B.add(box(c.clone().add(new V(0, .05, 0)).addScaledVector(Za, -.004), [.008, .016, .022], Xa, new V(0, 1, 0), Za), { base: C.strap, y0: .44, y1: .48, lo: .85, hi: 1.05 }) }
  /* --- travel sword: sheath laid flat on the back (~.02 off), held by the baldric + two leather loops --- */
  { const a = new V(-.15, .3, -.118), b = new V(.1, .655, -.086), d = b.clone().sub(a).normalize(), side = d.clone().cross(new V(0, 0, -1)).normalize(), Lh = b.distanceTo(a), P = t => a.clone().lerp(b, t);
    const band = t => t < .06 || t > .95;
    B.add(tube([0, .04, .06, .07, .3, .31, .34, .35, .7, .71, .74, .75, .94, .95, 1].map(t => ({ p: P(t).toArray(), f: Math.min(.013, .007 + t * .1) + (band(t) ? .0015 : 0), s: Math.min(.024, .012 + t * .25) + (band(t) ? .002 : 0) })), 6, { ref: new V(0, 0, -1), cap0: .012, cap1: false, R }),
      { base: (p, n, t, aa, cen) => { const tt = cen.clone().sub(a).dot(d) / Lh; return band(tt) ? C.brass : C.sheath }, y0: .3, y1: .66, lo: .8, hi: 1.08, vr: .02 });
    for (const t of [.32, .72]) B.add(tube([-.007, .007].map(u => ({ p: P(t + u / Lh).toArray(), f: .0155, s: .027 })), 8, { ref: new V(0, 0, -1), cap0: false, cap1: false, R }), { base: C.belt, y0: .3, y1: .66, lo: .85, hi: 1.05, vr: .01 });
    const g0 = b.clone().addScaledVector(d, .004);
    B.add(tube([-.026, -.012, .012, .026].map(u => ({ p: g0.clone().addScaledVector(d, .004).addScaledVector(side, u).toArray(), f: Math.abs(u) > .02 ? .005 : .007, s: Math.abs(u) > .02 ? .005 : .007 })), 6, { ref: d.clone(), cap0: .004, cap1: .004, R }), { base: C.brass, y0: .64, y1: .7, lo: .85, hi: 1.12, vr: .01 });
    B.add(tube([.01, .025, .04, .052].map(u => ({ p: g0.clone().addScaledVector(d, u).toArray(), f: .008, s: .008, sp: .1 })), 8, { cap0: false, cap1: false, R }), { base: (p, n, t) => (Math.floor(t * 6) % 2 ? C.grip : C.grip.clone().multiplyScalar(.72)), y0: .66, y1: .72, lo: .9, hi: 1.05, vr: .01 });
    const pm = g0.clone().addScaledVector(d, .056); B.add(tube([[0, .007], [.004, .009], [.01, .012], [.017, .01], [.022, .004]].map(([u, r]) => ({ p: pm.clone().addScaledVector(d, u).toArray(), f: r, s: r })), 10, { cap0: false, cap1: .003, R }), { base: C.brass, y0: .69, y1: .73, lo: .85, hi: 1.12, vr: .01 });
    /* baldric: over her right shoulder, across the chest to her left hip · behind, it runs under the sheath */
    const sp2 = [[.082, .6, -.084], [.062, .666, -.04], [.052, .677, .012], [.04, .652, .072], [-.005, .59, .088], [-.06, .528, .088], [-.1, .485, .064]];
    B.add(tube(sp2.map(p => ({ p, f: .003, s: .0085 })), 4, { ref: i => new V(0, .3, sp2[i][2] >= 0 ? 1 : -1).normalize(), cap0: false, cap1: false, R }), { base: C.belt, y0: .44, y1: .66, lo: .85, hi: 1.05, vr: .01 });
    const bk = [[.082, .6, -.084], [.0, .53, -.088], [-.08, .47, -.093], [-.11, .462, -.05]];
    B.add(tube(bk.map(p => ({ p, f: .003, s: .0085 })), 4, { ref: new V(0, 0, -1), cap0: false, cap1: false, R }), { base: C.belt, y0: .44, y1: .66, lo: .85, hi: 1.05, vr: .01 }) }
  const G = B.group({ outline: o.outline ?? 0, rim: .2 });
  G.userData.name = ['คีลี นักเดินทาง', 'KEALEE wanderer']; G.userData.h = 1.06; return G;
}
export const CHIBI = { girl };
