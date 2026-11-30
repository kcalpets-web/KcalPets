/* KEALEE · 🐺 wolf fur, options B / C — shell-texture fur (an experiment beside fur-a.js, the carved-clay option A)
   furShells(g, { level: 'B' | 'C' }) on a group built by buildWolf(g, …):
     B  soft fluffy fur, partial  · 7 shells on ruff · tail (tailFur 1–4) · saddle · cheeks · the rest stays clay
     C  realistic fur, whole body · 16 shells on the skinned body + head extras + tail + ruff + bib + saddle
   How: ONE extra mesh per furred piece holds all N shells (the piece's geometry copied N times + an aShell attribute 0…1),
   so the cost is +1 draw call per piece, not +N. The vertex shader pushes each copy out along its normal (in world space,
   after skinning, so the body shells follow the skeleton: the shell is a SkinnedMesh bound to the same skeleton),
   plus a gravity droop and a wind sway (uniforms FUR_U.uWind / uTime). The fragment shader alpha-tests a shared strand
   texture (triplanar on the rest-pose position, so strands stick to the skin while it moves): strand height = random,
   strands taper toward the tip · colour = the piece's own vertex colour, darker at the root → lighter at the tip.
   The strand texture, the uniforms and one material per level are shared by every wolf. Shells never cast shadows. */
import * as THREE from '../../../lib/three.module.min.js';

export const FUR_U = { uTime: { value: 0 }, uWind: { value: new THREE.Vector3(.35, 0, .15) } };   /* shared: set uTime each frame for sway */
const LEVEL = {
  B: { shells: 7, len: .05, dens: 55, droop: .45, root: .62, tip: 1.18, thick: 1.0 },   /* long soft tufts */
  C: { shells: 16, len: .03, dens: 95, droop: .3, root: .55, tip: 1.12, thick: .85 },   /* short dense coat */
};
let TEX = null; const MATS = {};
function strandTex() { if (TEX) return TEX; const N = 128, d = new Uint8Array(N * N * 4); let s = 7; const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < N * N; i++) { d[i * 4] = 90 + rnd() * 165; d[i * 4 + 1] = rnd() * 255; d[i * 4 + 2] = rnd() * 255; d[i * 4 + 3] = 255 }   /* r = strand height · gb = jitter of the strand inside its cell */
  TEX = new THREE.DataTexture(d, N, N, THREE.RGBAFormat); TEX.wrapS = TEX.wrapT = THREE.RepeatWrapping; TEX.magFilter = TEX.minFilter = THREE.NearestFilter; TEX.needsUpdate = true; return TEX }

export function furMaterial(level) { if (MATS[level]) return MATS[level]; const L = LEVEL[level];
  const m = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .95, side: THREE.FrontSide });
  const U = { uStrand: { value: strandTex() }, uLen: { value: L.len }, uDens: { value: L.dens }, uDroop: { value: L.droop }, uRoot: { value: L.root }, uTip: { value: L.tip }, uThick: { value: L.thick }, ...FUR_U };
  m.onBeforeCompile = sh => { Object.assign(sh.uniforms, U);
    sh.vertexShader = sh.vertexShader.replace('#include <common>', `#include <common>
attribute float aShell; attribute float aFurLen; uniform float uLen, uDroop, uTime; uniform vec3 uWind; varying float vShell; varying vec3 vFurP, vFurN;`)
      .replace('#include <project_vertex>', `vShell = aShell; vFurP = position; vFurN = normal;
vec4 fw = modelMatrix * vec4(transformed, 1.0); vec3 fn = normalize(mat3(modelMatrix) * objectNormal); float fh = aShell * aFurLen * uLen;
fw.xyz += fn * fh + (vec3(0.0, -uDroop, 0.0) + uWind * sin(uTime * 2.6 + fw.x * 3.0 + fw.z * 2.0)) * fh * aShell;
vec4 mvPosition = viewMatrix * fw; gl_Position = projectionMatrix * mvPosition;`);
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', `#include <common>
uniform sampler2D uStrand; uniform float uDens, uRoot, uTip, uThick; varying float vShell; varying vec3 vFurP, vFurN;`)
      .replace('#include <clipping_planes_fragment>', `#include <clipping_planes_fragment>
{ vec3 an = abs(vFurN); vec2 uv = (an.x > an.y && an.x > an.z) ? vFurP.yz : (an.y > an.z ? vFurP.xz : vFurP.xy);
  vec2 c = uv * uDens; vec4 t = texture2D(uStrand, (floor(c) + .5) / 128.0); vec2 f = fract(c) - .5 - (t.gb - .5) * .35;
  float h = t.r; if (vShell > h) discard; if (length(f) > .5 * uThick * (1.0 - .85 * vShell / h)) discard; }`)
      .replace('#include <color_fragment>', `#include <color_fragment>
diffuseColor.rgb *= mix(uRoot, uTip, vShell);`) };
  m.customProgramCacheKey = () => 'wolfFur' + level; return MATS[level] = m }

/* N copies of geo (only triangles with some fur) + aShell / aFurLen · lenOf(i, P, C) = fur length factor 0…1 per vertex */
function shellGeo(geo, n, lenOf) { const P = geo.attributes.position, nv = P.count, C = geo.attributes.color, ix = geo.index ? geo.index.array : [...Array(nv).keys()];
  const fl = new Float32Array(nv); for (let i = 0; i < nv; i++) fl[i] = lenOf ? lenOf(i, P, C) : 1;
  const tri = []; for (let i = 0; i < ix.length; i += 3) if (fl[ix[i]] + fl[ix[i + 1]] + fl[ix[i + 2]] > 0) tri.push(ix[i], ix[i + 1], ix[i + 2]);
  const out = new THREE.BufferGeometry(), names = ['position', 'normal', 'color', 'skinIndex', 'skinWeight'];
  for (const nm of names) { const a = geo.attributes[nm]; if (!a) continue; const arr = new a.array.constructor(a.array.length * n); for (let k = 0; k < n; k++) arr.set(a.array, k * a.array.length); out.setAttribute(nm, new THREE.BufferAttribute(arr, a.itemSize)) }
  const sh = new Float32Array(nv * n), len = new Float32Array(nv * n); for (let k = 0; k < n; k++) { sh.fill((k + 1) / n, k * nv, (k + 1) * nv); len.set(fl, k * nv) }
  out.setAttribute('aShell', new THREE.BufferAttribute(sh, 1)); out.setAttribute('aFurLen', new THREE.BufferAttribute(len, 1));
  const id = new Uint32Array(tri.length * n); for (let k = 0; k < n; k++) for (let i = 0; i < tri.length; i++) id[k * tri.length + i] = tri[i] + k * nv; out.setIndex(new THREE.BufferAttribute(id, 1));
  out.boundingSphere = geo.boundingSphere ? geo.boundingSphere.clone() : null; if (!out.boundingSphere) out.computeBoundingSphere(); out.boundingSphere.radius += .1; return out }

const GEOC = new Map();   /* shell geometry cache per (source geometry · level · piece) → shared across wolves with the same look */
function addShells(src, level, lenOf, tag) { const L = LEVEL[level], key = src.geometry.uuid + level + tag; let geo = GEOC.get(key); if (!geo) GEOC.set(key, geo = shellGeo(src.geometry, L.shells, lenOf));
  const m = src.isSkinnedMesh ? new THREE.SkinnedMesh(geo, furMaterial(level)) : new THREE.Mesh(geo, furMaterial(level)); m.name = src.name + 'Fur'; m.castShadow = false; m.receiveShadow = true; m.frustumCulled = false;
  src.parent.add(m); m.position.copy(src.position); m.quaternion.copy(src.quaternion); m.scale.copy(src.scale); if (src.isSkinnedMesh) m.bind(src.skeleton, src.bindMatrix); return m }

const lum = (C, i) => C ? .3 * C.getX(i) + .59 * C.getY(i) + .11 * C.getZ(i) : 1;
export function furShells(g, opt = {}) { const level = opt.level || 'B', R = g.userData.quad; if (!R) return g; const j = R.j, by = n => { let r = null; g.traverse(o => { if (!r && o.name === n) r = o }); return r };
  const tails = [1, 2, 3, 4].map(i => j['tail' + i].children.find(o => o.name === 'tailFur')).map(t => t && t.children.find(o => o.isMesh)).filter(Boolean);
  const head = by('snoutClay'), out = [];
  for (const t of tails) out.push(addShells(t, level, null, 'tail'));
  for (const n of ['ruffClay', 'saddleClay']) { const m = by(n); if (m) out.push(addShells(m, level, null, n)) }
  if (level === 'B') { if (head) out.push(addShells(head, level, (i, P) => Math.abs(P.getX(i)) > .11 && P.getY(i) < -.1 ? 1 : 0, 'cheek')) }   /* only the cheek fluff of the merged head piece */
  else { const bib = by('bibClay'); if (bib) out.push(addShells(bib, level, null, 'bib'));
    if (head) out.push(addShells(head, level, (i, P, C) => { const l = lum(C, i), pink = C && C.getX(i) > C.getY(i) * 1.25; return l < .03 || pink || (P.getY(i) < -.1 && P.getZ(i) > .1) ? 0 : P.getZ(i) > .3 ? .35 : .6 }, 'head'));   /* no fur on nose / mouth / blush / under the snout · short on the snout */
    if (R.skin) { const sk = R.skin; g.updateMatrixWorld(true); const inv = new THREE.Matrix4().copy(sk.matrixWorld).invert(), eyes = []; g.traverse(o => { if (o.name === 'eyeO') eyes.push(o.getWorldPosition(new THREE.Vector3()).applyMatrix4(inv)) });
      const ps = new THREE.Vector3(), rr = (sk.parent.getWorldScale(new THREE.Vector3()).x || 1);
      out.push(addShells(sk, level, (i, P) => { ps.fromBufferAttribute(P, i); let k = 1; for (const e of eyes) k = Math.min(k, THREE.MathUtils.smoothstep(ps.distanceTo(e) * rr, .09, .15)); if (ps.y < .1) k *= .45; return k }, 'skin')) } }   /* bare round the eyes · short on the paws */
  g.userData.fur = out; return g }
