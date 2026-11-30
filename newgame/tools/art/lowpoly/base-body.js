/* KEALEE base body · neutral structure block-in matched to the style reference's proportions (art test only, NOT in the game)
   Units: total height 1.0 (hair top) · origin on the ground · facing +z · relaxed A-pose (arms ~20° out, legs straight and symmetric: ankle centres ±.115 = the average of the reference's two legs)
   One light-clay colour, flat-shaded planar facets, hair = a simple mid-brown block-in volume, eyes = two dots. No outfit, no texture, no outline.
   M = heights · MW = front half-widths [half, y0, y1] · MD = side depths (z, + = front) — all measured on the reference frames as fractions of total height. */
import * as THREE from '../../../lib/three.module.min.js';
import { tube, Painter } from './chibi-paint.js';
const V = THREE.Vector3, col = h => new THREE.Color(h);
export const M = { top: 1, eyes: .812, chin: .684, shoulder: .654, waist: .414, crotch: .248, knee: .13, sole: 0 };
export const MW = {   /* front view: half-width, band */
  hair: [.153, .7, 1], face: [.09, .74, .8], jaw: [.072, .69, .74], neck: [.037, .645, .69], shoulder: [.105, .59, .65], armUp: [.143, .5, .55], chest: [.088, .47, .6],
  waist: [.085, .39, .46], hip: [.125, .24, .32], elbow: [.162, .45, .5], hand: [.24, .3, .38], legIn: [.069, .15, .22], legOut: [.125, .15, .22],
  ankleIn: [.1, .02, .07], ankleOut: [.128, .02, .07], foot: [.136, 0, .03] };
export const MD = { headF: [.13, .72, .9], headB: [-.17, .74, .92], bun: [-.235, .82, .95], chestF: [.07, .5, .62], chestB: [-.067, .5, .62], toe: [.05, 0, .04] };
/* the block-in body itself (kept as the reusable base) */
export function baseBody(o = {}) {
  const B = new Painter(3), CLAY = col(o.tint || o.clay || '#e9d8c6'), HAIR = col(o.tint ? o.tint2 || o.tint : '#7a4a30'), DOT = col(o.tint ? '#123' : '#2a1d18');
  buildBase(B, part => ({ base: part === 'hair' || part === 'bun' ? HAIR : part === 'eye' ? DOT : CLAY }));
  const G = B.group({ rim: .12 }); G.userData.name = ['โครงร่างพื้นฐาน', 'base body']; return G;
}
/* adds the base parts to a Painter · paint(part) → extra B.add options (base colour/fn, tex, layer …) or null to skip the part
   parts: head eye hair bun neck torso arm hand thumb leg foot · returns { HT } (head triangles, for face decals) */
export function buildBase(B, paint) {
  const R = B.R, P = { head: 0 };
  const S = (T, c, ex = {}, part) => { const o = paint(part); if (!o) return; B.add(T, Object.assign({ base: c, nolight: true, lo: .93, hi: 1.03, y0: 0, y1: 1, vr: 0, hj: 0 }, ex, o)) };
  const CLAY = null, HAIR = null, DOT = null;
  /* --- head: planar face, cheek planes, short jaw to a small soft chin, deep skull · 8 sides, flat front plane --- */
  const HD = [[.684, .014, .1, .02], [.7, .045, .11, .05], [.725, .072, .118, .08], [.76, .09, .124, .1], [.81, .097, .128, .115], [.86, .1, .126, .12], [.91, .092, .114, .118], [.945, .07, .09, .1], [.965, .03, .04, .05]];
  const HT = tube(HD.map(([y, s, f, b]) => ({ p: [0, y, 0], f, b, s })), 8, { ref: new V(0, 0, 1), rot: Math.PI / 8, cap0: false, cap1: .002, R });
  P.HT = HT; S(HT, CLAY, { y0: .68, y1: .9, lo: .95, hi: 1.02 }, 'head');
  { const g = new THREE.BufferGeometry(), p = []; for (const [a, b, c] of HT) p.push(...a.p.toArray(), ...b.p.toArray(), ...c.p.toArray());
    g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); const hm = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ side: THREE.DoubleSide })), rc = new THREE.Raycaster();
    for (const s of [-1, 1]) { rc.set(new V(s * .05, M.eyes, .5), new V(0, 0, -1)); const h = rc.intersectObject(hm)[0]; if (!h) continue;
      const n = h.face.normal.clone(); if (n.z < 0) n.negate(); const c = h.point.clone().addScaledVector(n, .003);
      S(tube([-.006, .006].map(d => ({ p: c.clone().addScaledVector(n, d * .25).toArray(), f: .009, s: .007 })), 6, { ref: new V(0, 1, 0), cap0: .002, cap1: .002, R }), DOT, { lo: 1, hi: 1 }, 'eye') } }
  /* --- hair block-in: wider than the shoulders, side curtains to the jaw, fringe to the brows, bun at the back --- */
  const HAIRP = [[.69, .135, .06, .12], [.74, .147, .1, .16], [.8, .153, .125, .17], [.86, .155, .136, .172], [.92, .146, .13, .165], [.96, .12, .106, .14], [.985, .076, .066, .09], [1.0, .02, .02, .02]];
  S(tube(HAIRP.map(([y, s, f, b]) => ({ p: [0, y, 0], f, b, s })), 14, { cap0: false, cap1: 0, R }), HAIR,
    { y0: .7, y1: 1, lo: .88, hi: 1.05, keep: c => !(c.z > .0 && c.y < .87 && Math.abs(c.x) < .1) }, 'hair');
  S(tube([[-.03, .065], [-.005, .072], [.022, .066], [.048, .042], [.062, 0]].map(([d, r]) => ({ p: [0, .893, -.172 - d], f: r, s: r })), 10, { ref: new V(0, 1, 0), cap0: false, cap1: .004, R }), HAIR, { y0: .82, y1: .94, lo: .88, hi: 1.04 }, 'bun');
  /* --- neck --- */
  S(tube([[.63, .037], [.665, .035], [.7, .032]].map(([y, r]) => ({ p: [0, y, -.006], f: r * .9, s: r })), 8, { cap0: false, cap1: false, R }), CLAY, { y0: .63, y1: .7, lo: .86, hi: .96 }, 'neck');
  /* --- torso + pelvis (8 planar sides) · pelvis wide enough to carry the legs at ±0.097 --- */
  const TOR = [[.662, .045, .03, .03], [.65, .085, .05, .05], [.628, .1, .062, .056], [.59, .095, .068, .062], [.52, .088, .066, .06], [.46, .086, .06, .058], [.414, .085, .058, .056],
    [.36, .1, .062, .062], [.31, .122, .062, .065], [.272, .124, .058, .06], [.25, .085, .04, .04]];
  S(tube(TOR.map(([y, s, f, b]) => ({ p: [0, y, 0], f, b, s })), 8, { rot: Math.PI / 8, cap0: .006, cap1: false, R }), CLAY, { y0: .25, y1: .65, lo: .9, hi: 1.02 }, 'torso');
  /* --- arms (A-pose): shoulder → elbow ±0.17 → wrist → mitten hand, outer edge ±0.24 at y≈0.33 --- */
  for (const s of [-1, 1]) {
    S(tube([[s * .085, .628, 0, .024], [s * .103, .608, 0, .022], [s * .14, .525, .002, .0195], [s * .158, .48, .003, .017], [s * .163, .468, .004, .0165], [s * .2, .395, .016, .0145], [s * .208, .378, .021, .014]].map(([x, y, z, r]) => ({ p: [x, y, z], f: r, s: r })), 7, { cap0: .012, cap1: false, R }), CLAY, { y0: .37, y1: .63, lo: .9, hi: 1.02 }, 'arm');
    S(tube([[s * .208, .381, .021, .015, .012], [s * .215, .362, .023, .02, .0155], [s * .222, .343, .025, .02, .0155], [s * .226, .33, .026, .013, .011]].map(([x, y, z, f, w]) => ({ p: [x, y, z], f, s: w })), 7, { ref: new V(-s * .26, 0, .97), cap0: false, cap1: .008, R }), CLAY, { y0: .32, y1: .38, lo: .92, hi: 1.0 }, 'hand');
    S(tube([[s * .203, .364, .033, .007], [s * .201, .35, .039, .006]].map(([x, y, z, r]) => ({ p: [x, y, z], f: r, s: r })), 6, { cap0: false, cap1: .004, R }), CLAY, { y0: .34, y1: .37, lo: .92, hi: 1.0 }, 'thumb');
  }
  /* --- legs: thin sticks, far apart (centres ±0.097), slanting slightly back · small pointed feet, outer edge ±0.136 --- */
  for (const s of [-1, 1]) {
    S(tube([[s * .094, .3, .0, .03], [s * .096, .25, -.004, .028], [s * .099, .2, -.012, .025], [s * .103, .14, -.02, .021], [s * .108, .09, -.03, .017], [s * .113, .045, -.04, .0135], [s * .115, .03, -.043, .013]].map(([x, y, z, r]) => ({ p: [x, y, z], f: r, s: r })), 7, { cap0: false, cap1: false, R }),
      CLAY, { y0: 0, y1: .3, lo: .86, hi: 1.0 }, 'leg');
    S(tube([[s * .115, .016, -.06, .014, .015], [s * .116, .017, -.04, .016, .018], [s * .118, .013, -.012, .012, .016], [s * .12, .008, .008, .006, .009]].map(([x, y, z, f, w]) => ({ p: [x, y, z], f, b: f, s: w })), 7, { ref: new V(0, 1, 0), cap0: .008, cap1: .006, R }),
      CLAY, { y0: 0, y1: .04, lo: .86, hi: .98 }, 'foot');
  }
  return { HT: P.HT };
}
