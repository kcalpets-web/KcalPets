/* Low-poly MINIMAL · "Style M" · art test only (NOT in the game)
   The R style reduced: every body part is 1–3 plain faceted shapes (4–6-sided tapered prisms, a 12–20-face head,
   wedge hands/feet), one flat colour per part, 2–4 colours per character, no facial features but two eye dots,
   no per-facet jitter. Silhouette first: ~6 heads tall, a slightly big head and hands, realistic-ish limbs.
     MIN.hero()  MIN.heroine()  MIN.farmer()  MIN.soldier()   people · origin on the ground · face +z · ~1.75 m · 150–400 tris
     MIN.deer()  MIN.fox()  MIN.rabbit()                       animals · face +z · sized like BUILD.R · 100–300 tris
   Material = animals.js rimMat (flat shading + warm fresnel rim). */
import * as THREE from '../../../lib/three.module.min.js';
import { rimMat } from './animals.js';
const V = THREE.Vector3, col = h => new THREE.Color(h);

/* ---------- builder: flat triangles, one colour each ---------- */
class MB {
  constructor() { this.p = []; this.c = [] }
  /* push triangle a,b,c (V) in colour k · o = a point inside the shape, used to fix the winding */
  t(a, b, c, k, o) {
    if (o) { const n = b.clone().sub(a).cross(c.clone().sub(a)), m = a.clone().add(b).add(c).multiplyScalar(1 / 3); if (n.dot(m.sub(o)) < 0) [b, c] = [c, b] }
    for (const v of [a, b, c]) { this.p.push(v.x, v.y, v.z); this.c.push(k.r, k.g, k.b) }
  }
  /* tapered prism through rings · rs = [[x, y, z, a, b?]] (a = half width across, b = half depth) · n sides
     ring frame: for a vertical part a → x, b → z · for a part along z, a → x, b → y · cols = colour per band (or one colour)
     o.caps: [start, end] (false = open, a number = cone tip length) · o.rot = turn of the ring · o.tw = twist dir hint */
  prism(rs, n, cols, o = {}) {
    const P = rs.map(r => new V(r[0], r[1], r[2])), rings = [], rot = o.rot ?? Math.PI / n;
    for (let i = 0; i < P.length; i++) {
      const t = P[Math.min(i + 1, P.length - 1)].clone().sub(P[Math.max(i - 1, 0)]).normalize();
      const ref = Math.abs(t.y) > .7 ? new V(0, 0, 1) : new V(0, 1, 0), u = Math.abs(t.y) > .7 ? new V(1, 0, 0) : ref.clone().cross(t).normalize();
      if (Math.abs(t.y) > .7) u.addScaledVector(t, -u.dot(t)).normalize();
      const v = t.clone().cross(u).normalize(); if (Math.abs(t.y) > .7 && v.z < 0) v.negate(); if (Math.abs(t.y) <= .7 && v.y < 0) v.negate();
      const a = rs[i][3], b = rs[i][4] ?? a, ring = [];
      for (let k = 0; k < n; k++) { const an = Math.PI * 2 * k / n + rot; ring.push(P[i].clone().addScaledVector(u, Math.cos(an) * a).addScaledVector(v, Math.sin(an) * b)) }
      rings.push(ring);
    }
    const K = i => Array.isArray(cols) ? col(cols[Math.min(i, cols.length - 1)]) : col(cols);
    for (let i = 0; i < rings.length - 1; i++) {
      const oc = P[i].clone().add(P[i + 1]).multiplyScalar(.5), k = K(i);
      for (let j = 0; j < n; j++) { const j1 = (j + 1) % n, A = rings[i][j], B = rings[i][j1], C = rings[i + 1][j1], D = rings[i + 1][j]; this.t(A, B, C, k, oc); this.t(A, C, D, k, oc) }
    }
    const caps = o.caps ?? [true, true];
    const cap = (i, j, c, k) => {
      if (c === false) return; const R = rings[i], d = P[i].clone().sub(P[j]).normalize(), oc = P[i].clone().addScaledVector(d, -.01);
      if (typeof c === 'number') { const tip = P[i].clone().addScaledVector(d, c); for (let q = 0; q < n; q++) this.t(tip, R[q], R[(q + 1) % n], k, oc) }
      else for (let q = 1; q < n - 1; q++) this.t(R[0], R[q], R[q + 1], k, oc);
    };
    cap(0, 1, caps[0], K(0)); cap(P.length - 1, P.length - 2, caps[1], K(rings.length - 2));
    return this;
  }
  /* a polyhedron (three geometry, detail 0) scaled + placed · g: 'ico' (20) | 'dod' (36) | 'oct' (8) | 'tet' (4) | 'box' (12) */
  solid(g, pos, scl, k, rot = [0, 0, 0]) {
    const G = g === 'ico' ? new THREE.IcosahedronGeometry(1, 0) : g === 'dod' ? new THREE.DodecahedronGeometry(1, 0) : g === 'oct' ? new THREE.OctahedronGeometry(1, 0)
      : g === 'tet' ? new THREE.TetrahedronGeometry(1, 0) : new THREE.BoxGeometry(2, 2, 2);
    const m = new THREE.Matrix4().compose(new V(...pos), new THREE.Quaternion().setFromEuler(new THREE.Euler(...rot)), new V(...scl));
    const geo = (G.index ? G.toNonIndexed() : G).applyMatrix4(m), a = geo.attributes.position, c = col(k), o = new V(...pos);
    for (let i = 0; i < a.count; i += 3) this.t(new V().fromBufferAttribute(a, i), new V().fromBufferAttribute(a, i + 1), new V().fromBufferAttribute(a, i + 2), c, o);
    return this;
  }
  /* wedge (hand / foot / ear): box whose front end is narrowed + lowered · len along dir (unit xz), w, h */
  wedge(pos, dir, len, w, h, k, o = {}) {
    const f = new V(dir[0], dir[1] ?? 0, dir[2]).normalize(), up = new V(0, 1, 0), s = f.clone().cross(up).normalize(), u = s.clone().cross(f).normalize(), p = new V(...pos);
    const tf = o.tf ?? .55, th = o.th ?? .45, back = o.back ?? .0;
    const v = (x, y, z) => p.clone().addScaledVector(f, x).addScaledVector(s, z).addScaledVector(u, y);
    const B = [v(-back, 0, -w), v(-back, 0, w), v(-back, h, w), v(-back, h, -w)], F = [v(len, 0, -w * tf), v(len, 0, w * tf), v(len, h * th, w * tf), v(len, h * th, -w * tf)];
    const oc = v(len * .4, h * .35, 0), c = col(k), q = (a, b, c2, d) => { this.t(a, b, c2, c, oc); this.t(a, c2, d, c, oc) };
    q(B[0], B[1], B[2], B[3]); q(F[0], F[1], F[2], F[3]); q(B[0], F[0], F[1], B[1]); q(B[3], B[2], F[2], F[3]); q(B[0], B[3], F[3], F[0]); q(B[1], F[1], F[2], B[2]);
    return this;
  }
  /* flat-ish slab between 4 corners with thickness along n (cape / tabard / ear) */
  slab(cs, n, th, k) {
    const N = new V(...n).normalize().multiplyScalar(th / 2), A = cs.map(c => new V(...c).add(N)), B = cs.map(c => new V(...c).sub(N)), cc = col(k);
    const o = cs.reduce((s, c) => s.add(new V(...c)), new V()).multiplyScalar(1 / cs.length), L = cs.length;
    for (let i = 1; i < L - 1; i++) { this.t(A[0], A[i], A[i + 1], cc, o); this.t(B[0], B[i], B[i + 1], cc, o) }
    for (let i = 0; i < L; i++) { const j = (i + 1) % L; this.t(A[i], A[j], B[j], cc, o); this.t(A[i], B[j], B[i], cc, o) }
    return this;
  }
  tris() { return this.p.length / 9 }
  group(name, h, o = {}) {
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(this.p, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(this.c, 3)); g.computeVertexNormals();
    const m = new THREE.Mesh(g, rimMat({ amt: o.amt ?? .32, pow: 2.4, rough: .92, rim: '#ffe6c4' })); m.castShadow = m.receiveShadow = true;
    const G = new THREE.Group(); G.add(m); G.userData = { tris: this.tris(), name, h }; return G;
  }
}

/* ======================================================================================
   PEOPLE · one shared body · L = look (colours + options)
   ====================================================================================== */
const HEAD = .29;   /* head height · body ≈ 6 heads */
function body(B, L) {
  const s = L.f ? .95 : 1, sh = L.f ? .19 : .215, hip = L.f ? .14 : .13, Y = v => v * s, k = L.k;
  /* legs: thigh + shin as one 3-ring prism, 5 sides · boot colour on the lower band */
  for (const z of [1, -1]) {
    const x = .085 * z * (L.f ? .95 : 1);
    B.prism([[x, Y(.93), -.005, .088, .09], [x * 1.05, Y(.5), .012, .062, .066], [x * 1.08, Y(.085), -.01, .047, .052]], 5, [k.leg, L.boot || k.leg], { caps: [false, true] });
    B.wedge([x * 1.08, 0, -.07], [0, 0, 1], .245, .052, .1, L.boot || k.leg, { tf: .8, th: .5 });   /* foot */
  }
  /* pelvis + torso: one 6-sided prism, waist pinched, chest wide (girls: hips wider, chest narrower) */
  B.prism([[0, Y(.84), 0, hip + .02, .1], [0, Y(1.0), .0, hip - .005, .095], [0, Y(1.16), .006, sh * .82, .11], [0, Y(1.4), -.004, sh, .105], [0, Y(1.47), -.006, sh * .55, .075]],
    6, [L.hipCol || k.leg, k.top, k.top, k.top], { caps: [true, true] });
  B.prism([[0, Y(1.45), -.004, .045], [0, Y(1.53), -.002, .042]], 5, k.skin, { caps: [false, false] });   /* neck */
  /* head: a 12-face dodecahedron, a touch taller than wide · two eye dots */
  const hy = Y(1.47) + HEAD * .55; L.hy = hy;
  const hh = HEAD / 2;   /* 6-sided head: chin → jaw → cheek → crown → flat top · a flat face looks forward */
  B.prism([[0, hy - hh, .02, .07, .06], [0, hy - hh * .55, .01, .1, .1], [0, hy + .02, 0, .118, .124], [0, hy + hh * .62, -.006, .106, .114], [0, hy + hh * .92, -.01, .06, .066]], 6, k.skin, { caps: [true, true], rot: 0 });
  if (!L.noEyes) for (const z of [1, -1]) B.solid('oct', [.04 * z, hy + .012, .118], [.013, .016, .008], '#22180f');
  /* arms: upper + fore as one 3-ring 5-sided prism hanging a little out from the body · big wedge hands */
  for (const z of [1, -1]) {
    const a = L.arm?.[z > 0 ? 0 : 1] || [[.0, 0], [.0, 0]], sx = (sh + .035) * z;
    const el = [sx + .025 * z + a[0][0] * z, Y(1.13), -.025 + a[0][1]], wr = [sx + .03 * z + a[1][0] * z, Y(.86), .02 + a[1][1]];
    B.prism([[sx, Y(1.41), -.004, .056, .058], el.concat(.045, .047), wr.concat(.036, .038)], 5, [L.sleeve || k.top, L.fore || L.sleeve || k.top], { caps: [true, false] });
    B.wedge([wr[0], wr[1] + .015, wr[2] - .03], [0, -1, .1], .13, .04, .066, k.skin, { tf: .75, th: .6 });   /* hand (pointing down) */
  }
  return hy;
}

function hero() {
  /* 4 colours: skin · rust tunic · charcoal trousers/hair/sheath · leather (boots, belt, satchel, strap) */
  const B = new MB(), L = { k: { skin: '#c99272', top: '#a94f3b', leg: '#3a3d45' }, boot: '#6b4528' };
  const hy = body(B, L), LEA = '#6b4528', CH = '#3a3d45';
  /* hair: one chunky swept block */
  B.solid('dod', [0, hy + .085, -.012], [.136, .095, .145], CH, [-.25, 0, 0]);
  B.prism([[0, hy - .1, -.07, .1, .06], [0, hy + .06, -.07, .13, .078]], 6, CH, { caps: [true, false], rot: 0 });   /* back of the head: hair down to the nape */
  /* tunic skirt below the belt: a short flared 6-sided band */
  B.prism([[0, .99, 0, .15, .108], [0, .82, -.005, .17, .125]], 6, '#a94f3b', { caps: [false, false] });
  B.prism([[0, 1.01, 0, .152, .108], [0, .96, 0, .156, .112]], 6, LEA, { caps: [false, false] });   /* belt */
  /* satchel strap across the chest (right shoulder → left hip) + satchel on the left hip */
  B.slab([[.15, 1.43, .1], [.19, 1.41, .085], [-.12, .97, .125], [-.16, .99, .11]], [0, 0, 1], .018, LEA);
  B.solid('box', [-.19, .9, .05], [.035, .075, .085], LEA, [0, 0, .05]);
  /* sword on the back: sheath prism (4 sides) diagonal + crossguard + grip */
  const a = new V(-.24, 1.6, -.17), b = new V(.15, .86, -.16), d = a.clone().sub(b).normalize();
  B.prism([[b.x, b.y, b.z, .028, .012], [a.x - d.x * .1, a.y - d.y * .1, a.z, .03, .012]], 4, CH, { caps: [.03, true], rot: 0 });
  const g = a.clone().addScaledVector(d, -.09);
  B.solid('box', [g.x, g.y, g.z], [.075, .014, .016], LEA, [0, 0, Math.atan2(d.y, d.x) + Math.PI / 2]);
  B.prism([[g.x, g.y, g.z, .016], [a.x + d.x * .03, a.y + d.y * .03, a.z, .016]], 4, LEA, { caps: [true, true] });
  return B.group(['นักผจญภัย (ชาย)', 'adventurer (m)'], hy + HEAD * .55);
}

function heroine() {
  const B = new MB(), PL = '#6e3f63', AU = '#8a3f22', CH = '#3a3a44';
  /* 4 colours: skin · plum tunic · auburn (hair, bow, boots) · charcoal leggings */
  const L = { f: 1, k: { skin: '#d4a080', top: PL, leg: CH }, boot: AU, fore: '#d4a080' };
  const hy = body(B, L);
  B.prism([[0, .97, 0, .14, .104], [0, .74, -.006, .175, .13]], 6, PL, { caps: [false, false] });   /* tunic skirt */
  /* hair: cap + ponytail (one tapered 4-sided prism hanging down the back) */
  B.solid('dod', [0, hy + .075, -.012], [.14, .1, .148], AU, [-.2, 0, 0]);
  B.prism([[0, hy - .1, -.07, .1, .06], [0, hy + .06, -.07, .134, .08]], 6, AU, { caps: [true, false], rot: 0 });
  B.prism([[0, hy + .06, -.12, .045, .04], [0, hy - .1, -.17, .04, .032], [0, hy - .28, -.15, .012, .012]], 4, AU, { caps: [true, false], rot: Math.PI / 4 });
  /* bow on the back: one 4-sided arc (5 rings) from the right hip to over the left shoulder + a thin string */
  const A = new V(.2, .78, -.15), Z = new V(-.17, 1.66, -.15), pts = [];
  for (let i = 0; i <= 4; i++) { const t = i / 4, p = A.clone().lerp(Z, t); p.z -= Math.sin(Math.PI * t) * .1; pts.push([p.x, p.y, p.z, i === 2 ? .017 : .011]) }
  B.prism(pts, 4, AU, { caps: [true, true] });
  B.prism([[A.x, A.y, A.z + .006, .003], [Z.x, Z.y, Z.z + .006, .003]], 3, '#e8dcc6', { caps: [false, false] });
  return B.group(['นักผจญภัย (หญิง)', 'adventurer (f)'], hy + HEAD * .5);
}

function farmer() {
  const B = new MB(), STR = '#e3c06a', SH = '#5d7fa3', BR = '#6e4b31';
  /* 4 colours: skin · faded blue shirt · brown trousers/boots · straw hat */
  const L = { k: { skin: '#b97f5c', top: SH, leg: BR }, fore: '#b97f5c', arm: [[[.0, .02], [-.01, .06]], [[0, .02], [-.01, .05]]] };
  const hy = body(B, L);
  /* straw hat: low crown (6 sides) + a wide 8-sided brim */
  B.prism([[0, hy + .05, -.004, .14, .146], [0, hy + .2, -.004, .1, .104]], 6, STR, { caps: [false, true], rot: 0 });
  B.prism([[0, hy + .045, -.004, .29, .29], [0, hy + .07, -.004, .135, .135]], 8, STR, { caps: [false, false], rot: 0 });
  B.prism([[0, hy + .035, -.004, .135, .135], [0, hy + .045, -.004, .29, .29]], 8, STR, { caps: [false, false], rot: 0 });
  /* straw-coloured apron: a front slab from chest to knee */
  B.slab([[-.12, 1.2, .118], [.12, 1.2, .118], [.15, .62, .13], [-.15, .62, .13]], [0, 0, 1], .012, '#d8c8a2');
  return B.group(['ชาวบ้าน · ชาวนา', 'villager · farmer'], hy + .2);
}

function soldier() {
  const B = new MB(), ST = '#9aa1aa', BL = '#2f4f8f', BR = '#4e3524';
  /* 4 colours: skin · steel · kingdom blue · dark leather/wood */
  const L = { k: { skin: '#b07656', top: ST, leg: ST }, boot: BR, sleeve: ST, fore: ST, hipCol: BL, arm: [[[.0, .03], [-.03, .14]], [[0, 0], [0, 0]]] };
  const hy = body(B, L);
  /* tabard: front + back slabs, blue */
  for (const z of [1, -1]) B.slab([[-.13, 1.36, .112 * z], [.13, 1.36, .112 * z], [.14, .6, .128 * z], [-.14, .6, .128 * z]], [0, 0, 1], .012, BL);
  B.prism([[0, 1.01, 0, .158, .114], [0, .96, 0, .162, .118]], 6, BR, { caps: [false, false] });   /* belt */
  /* pauldrons: chunky 5-sided domes */
  for (const z of [1, -1]) B.prism([[.23 * z, 1.33, -.004, .07, .075], [.23 * z, 1.42, -.004, .066, .07]], 5, ST, { caps: [true, .04] });
  /* helmet: kettle helm (dome + brim ring) · blue crest tuft */
  B.prism([[0, hy - .005, -.005, .14, .146], [0, hy + .1, -.005, .128, .134], [0, hy + .17, -.005, .05, .05]], 6, ST, { caps: [false, true], rot: 0 });
  B.prism([[0, hy - .01, -.005, .175, .18], [0, hy + .012, -.005, .13, .135]], 6, ST, { caps: [false, false], rot: 0 });
  B.prism([[0, hy - .02, -.005, .13, .135], [0, hy - .01, -.005, .175, .18]], 6, ST, { caps: [false, false], rot: 0 });
  B.solid('tet', [0, hy + .2, -.03], [.03, .06, .05], BL);
  /* spear in the right hand, butt on the ground */
  const hx = .27, hz = .15;
  B.prism([[hx, 0, hz, .014], [hx, 1.95, hz, .013]], 4, BR, { caps: [true, false] });
  B.prism([[hx, 1.95, hz, .032, .012], [hx, 2.22, hz, .002, .002]], 4, ST, { caps: [true, false], rot: 0 });
  return B.group(['ทหารอาณาจักร', 'kingdom soldier'], hy + .2);
}

/* ======================================================================================
   ANIMALS · built facing +z · rings along z: a → x (width), b → y (height)
   ====================================================================================== */
function legQ(B, top, knee, foot, r, cols) { B.prism([top.concat(r[0], r[0] * 1.15), knee.concat(r[1], r[1] * 1.05), foot.concat(r[2], r[2])], 4, cols, { caps: [false, true], rot: Math.PI / 4 }) }
function deer() {
  const B = new MB(), BR = '#9a5f36', CR = '#ecdcc0', DK = '#3a2a20';
  /* 3 colours: tawny brown · cream (rump, belly, throat, tail) · dark (hooves, nose, eyes, antler) */
  B.prism([[0, 1.0, -.56, .1, .12], [0, 1.03, -.42, .19, .2], [0, 1.0, .05, .17, .2], [0, 1.08, .38, .16, .2], [0, 1.12, .48, .1, .14]], 6, [CR, BR, BR, BR], { caps: [true, false] });
  B.prism([[0, 1.15, .42, .085, .13], [0, 1.5, .6, .06, .075], [0, 1.6, .64, .055, .06]], 5, [BR, BR], { caps: [false, false], rot: 0 });   /* neck */
  B.prism([[0, 1.62, .58, .072, .075], [0, 1.6, .72, .056, .05], [0, 1.52, .86, .028, .035]], 5, BR, { caps: [true, true], rot: 0 });   /* head */
  B.solid('oct', [0, 1.52, .87], [.022, .022, .015], DK);
  for (const z of [1, -1]) {
    B.solid('oct', [.058 * z, 1.64, .7], [.01, .014, .01], DK);
    B.slab([[.05 * z, 1.66, .6], [.2 * z, 1.74, .56], [.07 * z, 1.7, .64]], [0, 0, 1], .02, BR);   /* ear */
    /* antler: beam + 1 tine, 3-sided */
    B.prism([[.035 * z, 1.68, .62], [.12 * z, 1.86, .57], [.17 * z, 2.0, .62], [.14 * z, 2.08, .72]].map(p => p.concat(.016)), 3, '#c8b496', { caps: [false, true] });
    B.prism([[.12 * z, 1.87, .58, .012], [.12 * z, 1.98, .5, .008]], 3, '#c8b496', { caps: [false, true] });
  }
  B.solid('tet', [0, 1.06, -.6], [.05, .09, .06], CR, [.4, 0, 0]);   /* tail */
  /* legs: slender, a hock bend behind */
  for (const z of [1, -1]) {
    legQ(B, [.1 * z, 1.0, .33], [.09 * z, .55, .36], [.085 * z, .03, .35], [.06, .038, .026], [BR, BR]);
    legQ(B, [.11 * z, 1.0, -.38], [.1 * z, .52, -.48], [.09 * z, .03, -.42], [.08, .038, .026], [BR, BR]);
    for (const zz of [.35, -.42]) B.wedge([.087 * z, 0, zz - .03], [0, 0, 1], .07, .03, .06, DK, { tf: .7, th: .6 });
  }
  return B.group(['กวาง', 'deer'], 2.08, { amt: .3 });
}
function fox() {
  const B = new MB(), OR = '#d0662c', WH = '#f1e6d4', BK = '#2c2420';
  /* 3 colours: orange · cream (chest, muzzle, tail tip) · black (socks, ear backs, nose) */
  B.prism([[0, .36, -.36, .07, .08], [0, .37, -.25, .11, .11], [0, .37, .08, .1, .11], [0, .38, .24, .09, .1]], 6, OR, { caps: [true, false] });
  B.prism([[0, .38, .2, .08, .1], [0, .45, .32, .07, .075]], 5, [WH], { caps: [false, false], rot: 0 });   /* chest/neck */
  B.prism([[0, .48, .28, .085, .08], [0, .46, .4, .06, .055], [0, .41, .55, .015, .016]], 5, [OR, WH], { caps: [true, true], rot: 0 });   /* head → snout */
  B.solid('oct', [0, .41, .555], [.016, .016, .012], BK);
  for (const z of [1, -1]) {
    B.solid('oct', [.045 * z, .49, .41], [.008, .01, .007], BK);
    B.prism([[.05 * z, .52, .31, .036, .016], [.075 * z, .63, .3, .002, .002]], 3, OR, { caps: [true, false], rot: Math.PI / 2 });   /* ears */
    legQ(B, [.06 * z, .36, .19], [.055 * z, .2, .2], [.055 * z, .02, .2], [.035, .02, .017], [OR, BK]);
    legQ(B, [.065 * z, .36, -.25], [.06 * z, .2, -.32], [.055 * z, .02, -.28], [.045, .02, .017], [OR, BK]);
  }
  /* bushy tail: 4-ring prism, cream tip */
  B.prism([[0, .36, -.36, .045, .05], [0, .3, -.52, .085, .09], [0, .21, -.72, .07, .075], [0, .17, -.82, .03, .03]], 5, [OR, OR, WH], { caps: [false, .03] });
  return B.group(['จิ้งจอก', 'fox'], .63, { amt: .3 });
}
function rabbit() {
  const B = new MB(), GB = '#9c8266', CR = '#efe4d2', DK = '#3a2c22';
  /* 3 colours: grey-brown · cream (belly, tail, inner ear) · dark (eyes, nose) · big hare at the R scale (~1 m with ears) */
  B.prism([[0, .2, -.34, .1, .1], [0, .3, -.28, .22, .22], [0, .38, -.02, .17, .21], [0, .48, .17, .12, .13], [0, .54, .23, .05, .06]], 6, GB, { caps: [true, true] });   /* body: big haunch → chest */
  B.solid('dod', [0, .64, .28], [.1, .1, .14], GB, [.25, 0, 0]);   /* head */
  B.solid('oct', [0, .6, .415], [.018, .014, .012], DK);
  for (const z of [1, -1]) {
    B.solid('oct', [.07 * z, .66, .34], [.012, .016, .01], DK);
    /* ear: long flat 4-sided prism, leaning back */
    B.prism([[.04 * z, .7, .24, .028, .05], [.07 * z, .88, .14, .032, .055], [.08 * z, 1.0, .06, .012, .022]], 4, GB, { caps: [false, true], rot: 0 });
    B.solid('ico', [.16 * z, .24, -.17], [.07, .15, .16], GB);   /* haunch */
    B.wedge([.16 * z, 0, -.3], [0, 0, 1], .24, .05, .08, GB, { tf: .7, th: .5 });   /* hind foot */
    B.prism([[.06 * z, .42, .18, .035], [.065 * z, .03, .23, .025]], 4, GB, { caps: [false, true] });   /* fore leg */
  }
  B.solid('ico', [0, .3, -.38], [.06, .06, .05], CR);   /* tail */
  B.prism([[0, .26, -.1, .09, .06], [0, .44, .14, .07, .05]], 5, CR, { caps: [true, true], rot: 0 });   /* belly / chest bib */
  return B.group(['กระต่าย', 'rabbit'], 1.0, { amt: .3 });
}

export const MIN = { hero, heroine, farmer, soldier, deer, fox, rabbit };
