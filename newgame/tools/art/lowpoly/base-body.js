/* KEALEE base body · neutral structure block-in matched to the style reference's proportions (art test only, NOT in the game)
   Units: total height 1.0 (hair top) · origin on the ground · facing +z · relaxed A-pose (arms ~24° out, legs straight, slightly apart)
   One light-clay colour, flat-shaded planar facets, hair = a simple mid-brown block-in volume, eyes = two dots. No outfit, no texture, no outline.
   M = measured reference ratios (front frame, fraction of total height) — the guides on base-body.png use these. */
import * as THREE from '../../../lib/three.module.min.js';
import { tube, box, Painter } from './chibi-paint.js';
const V = THREE.Vector3, col = h => new THREE.Color(h);
export const M = { top: 1, eyes: .812, chin: .677, shoulder: .654, waist: .414, crotch: .248, knee: .13, sole: 0,
  headW: .308, faceW: .18, shoulderW: .263, eyeGap: .1, fingertip: .31, thighW: .045, ankleW: .027 };
export function baseBody(o = {}) {
  const B = new Painter(3), R = B.R, CLAY = col(o.clay || '#e9d8c6'), HAIR = col('#7a4a30'), DOT = col('#2a1d18');
  const S = (T, c = CLAY, ex = {}) => B.add(T, Object.assign({ base: c, nolight: true, lo: .93, hi: 1.03, y0: 0, y1: 1, vr: 0, hj: 0 }, ex));
  /* --- head: planar face, flat cheeks, jaw tapering to a small soft point, deep skull · 8 sides, flat front plane --- */
  const HD = [[.677, .006, .006, .006, .05], [.688, .042, .034, .022, .046], [.71, .078, .064, .05, .036], [.745, .099, .084, .08, .022], [.795, .106, .09, .1, .01],
    [.845, .107, .09, .114, .0], [.895, .102, .084, .118, -.006], [.935, .088, .068, .106, -.01], [.962, .058, .044, .07, -.012], [.975, .02, .016, .024, -.012]];
  const HT = tube(HD.map(([y, s, f, b, cz]) => ({ p: [0, y, cz], f, b, s })), 8, { ref: new V(0, 0, 1), rot: Math.PI / 8, cap0: false, cap1: .002, R });
  S(HT, CLAY, { y0: .68, y1: .9, lo: .95, hi: 1.02 });
  /* eye dots (placement only) via a raycast onto the head */
  { const g = new THREE.BufferGeometry(), p = []; for (const [a, b, c] of HT) p.push(...a.p.toArray(), ...b.p.toArray(), ...c.p.toArray());
    g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); const hm = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ side: THREE.DoubleSide })), rc = new THREE.Raycaster();
    for (const s of [-1, 1]) { rc.set(new V(s * M.eyeGap / 2, M.eyes, .5), new V(0, 0, -1)); const h = rc.intersectObject(hm)[0]; if (!h) continue;
      const n = h.face.normal.clone(); if (n.z < 0) n.negate(); const c = h.point.clone().addScaledVector(n, .003);
      S(tube([-.006, .006].map(d => ({ p: c.clone().addScaledVector(n, d * .25).toArray(), f: .009, s: .007 })), 6, { ref: new V(0, 1, 0), cap0: .002, cap1: .002, R }), DOT, { lo: 1, hi: 1 }) } }
  /* --- hair block-in: a rounded mass wider than the face, side curtains to the jaw, a bun at the back --- */
  const HAIRP = [[.7, .135, .02, .15], [.75, .15, .05, .165], [.8, .158, .08, .172], [.86, .162, .1, .175], [.92, .152, .1, .165], [.96, .125, .085, .135], [.985, .08, .055, .09], [1.0, .025, .02, .03]];
  S(tube(HAIRP.map(([y, s, f, b]) => ({ p: [0, y, -.012], f: f + .03, b, s })), 12, { cap0: false, cap1: .0, R }), HAIR,
    { y0: .7, y1: 1, lo: .88, hi: 1.05, keep: (c) => !(c.z > -.0 && c.y < .925 && Math.abs(c.x) < .118) && !(c.z > .06 && c.y < .95 && Math.abs(c.x) < .07) });
  S(tube([[-.04, .03], [-.01, .06], [.03, .065], [.065, .045], [.085, .0]].map(([d, r]) => ({ p: [0, .905, -.17 - d].map((v, i) => i === 2 ? v : v), f: r, s: r })), 10, { ref: new V(0, 1, 0), cap0: false, cap1: .004, R }), HAIR, { y0: .84, y1: .97, lo: .88, hi: 1.04 });
  /* --- neck --- */
  S(tube([[.63, .028], [.665, .026], [.7, .024]].map(([y, r]) => ({ p: [0, y, -.008], f: r, s: r * 1.1 })), 8, { cap0: false, cap1: false, R }), CLAY, { y0: .63, y1: .7, lo: .86, hi: .96 });
  /* --- torso + pelvis (planar, 8 sides) --- */
  const TOR = [[.656, .055, .036, .036], [.646, .1, .05, .048], [.628, .118, .062, .056], [.595, .112, .068, .06], [.54, .098, .064, .058], [.47, .086, .058, .055], [.414, .084, .056, .054],
    [.36, .092, .06, .062], [.31, .1, .062, .066], [.275, .094, .058, .062], [.252, .055, .04, .042]];
  S(tube(TOR.map(([y, s, f, b]) => ({ p: [0, y, -.006], f, b, s })), 8, { rot: Math.PI / 8, cap0: .004, cap1: false, R }), CLAY, { y0: .25, y1: .65, lo: .9, hi: 1.02 });
  /* --- arms (relaxed A-pose ~24°): shoulder → elbow → wrist, mitten hand reaching ~0.31 --- */
  for (const s of [-1, 1]) {
    S(tube([[s * .1, .632, -.004, .03], [s * .122, .615, -.002, .029], [s * .165, .5, .002, .025], [s * .172, .48, .003, .023], [s * .21, .385, .008, .019], [s * .218, .365, .009, .0165]].map(([x, y, z, r]) => ({ p: [x, y, z], f: r, s: r })), 7, { cap0: .012, cap1: false, R }), CLAY, { y0: .36, y1: .63, lo: .9, hi: 1.02 });
    S(tube([[s * .218, .368, .009, .016, .013], [s * .224, .35, .011, .023, .016], [s * .229, .33, .013, .024, .016], [s * .232, .318, .014, .016, .012]].map(([x, y, z, f, w]) => ({ p: [x, y, z], f, s: w })), 7, { ref: new V(0, 0, 1), cap0: false, cap1: .009, R }), CLAY, { y0: .31, y1: .37, lo: .92, hi: 1.0 });
    S(tube([[s * .215, .352, .022, .0075], [s * .214, .338, .028, .0065]].map(([x, y, z, r]) => ({ p: [x, y, z], f: r, s: r })), 6, { cap0: false, cap1: .004, R }), CLAY, { y0: .33, y1: .36, lo: .92, hi: 1.0 });
  }
  /* --- legs: thin, straight, slightly apart · small pointed feet --- */
  for (const s of [-1, 1]) {
    S(tube([[s * .055, .29, -.006, .03], [s * .062, .25, -.005, .0245], [s * .073, .19, -.004, .021], [s * .084, .13, -.004, .0175], [s * .092, .08, -.005, .0155], [s * .099, .04, -.007, .0135], [s * .1, .028, -.008, .013]].map(([x, y, z, r]) => ({ p: [x, y, z], f: r, s: r * 1.05 })), 7, { cap0: false, cap1: false, R }),
      CLAY, { y0: 0, y1: .3, lo: .86, hi: 1.0 });
    S(tube([[s * .1, .016, -.022, .014, .015], [s * .101, .017, .0, .016, .017], [s * .103, .013, .028, .012, .014], [s * .105, .008, .048, .006, .008]].map(([x, y, z, f, w]) => ({ p: [x, y, z], f, b: f, s: w })), 7, { ref: new V(0, 1, 0), cap0: .008, cap1: .006, R }),
      CLAY, { y0: 0, y1: .04, lo: .86, hi: .98 });
  }
  const G = B.group({ rim: .12 }); G.userData.name = ['โครงร่างพื้นฐาน', 'base body']; return G;
}
