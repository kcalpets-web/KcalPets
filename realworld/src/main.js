import * as THREE from 'three';
import { GLTFLoader } from '../lib/addons/GLTFLoader.js';
import { RGBELoader } from '../lib/addons/RGBELoader.js';
import { MeshoptDecoder } from '../lib/addons/meshopt_decoder.module.js';
import { rng, noise, fbm, streamX, streamW, bank, height, PLACES, BOUNDS, inPlace, makeSolids, SHOP } from './world.js';
import { makeSky } from './sky.js';
import { makePost } from './post.js';
const Q = new URLSearchParams(location.search), A = 'assets/', $ = i => document.getElementById(i);
// ระดับภาพ: hi = มือถือรุ่นใหม่ · lo = ประหยัด · still = ถ่ายภาพนิ่ง
const LEVELS = { hi: { px: 1.0, msaa: 4, ao: 8, fog: 18, fogRes: .34, refl: .4, shadow: 3072, dist: 1, near: 1 }, lo: { px: .7, msaa: 2, ao: 5, fog: 12, fogRes: .25, refl: .25, shadow: 2048, dist: .62, near: .55 }, still: { px: 1, msaa: 4, ao: 16, fog: 40, fogRes: .5, refl: .5, shadow: 4096, dist: 1.6, near: 2 } };
let saved = null; try { saved = localStorage.getItem('realworld_q'); } catch {}
const qn = Q.get('q') || (Q.has('still') ? 'still' : saved === 'lo' ? 'lo' : 'hi'), QL = LEVELS[qn] || LEVELS.hi;
let done = 0; const step = p => p.then(v => { done++; if ($('bar')) $('bar').style.width = Math.round(done / 33 * 100) + '%'; return v; });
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
function leafy(m, k = {}) {
  m.side = THREE.DoubleSide; if (m.alphaTest > 0) m.alphaToCoverage = true; m.shadowSide = THREE.DoubleSide; m.metalness = 0; m.roughness = Math.max(m.roughness, .7);
  m.onBeforeCompile = s => { s.uniforms.uT = time;
    s.vertexShader = 'uniform float uT;\n' + s.vertexShader.replace('#include <project_vertex>', `
      vec4 wp=vec4(transformed,1.);
      #ifdef USE_INSTANCING
      wp=instanceMatrix*wp; vec3 io=instanceMatrix[3].xyz;
      #else
      vec3 io=vec3(0.);
      #endif
      wp=modelMatrix*wp; float hh=clamp((wp.y-io.y)*${(k.sway || .05).toFixed(3)},0.,.3);
      wp.xz+=hh*vec2(sin(uT*1.3+wp.x*.6+io.z)+.4*sin(uT*3.1+wp.z*2.+io.x),cos(uT*1.1+wp.z*.7+io.x))*.5;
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
const groups = [], CELL = 8, CAP = 3200;
function scatter(variant, list, { cast = true, reflect = true, far = 70, lo, loAt = 6 } = {}) {
  if (!list.length) return;
  const levels = lo ? [{ v: variant, d: loAt }, { v: lo, d: far }] : [{ v: variant, d: far }];
  const n = list.length, cap = Math.min(n, CAP), pos = new Float32Array(n * 3), cols = new Float32Array(n * 3), base = [], cells = new Map();
  list.forEach((o, i) => { dummy.position.set(o.x, o.y, o.z); dummy.rotation.set(o.rx || 0, o.ry || 0, o.rz || 0, 'YXZ'); dummy.scale.set(o.s, o.s * (o.sy || 1), o.s); dummy.updateMatrix(); base.push(dummy.matrix.clone()); const c = o.c || WHITE;
    pos[i*3] = o.x; pos[i*3+1] = o.z; pos[i*3+2] = Math.max(variant.size.x, variant.size.z) * o.s * .6 + .3; cols[i*3] = c.r; cols[i*3+1] = c.g; cols[i*3+2] = c.b;
    const k = Math.floor(o.x / CELL) * 1000 + Math.floor(o.z / CELL); cells.has(k) ? cells.get(k).push(i) : cells.set(k, [i]); });
  for (const L of levels) L.parts = L.v.parts.map(p => { const im = new THREE.InstancedMesh(p.g, p.m, cap), all = new Float32Array(n * 16), m = new THREE.Matrix4(); base.forEach((b, i) => m.multiplyMatrices(b, p.x).toArray(all, i * 16));
    im.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(cap * 3), 3); im.castShadow = cast; im.receiveShadow = true; im.frustumCulled = false; im.instanceMatrix.setUsage(THREE.DynamicDrawUsage); scene.add(im); if (!reflect || (lo && L.v === variant && loAt < 5)) noReflect.push(im); return { im, all }; });
  groups.push({ small: far <= 45, n, cap, pos, cols, levels, cells, cast });
}
const put = (g, l, i, k, s = 1) => { if (k[l] >= g.cap) return; const at = k[l]++; for (const p of g.levels[l].parts) { const M = p.im.instanceMatrix.array, C = p.im.instanceColor.array, A = p.all, a = at * 16, b = i * 16; for (let q = 0; q < 16; q++) M[a + q] = q < 12 ? A[b + q] * s : A[b + q]; C[at*3] = g.cols[i*3]; C[at*3+1] = g.cols[i*3+1]; C[at*3+2] = g.cols[i*3+2]; } };
const flush = (g, k) => g.levels.forEach((L, i) => L.parts.forEach(p => { p.im.count = k[i]; p.im.visible = k[i] > 0; for (const a of [p.im.instanceMatrix, p.im.instanceColor]) { a.clearUpdateRanges(); a.addUpdateRange(0, k[i] * a.itemSize); a.needsUpdate = true; } }));
const around = (g, x, z, r, f) => { const x0 = Math.floor((x - r) / CELL), x1 = Math.floor((x + r) / CELL), z0 = Math.floor((z - r) / CELL), z1 = Math.floor((z + r) / CELL); for (let i = x0; i <= x1; i++) for (let j = z0; j <= z1; j++) { const l = g.cells.get(i * 1000 + j); if (l) for (const e of l) f(e); } };
// ของที่ทอดเงารอบจุด (ใช้ตอนทำเงาใหม่)
function cullShadow(x, z, r) { for (const g of groups) { const k = g.levels.map(() => 0), l = g.levels.length - 1; if (g.cast) around(g, x, z, r, i => { if (Math.hypot(g.pos[i*3] - x, g.pos[i*3+1] - z) < r) put(g, l, i, k); }); flush(g, k); } }
function cull() {
  const cx = camera.position.x, cz = camera.position.z, f = camera.getWorldDirection(new THREE.Vector3()), fl = Math.hypot(f.x, f.z) || 1, fx = f.x / fl, fz = f.z / fl;
  const half = Math.atan(Math.tan(camera.fov * Math.PI / 360) * camera.aspect / Math.max(.35, Math.abs(fl))) + .12, wide = half > 1.35, sn = Math.sin(half), cs = Math.cos(half);
  for (const g of groups) { const k = g.levels.map(() => 0), nl = g.levels.length, R = g.levels.map((L, l) => L.d * (l || nl === 1 ? QL.dist : QL.near));
    around(g, cx, cz, R[nl - 1], i => { const dx = g.pos[i*3] - cx, dz = g.pos[i*3+1] - cz, r = g.pos[i*3+2], d = Math.sqrt(dx * dx + dz * dz); let l = 0; while (l < nl && d > R[l]) l++; if (l >= nl) return;
      if (!wide && d > r) { const along = dx * fx + dz * fz, side = Math.abs(dx * fz - dz * fx); if (side * cs - along * sn > r) return; } put(g, l, i, k, g.small && l === nl - 1 ? Math.min(1, (R[l] - d) / (R[l] * .15) + .05) : 1); }); // ต้นเล็กค่อย ๆ โตขึ้นที่ขอบระยะ ไม่โผล่พรวด
    flush(g, k); }
  for (const c of chunks) { const d = Math.max(Math.abs(c.x - cx), Math.abs(c.z - cz)); c.hi && (c.hi.visible = d < 30); c.lo.visible = !(c.hi && c.hi.visible) && d < 100; }
}
const WHITE = new THREE.Color(1, 1, 1);
const spread = (kitv, list, o = {}) => kitv.forEach((v, i) => scatter(v, list.filter(e => e.v % kitv.length === i), { ...o, lo: o.lo?.[i] }));
// รุ่นเบาใช้วัสดุเดียวกับรุ่นเต็ม
const dress = (lo, hi) => { const ms = {}; hi.forEach(v => v.parts.forEach(p => ms[p.m.name] = p.m)); lo.forEach(v => v.parts.forEach(p => p.m = ms[p.m.name] || p.m)); return lo; };

// พื้นดินแบ่งแผ่นละ 20 ม. ใกล้ละเอียด ไกลหยาบ มีชายพับลงกันรอยต่อ
const chunks = [], TS = 20, ss = (a, b, v) => { v = Math.min(1, Math.max(0, (v - a) / (b - a))); return v * v * (3 - 2 * v); };
function tile(cx, cz, N) {
  const S = N + 3, e = TS / N, H = new Float32Array(S * S), P = new Float32Array(S * S * 3), Nn = new Float32Array(S * S * 3), w = new Float32Array(S * S * 2), X = i => cx - TS / 2 + (Math.min(N + 1, Math.max(1, i)) - 1) * e, Z = j => cz - TS / 2 + (Math.min(N + 1, Math.max(1, j)) - 1) * e;
  for (let j = 0; j < S; j++) for (let i = 0; i < S; i++) H[j*S+i] = height(cx - TS / 2 + (i - 1) * e, cz - TS / 2 + (j - 1) * e);
  for (let j = 0; j < S; j++) for (let i = 0; i < S; i++) { const k = j * S + i, a = Math.min(N + 1, Math.max(1, i)), b = Math.min(N + 1, Math.max(1, j)), q = b * S + a, x = X(i), z = Z(j), d = bank(x, z), sk = a !== i || b !== j;
    P[k*3] = x; P[k*3+1] = H[q] - (sk ? .5 : 0); P[k*3+2] = z; const nx = (H[q-1] - H[q+1]) / (2*e), nz = (H[q-S] - H[q+S]) / (2*e), l = 1 / Math.hypot(nx, 1, nz); Nn[k*3] = nx * l; Nn[k*3+1] = l; Nn[k*3+2] = nz * l;
    w[k*2] = 1 - ss(-.15, .42, d + (noise(x*2.3, z*2.3) - .5) * .8); w[k*2+1] = ss(.34, .56, fbm(x*.55 + 9, z*.55) + .1 * Math.exp(-Math.max(d, 0) * .4)) ; if (inPlace(1, x, z)) w[k*2+1] = Math.max(w[k*2+1], .8); }
  const ix = []; for (let j = 0; j < S - 1; j++) for (let i = 0; i < S - 1; i++) { const a = j * S + i; ix.push(a, a + S, a + 1, a + 1, a + S, a + S + 1); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.BufferAttribute(Nn, 3)); g.setAttribute('w', new THREE.BufferAttribute(w, 2)); g.setIndex(ix); g.computeBoundingSphere(); return g;
}
async function terrain(T) {
  const m = new THREE.MeshStandardMaterial({ roughness: 1 });
  m.onBeforeCompile = s => {
    s.uniforms.uWet = wetU; ['leaf', 'moss', 'peb'].forEach(k => { for (const c of 'dna') s.uniforms[k + c] = { value: T[k][c] }; });
    s.vertexShader = 'attribute vec2 w;varying vec2 vW;varying vec3 vP,vNw;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvW=w;vP=position;vNw=normal;');
    s.fragmentShader = 'varying vec2 vW;varying vec3 vP,vNw;uniform float uWet;uniform sampler2D leafd,leafn,leafa,mossd,mossn,mossa,pebd,pebn,peba;vec3 gN,gA;\n' + s.fragmentShader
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
        float wet=max(smoothstep(.22,.02,vP.y),uWet*.7); c*=mix(1.,.45,wet); gA.g=mix(gA.g,.55,wet*.8);
        diffuseColor.rgb=c*(.35+.65*gA.r);`)
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor=gA.g;')
      .replace('#include <normal_fragment_maps>', 'vec3 nw=normalize(normalize(vNw)*gN.z+vec3(gN.x,0.,-gN.y)); normal=normalize((viewMatrix*vec4(nw,0.)).xyz);');
  };
  m.side = m.shadowSide = THREE.FrontSide;
  for (let cz = 70; cz >= -210; cz -= TS) { for (let cx = -100; cx <= 100; cx += TS) { const mk = N => { const me = new THREE.Mesh(tile(cx, cz, N), m); me.receiveShadow = me.castShadow = true; scene.add(me); return me; };
      const wet = Math.min(...[-10, -5, 0, 5, 10].map(o => Math.abs(cx - streamX(cz + o)) - streamW(cz + o))) < 12, walk = Math.abs(cx) < BOUNDS.x + 30 && cz < BOUNDS.z0 + 30 && cz > BOUNDS.z1 - 30;
      chunks.push({ x: cx, z: cz, hi: walk ? mk(wet ? 68 : 30) : null, lo: mk(wet ? 20 : 9) }); } await new Promise(r => setTimeout(r)); }
}
// ลำต้นสูง: เปลือกไม้สแกน โคนบาน มีร่องราก มอสด้านล่าง
function trunkGeo(seed) {
  const R = 18, H = 26, g = new THREE.CylinderGeometry(1, 1, 1, R, H, true), P = g.attributes.position, U = g.attributes.uv;
  for (let i = 0; i < P.count; i++) { const v = P.getY(i) + .5, a = U.getX(i) * Math.PI * 2, y = Math.pow(v, 1.8) * 24 - .5, cy = Math.max(0, y);
    const root = Math.exp(-cy * 1.9) * (.75 + .55 * Math.sin(a * 5 + seed) + .3 * Math.sin(a * 3 + seed * 2.3)); const r = (.34 * (1 - y / 30)) * (1 + root * .75 + (noise(Math.cos(a) * 1.5 + seed * 7, y * .9 + Math.sin(a) * 1.5) - .5) * .14);
    const bx = Math.sin(y * .13 + seed) * .22 - Math.sin(seed) * .22; P.setXYZ(i, Math.cos(a) * r + bx, y, Math.sin(a) * r); U.setXY(i, U.getX(i) * 2, y * .62); }
  g.computeVertexNormals(); return g;
}
// ของชิ้นเดียว (ไม่ทำซ้ำ): คืน Group ที่ฐานอยู่ y=0
async function prop(n) { const g = await gl.loadAsync(A + n + '.glb'), o = g.scene, w = new THREE.Group(); o.updateMatrixWorld(true); const b = new THREE.Box3().setFromObject(o), c = b.getCenter(V3()); o.position.set(-c.x, -b.min.y, -c.z); w.add(o); o.traverse(m => { if (m.isMesh) { m.castShadow = !m.material.transparent; m.receiveShadow = true; if (m.material.transparent) m.material.depthWrite = false; } }); return w; }
async function buildProps(solid) {
  const [chest, vase, cat, table, lantern, barrel, crate, register, wood] = await Promise.all([...['chest', 'vase', 'cat', 'table', 'lantern', 'barrel', 'crate', 'register'].map(prop), set3('weathered_brown_planks')].map(step));
  // ร้าน: เพิงไม้ โต๊ะ ตะเกียง ถัง
  const shop = new THREE.Group(), G = height(SHOP.x, SHOP.z), put1 = (o, x, z, y = 0, ry = 0, s = 1) => { o.position.set(SHOP.x + x, height(SHOP.x + x, SHOP.z + z) + y, SHOP.z + z); o.rotation.y = ry; o.scale.setScalar(s); shop.add(o); return o; };
  const wm = new THREE.MeshStandardMaterial({ map: wood.d, normalMap: wood.n, roughnessMap: wood.a, color: 0xb8a894 }), plank = (w, h, d, x, y, z, rx = 0, u = 0) => { const g = new THREE.BoxGeometry(w, h, d), U = g.attributes.uv, L = Math.max(w, h, d); for (let i = 0; i < U.count; i++) U.setXY(i, U.getX(i) * (w > d && w >= h ? L : .22) * .6 + u, U.getY(i) * (h === L ? L : .22) * .6 + u * 1.7); const m = new THREE.Mesh(g, wm); m.position.set(SHOP.x + x, G + y, SHOP.z + z); m.rotation.x = rx; m.castShadow = m.receiveShadow = true; shop.add(m); };
  for (const [x, z, h] of [[-1.9, -1.0, 2.75], [1.9, -1.0, 2.75], [-1.9, 1.4, 2.35], [1.9, 1.4, 2.35]]) plank(.12, h + 1.2, .12, x, h / 2 - .6, z, 0, x + z);
  for (let i = 0; i < 15; i++) plank(4.6 + (i % 3) * .07, .035, .215, (i % 2) * .05, 2.83 - i * .0345, -1.42 + i * .212, .16, i * .37); // หลังคาลาด
  for (let i = 0; i < 9; i++) plank(3.9, .2, .03, 0, .15 + i * .235, 1.42, 0, i * .53); // ผนังหลัง
  plank(3.9, .1, .1, 0, 2.62, -1.0, 0, 3);
  put1(table, -.62, -.35); const t2 = table.clone(); put1(t2, .52, -.35); put1(register, .85, -.3, .8, Math.PI, .72); put1(barrel, 2.5, -.7); put1(crate, -2.6, .5, 0, .2); put1(lantern, -.95, -.35, .8, .5);
  const glow = new THREE.Mesh(new THREE.SphereGeometry(.045, 12, 8), new THREE.MeshBasicMaterial({ color: 0 })); glow.position.copy(lantern.position); glow.position.y += .16; shop.add(glow); scene.add(shop);
  const lamp = new THREE.PointLight(0xffa04a, 0, 9, 1.6); lamp.position.copy(glow.position); lamp.position.y += .35; lamp.position.z -= .1; scene.add(lamp);
  solid.push([SHOP.x - .7, SHOP.z - .3, .85], [SHOP.x + .6, SHOP.z - .3, .85], [SHOP.x + 2.5, SHOP.z - .7, .45], [SHOP.x - 2.6, SHOP.z + .5, .6], [SHOP.x, SHOP.z + 1.2, 1], [SHOP.x - 1.5, SHOP.z + 1.3, .6], [SHOP.x + 1.5, SHOP.z + 1.3, .6]);
  cat.traverse(m => { if (m.isMesh) { m.material.emissiveMap = m.material.map; m.material.emissive.setRGB(0, 0, 0); m.castShadow = false; } });
  for (const o of [chest, vase, cat]) { o.visible = false; scene.add(o); }
  return { chest, vase, cat, glow, lamp, shop, wood: wm };
}
async function build() {
  const [sky, leaf, moss, peb, bk, fir, firLow, fern, rA, rB, log, stump, roots, gA, gB, shrub, flower, sticks, bark, firFar, fernLo, gALo, gBLo, rALo] = await Promise.all([
    new RGBELoader().loadAsync(A + 'sky.hdr'), set3('forest_leaves_03'), set3('forrest_ground_01'), set3('ganges_river_pebbles'), set3('bark_brown_02'),
    kit('fir', { sway: .02, trans: .5 }), kit('firLow', { sway: .012, trans: .5 }), kit('fern', { sway: .12, trans: .75 }), kit('rocksA'), kit('rocksB'), kit('log'), kit('stump'), kit('roots'), kit('grassA', { sway: .2, trans: .7 }), kit('grassB', { sway: .2, trans: .7 }), kit('shrub', { sway: .08, trans: .7 }), kit('flower', { sway: .1, trans: .6 }), kit('sticks'), kit('bark'), kit('firFar'), kit('fernLo', {}), kit('grassALo', {}), kit('grassBLo', {}), kit('rocksLo')].map(step));
  dress(firFar, firLow); dress(fernLo, fern); dress(gALo, gA); dress(gBLo, gB); dress(rALo, rA);
  sky.mapping = THREE.EquirectangularReflectionMapping; scene.background = scene.environment = sky; const rot = Q.has('rot') ? +Q.get('rot') : 0;
  // หมุนท้องฟ้าให้ดวงอาทิตย์ในภาพตรงกับแสง
  const az = (629 / 1024 - .5) * Math.PI * 2, want = Math.atan2(sunDir.z, sunDir.x); scene.backgroundRotation.y = scene.environmentRotation.y = az - want + rot;
  scene.environmentIntensity = .8; scene.backgroundIntensity = 1.3;
  await terrain({ leaf, moss, peb });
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
  { const q = rng(77), R2 = (a, b) => a + q() * (b - a); // ส่วนที่ขยายจากฉากแรก ใช้ตัวสุ่มแยก ฉากแรกจึงเหมือนเดิม
    for (let i = 0; i < 260; i++) { const z = R2(-37, -200), sd = q() < .5 ? -1 : 1, x = X(z) + sd * (W(z) + (q() - .6) * .9), s = .12 + Math.pow(q(), 2.2) * .5; small.push({ ...at(x, z, -.22 * s), s, ry: q() * 6.3, rx: (q() - .5) * .4, v: i, c: WHITE }); if (s > .3) solid.push([x, z, s]); }
    for (let z = -22; z > -200; z -= R2(3, 7)) { const sd = q() < .5 ? -1 : 1, s = R2(.45, 1.2), x = X(z) + sd * (W(z) + R2(-.1, .9)); rocks.push({ ...at(x, z, -.4 * s), s, ry: q() * 6.3, v: Math.floor(q() * 6), c: WHITE }); solid.push([x, z, s * .9]); }
    for (let i = 0; i < 150; i++) { const x = R2(-90, 90), z = R2(-68, -200); if (bank(x, z) < 3 || inPlace(1, x, z, 1) || inPlace(2, x, z)) continue; const s = R2(.4, 1.4); rocks.push({ ...at(x, z, -.4 * s), s, ry: q() * 6.3, v: i, c: WHITE }); solid.push([x, z, s * 1.2]); }
    const G = PLACES[3]; for (let i = 0; i < 26; i++) { const a = i * 2.4, d = 2.6 + Math.sqrt(i / 26) * 8.5, x = G.x + Math.cos(a) * d, z = G.z + Math.sin(a) * d, s = R2(.7, 2.3); if (solid.near(x, z, o => Math.hypot(o[0] - x, o[1] - z) < o[2] + s * .8 + .5)) continue; rocks.push({ ...at(x, z, -.35 * s), s, ry: q() * 6.3, v: i, c: WHITE }); solid.push([x, z, s * 1.25]); } }
  spread(rA, rocks, { lo: rALo, loAt: 12 }); spread(rB, small, { far: 38 });
  // ขอนล้มพาดลำธาร + ตอไม้
  { const z = -8.6, x = X(z); scatter(log[0], [{ x: x + .2, y: .22, z, s: 1.5, ry: .38, rz: .07, c: new THREE.Color(.75, .78, .68) }]); solid.push([x + 2.6, z - .9, .9], [x - 2.6, z + 1, .9]); }
  scatter(stump[0], [{ ...at(X(-3) + W(-3) + 2.2, -3.6, -.08), s: .75, ry: 1.1 }]); solid.push([X(-3) + W(-3) + 2.2, -3.6, .8]);
  // ลำต้นใหญ่ + ยอด
  const bm = new THREE.MeshStandardMaterial({ map: bk.d, normalMap: bk.n, roughnessMap: bk.a, aoMap: bk.a, normalScale: new THREE.Vector2(2.4, 2.4) });
  bm.onBeforeCompile = s => { s.vertexShader = 'varying float vH;varying vec3 vWN;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvH=position.y;vWN=mat3(instanceMatrix)*normal;');
    s.fragmentShader = 'varying float vH;varying vec3 vWN;\n' + s.fragmentShader.replace('#include <map_fragment>', '#include <map_fragment>\nfloat lu=dot(diffuseColor.rgb,vec3(.33));float ms=smoothstep(.25,.75,exp(-max(vH,0.)*.55)*1.1+vWN.x*.22+(lu-.18)*1.1);diffuseColor.rgb=mix(pow(diffuseColor.rgb,vec3(1.25))*vec3(1.75,1.55,1.42),vec3(.10,.15,.03)*(.35+lu*4.),ms*.85);'); };
  const trees = [], placed = [[X(-2) - W(-2) - 2.7, -2.6], [X(-6) + W(-6) + 3.1, -6.6], [X(-11) - W(-11) - 2.2, -12.4], [X(-14) + W(-14) + 1.7, -14.8], [X(-20) - W(-20) - 1.6, -21]];
  placed.forEach(p => trees.push(p)); for (let i = 0, n = 0; i < 4000 && n < 105; i++) { const x = (r() - .5) * 100, z = 22 - r() * 92; if (bank(x, z) < 1.8 || (Math.hypot(x - 1, z - 5) < 6)) continue; if (trees.some(t => Math.hypot(t[0] - x, t[1] - z) < 3.6)) continue; trees.push([x, z]); n++; }
  { const q = rng(91), tg = makeSolids(); tg.push(...trees); const hero = trees.length; for (let i = 0, n = 0; i < 9000 && n < 560; i++) { const x = (q() - .5) * 190, z = 66 - q() * 272; if ((z > -72 && z < 24 && Math.abs(x) < 51) || bank(x, z) < 1.8 || inPlace(1, x, z, 1) || inPlace(2, x, z) || (inPlace(3, x, z) && q() < .8) || solid.near(x, z, o => Math.hypot(o[0] - x, o[1] - z) < o[2] + .5) || tg.near(x, z, t => Math.hypot(t[0] - x, t[1] - z) < 3.6)) continue; trees.push([x, z]); tg.push([x, z]); n++; } }
  const tv = [0, 1, 2, 3].map(() => []), crowns = [];
  trees.forEach(([x, z], i) => { const s = .75 + r() * .55, o = { ...at(x, z), s, ry: r() * 6.3, rz: (r() - .5) * .05, v: i, c: col(.1, .1, .3) }; const crown = { x, z, y: o.y + (7 + r() * 5) * s, s: s * (1.7 + r() * .6), ry: r() * 6.3, v: i, c: col(.15, .1, .25) }; if (Math.hypot(x - SHOP.x, z - SHOP.z) < 5) return; // เว้นที่ให้ร้าน
    tv[i % 4].push(o); solid.push([x, z, s * .75, 1]);
    crowns.push(crown); });
  tv.forEach((l, i) => scatter({ parts: [{ g: trunkGeo(i * 1.7 + .4), m: bm, x: new THREE.Matrix4() }], size: V3(1, 24, 1) }, l)); spread(firLow, crowns, { lo: firFar, loAt: 16 });
  { const G = PLACES[2]; scatter({ parts: [{ g: trunkGeo(5.3), m: bm, x: new THREE.Matrix4() }], size: V3(1, 24, 1) }, [{ ...at(G.x, G.z, -.3), s: 4.6, sy: .42, ry: 1, c: new THREE.Color(.95, .95, .9) }]); solid.push([G.x, G.z, 3.1, 1]);
    spread(firLow, [0, 1, 2, 3, 4].map(i => ({ x: G.x + Math.cos(i * 1.26) * 2.6, z: G.z + Math.sin(i * 1.26) * 2.6, y: height(G.x, G.z) + 13 + i % 2 * 3, s: 3, ry: i * 2, v: i, c: WHITE })), { lo: firFar, loAt: 24 }); }
  scatter(roots[0], [{ ...at(placed[1][0] - .3, placed[1][1] + .5, -.35), s: .8, ry: 2.2, c: new THREE.Color(.8, .8, .7) }]);
  // สนอ่อน
  const free = (x, z, m) => !solid.near(x, z, o => Math.hypot(o[0] - x, o[1] - z) < o[2] * .75 + m);
  const near = [], farT = []; near.push({ ...at(X(-10) + W(-10) + 4.6, -11), s: .62, ry: 1, v: 0, c: WHITE }, { ...at(X(-6) - W(-6) - 4.2, -7.4), s: .5, ry: 3, v: 1, c: WHITE });
  for (let i = 0, n = 0; i < 900 && n < 75; i++) { const x = (r() - .5) * 80, z = -12 - r() * 55; if (bank(x, z) < 2.5 || !free(x, z, .8)) continue; farT.push({ ...at(x, z, -.1), s: .4 + r() * .8, ry: r() * 6.3, v: i, c: col(.15, .1, .25) }); n++; }
  { const q = rng(33); for (let i = 0, n = 0; i < 4000 && n < 260; i++) { const x = (q() - .5) * 170, z = -60 - q() * 140; if (bank(x, z) < 2.5 || inPlace(1, x, z, -2) || inPlace(2, x, z, -3) || !free(x, z, .8)) continue; farT.push({ ...at(x, z, -.1), s: .4 + q() * .8, ry: q() * 6.3, v: i, c: WHITE }); n++; } }
  spread(fir, near, { lo: firLow, loAt: 9 }); spread(firLow, farT, { lo: firFar, loAt: 16 });
  // เฟิร์น พุ่ม หญ้า เศษไม้ — แน่นใกล้กล้องและริมน้ำ
  // dens(b,x,z) = จำนวนต่อตารางเมตร ตามระยะจากน้ำ
  const field = (dens, max, m, fn, W0 = 62) => { const o = [], q = rng(Math.floor(max * 131) + 7); for (let cz = 30; cz > -172; cz -= 2) for (let cx = -W0; cx < W0; cx += 2) { const b0 = bank(cx + 1, cz - 1), D = dens(b0, cx + 1, cz - 1) * 4; let n = Math.floor(D) + (q() < D % 1 ? 1 : 0);
      while (n-- > 0) { const x = cx + q() * 2, z = cz - q() * 2, b = bank(x, z); if (b < .15 || !free(x, z, m) || Math.hypot(x - SHOP.x, z - SHOP.z) < 3 || Math.hypot(x - camera.position.x, z - camera.position.z) < .9) continue; const e = fn(x, z, b, q); if (e) o.push({ x, z, y: height(x, z) - .02, ry: q() * 6.3, v: Math.floor(q() * 97), ...e }); } } return o; };
  const props = await buildProps(solid);
  const tone = (q, h, g, l) => new THREE.Color(1 + (q() - .5) * h, 1 + (q() - .5) * g, 1 + (q() - .5) * l), mead = (x, z) => inPlace(1, x, z) ? 1 : 0, rest = () => new Promise(r => setTimeout(r));
  spread(fern, field((b, x, z) => mead(x, z) ? .03 : .16 + .95 * Math.exp(-b * .16), 1, .1, (x, z, b, q) => fbm(x * .3 + 4, z * .3) > .38 && { s: .65 + q() * .75, ...slopeRot(x, z), c: tone(q, .25, .12, .3) }), { lo: fernLo, loAt: 4.5, far: 32 }); await rest();
  spread(gA, field((b, x, z) => mead(x, z) ? 34 : .8 + 56 * Math.exp(-b * .45), 2, 0, (x, z, b, q) => (mead(x, z) || fbm(x * .6, z * .6 + 5) > .34) && { s: .9 + q() * 1.1, c: tone(q, .3, .1, .4) }), { cast: false, reflect: false, lo: gALo, loAt: 2.8, far: 15 }); await rest();
  spread(gB, field((b, x, z) => mead(x, z) ? 11 : .2 + 9 * Math.exp(-b * .42), 3, 0, (x, z, b, q) => (mead(x, z) || fbm(x * .5, z * .5 + 5) > .44) && { s: .7 + q() * .9, c: tone(q, .3, .1, .4) }), { cast: false, reflect: false, lo: gBLo, loAt: 3.2, far: 22 }); await rest();
  spread(shrub, field((b, x, z) => b < 1.5 || mead(x, z) ? 0 : .012 + .05 * Math.exp(-b * .15), 4, .5, (x, z, b, q) => ({ s: .5 + q() * .5, c: tone(q, .2, .1, .3).multiplyScalar(.8) })), { far: 40 });
  spread(flower, field((b, x, z) => mead(x, z) ? 3.5 : 2.2 * Math.exp(-b * .5), 5, 0, (x, z, b, q) => (mead(x, z) || fbm(x * .9 + 3, z * .9) > .55) && { s: .7 + q() * .7, c: WHITE }), { cast: false, reflect: false, far: 10 });
  spread(sticks, field(b => .05 + .3 * Math.exp(-b * .3), 6, 0, (x, z, b, q) => ({ s: .5 + q() * .8, ...slopeRot(x, z) })), { reflect: false, far: 16 });
  spread(bark, field(b => .05 + .25 * Math.exp(-b * .3), 7, 0, (x, z, b, q) => ({ s: .5 + q() * .6, c: new THREE.Color(.7, .65, .6) })), { reflect: false, far: 12 });
  // แสงแดด
  const sun = new THREE.DirectionalLight(0xffffff, 1); sun.castShadow = true; sun.shadow.mapSize.setScalar(QL.shadow); Object.assign(sun.shadow.camera, { left: -34, right: 34, top: 34, bottom: -34, near: 5, far: 150 }); sun.shadow.bias = -.0006; sun.shadow.normalBias = .03; sun.shadow.radius = 3; scene.add(sun, sun.target);
  return { sun, solid, props };
}
camera.position.set(streamX(5) + 1.35, 1.35, 5.2);
scene.fog = new THREE.FogExp2(new THREE.Color(.62, .58, .48), 0);
const { sun, solid, props } = await build();
renderer.shadowMap.autoUpdate = false; const tiny = new THREE.WebGLRenderTarget(8, 8), tinyCam = new THREE.PerspectiveCamera(1, 1, .1, .2); tinyCam.position.y = -500; tinyCam.updateMatrixWorld();
// ทำเงาใหม่รอบผู้เล่น (เรียกเมื่อเดินไกลหรือดวงอาทิตย์ขยับ) แล้วต้อง cull() ใหม่
const shC = { x: 1e9, z: 0 };
function shadow() { const x = Math.round(camera.position.x / 4) * 4, z = Math.round(camera.position.z / 4) * 4; shC.x = x; shC.z = z; sun.target.position.set(x, height(x, z), z); { // ขยับกล้องเงาทีละพิกเซลเงาพอดี เงาจึงไม่สั่นตอนทำใหม่
    const R = V3(0, 1, 0).cross(sunDir).normalize(), U = sunDir.clone().cross(R), c = sun.shadow.camera, t = sun.target.position; for (const [a, s] of [[R, (c.right - c.left) / sun.shadow.mapSize.x], [U, (c.top - c.bottom) / sun.shadow.mapSize.y]]) { const d = t.dot(a); t.addScaledVector(a, Math.round(d / s) * s - d); } }
  sun.position.copy(sun.target.position).addScaledVector(sunDir, 85); sun.updateMatrixWorld(); sun.target.updateMatrixWorld();
  cullShadow(x, z, 56); for (const c of chunks) { c.lo.visible = Math.hypot(c.x - x, c.z - z) < 60; if (c.hi) c.hi.visible = false; }
  renderer.shadowMap.needsUpdate = true; renderer.setRenderTarget(tiny); renderer.render(scene, tinyCam); renderer.setRenderTarget(null); renderer.info.render.frame++; /* บังคับ three.js ส่งตำแหน่งต้นไม้ใหม่ในภาพถัดไป */ }
// หมอกแบบง่ายใช้เฉพาะในภาพสะท้อนน้ำ (ภาพหลักใช้หมอกลำแสงใน post.js)
let hid = []; const post = makePost(renderer, scene, camera, sun, { sunDir, sunCol, q: QL, fogCol, exposure: +(Q.get('ex') || 1.25), beforeReflect: () => { scene.fog.density = .017; hid = noReflect.filter(o => o.visible); hid.forEach(o => o.visible = false); }, afterReflect: () => { scene.fog.density = 0; hid.forEach(o => o.visible = true); } });
const sky = makeSky({ scene, sun, sunDir, sunCol, fogCol, post, wetU, time, camera, noReflect });
sky.set(Q.get('time') || 'morning', Q.has('rain') ? 1 : 0, true);
function shot(w, h, look = [streamX(-7) + .2, .7, -7], pos, fov) {
  if (pos) camera.position.set(...pos); camera.fov = fov || (w < h ? 64 : 48); camera.aspect = w / h; camera.updateProjectionMatrix(); camera.lookAt(...look); camera.updateMatrixWorld(); sky.step(0); shadow(); cull(); post.cut();
  renderer.setPixelRatio(1); renderer.setSize(w, h, false); post.size(w, h); const t = performance.now(); post.render(time.value); renderer.getContext().finish(); return { ms: Math.round(performance.now() - t), tris: sceneTris() };
}
const sceneTris = () => { let n = 0; scene.traverse(o => { if (o.isMesh) n += (o.geometry.index?.count || o.geometry.attributes.position.count) / 3 * (o.count ?? 1) * o.visible; }); return Math.round(n); };
window.__rw = { groups, shot, camera, scene, renderer, post, height, streamX, solid, cull, shadow, sky, qn };
if (!Q.has('still')) { const [{ play }, { startGame }, { makeFox }] = await Promise.all([import('./walk.js'), import('./game.js'), import('./fox.js')]); const walk = play({ camera, renderer, post, time, solid, cull, shadow, shC, sky, QL, qn, sceneTris }); const fox = makeFox({ scene, camera, sky, solid, props, walk, post, time }); startGame({ THREE, camera, renderer, sky, solid, props, walk, fox }); }
window.__ready = true;
