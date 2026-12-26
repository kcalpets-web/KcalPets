// ชนตามรูปทรงจริง: หินและโคนต้นไม้แต่ละก้อนมีเส้นขอบรอบตัว (32 ทิศ) วัดจากโมเดลที่ความสูงระดับตัวเรด คำนวณครั้งแรกที่เข้าใกล้
import * as THREE from 'three';
import { height, makeSolids } from './world.js';
const rockSet = makeSolids();
const N = 32, LO = .05, HI = .42, TAU = Math.PI * 2, d = new THREE.Object3D(), M = new THREE.Matrix4(), v = new THREE.Vector3();
// จุดกันชนบนตัวเรด [ระยะไปข้างหน้า, รัศมี, ก้าวขึ้นได้สูงแค่ไหน] : หัว สะโพก ลำตัว
export const POINTS = [[.17, .10, .27], [-.12, .09, .40], [0, .12, .16]];
// จับคู่ของแข็งแต่ละชิ้นกับโมเดลที่วางตำแหน่งเดียวกัน
export function link(solid, hits) { const m = new Map(); for (const [variant, list] of hits) for (const e of list) m.set(e.x + ',' + e.z, { variant, e }); for (const o of solid.all) { const q = m.get(o[0] + ',' + o[1]); if (q) { o[4] = q; q.solid = true; if (!o[3]) rockSet.push(o); } } for (const q of m.values()) if (!q.solid) rockSet.push([q.e.x, q.e.z, 0, 0, q]); /* ก้อนเล็ก: เหยียบได้ ไม่ขวาง */ }
function outline({ variant, e }) {
  d.position.set(e.x, e.y, e.z); d.rotation.set(e.rx || 0, e.ry || 0, e.rz || 0, 'YXZ'); d.scale.set(e.s, e.s * (e.sy || 1), e.s); d.updateMatrix();
  const h = height(e.x, e.z), gx = (height(e.x + .4, e.z) - height(e.x - .4, e.z)) / .8, gz = (height(e.x, e.z + .4) - height(e.x, e.z - .4)) / .8, out = []; let top = -1e9;
  for (const p of variant.parts) { M.multiplyMatrices(d.matrix, p.x); const P = p.g.attributes.position, I = p.g.index, n = P.count, W = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) { v.fromBufferAttribute(P, i).applyMatrix4(M); W[i * 3] = v.x; W[i * 3 + 1] = v.y - h - (v.x - e.x) * gx - (v.z - e.z) * gz; W[i * 3 + 2] = v.z; if (v.y > top) top = v.y; }
    const T = I ? I.count : n, at = i => (I ? I.getX(i) : i) * 3; for (let i = 0; i < T; i += 3) for (let k = 0; k < 3; k++) { const a = at(i + k), b = at(i + (k + 1) % 3), ya = W[a + 1], yb = W[b + 1]; if ((ya < LO && yb < LO) || (ya > HI && yb > HI)) continue;
      let t0 = 0, t1 = 1; const dy = yb - ya; if (Math.abs(dy) > 1e-6) { const u = (LO - ya) / dy, w = (HI - ya) / dy; t0 = Math.max(0, Math.min(u, w)); t1 = Math.min(1, Math.max(u, w)); } const dx = W[b] - W[a], dz = W[b + 2] - W[a + 2], c = Math.max(1, Math.ceil(Math.hypot(dx, dz) * (t1 - t0) / .06)); for (let j = 0; j <= c; j++) { const t = t0 + (t1 - t0) * j / c; out.push(W[a] + dx * t, W[a + 2] + dz * t); } } }
  if (!out.length) return null; let x0 = 1e9, x1 = -1e9, z0 = 1e9, z1 = -1e9; for (let i = 0; i < out.length; i += 2) { x0 = Math.min(x0, out[i]); x1 = Math.max(x1, out[i]); z0 = Math.min(z0, out[i + 1]); z1 = Math.max(z1, out[i + 1]); }
  const x = (x0 + x1) / 2, z = (z0 + z1) / 2, R = new Float32Array(N); let max = 0; for (let i = 0; i < out.length; i += 2) { const a = out[i] - x, b = out[i + 1] - z, q = Math.hypot(a, b), k = Math.round((Math.atan2(b, a) / TAU + 1) * N) % N; if (q > R[k]) R[k] = q; if (q > max) max = q; }
  for (let k = 0; k < N; k++) if (!R[k]) { let a = 1, b = 1; while (a < N && !R[(k + N - a) % N]) a++; while (b < N && !R[(k + b) % N]) b++; R[k] = -((R[(k + N - a) % N] || 0) * b + (R[(k + b) % N] || 0) * a) / (a + b); } for (let k = 0; k < N; k++) R[k] = Math.abs(R[k]);
  return { x, z, R, max, top }; }
export const shape = o => o[4] ? (o[4].o === undefined ? o[4].o = outline(o[4]) : o[4].o) : undefined;
const rad = (S, a) => { const f = (a / TAU + 1) * N % N, i = Math.floor(f), t = f - i; return S.R[i] * (1 - t) + S.R[(i + 1) % N] * t; };
// จุดนี้อยู่ในหินไหม (เผื่อระยะ m) ใช้กับกล้อง
export const inside = (S, x, y, z, m) => { const a = x - S.x, b = z - S.z, l = Math.hypot(a, b); return y < S.top + m && l < S.max + m && l < rad(S, Math.atan2(b, a)) + m; };
// ---- ผิวบนของหิน: ตารางความสูงมองจากข้างบน สร้างครั้งแรกที่เหยียบ/เข้าใกล้ ----
const reach = o => o[4].variant.size ? Math.hypot(o[4].variant.size.x, o[4].variant.size.z) * .55 * o[4].e.s + .1 : 3;
function field(o) { const q = o[4]; if (q.f !== undefined) return q.f; const { variant, e } = q; d.position.set(e.x, e.y, e.z); d.rotation.set(e.rx || 0, e.ry || 0, e.rz || 0, 'YXZ'); d.scale.set(e.s, e.s * (e.sy || 1), e.s); d.updateMatrix(); const parts = []; let x0 = 1e9, x1 = -1e9, z0 = 1e9, z1 = -1e9;
  for (const p of variant.parts) { M.multiplyMatrices(d.matrix, p.x); const P = p.g.attributes.position, W = new Float32Array(P.count * 3); for (let i = 0; i < P.count; i++) { v.fromBufferAttribute(P, i).applyMatrix4(M); W[i * 3] = v.x; W[i * 3 + 1] = v.y; W[i * 3 + 2] = v.z; if (v.x < x0) x0 = v.x; if (v.x > x1) x1 = v.x; if (v.z < z0) z0 = v.z; if (v.z > z1) z1 = v.z; } parts.push([W, p.g.index, P.count]); }
  const c = Math.min(.08, Math.max(.025, Math.max(x1 - x0, z1 - z0) / 48)); x0 -= c; z0 -= c; const nx = Math.ceil((x1 - x0) / c) + 2, nz = Math.ceil((z1 - z0) / c) + 2, H = new Float32Array(nx * nz).fill(-1e9);
  for (const [W, I, n] of parts) { const T = I ? I.count : n; for (let i = 0; i < T; i += 3) { const a = (I ? I.getX(i) : i) * 3, b = (I ? I.getX(i + 1) : i + 1) * 3, k = (I ? I.getX(i + 2) : i + 2) * 3, ax = (W[a] - x0) / c, az = (W[a + 2] - z0) / c, bx = (W[b] - x0) / c, bz = (W[b + 2] - z0) / c, kx = (W[k] - x0) / c, kz = (W[k + 2] - z0) / c, D = (bz - kz) * (ax - kx) + (kx - bx) * (az - kz); if (Math.abs(D) < 1e-7) continue;
    for (let j = Math.max(0, Math.ceil(Math.min(az, bz, kz) - .01)); j <= Math.max(az, bz, kz) + .01 && j < nz; j++) for (let m = Math.max(0, Math.ceil(Math.min(ax, bx, kx) - .01)); m <= Math.max(ax, bx, kx) + .01 && m < nx; m++) { const u = ((bz - kz) * (m - kx) + (kx - bx) * (j - kz)) / D, w = ((kz - az) * (m - kx) + (ax - kx) * (j - kz)) / D; if (u < -.01 || w < -.01 || u + w > 1.01) continue; const y = W[a + 1] * u + W[b + 1] * w + W[k + 1] * (1 - u - w); if (y > H[j * nx + m]) H[j * nx + m] = y; } } }
  for (let j = 0; j < nz; j++) for (let m = 0; m < nx; m++) { const g = height(x0 + m * c, z0 + j * c); if (H[j * nx + m] < g - .02) H[j * nx + m] = g - .02; } return q.f = { x0, z0, c, nx, nz, H }; }
// ความสูงผิวบนของหินก้อน o ที่จุดนี้ (นอกก้อน = -1e9)
export function topOf(o, x, z) { const R = reach(o); if (Math.abs(x - o[0]) > R || Math.abs(z - o[1]) > R) return -1e9; const F = field(o), a = (x - F.x0) / F.c, b = (z - F.z0) / F.c, i = Math.floor(a), j = Math.floor(b); if (i < 0 || j < 0 || i >= F.nx - 1 || j >= F.nz - 1) return -1e9; const s = a - i, t = b - j, k = j * F.nx + i, H = F.H; return (H[k] * (1 - s) + H[k + 1] * s) * (1 - t) + (H[k + F.nx] * (1 - s) + H[k + F.nx + 1] * s) * t; }
let nearL = [], nearX = 1e9, nearZ = 0;
// ผิวหินสูงสุดที่ไม่เกิน max (ก้อนเล็กเหยียบได้ถ้าไม่เกิน low)
export function rockTop(x, z, max = 1e9, low = max) { if (Math.hypot(x - nearX, z - nearZ) > .8) { nearX = x; nearZ = z; nearL = []; rockSet.near(x, z, o => { const R = reach(o) + 1; if (Math.abs(x - o[0]) < R && Math.abs(z - o[1]) < R) nearL.push(o); }); } let y = -1e9; for (const o of nearL) { const h = topOf(o, x, z); if (h > y && h <= (o[2] ? max : low)) y = h; } return y; }
// ดันวงกลมรัศมี r ออกจากของแข็งรอบตัว คืนตำแหน่งใหม่
// pass(o, S, x, z) = true คือก้าวขึ้น/ข้ามก้อนนี้ได้ ไม่ต้องดัน
export function push(solid, x, z, r, pass) { solid.near(x, z, o => { const S = shape(o); if (S === null) return; /* จมดินหมด */ const cx = S ? S.x : o[0], cz = S ? S.z : o[1], dx = x - cx || 1e-3, dz = z - cz, l = Math.hypot(dx, dz); if (l > (S ? S.max : o[2] * .8) + r) return; if (!S) { const q = o[2] * .8 + r; x = cx + dx / l * q; z = cz + dz / l * q; return; }
    const a = Math.atan2(dz, dx), R = rad(S, a), g = Math.max(-1, Math.min(1, (rad(S, a + .15) - rad(S, a - .15)) / .3 / Math.max(R, .05))), c = 1 / Math.sqrt(1 + g * g), pen = (R + r / c - l) * c; if (pen <= 0 || (pass && !o[3] && pass(o, S, x, z, pen))) return; const ux = dx / l, uz = dz / l; x += (ux + uz * g) * c * pen; z += (uz - ux * g) * c * pen; }); return [x, z]; }

// หินก้อนที่ผิวบนสูงสุดตรงจุดนี้
export function rockAt(x, z) { let b = null, y = -1e9; rockTop(x, z); for (const o of nearL) { const h = topOf(o, x, z); if (h > y) { y = h; b = o; } } return b; }
