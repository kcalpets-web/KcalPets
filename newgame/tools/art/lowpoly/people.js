/* Low-poly PEOPLE · "Style R" (same faceted look as animals.js BUILD.R) · art test only (NOT in the game)
   4 characters · origin on the ground · face +z · ~1.7 m · < 2,500 tris each
     PEOPLE.hero()     male adventurer (the player): linen shirt · leather vest · trousers · boots · satchel · sword on the back
     PEOPLE.heroine()  female adventurer: ponytail · tunic · belt · leggings · boots · bow on the back
     PEOPLE.farmer()   villager / farmer: straw hat · apron · rolled sleeves
     PEOPLE.soldier()  kingdom soldier: helmet · faceted plate chest · tabard (kingdom blue) · spear
   Built with +x = forward, y = up, z = the figure's right, then turned so +x → +z (like animals.js).
   Every part = lofted rings (6-10 verts), each triangle one flat colour by region + a small value jitter. */
import * as THREE from '../../../lib/three.module.min.js';
import { loft } from '../wolf/free/lowpoly.js';
import { rimMat } from './animals.js';
const V = THREE.Vector3, M4 = THREE.Matrix4, Q = THREE.Quaternion, E = THREE.Euler;
const col = h => new THREE.Color(h), mix = (a, b, t) => a.clone().lerp(b, t);
function rng(seed) { return () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296 } }
const P = o => { const r = {}; for (const k in o) r[k] = Array.isArray(o[k]) ? o[k].map(col) : col(o[k]); return r };
const sh = (R, cs) => cs.length ? mix(cs[0], cs[1], R()) : cs.clone();

/* ---------- builder: b = body (flat facets) · e = eyes (a touch glossy) ---------- */
const _a = new V(), _b = new V();
class PB {
  constructor(seed) { this.R = rng(seed); this.k = { b: { p: [], c: [] }, e: { p: [], c: [] } } }
  /* fn(centroid, normal, tri, R) → Color | {e: Color} | null (null = drop the triangle, e.g. the open front of a vest) */
  add(tris, fn, m = null, vr = .07) {
    for (const t of tris) {
      const cen = t.a.clone().add(t.b).add(t.c).multiplyScalar(1 / 3);
      _a.subVectors(t.b, t.a); _b.subVectors(t.c, t.a); const n = _a.clone().cross(_b);
      if (n.lengthSq() < 1e-14) continue; n.normalize(); let { a, b, c } = t;
      if (n.dot(cen.clone().sub(t.o)) < 0) { n.negate(); [b, c] = [c, b] }
      let r = fn(cen, n, t, this.R), K = this.k.b; if (r === null) continue;
      if (r && r.e) { K = this.k.e; r = r.e.clone() } else { r = (r || col('#f0f')).clone(); r.multiplyScalar(1 + vr * (this.R() - .5) * 2) }
      for (const v of [a, b, c]) { const w = m ? v.clone().applyMatrix4(m) : v; K.p.push(w.x, w.y, w.z); r.toArray(K.c, K.c.length) }
    }
  }
  geo(key) { const { p, c } = this.k[key], g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(c, 3)); g.computeVertexNormals(); return g }
  tris() { return (this.k.b.p.length + this.k.e.p.length) / 9 }
  group(o = {}) {
    const G = new THREE.Group(), body = new THREE.Mesh(this.geo('b'), rimMat({ amt: o.amt ?? .28, rough: .88 })); body.castShadow = body.receiveShadow = true; G.add(body);
    if (this.k.e.p.length) G.add(new THREE.Mesh(this.geo('e'), new THREE.MeshStandardMaterial({ vertexColors: true, flatShading: true, roughness: .3, metalness: 0 })));
    G.userData.tris = this.tris(); return G;
  }
}

/* ---------- shape helpers ---------- */
const tri = (a, b, c, o) => ({ a, b, c, o });
/* vertical-ish loft: rings lie across the limb, ring vertex k=0 points FORWARD (+x) · secs {p, f (front radius), b (back), s (side), sp (odd-vertex spike)}
   tris carry ca = cos(angle from front), sa = sin (toward +z), i = band index */
function vloft(secs, n, R, o = {}) {
  const jit = o.jit ?? .03, rot = o.rot ?? 0, Z = new V(0, 0, 1), P = secs.map(s => new V(...s.p)), rings = [];
  for (let i = 0; i < P.length; i++) {
    const t = P[Math.min(i + 1, P.length - 1)].clone().sub(P[Math.max(i - 1, 0)]).normalize(); if (t.y < 0) t.negate();
    const f = t.clone().cross(Z).normalize(), s = f.clone().cross(t).normalize(), S = secs[i], ring = [];
    for (let k = 0; k < n; k++) {
      const a = Math.PI * 2 * k / n + rot, ca = Math.cos(a), sa = Math.sin(a), rr = 1 + ((k & 1) ? (S.sp || 0) : 0) + jit * (R() - .5) * 2;
      ring.push(P[i].clone().addScaledVector(f, ca * (ca > 0 ? S.f : S.b) * rr).addScaledVector(s, sa * S.s * rr));
    }
    rings.push(ring);
  }
  const T = [];
  for (let i = 0; i < rings.length - 1; i++) {
    const oc = P[i].clone().add(P[i + 1]).multiplyScalar(.5);
    for (let k = 0; k < n; k++) {
      const k1 = (k + 1) % n, a = rings[i][k], b = rings[i][k1], c = rings[i + 1][k1], d = rings[i + 1][k], am = Math.PI * 2 * (k + .5) / n + rot;
      const x = { o: oc, i, ca: Math.cos(am), sa: Math.sin(am) }; T.push({ a, b, c, ...x }, { a, b: c, c: d, ...x });
    }
  }
  const cap = (i, j, len) => { const d = P[i].clone().sub(P[j]).normalize(), tip = P[i].clone().addScaledVector(d, len), oc = P[i].clone().addScaledVector(d, -.004);
    for (let k = 0; k < n; k++) T.push({ a: tip, b: rings[i][k], c: rings[i][(k + 1) % n], o: oc, cap: 1, i: i ? rings.length - 1 : -1, ca: Math.cos(Math.PI * 2 * (k + .5) / n + rot), sa: Math.sin(Math.PI * 2 * (k + .5) / n + rot) }) };
  if (o.cap0 !== false) cap(0, 1, o.cap0 ?? .005);
  if (o.cap1 !== false) cap(P.length - 1, P.length - 2, o.cap1 ?? .005);
  return T;
}
/* a limb through joints: pts [x, y, z, f, b, s] */
const limb = (pts, n, R, o) => vloft(pts.map(([x, y, z, f, b, s]) => ({ p: [x, y, z], f, b: b ?? f, s: s ?? f })), n, R, o);
/* box with half sizes · top: taper of the +y face · returns 12 tris */
function box(w, h, d, top = 1, topD = top) {
  const v = (x, y, z) => new V(x * w * (y > 0 ? top : 1), y * h, z * d * (y > 0 ? topD : 1)), o = new V(0, 0, 0), C = [];
  for (const y of [-1, 1]) for (const z of [-1, 1]) for (const x of [-1, 1]) C.push(v(x, y, z));
  const F = [[0, 1, 3, 2], [4, 6, 7, 5], [0, 4, 5, 1], [2, 3, 7, 6], [0, 2, 6, 4], [1, 5, 7, 3]], T = [];
  for (const [a, b, c, d] of F) T.push(tri(C[a], C[b], C[c], o), tri(C[a], C[c], C[d], o));
  return T;
}
/* pyramid: base polygon + tip */
const pyr = (base, tip, o) => base.map((b, i) => tri(tip, b, base[(i + 1) % base.length], o));
/* a flat ring (hat brim): rIn → rOut, n verts, droop at the rim, thickness th */
function disk(rIn, rOut, n, droop, th, R) {
  const T = [], inn = [], out = [], outB = [], innB = [];
  for (let k = 0; k < n; k++) { const a = Math.PI * 2 * k / n, c = Math.cos(a), s = Math.sin(a), j = 1 + (R() - .5) * .08;
    inn.push(new V(c * rIn, 0, s * rIn)); out.push(new V(c * rOut * j, -droop, s * rOut * j)); outB.push(new V(c * rOut * j, -droop - th, s * rOut * j)); innB.push(new V(c * rIn, -th, s * rIn)) }
  for (let k = 0; k < n; k++) { const k1 = (k + 1) % n, up = new V(0, -1, 0), dn = new V(0, 1, 0), mid = new V(Math.cos(Math.PI * 2 * (k + .5) / n), 0, Math.sin(Math.PI * 2 * (k + .5) / n));
    T.push(tri(inn[k], out[k], out[k1], up), tri(inn[k], out[k1], inn[k1], up), tri(innB[k], outB[k1], outB[k], dn), tri(innB[k], innB[k1], outB[k1], dn),
      tri(out[k], outB[k], outB[k1], mid.clone().multiplyScalar(rIn)), tri(out[k], outB[k1], out[k1], mid.clone().multiplyScalar(rIn))) }
  return T;
}
/* thin ribbon following points pts, pushed out from an inside point io · w = half width */
function ribbon(pts, io, w) {
  const T = [], ed = pts.map((p, i) => { const seg = pts[Math.min(i + 1, pts.length - 1)].clone().sub(pts[Math.max(i - 1, 0)]), out = p.clone().sub(io).normalize(); return seg.cross(out).normalize().multiplyScalar(w) });
  for (let i = 0; i < pts.length - 1; i++) { const a = pts[i].clone().add(ed[i]), b = pts[i].clone().sub(ed[i]), c = pts[i + 1].clone().sub(ed[i + 1]), d = pts[i + 1].clone().add(ed[i + 1]);
    const o = pts[i].clone().add(pts[i + 1]).multiplyScalar(.5).lerp(io, .2); T.push(tri(a, b, c, o), tri(a, c, d, o)) }
  return T;
}
const at = (x, y, z, rx = 0, ry = 0, rz = 0, s = 1) => new M4().compose(new V(x, y, z), new Q().setFromEuler(new E(rx, ry, rz, 'XYZ')), typeof s === 'number' ? new V(s, s, s) : new V(...s));
/* frame with local +y along dir, local +x as close to xHint as possible */
function frm(pos, dir, xHint = new V(1, 0, 0)) { const Y = dir.clone().normalize(), X = xHint.clone().addScaledVector(Y, -xHint.dot(Y)).normalize(), Z = X.clone().cross(Y); return new M4().makeBasis(X, Y, Z).setPosition(pos) }
const lerp3 = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);

/* ======================================================================================
   the body · K = proportions/pose · C = colour functions per part
   ====================================================================================== */
const SKIN = P({ tan: ['#c58c6a', '#b67e5e'], fair: ['#d9a585', '#cc9676'], olive: ['#a87454', '#9a6a4c'], shade: ['#9a6248', '#8a5840'], lip: '#7a3e36', eye: '#1c1410', brow: '#2a1c14' });
const BASE = {   /* male base, metres, weight on the right (+z) leg */
  torso: [   /* y, cx, cz, front, back, side */
    [.80, .0, .016, .075, .085, .1], [.88, -.004, .015, .095, .105, .158], [.95, -.006, .012, .098, .108, .163], [1.03, .0, .007, .088, .088, .142],
    [1.13, .005, .004, .1, .09, .148], [1.24, .008, .0, .116, .096, .163], [1.33, .002, -.002, .108, .1, .172], [1.39, -.008, -.004, .09, .094, .176],
    [1.44, -.004, -.004, .066, .072, .118], [1.475, .004, -.004, .05, .052, .056]],
  neck: [[.004, 1.45, -.004, .046, .052, .049], [.016, 1.535, -.002, .045, .05, .047]],
  head: [.014, 1.488, -.002],
  armR: [[-.004, 1.392, .188, .05, .05, .048], [-.02, 1.27, .205, .046, .044, .043], [-.032, 1.16, .218, .036, .036, .035], [-.033, 1.11, .221, .035, .035, .034], [-.02, 1.02, .228, .038, .036, .034], [-.004, .88, .234, .025, .025, .022]],
  armL: [[-.004, 1.398, -.188, .05, .05, .048], [-.008, 1.275, -.205, .046, .044, .043], [-.006, 1.165, -.214, .036, .036, .035], [-.004, 1.115, -.216, .035, .035, .034], [.02, 1.025, -.222, .038, .036, .034], [.055, .89, -.226, .025, .025, .022]],
  legR: [[.0, .92, .098, .085, .09, .082], [.004, .78, .094, .08, .085, .076], [.008, .64, .088, .07, .07, .064], [.012, .53, .082, .052, .05, .05], [.012, .475, .08, .05, .048, .048], [.0, .36, .077, .045, .062, .05], [-.004, .24, .075, .038, .046, .042], [-.008, .1, .073, .032, .032, .033]],
  legL: [[.0, .915, -.07, .085, .09, .082], [.012, .78, -.076, .08, .085, .076], [.028, .64, -.085, .07, .07, .064], [.048, .53, -.094, .052, .05, .05], [.052, .475, -.097, .05, .048, .048], [.04, .36, -.104, .045, .062, .05], [.028, .24, -.11, .038, .046, .042], [.016, .1, -.118, .032, .032, .033]],
  footR: [-.01, .073, -.06], footL: [.012, -.118, -.3],   /* x, z, yaw (toe out) */
  crown: 1.725,
};
/* scale/reshape the base: o.sw shoulders · o.hip · o.waist · o.chest (front) · o.bust · o.s (overall) */
function shape(o = {}) {
  const K = JSON.parse(JSON.stringify(BASE)), sw = o.sw ?? 1, hp = o.hip ?? 1;
  K.torso = K.torso.map(([y, cx, cz, f, b, s]) => {
    const up = THREE.MathUtils.smoothstep(y, 1.15, 1.38), lo = 1 - THREE.MathUtils.smoothstep(y, .95, 1.1), wa = Math.exp(-(((y - 1.04) / .07) ** 2));
    const bust = (o.bust || 0) * Math.exp(-(((y - 1.25) / .06) ** 2));
    return [y, cx, cz, f * (1 + (o.chest || 0) * up) + bust, b, s * (1 + (sw - 1) * up + (hp - 1) * lo + ((o.waist ?? 1) - 1) * wa)];
  });
  for (const k of ['armR', 'armL']) K[k] = K[k].map(([x, y, z, f, b, s]) => [x, y, z * (1 + (sw - 1) * .9) + Math.sign(z) * (o.armOut || 0) * (1.4 - y), f * (o.arm ?? 1), b * (o.arm ?? 1), s * (o.arm ?? 1)]);
  for (const k of ['legR', 'legL']) K[k] = K[k].map(([x, y, z, f, b, s]) => [x, y, z + Math.sign(z + .015) * (hp - 1) * .09 * Math.max(0, (y - .45) / .47), f, b, s]);
  return K;
}

/* head (local: chin bottom ≈ 0, crown ≈ .235, face toward +x) */
const HEAD = [   /* y, cx, front, back, side */
  [-.008, .03, .04, .03, .042], [.02, .016, .074, .058, .06], [.045, .01, .087, .082, .07], [.075, .005, .092, .097, .078], [.103, .002, .094, .104, .082],
  [.124, .0, .087, .106, .082], [.147, .0, .097, .106, .081], [.18, -.005, .09, .1, .078], [.21, -.01, .07, .085, .066], [.232, -.015, .036, .045, .036]];
function head(B, HM, C, o = {}) {
  const R = B.R, sc = o.jaw ?? 1;
  const T = vloft(HEAD.map(([y, cx, f, b, s]) => ({ p: [cx, y, 0], f, b, s: y < .07 ? s * sc : s })), 10, R, { jit: .025, cap0: .006, cap1: .008 });
  B.add(T, (c, n, t) => {
    /* shadowed eye sockets + the under-chin plane read the face at a distance */
    if (t.i === 5 && t.ca > .5 && Math.abs(c.z) > .012) return sh(R, C.shade);
    if (n.y < -.55 && c.y < .03) return sh(R, C.skin).multiplyScalar(1.3);
    return sh(R, C.skin);
  }, HM, .05);
  /* nose: a wedge from the brow down to the tip */
  const nb = new V(.088, .128, 0), nl = new V(.093, .07, .017), nr = new V(.093, .07, -.017), tip = new V(.118, .078, 0), nu = new V(.1, .066, 0);
  B.add([tri(nb, nl, tip, new V(.08, .09, 0)), tri(nb, tip, nr, new V(.08, .09, 0)), tri(nl, nu, tip, new V(.08, .09, 0)), tri(nr, tip, nu, new V(.08, .09, 0))],
    (c, n) => n.y < -.3 ? sh(R, C.shade) : sh(R, C.skin), HM, .04);
  /* brows: two slanted bars · mouth: one dark bar */
  for (const s of [1, -1]) {
    B.add(box(.006, .0055, .018, 1), () => sh(R, C.brow), HM.clone().multiply(at(.096, .151, .032 * s, -.18 * s, 0, 0)), .02);
    B.add(pyr([new V(.087, .129, .019 * s), new V(.089, .137, .031 * s), new V(.087, .131, .045 * s), new V(.088, .1215, .033 * s)], new V(.094, .13, .032 * s), new V(.08, .129, .032 * s)), () => ({ e: C.eye }), HM, 0);
    /* ears */
    B.add(box(.016, .028, .008, .8), (c, n) => n.z * s > .5 ? sh(R, C.skin) : sh(R, C.shade), HM.clone().multiply(at(-.008, .112, .08 * s, -.15 * s, 0, 0)), .04);
  }
  B.add(box(.0045, .0035, .017), () => C.lip, HM.clone().multiply(at(.0865, .043, 0)), 0);
}
/* full body · returns joints for the props */
function body(B, K, C, o = {}) {
  const R = B.R;
  /* torso */
  B.add(vloft(K.torso.map(([y, cx, cz, f, b, s]) => ({ p: [cx, y, cz], f, b, s })), 10, R, { jit: .02, cap0: .03, cap1: false }), C.torso);
  B.add(limb(K.neck, 8, R, { cap0: false, cap1: false }), C.neck || C.skinF);
  /* head */
  const HM = at(...K.head, 0, 0, o.nod || 0, o.hs ?? .9); head(B, HM, { skin: C.skin, shade: C.shade, lip: C.lip, eye: C.eye, brow: C.brow }, o);
  /* arms · shoulder caps (deltoids) */
  for (const k of ['armR', 'armL']) {
    const A = K[k]; B.add(limb(A, 8, R, { cap0: .02, cap1: false, rot: Math.PI / 8 }), C.arm);
    B.add(limb([[A[0][0], A[0][1] + .02, A[0][2] * .9, .052, .052, .05], [A[0][0] - .005, A[0][1] - .07, A[0][2] * 1.03, .05, .05, .05]], 8, R, { cap0: .03, cap1: false, rot: Math.PI / 8 }), C.arm);
    /* mitten hand: palm faces the thigh, thumb forward */
    const w = new V(...A[A.length - 1].slice(0, 3)), e = new V(...A[A.length - 2].slice(0, 3)), dir = w.clone().sub(e).normalize(), s = Math.sign(A[0][2]);
    const HMh = frm(w, dir.clone().negate()).multiply(at(0, 0, 0, 0, 0, o.fist ? 0 : -.08));
    B.add(limb([[0, .005, 0, .024, .024, .017], [.003, -.04, 0, .042, .036, .019], [.0, -.082, 0, .04, .03, .017], [-.008, -.11, 0, .03, .022, .014]], 6, R, { cap0: false, cap1: .012 }), C.hand, HMh, .05);
    B.add(pyr([new V(.025, -.015, .006 * s), new V(.035, -.05, .01 * s), new V(.02, -.045, -.002 * s)], new V(.05, -.075, .004 * s), new V(.02, -.04, 0)), C.hand, HMh, .05);
  }
  /* legs + feet */
  for (const k of ['legR', 'legL']) B.add(limb(K[k], 8, R, { cap0: false, cap1: false, rot: Math.PI / 8 }), C.leg);
  for (const [x, z, yaw] of [K.footR, K.footL]) {
    const ft = loft([{ p: [-.07, .05, 0], ry: .04, rb: .056, rz: .04 }, { p: [.0, .062, 0], ry: .05, rb: .066, rz: .046 }, { p: [.1, .042, 0], ry: .032, rb: .046, rz: .05 }, { p: [.165, .033, 0], ry: .022, rb: .036, rz: .044 }],
      8, { rng: R, jit: .03, cap0: .018, cap1: .02, rot: Math.PI / 8 });
    for (const t of ft) for (const v of [t.a, t.b, t.c]) if (v.y < .004) v.y = 0;   /* flat sole on the ground */
    B.add(ft, C.foot, at(x, 0, z, 0, yaw, 0, [.92, 1, .95]));
  }
  return { HM, K };
}
/* finish: turn +x → +z, scale so the crown is at height H */
function finish(B, K, H, o) {
  const inner = B.group(o), G = new THREE.Group(); inner.rotation.y = -Math.PI / 2; G.add(inner);
  const s = H / K.crown; inner.scale.setScalar(s);
  G.userData.tris = inner.userData.tris; G.userData.name = o.name; G.userData.h = H; return G;
}
/* common colour-fn makers */
const by = (R, pal) => () => sh(R, pal);

/* ======================================================================================
   1 · male adventurer (the player)
   ====================================================================================== */
const HERO = P({ hair: ['#2a1d15', '#3a281c'], shirt: ['#ddd0b2', '#cbbd9c'], shirtD: ['#b8a888', '#a89878'], vest: ['#6c4428', '#7c5232'], vestD: ['#563420', '#4a2c1a'],
  pants: ['#4c4a3a', '#5a5846'], belt: ['#33241a', '#3e2c20'], buckle: '#c0a060', boot: ['#4a2e1c', '#3c2416'], bootT: ['#5e3c24', '#6a4428'], sole: '#221610',
  bag: ['#8c5c32', '#7c4e28'], bagD: ['#5e3a1e', '#6a4222'], blade: ['#c8ccd0', '#b0b4ba'], steel: ['#8a8e96', '#9aa0a8'], gold: ['#c09440', '#d0a650'], grip: ['#3a2416', '#4a2e1c'] });
function hairShort(B, HM, pal) {
  const R = B.R;
  B.add(vloft([{ p: [-.032, .062, 0], f: .02, b: .082, s: .07 }, { p: [-.022, .1, 0], f: .045, b: .1, s: .088 }, { p: [-.012, .148, 0], f: .088, b: .106, s: .09, sp: .12 },
    { p: [-.006, .19, 0], f: .1, b: .106, s: .086, sp: .15 }, { p: [-.01, .226, 0], f: .084, b: .094, s: .074, sp: .13 }, { p: [-.016, .248, 0], f: .048, b: .056, s: .042 }], 10, R, { jit: .07, cap0: false, cap1: .014, rot: .25 }),
    (c, n) => n.y > .6 ? sh(R, pal).multiplyScalar(1.18) : sh(R, pal), HM, .1);
  /* a few forward chunks for the fringe */
  for (const [z, l] of [[.035, .025], [-.01, .032], [-.045, .022]]) B.add(pyr([new V(.07, .215, z - .028), new V(.095, .2, z), new V(.07, .215, z + .028), new V(.055, .23, z)], new V(.1, .19 - l, z * 1.1), new V(.04, .2, z)), () => sh(R, pal), HM, .1);
}
function hero() {
  const B = new PB(101), R = B.R, K = shape({ sw: 1.06, chest: .05 }), H = HERO, S = SKIN, skin = S.tan;
  const C = {
    skin, shade: S.shade, lip: S.lip, eye: S.eye, brow: S.brow,
    torso: (c, n, t) => c.y < .99 ? sh(R, H.pants) : c.y < 1.045 ? sh(R, H.belt) : (c.y > 1.4 && t.ca > .8) ? sh(R, skin) : (t.ca > .8 ? sh(R, H.shirtD) : sh(R, H.shirt)),
    neck: () => sh(R, skin),
    arm: (c, n) => c.y < .925 ? sh(R, H.shirtD) : sh(R, H.shirt),
    hand: () => sh(R, skin), leg: (c) => c.y < .31 ? sh(R, H.boot) : sh(R, H.pants),
    foot: (c, n) => c.y < .012 ? H.sole : n.y > .5 ? sh(R, H.bootT) : sh(R, H.boot),
  };
  const { HM } = body(B, K, C);
  hairShort(B, HM, H.hair);
  /* vest: a shell over the torso, open in front */
  const vt = K.torso.filter(r => r[0] > 1.0 && r[0] < 1.42).map(([y, cx, cz, f, b, s]) => ({ p: [cx, y, cz], f: f + .011, b: b + .012, s: s + .01 }));
  B.add(vloft(vt, 10, R, { jit: .02, cap0: false, cap1: false }), (c, n, t) => t.ca > .82 ? null : (t.ca > .55 && c.y > 1.3) ? null : t.ca > .6 ? sh(R, H.vestD) : sh(R, H.vest));
  /* belt buckle */
  B.add(box(.006, .018, .022), () => H.buckle, at(.096, 1.018, .01));
  /* boot cuffs */
  for (const k of ['legR', 'legL']) { const L = K[k], a = L[6], b = L[5], p = lerp3(a, b, .55); B.add(limb([[p[0], p[1] - .02, p[2], .052, .058, .05], [p[0] - .002, p[1] + .03, p[2], .056, .066, .054]], 8, R, { cap0: .005, cap1: .005, rot: Math.PI / 8 }), () => sh(R, H.bootT)) }
  /* satchel strap: right shoulder → across the chest → left hip, and the bag on the left hip */
  const strap = [[.04, 1.43, .1], [.11, 1.33, .07], [.128, 1.24, .02], [.12, 1.15, -.04], [.11, 1.06, -.1], [.08, .98, -.16], [.03, .93, -.19]].map(a => new V(...a));
  B.add(ribbon(strap, new V(0, 1.15, 0), .019), () => sh(R, H.bagD));
  const strapB = [[-.04, 1.43, .1], [-.105, 1.33, .07], [-.11, 1.22, .0], [-.1, 1.1, -.08], [-.08, .99, -.15], [-.03, .93, -.19]].map(a => new V(...a));
  B.add(ribbon(strapB, new V(0, 1.15, 0), .019), () => sh(R, H.bagD));
  const BG = at(.0, .9, -.2, 0, 0, .04);
  B.add(box(.095, .07, .038, .94, .9), (c, n) => n.z < -.5 ? sh(R, H.bag) : n.y > .5 ? sh(R, H.bagD) : sh(R, H.bag).multiplyScalar(.9), BG);
  B.add(box(.096, .045, .006), () => sh(R, H.bagD), BG.clone().multiply(at(0, .035, -.043, .12, 0, 0)));   /* flap */
  B.add(box(.012, .012, .004), () => H.buckle, BG.clone().multiply(at(0, .0, -.05)));
  /* sword on the back: hilt above the right shoulder, tip toward the left hip */
  const hilt = new V(-.145, 1.5, .2), tipP = new V(-.14, .7, -.17), dir = hilt.clone().sub(tipP).normalize(), SW = frm(tipP, dir, new V(1, 0, 0));
  const L = hilt.distanceTo(tipP);
  B.add(box(.016, L * .42, .036, .9, .85), (c, n) => Math.abs(n.x) > .6 ? sh(R, H.belt) : sh(R, H.vestD), SW.clone().multiply(at(0, L * .44, 0)));   /* scabbard */
  B.add(box(.017, .018, .04), () => sh(R, H.steel), SW.clone().multiply(at(0, .02, 0)));   /* chape */
  B.add(box(.016, .012, .075), () => sh(R, H.gold), SW.clone().multiply(at(0, L * .87, 0)));   /* cross guard */
  B.add(limb([[0, L * .885, 0, .014], [0, L * 1.04, 0, .013]], 6, R, { cap0: false, cap1: false }), () => sh(R, H.grip), SW);
  B.add(box(.02, .018, .02, .6), () => sh(R, H.gold), SW.clone().multiply(at(0, L * 1.06, 0)));   /* pommel */
  /* sword-belt strap over the left shoulder → right hip (behind the bag strap) */
  return finish(B, K, 1.75, { name: ['นักผจญภัย (ชาย)', 'adventurer'] });
}

/* ======================================================================================
   2 · female adventurer
   ====================================================================================== */
const HEROINE = P({ hair: ['#5a2c18', '#6c3820'], tunic: ['#4c6838', '#587642'], tunicD: ['#3c5430', '#44602f'], trim: ['#b89a5a', '#a88a4c'], under: ['#d6c8a6', '#c6b896'],
  legg: ['#4e4234', '#5a4c3c'], belt: ['#3a2616', '#4a301c'], buckle: '#c8a456', boot: ['#5a3820', '#4c2e1a'], bootT: ['#6c4628', '#7a5030'], sole: '#241810',
  wood: ['#8a5a2c', '#9c6834'], woodD: ['#5c3a1c', '#6a4422'], string: '#e8e0cc', quiver: ['#6a4228', '#5a361e'], fletch: ['#e8e2d4', '#c84a32'] });
function heroine() {
  const B = new PB(202), R = B.R, H = HEROINE, S = SKIN, skin = S.fair;
  const K = shape({ sw: .88, hip: 1.04, waist: .88, bust: .022, arm: .84, armOut: .01 });
  const C = {
    skin, shade: S.shade, lip: col('#a85a52'), eye: S.eye, brow: col('#4a2616'),
    torso: (c, n, t) => (c.y > 1.39 && t.ca > .75) ? sh(R, skin) : c.y < .9 ? sh(R, H.legg) : sh(R, H.tunic),
    neck: () => sh(R, skin),
    arm: (c) => c.y < 1.2 ? sh(R, skin) : c.y < 1.24 ? sh(R, H.trim) : sh(R, H.tunic),   /* short sleeves */
    hand: () => sh(R, skin), leg: (c) => c.y < .43 ? sh(R, H.boot) : sh(R, H.legg),
    foot: (c, n) => c.y < .012 ? H.sole : n.y > .5 ? sh(R, H.bootT) : sh(R, H.boot),
  };
  const { HM } = body(B, K, C, { jaw: .9 });
  /* hair: close cap + a high ponytail */
  B.add(vloft([{ p: [-.03, .075, 0], f: .02, b: .09, s: .076 }, { p: [-.02, .11, 0], f: .05, b: .104, s: .09 }, { p: [-.012, .15, 0], f: .088, b: .11, s: .092, sp: .06 },
    { p: [-.006, .19, 0], f: .102, b: .108, s: .088, sp: .08 }, { p: [-.01, .226, 0], f: .086, b: .096, s: .074, sp: .06 }, { p: [-.016, .248, 0], f: .048, b: .058, s: .044 }], 10, R, { jit: .04, cap0: false, cap1: .012, rot: .3 }),
    (c, n) => n.y > .65 ? sh(R, H.hair).multiplyScalar(1.2) : sh(R, H.hair), HM, .08);
  /* side-swept fringe */
  B.add(pyr([new V(.075, .222, .05), new V(.098, .2, .01), new V(.098, .2, -.04), new V(.07, .225, -.06), new V(.06, .24, 0)], new V(.098, .165, -.05), new V(.04, .2, 0)), () => sh(R, H.hair), HM, .08);
  B.add(box(.012, .014, .018), () => sh(R, H.belt), HM.clone().multiply(at(-.112, .2, 0)));   /* hair tie */
  B.add(limb([[-.12, .205, 0, .03, .03, .034], [-.15, .16, 0, .04, .042, .042], [-.165, .08, 0, .036, .036, .036], [-.162, .0, 0, .025, .025, .026], [-.15, -.07, 0, .012, .012, .012]], 7, R, { jit: .08, cap0: .01, cap1: .02, rot: .2 }),
    (c, n) => n.x < -.4 ? sh(R, H.hair).multiplyScalar(1.12) : sh(R, H.hair), HM, .1);
  /* tunic skirt: flares from the belt to mid-thigh, split at the sides */
  const sk = [[1.0, .0, .01, .098, .1, .152], [.9, -.004, .012, .112, .118, .17], [.78, .004, .012, .126, .126, .186], [.7, .01, .012, .134, .132, .196]];
  B.add(vloft(sk.map(([y, cx, cz, f, b, s]) => ({ p: [cx, y, cz], f, b, s })), 10, R, { jit: .04, cap0: false, cap1: false }),
    (c, n, t) => (Math.abs(t.sa) > .93 && c.y < .84) ? null : c.y < .725 ? sh(R, H.trim) : sh(R, Math.abs(t.sa) > .6 ? H.tunicD : H.tunic));
  /* belt (a band) + buckle */
  B.add(limb([[.0, .975, .01, .104, .106, .158], [.0, 1.02, .008, .098, .096, .15]], 10, R, { cap0: false, cap1: false }), () => sh(R, H.belt));
  B.add(box(.006, .016, .016), () => H.buckle, at(.104, .998, .03));
  /* boot cuffs */
  for (const k of ['legR', 'legL']) { const L = K[k], p = lerp3(L[5], L[4], .55); B.add(limb([[p[0], p[1] - .02, p[2], .05, .056, .048], [p[0] - .002, p[1] + .03, p[2], .055, .064, .052]], 8, R, { cap0: .005, cap1: .005, rot: Math.PI / 8 }), () => sh(R, H.bootT)) }
  /* bow on the back: an arc from the right shoulder to the left hip, string on the outside */
  const BW = at(-.145, 1.1, .0, -.36, 0, 0), arc = [];
  for (let i = 0; i <= 8; i++) { const u = i / 8 * 2 - 1, y = u * .54, x = -(1 - u * u) * .09 + .0; arc.push([x, y, 0, i === 4 ? .016 : .011 - Math.abs(u) * .004]) }
  B.add(limb(arc.map(([x, y, z, r]) => [x, y, z, r, r, r * 1.2]), 5, R, { cap0: .01, cap1: .01 }), (c) => Math.abs(c.y) < .06 ? sh(R, H.woodD) : sh(R, H.wood), BW);
  B.add(limb([[-.004, -.535, 0, .0025], [-.004, .535, 0, .0025]], 3, R, { cap0: false, cap1: false }), () => H.string, BW, 0);
  /* quiver at the right hip-back with three fletchings */
  const QV = at(-.13, 1.02, .14, .28, 0, .12);
  B.add(limb([[0, -.2, 0, .036, .036, .036], [0, .18, 0, .04, .04, .04]], 7, R, { cap0: .005, cap1: false }), (c) => c.y > .15 ? sh(R, H.belt) : sh(R, H.quiver), QV);
  for (const [dx, dz, k] of [[.012, .012, 0], [-.014, .008, 1], [0, -.016, 0]]) B.add(pyr([new V(dx - .012, .2, dz), new V(dx, .2, dz + .012), new V(dx + .012, .2, dz)], new V(dx, .3, dz), new V(dx, .22, dz - .01)), () => sh(R, k ? [H.fletch[1], H.fletch[1]] : [H.fletch[0], H.fletch[0]]), QV, .05);
  /* bow strap */
  B.add(ribbon([[.04, 1.43, -.1], [.11, 1.33, -.07], [.128, 1.24, -.02], [.12, 1.15, .04], [.105, 1.06, .1], [.07, 1.0, .15]].map(a => new V(...a)), new V(0, 1.15, 0), .014), () => sh(R, H.belt));
  return finish(B, K, 1.66, { name: ['นักผจญภัย (หญิง)', 'adventurer (f)'] });
}

/* ======================================================================================
   3 · villager / farmer
   ====================================================================================== */
const FARM = P({ hair: ['#5a4a3a', '#6a5a48'], shirt: ['#a8b4b8', '#98a4a8'], shirtD: ['#7e8c92', '#8a989e'], pants: ['#6e5a3c', '#7c6846'], apron: ['#d8ccae', '#c8bc9e'], apronD: ['#b0a284', '#a49678'],
  straw: ['#d6b458', '#c8a44a'], strawD: ['#a8843a', '#b89444'], band: ['#7a3424', '#8a3e2a'], boot: ['#3e2a1c', '#4a3222'], sole: '#201610', beard: ['#8a7a68', '#9a8a76'] });
function farmer() {
  const B = new PB(303), R = B.R, H = FARM, S = SKIN, skin = S.olive;
  const K = shape({ sw: 1.02, waist: 1.12, hip: 1.02, chest: .02, armOut: .02 });
  for (const r of K.torso) if (r[0] > .98 && r[0] < 1.2) r[3] += .018;   /* a bit of a belly */
  const C = {
    skin, shade: col('#7e5034'), lip: col('#8a4a3c'), eye: S.eye, brow: col('#3a2e24'),
    torso: (c, n, t) => c.y < 1.0 ? sh(R, H.pants) : (c.y > 1.4 && t.ca > .8) ? sh(R, skin) : (t.ca > .85 && c.y > 1.25 ? sh(R, H.shirtD) : sh(R, H.shirt)),
    neck: () => sh(R, skin),
    arm: (c) => c.y < 1.135 ? sh(R, skin) : sh(R, H.shirt),   /* rolled to the elbow */
    hand: () => sh(R, skin), leg: (c) => c.y < .2 ? sh(R, H.boot) : sh(R, H.pants),
    foot: (c, n) => c.y < .012 ? H.sole : sh(R, H.boot),
  };
  const { HM } = body(B, K, C, { jaw: 1.06 });
  /* short grey-brown hair under the hat */
  B.add(vloft([{ p: [-.032, .07, 0], f: .02, b: .086, s: .074 }, { p: [-.022, .11, 0], f: .045, b: .103, s: .088 }, { p: [-.012, .15, 0], f: .08, b: .11, s: .09, sp: .08 }, { p: [-.01, .17, 0], f: .09, b: .108, s: .088 }], 10, R, { jit: .05, cap0: false, cap1: false, rot: .25 }), () => sh(R, H.hair), HM, .08);
  /* moustache (the mouth line sits under it) */
  for (const z of [1, -1]) B.add(box(.007, .006, .016, 1), () => sh(R, H.beard), HM.clone().multiply(at(.094, .057, .013 * z, -.35 * z, 0, 0)), .04);
  /* rolled-sleeve cuffs */
  for (const k of ['armR', 'armL']) { const A = K[k], p = lerp3(A[2], A[3], .2); B.add(limb([[p[0], p[1] - .015, p[2], .044, .044, .042], [p[0], p[1] + .025, p[2], .046, .046, .044]], 8, R, { cap0: .004, cap1: .004, rot: Math.PI / 8 }), () => sh(R, H.shirtD)) }
  /* straw hat: brim + faceted crown + band */
  const HT = HM.clone().multiply(at(-.008, .205, 0, 0, 0, -.1));
  B.add(disk(.085, .2, 12, .028, .008, R), (c, n) => n.y < -.3 ? sh(R, H.strawD) : sh(R, H.straw), HT, .1);
  B.add(vloft([{ p: [0, -.004, 0], f: .09, b: .094, s: .084 }, { p: [0, .045, 0], f: .082, b: .086, s: .078 }, { p: [0, .075, 0], f: .06, b: .064, s: .058 }], 9, R, { jit: .04, cap0: false, cap1: .014 }),
    (c) => c.y < .018 ? sh(R, H.band) : sh(R, H.straw), HT, .1);
  /* apron: bib + skirt panels hanging in front, neck strap */
  const fr = y => { let a = K.torso[0]; for (const r of K.torso) if (r[0] <= y) a = r; return a[1] + a[3] };
  B.add(box(.006, .1, .085, 1, .86), (c, n) => n.x > .5 ? sh(R, H.apron) : sh(R, H.apronD), at(fr(1.2) + .012, 1.2, .004, 0, 0, -.06));
  B.add(box(.006, .2, .15, .68), (c, n) => n.x > .5 ? (c.y < -.16 ? sh(R, H.apronD) : sh(R, H.apron)) : sh(R, H.apronD), at(fr(1.0) + .028, .84, .01, 0, 0, .1));
  B.add(limb([[fr(1.0) + .01, 1.0, .012, .006, .006, .15], [fr(1.0) + .012, 1.03, .012, .006, .006, .15]], 4, R), () => sh(R, H.apronD));
  B.add(ribbon([[.1, 1.3, .07], [.07, 1.42, .08], [.0, 1.47, .06], [-.04, 1.46, 0], [.0, 1.47, -.06], [.07, 1.42, -.08], [.1, 1.3, -.07]].map(a => new V(...a)), new V(0, 1.36, 0), .01), () => sh(R, H.apronD));
  return finish(B, K, 1.72, { name: ['ชาวบ้าน · ชาวนา', 'villager · farmer'] });
}

/* ======================================================================================
   4 · kingdom soldier
   ====================================================================================== */
const SOLD = P({ steel: ['#9aa2ac', '#aab2bc'], steelL: ['#c4cad2', '#b8bec8'], steelD: ['#6c727c', '#7a808a'], tab: ['#2c4a7c', '#33568e'], tabD: ['#223a62', '#28426e'], gold: ['#c8a040', '#d6b050'],
  pants: ['#3c3a3e', '#46444a'], under: ['#5c4c3c', '#665444'], leather: ['#4a3020', '#3c261a'], boot: ['#2e221a', '#3a2a20'], sole: '#1a1410', shaft: ['#7a5634', '#6a4a2c'] });
function soldier() {
  const B = new PB(404), R = B.R, H = SOLD, S = SKIN, skin = S.tan;
  const K = shape({ sw: 1.05, chest: .05 });
  /* right hand grips the spear: forearm forward */
  K.armR = [[-.004, 1.392, .19, .05, .05, .048], [-.02, 1.27, .21, .046, .044, .043], [-.03, 1.16, .225, .036, .036, .035], [-.024, 1.115, .228, .035, .035, .034], [.06, 1.08, .23, .038, .036, .034], [.17, 1.05, .232, .025, .025, .022]];
  const C = {
    skin, shade: S.shade, lip: S.lip, eye: S.eye, brow: S.brow,
    torso: (c) => c.y < 1.0 ? sh(R, H.pants) : sh(R, H.under), neck: () => sh(R, skin),
    arm: (c) => c.y < 1.1 && c.x > -.01 ? sh(R, H.leather) : sh(R, H.under),
    hand: () => sh(R, H.leather), leg: (c) => c.y < .36 ? sh(R, H.steelD) : sh(R, H.pants),
    foot: (c, n) => c.y < .012 ? H.sole : sh(R, H.boot),
  };
  const { HM } = body(B, K, C, { fist: 1 });
  /* cuirass: a faceted shell with a centre ridge (front vertex) over the chest, plates catch the light per facet */
  const ct = K.torso.filter(r => r[0] > .99 && r[0] < 1.42).map(([y, cx, cz, f, b, s]) => ({ p: [cx, y, cz], f: f + .022 + (y > 1.15 && y < 1.3 ? .008 : 0), b: b + .018, s: s + .016 }));
  B.add(vloft(ct, 10, R, { jit: .01, cap0: false, cap1: false }), (c, n) => n.y > .45 ? sh(R, H.steelL) : n.x > .35 ? sh(R, H.steel) : sh(R, H.steelD), null, .1);
  B.add(limb([[.0, 1.405, -.004, .1, .1, .155], [-.005, 1.45, -.004, .07, .075, .1]], 10, R, { cap0: false, cap1: false }), () => sh(R, H.steelD));   /* gorget */
  /* pauldrons */
  for (const s of [1, -1]) B.add(vloft([{ p: [-.006, 1.33, .2 * s], f: .07, b: .07, s: .062 }, { p: [-.006, 1.4, .195 * s], f: .066, b: .066, s: .062 }, { p: [-.006, 1.445, .17 * s], f: .036, b: .04, s: .04 }], 8, R, { cap0: false, cap1: .01, rot: Math.PI / 8 }),
    (c, n) => n.y > .5 ? sh(R, H.steelL) : sh(R, H.steel), null, .1);
  /* tabard: front + back panels in kingdom blue with a gold border and a gold emblem */
  for (const s of [1, -1]) {
    const T = at(s * (s > 0 ? .132 : .128), .78, .008, 0, 0, s * .06);
    B.add(box(.007, .25, .12, 1.0, 1.0), (c, n) => (c.y < -.225 || Math.abs(c.z) > .102) ? sh(R, H.gold) : sh(R, H.tab), T);
  }
  B.add(pyr([new V(.142, .9, .0), new V(.142, .84, .04), new V(.142, .78, .0), new V(.142, .84, -.04)], new V(.15, .84, 0), new V(.12, .84, 0)), () => sh(R, H.gold), null, .03);
  /* belt over the cuirass */
  B.add(limb([[.0, .985, .008, .118, .118, .17], [.0, 1.03, .008, .112, .11, .164]], 10, R, { cap0: false, cap1: false }), () => sh(R, H.leather));
  B.add(box(.006, .018, .02), () => sh(R, H.gold), at(.122, 1.008, .01));
  /* greaves are the steel lower legs (leg colour) · knee cops */
  for (const k of ['legR', 'legL']) { const p = K[k][4]; B.add(vloft([{ p: [p[0] + .02, p[1] - .035, p[2]], f: .04, b: .03, s: .05 }, { p: [p[0] + .03, p[1] + .005, p[2]], f: .045, b: .03, s: .054 }, { p: [p[0] + .02, p[1] + .045, p[2]], f: .036, b: .03, s: .048 }], 6, R, { cap0: .004, cap1: .004 }), () => sh(R, H.steelL), null, .1) }
  /* helmet: kettle helm with brim + nasal bar */
  B.add(vloft([{ p: [-.016, .118, 0], f: .1, b: .116, s: .096 }, { p: [-.012, .17, 0], f: .108, b: .116, s: .098 }, { p: [-.01, .215, 0], f: .094, b: .104, s: .087 }, { p: [-.012, .25, 0], f: .06, b: .07, s: .06 }, { p: [-.014, .268, 0], f: .02, b: .025, s: .02 }], 10, R, { jit: .015, cap0: false, cap1: .006 }),
    (c, n) => n.y > .55 ? sh(R, H.steelL) : sh(R, H.steel), HM, .1);
  B.add(disk(.1, .126, 10, .01, .008, R), (c, n) => n.y < -.3 ? sh(R, H.steelD) : sh(R, H.steel), HM.clone().multiply(at(-.012, .135, 0, 0, 0, -.05, [1, 1, .88])), .08);
  B.add(pyr([new V(-.01, .265, .012), new V(.02, .265, 0), new V(-.01, .265, -.012), new V(-.04, .262, 0)], new V(-.03, .31, 0), new V(-.01, .25, 0)), () => sh(R, H.tab), HM, .05);   /* blue plume tuft */
  /* spear in the right hand, butt on the ground */
  const hx = .2, hz = .236;
  B.add(limb([[hx, .0, hz, .013], [hx, 1.0, hz, .014], [hx, 1.95, hz, .012]], 6, R, { cap0: .005, cap1: false }), (c) => (c.y > .99 && c.y < 1.11) ? sh(R, H.leather) : sh(R, H.shaft));
  B.add(limb([[hx, 1.94, hz, .016], [hx, 2.0, hz, .016]], 6, R, { cap0: false, cap1: false }), () => sh(R, H.steelD));
  const tipT = [new V(hx, 2.0, hz + .03), new V(hx + .008, 2.08, hz), new V(hx, 2.0, hz - .03), new V(hx - .008, 2.08, hz)], top = new V(hx, 2.28, hz), bot = new V(hx, 1.985, hz);
  B.add([...pyr([tipT[0], tipT[1], tipT[2], tipT[3]], top, new V(hx, 2.1, hz)), ...pyr([tipT[3], tipT[2], tipT[1], tipT[0]], bot, new V(hx, 2.03, hz))], (c, n) => Math.abs(n.z) > .5 ? sh(R, H.steelL) : sh(R, H.steel), null, .12);
  B.add(box(.008, .012, .014), () => sh(R, H.tab), at(hx, 1.97, hz + .018));   /* blue pennon knot */
  return finish(B, K, 1.74, { name: ['ทหารอาณาจักร', 'kingdom soldier'] });
}

export const PEOPLE = { hero, heroine, farmer, soldier };
