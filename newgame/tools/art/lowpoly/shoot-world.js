/* WHOLE-SCENE low-poly test · art preview only — changes nothing in the game (no edits to newgame/src).
   Boots the REAL game, then restyles the live scene at runtime:
     terrain + water  → re-sampled to a coarse grid (vertex clustering on x/z) · flat normals · vertex colours snapped to a few bands
     lush trees/bushes/ferns (lush.js G.*) → hand-made faceted pieces (icosahedron canopies, 5-sided trunks) · instance matrices kept
     everything else clay (rocks, grass, props, merged scenery, buildings) → vertex clustering (cell + normal-direction key, so thin walls survive)
                     · flat shading · colours snapped (HSL bands) · wind / paint / wave shaders dropped
     people + animals → Style M (minimal.js) · the game's own clay NPCs / animals / pets hidden
   NODE_PATH=$(npm root -g) node newgame/tools/art/lowpoly/shoot-world.js [clay|field|town|compare]   (no arg = all four)
   outputs (this folder): world-clay.png (the game as it is, for the compare) · world-field.png · world-town.png · world-compare.png */
const { chromium } = require('playwright'); const { spawn } = require('child_process'); const path = require('path'); const fs = require('fs');
const ROOT = path.resolve(__dirname, '../../../..'), OUT = __dirname, PORT = 8995, wait = ms => new Promise(r => setTimeout(r, ms));
const ONLY = process.argv[2];
const SAVE = { v: 3, spiritV: 1, titleSeen: 1, profile: { name: 't', guest: true }, avatar: { hair: 'afro' }, story: { intro: 1, built: 1, slept: 1, howsif: 1, spiritTip: 1, town: 1, townClear: 1, sword: 1, boatFixed: 1 }, has: { sword: 1 }, time: 600, quest: 99, en: 999, hp: 60, spirit: { hp: 2, en: 0, free: 0 }, bag: [{ id: 5, t: 'kingSword', r: 'B' }], eq: { sword: 5 }, gear2: 1, itemV: 2, nextItem: 9 };
/* shots · at = where the player stands · yaw = facing · an / pp = [kind, metres ahead, metres to the screen-left, extra turn] · cam: back, left, up · look ahead, left, up */
const SHOTS = {
  field: { at: [10, -35], yaw: .5, an: [['rabbit', 3.7, 1.75, .55], ['fox', 4.0, -.6, .75], ['deer', 7.6, -1.75, .95]],
    pp: [['farmer', 7.0, 1.45, -.25], ['soldier', 9.0, .1, .15], ['heroine', 6.3, -.85, 1.25]], cam: [5.6, -.3, 3.3, 5.5, .1, .35] },
  town: { at: [186, 20], yaw: 1.57, an: [['rabbit', 2.4, 1.5, .9]], pp: [['farmer', 4.2, 2.3, -.4], ['soldier', 6.5, -2.4, .3], ['heroine', 3.4, -.9, 1.1]], cam: [6, 0, 4.2, 9, 0, 1.5] },
};

/* ======================= runs in the page ======================= */
async function lowpoly(opt) {
  const N = window.__ng, THREE = await import('/newgame/lib/three.module.min.js'), { G: LG } = await import('/newgame/src/lush.js');
  const V = THREE.Vector3, C = new THREE.Color(), HSL = {};
  const KEEP = new WeakSet(); N.scene.traverse(o => { if (o.userData.lpKeep) o.traverse(c => KEEP.add(c)) });
  /* ---- colour bands: hue 1/40 · saturation .12 · lightness .075 (a touch more saturation: flat facets read a bit grey) ---- */
  const band = (r, g, b) => { C.setRGB(r, g, b); C.getHSL(HSL); const h = Math.round(HSL.h * 40) / 40, s = Math.min(1, Math.round(HSL.s * 1.08 / .12) * .12), l = Math.round(HSL.l / .075) * .075; C.setHSL(h, s, Math.max(.04, Math.min(.96, l))); return C };
  /* ---- vertex clustering · cell = [cx, cy, cz] (cy = Infinity: a height field) · byN: split clusters by the dominant normal axis ---- */
  function cluster(g0, cell, o = {}) {
    const g = g0.index ? g0.toNonIndexed() : g0, P = g.attributes.position, Cc = g.attributes.color, n = P.count;
    if (!g.attributes.normal && o.byN) g.computeVertexNormals(); const Nn = g.attributes.normal;
    const key = new Array(n), S = new Map(), [cx, cy, cz] = cell;
    for (let i = 0; i < n; i++) {
      const x = P.getX(i), y = P.getY(i), z = P.getZ(i);
      let k = Math.floor(x / cx) + ',' + (cy === Infinity ? 0 : Math.floor(y / cy)) + ',' + Math.floor(z / cz);
      if (o.byN && Nn) { const a = Nn.getX(i), b = Nn.getY(i), c = Nn.getZ(i), A = Math.abs(a), B = Math.abs(b), Cz = Math.abs(c); k += A > B && A > Cz ? (a > 0 ? 'x' : 'X') : B > Cz ? (b > 0 ? 'y' : 'Y') : (c > 0 ? 'z' : 'Z') }
      key[i] = k; let s = S.get(k); if (!s) S.set(k, s = [0, 0, 0, 0]); s[0] += x; s[1] += y; s[2] += z; s[3]++;
    }
    for (const s of S.values()) { s[0] /= s[3]; s[1] /= s[3]; s[2] /= s[3]; if (o.jit) { const h = Math.sin(s[0] * 12.9898 + s[2] * 78.233) * 43758.5453; s[1] += (h - Math.floor(h) - .5) * o.jit } }
    const pos = [], col = [], seen = new Set();
    for (let t = 0; t < n; t += 3) {
      const a = key[t], b = key[t + 1], c = key[t + 2]; if (a === b || b === c || a === c) continue;
      const sk = [a, b, c].sort().join('|'); if (seen.has(sk)) continue; seen.add(sk);
      const A = S.get(a), B = S.get(b), Cn = S.get(c);
      /* drop slivers whose winding flipped (a cluster crossed over) */
      const e1 = new V(B[0] - A[0], B[1] - A[1], B[2] - A[2]), e2 = new V(Cn[0] - A[0], Cn[1] - A[1], Cn[2] - A[2]), fn = e1.clone().cross(e2);
      if (fn.lengthSq() < 1e-10) continue;
      if (o.hf && fn.y < 0) continue;
      pos.push(...A.slice(0, 3), ...B.slice(0, 3), ...Cn.slice(0, 3));
      if (Cc) { let r = 0, gg = 0, bb = 0; for (let q = 0; q < 3; q++) { r += Cc.getX(t + q); gg += Cc.getY(t + q); bb += Cc.getZ(t + q) } const k = band(r / 3, gg / 3, bb / 3); if (o.vary) { const cx0 = (A[0] + B[0] + Cn[0]) / 3, cz0 = (A[2] + B[2] + Cn[2]) / 3, hh = Math.sin(cx0 * 91.7 + cz0 * 47.3) * 9631.1, f = 1 + (hh - Math.floor(hh) - .5) * o.vary; k.multiplyScalar(f) } for (let q = 0; q < 3; q++) col.push(k.r, k.g, k.b) }
    }
    const G = new THREE.BufferGeometry(); G.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); if (Cc) G.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
    G.computeVertexNormals(); G.computeBoundingSphere(); G.computeBoundingBox(); G.userData.lp = 1; return G;
  }
  /* ---- hand-made faceted lush pieces (same footprint as lush.js G.*) ---- */
  const ico = (r, x, y, z, sx = 1, sy = 1, sz = 1, d = 0, seed = 1) => { const g = new THREE.IcosahedronGeometry(r, d), p = g.attributes.position;
    for (let i = 0; i < p.count; i++) { const h = Math.sin((p.getX(i) * 7.1 + p.getY(i) * 3.3 + p.getZ(i) * 5.7 + seed) * 43.7) * .5; p.setXYZ(i, p.getX(i) * sx * (1 + h * .18), p.getY(i) * sy * (1 + h * .12), p.getZ(i) * sz * (1 + h * .18)) }
    g.translate(x, y, z); return g };
  const cyl = (r0, r1, h, n, x, y, z, rz = 0) => { const g = new THREE.CylinderGeometry(r0, r1, h, n); if (rz) g.rotateZ(rz); g.translate(x, y, z); return g.toNonIndexed() };
  const mergeG = parts => { const L = parts.map(g => (g.index ? g.toNonIndexed() : g)), n = L.reduce((a, g) => a + g.attributes.position.count, 0), pos = new Float32Array(n * 3); let o = 0; for (const g of L) { pos.set(g.attributes.position.array, o); o += g.attributes.position.count * 3 }
    const G = new THREE.BufferGeometry(); G.setAttribute('position', new THREE.BufferAttribute(pos, 3)); G.computeVertexNormals(); G.computeBoundingSphere(); G.userData.lp = 1; return G };
  const LP = new Map();
  LP.set(LG.crown, mergeG([ico(1.1, 0, 2.35, 0, 1, .8, 1, 0, 1), ico(.78, .72, 2.05, .3, 1, .82, 1, 0, 2), ico(.8, -.62, 2.12, -.35, 1, .85, 1, 0, 3), ico(.66, .1, 2.95, -.15, 1, .85, 1, 0, 4)]));
  LP.set(LG.trunk, mergeG([cyl(.13, .24, 1.8, 5, 0, .9, 0), cyl(.05, .08, .8, 4, .28, 1.5, 0, -.8)]));
  LP.set(LG.bush, mergeG([ico(.55, 0, .38, 0, 1.05, .85, 1.05, 0, 5), ico(.4, .36, .3, .16, 1, .85, 1, 0, 6), ico(.38, -.3, .28, -.15, 1, .85, 1, 0, 7)]));
  LP.set(LG.stump, mergeG([cyl(.3, .38, .45, 6, 0, .22, 0), cyl(.08, .12, .4, 4, .3, .12, .1, -1.2)]));
  LP.set(LG.stem, mergeG([cyl(.06, .08, .32, 5, 0, .16, 0)]));
  LP.set(LG.cap, (() => { const g = new THREE.ConeGeometry(.22, .18, 6); g.translate(0, .38, 0); return mergeG([g]) })());
  LP.set(LG.fern, mergeG(Array.from({ length: 6 }, (_, i) => { const a = i / 6 * 6.283, g = new THREE.ConeGeometry(.11, .85, 3); g.rotateX(Math.PI / 2 - .5); g.rotateY(a); g.translate(Math.sin(a) * .38, .3, Math.cos(a) * .38); return g })));
  LP.set(LG.bigleaf, mergeG(Array.from({ length: 4 }, (_, i) => { const a = i * 1.7, g = new THREE.ConeGeometry(.22, 1.0, 3); g.scale(1, 1, .3); g.rotateX(Math.PI / 2 - .45); g.rotateY(a); g.translate(Math.sin(a) * .38, .5, Math.cos(a) * .38); return g })));
  /* ---- materials: one flat, plain MeshStandardMaterial per original (no wind / paint / wave shaders) ---- */
  const TA = new Map(), cv = document.createElement('canvas'); cv.width = cv.height = 8; const cx2 = cv.getContext('2d', { willReadFrequently: true });
  const texAvg = t => { if (TA.has(t)) return TA.get(t); let k = new THREE.Color(.8, .78, .74); try { const im = t.image; if (im && im.width) { cx2.clearRect(0, 0, 8, 8); cx2.drawImage(im, 0, 0, 8, 8); const d = cx2.getImageData(0, 0, 8, 8).data; let r = 0, g = 0, b = 0, n = 0; for (let i = 0; i < d.length; i += 4) if (d[i + 3] > 40) { r += d[i]; g += d[i + 1]; b += d[i + 2]; n++ } if (n) k = new THREE.Color().setRGB(r / n / 255, g / n / 255, b / n / 255, THREE.SRGBColorSpace) } } catch (e) {} TA.set(t, k); return k };
  const MM = new Map();
  const flatMat = (m, o = {}) => { if (MM.has(m)) return MM.get(m); if (m.isShaderMaterial || m.isPointsMaterial || m.isLineBasicMaterial || m.isSpriteMaterial || m.isMeshBasicMaterial || m.visible === false) { MM.set(m, m); return m }
    const c0 = m.color ? m.color.clone() : new THREE.Color(1, 1, 1); if (m.map && !o.keepMap) c0.multiply(texAvg(m.map)); const k = band(c0.r, c0.g, c0.b).clone();
    const n = new THREE.MeshStandardMaterial({ color: k, vertexColors: m.vertexColors, flatShading: true, roughness: o.rough ?? .92, metalness: Math.min(.2, m.metalness || 0), map: o.keepMap ? m.map : null, transparent: m.transparent, opacity: m.opacity, side: o.ds ? THREE.DoubleSide : m.side, emissive: m.emissive || 0, emissiveIntensity: m.emissiveIntensity ?? 1, depthWrite: m.depthWrite, alphaTest: m.alphaTest });
    MM.set(m, n); return n };
  const GM = new Map(); let nGeo = 0;
  /* hard-edged (boxes, walls: one position with several normals) → split clusters by normal so thin walls survive · smooth clay → plain clustering (no cracks) */
  const hard = g => { const P = g.attributes.position, Nn = g.attributes.normal; if (!Nn) return true; const F = new Map(); let h = 0, n = 0;
    for (let i = 0; i < P.count; i++) { const k = Math.round(P.getX(i) * 500) + ',' + Math.round(P.getY(i) * 500) + ',' + Math.round(P.getZ(i) * 500), f = F.get(k);
      if (!f) F.set(k, [Nn.getX(i), Nn.getY(i), Nn.getZ(i)]); else { n++; if (f[0] * Nn.getX(i) + f[1] * Nn.getY(i) + f[2] * Nn.getZ(i) < .8) h++ } } return n > 0 && h / n > .25 };
  const isTerrain = (o, g) => { const b = g.boundingBox || (g.computeBoundingBox(), g.boundingBox); const sx = b.max.x - b.min.x, sz = b.max.z - b.min.z, sy = b.max.y - b.min.y; if (o.isInstancedMesh || Math.max(sx, sz) < 30 || sy > .35 * Math.max(sx, sz) || g.attributes.position.count < 600) return false;
    if (g.userData.hf !== undefined) return g.userData.hf; if (!g.attributes.normal) g.computeVertexNormals(); const nn = g.attributes.normal; let up = 0; for (let i = 0; i < nn.count; i++) if (nn.getY(i) > .6) up++; return (g.userData.hf = up / nn.count > .93) };
  const stat = { terrain: 0, water: 0, lush: 0, clustered: 0, mapped: 0, hidden: 0 };
  /* the game's own clay people / animals / pets */
  const actors = new Set(); const addA = r => r && r.isObject3D && actors.add(r);
  try { for (const m of N.mons || []) addA(m.g || m.root || m.mesh) } catch (e) {}
  try { for (const e of (N.PA && N.PA.values ? N.PA.values() : [])) addA(e.root || e.g) } catch (e) {}
  try { for (const w of N.WALKERS || []) addA(w.root || w.g || w.A && w.A.root) } catch (e) {}
  N.scene.traverse(o => { if (o.userData && (o.userData.npc || o.userData.rig || o.userData.hipL)) addA(o) });
  for (const o of N.scene.children) if (o.userData.actor) addA(o);
  const off = o => { if (o.__off) return; o.__off = 1; o.visible = false; Object.defineProperty(o, 'visible', { get: () => false, set() {}, configurable: true }) };
  if (opt.hideActors) for (const a of actors) if (!KEEP.has(a) && a !== N.PLR) { off(a); stat.hidden++ }
  if (N.PLR) for (const c of N.PLR.children) off(c);
  N.scene.traverse(o => {
    if (KEEP.has(o) || o.userData.lp || !(o.isMesh) || o.isSkinnedMesh) return; o.userData.lp = 1;
    const m0 = Array.isArray(o.material) ? null : o.material; if (!m0) return; const g0 = o.geometry; if (!g0 || !g0.attributes.position || g0.attributes.position.count < 12 && !LP.has(g0)) { if (m0) o.material = flatMat(m0); return }
    if (m0.isShaderMaterial || m0.isMeshBasicMaterial || m0.visible === false) return;
    if (m0.map && (m0.transparent || m0.alphaTest > 0 || m0.alphaMap)) return;   /* alpha-cut decals / sprites: a flat colour would show their whole quad */
    /* water: big transparent physical sheet → coarse faceted grid, gently rippled */
    if (m0.transparent && (m0.isMeshPhysicalMaterial || m0.opacity < .9) && isTerrain(o, g0)) {
      let G = GM.get(g0); if (!G) { G = cluster(g0, [2.6, Infinity, 2.6], { jit: .1, hf: 1, vary: .1 }); GM.set(g0, G) } o.geometry = G;
      const w = new THREE.MeshStandardMaterial({ vertexColors: !!G.attributes.color, color: m0.vertexColors ? '#ffffff' : m0.color, flatShading: true, roughness: .35, metalness: .05, transparent: true, opacity: Math.max(.62, m0.opacity), depthWrite: false });
      o.material = w; stat.water++; return;
    }
    if (isTerrain(o, g0) && !m0.map) { let G = GM.get(g0); if (!G) { G = cluster(g0, [1.7, Infinity, 1.7], { jit: .45, hf: 1, vary: .42 }); GM.set(g0, G) } o.geometry = G; o.material = flatMat(m0, { rough: 1 }); stat.terrain++; return }
    if (LP.has(g0)) { o.geometry = LP.get(g0); o.material = flatMat(m0); stat.lush++; }
    else if (m0.map && !(m0.map.image && m0.map.image.width)) { o.material = flatMat(m0, { keepMap: true }); stat.mapped++ }
    else { let G = GM.get(g0); if (!G) { g0.computeBoundingSphere(); const r = g0.boundingSphere.radius, big = r > 4, c = big ? .2 : Math.max(.05, Math.min(.3, r / 3.2)); G = cluster(g0, [c, c, c], { byN: hard(g0) }); GM.set(g0, G); nGeo++ } o.geometry = G; o.material = flatMat(m0, { ds: 1 }); stat.clustered++ }
    if (o.isInstancedMesh && o.instanceColor) { const a = o.instanceColor.array; for (let i = 0; i < a.length; i += 3) { const k = band(a[i], a[i + 1], a[i + 2]); a[i] = k.r; a[i + 1] = k.g; a[i + 2] = k.b } o.instanceColor.needsUpdate = true }
  });
  stat.geos = nGeo; return stat;
}

/* ======================= node side ======================= */
async function boot(b) {
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2 }), pg = await ctx.newPage();
  pg.on('pageerror', e => console.log('ERR', e.message));
  await pg.addInitScript(s => { if (sessionStorage.getItem('s')) return; sessionStorage.setItem('s', 1); localStorage.clear(); for (const [k, v] of [['ng_nozap', '1'], ['ng_ctrl', 'pad']]) localStorage.setItem(k, v); localStorage.setItem('ng_save_v3', s) }, JSON.stringify(SAVE));
  await pg.goto(`http://127.0.0.1:${PORT}/newgame/index.html`, { timeout: 90000 }); await pg.waitForFunction(() => window.__ng && window.__ng.PL, null, { timeout: 120000 }); await wait(3000);
  /* draw calls / tris of the main scene pass (the grade composer resets renderer.info on its own passes) */
  await pg.evaluate(() => { const N = window.__ng; N.scene.onAfterRender = r => { window.__lpInfo = { calls: r.info.render.calls, tris: r.info.render.triangles } } });
  return { ctx, pg };
}
async function stage(pg, P, conv) {
  return pg.evaluate(async ([P, conv, LPsrc]) => {
    const N = window.__ng, { MIN } = await import('/newgame/tools/art/lowpoly/minimal.js');
    if (P.at) N.placeMe(P.at[0], P.at[1]);
    await new Promise(r => setTimeout(r, 6000));   /* let the chunks around the new spot build */
    const q0 = N.me, q = { x: q0.x, z: q0.z, y: N.groundH(q0.x, q0.z) }; N.faceTo(q.x + Math.sin(P.yaw), q.z + Math.cos(P.yaw));
    const f = [Math.sin(P.yaw), Math.cos(P.yaw)], r = [f[1], -f[0]], at = (fw, sd) => [q.x + f[0] * fw + r[0] * sd, q.z + f[1] * fw + r[1] * sd];
    const cxz = at(-P.cam[0], P.cam[1]), lk = at(P.cam[3], P.cam[4]); window.__ngCam = { p: [cxz[0], q.y + P.cam[2], cxz[1]], l: [lk[0], q.y + P.cam[5], lk[1]] };
    if (!conv) return { me: [q.x, q.y, q.z] };
    const hide = () => { if (N.PLR) for (const c of N.PLR.children) c.visible = false }; hide(); setInterval(hide, 50);
    const put = (k, x, z, ry) => { const m = MIN[k](); m.userData.lpKeep = 1; m.position.set(x, N.groundH(x, z), z); m.rotation.y = ry; N.scene.add(m); return m };
    put('hero', q.x, q.z, P.yaw);
    for (const [k, fw, sd, turn] of [...P.an, ...P.pp]) { const [x, z] = at(fw, sd); put(k, x, z, Math.atan2(cxz[0] - x, cxz[1] - z) + turn) }
    try { const { PRESETS } = await import('/newgame/src/grade.js'); for (const k in PRESETS) PRESETS[k].tilt = Math.min(PRESETS[k].tilt, .15) } catch (e) {}
    const lowpoly = eval('(' + LPsrc + ')'); const st = await lowpoly({ hideActors: true });
    window.__lpTimer = setInterval(() => lowpoly({ hideActors: true }), 700);   /* chunks / LODs built later */
    return { me: [q.x, q.y, q.z], st };
  }, [P, conv, lowpoly.toString()]);
}
async function shoot(b, name, P, conv) {
  const { ctx, pg } = await boot(b);
  if (P.findTown) P.at = await pg.evaluate(P.findTown);
  const info0 = await pg.evaluate(() => new Promise(r => setTimeout(() => r(window.__lpInfo), 300)));
  const st = await stage(pg, P, conv); console.log(name, JSON.stringify(st));
  await wait(1500); await pg.evaluate(() => { window.__ng.speed = .02; document.querySelectorAll('.ov').forEach(o => o.remove()) }); await wait(10000);
  console.log(name, 'info', JSON.stringify(await pg.evaluate(() => window.__lpInfo)));
  if (process.env.DBG) console.log(JSON.stringify(await pg.evaluate(async () => { const N = window.__ng, THREE = await import('/newgame/lib/three.module.min.js'), rc = new THREE.Raycaster(), out = [];
    for (const [x, y] of [[-.78, .117], [-.8, .12], [-.75, .11]]) { rc.setFromCamera(new THREE.Vector2(x, y), N.camera); const h = rc.intersectObjects(N.scene.children, true).filter(i => { let p = i.object; while (p) { if (!p.visible) return false; p = p.parent } return i.object.material && i.object.material.visible !== false })[0];
      if (h) { const o = h.object, g = o.geometry; { const ch = []; let p = o; while (p && p !== N.scene) { ch.push(p.type + ':' + p.name + ':' + Object.keys(p.userData).join('.')); p = p.parent } out.push([x, y, g.type, g.attributes.position.count, o.material.type, o.material.transparent, o.material.opacity, Math.round(h.distance), ch.join(' < ')]) } } } return out })));
  await pg.addStyleTag({ content: '#toast{display:none!important}' }); await wait(300);
  await pg.screenshot({ path: OUT + '/' + name + '.png', timeout: 120000 }); await ctx.close();
}
(async () => {
  const srv = spawn('python3', ['-m', 'http.server', String(PORT), '--bind', '127.0.0.1'], { cwd: ROOT, stdio: 'ignore' }); await wait(900);
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  try {
    const P2 = JSON.parse(process.env.P || '{}');
    if (!ONLY || ONLY === 'clay') await shoot(b, 'world-clay', Object.assign({}, SHOTS.field, P2), false);
    if (!ONLY || ONLY === 'field') await shoot(b, 'world-field', Object.assign({}, SHOTS.field, P2), true);
    if (!ONLY || ONLY === 'town') await shoot(b, process.env.NAME || 'world-town', Object.assign({}, SHOTS.town, P2), process.env.CONV !== '0');
    if (!ONLY || ONLY === 'compare') {
      const pg = await b.newPage({ viewport: { width: 1600, height: 900 } }), img = f => `http://127.0.0.1:${PORT}/newgame/tools/art/lowpoly/${f}?t=${Date.now()}`;
      await pg.goto(`http://127.0.0.1:${PORT}/newgame/tools/art/lowpoly/minimal.js`); await pg.setContent(`<html><body style="margin:0;width:1600px;height:900px;background:#f4efe6;font-family:sans-serif;display:flex;gap:28px;justify-content:center;align-items:center">
        ${[['world-clay.png', 'ตอนนี้ · now', 'ดินปั้น · clay'], ['world-field.png', 'ทั้งฉากเหลี่ยม · full low-poly', 'ทุ่ง · field'], ['world-town.png', 'ทั้งฉากเหลี่ยม · full low-poly', 'เมือง · town']].map(([f, a, s]) =>
          `<div style="text-align:center"><img src="${img(f)}" style="height:780px;border-radius:18px;box-shadow:0 6px 24px #0003"><div style="margin-top:12px;font-size:24px;font-weight:700;color:#3a3230">${a}</div><div style="font-size:16px;color:#8a7a6a">${s}</div></div>`).join('')}</body></html>`);
      await pg.waitForFunction(() => [...document.images].every(i => i.complete)); await wait(500); await pg.screenshot({ path: OUT + '/world-compare.png' }); await pg.close();
    }
  } catch (e) { console.log('threw', e.stack) }
  await b.close(); srv.kill();
})();
