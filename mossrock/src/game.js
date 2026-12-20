/* มอสบนหิน v0.5 — ฉาก + หน้าจอ (กติกาอยู่ใน sim.js · ภาพหิน/มอสอยู่ใน real.js) */
import { THREE, makeRealRock, STAGE_VIEW, C, dice } from './real.js';
import * as G from './sim.js';

/* ---------- เซฟ ---------- */
const KEY = 'mossrock_save_v1';
let S; try { S = JSON.parse(localStorage.getItem(KEY)) } catch (e) {}
if (!S || S.v !== 1) S = G.newSave(Date.now());
G.fixSave(S);
let skip = 0;                                       // ชั่วโมงที่ข้ามไป (ปุ่มทดสอบเท่านั้น)
const now = () => Date.now() + skip * G.H;
G.catchUp(S, now());
const save = () => { S.t = now(); localStorage.setItem(KEY, JSON.stringify(S)) };
save();

/* ---------- ฉาก ---------- */
const R = new THREE.WebGLRenderer({ antialias: true });
R.setPixelRatio(Math.min(devicePixelRatio, 2)); R.shadowMap.enabled = true; R.shadowMap.type = THREE.PCFSoftShadowMap;
R.toneMapping = THREE.ACESFilmicToneMapping; R.outputColorSpace = THREE.SRGBColorSpace;
document.getElementById('view').append(R.domElement);
const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(30, 1, .1, 100);
const skyTex = (top, bot) => { const c = document.createElement('canvas'); c.width = 2; c.height = 256; const g = c.getContext('2d'), gr = g.createLinearGradient(0, 0, 0, 256); gr.addColorStop(0, top); gr.addColorStop(1, bot); g.fillStyle = gr; g.fillRect(0, 0, 2, 256); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t };
const SKY = { day: skyTex('#dfe7e3', '#c9d3cc'), window: skyTex('#f1f3ea', '#dcdccb'), corner: skyTex('#b7bdb8', '#9da39d'), night: skyTex('#2b2a33', '#5a4636') };
const hemi = new THREE.HemisphereLight('#eef6ff', '#7d6a55', 1.1); scene.add(hemi);
const sun = new THREE.DirectionalLight('#fff1dc', 3.2); sun.position.set(-5, 6, 4); sun.castShadow = true; sun.shadow.mapSize.set(1536, 1536);
Object.assign(sun.shadow.camera, { left: -4, right: 7, top: 4, bottom: -4 }); sun.shadow.radius = 8; sun.shadow.bias = -.0006; scene.add(sun);
const back = new THREE.DirectionalLight('#cfe3ff', .8); back.position.set(4, 3, -5); scene.add(back);
const lamp = new THREE.PointLight('#ffb36b', 0, 30, 1.6); lamp.position.set(3.2, 4.6, 2.2); lamp.castShadow = true; lamp.shadow.mapSize.set(1024, 1024); lamp.shadow.radius = 6; scene.add(lamp);
function lightForHour() {   /* กลางวัน 6–18 น. · นอกนั้นโคมไฟยามเย็น */
  const h = new Date(now()).getHours(), night = h < 6 || h >= 18;
  const sp = S.spot, sunny = G.sunNow(S, now());   /* ที่วาง: ริมหน้าต่าง = สว่าง (แดดตรงช่วง 10–15 น.) · มุมห้อง = สลัว */
  scene.background = night ? SKY.night : SKY[sp === 'mid' ? 'day' : sp]; hemi.intensity = night ? .45 : sp === 'corner' ? .55 : sp === 'window' ? 1.3 : 1.1; hemi.color.set(night ? '#6b7a99' : '#eef6ff');
  sun.intensity = night ? 0 : sp === 'corner' ? .9 : sunny ? 5.2 : sp === 'window' ? 3.8 : 3.2; sun.color.set(sunny ? '#ffe6bf' : '#fff1dc'); back.intensity = night ? .35 : .8; lamp.intensity = night ? 60 : 0; R.toneMappingExposure = night ? .9 : 1;
  document.body.classList.toggle('night', night);
}

/* โต๊ะไม้ */
const wood = (() => { const c = document.createElement('canvas'); c.width = 1024; c.height = 512; const g = c.getContext('2d'), r = dice(5);
  g.fillStyle = '#a8805c'; g.fillRect(0, 0, 1024, 512);
  for (let i = 0; i < 260; i++) { const y = r() * 512; g.strokeStyle = `rgba(${r() < .5 ? '60,35,20' : '230,200,160'},${.04 + r() * .08})`; g.lineWidth = 1 + r() * 4; g.beginPath(); g.moveTo(0, y); for (let x = 0; x <= 1024; x += 32) g.lineTo(x, y + Math.sin(x * .006 + i) * 6); g.stroke() }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t })();
const table = new THREE.Mesh(new THREE.BoxGeometry(14, .3, 9), new THREE.MeshPhysicalMaterial({ map: wood, roughness: .55, clearcoat: .25, clearcoatRoughness: .4 }));
table.position.y = -.15; table.receiveShadow = true; scene.add(table);

/* โหล + ชั้นวัสดุ */
const glass = new THREE.MeshPhysicalMaterial({ color: '#f2fbf8', transmission: 1, roughness: .02, thickness: .15, ior: 1.5, clearcoat: 1, clearcoatRoughness: .03, side: THREE.DoubleSide, transparent: true });
const JAR = [[0, 0], [1.05, 0], [1.2, .12], [1.25, .4], [1.25, 1.5], [1.15, 1.95], [.85, 2.25], [.8, 2.4], [.88, 2.46], [.88, 2.55]];
scene.add(new THREE.Mesh(new THREE.LatheGeometry(JAR.map(([x, y]) => new THREE.Vector2(x, y)), 96), glass));
let TOP = .02;
for (const [h, col, grain] of [[.2, '#9aa2a2', 3], [.06, '#262423', 4], [.32, '#4f3a2a', 5]]) {   /* กรวด ถ่าน ดิน */
  const geo = new THREE.CylinderGeometry(1.17, 1.13, h, 64, 4), p = geo.attributes.position, cl = [], c0 = C(col), cc = new THREE.Color(), r = dice(grain);
  for (let i = 0; i < p.count; i++) { cc.copy(c0).multiplyScalar(.75 + r() * .5); cl.push(cc.r, cc.g, cc.b) }
  geo.setAttribute('color', new THREE.Float32BufferAttribute(cl, 3));
  const m = new THREE.Mesh(geo, new THREE.MeshPhysicalMaterial({ vertexColors: true, roughness: .95 })); m.position.y = TOP + h / 2; m.receiveShadow = true; scene.add(m); TOP += h;
}
const PEBBLES = [];   /* กรวดประดับ: ซ่อนเม็ดที่อยู่ใต้หิน */
{ const r = dice(77), g = new THREE.IcosahedronGeometry(1, 1);
  for (let i = 0; i < 70; i++) { const a = r() * 6.28, d = 1.08 * Math.sqrt(r()), s = .02 + r() * .035;
    const m = new THREE.Mesh(g, new THREE.MeshPhysicalMaterial({ color: ['#8b8f8c', '#b5b2a8', '#6e6a64', '#cfc8bb'][i % 4], roughness: .8 })); m.scale.set(s * 1.2, s * .7, s); m.position.set(Math.cos(a) * d, TOP + s * .3, Math.sin(a) * d); m.rotation.set(r() * 3, r() * 3, 0); m.castShadow = true; scene.add(m); PEBBLES.push(m) } }
/* ฝาไม้ก๊อก: ปิด = บนปากโหล · เปิด = วางนอนราบบนโต๊ะข้างโหล */
const cork = new THREE.Mesh(new THREE.CylinderGeometry(.84, .78, .36, 48), new THREE.MeshPhysicalMaterial({ color: '#b98d5e', roughness: .95 })); cork.castShadow = true; scene.add(cork);
const placeCork = () => { if (S.lid) { cork.position.set(0, 2.62, 0); cork.rotation.set(0, 0, 0) } else { cork.position.set(-1.05, .18, 1.95); cork.rotation.set(0, 0, 0) } };
/* ไอน้ำเกาะกระจก: เห็นเมื่อปิดฝาและชื้นพอ */
const fog = (() => { const r = dice(9), im = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 8, 6), new THREE.MeshPhysicalMaterial({ color: '#ffffff', transmission: .35, roughness: .25, transparent: true, opacity: .8 }), 900), M4 = new THREE.Matrix4(), Q = new THREE.Quaternion(), V = new THREE.Vector3();
  for (let i = 0; i < 900; i++) { const y = .75 + r() * 1.25, a = r() * 6.28, rad = (y < 1.5 ? 1.235 : 1.235 - (y - 1.5) * .22), s = .012 + .024 * r() ** 2; Q.setFromAxisAngle(new THREE.Vector3(0, 1, 0), -a); M4.compose(V.set(Math.cos(a) * rad, y, Math.sin(a) * rad), Q, new THREE.Vector3(s * .4, s, s)); im.setMatrixAt(i, M4) }
  scene.add(im); return im })();

/* ---------- หิน ---------- */
const VIEW = new Map();      // id → { rock, key }
const visState = c => ({ fresh: S.spot === 'corner' ? 'dim' : 'fresh', soggy: 'fresh', thirsty: 'thirsty', wilt: 'wilt', dormant: 'dormant', waking: 'wilt' })[c];
function coverOf(g) { const s = G.stageOf(g), f = G.fracOf(g), a = STAGE_VIEW[s], b = STAGE_VIEW[Math.min(5, s + 1)]; return { cover: a.cover + (b.cover - a.cover) * (s >= 5 ? 0 : f), spores: s >= 4 ? Math.round(a.spores + (b.spores - a.spores) * f) : 0 } }
function syncRocks() {
  for (const [id, v] of VIEW) if (!S.rocks.some(r => r.id === id)) { scene.remove(v.rock.group); VIEW.delete(id) }
  for (const r of S.rocks) {
    let v = VIEW.get(r.id);
    if (!v) { const rock = makeRealRock({ seed: r.seed, kind: r.kind, species: r.sp }); rock.group.userData.id = r.id; scene.add(rock.group); v = { rock, key: '' }; VIEW.set(r.id, v) }
    v.rock.group.position.set(r.x, TOP - .03, r.z); v.rock.group.rotation.y = r.rot;
    const cv = coverOf(r.g), st = visState(G.condOf(r, S.moist)), mo = Math.round(r.mold * 10) / 10, pa = Math.round(r.patch * 10) / 10, key = [st, cv.cover.toFixed(3), cv.spores, mo, pa].join(':');
    if (key !== v.key) { v.rock.set({ ...cv, state: st, mold: mo, patch: pa }); v.key = key }
  }
  for (const m of PEBBLES) m.visible = !S.rocks.some(r => Math.hypot(m.position.x - r.x, m.position.z - r.z) < G.footOf(r) * .85);
  placeRing();
}

/* ---------- กล้อง หมุน ซูม พ่น ---------- */
let yaw = .35, pitch = .36, dist = 10.6, vy = 0; const ptr = new Map(); let pinch = 0, last = null, moved = 0, sprayOn = false, spraying = false;
const FOC = new THREE.Vector3(0, 1, 0), FOC_TO = FOC.clone();   /* จุดที่กล้องมอง: โหล หรือชั้นโชว์ (ค่อย ๆ เลื่อน) */
const placeCam = () => { FOC.lerp(FOC_TO, .08); cam.position.set(FOC.x + Math.sin(yaw) * Math.cos(pitch) * dist, FOC.y + Math.sin(pitch) * dist + .1, FOC.z + Math.cos(yaw) * Math.cos(pitch) * dist); cam.lookAt(FOC) };
const ray = new THREE.Raycaster(), ndc = new THREE.Vector2(), sprayAt = new THREE.Vector3(1e9, 0, 0);
const toNdc = (x, y) => ndc.set(x / innerWidth * 2 - 1, -(y / innerHeight) * 2 + 1);
function aimSpray(x, y) { ray.setFromCamera(toNdc(x, y), cam); const p = new THREE.Vector3(); if (ray.ray.intersectPlane(new THREE.Plane(new THREE.Vector3(0, 1, 0), -1.4), p) && Math.hypot(p.x, p.z) < 1.1) { sprayAt.copy(p); return true } sprayAt.set(1e9, 0, 0); return false }
const cvs = R.domElement;
cvs.addEventListener('pointerdown', e => { ptr.set(e.pointerId, [e.clientX, e.clientY]); last = [e.clientX, e.clientY]; moved = 0; vy = 0; cvs.setPointerCapture(e.pointerId); if (sprayOn && ptr.size === 1) spraying = aimSpray(e.clientX, e.clientY); if (arranging && ptr.size === 1) grab(e.clientX, e.clientY); else drag = null });
cvs.addEventListener('pointermove', e => {
  if (!ptr.has(e.pointerId)) return; ptr.set(e.pointerId, [e.clientX, e.clientY]);
  if (ptr.size === 2) { spraying = false; drag = null; const [a, b] = [...ptr.values()], d = Math.hypot(a[0] - b[0], a[1] - b[1]); if (pinch) dist = Math.min(14, Math.max(4.5, dist * pinch / d)); pinch = d; return }
  const dx = e.clientX - last[0], dy = e.clientY - last[1]; last = [e.clientX, e.clientY]; moved += Math.abs(dx) + Math.abs(dy);
  if (sprayOn) { spraying = aimSpray(e.clientX, e.clientY); return }
  if (drag) { dragTo(e.clientX, e.clientY); return }
  yaw -= dx * .008; vy = -dx * .008; pitch = Math.min(1.1, Math.max(.05, pitch + dy * .005));
});
const lift = e => { const wasTap = moved < 8 && ptr.size === 1; ptr.delete(e.pointerId); pinch = 0; spraying = false; if (drag) { drag = null; bad = false; save(); placeRing() } if (ptr.size === 1) last = [...ptr.values()][0]; if (wasTap && !sprayOn) tapAt(e.clientX, e.clientY) };
cvs.addEventListener('pointerup', lift); cvs.addEventListener('pointercancel', e => { ptr.delete(e.pointerId); pinch = 0; spraying = false; drag = null });
addEventListener('wheel', e => { dist = Math.min(14, Math.max(4.5, dist * (1 + e.deltaY * .001))) }, { passive: true });

/* ละอองน้ำ */
const mist = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 6, 4), new THREE.MeshPhysicalMaterial({ color: '#dff3ff', transmission: .5, roughness: .1, transparent: true, opacity: .8 }), 300);
mist.count = 0; scene.add(mist); const drops = [];
function mistTick(dt) {
  if (spraying && !S.lid) { for (let i = 0; i < 8 && drops.length < 300; i++) drops.push({ p: new THREE.Vector3(sprayAt.x + (Math.random() - .5) * .25, 2.7, sprayAt.z + (Math.random() - .5) * .25), v: new THREE.Vector3((Math.random() - .5) * .4, -1.5 - Math.random(), (Math.random() - .5) * .4) }); G.spray(S, dt); dirty = true }
  const M4 = new THREE.Matrix4(), Q = new THREE.Quaternion(), SC = new THREE.Vector3(.03, .045, .03);
  for (let i = drops.length - 1; i >= 0; i--) { const d = drops[i]; d.v.y -= 3 * dt; d.p.addScaledVector(d.v, dt); if (d.p.y < TOP + .05) drops.splice(i, 1) }
  drops.forEach((d, i) => { M4.compose(d.p, Q, SC); mist.setMatrixAt(i, M4) }); mist.count = drops.length; mist.instanceMatrix.needsUpdate = true;
}

/* แตะหิน → ข้อมูล */
function rockAt(x, y) { ray.setFromCamera(toNdc(x, y), cam); const hit = ray.intersectObjects([...VIEW.values()].map(v => v.rock.group), true)[0]; let o = hit && hit.object; while (o && o.userData.id === undefined) o = o.parent; return o ? o.userData.id : null }
function tapAt(x, y) { if (arranging || onShelf) return; const id = rockAt(x, y); if (id !== null) openRock(id) }

/* v0.4 จัดหิน: แตะหินเพื่อเลือก · ลากไปวาง (วงเขียว = วางได้ · แดง = ชนหินอื่นหรือกระจก) · ปุ่มหมุน */
let arranging = false, sel = null, drag = null, bad = false;
const ringMat = new THREE.MeshBasicMaterial({ color: '#f4f0d8', transparent: true, opacity: .9, depthTest: false }), ring = new THREE.Mesh(new THREE.TorusGeometry(1, .05, 8, 64), ringMat);
ring.rotation.x = Math.PI / 2; ring.renderOrder = 5; ring.visible = false; scene.add(ring);
function placeRing() { const r = arranging && S.rocks.find(o => o.id === sel); ring.visible = !!r; if (!r) return; const f = G.footOf(r); ring.scale.set(f, f, 1 / f * .5); ring.position.set(r.x, TOP + .02, r.z); ringMat.color.set(bad ? '#e0644a' : '#9fd86a') }
const floorAt = (x, y) => { ray.setFromCamera(toNdc(x, y), cam); const p = new THREE.Vector3(); return ray.ray.intersectPlane(new THREE.Plane(new THREE.Vector3(0, 1, 0), -TOP), p) ? p : null };
function grab(x, y) { const id = rockAt(x, y); drag = null; if (id === null) return; sel = id; const r = S.rocks.find(o => o.id === id), p = floorAt(x, y); if (p) drag = { id, dx: r.x - p.x, dz: r.z - p.z }; placeRing(); arrangeText() }
function dragTo(x, y) {
  const p = floorAt(x, y), r = S.rocks.find(o => o.id === drag.id); if (!p || !r) return;
  let nx = p.x + drag.dx, nz = p.z + drag.dz; const lim = G.JAR_R - G.footOf(r) * G.EDGE, d = Math.hypot(nx, nz); if (d > lim) { nx *= lim / d; nz *= lim / d }
  bad = !G.moveRock(S, r.id, Math.round(nx * 100) / 100, Math.round(nz * 100) / 100); syncRocks();
}
function rotate(dir) { const r = S.rocks.find(o => o.id === sel); if (!r) return; r.rot = ((r.rot || 0) + dir * Math.PI / 6 + Math.PI * 2) % (Math.PI * 2); save(); syncRocks() }
function arrangeText() { const r = S.rocks.find(o => o.id === sel); $('placeTxt').textContent = r ? 'ลากหินไปวางตรงที่ชอบ · ปุ่มหมุนหาด้านสวย' : 'แตะหินที่จะย้าย' }
function startArrange(id = null) { closeSheet(); sprayOn = false; pitch = Math.max(pitch, .7);   /* มองจากด้านบนขึ้น ลากง่าย */
  arranging = true; sel = id ?? (S.rocks[0] && S.rocks[0].id); arrangeText(); placeRing(); $('placeBar').classList.add('open'); dirty = true }
function stopArrange() { arranging = false; drag = null; sel = null; bad = false; placeRing(); $('placeBar').classList.remove('open'); save(); dirty = true }

/* v0.5 ชั้นโชว์: ชั้นไม้แบบขั้นบันได 3 ขั้น ขั้นละ 2 ก้อน บนโต๊ะทางขวาของโหล · ก้อนที่ย้ายมาบินออกจากปากโหลไปวางบนชั้น */
const SX = 4.4, SHELF_N = 6;
const shelfWood = new THREE.MeshPhysicalMaterial({ map: wood, color: '#c79d74', roughness: .6, clearcoat: .2 });
const shelf = new THREE.Group(); shelf.position.set(SX, 0, 0); scene.add(shelf);
const TIER = k => ({ y: .12 + .36 * k, z: .62 - .62 * k });
for (let k = 0; k < 3; k++) { const { y, z } = TIER(k), m = new THREE.Mesh(new THREE.BoxGeometry(2.3, y, .62), shelfWood); m.position.set(0, y / 2, z); m.castShadow = m.receiveShadow = true; shelf.add(m) }
const SLOT = i => { const { y, z } = TIER(Math.floor(i / 2)); return new THREE.Vector3(SX + (i % 2 - .5) * 1.05, y, z) };
const SHOW = new Map();   /* id → rock บนชั้น */
function syncShelf() {
  const list = S.shelf.slice(-SHELF_N);
  for (const [id, r] of SHOW) if (!list.some(o => o.id === id) || r.busy) { if (!r.busy) { shelf.parent.remove(r.group); SHOW.delete(id) } }
  list.forEach((o, i) => { let r = SHOW.get(o.id); if (!r) { r = makeRealRock({ seed: o.seed, kind: o.kind, species: o.sp, size: .62 }); r.set({ ...STAGE_VIEW[5], state: 'fresh' }); r.group.rotation.y = o.seed % 6; scene.add(r.group); SHOW.set(o.id, r) } if (!r.busy) r.group.position.copy(SLOT(i)) });
}
let onShelf = false;
function viewShelf(on) {
  onShelf = on; closeSheet(); if (arranging) stopArrange(); sprayOn = false;
  FOC_TO.set(on ? SX : 0, on ? .55 : 1, 0); dist = on ? 6.4 : 10.6; pitch = on ? .4 : .36; yaw = on ? .12 : .35; vy = 0;
  $('shelfTxt').textContent = S.shelf.length ? `ชั้นโชว์ · ${S.shelf.length} ก้อน` + (S.shelf.length > SHELF_N ? ` (โชว์ ${SHELF_N} ก้อนล่าสุด)` : '') : 'ชั้นโชว์ยังว่าง · มอสที่เป็นพรมมอสแล้วย้ายมาวางได้';
  $('shelfBar').classList.toggle('open', on); dirty = true;
}
/* บินจากโหลไปชั้น: ยกขึ้นพ้นปากโหล → เลื่อนไปเหนือช่อง → วางลง · ย่อขนาดจาก 1 เป็น .62 */
const flights = [];
function flyToShelf(id) {
  const v = VIEW.get(id); if (!v) return; VIEW.delete(id);
  G.shelve(S, id); save(); const o = S.shelf[S.shelf.length - 1];
  syncShelf(); const sr = SHOW.get(o.id); if (sr) sr.group.visible = false;
  const a = v.rock.group.position.clone(), b = SLOT(Math.min(S.shelf.length, SHELF_N) - 1);
  flights.push({ g: v.rock.group, a, b, t: 0, done: () => { scene.remove(v.rock.group); if (sr) sr.group.visible = true; viewShelf(true); card('shelf') } });
  FOC_TO.set(SX * .5, 1.5, 0); dist = 12; pitch = .3; yaw = .1; vy = 0; dirty = true;
}
function flyTick(dt) {
  for (let i = flights.length - 1; i >= 0; i--) { const f = flights[i]; f.t = Math.min(1, f.t + dt / 2.2); const t = f.t, up = 3.3;
    const p = t < .3 ? f.a.clone().setY(f.a.y + (up - f.a.y) * Math.sin(t / .3 * Math.PI / 2)) : t < .75 ? new THREE.Vector3().lerpVectors(f.a.clone().setY(up), f.b.clone().setY(up), (1 - Math.cos((t - .3) / .45 * Math.PI)) / 2) : f.b.clone().setY(f.b.y + (up - f.b.y) * Math.cos((t - .75) / .25 * Math.PI / 2));
    f.g.position.copy(p); f.g.scale.setScalar(1 - .38 * Math.min(1, t / .75)); f.g.rotation.y += dt * .6;
    if (t >= 1) { flights.splice(i, 1); f.done() } }
}

/* ---------- หน้าจอ ---------- */
const $ = id => document.getElementById(id);
let dirty = true;
const pct = m => Math.round(m * 100) + '%';
function hud() {
  const m = S.moist, w = $('moistFill');
  w.style.width = pct(m); w.className = m > G.M.soggy ? 'wet' : m < G.M.thirsty ? 'dry' : m < G.M.ok ? 'low' : '';
  $('moistTxt').textContent = 'ความชื้น ' + pct(m);
  const n = S.rocks.length, worst = S.rocks.map(r => G.condOf(r, m)).sort((a, b) => order(a) - order(b))[0];
  const moldy = S.rocks.some(r => r.mold > .1), patchy = S.rocks.some(r => r.patch > .1);
  $('status').textContent = !n ? 'ยังไม่มีหิน รับหินก้อนแรกได้เลย' : moldy ? 'มีราขาวขึ้น แตะหินเพื่อดู' : patchy ? 'มีปื้นเหลือง แตะหินเพื่อเล็ม' : S.lid && m > .55 && worst === 'fresh' ? 'ไอน้ำเกาะกระจก ยังชื้นดี' : G.COND_NAME[worst];
  $('bSpot').textContent = { window: 'ริมหน้าต่าง', mid: 'ที่วาง', corner: 'มุมห้อง' }[S.spot];
  $('bLid').textContent = S.lid ? 'เปิดฝา' : 'ปิดฝา'; $('bArr').hidden = !S.rocks.length; $('bArr').textContent = arranging ? 'เสร็จ' : 'จัดหิน';
  $('bSpray').classList.toggle('on', sprayOn); $('bSpray').textContent = sprayOn ? 'เลิกพ่น' : 'พ่นน้ำ';
  const ib = G.inbox(S, now()); $('bRock').textContent = ib ? `หินใหม่ (${ib})` : 'หินใหม่'; $('bRock').classList.toggle('has', ib > 0);
  $('hint').textContent = arranging ? '' : sprayOn ? (S.lid ? 'เปิดฝาก่อนถึงจะพ่นได้' : 'ลากนิ้วเหนือโหลเพื่อพ่นละออง') : 'ลากเพื่อหมุน · แตะหินเพื่อดูอาการ';
  fog.count = S.lid ? Math.round(900 * Math.max(0, Math.min(1, (m - .45) / .45))) : 0;
  placeCork();
}
const order = c => ['dormant', 'wilt', 'soggy', 'waking', 'thirsty', 'fresh'].indexOf(c);

/* แผ่นข้อมูล: ปุ่มกลับอยู่บนซ้ายเสมอ */
function sheet(title, body, actions = []) {
  $('sheetTitle').textContent = title; $('sheetBody').innerHTML = body;
  const a = $('sheetAct'); a.innerHTML = ''; for (const [label, fn, main] of actions) { const b = document.createElement('button'); b.textContent = label; if (main) b.className = 'main'; b.onclick = fn; a.append(b) }
  $('sheet').classList.add('open');
}
const closeSheet = () => $('sheet').classList.remove('open');
$('sheetBack').onclick = closeSheet;

/* การ์ด "ของจริงทำยังไง" (ขึ้นครั้งแรกเท่านั้น) */
const CARDS = {
  start: ['โหลปิดฝา', 'ของจริง: โหลปิดฝาเก็บความชื้นได้หลายวัน ดูไอน้ำบนกระจกเป็นหลัก ถ้าไอน้ำหายไปทั้งวันและมอสดูแห้ง ค่อยพ่นน้ำ'],
  rock: ['หินที่มีมอส', 'ของจริง: มักเอาหินที่มีมอสติดอยู่นิดหน่อยมาวาง แล้วให้มอสค่อย ๆ แผ่เอง หินผิวขรุขระอุ้มน้ำ มอสเกาะง่ายกว่าหินเรียบ'],
  lid: ['เปิดฝาระบาย', 'ของจริง: เปิดฝาช่วยระบายความชื้นที่มากเกิน ลดโอกาสขึ้นรา แต่ถ้าเปิดนาน มอสจะแห้งเร็วขึ้นมาก'],
  spray: ['พ่นละออง', 'ของจริง: พ่นเป็นละอองจนผิวมอสเข้มขึ้นทั่ว ๆ อย่ารดจนน้ำขังก้นโหล แห้งนิดดีกว่าแฉะ'],
  soggy: ['แฉะเกินไป', 'ของจริง: ดินแฉะและอากาศอับเป็นสาเหตุหลักของราขาว เปิดฝาระบายหลายชั่วโมงให้ผิวดินแห้งลง'],
  dormant: ['มอสหลับ', 'ของจริง: มอสที่แห้งจะหยุดทำงานแล้ว "หลับ" มอสหลายชนิดกลับมาทำงานได้ภายในครึ่งชั่วโมงหลังได้น้ำ และฟื้นเต็มที่ในราว 1 วัน'],
  slow: ['ของจริงช้ากว่านี้', 'ในเกมมอสคลุมหินในราว 3–4 สัปดาห์ ของจริงที่ปลูกเองใช้หลายเดือนถึงเป็นปี ส่วนในธรรมชาติหินเปล่าอาจใช้ถึง 20 ปี'],
  light: ['ที่วางโหล', 'ของจริง: วางที่สว่างแต่ไม่โดนแดดตรง ราว 1 เมตรจากหน้าต่าง ถ้าแสงไม่พอใช้ไฟปลูกต้นไม้ ไฟบ้านธรรมดาไม่พอ'],
  mold: ['ราขาว', 'ของจริง: ปุยขาวบนมอสมักมาจากชื้นเกินและอากาศไม่ถ่ายเท เขี่ยออกด้วยไม้จิ้มฟันหรือสำลี แล้วเปิดฝาระบายหลายชั่วโมงให้ผิวดินแห้ง ถ้ายังปิดฝาแฉะต่อ ราจะกลับมา'],
  patch: ['ปื้นเหลือง', 'ของจริง: มอสที่โดนแดดตรงตอนแห้ง หรือเคยแห้งจนเหี่ยว จะเป็นปื้นเหลืองน้ำตาลที่ไม่กลับมาเขียว เล็มส่วนนั้นออกด้วยกรรไกรเล็ก มอสรอบ ๆ จะค่อย ๆ แผ่มาแทน'],
  window: ['ริมหน้าต่าง', 'ของจริง: แสงมากช่วยให้โตเร็ว แต่แดดตรงผ่านกระจกทำให้โหลร้อนและแห้งเร็ว ถ้าวางริมหน้าต่าง ต้องรักษาความชื้นให้สูงช่วงกลางวัน หรือใช้ม่านบางกรองแสง'],
  sp_hypnum: ['มอสแผ่น (Hypnum)', 'ของจริง: มอสพรมเตี้ยที่ร้านมักขายเป็นแผ่น ปูง่าย ทนแห้งได้ดีกว่ามอสโหลทั่วไป เหมาะกับมือใหม่'],
  sp_leucobryum: ['มอสหมอน (Leucobryum)', 'ของจริง: ขึ้นเป็นก้อนกลมสีเขียวอมเทา อุ้มน้ำได้มากจึงทนแห้งนาน แต่ถ้าแฉะนานจะเน่า ควรพ่นเป็นละออง อย่าราดน้ำ'],
  sp_thuidium: ['มอสเฟิร์น (Thuidium)', 'ของจริง: ใบฝอยแตกแขนงเหมือนเฟิร์นจิ๋ว ชอบความชื้นสูงตลอด ทนที่ร่มได้ดีกว่ามอสอื่น แต่ชื้นลดนิดเดียวก็หยุดโต'],
  sp_dicranum: ['มอสหวีลม (Dicranum)', 'ของจริง: ที่ร้านเรียก mood moss ใบยาวล้มไปทางเดียวเหมือนโดนหวี ชอบชื้นปานกลาง ถ้าชื้นจัดและอับจะเน่าหรือขึ้นราง่าย'],
  sp_polytrichum: ['มอสขนสน (Polytrichum)', 'ของจริง: ต้นตั้งตรงเหมือนสนจิ๋ว ทนสภาพได้กว้าง ทนแสงจ้ากว่ามอสอื่น แต่ชอบอากาศถ่ายเท ปิดฝาชื้นนานจะขึ้นราง่าย'],
  shelf: ['ชั้นโชว์', 'ของจริง: หินที่มอสคลุมเต็มแล้วย้ายไปจัดในภาชนะอื่นหรือวางโชว์ได้ ขอแค่ยังได้ความชื้นและแสงพอ ในเกมชั้นโชว์ดูแลให้เอง'],
  corner: ['มุมห้อง', 'ของจริง: แสงน้อยไป มอสจะซีด ยืดยาว และโตช้ามาก ไฟบ้านธรรมดาช่วยได้น้อย ถ้าต้องวางในที่มืดควรใช้ไฟปลูกต้นไม้'],
};
const cardQ = [];
function card(k) { if (S.seen[k]) return; S.seen[k] = 1; save(); cardQ.push(k); if (!$('card').classList.contains('open')) nextCard() }
function nextCard() { const k = cardQ.shift(); if (!k) { $('card').classList.remove('open'); return } $('cardTitle').textContent = CARDS[k][0]; $('cardBody').textContent = CARDS[k][1]; $('card').classList.add('open') }
$('cardOk').onclick = nextCard;

function openRock(id) {
  const r = S.rocks.find(x => x.id === id); if (!r) return;
  const st = G.stageOf(r.g), c = G.condOf(r, S.moist), sp = G.spOf(r), left = st < 5 ? Math.max(0, G.STEPS[st + 1] - r.g) / (G.RATE[r.kind] * sp.rate) : 0;
  const tip = { fresh: 'ชื้นกำลังดี มอสกำลังโต', thirsty: 'เริ่มแห้ง เปิดฝาแล้วพ่นละอองได้', wilt: 'แห้งมาก พ่นน้ำเร็ว ๆ ก่อนมอสหลับ', dormant: 'มอสหลับเพราะแห้งนาน พ่นน้ำให้ชื้น แล้วจะตื่นในราวครึ่งวัน', waking: `ได้น้ำแล้ว กำลังตื่น อีกราว ${Math.ceil(r.wake)} ชม.`, soggy: 'แฉะเกินไป มอสหยุดโต เปิดฝาระบาย' }[c];
  sheet(sp.name + 'บน' + G.KIND_NAME[r.kind], `
    <div class="big">${G.STAGES[st]}</div>
    <div class="row"><span>ชอบชื้น</span><b>${Math.round(sp.ok * 100)}–${Math.round(sp.soggy * 100)}%</b></div>
    <div class="row"><span>อาการ</span><b>${G.COND_NAME[c]}</b></div>
    <div class="bar"><i style="width:${Math.round((st >= 5 ? 1 : G.fracOf(r.g)) * 100)}%"></i></div>
    <div class="row"><span>${st < 5 ? 'ขั้นถัดไป ' + G.STAGES[st + 1] : 'มอสคลุมหินแล้ว'}</span><b>${st < 5 ? 'อีกราว ' + Math.ceil(left) + ' วันที่ชื้นดี' : '—'}</b></div>
    <div class="row"><span>อยู่ในโหลมา</span><b>${Math.max(1, Math.ceil((now() - r.at) / G.DAY))} วัน</b></div>
    ${r.mold > .05 ? '<p class="warn">มีราขาว: เขี่ยออก แล้วเปิดฝาระบาย</p>' : ''}${r.patch > .05 ? '<p class="warn">มีปื้นเหลือง: เล็มออก มอสจะแผ่มาแทน</p>' : ''}<p>${tip}</p>`,
    [r.mold > .05 && ['เขี่ยราออก', () => { G.clean(r); save(); dirty = true; tick(); openRock(id) }, true], r.patch > .05 && ['เล็มปื้นเหลือง', () => { G.trim(r); save(); dirty = true; tick(); openRock(id) }, !(r.mold > .05)], st >= 5 && ['ย้ายไปชั้นโชว์', () => { closeSheet(); flyToShelf(id) }, !(r.mold > .05) && !(r.patch > .05)], ['ย้าย / หมุน', () => startArrange(id)], ['เกี่ยวกับ' + sp.name, () => sheet(CARDS['sp_' + (r.sp || 'hypnum')][0], `<p>${CARDS['sp_' + (r.sp || 'hypnum')][1]}</p>`, [['กลับ', () => openRock(id)]])]].filter(Boolean));
  if (r.mold > .05) card('mold'); if (r.patch > .05) card('patch');
}
function openSpot() {
  const row = k => { const o = G.SPOTS[k]; return `<p><b>${o.name}${S.spot === k ? ' ✓' : ''}</b><br><span class="sub">${{ window: 'สว่าง โตเร็ว · แห้งเร็ว · แดดเที่ยงตอนแห้งจะไหม้เป็นปื้น', mid: 'สว่างพอดี ไม่โดนแดดตรง · แนะนำ', corner: 'แสงน้อย มอสซีด โตช้าครึ่งหนึ่ง · แห้งช้า' }[k]}</span></p>` };
  const go = k => () => { G.setSpot(S, k); save(); dirty = true; tick(); closeSheet(); if (k !== 'mid') card(k) };
  sheet('ที่วางโหล', Object.keys(G.SPOTS).map(row).join(''), Object.keys(G.SPOTS).map(k => [{ window: 'หน้าต่าง', mid: 'ห่าง 1 ม.', corner: 'มุมห้อง' }[k], go(k), S.spot === k]));
}
function openInbox() {
  const ib = G.inbox(S, now()), room = G.roomFor(S);
  if (!ib) { const d = Math.ceil((G.nextGiftAt(S) - now()) / G.DAY); return sheet('หินใหม่', `<p>หินก้อนถัดไปมาในอีก ${Math.max(1, d)} วัน</p><p class="sub">ได้หินใหม่สัปดาห์ละ 1 ก้อน ค้างรับได้สูงสุด 2 ก้อน</p>`) }
  if (!room) return sheet('หินใหม่', `<p>มีหินรออยู่ ${ib} ก้อน แต่โหลไม่มีที่ว่างแล้ว</p><p class="sub">ก้อนที่มอสเป็นพรมมอสแล้ว แตะแล้วเลือก "ย้ายไปชั้นโชว์" เพื่อว่างที่ให้หินใหม่ หรือลอง "จัดหิน" ขยับหินให้ชิดกันขึ้น</p>`);
  sheet('หินใหม่', `<p>มีหินรออยู่ ${ib} ก้อน</p><p class="sub">แต่ละก้อนมากับมอสหย่อมเล็ก ๆ คนละชนิด วางแล้วมอสจะค่อย ๆ แผ่เอง</p>`, [['รับแล้ววางลงโหล', () => { closeSheet(); placeRock() }, true]]);
}
function placeRock() { const r = G.takeRock(S, now()); if (!r) return; S.rocks.push(r); save(); syncRocks(); startArrange(r.id); card('rock'); card('sp_' + r.sp); setTimeout(() => card('slow'), 300) }
$('shelfBack').onclick = () => viewShelf(false);
$('placeDone').onclick = stopArrange; $('rotL').onclick = () => rotate(-1); $('rotR').onclick = () => rotate(1);
$('bArr').onclick = () => arranging ? stopArrange() : startArrange();

$('bLid').onclick = () => { S.lid = !S.lid; save(); dirty = true; if (!S.lid) card('lid') };
$('bSpray').onclick = () => { sprayOn = !sprayOn; dirty = true; if (sprayOn) { card('spray'); if (S.lid) card('lid') } };
$('bRock').onclick = openInbox;
$('bSpot').onclick = openSpot;
function album() {   /* สมุดมอส: ชนิดที่เคยได้ · จำนวนในโหลและบนชั้นโชว์ */
  const n = G.SP_KEYS.filter(k => S.had[k]).length;
  return `<p><b>สมุดมอส ${n}/${G.SP_KEYS.length}</b></p>` + G.SP_KEYS.map(k => { const sp = G.SPECIES[k], inJar = S.rocks.filter(r => (r.sp || 'hypnum') === k).length, onShelf = S.shelf.filter(r => r.sp === k).length;
    return S.had[k] ? `<div class="row"><span>${sp.name} <span class="sub">${sp.sci}</span></span><b>${inJar ? 'ในโหล ' + inJar : ''}${inJar && onShelf ? ' · ' : ''}${onShelf ? 'ชั้นโชว์ ' + onShelf : ''}${!inJar && !onShelf ? '—' : ''}</b></div>` : `<div class="row"><span class="sub">??? ยังไม่เคยได้</span><b></b></div>` }).join('');
}
$('bInfo').onclick = () => sheet('สมุดมอสและวิธีเลี้ยง', album() + '<hr>' + Object.keys(CARDS).filter(k => !k.startsWith('sp_') || S.had[k.slice(3)]).map(k => `<p><b>${CARDS[k][0]}</b><br>${CARDS[k][1]}</p>`).join(''), [['ดูชั้นโชว์', () => viewShelf(true), true]]);

/* ---------- ลูป ---------- */
const resize = () => { R.setSize(innerWidth, innerHeight, false); cam.aspect = innerWidth / innerHeight; cam.fov = cam.aspect < .7 ? 40 : 30; cam.updateProjectionMatrix() };
addEventListener('resize', resize); resize();
let prev = performance.now(), simAcc = 0, prevCond = {};
function tick() {
  G.catchUp(S, now()); syncRocks(); syncShelf(); hud(); lightForHour();
  for (const r of S.rocks) { const c = G.condOf(r, S.moist); if (c !== prevCond[r.id]) { if (c === 'dormant') card('dormant'); if (c === 'soggy') card('soggy'); prevCond[r.id] = c } }
}
R.setAnimationLoop(t => {
  const dt = Math.min(.05, (t - prev) / 1000); prev = t;
  if (!ptr.size) { yaw += vy; vy *= .94 }
  mistTick(dt); flyTick(dt);
  simAcc += dt; if (simAcc > 1 || dirty) { simAcc = 0; dirty = false; tick(); if (spraying) save() }
  placeCam(); R.render(scene, cam);
});
addEventListener('visibilitychange', () => { if (document.hidden) save(); else tick() });
setInterval(save, 30000);
tick(); card('start'); setTimeout(() => card('light'), 200);

/* hook ทดสอบ */
window.__moss = { S: () => S, G, spot: k => { G.setSpot(S, k); dirty = true; tick() }, rock: (id, o) => { Object.assign(S.rocks.find(x => x.id === id), o); dirty = true; tick() }, skip: h => { skip += h; tick() }, spray: sec => { G.spray(S, sec); tick() }, place: () => { placeRock(); stopArrange() }, arrange: id => startArrange(id), done: () => stopArrange(), move: (id, x, z) => { const ok = G.moveRock(S, id, x, z); syncRocks(); save(); return ok }, rot: d => rotate(d), shelf: on => viewShelf(on), fly: id => flyToShelf(id), scr: (id, x, z) => { const r = id === null ? { x, z } : S.rocks.find(o => o.id === id), v = new THREE.Vector3(r.x, TOP + .15, r.z).project(cam); return [(v.x + 1) / 2 * innerWidth, (1 - v.y) / 2 * innerHeight] }, view: (y, p, d) => { yaw = y; pitch = p; if (d) dist = d }, tapRock: id => openRock(id), reset: () => { localStorage.removeItem(KEY); location.reload() } };
