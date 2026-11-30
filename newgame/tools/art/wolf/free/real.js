/* KEALEE art lab · 🐺 "real" grey wolf (Canis lupus) — a free showcase still, NOT game art (no budget, no clay style).
   1. Body = one signed-distance field (smooth-blended ellipsoids / round cones, carved eye sockets, nostrils, ear cups),
      meshed with surface nets on a 3.5 mm grid (coarse pass → fine narrow band) and every vertex projected onto the SDF.
   2. Per vertex: hair colour (agouti coat map), skin colour, fur length, comb direction, black-tip ratio, clump amount.
   3. Fur = N instanced shells of the body mesh. Each shell fragment finds its strand in a 3D jittered grid around the ROOT
      position (no UVs, no seams), with clumping (strands pulled toward coarse lock centres toward the tip), tapered strands,
      undercoat at the root, agouti banding + black guard-hair tips, alpha-to-coverage for soft tips. Shells bend along
      the comb direction + droop with gravity. A fattened "shadow proxy" casts the fur's outline into the shadow map.
   4. Scene: snowy ground at dusk, sky gradient + PMREM env, fogged conifers, warm low sun + cool rim, soft PCF shadows.
   render(opts) → returns a data URL (1600×1000 hero + inset side view). */
import * as THREE from '../../../../lib/three.module.min.js';

/* ───────────── SDF primitives ───────────── */
const sq = Math.sqrt, clamp = (v, a, b) => v < a ? a : v > b ? b : v;
const sstep = (a, b, v) => { const t = clamp((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t) };
function smin(a, b, k) { const h = Math.max(k - Math.abs(a - b), 0) / k; return Math.min(a, b) - h * h * k * .25 }
const smax = (a, b, k) => -smin(-a, -b, k);
/* ellipsoid, optionally pitched by angle r around z (in the side plane) */
function ell(x, y, z, cx, cy, cz, rx, ry, rz, r = 0) { let px = x - cx, py = y - cy; const pz = z - cz;
  if (r) { const c = Math.cos(r), s = Math.sin(r), t = c * px + s * py; py = -s * px + c * py; px = t }
  const a = px / rx, b = py / ry, c = pz / rz, k0 = sq(a * a + b * b + c * c), d = px / (rx * rx), e = py / (ry * ry), f = pz / (rz * rz), k1 = sq(d * d + e * e + f * f);
  return k1 < 1e-9 ? -Math.min(rx, ry, rz) : k0 * (k0 - 1) / k1 }
/* iq round cone between a and b (radii r1 → r2) */
function rc(x, y, z, A, B, r1, r2) { const bax = B[0] - A[0], bay = B[1] - A[1], baz = B[2] - A[2], l2 = bax * bax + bay * bay + baz * baz, rr = r1 - r2, a2 = l2 - rr * rr, il2 = 1 / l2;
  const pax = x - A[0], pay = y - A[1], paz = z - A[2], yy = pax * bax + pay * bay + paz * baz, zz = yy - l2;
  const qx = pax * l2 - bax * yy, qy = pay * l2 - bay * yy, qz = paz * l2 - baz * yy, x2 = qx * qx + qy * qy + qz * qz, y2 = yy * yy * l2, z2 = zz * zz * l2, k = Math.sign(rr) * rr * rr * x2;
  if (Math.sign(zz) * a2 * z2 > k) return sq(x2 + z2) * il2 - r2;
  if (Math.sign(yy) * a2 * y2 < k) return sq(x2 + y2) * il2 - r1;
  return (sq(x2 * a2 * il2) + yy * rr) * il2 - r1 }
/* distance to a segment (for region masks) · returns [dist, t] */
function seg(x, y, z, A, B) { const bx = B[0] - A[0], by = B[1] - A[1], bz = B[2] - A[2], px = x - A[0], py = y - A[1], pz = z - A[2];
  const t = clamp((px * bx + py * by + pz * bz) / (bx * bx + by * by + bz * bz), 0, 1), dx = px - bx * t, dy = py - by * t, dz = pz - bz * t; return [sq(dx * dx + dy * dy + dz * dz), t] }
function chainDist(x, y, z, P) { let best = 1e9, bt = 0; for (let i = 0; i < P.length - 1; i++) { const [d, t] = seg(x, y, z, P[i], P[i + 1]); if (d < best) { best = d; bt = (i + t) / (P.length - 1) } } return [best, bt] }

/* ───────────── the wolf (metres · faces +x · up +y · +z = its right side, toward the camera) ───────────── */
const HEAD_YAW = .26, HEAD_PITCH = -.04, PIV = [.46, .78], DROP = [-.015, -.055];   /* + head carried lower, near the back line */   /* head turned toward the camera, pivot at the neck base */
/* legs: joints (shoulder / elbow / wrist / fetlock / paw) with radii · Z = side */
const LEG = {
  FR: { z: .082, J: [[.30, .60], [.36, .39], [.40, .11], [.415, .045]], R: [.066, .043, .026, .021], paw: [.445, .026] },  /* near fore, stepping forward */
  FL: { z: -.082, J: [[.30, .60], [.30, .385], [.30, .11], [.315, .045]], R: [.066, .043, .026, .021], paw: [.345, .026] },
  HR: { z: .09, J: [[-.31, .60], [-.2, .40], [-.35, .175], [-.335, .045]], R: [.085, .045, .027, .022], paw: [-.308, .026] },
  HL: { z: -.09, J: [[-.31, .60], [-.22, .395], [-.39, .18], [-.39, .045]], R: [.085, .045, .027, .022], paw: [-.362, .026] },
};
const TAIL = [[-.44, .68, 0], [-.55, .58, .01], [-.615, .45, .02], [-.62, .32, .025], [-.595, .21, .025]], TAILR = [.042, .036, .031, .026, .02];
/* head-local helpers: world → head-local (undo the yaw/pitch, blended in along the neck so it twists smoothly) */
function headW(x) { return sstep(.40, .60, x) }
function toHead(x, y, z, out) { const w = headW(x), a = -HEAD_YAW * w, p = -HEAD_PITCH * w; let px = x - PIV[0] - DROP[0] * w, py = y - PIV[1] - DROP[1] * w, pz = z;
  let c = Math.cos(a), s = Math.sin(a); const tx = c * px - s * pz; pz = s * px + c * pz; px = tx;   /* yaw around y */
  c = Math.cos(p); s = Math.sin(p); const ty = c * py + s * px; px = c * px - s * py; py = ty;   /* pitch around z */
  out[0] = px + PIV[0]; out[1] = py + PIV[1]; out[2] = pz; return out }
function fromHead(x, y, z) { /* inverse for the full head (w = 1) */ let px = x - PIV[0], py = y - PIV[1], pz = z; let c = Math.cos(HEAD_PITCH), s = Math.sin(HEAD_PITCH);
  const ty = c * py + s * px; px = c * px - s * py; py = ty; c = Math.cos(HEAD_YAW); s = Math.sin(HEAD_YAW); const tx = c * px - s * pz; pz = s * px + c * pz; px = tx; return [px + PIV[0] + DROP[0], py + PIV[1] + DROP[1], pz] }
const dirFromHead = (v) => { const a = fromHead(PIV[0] + v[0], PIV[1] + v[1], v[2]), o = fromHead(PIV[0], PIV[1], 0); return [a[0] - o[0], a[1] - o[1], a[2] - o[2]] };

/* eyes (head-local) — surface points found once, sockets carved there */
const EYE = [];
const HS = 1.17, HC = [.6, .88];   /* head scale about the jaw hinge */
function headSDF(x, y, z, noSock) { x = (x - HC[0]) / HS + HC[0]; y = (y - HC[1]) / HS + HC[1]; z /= HS; return headSDF0(x, y, z, noSock) * HS }
function headSDF0(x, y, z, noSock) { const az = Math.abs(z);
  let d = ell(x, y, z, .625, .905, 0, .082, .074, .07, -.05);           /* cranium */
  d = smin(d, ell(x, y, z, .58, .895, 0, .06, .065, .055), .04);          /* occiput */
  d = smin(d, ell(x, y, az, .655, .872, .046, .055, .048, .04, .1), .035);  /* cheek / zygomatic */
  d = smin(d, ell(x, y, az, .684, .929, .03, .03, .019, .027, -.3), .025);   /* brow */
  d = smin(d, ell(x, y, z, .655, .935, 0, .05, .03, .035, -.2), .03);   /* forehead dome */
  d = smin(d, rc(x, y, z / 1.18, [.688, .879, 0], [.828, .864, 0], .049, .033), .03);   /* muzzle (broad, blunt) */
  d = smin(d, rc(x, y, z / 1.12, [.65, .85, 0], [.815, .838, 0], .041, .023), .03);   /* lower jaw */
  d = smin(d, ell(x, y, z, .851, .868, 0, .02, .017, .022, .15), .01);         /* nose pad */
  d = smax(d, -ell(x, y, az, .869, .864, .0085, .006, .0042, .0045, .3), .004);   /* nostrils */
  d = smax(d, -ell(x, y, z, .857, .849, 0, .007, .006, .0025), .004);       /* philtrum notch */
  /* ears: thin tapered cones (squashed front-back), cupped at the front */
  for (const sgn of [1, -1]) { const ex = x - .6, ey = y - .955, ez = z - sgn * .048, tx = -.016, ty = .07, tz = sgn * .032;
    const ear = rc(ex * 1.8, ey, ez, [0, 0, 0], [tx * 1.8, ty, tz], .044, .009) / 1.8;
    const cup = rc((ex - .014) * 2.2, ey - .012, ez, [0, 0, 0], [tx * 2.2, ty - .01, tz], .034, .003) / 2.2;
    d = smin(d, smax(ear, -cup, .004), .022) }
  if (!noSock) for (const E of EYE) { const px = (x - HC[0]) * HS + HC[0] - E.s[0], py = (y - HC[1]) * HS + HC[1] - E.s[1], pz = z * HS - E.s[2];
    const a = (px * E.t1[0] + py * E.t1[1] + pz * E.t1[2]) / .0185, b = (px * E.t2[0] + py * E.t2[1] + pz * E.t2[2]) / .0088, c = (px * E.e[0] + py * E.e[1] + pz * E.e[2]) / .013;
    const k = sq(a * a + b * b + c * c); d = smax(d, -(k - 1) * .009, .004) }
  return d }
const Q = [0, 0, 0];
function sdf(x, y, z, noSock) {
  /* torso: deep narrow chest → tucked waist → rump */
  let d = ell(x, y, z, .2, .60, 0, .3, .205, .118, .06);
  d = smin(d, ell(x, y, z, .25, .70, 0, .2, .09, .11, .1), .08);      /* withers */
  d = smin(d, ell(x, y, z, .36, .545, 0, .1, .14, .095, -.3), .07);     /* brisket / sternum */
  d = smin(d, ell(x, y, z, -.11, .64, 0, .25, .1, .1, .04), .1);   /* loin + tucked belly */
  d = smin(d, ell(x, y, z, -.31, .65, 0, .15, .115, .11, -.15), .09); /* croup */
  /* neck */
  d = smin(d, rc(x, y, z, [.31, .67, 0], [.51, .84, 0], .155, .085), .06);
  /* head (in head-local coords) */
  toHead(x, y, z, Q); if (Q[0] > .4) d = smin(d, headSDF(Q[0], Q[1], Q[2], noSock), .05);
  /* legs */
  for (const k in LEG) { const L = LEG[k], z0 = L.z, J = L.J.map(j => [j[0], j[1], z0 * (j[1] > .5 ? .95 : 1)]);
    let l = k[0] === 'F' ? ell(x, y, z, .29, .58, z0 * .9, .11, .17, .062, -.35)            /* shoulder blade + upper arm */
                         : ell(x, y, z, -.3, .53, z0 * .92, .14, .17, .076, .35);          /* big thigh */
    for (let i = 0; i < 3; i++) l = smin(l, rc(x, y, z, J[i], J[i + 1], L.R[i], L.R[i + 1]), .025);
    if (k[0] === 'H') l = smin(l, ell(x, y, z, J[2][0] - .012, J[2][1] + .008, z0, .022, .03, .02), .02);   /* hock point */
    else l = smin(l, ell(x, y, z, J[1][0] - .015, J[1][1] + .01, z0, .03, .035, .03), .02);               /* elbow */
    l = smin(l, ell(x, y, z, L.paw[0], L.paw[1], z0, .05, .028, .038, -.05), .022);                       /* paw */
    l = smin(l, ell(x, y, z, L.paw[0] + .03, L.paw[1] - .006, z0, .02, .018, .03), .015);                    /* toes */
    d = smin(d, l, k[0] === 'F' ? .05 : .07) }
  /* tail */
  let t = 1e9; for (let i = 0; i < TAIL.length - 1; i++) t = smin(t, rc(x, y, z, TAIL[i], TAIL[i + 1], TAILR[i], TAILR[i + 1]), .02);
  d = smin(d, t, .05);
  return Math.max(d, -y - .001) }   /* flat soles */

function placeEyes() { EYE.length = 0;
  for (const sg of [1, -1]) { let e; const s = [.684, .912, .05 * sg];
    for (let i = 0; i < 12; i++) { const d = headSDF(s[0], s[1], s[2], true), g = grad((a, b, c) => headSDF(a, b, c, true), s[0], s[1], s[2]); for (let k = 0; k < 3; k++) s[k] -= d * g[k] }
    const g = grad((a, b, c) => headSDF(a, b, c, true), s[0], s[1], s[2]); e = g;   /* outward = surface normal */
    const up = [0, 1, 0], ud = e[1]; let b = [up[0] - e[0] * ud, up[1] - e[1] * ud, up[2] - e[2] * ud]; let bl = Math.hypot(...b); b = b.map(v => v / bl);
    let a = [b[1] * e[2] - b[2] * e[1], b[2] * e[0] - b[0] * e[2], b[0] * e[1] - b[1] * e[0]]; if (a[0] > 0) a = a.map(v => -v);   /* horizontal tangent pointing back */
    let t1 = [a[0] + b[0] * .42, a[1] + b[1] * .42, a[2] + b[2] * .42]; const l1 = Math.hypot(...t1); t1 = t1.map(v => v / l1);   /* outer corner higher */
    const t2 = [e[1] * t1[2] - e[2] * t1[1], e[2] * t1[0] - e[0] * t1[2], e[0] * t1[1] - e[1] * t1[0]];
    EYE.push({ s, e, t1, t2, sg }) } }
function grad(f, x, y, z, h = .0006) { const gx = f(x + h, y, z) - f(x - h, y, z), gy = f(x, y + h, z) - f(x, y - h, z), gz = f(x, y, z + h) - f(x, y, z - h), l = Math.hypot(gx, gy, gz) || 1; return [gx / l, gy / l, gz / l] }

/* ───────────── surface nets ───────────── */
function mesh(H) { const B0 = [-.74, -.012, -.19], B1 = [.97, 1.13, .19];
  const nx = Math.ceil((B1[0] - B0[0]) / H) + 1, ny = Math.ceil((B1[1] - B0[1]) / H) + 1, nz = Math.ceil((B1[2] - B0[2]) / H) + 1;
  const C = 4, cx = Math.ceil(nx / C) + 1, cy = Math.ceil(ny / C) + 1, cz = Math.ceil(nz / C) + 1, CF = new Float32Array(cx * cy * cz);
  for (let k = 0; k < cz; k++) for (let j = 0; j < cy; j++) for (let i = 0; i < cx; i++) CF[i + cx * (j + cy * k)] = sdf(B0[0] + i * C * H, B0[1] + j * C * H, B0[2] + k * C * H);
  const F = new Float32Array(nx * ny * nz), band = 2.4 * C * H; let ev = 0;
  for (let k = 0; k < nz; k++) for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) {
    const ci = Math.round(i / C), cj = Math.round(j / C), ck = Math.round(k / C), dc = CF[ci + cx * (cj + cy * ck)];
    F[i + nx * (j + ny * k)] = Math.abs(dc) > band ? dc : (ev++, sdf(B0[0] + i * H, B0[1] + j * H, B0[2] + k * H)) }
  const VI = new Int32Array(nx * ny * nz).fill(-1), pos = [];
  const E = [[0, 1], [2, 3], [4, 5], [6, 7], [0, 2], [1, 3], [4, 6], [5, 7], [0, 4], [1, 5], [2, 6], [3, 7]], co = [[0, 0, 0], [1, 0, 0], [0, 1, 0], [1, 1, 0], [0, 0, 1], [1, 0, 1], [0, 1, 1], [1, 1, 1]];
  const v = new Float32Array(8);
  for (let k = 0; k < nz - 1; k++) for (let j = 0; j < ny - 1; j++) for (let i = 0; i < nx - 1; i++) { let m = 0;
    for (let c = 0; c < 8; c++) { v[c] = F[(i + co[c][0]) + nx * ((j + co[c][1]) + ny * (k + co[c][2]))]; if (v[c] < 0) m |= 1 << c }
    if (m === 0 || m === 255) continue; let sx = 0, sy = 0, sz = 0, n = 0;
    for (const [a, b] of E) { if ((v[a] < 0) === (v[b] < 0)) continue; const t = v[a] / (v[a] - v[b]); sx += co[a][0] + (co[b][0] - co[a][0]) * t; sy += co[a][1] + (co[b][1] - co[a][1]) * t; sz += co[a][2] + (co[b][2] - co[a][2]) * t; n++ }
    VI[i + nx * (j + ny * k)] = pos.length / 3; pos.push(B0[0] + (i + sx / n) * H, B0[1] + (j + sy / n) * H, B0[2] + (k + sz / n) * H) }
  const idx = [], id = (i, j, k) => VI[i + nx * (j + ny * k)];
  const quad = (a, b, c, d, flip) => { if (a < 0 || b < 0 || c < 0 || d < 0) return; if (flip) idx.push(a, c, b, a, d, c); else idx.push(a, b, c, a, c, d) };
  for (let k = 1; k < nz - 1; k++) for (let j = 1; j < ny - 1; j++) for (let i = 1; i < nx - 1; i++) { const f0 = F[i + nx * (j + ny * k)] < 0;
    if (f0 !== (F[i + 1 + nx * (j + ny * k)] < 0)) quad(id(i, j - 1, k - 1), id(i, j, k - 1), id(i, j, k), id(i, j - 1, k), !f0);
    if (f0 !== (F[i + nx * (j + 1 + ny * k)] < 0)) quad(id(i - 1, j, k - 1), id(i - 1, j, k), id(i, j, k), id(i, j, k - 1), !f0);
    if (f0 !== (F[i + nx * (j + ny * (k + 1))] < 0)) quad(id(i - 1, j - 1, k), id(i, j - 1, k), id(i, j, k), id(i - 1, j, k), !f0) }
  /* project onto the surface + normals from the gradient */
  const P = new Float32Array(pos), N = new Float32Array(P.length);
  for (let q = 0; q < P.length; q += 3) { let x = P[q], y = P[q + 1], z = P[q + 2];
    for (let it = 0; it < 3; it++) { const d = sdf(x, y, z), g = grad(sdf, x, y, z); x -= d * g[0]; y -= d * g[1]; z -= d * g[2] }
    const g = grad(sdf, x, y, z, H * .5); P[q] = x; P[q + 1] = y; P[q + 2] = z; N[q] = g[0]; N[q + 1] = g[1]; N[q + 2] = g[2] }
  /* fix winding against the normals */
  for (let t = 0; t < idx.length; t += 3) { const a = idx[t] * 3, b = idx[t + 1] * 3, c = idx[t + 2] * 3;
    const ux = P[b] - P[a], uy = P[b + 1] - P[a + 1], uz = P[b + 2] - P[a + 2], wx = P[c] - P[a], wy = P[c + 1] - P[a + 1], wz = P[c + 2] - P[a + 2];
    const fx = uy * wz - uz * wy, fy = uz * wx - ux * wz, fz = ux * wy - uy * wx;
    if (fx * (N[a] + N[b] + N[c]) + fy * (N[a + 1] + N[b + 1] + N[c + 1]) + fz * (N[a + 2] + N[b + 2] + N[c + 2]) < 0) { const s = idx[t + 1]; idx[t + 1] = idx[t + 2]; idx[t + 2] = s } }
  return { P, N, idx: new Uint32Array(idx), evals: ev } }

/* ───────────── coat map: per-vertex colours, fur length, comb, tips, clumps ───────────── */
const col = h => { const c = new THREE.Color(h); return [c.r, c.g, c.b] };   /* sRGB hex → linear */
const C = { ag: col('#6b6863'), sad: col('#302a25'), crm: col('#cfc4b0'), buff: col('#9a7c56'), cin: col('#a37c55'), muz: col('#6f604f'), grey: col('#9a948b'),
  dark: col('#1a1715'), black: col('#0f0d0c'), nose: col('#0c0a0a'), lip: col('#121010'), pad: col('#1c1816'), earin: col('#d9cdb8'), tail: col('#5a5045') };
const mixc = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
const NECK = [[.31, .67, 0], [.51, .84, 0]];
function coat(x, y, z, nx, ny, nz) {
  const az = Math.abs(z), sg = z >= 0 ? 1 : -1, hq = toHead(x, y, z, [0, 0, 0]), [qx, qy, qz] = hq, hx = (qx - HC[0]) / HS + HC[0], hy = (qy - HC[1]) / HS + HC[1], hz = qz / HS, haz = Math.abs(hz);
  const hn = (() => { const a = toHead(x + nx * .01, y + ny * .01, z + nz * .01, [0, 0, 0]); const v = [a[0] - qx, a[1] - qy, a[2] - qz], l = Math.hypot(...v); return v.map(q => q / l) })();
  let hair = C.ag, L = .034, comb = [-1, -.35, 0], tip = .45, clump = .5, rough = .9, skin = null;
  /* where are we */
  const [dt, tt] = chainDist(x, y, z, TAIL), onTail = dt < .075 && x < -.42 ? 1 - sstep(.045, .075, dt) * (x > -.48 ? 1 : 0) : 0;
  let legLow = 0, legDist = 1e9, legKey = null;
  for (const k in LEG) { const Lg = LEG[k], J = Lg.J.map(j => [j[0], j[1], Lg.z]); const [d1] = chainDist(x, y, z, [J[1], J[2], J[3], [Lg.paw[0], Lg.paw[1], Lg.z]]); if (d1 < legDist) { legDist = d1; legKey = k } }
  if (legKey) legLow = (1 - sstep(.05, .075, legDist)) * (1 - sstep(.40, .47, y));
  const head = hx > .56 ? sstep(.56, .6, hx) : 0;
  /* torso coat */
  const dorsal = sstep(.25, .8, ny) * sstep(-.52, -.38, x) * (1 - sstep(.36, .5, x)) * sstep(.6, .7, y);
  hair = mixc(C.ag, C.buff, sstep(.0, -.5, ny) * .5);   /* flanks warm toward the belly */
  hair = mixc(hair, C.sad, dorsal * .9); tip = .45 + dorsal * .45;
  const shoulderBand = Math.exp(-(((x - .2) / .05) ** 2)) * sstep(.55, .72, y) * (1 - head) * .5; hair = mixc(hair, C.sad, shoulderBand);
  const belly = sstep(-.15, -.6, ny) * (1 - head); hair = mixc(hair, C.crm, belly); tip *= 1 - belly;
  L = .032 + dorsal * .014; comb = [-1, -.25 - .6 * Math.max(0, -ny), 0];
  /* ruff: long mane round the neck & withers, chest bib */
  const [dn, tn] = seg(x, y, z, NECK[0], NECK[1]); const ruff = (1 - sstep(.10, .2, dn)) * sstep(.12, .3, x) * (1 - head) * (1 - sstep(.75, 1.0, tn + .2 * Math.max(0, ny)));
  L = L + (.105 - L) * ruff * (.75 + .25 * Math.max(0, ny)); comb = mixc(comb, [-.55, -.8, sg * .25], ruff); clump = .35 + .4 * ruff;
  const bib = sstep(.3, .45, x) * sstep(.25, .8, nx) * (1 - head) * (1 - sstep(.75, .85, y)); hair = mixc(hair, C.crm, bib * .9); L = Math.max(L, .06 * bib); tip *= 1 - .8 * bib;
  const throat = sstep(.3, .5, x) * sstep(-.1, -.6, ny) * (1 - head); hair = mixc(hair, C.crm, throat); L = Math.max(L, .07 * throat);
  const neckSide = ruff * (1 - sstep(.2, .7, ny)) * (1 - throat); hair = mixc(hair, C.buff, neckSide * .45);
  /* back of the thighs: "trousers" */
  const pants = sstep(-.31, -.39, x) * sstep(.36, .45, y) * (1 - sstep(.6, .66, y)) * sstep(.0, -.6, nx) * (1 - onTail);
  L = Math.max(L, .065 * pants); hair = mixc(hair, C.crm, pants * .55); comb = mixc(comb, [-.3, -1, 0], pants); clump = Math.max(clump, .55 * pants);
  /* legs */
  if (legLow > 0) { const inner = sstep(.1, -.5, nz * sg); let lc = mixc(C.buff, C.crm, .35 + .65 * Math.max(inner, 1 - sstep(.08, .25, y)));
    if (legKey[0] === 'F') lc = mixc(lc, C.sad, sstep(.45, .85, nx) * sstep(.14, .22, y) * (1 - sstep(.3, .38, y)) * .7);   /* dark stripe down the front of the foreleg */
    hair = mixc(hair, lc, legLow); L = L + (.022 - L) * legLow; comb = mixc(comb, [-.12, -1, 0], legLow); tip *= 1 - .8 * legLow; clump = clump * (1 - legLow) + .15 * legLow }
  if (y < .06 && legLow > 0) { L *= .8; if (ny < -.6 && y < .012) { L = 0; skin = C.pad } }
  /* tail: dark top, black tip, pale underside */
  if (onTail > 0) { const top = sstep(-.3, .5, -nx * .7 + ny * .7); let tc = mixc(mixc(C.ag, C.crm, .35), mixc(C.ag, C.tail, .6), top);
    tc = mixc(tc, C.black, sstep(.62, .85, tt)); const pre = Math.exp(-(((tt - .12) / .06) ** 2)) * top; tc = mixc(tc, C.black, pre * .8);   /* the dark spot of the violet gland */
    hair = mixc(hair, tc, onTail); L = L + (.13 - L) * onTail * (.85 + .2 * tt); tip = tip + (.8 - tip) * onTail;
    const i = Math.min(TAIL.length - 2, Math.floor(tt * (TAIL.length - 1))), A = TAIL[i], B = TAIL[i + 1]; comb = mixc(comb, [B[0] - A[0], B[1] - A[1], B[2] - A[2]].map(v => v * 8), onTail); clump = clump + (.72 - clump) * onTail }
  /* head */
  if (head > 0) { let hc = mixc(C.ag, C.grey, .4), hl = .016, hcomb = [-1, .05, 0], htip = .35, hcl = .2;
    const muzzle = sstep(.665, .71, hx), top = sstep(.2, .6, hn[1]);
    hc = mixc(hc, mixc(C.ag, C.buff, .3), muzzle * top); hl = hl + (.007 - hl) * muzzle;
    const sideLow = muzzle * (1 - top) * sstep(.875, .855, hy); hc = mixc(hc, C.crm, Math.max(sideLow, muzzle * sstep(-.1, -.5, hn[1])));   /* white lips + chin */
    const cheek = sstep(.72, .655, hx) * sstep(.03, .055, haz) * sstep(.91, .875, hy); hc = mixc(hc, C.crm, cheek * .95); hl = hl + (.075 - hl) * cheek * sstep(.71, .62, hx); hcomb = mixc(hcomb, [-.6, -.3, sg * .75], cheek); hcl = .2 + .3 * cheek;
    const under = sstep(-.2, -.6, hn[1]) * (1 - muzzle); hc = mixc(hc, C.crm, under); hl = Math.max(hl, .025 * under);
    for (const E of EYE) if (Math.sign(E.sg) === sg) { const bx = E.s[0] - .002, by = E.s[1] + .02, bz = E.s[2] - sg * .004;   /* pale brow spot above each eye */
      const db = Math.hypot(qx - bx, (qy - by) * 1.3, qz - bz); hc = mixc(hc, C.crm, (1 - sstep(.008, .016, db)) * .85);
      const de = Math.hypot(qx - E.s[0], qy - E.s[1], qz - E.s[2]); const ring = 1 - sstep(.017, .024, de);
      hc = mixc(hc, C.dark, ring * .9); hl *= sstep(.016, .028, de); if (de < .019) { skin = C.dark; rough = .5 }
      /* dark tear line from the inner corner down the muzzle side */
      const tl = seg(qx, qy, qz, [E.s[0] + .012, E.s[1] - .006, E.s[2] - sg * .006], [E.s[0] + .06, E.s[1] - .022, E.s[2] - sg * .008])[0]; hc = mixc(hc, C.sad, (1 - sstep(.004, .009, tl)) * .55) }
    /* ears */
    const ear = sstep(.97, 1.0, hy) * sstep(.62, .6, hx);
    if (ear > 0) { const front = sstep(-.1, .4, hn[0]), rim = 0; hc = mixc(hc, mixc(mixc(C.cin, C.grey, .35), C.earin, front), ear); hl = hl + ((front > .5 ? .016 : .006) - hl) * ear; hcomb = mixc(hcomb, [-.2, 1, 0], ear); htip = htip * (1 - ear) + .6 * ear * (1 - front); hcl = .15 + .3 * front * ear;
      const tipE = sstep(1.04, 1.07, hy); hc = mixc(hc, C.dark, tipE * (1 - front) * .7) }
    /* nose, lips */
    if (hx > .83 && Math.hypot((hx - .852) / .024, (hy - .865) / .02, hz / .023) < 1.05) { skin = C.nose; hl = 0; rough = .5 }
    const lipY = .85 - (hx - .65) * .07, lipLine = sstep(.66, .69, hx) * (1 - sstep(.0015, .0045, Math.abs(hy - lipY))) * sstep(.016, .03, haz);
    hc = mixc(hc, C.lip, lipLine * .85); hl *= 1 - .6 * lipLine;
    hcomb = dirFromHead(hcomb);
    hair = mixc(hair, hc, head); L = L + (hl - L) * head; comb = mixc(comb, hcomb, head); tip = tip + (htip - tip) * head; clump = clump + (hcl - clump) * head }
  /* skin under the coat = darkened hair (undercoat) unless set (nose, pads, lids, lips) */
  if (!skin) skin = hair.map(v => v * (L > .012 ? .42 : .7));
  return { hair, skin, L, comb, tip: clamp(tip, 0, 1), clump: clamp(clump, 0, .85), rough } }

/* ───────────── materials ───────────── */
const GLSL_HASH = `
vec3 h33(vec3 p){ p = fract(p * vec3(.1031, .1030, .0973)); p += dot(p, p.yxz + 33.33); return fract((p.xxy + p.yxx) * p.zyx); }
float nearest(vec3 x, float jit, out vec3 fp, out vec3 hid){ vec3 b = floor(x - .5); float d2 = 1e9;
  for (int i = 0; i < 2; i++) for (int j = 0; j < 2; j++) for (int k = 0; k < 2; k++) { vec3 c = b + vec3(float(i), float(j), float(k)); vec3 h = h33(c);
    vec3 f = c + .5 + (h - .5) * jit; vec3 dv = x - f; float dd = dot(dv, dv); if (dd < d2) { d2 = dd; fp = f; hid = h; } }
  return sqrt(d2); }`;
export const FURP = { shells: 56, dens: 460, clumpDens: 48, lift: .6, bend: .95, grav: .45 };
function furMaterial(P) { const m = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .8, metalness: 0 }); m.alphaToCoverage = true;
  const U = { uShells: { value: P.shells }, uDens: { value: P.dens }, uCD: { value: P.clumpDens }, uLift: { value: P.lift }, uBend: { value: P.bend }, uGrav: { value: P.grav }, uRim: { value: new THREE.Color('#9fb2e0').multiplyScalar(.5) } };
  m.onBeforeCompile = sh => { Object.assign(sh.uniforms, U);
    sh.vertexShader = sh.vertexShader.replace('#include <common>', `#include <common>
attribute float aShell; attribute float aFur; attribute vec3 aComb; attribute vec3 aAux; uniform float uLift, uBend, uGrav;
varying float vShell; varying float vFur; varying vec3 vRoot; varying vec3 vAux;`)
      .replace('#include <begin_vertex>', `#include <begin_vertex>
{ vec3 n = normalize(objectNormal); vec3 c = aComb - n * dot(aComb, n); float cl = length(c); c = cl > 1e-4 ? c / cl : vec3(0.);
  float h = aShell, L = aFur; vec3 g = vec3(0., -1., 0.); g -= n * dot(g, n) * .6;
  transformed += n * L * h * uLift * (1. + .5 * smoothstep(.05, .1, L)) + c * L * pow(h, 1.35) * uBend + g * L * h * h * uGrav * smoothstep(.02, .08, L);
  vShell = h; vFur = L; vRoot = position; vAux = aAux; }`);
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', `#include <common>
uniform float uDens, uCD; uniform vec3 uRim; varying float vShell; varying float vFur; varying vec3 vRoot; varying vec3 vAux;` + GLSL_HASH)
      .replace('#include <color_fragment>', `#include <color_fragment>
{ if (vFur < .0015) discard; float t = vShell;
  vec3 cfp, cid; nearest(vRoot * uCD, .8, cfp, cid); vec3 cc = cfp / uCD;
  float k = vAux.y * smoothstep(.0, 1., t) * .9; vec3 r = (vRoot - cc * k) / (1. - k);       /* un-clump: where did this strand root? */
  vec3 fp, id; float d = nearest(r * uDens, .65, fp, id);
  float lf = smoothstep(.03, .1, vFur); float hh = mix(.5 + .2 * lf, 1., id.x) * mix(1., mix(.6, 1.2, cid.y), max(vAux.y, .45));  /* strand length (locks vary too) */
  if (t > hh) discard; float u = t / hh;
  float rad = .46 * mix(1., 1.5, lf) * pow(1. - u, mix(.55, .35, lf)) + .5 * (1. - smoothstep(.0, .35, t)) * smoothstep(.01, .04, vFur);   /* taper + dense undercoat */
  float aw = max(fwidth(d), 1e-3); float a = clamp((rad - d) / aw + .5, 0., 1.);
  a *= 1. - smoothstep(.75, 1., u) * .45;                                                       /* translucent tips */
  if (a < .04) discard;
  vec3 c = diffuseColor.rgb * (.8 + .4 * id.y) * mix(vec3(1.), vec3(.9 + .2 * cid.z, 1., 1.1 - .2 * cid.z), .15);
  float band = smoothstep(.42, .58, u) * (1. - smoothstep(.72, .84, u));
  c = mix(c, c * vec3(1.25, 1.12, .95) + vec3(.015, .01, .0), band * .5 * (1. - vAux.x * .3));   /* agouti buff band */
  if (id.z < vAux.x) c = mix(c, vec3(.018, .016, .014), smoothstep(.76, .92, u));                    /* black guard-hair tips */
  else c = mix(c, c * 1.1 + .01, smoothstep(.82, .97, u) * .5);
  float ao = mix(.28, 1., pow(t, .7)); c *= mix(1., ao, smoothstep(.004, .03, vFur));
  diffuseColor.rgb = c; diffuseColor.a = a; }`)
      .replace('#include <opaque_fragment>', `{ float fr = 1. - abs(dot(normalize(normal), normalize(vViewPosition))); outgoingLight += uRim * pow(fr, 4.) * (.25 + .75 * vShell) * diffuseColor.rgb * 1.2; }
#include <opaque_fragment>`) };
  m.customProgramCacheKey = () => 'realFur'; return m }

function skinMaterial() { const m = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .9, polygonOffset: true, polygonOffsetFactor: 1, polygonOffsetUnits: 2 });
  m.onBeforeCompile = sh => { sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute float aRough; varying float vRough;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvRough = aRough;');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vRough;').replace('#include <roughnessmap_fragment>', 'float roughnessFactor = vRough;') };
  m.customProgramCacheKey = () => 'realSkin'; return m }

function eyeTexture() { const W = 512, H = 256, cv = document.createElement('canvas'); cv.width = W; cv.height = H; const x = cv.getContext('2d'), im = x.createImageData(W, H);
  let s = 3; const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647, streak = Array.from({ length: W }, rnd);
  for (let i = 1; i < W; i++) streak[i] = streak[i] * .6 + streak[i - 1] * .4;
  for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) { const th = j / H * Math.PI, q = (j * W + i) * 4; let c;
    const pupil = .22, iris = .62;
    if (th < pupil) c = [6, 5, 5];
    else if (th < iris) { const u = (th - pupil) / (iris - pupil), st = streak[i];
      const inner = [150, 88, 22], mid = [222, 150, 40], outer = [196, 128, 34];
      c = u < .35 ? inner.map((v, k) => v + (mid[k] - v) * (u / .35)) : mid.map((v, k) => v + (outer[k] - v) * ((u - .35) / .65));
      c = c.map(v => v * (.78 + .44 * st)); if (u > .82) c = c.map(v => v * (1 - (u - .82) * 3.2)) }
    else if (th < iris + .05) c = [30, 18, 8];
    else c = [70, 48, 30];
    im.data[q] = c[0]; im.data[q + 1] = c[1]; im.data[q + 2] = c[2]; im.data[q + 3] = 255 }
  x.putImageData(im, 0, 0); const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t }

/* ───────────── build the wolf ───────────── */
export function buildRealWolf(H = .0035) { placeEyes(); const t0 = performance.now(); const M = mesh(H); const nv = M.P.length / 3;
  const hair = new Float32Array(nv * 3), skin = new Float32Array(nv * 3), fur = new Float32Array(nv), comb = new Float32Array(nv * 3), aux = new Float32Array(nv * 3), rough = new Float32Array(nv), proxy = new Float32Array(nv * 3);
  for (let i = 0; i < nv; i++) { const q = i * 3, c = coat(M.P[q], M.P[q + 1], M.P[q + 2], M.N[q], M.N[q + 1], M.N[q + 2]);
    hair.set(c.hair, q); skin.set(c.skin, q); fur[i] = c.L; comb.set(c.comb, q); aux[q] = c.tip; aux[q + 1] = c.clump; rough[i] = c.rough;
    const off = Math.max(0, c.L * .7 - .012); for (let k = 0; k < 3; k++) proxy[q + k] = M.P[q + k] + M.N[q + k] * off }
  const g = new THREE.Group(), pA = new THREE.BufferAttribute(M.P, 3), nA = new THREE.BufferAttribute(M.N, 3), iA = new THREE.BufferAttribute(M.idx, 1);
  const base = new THREE.BufferGeometry(); base.setAttribute('position', pA); base.setAttribute('normal', nA); base.setAttribute('color', new THREE.BufferAttribute(skin, 3)); base.setAttribute('aRough', new THREE.BufferAttribute(rough, 1)); base.setIndex(iA);
  const bm = new THREE.Mesh(base, skinMaterial()); bm.receiveShadow = true; g.add(bm);
  /* shells: only triangles that carry fur */
  const fi = []; for (let t = 0; t < M.idx.length; t += 3) { const a = M.idx[t], b = M.idx[t + 1], c = M.idx[t + 2]; if (fur[a] + fur[b] + fur[c] > .0045) fi.push(a, b, c) }
  const sg = new THREE.InstancedBufferGeometry(); sg.setAttribute('position', pA); sg.setAttribute('normal', nA); sg.setAttribute('color', new THREE.BufferAttribute(hair, 3));
  sg.setAttribute('aFur', new THREE.BufferAttribute(fur, 1)); sg.setAttribute('aComb', new THREE.BufferAttribute(comb, 3)); sg.setAttribute('aAux', new THREE.BufferAttribute(aux, 3)); sg.setIndex(new THREE.BufferAttribute(new Uint32Array(fi), 1));
  const sh = new Float32Array(FURP.shells); for (let k = 0; k < FURP.shells; k++) sh[k] = (k + 1) / FURP.shells; sg.setAttribute('aShell', new THREE.InstancedBufferAttribute(sh, 1)); sg.instanceCount = FURP.shells;
  sg.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, .55, 0), 1.3);
  const fm = new THREE.Mesh(sg, furMaterial(FURP)); fm.receiveShadow = true; fm.frustumCulled = false; g.add(fm);
  const pg = new THREE.BufferGeometry(); pg.setAttribute('position', new THREE.BufferAttribute(proxy, 3)); pg.setIndex(iA);
  const pm = new THREE.Mesh(pg, new THREE.MeshBasicMaterial({ colorWrite: false, depthWrite: false })); pm.castShadow = true; pm.renderOrder = -1; g.add(pm);
  /* eyes */
  const eyeGeo = new THREE.SphereGeometry(.0158, 48, 32); eyeGeo.rotateX(Math.PI / 2);
  const eyeMat = new THREE.MeshPhysicalMaterial({ map: eyeTexture(), roughness: .35, clearcoat: 1, clearcoatRoughness: .03, ior: 1.38, specularIntensity: .6 });
  for (const E of EYE) { const c = fromHead(E.s[0] - E.e[0] * .0125, E.s[1] - E.e[1] * .0125, E.s[2] - E.e[2] * .0125); const m = new THREE.Mesh(eyeGeo, eyeMat); m.position.set(...c); m.userData.out = dirFromHead(E.e); g.add(m); g.userData.eyes = (g.userData.eyes || []).concat(m) }
  g.userData.stats = { verts: nv, tris: M.idx.length / 3, shellTris: fi.length / 3 * FURP.shells, buildMs: Math.round(performance.now() - t0), evals: M.evals };
  return g }

/* ───────────── scene ───────────── */
function noise2(x, z) { const f = (a, b) => Math.sin(a * 1.7 + Math.sin(b * .9) * 1.3) * Math.cos(b * 1.3 + Math.sin(a * .7) * 1.1); return f(x, z) * .5 + f(x * 2.3 + 4, z * 2.1 - 2) * .25 + f(x * 5.1 - 1, z * 4.7 + 3) * .12 }
const PRINTS = []; for (let i = 0; i < 14; i++) { const x = -.75 - i * .36, z = (i % 2 ? .1 : -.1) + Math.sin(i * .6) * .12 - i * .05; PRINTS.push([x, z], [x + .17, z + (i % 2 ? -.2 : .2) * .5]) }
function snowH(x, z) { const r = Math.hypot(x, z * 1.4), near = sstep(.6, 2.2, r); let h = .012 + noise2(x * .45, z * .45) * .09 * near + noise2(x * 3, z * 3) * .006;
  for (const [px, pz] of PRINTS) { const d = Math.hypot(x - px, (z - pz) * 1.3); if (d < .09) h -= .028 * (1 - sstep(.0, .07, d)) - .006 * sstep(.05, .085, d) * (1 - sstep(.085, .09, d)) }
  for (const k in LEG) { const L = LEG[k], d = Math.hypot(x - L.paw[0] - .01, z - L.z); h += .008 * Math.exp(-(((d - .055) / .02) ** 2)) }   /* snow pushed up round the paws */
  return h }
function skyMat() { return new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, fog: false, uniforms: { uSun: { value: new THREE.Vector3() } },
  vertexShader: 'varying vec3 vD; void main(){ vD = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); gl_Position.z = gl_Position.w; }',
  fragmentShader: `uniform vec3 uSun; varying vec3 vD; void main(){ float y = vD.y;
    vec3 top = vec3(.035, .05, .12), mid = vec3(.18, .19, .32), hor = vec3(.85, .48, .34), low = vec3(.55, .52, .62);
    vec3 c = y > 0. ? mix(mix(hor, mid, smoothstep(.0, .16, y)), top, smoothstep(.16, .7, y)) : mix(low, vec3(.5, .52, .62), smoothstep(0., -.3, y));
    float s = max(dot(normalize(vD), normalize(uSun)), 0.); c += vec3(1., .55, .3) * (pow(s, 8.) * .5 + pow(s, 200.) * 2.) * smoothstep(-.05, .1, y);
    gl_FragColor = vec4(c, 1.); }` }) }
function tree(h, r, c, rnd) { const g = new THREE.Group(), m = new THREE.MeshStandardMaterial({ color: c, roughness: 1 }); const n = 9;
  for (let i = 0; i < n; i++) { const t = i / n, geo = new THREE.ConeGeometry(r * (1 - t * .85) * (.85 + rnd() * .3), h * .22, 11, 1, true), p = geo.attributes.position;
    for (let k = 0; k < p.count; k++) if (p.getY(k) < 0) { const j = .65 + rnd() * .6; p.setX(k, p.getX(k) * j); p.setZ(k, p.getZ(k) * j); p.setY(k, p.getY(k) - rnd() * h * .04) }
    geo.computeVertexNormals(); const cone = new THREE.Mesh(geo, m); cone.position.y = h * (.18 + t * .74); cone.rotation.y = rnd() * 6; g.add(cone) }
  const tr = new THREE.Mesh(new THREE.CylinderGeometry(r * .05, r * .08, h * .3, 6), m); tr.position.y = h * .12; g.add(tr); return g }

export async function render(opt = {}) { const W = opt.w || 1600, Hh = opt.h || 1000, SS = opt.ss || 2;
  const R = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true }); R.setPixelRatio(1); R.setSize(W * SS, Hh * SS);
  R.outputColorSpace = THREE.SRGBColorSpace; R.toneMapping = THREE.ACESFilmicToneMapping; R.toneMappingExposure = opt.exposure || .95; R.shadowMap.enabled = true; R.shadowMap.type = THREE.PCFSoftShadowMap;
  const S = new THREE.Scene(); S.fog = new THREE.FogExp2('#6d6a84', .06);
  const sunDir = new THREE.Vector3(3.2, 1.05, -2.2).normalize();
  const sky = new THREE.Mesh(new THREE.SphereGeometry(80, 48, 24), skyMat()); sky.material.uniforms.uSun.value.copy(sunDir); S.add(sky);
  { const pm = new THREE.PMREMGenerator(R), es = new THREE.Scene(), s2 = new THREE.Mesh(new THREE.SphereGeometry(10, 32, 16), skyMat()); s2.material.uniforms.uSun.value.copy(sunDir); es.add(s2);
    S.environment = pm.fromScene(es, .04).texture; S.environmentIntensity = .3 }
  S.add(new THREE.HemisphereLight('#6d7cb0', '#b8bdd0', .22));
  const sun = new THREE.DirectionalLight('#ffcfa8', 2.5); sun.position.copy(sunDir).multiplyScalar(6); sun.castShadow = true; sun.shadow.mapSize.set(4096, 4096); sun.shadow.radius = 5; sun.shadow.blurSamples = 16;
  Object.assign(sun.shadow.camera, { left: -2.2, right: 2.2, top: 2.2, bottom: -2.2, near: .5, far: 14 }); sun.shadow.bias = -.0004; sun.shadow.normalBias = .004; S.add(sun);
  const rim = new THREE.DirectionalLight('#a9bfff', 1.9); rim.position.set(-3.5, 2.6, -2.8); S.add(rim);
  const fill = new THREE.DirectionalLight('#8a9ad0', .22); fill.position.set(2.5, 1.2, 3.5); S.add(fill);
  /* ground */
  const gg = new THREE.PlaneGeometry(60, 60, 360, 360); gg.rotateX(-Math.PI / 2); const gp = gg.attributes.position;
  for (let i = 0; i < gp.count; i++) { const x = gp.getX(i), z = gp.getZ(i), r = Math.hypot(x, z); gp.setX(i, x * (1 + r * r * .01)); gp.setZ(i, z * (1 + r * r * .01)) }   /* denser near the wolf */
  for (let i = 0; i < gp.count; i++) gp.setY(i, snowH(gp.getX(i), gp.getZ(i))); gg.computeVertexNormals();
  const snow = new THREE.MeshStandardMaterial({ color: '#e4e9f3', roughness: .82 });
  snow.onBeforeCompile = sh => { sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vWP;').replace('#include <worldpos_vertex>', '#include <worldpos_vertex>\nvWP = (modelMatrix * vec4(transformed, 1.)).xyz;');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vWP;\n' + GLSL_HASH).replace('#include <opaque_fragment>', `{ vec3 fp, id; float d = nearest(vWP * 260., .8, fp, id);
      float gl = step(.985, id.x) * (1. - smoothstep(.12, .3, d)); outgoingLight += vec3(1., .9, .8) * gl * 1.6 * smoothstep(8., 1., length(vWP)); }
#include <opaque_fragment>`) };
  const ground = new THREE.Mesh(gg, snow); ground.receiveShadow = true; S.add(ground);
  /* forest in the fog */
  let s = 11; const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < 110; i++) { const a = -2.85 + rnd() * 2.9, d = 17 + rnd() * 35; const t = tree(3.5 + rnd() * 4.5, .8 + rnd() * .6, '#141d22', rnd); t.position.set(Math.cos(a) * d, snowH(0, 0) - .05, Math.sin(a) * d); t.rotation.y = rnd() * 6; S.add(t) }
  for (let i = 0; i < 10; i++) { const r = new THREE.Mesh(new THREE.DodecahedronGeometry(.2 + rnd() * .45, 1), new THREE.MeshStandardMaterial({ color: '#5a5a62', roughness: .95 })); const a = -2.6 + rnd() * 2.2, d = 3.5 + rnd() * 6;
    r.position.set(Math.cos(a) * d, -.05, Math.sin(a) * d); r.scale.y = .55; r.castShadow = r.receiveShadow = true; S.add(r) }
  /* falling snow */
  { const n = 1400, p = new Float32Array(n * 3); for (let i = 0; i < n; i++) { p[i * 3] = -4 + rnd() * 9; p[i * 3 + 1] = rnd() * 3; p[i * 3 + 2] = -5 + rnd() * 7.5 }
    const cv = document.createElement('canvas'); cv.width = cv.height = 64; const x = cv.getContext('2d'), gr = x.createRadialGradient(32, 32, 0, 32, 32, 32); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(.35, 'rgba(255,255,255,.5)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = gr; x.fillRect(0, 0, 64, 64);
    const pg = new THREE.BufferGeometry(); pg.setAttribute('position', new THREE.BufferAttribute(p, 3));
    S.add(new THREE.Points(pg, new THREE.PointsMaterial({ map: new THREE.CanvasTexture(cv), size: .014 * SS, sizeAttenuation: true, transparent: true, depthWrite: false, opacity: .8, color: '#dfe6ff' }))) }
  /* the wolf */
  const wolf = buildRealWolf(opt.grid || .0035); S.add(wolf); if (opt.nofur) wolf.children[1].visible = false;
  const heroCam = new THREE.PerspectiveCamera(24, W / Hh, .1, 120); heroCam.position.set(opt.cx ?? 2.9, opt.cy ?? .56, opt.cz ?? 2.35); heroCam.lookAt(...(opt.look || [.06, .52, -.02])); if (opt.fov) { heroCam.fov = opt.fov; heroCam.updateProjectionMatrix() }
  const camPos = heroCam.position.clone();
  for (const e of wolf.userData.eyes) { const o = new THREE.Vector3(...e.userData.out), to = camPos.clone().sub(e.position).normalize(); e.lookAt(e.position.clone().add(o.lerp(to, .6).normalize())) }   /* gaze toward the lens */
  const cat = new THREE.PointLight('#fff2e0', .25, 3, 2); cat.position.copy(camPos).add(new THREE.Vector3(0, .25, 0)); S.add(cat);   /* small catch-light */
  const out = document.createElement('canvas'); out.width = W; out.height = Hh; const o2 = out.getContext('2d'); o2.imageSmoothingQuality = 'high';
  const t1 = performance.now(); R.render(S, heroCam); const gl = R.getContext(), px = new Uint8Array(4); gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px);
  const heroMs = performance.now() - t1, info = { calls: R.info.render.calls, tris: R.info.render.triangles };
  o2.drawImage(R.domElement, 0, 0, W, Hh);
  /* inset: side view */
  if (opt.inset !== false) { const iw = 440, ih = 275, sideCam = new THREE.PerspectiveCamera(24, iw / ih, .1, 120); sideCam.position.set(.1, .58, 4.6); sideCam.lookAt(.1, .52, 0);
    R.setSize(iw * SS, ih * SS); R.render(S, sideCam); const ix = W - iw - 28, iy = Hh - ih - 28;
    o2.save(); o2.shadowColor = 'rgba(0,0,0,.45)'; o2.shadowBlur = 18; o2.fillStyle = '#000'; o2.fillRect(ix, iy, iw, ih); o2.restore(); o2.drawImage(R.domElement, ix, iy, iw, ih);
    o2.strokeStyle = 'rgba(235,240,255,.75)'; o2.lineWidth = 1.5; o2.strokeRect(ix + .5, iy + .5, iw - 1, ih - 1);
    o2.font = '600 13px system-ui, sans-serif'; o2.fillStyle = 'rgba(240,244,255,.85)'; o2.fillText('SIDE', ix + 12, iy + 22) }
  /* grade: vignette + fine grain */
  const vg = o2.createRadialGradient(W * .45, Hh * .5, Hh * .35, W * .5, Hh * .5, Hh * 1.0); vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(5,6,14,.5)'); o2.fillStyle = vg; o2.fillRect(0, 0, W, Hh);
  const im = o2.getImageData(0, 0, W, Hh), d = im.data; for (let i = 0; i < d.length; i += 4) { const n = (rnd() - .5) * 7; d[i] += n; d[i + 1] += n; d[i + 2] += n } o2.putImageData(im, 0, 0);
  return { url: out.toDataURL('image/png'), stats: { ...wolf.userData.stats, ...info, heroMs: Math.round(heroMs) }, canvas: out } }
