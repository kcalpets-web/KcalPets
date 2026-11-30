/* KEELEE · our original adventurer, dressed on the approved base body (base-body.js buildBase) · art test only (NOT in the game)
   Style only from the reference: big planar faceted locks, soft painted top-lit gradients, no outlines, layered clothing, clean surfaces.
   Our own design: chestnut hair (diagonal swoop from her right part, short tail with an ochre tie), cream puff-sleeve shirt, sage laced vest,
   leather belt + brass buckle + pouches, teal pleated skirt with an ochre hem, bracers + gloves, dark stockings, brown boots, satchel, travel sword.
   Units: height 1.0 · origin on the ground · facing +z. */
import * as THREE from '../../../lib/three.module.min.js';
import { tube, box, Painter } from './chibi-paint.js';
import { buildBase, M } from './base-body.js';
const V = THREE.Vector3, col = h => new THREE.Color(h), sstep = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t) };
const vx = (p, t = 0, a = 0) => ({ p, t, a });

/* ---------- hair shell = the base's hair block (profile y → side / front / back) ---------- */
const HP = [[.69, .135, .06, .12], [.74, .147, .1, .16], [.8, .153, .125, .17], [.86, .155, .136, .172], [.92, .146, .13, .165], [.96, .12, .106, .14], [.985, .076, .066, .09], [1.0, .02, .02, .02]];
function prof(y) { y = Math.min(1, Math.max(.6, y)); if (y <= HP[0][0]) return HP[0].slice(1); for (let i = 0; i < HP.length - 1; i++) if (y <= HP[i + 1][0]) { const t = (y - HP[i][0]) / (HP[i + 1][0] - HP[i][0]); return [1, 2, 3].map(k => HP[i][k] + (HP[i + 1][k] - HP[i][k]) * t) } return HP[HP.length - 1].slice(1) }
/* point on the shell at yaw th (0 = front, + = her left = +x) and height y · front radius for the face side is the forehead depth (.13) */
function shell(th, y, sc = 1) { const [s, f, b] = prof(y), c = Math.cos(th), fz = Math.max(f, y < .9 ? .128 : f); const r = c >= 0 ? fz : b; return new V(Math.sin(th) * s * sc, y, c * r * sc) }
const outw = (th, y) => { const p = shell(th, y), q = new V(p.x, (y - .83) * .9, p.z); return q.normalize() };
const DIAMOND = a => 1 / (Math.abs(Math.cos(a)) + Math.abs(Math.sin(a)));
/* one big planar lock: from (th, y) a → b · w half-width at the root · wt tip ratio · h thickness · lift · bend sideways · sb S-bend · curl tip out */
function lock(L, R) {
  const N = 11, secs = [], refs = [];
  for (let i = 0; i < N; i++) {
    const t = i / (N - 1), e = L.ease ? t ** L.ease : t, th = L.a[0] + (L.b[0] - L.a[0]) * e + (L.bend || 0) * Math.sin(Math.PI * t) + (L.sb || 0) * Math.sin(2 * Math.PI * t), y = L.a[1] + (L.b[1] - L.a[1]) * t;
    const p = shell(th, y, 1 + (L.lift ?? .07) * Math.sin(Math.PI * Math.min(1, t * 1.15)) + (L.root ?? -.08) * (1 - t) ** 2), ow = outw(th, y);
    p.addScaledVector(ow, (L.curl || 0) * t ** 2.2);
    const w = L.w * ((1 - t) + (L.wt ?? .35) * t) * Math.min(1, .7 + t * 3) + .003, h = L.h * (1 - .45 * t) + .003;
    secs.push({ p: p.toArray(), f: h, b: h * .6, s: w }); refs.push(ow);
  }
  return tube(secs, 8, { ref: i => refs[i].clone(), rad: DIAMOND, cap0: false, cap1: .012, R });
}
/* face decals (raycast onto the base head) */
function faceOn(HT, x, y) {
  const g = new THREE.BufferGeometry(), p = []; for (const [a, b, c] of HT) p.push(...a.p.toArray(), ...b.p.toArray(), ...c.p.toArray());
  g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ side: THREE.DoubleSide })), rc = new THREE.Raycaster();
  rc.set(new V(x, y, .5), new V(0, 0, -1)); const h = rc.intersectObject(m)[0]; const n = h.face.normal.clone(); if (n.z < 0) n.negate(); return { p: h.point, n };
}
const onSurf = (at, x, y, off) => { const n = at.n, X = new V(0, 1, 0).cross(n).normalize(), Y = n.clone().cross(X); return vx(at.p.clone().addScaledVector(X, x).addScaledVector(Y, y).addScaledVector(n, off)) };
function decal(at, pts, off = .0015) { const P = pts.map(([x, y]) => onSurf(at, x, y, off)), c = at.p.clone().addScaledVector(at.n, -.01), T = []; for (let i = 1; i < P.length - 1; i++) T.push([P[0], P[i], P[i + 1], c]); return T }
function stroke(at, pts, off = .0018) {
  const T = [], c = at.p.clone().addScaledVector(at.n, -.01), L = [], Rr = [];
  pts.forEach(([x, y, w], i) => { const q = pts[Math.min(i + 1, pts.length - 1)], p0 = pts[Math.max(i - 1, 0)], dx = q[0] - p0[0], dy = q[1] - p0[1], l = Math.hypot(dx, dy) || 1;
    L.push(onSurf(at, x - dy / l * w, y + dx / l * w, off)); Rr.push(onSurf(at, x + dy / l * w, y - dx / l * w, off)) });
  for (let i = 0; i < pts.length - 1; i++) T.push([L[i], Rr[i], Rr[i + 1], c], [L[i], Rr[i + 1], L[i + 1], c]); return T;
}
const almond = (w, hU, hD, k = 12) => { const r = []; for (let i = 0; i < k; i++) { const a = Math.PI * 2 * i / k, s = Math.sin(a); r.push([Math.cos(a) * w, s > 0 ? s * hU : s * hD]) } return r };
const hash = n => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x) };

const PAL = {
  skin: '#f4d6c0', skinT: '#f7dccb', skinB: '#ecc3ad', blush: '#ef9a8c', lip: '#8a3e38', eye: '#2a1a17', iris: '#7a4630', brow: '#5a2c1c',
  hair: '#70361f', hairL: '#b8693e', hairD: '#4a2214', ridge: '#c0754a', tie: '#d8a243',
  shirt: '#f1e6cf', vest: '#7d9862', vestL: '#a2b97f', lace: '#5a3a26',
  skirt: '#3f6f7d', skirtL: '#6aa0ab', trim: '#dcb056', belt: '#5c3522', buckle: '#e0b558', pouch: '#87603c', satchel: '#a07444', strap: '#6d4229',
  stock: '#4f4452', boot: '#6b4330', cuff: '#94643f', sole: '#3a261c', bracer: '#7c4a2c', glove: '#5e3a26', sheath: '#4a2a1c', brass: '#d6ad55', grip: '#3f6f7d',
};
export function keelee(o = {}) {
  const C = {}; for (const k in PAL) C[k] = col(PAL[k]);
  const B = new Painter(11), R = B.R;
  const SK = { nolight: true, vr: 0, hj: 0 };
  /* --- base body: head skin (planar), neck, torso under the clothes, arms, gloved hands, stockinged legs, booted feet --- */
  const { HT } = buildBase(B, part => ({
    head: { tex: 'skin', base: (p) => { const c = C.skinB.clone().lerp(C.skinT, sstep(.69, .82, p.y)), ch = Math.exp(-(((Math.abs(p.x) - .064) / .03) ** 2) - (((p.y - .78) / .02) ** 2)) * sstep(.05, .1, p.z); return c.lerp(C.blush, ch * .4) }, ...SK, layer: 's', crease: true, ao: [[.86, .02, .12]] },
    neck: { tex: 'skin', base: C.skin, ...SK, lo: .8, hi: .95 }, torso: { base: C.shirt, ...SK }, arm: { tex: 'skin', base: C.skin, ...SK, lo: .9, hi: 1 },
    hand: { tex: 'leather', base: C.glove, ...SK, lo: .9, hi: 1.05 }, thumb: { tex: 'leather', base: C.glove, ...SK },
    leg: { tex: 'cloth', base: (p) => C.stock.clone().lerp(col('#7d6f80'), .3 * Math.exp(-(((p.y - .135) / .015) ** 2)) * sstep(-.03, 0, p.z)), ...SK, lo: .78, hi: 1.02 },
    foot: { tex: 'leather', base: C.boot, ...SK, lo: .8, hi: 1 },
  })[part] || null);
  /* --- face: low wide-set eyes (base placement ±.05 at y .812), brown iris + catchlight, lid stroke, gentle brows, tiny mouth --- */
  const F = (T, c) => B.add(T, { base: c, flat: true, layer: 'f' });
  for (const s of [-1, 1]) {
    const e = faceOn(HT, s * .05, M.eyes);
    F(decal(e, almond(.0145, .016, .015, 16), .0012), C.eye);
    F(decal(e, almond(.009, .0095, .0095, 12).map(([x, y]) => [x, y - .002]), .002), C.iris);
    F(decal(e, almond(.003, .003, .003, 8).map(([x, y]) => [x - .003 * s, y + .002]), .0028), col('#fff8ee'));
    const lid = []; for (let i = 0; i <= 8; i++) { const a = Math.PI * (.95 - .9 * i / 8); lid.push([s * Math.cos(a) * .0155, Math.sin(a) * .017, .0013 + .0006 * Math.sin(Math.PI * i / 8)]) } lid.push([s * .0195, .009, .0006]);
    F(stroke(e, lid, .0019), C.eye);
    const b2 = faceOn(HT, s * .052, .848), br = []; for (let i = 0; i <= 6; i++) { const u = -1 + 2 * i / 6; br.push([u * .012 * s, .0025 * (1 - u * u), .0014 * (1 - .4 * Math.abs(u))]) } F(stroke(b2, br), C.brow);
  }
  { const m = faceOn(HT, 0, .735), sm = []; for (let i = 0; i <= 6; i++) { const u = -1 + 2 * i / 6; sm.push([u * .007, .0022 * u * u - .001, .001]) } F(stroke(m, sm, .0014), C.lip) }
  /* --- hair --- */
  const hairFor = id => (p, n, t, a) => {
    const ca = Math.cos(a), fade = Math.sin(Math.PI * Math.min(1, t * 1.05)) ** .8, side = Math.sin(a) > 0 ? 1 : 0; let c;
    if (ca < -.01) c = C.hair.clone().lerp(C.hairD, .55 + .35 * (-ca));
    else if (ca > .99) c = C.hair.clone().lerp(C.ridge, .7 * fade);
    else if (ca > .5) { const k = hash(id * 2 + side), st = .5 + .5 * Math.sin(t * (5 + 4 * k) + id * 1.7); c = C.hair.clone().lerp(C.hairL, (.1 + .3 * k * st) * fade) }
    else c = C.hair.clone().lerp(C.hairD, .18);
    if (ca > .3) { const th = Math.atan2(p.x, p.z), dab = sstep(.35, .8, Math.sin(th * 6.5 + 1.1)) * Math.exp(-(((p.y - .955) / .025) ** 2)); c.lerp(col('#d58d5c'), .5 * dab) }
    return c.lerp(C.hairD, sstep(.84, .72, p.y) * .25 * (ca > -.01 ? 1 : 0));
  };
  const H = { tex: 'hair', base: hairFor(0), lo: 1, hi: 1, y0: 0, y1: 1, vr: 0, hj: 0, nolight: true, crease: 2, layer: 's' };
  /* inner mass (the base hair block, a touch smaller, darker) with the face window */
  B.add(tube(HP.map(([y, s, f, b]) => ({ p: [0, y, 0], f: Math.max(f, y < .9 ? .126 : f) * .97, b: b * .97, s: s * .97 })), 16, { cap0: false, cap1: 0, R }),
    Object.assign({}, H, { crease: false, base: () => C.hair.clone().lerp(C.hairD, .45), keep: c => !(c.z > 0 && c.y < .875 && Math.abs(c.x) < .105) && !(c.y < .74 && c.z > -.02 && Math.abs(c.x) < .12) }));
  const locks = [
    /* signature fringe: one dominant swoop from the part on her right across the forehead past her left eye + a smaller lock on top */
    { a: [-.38, .995], b: [.95, .835], w: .08, wt: .22, h: .036, lift: .14, ease: 1.4, sb: .06, curl: .03, root: -.1 },
    { a: [-.3, 1.0], b: [.55, .9], w: .055, wt: .3, h: .03, lift: .2, ease: 1.4, sb: .04, curl: .02, root: -.1 },
    { a: [-.42, .99], b: [-.66, .8], w: .05, wt: .3, h: .03, lift: .08, root: -.12 },
    { a: [.62, .96], b: [.78, .83], w: .05, wt: .35, h: .03, lift: .06, root: -.12 },
    /* crown */
    { a: [.9, .998], b: [1.45, .86], w: .09, h: .034, lift: .03 }, { a: [2.1, .998], b: [2.45, .86], w: .09, h: .034, lift: .02 }, { a: [-1.6, .998], b: [-2.2, .86], w: .09, h: .034, lift: .02 },
  ];
  for (const s of [-1, 1]) {
    locks.push({ a: [s * .9, .93], b: [s * .98, .7], w: .05, h: .032, lift: .1, curl: .01, bend: s * .03 });   /* face frame */
    locks.push({ a: [s * 1.7, .95], b: [s * 1.95, .69], w: .1, wt: .4, h: .034, lift: .09, bend: s * .05 });  /* broad side plane */
    locks.push({ a: [s * 2.3, .96], b: [s * 2.45, .7], w: .09, wt: .4, h: .03, lift: .07, bend: s * -.06 });  /* back-side */
  }
  for (const [th, b1, w, bd] of [[Math.PI - .4, .7, .09, .07], [Math.PI + .4, .71, .09, -.07], [Math.PI, .72, .1, .03]]) locks.push({ a: [th, .985], b: [th + bd * .5, b1], w, wt: .35, h: .03, lift: .05, bend: bd });
  locks.forEach((L, i) => B.add(lock(L, R), Object.assign({}, H, { base: hairFor(i + 1) })));
  /* short tail at the nape with an ochre tie */
  { const z0 = -.15; B.add(tube([[.72, .01, .022, .026], [.69, .0, .025, .029], [.65, -.006, .022, .026], [.61, -.004, .015, .017], [.585, .002, .006, .007]].map(([y, dz, f, s]) => ({ p: [0, y, z0 + dz], f, b: f, s })), 8, { ref: new V(0, 0, -1), cap0: .004, cap1: .008, R }),
      Object.assign({}, H, { crease: false, base: (p, n, t) => C.hair.clone().lerp(C.hairD, .15 + .3 * t) }));
    B.add(tube([[.7, .002], [.688, .001]].map(([y, dz]) => ({ p: [0, y, z0 + dz], f: .027, s: .031 })), 10, { ref: new V(0, 0, -1), cap0: false, cap1: false, R }), { base: C.tie, y0: .68, y1: .7, lo: .85, hi: 1.05 }) }
  /* --- clothing (layered over the base) --- */
  const SHIRT = [[.664, .052, .036, .036], [.652, .094, .058, .058], [.628, .108, .07, .064], [.59, .103, .076, .07], [.52, .095, .074, .068], [.46, .092, .068, .066], [.43, .092, .066, .064]];
  B.add(tube(SHIRT.map(([y, s, f, b]) => ({ p: [0, y, 0], f, b, s })), 8, { rot: Math.PI / 8, cap0: false, cap1: false, R }),
    { tex: 'cloth', base: (p) => C.shirt.clone().multiplyScalar(1 - .16 * Math.exp(-(((Math.abs(p.x) - .02) / .007) ** 2)) * sstep(.03, .06, p.z) * sstep(.64, .58, p.y)), y0: .43, y1: .66, lo: .82, hi: 1.04, vr: 0, hj: 0, ao: [[.45, .02, .18]] });
  /* collar */
  for (const s of [-1, 1]) B.add([[vx(new V(s * .008, .668, .036)), vx(new V(s * .056, .654, .032)), vx(new V(s * .036, .626, .072)), new V(s * .02, .64, 0)], [vx(new V(s * .008, .668, .036)), vx(new V(s * .036, .626, .072)), vx(new V(s * .006, .63, .07)), new V(s * .01, .64, 0)]],
    { tex: 'cloth', base: C.shirt, y0: .62, y1: .67, lo: .95, hi: 1.06, vr: 0, hj: 0 });
  /* puff sleeves around the shoulder joint (outer edge ±.15) */
  for (const s of [-1, 1]) B.add(tube([[.082, .642, .026], [.1, .616, .037], [.122, .575, .037], [.137, .535, .028], [.141, .526, .02]].map(([x, y, r]) => ({ p: [s * x, y, .002], f: r * 1.05, s: r })), 10, { cap0: .006, cap1: false, R }),
    { tex: 'cloth', layer: 's', nolight: true, base: (p) => col('#cdb89a').lerp(col('#f6ebd6'), sstep(.53, .62, p.y)), lo: 1, hi: 1, y0: 0, y1: 1, vr: 0, hj: 0, ao: [[.532, .006, .2]] });
  /* sage vest, open V with laces */
  const VY = [.43, .47, .52, .58, .62, .64], gapOf = y => .05 + Math.max(0, y - .47) * 3.4;
  B.add(tube([[.43, .1, .074, .072], [.47, .1, .076, .074], [.52, .103, .082, .076], [.58, .111, .084, .078], [.62, .114, .078, .072], [.64, .104, .068, .066]].map(([y, s, f, b]) => ({ p: [0, y, 0], f, b, s })), 16, { cap0: false, cap1: false, open: i => gapOf(VY[i]), R }),
    { tex: 'cloth', base: (p) => { const ang = Math.abs(Math.atan2(p.x, p.z)), seam = Math.exp(-(((ang - gapOf(p.y)) / .22) ** 2)) + Math.exp(-(((Math.abs(ang - Math.PI / 2)) / .12) ** 2)) * .5; return C.vest.clone().lerp(C.vestL, sstep(.55, .63, p.y) * .3).multiplyScalar(1 - .18 * Math.min(1, seam)) },
      y0: .43, y1: .64, lo: .8, hi: 1.02, vr: .01, hj: .01, ao: [[.44, .02, .18]], keep: c => !(c.y > .61 && Math.abs(c.x) > .085) });
  for (let i = 0; i < 3; i++) { const y = .49 + i * .03, w = .012 + (y - .47) * .17, z = .078 + .002 * i; B.add(tube([[-w, y + .008, z], [w, y - .006, z]].map(p => ({ p, f: .0022, s: .0022 })), 4, { cap0: .001, cap1: .001, R }), { base: C.lace, flat: true }) }
  /* belt + buckle + pouches */
  B.add(tube([[.392, .094, .068, .066], [.4, .095, .069, .067], [.426, .093, .067, .065], [.434, .091, .066, .064]].map(([y, s, f, b]) => ({ p: [0, y, 0], f, b, s })), 18, { cap0: false, cap1: false, R }),
    { tex: 'leather', base: (p, n, t, a, cen) => C.belt.clone().lerp(C.cuff, (cen.y > .43 || cen.y < .396) ? .35 : 0), y0: .39, y1: .435, lo: .82, hi: 1.08, vr: .01 });
  { const ring = []; for (let i = 0; i <= 12; i++) { const a = i / 12 * Math.PI * 2; ring.push({ p: [Math.cos(a) * .017, .413 + Math.sin(a) * .015, .072], f: .004, s: .004 }) } B.add(tube(ring, 6, { ref: new V(0, 0, 1), cap0: false, cap1: false, R }), { base: C.buckle, y0: .4, y1: .43, lo: .8, hi: 1.12, vr: .01 });
    B.add(box(new V(0, .413, .072), [.0035, .013, .0035]), { base: C.buckle, y0: .4, y1: .43, lo: .85, hi: 1.1 }) }
  const pouch = (x, z, yaw, w = .022, h = .026, d = .014) => { const Xa = new V(Math.cos(yaw), 0, -Math.sin(yaw)), Za = new V(Math.sin(yaw), 0, Math.cos(yaw)), c = new V(x, .398, z);
    B.add(box(c, [w, h, d], Xa, new V(0, 1, 0), Za, .92), { tex: 'leather', base: C.pouch, y0: .37, y1: .425, lo: .78, hi: 1.05, vr: .01 });
    B.add(box(c.clone().add(new V(0, .015, 0)).addScaledVector(Za, .005), [w * 1.05, .012, d * .8], Xa, new V(0, 1, 0), Za, 1), { tex: 'leather', base: C.cuff, y0: .39, y1: .43, lo: .85, hi: 1.08, vr: .01 });
    B.add(box(c.clone().add(new V(0, .006, 0)).addScaledVector(Za, d + .002), [.0035, .0035, .002], Xa, new V(0, 1, 0), Za), { base: C.buckle, flat: true }) };
  pouch(-.06, .062, -.65); pouch(-.088, -.03, -1.9, .017, .021, .012);
  /* teal pleated skirt, 8 soft pleats, ochre hem · waist .42 → hem .22 */
  const SKP = [[.425, .094, .068, .066], [.405, .1, .074, .072], [.385, .106, .08, .078], [.33, .118, .094, .09], [.27, .13, .108, .104], [.236, .136, .114, .11], [.222, .138, .116, .112]];
  B.add(tube(SKP.map(([y, s, f, b]) => ({ p: [0, y, 0], f, b, s })), 40, { cap0: false, cap1: false, R, rad: (a, i) => 1 + (i < 2 ? 0 : .11 * Math.sin(8 * a) * ((i - 2) / 4) ** 1.2) + (i >= 4 ? .035 * Math.sin(3 * a + 1) : 0) }),
    { tex: 'cloth', base: (p, n, t, a, cen) => { if (cen.y < .238) return C.trim; const pl = Math.sin(8 * a), dep = sstep(.4, .3, p.y); return C.skirt.clone().lerp(C.skirtL, sstep(.38, .41, p.y) * .3).multiplyScalar(1 + (.08 * Math.max(0, pl) - .18 * Math.max(0, -pl)) * dep) },
      y0: .22, y1: .42, lo: .8, hi: 1.06, vr: 0, hj: 0, ao: [[.415, .014, .22]] });
  /* bracers (forearm) + boot shafts + cuffs */
  for (const s of [-1, 1]) {
    const P = (u) => new V(s * (.163 + (.208 - .163) * u), .468 + (.378 - .468) * u, .003 + .004 * u);
    B.add(tube([0, .05, .15, .8, .95, 1].map((u, i) => ({ p: P(u).toArray(), f: [.0165, .0185, .019, .018, .0175, .0165][i], s: [.0165, .0185, .019, .018, .0175, .0165][i] })), 8, { cap0: false, cap1: false, R }),
      { tex: 'leather', base: (p, n, t, a, cen) => C.bracer.clone().lerp(C.cuff, cen.y > .455 ? .7 : 0), y0: .38, y1: .47, lo: .82, hi: 1.08, vr: .01 });
    const x0 = s * .108, x1 = s * .115;
    B.add(tube([[0, .02, -.044], [.5, .06, -.039], [1, .1, -.029]].map(([u, y, z]) => ({ p: [x0 + (x1 - x0) * (1 - u), y, z], f: .02, s: .021 })), 8, { cap0: false, cap1: false, R }), { tex: 'leather', base: C.boot, y0: 0, y1: .1, lo: .78, hi: 1.02, vr: .01 });
    B.add(tube([[.095, -.03], [.106, -.028], [.112, -.027]].map(([y, z], i) => ({ p: [s * .108, y, z], f: [.022, .025, .023][i], s: [.023, .026, .024][i], sp: .08 })), 10, { cap0: false, cap1: false, R }), { tex: 'leather', base: C.cuff, y0: .09, y1: .115, lo: .85, hi: 1.08, vr: .01 });
    B.add(tube([[s * .115, .018, -.062, .016, .017], [s * .116, .02, -.04, .019, .02], [s * .118, .015, -.01, .014, .018], [s * .12, .009, .012, .007, .01]].map(([x, y, z, f, w]) => ({ p: [x, y, z], f, b: f, s: w })), 8, { ref: new V(0, 1, 0), cap0: .008, cap1: .006, R }),
      { tex: 'leather', base: C.boot, y0: 0, y1: .04, lo: .82, hi: 1.02, vr: .01 });
    B.add(box(new V(s * .117, .003, -.026), [.02, .003, .042]), { base: C.sole, flat: true });
  }
  /* satchel on her left hip, strap over her right shoulder */
  { const c = new V(.11, .35, .03), Xa = new V(.94, 0, -.34).normalize(), Za = new V(.34, 0, .94).normalize();
    B.add(box(c, [.04, .036, .017], Xa, new V(0, 1, 0), Za, .95), { tex: 'leather', base: C.satchel, y0: .31, y1: .39, lo: .78, hi: 1.05, vr: .01 });
    B.add(box(c.clone().addScaledVector(Za, .015).add(new V(0, .016, 0)), [.042, .02, .004], Xa, new V(0, 1, 0), Za), { tex: 'leather', base: C.cuff, y0: .33, y1: .39, lo: .85, hi: 1.08, vr: .01 });
    B.add(box(c.clone().addScaledVector(Za, .02).add(new V(0, .002, 0)), [.006, .006, .003], Xa, new V(0, 1, 0), Za), { base: C.buckle, y0: .34, y1: .36, lo: .9, hi: 1.1 });
    const sp = [[-.085, .64, -.05], [-.078, .655, .0], [-.06, .63, .066], [.0, .55, .09], [.06, .46, .09], [.1, .39, .07], [.115, .375, .045]];
    B.add(tube(sp.map(p => ({ p, f: .003, s: .008 })), 4, { ref: i => new V(0, .3, sp[i][2] >= 0 ? 1 : -1).normalize(), cap0: false, cap1: false, R }), { tex: 'leather', base: C.strap, y0: .38, y1: .65, lo: .85, hi: 1.05, vr: .01 });
    const bk = [[-.085, .64, -.05], [-.04, .58, -.085], [.04, .47, -.085], [.1, .4, -.06], [.115, .38, -.03]];
    B.add(tube(bk.map(p => ({ p, f: .003, s: .008 })), 4, { ref: new V(0, 0, -1), cap0: false, cap1: false, R }), { tex: 'leather', base: C.strap, y0: .38, y1: .65, lo: .85, hi: 1.05, vr: .01 }) }
  /* travel sword on the back: hilt over her right shoulder, tip behind her left hip */
  { const a = new V(.1, .26, -.1), b = new V(-.08, .63, -.088), d = b.clone().sub(a).normalize(), side = d.clone().cross(new V(0, 0, -1)).normalize(), Lh = b.distanceTo(a), P = t => a.clone().lerp(b, t), band = t => t < .06 || t > .95;
    B.add(tube([0, .04, .06, .07, .94, .95, 1].map(t => ({ p: P(t).toArray(), f: Math.min(.011, .006 + t * .1) + (band(t) ? .0015 : 0), s: Math.min(.02, .01 + t * .25) + (band(t) ? .002 : 0) })), 6, { ref: new V(0, 0, -1), cap0: .01, cap1: false, R }),
      { noShadow: 1, tex: 'leather', base: (p, n, t, aa, cen) => band(cen.clone().sub(a).dot(d) / Lh) ? C.brass : C.sheath, y0: .26, y1: .63, lo: .8, hi: 1.08, vr: .01 });
    const g0 = b.clone().addScaledVector(d, .004);
    B.add(tube([-.022, -.01, .01, .022].map(u => ({ p: g0.clone().addScaledVector(d, .004).addScaledVector(side, u).toArray(), f: Math.abs(u) > .015 ? .0045 : .006, s: Math.abs(u) > .015 ? .0045 : .006 })), 6, { ref: d.clone(), cap0: .004, cap1: .004, R }), { noShadow: 1, base: C.brass, y0: .62, y1: .67, lo: .85, hi: 1.12, vr: .01 });
    B.add(tube([.01, .022, .034, .045].map(u => ({ p: g0.clone().addScaledVector(d, u).toArray(), f: .007, s: .007, sp: .1 })), 8, { cap0: false, cap1: false, R }), { noShadow: 1, tex: 'cloth', base: (p, n, t) => (Math.floor(t * 6) % 2 ? C.grip : C.grip.clone().multiplyScalar(.72)), y0: .63, y1: .68, lo: .9, hi: 1.05, vr: .01 });
    const pm = g0.clone().addScaledVector(d, .048); B.add(tube([[0, .006], [.004, .008], [.009, .01], [.015, .008], [.019, .003]].map(([u, r]) => ({ p: pm.clone().addScaledVector(d, u).toArray(), f: r, s: r })), 10, { cap0: false, cap1: .003, R }), { noShadow: 1, base: C.brass, y0: .66, y1: .7, lo: .85, hi: 1.12, vr: .01 });
    for (const t of [.3, .7]) B.add(tube([-.007, .007].map(u => ({ p: P(t + u / Lh).toArray(), f: .013, s: .023 })), 8, { ref: new V(0, 0, -1), cap0: false, cap1: false, R }), { noShadow: 1, tex: 'leather', base: C.belt, y0: .3, y1: .6, lo: .85, hi: 1.05, vr: .01 }) }
  const G = B.group({ rim: .18 }); G.userData.name = ['คีลี นักเดินทาง', 'KEELEE adventurer']; return G;
}
