import * as THREE from 'three';
import { link } from './bump.js';
import { GLTFLoader } from '../lib/addons/GLTFLoader.js';
import { RGBELoader } from '../lib/addons/RGBELoader.js';
import { MeshoptDecoder } from '../lib/addons/meshopt_decoder.module.js';
import { walls } from './burrow.js';
import { RUSE, WALLS, DETOUR, rng, noise, fbm, streamX, streamW, bank, height, PLACES, BOUNDS, inPlace, makeSolids, FALLS, steep, kindAt, HOME, DECKS, rimX, gravel, onRun, worn, WORN, forkX, atFork, seen, trod, trodKey, FORD, atFord, inHollow, bare, STAIR, SHELTER, THICK, DEAD, STONES, GLADE, HIDE, MARKED, cleared, peek } from './world.js';
import { makeSky } from './sky.js';
import { makePost } from './post.js';
const Q = new URLSearchParams(location.search), A = 'assets/', $ = i => document.getElementById(i);
// ระดับภาพ: hi = มือถือรุ่นใหม่ · lo = ประหยัด · still = ถ่ายภาพนิ่ง
const LEVELS = { hi: { px: 1.0, msaa: 4, ao: 8, fog: 18, fogRes: .34, refl: .4, shadow: 3072, dist: 1, near: 1 }, lo: { px: .7, msaa: 2, ao: 5, fog: 12, fogRes: .25, refl: .25, shadow: 2048, dist: .62, near: .55 }, still: { px: 1, msaa: 4, ao: 16, fog: 40, fogRes: .5, refl: .5, shadow: 4096, dist: 1.6, near: 2 } };
let saved = null; try { saved = localStorage.getItem('realworld_q'); } catch {}
const qn = Q.get('q') || (Q.has('still') ? 'still' : saved === 'lo' ? 'lo' : 'hi'), QL = LEVELS[qn] || LEVELS.hi;
let done = 0; const step = p => p.then(v => { done++; if ($('bar')) $('bar').style.width = Math.round(done / 25 * 100) + '%'; return v; });
const renderer = new THREE.WebGLRenderer({ canvas: document.getElementById('c'), antialias: false, preserveDrawingBuffer: true });
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap; renderer.outputColorSpace = THREE.LinearSRGBColorSpace;
const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(62, 1, .08, 220), time = { value: +(Q.get('t') || 3) }, wetU = { value: 0 };
const V3 = (x, y, z) => new THREE.Vector3(x, y, z);
const sunDir = V3(-.42, .72, -.62).normalize(), sunCol = new THREE.Color(9, 7.47, 5.4), fogCol = new THREE.Color(.11, .15, .155);

// ---------- โหลด ----------
window.createImageBitmap = undefined; // ให้ภาพใน .glb โหลดผ่าน <img> เพราะบางเว็บบล็อก fetch(blob:)
const gl = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder), tl = new THREE.TextureLoader();
const tex = (n, srgb) => tl.loadAsync(A + n + '.webp').then(t => { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8; if (srgb) t.colorSpace = THREE.SRGBColorSpace; return t; });
const set3 = async n => { const [d, nn, a] = await Promise.all([tex(n + '_diff', 1), tex(n + '_nor_gl'), tex(n + '_arm')]); return { d, n: nn, a }; };
// glb → รายการแบบ (แต่ละแบบ = หลายชิ้นส่วน) จัดจุดยืนไว้กลางฐาน
async function kit(n, foliage) {
  const g = await gl.loadAsync(A + n + '.glb'); g.scene.updateMatrixWorld(true); const by = new Map();
  g.scene.traverse(o => { if (!o.isMesh) return; const key = o.parent.type === 'Group' && o.parent !== g.scene ? o.parent : o; if (!by.has(key)) by.set(key, []); by.get(key).push(o); });
  const mats = new Set(), out = [];
  for (const ms of by.values()) { const box = new THREE.Box3(); ms.forEach(o => box.expandByObject(o)); const c = box.getCenter(V3()), off = new THREE.Matrix4().makeTranslation(-c.x, foliage ? 0 : -box.min.y, -c.z);
    out.push({ size: box.getSize(V3()), parts: ms.map(o => { mats.add(o.material); return { g: o.geometry, m: o.material, x: off.clone().multiply(o.matrixWorld) }; }) }); }
  for (const m of mats) { for (const t of [m.map, m.normalMap]) if (t) t.anisotropy = 8; if (m.alphaTest > 0 || foliage) leafy(m, foliage); }
  return out;
}
// ใบไม้: แสงลอดใบ + ไหวตามลม
// สลับลำดับกิ่ง (ชิ้นที่ไม่ติดกัน) ไว้ครั้งเดียว ตอนวาดภาพสะท้อนจึงวาดแค่ช่วงต้น = กิ่งโปร่งลงแต่ทรงเดิม
const thinned = new Map(); function thin(g) { if (thinned.has(g)) return; const I = g.index, n = I ? I.count : 0; if (n < 15000) { thinned.set(g, 0); return; } const P = g.attributes.position.count, up = new Uint32Array(P).map((_, i) => i), find = i => { while (up[i] !== i) i = up[i] = up[up[i]]; return i; }; for (let i = 0; i < n; i += 3) { const a = find(I.getX(i)); up[find(I.getX(i + 1))] = a; up[find(I.getX(i + 2))] = a; }
  const m = new Map(); for (let i = 0; i < n; i += 3) { const k = find(I.getX(i)); m.has(k) ? m.get(k).push(i) : m.set(k, [i]); } const L = [...m.values()]; if (L.length < 40) { thinned.set(g, 0); return; } const q = rng(5); for (let i = L.length - 1; i > 0; i--) { const j = Math.floor(q() * (i + 1)); [L[i], L[j]] = [L[j], L[i]]; } const A = new I.array.constructor(n); let o = 0; for (const c of L) for (const i of c) { A[o++] = I.getX(i); A[o++] = I.getX(i + 1); A[o++] = I.getX(i + 2); } I.array.set(A); I.needsUpdate = true; thinned.set(g, Math.floor(n * .4 / 3) * 3); }
const wind = { value: 1 }; // ลมแรงแค่ไหน (พายุ ~3)
const brush = { value: Array.from({ length: 6 }, () => new THREE.Vector4()) }; // ช่อง 0 = ตัวเรด ที่เหลือ = รอยที่เพิ่งผ่าน (xyz ตำแหน่งพื้น, w แรงแหวก)
function leafy(m, k = {}) {
  m.side = THREE.DoubleSide; if (m.alphaTest > 0) m.alphaToCoverage = true; m.shadowSide = THREE.DoubleSide; m.metalness = 0; m.roughness = Math.max(m.roughness, .7);
  m.onBeforeCompile = s => { s.uniforms.uT = time; s.uniforms.uB = brush; s.uniforms.uWd = wind;
    s.vertexShader = 'uniform float uT,uWd;uniform vec4 uB[6];\n' + s.vertexShader.replace('#include <project_vertex>', `
      vec4 wp=vec4(transformed,1.);
      #ifdef USE_INSTANCING
      wp=instanceMatrix*wp; vec3 io=instanceMatrix[3].xyz;
      #else
      vec3 io=vec3(0.);
      #endif
      wp=modelMatrix*wp; float hh=clamp((wp.y-io.y)*${(k.sway || .05).toFixed(3)},0.,.3);
      wp.xz+=hh*vec2(sin(uT*1.3+wp.x*.6+io.z)+.4*sin(uT*3.1+wp.z*2.+io.x),cos(uT*1.1+wp.z*.7+io.x))*.5*uWd; if(uWd>1.)wp.xz+=hh*(uWd-1.)*vec2(.35,.55)*(.7+.5*sin(uT*2.7+io.x*.3+io.z*.2));
      if(uB[0].w>0.&&distance(io.xz,uB[0].xz)<4.5)for(int i=0;i<6;i++){vec4 b=uB[i];vec2 q=wp.xz-b.xz;float l2=dot(q,q),y=wp.y-b.y;if(b.w==0.||l2>.7||y>.75)continue;float w=exp(-l2*7.)*smoothstep(.02,.22,y)*smoothstep(.75,.45,y)*b.w;wp.xz+=q/sqrt(l2+.01)*w*.17;wp.y-=abs(w)*.045;} // ใบไม้แหวกตามตัวเรด
      vec4 mvPosition=viewMatrix*wp; gl_Position=projectionMatrix*mvPosition;`);
    // ใบที่ชิดกล้องมากให้จางหาย ไม่บังตา (สำคัญตอนเป็นจิ้งจอก)
    s.fragmentShader = s.fragmentShader.replace('#include <clipping_planes_fragment>', '#include <clipping_planes_fragment>\nif(fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))))>smoothstep(.45,.95,length(vViewPosition)))discard;');
    s.fragmentShader = s.fragmentShader.replace('#include <lights_physical_pars_fragment>', THREE.ShaderChunk.lights_physical_pars_fragment.replace('reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );', `irradiance += directLight.color * ${(k.trans ?? .55).toFixed(2)} * saturate( .25 - .75 * dot( geometryNormal, directLight.direction ) );
      reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor * vec3(1.1,1.15,.7) );`));
  };
}
// มอสขึ้นด้านบน + เปียกใกล้น้ำ
function mossy(m, T, amt, wet) {
  if (m.userData.mossy) return; m.userData.mossy = 1; m.normalScale.set(1.35, 1.35);
  m.onBeforeCompile = s => { s.uniforms.uWet = wetU; s.uniforms.mD = { value: T.d }; s.uniforms.mN = { value: T.n };
    s.vertexShader = 'varying vec3 vWP,vWN;\n' + s.vertexShader.replace('#include <project_vertex>', '#include <project_vertex>\nvec4 q4=vec4(transformed,1.);vec3 qn=objectNormal;\n#ifdef USE_INSTANCING\nq4=instanceMatrix*q4;qn=mat3(instanceMatrix)*qn;\n#endif\nvWP=(modelMatrix*q4).xyz;vWN=qn;');
    s.fragmentShader = 'varying vec3 vWP,vWN;uniform float uWet;uniform sampler2D mD,mN;float gM,gW;\n' + s.fragmentShader
      .replace('#include <map_fragment>', `#include <map_fragment>
        vec3 wn=normalize(vWN); float lu=dot(diffuseColor.rgb,vec3(.33)); vec3 aw=pow(abs(wn),vec3(3.)); aw/=aw.x+aw.y+aw.z;
        vec3 md=texture2D(mD,vWP.xz*1.3).rgb*aw.y+texture2D(mD,vWP.zy*1.3).rgb*aw.x+texture2D(mD,vWP.xy*1.3).rgb*aw.z;
        float big=texture2D(mD,vWP.xz*.21+.3).g; float ml=dot(md,vec3(.33));
        gM=smoothstep(.42,.72,wn.y*.62+(big-.25)*1.1+(ml-.2)*.9+.22)*${amt.toFixed(2)}*smoothstep(.06,.28,vWP.y);
        diffuseColor.rgb=mix(vec3(lu),diffuseColor.rgb,.62)*.9; diffuseColor.rgb=mix(diffuseColor.rgb,md*md*vec3(.60,.92,.26)*2.4,gM);
        gW=max(${wet ? 'smoothstep(.20,.03,vWP.y)' : '0.'},uWet*.55); diffuseColor.rgb*=mix(1.,.38,gW);`)
      .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor=mix(mix(roughnessFactor,.95,gM),.22,gW);')
      .replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>\nvec3 mn=texture2D(mN,vWP.xz*1.3).xyz*2.-1.; normal=normalize(normal+gM*(viewMatrix*vec4(mn.x,0.,-mn.y,0.)).xyz*.9);'); };
}
const dummy = new THREE.Object3D(); const noReflect = [];
// วางซ้ำหลายต้น: เก็บรายการไว้ แล้วทุกครั้งที่กล้องขยับ คัดเฉพาะที่อยู่ใกล้และอยู่ในมุมมองมาวาด
// levels = [{v: แบบ, d: วาดถึงระยะกี่เมตร}] เรียงใกล้→ไกล · รุ่นใกล้ใช้ตัวเต็ม รุ่นไกลใช้ตัวเบา
const groups = [], CELL = 8, CAP = 3200, keyOf = (x, z) => Math.floor(x / CELL) * 1000 + Math.floor(z / CELL);
// กลุ่มหนึ่ง = แบบหนึ่ง · ของเก็บเป็นช่อง 8 ม. เติม/ทิ้งช่องได้ระหว่างเล่น
function makeGroup(variant, cap, { cast = true, reflect = true, far = 70, lo, loAt = 6 } = {}) {
  const levels = lo ? [{ v: variant, d: loAt }, { v: lo, d: far }] : [{ v: variant, d: far }];
  for (const L of levels) L.parts = L.v.parts.map(p => { const im = new THREE.InstancedMesh(p.g, p.m, cap);
    im.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(cap * 3), 3); im.castShadow = cast; im.receiveShadow = true; im.frustumCulled = false; im.count = 0; im.visible = false; im.instanceMatrix.setUsage(THREE.DynamicDrawUsage); scene.add(im); if (!reflect || (lo && L.v === variant && loAt < 5)) noReflect.push(im); return { im, x: p.x }; });
  const g = { small: far <= 45, cap, levels, cells: new Map(), cast, size: Math.max(variant.size.x, variant.size.z), n: 0, reflect, rk: 0 }; groups.push(g); return g;
}
function fillCell(g, key, list) { const n = list.length; if (!n) return; const c = { n, pos: new Float32Array(n * 3), cols: new Float32Array(n * 3), all: g.levels.map(L => L.parts.map(() => new Float32Array(n * 16))) }, m = new THREE.Matrix4();
  list.forEach((o, i) => { dummy.position.set(o.x, o.y, o.z); dummy.rotation.set(o.rx || 0, o.ry || 0, o.rz || 0, 'YXZ'); dummy.scale.set(o.s, o.s * (o.sy || 1), o.s); dummy.updateMatrix(); const k = o.c || WHITE; c.pos[i*3] = o.x; c.pos[i*3+1] = o.z; c.pos[i*3+2] = g.size * o.s * .6 + .3; c.cols[i*3] = k.r; c.cols[i*3+1] = k.g; c.cols[i*3+2] = k.b;
    g.levels.forEach((L, l) => L.parts.forEach((p, q) => m.multiplyMatrices(dummy.matrix, p.x).toArray(c.all[l][q], i * 16))); }); g.cells.set(key, c); g.n += n; }
const hits = []; // ของที่ต้องชนตามรูปทรงจริง (bump.js)
function scatter(variant, list, o) { if (!list.length) return; if (o?.hit) hits.push([variant, list]); const g = makeGroup(variant, Math.min(list.length, CAP), o), by = new Map(); for (const e of list) { const k = keyOf(e.x, e.z); by.has(k) ? by.get(k).push(e) : by.set(k, [e]); } for (const [k, l] of by) fillCell(g, k, l); }
const put = (g, c, l, i, k, s = 1) => { if (k[l] >= g.cap) return; const at = k[l]++, ps = g.levels[l].parts; for (let j = 0; j < ps.length; j++) { const p = ps[j], M = p.im.instanceMatrix.array, C = p.im.instanceColor.array, A = c.all[l][j], a = at * 16, b = i * 16; for (let q = 0; q < 16; q++) M[a + q] = q < 12 ? A[b + q] * s : A[b + q]; C[at*3] = c.cols[i*3]; C[at*3+1] = c.cols[i*3+1]; C[at*3+2] = c.cols[i*3+2]; } };
// k2 = จำนวนรวมต้นใกล้ที่ต่อท้ายไว้ในรุ่นเบา ใช้เฉพาะตอนวาดภาพสะท้อน
const flush = (g, k, k2 = k) => g.levels.forEach((L, i) => L.parts.forEach(p => { p.im.count = k[i]; p.im.visible = k[i] > 0; for (const a of [p.im.instanceMatrix, p.im.instanceColor]) { a.clearUpdateRanges(); a.addUpdateRange(0, k2[i] * a.itemSize); a.needsUpdate = true; } }));
const around = (g, x, z, r, f) => { const x0 = Math.floor((x - r) / CELL), x1 = Math.floor((x + r) / CELL), z0 = Math.floor((z - r) / CELL), z1 = Math.floor((z + r) / CELL); for (let i = x0; i <= x1; i++) for (let j = z0; j <= z1; j++) { const c = g.cells.get(i * 1000 + j); if (c) for (let e = 0; e < c.n; e++) f(e, c); } };
// ของที่ทอดเงารอบจุด (ใช้ตอนทำเงาใหม่)
function cullShadow(x, z, r) { for (const g of groups) { const k = g.levels.map(() => 0), l = g.levels.length - 1; if (g.cast) around(g, x, z, r, (i, c) => { if (Math.hypot(c.pos[i*3] - x, c.pos[i*3+1] - z) < r) put(g, c, l, i, k); }); flush(g, k); } }
function cull() {
  const cx = camera.position.x, cz = camera.position.z, f = camera.getWorldDirection(new THREE.Vector3()), fl = Math.hypot(f.x, f.z) || 1, fx = f.x / fl, fz = f.z / fl;
  const half = Math.atan(Math.tan(camera.fov * Math.PI / 360) * camera.aspect / Math.max(.35, Math.abs(fl))) + .12, wide = half > 1.35, sn = Math.sin(half), cs = Math.cos(half);
  for (const g of groups) { const k = g.levels.map(() => 0), nl = g.levels.length, near = [], R = g.levels.map((L, l) => L.d * (l || nl === 1 ? QL.dist : QL.near));
    around(g, cx, cz, R[nl - 1], (i, c) => { const dx = c.pos[i*3] - cx, dz = c.pos[i*3+1] - cz, r = c.pos[i*3+2], d = Math.sqrt(dx * dx + dz * dz); let l = 0; while (l < nl && d > R[l]) l++; if (l >= nl) return;
      if (!wide && d > r) { const along = dx * fx + dz * fz, side = Math.abs(dx * fz - dz * fx); if (side * cs - along * sn > r) return; } if (nl === 2 && !l && g.reflect) near.push(c, i); put(g, c, l, i, k, g.small && l === nl - 1 ? Math.min(1, (R[l] - d) / (R[l] * .15) + .05) : 1); }); // ต้นเล็กค่อย ๆ โตขึ้นที่ขอบระยะ ไม่โผล่พรวด
    const k2 = k.slice(); for (let q = 0; q < near.length; q += 2) put(g, near[q], 1, near[q + 1], k2); g.rk = k2[1]; flush(g, k, k2); }
  for (const c of tiles.values()) { const d = Math.max(Math.abs(c.x - cx), Math.abs(c.z - cz)); if (c.hi) c.hi.visible = d < 30; if (c.lo) c.lo.visible = !(c.hi && c.hi.visible) && d < 100; }
  for (const o of zones) o.g.visible = Math.hypot(o.x - cx, o.z - cz) < o.r;
}
const WHITE = new THREE.Color(1, 1, 1);
const spread = (kitv, list, o = {}) => kitv.forEach((v, i) => scatter(v, list.filter(e => e.v % kitv.length === i), { ...o, lo: o.lo?.[i] }));
// รุ่นเบาใช้วัสดุเดียวกับรุ่นเต็ม
const dress = (lo, hi) => { const ms = {}; hi.forEach(v => v.parts.forEach(p => ms[p.m.name] = p.m)); lo.forEach(v => v.parts.forEach(p => p.m = ms[p.m.name] || p.m)); return lo; };

// พื้นดินแบ่งแผ่นละ 20 ม. ใกล้ละเอียด ไกลหยาบ มีชายพับลงกันรอยต่อ
const tiles = new Map(), zones = [], TS = 20, ss = (a, b, v) => { v = Math.min(1, Math.max(0, (v - a) / (b - a))); return v * v * (3 - 2 * v); };
seen.at = (x, z) => { const t = tiles.get(Math.round(x / TS) * 1000 + Math.floor(z / TS)), g = t?.hi?.geometry; if (!g) return height(x, z); const P = g.attributes.position.array, S = Math.round(Math.sqrt(P.length / 3)), e = TS / (S - 3), a = (x - t.x + TS / 2) / e + 1, b = (z - t.z + TS / 2) / e + 1, i = Math.min(S - 3, Math.max(1, Math.floor(a))), j = Math.min(S - 3, Math.max(1, Math.floor(b))), u = a - i, v = b - j, k = (j * S + i) * 3 + 1, n = S * 3;
  return u + v < 1 ? P[k] + (P[k + 3] - P[k]) * u + (P[k + n] - P[k]) * v : P[k + n + 3] + (P[k + n] - P[k + n + 3]) * (1 - u) + (P[k + 3] - P[k + n + 3]) * (1 - v); };
function* tile(cx, cz, N) {
  const S = N + 3, e = TS / N, H = new Float32Array(S * S), P = new Float32Array(S * S * 3), Nn = new Float32Array(S * S * 3), w = new Float32Array(S * S * 2), X = i => cx - TS / 2 + (Math.min(N + 1, Math.max(1, i)) - 1) * e, Z = j => cz - TS / 2 + (Math.min(N + 1, Math.max(1, j)) - 1) * e;
  for (let j = 0; j < S; j++) for (let i = 0; i < S; i++) H[j*S+i] = height(cx - TS / 2 + (i - 1) * e, cz - TS / 2 + (j - 1) * e), i === S - 1 && (yield);
  for (let j = 0; j < S; j++, yield) for (let i = 0; i < S; i++) { const k = j * S + i, a = Math.min(N + 1, Math.max(1, i)), b = Math.min(N + 1, Math.max(1, j)), q = b * S + a, x = X(i), z = Z(j), d = z < -302 && z > -432 ? z < -408 && H[q] > .7 + noise(x, z) * .5 ? 1.2 : Math.min(bank(x, z), gravel(x, z)) : bank(x, z), sk = a !== i || b !== j;
    P[k*3] = x; P[k*3+1] = H[q] - (sk ? .5 : 0); P[k*3+2] = z; const nx = (H[q-1] - H[q+1]) / (2*e), nz = (H[q-S] - H[q+S]) / (2*e), l = 1 / Math.hypot(nx, 1, nz); Nn[k*3] = nx * l; Nn[k*3+1] = l; Nn[k*3+2] = nz * l;
    w[k*2] = 1 - ss(-.15, .42, d + (noise(x*2.3, z*2.3) - .5) * .8); w[k*2+1] = ss(.34, .56, fbm(x*.55 + 9, z*.55) + .1 * Math.exp(-Math.max(d, 0) * .4)) ; { const v = worn(x, z); if (v < 1.5) { const e = v + (noise(x * 2.2, z * 2.2) - .5) * .4; w[k*2+1] = Math.max(w[k*2+1], .95) * ss(.36, .95, e) - .9 * ss(.52, .16, e); if (e < .8) w[k*2] *= ss(.4, .8, e); } else if (v < 4) w[k*2+1] = Math.max(w[k*2+1], .95 * ss(4, 2.2, v)); } if (kindAt('m', x, z) && worn(x, z) > 1.2) w[k*2+1] = Math.max(w[k*2+1], .8); }
  const ix = []; for (let j = 0; j < S - 1; j++) for (let i = 0; i < S - 1; i++) { const a = j * S + i; ix.push(a, a + S, a + 1, a + 1, a + S, a + S + 1); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.BufferAttribute(Nn, 3)); g.setAttribute('w', new THREE.BufferAttribute(w, 2)); g.setIndex(ix); g.computeBoundingSphere(); return g;
}
async function terrain(T) {
  const m = new THREE.MeshStandardMaterial({ roughness: 1 }); m.defines = { ...m.defines, CLIFF: 1 };
  m.onBeforeCompile = s => {
    s.uniforms.uWet = wetU; ['leaf', 'moss', 'peb', 'rock'].forEach(k => { for (const c of 'dna') s.uniforms[k + c] = { value: T[k][c] }; });
    s.vertexShader = 'attribute vec2 w;varying vec2 vW;varying vec3 vP,vNw;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvW=w;vP=position;vNw=normal;');
    s.fragmentShader = 'varying vec2 vW;varying vec3 vP,vNw;uniform float uWet;uniform sampler2D leafd,leafn,leafa,mossd,mossn,mossa,pebd,pebn,peba;vec3 gN,gA;\n#ifdef CLIFF\nuniform sampler2D rockd,rockn;\n#endif\n' + s.fragmentShader
      .replace('#include <map_fragment>', `
        vec2 p=vP.xz; mat2 r=mat2(.8,.6,-.6,.8); vec2 pr=r*p;
        float k=smoothstep(.35,.65,texture2D(mossa,p*.037).g);
        vec3 L=mix(texture2D(leafd,p*.55).rgb,texture2D(leafd,pr*.41).rgb,k), M=mix(texture2D(mossd,p*.6).rgb,texture2D(mossd,pr*.43).rgb,k), B=texture2D(pebd,p*.62).rgb; B=mix(vec3(dot(B,vec3(.33))),B,.4)*vec3(1.18,.97,.62);
        M=M*M*vec3(.62,.95,.30)*2.3; L*=vec3(.95,.86,.75)*1.25;
        float lb=dot(B,vec3(.33)),lm=dot(M,vec3(.33)),ll=dot(L,vec3(.33));
        float wb=smoothstep(.35,.65,vW.x+(lb-.25)*.7), wm=smoothstep(.35,.65,vW.y+(lm-ll)*1.2);
        vec3 c=mix(mix(L,M,wm),B,wb);
        vec3 nL=texture2D(leafn,p*.55).xyz*2.-1., nL2=texture2D(leafn,pr*.41).xyz*2.-1.; nL2.xy=nL2.xy*mat2(.8,-.6,.6,.8); nL=mix(nL,nL2,k);
        vec3 nM=texture2D(mossn,p*.6).xyz*2.-1., nB=texture2D(pebn,p*.62).xyz*2.-1.;
        float nr=smoothstep(3.2,.7,distance(vP,cameraPosition)); if(nr>0.){float d1=dot(texture2D(leafd,p*2.9).rgb,vec3(.33)),d0=dot(texture2D(leafd,p*2.9,7.).rgb,vec3(.33));c*=mix(1.,clamp(d1/max(d0,.01),.45,1.7),nr*.65);} // พื้นใกล้ตามาก (ระดับจิ้งจอก) เพิ่มรายละเอียดเล็ก
        gN=mix(mix(nL*vec3(1.5,1.5,1.),nM,wm),nB*vec3(.8,.8,1.),wb);
        gA=mix(mix(texture2D(leafa,p*.55).rgb,texture2D(mossa,p*.6).rgb,wm),texture2D(peba,p*.62).rgb,wb);
        float pt=smoothstep(.05,.75,-vW.y+(lb-.25)*.5); if(pt>0.){float g1=dot(texture2D(pebd,pr*1.7).rgb,vec3(.33)),g2=dot(texture2D(pebd,p*.23).rgb,vec3(.33));c=mix(c,vec3(.215,.150,.092)*(.45+1.5*g1)*(.75+.8*g2),pt*.85);gN=mix(gN,nB*vec3(.45,.45,1.),pt*.7);gA=mix(gA,vec3(.95,.92,0.),pt*.7);} // ทางดินที่ถูกเหยียบจนแน่น (w.y ติดลบ)
        #ifdef CLIFF
        vec3 vn=normalize(vNw); float st=smoothstep(.80,.62,vn.y+(lb-.25)*.25); if(st>0.){ vec3 aw=pow(abs(vn),vec3(4.));aw/=aw.x+aw.y+aw.z; // ผาหิน ฉายลายสามทิศ
          vec3 R=texture2D(rockd,vP.zy*.28).rgb*aw.x+texture2D(rockd,vP.xz*.28).rgb*aw.y+texture2D(rockd,vP.xy*.28).rgb*aw.z; float rl=dot(R,vec3(.33)); R=mix(vec3(rl),R,.35)*.62;
          float ms=smoothstep(.35,.7,vn.y+texture2D(mossd,p.yx*.13+vP.y*.2).g*.9+(rl-.3)*.8); R=mix(R,M,ms*.85);
          vec3 rn=(texture2D(rockn,vP.zy*.28).xyz*aw.x+texture2D(rockn,vP.xz*.28).xyz*aw.y+texture2D(rockn,vP.xy*.28).xyz*aw.z)*2.-1.; c=mix(c,R,st); gN=mix(gN,vec3(rn.xy*1.6,1.),st); gA=mix(gA,vec3(.95,.72,0.),st); }
        #endif
        float wet=max(smoothstep(.22,.02,vP.y),uWet*.7); c*=mix(1.,.45,wet); gA.g=mix(gA.g,.55,wet*.8);
        diffuseColor.rgb=c*(.35+.65*gA.r);`)
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor=gA.g;')
      .replace('#include <normal_fragment_maps>', 'vec3 nw=normalize(normalize(vNw)*gN.z+vec3(gN.x,0.,-gN.y)); normal=normalize((viewMatrix*vec4(nw,0.)).xyz);');
  };
  m.side = m.shadowSide = THREE.FrontSide;
  ground = m;
}
let ground;
// ลำต้นสูง: เปลือกไม้สแกน โคนบาน มีร่องราก มอสด้านล่าง
function trunkGeo(seed) {
  const R = 18, H = 26, g = new THREE.CylinderGeometry(1, 1, 1, R, H, true), P = g.attributes.position, U = g.attributes.uv;
  for (let i = 0; i < P.count; i++) { const v = P.getY(i) + .5, a = U.getX(i) * Math.PI * 2, y = Math.pow(v, 1.8) * 24 - .5, cy = Math.max(0, y);
    const root = Math.exp(-cy * 1.9) * (.75 + .55 * Math.sin(a * 5 + seed) + .3 * Math.sin(a * 3 + seed * 2.3)); const r = (.34 * (1 - y / 30)) * (1 + root * .75 + (noise(Math.cos(a) * 1.5 + seed * 7, y * .9 + Math.sin(a) * 1.5) - .5) * .14);
    const bx = Math.sin(y * .13 + seed) * .22 - Math.sin(seed) * .22; P.setXYZ(i, Math.cos(a) * r + bx, y, Math.sin(a) * r); U.setXY(i, U.getX(i) * 2, y * .62); }
  { const I = g.index.array; for (let i = 0; i < I.length; i += 3) [I[i + 1], I[i + 2]] = [I[i + 2], I[i + 1]]; } // วนมุมสลับจากทรงเดิม ต้องกลับด้าน ไม่งั้นเห็นด้านในลำต้น
  g.computeVertexNormals(); return g;
}
// ---------- สร้างโลกเฉพาะรอบตัว: แบ่งงานเป็นชิ้นเล็ก ทำทีละนิดทุกเฟรม ----------
const species = [], jobs = new Map(); let queue = [], qx = 1e9, qz = 0;
// ชนิดของต้นเล็ก: สุ่มจากเลขช่อง จึงได้ต้นเดิมทุกครั้งที่กลับมา
function grow(kitv, dens, seed, m, fn, o) { const gs = kitv.map((v, i) => makeGroup(v, o.cap || CAP, { ...o, lo: o.lo?.[i] })); species.push({ gs, dens, seed, m, fn: (x, z, b, q) => { const o = fn(x, z, b, q); return !inHollow(x, z) && Math.hypot(x - DEAD[0], z - DEAD[1]) > 1.9 && !trod.has(trodKey(x, z)) && o; }, far: o.far, done: new Set() }); }
let free;
function* plant(s, i, j, key) { const o = [], q = rng((i * 73856093 ^ j * 19349663 ^ s.seed * 83492791) >>> 0); for (let a = 0; a < 4; a++, yield) for (let b = 0; b < 4; b++) { const X = i * CELL + a * 2, Z = j * CELL + b * 2, D = s.dens(bank(X + 1, Z + 1), X + 1, Z + 1) * 4; let n = Math.floor(D) + (q() < D % 1 ? 1 : 0); const cliff = n && Z < -285 && steep(X + 1, Z + 1) > 1.5;
      while (n-- > 0) { const x = X + q() * 2, z = Z + q() * 2, d = bank(x, z); if (d < .15 || cliff || worn(x, z) < .42 + .14 * Math.sin(x * 5 + z * 7) || bare(x, z) || (z < -299 && z > -322 && Math.abs(x - forkX(z)) < .7) || (z < -304 && z > -432 && (onRun(x, z, .75) || (gravel(x, z) < .4 && q() < .8))) || !free(x, z, s.m)) continue; const e = s.fn(x, z, d, q); if (e) o.push({ x, z, y: height(x, z) - .02, ry: q() * 6.3, v: Math.floor(q() * 97), ...e }); } }
  s.gs.forEach((g, k) => fillCell(g, key, o.filter(e => e.v % s.gs.length === k))); }
function* ground1(t, hi) { const wall = t.z < -285 && (Math.abs(t.x - streamX(t.z)) < 34 || t.z < FALLS.z + 24 || (t.x < 0 && Math.abs(t.z - FALLS.terrace) < 22)), wet = wall || Math.min(...[-10, -5, 0, 5, 10].map(o => Math.abs(t.x - streamX(t.z + o)) - streamW(t.z + o))) < 12 || (t.z < -20 && t.z > -304 && t.x > -7 && t.x < 41) || (t.z < -285 && t.x < 0 && DETOUR.some(q => Math.abs(q[0] - t.x) < 14 && Math.abs(q[1] - t.z) < 14)), g = yield* tile(t.x, t.z, hi ? wet ? 68 : 30 : wet ? 20 : 9), me = new THREE.Mesh(g, ground); me.receiveShadow = me.castShadow = true; me.visible = false; scene.add(me); t[hi ? 'hi' : 'lo'] = me; }
function plan(x, z) { qx = x; qz = z; if (z < -560) { queue = []; jobs.clear(); return; } /* ในถ้ำไม่มีพื้นป่า */ const L = [], add = (id, d, make) => L.push({ id, d, make }), lim = QL.near > 1 ? 1.6 : 1;
  for (let i = Math.round((x - 130) / TS); i <= Math.round((x + 130) / TS); i++) for (let j = Math.floor((z - 130) / TS); j <= Math.floor((z + 130) / TS); j++) { const cx = i * TS, cz = j * TS + 10, d = Math.max(Math.abs(cx - x), Math.abs(cz - z)); if (d > 116) continue; const k = i * 1000 + j; let t = tiles.get(k); if (!t) tiles.set(k, t = { x: cx, z: cz }); if (!t.lo) add('L' + k, d * .5, () => ground1(t, 0)); if (!t.hi && d < 46) add('H' + k, d, () => ground1(t, 1)); }
  species.forEach((s, n) => { const R = s.far * lim * QL.dist + 12, r = Math.ceil(R / CELL), I = Math.floor(x / CELL), J = Math.floor(z / CELL); for (let a = -r; a <= r; a++) for (let b = -r; b <= r; b++) { const i = I + a, j = J + b, d = Math.hypot((i + .5) * CELL - x, (j + .5) * CELL - z), k = i * 1000 + j; if (d < R && !s.done.has(k)) add('P' + n + ',' + k, d + 4, () => plant(s, i, j, k)); }
    for (const k of s.done) { const i = Math.round(k / 1000), j = k - i * 1000; if (Math.hypot((i + .5) * CELL - x, (j + .5) * CELL - z) > R + 30) { s.done.delete(k); for (const g of s.gs) { const c = g.cells.get(k); if (c) { g.n -= c.n; g.cells.delete(k); } } } } });
  for (const [k, t] of tiles) if (Math.max(Math.abs(t.x - x), Math.abs(t.z - z)) > 165) { for (const me of [t.lo, t.hi]) if (me) { scene.remove(me); me.geometry.dispose(); } tiles.delete(k); }
  queue = L.sort((a, b) => a.d - b.d); const keep = new Set(L.map(q => q.id)); for (const k of jobs.keys()) if (!keep.has(k)) jobs.delete(k); }
// คืน true เมื่อมีของใหม่ (ต้อง cull ใหม่) · ms = เวลาที่ให้ใช้ในเฟรมนี้
function stream(x, z, ms = 3) { if (Math.hypot(x - qx, z - qz) > 4) plan(x, z); if (!queue.length) return false; const t0 = performance.now(); let any = false; while (queue.length && performance.now() - t0 < ms) { const q = queue[0]; let g = jobs.get(q.id); if (!g) jobs.set(q.id, g = q.make()); let e; do e = g.next(); while (!e.done && performance.now() - t0 < ms); if (e.done) { jobs.delete(q.id); queue.shift(); any = true; if (q.id[0] === 'P') { const [n, k] = q.id.slice(1).split(','); species[n].done.add(+k); } } } return any; }
const fill = () => { plan(camera.position.x, camera.position.z); stream(qx, qz, 1e9); };
// ต้นไม้ไม่ขึ้นบนผาชัน ในหุบ และแนวสะพานกับขอนไม้
const badSlope = (x, z) => z < -285 && (atFork(x, z) || steep(x, z) > .8 || ((Math.abs(z - FALLS.bridge) < 2.6 || Math.abs(z - FALLS.log) < 2.4) && Math.abs(x) < 16) || (x > 0 && x < 15 && z > FALLS.z && z < -386) || (Math.abs(x) < 15 && height(x, z) < 4.2 && z < -325));
async function build() {
  const [sky, leaf, moss, peb, bk, fir, firLow, fern, rA, rB, log, stump, roots, gA, gB, shrub, flower, sticks, bark, firFar, fernLo, gALo, gBLo, rALo, rockT] = await Promise.all([
    new RGBELoader().loadAsync(A + 'sky.hdr'), set3('forest_leaves_03'), set3('forrest_ground_01'), set3('ganges_river_pebbles'), set3('bark_brown_02'),
    kit('fir', { sway: .02, trans: .5 }), kit('firLow', { sway: .012, trans: .5 }), kit('fern', { sway: .12, trans: .75 }), kit('rocksA'), kit('rocksB'), kit('log'), kit('stump'), kit('roots'), kit('grassA', { sway: .2, trans: .7 }), kit('grassB', { sway: .2, trans: .7 }), kit('shrub', { sway: .08, trans: .7 }), kit('flower', { sway: .1, trans: .6 }), kit('sticks'), kit('bark'), kit('firFar'), kit('fernLo', {}), kit('grassALo', {}), kit('grassBLo', {}), kit('rocksLo'), set3('rock_face_03')].map(step));
  dress(firFar, firLow); dress(fernLo, fern); dress(gALo, gA); dress(gBLo, gB); dress(rALo, rA);
  sky.mapping = THREE.EquirectangularReflectionMapping; scene.background = scene.environment = sky; const rot = Q.has('rot') ? +Q.get('rot') : 0;
  // หมุนท้องฟ้าให้ดวงอาทิตย์ในภาพตรงกับแสง
  const az = (629 / 1024 - .5) * Math.PI * 2, want = Math.atan2(sunDir.z, sunDir.x); scene.backgroundRotation.y = scene.environmentRotation.y = az - want + rot;
  scene.environmentIntensity = .8; scene.backgroundIntensity = 1.3;
  await terrain({ leaf, moss, peb, rock: rockT });
  for (const [k, a, wet] of [[rA, .95, 1], [rB, .7, 1], [log, .6, 0], [stump, .75, 0], [roots, .5, 0]]) for (const v of k) for (const p of v.parts) mossy(p.m, moss, a, wet);
  const r = rng(11), col = (h, s, l) => new THREE.Color(1 + (r() - .5) * h, 1 + (r() - .5) * s, 1 + (r() - .5) * l), at = (x, z, dy = 0) => ({ x, z, y: height(x, z) + dy });
  const slopeRot = (x, z) => { const e = .3; return { rx: Math.atan2(height(x, z + e) - height(x, z - e), 2 * e), rz: -Math.atan2(height(x + e, z) - height(x - e, z), 2 * e) }; };
  // หินมอสริมน้ำ
  const rocks = [], small = [], solid = makeSolids();
  const rock = (x, z, s, v, dy = -.25, ry = r() * 6.3) => { const c = .85 + r() * .25; (v < 6 ? rocks : small).push({ ...at(x, z, dy * s), s, ry, v: v % 6, c: new THREE.Color(c, c, c) }); solid.push([x, z, s * .9]); };
  const X = streamX, W = streamW;
  rock(X(1.5) - W(1.5) - .55, 1.3, .62, 0, -.35); rock(X(-1.8) + W(-1.8) + .35, -1.8, .55, 3, -.5); rock(X(-4) - W(-4) - .2, -4.2, .8, 4, -.45); rock(X(-7) + W(-7) + .5, -7.2, .95, 1, -.4); rock(X(-9.5) - W(-9.5) - .7, -10, 1.1, 5, -.4); rock(X(-13) + .5, -13.5, .55, 2, -.4); rock(X(-16) + W(-16), -16, 1.2, 0, -.4);
  for (let i = 0; i < 70; i++) { const z = 6 - i * .62, sd = r() < .5 ? -1 : 1, x = X(z) + sd * (W(z) + (r() - .6) * .9), s = .12 + Math.pow(r(), 2.2) * .42; small.push({ ...at(x, z, -.22 * s), s, ry: r() * 6.3, rx: (r() - .5) * .4, v: i, c: col(.1, .1, .3) }); if (s > .3) solid.push([x, z, s]); }
  for (let i = 0; i < 26; i++) { const z = 3 - r() * 26, x = X(z) + (r() - .5) * W(z) * 1.4; small.push({ ...at(x, z, -.05), s: .08 + r() * .17, ry: r() * 6.3, rx: r(), v: i, c: col(.05, .05, .2).multiplyScalar(.7) }); }
  for (let i = 0; i < 26; i++) { const x = (r() - .5) * 60, z = -r() * 60 + 4; if (bank(x, z) < 3) continue; rocks.push({ ...at(x, z, -.4), s: .5 + r() * .9, ry: r() * 6.3, v: i, c: WHITE }); solid.push([x, z, 1.4]); }
  // หินใหญ่ขวางลำธารตรงที่น้ำออกนอกร่องทางบทที่ 1 (lane) ให้เห็นเหตุผลว่าทำไมไปต่อไม่ได้
  { const q = rng(515); for (const z0 of [14, -20.5, -142]) for (let i = -2; i <= 2; i++) { const z = z0 + (q() - .5) * 1.1, x = X(z0) + i * (W(z0) + 1.4) * .5, s = 1.15 + q() * .55; rocks.push({ ...at(x, z, -.28 * s), s, sy: 1.25 + q() * .3, ry: q() * 6.3, v: i + 2, c: WHITE }); solid.push([x, z, s * 1.05]); } }
  { const q = rng(77), R2 = (a, b) => a + q() * (b - a); // ส่วนที่ขยายจากฉากแรก ใช้ตัวสุ่มแยก ฉากแรกจึงเหมือนเดิม
    for (let i = 0; i < 260; i++) { const z = R2(-37, -200), sd = q() < .5 ? -1 : 1, x = X(z) + sd * (W(z) + (q() - .6) * .9), s = .12 + Math.pow(q(), 2.2) * .5; small.push({ ...at(x, z, -.22 * s), s, ry: q() * 6.3, rx: (q() - .5) * .4, v: i, c: WHITE }); if (s > .3) solid.push([x, z, s]); }
    for (let z = -22; z > -200; z -= R2(3, 7)) { const sd = q() < .5 ? -1 : 1, s = R2(.45, 1.2), x = X(z) + sd * (W(z) + R2(-.1, .9)); rocks.push({ ...at(x, z, -.4 * s), s, ry: q() * 6.3, v: Math.floor(q() * 6), c: WHITE }); solid.push([x, z, s * .9]); }
    for (let i = 0; i < 150; i++) { const x = R2(-90, 90), z = R2(-68, -200); if (bank(x, z) < 3 || inPlace(1, x, z, 1) || inPlace(2, x, z)) continue; const s = R2(.4, 1.4); rocks.push({ ...at(x, z, -.4 * s), s, ry: q() * 6.3, v: i, c: WHITE }); solid.push([x, z, s * 1.2]); }
    const G = PLACES[3]; for (let i = 0; i < 26; i++) { const a = i * 2.4, d = 2.6 + Math.sqrt(i / 26) * 8.5, x = G.x + Math.cos(a) * d, z = G.z + Math.sin(a) * d, s = R2(.7, 2.3); if (solid.near(x, z, o => Math.hypot(o[0] - x, o[1] - z) < o[2] + s * .8 + .5)) continue; rocks.push({ ...at(x, z, -.35 * s), s, ry: q() * 6.3, v: i, c: WHITE }); solid.push([x, z, s * 1.25]); } }
  const WX = 330, Z0 = 120, Z1 = -500, core = (x, z) => Math.abs(x) < 95 && z < 66 && z > -204, clearing = (x, z, m = 0) => kindAt('mrg', x, z, m) || inPlace(3, x, z);
  { const q = rng(401), R2 = (a, b) => a + q() * (b - a); // หินทั่วแผนที่ใหญ่
    for (let i = 0; i < 420; i++) { const z = R2(-200, FALLS.z + 8), sd = q() < .5 ? -1 : 1, s = .12 + Math.pow(q(), 2.2) * .5, x = X(z) + sd * (W(z) + (q() - .6) * .9), e = { ry: q() * 6.3, rx: (q() - .5) * .4 }; if (s > .2 && onRun(x, z, 1 + s)) continue; small.push({ ...at(x, z, -.22 * s), s, ...e, v: i, c: WHITE }); if (s > .3) solid.push([x, z, s]); }
    for (let z = -200; z > -345; z -= R2(3, 7)) { const sd = q() < .5 ? -1 : 1, s = R2(.45, 1.2), x = X(z) + sd * (W(z) + R2(-.1, .9)), ry = q() * 6.3, v = Math.floor(q() * 6); if (onRun(x, z, 1.2 + s)) continue; rocks.push({ ...at(x, z, -.4 * s), s, ry, v, c: WHITE }); solid.push([x, z, s * .9]); }
    for (let i = 0; i < 2300; i++) { const x = R2(-WX, WX), z = R2(Z1, Z0); if (core(x, z) || bank(x, z) < 3 || clearing(x, z, 1) || badSlope(x, z)) continue; const s = R2(.4, 1.4) * (q() < .06 ? 2 : 1); rocks.push({ ...at(x, z, -.4 * s), s, ry: q() * 6.3, v: i, c: WHITE }); solid.push([x, z, s * 1.2]); }
    const G = PLACES[5]; for (let i = 0; i < 9; i++) { const a = i / 9 * 6.283, x = G.x + Math.cos(a) * 7.5, z = G.z + Math.sin(a) * 7.5, s = R2(1.1, 1.6); rocks.push({ ...at(x, z, -.3), s, sy: 1.9, ry: a, v: i % 2 ? 1 : 4, c: WHITE }); solid.push([x, z, s * 1.1]); } }
  { const q = rng(1201), R2 = (a, b) => a + q() * (b - a), D = HOME.den; // ทุ่งบ้านเกิด: หินริมน้ำ หินรอบทุ่ง และหินใหญ่บังลมหลังที่นอน
    for (let i = 0; i < 90; i++) { const z = R2(122, 238), sd = q() < .5 ? -1 : 1, s = .12 + Math.pow(q(), 2.2) * .5, x = X(z) + sd * (W(z) + (q() - .6) * .9); if (Math.abs(z - FORD.z) < 5) continue; small.push({ ...at(x, z, -.22 * s), s, ry: q() * 6.3, rx: (q() - .5) * .4, v: i, c: WHITE }); if (s > .3) solid.push([x, z, s]); }
    for (const [a, d, s, v] of [[.0, 1.9, 1.5, 1], [.75, 2.3, 1.1, 4], [-.8, 2.2, 1.0, 5]]) { const x = D.x + Math.sin(D.face + a) * d, z = D.z + Math.cos(D.face + a) * d; rocks.push({ ...at(x, z, -.3 * s), s, ry: a * 3 + 1, v, c: WHITE }); solid.push([x, z, s * .9]); }
    for (let i = 0; i < 60; i++) { const x = R2(-60, 85), z = R2(122, 240), s = R2(.4, 1.5); if (bank(x, z) < 3 || atFord(x, z) || Math.hypot(x - HOME.x, z - HOME.z) < 19) continue; rocks.push({ ...at(x, z, -.4 * s), s, ry: q() * 6.3, v: i, c: WHITE }); solid.push([x, z, s * 1.2]); } }
  // ฉาก 2-5 บทที่ 1: กองหินน้ำหลากสองข้างขอนกลวง · บันไดหิน · ชะง่อนหลบฝน (solid ใส่ทีหลังปลูกต้นไม้ ป่าเดิมจึงไม่เปลี่ยน)
  for (const L of [rocks, small]) for (let i = L.length; i--;) if (cleared(L[i].x, L[i].z)) L.splice(i, 1); // หินที่บังทางลงจากยอด (solid เอาออกทีหลังปลูก ป่าเดิมจึงไม่เปลี่ยน)
  const late = []; { const c = new THREE.Color(.92, .95, .9), cap = (x, z, top, v, s, ry, sink = .4) => { const h = Math.min(height(x, z), height(x + .7, z), height(x - .7, z), height(x, z + .7), height(x, z - .7)) - sink; rocks.push({ x, z, y: h, s, sy: (top - h) / (rA[v].size.y * s), ry, v, c }); late.push([x, z, s * .9]); };
    for (const [x, z, v, s, ry, up] of [[3.0, -20.6, 0, .95, 1.4, 1.7], [4.55, -21.5, 1, .82, .4, 1.35], [7.55, -20.7, 4, .8, 1.2, 1.4], [8.9, -21.6, 3, .8, 1.7, 1.9], [4.6, -19.6, 5, .5, 2, .8], [7.4, -22.4, 2, .5, .6, .8]]) cap(x, z, height(x, z) + up, v, s, ry);
    for (const [x, z, top, v, s, ry] of [...STAIR, ...STONES, RUSE, ...WALLS]) cap(x, z, top, v, s, ry);
    { const q = rng(3301), n = STAIR.length - 1; STAIR.slice(0, n).forEach(([x, z, top, , s], i) => { const [ax, az] = STAIR[Math.max(0, i - 1)], [bx, bz] = STAIR[i + 1], a0 = Math.atan2(bx - ax, bz - az), g = height(x, z), H = top - g; for (const [w, r, u, k] of [[1.35, 1.05, .52, 1.15], [-1.35, 1.0, .44, 1.05], [2.3, .95, .3, .8], [-2.2, 1.1, .26, .75]]) { const a = a0 + w + (q() - .5) * .4, d = s * r + .12, X = x + Math.sin(a) * d, Z = z + Math.cos(a) * d; if (STAIR.some((o, j) => j !== i && Math.hypot(o[0] - X, o[1] - Z) < o[4] + .55) || Math.hypot(X - 18.9, Z + 64.6) < 1.4) continue; const S = k * (.62 + H * .16); rocks.push({ x: X, z: Z, y: height(X, Z) - S * .35, s: S, sy: Math.max(.8, H * u * 1.3 / (rA[(i + 3) % 6].size.y * S)), ry: q() * 6.3, rx: (q() - .5) * .3, rz: (q() - .5) * .3, v: (i * 2 + (w > 0 ? 1 : 4)) % 6, c }); late.push([X, Z, S * .85]); } }); } /* ก้อนฐานรอบ ๆ ให้เป็นกองหินถล่ม ไม่ใช่เสา */ { const [x, z, top] = STAIR[STAIR.length - 1], v = 0, s = 1.2, sy = .40; rocks.push({ x: x + .06, z: z + .04, y: top + .06 - rA[v].size.y * s * sy, s, sy, ry: .9, v, c }); late.push([x + .06, z + .04, s * .9]); } /* แผ่นหินราบบนยอด ให้ที่นอนวางได้ */
    for (const [x, z, a] of SHELTER) { const g = height(x, z), S = Math.sin(a), C = Math.cos(a); rocks.push({ x: x - S * .3, z: z - C * .3, y: Math.min(g, height(x - S * 2, z - C * 2) + .35) + .66, s: 1.35, sy: .6, ry: a, rx: -.34, rz: .06, v: 3, c }); /* แผ่นหินเอียงพิงก้อนข้าง ๆ */ for (const [f, r, v, s, h] of [[-.35, -1.75, 1, .78, 1.05], [-.5, 1.8, 0, .62, .9], [.75, 2.2, 5, .42, .4]]) { const X = x + S * f + C * r, Z = z + C * f - S * r; cap(X, Z, g + h, v, s, a + r); } } }
  spread(rA, rocks, { lo: rALo, loAt: 12, hit: 1 }); spread(rB, small, { far: 38, hit: 1 });
  // ขอนล้มพาดลำธาร + ตอไม้
  { const z = -8.6, x = X(z); scatter(log[0], [{ x: x + .2, y: .22, z, s: 1.5, ry: .38, rz: .07, c: new THREE.Color(.75, .78, .68) }]); solid.push([x + 2.6, z - .9, .9], [x - 2.6, z + 1, .9]); }
  scatter(stump[0], [{ ...at(X(-3) + W(-3) + 2.2, -3.6, -.08), s: .75, ry: 1.1 }]); solid.push([X(-3) + W(-3) + 2.2, -3.6, .8]);
  // ลำต้นใหญ่ + ยอด
  const bm = new THREE.MeshStandardMaterial({ map: bk.d, normalMap: bk.n, roughnessMap: bk.a, aoMap: bk.a, normalScale: new THREE.Vector2(1.5, 1.5) });
  bm.onBeforeCompile = s => { s.vertexShader = 'varying float vH;varying vec3 vWN;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvH=position.y;vWN=mat3(instanceMatrix)*normal;');
    s.fragmentShader = 'varying float vH;varying vec3 vWN;\n' + s.fragmentShader.replace('#include <map_fragment>', '#include <map_fragment>\nfloat lu=dot(diffuseColor.rgb,vec3(.33));float ms=smoothstep(.25,.75,exp(-max(vH,0.)*.55)*1.1+vWN.x*.22+(lu-.18)*1.1);diffuseColor.rgb=mix(pow(diffuseColor.rgb,vec3(1.25))*vec3(1.75,1.55,1.42),vec3(.10,.15,.03)*(.35+lu*4.),ms*.62);'); };
  const trees = [], placed = [[X(-2) - W(-2) - 2.7, -2.6], [X(-6) + W(-6) + 3.1, -6.6], [X(-11) - W(-11) - 2.2, -12.4], [X(-14) + W(-14) + 1.7, -14.8], [X(-20) - W(-20) - 1.6, -21]];
  placed.forEach(p => trees.push(p)); for (let i = 0, n = 0; i < 4000 && n < 105; i++) { const x = (r() - .5) * 100, z = 22 - r() * 92; if (bank(x, z) < 1.8 || (Math.hypot(x - 1, z - 5) < 6) || badSlope(x, z)) continue; if (trees.some(t => Math.hypot(t[0] - x, t[1] - z) < 3.6)) continue; trees.push([x, z]); n++; }
  { const q = rng(91), tg = makeSolids(); tg.push(...trees); const hero = trees.length; for (let i = 0, n = 0; i < 9000 && n < 560; i++) { const x = (q() - .5) * 190, z = 66 - q() * 272; if ((z > -72 && z < 24 && Math.abs(x) < 51) || bank(x, z) < 1.8 || badSlope(x, z) || inPlace(1, x, z, 1) || inPlace(2, x, z) || (inPlace(3, x, z) && q() < .8) || solid.near(x, z, o => Math.hypot(o[0] - x, o[1] - z) < o[2] + .5) || tg.near(x, z, t => Math.hypot(t[0] - x, t[1] - z) < 3.6)) continue; trees.push([x, z]); tg.push([x, z]); n++; } }
  { const q = rng(907), tg = makeSolids(); tg.push(...trees); for (let i = 0, n = 0; i < 40000 && n < 3900; i++) { const x = (q() - .5) * 2 * WX, z = Z0 - q() * (Z0 - Z1); if (core(x, z) || bank(x, z) < 1.8 || clearing(x, z, 1) || (kindAt('l', x, z) && q() < .75) || badSlope(x, z) || solid.near(x, z, o => Math.hypot(o[0] - x, o[1] - z) < o[2] + .5) || tg.near(x, z, t => Math.hypot(t[0] - x, t[1] - z) < 3.6)) continue; trees.push([x, z]); tg.push([x, z]); n++; } }
  const r0 = r, homeT = trees.length, qh = rng(1307); { const tg = makeSolids(); tg.push(...trees.filter(t => t[1] > 100)); for (let i = 0, n = 0; i < 6000 && n < 330; i++) { const x = (qh() - .5) * 230, z = 121 + qh() * 130; if (bank(x, z) < 2 || atFord(x, z) || kindAt('m', x, z, 1) || solid.near(x, z, o => Math.hypot(o[0] - x, o[1] - z) < o[2] + .5) || tg.near(x, z, t => Math.hypot(t[0] - x, t[1] - z) < 3.6)) continue; trees.push([x, z]); tg.push([x, z]); n++; } } // ป่ารอบทุ่งบ้านเกิด ใช้ตัวสุ่มแยก ป่าเดิมจึงไม่เปลี่ยน
  const tv = [0, 1, 2, 3].map(() => []), crowns = [];
  trees.forEach(([x, z], i) => { const own = i >= homeT, r = own ? qh : r0, s = .75 + r() * .55, o = { ...at(x, z), s, ry: r() * 6.3, rz: (r() - .5) * .05, v: i, c: own ? WHITE : col(.1, .1, .3) }; const crown = { x, z, y: o.y + (7 + r() * 5) * s, s: s * (1.7 + r() * .6), ry: r() * 6.3, v: i, c: own ? WHITE : col(.15, .1, .25) };
    solid.push([x, z, s * .75, 1]); if (cleared(x, z)) return; tv[i % 4].push(o);
    crowns.push(crown); });
  for (const [x, z, s, i] of MARKED) { tv[i % 4].push({ ...at(x, z), s, ry: i * 1.7, rz: 0, v: i, c: new THREE.Color(1, 1, 1) }); late.push([x, z, s * .75, 1]); crowns.push({ x, z, y: height(x, z) + 9 * s, s: s * 1.9, ry: i, v: i, c: new THREE.Color(1, 1, 1) }); } // ต้นที่แม่ข่วนไว้
  tv.forEach((l, i) => scatter({ parts: [{ g: trunkGeo(i * 1.7 + .4), m: bm, x: new THREE.Matrix4() }], size: V3(1, 24, 1) }, l, { hit: 1 })); spread(firLow, crowns, { lo: firFar, loAt: 16 });
  { const gs = [[PLACES[2].x, PLACES[2].z, 4.6, 1], [PLACES[7].x - 4.4, PLACES[7].z, 4.2, 2], [PLACES[7].x + 4.6, PLACES[7].z - 2, 5, 4]]; scatter({ parts: [{ g: trunkGeo(5.3), m: bm, x: new THREE.Matrix4() }], size: V3(1, 24, 1) }, gs.map(([x, z, s, ry]) => ({ ...at(x, z, -.3), s, sy: .42, ry, c: new THREE.Color(.95, .95, .9) })), { hit: 1 }); gs.forEach(g => solid.push([g[0], g[1], g[2] * .67, 1]));
    spread(firLow, gs.flatMap(([x, z]) => [0, 1, 2, 3, 4].map(i => ({ x: x + Math.cos(i * 1.26) * 2.6, z: z + Math.sin(i * 1.26) * 2.6, y: height(x, z) + 13 + i % 2 * 3, s: 3, ry: i * 2, v: i, c: WHITE }))), { lo: firFar, loAt: 24 }); }
  { const G = PLACES[9], q = rng(61), L = []; for (let i = 0; i < 11; i++) { const a = i * 2.4, d = 3 + Math.sqrt(i / 11) * 14, x = G.x + Math.cos(a) * d, z = G.z + Math.sin(a) * d, ry = q() * 6.3, s = 1.1 + q() * .7; L.push({ ...at(x, z, .02), s, ry, rz: (q() - .5) * .12, c: new THREE.Color(.75, .78, .68) }); for (const o of [-1.6, -.5, .6, 1.7]) solid.push([x + Math.cos(ry) * o * s, z - Math.sin(ry) * o * s, .5]); } scatter(log[0], L); }
  // ขอนล้มเรียงขนานทางดิน ปลายชี้ไปหาที่นอนหญ้า (เส้นนำสายตา)
  { const L = []; for (const [i, sd, s, tw] of [[5, -1, .62, -.16], [9, -1, .72, -.18], [13, 1, .66, .14]]) { const [x0, z0] = WORN[i], [x1, z1] = WORN[i + 2], l = Math.hypot(x1 - x0, z1 - z0), dx = (x1 - x0) / l, dz = (z1 - z0) / l; let o = 1.5; const ry = Math.atan2(-dz, dx) + sd * tw, pts = o => [-1.6, -.5, .6, 1.7].map(u => [x0 - dz * sd * o + Math.cos(ry) * u * s, z0 + dx * sd * o - Math.sin(ry) * u * s]); while (o < 2.6 && pts(o).some(([x, z]) => solid.near(x, z, q => Math.hypot(q[0] - x, q[1] - z) < q[2] + .3))) o += .15; const x = x0 - dz * sd * o, z = z0 + dx * sd * o, P = pts(o); L.push({ ...at(x, z, -.02), s, ry, rz: Math.atan2(height(...P[3]) - height(...P[0]), 3.3 * s), c: new THREE.Color(.75, .78, .68) }); for (const q of P) solid.push([...q, .32]); } scatter(log[0], L); }
  scatter(roots[0], [{ ...at(placed[1][0] - .3, placed[1][1] + .5, -.35), s: .8, ry: 2.2, c: new THREE.Color(.8, .8, .7) }]);
  // สนอ่อน
  free = (x, z, m) => !solid.near(x, z, o => Math.hypot(o[0] - x, o[1] - z) < o[2] * .75 + m);
  const near = [], farT = []; near.push({ ...at(X(-10) + W(-10) + 4.6, -11), s: .62, ry: 1, v: 0, c: WHITE }, { ...at(X(-6) - W(-6) - 4.2, -7.4), s: .5, ry: 3, v: 1, c: WHITE });
  for (let i = 0, n = 0; i < 900 && n < 75; i++) { const x = (r() - .5) * 80, z = -12 - r() * 55; if (bank(x, z) < 2.5 || !free(x, z, .8)) continue; farT.push({ ...at(x, z, -.1), s: .4 + r() * .8, ry: r() * 6.3, v: i, c: col(.15, .1, .25) }); n++; }
  { const q = rng(33); for (let i = 0, n = 0; i < 4000 && n < 260; i++) { const x = (q() - .5) * 170, z = -60 - q() * 140; if (bank(x, z) < 2.5 || inPlace(1, x, z, -2) || inPlace(2, x, z, -3) || !free(x, z, .8)) continue; farT.push({ ...at(x, z, -.1), s: .4 + q() * .8, ry: q() * 6.3, v: i, c: WHITE }); n++; } }
  { const q = rng(612); for (let i = 0, n = 0; i < 9000 && n < 3300; i++) { const x = (q() - .5) * 2 * WX, z = Z0 - q() * (Z0 - Z1); if ((Math.abs(x) < 85 && z < 0 && z > -200) || bank(x, z) < 2.5 || clearing(x, z, -2) || badSlope(x, z) || !free(x, z, .8)) continue; farT.push({ ...at(x, z, -.1), s: .4 + q() * .8, ry: q() * 6.3, v: i, c: WHITE }); n++; } }
  spread(fir, near, { lo: firLow, loAt: 9 }); spread(firLow, farT.filter(t => !cleared(t.x, t.z) && worn(t.x, t.z) > (t.z < -180 && t.z > -190 ? 4 : 1.2 + t.s)) /* กิ่งสนอ่อนไม่พาดบังทางเดิน */, { lo: firFar, loAt: 16 });
  // เฟิร์น พุ่ม หญ้า เศษไม้ — แน่นใกล้กล้องและริมน้ำ
  const wood = new THREE.MeshStandardMaterial({ map: bk.d, normalMap: bk.n, roughness: .95 }); // กิ่งไม้ในเรื่อง
  const tone = (q, h, g, l) => new THREE.Color(1 + (q() - .5) * h, 1 + (q() - .5) * g, 1 + (q() - .5) * l), mead = (x, z) => kindAt('m', x, z), lawn = (x, z) => z > 130 ? .5 + .5 * ss(HOME.play - 1, HOME.play + 6, Math.min(Math.hypot(x - HOME.x, z - HOME.z), Math.hypot(x - HOME.den.x, z - HOME.den.z) + 7)) : 1, /* หญ้าในทุ่งบ้านเกิดเตี้ย ถูกเหยียบบ่อย */ dell = (x, z) => kindAt('f', x, z);
  grow(fern, (b, x, z) => peek(x, z) ? 0 : mead(x, z) ? .03 : dell(x, z) ? 1.5 : .16 + .95 * Math.exp(-b * .16), 1, .1, (x, z, b, q) => (dell(x, z) || fbm(x * .3 + 4, z * .3) > .38) && { s: .65 + q() * .75, ...slopeRot(x, z), c: tone(q, .25, .12, .3) }, { lo: fernLo, loAt: 4.5, far: 32 });
  const glade = (x, z, m = 0) => Math.hypot(x - GLADE.x, z - GLADE.z) < GLADE.r + m && !peek(x, z); // ลานหญ้าสูงของมื้อแรก
  grow(gA, (b, x, z) => glade(x, z) ? 30 : peek(x, z) ? 0 : mead(x, z) ? z > 130 ? 15 : 34 : .8 + 56 * Math.exp(-b * .45) + (worn(x, z) < 1.9 ? 22 : 0), 2, 0, (x, z, b, q) => (glade(x, z) || mead(x, z) || worn(x, z) < 1.5 || fbm(x * .6, z * .6 + 5) > .34) && { s: (glade(x, z) ? 1.65 : 1) * (.9 + q() * 1.1) * lawn(x, z), c: tone(q, .3, .1, .4) }, { cast: false, reflect: false, lo: gALo, loAt: 2.8, far: 15 });
  grow(gB, (b, x, z) => glade(x, z) ? 7 : peek(x, z) ? 0 : mead(x, z) ? z > 130 ? 5 : 11 : .2 + 9 * Math.exp(-b * .42), 3, 0, (x, z, b, q) => (glade(x, z) || mead(x, z) || fbm(x * .5, z * .5 + 5) > .44) && { s: (.7 + q() * .9) * lawn(x, z), c: tone(q, .3, .1, .4) }, { cast: false, reflect: false, lo: gBLo, loAt: 3.2, far: 22 });
  grow(shrub, (b, x, z) => peek(x, z) ? 0 : b < 1.5 || mead(x, z) ? 0 : .012 + .05 * Math.exp(-b * .15), 4, .5, (x, z, b, q) => ({ s: .5 + q() * .5, c: tone(q, .2, .1, .3).multiplyScalar(.8) }), { far: 40 });
  grow(flower, (b, x, z) => peek(x, z) ? 0 : mead(x, z) ? z > 130 ? 0 : 3.5 : 2.2 * Math.exp(-b * .5), 5, 0, (x, z, b, q) => (mead(x, z) || fbm(x * .9 + 3, z * .9) > .55) && { s: .7 + q() * .7, c: WHITE }, { cast: false, reflect: false, far: 10 });
  // ทุ่งบ้านเกิด: กอหญ้ากับดอกไม้เป็นหย่อมหลายสี เห็นไกลกว่าที่อื่น · แถวที่วิ่งเล่นถูกเหยียบจนเตี้ย
  { const mm = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .85, envMapIntensity: .8 }); leafy(mm, { sway: .2, trans: .8 }); const { grass, flower: fk } = (await import('./meadow.js')).meadowKit(mm), at0 = (x, z) => z > 130 && mead(x, z), o = { cast: false, reflect: false, far: 30 };
    grow(grass, (b, x, z) => at0(x, z) ? 7 : 0, 8, 0, (x, z, b, q) => ({ s: (.6 + q() * .7) * (.1 + .9 * lawn(x, z)), c: tone(q, .25, .15, .3) }), o);
    fk.forEach((k, i) => grow([k], (b, x, z) => at0(x, z) ? .25 + 9 * ss(.52, .68, fbm(x * .17 + i * 13.7, z * .17 + i * 5.1)) : 0, 9 + i, 0, (x, z, b, q) => ({ s: (.8 + q() * .6) * (.25 + .75 * lawn(x, z)), c: WHITE }), o)); }
  grow(sticks, b => .05 + .3 * Math.exp(-b * .3), 6, 0, (x, z, b, q) => ({ s: .5 + q() * .8, ...slopeRot(x, z) }), { reflect: false, far: 16 });
  grow(bark, b => .05 + .25 * Math.exp(-b * .3), 7, 0, (x, z, b, q) => ({ s: .5 + q() * .6, c: new THREE.Color(.7, .65, .6) }), { reflect: false, far: 12 });
  { const q = rng(2207), L = []; for (let i = 0; i < 150; i++) { const z = THICK.z0 + (THICK.z1 - THICK.z0) * q(), k = WORN.findIndex(w => w[1] < z), [ax, az] = WORN[k - 1], [bx, bz] = WORN[k], c = ax + (bx - ax) * (z - az) / (bz - az), sd = q() < .5 ? -1 : 1, o = .36 + Math.pow(q(), 1.3) * (THICK.w - .36), x = c + sd * o; if (bank(x, z) < .4) continue; const near = o < 1.1; L.push({ x, z, y: height(x, z) - .03, s: near ? 1.35 + q() * .45 : 1.25 + q() * .9, ry: q() * 6.3, rz: near ? sd * .22 : 0, rx: 0, v: i, c: tone(q, .25, .12, .3) }); } for (let i = 0; i < 46; i++) { const a = q() * 6.28, d = .75 + Math.pow(q(), .8) * 2.2, x = HIDE[0] + Math.cos(a) * d, z = HIDE[1] + Math.sin(a) * d; if (Math.abs(x - HIDE[0]) < .5 && z > HIDE[1] || Math.hypot(x - 31.4, z + 109) < 1.2) continue; if (peek(x, z)) continue; L.push({ x, z, y: height(x, z) - .03, s: .85 + q() * .65, ry: q() * 6.3, rz: 0, rx: 0, v: i, c: tone(q, .25, .12, .3) }); } spread(fern, L, { lo: fernLo, loAt: 4.5, far: 34 }); } // ดงเฟิร์นทึบ ปลายใบโน้มเข้าหาทาง
  const falls = await (await import('./falls.js')).buildFalls({ scene, kit, set3, spread, mossy, moss, bk, rock: rockT, solid, slopeRot, rA, fern, fernLo, time, sunCol, fogCol, WHITE, zones });
  // แสงแดด
  const sun = new THREE.DirectionalLight(0xffffff, 1); sun.castShadow = true; sun.shadow.mapSize.setScalar(QL.shadow); Object.assign(sun.shadow.camera, { left: -34, right: 34, top: 34, bottom: -34, near: 5, far: 150 }); sun.shadow.bias = -.0006; sun.shadow.normalBias = .03; sun.shadow.radius = 3; scene.add(sun, sun.target);
  for (const g of groups) if (g.reflect) for (const p of g.levels[g.levels.length - 1].parts) thin(p.im.geometry);
  solid.drop(o => cleared(o[0], o[1])); late.push(...walls()); late.forEach(o => solid.push(o)); link(solid, hits); return { sun, solid, wood, falls };
}
camera.position.set(streamX(5) + 1.35, 1.35, 5.2);
scene.fog = new THREE.FogExp2(new THREE.Color(.62, .58, .48), 0);
const { sun, solid, wood, falls } = await build(); fill();
renderer.shadowMap.autoUpdate = false; const tiny = new THREE.WebGLRenderTarget(8, 8), tinyCam = new THREE.PerspectiveCamera(1, 1, .1, .2); tinyCam.position.y = -500; tinyCam.updateMatrixWorld();
// ทำเงาใหม่รอบผู้เล่น (เรียกเมื่อเดินไกลหรือดวงอาทิตย์ขยับ) แล้วต้อง cull() ใหม่
const shC = { x: 1e9, z: 0 };
function shadow() { if (camera.position.z > -600) post.lit.uniforms.fall.value.set(falls.X, 1.6, FALLS.z + 3.6, Math.hypot(camera.position.x, camera.position.z - FALLS.z) < 150 ? .085 : 0); const x = Math.round(camera.position.x / 4) * 4, z = Math.round(camera.position.z / 4) * 4; shC.x = x; shC.z = z; sun.target.position.set(x, height(x, z), z); { // ขยับกล้องเงาทีละพิกเซลเงาพอดี เงาจึงไม่สั่นตอนทำใหม่
    const R = V3(0, 1, 0).cross(sunDir).normalize(), U = sunDir.clone().cross(R), c = sun.shadow.camera, t = sun.target.position; for (const [a, s] of [[R, (c.right - c.left) / sun.shadow.mapSize.x], [U, (c.top - c.bottom) / sun.shadow.mapSize.y]]) { const d = t.dot(a); t.addScaledVector(a, Math.round(d / s) * s - d); } }
  sun.position.copy(sun.target.position).addScaledVector(sunDir, 85); sun.updateMatrixWorld(); sun.target.updateMatrixWorld();
  cullShadow(x, z, 56); for (const c of tiles.values()) { if (c.lo) c.lo.visible = Math.hypot(c.x - x, c.z - z) < 60; if (c.hi) c.hi.visible = false; }
  renderer.shadowMap.needsUpdate = true; renderer.setRenderTarget(tiny); renderer.render(scene, tinyCam); renderer.setRenderTarget(null); renderer.info.render.frame++; /* บังคับ three.js ส่งตำแหน่งต้นไม้ใหม่ในภาพถัดไป */ }
// หมอกแบบง่ายใช้เฉพาะในภาพสะท้อนน้ำ (ภาพหลักใช้หมอกลำแสงใน post.js)
// มองเห็นผิวน้ำไหม (ไล่จุดตามลำธาร เช็คกรอบภาพและเนินบัง) ไม่เห็นก็ไม่ต้องวาดภาพสะท้อน ประหยัดเกือบครึ่ง
const wv = new THREE.Vector3(); let wHold = 0; function seesWater(now = true) { if (!now && wHold > 0) { wHold--; return true; } const c = camera.position; if (c.z < -600) return c.z < -780 && c.z > -846; /* ลำธารในถ้ำ */ if (height(c.x, c.z) < .05) return true; for (let i = 0; i <= 74; i += i < 16 ? .5 : 1.5) for (const sg of [1, -1]) { const z = c.z + i * sg, X = streamX(z), W = streamW(z); if (Math.abs(X - c.x) > 76) continue; for (const q of [0, -.55, .55, -1, 1]) { const x = X + W * q; wv.set(x, 0, z).applyMatrix4(camera.matrixWorldInverse); const d = -wv.z; if (d < .05 || d > 72) continue; wv.applyMatrix4(camera.projectionMatrix); if (Math.abs(wv.x) > 1.12 || Math.abs(wv.y) > 1.12 || height(x, z) > .02) continue; let hide = false; const n = Math.min(26, Math.ceil(d / 1.2)); for (let k = 1; k < n; k++) { const u = k / n; if (height(c.x + (x - c.x) * u, c.z + (z - c.z) * u) > c.y * (1 - u) + .06) { hide = true; break; } } if (!hide) { wHold = 8; return true; } } } return false; }
let hid = []; const post = makePost(renderer, scene, camera, sun, { sunDir, sunCol, q: QL, fogCol, exposure: +(Q.get('ex') || 1.25), water: () => seesWater(false), beforeReflect: () => { scene.fog.density = .017; hid = noReflect.filter(o => o.visible); hid.forEach(o => o.visible = false); for (const g of groups) if (g.levels.length === 2 && g.reflect) { for (const p of g.levels[0].parts) p.im.visible = false; for (const p of g.levels[1].parts) { g.mk = p.im.count; p.im.count = g.rk; p.im.visible = g.rk > 0; } } for (const [g, n] of thinned) if (n) g.setDrawRange(0, n); }, afterReflect: () => { scene.fog.density = 0; for (const [g, n] of thinned) if (n) g.setDrawRange(0, Infinity); hid.forEach(o => o.visible = true); for (const g of groups) if (g.levels.length === 2 && g.reflect) { for (const p of g.levels[0].parts) p.im.visible = p.im.count > 0; for (const p of g.levels[1].parts) { p.im.count = g.mk; p.im.visible = g.mk > 0; } } } });
const sky = makeSky({ scene, sun, sunDir, sunCol, fogCol, post, wetU, time, camera, noReflect });
sky.set(Q.get('time') || 'morning', Q.has('rain') ? 1 : 0, true);
function shot(w, h, look = [streamX(-7) + .2, .7, -7], pos, fov) {
  if (pos) camera.position.set(...pos); camera.fov = fov || (w < h ? 64 : 48); camera.aspect = w / h; camera.updateProjectionMatrix(); camera.lookAt(...look); camera.updateMatrixWorld(); fill(); sky.step(0); shadow(); cull(); post.cut();
  renderer.setPixelRatio(1); renderer.setSize(w, h, false); post.size(w, h); const t = performance.now(); post.render(time.value); renderer.getContext().finish(); return { ms: Math.round(performance.now() - t), tris: sceneTris() };
}
const sceneTris = () => { let n = 0; scene.traverse(o => { if (o.isMesh) n += (o.geometry.index?.count || o.geometry.attributes.position.count) / 3 * (o.count ?? 1) * o.visible; }); return Math.round(n); };
window.__rw = { seesWater, brush: brush.value, groups, shot, camera, scene, renderer, post, height, streamX, solid, cull, shadow, sky, qn, fill, stream, tiles, species, trunk: (x, z) => { let b = null, B = 1e9; for (let r = 0; r < 12 && !b; r++) for (let i = 0; i < 12; i++) solid.near(x + Math.cos(i) * r * 2, z + Math.sin(i) * r * 2, o => { const d = Math.hypot(o[0] - x, o[1] - z); if (o[3] && d < B) { b = o; B = d; } }); return b; } };
if (!Q.has('still')) { const [{ play }, { startGame }, { makeFox }, { unpack, WOLF, CUB }, { makeBeast }, { makeMe }, wolfBuf, foxBuf] = await Promise.all([import('./walk.js'), import('./game.js'), import('./fox.js'), import('./beast-shape.js'), import('./beast.js'), import('./me.js'), new THREE.FileLoader().setResponseType('arraybuffer').loadAsync(A + 'wolf.bin'), new THREE.FileLoader().setResponseType('arraybuffer').loadAsync(A + 'cub.bin')]); const cubG = unpack(foxBuf), beast = makeBeast(WOLF, unpack(wolfBuf), { shells: qn === 'lo' ? 9 : 15 }); const walk = play({ camera, renderer, post, time, solid, cull, shadow, stream, fill, shC, sky, QL, qn, sceneTris }); const me = walk.me = makeMe({ scene, camera, solid, walk, post, brush: brush.value, scale: CUB.scale, S: CUB, beast: makeBeast(CUB, cubG, { shells: qn === 'lo' ? 6 : 9, tint: [1.12, 1.42, 1.75] }) }); noReflect.push(...me.fur); /* เงาในน้ำใช้ขนน้อยชั้น */
  // ครอบครัวกับเพื่อนในฉากเปิด: โหลดเฉพาะตอนเริ่มเกมใหม่ (อีก ~0.9 MB)
  const vineM = m => { const v = m.clone(); v.color.setRGB(.115, .105, .045); return v; }, bin = n => new THREE.FileLoader().setResponseType('arraybuffer').loadAsync(A + n + '.bin').then(unpack), loadCast = async () => { const [{ PUP, ADULT }, { makePrologue }, adult, pup] = await Promise.all([import('./beast-shape.js'), import('./prologue.js'), bin('adult'), bin('pup')]), cub = cubG, lo = qn === 'lo', mk = (S, g, sc, tint, n, quick) => ({ S, scale: sc, quick, beast: makeBeast({ ...S, scale: sc }, g, { shells: lo ? 3 : n, tint }) });
    return { make: makePrologue, noReflect, props: { bark: falls.bark, vine: vineM(falls.rope), sunCol, fogCol, wind, lo }, cast: { mom: mk(ADULT, adult, .66, [1.15, 1.42, 1.72], 9), dad: mk(ADULT, adult, .72, [1.02, 1.18, 1.35], 9), sis: mk(CUB, cub, .45, [1.22, 1.62, 2.05], 6, 1.1), bro: mk(CUB, cub, .47, [1.02, 1.22, 1.42], 6), pup: mk(PUP, pup, .54, [1.75, 1.72, 1.72], 6) } }; };
  const fresh = (() => { try { const s = JSON.parse(localStorage.getItem('realworld_save_fox')); return !s || s.pro || s.step > (s.v === 1 ? 8 : 10); } catch { return true; } })(), cast = fresh ? await loadCast() : null; const fox = makeFox({ scene, camera, sky, solid, wood, walk, post, time, beast, me, cast, bark: falls.bark }); startGame({ walk, fox }); }
window.__ready = true;
