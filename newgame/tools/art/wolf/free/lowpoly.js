/* Faceted low-poly wolf · hand-built from lofted cross-section rings (6-9 verts per ring),
   every triangle coloured by region (back / flank / chest / muzzle …) then flat-shaded.
   buildWolf({howl}) → THREE.Group.  Free showcase, not game style. */
import * as THREE from '../../../../lib/three.module.min.js';
const V = THREE.Vector3;

export const PAL = {
  slate: '#27303f', slate2: '#3a4456', slate3: '#4f5868',
  grey: '#77706a', grey2: '#8c837a', grey3: '#9f9588',
  cream: '#fff3da', cream2: '#f1e2c2', cream3: '#dccaa6',
  dark: '#171a22', mouth: '#3a1a22', nose: '#14161c', amber: '#ffb238',
};
const COL = {}; for (const k in PAL) COL[k] = new THREE.Color(PAL[k]);

function rng(seed) { return () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296 } }

/* loft: secs [{p:[x,y,z], ry (toward 'up'), rb (opposite), rz (side), sp (spike on odd verts), oy (offset along up)}]
   returns triangles {a,b,c,o} — o = a point inside, used to orient outward. */
export function loft(secs, n, o = {}) {
  const R = o.rng || Math.random, jit = o.jit ?? .06, side0 = new V(0, 0, 1);
  const P = secs.map(s => new V(...s.p)), rings = [], T = [];
  for (let i = 0; i < P.length; i++) {
    const t = P[Math.min(i + 1, P.length - 1)].clone().sub(P[Math.max(i - 1, 0)]).normalize(); T.push(t);
    const side = side0.clone(), up = side.clone().cross(t).normalize(); side.crossVectors(t, up).normalize();
    const s = secs[i], ring = [];
    for (let k = 0; k < n; k++) {
      const a = Math.PI * 2 * k / n + (s.rot ?? o.rot ?? 0), ca = Math.cos(a), sa = Math.sin(a);
      const r = ca > 0 ? s.ry : (s.rb ?? s.ry), f = 1 + ((k & 1) ? (s.sp || 0) : 0) + jit * (R() - .5) * 2;
      ring.push(P[i].clone().addScaledVector(up, ca * r * f + (s.oy || 0)).addScaledVector(side, sa * s.rz * f));
    }
    rings.push(ring);
  }
  const tris = [];
  for (let i = 0; i < rings.length - 1; i++) {
    const oc = P[i].clone().add(P[i + 1]).multiplyScalar(.5);
    for (let k = 0; k < n; k++) {
      const k1 = (k + 1) % n, a = rings[i][k], b = rings[i][k1], c = rings[i + 1][k1], d = rings[i + 1][k];
      const am = Math.PI * 2 * (k + .5) / n + (o.rot ?? 0), ca = Math.cos(am), u = i / (rings.length - 1);
      tris.push({ a, b, c, o: oc, u, ca }, { a, b: c, c: d, o: oc, u, ca });
    }
  }
  const cap = (i, len, dir) => {
    const ring = rings[i], tip = P[i].clone().addScaledVector(T[i], dir * len), oc = P[i].clone().addScaledVector(T[i], -dir * .01);
    if (secs[i].tip) tip.add(new V(...secs[i].tip));
    for (let k = 0; k < n; k++) tris.push({ a: tip, b: ring[k], c: ring[(k + 1) % n], o: oc, u: i ? 1 : 0, cap: dir, ca: Math.cos(Math.PI * 2 * (k + .5) / n + (o.rot ?? 0)) });
  };
  if (o.cap0 !== false) cap(0, o.cap0 || 0, -1);
  if (o.cap1 !== false) cap(rings.length - 1, o.cap1 || 0, 1);
  return tris;
}

/* generic jittered convex blob from an icosahedron (rock, paws) */
export function blob(detail, sx, sy, sz, R, jit = .18, flatBelow = null) {
  const g = new THREE.IcosahedronGeometry(1, detail), p = g.attributes.position, off = {}, tris = [];
  const key = (x, y, z) => `${x.toFixed(3)},${y.toFixed(3)},${z.toFixed(3)}`, pts = [];
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), y = p.getY(i), z = p.getZ(i), k = key(x, y, z);
    if (!off[k]) off[k] = 1 + jit * (R() - .5) * 2;
    const v = new V(x * sx * off[k], y * sy * off[k], z * sz * off[k]);
    if (flatBelow !== null && v.y > flatBelow) v.y = flatBelow + (v.y - flatBelow) * .12;
    pts.push(v);
  }
  for (let i = 0; i < pts.length; i += 3) tris.push({ a: pts[i], b: pts[i + 1], c: pts[i + 2], o: new V(0, 0, 0) });
  return tris;
}

const _e1 = new V(), _e2 = new V();
/* orient + colour in local space, then transform with matrix m into the builder */
export class Builder {
  constructor(seed = 7) { this.pos = []; this.col = []; this.R = rng(seed) }
  add(tris, colorFn, m = null, var_ = .075) {
    for (const t of tris) {
      const cen = t.a.clone().add(t.b).add(t.c).multiplyScalar(1 / 3);
      _e1.subVectors(t.b, t.a); _e2.subVectors(t.c, t.a); const nrm = _e1.clone().cross(_e2);
      if (nrm.lengthSq() < 1e-14) continue;
      nrm.normalize(); let { a, b, c } = t;
      if (nrm.dot(cen.clone().sub(t.o)) < 0) { nrm.negate(); [b, c] = [c, b] }
      const col = (colorFn(cen, nrm, t, this.R) || COL.grey).clone();
      const j = 1 + var_ * (this.R() - .5) * 2; col.r *= j; col.g *= j; col.b *= j;
      for (const v of [a, b, c]) { const w = m ? v.clone().applyMatrix4(m) : v; this.pos.push(w.x, w.y, w.z); col.toArray(this.col, this.col.length) }
    }
  }
  geometry() {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(this.pos, 3));
    g.setAttribute('color', new THREE.Float32BufferAttribute(this.col, 3)); g.computeVertexNormals(); return g;
  }
}

/* rim-lit flat material: Lambert-ish standard + fresnel rim from the moon side */
export function rimMaterial(opts = {}) {
  const m = new THREE.MeshStandardMaterial({ vertexColors: true, flatShading: true, roughness: .92, metalness: 0, ...opts.mat });
  m.userData.rimDir = { value: new V(0, 0, -1) }; m.userData.rimCol = { value: new THREE.Color(opts.rim || '#bcd0ff') };
  m.userData.rimPow = { value: opts.pow ?? 2.2 }; m.userData.rimAmt = { value: opts.amt ?? 1.1 };
  m.onBeforeCompile = sh => {
    Object.assign(sh.uniforms, { rimDir: m.userData.rimDir, rimCol: m.userData.rimCol, rimPow: m.userData.rimPow, rimAmt: m.userData.rimAmt });
    sh.fragmentShader = 'uniform vec3 rimDir; uniform vec3 rimCol; uniform float rimPow; uniform float rimAmt;\n' + sh.fragmentShader.replace('#include <dithering_fragment>',
      `#include <dithering_fragment>
      { vec3 Vd = normalize(vViewPosition); float fr = pow(1.0 - clamp(dot(normal, Vd), 0.0, 1.0), rimPow);
        float face = clamp(dot(normal, rimDir) * .5 + .5, 0.0, 1.0); face = smoothstep(.45, 1.0, face);
        gl_FragColor.rgb += rimCol * fr * face * rimAmt; }`);
  };
  return m;
}

/* ---------------- the wolf ---------------- */
const mix = (a, b, t) => a.clone().lerp(b, t);
export function buildWolf({ howl = true, seed = 11 } = {}) {
  const B = new Builder(seed), R = B.R, N = R;
  const nz = s => (R() - .5) * s;   /* threshold noise → jagged colour borders like a cut-paper poster */

  /* torso — rump (-x) to chest (+x), withers 0.82, deep chest bottom 0.44, tucked belly */
  const body = loft([
    { p: [-.60, .71, 0], ry: .07, rb: .08, rz: .08 },
    { p: [-.52, .72, 0], ry: .125, rb: .14, rz: .135 },
    { p: [-.37, .715, 0], ry: .13, rb: .13, rz: .145 },
    { p: [-.18, .705, 0], ry: .105, rb: .105, rz: .13 },
    { p: [.02, .70, 0], ry: .12, rb: .18, rz: .145 },
    { p: [.22, .69, 0], ry: .16, rb: .25, rz: .16 },
    { p: [.40, .675, 0], ry: .145, rb: .23, rz: .155 },
    { p: [.53, .66, 0], ry: .10, rb: .18, rz: .12, sp: .12 },
  ], 9, { rng: R, jit: .07, cap0: .04, cap1: .05 });
  B.add(body, (c, n, t) => {
    if (t.ca !== undefined && !t.cap) {
      if (t.ca > .55 + nz(.3)) return mix(COL.slate, COL.slate2, R() * .6);
      if (t.ca > .1 + nz(.3)) return mix(COL.slate2, COL.grey, R() * .5);
      if (t.ca < -.4 + nz(.3) || (c.x > .26 && t.ca < .05 + nz(.2))) return mix(COL.cream, COL.cream2, R() * .7);
      return c.y < .62 ? mix(COL.grey2, COL.grey3, R() * .7) : mix(COL.grey, COL.grey2, R());
    }
    if (n.y > .42 + nz(.25)) return mix(COL.slate, COL.slate2, R() * .6);
    if (n.y < -.28 + nz(.2) || (c.x > .3 && n.x > .25 + nz(.2) && c.y < .74) || (c.x > .12 && c.y < .56 + nz(.06))) return mix(COL.cream, COL.cream2, R() * .7);
    if (n.y > .05 + nz(.25) && c.y > .7) return mix(COL.slate2, COL.slate3, R());
    return c.y < .6 ? mix(COL.grey2, COL.grey3, R() * .7) : mix(COL.grey, COL.grey2, R());
  });

  /* neck + mane */
  const neckPts = howl ? [[.33, .71], [.47, .86], [.56, 1.0], [.61, 1.12]] : [[.33, .71], [.50, .85], [.62, .94], [.72, 1.0]];
  const neck = loft([
    { p: [...neckPts[0], 0], ry: .12, rb: .17, rz: .13 },
    { p: [...neckPts[1], 0], ry: .125, rb: .185, rz: .14, sp: .14 },
    { p: [...neckPts[2], 0], ry: .115, rb: .15, rz: .12, sp: .25 },
    { p: [...neckPts[3], 0], ry: .09, rb: .10, rz: .095, sp: .12 },
  ], 10, { rng: R, jit: .08, cap0: .02, cap1: .02, rot: .3 });
  B.add(neck, (c, n, t) => {
    if (t.ca !== undefined && !t.cap) {
      if (t.ca > .5 + nz(.3)) return mix(COL.slate, COL.slate2, R());
      if (t.ca < -.05 + nz(.3)) return mix(COL.cream, COL.cream2, R() * .6);
      return t.ca > .05 ? mix(COL.slate2, COL.grey, R() * .6) : mix(COL.grey2, COL.grey3, R());
    }
    const fwd = n.x - n.y * .25;
    if (fwd > .12 + nz(.2) || (c.y < .86 && n.y < .1 && c.x > .42)) return mix(COL.cream, COL.cream2, R() * .6);
    if (fwd < -.35 + nz(.25)) return mix(COL.slate, COL.slate2, R());
    return n.y > .2 ? mix(COL.slate2, COL.slate3, R()) : mix(COL.grey, COL.grey3, R());
  });

  /* head — built muzzle along +x, then pitched */
  const H = new THREE.Matrix4(), hp = howl ? [.635, 1.19, 0] : [.76, 1.03, 0], pitch = howl ? 1.0 : -.12;
  H.compose(new V(...hp), new THREE.Quaternion().setFromEuler(new THREE.Euler(0, 0, pitch)), new V(1.12, 1.12, 1.12));
  const skull = loft([
    { p: [-.13, .01, 0], ry: .05, rb: .05, rz: .05 },
    { p: [-.075, .015, 0], ry: .088, rb: .075, rz: .095 },
    { p: [.0, .01, 0], ry: .085, rb: .08, rz: .108, sp: .12 },
    { p: [.075, .0, 0], ry: .066, rb: .062, rz: .072 },
    { p: [.165, -.016, 0], ry: .045, rb: .044, rz: .048 },
    { p: [.255, -.025, 0], ry: .034, rb: .032, rz: .034 },
    { p: [.29, -.026, 0], ry: .026, rb: .03, rz: .026 },
  ], 8, { rng: R, jit: .05, cap0: .03, cap1: .012, rot: Math.PI / 8 });
  B.add(skull, (c, n) => {
    if (c.x > .265) return COL.nose;
    if (n.y < -.3 + nz(.15)) return mix(COL.cream, COL.cream2, R() * .5);
    if ((c.x > -.04 && c.x < .12 && c.y < .0 && Math.abs(n.z) > .4) || (c.x > -.02 && c.y < -.008 && Math.abs(n.z) > .3)) return mix(COL.cream, COL.cream3, R() * .5);
    if (n.y > .55 + nz(.15)) return c.x > .08 ? mix(COL.slate2, COL.slate3, R()) : mix(COL.slate, COL.slate2, R());
    if (c.x > .11) return mix(COL.grey2, COL.grey3, R());
    return mix(COL.grey, COL.grey2, R());
  }, H);
  /* lower jaw, slightly open */
  const J = new THREE.Matrix4().compose(new V(.02, -.045, 0), new THREE.Quaternion().setFromEuler(new THREE.Euler(0, 0, howl ? -.32 : -.04)), new V(1, 1, 1));
  const jaw = loft([
    { p: [-.02, -.0, 0], ry: .03, rb: .035, rz: .065 },
    { p: [.09, -.01, 0], ry: .022, rb: .026, rz: .042 },
    { p: [.21, -.012, 0], ry: .016, rb: .018, rz: .028 },
  ], 6, { rng: R, jit: .04, cap1: .01 });
  B.add(jaw, (c, n) => n.y > .4 ? COL.mouth : mix(COL.cream, COL.cream2, R() * .6), H.clone().multiply(J));
  if (howl) {   /* dark mouth wedge filling the gap */
    const mw = loft([{ p: [.03, -.05, 0], ry: .02, rz: .05 }, { p: [.2, -.07, 0], ry: .012, rz: .03 }], 6, { rng: R, jit: 0 });
    B.add(mw, () => COL.mouth, H);
  }
  /* ears — pyramids leaning back */
  for (const s of [1, -1]) {
    const F = new V(.005, .075, .04 * s), O = new V(-.05, .065, .092 * s), Bk = new V(-.1, .06, .05 * s), I = new V(-.045, .085, .01 * s);
    const A = new V(howl ? -.115 : -.085, .225, .07 * s), oc = new V(-.05, .1, .05 * s);
    const t = [{ a: A, b: F, c: O }, { a: A, b: O, c: Bk }, { a: A, b: Bk, c: I }, { a: A, b: I, c: F }, { a: F, b: O, c: Bk }, { a: F, b: Bk, c: I }].map(x => ({ ...x, o: oc }));
    B.add(t, (c, n) => n.x > .25 ? (c.y > .14 ? COL.cream3 : COL.cream2) : (c.y > .17 ? COL.dark : mix(COL.slate, COL.slate2, R())), H, .03);
  }
  /* front legs */
  const fl = (dx, z, lean) => loft([
    { p: [.30 + dx * .2, .78, z], ry: .10, rb: .10, rz: .075 },
    { p: [.33 + dx * .5, .56, z], ry: .075, rb: .07, rz: .062 },
    { p: [.30 + dx, .43, z], ry: .052, rb: .066, rz: .05 },
    { p: [.31 + dx + lean * .4, .27, z], ry: .04, rb: .04, rz: .04 },
    { p: [.32 + dx + lean, .12, z], ry: .035, rb: .033, rz: .036 },
    { p: [.335 + dx + lean, .055, z], ry: .034, rb: .031, rz: .034 },
  ], 6, { rng: R, jit: .05, cap0: .02 });
  /* hind legs */
  const hl = (dx, z) => loft([
    { p: [-.40, .76, z], ry: .14, rb: .14, rz: .085 },
    { p: [-.34 + dx * .3, .57, z], ry: .11, rb: .125, rz: .075 },
    { p: [-.28 + dx * .6, .42, z], ry: .06, rb: .075, rz: .055 },
    { p: [-.38 + dx, .30, z], ry: .045, rb: .055, rz: .042 },
    { p: [-.49 + dx, .20, z], ry: .03, rb: .042, rz: .036 },
    { p: [-.47 + dx, .12, z], ry: .03, rb: .03, rz: .032 },
    { p: [-.46 + dx, .055, z], ry: .03, rb: .03, rz: .032 },
  ], 6, { rng: R, jit: .05, cap0: .02 });
  const legCol = (far) => (c, n) => {
    let col;
    if (c.y < .3 + nz(.1)) col = n.x < -.5 ? mix(COL.grey2, COL.grey3, R()) : mix(COL.cream2, COL.cream, R());
    else if (n.x > .4 + nz(.2)) col = mix(COL.grey3, COL.cream2, R() * .6);
    else if (n.y > .4 || (n.x < -.45 && c.y > .45)) col = mix(COL.slate2, COL.slate3, R());
    else col = mix(COL.grey, COL.grey2, R());
    return far ? col.multiplyScalar(.72) : col;
  };
  const feet = [];
  const fx = howl ? [[.05, 0], [-.02, -.03]] : [[.07, .02], [-.06, -.02]];
  B.add(fl(fx[0][0], .085, fx[0][1]), legCol(0)); feet.push([.335 + fx[0][0] + fx[0][1], .085, 0]);
  B.add(fl(fx[1][0], -.085, fx[1][1]), legCol(1)); feet.push([.335 + fx[1][0] + fx[1][1], -.085, 1]);
  const hx = howl ? [-.04, .03] : [-.07, .05];
  B.add(hl(hx[0], .09), legCol(0)); feet.push([-.46 + hx[0], .09, 0]);
  B.add(hl(hx[1], -.09), legCol(1)); feet.push([-.46 + hx[1], -.09, 1]);
  for (const [x, z, far] of feet) {
    const pw = blob(0, .065, .032, .042, R, .12);
    B.add(pw, (c, n) => { const col = n.y > .3 ? mix(COL.cream2, COL.grey3, R()) : mix(COL.grey2, COL.cream3, R()); return far ? col.multiplyScalar(.72) : col },
      new THREE.Matrix4().makeTranslation(x + .035, .03, z));
  }
  /* tail — bushy, hanging with a slight outward curve */
  const tp = howl ? [[-.52, .745], [-.68, .67], [-.81, .52], [-.85, .36], [-.84, .22], [-.81, .13]] : [[-.6, .73], [-.73, .66], [-.83, .53], [-.88, .38], [-.88, .25], [-.85, .16]];
  const tail = loft([
    { p: [...tp[0], 0], ry: .045, rb: .05, rz: .045 },
    { p: [...tp[1], 0], ry: .07, rb: .075, rz: .065, sp: .15 },
    { p: [...tp[2], 0], ry: .09, rb: .09, rz: .08, sp: .22 },
    { p: [...tp[3], 0], ry: .085, rb: .085, rz: .075, sp: .25 },
    { p: [...tp[4], 0], ry: .06, rb: .06, rz: .055, sp: .2 },
    { p: [...tp[5], 0], ry: .025, rb: .025, rz: .025 },
  ], 8, { rng: R, jit: .09, cap1: .06 });
  B.add(tail, (c, n, t) => {
    if (c.y < .2 + nz(.05)) return mix(COL.dark, COL.slate, R());
    if (n.x < -.35 + nz(.2) && n.y > -.3) return mix(COL.slate, COL.slate2, R());
    if (n.x > .4) return mix(COL.cream2, COL.cream3, R());
    return mix(COL.grey, COL.grey2, R());
  });

  const g = new THREE.Group();
  const mesh = new THREE.Mesh(B.geometry(), rimMaterial({ amt: 1.7, pow: 1.7 })); mesh.castShadow = true; mesh.receiveShadow = true; g.add(mesh);
  /* amber eye: small almond, unlit so it glows */
  for (const s of [1, -1]) {
    const eb = new Builder(3), e = [new V(.04, .03, .0), new V(.075, .046, .0), new V(.105, .03, .0), new V(.072, .02, 0)];
    const zz = .074 * s, P = e.map(p => new V(p.x, p.y, zz - (p.x - .072) ** 2 * 2 * s));
    const ctr = new V(.072, .032, zz - .05 * s);
    eb.add([{ a: P[0], b: P[1], c: P[2], o: ctr }, { a: P[0], b: P[2], c: P[3], o: ctr }], (c, n) => c.y > .033 ? COL.amber : new THREE.Color('#e08a1c'), H, 0);
    const em = new THREE.Mesh(eb.geometry(), new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -2 }));
    g.add(em);
  }
  g.userData.mat = mesh.material; g.userData.tris = B.pos.length / 9 + 4;
  g.userData.head = new V(...hp).add(new V(.18, 0, 0).applyAxisAngle(new V(0, 0, 1), pitch));
  return g;
}
