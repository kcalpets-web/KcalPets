// คัตซีนท้ายบท: ใกล้ → หน้าน้อง → กว้าง → จอมืด ขึ้นชื่อบทใหม่ (โหลดฉากต่อไปตอนมืด) → เล่นต่อ · เรียกจาก finish() ใน fox.js
import * as THREE from 'three';
import { height, bank, streamX, fallsX, FALLS } from './world.js';
import { makeDirector } from './director.js';
const cl = (v, a, b) => Math.min(b, Math.max(a, v)), ss = (a, b, v) => { v = cl((v - a) / (b - a), 0, 1); return v * v * (3 - 2 * v); }, R = Math.random;
export function makeEnding({ me, walk, post, solid, camera, scene, sky, loadElder, next }) {
  const dir = makeDirector({ me, walk, post, solid, camera }), p = walk.p; let elder = null, asked = false, k = '', t = 0, V = null, moved = false, mark = '';
  const api = { get on() { return !!k; }, get kind() { return k; }, get name() { return dir.name; }, get t() { return t; }, get elder() { return elder; }, black: 0, nose: false, card: document.getElementById('card') || Object.assign(document.createElement('div'), { id: 'card' }) };
  if (!api.card.parentNode) { api.card.setAttribute('role', 'status'); document.body.append(api.card); }
  const title = (a, b) => { if (a) api.card.innerHTML = `<b>${a}</b><span>${b}</span>`; api.card.classList.toggle('on', !!a); };
  api.warm = () => { if (asked) return; asked = true; loadElder().then(a => { elder = a; }, () => { asked = false; }); }; // โหลดเงาตัวเทาไว้ก่อนถึงท้ายบท
  // ทางโล่งจากกล้องถึงจุดนั้น (นับต้นไม้ที่บัง)
  const block = (x0, z0, x1, z1) => { const d = Math.hypot(x1 - x0, z1 - z0), n = Math.ceil(d / .5); let b = 0; for (let i = 1; i <= n; i++) { const x = x0 + (x1 - x0) * i / n, z = z0 + (z1 - z0) * i / n; if (solid.near(x, z, o => Math.hypot(o[0] - x, o[1] - z) < o[2] * (o[3] ? .8 : 1.25) + .25)) b++; } return b; };
  // พื้นนูนบังสายตาไหม (ตากล้องสูง a เป้าสูง b)
  const hump = (x0, z0, a, x1, z1, b) => { const y0 = height(x0, z0) + a, y1 = height(x1, z1) + b; let m = 0; for (let i = 1; i < 24; i++) { const u = i / 24; m = Math.max(m, height(x0 + (x1 - x0) * u, z0 + (z1 - z0) * u) + .12 - y0 - (y1 - y0) * u); } return m; };
  // เลือกทางที่เห็นเงาตัวเทาเดินเฉียงออกไปโดยไม่มีอะไรบังตลอดทาง
  function vista() { let best = null, B = 1e9; for (let i = -15; i <= 15; i++) for (const s of [-1, 1]) for (const d of [7, 8, 9.5]) for (const e of [-1, 1]) { const a = i * .09, fx = Math.sin(a), fz = -Math.cos(a), cx = p.x - fx * 3.1 + s * -fz * .95, cz = p.z - fz * 3.1 + s * fx * .95, gx = Math.sin(a + e * 1.05), gz = -Math.cos(a + e * 1.05), x0 = p.x + fx * d - gx * 1.7, z0 = p.z + fz * d - gz * 1.7; let c = Math.abs(i) * .15 + block(cx, cz, p.x, p.z) * 8 + hump(cx, cz, .8, p.x, p.z, .2) * 60; if (bank(cx, cz) < .4) continue; for (let q = 0; q <= 5; q++) { const x = x0 + gx * q * .75, z = z0 + gz * q * .75; if (bank(x, z) < .5) c += 20; const l = Math.hypot(x - cx, z - cz), k = 1 + 5 / l; /* ข้างหลังควรโล่งเป็นหมอก เงาจะได้เด่น */ c += block(cx, cz, x, z) * 3 + block(x, z, cx + (x - cx) * k, cz + (z - cz) * k) * 1.2 + Math.max(0, height(cx + (x - cx) * k, cz + (z - cz) * k) - height(x, z) - .3) * 4 + hump(cx, cz, .8, x, z, .22) * 25; if (solid.near(x, z, o => Math.hypot(o[0] - x, o[1] - z) < o[2] + .4)) c += 8; } if (c < B) { B = c; best = { fx, fz, gx, gz, cx, cz, x: x0, z: z0, B: c }; } } return best || { fx: 0, fz: -1, gx: .87, gz: -.5, cx: p.x + 1, cz: p.z + 3, x: p.x, z: p.z - 9, B: 99 }; }
  // มุมใกล้ที่ไม่มีต้นไม้บัง: ลองรอบตัวจากมุมที่อยากได้
  const near = (want, d, h, at) => { let b = want, B = 1e9; for (let i = 0; i < 12; i++) for (const s of [1, -1]) { const a = want + s * i * .22, x = p.x - Math.sin(a) * d, z = p.z - Math.cos(a) * d, c = block(x, z, p.x, p.z) * 4 + (height(x, z) + h < .15 ? 9 : 0) + Math.abs(height(x, z) - height(p.x, p.z)) * 4 + i * .3; if (c < B) { B = c; b = a; } } return b; };
  const pos = (a, d, h) => dir.ground(p.x - Math.sin(a) * d, p.z - Math.cos(a) * d, h), face = a => { p.face = p.yaw = a; };
  api.start = (kind, stick) => { k = kind; t = 0; moved = false; mark = ''; api.black = 0; walk.lock = true; walk.hop = walk.dash = walk.fall = null; walk.lift = 0; p.vx = p.vz = 0; me.idle.down = false; me.idle.act = '';
    if (k === 'one') { sky.set('dawn', 0, false, 4); p.x = stick[0]; p.z = stick[1]; V = api.V = vista(); const a = Math.atan2(-V.fx, -V.fz); /* ยืนให้กิ่งไม้อยู่ตรงจมูก */ p.x = stick[0] + Math.sin(a) * .42; p.z = stick[1] + Math.cos(a) * .42; p.y = height(p.x, p.z); face(a); V.a = near(p.face + .9, 1.5, .3); V.b = near(p.face - .5, 1.25, .38); }
    else { sky.set('morning', 0, true); p.x = fallsX() - .5; p.z = FALLS.z - 2.4; p.y = height(p.x, p.z); face(0); } };
  // จบบทที่ 1: วางกิ่งไม้ของน้อง → ได้กลิ่นตัวแปลกหน้า → เงาเดินกะเผลกหายไปในหมอก
  function one(dt) { if (moved) { if (t > 19.2) { title(); return true; } return; } const h = height(p.x, p.z); api.nose = t < 3.6; if (t >= 4.5 && t - dt < 4.5) me.idle.play('wind');
    if (t < 4.3) dir.shot('drop', pos(V.a + t * .02, 1.5, .30), [p.x - Math.sin(p.face) * .16, h + .15, p.z - Math.cos(p.face) * .16], dt, { zoom: 1.3 });
    else if (t < 8.4) dir.shot('sense', pos(V.b - (t - 4.3) * .02, 1.25, .34), [p.x - Math.sin(p.face) * .20, h + .33, p.z - Math.cos(p.face) * .20], dt, { zoom: 1.35 });
    else { const u = t - 8.4, up = ss(0, 7, u) * .5; dir.shot('valley', dir.ground(V.cx - V.fx * up * 1.2, V.cz - V.fz * up * 1.2, .62 + up * .75), [p.x + V.fx * 8 + V.gx * (u - 3.5) * .12, height(V.x, V.z) + .30, p.z + V.fz * 8 + V.gz * (u - 3.5) * .12], dt, { zoom: camera.aspect < .8 ? 1.05 : 1.6 });
      if (elder) { if (!elder.on) { elder.put(V.x, V.z, Math.atan2(-V.gx, -V.gz)); elder.show(true); } const s = Math.sin(t * 7.2); elder.go(V.x + V.gx * 9, V.z + V.gz * 9, .42 + .30 * s); elder.dist = 9; elder.tick(dt, camera, 0); elder.group.rotation.z += .05 * s; elder.group.position.y -= .022 * Math.max(0, s); elder.beast.lod(9); } }
    if (t > 15.2) api.black = 1.6; if (t > 16.2) { title('บทที่ 2', 'สะพานขาด'); if (!moved) { moved = true; elder?.show(false); dir.end(p.face); next('two'); } } }
  // จบบทที่ 2: หลังม่านน้ำ → ลมจากถ้ำ → เดินเข้าไปในความมืด
  function two(dt) { if (t >= 4.6 && t - dt < 4.6) me.idle.play('wind'); const X = p.x, h = height(p.x, p.z); if (t < 5) dir.shot('veil', dir.ground(X + .75 - t * .05, FALLS.z - 5.3, .42), [X - .1, h + .55, p.z + 1.2], dt, { zoom: 1 });
    else if (t < 9) dir.shot('breath', dir.ground(X + .55, p.z - 1.05, .33), [X, h + .33, p.z - .12], dt, { zoom: 1.3 });
    else { walk.dash = t < 14.8 ? { x: (fallsX() - .5 - p.x) * .4, z: -.85 * ss(9.6, 10.6, t) } : null; dir.shot('dark', dir.ground(fallsX() - .1, FALLS.z - 1.2, .55), [X, h + .42, p.z - 1.4], dt, { zoom: 1.1, k: 1.6 }); }
    if (t > 13) api.black = 1.3; if (t > 15.2) return true; }
  // ปากถ้ำหลังม่านน้ำ: เงามืดแนบไปกับผิวผา ขอบไม่เรียบ
  { const N = 26, g = new THREE.PlaneGeometry(1, 1, N, N), P = g.attributes.position, U = g.attributes.uv, X = fallsX() - .5, y0 = height(X, FALLS.z - 3.4); for (let i = 0; i < P.count; i++) { const x = X + (U.getX(i) - .5) * 3.1, y = y0 + U.getY(i) * 2.3; let z = FALLS.z - 5; for (let n = 0; n < 160 && height(x, z) < y; n++) z -= .04; P.setXYZ(i, x, Math.max(y, height(x, z + .08) + .02), z + .09); } g.computeVertexNormals(); g.computeBoundingSphere();
    const m = new THREE.Mesh(g, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4, vertexShader: 'varying vec2 u;void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: `varying vec2 u;float h(vec2 p){return fract(sin(dot(p,vec2(12.98,78.23)))*43758.5);}float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
      void main(){vec2 q=vec2((u.x-.5)*2.,max(0.,u.y-.02)*1.08);q.x*=1.12+.25*u.y;float e=length(vec2(q.x,q.y))+(n(u*9.)-.5)*.16+(n(u*28.)-.5)*.06;float a=1.-smoothstep(.70,.86,e);a*=smoothstep(.0,.05,u.y);if(a<.01)discard;gl_FragColor=vec4(vec3(.004,.005,.006),a*.985);}` })); m.renderOrder = 2; api.mouth = m; scene.add(m); }
  api.tick = dt => { t += dt; walk.lock = true; walk.dash = null; if ((k === 'one' ? one : two)(dt)) { const q = k; api.stop(); next(q === 'one' ? 'play' : 'end'); } };
  api.stop = () => { if (!k) return; k = ''; api.black = 0; api.nose = false; title(); elder?.show(false); walk.dash = null; dir.end(p.face); };
  return api; }
