/* KEALEE · 🐺 the wolf (MOTION pass) — personality layered ON TOP of the KRIG-Q quad clips (src/krigq.js poseQ).
   poseQ(R, clip, t) resets every joint each frame, so wolfMotion must run right AFTER it, every frame:

     import { wolfMotion, wolfBase, wolfPhase } from './wolf-motion.js';
     // in monQuad (main.js) for a wolf, in place of the plain poseQ line:
     const R = M.A.body.userData.quad, st = { clip, alert: M.alert ? Math.min(1, M.alert / 2) : 0 };   // clip: idle|walk|run|attack|hurt|howl|prowl
     const t = wolfPhase(clip, now, M.clipT0);        // the same 0…1 phase monQuad gives poseQ ((now % per) / per) · howl = one-shot from M.clipT0
     poseQ(R, wolfBase(clip), t);                     // the game's clip (howl → sit, prowl → walk)
     wolfMotion(R, st, t, dt);                        // + tail · ears · breath · bite · howl · prowl

   state = { clip, alert: 0…1, time? }   t = the clip phase 0…1 (exactly what was passed to poseQ) · dt = seconds since last frame
     idle    relaxed slow tail sway · breathing · ear twitches · alert>0: head up, ears forward, tail stiff + high, breath quicker
     walk    tail swings with the gait · ears flick
     run     tail streams out level behind · ears pinned · panting (jaw)
     attack  'bite' synced to poseQ's pounce (k = min(1, t·2.2) peaks at t≈.45): jaw opens + head rears (t 0→.35),
             SNAP shut + head lunges forward (t .38→.5), recover. Monsters loop attack at 620 ms, pets play it once per hit (450 ms).
     hurt    tail tucked between the legs · head shake · a yelp (jaw) · ears flat (poseQ)
     howl    one-shot, WOLF_PER.howl = 2500 ms (t 0…1): sit back → inhale → head up, jaw open, ears back, quiver → back to standing (mini-boss intro)
     prowl   a low crouched stalk walk (loop WOLF_PER.prowl = 1300 ms): body low, head level and low, paws placed by IK on the ground, tail low
   howl / prowl build their whole pose themselves (they call poseQ inside), so whatever poseQ ran before is overwritten — calling wolfBase() first is just tidy.
   state.time (seconds, optional) = a fixed clock for the secondary motion (breath, ear twitches) → frozen frames for screenshots; otherwise dt is accumulated. */
import * as THREE from '../../../lib/three.module.min.js';
import { poseQ, faceQ } from '../../../src/krigq.js';

export const WOLF_PER = { idle: 2600, walk: 900, run: 480, attack: 620, hurt: 400, prowl: 1300, howl: 2500 };
export const WOLF_TH = { idle: 'ยืน', walk: 'เดิน', run: 'วิ่ง', attack: 'งับ', hurt: 'โดนตี', howl: 'หอน', prowl: 'ย่องล่า' };
export const wolfBase = c => c === 'howl' ? 'sit' : c === 'prowl' ? 'walk' : c;
/* the phase for a clip: loops use now % per · the howl runs once from t0 (then holds at 1) */
export const wolfPhase = (c, now, t0 = 0) => c === 'howl' ? Math.min(1, (now - t0) / WOLF_PER.howl) : (now % (WOLF_PER[c] || 1600)) / (WOLF_PER[c] || 1600);

const S = Math.sin, C = Math.cos, PI = Math.PI, cl = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), sm = x => { x = cl(x); return x * x * (3 - 2 * x) }, lerp = (a, b, k) => a + (b - a) * k;
const ramp = (t, a, b) => sm((t - a) / (b - a));   /* 0 before a → 1 after b (smooth) */
/* a quick double ear flick every ~period s (deterministic from the clock → freeze frames repeat) */
const flick = (clk, per, off) => { const u = ((clk / per + off) % 1 + 1) % 1, d = .07; return u < d ? S(u / d * PI * 2) * (1 - u / d) : 0 };
const SIDES = ['L', 'R'], LEGS = ['fL', 'fR', 'hL', 'hR'];

/* one-time numbers from the rig: bone lengths + where each paw joint sits in rest (root space) */
function info(R) { if (R._wolf) return R._wolf; const j = R.j, I = { leg: {} };
  for (const n of LEGS) { const top = j[n + 'Top'], l1 = j[n + 'Mid'].position.length(), l2 = j[n + 'Paw'].position.length(); let y = top.position.y - l1 - l2, z = top.position.z;
    for (let p = top.parent; p && p !== j.root; p = p.parent) { y += p.position.y; z += p.position.z } I.leg[n] = { l1, l2, y0: y, z0: z } }
  return R._wolf = I }

/* two-bone leg IK: put leg n's paw joint at (z, y) in the space above root (ground = rest height), knee bending forward (bend=+1) or back (-1) · the paw stays flat to the ground */
const _v = new THREE.Vector3(), _q = new THREE.Quaternion(), _q2 = new THREE.Quaternion(), _e = new THREE.Euler();
function plant(R, n, z, y, bend) { const j = R.j, L = info(R).leg[n], top = j[n + 'Top'], par = top.parent;
  _v.set(0, y, z); j.root.parent.localToWorld(_v); par.worldToLocal(_v); _v.sub(top.position);
  const dz = _v.z, dy = _v.y, d = cl(Math.hypot(dz, dy), Math.abs(L.l1 - L.l2) + 1e-3, L.l1 + L.l2 - 1e-3), phi = Math.atan2(-dz, -dy);
  const al = Math.acos(cl((L.l1 * L.l1 + d * d - L.l2 * L.l2) / (2 * L.l1 * d), -1, 1)), be = PI - Math.acos(cl((L.l1 * L.l1 + L.l2 * L.l2 - d * d) / (2 * L.l1 * L.l2), -1, 1));
  const b = bend > 0 ? be : -be, a = bend > 0 ? phi - al : phi + al; top.rotation.x = a; j[n + 'Mid'].rotation.x = b; top.rotation.y = top.rotation.z = 0;
  par.getWorldQuaternion(_q); j.root.getWorldQuaternion(_q2); _q.premultiply(_q2.invert()); _e.setFromQuaternion(_q, 'XYZ'); j[n + 'Paw'].rotation.x = -(_e.x + a + b) }
const planted = (R, bendF, bendH, off = {}) => { R.j.root.parent.updateWorldMatrix(true, true); const I = info(R);
  for (const n of LEGS) { const L = I.leg[n], o = off[n] || [0, 0]; plant(R, n, L.z0 + o[0], L.y0 + o[1], n[0] === 'f' ? bendF : bendH); R.j[n + 'Top'].updateMatrixWorld(true) } };


/* the tail: base lift (tail1.x) · segment curve (tail2-4.x) · a side wag on rotation.y that whips down the chain (each joint lags) */
function tail(R, lift, curve, amp, ph, lag = .7, grow = .25) { const j = R.j; j.tail1.rotation.x = lift; j.tail1.rotation.y = S(ph) * amp * .5;
  for (let i = 2; i <= 4; i++) { const t = j['tail' + i]; t.rotation.x = curve; t.rotation.y = S(ph - lag * (i - 1)) * amp * (1 + grow * (i - 2)); t.rotation.z = 0 } }

export function wolfMotion(R, state = {}, t = 0, dt = 0) { const j = R.j, clip = state.clip || 'idle', al = cl(state.alert || 0), I = info(R);
  const clk = state.time != null ? state.time : (R._wclk = (R._wclk || 0) + (dt || 0));
  /* poseQ leaves these alone (rest() only resets rotations + root.y): reset them so nothing leaks between clips */
  j.root.position.z = clip === 'hurt' ? j.root.position.z : 0; j.chest.scale.setScalar(1); for (const n of ['neck', 'fLTop', 'fRTop']) j[n].scale.setScalar(1);
  let breath = .016, bPer = 3.2, earsUp = 0, jawOpen = 0;

  if (clip === 'idle') { /* relaxed sway · alert: stand tall, look, tail stiff + high */
    const sway = lerp(.32, .05, al); tail(R, lerp(-.62, .35, al), lerp(-.08, .02, al), sway, clk * 2 * PI / lerp(2.6, .9, al), lerp(.8, .3, al));
    j.neck.rotation.x -= .22 * al; j.head.rotation.x += .1 * al + S(clk * .7) * .03 * (1 - al); j.head.rotation.y = S(clk * .45) * .25 * (1 - al) + S(clk * 1.7) * .12 * al;   /* a slow look round · quick scans when alert */
    earsUp = al; breath = lerp(.016, .01, al); bPer = lerp(3.2, 1.4, al) }
  else if (clip === 'walk') { const w = t * 2 * PI; tail(R, -.5 + .5 * al, -.06, .22, w, .6); j.head.rotation.y = S(w) * .05; earsUp = al * .6; breath = .014; bPer = 1.8 }
  else if (clip === 'run') { const w = t * 2 * PI; /* streaming out level behind, a little flutter */
    tail(R, -.08 + S(w) * .08, .05, .08, w * 2, .9, .5); for (let i = 2; i <= 4; i++) j['tail' + i].rotation.x += S(w - i) * .06;
    for (const s of SIDES) j['ear' + s].rotation.x = -.85; breath = .028; bPer = .48; jawOpen = .16 + S(w * 2) * .05 }   /* panting */
  else if (clip === 'attack') { /* the bite · rides on poseQ's pounce (k = min(1, t·2.2)) */
    const open = ramp(t, 0, .32) * (1 - ramp(t, .37, .45)), lunge = ramp(t, .36, .48) * (1 - ramp(t, .62, .95)), rear = ramp(t, .02, .3) * (1 - ramp(t, .34, .44));
    jawOpen = .62 * open + .08 * (1 - ramp(t, .5, .7)) * ramp(t, .45, .5);   /* wide, SNAP, a little bounce */
    j.neck.rotation.x += -.32 * rear + .5 * lunge; j.head.rotation.x += -.28 * open + .18 * lunge; j.root.position.z = .1 * lunge - .03 * rear;
    tail(R, .18 + .1 * rear, .02, .06, t * 20, .4); for (const s of SIDES) j['ear' + s].rotation.x = lerp(.15, -.75, ramp(t, .25, .45));   /* ears forward on the wind-up, pinned on the snap */
    breath = .02; bPer = .6 }
  else if (clip === 'hurt') { const k = Math.sin(Math.min(1, t * 2) * PI), kk = ramp(t, 0, .15);
    tail(R, lerp(-.5, -1.35, kk), lerp(-.12, -.42, kk), .04, t * 30, .3);   /* tucked under, between the hind legs */
    j.head.rotation.y = S(t * PI * 6) * .22 * k; jawOpen = .3 * k; breath = .03; bPer = .5 }
  else if (clip === 'howl') { /* sit back on the haunches (paws stay planted by IK) → inhale → head up, jaw open, ears back → stand up again */
    poseQ(R, 'idle', 0); faceQ(R, 'open');
    const sit = ramp(t, 0, .16) * (1 - ramp(t, .88, 1)), up = ramp(t, .2, .34) * (1 - ramp(t, .82, .92)), inhale = ramp(t, .12, .24) * (1 - ramp(t, .26, .34));
    j.root.position.y = -.42 * sit; j.hips.rotation.x = -.66 * sit - .05 * inhale; j.chest.rotation.x = .06 * sit - .08 * up;   /* the rear drops, the chest lifts */
    j.neck.rotation.x = lerp(.42 * sit, .12, up) - .08 * inhale; j.head.rotation.x = lerp(.12 * sit, -.72, up) + S(clk * 34) * .02 * up;   /* the nose goes ~70° up */
    jawOpen = .55 * up + S(clk * 9) * .05 * up; for (const s of SIDES) j['ear' + s].rotation.x = -.85 * up - .15 * inhale;
    if (up > .5) faceQ(R, 'happy');   /* eyes shut while it howls */
    tail(R, lerp(-.5, .38, sit), -.04, .05, clk * 2, .5); j.tail1.rotation.y = .55 * sit; j.tail2.rotation.y += .3 * sit; j.tail3.rotation.y += .3 * sit;   /* the tail lies round on the ground */
    breath = .016 + .03 * inhale; bPer = 1.2;
    planted(R, -1, 1, { fL: [-.08 * sit, 0], fR: [-.08 * sit, 0], hL: [.15 * sit, 0], hR: [.15 * sit, 0] }) }
  else if (clip === 'prowl') { /* low stalk: lateral sequence (hL fL hR fR), long stance, high careful paw lift */
    poseQ(R, 'idle', 0); faceQ(R, 'open'); const w = t * 2 * PI, ph = { hL: 0, fL: .25, hR: .5, fR: .75 }, off = {}, SL = .17;
    j.root.position.y = -.14 + S(w * 2) * .006; j.spine.rotation.x = .07; j.spine.rotation.z = S(w) * .03; j.chest.rotation.y = S(w) * .04;
    j.neck.rotation.x = .78; j.head.rotation.x = -.72 + S(w * 2) * .015; j.head.rotation.y = S(w) * -.04;   /* the head low and level, eyes locked ahead */
    for (const n of LEGS) { const u = ((t - ph[n]) % 1 + 1) % 1, st = .72; let dz, dy;
      if (u < st) { dz = lerp(SL / 2, -SL / 2, u / st); dy = 0 } else { const v = (u - st) / (1 - st); dz = lerp(-SL / 2, SL / 2, sm(v)); dy = S(v * PI) * (n[0] === 'f' ? .1 : .07) }
      off[n] = [dz + (n[0] === 'f' ? .03 : -.02), dy] }
    planted(R, -1, 1, off);
    tail(R, -.78, .05, .04, w, .5); j.tail4.rotation.y += flick(clk, 1.9, .3) * .5;   /* low and straight · only the tip twitches */
    earsUp = .7; breath = .008; bPer = 2.2 }

  /* ears: alert = pricked forward · twitches (each ear on its own clock) */
  for (const s of SIDES) { const e = j['ear' + s], sg = s === 'L' ? 1 : -1, f = flick(clk, s === 'L' ? 3.7 : 4.9, s === 'L' ? .1 : .55);
    if (earsUp) { e.rotation.x += .22 * earsUp; e.rotation.z -= sg * .08 * earsUp }
    e.rotation.y += f * .55 * sg; e.rotation.x -= Math.abs(f) * .25 }
  /* the jaw (+x opens) */
  j.jaw.rotation.x = Math.max(j.jaw.rotation.x, jawOpen);
  /* breathing: the chest swells (children counter-scaled so the head and front legs keep their size) */
  const b = 1 + S(clk * 2 * PI / bPer) * breath; j.chest.scale.set(b, b, 1 + (b - 1) * .4); for (const n of ['neck', 'fLTop', 'fRTop']) j[n].scale.set(1 / b, 1 / b, 1 / (1 + (b - 1) * .4)) }
