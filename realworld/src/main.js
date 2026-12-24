import * as THREE from 'three';
import { GLTFLoader } from '../lib/addons/GLTFLoader.js';
import { RGBELoader } from '../lib/addons/RGBELoader.js';
import { MeshoptDecoder } from '../lib/addons/meshopt_decoder.module.js';
import { rng, noise, fbm, streamX, streamW, bank, height } from './world.js';
import { makePost } from './post.js';
const Q = new URLSearchParams(location.search), A = 'assets/', $ = i => document.getElementById(i);
// ระดับภาพ: hi = มือถือรุ่นใหม่ · lo = ประหยัด · still = ถ่ายภาพนิ่ง
const LEVELS = { hi: { px: 1.0, msaa: 4, ao: 8, fog: 18, fogRes: .34, refl: .4, shadow: 3072, dist: 1, near: 1 }, lo: { px: .7, msaa: 2, ao: 5, fog: 12, fogRes: .25, refl: .25, shadow: 2048, dist: .62, near: .55 }, still: { px: 1, msaa: 4, ao: 16, fog: 40, fogRes: .5, refl: .5, shadow: 4096, dist: 1.6, near: 2 } };
let saved = null; try { saved = localStorage.getItem('realworld_q'); } catch {}
const qn = Q.get('q') || (Q.has('still') ? 'still' : saved === 'lo' ? 'lo' : 'hi'), QL = LEVELS[qn] || LEVELS.hi;
let done = 0; const step = p => p.then(v => { done++; if ($('bar')) $('bar').style.width = Math.round(done / 24 * 100) + '%'; return v; });
const renderer = new THREE.WebGLRenderer({ canvas: document.getElementById('c'), antialias: false, preserveDrawingBuffer: true });
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap; renderer.outputColorSpace = THREE.LinearSRGBColorSpace;
const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(62, 1, .08, 220), time = { value: +(Q.get('t') || 3) };
const V3 = (x, y, z) => new THREE.Vector3(x, y, z);
const sunDir = V3(-.42, .72, -.62).normalize(), sunCol = new THREE.Color(1, .83, .6).multiplyScalar(9);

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
    s.fragmentShader = s.fragmentShader.replace('#include <lights_physical_pars_fragment>', THREE.ShaderChunk.lights_physical_pars_fragment.replace('reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );', `irradiance += directLight.color * ${(k.trans ?? .55).toFixed(2)} * saturate( .25 - .75 * dot( geometryNormal, directLight.direction ) );
      reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor * vec3(1.1,1.15,.7) );`));
  };
}
// มอสขึ้นด้านบน + เปียกใกล้น้ำ
function mossy(m, T, amt, wet) {
  if (m.userData.mossy) return; m.userData.mossy = 1; m.normalScale.set(1.35, 1.35);
  m.onBeforeCompile = s => { s.uniforms.mD = { value: T.d }; s.uniforms.mN = { value: T.n };
    s.vertexShader = 'varying vec3 vWP,vWN;\n' + s.vertexShader.replace('#include <project_vertex>', '#include <project_vertex>\nvec4 q4=vec4(transformed,1.);vec3 qn=objectNormal;\n#ifdef USE_INSTANCING\nq4=instanceMatrix*q4;qn=mat3(instanceMatrix)*qn;\n#endif\nvWP=(modelMatrix*q4).xyz;vWN=qn;');
    s.fragmentShader = 'varying vec3 vWP,vWN;uniform sampler2D mD,mN;float gM,gW;\n' + s.fragmentShader
      .replace('#include <map_fragment>', `#include <map_fragment>
        vec3 wn=normalize(vWN); float lu=dot(diffuseColor.rgb,vec3(.33)); vec3 aw=pow(abs(wn),vec3(3.)); aw/=aw.x+aw.y+aw.z;
        vec3 md=texture2D(mD,vWP.xz*1.3).rgb*aw.y+texture2D(mD,vWP.zy*1.3).rgb*aw.x+texture2D(mD,vWP.xy*1.3).rgb*aw.z;
        float big=texture2D(mD,vWP.xz*.21+.3).g; float ml=dot(md,vec3(.33));
        gM=smoothstep(.42,.72,wn.y*.62+(big-.25)*1.1+(ml-.2)*.9+.22)*${amt.toFixed(2)}*smoothstep(.06,.28,vWP.y);
        diffuseColor.rgb=mix(vec3(lu),diffuseColor.rgb,.62)*.9; diffuseColor.rgb=mix(diffuseColor.rgb,md*md*vec3(.60,.92,.26)*2.4,gM);
        gW=${wet ? 'smoothstep(.20,.03,vWP.y)' : '0.'}; diffuseColor.rgb*=mix(1.,.38,gW);`)
      .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor=mix(mix(roughnessFactor,.95,gM),.22,gW);')
      .replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>\nvec3 mn=texture2D(mN,vWP.xz*1.3).xyz*2.-1.; normal=normalize(normal+gM*(viewMatrix*vec4(mn.x,0.,-mn.y,0.)).xyz*.9);'); };
}
const dummy = new THREE.Object3D(); const noReflect = [];
// วางซ้ำหลายต้น: เก็บรายการไว้ แล้วทุกครั้งที่กล้องขยับ คัดเฉพาะที่อยู่ใกล้และอยู่ในมุมมองมาวาด
// levels = [{v: แบบ, d: วาดถึงระยะกี่เมตร}] เรียงใกล้→ไกล · รุ่นใกล้ใช้ตัวเต็ม รุ่นไกลใช้ตัวเบา
const groups = [];
function scatter(variant, list, { cast = true, reflect = true, far = 90, lo, loAt = 6 } = {}) {
  if (!list.length) return;
  const levels = lo ? [{ v: variant, d: loAt }, { v: lo, d: far }] : [{ v: variant, d: far }];
  const n = list.length, pos = new Float32Array(n * 3), cols = new Float32Array(n * 3), base = [];
  list.forEach((o, i) => { dummy.position.set(o.x, o.y, o.z); dummy.rotation.set(o.rx || 0, o.ry || 0, o.rz || 0, 'YXZ'); dummy.scale.set(o.s, o.s * (o.sy || 1), o.s); dummy.updateMatrix(); base.push(dummy.matrix.clone()); const c = o.c || WHITE; pos.set([o.x, o.z, Math.max(variant.size.x, variant.size.z) * o.s * .6 + .3], i * 3); cols.set([c.r, c.g, c.b], i * 3); });
  for (const L of levels) L.parts = L.v.parts.map(p => { const im = new THREE.InstancedMesh(p.g, p.m, n), all = new Float32Array(n * 16), m = new THREE.Matrix4(); base.forEach((b, i) => m.multiplyMatrices(b, p.x).toArray(all, i * 16));
    im.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(n * 3), 3); im.castShadow = cast; im.receiveShadow = true; im.frustumCulled = false; im.instanceMatrix.setUsage(THREE.DynamicDrawUsage); scene.add(im); if (!reflect || (lo && L.v === variant && !L.keep && loAt < 5)) noReflect.push(im); return { im, all }; });
  groups.push({ n, pos, cols, levels });
}
// all=true: ใส่ทุกต้น (ใช้ตอนทำเงาครั้งเดียว)
function cull(all) {
  const cx = camera.position.x, cz = camera.position.z, f = camera.getWorldDirection(new THREE.Vector3()), fl = Math.hypot(f.x, f.z) || 1, fx = f.x / fl, fz = f.z / fl;
  const half = Math.atan(Math.tan(camera.fov * Math.PI / 360) * camera.aspect / Math.max(.35, Math.abs(fl))) + .12, wide = half > 1.35, sn = Math.sin(half), cs = Math.cos(half);
  for (const g of groups) { const k = g.levels.map(() => 0);
    for (let i = 0; i < g.n; i++) { const dx = g.pos[i*3] - cx, dz = g.pos[i*3+1] - cz, r = g.pos[i*3+2], d = Math.hypot(dx, dz); let l = 0;
      if (all) l = g.levels.length - 1; else { while (l < g.levels.length && d > g.levels[l].d * (l || g.levels.length === 1 ? QL.dist : QL.near)) l++; if (l >= g.levels.length) continue;
        if (!wide && d > r) { const along = dx * fx + dz * fz, side = Math.abs(dx * fz - dz * fx); if (side * cs - along * sn > r) continue; } }
      const at = k[l]++; for (const p of g.levels[l].parts) { p.im.instanceMatrix.array.set(p.all.subarray(i * 16, i * 16 + 16), at * 16); p.im.instanceColor.array.set(g.cols.subarray(i * 3, i * 3 + 3), at * 3); } }
    g.levels.forEach((L, i) => L.parts.forEach(p => { p.im.count = k[i]; p.im.visible = k[i] > 0; for (const a of [p.im.instanceMatrix, p.im.instanceColor]) { a.clearUpdateRanges(); a.addUpdateRange(0, k[i] * a.itemSize); a.needsUpdate = true; } })); }
}
const WHITE = new THREE.Color(1, 1, 1);
const spread = (kitv, list, o = {}) => kitv.forEach((v, i) => scatter(v, list.filter(e => e.v % kitv.length === i), { ...o, lo: o.lo?.[i] }));
// รุ่นเบาใช้วัสดุเดียวกับรุ่นเต็ม
const dress = (lo, hi) => { const ms = {}; hi.forEach(v => v.parts.forEach(p => ms[p.m.name] = p.m)); lo.forEach(v => v.parts.forEach(p => p.m = ms[p.m.name] || p.m)); return lo; };

function terrain(T) {
  const N = 220, E = 75, g = new THREE.PlaneGeometry(1, 1, N, N), P = g.attributes.position, w = new Float32Array(P.count * 2);
  for (let i = 0; i < P.count; i++) { const f = u => Math.sign(u) * Math.pow(Math.abs(u) * 2, 1.9) * E * .9 + u * 2 * E * .1; const x = f(P.getX(i)), z = f(P.getY(i)) - 6, d = bank(x, z);
    P.setXYZ(i, x, height(x, z), z); const ss = (a, b, v) => { v = Math.min(1, Math.max(0, (v - a) / (b - a))); return v * v * (3 - 2 * v); };
    w[i*2] = 1 - ss(-.15, .42, d + (noise(x*2.3, z*2.3) - .5) * .8); w[i*2+1] = ss(.34, .56, fbm(x*.55 + 9, z*.55) + .1 * Math.exp(-Math.max(d, 0) * .4)); }
  // กลับทิศสามเหลี่ยมให้หันขึ้น
  const ix = g.index.array; for (let i = 0; i < ix.length; i += 3) { const t = ix[i]; ix[i] = ix[i+1]; ix[i+1] = t; }
  g.setAttribute('w', new THREE.BufferAttribute(w, 2)); g.computeVertexNormals();
  const m = new THREE.MeshStandardMaterial({ roughness: 1 });
  m.onBeforeCompile = s => {
    ['leaf', 'moss', 'peb'].forEach(k => { for (const c of 'dna') s.uniforms[k + c] = { value: T[k][c] }; });
    s.vertexShader = 'attribute vec2 w;varying vec2 vW;varying vec3 vP,vNw;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvW=w;vP=position;vNw=normal;');
    s.fragmentShader = 'varying vec2 vW;varying vec3 vP,vNw;uniform sampler2D leafd,leafn,leafa,mossd,mossn,mossa,pebd,pebn,peba;vec3 gN,gA;\n' + s.fragmentShader
      .replace('#include <map_fragment>', `
        vec2 p=vP.xz; mat2 r=mat2(.8,.6,-.6,.8); vec2 pr=r*p;
        float k=smoothstep(.35,.65,texture2D(mossa,p*.037).g);
        vec3 L=mix(texture2D(leafd,p*.55).rgb,texture2D(leafd,pr*.41).rgb,k), M=mix(texture2D(mossd,p*.6).rgb,texture2D(mossd,pr*.43).rgb,k), B=texture2D(pebd,p*.62).rgb; B=mix(vec3(dot(B,vec3(.33))),B,.4)*vec3(1.1,.95,.70);
        M=M*M*vec3(.62,.95,.30)*2.3; L*=vec3(.95,.86,.75)*1.25;
        float lb=dot(B,vec3(.33)),lm=dot(M,vec3(.33)),ll=dot(L,vec3(.33));
        float wb=smoothstep(.35,.65,vW.x+(lb-.25)*.7), wm=smoothstep(.35,.65,vW.y+(lm-ll)*1.2);
        vec3 c=mix(mix(L,M,wm),B,wb);
        vec3 nL=texture2D(leafn,p*.55).xyz*2.-1., nL2=texture2D(leafn,pr*.41).xyz*2.-1.; nL2.xy=nL2.xy*mat2(.8,-.6,.6,.8); nL=mix(nL,nL2,k);
        vec3 nM=texture2D(mossn,p*.6).xyz*2.-1., nB=texture2D(pebn,p*.62).xyz*2.-1.;
        gN=mix(mix(nL*vec3(1.5,1.5,1.),nM,wm),nB*vec3(.8,.8,1.),wb);
        gA=mix(mix(texture2D(leafa,p*.55).rgb,texture2D(mossa,p*.6).rgb,wm),texture2D(peba,p*.62).rgb,wb);
        float wet=smoothstep(.22,.02,vP.y); c*=mix(1.,.45,wet); gA.g=mix(gA.g,.55,wet*.8);
        diffuseColor.rgb=c*(.35+.65*gA.r);`)
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor=gA.g;')
      .replace('#include <normal_fragment_maps>', 'vec3 nw=normalize(normalize(vNw)*gN.z+vec3(gN.x,0.,-gN.y)); normal=normalize((viewMatrix*vec4(nw,0.)).xyz);');
  };
  const me = new THREE.Mesh(g, m); me.receiveShadow = true; me.castShadow = true; m.side = THREE.FrontSide; m.shadowSide = THREE.FrontSide; me.frustumCulled = false; scene.add(me);
}
// ลำต้นสูง: เปลือกไม้สแกน โคนบาน มีร่องราก มอสด้านล่าง
function trunkGeo(seed) {
  const R = 18, H = 26, g = new THREE.CylinderGeometry(1, 1, 1, R, H, true), P = g.attributes.position, U = g.attributes.uv;
  for (let i = 0; i < P.count; i++) { const v = P.getY(i) + .5, a = U.getX(i) * Math.PI * 2, y = Math.pow(v, 1.8) * 24 - .5, cy = Math.max(0, y);
    const root = Math.exp(-cy * 1.9) * (.75 + .55 * Math.sin(a * 5 + seed) + .3 * Math.sin(a * 3 + seed * 2.3)); const r = (.34 * (1 - y / 30)) * (1 + root * .75 + (noise(Math.cos(a) * 1.5 + seed * 7, y * .9 + Math.sin(a) * 1.5) - .5) * .14);
    const bx = Math.sin(y * .13 + seed) * .22 - Math.sin(seed) * .22; P.setXYZ(i, Math.cos(a) * r + bx, y, Math.sin(a) * r); U.setXY(i, U.getX(i) * 2, y * .62); }
  g.computeVertexNormals(); return g;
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
  terrain({ leaf, moss, peb });
  for (const [k, a, wet] of [[rA, .95, 1], [rB, .7, 1], [log, .6, 0], [stump, .75, 0], [roots, .5, 0]]) for (const v of k) for (const p of v.parts) mossy(p.m, moss, a, wet);
  const r = rng(11), col = (h, s, l) => new THREE.Color(1 + (r() - .5) * h, 1 + (r() - .5) * s, 1 + (r() - .5) * l), at = (x, z, dy = 0) => ({ x, z, y: height(x, z) + dy });
  const slopeRot = (x, z) => { const e = .3; return { rx: Math.atan2(height(x, z + e) - height(x, z - e), 2 * e), rz: -Math.atan2(height(x + e, z) - height(x - e, z), 2 * e) }; };
  // หินมอสริมน้ำ
  const rocks = [], small = [], solid = [];
  const rock = (x, z, s, v, dy = -.25, ry = r() * 6.3) => { const c = .85 + r() * .25; (v < 6 ? rocks : small).push({ ...at(x, z, dy * s), s, ry, v: v % 6, c: new THREE.Color(c, c, c) }); solid.push([x, z, s * .9]); };
  const X = streamX, W = streamW;
  rock(X(1.5) - W(1.5) - .55, 1.3, .62, 0, -.35); rock(X(-1.8) + W(-1.8) + .35, -1.8, .55, 3, -.5); rock(X(-4) - W(-4) - .2, -4.2, .8, 4, -.45); rock(X(-7) + W(-7) + .5, -7.2, .95, 1, -.4); rock(X(-9.5) - W(-9.5) - .7, -10, 1.1, 5, -.4); rock(X(-13) + .5, -13.5, .55, 2, -.4); rock(X(-16) + W(-16), -16, 1.2, 0, -.4);
  for (let i = 0; i < 70; i++) { const z = 6 - i * .62, sd = r() < .5 ? -1 : 1, x = X(z) + sd * (W(z) + (r() - .6) * .9), s = .12 + Math.pow(r(), 2.2) * .42; small.push({ ...at(x, z, -.22 * s), s, ry: r() * 6.3, rx: (r() - .5) * .4, v: i, c: col(.1, .1, .3) }); if (s > .3) solid.push([x, z, s]); }
  for (let i = 0; i < 26; i++) { const z = 3 - r() * 26, x = X(z) + (r() - .5) * W(z) * 1.4; small.push({ ...at(x, z, -.05), s: .08 + r() * .17, ry: r() * 6.3, rx: r(), v: i, c: col(.05, .05, .2).multiplyScalar(.7) }); }
  for (let i = 0; i < 26; i++) { const x = (r() - .5) * 60, z = -r() * 60 + 4; if (bank(x, z) < 3) continue; rocks.push({ ...at(x, z, -.4), s: .5 + r() * .9, ry: r() * 6.3, v: i, c: WHITE }); solid.push([x, z, 1.4]); }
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
  const tv = [0, 1, 2, 3].map(() => []), crowns = [];
  trees.forEach(([x, z], i) => { const s = .75 + r() * .55, o = { ...at(x, z), s, ry: r() * 6.3, rz: (r() - .5) * .05, v: i, c: col(.1, .1, .3) }; tv[i % 4].push(o); solid.push([x, z, s * .75]);
    crowns.push({ x, z, y: o.y + (7 + r() * 5) * s, s: s * (1.7 + r() * .6), ry: r() * 6.3, v: i, c: col(.15, .1, .25) }); });
  tv.forEach((l, i) => scatter({ parts: [{ g: trunkGeo(i * 1.7 + .4), m: bm, x: new THREE.Matrix4() }], size: V3(1, 24, 1) }, l)); spread(firLow, crowns, { lo: firFar, loAt: 16 });
  scatter(roots[0], [{ ...at(placed[1][0] - .3, placed[1][1] + .5, -.35), s: .8, ry: 2.2, c: new THREE.Color(.8, .8, .7) }]);
  // สนอ่อน
  const free = (x, z, m) => !solid.some(o => Math.hypot(o[0] - x, o[1] - z) < o[2] * .75 + m);
  const near = [], farT = []; near.push({ ...at(X(-10) + W(-10) + 4.6, -11), s: .62, ry: 1, v: 0, c: WHITE }, { ...at(X(-6) - W(-6) - 4.2, -7.4), s: .5, ry: 3, v: 1, c: WHITE });
  for (let i = 0, n = 0; i < 900 && n < 75; i++) { const x = (r() - .5) * 80, z = -12 - r() * 55; if (bank(x, z) < 2.5 || !free(x, z, .8)) continue; farT.push({ ...at(x, z, -.1), s: .4 + r() * .8, ry: r() * 6.3, v: i, c: col(.15, .1, .25) }); n++; }
  spread(fir, near, { lo: firLow, loAt: 9 }); spread(firLow, farT, { lo: firFar, loAt: 16 });
  // เฟิร์น พุ่ม หญ้า เศษไม้ — แน่นใกล้กล้องและริมน้ำ
  const cloud = (n, zr, xr, minB, maxB, m, fn) => { const o = []; for (let i = 0, k = 0; i < n * 12 && k < n; i++) { const z = zr[0] + Math.pow(r(), 1.5) * (zr[1] - zr[0]), sd = r() < .5 ? -1 : 1, x = X(z) + sd * (W(z) + Math.pow(r(), 1.4) * xr), b = bank(x, z); if (b < minB || b > maxB || !free(x, z, m) || Math.hypot(x - camera.position.x, z - camera.position.z) < .9) continue; const e = fn(x, z, b); if (e) { o.push({ ...at(x, z, -.02), ry: r() * 6.3, v: Math.floor(r() * 97), ...e }); k++; } } return o; };
  spread(fern, cloud(950, [5.5, -42], 17, .35, 40, .1, (x, z) => fbm(x * .3 + 4, z * .3) > .36 && { s: .65 + r() * .75, ...slopeRot(x, z), c: col(.25, .12, .3) }), { lo: fernLo, loAt: 4.5, far: 32 });
  spread(gA, cloud(11000, [6, -26], 8, .15, 12, .0, (x, z) => fbm(x * .6, z * .6 + 5) > .34 && { s: .9 + r() * 1.1, c: col(.3, .1, .4) }), { cast: false, reflect: false, lo: gALo, loAt: 2.8, far: 15 });
  spread(gB, cloud(1500, [6, -30], 8, .1, 14, .0, (x, z) => fbm(x * .5, z * .5 + 5) > .46 && { s: .7 + r() * .9, c: col(.3, .1, .4) }), { cast: false, reflect: false, lo: gBLo, loAt: 3.2, far: 22 });
  spread(shrub, cloud(44, [-4, -34], 15, 1.5, 20, .5, () => ({ s: .5 + r() * .5, c: col(.2, .1, .3).multiplyScalar(.8) })), { far: 40 });
  spread(flower, cloud(420, [5, -14], 5, .3, 6, .0, (x, z) => fbm(x * .9 + 3, z * .9) > .55 && { s: .7 + r() * .7, c: WHITE }), { cast: false, reflect: false, far: 10 });
  spread(sticks, cloud(110, [5, -18], 7, .1, 9, 0, (x, z) => ({ s: .5 + r() * .8, ...slopeRot(x, z) })), { reflect: false, far: 16 }); spread(bark, cloud(90, [5, -14], 6, .1, 9, 0, () => ({ s: .5 + r() * .6, c: new THREE.Color(.7, .65, .6) })), { reflect: false, far: 12 });
  // แสงแดด
  const sun = new THREE.DirectionalLight(sunCol.clone().multiplyScalar(1 / 9), 9 * 1.0); const c0 = V3(0, 0, -14); sun.position.copy(c0).addScaledVector(sunDir, 70); sun.target.position.copy(c0); sun.castShadow = true;
  sun.shadow.mapSize.setScalar(QL.shadow); Object.assign(sun.shadow.camera, { left: -30, right: 30, top: 32, bottom: -32, near: 5, far: 130 }); sun.shadow.bias = -.0006; sun.shadow.normalBias = .03; sun.shadow.radius = 3; scene.add(sun, sun.target);
  return { sun, solid };
}
camera.position.set(streamX(5) + 1.35, 1.35, 5.2);
scene.fog = new THREE.FogExp2(new THREE.Color(.62, .58, .48), 0);
const { sun, solid } = await build();
// เงาแดดทำครั้งเดียว (ดวงอาทิตย์ยังไม่ขยับ)
cull(true); renderer.shadowMap.autoUpdate = false; renderer.shadowMap.needsUpdate = true;
{ const t = new THREE.WebGLRenderTarget(8, 8); renderer.setRenderTarget(t); renderer.render(scene, camera); renderer.setRenderTarget(null); t.dispose(); }
// หมอกแบบง่ายใช้เฉพาะในภาพสะท้อนน้ำ (ภาพหลักใช้หมอกลำแสงใน post.js)
let hid = []; const post = makePost(renderer, scene, camera, sun, { sunDir, sunCol, q: QL, fogCol: new THREE.Color(.11, .15, .155), exposure: +(Q.get('ex') || 1.25), beforeReflect: () => { scene.fog.density = .03; hid = noReflect.filter(o => o.visible); hid.forEach(o => o.visible = false); }, afterReflect: () => { scene.fog.density = 0; hid.forEach(o => o.visible = true); } });
function shot(w, h, look = [streamX(-7) + .2, .7, -7], pos, fov) {
  if (pos) camera.position.set(...pos); camera.fov = fov || (w < h ? 64 : 48); camera.aspect = w / h; camera.updateProjectionMatrix(); camera.lookAt(...look); camera.updateMatrixWorld(); cull();
  renderer.setPixelRatio(1); renderer.setSize(w, h, false); post.size(w, h); const t = performance.now(); post.render(time.value); renderer.getContext().finish(); return { ms: Math.round(performance.now() - t), tris: sceneTris() };
}
const sceneTris = () => { let n = 0; scene.traverse(o => { if (o.isMesh) n += (o.geometry.index?.count || o.geometry.attributes.position.count) / 3 * (o.count ?? 1) * o.visible; }); return Math.round(n); };
window.__rw = { shot, camera, scene, renderer, post, height, streamX, solid, cull, qn };
if (!Q.has('still')) { const { play } = await import('./walk.js'); play({ camera, renderer, post, time, solid, cull, QL, qn, sceneTris }); }
window.__ready = true;
