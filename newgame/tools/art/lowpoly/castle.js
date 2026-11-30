/* Low-poly FACETED STONE castle · art test only (NOT in the game · nothing in newgame/src changes)
   A hand-built replacement for the harbour castle (src/harbour.js "the castle on the hill behind"):
     every wall is laid in courses of individual stones · each stone = a chamfered, slightly jittered block (front + 4 bevelled sides, 10 tris)
     with one flat colour (5 close sandstone tones) standing proud of a dark recessed mortar backing, so the joints read as dark lines
     round towers = rings of wedge stones · a corbel course · crenellated parapet · faceted blue cone roof + pennant
     gatehouse = arch of voussoirs (lighter keystone) · quoined jambs · plank door + half-raised portcullis · banners · arrow slits · a rough plinth
   buildCastle({ seed, lift }) → THREE.Group (origin = castle centre at its base · the gate faces +z · ~1 unit = 1 m)
     userData: { tris, calls, mats } · 3 meshes: stone (vertex colours, flat) · cloth (banners / pennants, double sided) · glass-free
   Footprint matches the old castle: 23 × 26 m (towers incl.) · keep roof ~24 m · tallest turret tip ~31 m */
import * as THREE from '../../../lib/three.module.min.js';
const V = THREE.Vector3;

export const PAL = {
  stone: ['#cfc4ae', '#c1b59e', '#b3a790', '#d9cfba', '#a69a84'],   /* 5 close warm sandstone / grey tones */
  plinth: ['#a2957f', '#968a75', '#ab9f8a', '#8d826f'],
  quoin: ['#e0d4bb', '#d8cab0'],                                     /* voussoirs / jambs / keystone: a touch lighter */
  mortar: '#4a4139', inner: '#a29581', cope: '#bfb29b', reveal: '#6a5f53', slit: '#1d1916', pave: '#b2a48b',
  roof: ['#3a62b0', '#3459a2', '#4069b8', '#36609f'], roofUnder: '#223a6a',
  wood: ['#7c4f2c', '#6b4424', '#855834'], iron: '#34302c', blue: '#2f56a8', blueD: '#26488e', gold: '#e2b84e', pole: '#5a3a22',
};

export function buildCastle(opt = {}) {
  let sd = opt.seed || 7; const R = () => (sd = sd * 16807 % 2147483647) / 2147483647, rr = (a, b) => a + (b - a) * R(), pick = L => L[Math.floor(R() * L.length) % L.length];
  const CC = new Map(), col = h => { if (!CC.has(h)) CC.set(h, new THREE.Color(h)); return CC.get(h) };
  const tone = (L, v = .05) => { const k = col(pick(L)).clone(); return k.multiplyScalar(1 + (R() - .5) * 2 * v) };
  const BUF = { main: { p: [], c: [] }, cloth: { p: [], c: [] } };
  /* ---------- triangles ---------- */
  const tri = (a, b, c, k, o, L = BUF.main) => {
    if (o) { const n = b.clone().sub(a).cross(c.clone().sub(a)), m = a.clone().add(b).add(c).multiplyScalar(1 / 3); if (n.dot(m.sub(o)) < 0) [b, c] = [c, b] }
    for (const v of [a, b, c]) { L.p.push(v.x, v.y, v.z); L.c.push(k.r, k.g, k.b) } };
  const quad = (a, b, c, d, k, o, L) => { tri(a, b, c, k, o, L); tri(a, c, d, k, o, L) };
  /* a block from 4 front + 4 back corners (bl, br, tr, tl) · front, 4 sides, optional back */
  const block = (F, B, k, back = false) => { const o = new V(); for (const v of [...F, ...B]) o.add(v); o.multiplyScalar(1 / 8);
    quad(F[0], F[1], F[2], F[3], k, o); for (let i = 0; i < 4; i++) { const j = (i + 1) % 4; quad(F[i], F[j], B[j], B[i], k, o) } if (back) quad(B[0], B[1], B[2], B[3], k, o) };
  /* a three.js geometry poured in, coloured per face by its normal (up = coping, out = mortar, else = inner) */
  const pour = (g, fn) => { g = g.index ? g.toNonIndexed() : g; const P = g.attributes.position, a = new V(), b = new V(), c = new V(), n = new V();
    for (let i = 0; i < P.count; i += 3) { a.fromBufferAttribute(P, i); b.fromBufferAttribute(P, i + 1); c.fromBufferAttribute(P, i + 2); n.copy(b).sub(a).cross(c.clone().sub(a)).normalize();
      const k = fn(n, a.clone().add(b).add(c).multiplyScalar(1 / 3)); if (!k) continue; tri(a.clone(), b.clone(), c.clone(), k) } };
  const back = (g, outDir) => pour(g, (n, m) => n.y > .7 ? col(PAL.cope) : n.y < -.7 ? null : (outDir ? (outDir(n, m) ? col(PAL.mortar) : col(PAL.inner)) : col(PAL.mortar)));
  const boxG = (x0, y0, z0, x1, y1, z1) => new THREE.BoxGeometry(x1 - x0, y1 - y0, z1 - z0).translate((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2);
  const cylG = (x, z, r, y0, y1, n) => new THREE.CylinderGeometry(r, r, y1 - y0, n).translate(x, (y0 + y1) / 2, z);

  /* ---------- courses: slots along u for each course, holes cut out (holes give [halfwidth at bottom, at top]) ---------- */
  const courses = (u0, u1, y0, y1, o) => { const out = []; let y = y0, i = 0;
    while (y < y1 - .05) { let yb = Math.min(y1, y + o.h * (i % 3 === 1 ? .78 : i % 4 === 2 ? 1.12 : 1)); if (y1 - yb < o.h * .45) yb = y1;
      const L = o.len, ring = o.ring; let s = ring ? u0 + R() * L[1] : u0 - R() * L[1]; const cuts = [];
      if (ring) { const n = Math.max(3, Math.round((u1 - u0) / ((L[0] + L[1]) / 2))), w = []; for (let k = 0; k < n; k++) w.push(rr(.8, 1.2)); const t = w.reduce((a, b) => a + b, 0); let a = s; for (const x of w) { cuts.push([a, a + x / t * (u1 - u0)]); a += x / t * (u1 - u0) } }
      else { while (s < u1) { let e = s + rr(L[0], L[1]); if (u1 - e < L[0] * .5) e = u1; cuts.push([Math.max(u0, s), Math.min(u1, e)]); s = e } }
      for (const [a, b] of cuts) { if (b - a < .12) continue; let P = [{ a0: a, a1: a, b0: b, b1: b }];
        for (const H of o.holes || []) { const [w0, w1] = H.at(y, yb); if (!(w0 > 0 || w1 > 0)) continue; const N = [];
          for (const p of P) { const L2 = { a0: p.a0, a1: p.a1, b0: Math.min(p.b0, H.c - w0), b1: Math.min(p.b1, H.c - w1) }, R2 = { a0: Math.max(p.a0, H.c + w0), a1: Math.max(p.a1, H.c + w1), b0: p.b0, b1: p.b1 };
            for (const q of [L2, R2]) if (q.b0 - q.a0 > .14 && q.b1 - q.a1 > -.01 && Math.max(q.b0 - q.a0, q.b1 - q.a1) > .2) N.push(q) } P = N }
        for (const p of P) out.push(Object.assign(p, { ya: y, yb, i })) }
      y = yb; i++ }
    return out };
  /* emit stones for slots through a mapper · m.at(u, y, w, slot) → V (w = offset out of the backing face) */
  let NST = 0; const G = .075;   /* the joint */
  const lay = (m, slots, o = {}) => { let n = 0; for (const s of slots) {
      if (o.skip && o.skip(s)) continue; const g = o.gap ?? G, ya = s.ya + g / 2, yb = s.yb - g / 2, a0 = s.a0 + g / 2, a1 = s.a1 + g / 2, b0 = s.b0 - g / 2, b1 = s.b1 - g / 2;
      const bev = o.bev ?? rr(.05, .1), pr = (o.prot ?? .09) + rr(-.02, .04), j = () => rr(-.025, .025), k = o.col ? o.col(s) : tone(o.pal || PAL.stone); if (!o.pal) { const w = R(); k.multiplyScalar((w < .06 ? .84 : w > .96 ? 1.08 : 1) * (.9 + .1 * Math.min(1, Math.max(0, s.ya) / 4))) }   /* a few weathered stones · a little grime near the foot */
      const pB = o.protB ?? pr, pT = o.protT ?? pr, ctrU = (a0 + a1 + b0 + b1) / 4, ctrY = (ya + yb) / 2, inU = (u, c) => u + Math.sign(c - u) * Math.min(bev, Math.abs(c - u) * .45), inY = y => y + Math.sign(ctrY - y) * Math.min(bev, (yb - ya) * .3);
      const F = [[a0, ya, pB], [b0, ya, pB], [b1, yb, pT], [a1, yb, pT]].map(([u, y, w]) => m.at(inU(u, ctrU) + j(), inY(y) + j(), w + j(), s, 1));
      const bw = o.back ?? -.06, B = [[a0, ya], [b0, ya], [b1, yb], [a1, yb]].map(([u, y]) => m.at(u, y, bw, s, 0));
      block(F, B, k, o.back != null); n++; NST++ } return n };
  /* mappers: a flat face (O, U along, N out) · a round face (centre, radius) — the round one makes flat chord fronts */
  const flat = (O, U, N) => ({ at: (u, y, w) => O.clone().addScaledVector(U, u).addScaledVector(N, w).add(new V(0, y, 0)) });
  const round = (cx, cz, r) => ({ at: (u, y, w, s, front) => { const a = u / r, rad = front ? (r + w) / Math.cos(Math.min(.6, (s.b0 - s.a0) / (2 * r))) : r + w; return new V(cx + Math.cos(a) * rad, y, cz + Math.sin(a) * rad) } });
  const rect = (c, w, y0, y1) => ({ c, at: (ya, yb) => (yb > y0 && ya < y1 ? [w, w] : [0, 0]) });

  /* ---------- pieces ---------- */
  const W = { h: 7, t: .8 }, TW = { r: 2.5, x: 9, z: 10.5, top: 15.2 }, KP = { x: 4.5, z: 5.5, top: 17.4 };
  const PL = 1.0;   /* plinth top */
  const merlonsFlat = (m, u0, u1, y, o = {}) => { const sl = []; for (let u = u0 + .15; u < u1 - .6; u += 1.35) sl.push({ a0: u, a1: u, b0: u + .8, b1: u + .8, ya: y, yb: y + (o.h || .95) }); lay(m, sl, { back: -(o.d || .62), gap: .02, bev: .06 }) };
  /* a straight curtain / face with stones · O = left end on the backing face, U along, N out */
  const face = (O, U, N, u0, u1, y0, y1, o = {}) => lay(flat(O, U, N), courses(u0, u1, y0, y1, Object.assign({ h: .7, len: [1.0, 1.9] }, o)), o);
  /* round tower · stones from y0 to top · corbel · parapet + merlons · cone roof + pennant */
  const tower = (cx, cz, r, y0, top, o = {}) => {
    const m = round(cx, cz, r), C = 2 * Math.PI * r, n = Math.max(7, Math.round(C / 1.75)), hole = [];
    for (const [a, y] of o.slits || []) { const u = a * r; hole.push(rect(u, .13, y, y + 1.15), rect(u + C, .13, y, y + 1.15)); slit(m, u, y, 1.15) }
    back(cylG(cx, cz, r, -3, top, n * 2));
    lay(m, courses(0, C, Math.max(y0, PL), top, { h: o.h || .9, len: [C / n * .85, C / n * 1.15], ring: 1, holes: hole }), { skip: o.skip });
    /* plinth ring (bigger, darker, flared) */
    if (y0 <= PL) { const rp = r + .45, mp = round(cx, cz, rp); back(cylG(cx, cz, rp, -3, PL, n * 2)); lay(mp, courses(0, 2 * Math.PI * rp, -2.2, PL, { h: 1.6, len: [1.6, 2.2], ring: 1 }), { pal: PAL.plinth, prot: .12, skip: o.skip }) }
    /* corbel: one course stepping out · then the parapet */
    const rp = r + .38, mc = round(cx, cz, r); lay(mc, courses(0, C, top, top + .55, { h: .55, len: [C / n * .5, C / n * .6], ring: 1 }), { protB: .06, protT: .44, bev: .04 });
    const mpp = round(cx, cz, rp), Cp = 2 * Math.PI * rp; back(cylG(cx, cz, rp, top + .55, top + 1.25, n * 2));
    lay(mpp, courses(0, Cp, top + .55, top + 1.25, { h: .7, len: [1.2, 1.6], ring: 1 }));
    const nm = Math.max(6, Math.round(Cp / 1.6)), sl = []; for (let k = 0; k < nm; k++) { const u = k / nm * Cp; sl.push({ a0: u, a1: u, b0: u + Cp / nm * .6, b1: u + Cp / nm * .6, ya: top + 1.25, yb: top + 2.3 }) }
    lay(mpp, sl, { back: -.55, gap: .02, bev: .05 });
    cone(cx, top + 1.0, cz, r + .05, o.roofH || 5.6, n + 1, o.flag ?? 1) };
  /* a dark arrow slit on a face (in the backing plane, slightly proud of it) */
  function slit(m, u, y, h, w = .2) { const k = col(PAL.slit), s = { a0: u - w / 2, b0: u + w / 2 }, P = [[u - w / 2, y], [u + w / 2, y], [u + w / 2, y + h], [u - w / 2, y + h]].map(([a, b]) => m.at(a, b, .015, s, 1)), o = m.at(u, y + h / 2, -1, s, 0); quad(P[0], P[1], P[2], P[3], k, o);
    const cr = [[u - w * 1.4, y + h * .6], [u + w * 1.4, y + h * .6], [u + w * 1.4, y + h * .6 + w * .9], [u - w * 1.4, y + h * .6 + w * .9]].map(([a, b]) => m.at(a, b, .016, s, 1)); quad(cr[0], cr[1], cr[2], cr[3], k, o) }
  /* faceted cone roof: eave ring → a mid ring turned half a step (triangle facets) → tip · a pennant on top */
  function cone(cx, y0, cz, r, h, n, flag) { const st = 2 * Math.PI / n, E = [], M = [], tip = new V(cx + rr(-.05, .05), y0 + h, cz), o = new V(cx, y0 + h * .3, cz);
    for (let k = 0; k < n; k++) { const a = k * st, b = a + st / 2, rm = r * .56 * rr(.95, 1.05); E.push(new V(cx + Math.cos(a) * r * 1.16, y0 - .12, cz + Math.sin(a) * r * 1.16)); M.push(new V(cx + Math.cos(b) * rm, y0 + h * .42 + rr(-.1, .1), cz + Math.sin(b) * rm)) }
    for (let k = 0; k < n; k++) { const k1 = (k + 1) % n; tri(E[k], E[k1], M[k], tone(PAL.roof, .03), o); tri(E[k1], M[k1], M[k], tone(PAL.roof, .03), o); tri(M[k], M[k1], tip, tone(PAL.roof, .03), o);
      tri(E[k], E[k1], new V(cx, y0 + .1, cz), col(PAL.roofUnder), new V(cx, y0 + 5, cz)) }
    if (flag) pennant(tip.x, tip.y - .1, tip.z, flag === 2 ? 1.3 : 1) }
  function pennant(x, y, z, s = 1) { const pole = col(PAL.pole); const ph = 1.9 * s, w = .05;
    block([new V(x - w, y, z + w), new V(x + w, y, z + w), new V(x + w, y + ph, z + w), new V(x - w, y + ph, z + w)], [new V(x - w, y, z - w), new V(x + w, y, z - w), new V(x + w, y + ph, z - w), new V(x - w, y + ph, z - w)], pole);
    const L = BUF.cloth, A = new V(x, y + ph - .05, z), B2 = new V(x, y + ph - .62 * s, z), Mt = new V(x - .7 * s, y + ph - .15 * s, z + .16 * s), Mb = new V(x - .7 * s, y + ph - .55 * s, z + .16 * s), T = new V(x - 1.45 * s, y + ph - .36 * s, z - .05);
    tri(A, B2, Mb, col(PAL.blue), null, L); tri(A, Mb, Mt, col(PAL.blue), null, L); tri(Mt, Mb, T, col(PAL.gold), null, L) }
  /* a hanging banner on a face: blue cloth · swallowtail · gold trim + anchor */
  function banner(m, u, y, s = 1) { const L = BUF.cloth, sl = { a0: u, b0: u }, P = (a, b, w = .22) => m.at(u + a * s, y + b * s, w, sl, 1), bl = col(PAL.blue), gd = col(PAL.gold), hw = .5;
    const TL = P(-hw, 0), TR = P(hw, 0), Rb = P(hw, -2.7), Nn = P(0, -2.28), Lb = P(-hw, -2.7); tri(TL, TR, Rb, bl, null, L); tri(TL, Rb, Nn, bl, null, L); tri(TL, Nn, Lb, bl, null, L);
    const g = (pts) => { const q = pts.map(([a, b]) => P(a, b, .235)); for (let i = 1; i < q.length - 1; i++) tri(q[0], q[i], q[i + 1], gd, null, L) };
    g([[-hw, -.02], [hw, -.02], [hw, -.16], [-hw, -.16]]); g([[-.05, -.55], [.05, -.55], [.05, -1.72], [-.05, -1.72]]); g([[-.26, -.74], [.26, -.74], [.26, -.83], [-.26, -.83]]); g([[0, -.36], [.1, -.47], [0, -.58], [-.1, -.47]]);
    const arc = [[-.34, -1.42], [-.22, -1.68], [0, -1.8], [.22, -1.68], [.34, -1.42]]; for (let i = 0; i < 4; i++) { const [a, b] = arc[i], [c, d] = arc[i + 1]; g([[a, b], [c, d], [c, d + .1], [a, b + .1]]) }
    const rod = [P(-hw - .1, .05, .26), P(hw + .1, .05, .26), P(hw + .1, .13, .26), P(-hw - .1, .13, .26)]; quad(rod[0], rod[1], rod[2], rod[3], gd, m.at(u, y, -1, sl, 0)) }

  /* ===== the build · local frame: gate on +z, x across ===== */
  const X = new V(1, 0, 0), Z = new V(0, 0, 1), nX = new V(-1, 0, 0), nZ = new V(0, 0, -1);
  const wj = Math.sqrt(TW.r * TW.r - W.t * W.t);   /* where a wall face meets a tower */
  /* -- curtain walls (outer faces laid · inner faces plain dressed stone) -- */
  const GH = { w: 3.6, f: 12.4, b: 9.6, h: 10.2 };   /* gatehouse half-width · front · back · height */
  const outOf = (cx, cz) => (n, m) => n.x * (m.x - cx) + n.z * (m.z - cz) > 0 && Math.abs(n.x * 0 + n.y) < .5;
  for (const s of [-1, 1]) {
    /* side walls (x = ±9) */
    const xo = s * (TW.x + W.t); back(boxG(s * TW.x - W.t, -3, -TW.z, s * TW.x + W.t, W.h, TW.z), (n) => n.x * s > .7);
    const O = new V(xo, 0, s > 0 ? TW.z : -TW.z), U = s > 0 ? nZ : Z, N = s > 0 ? X : nX; face(O, U, N, wj, 2 * TW.z - wj, PL, W.h, { holes: [rect(TW.z, .13, 3.2, 4.4)] }); slit(flat(O, U, N), TW.z, 3.2, 1.2);
    merlonsFlat(flat(O, U, N), wj, 2 * TW.z - wj, W.h);
    /* plinth along the side */
    const Op = new V(xo + s * .45, 0, O.z); back(boxG(Math.min(xo, xo + s * .45), -3, -TW.z, Math.max(xo, xo + s * .45), PL, TW.z), n => n.x * s > .7); face(Op, U, N, wj, 2 * TW.z - wj, -2.2, PL, { h: 1.6, len: [1.6, 2.4], pal: PAL.plinth, prot: .12 });
  }
  /* back wall (z = -10.5) */
  { back(boxG(-TW.x, -3, -TW.z - W.t, TW.x, W.h, -TW.z + W.t), n => n.z < -.7); const O = new V(TW.x, 0, -TW.z - W.t), m = flat(O, nX, nZ); face(O, nX, nZ, wj, 2 * TW.x - wj, PL, W.h, { holes: [rect(TW.x, .13, 3.2, 4.4)] }); slit(m, TW.x, 3.2, 1.2); merlonsFlat(m, wj, 2 * TW.x - wj, W.h);
    const Op = new V(TW.x, 0, -TW.z - W.t - .45); back(boxG(-TW.x, -3, -TW.z - W.t - .45, TW.x, PL, -TW.z - W.t), n => n.z < -.7); face(Op, nX, nZ, wj, 2 * TW.x - wj, -2.2, PL, { h: 1.6, len: [1.6, 2.4], pal: PAL.plinth, prot: .12 }) }
  /* front wall (z = +10.5) either side of the gatehouse */
  { back(boxG(-TW.x, -3, TW.z - W.t, TW.x, W.h, TW.z + W.t), n => n.z > .7); const O = new V(-TW.x, 0, TW.z + W.t), m = flat(O, X, Z);
    face(O, X, Z, wj, 2 * TW.x - wj, PL, W.h, { holes: [rect(TW.x, GH.w, -9, 99)] });
    merlonsFlat(m, wj, TW.x - GH.w, W.h); merlonsFlat(m, TW.x + GH.w, 2 * TW.x - wj, W.h);
    const Op = new V(-TW.x, 0, TW.z + W.t + .45); back(boxG(-TW.x, -3, TW.z + W.t, TW.x, PL, TW.z + W.t + .45), n => n.z > .7); face(Op, X, Z, wj, 2 * TW.x - wj, -2.2, PL, { h: 1.6, len: [1.6, 2.4], pal: PAL.plinth, prot: .12, holes: [rect(TW.x, GH.w, -9, 99)] }) }
  /* -- the four corner towers -- */
  for (const [sx, sz] of [[-1, 1], [1, 1], [-1, -1], [1, -1]]) { const cx = sx * TW.x, cz = sz * TW.z, out = Math.atan2(sz, sx);
    tower(cx, cz, TW.r, -3, TW.top, { slits: [[out, 4.6], [out + .9 * sx * sz, 9.6], [out - .9 * sx * sz, 9.6]], roofH: 6.2, flag: 1 }) }
  /* -- gatehouse: arch of voussoirs, quoined jambs, door + portcullis -- */
  const AR = { r: 1.55, sp: 2.7, ro: 2.45 };   /* inner radius · springing height · voussoir outer radius */
  { const sh = new THREE.Shape(); sh.moveTo(-GH.w, -3); sh.lineTo(-AR.r, -3); sh.lineTo(-AR.r, AR.sp); sh.absarc(0, AR.sp, AR.r, Math.PI, 0, true); sh.lineTo(AR.r, -3); sh.lineTo(GH.w, -3); sh.lineTo(GH.w, GH.h); sh.lineTo(-GH.w, GH.h); sh.closePath();
    const eg = new THREE.ExtrudeGeometry(sh, { depth: GH.f - GH.b, bevelEnabled: false, curveSegments: 9 }); eg.translate(0, 0, GH.b);
    pour(eg, (n, mm) => n.y > .7 ? col(mm.y > GH.h - .1 ? PAL.cope : PAL.reveal) : n.z > .7 ? col(PAL.mortar) : (Math.abs(mm.x) < AR.r + .05 && n.z < .5) ? col(PAL.reveal) : n.z < -.7 ? col(PAL.inner) : col(PAL.mortar));
    const O = new V(-GH.w, 0, GH.f), m = flat(O, X, Z), cx = GH.w;
    const archHole = { c: cx, at: (ya, yb) => { const f = y => y <= AR.sp ? AR.ro - .05 : Math.sqrt(Math.max(0, (AR.ro + .05) ** 2 - (y - AR.sp) ** 2)); return [f(ya), f(yb)] } };
    face(O, X, Z, 0, 2 * GH.w, PL, GH.h, { holes: [archHole] });
    /* the plinth either side of the gate */
    for (const s of [-1, 1]) back(boxG(s < 0 ? -GH.w : AR.ro + .05, -3, GH.f, s < 0 ? -AR.ro - .05 : GH.w, PL, GH.f + .45), n => n.z > .7);   /* not across the gate */
    face(new V(-GH.w, 0, GH.f + .45), X, Z, 0, 2 * GH.w, -2.2, PL, { h: 1.6, len: [1.2, 1.8], pal: PAL.plinth, prot: .12, holes: [rect(cx, AR.ro + .05, -9, 99)] });
    /* sides of the gatehouse (above the curtain they show their full depth) */
    for (const s of [-1, 1]) { const Os = new V(s * GH.w, 0, s > 0 ? GH.f : GH.b), Us = s > 0 ? nZ : Z, D = GH.f - GH.b, wf = TW.z + W.t, hw = (s > 0 ? D - (GH.f - wf) : wf - GH.b) + .02;
      face(Os, Us, s > 0 ? X : nX, 0, D, PL, GH.h, { holes: [{ c: s > 0 ? D : 0, at: ya => (ya < W.h - .05 ? [hw, hw] : [0, 0]) }] }) }
    /* gatehouse crenellations all round + a back face */
    merlonsFlat(m, 0, 2 * GH.w, GH.h, { h: 1.0 }); for (const s of [-1, 1]) merlonsFlat(flat(new V(s * GH.w, 0, s > 0 ? GH.f : GH.b), s > 0 ? nZ : Z, s > 0 ? X : nX), 0, GH.f - GH.b, GH.h, { h: 1.0 });
    /* jambs (quoins: long / short) */
    const qm = flat(new V(0, 0, GH.f), X, Z); for (const s of [-1, 1]) { let y = PL - 1.0; for (let i = 0; y < AR.sp - .05; i++) { const h = Math.min(AR.sp - y, i % 2 ? .66 : .9), w2 = i % 2 ? .62 : .9, a = s < 0 ? -AR.r - w2 : AR.r, b = s < 0 ? -AR.r : AR.r + w2;
      lay(qm, [{ a0: a, a1: a, b0: b, b1: b, ya: y, yb: y + h }], { pal: PAL.quoin, prot: .14 }); y += h } }
    /* voussoirs: 11 wedges · the keystone bigger + lighter */
    const nv = 11; for (let i = 0; i < nv; i++) { const t0 = Math.PI - i / nv * Math.PI, t1 = Math.PI - (i + 1) / nv * Math.PI, ks = i === (nv - 1) / 2, ro = ks ? AR.ro + .32 : AR.ro + (i % 2 ? .12 : 0), g = .035, pr = ks ? .26 : .15 + rr(0, .04), k = ks ? col('#e8dcc4') : tone(PAL.quoin, .04);
      const pt = (r, t, w) => new V(Math.cos(t) * r, AR.sp + Math.sin(t) * r, GH.f + w), ib = .05;
      const F = [pt(AR.r + ib, t0 - g, pr), pt(AR.r + ib, t1 + g, pr), pt(ro - ib, t1 + g * .7, pr), pt(ro - ib, t0 - g * .7, pr)], B = [pt(AR.r, t0 - g * .6, -.1), pt(AR.r, t1 + g * .6, -.1), pt(ro, t1 + g * .5, -.1), pt(ro, t0 - g * .5, -.1)];
      block(F, B, k);
      /* the soffit: the wedge runs back under the arch a little */
      const F2 = [pt(AR.r - .02, t0 - g, pr), pt(AR.r - .02, t1 + g, pr), pt(AR.r - .02, t1 + g, -.55), pt(AR.r - .02, t0 - g, -.55)]; quad(F2[0], F2[1], F2[2], F2[3], k.clone().multiplyScalar(.85), new V(0, AR.sp, GH.f)) }
    /* door: planks in the arch (set back) + iron straps */
    const dz = GH.b + 1.0, top = x => AR.sp + Math.sqrt(Math.max(0, AR.r * AR.r - x * x)) - .02, np = 6, oo = new V(0, 1.5, dz - 1);
    for (let i = 0; i < np; i++) { const x0 = -AR.r + i / np * 2 * AR.r + .02, x1 = -AR.r + (i + 1) / np * 2 * AR.r - .02; quad(new V(x0, -.6, dz), new V(x1, -.6, dz), new V(x1, top(x1), dz), new V(x0, top(x0), dz), tone(PAL.wood, .05), oo) }
    quad(new V(-AR.r, -.6, dz - .02), new V(AR.r, -.6, dz - .02), new V(AR.r, AR.sp + AR.r, dz - .02), new V(-AR.r, AR.sp + AR.r, dz - .02), col(PAL.slit), new V(0, 1, dz + 1));
    for (const y of [.5, 1.9]) quad(new V(-AR.r, y, dz + .03), new V(AR.r, y, dz + .03), new V(AR.r, y + .14, dz + .03), new V(-AR.r, y + .14, dz + .03), col(PAL.iron), oo);
    /* portcullis, half raised */
    const pz = GH.f - .45, ir = col(PAL.iron), bar = (x0, y0, x1, y1, z) => { const F = [new V(x0, y0, z + .05), new V(x1, y0, z + .05), new V(x1, y1, z + .05), new V(x0, y1, z + .05)], B = F.map(v => v.clone().setZ(z - .05)); block(F, B, ir) };
    for (let x = -AR.r + .25; x < AR.r - .1; x += .42) { bar(x - .045, 2.15, x + .045, AR.sp + AR.r, pz); const tipF = [new V(x - .045, 2.15, pz), new V(x + .045, 2.15, pz), new V(x, 1.9, pz)]; tri(tipF[0], tipF[2], tipF[1], ir) }
    for (const y of [2.45, 3.25]) bar(-AR.r, y, AR.r, y + .08, pz + .02);
    /* steps down to the road */
    for (let i = 0; i < 3; i++) { const z0 = GH.f + .45 + i * .5, y = -.28 * (i + 1) + .28; lay(flat(new V(-1.9, 0, z0), X, Z), [{ a0: 0, a1: 0, b0: 3.8, b1: 3.8, ya: -3, yb: y }], { pal: PAL.plinth, back: -.5, gap: .01, bev: .04 }) }
    quad(new V(-AR.r, .02, GH.b), new V(AR.r, .02, GH.b), new V(AR.r, .02, GH.f - .06), new V(-AR.r, .02, GH.f - .06), col(PAL.plinth[1]), new V(0, -3, GH.f));   /* the tunnel floor */
    /* banners either side of the arch */
    for (const s of [-1, 1]) banner(m, GH.w + s * 2.35, 8.6, 1.05);
  }
  /* -- the keep -- */
  { back(boxG(-KP.x, -3, -KP.z, KP.x, KP.top, KP.z)); const tr = 1.45, cut = tr;
    const sides = [[new V(-KP.x, 0, KP.z), X, Z, 2 * KP.x], [new V(KP.x, 0, KP.z), nZ, X, 2 * KP.z], [new V(KP.x, 0, -KP.z), nX, nZ, 2 * KP.x], [new V(-KP.x, 0, -KP.z), Z, nX, 2 * KP.z]];
    sides.forEach(([O, U, N, L], i) => { const m = flat(O, U, N), win = i === 0 ? [L / 2 - 1.6, L / 2 + 1.6] : [L / 2];
      face(O, U, N, cut, L - cut, W.h - .6, KP.top, { h: .8, holes: win.map(u => rect(u, .28, 11.3, 13.3)) });
      for (const u of win) { slit(m, u, 11.4, 1.8, .42); /* a little arched head of 3 stones */ for (let k = 0; k < 3; k++) { const a = u - .55 + k * .37; lay(m, [{ a0: a, a1: a, b0: a + .37, b1: a + .37, ya: 13.25, yb: 13.75 + (k === 1 ? .15 : 0) }], { pal: PAL.quoin, prot: .15 }) } }
      if (i === 0) { banner(m, L / 2 - 3.3, 16.3, 1.15); banner(m, L / 2 + 3.3, 16.3, 1.15) } });
    /* hip roof: faceted (each plane split round a raised centre point) */
    const e = .55, y0 = KP.top - .1, hgt = 6.6, x = KP.x + e, z = KP.z + e, rz = z - x, A = new V(-x, y0, z), B = new V(x, y0, z), C = new V(x, y0, -z), D = new V(-x, y0, -z), P1 = new V(0, y0 + hgt, rz * .9), P2 = new V(0, y0 + hgt, -rz * .9), o = new V(0, y0 + 1, 0);
    const facet = (pts) => { const c = new V(); for (const p of pts) c.add(p); c.multiplyScalar(1 / pts.length); const n = pts[1].clone().sub(pts[0]).cross(pts[2].clone().sub(pts[0])).normalize(); if (n.dot(c.clone().sub(o)) < 0) n.negate(); c.addScaledVector(n, .28);
      for (let i = 0; i < pts.length; i++) tri(pts[i], pts[(i + 1) % pts.length], c, tone(PAL.roof, .035), o) };
    facet([A, B, P1]); facet([C, D, P2]); facet([B, C, P2, P1]); facet([D, A, P1, P2]); quad(A, B, C, D, col(PAL.roofUnder), new V(0, y0 + 3, 0));
    pennant(0, y0 + hgt - .1, rz * .9, 2);
    /* three turrets at the keep's corners (different heights) */
    const inKeep = (cx, cz, r) => s => { const a = (s.a0 + s.b0) / 2 / r, px = cx + Math.cos(a) * r, pz = cz + Math.sin(a) * r; return Math.abs(px) < KP.x - .05 && Math.abs(pz) < KP.z - .05 && s.yb < KP.top + .05 };
    for (const [cx, cz, top] of [[-KP.x, KP.z, 22.4], [KP.x, KP.z, 20.6], [-KP.x, -KP.z, 25.2]]) tower(cx, cz, tr, W.h - .6, top, { h: .8, roofH: 5.2, skip: inKeep(cx, cz, tr), slits: [[Math.atan2(cz, cx), top - 4.2]] });
  }
  /* courtyard paving */
  quad(new V(-TW.x + W.t, .25, TW.z - W.t), new V(TW.x - W.t, .25, TW.z - W.t), new V(TW.x - W.t, .25, -TW.z + W.t), new V(-TW.x + W.t, .25, -TW.z + W.t), col(PAL.pave), new V(0, -5, 0));

  /* ---------- meshes ---------- */
  const out = new THREE.Group(); let tris = 0;
  const mk = (L, m) => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(L.p, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(L.c, 3)); g.computeVertexNormals(); g.computeBoundingSphere();
    const o = new THREE.Mesh(g, m); o.castShadow = o.receiveShadow = true; out.add(o); tris += L.p.length / 9; return o };
  const mat = new THREE.MeshStandardMaterial({ vertexColors: true, flatShading: true, roughness: .92, metalness: 0 });
  /* opt.lift: a little self-light from the stone's own colour (the mortar stays dark) · for the game's back-lit hillside */
  if (opt.lift) { mat.onBeforeCompile = sh => { sh.fragmentShader = sh.fragmentShader.replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n totalEmissiveRadiance += vColor * ' + opt.lift.toFixed(3) + ';') }; mat.customProgramCacheKey = () => 'castleLift' + opt.lift }
  const cloth = new THREE.MeshStandardMaterial({ vertexColors: true, flatShading: true, roughness: 1, metalness: 0, side: THREE.DoubleSide });
  mk(BUF.main, mat).name = 'castle-stone'; mk(BUF.cloth, cloth).name = 'castle-cloth';
  out.userData = { tris, stones: NST, calls: 2, mats: 2, name: ['ปราสาทหินเหลี่ยม', 'faceted stone castle'] };
  return out;
}
