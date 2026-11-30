/* KEALEE · 🐺 the wolf (SHAPE pass) — a cute-but-wild chibi clay wolf on the standard four-legged rig (KRIG-Q · src/krigq.js),
   so the game's quadruped clips (poseQ: idle walk run jump sit crouch lie attack hurt happy stretch turn graze) drive it as-is.
   Built like ANIMALS.deer / boar / bear in main.js (WILDQ): an outer scale group → buildQuad(look) → poseQ idle → g.userData.quad = R.

   Named parts (Object3D.name · R = g.userData.quad · joints also in R.j[name]):
     scale            outer group (opt.scale, default 1.45 = the deer) · everything below hangs off it
     root ▸ hips ▸ spine ▸ chest ▸ neck ▸ head          KRIG-Q joints (rotate these; poseQ resets them every frame via rest())
     head ▸ (unnamed scale group R.H) ▸ earL / earR    ear joints · pivot at the ear base · rebuilt here as tall pointed wolf ears
     head ▸ R.H ▸ jaw                                  NEW lower-jaw joint (R.j.jaw) · pivot at the back of the mouth · rotation.x > 0 opens it
     fLTop ▸ fLMid ▸ fLPaw · fRTop… (front, on chest) · hLTop ▸ hLMid ▸ hLPaw · hRTop… (hind, on hips)
     tail1 ▸ tail2 ▸ tail3 ▸ tail4                      the tail chain on hips (wag = rotation.z / .y on tail2-4) · each carries 'tailFur'
     body             the one seamless SkinnedMesh (smooth clay skin, skinned to the joints above)
     snout · brows · cheekFluff · ruff · bib · saddle · tailFur    rigid clay extras on their joints (shape only, no pivots of their own)
   opt.cols = { fur:[lo,hi], belly:[lo,hi], muzzle, nose, eye, earIn, back:[lo,hi], paw:[lo,hi], tailTip:[lo,hi], mouth, tongue }
     (paw + tailTip default to belly)  (all optional · grey timber-wolf defaults)
   opt.scale = overall size · opt.clip / opt.t = the pose to leave it in (default 'idle', 0) */
import * as THREE from '../../../lib/three.module.min.js';
import { part, cone, MAT, Q } from '../../../src/clay.js';
import { buildQuad, poseQ } from '../../../src/krigq.js';

export const WOLF_COLS = { fur: ['#5a5f70', '#9da2b2'], belly: ['#c9cdd6', '#f3f3f6'], muzzle: '#eceef2', nose: '#1e1c26', eye: '#e8a42a', earIn: '#c8a8ae', back: ['#596070', '#848a9c'], mouth: '#3a1e26', tongue: '#e8788a' };   /* paw / tailTip default to belly */

/* the KRIG-Q look: long legs (slim) · long body · lean · a long snout · upright ears · a long low tail */
export function wolfLook(cols = {}) { const c = { ...WOLF_COLS, ...cols };
  return { smooth: 1, fur: c.fur[1], dark: c.fur[0], belly: c.belly[1], bellyD: c.belly[0], paw: (c.paw || c.belly)[1], pawD: (c.paw || c.belly)[0], ear: 'cat', tail: 'long', nose: c.nose, snout: 1.8, iris: c.eye,
    head: 1.05, leg: 1.36, body: 1.2, bulk: .92, neck: 1.05, tailLen: 1.15 } }

const G = (parent, name, x = 0, y = 0, z = 0) => { const o = new THREE.Group(); o.name = name; o.position.set(x, y, z); parent.add(o); return o };

export function buildWolf(g, opt = {}) { const c = { ...WOLF_COLS, ...(opt.cols || {}) }, F = c.fur, B = c.belly, BK = c.back || F, TT = c.tailTip || B;
  const q = G(g, 'scale'); q.scale.setScalar(opt.scale ?? 1.45);
  const R = buildQuad(q, wolfLook(c)), j = R.j, H = R.H; if (R.skin) R.skin.name = 'body';
  const seg0 = Q.seg; Q.seg = 14;   /* the clay extras are small: lower sphere detail (restored below) */

  /* snout: a fur bridge over the skin's pale muzzle (long + slightly tapered) · a bigger wet nose at the tip · a lower jaw on its own pivot */
  const sn = G(H, 'snout'); part(sn, F[0], F[1], [0, -.005, .27], [.092, .072, .18], [.12, 0, 0], { A: .02 }); part(sn, F[0], F[1], [0, .05, .14], [.11, .07, .1], [.3, 0, 0], { A: .02 });
  part(sn, c.nose, '#4a4656', [0, -.02, .435], [.048, .036, .032], [0, 0, 0], { A: 0 });
  const jaw = j.jaw = G(H, 'jaw', 0, -.1, .12); part(jaw, B[0], c.muzzle, [0, -.035, .14], [.075, .04, .15], [-.05, 0, 0], { A: .02 });
  /* inside the mouth (hidden while shut): a dark roof under the snout · a dark floor + pink tongue + two small fangs on the jaw */
  part(sn, c.mouth, c.mouth, [0, -.148, .25], [.072, .022, .14], [0, 0, 0], { A: 0, shadow: false });
  part(jaw, c.mouth, c.mouth, [0, -.002, .13], [.062, .014, .125], [-.05, 0, 0], { A: 0, shadow: false }); part(jaw, '#b84a5e', c.tongue, [0, .008, .14], [.042, .012, .085], [-.05, 0, 0], { A: 0, shadow: false });
  for (const s of [-1, 1]) cone(jaw, '#e8e4dc', '#ffffff', [s * .045, .0, .24], [.012, .032, .012], [0, 0, 0], .9);

  /* a slightly fierce face: dark brows angled down to the nose · cheek tufts sweeping back */
  const br = G(H, 'brows'); for (const s of [-1, 1]) part(br, F[0], F[0], [s * .1, .115, .205], [.065, .02, .03], [0, s * -.25, s * .38], { A: 0 });
  const ck = G(H, 'cheekFluff'); for (const s of [-1, 1]) part(ck, B[0], B[1], [s * .16, -.155, .06], [.06, .035, .075], [0, s * .5, s * .2], { A: .08, f: 2 });   /* soft low cheeks that run into the ruff */

  /* ears: tall pointed and upright (the KRIG-Q ear joints keep their pivots, we swap the clay) */
  for (const n of ['earL', 'earR']) { const e = j[n]; e.clear(); cone(e, F[0], F[1], [0, .1, 0], [.09, .2, .06], [0, 0, 0], .95); cone(e, c.earIn, '#ead8da', [0, .085, .032], [.048, .13, .015], [0, 0, 0], .95); cone(e, F[0], F[0], [0, .19, .002], [.03, .05, .03], [0, 0, 0], .9) }

  /* the shoulder ruff: pale bib down the chest + a collar of tufts round the neck */
  const bib = G(j.chest, 'bib'); part(bib, B[0], B[1], [0, .02, .16], [.13, .17, .09], [.25, 0, 0], { A: .06 }); for (const [x, y, z, sx, sy] of [[-.055, -.09, .19, .075, .07], [.055, -.09, .19, .075, .07], [0, -.12, .19, .08, .065]]) part(bib, B[0], B[1], [x, y, z], [sx, sy, .055], [.2, 0, 0], { A: .1, f: 2 });   /* soft rounded lobes */
  const ruff = G(j.neck, 'ruff'); for (let i = 0; i < 9; i++) { const a = -2.0 + i * .5; part(ruff, F[1], B[0], [Math.sin(a) * .13, .02 - Math.abs(Math.sin(a)) * .02, Math.cos(a) * .1 - .02], [.085, .1, .075], [0, a, 0], { A: .12, f: 2.2, seed: i }) }
  for (const s of [-1, 1]) for (const z of [-.02, .06]) cone(ruff, F[1], B[0], [s * .16, -.06, z], [.05, .08, .04], [0, 0, s * 2.6], .75);

  /* a darker saddle on the back (timber-wolf marking) */
  const sd = G(j.spine, 'saddle'); part(sd, BK[0], BK[1], [0, .07, .0], [.18, .12, .4], [0, 0, 0], { A: .05 });

  /* the bushy tail: a fat fluffy brush on the four tail joints · pale tip */
  [[.09, .11], [.115, .13], [.12, .13], [.095, .1]].forEach(([r, l], i) => { const t = G(j['tail' + (i + 1)], 'tailFur');
    if (i < 3) part(t, F[0], F[1], [0, 0, -.06], [r, r * .92, l], [0, 0, 0], { A: .1, f: 1.8, seed: i + 2 }); else { part(t, F[0], F[1], [0, 0, -.02], [r, r * .9, .07], [0, 0, 0], { A: .1, f: 1.8 }); part(t, TT[0], TT[1], [0, 0, -.1], [r * .85, r * .8, .08], [0, 0, 0], { A: .08 }) } });

  Q.seg = seg0;
  /* perf: bake the rigid clay pieces into one mesh per joint/group (all share MAT + vertex colour) · only big parts cast shadows */
  q.updateMatrixWorld(true); const clay = o => o.isMesh && o.material === MAT, all = grp => { const a = []; grp.traverse(o => { if (clay(o)) a.push(o) }); return a };
  mergeInto(sn, [...H.children.filter(clay), ...all(sn), ...all(br), ...all(ck)], true);   /* the head extras + krigq's nose / blush */
  mergeInto(jaw, all(jaw), false); mergeInto(j.earL, all(j.earL), true); mergeInto(j.earR, all(j.earR), true);
  mergeInto(bib, all(bib), false); mergeInto(ruff, all(ruff), true); mergeInto(sd, all(sd), false); for (let i = 1; i <= 4; i++) { const t = j['tail' + i].children.find(o => o.name === 'tailFur'); mergeInto(t, all(t), true) }
  q.traverse(o => { if (o.isMesh && !o.userData.merged && o !== R.skin) o.castShadow = false }); if (R.skin) R.skin.castShadow = true;
  poseQ(R, opt.clip || 'idle', opt.t || 0); g.userData.quad = R; return R }

/* merge the clay meshes in list into ONE mesh under grp (each piece's transform baked relative to grp) */
function mergeInto(grp, list, shadow) { if (!list.length) return; grp.updateMatrixWorld(true); const inv = new THREE.Matrix4().copy(grp.matrixWorld).invert(), pos = [], nor = [], col = [], idx = []; let off = 0;
  for (const m of list) { const gg = m.geometry.clone().applyMatrix4(new THREE.Matrix4().multiplyMatrices(inv, m.matrixWorld)), P = gg.attributes.position, N = gg.attributes.normal, C = gg.attributes.color;
    for (let i = 0; i < P.count; i++) { pos.push(P.getX(i), P.getY(i), P.getZ(i)); nor.push(N.getX(i), N.getY(i), N.getZ(i)); col.push(C.getX(i), C.getY(i), C.getZ(i)) }
    if (gg.index) for (let i = 0; i < gg.index.count; i++) idx.push(gg.index.getX(i) + off); else for (let i = 0; i < P.count; i++) idx.push(i + off); off += P.count; gg.dispose(); m.parent.remove(m) }
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); geo.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); geo.setIndex(idx);
  const mesh = new THREE.Mesh(geo, MAT); mesh.name = grp.name + 'Clay'; mesh.userData.merged = 1; mesh.castShadow = shadow; mesh.receiveShadow = true; grp.add(mesh); return mesh }
