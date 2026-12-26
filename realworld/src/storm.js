// ฉากเปิด ชุดที่ 2: พายุมา → วิ่งกลับหาฝูง (เรดตัวสุดท้าย) → มุดขอนกลวงข้ามแม่น้ำ → รากขาด ขอนหลุดไปทั้งที่เรดอยู่ข้างใน · กล้องล็อกมุมทั้งชุด (me.cine + walk.eye)
import * as THREE from 'three';
import { height, floorAt, DECKS, FORD } from './world.js';
import { makeHollow } from './hollow.js';
import { makeSwept } from './swept.js';
import { makePlate, makePit, Roots } from './rootplate.js';
const clamp = (v, a, b) => Math.min(b, Math.max(a, v)), hyp = Math.hypot, ss = (a, b, v) => { v = clamp((v - a) / (b - a), 0, 1); return v * v * (3 - 2 * v); }, R = Math.random, wrap = a => Math.atan2(Math.sin(a), Math.cos(a));
export const WAVE = { every: 5.4, v: 4.6 }; // คลื่นใหญ่มาทุกกี่วินาที และเร็วเท่าไร
export function makeStorm({ scene, walk, sky, time, me, tell, acts, A, post, props, noReflect, HOME, save, dir }) {
  const p = walk.p, Z = FORD.z, V = (x, y, z) => new THREE.Vector3(x, y, z), kids = [A.sis, A.bro], G = new THREE.Group(); scene.add(G);
  // ---------- ขอน ----------
  // ขอนกลวงพาดข้ามแม่น้ำทั้งลำ มุดอย่างเดียว · ล้มทั้งรากจากฝั่งโน้น ยังมีราก 4 เส้นฝังในตลิ่ง · ปลายฝั่งบ้านเป็นจุดหมุน น้ำดันปลายอีกฝั่งไปทาง +z
  let u = null; const X1 = 9.4, XF = -4.9, L = X1 - XF, CX = (XF + X1) / 2, S0 = .048, FLOOR = -.37, AY = 1.0616 + S0 * L / 2, log = new THREE.Group(), body = new THREE.Group(); log.position.set(CX, AY, Z); body.rotation.z = Math.atan(S0); G.add(log); log.add(body);
  const HOLES = [[6.3, .30], [3.3, -.15], [.7, .25], [-1.9, -.05]]; // รอยแตกด้านต้นน้ำ [x, มุม]: แสงกับน้ำลอดเข้ามา
  body.add(makeHollow({ a: [X1 - CX, FLOOR, 0], b: [XF - CX, FLOOR, 0], bark: props.bark, flare: .30, M: props.lo ? 70 : 110, holes: HOLES.map(([x, w], i) => [(X1 - x) / L, Math.PI - w, (.34 + i % 2 * .12) / L, .24]) }));
  const tube = { a: [0, 0, Z], b: [0, 0, Z], w: .36, k: 'hollow' }; DECKS.push(tube);
  const at = (u, y = FLOOR, z = 0) => V(u, y + u * S0, z).applyEuler(log.rotation).add(log.position); // จุดในขอน u = ระยะจากกลาง
  const lay = () => { tube.a = at(X1 - CX + .1).toArray(); tube.b = at(XF - CX - .3).toArray(); const m = at(XF - CX + .4); u?.uL.value.set(tube.a[0], tube.a[2], m.x, m.z); };
  // ---------- แผงราก (ต้นไม้ล้มทั้งราก) + รากที่ยังฝังอยู่ในตลิ่ง 4 เส้น ----------
  { const o = makePlate(props.lo); o.position.set(XF - CX - .12, 0, 0); body.add(o); G.add(makePit(-5.75, Z - .15, 2.0, height)); }
  // รากเส้นหนึ่งยาว 1 หน่วยตามแกน z ยืดตามระยะจริง · torn = ปลายขาดเป็นเสี้ยน
  const rootlet = (w, seed, torn) => { const g = new Roots(), R1 = i => Math.sin(seed * 7.3 + i * 5.1); for (let i = 0; i < (torn ? 6 : 4); i++) { const e = !torn ? 1 : i ? .45 + .25 * Math.abs(R1(i)) : .62, amp = i ? .075 : .045, o = torn && i ? .012 * i : 0, pts = [0, .2, .4, .6, .8, 1].map(k => { const c = Math.sin(k * Math.PI) * (torn ? .7 : 1); return V(c * amp * R1(i + k * 3) + (torn ? 0 : (i - 1.5) * .02) + o * R1(i), c * (amp * R1(i + 9 + k * 4) + .05), k * e); }); g.tube(pts, i ? w * .34 : w, torn ? .003 : i ? w * .25 : w * .8, 1.15, i ? 5 : 8); } const m = g.mesh(); m.frustumCulled = false; return m; };
  const fwd = V(0, 0, 1), strips = [[-6.25, -1.15, .05, -.92, .050], [-5.95, -1.95, .22, -1.12, .062], [-6.75, -.75, -.12, -.74, .044], [-6.15, -1.55, -.22, -1.02, .070]].map(([x, dz, y, z, w], i) => { const whole = rootlet(w, i + 1, false), ends = [0, 1].map(k => { const e = rootlet(w, i + 1 + k * 3, true); e.visible = false; e.userData = { q0: new THREE.Quaternion(), a: 0, v: 0, sd: k ? 1 : -1 }; G.add(e); return e; }); G.add(whole); return { whole, ends, t: -1, a: V(x, height(x, Z + dz) - .10, Z + dz), u: XF - CX - .22, y, z, len: .5 }; });
  const pull = v => { const b = at(v.u, v.y, v.z), d = b.clone().sub(v.a), n = d.length(); v.b = b; v.whole.position.copy(v.a); v.whole.quaternion.setFromUnitVectors(fwd, d.normalize()); v.whole.scale.z = n; if (v.t < 0) v.len = n; };
  const snap = i => { const v = strips[i]; if (v.t >= 0) return; v.t = 0; v.whole.visible = false; v.ends.forEach((e, k) => { e.visible = true; e.position.copy(k ? v.b : v.a); e.quaternion.copy(v.whole.quaternion); if (k) e.rotateY(Math.PI); e.scale.z = v.len * .62; e.userData.q0.copy(e.quaternion); e.userData.a = e.userData.v = 0; }); walk.sfx({ noise: 1, f: 2600, to: 400, d: .16, v: .24, q: .5 }); walk.sfx({ f: 170, to: 60, d: .3, v: .14, type: 'triangle' }); dir.shake = Math.max(dir.shake, .06); spray(v.b.x, v.b.y, v.b.z, 12, 1.2); };
  const down = V(0, -1, 0), qd = new THREE.Quaternion(), qx = new THREE.Quaternion(); qd.setFromUnitVectors(fwd, down);
  // ---------- น้ำหลาก: ผิวน้ำจริงที่ขึ้นลง ----------
  u = { uT: time, uK: { value: 0 }, uS: { value: [new THREE.Vector2(), new THREE.Vector2()] }, sun: { value: props.sunCol }, fog: { value: props.fogCol }, uF: { value: 0 }, uI: { value: 0 }, uL: { value: new THREE.Vector4() } };
  const WG = `varying float M;uniform float uT,uK;uniform vec2 uS[2];float h1(vec2 p){p=mod(p,512.);vec3 q=fract(p.xyx*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h1(i),h1(i+vec2(1,0)),f.x),mix(h1(i+vec2(0,1)),h1(i+vec2(1,1)),f.x),f.y);}
  float crest(vec2 p){float o=0.;for(int i=0;i<2;i++){float d=p.y-uS[i].x+.55*sin(p.x*.45+float(i)*2.)+.25*sin(p.x*1.3);o+=uS[i].y*exp(-d*d/(d>0.?.42:2.6));}return o*M;}
  float H(vec2 p){float t=uT;return -.42+uK*.62+uK*(.11*sin(p.y*1.05-t*3.4+sin(p.x*.6)*1.3)+.07*sin(p.y*2.2+p.x*1.1-t*5.6)+.05*sin(p.x*2.3-p.y*1.2+t*2.1)+.26*(ns(p*vec2(.9,.6)-vec2(0.,t*1.7))-.5))+crest(p);}`;
  const rg = new THREE.PlaneGeometry(20, 104, props.lo ? 40 : 64, props.lo ? 180 : 320); rg.rotateX(-Math.PI / 2); rg.translate(1, 0, 192); { const P = rg.attributes.position, m = new Float32Array(P.count); for (let i = 0; i < P.count; i++) m[i] = 1 - ss(.15, .8, height(P.getX(i), P.getZ(i))); rg.setAttribute('m', new THREE.BufferAttribute(m, 1)); } /* คลื่นใหญ่ยุบลงตรงตลิ่ง */
  const river = new THREE.Mesh(rg, new THREE.ShaderMaterial({ uniforms: u, vertexShader: `${WG}attribute float m;varying vec3 W;varying float C;void main(){M=m;vec3 q=position;q.y=H(q.xz);C=crest(q.xz);W=q;gl_Position=projectionMatrix*viewMatrix*vec4(q,1.);}`, fragmentShader: `${WG}uniform vec3 sun,fog;uniform float uF,uI;uniform vec4 uL;varying vec3 W;varying float C;
    float fine(vec2 p){float t=uT;vec2 q=p+.35*vec2(ns(p*.8-vec2(0.,t)),0.);return ns(q*vec2(2.6,1.4)-vec2(0.,t*4.2))*.5+ns(q*vec2(6.,3.4)-vec2(t*.4,t*8.))*.3+ns(q*vec2(15.,9.)-vec2(-t*.6,t*15.))*.2;}
    void main(){if(uI>.5){vec2 d=uL.zw-uL.xy,q=W.xz-uL.xy;float t=clamp(dot(q,d)/dot(d,d),0.,1.);if(length(q-d*t)<.62)discard;}vec2 p=W.xz;float e=.05,h=H(p),f=fine(p);vec2 g=vec2(H(p+vec2(e,0.))-h,H(p+vec2(0.,e))-h)/e+vec2(fine(p+vec2(e,0.))-f,fine(p+vec2(0.,e))-f)/e*.20*(.25+.75*smoothstep(18.,4.,length(cameraPosition-W)));vec3 n=normalize(vec3(-g.x,1.,-g.y)),v=normalize(cameraPosition-W);
    float F=.03+.97*pow(1.-max(dot(n,v),0.),5.);vec3 amb=fog*3.2+sun*.10,sky=fog*3.6+sun*.08+uF*vec3(.5,.55,.7);
    vec3 c=mix(vec3(.046,.046,.034),vec3(.085,.100,.078),clamp(C*.9+f*.4,0.,1.))*(amb*1.35+uF*.4);c=mix(c,sky*(.55+.45*n.y),F*.75);
    float cr=smoothstep(.25,.95,C),dv=length(cameraPosition-W);vec2 s=p+vec2(.5*ns(p*1.7-vec2(0.,uT*2.)),W.y*1.5);float str=ns(s*vec2(4.5,1.7)-vec2(0.,uT*5.))*.5+ns(s*vec2(9.,5.)-vec2(uT*.7,uT*11.))*.3+ns(s*vec2(21.,14.)-vec2(-uT*.9,uT*19.))*.2,fo=smoothstep(.62-.17*cr,.84-.10*cr,str+max(-g.y,0.)*.06+.08*f);
    c=mix(c,amb*vec3(.62,.66,.66)*(.40+.85*f)*(.6+.4*n.y)+uF*.3,fo*(.42+.5*cr)*(.22+.78*smoothstep(20.,6.,dv))*smoothstep(0.,.35,uK));gl_FragColor=vec4(c,1.);}` })); river.frustumCulled = false; river.visible = false; G.add(river); noReflect.push(river);
  // ---------- ละอองน้ำ ----------
  const N = props.lo ? 160 : 320, sp = new Float32Array(N * 3), sa = new Float32Array(N * 2), sv = Array.from({ length: N }, () => ({ x: 0, y: 0, z: 0, l: 0, T: 1 })), sg = new THREE.BufferGeometry(); sg.setAttribute('position', new THREE.BufferAttribute(sp, 3)); sg.setAttribute('a', new THREE.BufferAttribute(sa, 2)); let si = 0;
  const mist = new THREE.Points(sg, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { sun: u.sun, fog: u.fog, h: { value: 800 } }, vertexShader: 'attribute vec2 a;varying float A;uniform float h;void main(){vec4 m=viewMatrix*vec4(position,1.);A=a.x*smoothstep(.25,1.,-m.z);gl_Position=projectionMatrix*m;gl_PointSize=min(a.y*h/max(-m.z,.2),h*.09);}', fragmentShader: 'varying float A;uniform vec3 sun,fog;void main(){float d=length(gl_PointCoord-.5)*2.;gl_FragColor=vec4((fog*3.2+sun*.1)*1.9,A*smoothstep(1.,.2,d));}' })); mist.frustumCulled = false; mist.visible = false; G.add(mist); noReflect.push(mist);
  function spray(x, y, z, n, k = 1, w = .1) { for (let i = 0; i < n; i++) { const j = si = (si + 1) % N, v = sv[j]; sp[j * 3] = x + (R() - .5) * w; sp[j * 3 + 1] = y; sp[j * 3 + 2] = z + (R() - .5) * .3; v.x = (R() - .5) * 1.3 * k; v.y = (1 + R() * 2.4) * k; v.z = (.4 + R() * 1.7) * k; v.l = v.T = .5 + R() * .7; sa[j * 2 + 1] = .012 + R() * R() * .06; } }
  // ---------- ทางเดียว: ปากโพรง (มุด) → คลานในขอนเหนือน้ำ → รากเริ่มขาด → คลานต่อ ยังไม่ทันถึงแม่ ----------
  const E0 = [X1, at(X1 - CX).y, Z], hx = -1, GATE = [X1 + .75, Z], CRK = 2.6, END = XF + 1.9, along = x => X1 - x, axis = u => [X1 - u, Z];
  const LEAD = 0, WAITIN = 1, IN = 2, EYES = 3, CRACK = 4; // ช่วงย่อยของการวิ่ง
  // ---------- สถานะ ----------
  let on = false, st = '', t = 0, T = 0, wn = 0, bark = 0, zap = 2, tb = -1, uR = 0, zone = 0, call = 0, ended = false, first = true;
  const api = { get on() { return on; }, get stage() { return st; }, get brace() { return false; }, get still() { return !!SW[st]; }, get crawl() { return ['tear', 'drift', 'fall'].includes(st) || st === 'run' && zone >= IN; }, get zone() { return zone; }, black: 0, river, log, strips, get off() { return SW.off; }, get bumps() { return SW.bumps; }, get wave() { return tHit(); } };
  const cry = (a, hi = 0, v = .05) => { const n = walk.pan(a.x, a.z), k = a === A.mom ? .62 : 1, d = v / (1 + hyp(a.x - p.x, a.z - p.z) * .035); walk.sfx({ f: 620 * k + hi, mid: 1150 * k + hi, to: 700 * k + hi, d: .26, v: d, type: 'triangle', p: n }); walk.sfx({ noise: 1, f: 1300 * k, to: 800 * k, d: .24, v: d * .5, p: n }); };
  const thunder = (near = .6) => { sky.flash(.55 + near * .6); const w = (1.1 - near) * 1400; setTimeout(() => { if (!on) return; walk.sfx({ noise: 1, f: 150, mid: 90, to: 45, d: 3.2, v: .30 * near + .08, q: .5, p: R() - .5 }); if (near > .7) walk.sfx({ noise: 1, f: 900, to: 120, d: .5, v: .10, q: .4 }); }, w); };
  // เวลาจากคลื่นลูกล่าสุดที่ถึงขอน (ลบ = กำลังมา)
  const tHit = () => T - Math.round(T / WAVE.every) * WAVE.every, waveIn = s => { T = (Math.floor(T / WAVE.every) + 1) * WAVE.every - s; }; // คลื่นลูกหน้าถึงขอนในอีก s วินาที
  function reset() { strips.forEach(v => { v.t = -1; v.whole.visible = true; v.ends.forEach(e => { e.visible = false; }); }); log.position.set(CX, AY, Z); log.rotation.set(0, 0, 0); lay(); strips.forEach(pull); tb = -1; cracked = false; api.black = 0; ended = false; }
  // ---------- กล้อง ----------
  const look = (n, pos, at0, dt, k = 3.2, zoom = 1, eye = false) => dir.shot(n, pos, at0, dt, { k, zoom, eye });
  const G1 = dir.ground;
  api.enter = from => { on = true; T = -3.2; reset(); river.visible = mist.visible = true; u.uK.value = 0; first = from !== 'log'; [...kids, A.pup].forEach(k => { k.free = true; k.wag = 0; k.st = 'up'; k.rest = 0; }); if (from) { sky.set('storm', 1, true); u.uK.value = 1; }
    if (from === 'drift' || from === 'alone') { tb = 9; strips.forEach(v => { v.t = 99; v.whole.visible = false; }); go(from); } else if (from === 'log') { kids.forEach((k, i) => { k.put(-8.3 - i * .7, Z + 1 + i * .8, -1.6); k.show(true); k.st = 'safe'; }); A.pup.show(false); parents(); p.x = GATE[0]; p.z = Z; p.vx = p.vz = 0; p.y = height(p.x, p.z); p.face = p.yaw = Math.PI / 2; go('run'); set(WAITIN); } else { if (from === 'storm') parents(); go('storm'); } };
  api.leave = () => { on = false; SW.leave(); st = ''; river.visible = mist.visible = false; dir.end(); walk.lock = false; api.black = 0; props.wind.value = 1; walk.roar = 0; u.uI.value = 0; walk.ride = false; walk.dash = walk.rail = null; sky.shelter = false; reset(); Object.values(A).forEach(a => { a.free = false; }); };
  const go = s => { st = s; t = 0; save({ storm: 'storm', drift: 'drift', fall: 'drift', alone: 'alone' }[s] || 'log'); if (SW[s]) SW.enter(s); acts(); };
  function parents() { for (const [a, x, z] of [[A.mom, -7.4, Z + .5], [A.dad, -9.2, Z + 1.9]]) { a.put(x, z, -Math.PI / 2); a.show(true); a.liesDown = a.idle.down = false; a.free = true; a.lookAt = me3; a.wag = 0; } }
  const me3 = { get x() { return p.x; }, get z() { return p.z; } };
  const ahead = x => kids[1].st === 'safe' || kids[1].st === 'cross' && kids[1].x < x, clearIn = () => ahead(6.2); let lab = '', zt = 0;
  const set = z => { zone = z; zt = 0; walk.lock = z === IN || z === CRACK; acts(); };
  api.label = () => lab = st === 'alone' ? SW.label() : st === 'run' && zone === WAITIN && clearIn() ? 'มุด' : '';
  api.act = () => { if (st === 'alone') SW.act(); if (st === 'run' && zone === WAITIN && clearIn()) { set(IN); walk.sfx({ noise: 1, f: 900, to: 400, d: .4, v: .05 }); } return true; };
  // เดินหน้าไปทางเดียว: หันเข้าหาจุดถัดไป ถึงแล้วหยุดรอปุ่ม
  function rail(x, z, stop = 0) { const dx = x - p.x, dz = z - p.z, d = hyp(dx, dz) || 1, k = stop ? clamp((d - .06) * 2.2, 0, 1) : 1; walk.rail = { x: dx / d * k, z: dz / d * k }; return d; }
  // พี่น้องวิ่งนำไปก่อน รอจังหวะ แล้วข้ามทีละตัว
  function sib(k, i, dt) { k.lookAt = null; const d = hyp(k.x - p.x, k.z - p.z), ahead = p.x - k.x; 
    const wx = X1 + 1.7, wz = Z + (i ? -1.15 : 1.25);
    if (k.st === 'up') { k.go(p.x > 17 ? Math.max(wx, k.x - 3) : wx, p.x > 17 ? k.z + (p.z + (i ? .95 : -.8) - k.z) * .8 - 1.4 : wz, ahead > [5, 1.8][i] ? 1.3 : ahead > [2.8, .8][i] ? 2.2 : 3); if (hyp(k.x - wx, k.z - wz) < .45) k.st = 'wait'; }
    else if (k.st === 'wait') { k.stay(); k.turnTo = Math.PI / 2; k.lookAt = d < 9 ? me3 : null; const clear = kids.every(o => o === k || o.st !== 'cross' || o.x < 6.5), ok = i === 0 ? p.x < 23 : p.x < 18 && kids[0].st !== 'wait' && kids[0].st !== 'up'; if (ok && clear) { k.st = 'cross'; cry(k, 300); } }
    else if (k.st === 'cross') { const out = k.x > X1 + .4 && Math.abs(k.z - Z) > .15; k.go(out ? X1 + .35 : -6.6, Z, out ? 1.8 : 3.0); if (k.x < X1 + .3 && k.x > -5.6) k.z += (Z - k.z) * (1 - Math.exp(-dt * 10)); if (k.x < -5.9) k.st = 'safe'; }
    else { const x = -8.3 - i * .7, z = Z + 1 + i * .8; if (hyp(k.x - x, k.z - z) > .3) k.go(x, z, 1.8); else { k.stay(); k.turnTo = Math.atan2(-(p.x - k.x), -(p.z - k.z)); k.lookAt = me3; } } }
  api.tick = dt => { t += dt; T += dt; walk.roar = u.uK.value; props.wind.value += (1 + 2.2 * sky.now.rain + (st === 'storm' ? ss(0, 4, t) * .8 : .8) - props.wind.value) * (1 - Math.exp(-dt * .8)); u.uF.value = sky.lit; if (st !== 'storm' || t > 1) u.uK.value = Math.min(1, u.uK.value + dt / 9);
    if (st !== 'alone' && (zap -= dt) < 0) { zap = 5 + R() * 6; if (st !== 'storm' || t > 6) thunder(.3 + R() * .6); }
    // คลื่นใหญ่สองลูก: ลูกที่กำลังมา กับลูกที่เพิ่งผ่าน
    const big = u.uK.value * (SW[st] ? 0 : st === 'tear' ? 1.05 * (1 - .8 * ss(.1, .9, tb)) : 1.22), k0 = Math.floor(T / WAVE.every); for (let i = 0; i < 2; i++) { const z = Z + (T - (k0 + i) * WAVE.every) * WAVE.v; u.uS.value[(k0 + i) & 1].set(z, big * ss(Z - 21, Z - 13, z) * (1 - .62 * ss(Z + 1, Z + 6, z)) * (1 - ss(Z + 14, Z + 22, z))); }
    if (!SW[st] && Math.floor((T - dt) / WAVE.every) !== k0 && u.uK.value > .4) { const near = 1 / (1 + Math.max(0, hyp(p.x - 1, p.z - Z) - 5) * .12); walk.sfx({ noise: 1, f: 700, mid: 1400, to: 260, d: 1.3, v: .16 * near, q: .4 }); dir.shake = Math.max(dir.shake, .035 * near); for (let x = -3.6; x < 5; x += .5) spray(x, .95, Z + .1, 9, 1.15, .6); hit(); }
    if (u.uK.value > .5 && tb < 0 && R() < dt * 22) spray(-3.6 + R() * 8.6, .35, Z - .35, 2, .55, .3);
    ({ storm: storming, run: running, tear: tearing, drift: sweeping, fall: sweeping, alone: sweeping })[st]?.(dt);
    // ละอองกับรากที่ขาด
    mist.material.uniforms.h.value = post.h || 800; for (let i = 0; i < N; i++) { const v = sv[i]; if (v.l <= 0) { sa[i * 2] = 0; continue; } v.l -= dt; v.y -= 7.5 * dt; sp[i * 3] += v.x * dt; sp[i * 3 + 1] += v.y * dt; sp[i * 3 + 2] += v.z * dt; sa[i * 2] = clamp(v.l / v.T, 0, 1) * .55; } sg.attributes.position.needsUpdate = sg.attributes.a.needsUpdate = true;
    for (const v of strips) if (v.t < 0) pull(v); else { v.t += dt; v.ends.forEach((e, i) => { const o = e.userData; o.v += ((1 - o.a) * 34 - o.v * 3.2) * dt; o.a += o.v * dt; e.quaternion.copy(o.q0).slerp(qd, clamp(o.a, -.2, 1.25)); e.rotateOnAxis(V(0, 1, 0), Math.sin(v.t * 11) * .5 * Math.exp(-v.t * 1.6) * o.sd); if (i) e.position.copy(at(v.u, v.y, v.z)); }); } };
  // คลื่นกระแทกข้างโพรง น้ำพุ่งเข้ามาตามรอยแตก
  function hit() { if (st !== 'run' || zone !== EYES) return; dir.shake = .075; thud = 1; HOLES.forEach(([x, w]) => { if (x < p.x) spray(x, at(x - CX, .12 + w * .4).y, Z - .40, 26, .5, .3); }); walk.sfx({ f: 95, to: 48, d: .5, v: .22, type: 'triangle' }); }
  function storming(dt) { const f = first; if (t - dt <= 0) { Object.values(A).forEach(a => { a.hop = null; }); walk.lock = true; me.idle.down = false; if (sky.name !== 'storm') sky.set('storm', 0, false, 5); }
    const c = [p.x, p.z], S = Math.atan2(-(4 - p.x), -(Z - p.z)); if (t < 5.2) { [...kids, A.pup].forEach(k => { k.stay(); if (t > 1.6) { k.liesDown = k.idle.down = false; k.lookAt = { x: k.x - 20, z: k.z - 14 }; } });
      // กล้องต่ำหลังทุกตัว เห็นฟ้ามืดเข้ามา
      const a = Math.atan2(c[0] - (p.x - 14), c[1] - (p.z - 9)), q = G1(c[0] + Math.sin(a) * (2.7 - t * .1), c[1] + Math.cos(a) * (2.7 - t * .1), .30); look('sky', q, [c[0] - 3, height(...c) + .75 + t * .05, c[1] - 1.9], dt); p.face += wrap(a - p.face) * (1 - Math.exp(-dt * (t > 1.6 ? 3 : 0))); p.yaw = p.face; if (t > 1.5 && t - dt <= 1.5) { thunder(.75); tell(['ลมเปลี่ยนกลิ่น นกเงียบไปหมด']); sky.set('storm', 1, false, 5); } if (t > 3.4 && t - dt <= 3.4) { walk.sfx({ f: 300, mid: 520, to: 360, d: 2.4, v: .035, vib: 7, p: .6 }); } }
    else if (t < 8.2) { if (t - dt < 5.2) { parents(); A.pup.st = 'home'; thunder(.9); tell(['แม่เรียก', 'น้ำขึ้นแล้ว ต้องข้ามไปก่อนขอนจะหลุด']); bark = .2; } look('mom', [-3.5 - (t - 5.2) * .15, 1.55, Z + 2.9 - (t - 5.2) * .1], [-7.0, 1.42, Z + .35], dt, 6); if ((bark -= dt) < 0) { bark = 1.1; cry(A.mom, 0, .11); A.mom.nod = -.35; setTimeout(() => { A.mom.nod = 0; }, 260); } }
    else { walk.lock = false; p.yaw = p.face = S; T = -2; go('run'); set(LEAD); running(0); return; }
    if (t > 4) kids.forEach((k, i) => sib(k, i, dt)); pup(dt); }
  // ลูกหมาป่าได้ยินเสียงหอน หันมองเรดแล้ววิ่งกลับไปทางตัวเอง
  function pup() { const k = A.pup; if (!k.on || k.st !== 'home') return; k.liesDown = false; k.go(HOME.x + 24, HOME.z - 16, 2.4); k.lookAt = null; if (k.x > HOME.x + 20) k.show(false); }
  function running(dt) { kids.forEach((k, i) => sib(k, i, dt)); pup(dt); const m = A.mom; m.lookAt = A.dad.lookAt = me3; m.stay(); m.turnTo = Math.atan2(-(p.x - m.x), -(p.z - m.z)); if ((bark -= dt) < 0) { bark = 1.6 + R() * 1.4; cry(m, 0, .10); m.nod = -.3; setTimeout(() => { m.nod = 0; }, 240); }
    sky.shelter = zone === EYES; u.uI.value = zone >= IN ? 1 : 0; zt += dt; thud *= Math.exp(-dt * 3); const h = Math.max(height(p.x, p.z), floorAt(p.x, p.z, p.y + .1)), u1 = along(p.x), hb = Math.sin(p.bob) * .02;
    if (zone === LEAD) { // กล้องต่ำนำหน้า เรดวิ่งเข้าหา ฟ้ามืดไล่หลัง → เปิดกว้างเห็นแม่น้ำกับขอน → ปากโพรง
      const d = rail(GATE[0], GATE[1], 1), a = [walk.rail.x, walk.rail.z], l = hyp(...a) || 1; a[0] /= l; a[1] /= l;
      if (d > 10) look('lead', G1(p.x + a[0] * 2.35 - a[1] * .6, p.z + a[1] * 2.35 + a[0] * .6, .36), [p.x - a[0] * .5, h + .36, p.z - a[1] * .5], dt, 5); else if (d > 2.9) { if (dir.name === 'lead') tell(['ขอนยังอยู่ แต่น้ำขึ้นมาถึงแล้ว']); look('wide2', G1(p.x + 2.5, p.z + 1.7, 1.35), [p.x - 3.4, 1.0, p.z - 2.5], dt, 4); } else gate(dt); if (d < .22) set(WAITIN); }
    else if (zone === WAITIN) { walk.rail = { x: 0, z: 0 }; p.vx *= .8; p.vz *= .8; p.face += wrap(Math.PI / 2 - p.face) * (1 - Math.exp(-dt * 6)); gate(dt); if ((clearIn() ? 'มุด' : '') !== lab) { acts(); if (lab) tell(['ขอนกลวงพอให้มุด', 'พี่กับน้องเข้าไปแล้ว']); } }
    else if (zone === IN) { walk.dash = { x: hx * .8, z: 0 }; p.z += (Z - p.z) * (1 - Math.exp(-dt * 8)); const q = axis(-1.95 + zt * .4); look('in', [q[0], E0[1] + .46, q[1]], [X1 - 5, E0[1] + .16, Z], dt, 6, 1 + zt * .12); if (u1 > .4) { walk.dash = null; set(EYES); } }
    else if (zone === EYES) { rail(p.x - 1, Z); p.z += (Z - p.z) * (1 - Math.exp(-dt * 8)); const sw = Math.cos(p.bob * .5) * .012; look('eyes', [p.x - .10, h + .30 + hb, Z + sw], [p.x - 2.6, h + .24 - S0 * 2.5 + hb * .5, Z + sw * 5], dt, 60, 1, true);
      if (!cracked && p.x < CRK) { cracked = true; p.vx = 0; waveIn(1.0); set(CRACK); } if (p.x < -.5) snap(1); if (p.x < -1.9) snap(2); if (p.x < END) { uR = p.x - CX; walk.lock = true; walk.rail = null; p.vx = p.vz = 0; waveIn(B); go('tear'); } }
    else { walk.rail = null; p.vx = p.vz = 0; shake(zt - 1.0); if (zt >= 1.0 && zt - dt < 1.0) { snap(0); dir.shake = .1; tell(['รากกำลังขาด น้ำแรงเกินไปแล้ว']); } look('crack', [-8.6, 1.75, Z - 2.9], [-5.3, 1.0, Z - .75], dt, 3, 1.15); if (zt > 2.6) set(EYES); } }
  // ปากโพรง: มองจากข้างโพรงกลับไปหาเรดที่วิ่งมา
  const gate = dt => look('gate', G1(X1 + .5, Z + 2.7, .62), [X1 + .55, 1.62, Z], dt, 3);
  let thud = 0, cracked = false; const B = 1.7; // B = วินาทีที่เส้นสุดท้ายขาด
  // ปลายขอนฝั่งรากถูกน้ำดันออกไปทีละนิด (หมุนรอบปลายฝั่งบ้าน)
  const swing = (a, lift = 0) => { const e = X1 - CX; log.rotation.y = a; log.position.set(X1 - Math.cos(a) * e, AY + lift, Z + Math.sin(a) * e); lay(); }, shake = q => swing(q > 0 ? .006 * Math.min(1, q * 5) + .008 * Math.sin(q * 17) * Math.exp(-q * 3) : 0);
  let float0 = 0; const crest = z => u.uS.value.reduce((s, c) => { const d = z - c.x; return s + c.y * Math.exp(-d * d / (d > 0 ? .42 : 2.6)); }, 0); // ขอนลอยขึ้นลงตามคลื่น
  function tearing(dt) { const m = A.mom; kids.forEach((k, i) => sib(k, i, dt)); A.dad.lookAt = m.lookAt = me3; walk.dash = null; walk.ride = true; /* อยู่บนของลอยน้ำ ไม่ใช่ลุยน้ำ */ sky.shelter = tb < 1.1; u.uI.value = tb < 2.9 ? 1 : 0;
    if (t - dt <= 0) { tell(['อีกนิดเดียวเอง'], true); m.go(-6.1, Z + .15, 1.4); cry(m, 200, .14); }
    if (t < B) swing(.006 + .010 * ss(0, B, t) + .006 * Math.sin(t * 19) * (t / B)); else { if (tb < 0) { tb = 0; float0 = 0; snap(3); cry(m, 250, .16); dir.shake = .13; spray(XF, 1.1, Z - .5, 60, 1.3, .8); }
      tb += dt; const a = .016 + .82 * ss(0, 3.2, tb) + .02 * tb * Math.min(1, tb), e = X1 - CX, s = Math.max(0, tb - .5), run = s * s * .55 / (1 + s * .16); log.rotation.set(.06 * Math.sin(tb * 2.6), a, .04 * Math.sin(tb * 2.1 + 1) * Math.min(1, tb) - .02 * ss(0, 1.2, tb)); log.position.set(X1 - Math.cos(a) * e + 1.0 * ss(0, 1.1, tb) - ss(1.6, 4.4, tb) * 4.8, AY - .50 * ss(.5, 1.9, tb) + .08 * Math.sin(tb * 2.9) * Math.min(1, tb), Z + Math.sin(a) * e + run); if (R() < dt * 40) { const q = at((R() - .5) * L, 0, -.5); spray(q.x, .5, q.z, 3, .7, .5); }
      if (tb > .9) m.go(-5.7, Z + .6 + tb * 2.7, 2.9); if ((bark -= dt) < 0) { bark = .85; cry(m, 180, .13); } }
    if (tb >= 0) { float0 += (crest(at(0).z) * .7 - float0) * (1 - Math.exp(-dt * 5)); log.position.y += float0; uR += (XF - CX + .30 - uR) * (1 - Math.exp(-dt * 1.6)); } lay(); { const q = at(uR); p.x = q.x; p.z = q.z; p.y = q.y; p.face = p.yaw = Math.PI / 2 + log.rotation.y; } p.vx = p.vz = 0;
    // มุมกล้อง: ผ่านตาน้อง แม่อยู่ตรงหน้า ปากโพรงค่อย ๆ เลื่อนหนีฝั่ง → จากฝั่ง เห็นหน้าเรดในโพรงลอยออกไป → มองตามแม่ไปจนลับ
    if (tb < 1.1) { const c = at(uR - .10, FLOOR + .30), q = at(uR - 2.6, FLOOR + .27); look('eyes', c.toArray(), q.toArray(), dt, 60, 1, true); } else if (tb < 2.55) { const c = at(XF - CX - 2.0, FLOOR + .66, .45), q = at(uR + .1, FLOOR + .26); look('last', G1(c.x, c.z, .3).map((v, i) => i === 1 ? Math.max(v, c.y) : v), q.toArray(), dt, 26, 1.15); } else look('gone', G1(m.x - .35, m.z - 2.7, .98), [m.x + (p.x - m.x) * .5, .85, m.z + (p.z - m.z) * .5 + 1.2], dt, 5, 1.35);
    if (tb > 5.2) api.black = 1; if (tb > 6.2) go('drift'); }
  const SW = makeSwept({ G, log, river, at, u, spray, look, G1, walk, me, sky, tell, acts, api, dir, thunder, cry, A });
  function sweeping(dt) { const n = SW[st](dt); lay(); if (n === 'end') { if (!ended) { ended = true; api.end?.(); } } else if (n) go(n); }
  lay(); return api; }
