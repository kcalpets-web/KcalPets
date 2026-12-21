/* มอสบนหิน v0.9 — ฉาก + หน้าจอ (กติกาอยู่ใน sim.js · ภาพหิน/มอสอยู่ใน real.js) */
import { THREE, makeRealRock, STAGE_VIEW, C, dice } from './real.js';
import * as G from './sim.js';
import { makeRealProp } from './props.js';
import { makeMarimo, makeWaterJar, WJ } from './marimo.js';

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
sun.shadow.mapSize.set(2048, 2048); Object.assign(sun.shadow.camera, { left: -5, right: 8, top: 5, bottom: -5 }); sun.shadow.radius = 8; sun.shadow.bias = -.0006; scene.add(sun);
const back = new THREE.DirectionalLight('#cfe3ff', .8); back.position.set(4, 3, -5); scene.add(back);
const lamp = new THREE.PointLight('#ffb36b', 0, 30, 1.6); lamp.position.set(3.2, 4.6, 2.2); lamp.castShadow = true; lamp.shadow.mapSize.set(1024, 1024); lamp.shadow.radius = 6; scene.add(lamp);
function lightForHour() {   /* กลางวัน 6–18 น. · นอกนั้นโคมไฟยามเย็น */
  const h = new Date(now()).getHours(), night = h < 6 || h >= 18;
  const sp = S.spot, sunny = G.sunNow(S, now());   /* ที่วาง: ริมหน้าต่าง = สว่าง (แดดตรงช่วง 10–15 น.) · มุมห้อง = สลัว */
  scene.background = night ? SKY.night : SKY[sp === 'mid' ? 'day' : sp]; hemi.intensity = night ? .9 : sp === 'corner' ? .55 : sp === 'window' ? 1.3 : 1.1; hemi.color.set(night ? '#a89a8c' : '#eef6ff');
  sun.intensity = night ? 0 : sp === 'corner' ? .9 : sunny ? 5.2 : sp === 'window' ? 3.8 : 3.2; sun.color.set(sunny ? '#ffe6bf' : '#fff1dc'); back.intensity = night ? .35 : .8; lamp.intensity = night ? 60 : 0; R.toneMappingExposure = night ? 1.05 : 1;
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
    const m = new THREE.Mesh(g, new THREE.MeshPhysicalMaterial({ color: ['#8b8f8c', '#b5b2a8', '#6e6a64', '#cfc8bb'][i % 4], roughness: .8 })); m.scale.set(s * 1.2, s * .7, s); m.position.set(Math.cos(a) * d, TOP + s * .3, Math.sin(a) * d); m.rotation.set(r() * 3, r() * 3, 0); m.castShadow = true; m.userData.c = 'jar'; scene.add(m); PEBBLES.push(m) } }
/* ฝาไม้ก๊อก: ปิด = บนปากโหล · เปิด = วางนอนราบบนโต๊ะข้างโหล */
const cork = new THREE.Mesh(new THREE.CylinderGeometry(.84, .78, .36, 48), new THREE.MeshPhysicalMaterial({ color: '#b98d5e', roughness: .95 })); cork.castShadow = true; scene.add(cork);
const placeCork = () => { if (S.lid) { cork.position.set(0, 2.62, 0); cork.rotation.set(0, 0, 0) } else { cork.position.set(-1.05, .18, 1.95); cork.rotation.set(0, 0, 0) } };
/* ไอน้ำเกาะกระจก: เห็นเมื่อปิดฝาและชื้นพอ */
const fog = (() => { const r = dice(9), im = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 8, 6), new THREE.MeshPhysicalMaterial({ color: '#ffffff', transmission: .35, roughness: .25, transparent: true, opacity: .8 }), 900), M4 = new THREE.Matrix4(), Q = new THREE.Quaternion(), V = new THREE.Vector3();
  for (let i = 0; i < 900; i++) { const y = .75 + r() * 1.25, a = r() * 6.28, rad = (y < 1.5 ? 1.235 : 1.235 - (y - 1.5) * .22), s = .012 + .024 * r() ** 2; Q.setFromAxisAngle(new THREE.Vector3(0, 1, 0), -a); M4.compose(V.set(Math.cos(a) * rad, y, Math.sin(a) * rad), Q, new THREE.Vector3(s * .4, s, s)); im.setMatrixAt(i, M4) }
  scene.add(im); return im })();

/* v0.5 ตู้กระจก (ข้างโหล · ซ่อนจนปลดล็อก) · ฝากระจกเลื่อน 2 บาน: เปิด = บานหน้าเลื่อนซ้อนบานหลัง */
const TX = 4.3, TW = 3.6, TD = 2.0, TH = 2.2;
const tankG = new THREE.Group(); tankG.position.x = TX; tankG.visible = false; scene.add(tankG);
const tglass = new THREE.MeshPhysicalMaterial({ color: '#e8f6f2', roughness: .03, clearcoat: 1, clearcoatRoughness: .02, transparent: true, opacity: .14, side: THREE.DoubleSide, depthWrite: false });   /* กระจกแผ่นบาง: ใส ไม่เบลอ */
{ let y = .02;
  for (const [h, col, grain] of [[.2, '#9aa2a2', 3], [.06, '#262423', 4], [.32, '#4f3a2a', 5]]) {
    const geo = new THREE.BoxGeometry(TW - .06, h, TD - .06, 24, 2, 12), p = geo.attributes.position, cl = [], c0 = C(col), cc = new THREE.Color(), r = dice(grain + 20);
    for (let i = 0; i < p.count; i++) { cc.copy(c0).multiplyScalar(.75 + r() * .5); cl.push(cc.r, cc.g, cc.b) }
    geo.setAttribute('color', new THREE.Float32BufferAttribute(cl, 3));
    const m = new THREE.Mesh(geo, new THREE.MeshPhysicalMaterial({ vertexColors: true, roughness: .95 })); m.position.y = y + h / 2; m.receiveShadow = true; tankG.add(m); y += h }
  const r = dice(78), g = new THREE.IcosahedronGeometry(1, 1);
  for (let i = 0; i < 110; i++) { const s = .02 + r() * .035, m = new THREE.Mesh(g, new THREE.MeshPhysicalMaterial({ color: ['#8b8f8c', '#b5b2a8', '#6e6a64', '#cfc8bb'][i % 4], roughness: .8 }));
    m.scale.set(s * 1.2, s * .7, s); m.position.set(TX + (r() - .5) * (TW - .25), y + s * .3, (r() - .5) * (TD - .25)); m.rotation.set(r() * 3, r() * 3, 0); m.castShadow = true; m.userData.c = 'tank'; m.visible = false; scene.add(m); PEBBLES.push(m) }
  for (const [w, h, d, x, yy, z] of [[TW, TH, .03, 0, TH / 2, TD / 2], [TW, TH, .03, 0, TH / 2, -TD / 2], [.03, TH, TD, TW / 2, TH / 2, 0], [.03, TH, TD, -TW / 2, TH / 2, 0]]) { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), tglass); m.position.set(x, yy, z); tankG.add(m) }
  const frame = new THREE.MeshPhysicalMaterial({ color: '#2b2826', roughness: .45, metalness: .3 }), bar = (w, h, d, x, yy, z) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), frame); m.position.set(x, yy, z); m.castShadow = true; tankG.add(m) };
  for (const yy of [0, TH]) { bar(TW + .06, .07, .06, 0, yy, TD / 2); bar(TW + .06, .07, .06, 0, yy, -TD / 2); bar(.06, .07, TD, TW / 2, yy, 0); bar(.06, .07, TD, -TW / 2, yy, 0) }
  for (const [x, z] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) bar(.06, TH, .06, x * TW / 2, TH / 2, z * TD / 2);
}
const pane = () => { const g = new THREE.Group(), m = new THREE.Mesh(new THREE.BoxGeometry(TW / 2 + .02, .02, TD - .04), tglass), hd = new THREE.Mesh(new THREE.BoxGeometry(.05, .035, .32), new THREE.MeshPhysicalMaterial({ color: '#2b2826', roughness: .45 })); hd.position.y = .025; g.add(m, hd); tankG.add(g); return g };
const paneB = pane(), paneF = pane(); paneB.position.set(-TW / 4, TH + .03, 0); paneB.children[1].position.x = TW / 4 - .1;
const placePanes = () => { const open = S.tank && !S.tank.lid; paneF.position.set(open ? -TW / 4 + .25 : TW / 4, TH + .06, 0); paneF.children[1].position.x = -TW / 4 + .1 };
const tfog = (() => { const r = dice(19), im = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 8, 6), fog.material, 700), M4 = new THREE.Matrix4(), V = new THREE.Vector3();
  for (let i = 0; i < 700; i++) { const back = i % 3 === 0, s = .012 + .024 * r() ** 2; M4.compose(V.set(TX + (r() - .5) * (TW - .1), .75 + r() * 1.3, (back ? -1 : 1) * (TD / 2 - .02)), new THREE.Quaternion(), new THREE.Vector3(s, s, s * .4)); im.setMatrixAt(i, M4) }
  im.count = 0; scene.add(im); return im })();
const offX = r => G.cOf(r) === 'tank' ? TX : 0;

/* v0.9 โหลมาริโมะ (ซ้ายของโหล · ซ่อนจนได้) */
const MX = -3.3, wjar = makeWaterJar(); wjar.group.position.x = MX; wjar.group.visible = false; scene.add(wjar.group);
const BALLS = new Map(), BPOS = [[-.15, .08], [.22, -.12], [.05, .3]];
const floating = () => G.mariFloat(S, now()) && !(now() - (S.mari.sq || 0) < 4 * G.H);
function syncMari() {
  wjar.group.visible = !!S.mari; if (!S.mari) return;
  wjar.setClean(S.mari.clean); const fl = floating();
  S.mari.balls.forEach((b, i) => {
    let v = BALLS.get(b.id); if (!v) { v = makeMarimo({ r: b.r, seed: b.seed }); v.group.userData.mari = b.id; wjar.group.add(v.group); BALLS.set(b.id, v) }
    const up = fl && i === 1, fy = 1 - .22 * b.flat; v.group.position.set(BPOS[i][0], up ? WJ.water - b.r * .95 : WJ.sand + b.r * fy * .97, BPOS[i][1]); v.set(b);
  });
  wjar.setBubbles(fl ? BALLS.get(S.mari.balls[1].id) : null);
}

/* ---------- หิน ---------- */
const VIEW = new Map();      // id → { rock, key }
const visState = c => ({ fresh: S.spot === 'corner' ? 'dim' : 'fresh', soggy: 'fresh', thirsty: 'thirsty', wilt: 'wilt', dormant: 'dormant', waking: 'wilt' })[c];
function coverOf(g) { const s = G.stageOf(g), f = G.fracOf(g), a = STAGE_VIEW[s], b = STAGE_VIEW[Math.min(5, s + 1)]; return { cover: a.cover + (b.cover - a.cover) * (s >= 5 ? 0 : f), spores: s >= 4 ? Math.round(a.spores + (b.spores - a.spores) * f) : 0 } }
function syncRocks() {
  for (const [id, v] of VIEW) if (!S.rocks.some(r => r.id === id)) { scene.remove(v.rock.group); VIEW.delete(id) }
  for (const r of S.rocks) {
    let v = VIEW.get(r.id); const fresh = r.lime > 0;
    if (v && v.fresh !== fresh) { scene.remove(v.rock.group); VIEW.delete(r.id); v = null }   /* ปูนล้างด่างแล้ว: วาดใหม่เป็นปูนหมอง */
    if (!v) { const rock = (G.isRock(r.kind) ? makeRealRock : makeRealProp)({ seed: r.seed, kind: r.kind, species: r.sp, fresh }); rock.group.userData.id = r.id; scene.add(rock.group); v = { rock, key: '', fresh }; VIEW.set(r.id, v) }
    v.rock.group.position.set(offX(r) + r.x, TOP - .03, r.z); v.rock.group.rotation.y = r.rot;
    const cv = coverOf(r.g), st = visState(G.condOf(r, G.moistOf(S, r))), mo = Math.round(r.mold * 10) / 10, pa = Math.round(r.patch * 10) / 10, key = [st, cv.cover.toFixed(3), cv.spores, mo, pa].join(':');
    if (key !== v.key) { v.rock.set({ ...cv, state: st, mold: mo, patch: pa }); v.key = key }
  }
  for (const m of PEBBLES) m.visible = (m.userData.c === 'jar' || !!S.tank) && !S.rocks.some(r => Math.hypot(m.position.x - offX(r) - r.x, m.position.z - r.z) < G.footOf(r) * .85);
  placeRing();
}

/* ---------- กล้อง หมุน ซูม พ่น ---------- */
let yaw = .35, pitch = .36, dist = 10.6, vy = 0, cur = 'jar'; const FOC = new THREE.Vector3(0, 1, 0), FOC_TO = FOC.clone();
function go(c) { if (c === 'tank' && !S.tank || c === 'mari' && !S.mari) c = 'jar'; if (arranging && c !== cur) stopArrange(); cur = c; FOC_TO.set(c === 'tank' ? TX : c === 'mari' ? MX : 0, c === 'tank' ? .9 : c === 'mari' ? .5 : 1, 0); dist = c === 'tank' ? (cam.aspect < .7 ? 16 : 12.5) : c === 'mari' ? (cam.aspect < .7 ? 6.2 : 5.5) : 10.6; sprayOn = false; dirty = true } const ptr = new Map(); let pinch = 0, last = null, moved = 0, sprayOn = false, spraying = false;
const placeCam = () => { cam.position.set(FOC.x + Math.sin(yaw) * Math.cos(pitch) * dist, FOC.y + .1 + Math.sin(pitch) * dist, Math.cos(yaw) * Math.cos(pitch) * dist); cam.lookAt(FOC) };
const ray = new THREE.Raycaster(), ndc = new THREE.Vector2(), sprayAt = new THREE.Vector3(1e9, 0, 0);
const toNdc = (x, y) => ndc.set(x / innerWidth * 2 - 1, -(y / innerHeight) * 2 + 1);
function aimSpray(x, y) { ray.setFromCamera(toNdc(x, y), cam); const p = new THREE.Vector3(); if (ray.ray.intersectPlane(new THREE.Plane(new THREE.Vector3(0, 1, 0), -1.4), p) && (cur === 'tank' ? Math.abs(p.x - TX) < 1.65 && Math.abs(p.z) < .85 : Math.hypot(p.x, p.z) < 1.1)) { sprayAt.copy(p); return true } sprayAt.set(1e9, 0, 0); return false }
const cvs = R.domElement;
cvs.addEventListener('pointerdown', e => { ptr.set(e.pointerId, [e.clientX, e.clientY]); last = [e.clientX, e.clientY]; moved = 0; vy = 0; cvs.setPointerCapture(e.pointerId); if (sprayOn && ptr.size === 1) spraying = aimSpray(e.clientX, e.clientY); if (arranging && ptr.size === 1) grab(e.clientX, e.clientY); else drag = null });
cvs.addEventListener('pointermove', e => {
  if (!ptr.has(e.pointerId)) return; ptr.set(e.pointerId, [e.clientX, e.clientY]);
  if (ptr.size === 2) { spraying = false; drag = null; const [a, b] = [...ptr.values()], d = Math.hypot(a[0] - b[0], a[1] - b[1]); if (pinch) dist = Math.min(18, Math.max(4.5, dist * pinch / d)); pinch = d; return }
  const dx = e.clientX - last[0], dy = e.clientY - last[1]; last = [e.clientX, e.clientY]; moved += Math.abs(dx) + Math.abs(dy);
  if (sprayOn) { spraying = aimSpray(e.clientX, e.clientY); return }
  if (drag) { dragTo(e.clientX, e.clientY); return }
  yaw -= dx * .008; vy = -dx * .008; pitch = Math.min(1.1, Math.max(.05, pitch + dy * .005));
});
const lift = e => { const wasTap = moved < 8 && ptr.size === 1; ptr.delete(e.pointerId); pinch = 0; spraying = false; if (drag) { drag = null; bad = false; save(); placeRing() } if (ptr.size === 1) last = [...ptr.values()][0]; if (wasTap && !sprayOn) tapAt(e.clientX, e.clientY) };
cvs.addEventListener('pointerup', lift); cvs.addEventListener('pointercancel', e => { ptr.delete(e.pointerId); pinch = 0; spraying = false; drag = null });
addEventListener('wheel', e => { dist = Math.min(18, Math.max(4.5, dist * (1 + e.deltaY * .001))) }, { passive: true });

/* ละอองน้ำ */
const mist = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 6, 4), new THREE.MeshPhysicalMaterial({ color: '#dff3ff', transmission: .5, roughness: .1, transparent: true, opacity: .8 }), 300);
mist.count = 0; scene.add(mist); const drops = [];
function mistTick(dt) {
  if (spraying && !G.box(S, cur).lid) { for (let i = 0; i < 8 && drops.length < 300; i++) drops.push({ p: new THREE.Vector3(sprayAt.x + (Math.random() - .5) * .25, cur === 'tank' ? 2.1 : 2.7, sprayAt.z + (Math.random() - .5) * .25), v: new THREE.Vector3((Math.random() - .5) * .4, -1.5 - Math.random(), (Math.random() - .5) * .4) }); G.spray(S, dt, cur); dirty = true }
  const M4 = new THREE.Matrix4(), Q = new THREE.Quaternion(), SC = new THREE.Vector3(.03, .045, .03);
  for (let i = drops.length - 1; i >= 0; i--) { const d = drops[i]; d.v.y -= 3 * dt; d.p.addScaledVector(d.v, dt); if (d.p.y < TOP + .05) drops.splice(i, 1) }
  drops.forEach((d, i) => { M4.compose(d.p, Q, SC); mist.setMatrixAt(i, M4) }); mist.count = drops.length; mist.instanceMatrix.needsUpdate = true;
}

/* แตะหิน → ข้อมูล */
function rockAt(x, y) { ray.setFromCamera(toNdc(x, y), cam); const hit = ray.intersectObjects([...VIEW.values()].map(v => v.rock.group), true)[0]; let o = hit && hit.object; while (o && o.userData.id === undefined) o = o.parent; return o ? o.userData.id : null }
function tapAt(x, y) { if (arranging) return; if (cur === 'mari') return openMari(); const id = rockAt(x, y); if (id !== null) openRock(id) }

/* v0.4 จัดหิน: แตะหินเพื่อเลือก · ลากไปวาง (วงเขียว = วางได้ · แดง = ชนหินอื่นหรือกระจก) · ปุ่มหมุน */
let arranging = false, sel = null, drag = null, bad = false;
const ringMat = new THREE.MeshBasicMaterial({ color: '#f4f0d8', transparent: true, opacity: .9, depthTest: false }), ring = new THREE.Mesh(new THREE.TorusGeometry(1, .05, 8, 64), ringMat);
ring.rotation.x = Math.PI / 2; ring.renderOrder = 5; ring.visible = false; scene.add(ring);
function placeRing() { const r = arranging && S.rocks.find(o => o.id === sel); ring.visible = !!r; if (!r) return; const f = G.footOf(r); ring.scale.set(f, f, 1 / f * .5); ring.position.set(offX(r) + r.x, TOP + .02, r.z); ringMat.color.set(bad ? '#e0644a' : '#9fd86a') }
const floorAt = (x, y) => { ray.setFromCamera(toNdc(x, y), cam); const p = new THREE.Vector3(); return ray.ray.intersectPlane(new THREE.Plane(new THREE.Vector3(0, 1, 0), -TOP), p) ? p : null };
function grab(x, y) { const id = rockAt(x, y); drag = null; if (id === null) return; const r = S.rocks.find(o => o.id === id); if (G.cOf(r) !== cur) return; sel = id; const p = floorAt(x, y); if (p) drag = { id, dx: offX(r) + r.x - p.x, dz: r.z - p.z }; placeRing(); arrangeText() }
function dragTo(x, y) {
  const p = floorAt(x, y), r = S.rocks.find(o => o.id === drag.id); if (!p || !r) return;
  const [nx, nz] = G.clampIn(G.cOf(r), p.x + drag.dx - offX(r), p.z + drag.dz, G.footOf(r));
  bad = !G.moveRock(S, r.id, Math.round(nx * 100) / 100, Math.round(nz * 100) / 100); syncRocks();
}
function rotate(dir) { const r = S.rocks.find(o => o.id === sel); if (!r) return; r.rot = ((r.rot || 0) + dir * Math.PI / 6 + Math.PI * 2) % (Math.PI * 2); save(); syncRocks() }
function arrangeText() { const r = S.rocks.find(o => o.id === sel); $('placeTxt').textContent = r ? 'ลากหินไปวางตรงที่ชอบ · ปุ่มหมุนหาด้านสวย' : 'แตะหินที่จะย้าย' }
function startArrange(id = null) { closeSheet(); sprayOn = false; pitch = Math.max(pitch, .7);   /* มองจากด้านบนขึ้น ลากง่าย */
  arranging = true; const first = G.rocksIn(S, cur)[0]; sel = id ?? (first && first.id); arrangeText(); placeRing(); $('placeBar').classList.add('open'); dirty = true }
function stopArrange() { arranging = false; drag = null; sel = null; bad = false; placeRing(); $('placeBar').classList.remove('open'); save(); dirty = true }

/* ---------- หน้าจอ ---------- */
const $ = id => document.getElementById(id);
let dirty = true;
const pct = m => Math.round(m * 100) + '%';
const VIEWS = () => ['jar', ...(S.tank ? ['tank'] : []), ...(S.mari ? ['mari'] : [])], VNAME = { jar: 'โหล', tank: 'ตู้', mari: 'มาริโมะ' };
const nextView = () => { const v = VIEWS(); return v[(v.indexOf(cur) + 1) % v.length] };
function hudMari() {
  const W = S.mari, c = W.clean, w = $('moistFill'), bs = W.balls, fl = floating();
  w.style.width = pct(c); w.className = c < G.MARI_DIRTY_AT ? 'dry' : c < .5 ? 'low' : '';
  $('moistTxt').textContent = 'น้ำสะอาด ' + pct(c); $('name').textContent = 'โหลมาริโมะ';
  $('status').textContent = bs.some(b => b.brown > .25) ? 'มีจุดน้ำตาล แตะดูอาการ' : c < G.MARI_DIRTY_AT ? 'น้ำขุ่นแล้ว ควรเปลี่ยนน้ำ' : bs.some(b => b.pale > .25) ? 'ซีดเพราะแสงจ้า แตะดูอาการ' : bs.some(b => b.flat > .6) ? 'ก้นเริ่มแบน ควรกลิ้ง' : fl ? 'ลอยขึ้นผิวน้ำ (ฟองจากการสังเคราะห์แสง)' : 'สุขภาพดี เขียวกลม';
  $('bSpray').classList.remove('on'); $('bSpray').textContent = 'เปลี่ยนน้ำ'; $('bLid').textContent = 'กลิ้ง'; $('bArr').hidden = true;
  $('hint').textContent = 'ลากเพื่อหมุน · แตะเพื่อดูอาการ';
}
function hud() {
  const ib0 = G.inbox(S, now()); $('bRock').textContent = ib0 > 0 ? `ของใหม่ (${ib0})` : 'ของใหม่'; $('bRock').classList.toggle('has', ib0 > 0);
  $('bSpot').textContent = { window: 'ริมหน้าต่าง', mid: 'ที่วาง', corner: 'มุมห้อง' }[S.spot];
  $('bGo').hidden = VIEWS().length < 2 || arranging; $('bGo').textContent = VNAME[nextView()] + ' →';
  if (cur === 'mari') { hudMari(); fog.count = 0; tfog.count = 0; tankG.visible = !!S.tank; placeCork(); placePanes(); return }
  const B = G.box(S, cur), m = B.moist, w = $('moistFill'), RS = G.rocksIn(S, cur), nm = cur === 'tank' ? 'ตู้' : 'โหล';
  w.style.width = pct(m); w.className = m > G.M.soggy ? 'wet' : m < G.M.thirsty ? 'dry' : m < G.M.ok ? 'low' : '';
  $('moistTxt').textContent = 'ความชื้น ' + pct(m); $('name').textContent = cur === 'tank' ? 'ตู้กระจก' : 'โหลปิดฝา';
  const n = RS.length, worst = RS.map(r => G.condOf(r, m)).sort((a, b) => order(a) - order(b))[0];
  const moldy = RS.some(r => r.mold > .1), patchy = RS.some(r => r.patch > .1);
  const limey = RS.some(r => r.lime > 0 && G.soakWait(r, now()) <= 0);
  $('status').textContent = limey && n ? 'ปูนใหม่รอแช่น้ำ แตะที่ปูนปั้น' : !n ? (cur === 'tank' ? 'ตู้ยังว่าง วางหินใหม่ หรือย้ายหินจากโหลมาได้' : 'ยังไม่มีหิน รับหินก้อนแรกได้เลย') : moldy ? 'มีราขาวขึ้น แตะหินเพื่อดู' : patchy ? 'มีปื้นเหลือง แตะหินเพื่อเล็ม' : B.lid && m > .55 && worst === 'fresh' ? 'ไอน้ำเกาะกระจก ยังชื้นดี' : G.COND_NAME[worst];
  $('bLid').textContent = B.lid ? 'เปิดฝา' : 'ปิดฝา'; $('bArr').hidden = !n; $('bArr').textContent = arranging ? 'เสร็จ' : 'จัดหิน';
  $('bSpray').classList.toggle('on', sprayOn); $('bSpray').textContent = sprayOn ? 'เลิกพ่น' : 'พ่นน้ำ';
  $('hint').textContent = arranging ? '' : sprayOn ? (B.lid ? 'เปิดฝาก่อนถึงจะพ่นได้' : 'ลากนิ้วเหนือ' + nm + 'เพื่อพ่นละออง') : 'ลากเพื่อหมุน · แตะหินเพื่อดูอาการ';
  const fogN = (b, n) => b && b.lid ? Math.round(n * Math.max(0, Math.min(1, (b.moist - .45) / .45))) : 0;
  fog.count = fogN(S, 900); tfog.count = fogN(S.tank, 700); tankG.visible = !!S.tank;
  placeCork(); placePanes();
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
  cement: ['ปูนปั้นใหม่', 'ของจริง: ปูนใหม่เป็นด่างจากปูนขาวที่เกิดตอนปูนแข็งตัว มอสชอบที่เป็นกลางหรือเปรี้ยวนิด ๆ เลยยังเกาะไม่ได้ ก่อนใช้ต้องแช่น้ำแล้วเปลี่ยนน้ำทุกวันราว 3–6 วันให้ด่างจางลง ผิวปูนพรุนอุ้มน้ำดี พอด่างจางแล้วมอสจะค่อย ๆ เกาะ'],
  wood: ['ไม้ในโหล', 'ของจริง: ไม้ใหม่ในภาชนะปิดมักขึ้นราขาวฟูช่วงแรก เพราะราย่อยน้ำตาลในเนื้อไม้ตอนไม้ปรับตัวกับความชื้น ส่วนใหญ่ไม่อันตรายและหายเองในไม่กี่สัปดาห์ เขี่ยออกได้ ถ้ามีกลิ่นเหม็นอับแปลว่าเริ่มเน่า มอสแผ่นชอบขึ้นบนขอนผุ ส่วนมอสขนสนเป็นมอสดิน ขึ้นบนไม้ได้ช้า'],
  mari: ['มาริโมะ', 'ของจริง: มาริโมะไม่ใช่มอส แต่เป็นสาหร่ายที่ขึ้นเป็นก้อนกลม เลี้ยงในโหลน้ำ ชอบแสงอ้อมและน้ำเย็น เปลี่ยนน้ำทุก 1–2 สัปดาห์ หน้าร้อนบ่อยขึ้น และกลิ้งเป็นระยะให้กลมและได้แสงทุกด้าน'],
  mari_water: ['เปลี่ยนน้ำ', 'ของจริง: เปลี่ยนน้ำประปาที่พักไว้หรือน้ำกรอง แล้วล้างลูกเบา ๆ ใต้น้ำ น้ำที่ทิ้งไว้นานจะขุ่นและทำให้เป็นจุดน้ำตาล'],
  mari_roll: ['กลิ้งมาริโมะ', 'ของจริง: กลิ้งเบา ๆ ในน้ำเหมือนนวดแป้ง ไม่ต้องบีบแรง ช่วยให้กลมและด้านล่างได้แสง ถ้าไม่กลิ้งนาน ก้นจะแบนและคล้ำ'],
  mari_brown: ['จุดน้ำตาล', 'ของจริง: จุดน้ำตาลมักมาจากแดดตรง น้ำอุ่นเกินไป หรือน้ำสกปรก ย้ายไปที่แสงอ้อม เปลี่ยนน้ำ แล้วรอให้ค่อย ๆ กลับมาเขียว ถ้าเป็นสีดำและเละแปลว่าเน่า'],
  tank: ['ตู้กระจก', 'ของจริง: ตู้กระจกฝาเลื่อนมีร่องระหว่างบาน อากาศถ่ายเทกว่าโหลปิดจุก จึงแห้งเร็วกว่า ต้องพ่นบ่อยกว่าโหล ปรับความชื้นด้วยการเลื่อนฝาเปิดมากหรือน้อย ตู้กว้างพอจัดหินหลายก้อนเป็นภูเขาจิ๋ว'],
  corner: ['มุมห้อง', 'ของจริง: แสงน้อยไป มอสจะซีด ยืดยาว และโตช้ามาก ไฟบ้านธรรมดาช่วยได้น้อย ถ้าต้องวางในที่มืดควรใช้ไฟปลูกต้นไม้'],
};
const cardQ = [];
function card(k) { if (S.seen[k]) return; S.seen[k] = 1; save(); cardQ.push(k); if (!$('card').classList.contains('open')) nextCard() }
function nextCard() { const k = cardQ.shift(); if (!k) { $('card').classList.remove('open'); return } $('cardTitle').textContent = CARDS[k][0]; $('cardBody').textContent = CARDS[k][1]; $('card').classList.add('open') }
$('cardOk').onclick = nextCard;

function openRock(id) {
  const r = S.rocks.find(x => x.id === id); if (!r) return;
  const st = G.stageOf(r.g), c = G.condOf(r, G.moistOf(S, r)), sp = G.spOf(r), other = G.cOf(r) === 'tank' ? 'jar' : 'tank', canMove = G.roomFor(S, other, r.kind), left = st < 5 ? Math.max(0, G.STEPS[st + 1] - r.g) / (G.RATE[r.kind] * sp.rate) : 0;
  const lime = r.lime > 0, wait = G.soakWait(r, now()), tip0 = lime ? `ปูนใหม่ยังเป็นด่าง มอสยังไม่โต แช่น้ำแล้วเปลี่ยนน้ำวันละครั้ง อีก ${Math.round(r.lime * G.LIME_SOAKS)} ครั้ง` : '';
  const tip = { fresh: 'ชื้นกำลังดี มอสกำลังโต', thirsty: 'เริ่มแห้ง เปิดฝาแล้วพ่นละอองได้', wilt: 'แห้งมาก พ่นน้ำเร็ว ๆ ก่อนมอสหลับ', dormant: 'มอสหลับเพราะแห้งนาน พ่นน้ำให้ชื้น แล้วจะตื่นในราวครึ่งวัน', waking: `ได้น้ำแล้ว กำลังตื่น อีกราว ${Math.ceil(r.wake)} ชม.`, soggy: 'แฉะเกินไป มอสหยุดโต เปิดฝาระบาย' }[c];
  sheet(sp.name + 'บน' + G.KIND_NAME[r.kind], `
    <div class="big">${G.STAGES[st]}</div>
    ${G.WOOD[r.kind] ? `<div class="row"><span>${sp.name}บนไม้</span><b>${sp.wood > 1 ? 'โตดี' : sp.wood < 1 ? 'โตช้า' : 'ปกติ'} ×${sp.wood}</b></div>` : ''}${lime ? `<div class="row"><span>ด่างปูน</span><b>เหลือ ${Math.round(r.lime * 100)}%</b></div>` : ''}<div class="row"><span>ชอบชื้น</span><b>${Math.round(sp.ok * 100)}–${Math.round(sp.soggy * 100)}%</b></div>
    <div class="row"><span>อาการ</span><b>${G.COND_NAME[c]}</b></div>
    <div class="bar"><i style="width:${Math.round((st >= 5 ? 1 : G.fracOf(r.g)) * 100)}%"></i></div>
    <div class="row"><span>${st < 5 ? 'ขั้นถัดไป ' + G.STAGES[st + 1] : 'มอสคลุมหินแล้ว'}</span><b>${lime ? 'หลังล้างด่าง' : st < 5 ? 'อีกราว ' + Math.ceil(left) + ' วันที่ชื้นดี' : '—'}</b></div>
    <div class="row"><span>อยู่ใน${G.cOf(r) === 'tank' ? 'ตู้' : 'โหล'}มา</span><b>${Math.max(1, Math.ceil((now() - r.at) / G.DAY))} วัน</b></div>
    ${lime ? `<p class="warn">${tip0}${wait > 0 ? ` · แช่ครั้งถัดไปได้ในอีก ${Math.ceil(wait)} ชม.` : ''}</p>` : ''}${r.mold > .05 ? '<p class="warn">มีราขาว: เขี่ยออก แล้วเปิดฝาระบาย</p>' : ''}${r.patch > .05 ? '<p class="warn">มีปื้นเหลือง: เล็มออก มอสจะแผ่มาแทน</p>' : ''}<p>${tip}</p>`,
    [lime && wait <= 0 && ['แช่น้ำล้างด่าง', () => { G.soak(r, now()); save(); dirty = true; tick(); openRock(id) }, true], r.mold > .05 && ['เขี่ยราออก', () => { G.clean(r); save(); dirty = true; tick(); openRock(id) }, true], r.patch > .05 && ['เล็มปื้นเหลือง', () => { G.trim(r); save(); dirty = true; tick(); openRock(id) }, !(r.mold > .05)], st >= 5 && ['ย้ายไปชั้นโชว์', () => { G.shelve(S, id); save(); syncRocks(); dirty = true; tick(); closeSheet(); card('shelf') }, !(r.mold > .05) && !(r.patch > .05)], ['ย้าย / หมุน', () => startArrange(id)], canMove && [other === 'tank' ? 'ย้ายไปตู้' : 'ย้ายไปโหล', () => { G.moveTo(S, id, other); r.at = now(); save(); syncRocks(); go(other); startArrange(id) }], ['เกี่ยวกับ' + sp.name, () => sheet(CARDS['sp_' + (r.sp || 'hypnum')][0], `<p>${CARDS['sp_' + (r.sp || 'hypnum')][1]}</p>`, [['กลับ', () => openRock(id)]])]].filter(Boolean));
  if (r.mold > .05) card('mold'); if (r.patch > .05) card('patch');
}
function openSpot() {
  const row = k => { const o = G.SPOTS[k]; return `<p><b>${o.name}${S.spot === k ? ' ✓' : ''}</b><br><span class="sub">${{ window: 'สว่าง โตเร็ว · แห้งเร็ว · แดดเที่ยงตอนแห้งจะไหม้เป็นปื้น', mid: 'สว่างพอดี ไม่โดนแดดตรง · แนะนำ', corner: 'แสงน้อย มอสซีด โตช้าครึ่งหนึ่ง · แห้งช้า' }[k]}</span></p>` };
  const go = k => () => { G.setSpot(S, k); save(); dirty = true; tick(); closeSheet(); if (k !== 'mid') card(k) };
  sheet('ที่วางโหล', Object.keys(G.SPOTS).map(row).join(''), Object.keys(G.SPOTS).map(k => [{ window: 'หน้าต่าง', mid: 'ห่าง 1 ม.', corner: 'มุมห้อง' }[k], go(k), S.spot === k]));
}
function openInbox() {
  const ib = G.inbox(S, now()), nk = G.nextKind(S), nm = G.KIND_NAME[nk], rJ = G.roomFor(S, 'jar', nk), rT = G.roomFor(S, 'tank', nk), room = rJ || rT;
  if (!ib) { const d = Math.ceil((G.nextGiftAt(S) - now()) / G.DAY); return sheet('ของใหม่ประจำสัปดาห์', `<p>ชิ้นถัดไปมาในอีก ${Math.max(1, d)} วัน</p><p class="sub">ได้ของใหม่สัปดาห์ละ 1 ชิ้น (สลับหินกับวัสดุอื่น) ค้างรับได้สูงสุด 2 ชิ้น</p>`) }
  if (!room) return sheet('ของใหม่ประจำสัปดาห์', `<p>ของใหม่รออยู่ ${ib} ชิ้น (ชิ้นถัดไป: ${nm}) แต่${G.TANK_ONLY[nk] ? 'ตู้' : S.tank ? 'โหลและตู้' : 'โหล'}ไม่มีที่ว่างแล้ว</p><p class="sub">ก้อนที่มอสเป็นพรมมอสแล้ว แตะแล้วเลือก "ย้ายไปชั้นโชว์" เพื่อว่างที่ให้หินใหม่ หรือลอง "จัดหิน" ขยับหินให้ชิดกันขึ้น</p>`);
  sheet('ของใหม่ประจำสัปดาห์', `<p>ของใหม่รออยู่ ${ib} ชิ้น · ชิ้นถัดไป: <b>${nm}</b></p><p class="sub">แต่ละชิ้นมากับมอสหย่อมเล็ก ๆ คนละชนิด วางแล้วมอสจะค่อย ๆ แผ่เอง${G.TANK_ONLY[nk] ? ' · ชิ้นใหญ่ ใส่ได้แค่ในตู้' : ''}</p>`, [rJ && ['วางลงโหล', () => { closeSheet(); placeRock('jar') }, cur === 'jar' || !rT], rT && ['วางลงตู้', () => { closeSheet(); placeRock('tank') }, cur === 'tank' || !rJ]].filter(Boolean));
}
function placeRock(c = 'jar') { if (!G.roomFor(S, c, G.nextKind(S))) return; go(c); const r = G.takeRock(S, now(), c); if (!r) return; S.rocks.push(r); save(); syncRocks(); startArrange(r.id); card(G.WOOD[r.kind] ? 'wood' : G.CEMENT[r.kind] ? 'cement' : 'rock'); card('sp_' + r.sp); setTimeout(() => card('slow'), 300) }
$('placeDone').onclick = stopArrange; $('rotL').onclick = () => rotate(-1); $('rotR').onclick = () => rotate(1);
$('bArr').onclick = () => arranging ? stopArrange() : startArrange();

$('bLid').onclick = () => { if (cur === 'mari') { G.roll(S, now()); save(); dirty = true; card('mari_roll'); return } const B = G.box(S, cur); B.lid = !B.lid; save(); dirty = true; if (!B.lid) card('lid') };
$('bGo').onclick = () => go(nextView());
$('bSpray').onclick = () => { if (cur === 'mari') { G.changeWater(S, now()); save(); dirty = true; card('mari_water'); return } sprayOn = !sprayOn; dirty = true; if (sprayOn) { card('spray'); if (G.box(S, cur).lid) card('lid') } };
$('bRock').onclick = openInbox;
$('bSpot').onclick = openSpot;
function openMari() {
  const W = S.mari, d = t => Math.max(0, Math.floor((now() - (t || W.at)) / G.DAY)), ago = t => d(t) ? d(t) + ' วันก่อน' : 'วันนี้', lv = v => v < .1 ? '—' : v < .4 ? 'นิดหน่อย' : v < .75 ? 'ปานกลาง' : 'มาก';
  sheet('โหลมาริโมะ', `<div class="row"><span>น้ำสะอาด</span><b>${pct(W.clean)}</b></div><div class="row"><span>เปลี่ยนน้ำล่าสุด</span><b>${ago(W.changed)}</b></div><div class="row"><span>กลิ้งล่าสุด</span><b>${ago(W.rolled)}</b></div>` +
    W.balls.map((b, i) => `<p><b>${i ? 'ลูกเล็ก' : 'ลูกใหญ่'}</b></p><div class="row"><span>จุดน้ำตาล</span><b>${lv(b.brown)}</b></div><div class="row"><span>ซีด</span><b>${lv(b.pale)}</b></div><div class="row"><span>ก้นแบน</span><b>${lv(b.flat)}</b></div>`).join('') +
    `<p class="sub">${S.spot === 'window' ? 'ริมหน้าต่างช่วงแดดแรงทำให้ซีดและเป็นจุดน้ำตาล ย้ายไปที่แสงอ้อมดีกว่า · ' : ''}${G.summer(now()) ? 'หน้าร้อน น้ำเสียเร็วขึ้น · ' : ''}ของจริงโตช้ามาก</p>`,
    [['เปลี่ยนน้ำ', () => { G.changeWater(S, now()); save(); dirty = true; tick(); openMari() }, W.clean < .5], ['กลิ้ง', () => { G.roll(S, now()); save(); dirty = true; tick(); openMari() }, W.balls.some(b => b.flat > .4)], floating() && ['บีบไล่ฟองอากาศ', () => { W.sq = now(); save(); dirty = true; tick(); openMari() }]].filter(Boolean));
  if (W.balls.some(b => b.brown > .25)) card('mari_brown');
}
function album() {   /* สมุดมอส: ชนิดที่เคยได้ · จำนวนในโหลและบนชั้นโชว์ */
  const n = G.SP_KEYS.filter(k => S.had[k]).length;
  return `<p><b>สมุดมอส ${n}/${G.SP_KEYS.length}</b></p>` + G.SP_KEYS.map(k => { const sp = G.SPECIES[k], inJar = S.rocks.filter(r => (r.sp || 'hypnum') === k && G.cOf(r) === 'jar').length, inTank = S.rocks.filter(r => (r.sp || 'hypnum') === k && G.cOf(r) === 'tank').length, onShelf = S.shelf.filter(r => r.sp === k).length;
    return S.had[k] ? `<div class="row"><span>${sp.name} <span class="sub">${sp.sci}</span></span><b>${[inJar && 'โหล ' + inJar, inTank && 'ตู้ ' + inTank, onShelf && 'ชั้นโชว์ ' + onShelf].filter(Boolean).join(' · ') || '—'}</b></div>` : `<div class="row"><span class="sub">??? ยังไม่เคยได้</span><b></b></div>` }).join('');
}
$('bInfo').onclick = () => sheet('สมุดมอสและวิธีเลี้ยง', album() + (S.mari ? `<div class="row"><span>มาริโมะ <span class="sub">Aegagropila</span></span><b>${S.mari.balls.length} ลูก</b></div>` : '') + '<hr>' + Object.keys(CARDS).filter(k => !k.startsWith('sp_') || S.had[k.slice(3)]).map(k => `<p><b>${CARDS[k][0]}</b><br>${CARDS[k][1]}</p>`).join(''));

/* ---------- ลูป ---------- */
const resize = () => { R.setSize(innerWidth, innerHeight, false); cam.aspect = innerWidth / innerHeight; cam.fov = cam.aspect < .7 ? 40 : 30; cam.updateProjectionMatrix() };
addEventListener('resize', resize); resize();
let prev = performance.now(), simAcc = 0, prevCond = {};
function tick() {
  G.catchUp(S, now()); if (G.unlockTank(S)) { save(); go('tank'); card('tank') } if (G.unlockMari(S)) { save(); go('mari'); card('mari') } syncMari(); if (cur === 'tank' && !S.tank) cur = 'jar'; syncRocks(); hud(); lightForHour();
  for (const r of S.rocks) { const c = G.condOf(r, G.moistOf(S, r)); if (c !== prevCond[r.id]) { if (c === 'dormant') card('dormant'); if (c === 'soggy') card('soggy'); prevCond[r.id] = c } }
}
R.setAnimationLoop(t => {
  const dt = Math.min(.05, (t - prev) / 1000); prev = t;
  if (!ptr.size) { yaw += vy; vy *= .94 }
  mistTick(dt);
  simAcc += dt; if (simAcc > 1 || dirty) { simAcc = 0; dirty = false; tick(); if (spraying) save() }
  FOC.lerp(FOC_TO, Math.min(1, dt * 5)); lamp.position.set(FOC.x + 3.4, 3.1, 3.2); placeCam();   /* โคมไฟตามไปที่ภาชนะที่ดูอยู่ */ R.render(scene, cam);
});
addEventListener('visibilitychange', () => { if (document.hidden) save(); else tick() });
setInterval(save, 30000);
tick(); card('start'); setTimeout(() => card('light'), 200);

/* hook ทดสอบ */
window.__moss = { S: () => S, G, spot: k => { G.setSpot(S, k); dirty = true; tick() }, rock: (id, o) => { Object.assign(S.rocks.find(x => x.id === id), o); dirty = true; tick() }, skip: h => { skip += h; tick() }, spray: sec => { G.spray(S, sec); tick() }, place: c => { placeRock(c === 'tank' || G.TANK_ONLY[G.nextKind(S)] ? 'tank' : 'jar'); stopArrange() }, go: c => go(c), mari: () => S.mari, tapMari: () => openMari(), moveTo: (id, c) => { const ok = G.moveTo(S, id, c); syncRocks(); save(); return ok }, arrange: id => startArrange(id), done: () => stopArrange(), move: (id, x, z) => { const ok = G.moveRock(S, id, x, z); syncRocks(); save(); return ok }, rot: d => rotate(d), scr: id => { const r = S.rocks.find(o => o.id === id), v = new THREE.Vector3(offX(r) + r.x, TOP + .15, r.z).project(cam); return [(v.x + 1) / 2 * innerWidth, (1 - v.y) / 2 * innerHeight] }, view: (y, p, d) => { yaw = y; pitch = p; if (d) dist = d }, tapRock: id => openRock(id), reset: () => { localStorage.removeItem(KEY); location.reload() } };
