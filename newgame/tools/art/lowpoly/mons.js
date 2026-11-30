/* Low-poly "dark-cloud" monsters · art test only (NOT in the game)
   Faceted, flat-shaded, colour per facet region (same loft/blob approach as tools/art/wolf/free/lowpoly.js).
   Corrupted palette: deep violet / charcoal facets · glowing magenta / cyan eyes + cracks (unlit) · faint purple rim.
   Every model: origin on the ground, faces +z, real game size in metres.
   buildShadowWolf() ~1.1 m long · buildSlime() ~0.7 m · buildGoblin() ~1.1 m tall
   Each returns a THREE.Group with userData.tris.  2 materials per monster (body + glow). */
import * as THREE from '../../../lib/three.module.min.js';
import { loft, blob } from '../wolf/free/lowpoly.js';
const V = THREE.Vector3, M4 = THREE.Matrix4, Q = THREE.Quaternion, E = THREE.Euler;

export const PAL = {
  ink: '#141220', char: '#1f1b2c', char2: '#2a2440',
  vio: '#3a2b5c', vio2: '#4d3a78', vio3: '#6a52a0', lil: '#8a74c4',
  mag: '#ff3cd2', mag2: '#c21aa0', cyan: '#46f2ff', cyan2: '#14a8c8', bone: '#bcb0c8',
};
const C = {}; for (const k in PAL) C[k] = new THREE.Color(PAL[k]);
const mix = (a, b, t) => a.clone().lerp(b, t);

function rng(seed) { return () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296 } }

/* builder with two buckets: body facets (lit) and glow facets (unlit, emissive look).
   colorFn may return a Color, or {glow: Color} to send that facet to the glow mesh. */
const _a = new V(), _b = new V();
class GB {
  constructor(seed) { this.R = rng(seed); this.b = { p: [], c: [] }; this.g = { p: [], c: [] } }
  add(tris, fn, m = null, vr = .07) {
    for (const t of tris) {
      const cen = t.a.clone().add(t.b).add(t.c).multiplyScalar(1 / 3);
      _a.subVectors(t.b, t.a); _b.subVectors(t.c, t.a); const n = _a.clone().cross(_b);
      if (n.lengthSq() < 1e-14) continue; n.normalize(); let { a, b, c } = t;
      if (n.dot(cen.clone().sub(t.o)) < 0) { n.negate(); [b, c] = [c, b] }
      let r = fn(cen, n, t, this.R) || C.vio, B = this.b;
      if (r.glow) { B = this.g; r = r.glow.clone() } else { r = r.clone(); const j = 1 + vr * (this.R() - .5) * 2; r.multiplyScalar(j) }
      for (const v of [a, b, c]) { const w = m ? v.clone().applyMatrix4(m) : v; B.p.push(w.x, w.y, w.z); r.toArray(B.c, B.c.length) }
    }
  }
  geo(k) { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(this[k].p, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(this[k].c, 3)); g.computeVertexNormals(); return g }
  tris() { return (this.b.p.length + this.g.p.length) / 9 }
  group(o = {}) {
    const G = new THREE.Group(), body = new THREE.Mesh(this.geo('b'), rimMat(o)); body.castShadow = body.receiveShadow = true; G.add(body);
    if (this.g.p.length) { const gl = new THREE.Mesh(this.geo('g'), new THREE.MeshBasicMaterial({ vertexColors: true, toneMapped: false, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -2 })); G.add(gl) }
    G.userData.tris = this.tris(); return G;
  }
}

/* flat standard material + a faint purple fresnel rim (strongest on the upper edges, a hint all round) */
export function rimMat(o = {}) {
  const m = new THREE.MeshStandardMaterial({ vertexColors: true, flatShading: true, roughness: .85, metalness: 0 });
  const U = { rimCol: { value: new THREE.Color(o.rim || '#b37cff') }, rimAmt: { value: o.amt ?? .7 }, rimPow: { value: o.pow ?? 2.4 } };
  m.onBeforeCompile = sh => {
    Object.assign(sh.uniforms, U);
    sh.fragmentShader = 'uniform vec3 rimCol; uniform float rimAmt; uniform float rimPow;\n' + sh.fragmentShader.replace('#include <dithering_fragment>', `#include <dithering_fragment>
      { vec3 Vd = normalize(vViewPosition); float fr = pow(1.0 - clamp(dot(normal, Vd), 0.0, 1.0), rimPow);
        float up = clamp(normal.y * .5 + .5, 0.0, 1.0); gl_FragColor.rgb += rimCol * fr * (.35 + .65 * up) * rimAmt; }`);
  };
  m.customProgramCacheKey = () => 'ngLowRim'; return m;
}

/* tiny helpers */
const tri = (a, b, c, o) => ({ a, b, c, o });
function pyramid(base, tip, o) { const T = []; for (let i = 0; i < base.length; i++) T.push(tri(tip, base[i], base[(i + 1) % base.length], o)); return T }
/* a flat almond eye/crack patch (4 pts) facing along `n` — placed slightly proud of the surface */
function patch(pts, inside) { return [tri(pts[0], pts[1], pts[2], inside), tri(pts[0], pts[2], pts[3], inside)] }

/* ======================= 1 · shadow wolf (prowling, head low, hackles up) ======================= */
export function buildShadowWolf({ seed = 11 } = {}) {
  const B = new GB(seed), R = B.R, nz = s => (R() - .5) * s;
  const top = (c, n, t) => t && t.ca !== undefined && !t.cap ? t.ca : n.y;
  const fur = (c, n, t) => {   /* back = charcoal, flanks = violet, belly = lighter lilac-violet */
    const up = top(c, n, t);
    if (up > .55 + nz(.3)) return mix(C.ink, C.char, R());
    if (up > .1 + nz(.3)) return mix(C.char2, C.vio, R() * .7);
    if (up < -.45 + nz(.3)) return mix(C.vio2, C.vio3, R() * .6);
    return mix(C.vio, C.vio2, R());
  };
  /* torso: rump (-x) high, shoulders lower → stalking line */
  const body = loft([
    { p: [-.58, .70, 0], ry: .07, rb: .08, rz: .08 },
    { p: [-.46, .71, 0], ry: .12, rb: .14, rz: .14 },
    { p: [-.24, .68, 0], ry: .11, rb: .11, rz: .13 },
    { p: [.0, .64, 0], ry: .14, rb: .18, rz: .15, sp: .1 },
    { p: [.22, .60, 0], ry: .16, rb: .23, rz: .16, sp: .18 },
    { p: [.40, .57, 0], ry: .13, rb: .2, rz: .14, sp: .12 },
  ], 7, { rng: R, jit: .07, cap0: .04, cap1: .04, rot: Math.PI / 7 });
  B.add(body, fur);
  /* hackle shards along the spine: dark crystal with a glowing magenta face */
  [[-.30, .80, .07], [-.08, .80, .11], [.12, .78, .14], [.30, .73, .11]].forEach(([x, y, h], i) => {
    const o = new V(x, y - .03, 0), base = [new V(x - .07, y - .02, .04), new V(x + .05, y - .02, .05), new V(x + .05, y - .02, -.05), new V(x - .07, y - .02, -.04)];
    const tip = new V(x - .07, y + h, 0); let k = 0;
    B.add(pyramid(base, tip, o), () => (k++ === 1 + (i & 1)) ? { glow: i & 1 ? C.mag : C.mag2 } : mix(C.ink, C.vio, R() * .6), null, .03);
  });
  /* neck — forward and down */
  const neck = loft([
    { p: [.36, .60, 0], ry: .12, rb: .16, rz: .12 },
    { p: [.50, .58, 0], ry: .12, rb: .15, rz: .12, sp: .2 },
    { p: [.62, .54, 0], ry: .09, rb: .10, rz: .09 },
  ], 7, { rng: R, jit: .08, cap0: .02, cap1: .02, rot: .3 });
  B.add(neck, fur);
  /* head: muzzle along +x, pitched down, jaw open in a snarl */
  const hp = [.68, .52, 0], pitch = -.28, H = new M4().compose(new V(...hp), new Q().setFromEuler(new E(0, 0, pitch)), new V(1.12, 1.12, 1.12));
  const skull = loft([
    { p: [-.12, .01, 0], ry: .05, rb: .05, rz: .05 },
    { p: [-.06, .015, 0], ry: .088, rb: .075, rz: .095 },
    { p: [.02, .01, 0], ry: .08, rb: .075, rz: .1, sp: .12 },
    { p: [.14, -.012, 0], ry: .05, rb: .046, rz: .052 },
    { p: [.27, -.026, 0], ry: .03, rb: .03, rz: .03 },
  ], 6, { rng: R, jit: .05, cap0: .03, cap1: .012, rot: Math.PI / 6 });
  B.add(skull, (c, n) => {
    if (c.x > .26) return C.ink;
    if (n.y > .5 + nz(.2)) return mix(C.ink, C.char2, R());
    if (n.y < -.35) return mix(C.vio2, C.vio3, R() * .5);
    return c.x > .08 ? mix(C.char2, C.vio, R()) : mix(C.vio, C.vio2, R() * .6);
  }, H);
  const J = new M4().compose(new V(.02, -.05, 0), new Q().setFromEuler(new E(0, 0, -.38)), new V(1, 1, 1));
  B.add(loft([{ p: [-.02, 0, 0], ry: .03, rb: .035, rz: .06 }, { p: [.1, -.01, 0], ry: .02, rb: .024, rz: .04 }, { p: [.2, -.012, 0], ry: .014, rb: .016, rz: .026 }], 5, { rng: R, jit: .04, cap1: .01 }),
    (c, n) => n.y > .35 ? { glow: C.mag2 } : mix(C.vio, C.vio2, R()), H.clone().multiply(J));
  /* glowing mouth wedge (the snarl) */
  B.add(loft([{ p: [.03, -.05, 0], ry: .022, rz: .045 }, { p: [.2, -.08, 0], ry: .01, rz: .025 }], 4, { rng: R, jit: 0 }), () => ({ glow: C.mag2 }), H);
  /* ears — tall, pinned forward */
  for (const s of [1, -1]) {
    const F = new V(.005, .075, .04 * s), O = new V(-.05, .065, .092 * s), Bk = new V(-.1, .06, .05 * s), A = new V(-.03, .24, .085 * s), oc = new V(-.05, .1, .05 * s);
    B.add([tri(A, F, O, oc), tri(A, O, Bk, oc), tri(A, Bk, F, oc)], (c, n) => n.x > .3 ? mix(C.vio2, C.vio3, R()) : mix(C.ink, C.char, R()), H, .03);
  }
  /* glowing eyes: slanted slits (angry), cyan */
  for (const s of [1, -1]) {
    const z = .086 * s, P = [new V(.02, .05, z), new V(.07, .058, z + .012 * s), new V(.115, .026, z - .014 * s), new V(.06, .024, z + .006 * s)];
    B.add(patch(P, new V(.06, .03, 0)), () => ({ glow: C.cyan }), H);
  }
  /* legs: chained points top → foot, each with radius */
  const leg = (pts, far) => {
    const L = loft(pts.map(([x, y, z, r]) => ({ p: [x, y, z], ry: r, rb: r, rz: r * .8 })), 5, { rng: R, jit: .05, cap0: .02 });
    B.add(L, (c, n) => { let k = n.y > .3 ? mix(C.ink, C.char, R()) : c.y < .2 ? mix(C.char, C.char2, R()) : mix(C.vio, C.vio2, R() * .7); return far ? k.multiplyScalar(.75) : k });
  };
  /* front: near leg reaching forward, far leg planted back (a stalking step) */
  leg([[.30, .66, .085, .09], [.40, .44, .09, .06], [.44, .26, .09, .045], [.50, .10, .09, .036], [.54, .04, .09, .034]], 0);
  leg([[.28, .66, -.085, .09], [.28, .44, -.09, .06], [.24, .26, -.09, .045], [.26, .10, -.09, .036], [.28, .04, -.09, .034]], 1);
  /* hind: crouched, loaded to spring */
  leg([[-.40, .74, .09, .13], [-.30, .50, .1, .085], [-.44, .30, .1, .05], [-.52, .14, .1, .036], [-.48, .04, .1, .032]], 0);
  leg([[-.40, .74, -.09, .13], [-.36, .50, -.1, .085], [-.50, .30, -.1, .05], [-.58, .14, -.1, .036], [-.54, .04, -.1, .032]], 1);
  for (const [x, z, far] of [[.57, .09, 0], [.31, -.09, 1], [-.45, .1, 0], [-.51, -.1, 1]])
    B.add(blob(0, .06, .03, .04, R, .12), (c, n) => { const k = n.y > .3 ? mix(C.char2, C.vio, R()) : mix(C.ink, C.char, R()); return far ? k.multiplyScalar(.75) : k }, new M4().makeTranslation(x, .028, z));
  /* tail: low and straight back, ragged tip glowing */
  const tail = loft([
    { p: [-.58, .70, 0], ry: .045, rb: .05, rz: .045 },
    { p: [-.72, .62, 0], ry: .07, rb: .075, rz: .065, sp: .2 },
    { p: [-.86, .52, 0], ry: .08, rb: .08, rz: .07, sp: .3 },
    { p: [-.98, .44, 0], ry: .05, rb: .05, rz: .045, sp: .3 },
  ], 6, { rng: R, jit: .1, cap1: .09 });
  B.add(tail, (c, n, t) => t.cap === 1 && R() < .5 ? { glow: C.mag2 } : n.y > .2 ? mix(C.ink, C.char, R()) : mix(C.vio, C.vio2, R()));
  /* crack on the flank (near side) — thin glowing sliver */
  B.add(patch([new V(-.14, .72, .145), new V(-.02, .63, .16), new V(.08, .58, .175), new V(-.03, .64, .155)], new V(0, .64, 0)), () => ({ glow: C.mag }));
  B.add(patch([new V(-.02, .63, .16), new V(.02, .55, .17), new V(.05, .52, .17), new V(.0, .58, .165)], new V(0, .6, 0)), () => ({ glow: C.mag }));

  const inner = B.group({ amt: .8 }); const G = new THREE.Group();
  /* built along +x, ~1.56 units nose-to-tail tip; body (rump→nose) ~1.3 → scale to 1.1 m long body+head */
  inner.rotation.y = -Math.PI / 2; inner.scale.setScalar(.7); inner.position.z = .1;   /* nose → rump ≈ 1.1 m (+ tail ≈ 1.4 m) */ G.add(inner);
  G.userData.tris = inner.userData.tris; G.userData.name = ['หมาป่าเงา', 'shadow wolf']; return G;
}

/* ======================= 2 · gem slime (faceted crystal blob, pointed top) ======================= */
export function buildSlime({ seed = 5 } = {}) {
  const B = new GB(seed), R = B.R, nz = s => (R() - .5) * s;
  /* rings stacked up the y axis: flat foot → fat belly → pinched shoulder → spire */
  const rings = [
    { p: [0, .02, 0], ry: .25, rz: .25 },
    { p: [0, .09, 0], ry: .33, rz: .32, sp: .05 },
    { p: [0, .19, 0], ry: .35, rz: .34, sp: .07 },
    { p: [0, .30, 0], ry: .32, rz: .31, sp: .06 },
    { p: [0, .40, 0], ry: .25, rz: .245, sp: .05 },
    { p: [0, .49, 0], ry: .15, rz: .15 },
    { p: [0, .56, 0], ry: .075, rz: .075 },
  ];
  rings.forEach(r => r.p[0] += 0);
  const body = loft(rings, 10, { rng: R, jit: .08, cap0: .0, cap1: .16, rot: Math.PI / 10 });
  /* lean the spire a little */
  for (const t of body) for (const v of [t.a, t.b, t.c]) if (!v._d) { v._d = 1; v.x += Math.max(0, v.y - .35) * .18 }
  B.add(body, (c, n, t) => {
    if (c.y < .05) return C.ink;
    const lit = n.y + n.z * .25 + nz(.35);
    if (t.cap === 1) return R() < .35 ? { glow: C.cyan } : mix(C.vio2, C.lil, R());
    if (c.y > .3 && c.y < .45 && R() < .16) return { glow: C.cyan2 };
    if (lit > .55) return mix(C.vio3, C.lil, R());
    if (lit > .1) return mix(C.vio, C.vio2, R());
    if (lit > -.3) return mix(C.char2, C.vio, R());
    return mix(C.ink, C.char, R());
  }, null, .05);
  /* small shard chips around the base */
  [[.27, .13, .9], [-.25, .12, -.7], [.08, -.27, 2.2]].forEach(([x, z, a], i) => {
    const o = new V(x, .03, z), base = [0, 1, 2, 3].map(k => new V(x + Math.cos(a + k * 1.57) * .05, .01, z + Math.sin(a + k * 1.57) * .05));
    B.add(pyramid(base, new V(x * 1.2, .12 + i * .02, z * 1.2), o), (c, n) => n.x * x + n.z * z > 0 ? mix(C.vio2, C.vio3, R()) : { glow: C.cyan2 }, null, .02);
  });
  /* glowing eyes — big angular slits, magenta, sitting proud of the front (+z) surface (r ≈ .33 at y .3) */
  const onF = (x, y) => new V(x, y, Math.sqrt(Math.max(0, .345 * .345 - x * x - (y - .25) * (y - .25) * .3)) + .012);
  for (const s of [1, -1]) {
    const P = [onF(.035 * s, .36), onF(.16 * s, .31), onF(.15 * s, .26), onF(.05 * s, .285)];
    B.add(patch(P, new V(0, .3, 0)), () => ({ glow: C.mag }));
    /* dark brow plate over each eye */
    B.add(patch([onF(.02 * s, .385), onF(.18 * s, .335), onF(.17 * s, .315).add(new V(0, 0, .01)), onF(.03 * s, .37).add(new V(0, 0, .01))], new V(0, .3, 0)), () => C.ink);
  }
  /* a jagged glowing mouth crack */
  B.add([tri(onF(-.09, .2), onF(.0, .165), onF(.09, .2), new V(0, .2, 0)), tri(onF(-.045, .185), onF(.0, .13), onF(.045, .185), new V(0, .2, 0))], () => ({ glow: C.mag2 }));
  const G = B.group({ amt: 1.0, pow: 2 }); G.scale.setScalar(1.0);
  G.userData.name = ['สไลม์คริสตัล', 'gem slime']; return G;
}

/* ======================= 3 · goblin (hunched, big ears, crude club) ======================= */
export function buildGoblin({ seed = 23 } = {}) {
  const B = new GB(seed), R = B.R, nz = s => (R() - .5) * s;
  const skin = (c, n) => { const l = n.y * .7 + n.z * .3 + nz(.3); return l > .45 ? mix(C.vio2, C.vio3, R()) : l > 0 ? mix(C.vio, C.vio2, R()) : l > -.35 ? mix(C.char2, C.vio, R()) : mix(C.char, C.char2, R()) };
  const cloth = (c, n) => n.y > .2 ? mix(C.char, C.char2, R()) : mix(C.ink, C.char, R());
  const limb = (pts, fn, n = 5) => B.add(loft(pts.map(([x, y, z, r, r2]) => ({ p: [x, y, z], ry: r, rb: r, rz: r2 ?? r })), n, { rng: R, jit: .06, cap0: .02, cap1: .02 }), fn);
  /* legs — bowed, knees bent, feet wide */
  for (const s of [1, -1]) {
    limb([[.11 * s, .50, -.06, .075], [.16 * s, .30, .04, .06], [.15 * s, .14, -.04, .05], [.15 * s, .05, .0, .045]], skin);
    B.add(blob(0, .07, .04, .11, R, .15), skin, new M4().makeTranslation(.16 * s, .035, .05));
  }
  /* loincloth: a ragged skirt */
  B.add(loft([{ p: [0, .58, -.04], ry: .17, rz: .15 }, { p: [0, .46, -.03], ry: .21, rz: .17, sp: .1 }, { p: [0, .38, -.02], ry: .23, rz: .19, sp: .25 }], 7, { rng: R, jit: .1, cap0: false, cap1: false, rot: .2 }), cloth);
  /* torso: pot belly → hunched back, leaning forward (loft path along a curve) */
  const torso = loft([
    { p: [0, .50, -.04], ry: .16, rb: .16, rz: .16 },
    { p: [0, .62, -.02], ry: .19, rb: .19, rz: .2 },
    { p: [0, .76, -.02], ry: .185, rb: .185, rz: .19, sp: .06 },
    { p: [0, .86, .04], ry: .16, rb: .16, rz: .17 },
    { p: [0, .92, .12], ry: .105, rb: .105, rz: .11 },
  ], 7, { rng: R, jit: .07, cap0: .03, cap1: .02, rot: Math.PI / 7 });
  B.add(torso, skin);
  /* belly crack glowing */
  B.add(patch([new V(-.05, .72, .2), new V(.03, .66, .205), new V(.09, .58, .19), new V(.0, .64, .2)], new V(0, .66, 0)), () => ({ glow: C.mag }));
  /* spine knobs on the hunched back */
  [[.83, -.13], [.72, -.18], [.6, -.19]].forEach(([y, z]) => B.add(pyramid([new V(-.04, y - .03, z + .03), new V(.04, y - .03, z + .03), new V(.03, y + .03, z + .03), new V(-.03, y + .03, z + .03)], new V(0, y + .02, z - .08), new V(0, y, z + .1)), () => mix(C.ink, C.char2, R()), null, .03));
  /* head: big, jutting forward and low */
  const HM = new M4().compose(new V(0, .95, .2), new Q().setFromEuler(new E(.15, 0, 0)), new V(1, 1, 1));
  const head = loft([
    { p: [-.13, -.02, 0], ry: .1, rz: .11 },
    { p: [-.06, .0, 0], ry: .15, rb: .13, rz: .16 },
    { p: [.04, .0, 0], ry: .14, rb: .14, rz: .155, sp: .08 },
    { p: [.12, -.03, 0], ry: .09, rb: .1, rz: .12 },
  ], 7, { rng: R, jit: .07, cap0: .04, cap1: .03, rot: Math.PI / 7 });   /* built along +x, turned to +z */
  B.add(head, skin, HM.clone().multiply(new M4().makeRotationY(-Math.PI / 2)));
  /* nose: long hooked */
  B.add(pyramid([new V(-.04, .0, .13), new V(.04, .0, .13), new V(.03, -.06, .13), new V(-.03, -.06, .13)], new V(0, -.09, .27), new V(0, -.03, .1)), skin, HM, .04);
  /* jaw + glowing teeth line */
  B.add(loft([{ p: [0, -.1, -.02], ry: .1, rz: .12 }, { p: [0, -.12, .1], ry: .07, rz: .09 }], 6, { rng: R, jit: .05, cap0: false, cap1: .03 }), (c, n) => n.y > .5 ? { glow: C.mag2 } : mix(C.char2, C.vio, R()), HM);
  /* brow ridge (dark) + slit eyes glowing cyan */
  for (const s of [1, -1]) {
    B.add(pyramid([new V(.02 * s, .05, .13), new V(.12 * s, .07, .1), new V(.1 * s, .03, .12)], new V(.07 * s, .06, .17), new V(.06 * s, .0, .05)), () => mix(C.ink, C.char, R()), HM, .02);
    B.add(patch([new V(.025 * s, .035, .155), new V(.11 * s, .05, .125), new V(.1 * s, .02, .135), new V(.035 * s, .015, .155)], new V(.06 * s, .0, .02)), () => ({ glow: C.cyan }), HM);
  }
  /* ears: huge, long, swept back and out */
  for (const s of [1, -1]) {
    const r0 = new V(.14 * s, .04, -.02), base = [new V(.13 * s, .1, -.04), new V(.14 * s, .04, .04), new V(.13 * s, -.04, -.02), new V(.15 * s, .03, -.08)];
    const tip = new V(.5 * s, .14, -.2);
    B.add(pyramid(base, tip, r0), (c, n) => n.z > .2 && n.y > -.2 ? mix(C.vio2, C.vio3, R()) : mix(C.char, C.char2, R()), HM, .04);
    B.add(patch([new V(.2 * s, .08, -.02), new V(.4 * s, .13, -.14), new V(.38 * s, .11, -.14), new V(.2 * s, .05, -.01)], new V(.25 * s, .2, -.4)), () => ({ glow: C.mag2 }), HM);
  }
  /* arms: long, dangling; right holds the club */
  limb([[.2, .86, .04, .07], [.3, .68, .08, .055], [.32, .5, .2, .045]], skin);
  limb([[-.2, .86, .04, .07], [-.3, .66, .1, .055], [-.28, .46, .16, .045]], skin);
  B.add(blob(0, .06, .055, .06, R, .15), skin, new M4().makeTranslation(.32, .47, .22));
  B.add(blob(0, .055, .05, .055, R, .15), skin, new M4().makeTranslation(-.28, .42, .17));
  /* club: a crooked gnarled log held forward-down, cyan cracks + a few spikes */
  const CM = new M4().compose(new V(.32, .47, .22), new Q().setFromEuler(new E(1.0, 0, -.45)), new V(1, 1, 1));
  const club = loft([
    { p: [0, -.08, 0], ry: .028, rz: .028 },
    { p: [0, .1, 0], ry: .035, rz: .035 },
    { p: [.02, .3, 0], ry: .07, rz: .065, sp: .1 },
    { p: [0, .46, 0], ry: .09, rz: .085, sp: .2 },
    { p: [.01, .55, 0], ry: .06, rz: .06 },
  ], 6, { rng: R, jit: .1, cap0: .01, cap1: .03 });
  B.add(club, (c, n, t) => c.y > .3 && R() < .2 ? { glow: C.cyan2 } : n.x + n.y > .4 ? mix(C.char2, C.vio, R()) : mix(C.ink, C.char, R()), CM);
  [[.09, .4, 0, 1, 0], [-.09, .44, 0, -1, 0], [0, .42, .09, 0, 1], [0, .48, -.08, 0, -1]].forEach(([x, y, z, dx, dz]) => {
    const o = new V(0, y, 0), b0 = [new V(x - .02 * dz, y - .025, z + .02 * dx), new V(x + .02 * dz, y - .025, z - .02 * dx), new V(x, y + .03, z)];
    B.add(pyramid(b0, new V(x + dx * .09, y + .02, z + dz * .09), o), () => C.bone.clone().multiplyScalar(.7), CM, .03);
  });
  const G = B.group({ amt: .8 });
  G.userData.name = ['ก็อบลินเงา', 'shadow goblin']; return G;
}

export const BUILDERS = { wolf: buildShadowWolf, slime: buildSlime, goblin: buildGoblin };
