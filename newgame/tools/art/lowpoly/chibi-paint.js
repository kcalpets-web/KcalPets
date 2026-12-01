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
    for (let k = 0; k < n; k++) { const k1 = o.open ? k + 1 : (k + 1) % n, wrap = !o.open && k1 === 0, W = q => wrap ? Object.assign({}, q, { a: q.a + Math.PI * 2 }) : q, a = rings[i][k], b = W(rings[i][k1]), c = W(rings[i + 1][k1]), d = rings[i + 1][k]; Tr.push(Object.assign([a, b, c, oc], { k }), Object.assign([a, c, d, oc], { k })) } }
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

/* ---------------- brush textures (256², multiplied over the vertex colours: ~0.95 grey ± a few %) ---------------- */
const TEX = {};
function brushTex(kind) {
  if (TEX[kind] !== undefined) return TEX[kind];
  if (typeof document === 'undefined' || !kind || kind === 'skin') return TEX[kind] = null;
  const S = 256, cv = document.createElement('canvas'); cv.width = cv.height = S; const g = cv.getContext('2d'), R = rng(kind.length * 977 + 13), g8 = v => `rgb(${v},${v},${v})`;
  g.fillStyle = g8(243); g.fillRect(0, 0, S, S);
  if (kind === 'hair') {   /* long soft streaks along the lock (v), ±6% · a few sharp flicks near the sheen */
    g.filter = 'blur(1.5px)';
    for (let i = 0; i < 70; i++) { const x = R() * S, w = 1 + R() * 4, y0 = R() * S * .6, L = 60 + R() * 200, lt = R() < .55, gr = g.createLinearGradient(0, y0, 0, y0 + L);
      const c = lt ? '255,255,255' : '212,212,212', a = .35 + R() * .3; gr.addColorStop(0, `rgba(${c},0)`); gr.addColorStop(.5, `rgba(${c},${a})`); gr.addColorStop(1, `rgba(${c},0)`); g.fillStyle = gr; g.fillRect(x, y0, w, L) }
    g.filter = 'blur(.6px)';
    for (let i = 0; i < 22; i++) { const x = R() * S, y = S * (.35 + R() * .3), L = 14 + R() * 26; g.strokeStyle = 'rgba(255,255,255,.75)'; g.lineWidth = .8 + R(); g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + (R() - .5) * 6, y + L / 2, x + (R() - .5) * 4, y + L); g.stroke() }
  } else if (kind === 'cloth') {   /* broad dabs ±4% */
    g.filter = 'blur(4px)';
    for (let i = 0; i < 140; i++) { const v = 236 + Math.floor(R() * 18); g.fillStyle = `rgba(${v},${v},${v},.35)`; g.beginPath(); g.ellipse(R() * S, R() * S, 8 + R() * 18, 5 + R() * 12, R() * 3, 0, 7); g.fill() }
  } else if (kind === 'leather') {   /* short scratchy strokes ±5%, darker edges */
    g.filter = 'blur(.4px)';
    for (let i = 0; i < 320; i++) { const v = 226 + Math.floor(R() * 28), x = R() * S, y = R() * S, a = R() * Math.PI, L = 3 + R() * 9; g.strokeStyle = `rgba(${v},${v},${v},.7)`; g.lineWidth = .6 + R() * .9; g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(a) * L, y + Math.sin(a) * L); g.stroke() }
    g.filter = 'none'; for (const [y0, y1] of [[0, 22], [S, S - 22]]) { const gr = g.createLinearGradient(0, y0, 0, y1); gr.addColorStop(0, 'rgba(200,200,200,.55)'); gr.addColorStop(1, 'rgba(200,200,200,0)'); g.fillStyle = gr; g.fillRect(0, Math.min(y0, y1), S, 22) }
  }
  const t = new THREE.CanvasTexture(cv); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.NoColorSpace; t.anisotropy = 4; return TEX[kind] = t;
}

/* ---------------- painter ---------------- */
const KEY = new V(-.45, .78, .55).normalize(), COOL = col('#7d86b8'), WARM = col('#fff0d8');
const SELF = { b: .14, s: .2, f: .14 }, SELF_TEX = { skin: .3 };
class Painter {
  constructor(seed) { this.gid = 1; this.R = rng(seed); this.L = {} }
  /* o: base (Color | fn(p,n,t,a) → Color) · y0,y1 gradient · lo,hi · ao [[y, width, amt]] · vr jitter · layer 'b' flat | 's' smooth | 'f' decal · tex brush group · flat / nolight */
  add(T, o) {
    if (this.pure) { o = Object.assign({}, o, { vr: 0, hj: 0 }); if (o.tex === 'cloth' || o.tex === 'skin' || o.tex === 'leather') o.tex = '' }
    const key = (o.layer || 'b') + '|' + (o.tex || '') + (o.noShadow ? '|ns' : ''), K = this.L[key] || (this.L[key] = { p: [], c: [], g: [], uv: [] }), vr = o.vr ?? .035, G0 = this.gid++ * 1000, TAU = Math.PI * 2;
    for (const tr of T) { const [A, B, C, io] = tr, grp = G0 + (o.crease ? ((tr.k ?? 999) < 100 && o.crease === 2 ? Math.floor(tr.k / 2) : (tr.k ?? 999)) : 0);
      const n = B.p.clone().sub(A.p).cross(C.p.clone().sub(A.p)); if (n.lengthSq() < 1e-16) continue; n.normalize();
      const cen = A.p.clone().add(B.p).add(C.p).multiplyScalar(1 / 3); let vs = [A, B, C];
      if (io && n.dot(cen.clone().sub(io)) < 0) { n.negate(); vs = [A, C, B] }
      if (o.keep && !o.keep(cen, n)) continue;
      const jit = 1 + vr * (this.R() - .5) * 2;
      /* facet mode (flat low-poly): one region colour per triangle, sampled at the centroid, ± vr value variation */
      const fc = o.facet ? (typeof o.base === 'function' ? o.base(cen, n, (A.t + B.t + C.t) / 3, A.a, cen) : o.base).clone().multiplyScalar(jit) : null;
      for (const v of vs) {
        const p = v.p; let c = fc ? fc.clone() : typeof o.base === 'function' ? o.base(p, n, v.t, v.a, cen) : o.base; c = c.clone();
        if (fc) { const q = o.xf ? p.clone().applyMatrix4(o.xf) : this.warp ? this.warp(p) : p; K.p.push(q.x, q.y, q.z); c.toArray(K.c, K.c.length); K.g.push(grp); K.uv.push(0, 0); continue }
        if (!o.flat) {
          const g = o.y1 !== undefined ? sstep(o.y0, o.y1, p.y) : v.t, gv = (o.lo ?? .8) + ((o.hi ?? 1.06) - (o.lo ?? .8)) * g;
          c.multiplyScalar(gv * jit);
          let ao = 1; for (const [y, w, amt] of (o.ao || [])) ao -= amt * Math.exp(-(((p.y - y) / w) ** 2)); c.multiplyScalar(Math.max(.35, ao));
          const l = n.dot(KEY);
          if (!o.nolight) { if (l < 0) c.lerp(c.clone().multiply(o.cool || COOL).multiplyScalar(1.15), Math.min(o.coolMax ?? .45, -l * .6)); else c.lerp(c.clone().multiply(WARM).multiplyScalar(1.12), l * .35);
            c.multiplyScalar(.86 + .2 * Math.max(0, l)) }
          const h = (this.R() - .5) * (o.hj ?? .05); c.r *= 1 + h; c.b *= 1 - h;
        }
        const q = o.xf ? p.clone().applyMatrix4(o.xf) : this.warp ? this.warp(p) : p; K.p.push(q.x, q.y, q.z); c.toArray(K.c, K.c.length); K.g.push(grp); K.uv.push((v.a || 0) / TAU * (o.uRep || 1), (v.t || 0) * (o.vRep || 1));
      }
    }
  }
  geo(k) { const { p, c, uv } = this.L[k], g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(c, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.computeVertexNormals(); return g }
  smooth(g, G) {
    const p = g.attributes.position.array, n = g.attributes.normal.array, map = new Map(), key = i => G[i / 3] + ':' + Math.round(p[i] * 2e4) + ',' + Math.round(p[i + 1] * 2e4) + ',' + Math.round(p[i + 2] * 2e4);
    for (let i = 0; i < p.length; i += 3) { const k = key(i), a = map.get(k) || [0, 0, 0]; a[0] += n[i]; a[1] += n[i + 1]; a[2] += n[i + 2]; map.set(k, a) }
    for (let i = 0; i < p.length; i += 3) { const a = map.get(key(i)), l = Math.hypot(...a) || 1; n[i] = a[0] / l; n[i + 1] = a[1] / l; n[i + 2] = a[2] / l }
    g.attributes.normal.needsUpdate = true; return g;
  }
  group(o = {}) {
    const G = new THREE.Group(); let tris = 0;
    for (const key in this.L) {
      const [layer, tex, ns] = key.split('|'), K = this.L[key]; if (!K.p.length) continue; tris += K.p.length / 9;
      const map = brushTex(tex), self = SELF_TEX[tex] ?? SELF[layer], rim = (o.rim ?? .22).toFixed(3);
      const m = new THREE.MeshStandardMaterial({ vertexColors: true, flatShading: layer !== 's', roughness: 1, metalness: 0, side: layer === 'f' ? THREE.FrontSide : THREE.DoubleSide, map });
      if (layer === 'f') Object.assign(m, { polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 });
      m.onBeforeCompile = sh => { sh.fragmentShader = sh.fragmentShader.replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
        totalEmissiveRadiance += diffuseColor.rgb * ${self.toFixed(3)};`).replace('#include <dithering_fragment>', `#include <dithering_fragment>
        { vec3 Vd = normalize(vViewPosition); float fr = pow(1.0 - clamp(abs(dot(normal, Vd)), 0.0, 1.0), 3.0); float up = clamp(normal.y * .5 + .5, 0.0, 1.0);
          gl_FragColor.rgb += vec3(1.0, .93, .82) * fr * (.25 + .75 * up) * ${rim}; }`) };
      m.customProgramCacheKey = () => 'chibi' + key + self;
      let geo = this.geo(key); if (layer === 's') geo = this.smooth(geo, K.g);
      const mesh = new THREE.Mesh(geo, m); mesh.castShadow = layer !== 'f' && !ns; mesh.receiveShadow = true; G.add(mesh);
    }
    G.userData.tris = tris; return G;
  }
}

/* ---------------- the head + hair ---------------- */
/* per-build style settings (set by girl() from o.v): shell size, onion dome, cheek flare, lock lift, eye scale */
const SHV = { k: 1.1, on: .14, fl: .14, lift: 1, eye: 1 };
const HC = new V(0, .835, .0), HR = new V(.153, .148, .138);
/* head profile: dy, side, front, back, cz · a near-sphere, a touch wider than tall, soft round chin */
const HEADP = [[-.15, .05, .05, .045, .02], [-.13, .09, .09, .075, .018], [-.1, .128, .121, .102, .012], [-.06, .152, .138, .122, .006], [-.015, .162, .137, .134, .002],
  [.03, .158, .135, .138, 0], [.07, .146, .126, .136, -.002], [.105, .126, .108, .124, -.004], [.13, .097, .082, .1, -.006], [.148, .055, .046, .06, -.008]];
/* faceted head for the variants: planar cheeks, a defined jaw to a softly pointed chin, narrower skull · 10 sides, flat front plane */
const HEADF = [[-.162, .012, .012, .012, .046], [-.142, .04, .05, .038, .04], [-.112, .086, .086, .074, .03], [-.07, .122, .116, .108, .016], [-.02, .136, .128, .126, .005],
  [.03, .14, .13, .134, 0], [.075, .132, .12, .132, -.004], [.11, .11, .1, .116, -.006], [.135, .076, .066, .084, -.008], [.149, .034, .03, .04, -.01]];
function headTrisF(R) { return tube(HEADF.map(([dy, s, f, b, cz]) => ({ p: [0, HC.y + dy, HC.z + cz], f, b, s })), 10, { ref: new V(0, 0, 1), rot: Math.PI / 10, cap0: -.004, cap1: .006, R }) }
function headTris(R) { return tube(HEADP.map(([dy, s, f, b, cz]) => ({ p: [0, HC.y + dy, HC.z + cz], f, b, s })), 32, { ref: new V(0, 0, 1), rot: Math.PI / 32, cap0: -.006, cap1: .006, R }) }
/* head + hair are built at 1.0 then scaled 1.1 about the chin (bigger chibi head) */
let XF = new THREE.Matrix4().makeTranslation(0, .69, 0).multiply(new THREE.Matrix4().makeScale(1.1, 1.1, 1.1)).multiply(new THREE.Matrix4().makeTranslation(0, -.69, 0));
/* point on the hair shell at yaw th (0 = front, + = her left = +x), pitch ph · below the equator the hair falls straight (bob) */
function shell(th, ph, sc = 1) {
  /* above the equator: an onion dome (crown raised) · below: flares out ~12% at cheek height, then tucks in at the tips */
  let hz, hy;
  if (ph >= 0) { hz = Math.cos(ph); hy = Math.sin(ph) * (1 + SHV.on * Math.sin(ph) ** 4) }
  else { const u = Math.min(1.2, -ph / .7); hz = 1 + SHV.fl * Math.sin(Math.PI * Math.min(u, 1) * .72) - .1 * u ** 3; hy = Math.sin(ph) * 1.25 }
  return new V(Math.sin(th) * HR.x * SHV.k * .985 * hz * sc, HC.y + .006 + hy * HR.y * SHV.k * .97 * (ph < 0 ? 1 : sc), HC.z + Math.cos(th) * HR.z * SHV.k * 1.018 * (.97 - .03 * sstep(1.3, 1.9, Math.abs(Math.atan2(Math.sin(th), Math.cos(th))))) * hz * sc);
}
const outw = (th, ph) => new V(Math.sin(th) * Math.cos(Math.max(ph, -.2)), Math.sin(Math.max(ph, -.2)) * .8, Math.cos(th) * Math.cos(Math.max(ph, -.2))).normalize();
/* one BIG planar lock: a diamond section (sharp ridge, flat halves) with 8 verts so strokes can be painted along it · 11 sections */
const DIAMOND = a => 1 / (Math.abs(Math.cos(a)) + Math.abs(Math.sin(a)));
function lock(L, R) {
  const N = L.n || 11, secs = [], refs = [];
  for (let i = 0; i < N; i++) {
    const t = i / (N - 1), e = L.ease ? t ** L.ease : t, th = L.a[0] + (L.b[0] - L.a[0]) * e + (L.bend || 0) * Math.sin(Math.PI * t) + (L.sb || 0) * Math.sin(2 * Math.PI * t), ph = L.a[1] + (L.b[1] - L.a[1]) * t;
    const p = shell(th, ph, 1 + (L.lift ?? .1) * SHV.lift * Math.sin(Math.PI * Math.min(1, t * 1.15)) + (L.root ?? -.09) * (1 - t) ** 2);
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
  const secs = [], M = 22;
  for (let i = 0; i < M; i++) { const t = i / (M - 1), ang = -.6 + 1.25 * Math.PI * 2 * t, r = .075 * (1 - .84 * t), hgt = .006 + .022 * t - .006 * t * t;
    secs.push({ p: P0.clone().addScaledVector(N, hgt).addScaledVector(U, Math.cos(ang) * r).addScaledVector(W, Math.sin(ang) * r).toArray(), f: .012 * (1 - .3 * t), b: .008, s: .035 * (1 - .45 * t) }) }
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
const onSurf = (at, x, y, off) => { x *= SHV.eye; y *= SHV.eye; const n = at.n, X = new V(0, 1, 0).cross(n).normalize(), Y = n.clone().cross(X); return vx(at.p.clone().addScaledVector(X, x).addScaledVector(Y, y).addScaledVector(n, off + .0006 * (1 - Math.hypot(x, y) * 30))) };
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
  skin: '#f4d6c0', skinT: '#f7dccb', skinB: '#ecc3ad', skinD: '#dba48c', blush: '#ef9a8c', lip: '#8a3e38', eye: '#2a1a17', eyeL: '#7a4630', brow: '#5a2c1c',
  hair: '#70361f', hairL: '#b8693e', hairD: '#4a2214', tie: '#d8a243',
  shirt: '#f1e6cf', vest: '#7d9862', vestL: '#a2b97f', lace: '#5a3a26', scarf: '#dea14a',
  skirt: '#3f6f7d', skirtL: '#6aa0ab', trim: '#dcb056', belt: '#5c3522', buckle: '#e0b558', pouch: '#87603c', satchel: '#a07444', strap: '#6d4229',
  leg: '#5e5060', boot: '#6b4330', cuff: '#94643f', sole: '#3a261c', bracer: '#7c4a2c', glove: '#5e3a26',
  sheath: '#4a2a1c', brass: '#d6ad55', grip: '#3f6f7d',
};
export function girl(o = {}) {
  const C = {}; for (const k in PAL) C[k] = col(PAL[k]);
  const B = new Painter(7), R = B.R, SKIP = globalThis.__skip || '';
  /* variants (o.v): A ≈3.5 heads · B ≈4.5 · C ≈5.5 — faceted head, calmer hair, cleaner colour, longer body via a piecewise y-warp
     (soles unchanged · boots ×kb · bare legs ×k1 · skirt+torso ×k2 · slimmer x/z · narrower waist) · no v = the approved round-head chibi */
  const VS = { A: { lr: 1.08, hs: 1.0, kb: 1.1, k1: 1.52, k2: 1.24, sx: 1, wa: .02, k: 1.05, on: .05, fl: .06, lift: .55, eye: 1 },
    B: { lr: 1.2, hs: .92, kb: 1.25, k1: 2.1, k2: 1.55, sx: .92, wa: .07, k: 1.045, on: .04, fl: .05, lift: .5, eye: .88 },
    C: { lr: 1.28, hs: .85, kb: 1.35, k1: 2.6, k2: 1.85, sx: .86, wa: .1, k: 1.04, on: .03, fl: .04, lift: .42, eye: .7 } }[o.v];
  Object.assign(SHV, VS ? { k: VS.k, on: VS.on, fl: VS.fl, lift: VS.lift, eye: VS.eye } : { k: 1.1, on: .14, fl: .14, lift: 1, eye: 1 });
  if (VS) {
    B.pure = true;
    const yb = .03 + .13 * VS.kb, wy = y => y < .03 ? y : y < .16 ? .03 + (y - .03) * VS.kb : y < .31 ? yb + (y - .16) * VS.k1 : yb + .15 * VS.k1 + (y - .31) * VS.k2;
    B.warp = p => { const s = (p.y > .16 ? VS.sx : 1) * (1 - VS.wa * Math.exp(-(((p.y - .52) / .05) ** 2))); return new V(p.x * s, wy(p.y), p.z * s) };
    const top = wy(.69); XF = new THREE.Matrix4().makeTranslation(0, top, 0).multiply(new THREE.Matrix4().makeScale(VS.hs, VS.hs, VS.hs)).multiply(new THREE.Matrix4().makeTranslation(0, -.69, 0));
  } else XF = new THREE.Matrix4().makeTranslation(0, .69, 0).multiply(new THREE.Matrix4().makeScale(1.1, 1.1, 1.1)).multiply(new THREE.Matrix4().makeTranslation(0, -.69, 0));
  const LR = VS ? VS.lr : 1;
  /* --- head (round + smooth for the base chibi · faceted + flat for the variants) --- */
  const HT = VS ? headTrisF(R) : headTris(R);
  B.add(HT, { tex: 'skin', base: (p) => { const c = C.skinB.clone().lerp(C.skinT, sstep(HC.y - .15, HC.y + .06, p.y));
      const ch = Math.exp(-(((Math.abs(p.x) - .074) / .039) ** 2) - (((p.y - HC.y + .066) / .026) ** 2)) * sstep(.03, .08, p.z); return c.lerp(C.blush, ch * (VS ? .26 : .44)) },
    lo: 1, hi: 1, y0: 0, y1: 1, nolight: true, vr: 0, hj: 0, ao: [[HC.y + .085, .03, .15]], layer: VS ? 'b' : 's', xf: XF });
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
  /* --- hair: big diamond-section locks · painted per lock: light ridge streak (fades at root + tip), 1–2 light strokes on each half, dark underside, broken crown sheen --- */
  const RIDGE = col('#c0754a'), SHEEN = col('#d58d5c');
  const hash = n => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x) };
  const hairFor = id => (p, n, t, a) => {
    const ca = Math.cos(a), fade = Math.sin(Math.PI * Math.min(1, t * 1.05)) ** .8, side = Math.sin(a) > 0 ? 1 : 0;
    let c;
    if (ca < -.01) c = C.hair.clone().lerp(C.hairD, .55 + .35 * (-ca));                       /* underside */
    else if (ca > .99) c = C.hair.clone().lerp(RIDGE, .78 * fade);                            /* ridge streak */
    else if (ca > .5) { const k = hash(id * 2 + side), st = .5 + .5 * Math.sin(t * (5 + 4 * k) + id * 1.7); c = C.hair.clone().lerp(C.hairL, (.12 + .32 * k * st) * fade) }   /* strokes */
    else c = C.hair.clone().lerp(C.hairD, .18);                                               /* edges */
    if (ca > .3) { const th = Math.atan2(p.x, p.z), dab = sstep(.35, .8, Math.sin(th * 6.5 + 1.1)) * Math.exp(-(((p.y - (HC.y + .1)) / .035) ** 2)); c.lerp(SHEEN, .55 * dab) }   /* broken crown sheen */
    return c.lerp(C.hairD, sstep(HC.y - .04, HC.y - .2, p.y) * .28 * (ca > -.01 ? 1 : 0));
  };
  const H = { tex: 'hair', base: hairFor(0), lo: 1, hi: 1, y0: 0, y1: 1, vr: 0, hj: 0, nolight: true, crease: 2, layer: 's', xf: XF };
  /* scalp cap under the locks */
  { const cap = tube([[-.13, .112], [-.1, .124], [-.07, .13], [-.03, .138], [.02, .143], [.06, .137], [.095, .118], [.125, .088], [.145, .05], [.156, .0]].map(([dy, r]) => ({ p: [0, HC.y + .008 + dy * 1.08, HC.z - .004], f: r * 1.07, b: r * 1.07, s: r * 1.16 })), 20, { cap0: false, cap1: .004, rot: Math.PI / 20, R });
    B.add(cap, Object.assign({}, H, { crease: false, base: (p) => C.hair.clone().lerp(C.hairD, .18 + .82 * sstep(-.04, -.08, p.z) * sstep(HC.y + .02, HC.y - .04, p.y)), keep: (c) => { const d = c.clone().sub(HC), th = Math.atan2(d.x, d.z), ph = Math.asin(Math.max(-1, Math.min(1, d.y / d.length()))); return !(Math.abs(th) < 1.1 && ph < .6) && !(Math.abs(th) < 2.1 && ph < -.25) } })) }
  const locks = [
    /* the signature fringe: one dominant S-swoop from the part on her right across the forehead past her left eye + a smaller lock on top */
    { g: 'fringe', root: -.1, a: [-.35, 1.2], b: [.8, -.06], w: .08, wt: .19, h: .04, lift: .15, ease: 1.55, bend: .03, sb: .07, curl: .035 },
    { g: 'fringe', root: -.1, a: [-.28, 1.28], b: [.52, .24], w: .055, wt: .25, h: .035, lift: .2, ease: 1.5, sb: .05, curl: .02 },
    /* hairline: a short lock on the left temple + a small lock at the part */
    { g: 'fringe', root: -.13, a: [.5, .95], b: [.62, .25], w: .07, wt: .35, h: .032, lift: .06, bend: .04 },
    { g: 'fringe', root: -.13, a: [-.42, 1.15], b: [-.55, .52], w: .045, wt: .3, h: .03, lift: .07, bend: -.03 },
    { g: 'fringe', root: -.13, a: [-.62, 1.0], b: [-.82, .3], w: .05, wt: .3, h: .03, lift: .07, bend: -.04 },
    { g: 'fringe', root: -.1, a: [-.3, 1.0], b: [-.05, .55], w: .09, wt: .4, h: .032, lift: .08, bend: .02 },
    /* crown (onion dome) · no curl */
    { g: 'crown', a: [.95, 1.32], b: [1.5, .12], w: .09, h: .036, lift: .03 },
    { g: 'crown', a: [2.1, 1.32], b: [2.5, .0], w: .09, h: .036, lift: .02, curl: 0 },
    { g: 'crown', a: [-1.6, 1.32], b: [-2.25, -.03], w: .09, h: .036, lift: .02, curl: 0 },
  ];
  for (const s of [-1, 1]) {
    locks.push({ g: 'frame', a: [s * .92, .8], b: [s * .98, -.55], w: .05, h: .035, lift: .12, curl: .012, bend: s * .03 });
    locks.push({ g: 'side', a: [s * 1.75, .55], b: [s * 2.0, -.6], w: .1, h: .036, lift: .11, curl: 0, bend: s * .05 });   /* one broad side plane */
  }
  /* back: a few big flat planes around the swirl, lengths varying, tips flicking alternately · two shorter darker ones tucked under */
  [[Math.PI - .95, .45, -.5, .085, -.08], [Math.PI + .95, .45, -.45, .085, -.08]]
    .forEach(([th, p0, p1, w, bd]) => locks.push({ g: 'back', a: [th, p0], b: [th + bd * .6, p1], w, wt: .45, h: .028, lift: .04, root: -.1, curl: 0, bend: bd }));
  /* two long flat locks from under the swirl's outer turn down to the nape, pointed tips flicking apart */
  for (const s of [-1, 1]) locks.push({ g: 'back', a: [Math.PI + s * .2, .08], b: [Math.PI + s * .3, -.74], w: .075, wt: .12, h: .03, lift: .045, root: -.1, curl: 0, bend: s * .06 });
  locks.forEach((L, i) => { if (!SKIP.includes(L.g)) B.add(lock(L, R), Object.assign({}, H, { base: L.dark ? (p, n, t, a) => hairFor(i + 1)(p, n, t, a).lerp(C.hairD, .4) : L.g === 'back' ? (p, n, t, a) => Math.cos(a) < -.01 ? C.hairD.clone() : hairFor(i + 1)(p, n, t, a) : hairFor(i + 1) })) });
  /* spiral bun (soft-shaded, gradient grooves) */
  { const T = bun(R);
    B.add(T.rib, Object.assign({}, H, { crease: false, base: (p, n, t, a) => { const r = Math.cos(a); return C.hair.clone().lerp(C.hairL, Math.max(0, r) * (.2 + .3 * t)).lerp(C.hairD, Math.max(0, -r) * .5 + (1 - Math.abs(r)) * .12) } })) }
  /* short tail tucked under the bob, ochre tie just below the hair edge */
  { const zb = -HR.z * 1.12 * .94 + .03, P = (y, z) => [0, HC.y + y, zb + z];
    B.add(tube([[-.06, 0, .024, .028], [-.1, .004, .03, .034], [-.14, .008, .027, .031], [-.18, .013, .018, .021], [-.21, .02, .007, .008]].map(([y, z, f, s]) => ({ p: P(y, z), f, b: f, s })), 8, { ref: new V(0, 0, -1), cap0: .004, cap1: .01, R }),
      Object.assign({}, H, { crease: false, base: (p, n, t) => C.hair.clone().lerp(C.hairD, .15 + .3 * t) }));
    B.add(tube([[-.122, .006], [-.136, .008]].map(([y, z]) => ({ p: P(y, z), f: .035, s: .039 })), 10, { ref: new V(0, 0, -1), cap0: false, cap1: false, R }), { tex: 'cloth', base: C.tie, y0: HC.y - .14, y1: HC.y - .12, lo: .85, hi: 1.05, xf: XF }) }
  /* small ears poking out between the face-frame lock and the side plane (pink inner dab) */
  for (const s of [-1, 1]) { const th = 1.42, x = s * Math.sin(th) * .163, z = Math.cos(th) * .134;
    B.add(tube([[-.04, .004, .005], [-.03, .014, .011], [-.014, .016, .012], [.0, .012, .009], [.006, .003, .003]].map(([dy, f, w]) => ({ p: [x + s * .006, HC.y + dy, z], f, s: w })), 8, { ref: new V(0, 0, 1), cap0: .002, cap1: .002, R }),
      { tex: 'skin', base: (p, n) => C.skinT.clone().lerp(C.blush, n.x * s > .6 ? .55 : .1), y0: HC.y - .05, y1: HC.y + .01, lo: .92, hi: 1.02, vr: 0, hj: 0, xf: XF }) }
  /* --- neck + torso --- */
  B.add(tube([[0, .64, .0, .03], [0, .7, .002, .03], [0, .725, .006, .028]].map(([x, y, z, r]) => ({ p: [x, y, z], f: r, s: r * 1.05 })), 8, { cap0: false, cap1: false, R }), { tex: 'skin', base: C.skin, y0: .64, y1: .71, lo: .78, hi: .95, vr: .01 });
  const TOR = [[.455, .0, .084, .078, .104, .05], [.49, .0, .072, .068, .092], [.54, .002, .066, .064, .086], [.59, .004, .07, .066, .093], [.625, .002, .074, .066, .102], [.652, .0, .062, .058, .094], [.672, .0, .044, .042, .062], [.684, .0, .03, .03, .036]];
  B.add(tube(TOR.map(([y, z, f, b, s, sp]) => ({ p: [0, y, z], f, b, s, sp })), 16, { cap0: false, cap1: false, rot: Math.PI / 16, R }),
    { tex: 'cloth', base: (p) => C.shirt.clone().multiplyScalar(1 - .24 * sstep(.06, .085, Math.abs(p.x)) * Math.exp(-(((p.y - .6) / .03) ** 2)) - .16 * Math.exp(-(((Math.abs(p.x) - .02) / .007) ** 2)) * sstep(.03, .06, p.z) * sstep(.64, .58, p.y)), y0: .45, y1: .68, lo: .82, hi: 1.04, vr: 0, hj: 0, ao: [[.49, .022, .2], [.675, .012, .2]] });
  /* sage vest, open V with laces · seams painted darker */
  const VY = [.455, .5, .545, .59, .625, .648], gapOf = y => .04 + Math.max(0, y - .49) * 3.2;
  B.add(tube([[.455, .0, .09, .084, .11, .04], [.5, .0, .079, .074, .099], [.545, .002, .073, .07, .093], [.59, .004, .077, .072, .099], [.625, .002, .08, .072, .107], [.648, .0, .068, .064, .1]].map(([y, z, f, b, s, sp]) => ({ p: [0, y, z], f, b, s, sp })), 16, { cap0: false, cap1: false, open: i => gapOf(VY[i]), R }),
    { base: (p) => { const ang = Math.abs(Math.atan2(p.x, p.z)), seam = Math.exp(-(((ang - gapOf(p.y)) / .22) ** 2)) + (p.y > .6 ? sstep(.05, .075, Math.abs(p.x)) * .6 : 0) + Math.exp(-(((Math.abs(ang - Math.PI / 2)) / .12) ** 2)) * .5;
        return C.vest.clone().lerp(C.vestL, sstep(.56, .64, p.y) * .3).multiplyScalar(1 - .2 * Math.min(1, seam)) },
      y0: .45, y1: .65, lo: .78, hi: 1.02, vr: .02, hj: .02, ao: [[.48, .03, .2]], keep: (c) => !(c.y > .615 && Math.abs(c.x) > .07) });
  for (let i = 0; i < 3; i++) { const y = .515 + i * .028, w = .009 + (y - .49) * .2, z = .0745 + .0012 * i; B.add(tube([[-w, y + .008, z], [w, y - .006, z]].map(p => ({ p, f: .0022, s: .0022 })), 4, { cap0: .001, cap1: .001, R }), { base: C.lace, flat: true }) }
  /* folded collar + ochre neckerchief with a round knot */
  for (const s of [-1, 1]) B.add(slab([new V(s * .008, .684, .036), new V(s * .055, .672, .03), new V(s * .066, .645, .045), new V(s * .03, .628, .07)], new V(s * .15, .9, .45).normalize(), .006), { tex: 'cloth', base: C.shirt, y0: .62, y1: .69, lo: .92, hi: 1.06, vr: .01 });
  B.add(tube([[0, .672, -.004], [0, .698, -.008]].map(p => ({ p, f: .044, b: .05, s: .058 })), 14, { cap0: false, cap1: false, rot: Math.PI / 14, R }), { tex: 'cloth', base: C.scarf, y0: .66, y1: .7, lo: .82, hi: 1.04, vr: .01 });
  B.add(tube([[-.026, .661, .046, .002], [-.027, .668, .051, .011], [-.028, .677, .05, .009], [-.028, .682, .046, .002]].map(([x, y, z, r]) => ({ p: [x, y, z], f: r, s: r * 1.15 })), 8, { cap0: .001, cap1: .001, R }), { tex: 'cloth', base: C.scarf, y0: .66, y1: .684, lo: .85, hi: 1.08, vr: .01 });
  /* --- arms: tapered, clear wrist, round hands --- */
  for (const s of [-1, 1]) {
    B.add(tube([[s * .088, .648, -.004, .036, .038], [s * .104, .615, -.002, .044, .044], [s * .114, .585, -.001, .044, .044, .1], [s * .118, .572, -.001, .036, .036]].map(([x, y, z, f, s2, sp]) => ({ p: [x, y, z], f, s: s2, sp })), 10, { ref: new V(0, 0, 1), cap0: .01, cap1: false, R }),
      { tex: 'cloth', layer: 's', nolight: true, base: (p) => col('#cdb89a').lerp(col('#f6ebd6'), sstep(.574, .64, p.y)), lo: 1, hi: 1, y0: 0, y1: 1, vr: 0, hj: 0, ao: [[.574, .006, .22]] });
    B.add(tube([[s * .112, .59, 0, .023], [s * .127, .545, .0, .019], [s * .141, .5, .006, .016], [s * .15, .465, .011, .0145], [s * .154, .452, .013, .0135]].map(([x, y, z, r]) => ({ p: [x, y, z], f: r, s: r })), 8, { cap0: false, cap1: false, R }), { tex: 'skin', base: C.skin, y0: .46, y1: .58, lo: .85, hi: 1.0, vr: .01, ao: [[.583, .0095, .15], [.588, .004, .1]] });
    B.add(tube([[s * .133, .531, .003, .0175], [s * .1335, .527, .003, .0212], [s * .135, .52, .004, .0218], [s * .141, .5, .006, .0215], [s * .148, .475, .009, .0205], [s * .151, .463, .011, .018]].map(([x, y, z, r]) => ({ p: [x, y, z], f: r, s: r * 1.05 })), 10, { cap0: false, cap1: false, R }),
      { tex: 'leather', base: (p, n, t, a, cen) => C.bracer.clone().lerp(C.cuff, cen.y > .52 ? .75 : cen.y < .468 ? .5 : 0), y0: .46, y1: .525, lo: .82, hi: 1.08, vr: .02 });
    B.add(tube([[s * .155, .456, .013, .0125, .014], [s * .157, .447, .014, .016, .018], [s * .16, .433, .017, .026, .03], [s * .162, .415, .02, .028, .031], [s * .163, .399, .022, .024, .027], [s * .163, .387, .023, .016, .019], [s * .163, .381, .023, .007, .009]].map(([x, y, z, f, s2]) => ({ p: [x, y, z], f, s: s2 })), 8, { cap0: false, cap1: .002, ref: new V(s, 0, 0), rot: Math.PI / 8, R }),
      { layer: 's', base: (p, n) => p.y > .44 ? C.glove.clone().multiplyScalar(.8) : p.y > .424 ? C.glove : C.skin.clone().lerp(C.blush, n.z > .3 ? .22 : 0).multiplyScalar(n.z < -.3 ? .86 : 1), y0: .37, y1: .45, lo: .9, hi: 1.03, vr: 0, hj: 0 });
    B.add(tube([[s * .149, .43, .027, .011], [s * .145, .418, .034, .011], [s * .145, .407, .036, .008]].map(([x, y, z, r]) => ({ p: [x, y, z], f: r, s: r })), 8, { cap0: false, cap1: .006, R }), { layer: 's', base: C.skin, y0: .4, y1: .43, lo: .9, hi: 1, vr: 0, hj: 0 });
  }
  /* --- belt, buckle, pouches --- */
  B.add(tube([[.442, .094, .088, .114], [.452, .095, .089, .115], [.478, .092, .086, .112], [.49, .089, .083, .108]].map(([y, f, b, s]) => ({ p: [0, y, .0], f, b, s })), 18, { cap0: false, cap1: false, rot: Math.PI / 18, R }),
    { tex: 'leather', base: (p, n, t, a, cen) => C.belt.clone().lerp(C.cuff, (cen.y > .484 || cen.y < .447) ? .35 : 0), y0: .44, y1: .49, lo: .82, hi: 1.08, vr: .02 });
  { const ring = []; for (let i = 0; i <= 12; i++) { const a = i / 12 * Math.PI * 2; ring.push({ p: [Math.cos(a) * .019, .466 + Math.sin(a) * .016, .099], f: .0045, s: .0045 }) } B.add(tube(ring, 6, { ref: new V(0, 0, 1), cap0: false, cap1: false, R }), { base: C.buckle, y0: .45, y1: .485, lo: .8, hi: 1.12, vr: .02 });
    B.add(box(new V(0, .466, .099), [.004, .015, .004]), { base: C.buckle, y0: .45, y1: .485, lo: .85, hi: 1.1 }) }
  const pouch = (x, z, yaw, w = .026, h = .028, d = .016) => { const Xa = new V(Math.cos(yaw), 0, -Math.sin(yaw)), Za = new V(Math.sin(yaw), 0, Math.cos(yaw)), c = new V(x, .45, z);
    B.add(box(c, [w, h, d], Xa, new V(0, 1, 0), Za, .92), { tex: 'leather', base: C.pouch, y0: .42, y1: .48, lo: .78, hi: 1.05, ao: [[.475, .01, .1]], vr: .02 });
    B.add(box(c.clone().add(new V(0, .016, 0)).addScaledVector(Za, .006), [w * 1.05, .013, d * .8], Xa, new V(0, 1, 0), Za, 1), { tex: 'leather', base: C.cuff, y0: .44, y1: .48, lo: .85, hi: 1.08, vr: .02 });
    B.add(box(c.clone().add(new V(0, .006, 0)).addScaledVector(Za, d + .002), [.004, .004, .002], Xa, new V(0, 1, 0), Za), { base: C.buckle, flat: true }) };
  pouch(-.075, .07, -.75); pouch(-.1, -.05, -2.0, .02, .024, .014);
  /* --- skirt: 8 soft pleats, darker valleys, lighter waist band, uneven hem flare, ochre trim --- */
  const SK = [[.475, .086, .081, .108], [.455, .094, .088, .117], [.44, .1, .094, .124], [.39, .123, .116, .148], [.345, .142, .136, .168], [.333, .147, .141, .173], [.318, .15, .144, .177]];
  B.add(tube(SK.map(([y, f, b, s]) => ({ p: [0, y, -.004], f, b, s })), 40, { cap0: false, cap1: false, R, rad: (a, i) => 1 + (i < 1 ? 0 : .135 * Math.sin(8 * a) * ((i - 1) / 5) ** 1.2) + (i >= 4 ? .04 * Math.sin(3 * a + 1) : 0) }),
    { tex: 'cloth', base: (p, n, t, a, cen) => { if (cen.y < .336) return C.trim; const pl = Math.sin(8 * a), dep = sstep(.47, .4, p.y); return C.skirt.clone().lerp(C.skirtL, sstep(.43, .458, p.y) * .3).multiplyScalar(1 + (.08 * Math.max(0, pl) - .18 * Math.max(0, -pl)) * dep) },
      y0: .32, y1: .47, lo: .8, hi: 1.06, vr: .02, hj: .02, ao: [[.468, .016, .22]] });
  /* --- legs (tapered) + boots --- */
  for (const s of [-1, 1]) {
    const x = s * .048;
    B.add(tube([[x, .42, 0, .028, .028], [x, .35, 0, .024, .024], [x, .3, .001, .022, .024], [x, .255, .0, .023, .031], [x, .215, .002, .02, .024], [x, .17, .003, .0175, .018], [x, .14, .003, .018, .018]].map(([x1, y, z, f, b]) => ({ p: [x1, y, z], f: f * LR, b: b * LR, s: f * LR })), 10, { cap0: false, cap1: false, R }),
      { tex: 'cloth', base: (p) => C.leg.clone().lerp(col('#8a7a8c'), .5 * Math.exp(-(((p.y - .31) / .02) ** 2)) * sstep(0, .02, p.z)), y0: .14, y1: .34, lo: .74, hi: 1.0, vr: .015 });
    B.add(tube([[x, .02, .0, .026, .028], [x, .08, .0, .023, .024], [x, .12, 0, .021, .022], [x, .135, 0, .023, .024]].map(([x1, y, z, f, s2]) => ({ p: [x1, y, z], f, b: f, s: s2 })), 10, { cap0: false, cap1: false, R }), { tex: 'leather', base: C.boot, y0: .0, y1: .15, lo: .75, hi: 1.02, vr: .02 });
    B.add(tube([[x, .118, 0, .026, .028, .05], [x, .132, 0, .03, .032, .08], [x, .152, 0, .032, .034, .08], [x, .157, 0, .026, .028]].map(([x1, y, z, f, s2, sp]) => ({ p: [x1, y, z], f, b: f, s: s2, sp })), 12, { cap0: false, cap1: false, R }), { tex: 'leather', base: C.cuff, y0: .13, y1: .178, lo: .8, hi: 1.08, vr: .02 });
    B.add(tube([[x, .03, -.026, .024, .026], [x, .027, .005, .025, .028], [x * 1.02, .022, .036, .018, .024], [x * 1.03, .016, .054, .011, .016]].map(([x1, y, z, f, s2]) => ({ p: [x1, y, z], f, b: f * .9, s: s2 })), 8, { ref: new V(0, 1, 0), cap0: .01, cap1: .008, R }), { tex: 'leather', base: C.boot, y0: .0, y1: .06, lo: .8, hi: 1.05, vr: .02 });
    B.add(box(new V(x, .004, .012), [.026, .004, .046]), { base: C.sole, flat: true });
  }
  /* --- satchel on her left hip (hangs from the belt) --- */
  { const c = new V(.118, .405, .035), Xa = new V(.94, 0, -.34).normalize(), Za = new V(.34, 0, .94).normalize();
    B.add(box(c, [.05, .042, .02], Xa, new V(0, 1, 0), Za, .95), { tex: 'leather', base: C.satchel, y0: .37, y1: .45, lo: .76, hi: 1.05, ao: [[.37, .01, .12]], vr: .02 });
    B.add(slab([c.clone().addScaledVector(Za, .021).add(new V(0, .043, 0)).addScaledVector(Xa, -.052), c.clone().addScaledVector(Za, .021).add(new V(0, .043, 0)).addScaledVector(Xa, .052), c.clone().addScaledVector(Za, .025).add(new V(0, -.005, 0)).addScaledVector(Xa, .05), c.clone().addScaledVector(Za, .025).add(new V(0, -.018, 0)), c.clone().addScaledVector(Za, .025).add(new V(0, -.005, 0)).addScaledVector(Xa, -.05)], Za, .004),
      { tex: 'leather', base: C.cuff, y0: .39, y1: .45, lo: .85, hi: 1.08, vr: .02 });
    B.add(box(c.clone().addScaledVector(Za, .028).add(new V(0, -.012, 0)), [.007, .007, .003], Xa, new V(0, 1, 0), Za), { base: C.buckle, y0: .39, y1: .41, lo: .9, hi: 1.1 });
    B.add(box(c.clone().add(new V(0, .05, 0)).addScaledVector(Za, -.004), [.008, .016, .022], Xa, new V(0, 1, 0), Za), { tex: 'leather', base: C.strap, y0: .44, y1: .48, lo: .85, hi: 1.05 }) }
  /* --- travel sword: sheath ON the back, tilted ~25° (hilt over her right shoulder, tip behind her left hip), buckled where the baldric crosses it --- */
  { const a = new V(.08, .343, -.118), b = new V(-.07, .66, -.083), d = b.clone().sub(a).normalize(), side = d.clone().cross(new V(0, 0, -1)).normalize(), Lh = b.distanceTo(a), P = t => a.clone().lerp(b, t);
    const band = t => t < .06 || t > .95;
    B.add(tube([0, .04, .06, .07, .3, .31, .34, .35, .7, .71, .74, .75, .94, .95, 1].map(t => ({ p: P(t).toArray(), f: Math.min(.013, .007 + t * .1) + (band(t) ? .0015 : 0), s: Math.min(.024, .012 + t * .25) + (band(t) ? .002 : 0) })), 6, { ref: new V(0, 0, -1), cap0: .012, cap1: false, R }),
      { noShadow: 1, base: (p, n, t, aa, cen) => { const tt = cen.clone().sub(a).dot(d) / Lh; return band(tt) ? C.brass : C.sheath }, y0: .3, y1: .66, lo: .8, hi: 1.08, vr: .02 });
    for (const t of [.25, .63]) { B.add(tube([-.008, .008].map(u => ({ p: P(t + u / Lh).toArray(), f: .0165, s: .028 })), 8, { ref: new V(0, 0, -1), cap0: false, cap1: false, R }), { noShadow: 1, tex: 'leather', base: C.belt, y0: .3, y1: .66, lo: .85, hi: 1.05, vr: .01 });
      if (t > .5) B.add(box(P(t).add(new V(0, 0, -.018)), [.009, .011, .003], side, d, new V(0, 0, -1)), { noShadow: 1, base: C.brass, y0: .3, y1: .7, lo: .9, hi: 1.1, vr: .01 }) }
    const g0 = b.clone().addScaledVector(d, .004);
    B.add(tube([-.026, -.012, .012, .026].map(u => ({ p: g0.clone().addScaledVector(d, .004).addScaledVector(side, u).toArray(), f: Math.abs(u) > .02 ? .005 : .007, s: Math.abs(u) > .02 ? .005 : .007 })), 6, { ref: d.clone(), cap0: .004, cap1: .004, R }), { noShadow: 1, base: C.brass, y0: .64, y1: .7, lo: .85, hi: 1.12, vr: .01 });
    B.add(tube([.01, .025, .04, .052].map(u => ({ p: g0.clone().addScaledVector(d, u).toArray(), f: .008, s: .008, sp: .1 })), 8, { cap0: false, cap1: false, R }), { noShadow: 1, tex: 'cloth', base: (p, n, t) => (Math.floor(t * 6) % 2 ? C.grip : C.grip.clone().multiplyScalar(.72)), y0: .66, y1: .72, lo: .9, hi: 1.05, vr: .01 });
    const pm = g0.clone().addScaledVector(d, .056); B.add(tube([[0, .007], [.004, .009], [.01, .012], [.017, .01], [.022, .004]].map(([u, r]) => ({ p: pm.clone().addScaledVector(d, u).toArray(), f: r, s: r })), 10, { cap0: false, cap1: .003, R }), { noShadow: 1, base: C.brass, y0: .69, y1: .73, lo: .85, hi: 1.12, vr: .01 });
    /* baldric: over her right shoulder, across the chest to her left hip · behind, it runs under the sheath */
    const sp2 = [[.082, .6, -.074], [.062, .666, -.04], [.052, .677, .012], [.04, .652, .072], [-.005, .59, .088], [-.06, .528, .088], [-.1, .485, .064]];
    B.add(tube(sp2.map(p => ({ p, f: .003, s: .0085 })), 4, { ref: i => new V(0, .3, sp2[i][2] >= 0 ? 1 : -1).normalize(), cap0: false, cap1: false, R }), { tex: 'leather', base: C.belt, y0: .44, y1: .66, lo: .85, hi: 1.05, vr: .01 });
    const bk = [[.082, .6, -.074], [.0, .53, -.074], [-.08, .47, -.086], [-.11, .462, -.05]];
    B.add(tube(bk.map(p => ({ p, f: .003, s: .0085 })), 4, { ref: new V(0, 0, -1), cap0: false, cap1: false, R }), { tex: 'leather', base: C.belt, y0: .44, y1: .66, lo: .85, hi: 1.05, vr: .01 }) }
  const G = B.group({ outline: o.outline ?? 0, rim: .2 });
  G.userData.name = ['คีลี นักเดินทาง', 'KEALEE wanderer']; G.userData.chinY = new V(0, HC.y - (VS ? .162 : .15), 0).applyMatrix4(XF).y; G.userData.v = o.v || ''; return G;
}
export const CHIBI = { girl };
export { tube, box, Painter, rng };   /* shared with base-body.js */
