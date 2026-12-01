/* KEELEE · our original adventurer, dressed on the approved base body (base-body.js buildBase) · art test only (NOT in the game)
   Style only from the reference: big planar faceted locks, soft painted top-lit gradients, no outlines, layered clothing, clean surfaces.
   Our own design: chestnut hair (diagonal swoop from her right part, short tail with an ochre tie), cream puff-sleeve shirt, sage laced vest,
   leather belt + brass buckle + pouches, teal pleated skirt with an ochre hem, bracers + gloves, dark stockings, brown boots, satchel, travel sword.
   Units: height 1.0 · origin on the ground · facing +z. */
import * as THREE from '../../../lib/three.module.min.js';
import { tube, box, Painter } from './chibi-paint.js';
import { buildBase, M } from './base-body.js';
import { rimMaterial } from '../wolf/free/lowpoly.js';
const V = THREE.Vector3, col = h => new THREE.Color(h), sstep = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t) };
const vx = (p, t = 0, a = 0) => ({ p, t, a });

/* ---------- hair shell = the base's hair block (profile y → side / front / back) ---------- */
const HP = [[.684, .124, .06, .11], [.7, .136, .075, .13], [.74, .147, .1, .16], [.8, .153, .125, .17], [.86, .155, .136, .172], [.92, .146, .13, .165], [.96, .12, .106, .14], [.985, .076, .066, .09], [1.0, .02, .02, .02]];
function prof(y) { y = Math.min(1, Math.max(.6, y)); if (y <= HP[0][0]) return HP[0].slice(1); for (let i = 0; i < HP.length - 1; i++) if (y <= HP[i + 1][0]) { const t = (y - HP[i][0]) / (HP[i + 1][0] - HP[i][0]); return [1, 2, 3].map(k => HP[i][k] + (HP[i + 1][k] - HP[i][k]) * t) } return HP[HP.length - 1].slice(1) }
/* point on the shell at yaw th (0 = front, + = her left = +x) and height y · front radius for the face side is the forehead depth (.13) */
function shell(th, y, sc = 1) { const [s, f, b] = prof(y), c = Math.cos(th), fz = Math.max(f, y < .9 ? .128 : f); const r = c >= 0 ? fz : b * .9; return new V(Math.sin(th) * s * sc, y, c * r * sc) }
const outw = (th, y) => { const p = shell(th, y), q = new V(p.x, (y - .83) * .9, p.z); return q.normalize() };
const DIAMOND = a => 1 / (Math.abs(Math.cos(a)) + Math.abs(Math.sin(a)));
/* one big planar lock: from (th, y) a → b · w half-width at the root · wt tip ratio · h thickness · lift · bend sideways · sb S-bend · curl tip out */
function lock(L, R) {
  const N = L.n || 11, secs = [], refs = [];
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
  rc.set(new V(x, y, .5), new V(0, 0, -1)); const h = rc.intersectObject(m)[0]; const n = h.face.normal.clone(); if (n.z < 0) n.negate(); return { p: h.point, n, m };
}
/* a point x,y on the tangent plane at 'at', snapped back onto the curved head surface (so decals wrap the face and foreshorten correctly) */
const _rc = new THREE.Raycaster();
function onSurf(at, x, y, off) {
  const n = at.n, X = new V(0, 1, 0).cross(n).normalize(), Y = n.clone().cross(X), q = at.p.clone().addScaledVector(X, x).addScaledVector(Y, y);
  if (at.m) { _rc.set(q.clone().addScaledVector(n, .03), n.clone().negate()); const h = _rc.intersectObject(at.m)[0];
    if (h) { const hn = h.face.normal.clone(); if (hn.dot(n) < 0) hn.negate(); return vx(h.point.clone().addScaledVector(hn, off)) } }
  return vx(q.addScaledVector(n, off));
}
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
  /* style: 'paint' (default · smooth painted gradients + brush textures) | 'lp' (Night Howl: hard flat facets, one region colour per facet ±7%, moon-side fresnel rim) */
  const LP = o.style === 'lp'; if (LP && !o.eyes) o = Object.assign({}, o, { eyes: 'A' });
  const B = new Painter(11), R = B.R;
  if (LP) { const add0 = B.add.bind(B); B.add = (T, op) => add0(T, op.flat ? Object.assign({}, op, { layer: 'f' }) : Object.assign({}, op, { facet: true, tex: '', layer: op.layer === 'f' ? 'f' : 'b', crease: false, vr: .07, hj: 0 })) }
  const SK = { nolight: true, vr: 0, hj: 0 };
  /* --- base body: head skin (planar), neck, torso under the clothes, arms, gloved hands, stockinged legs, booted feet --- */
  buildBase(B, part => ({
    head0: { tex: 'skin', base: (p) => { const c = C.skinB.clone().lerp(C.skinT, sstep(.69, .82, p.y)), ch = Math.exp(-(((Math.abs(p.x) - .064) / .03) ** 2) - (((p.y - .78) / .02) ** 2)) * sstep(.05, .1, p.z); return c.lerp(C.blush, ch * .4) }, ...SK, layer: 's', crease: true, ao: [[.86, .02, .12]] },
    neck: { tex: 'skin', base: C.skin, ...SK, lo: .8, hi: .95 }, torso: { base: C.shirt, ...SK }, arm: { tex: 'skin', base: C.skin, ...SK, lo: .9, hi: 1 },
    hand: { tex: 'leather', base: C.glove, ...SK, lo: .9, hi: 1.05 },
    leg: { tex: 'cloth', base: (p) => C.stock.clone().lerp(col('#7d6f80'), .3 * Math.exp(-(((p.y - .135) / .015) ** 2)) * sstep(-.03, 0, p.z)), ...SK, lo: .78, hi: 1.02 },
    foot: { tex: 'leather', base: C.boot, ...SK, lo: .8, hi: 1 },
  })[part] || null);
  /* --- our head: same chin (.684) and skull top as the base; wider soft-shield face (cheeks ±.11), rounded jaw to a gentle point, 18 smooth sides --- */
  const KH = [[.684, .016, .09, .02], [.69, .03, .099, .035], [.7, .046, .108, .052], [.715, .064, .116, .07], [.735, .084, .124, .09], [.76, .1, .129, .104], [.79, .109, .131, .114], [.82, .111, .13, .119], [.855, .108, .126, .121],
    [.895, .098, .115, .119], [.935, .078, .093, .104], [.96, .044, .055, .066], [.968, .01, .012, .015]];
  const NH = LP ? 10 : 18, HT = tube(KH.map(([y, sd, f, b]) => ({ p: [0, y, 0], f, b, s: sd })).filter((_, i) => !LP || i % 2 === 0 || i === KH.length - 1), NH, { ref: new V(0, 0, 1), rot: Math.PI / NH, cap0: false, cap1: .001, R });
  B.add(HT, { tex: 'skin', layer: 's', nolight: true, vr: 0, hj: 0, lo: 1, hi: 1, y0: 0, y1: 1, ao: [[.85, .018, .15]], base: (p) => { const c = C.skinB.clone().lerp(C.skinT, sstep(.69, .82, p.y)), ch = Math.exp(-(((Math.abs(p.x) - .066) / .028) ** 2) - (((p.y - .768) / .018) ** 2)) * sstep(.06, .1, p.z); return c.lerp(C.blush, ch * .42).multiplyScalar(1 - .1 * sstep(.07, .088, Math.abs(p.x)) * sstep(.86, .82, p.y) * sstep(.69, .73, p.y)) } });
  /* --- face: big low eyes (y .80, centres ±.045), brown iris + catchlight, lid stroke, gentle brows, small mouth with a lower-lip shade, nose dot --- */
  const F = (T, c) => B.add(T, { base: c, flat: true, layer: 'f' });
  for (const s of [-1, 1]) {
    const e = faceOn(HT, s * .045, .8), EY = o.eyes || 'D';
    if (EY === 'D') {   /* round anime disc (round-3 look) */
      F(decal(e, almond(.0172, .019, .018, 16), .0012), C.eye);
      F(decal(e, almond(.0108, .0114, .0114, 12).map(([x, y]) => [x, y - .0024]), .002), C.iris);
      F(decal(e, almond(.0036, .0036, .0036, 8).map(([x, y]) => [x - .0036 * s, y + .0024]), .0028), col('#fff8ee'));
      const lid = []; for (let i = 0; i <= 8; i++) { const a = Math.PI * (.95 - .9 * i / 8); lid.push([s * Math.cos(a) * .0185, Math.sin(a) * .0202, .0015 + .0007 * Math.sin(Math.PI * i / 8)]) } lid.push([s * .0232, .0108, .0007]);
      F(stroke(e, lid, .0019), C.eye);
    } else if (EY === 'A') {   /* small simple dark almond (reference style): no ring, no lashes, tiny catchlight, soft upper-lid line */
      F(decal(e, almond(.0104, .0108, .0086, 16).map(([x, y]) => [x, y - .001]), .0012), col('#2b1912'));
      F(decal(e, almond(.0022, .0022, .0022, 8).map(([x, y]) => [x - .003 * s, y + .003]), .002), col('#fff6ea'));
      const lid = []; for (let i = 0; i <= 6; i++) { const u = -1 + 2 * i / 6; lid.push([u * .0112, .0104 * Math.sqrt(1 - u * u * .8) + .0002, .0009 * (1 - .6 * Math.abs(u))]) } F(stroke(e, lid, .0017), col('#6e3f2e'));
    } else {   /* B: medium oval, dark-brown iris with a soft darker upper edge, one catchlight, one small outer lash tick · C: narrower, curved on top (calm smile) */
      const c = EY === 'C', w = c ? .0115 : .0129, hU = c ? .0128 : .0142, hD = c ? .0062 : .0128;
      F(decal(e, almond(w, hU, hD, 18), .0012), col('#5b3222'));
      F(decal(e, almond(w * .98, hU * .99, -hU * .25, 14).map(([x, y]) => [x, y + .0004]), .0018), col('#2a1812'));   /* darker upper half */
      F(decal(e, almond(.0026, .0026, .0026, 8).map(([x, y]) => [x - .0035 * s, y + hU * .4]), .0024), col('#fff6ea'));
      const lid = []; for (let i = 0; i <= 8; i++) { const u = -1 + 2 * i / 8; lid.push([u * w * 1.05, hU * Math.sqrt(Math.max(0, 1 - u * u)) * 1.02 + .0008, .0011 * (1 - .5 * Math.abs(u)) + .0003]) } F(stroke(e, lid, .0022), col('#2a1812'));
      F(stroke(e, [[s * w * 1.0, hU * .35, .0009], [s * (w + .0042), hU * .75, .0004]], .0022), col('#2a1812'));   /* one outer lash tick */
    }
    const b2 = faceOn(HT, s * .047, o.eyes ? .829 : .841), br = []; for (let i = 0; i <= 6; i++) { const u = -1 + 2 * i / 6; br.push([u * .012 * s, .003 * (1 - u * u), (o.eyes ? .0011 : .0014) * (1 - .5 * Math.abs(u))]) } F(stroke(b2, br, o.eyes ? .0028 : .0018), o.eyes ? col('#6a3a26') : C.brow);
  }
  { const m = faceOn(HT, 0, .731), sm = []; for (let i = 0; i <= 6; i++) { const u = -1 + 2 * i / 6; sm.push([u * .0085, .0024 * u * u - .001, .0011]) } F(stroke(m, sm, .0014), C.lip);
    F(decal(m, almond(.005, .0001, .0022, 10).map(([x, y]) => [x, y - .0035]), .0012), C.skinB.clone().lerp(C.blush, .6));
    const n2 = faceOn(HT, 0, .763); F(decal(n2, almond(.0022, .0016, .0016, 8), .0012), C.skinB.clone().multiplyScalar(.9)) }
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
  B.add(tube(HP.map(([y, s, f, b]) => ({ p: [0, y, 0], f: Math.max(f, y < .9 ? .126 : f) * .97, b: b * .97 * .9, s: s * .97 })), 16, { cap0: false, cap1: 0, R }),
    Object.assign({}, H, { crease: false, base: () => C.hair.clone().lerp(C.hairD, .45), keep: c => !(c.z > 0 && c.y < .862 + .03 * (Math.abs(c.x) / .11) ** 2 && Math.abs(c.x) < .112) && !(c.y < .76 && c.z > -.02 && Math.abs(c.x) < .125) }));
  const locks = [
    /* fringe: one dominant diagonal swoop from her right part across the forehead edge to past her left eye + a smaller one on top */
    { a: [-.4, .995], b: [.95, .832], w: .085, wt: .2, h: .036, lift: .12, ease: 1.35, sb: .05, curl: .03, root: -.1 },
    { a: [-.3, 1.0], b: [.55, .895], w: .055, wt: .3, h: .03, lift: .17, ease: 1.4, sb: .04, curl: .02, root: -.1 },
    /* short pointed locks on her right side, dipping below the hairline */
    { a: [-.35, .925], b: [-.42, .832], w: .045, wt: .15, h: .028, lift: .03, root: -.13, bend: -.03 },
    { a: [-.62, .925], b: [-.72, .815], w: .045, wt: .15, h: .028, lift: .03, root: -.13, bend: .03 },
    { a: [.7, .92], b: [.82, .82], w: .045, wt: .2, h: .028, lift: .03, root: -.13 },
    { a: [-.14, .925], b: [-.16, .846], w: .05, wt: .15, h: .028, lift: .03, root: -.13, bend: .03 }, { a: [.14, .92], b: [.2, .84], w: .05, wt: .15, h: .028, lift: .03, root: -.13, bend: -.03 },
    /* crown fan: 3 broad planes radiating from the part over the back, tips alternating */
    { a: [-.2, 1.0], b: [1.35, .84], w: .1, wt: .4, h: .034, lift: .025, root: -.1, bend: .08 }, { a: [-.25, 1.0], b: [-1.5, .84], w: .1, wt: .4, h: .034, lift: .025, root: -.1, bend: -.08 },
  ];
  for (const s of [-1, 1]) {
    locks.push({ a: [s * .9, .93], b: [s * .97, .69], w: .065, wt: .3, h: .032, lift: .05, curl: .012, bend: s * -.085, ease: .9 });                   /* face frame, flicks forward */
    locks.push({ a: [s * 1.65, .96], b: [s * 2.0, .688], w: .11, wt: .4, h: .032, lift: .05, curl: -.012, bend: s * -.07 });                  /* broad side plane, flicks back */
  }
  /* back, 3 layers · top: 3 big planes fanning back from the crown (centre, ±35°) */
  /* top: 3 large smooth planes over the upper back (centre w .2, sides at ±35° overlapping it), thick enough not to fold */
  for (const [th, w, y1] of [[Math.PI, .1, .855], [Math.PI - .61, .085, .86], [Math.PI + .61, .085, .86]]) locks.push({ a: [th, .993], b: [th, y1], w, wt: .75, h: .038, lift: .03, root: -.06 });
  /* middle: 4 overlapping locks (full widths .12/.18/.15/.10), lengths varied, tips alternating, a cast-shadow band where the layer above overlaps */
  for (const [th, w, y0, y1, bd] of [[Math.PI - .78, .06, .9, .69, -.06], [Math.PI - .26, .09, .88, .695, .07], [Math.PI + .26, .075, .885, .7, -.07], [Math.PI + .78, .05, .9, .69, .06]])
    locks.push({ a: [th, y0], b: [th + bd * .5, y1], w, wt: .4, h: .03, lift: Math.abs(th - Math.PI) > .5 ? .02 : .04, root: -.1, bend: bd, shade: 1 });
  /* under: 2 short dark nape locks around the tail */
  for (const d of [-.32, .32]) locks.push({ a: [Math.PI + d, .755], b: [Math.PI + d * 1.15, .7], w: .045, wt: .3, h: .022, lift: 0, root: -.1, bend: -d * .1, dark: 1 });
  const SKIP = (globalThis.__skip || '').split(',');
  locks.forEach((L, i) => !SKIP.includes(String(i)) && B.add(lock(LP ? Object.assign({ n: 6 }, L) : L, R), Object.assign({}, H, { base: L.dark ? (p, n, t, a) => hairFor(i + 1)(p, n, t, a).lerp(C.hairD, .45) : L.shade ? (p, n, t, a) => hairFor(i + 1)(p, n, t, a).lerp(C.hairD, .35 * sstep(.6, .97, Math.abs(Math.sin(a))) * sstep(0, .15, t)) : hairFor(i + 1) })));
  /* short tail at the nape with an ochre tie */
  { const z0 = -.168; B.add(tube([[.72, .01, .02, .024], [.695, .0, .022, .026], [.66, -.008, .019, .022], [.63, -.006, .012, .014], [.612, .0, .005, .006]].map(([y, dz, f, s]) => ({ p: [0, y, z0 + dz], f, b: f, s })), 8, { ref: new V(0, 0, -1), cap0: .004, cap1: .008, R }),
      Object.assign({}, H, { crease: false, base: (p, n, t) => C.hair.clone().lerp(C.hairD, .15 + .3 * t) }));
    B.add(tube([[.703, .0], [.692, -.001]].map(([y, dz]) => ({ p: [0, y, z0 + dz], f: .024, s: .028 })), 10, { ref: new V(0, 0, -1), cap0: false, cap1: false, R }), { base: C.tie, y0: .68, y1: .7, lo: .85, hi: 1.05 }) }
  /* --- clothing (layered over the base) --- */
  const SHIRT = [[.672, .046, .036, .036], [.66, .09, .056, .056], [.636, .106, .068, .062], [.59, .101, .076, .07], [.52, .088, .07, .065], [.46, .085, .064, .062], [.43, .087, .064, .062]];
  B.add(tube(SHIRT.map(([y, s, f, b]) => ({ p: [0, y, 0], f, b, s })), 8, { rot: Math.PI / 8, cap0: false, cap1: false, R }),
    { tex: 'cloth', base: (p) => C.shirt.clone().multiplyScalar(1 - .16 * Math.exp(-(((Math.abs(p.x) - .02) / .007) ** 2)) * sstep(.03, .06, p.z) * sstep(.64, .58, p.y)), y0: .43, y1: .66, lo: .82, hi: 1.04, vr: 0, hj: 0, ao: [[.45, .02, .18]] });
  /* collar: a raised smooth ring with 6 soft folds, hiding most of the neck */
  B.add(tube([[.652, .052, .062, .05], [.666, .05, .056, .048], [.678, .045, .051, .044]].map(([y, sd, f, b]) => ({ p: [0, y, -.004], f, b, s: sd })), 36, { cap0: false, cap1: false, R, rad: (a, i) => 1 + .05 * Math.max(0, Math.cos(6 * a)) * (i / 2) }),
    { tex: 'cloth', layer: 's', nolight: true, base: (p, n, t, a) => C.shirt.clone().multiplyScalar(.86 + .14 * Math.max(0, Math.cos(6 * a))), lo: 1, hi: 1, y0: 0, y1: 1, vr: 0, hj: 0, ao: [[.655, .006, .18]] });
  for (const s of [-1, 1]) { const pts = [[s * .012, .676, .05], [s * .03, .668, .06], [s * .04, .652, .07], [s * .034, .638, .078]];
    B.add(tube(pts.map(([x, y, z], i) => ({ p: [x, y, z], f: .0035, b: .0035, s: [.014, .02, .018, .007][i] })), 6, { ref: new V(0, .5, 1).normalize(), cap0: .004, cap1: .006, R }),
      { tex: 'cloth', layer: 's', nolight: true, base: (p, n, t, a) => Math.cos(a) < 0 ? col('#cdb89a') : C.shirt.clone().lerp(col('#fff6e6'), .3 * (1 - t)), lo: 1, hi: 1, y0: 0, y1: 1, vr: 0, hj: 0 }) }
  /* puff sleeves around the shoulder joint (outer edge ±.15) */
  for (const s of [-1, 1]) B.add(tube([[.082, .642, .026], [.1, .616, .037], [.122, .575, .037], [.137, .535, .028], [.141, .526, .02]].map(([x, y, r]) => ({ p: [s * x, y, .002], f: r * 1.05, s: r })), 10, { cap0: .006, cap1: false, R }),
    { tex: 'cloth', layer: 's', nolight: true, base: (p) => col('#cdb89a').lerp(col('#f6ebd6'), sstep(.53, .62, p.y)), lo: 1, hi: 1, y0: 0, y1: 1, vr: 0, hj: 0, ao: [[.532, .006, .2]] });
  /* sage vest, open V with laces */
  const VY = [.43, .47, .52, .58, .62, .644], gapOf = y => .05 + Math.max(0, y - .47) * 3.4 + .06 * Math.sin(Math.PI * sstep(.45, .64, y));
  B.add(tube([[.43, .1, .076, .074], [.47, .09, .07, .068], [.52, .092, .076, .071], [.58, .109, .084, .078], [.62, .114, .08, .074], [.644, .106, .07, .068]].map(([y, s, f, b]) => ({ p: [0, y, 0], f, b, s })), 16, { cap0: false, cap1: false, open: i => gapOf(VY[i]), R }),
    { tex: 'cloth', base: (p) => { const ang = Math.abs(Math.atan2(p.x, p.z)), seam = Math.exp(-(((ang - gapOf(p.y)) / .22) ** 2)) + Math.exp(-(((Math.abs(ang - Math.PI / 2)) / .12) ** 2)) * .5; return C.vest.clone().lerp(C.vestL, sstep(.55, .63, p.y) * .3).multiplyScalar((1 - .18 * Math.min(1, seam)) * (1 - .15 * sstep(.72, .93, Math.abs(Math.sin(ang))))) },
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
  const SKP = [[.425, .094, .068, .066], [.405, .104, .076, .074], [.385, .112, .084, .08], [.345, .121, .095, .091], [.3, .13, .106, .102], [.278, .135, .111, .107], [.268, .137, .113, .109]];
  B.add(tube(SKP.map(([y, s, f, b]) => ({ p: [0, y, 0], f, b, s })), 40, { cap0: false, cap1: false, R, rad: (a, i) => 1 + (i < 2 ? 0 : .11 * Math.sin(8 * a) * ((i - 2) / 4) ** 1.2) + (i >= 4 ? .035 * Math.sin(3 * a + 1) : 0) }),
    { tex: 'cloth', base: (p, n, t, a, cen) => { if (cen.y < .282) return C.trim; const pl = Math.sin(8 * a), dep = sstep(.4, .3, p.y); return C.skirt.clone().lerp(C.skirtL, sstep(.38, .41, p.y) * .3).multiplyScalar(1 + (.08 * Math.max(0, pl) - .18 * Math.max(0, -pl)) * dep) },
      y0: .27, y1: .42, lo: .8, hi: 1.06, vr: 0, hj: 0, ao: [[.415, .014, .22]] });
  /* bracers (forearm) + boot shafts + cuffs */
  for (const s of [-1, 1]) {
    const P = (u) => new V(s * (.163 + (.208 - .163) * u), .468 + (.378 - .468) * u, .003 + .018 * u);
    B.add(tube([.28, .3, .34, .38, .85, .95, 1].map((u, i) => ({ p: P(u).toArray(), f: [.017, .019, .019, .0172, .0168, .0163, .0158][i], s: [.017, .019, .019, .0172, .0168, .0163, .0158][i] })), 8, { cap0: false, cap1: false, R }),
      { tex: 'leather', base: (p, n, t, a, cen) => cen.y > P(.36).y ? C.cuff.clone().lerp(col('#c99a6a'), .35) : C.bracer, y0: .38, y1: .47, lo: .82, hi: 1.08, vr: .01 });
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
  const G = LP ? lpGroup(B) : B.group({ rim: .18 }); G.userData.name = ['คีลี นักเดินทาง', 'KEELEE adventurer']; return G;
}
/* Night Howl rendering: every layer merged into one flat-shaded mesh with the wolf's moon-side fresnel rim (decals on a polygon-offset layer) */
function lpGroup(B) {
  const G = new THREE.Group(), mats = []; let tris = 0;
  const mk = (keys, matOpt) => { const p = [], c = []; for (const k of keys) { p.push(...B.L[k].p); c.push(...B.L[k].c) } if (!p.length) return;
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(c, 3)); g.computeVertexNormals();
    const m = rimMaterial(matOpt); m.side = THREE.DoubleSide; const mesh = new THREE.Mesh(g, m); mesh.castShadow = !matOpt.mat; mesh.receiveShadow = true; G.add(mesh); mats.push(m); tris += p.length / 9 };
  const keys = Object.keys(B.L);
  mk(keys.filter(k => !k.startsWith('f|')), { amt: 1.15, pow: 2.0 });
  mk(keys.filter(k => k.startsWith('f|')), { amt: .3, pow: 2.0, mat: { polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 } });
  G.userData.mats = mats; G.userData.tris = tris; return G;
}
