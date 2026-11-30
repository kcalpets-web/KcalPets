/* Low-poly wild animals · art test only (NOT in the game)
   3 animals (deer · fox · rabbit) × 2 styles:
     R = realistic low-poly: real anatomy, sharp flat facets, natural colour regions (same loft approach as tools/art/wolf/free/lowpoly.js)
     C = cute faceted hybrid: the game's chibi proportions (big head · round body · short legs · big glossy eyes) built from
         moderate-segment lofts, flat facet colours but normals softened a little (SOFT) + a soft warm fresnel rim
   Every model: origin on the ground, faces +z, sized to the game's clay version (Box3 of ANIMALS.x × its MSCALE).
   BUILD.R.deer() … BUILD.C.rabbit() → THREE.Group, userData.tris / userData.name */
import * as THREE from '../../../lib/three.module.min.js';
import { loft, blob } from '../wolf/free/lowpoly.js';
const V = THREE.Vector3, M4 = THREE.Matrix4, Q = THREE.Quaternion, E = THREE.Euler;
const col = h => new THREE.Color(h), mix = (a, b, t) => a.clone().lerp(b, t);
function rng(seed) { return () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296 } }

/* clay sizes measured in the game (Box3 of ANIMALS.x built × MSCALE: deer 1 · fox .85 · rabbit .9) — [height, nose→tail length] */
export const CLAY = { deer: [2.6, 1.82], fox: [.76, .9], rabbit: [1.47, 1.06] };

/* ---------- builder: 3 buckets · b = body (lit, flat colour per facet) · e = eye (glossy) · w = eye shine (unlit) ---------- */
const _a = new V(), _b = new V();
class AB {
  constructor(seed) { this.R = rng(seed); this.k = { b: { p: [], c: [] }, e: { p: [], c: [] }, w: { p: [], c: [] } } }
  add(tris, fn, m = null, vr = .06) {
    for (const t of tris) {
      const cen = t.a.clone().add(t.b).add(t.c).multiplyScalar(1 / 3);
      _a.subVectors(t.b, t.a); _b.subVectors(t.c, t.a); const n = _a.clone().cross(_b);
      if (n.lengthSq() < 1e-14) continue; n.normalize(); let { a, b, c } = t;
      if (n.dot(cen.clone().sub(t.o)) < 0) { n.negate(); [b, c] = [c, b] }
      let r = fn(cen, n, t, this.R), K = this.k.b;
      if (r && r.e) { K = this.k.e; r = r.e.clone() } else if (r && r.w) { K = this.k.w; r = r.w.clone() } else { r = (r || col('#f0f')).clone(); r.multiplyScalar(1 + vr * (this.R() - .5) * 2) }
      for (const v of [a, b, c]) { const w = m ? v.clone().applyMatrix4(m) : v; K.p.push(w.x, w.y, w.z); r.toArray(K.c, K.c.length) }
    }
  }
  /* soft = 0 → pure flat facets · 1 → fully smooth. In between, each corner's normal = mix(face normal, welded average) */
  geo(key, soft = 0) {
    const { p, c } = this.k[key], g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(c, 3));
    const nv = p.length / 3, fn = new Float32Array(p.length), acc = new Map(), k = i => `${Math.round(p[i * 3] * 2e4)},${Math.round(p[i * 3 + 1] * 2e4)},${Math.round(p[i * 3 + 2] * 2e4)}`;
    for (let i = 0; i < nv; i += 3) {
      const A = new V(p[i * 3], p[i * 3 + 1], p[i * 3 + 2]), B = new V(p[i * 3 + 3], p[i * 3 + 4], p[i * 3 + 5]), C = new V(p[i * 3 + 6], p[i * 3 + 7], p[i * 3 + 8]);
      const n = B.clone().sub(A).cross(C.clone().sub(A)), area = n.length(); n.normalize();
      for (let j = 0; j < 3; j++) { fn.set([n.x, n.y, n.z], (i + j) * 3); if (soft) { const kk = k(i + j); let s = acc.get(kk); if (!s) acc.set(kk, s = new V()); s.addScaledVector(n, area) } }
    }
    const nor = new Float32Array(p.length);
    for (let i = 0; i < nv; i++) {
      const f = new V(fn[i * 3], fn[i * 3 + 1], fn[i * 3 + 2]);
      if (soft) { const s = acc.get(k(i)).clone().normalize(); if (s.dot(f) > .2) f.lerp(s, soft).normalize() }   /* never bend across a hard crease (ear edges, eyelids) */
      nor.set([f.x, f.y, f.z], i * 3);
    }
    g.setAttribute('normal', new THREE.BufferAttribute(nor, 3)); return g;
  }
  tris() { return (this.k.b.p.length + this.k.e.p.length + this.k.w.p.length) / 9 }
  group(o = {}) {
    const G = new THREE.Group(), body = new THREE.Mesh(this.geo('b', o.soft || 0), rimMat(o)); body.castShadow = body.receiveShadow = true; G.add(body);
    if (this.k.e.p.length) { const e = new THREE.Mesh(this.geo('e', .85), new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .16, metalness: .05, envMapIntensity: 1 })); e.castShadow = true; G.add(e) }
    if (this.k.w.p.length) G.add(new THREE.Mesh(this.geo('w'), new THREE.MeshBasicMaterial({ vertexColors: true })));
    G.userData.tris = this.tris(); return G;
  }
}

/* flat (or softened) standard material + a gentle warm fresnel rim, a little stronger on top (reads like daylight on fur) */
export function rimMat(o = {}) {
  const m = new THREE.MeshStandardMaterial({ vertexColors: true, flatShading: !o.soft, roughness: o.rough ?? .9, metalness: 0 });
  const U = { rimCol: { value: col(o.rim || '#fff1dc') }, rimAmt: { value: o.amt ?? .35 }, rimPow: { value: o.pow ?? 2.6 } };
  m.onBeforeCompile = sh => {
    Object.assign(sh.uniforms, U);
    sh.fragmentShader = 'uniform vec3 rimCol; uniform float rimAmt; uniform float rimPow;\n' + sh.fragmentShader.replace('#include <dithering_fragment>', `#include <dithering_fragment>
      { vec3 Vd = normalize(vViewPosition); float fr = pow(1.0 - clamp(dot(normal, Vd), 0.0, 1.0), rimPow);
        float up = clamp(normal.y * .5 + .5, 0.0, 1.0); gl_FragColor.rgb += rimCol * fr * (.45 + .55 * up) * rimAmt; }`);
  };
  m.customProgramCacheKey = () => 'ngAnimRim' + (o.soft ? 's' : 'f'); return m;
}

/* ---------- shape helpers (all built with the nose along +x, y up, z = side) ---------- */
/* ellipsoid as a loft along x · a = half length · up / dn / sd = radii · fz/fy shape the profile along u∈[-1,1] */
function ell(a, up, dn, sd, nR, nS, o = {}) {
  const secs = [];
  for (let i = 1; i < nR; i++) { const th = Math.PI * i / nR, u = -Math.cos(th), s = Math.sin(th) ** (o.pw ?? 1);
    secs.push({ p: [a * u, o.dy ? o.dy(u) : 0, 0], ry: up * s * (o.fy ? o.fy(u) : 1), rb: dn * s * (o.fy ? o.fy(u) : 1), rz: sd * s * (o.fz ? o.fz(u) : 1) }) }
  const cl = a * (1 - Math.cos(Math.PI / nR));
  return loft(secs, nS, { rng: o.rng, jit: o.jit ?? .03, cap0: o.cap0 ?? cl, cap1: o.cap1 ?? cl, rot: o.rot ?? Math.PI / nS });
}
/* a limb / tube through points [x, y, z, r, rz?] */
const tube = (pts, n, R, o = {}) => loft(pts.map(([x, y, z, r, rz]) => ({ p: [x, y, z], ry: r, rb: r, rz: rz ?? r })), n, { rng: R, jit: o.jit ?? .05, cap0: o.cap0 ?? .01, cap1: o.cap1 ?? .01, rot: o.rot });
const tri = (a, b, c, o) => ({ a, b, c, o });
function pyramid(base, tip, o) { const T = []; for (let i = 0; i < base.length; i++) T.push(tri(tip, base[i], base[(i + 1) % base.length], o)); return T }
const at = (x, y, z, rz = 0, ry = 0, rx = 0, s = 1) => new M4().compose(new V(x, y, z), new Q().setFromEuler(new E(rx, ry, rz, 'YZX')), new V(s, s, s));
/* a point on the ellipsoid (a, up/dn, sd) in direction yaw (toward +z side) / pitch, its normal → a basis matrix sitting there */
function onEll(a, up, dn, sd, yaw, pitch, sink = 0) {
  const d = new V(Math.cos(pitch) * Math.cos(yaw), Math.sin(pitch), Math.cos(pitch) * Math.sin(yaw)), b = d.y > 0 ? up : dn;
  const t = 1 / Math.sqrt((d.x / a) ** 2 + (d.y / b) ** 2 + (d.z / sd) ** 2), p = d.multiplyScalar(t), n = new V(p.x / a / a, p.y / b / b, p.z / sd / sd).normalize();
  p.addScaledVector(n, -sink); const x = new V(0, 1, 0).cross(n).normalize(), y = n.clone().cross(x);
  return new M4().makeBasis(x, y, n).setPosition(p);
}
/* big glossy eye: faceted dark oval + 1-2 unlit sparkles (cute style) */
function eyeC(B, HM, frame, rx, ry, rz, irisC, side) {
  const R = B.R, dark = col('#1c1420'), ir = col(irisC);
  B.add(blob(1, rx, ry, rz, R, 0), (c) => ({ e: c.y < -ry * .35 ? mix(dark, ir, .55) : dark }), HM.clone().multiply(frame));
  B.add(blob(0, rx * .34, ry * .3, rz * .4, R, 0), () => ({ w: col('#ffffff') }), HM.clone().multiply(frame).multiply(new M4().makeTranslation(-side * rx * .32, ry * .38, rz * .78)));
  B.add(blob(0, rx * .15, ry * .13, rz * .3, R, 0), () => ({ w: col('#ffffff') }), HM.clone().multiply(frame).multiply(new M4().makeTranslation(side * rx * .3, -ry * .42, rz * .7)));
}
/* small realistic eye: dark almond + a glint */
function eyeR(B, HM, frame, rx, ry, rz, irisC) {
  const R = B.R; B.add(blob(1, rx, ry, rz, R, 0), (c) => ({ e: c.y > ry * .1 ? col('#120c0c') : mix(col('#120c0c'), col(irisC), .7) }), HM.clone().multiply(frame));
  B.add(blob(0, rx * .3, ry * .3, rz * .4, R, 0), () => ({ w: col('#fffaf0') }), HM.clone().multiply(frame).multiply(new M4().makeTranslation(rx * .15, ry * .35, rz * .75)));
}
/* fit: turn +x → +z, scale so the size matches the clay animal, feet on y = 0 */
function finish(B, kind, style, o) {
  const inner = B.group(o), G = new THREE.Group(); inner.rotation.y = -Math.PI / 2; G.add(inner);
  const [H, L] = CLAY[kind], b0 = new THREE.Box3().setFromObject(G), sz = b0.getSize(new V());
  const s = (o.fit || 1) * Math.sqrt((H / sz.y) * (L / sz.z)); inner.scale.setScalar(s); inner.position.y = -b0.min.y * s;
  G.userData.tris = inner.userData.tris; G.userData.name = o.name; G.userData.style = style; G.userData.kind = kind; return G;
}
const sh = (R, cs) => mix(cs[0], cs[1], R());   /* a random shade between two colours */
const P = o => { const r = {}; for (const k in o) r[k] = Array.isArray(o[k]) ? o[k].map(col) : col(o[k]); return r };

/* ======================================================================================
   R · realistic low-poly
   ====================================================================================== */
const RF = P({ back: ['#a5401a', '#b84d1e'], fur: ['#c85a20', '#dc6c28'], side: ['#d8722e', '#e88a3e'], wht: ['#f4ece0', '#e6dccc'], sock: ['#2a1c18', '#3c2a22'], dark: '#1c1414', ear: ['#241a18', '#3a2820'], inner: ['#efe0cc', '#d8c4ac'] });
function foxR() {
  const B = new AB(31), R = B.R, nz = s => (R() - .5) * s;
  /* torso: rump (-x) → deep chest (+x) */
  const body = loft([
    { p: [-.33, .355, 0], ry: .045, rb: .05, rz: .045 },
    { p: [-.28, .36, 0], ry: .075, rb: .08, rz: .075 },
    { p: [-.17, .365, 0], ry: .075, rb: .072, rz: .08 },
    { p: [-.05, .36, 0], ry: .066, rb: .062, rz: .072 },
    { p: [.07, .355, 0], ry: .07, rb: .09, rz: .078 },
    { p: [.16, .35, 0], ry: .075, rb: .108, rz: .08 },
    { p: [.23, .36, 0], ry: .064, rb: .092, rz: .07 },
  ], 8, { rng: R, jit: .06, cap0: .02, cap1: .03, rot: Math.PI / 8 });
  B.add(body, (c, n, t) => {
    const up = t.cap ? n.y : t.ca;
    if (up > .6 + nz(.3)) return sh(R, RF.back);
    if ((c.x > .1 && up < -.1 + nz(.3)) || up < -.7 + nz(.2)) return sh(R, RF.wht);   /* white chest + belly line */
    return up > .05 ? sh(R, RF.fur) : sh(R, RF.side);
  });
  /* neck */
  const neck = loft([{ p: [.2, .37, 0], ry: .062, rb: .085, rz: .066 }, { p: [.29, .44, 0], ry: .055, rb: .07, rz: .06 }, { p: [.34, .48, 0], ry: .046, rb: .05, rz: .05 }], 8, { rng: R, jit: .06, cap0: false, cap1: .01, rot: Math.PI / 8 });
  B.add(neck, (c, n, t) => t.ca < -.15 + nz(.3) ? sh(R, RF.wht) : t.ca > .6 ? sh(R, RF.back) : sh(R, RF.fur));
  /* head: wide cheeks → long pointed muzzle */
  const HM = at(.355, .49, 0, -.12);
  const skull = loft([
    { p: [-.075, .01, 0], ry: .035, rb: .03, rz: .035 },
    { p: [-.045, .015, 0], ry: .058, rb: .05, rz: .062 },
    { p: [.0, .008, 0], ry: .052, rb: .052, rz: .07, sp: .08 },
    { p: [.045, -.006, 0], ry: .036, rb: .036, rz: .044 },
    { p: [.095, -.016, 0], ry: .022, rb: .022, rz: .024 },
    { p: [.135, -.022, 0], ry: .014, rb: .014, rz: .014 },
  ], 8, { rng: R, jit: .04, cap0: .02, cap1: .012, rot: Math.PI / 8 });
  B.add(skull, (c, n) => {
    if (c.x > .13) return RF.dark;
    if (n.y < -.25 + nz(.2) || (c.y < -.004 && Math.abs(n.z) > .55 && c.x > -.03)) return sh(R, RF.wht);   /* white cheeks + jaw */
    if (n.y > .55 && c.x < .05) return sh(R, RF.back);
    return c.x > .06 ? sh(R, RF.side) : sh(R, RF.fur);
  }, HM);
  /* ears: tall triangles, black backs */
  for (const s of [1, -1]) {
    const F = new V(.0, .045, .028 * s), O = new V(-.03, .04, .062 * s), Bk = new V(-.055, .03, .03 * s), I = new V(-.025, .055, .008 * s), A = new V(-.045, .155, .062 * s), oc = new V(-.03, .06, .035 * s);
    B.add([tri(A, F, O, oc), tri(A, O, Bk, oc), tri(A, Bk, I, oc), tri(A, I, F, oc)], (c, n) => n.x > .2 ? sh(R, RF.inner) : c.y > .1 ? sh(R, RF.ear) : sh(R, RF.back), HM, .03);
  }
  for (const s of [1, -1]) eyeR(B, HM, onEll(.06, .05, .05, .066, s * .9, .32, .006), .014, .01, .006, '#d08a1c');
  /* legs: slim, black socks */
  const legC = far => (c, n) => { let k = c.y < .15 + nz(.04) ? sh(R, RF.sock) : n.x > .4 ? sh(R, RF.side) : sh(R, RF.fur); return far ? k.multiplyScalar(.8) : k };
  for (const [z, f, dx] of [[.055, 0, .02], [-.055, 1, -.02]]) B.add(tube([[.17, .36, z, .045, .04], [.19 + dx * .3, .22, z, .03, .028], [.18 + dx, .1, z, .02], [.19 + dx, .03, z, .02], [.205 + dx, .012, z, .019, .02]], 6, R, { cap1: .008 }), legC(f));
  for (const [z, f, dx] of [[.06, 0, -.03], [-.06, 1, .03]]) B.add(tube([[-.25, .37, z, .07, .052], [-.2 + dx * .3, .24, z, .045, .036], [-.28 + dx, .12, z, .022], [-.26 + dx, .03, z, .02], [-.245 + dx, .012, z, .019, .02]], 6, R, { cap1: .008 }), legC(f));
  /* tail: long, bushy, low · white tip */
  const tail = loft([
    { p: [-.33, .36, 0], ry: .03, rb: .03, rz: .03 },
    { p: [-.42, .32, 0], ry: .055, rb: .055, rz: .05, sp: .12 },
    { p: [-.53, .26, 0], ry: .07, rb: .07, rz: .065, sp: .18 },
    { p: [-.63, .21, 0], ry: .065, rb: .065, rz: .06, sp: .16 },
    { p: [-.71, .18, 0], ry: .04, rb: .04, rz: .04 },
  ], 8, { rng: R, jit: .08, cap1: .05 });
  B.add(tail, (c, n, t) => c.x < -.64 + nz(.03) ? sh(R, RF.wht) : n.y > .4 ? sh(R, RF.back) : sh(R, RF.fur));
  return finish(B, 'fox', 'R', { name: ['จิ้งจอก', 'fox'], amt: .3, fit: .96 });
}

const RD = P({ back: ['#5e3a20', '#6e4628'], fur: ['#80522e', '#93613a'], side: ['#9a6a40', '#ab7a4c'], wht: ['#f2eadc', '#e2d6c2'], hoof: ['#1e1612', '#2e221c'], nose: '#161010', ant: ['#d8c6a0', '#b8a07a'], inner: ['#d8b8a4', '#c4a28c'], dark: ['#3e2818', '#4a3020'] });
function deerR() {
  const B = new AB(41), R = B.R, nz = s => (R() - .5) * s;
  const body = loft([
    { p: [-.6, .99, 0], ry: .07, rb: .08, rz: .07 },
    { p: [-.53, 1.01, 0], ry: .15, rb: .17, rz: .14 },
    { p: [-.36, 1.0, 0], ry: .16, rb: .165, rz: .16 },
    { p: [-.12, .98, 0], ry: .14, rb: .15, rz: .155 },
    { p: [.12, .99, 0], ry: .15, rb: .2, rz: .16 },
    { p: [.3, 1.0, 0], ry: .15, rb: .22, rz: .15, sp: .06 },
    { p: [.41, 1.02, 0], ry: .12, rb: .18, rz: .12 },
  ], 9, { rng: R, jit: .06, cap0: .03, cap1: .04, rot: Math.PI / 9 });
  B.add(body, (c, n, t) => {
    const up = t.cap ? n.y : t.ca;
    if (c.x < -.5 + nz(.06) && up < .55) return sh(R, RD.wht);   /* white rump patch */
    if (up < -.62 + nz(.2)) return sh(R, RD.wht);
    if (up > .6 + nz(.3)) return sh(R, RD.back);
    return up > .0 ? sh(R, RD.fur) : sh(R, RD.side);
  });
  const neck = loft([
    { p: [.33, 1.05, 0], ry: .12, rb: .15, rz: .11 },
    { p: [.45, 1.24, 0], ry: .085, rb: .1, rz: .08 },
    { p: [.53, 1.42, 0], ry: .07, rb: .08, rz: .068 },
    { p: [.57, 1.5, 0], ry: .06, rb: .06, rz: .06 },
  ], 8, { rng: R, jit: .05, cap0: false, cap1: .02, rot: Math.PI / 8 });
  B.add(neck, (c, n, t) => (t.ca < -.4 + nz(.3) && c.y > 1.32) ? sh(R, RD.wht) : t.ca > .55 ? sh(R, RD.back) : sh(R, RD.fur));
  const HM = at(.6, 1.53, 0, -.55);
  const skull = loft([
    { p: [-.1, .015, 0], ry: .05, rb: .045, rz: .05 },
    { p: [-.06, .02, 0], ry: .075, rb: .06, rz: .075 },
    { p: [.01, .01, 0], ry: .065, rb: .06, rz: .07, sp: .06 },
    { p: [.1, -.008, 0], ry: .048, rb: .046, rz: .048 },
    { p: [.18, -.02, 0], ry: .038, rb: .036, rz: .036 },
    { p: [.22, -.025, 0], ry: .03, rb: .03, rz: .03 },
  ], 8, { rng: R, jit: .04, cap0: .02, cap1: .015, rot: Math.PI / 8 });
  B.add(skull, (c, n) => {
    if (c.x > .205) return RD.nose;
    if (c.x > .17 && c.x < .2 + nz(.02)) return sh(R, RD.wht);   /* white band behind the nose */
    if (n.y < -.4 + nz(.2) && c.x > -.02) return sh(R, RD.wht);
    if (n.y > .5) return sh(R, RD.dark);
    return c.x > .06 ? sh(R, RD.side) : sh(R, RD.fur);
  }, HM);
  /* ears: wide leaf shapes held out sideways */
  for (const s of [1, -1]) {
    const r0 = new V(-.065, .06, .05 * s), base = [new V(-.05, .075, .045 * s), new V(-.04, .045, .06 * s), new V(-.08, .045, .055 * s), new V(-.085, .075, .04 * s)];
    const tip = new V(-.11, .13, .2 * s), mid = [new V(-.06, .11, .13 * s), new V(-.105, .07, .13 * s)];
    const T = [tri(base[0], base[1], mid[0], r0), tri(base[1], mid[1], mid[0], r0), tri(base[1], base[2], mid[1], r0), tri(base[2], base[3], mid[1], r0), tri(base[3], mid[0], mid[1], r0), tri(base[3], base[0], mid[0], r0),
      tri(mid[0], mid[1], tip, r0), tri(mid[1], mid[0], tip, new V(-.06, .2, .1 * s))];
    B.add(T, (c, n) => n.y > .3 && n.x > -.3 ? sh(R, RD.inner) : sh(R, RD.fur), HM, .03);
  }
  /* small antlers: a beam + one tine each side */
  for (const s of [1, -1]) {
    B.add(tube([[-.04, .06, .035 * s, .016], [-.06, .14, .055 * s, .013], [-.06, .24, .08 * s, .009], [-.04, .31, .1 * s, .005]], 5, R, { cap1: .015 }), () => sh(R, RD.ant), HM, .04);
    B.add(tube([[-.06, .17, .06 * s, .009], [.0, .23, .07 * s, .005]], 4, R, { cap1: .015 }), () => sh(R, RD.ant), HM, .04);
  }
  for (const s of [1, -1]) eyeR(B, HM, onEll(.085, .065, .06, .07, s * 1.05, .3, .008), .02, .014, .009, '#3a2414');
  /* legs: long and slim, dark hooves */
  const legC = far => (c, n) => { let k = c.y < .05 ? sh(R, RD.hoof) : n.x < -.5 && c.y < .5 ? sh(R, RD.wht) : n.x > .3 ? sh(R, RD.side) : sh(R, RD.fur); return far ? k.multiplyScalar(.8) : k };
  for (const [z, f, dx] of [[.085, 0, .03], [-.085, 1, -.02]]) B.add(tube([[.3, 1.0, z, .09, .07], [.33, .72, z, .06, .05], [.32 + dx * .4, .44, z, .032, .03], [.33 + dx, .16, z, .026], [.34 + dx, .06, z, .028], [.36 + dx, .015, z, .03, .026]], 6, R, { cap1: .006 }), legC(f));
  for (const [z, f, dx] of [[.09, 0, -.04], [-.09, 1, .03]]) B.add(tube([[-.44, 1.02, z, .15, .09], [-.36 + dx * .3, .74, z, .1, .07], [-.52 + dx * .6, .48, z, .04, .036], [-.48 + dx, .2, z, .027], [-.46 + dx, .06, z, .028], [-.44 + dx, .015, z, .03, .026]], 6, R, { cap1: .006 }), legC(f));
  /* short tail, white underside */
  B.add(tube([[-.58, 1.04, 0, .03, .035], [-.64, 1.0, 0, .04, .045], [-.67, .93, 0, .025, .03]], 6, R, { cap1: .02 }), (c, n) => n.x < -.2 && n.y < .5 ? sh(R, RD.wht) : sh(R, RD.back));
  return finish(B, 'deer', 'R', { name: ['กวาง', 'deer'], amt: .3, fit: .86 });
}

const RR = P({ back: ['#6a5c4e', '#786a5a'], fur: ['#8a7a66', '#9a8a74'], side: ['#a69680', '#b4a48c'], wht: ['#f2eee6', '#e2dcd0'], inner: ['#d8a8a0', '#c89890'], nose: '#5a3a3a', dark: ['#4a3e34', '#564a3e'] });
function rabbitR() {
  const B = new AB(53), R = B.R, nz = s => (R() - .5) * s;
  /* a crouched rabbit: big round haunch at the back, the chest lower in front */
  const body = loft([
    { p: [-.2, .14, 0], ry: .05, rb: .05, rz: .05 },
    { p: [-.17, .16, 0], ry: .1, rb: .1, rz: .1 },
    { p: [-.09, .175, 0], ry: .115, rb: .13, rz: .115 },
    { p: [.0, .17, 0], ry: .1, rb: .12, rz: .1 },
    { p: [.08, .16, 0], ry: .08, rb: .1, rz: .08 },
    { p: [.13, .17, 0], ry: .06, rb: .075, rz: .06 },
  ], 9, { rng: R, jit: .06, cap0: .04, cap1: false, rot: Math.PI / 9 });
  B.add(body, (c, n, t) => { const up = t.cap ? n.y : t.ca; if (up < -.55 + nz(.25)) return sh(R, RR.wht); if (up > .6 + nz(.3)) return sh(R, RR.back); return up > 0 ? sh(R, RR.fur) : sh(R, RR.side) });
  const HM = at(.16, .24, 0, -.2);
  const head = loft([
    { p: [-.07, .0, 0], ry: .04, rb: .04, rz: .04 },
    { p: [-.04, .005, 0], ry: .06, rb: .06, rz: .06 },
    { p: [.01, .0, 0], ry: .058, rb: .055, rz: .062, sp: .06 },
    { p: [.05, -.01, 0], ry: .042, rb: .042, rz: .045 },
    { p: [.08, -.018, 0], ry: .026, rb: .026, rz: .03 },
  ], 8, { rng: R, jit: .04, cap0: .02, cap1: .012, rot: Math.PI / 8 });
  B.add(head, (c, n) => { if (c.x > .085) return RR.nose; if (n.y < -.4 + nz(.2)) return sh(R, RR.wht); if (n.y > .55) return sh(R, RR.back); return c.x > .03 ? sh(R, RR.side) : sh(R, RR.fur) }, HM);
  /* long ears, laid back a little */
  for (const s of [1, -1]) B.add(tube([[-.025, .045, .025 * s, .018, .026], [-.045, .1, .035 * s, .015, .032], [-.075, .17, .045 * s, .012, .03], [-.1, .225, .05 * s, .008, .018]], 6, R, { cap1: .02, rot: 0 }),
    (c, n) => (n.x > .45 && c.y > .06) ? sh(R, RR.inner) : c.y > .2 ? sh(R, RR.dark) : sh(R, RR.fur), HM.clone().multiply(new M4().makeRotationX(-s * .12)), .04);
  for (const s of [1, -1]) eyeR(B, HM, onEll(.06, .058, .055, .062, s * 1.0, .25, .006), .016, .013, .008, '#3a2010');
  /* big hind thighs + long flat feet · small front legs */
  for (const s of [1, -1]) {
    B.add(blob(1, .085, .075, .045, R, .1), (c, n) => n.y > .2 ? sh(R, RR.fur) : sh(R, RR.side), at(-.1, .12, .09 * s, .3));
    B.add(tube([[-.17, .035, .085 * s, .03, .03], [-.08, .025, .09 * s, .026, .03], [.0, .016, .09 * s, .016, .024]], 6, R, { cap0: .02, cap1: .015 }), (c, n) => n.y < -.3 ? sh(R, RR.dark) : sh(R, RR.side));
    B.add(tube([[.1, .14, .045 * s, .028], [.12, .07, .045 * s, .018], [.14, .015, .048 * s, .016, .02]], 6, R, { cap1: .01 }), (c, n) => n.x > .2 ? sh(R, RR.wht) : sh(R, RR.side));
  }
  /* white cotton tail */
  B.add(blob(1, .04, .04, .04, R, .12), () => sh(R, RR.wht), at(-.21, .19, 0));
  return finish(B, 'rabbit', 'R', { name: ['กระต่าย', 'rabbit'], amt: .3, fit: .8 });
}

/* ======================================================================================
   C · cute faceted hybrid  (chibi proportions · soft facets · big eyes)
   ====================================================================================== */
const SOFT = .5;
const CF = P({ top: ['#d9601e', '#e26a24'], fur: ['#ec7a2c', '#f28a36'], light: ['#f69a48', '#faa756'], wht: ['#fff6ea', '#f6ead8'], sock: ['#3a2824', '#4a342c'], ear: ['#3a2824', '#4c362c'], inner: ['#ffe4d0', '#fbd4bc'], nose: '#2a1a1c', blush: '#ff9a8c' });
function foxC() {
  const B = new AB(7), R = B.R, nz = s => (R() - .5) * s;
  /* round body */
  const BC = at(0, .33, 0);
  B.add(ell(.3, .2, .18, .2, 8, 12, { rng: R, jit: .025, fz: u => 1 - .08 * u }), (c, n) => {
    if (n.y < -.55 + nz(.2) || (c.x > .14 && n.x > .25 && n.y < .5 + nz(.2))) return sh(R, CF.wht);   /* white bib + belly */
    return n.y > .6 + nz(.2) ? sh(R, CF.top) : sh(R, CF.fur);
  }, BC, .04);
  /* big head */
  const HM = at(.3, .64, 0, .06), ha = .24, hu = .24, hd = .21, hs = .27;
  B.add(ell(ha, hu, hd, hs, 8, 12, { rng: R, jit: .02, fz: u => 1 + .06 * (1 - u * u) }), (c, n) => {
    if (n.y < -.2 + nz(.12) || (n.y < .05 && Math.abs(n.z) > .55 && n.x > -.3)) return sh(R, CF.wht);   /* white cheeks */
    if (n.y > .7 + nz(.15)) return sh(R, CF.top);
    return n.x > .4 ? sh(R, CF.light) : sh(R, CF.fur);
  }, HM, .035);
  /* short muzzle with a dark button nose */
  B.add(ell(.11, .075, .06, .1, 6, 10, { rng: R, jit: .02 }), (c, n) => n.y > .55 && c.x < .02 ? sh(R, CF.light) : sh(R, CF.wht), HM.clone().multiply(at(.2, -.075, 0, -.1)), .03);
  B.add(blob(1, .038, .03, .045, R, .05), () => CF.nose, HM.clone().multiply(at(.31, -.055, 0)), .02);
  /* ears: big faceted triangles with a little thickness · dark tips · cream inside */
  for (const s of [1, -1]) {
    const EM = HM.clone().multiply(at(-.03, .19, .13 * s, 0, 0, -s * .32));
    const f = [new V(.075, 0, 0), new V(0, 0, .095 * s), new V(-.065, 0, 0), new V(0, 0, -.07 * s)], tip = new V(-.02, .26, .02 * s), o = new V(0, .08, 0);
    B.add(pyramid(f, tip, o), (c) => c.y > .17 + nz(.02) ? sh(R, CF.ear) : sh(R, CF.fur), EM, .03);
    /* the cream inner ear: a smaller wedge sitting just proud of the front face */
    const fi = [new V(.082, .015, .005 * s), new V(.03, .015, .075 * s), new V(.036, .015, -.05 * s)], ti = new V(.0, .19, .02 * s);
    B.add(pyramid(fi, ti, new V(-.03, .06, .01 * s)), () => sh(R, CF.inner), EM, .02);
  }
  for (const s of [1, -1]) eyeC(B, HM, onEll(ha, hu, hd, hs, s * .56, .1, .015), .062, .078, .03, '#6a3a1a', s);
  for (const s of [1, -1]) B.add(blob(0, .042, .022, .012, R, 0), () => CF.blush, HM.clone().multiply(onEll(ha, hu, hd, hs, s * .8, -.18, .004)), 0);
  /* stubby legs with dark socks */
  for (const [x, z] of [[.16, .11], [.16, -.11], [-.16, .12], [-.16, -.12]]) B.add(tube([[x, .26, z, .07], [x, .12, z, .068], [x + .01, .035, z, .072, .07], [x + .015, .012, z, .066, .064]], 8, R, { jit: .02, cap0: false, cap1: .008 }), (c) => c.y < .13 + nz(.02) ? sh(R, CF.sock) : sh(R, CF.fur), null, .03);
  /* a fat bushy tail curling up · white tip */
  const tail = loft([
    { p: [-.26, .38, 0], ry: .05, rb: .05, rz: .05 },
    { p: [-.38, .44, 0], ry: .1, rb: .1, rz: .095 },
    { p: [-.5, .55, 0], ry: .13, rb: .13, rz: .12 },
    { p: [-.56, .69, 0], ry: .115, rb: .115, rz: .105 },
    { p: [-.55, .8, 0], ry: .07, rb: .07, rz: .065 },
  ], 10, { rng: R, jit: .03, cap1: .05 });
  B.add(tail, (c, n) => c.y > .7 + nz(.03) ? sh(R, CF.wht) : n.x < -.3 && n.y < .3 ? sh(R, CF.top) : sh(R, CF.fur), null, .035);
  return finish(B, 'fox', 'C', { name: ['จิ้งจอก', 'fox'], soft: SOFT, amt: .42, rough: .72 });
}

const CD = P({ top: ['#94582c', '#9e6232'], fur: ['#b2703c', '#bc7a44'], light: ['#c8884e', '#d29458'], wht: ['#fff6e8', '#f6ead6'], hoof: ['#3a2a22', '#4a362c'], ant: ['#f0e0bc', '#dcc69c'], inner: ['#f6cfc0', '#eebcaa'], nose: '#2a1a16', blush: '#ff9a8c' });
function deerC() {
  const B = new AB(9), R = B.R, nz = s => (R() - .5) * s;
  const spots = [[-.16, .1], [-.05, -.11], [.06, .1], [-.26, -.06], [.15, -.08], [-.1, .02]];
  const BC = at(0, .62, 0);
  B.add(ell(.36, .23, .21, .22, 8, 12, { rng: R, jit: .025 }), (c, n) => {
    if (n.y > .55 && spots.some(([x, z]) => Math.hypot(c.x - x, c.z - z) < .045)) return sh(R, CD.wht);   /* fawn spots */
    if (n.y < -.5 + nz(.2) || (c.x < -.27 && n.y < .45) || (c.x > .22 && n.x > .3 && n.y < .3)) return sh(R, CD.wht);   /* belly · rump · bib */
    return n.y > .62 + nz(.15) ? sh(R, CD.top) : sh(R, CD.fur);
  }, BC, .04);
  /* short neck into the head */
  B.add(tube([[.22, .74, 0, .13, .12], [.3, .88, 0, .115, .105], [.36, 1.0, 0, .1, .095]], 9, R, { jit: .02, cap0: false, cap1: false }), (c, n, t) => t.ca < -.3 ? sh(R, CD.wht) : sh(R, CD.fur), null, .035);
  const HM = at(.4, 1.12, 0, .04), ha = .25, hu = .24, hd = .21, hs = .26;
  B.add(ell(ha, hu, hd, hs, 8, 12, { rng: R, jit: .02 }), (c, n) => {
    if (n.y < -.45 + nz(.12)) return sh(R, CD.wht);
    if (n.y > .7 + nz(.15)) return sh(R, CD.top);
    return n.x > .45 ? sh(R, CD.light) : sh(R, CD.fur);
  }, HM, .035);
  B.add(ell(.13, .09, .075, .11, 6, 10, { rng: R, jit: .02 }), (c, n) => n.y > .5 && c.x < .03 ? sh(R, CD.light) : sh(R, CD.wht), HM.clone().multiply(at(.2, -.085, 0, -.12)), .03);
  B.add(blob(1, .042, .032, .05, R, .05), () => CD.nose, HM.clone().multiply(at(.33, -.06, 0)), .02);
  /* leaf ears out to the sides */
  for (const s of [1, -1]) B.add(ell(.13, .04, .028, .06, 6, 8, { rng: R, jit: .02, fz: u => 1 - .3 * u }), (c, n) => n.y > .35 ? sh(R, CD.inner) : sh(R, CD.fur), HM.clone().multiply(at(-.03, .13, .25 * s, 0, -s * Math.PI / 2 + s * .15, s * .2).multiply(at(0, 0, 0, .35))), .03);
  /* small two-point antlers */
  for (const s of [1, -1]) {
    const AM = HM.clone().multiply(at(-.05, .2, .09 * s));
    B.add(tube([[0, 0, 0, .03], [-.02, .1, .02 * s, .026], [-.04, .2, .05 * s, .02], [-.03, .27, .07 * s, .013]], 7, R, { jit: .02, cap1: .02 }), () => sh(R, CD.ant), AM, .04);
    B.add(tube([[-.02, .12, .025 * s, .018], [.04, .19, .03 * s, .012]], 6, R, { jit: .02, cap1: .018 }), () => sh(R, CD.ant), AM, .04);
  }
  for (const s of [1, -1]) eyeC(B, HM, onEll(ha, hu, hd, hs, s * .58, .08, .015), .064, .082, .032, '#5a3418', s);
  for (const s of [1, -1]) B.add(blob(0, .044, .022, .012, R, 0), () => CD.blush, HM.clone().multiply(onEll(ha, hu, hd, hs, s * .82, -.2, .004)), 0);
  /* legs: a bit longer than the fox, still chunky · dark hooves */
  for (const [x, z, d] of [[.2, .12, .01], [.2, -.12, -.01], [-.22, .13, 0], [-.22, -.13, 0]]) B.add(tube([[x, .55, z, .085], [x + d, .3, z, .07], [x, .1, z, .062], [x + .005, .045, z, .066], [x + .01, .012, z, .062]], 8, R, { jit: .02, cap0: false, cap1: .008 }), (c) => c.y < .07 ? sh(R, CD.hoof) : sh(R, CD.fur), null, .03);
  /* a little upturned tail, white underneath */
  B.add(tube([[-.33, .72, 0, .045], [-.41, .79, 0, .06, .055], [-.45, .86, 0, .04, .04]], 8, R, { jit: .02, cap1: .03 }), (c, n) => n.y > .2 && n.x < .2 ? sh(R, CD.top) : sh(R, CD.wht), null, .03);
  return finish(B, 'deer', 'C', { name: ['กวาง', 'deer'], soft: SOFT, amt: .42, rough: .72, fit: .92 });
}

const CR = P({ top: ['#7e6e60', '#887868'], fur: ['#9e8e7c', '#a89886'], light: ['#b8a894', '#c2b29e'], wht: ['#fffaf2', '#f4ece0'], inner: ['#f6b8b4', '#eea6a2'], nose: '#e58b96', blush: '#ff9aa6', dark: ['#6a5c50', '#76685a'] });
function rabbitC() {
  const B = new AB(13), R = B.R, nz = s => (R() - .5) * s;
  /* pear-shaped sitting body */
  const BC = at(-.03, .24, 0, .25);
  B.add(ell(.25, .24, .2, .24, 8, 12, { rng: R, jit: .025, fz: u => 1 - .1 * u }), (c, n) => {
    if (n.y < -.45 + nz(.2) || (c.x > .12 && n.x > .3)) return sh(R, CR.wht);
    return n.y > .6 + nz(.15) ? sh(R, CR.top) : sh(R, CR.fur);
  }, BC, .04);
  /* big round head */
  const HM = at(.17, .56, 0, .05), ha = .23, hu = .23, hd = .21, hs = .26;
  B.add(ell(ha, hu, hd, hs, 8, 12, { rng: R, jit: .02 }), (c, n) => {
    if (n.y < -.4 + nz(.12)) return sh(R, CR.wht);
    if (n.y > .72 + nz(.15)) return sh(R, CR.top);
    return n.x > .45 ? sh(R, CR.light) : sh(R, CR.fur);
  }, HM, .035);
  /* cheek puff muzzle + pink nose */
  B.add(ell(.09, .07, .065, .12, 6, 10, { rng: R, jit: .02 }), () => sh(R, CR.wht), HM.clone().multiply(at(.18, -.075, 0)), .03);
  B.add(blob(1, .03, .024, .036, R, .05), () => CR.nose, HM.clone().multiply(at(.265, -.04, 0)), .02);
  /* long upright ears · pink inside · darker tips */
  for (const s of [1, -1]) B.add(tube([[-.02, .17, .1 * s, .045, .065], [-.04, .3, .13 * s, .048, .08], [-.07, .44, .15 * s, .042, .075], [-.1, .56, .16 * s, .028, .05]], 8, R, { jit: .02, cap0: false, cap1: .035, rot: 0 }),
    (c, n) => (n.x > .4 && c.y > .2) ? sh(R, CR.inner) : c.y > .55 ? sh(R, CR.dark) : sh(R, CR.fur), HM, .03);
  for (const s of [1, -1]) eyeC(B, HM, onEll(ha, hu, hd, hs, s * .55, .1, .015), .062, .08, .03, '#4a2c1c', s);
  for (const s of [1, -1]) B.add(blob(0, .044, .022, .012, R, 0), () => CR.blush, HM.clone().multiply(onEll(ha, hu, hd, hs, s * .8, -.2, .004)), 0);
  /* front paws · big hind feet + round thighs */
  for (const s of [1, -1]) {
    B.add(tube([[.1, .13, .085 * s, .056], [.13, .05, .09 * s, .054], [.15, .018, .095 * s, .056], [.16, .007, .095 * s, .05]], 8, R, { jit: .02, cap0: false, cap1: .008 }), () => sh(R, CR.wht), null, .03);
    B.add(ell(.13, .1, .1, .075, 6, 10, { rng: R, jit: .02 }), (c, n) => n.y > .4 ? sh(R, CR.top) : sh(R, CR.fur), at(-.1, .16, .16 * s, .35), .035);
    B.add(ell(.14, .05, .03, .07, 6, 9, { rng: R, jit: .02 }), (c, n) => n.y < 0 ? sh(R, CR.light) : sh(R, CR.wht), at(-.03, .035, .17 * s), .03);
  }
  /* cotton tail */
  B.add(blob(1, .085, .085, .085, R, .1), () => sh(R, CR.wht), at(-.29, .22, 0), .03);
  return finish(B, 'rabbit', 'C', { name: ['กระต่าย', 'rabbit'], soft: SOFT, amt: .42, rough: .72, fit: .97 });
}

export const BUILD = { R: { deer: deerR, fox: foxR, rabbit: rabbitR }, C: { deer: deerC, fox: foxC, rabbit: rabbitC } };
