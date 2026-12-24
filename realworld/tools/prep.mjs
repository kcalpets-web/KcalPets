// ย่อโมเดล/ภาพสแกนจาก Poly Haven (CC0) ให้เบาพอสำหรับเว็บมือถือ
// ใช้: node prep.mjs <โฟลเดอร์ raw> <โฟลเดอร์ out>   (ต้องมี @gltf-transform/*, meshoptimizer, sharp ใน node_modules)
import { NodeIO, Document } from '@gltf-transform/core';
import { ALL_EXTENSIONS } from '@gltf-transform/extensions';
import { weld, prune, dedup, meshopt, simplifyPrimitive } from '@gltf-transform/functions';
import { MeshoptEncoder, MeshoptDecoder, MeshoptSimplifier } from 'meshoptimizer';
import sharp from 'sharp';
import fs from 'fs';
const [raw, out] = process.argv.slice(2);
await MeshoptEncoder.ready; await MeshoptDecoder.ready; await MeshoptSimplifier.ready;
const io = new NodeIO().registerExtensions(ALL_EXTENSIONS)
  .registerDependencies({ 'meshopt.encoder': MeshoptEncoder, 'meshopt.decoder': MeshoptDecoder });
let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;

// ตัดชิ้นใบ (กลุ่มสามเหลี่ยมที่ต่อกัน) ออกแบบสุ่ม แล้วขยายชิ้นที่เหลือชดเชย
function thin(prim, keep, grow) {
  const P = prim.getAttribute('POSITION').getArray().slice(), idx = prim.getIndices().getArray();
  const n = P.length / 3, par = new Int32Array(n).map((_, i) => i);
  const f = i => { while (par[i] !== i) i = par[i] = par[par[i]]; return i; };
  const at = new Map();
  for (let i = 0; i < n; i++) { const k = P[i*3] + ',' + P[i*3+1] + ',' + P[i*3+2]; const j = at.get(k); if (j === undefined) at.set(k, i); else par[f(i)] = f(j); }
  for (let i = 0; i < idx.length; i += 3) { par[f(idx[i])] = f(idx[i+1]); par[f(idx[i+1])] = f(idx[i+2]); }
  const isl = new Map();
  for (let i = 0; i < n; i++) { const r = f(i); let o = isl.get(r); if (!o) isl.set(r, o = { c: [0,0,0], n: 0, k: rnd() < keep }); o.n++; for (let a = 0; a < 3; a++) o.c[a] += P[i*3+a]; }
  for (let i = 0; i < n; i++) { const o = isl.get(f(i)); for (let a = 0; a < 3; a++) { const c = o.c[a] / o.n; P[i*3+a] = c + (P[i*3+a] - c) * grow; } }
  const ni = []; for (let i = 0; i < idx.length; i += 3) if (isl.get(f(idx[i])).k) ni.push(idx[i], idx[i+1], idx[i+2]);
  prim.getAttribute('POSITION').setArray(P); prim.getIndices().setArray(new Uint32Array(ni));
  return isl.size;
}
// สี + ช่องโปร่งใส (ต้นทาง 16 บิต) · เติมสีใบออกนอกขอบ กันขอบดำ · alpha ต่ำสุด 1 เพราะ webp ทิ้งสีของจุดที่โปร่งใสสนิท
async function cutout(src, al) {
  const { data: c, info } = await sharp(src).removeAlpha().raw().toBuffer({ resolveWithObject: true }), n = info.width * info.height;
  const a16 = await sharp(al).extractChannel(0).toColourspace('grey16').raw({ depth: 'ushort' }).toBuffer(), a = new Uint16Array(a16.buffer, a16.byteOffset, n);
  const pm = Buffer.alloc(n * 3), am = Buffer.alloc(n * 3); for (let i = 0; i < n; i++) for (let k = 0; k < 3; k++) { const o = a[i] > 40000 ? 1 : 0; pm[i*3+k] = c[i*3+k] * o; am[i*3+k] = 255 * o; }
  const raw = { raw: { width: info.width, height: info.height, channels: 3 } }, bl = b => sharp(b, raw).blur(9).raw({ depth: 'float' }).toBuffer().then(x => new Float32Array(x.buffer, x.byteOffset, n * 3));
  const [pb, ab] = await Promise.all([bl(pm), bl(am)]); let sum = [0,0,0], cnt = 0; for (let i = 0; i < n; i++) if (a[i] > 40000) { cnt++; for (let k = 0; k < 3; k++) sum[k] += c[i*3+k]; }
  const o = Buffer.alloc(n * 4); for (let i = 0; i < n; i++) { const w = a[i] / 65535; for (let k = 0; k < 3; k++) { const f = ab[i*3+k] > 3 ? pb[i*3+k] / ab[i*3+k] * 255 : sum[k] / cnt; const t = Math.min(1, w * 1.3); o[i*4+k] = Math.max(0, Math.min(255, c[i*3+k] * t + f * (1 - t))); } o[i*4+3] = Math.max(1, w * 255); }
  return sharp(o, { raw: { ...raw.raw, channels: 4 } });
}
const tris = p => p.getIndices().getCount() / 3;

const JOBS = {
  fir: { m: 'fir_sapling_medium', pick: /_[ab]_LOD0/, target: { branches: 9000, branches_dead: 3500, twigs: 60000 }, thin: { twigs: [.3, 1.75] } },
  firLow: { m: 'fir_sapling_medium', pick: /_[ab]_LOD0/, target: { branches: 2500, branches_dead: 600, twigs: 15000 }, thin: { twigs: [.1, 2.7] } },
  fern: { m: 'fern_02' },
  // รุ่นเบา (bare = ไม่มีภาพในไฟล์ ใช้วัสดุร่วมกับรุ่นเต็ม)
  firFar: { m: 'fir_sapling_medium', pick: /_[ab]_LOD0/, bare: 1, target: { branches: 500, branches_dead: 100, twigs: 7500 }, thin: { twigs: [.042, 3.6] }, err: .5 },
  fernLo: { m: 'fern_02', bare: 1, target: 340, err: .5 },
  grassALo: { m: 'grass_medium_01', pick: /(tall_|mid_b|small_)/, bare: 1, target: 90, thin: { '*': [.45, 1.3] }, err: .5 },
  grassBLo: { m: 'grass_medium_02', bare: 1, target: 160, thin: { '*': [.5, 1.2] }, err: .5 },
  rocksLo: { m: 'rock_moss_set_01', bare: 1, target: 1500 },
  rocksA: { m: 'rock_moss_set_01', res: '2k', target: 7000 },
  rocksB: { m: 'rock_moss_set_02', res: '2k', target: 4000 },
  log: { m: 'dead_tree_trunk_02', target: 14000 },
  stump: { m: 'tree_stump_01', target: 9000 },
  roots: { m: 'root_cluster_01', target: 22000 },
  grassA: { m: 'grass_medium_01', pick: /(tall_|mid_b|small_)/ },
  grassB: { m: 'grass_medium_02' },
  shrub: { m: 'shrub_02' },
  flower: { m: 'celandine_01', pick: /_[abe]_/ },
  sticks: { m: 'dry_branches_medium_01', target: 1200 },
  bark: { m: 'bark_debris_01', target: 900 },
  // ของในเกม + ร้าน (size = ขนาดภาพ)
  chest: { m: 'treasure_chest', target: 3500, size: 768 }, vase: { m: 'antique_ceramic_vase_01', target: 5000, size: 768 }, cat: { m: 'concrete_cat_statue', target: 5000, size: 768 },
  table: { m: 'wooden_table_02', size: 512 }, lantern: { m: 'wooden_lantern_01', target: 3000, size: 512 }, barrel: { m: 'wine_barrel_01', target: 2500, size: 512 }, crate: { m: 'wooden_crate_02', target: 2500, size: 512 }, register: { m: 'CashRegister_01', target: 4000, size: 512 },
};
const only = process.env.ONLY?.split(',');
for (const [name, j] of Object.entries(JOBS)) {
  if (only && !only.includes(name)) continue;
  const dir = `${raw}/m/${j.m}`, doc = await io.read(`${dir}/${j.m}_1k.gltf`), root = doc.getRoot();
  for (const nd of root.listNodes()) if (nd.getMesh() && j.pick && !j.pick.test(nd.getName())) { nd.getMesh().dispose(); nd.dispose(); }
  await doc.transform(prune(), weld());
  let rep = [];
  for (const me of root.listMeshes()) for (const p of me.listPrimitives()) {
    const mat = p.getMaterial().getName().replace(j.m + '_', ''), a = tris(p);
    let isl = ''; const th = j.thin?.[mat] || j.thin?.['*']; if (th) isl = 'islands ' + thin(p, ...th);
    const t = typeof j.target === 'number' ? j.target : j.target?.[mat];
    if (t && tris(p) > t) simplifyPrimitive(p, { simplifier: MeshoptSimplifier, ratio: t / tris(p), error: j.err || (mat === 'twigs' ? .05 : .02) });
    p.setAttribute('TANGENT', null);
    rep.push(`${mat} ${a}->${tris(p)} ${isl}`);
  }
  if (j.bare) for (const t of root.listTextures()) t.dispose();
  // รวมช่องโปร่งใสเข้ากับภาพสี · webp
  for (const tx of root.listTextures()) {
    const uri = tx.getURI(), base = uri.split('/').pop().replace(/_1k\.\w+$/, ''), stem = base.replace(/_(diff|nor_gl|arm|rough)$/, '');
    let src = `${dir}/${uri}`; if (j.res) src = `${dir}/textures/${base}_${j.res}.jpg`;
    let im = sharp(src); const al = `${dir}/textures/${stem}_alpha_1k.png`; let alpha = false;
    if (/_diff$/.test(base) && fs.existsSync(al)) { im = await cutout(src, al); alpha = true; }
    if (/_(arm|rough)$/.test(base)) im = im.resize(j.size ? 256 : 512); else if (j.size) im = im.resize(j.size);
    tx.setImage(new Uint8Array(await im.webp({ quality: /nor/.test(base) ? 82 : 80, alphaQuality: 90 }).toBuffer())).setMimeType('image/webp').setURI(base + '.webp');
    if (alpha) for (const m of root.listMaterials()) if (m.getBaseColorTexture() === tx) m.setAlphaMode('MASK').setAlphaCutoff(.4).setDoubleSided(true);
  }
  await doc.transform(prune({ keepAttributes: !!j.bare }), dedup(), meshopt({ encoder: MeshoptEncoder, level: 'medium' }));
  await io.write(`${out}/${name}.glb`, doc);
  console.log(name, (fs.statSync(`${out}/${name}.glb`).size / 1e6).toFixed(2) + 'MB', rep.join(' | '));
}
if (!only || only.includes('tex')) {
  for (const t of ['forrest_ground_01', 'forest_leaves_03', 'ganges_river_pebbles', 'bark_brown_02', 'weathered_brown_planks']) for (const k of ['diff', 'nor_gl', 'arm']) {
    let im = sharp(`${raw}/t/${t}_${k}.jpg`); if (k === 'arm') im = im.resize(512);
    await im.webp({ quality: 80 }).toFile(`${out}/${t}_${k}.webp`);
  }
  fs.copyFileSync(`${raw}/h/forest_slope.hdr`, `${out}/sky.hdr`);
}
