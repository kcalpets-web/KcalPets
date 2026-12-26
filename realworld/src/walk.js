// เดิน + หันมอง + เสียง + ปรับความละเอียดอัตโนมัติ
import { push, POINTS } from './bump.js';
import { height, bank, PLACES, BOUNDS, FALLS, floorAt, deckAt, steep, streamX, fallsX } from './world.js';
const $ = i => document.getElementById(i), clamp = (v, a, b) => Math.min(b, Math.max(a, v));
// ร่างของผู้เล่น (จิ้งจอก): ความสูงตา ความเร็ว ขนาดตัว
export const BODY = { eye: .35, walk: 1.55, wade: 1.15, run: 1.484, r: .16, bob: .012, step: 7.5, floor: -.14, minY: .24, canRun: true };
export function play({ camera, renderer, post, time, solid, cull, shadow, stream, fill, shC, sky, QL, qn, sceneTris }) {
  const p = { x: camera.position.x, z: camera.position.z, y: 0, yaw: .33, pitch: -.1, vx: 0, vz: 0, bob: 0 }, keys = {}, stick = { x: 0, y: 0, id: null }, look = { id: null };
  let scale = 1, w = 0, h = 0;
  const api = { p, fill, body: { ...BODY }, lift: 0, push: { x: 0, z: 0 }, roll: 0, flow: 1, fall: null, deck: null, onland: null, dash: null, moving: 0, sprint: false, sfx, pan, lock: false, tick: null, speed: 1, begin(e) { if (e?.pointerType === 'mouse' && !matchMedia('(pointer:coarse)').matches) { mouseMode(); grab(); } /* iPhone บอกว่าการแตะปุ่มเป็นเมาส์ */ $('intro').hidden = true; $('hud').hidden = false; api.lock = false; sound(); ac?.resume(); start(); hint(); }, refresh() { last.x = 1e9; }, resize, draw() { cull(); post.render(time.value); }, reshadow() { shC.x = 1e9; }, grab: () => api.mouse && grab(), free() { if (document.pointerLockElement) document.exitPointerLock(); hint(); }, stop() { run = false; ac?.suspend(); for (const k in keys) keys[k] = 0; }, go() { ac?.resume(); start(); }, get running() { return run; }, mouse: false, get locked() { return document.pointerLockElement === cv; },
    beep(f = 880, d = .07, v = .05) { if (!ac || muted) return; const o = ac.createOscillator(), g = ac.createGain(); o.frequency.value = f; g.gain.setValueAtTime(v, ac.currentTime); g.gain.exponentialRampToValueAtTime(.0001, ac.currentTime + d); o.connect(g).connect(ac.destination); o.start(); o.stop(ac.currentTime + d); } };
  function resize() { const W = innerWidth, H = innerHeight, cap = Math.sqrt(1.35e6 / (W * H)); const d = Math.min(devicePixelRatio, cap, 2) * QL.px * scale;
    w = Math.max(2, Math.round(W * d)); h = Math.max(2, Math.round(H * d)); renderer.setPixelRatio(1); renderer.setSize(w, h, false); post.size(w, h); camera.aspect = W / H; camera.fov = W < H ? 64 : 50; camera.updateProjectionMatrix(); last.x = 1e9; }
  const last = { x: 1e9, z: 0, yaw: 0, pitch: 0 };
  // ---- ควบคุม: ครึ่งซ้าย = เดิน · ครึ่งขวา = หันมอง ----
  const pad = $('pad'), knob = $('knob'), cv = $('c');
  // เมาส์แบบเกม FPS: ล็อกเมาส์แล้วขยับ = หัน · ถ้าเบราว์เซอร์ไม่ให้ล็อก ใช้โหมดสำรอง (ขยับเมาส์ + แตะขอบจอ = หันต่อ)
  let sens = 1, hover = false, everLocked = false, edge = [0, 0]; try { sens = +localStorage.getItem('realworld_sens') || 1; } catch {}
  $('sens').value = sens; $('sens').oninput = () => { sens = +$('sens').value; try { localStorage.setItem('realworld_sens', sens); } catch {} };
  const turn = (dx, dy, k) => { k *= sens * camera.fov / 64; p.yaw -= dx * k; p.pitch = clamp(p.pitch - dy * k, -1.15, 1.0); };
  const hint = () => { $('mhint').hidden = !(api.mouse && !api.locked && !hover && !api.lock && $('intro').hidden); };
  const mouseMode = () => { if (!api.mouse) { api.mouse = true; document.body.classList.add('mouse'); } };
  const refused = () => { if (!everLocked && !hover) { hover = true; } hint(); };
  function grab() { if (hover || api.lock || api.locked) return; try { const r = cv.requestPointerLock?.(); if (r?.catch) r.catch(refused); else if (!cv.requestPointerLock) refused(); } catch { refused(); } }
  document.addEventListener('pointerlockchange', () => { if (api.locked) { everLocked = true; if (api.lock) document.exitPointerLock(); } else if (!api.lock && $('intro').hidden) api.onfree?.(); hint(); }); document.addEventListener('pointerlockerror', refused);
  document.addEventListener('mousemove', e => { if (api.lock || !$('intro').hidden) return; if (api.locked) { if (Math.abs(e.movementX) < 300 && Math.abs(e.movementY) < 300) turn(e.movementX, e.movementY, .0023); }
    else if (hover && e.target === cv && look.id === null) { turn(e.movementX, e.movementY, .0034); const m = .1, x = e.clientX / innerWidth, y = e.clientY / innerHeight; edge = [x < m ? x / m - 1 : x > 1 - m ? (x - 1 + m) / m : 0, y < m ? y / m - 1 : y > 1 - m ? (y - 1 + m) / m : 0]; } else edge = [0, 0]; });
  document.documentElement.addEventListener('mouseleave', () => { edge = [0, 0]; });
  cv.addEventListener('pointerdown', e => { if (e.pointerType === 'touch' && api.mouse) { api.mouse = false; document.body.classList.remove('mouse'); } if (e.pointerType === 'mouse') { mouseMode(); if (api.locked) { api.click?.(); return; } grab(); } try { cv.setPointerCapture(e.pointerId); } catch {}
    if (e.pointerType !== 'mouse' && e.clientX < innerWidth * .45 && stick.id === null) { stick.id = e.pointerId; stick.ox = e.clientX; stick.oy = e.clientY; pad.style.left = e.clientX + 'px'; pad.style.top = e.clientY + 'px'; pad.classList.add('on'); }
    else if (look.id === null) { look.id = e.pointerId; look.x = e.clientX; look.y = e.clientY; look.t = e.timeStamp; } });
  cv.addEventListener('pointermove', e => {
    if (e.pointerId === stick.id) { let x = (e.clientX - stick.ox) / 52, y = (e.clientY - stick.oy) / 52; const l = Math.hypot(x, y); stick.run = l > 1.5; if (l > 1) { x /= l; y /= l; } stick.x = x; stick.y = y; knob.style.transform = `translate(${x * 34}px,${y * 34}px)`; }
    else if (e.pointerId === look.id) { if (api.locked) return; const dx = e.clientX - look.x, dy = e.clientY - look.y, v = Math.hypot(dx, dy) / Math.max(4, e.timeStamp - look.t); turn(dx, dy, .0044 * (1 + .7 * clamp((v - .4) / 1.4, 0, 1))); look.t = e.timeStamp; look.x = e.clientX; look.y = e.clientY; } });
  const up = e => { if (e.pointerId === stick.id) { stick.id = null; stick.x = stick.y = 0; stick.run = false; knob.style.transform = ''; pad.classList.remove('on'); } if (e.pointerId === look.id) look.id = null; };
  cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up);
  addEventListener('keydown', e => { if (api.lock) return; keys[e.code] = 1; if (/^Arrow|Space/.test(e.code)) e.preventDefault(); }); addEventListener('keyup', e => { keys[e.code] = 0; }); addEventListener('blur', () => { for (const k in keys) keys[k] = 0; });
  // ---- เสียงน้ำ/ลม สร้างจากเสียงซ่า ----
  let ac, gw, ga, gr, gc, muted = false;
  function sound() { if (ac) return; try { ac = new (window.AudioContext || window.webkitAudioContext)(); const b = ac.createBuffer(1, ac.sampleRate * 4, ac.sampleRate), d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
      const ch = (type, f, q, rate) => { const s = ac.createBufferSource(); s.buffer = b; s.loop = true; s.playbackRate.value = rate; const fl = ac.createBiquadFilter(); fl.type = type; fl.frequency.value = f; fl.Q.value = q; const g = ac.createGain(); g.gain.value = 0; s.connect(fl).connect(g).connect(ac.destination); s.start(); return { g, fl }; };
      const w1 = ch('bandpass', 900, .7, 1), w2 = ch('bandpass', 2600, .9, .7); gw = [w1, w2]; gr = ch('highpass', 1900, .3, .85); const o = ac.createOscillator(), og = ac.createGain(), lf = ac.createOscillator(), lg = ac.createGain(); o.frequency.value = 4300; lf.type = 'square'; lf.frequency.value = 17; lg.gain.value = 0; og.gain.value = 0; lf.connect(lg).connect(og.gain); o.connect(og).connect(ac.destination); o.start(); lf.start(); gc = lg; ga = ch('lowpass', 260, .3, .5); } catch { ac = null; } }
  // เสียงสั้น ๆ: noise = เสียงซ่ากรองความถี่ · ไม่งั้นเป็นโทนไล่จาก f ไป to · p = ซ้าย/ขวา
  let nb; function sfx({ noise, f = 440, to = f, mid, d = .2, v = .05, q = 1, p: pn = 0, type = 'sine', vib = 0 }) { if (!ac || muted || !run) return; const n = ac.currentTime, g = ac.createGain(), pr = noise ? 'fl' : 'o'; let src, par;
    if (noise) { if (!nb) { nb = ac.createBuffer(1, ac.sampleRate, ac.sampleRate); const a = nb.getChannelData(0); for (let i = 0; i < a.length; i++) a[i] = Math.random() * 2 - 1; } src = ac.createBufferSource(); src.buffer = nb; src.loop = true; const fl = ac.createBiquadFilter(); fl.type = 'bandpass'; fl.Q.value = q; par = fl.frequency; src.connect(fl).connect(g); src.start(n, Math.random() * .8); }
    else { src = ac.createOscillator(); src.type = type; par = src.frequency; src.connect(g); if (vib) { const l = ac.createOscillator(), lg = ac.createGain(); l.frequency.value = 5.5; lg.gain.value = vib; l.connect(lg).connect(par); l.start(n); l.stop(n + d); } src.start(n); }
    par.setValueAtTime(f, n); if (mid) par.linearRampToValueAtTime(mid, n + d * .35); par.linearRampToValueAtTime(to, n + d); g.gain.setValueAtTime(.0001, n); g.gain.linearRampToValueAtTime(v, n + d * .15); g.gain.linearRampToValueAtTime(.0001, n + d); src.stop(n + d); const sp = ac.createStereoPanner?.(); if (sp) { sp.pan.value = clamp(pn, -1, 1); g.connect(sp).connect(ac.destination); } else g.connect(ac.destination); }
  function pan(x, z) { const a = Math.atan2(x - p.x, -(z - p.z)) + p.yaw; return Math.sin(a) * .85; }
  function mix(t) { if (!ac) return; { const m = muted ? 0 : 1, n = ac.currentTime; gr.g.gain.setTargetAtTime(.045 * sky.now.rain * m, n, .4); gc.gain.setTargetAtTime(.0035 * sky.now.night * (1 - sky.now.rain) * (Math.sin(t * 1.9) > -.2 ? 1 : 0) * m, n, .08); } const near = 1 / (1 + Math.pow(Math.max(0, bank(p.x, p.z)) * .45, 1.6)) + 2.2 / (1 + Math.pow(Math.hypot(p.x - fallsX(), p.z - FALLS.z) / 14, 2)), m = muted ? 0 : 1, n = ac.currentTime; gw[0].g.gain.setTargetAtTime(.055 * near * m, n, .3); gw[1].g.gain.setTargetAtTime(.022 * near * (.75 + .25 * Math.sin(t * 2.7) * Math.sin(t * 1.1)) * m, n, .1); gw[0].fl.frequency.setTargetAtTime(850 + 260 * Math.sin(t * .9) * Math.sin(t * 2.3), n, .1); ga.g.gain.setTargetAtTime((.05 + .035 * Math.sin(t * .31)) * m, n, .5); }
  // ---- ขยับ ----
  // หัว สะโพก ลำตัว ชนของแข็งแยกกัน หัวจึงไม่มุดหิน (ดู bump.js)
  function hit(x, z) { const f = p.face ?? p.yaw, sn = Math.sin(f), cs = Math.cos(f); for (const [d, r] of POINTS) { const a = x - sn * d, b = z - cs * d, [u, w] = push(solid, a, b, r); x += u - a; z += w - b; } return [clamp(x, -BOUNDS.x, BOUNDS.x), clamp(z, BOUNDS.z1, BOUNDS.z0)]; }
  // ผาชันปีนไม่ได้: ตัดส่วนที่พุ่งเข้าผาออก ไถลไปตามแนวผาแทน
  function climb(x, z) { if (z > -285) return [x, z]; const wall = (x, z) => { const g = floorAt(x, z, p.y); return g > p.y + .02 && !deckAt(x, z, g) && steep(x, z) > 1.3; }; if (!wall(x, z)) return [x, z]; let nx = height(x + .4, z) - height(x - .4, z), nz = height(x, z + .4) - height(x, z - .4); const l = Math.hypot(nx, nz) || 1, d = ((x - p.x) * nx + (z - p.z) * nz) / l; if (d > 0) { x -= nx / l * d; z -= nz / l * d; } return wall(x, z) ? [p.x, p.z] : [x, z]; }
  // กระแสน้ำในหุบ แรงสุดตรงช่องแคบ
  const current = z => z > -300 || z < FALLS.z + 9 ? 0 : (.42 + .42 * Math.exp(-(((z - FALLS.pinch) / 9) ** 2))) * Math.min(1, (-300 - z) / 30) * api.flow;
  function move(dt) {
    let f = -stick.y + (keys.KeyW || keys.ArrowUp ? 1 : 0) - (keys.KeyS || keys.ArrowDown ? 1 : 0), s = stick.x + (keys.KeyD ? 1 : 0) - (keys.KeyA ? 1 : 0); if (keys.ArrowLeft) p.yaw += dt * 1.6; if (keys.ArrowRight) p.yaw -= dt * 1.6;
    if (api.lock) f = s = 0; else if (hover) turn(edge[0] * dt * 520, edge[1] * dt * 260, .0042); const l = Math.hypot(f, s); if (l > 1) { f /= l; s /= l; } const B = api.body, wade = bank(p.x, p.z) < 0 && p.y < .3; api.wade = wade; api.deck = deckAt(p.x, p.z, p.y); api.sprint = !!(B.canRun && (keys.ShiftLeft || stick.run) && l > .3); const sp = (wade ? B.wade : B.walk) * api.speed * (api.sprint ? B.run : 1) * (api.deck?.k === 'ladder' ? .17 : 1), sy = Math.sin(p.yaw), cy = Math.cos(p.yaw), lad = api.deck?.k === 'ladder', k = lad ? 1 : 1 - Math.exp(-dt * (api.sprint ? 4 : 6)); // ออกวิ่งค่อย ๆ เร่ง
    p.vx += ((-sy * f + cy * s) * sp - p.vx) * k; p.vz += ((-cy * f - sy * s) * sp - p.vz) * k; if (api.dash) { p.vx = api.dash.x; p.vz = api.dash.z; } let fx = api.push.x, fz = api.push.z; if (wade) { const c = current(p.z); fz += c; fx += (streamX(p.z + 1) - streamX(p.z)) * c; } let [x, z] = hit(p.x + (p.vx + fx) * dt, p.z + (p.vz + fz) * dt); [x, z] = hit(x, z); [x, z] = climb(x, z);
    const v = Math.hypot(x - p.x, z - p.z); p.x = x; p.z = z; p.bob += v * B.step; api.moving = v / Math.max(dt, .001); const g = Math.max(floorAt(x, z, p.y), B.floor); if (!api.fall && p.y - g > .7 && !api.lift) api.fall = { v: 0, y: p.y }; if (api.fall) { const f = api.fall; f.v += 9.8 * dt; p.y = Math.max(g, p.y - f.v * dt); if (p.y <= g) { api.fall = null; api.onland?.(f.y - g); } } else p.y += (g - p.y) * (lad ? 1 : 1 - Math.exp(-dt * 18));
    if (api.me?.third) api.me.cam(dt); else camera.position.set(x, Math.max(p.y + B.eye + Math.sin(p.bob) * B.bob, B.minY) + api.lift, z), camera.rotation.set(p.pitch + Math.sin(time.value * .7) * .002, p.yaw, Math.sin(p.bob * .5) * .0035 + api.roll, 'YXZ'); }
  // ---- ลูปภาพ + ลดความละเอียดเมื่อช้า ----
  // ---- ชื่อสถานที่ ----
  let here = -1; function place() { const i = PLACES.findIndex(o => Math.hypot(p.x - o.x, p.z - o.z) < o.r + 2); if (i !== here) { here = i; if (i >= 0) { $('place').textContent = PLACES[i].n; $('place').classList.add('on'); setTimeout(() => $('place').classList.remove('on'), 3500); } } }
  let fresh = false, freshT = 0, run = false, prev = 0, acc = 0, n = 0, warm = 0, good = 0, rose = 0, top = 1;
  function frame(t) { if (!run) return; requestAnimationFrame(frame); const raw = (t - prev) / 1000; prev = t; const dt = clamp(raw, 0, .1); time.value += dt; move(dt); camera.updateMatrixWorld(); const moved = sky.step(dt); place();
    if (stream(p.x, p.z, dt > .03 ? 2 : 3.5)) fresh = true; if (fresh && (freshT += dt) > .3) { fresh = false; freshT = 0; last.x = 1e9; }
    if (moved || Math.hypot(p.x - shC.x, p.z - shC.z) > 9) { shadow(); last.x = 1e9; }
    if (Math.hypot(p.x - last.x, p.z - last.z) > .35 || Math.abs(p.yaw - last.yaw) > .06 || Math.abs(p.pitch - last.pitch) > .12 || last.x > 1e8) { last.x = p.x; last.z = p.z; last.yaw = p.yaw; last.pitch = p.pitch; cull(); }
    api.tick?.(dt); post.render(time.value); mix(time.value);
    if (raw < .5) { acc += raw; n++; } if (acc > 1.5) { const fps = n / acc; $('fps').textContent = `${Math.round(fps)} เฟรม/วิ · ${w}×${h}`; acc = n = 0; if (++warm > 1 && fps < 27 && scale > .5) { scale = Math.max(.5, scale * (fps < 16 ? .72 : .86)); warm = good = 0; if (rose) { rose = 0; top = scale; } resize(); } else if (scale < top && fps > 52) { if (++good >= 5) { scale = Math.min(top, scale * 1.12); good = warm = 0; rose = 1; resize(); } } else { good = 0; if (scale >= top) rose = 0; } /* เครื่องเย็นลงแล้วภาพกลับมาคม แต่ถ้าขึ้นแล้วช้าอีกก็หยุดที่เดิม */ } }
  const start = () => { if (!run) { run = true; prev = performance.now(); acc = n = 0; requestAnimationFrame(frame); } };
  addEventListener('resize', () => { resize(); if (!run && $('intro').hidden) api.draw(); }); document.addEventListener('visibilitychange', () => { if (document.hidden) { run = false; ac?.suspend(); api.onhide?.(); } else if ($('intro').hidden && $('menu').hidden) { ac?.resume(); start(); } });
  cv.addEventListener('webglcontextlost', e => { e.preventDefault(); run = false; $('err').textContent = 'เครื่องหน่วยความจำไม่พอ ลองเลือก “ประหยัด” แล้วโหลดใหม่'; $('intro').hidden = false; });
  resize(); move(0); p.y = height(p.x, p.z); move(0); camera.updateMatrixWorld(); sky.step(0); shadow(); cull(); post.render(time.value);
  $('snd').onclick = () => { muted = !muted; $('snd').textContent = muted ? 'เปิดเสียง' : 'ปิดเสียง'; };
  window.__walk = { p, keys, step: move, frame: dt => { time.value += dt; move(dt); camera.updateMatrixWorld(); cull(); }, tris: sceneTris, stats: () => ({ w, h, scale, qn }) };
  return api;
}
