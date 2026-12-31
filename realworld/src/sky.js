// เวลา 5 ช่วง + ฝน: ค่าแสง หมอก สี แล้วค่อย ๆ เปลี่ยนจากช่วงหนึ่งไปอีกช่วง
import * as THREE from 'three';
const T = { // d ทิศแสง · c สีแสง · env แสงรอบตัว · bg ท้องฟ้า · fog ความหนาหมอก · fc สีหมอก · tint สีทั้งฉาก · ex ความสว่างกล้อง
  dawn:    { d: [-.80, .36, -.48], c: [6.0, 4.3, 3.2], env: .42, bg: .7, fog: 1.55, fc: [.085, .10, .13], tint: [.96, .97, 1.08], ex: 1.45, night: 0 },
  morning: { d: [-.42, .72, -.62], c: [9, 7.47, 5.4], env: .8, bg: 1.3, fog: 1, fc: [.11, .15, .155], tint: [1, 1, 1], ex: 1.25, night: 0 },
  gold:    { d: [-.74, .40, -.42], c: [12.5, 8.8, 5.0], env: .98, bg: 1.15, fog: .8, fc: [.145, .15, .13], tint: [1.03, 1.0, .95], ex: 1.22, night: 0 }, // เช้าสีทองในฉากเปิด
  noon:    { d: [.22, .93, -.30], c: [12, 11.2, 9.6], env: 1.0, bg: 1.6, fog: .42, fc: [.17, .21, .22], tint: [1, 1, 1], ex: 1.12, night: 0 },
  evening: { d: [.72, .33, -.61], c: [9.2, 6.0, 3.5], env: .58, bg: .75, fog: .95, fc: [.10, .10, .125], tint: [1.03, .96, .92], ex: 1.3, night: 0 },
  dusk:    { d: [.74, .22, -.62], c: [4.6, 2.9, 2.3], env: .95, bg: .56, fog: 1.1, fc: [.105, .098, .112], tint: [.98, .95, 1.05], ex: 1.95, night: .16 }, // โพล้เพล้ มื้อแรก
  storm:   { d: [-.62, .55, -.55], c: [8.4, 8.9, 9.8], env: .62, bg: .46, fog: .78, fc: [.060, .074, .082], tint: [.93, .99, 1.05], ex: 1.42, night: 0 }, // พายุในฉากเปิด
  moon:    { d: [-.35, .75, -.56], c: [.80, 1.10, 1.75], env: .15, bg: .15, fog: 1.1, fc: [.030, .045, .078], tint: [.66, .86, 1.22], ex: 3.1, night: 1 }, // คืนเดือนสว่าง ฉาก 8-9 บทที่ 1
  cave:    { d: [.12, .42, .90], c: [2.6, 3.0, 3.3], env: .3, bg: 0, fog: 0, fc: [0, 0, 0], tint: [.95, 1, 1.06], ex: 1.7, night: 0 }, // ถ้ำบทที่ 3 (cave.js คุมแสงต่อเอง)
  night:   { d: [-.35, .75, -.56], c: [.42, .60, 1.0], env: .075, bg: .035, fog: .9, fc: [.006, .010, .019], tint: [.62, .84, 1.25], ex: 3.1, night: 1 } };
const lerp = (a, b, k) => a + (b - a) * k, mixv = (a, b, k) => a.map((v, i) => lerp(v, b[i], k));
export function makeSky({ scene, sun, sunDir, sunCol, fogCol, post, wetU, time, camera, noReflect }) {
  let from, to, k = 1, dur = 5, shT = 0, rFrom = 0, rTo = 0; const now = { rain: 0, night: 0 }; let fl = 0, flT = 0;
  const blend = (a, b, k) => { const o = {}; for (const i in a) o[i] = Array.isArray(a[i]) ? mixv(a[i], b[i], k) : lerp(a[i], b[i], k); return o; };
  // เม็ดฝน + หิ่งห้อย: อยู่ในกล่องรอบกล้อง วนซ้ำไม่รู้จบ
  const box = (n, per) => { const p = new Float32Array(n * per * 3), e = new Float32Array(n * per); for (let i = 0; i < n; i++) { const r = [Math.random(), Math.random(), Math.random()]; for (let j = 0; j < per; j++) { p.set(r, (i * per + j) * 3); e[i * per + j] = j; } } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(p, 3)); g.setAttribute('e', new THREE.BufferAttribute(e, 1)); return g; };
  const ru = { uT: time, uK: { value: 0 }, uC: { value: new THREE.Color() } }, fu = { uT: time, uK: { value: 0 }, uS: { value: 1 } };
  const rain = new THREE.LineSegments(box(1500, 2), new THREE.ShaderMaterial({ uniforms: ru, transparent: true, depthWrite: false, vertexShader: `attribute float e;uniform float uT;varying float vA;void main(){vec3 B=vec3(13.,9.,13.);vec3 q=position*B;q.y-=uT*(8.+position.x*2.5);q.x+=uT*.5;q=mod(q-cameraPosition+B*.5,B)-B*.5;q+=vec3(-.02,.42,0.)*e;vA=(1.-e)*smoothstep(.5,1.6,length(q));gl_Position=projectionMatrix*viewMatrix*vec4(q+cameraPosition,1.);}`, fragmentShader: 'uniform vec3 uC;uniform float uK;varying float vA;void main(){gl_FragColor=vec4(uC,vA*uK*.55);}' }));
  const fly = new THREE.Points(box(90, 1), new THREE.ShaderMaterial({ uniforms: fu, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, vertexShader: `uniform float uT,uS;varying float vA;void main(){vec3 B=vec3(26.,3.2,26.);vec3 q=position*B;q.x+=sin(uT*.5+position.y*40.)*.9;q.y+=sin(uT*.8+position.x*50.)*.35;q.z+=cos(uT*.4+position.x*60.)*.9;q=mod(q-cameraPosition+B*.5,B)-B*.5;vA=pow(max(0.,sin(uT*1.6+position.z*70.)),3.)*smoothstep(13.,8.,length(q.xz))*smoothstep(1.,2.,length(q));vec4 m=viewMatrix*vec4(q+cameraPosition+vec3(0.,-.35,0.),1.);gl_Position=projectionMatrix*m;gl_PointSize=clamp(uS*.15/-m.z,3.,40.);}`, fragmentShader: 'uniform float uK;varying float vA;void main(){float d=length(gl_PointCoord-.5)*2.;gl_FragColor=vec4(vec3(1.5,2.1,.45)*(exp(-d*d*9.)*1.6+.35*max(0.,1.-d)),vA*uK*max(0.,1.-d));}' }));
  for (const o of [rain, fly]) { o.frustumCulled = false; scene.add(o); }
  let gl = 1; function apply() { const s = blend(from, to, k), r = lerp(rFrom, rTo, k); now.rain = r; now.night = s.night; now.s = s; post.lit.uniforms.nk.value = s.night;
    sunDir.set(...s.d).normalize(); const dim = lerp(1, .10, r); sunCol.setRGB(s.c[0] * dim, s.c[1] * dim, s.c[2] * dim); const lum = (s.c[0] + s.c[1] + s.c[2]) / 3; const g = lum * .018 * r; fogCol.setRGB(s.fc[0] + g, s.fc[1] + g * 1.08, s.fc[2] + g * 1.15);
    sun.color.copy(sunCol); sun.intensity = 1; scene.environmentIntensity = s.env * lerp(1, .85, r) * gl; scene.backgroundIntensity = s.bg * lerp(1, .6, r);
    scene.fog.color.setRGB(sunCol.r * .032 + fogCol.r, sunCol.g * .032 + fogCol.g, sunCol.b * .032 + fogCol.b);
    const u = post.lit.uniforms; u.fogK.value = s.fog * lerp(1, 1.5, r); u.rain.value = r; u.tint.value.set(...mixv(s.tint, [s.tint[0] * .93, s.tint[1] * .99, s.tint[2] * 1.05], r)); post.out.uniforms.ex.value = s.ex * lerp(1, 1.25, r); wetU.value = r;
    ru.uK.value = r; ru.uC.value.setRGB(fogCol.r * 3 + .02, fogCol.g * 3 + .02, fogCol.b * 3 + .025); rain.visible = r > .01; fu.uK.value = s.night * (1 - r); fly.visible = fu.uK.value > .01; }
  const api = { glow(v = 1) { if (v !== gl) { gl = v; if (from) apply(); } }, /* แสงแวดล้อมในโพรงมืด ให้เห็นตัวน้อง */ now, name: 'morning', rain: 0, lit: 0, flash(v) { fl = v; flT = 0; }, // ฟ้าแลบ
    set(name, r = 0, instant, d = 5) { const cur = from ? blend(from, to, k) : T[name], cr = now.rain; from = cur; to = T[name]; rFrom = cr; rTo = r; api.name = name; api.rain = r; k = instant ? 1 : 0; dur = d; if (instant) gl = 1; shT = 0; if (instant) { from = to; rFrom = r; apply(); } },
    // คืน true เมื่อทิศแสงเปลี่ยนพอที่ต้องทำเงาใหม่
    step(dt) { const h = post.h || 800; rain.visible = now.rain > .01 && !api.shelter; /* อยู่ในโพรง ฝนไม่ถึง */ fu.uS.value = h; if (fl > 0) { flT += dt; const f = fl * (flT < .07 ? 1 : flT < .15 ? .25 : Math.exp(-(flT - .15) * 5)); api.lit = f; if (f < .01) fl = api.lit = 0; const s = now.s, r = now.rain; scene.environmentIntensity = s.env * lerp(1, .85, r) * (1 + api.lit * 2.6); scene.backgroundIntensity = s.bg * lerp(1, .6, r) * (1 + api.lit * 5); }
      if (k >= 1) return false; k = Math.min(1, k + dt / dur); apply(); shT += dt; if (shT > (dur > 10 ? 1 : .35) || k >= 1) { shT = 0; return true; } return false; } };
  return api;
}
