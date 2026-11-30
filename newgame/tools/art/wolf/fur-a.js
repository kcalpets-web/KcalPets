/* KEALEE · 🐺 wolf FUR option A — "carved clay fur": sculpted strand grooves, no extra meshes.
   furA(g) after buildWolf (+ skinWolf): swaps the wolf's fur meshes onto 3 shared materials that add a procedural tiling
   groove normal map (made once on a canvas) by triplanar projection in the mesh's own space:
   strands run along the body's length (z) on sides/back, hang downward on front-facing surfaces (chest, face).
   No UVs needed (the skinned body has none) · skinned body follows its bones (the bind pose) so the grooves never swim.
   Same draw calls + triangles as the base wolf · materials/texture shared by every wolf (furA allocates nothing per call). */
import * as THREE from '../../../lib/three.module.min.js';
import { MAT } from '../../../src/clay.js';

/* the groove map: wavy, slightly clumped strands along u · periodic so it tiles · height → normal (rg = slope) */
function grooveTex(N = 256, ST = 14) { let s = 7; const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647, ph = Array.from({ length: ST }, rnd), ph2 = Array.from({ length: ST }, rnd), T = 2 * Math.PI;
  const h = new Float32Array(N * N);
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const u = x / N, v = y / N;
    const vv = v + .022 * Math.sin(T * (2 * u + .3)) + .01 * Math.sin(T * (5 * u + .7)), sv = vv * ST, k = ((Math.floor(sv) % ST) + ST) % ST, f = sv - Math.floor(sv);
    const clump = .55 + .45 * Math.sin(T * (3 * u + ph[k])), tipT = (u * 3 + ph2[k]) % 1, tip = 1 - Math.pow(tipT, 3);   /* each strand group fades to a point, then a new one starts */
    h[y * N + x] = Math.pow(Math.sin(Math.PI * f), .7) * clump * (.55 + .45 * tip) }
  const cv = document.createElement('canvas'); cv.width = cv.height = N; const cx = cv.getContext('2d'), im = cx.createImageData(N, N), H = (x, y) => h[((y + N) % N) * N + ((x + N) % N)];
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const dx = (H(x + 1, y) - H(x - 1, y)) * 2.2, dy = (H(x, y + 1) - H(x, y - 1)) * 2.2, i = (y * N + x) * 4;
    im.data[i] = 128 + 127 * Math.max(-1, Math.min(1, -dx)); im.data[i + 1] = 128 + 127 * Math.max(-1, Math.min(1, -dy)); im.data[i + 2] = 255; im.data[i + 3] = 255 }
  cx.putImageData(im, 0, 0); const t = new THREE.CanvasTexture(cv); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.NoColorSpace; t.generateMipmaps = true; t.minFilter = THREE.LinearMipmapLinearFilter; t.anisotropy = 4; t.userData.keep = 1; return t }

/* triplanar groove normals · objPos in metres (scaled by the mesh's world scale) · axes carried to view space incl. skinning */
function furPatch(m, K, S, tag) { m.userData.keep = 1; m.customProgramCacheKey = () => 'furA' + tag;
  m.onBeforeCompile = sh => { sh.uniforms.furMap = { value: FUR.tex }; sh.uniforms.furK = { value: K }; sh.uniforms.furS = { value: S };
    sh.vertexShader = 'varying vec3 vFP; varying vec3 vFN; varying vec3 vAX; varying vec3 vAY; varying vec3 vAZ;\n' + sh.vertexShader.replace('#include <defaultnormal_vertex>', `#include <defaultnormal_vertex>
      { vec3 ws = vec3(length(modelMatrix[0].xyz), length(modelMatrix[1].xyz), length(modelMatrix[2].xyz)); vFP = position * ws; vFN = normal; mat3 B = mat3(1.0);
      #ifdef USE_SKINNING
        B = mat3(skinMatrix);
      #endif
        vAX = normalMatrix * (B * vec3(1., 0., 0.)); vAY = normalMatrix * (B * vec3(0., 1., 0.)); vAZ = normalMatrix * (B * vec3(0., 0., 1.)); }`);
    sh.fragmentShader = 'uniform sampler2D furMap; uniform float furK; uniform float furS; varying vec3 vFP; varying vec3 vFN; varying vec3 vAX; varying vec3 vAY; varying vec3 vAZ;\n' + sh.fragmentShader.replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
      { vec3 w = pow(abs(normalize(vFN)), vec3(4.)); w /= (w.x + w.y + w.z);
        vec2 a = texture2D(furMap, vec2(vFP.z, vFP.y) * furS).xy * 2. - 1.;    /* sides: strands along the body */
        vec2 b = texture2D(furMap, vec2(vFP.z, vFP.x) * furS).xy * 2. - 1.;    /* back / belly: along the body */
        vec2 c = texture2D(furMap, vec2(vFP.y, vFP.x) * furS).xy * 2. - 1.;    /* chest / face: hanging down */
        vec3 p = w.x * (a.x * vAZ + a.y * vAY) + w.y * (b.x * vAZ + b.y * vAX) + w.z * (c.x * vAY + c.y * vAX);
        normal = normalize(normal + furK * p); }`) };
  return m }

/* shared, made on first use: body (the skinned clay skin) · soft (snout, saddle, ears) · tuft (ruff, bib, cheeks, tail = deeper grooves, a pointier clump read) */
export const FUR = {};
function furMats() { if (FUR.body) return FUR; FUR.tex = grooveTex();
  FUR.body = furPatch(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .82 }), .55, 2.6, 'body');
  FUR.soft = furPatch(MAT.clone(), .45, 3.2, 'soft');
  FUR.tuft = furPatch(MAT.clone(), .95, 3.6, 'tuft'); return FUR }

const TUFT = new Set(['ruff', 'bib', 'cheekFluff', 'tailFur']), SOFT = new Set(['snout', 'saddle', 'earL', 'earR']);
export function furA(g) { const F = furMats();
  g.traverse(o => { if (o.isSkinnedMesh && o.name === 'body') { o.material = F.body; return }
    if (!o.isMesh || o.material !== MAT) return;   /* only plain clay (keeps eyes, nose glints, ember glow saddle, …) */
    const p = o.parent?.name, gp = o.parent?.parent?.name;
    if (TUFT.has(p)) o.material = F.tuft; else if (SOFT.has(p) && o.scale.y > .05) o.material = F.soft;   /* the snout's nose + mouth are small → stay smooth */
    else if (SOFT.has(gp)) o.material = F.soft });
  return g }
