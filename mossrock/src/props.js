/* มอสบนหิน — วัสดุอื่นนอกจากหิน: กิ่งไม้ ขอนไม้ ไม้ลอยน้ำ หินแผ่น หินทรงสูง (v0.6) · ปูนปั้นญี่ปุ่น (v0.7)
   ต้นแบบภาพ: tools/art/materials.html · ใช้ชั้นมอสเดียวกับหิน (real.js mossLayer) · makeRealProp({seed,kind,species}).set(...) แบบเดียวกับ makeRealRock */
import { THREE, C, dice, fbm, SPECIES, mossLayer } from './real.js';
const UP = new THREE.Vector3(0, 1, 0);
/* ---------- เปลือกไม้ ---------- */
function barkMat(lo, hi, seed, vert = 1) {   /* ร่องเปลือกตามยาว */
  const c = document.createElement('canvas'); c.width = 512; c.height = 512; const g = c.getContext('2d'), r = dice(seed);
  g.fillStyle = lo; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 420; i++) { const x = r() * 512; g.strokeStyle = r() < .55 ? hi : 'rgba(20,12,6,.5)'; g.globalAlpha = .15 + r() * .35; g.lineWidth = 1 + r() * 5; g.beginPath(); g.moveTo(x, r() * 512); g.lineTo(x + (r() - .5) * 14, r() * 512); g.stroke() }
  g.globalAlpha = 1; const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(2, vert);
  const bump = new THREE.CanvasTexture(c); bump.wrapS = bump.wrapT = THREE.RepeatWrapping; bump.repeat.copy(t.repeat);
  return new THREE.MeshPhysicalMaterial({ map: t, bumpMap: bump, bumpScale: 3, roughness: .95 });
}
/* ท่อตามเส้นโค้ง · รัศมีเรียวลง · ผิวขรุขระ */
function limb(points, r0, r1, seed, rough = .18) {
  const curve = new THREE.CatmullRomCurve3(points.map(p => new THREE.Vector3(...p))), seg = 140, rad = 18;
  const g = new THREE.TubeGeometry(curve, seg, 1, rad, false), p = g.attributes.position, fr = curve.computeFrenetFrames(seg, false), v = new THREE.Vector3();
  for (let i = 0; i <= seg; i++) { const t = i / seg, c = curve.getPointAt(t), rr = r0 + (r1 - r0) * t;
    for (let j = 0; j <= rad; j++) { const k = i * (rad + 1) + j; v.fromBufferAttribute(p, k).sub(c); const ang = j / rad * 6.28;
      const n = 1 + rough * (fbm(Math.cos(ang) * 1.5 + seed, Math.sin(ang) * 1.5, t * 6, 3) - .5) + .08 * Math.sin(ang * 9 + t * 4);
      v.normalize().multiplyScalar(rr * n).add(c); p.setXYZ(k, v.x, v.y, v.z) } }
  g.computeVertexNormals(); return g;
}
const cap = (mesh, pt, dir, r, mat) => { const m = new THREE.Mesh(new THREE.CircleGeometry(r, 24), mat); m.position.set(...pt); m.lookAt(new THREE.Vector3(...pt).add(new THREE.Vector3(...dir))); m.castShadow = true; return m };
const ringsMat = (() => { const c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d'); g.fillStyle = '#c9a46e'; g.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 18; i++) { g.strokeStyle = `rgba(110,70,35,${.25 + (i % 3) * .1})`; g.lineWidth = 2; g.beginPath(); g.ellipse(128 + i * .6, 126, 8 + i * 6.6, 8 + i * 6.4, 0, 0, 6.28); g.stroke() }
  g.strokeStyle = '#5b3a20'; g.lineWidth = 14; g.beginPath(); g.arc(128, 128, 124, 0, 6.28); g.stroke();
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return new THREE.MeshPhysicalMaterial({ map: t, roughness: .9 }) })();


/* ---------- ปูนปั้น ---------- */
function cementMat(seed, aged) { return new THREE.MeshPhysicalMaterial({ vertexColors: true, roughness: .97 }) }
function cement(geo, seed, aged) {   /* ผิวปูนมือปั้น: ขยับจุดตามนอยส์ · สีเทา จุดทราย คราบดำไหลลงจากขอบบน และคราบดินด้านล่าง */
  const g = geo.index ? geo.toNonIndexed() : geo; g.computeVertexNormals(); const p = g.attributes.position, nm = g.attributes.normal, v = new THREE.Vector3(), cl = [], cc = new THREE.Color(), r = dice(seed + 3);
  for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i); const n = fbm(v.x * 9 + seed, v.y * 9, v.z * 9, 3) - .5; p.setXYZ(i, v.x + nm.getX(i) * n * .012, v.y + nm.getY(i) * n * .012, v.z + nm.getZ(i) * n * .012);
    if (aged) { cc.set('#8d8a82').lerp(C('#bdb9ae'), fbm(v.x * 4 + seed, v.y * 4, v.z * 4, 4) * 1.1); const streak = fbm(v.x * 14 + seed, v.y * 1.2, v.z * 14, 3); if (streak > .55) cc.lerp(C('#4d4a42'), (streak - .55) * 1.6); cc.lerp(C('#5b5246'), Math.max(0, .5 - v.y * 4) * .6) }
    else { cc.set('#cfccc3').lerp(C('#e6e3da'), fbm(v.x * 4 + seed, v.y * 4, v.z * 4, 4)) }
    if (r() > .9) cc.multiplyScalar(.85); cl.push(cc.r, cc.g, cc.b) }
  g.setAttribute('color', new THREE.Float32BufferAttribute(cl, 3)); g.computeVertexNormals(); return g;
}
/* ---------- วัสดุ 5 แบบ ---------- */
function build(kind, seed = 1, fresh = false) {
  const grp = new THREE.Group(), add = (geo, mat) => { const m = new THREE.Mesh(geo, mat); m.castShadow = m.receiveShadow = true; grp.add(m); return m }, body = [];
  if (kind === 'branch') {   /* กิ่งไม้: กิ่งหลักพาดเฉียง + กิ่งแขนง */
    const bm = barkMat('#5d4532', '#8b6b4d', seed, 3);
    body.push(add(limb([[-.75, .07, .1], [-.3, .1, .02], [.15, .2, -.05], [.6, .42, -.1], [.82, .58, -.12]], .075, .04, seed), bm));
    body.push(add(limb([[.05, .16, -.03], [.2, .3, .18], [.32, .46, .3]], .04, .02, seed + 3), bm));
    body.push(add(limb([[-.45, .08, .07], [-.55, .2, -.15], [-.58, .3, -.28]], .035, .018, seed + 5), bm));
    grp.add(cap(null, [.82, .58, -.12], [.6, .6, -.05], .04, ringsMat));
  } else if (kind === 'log') {   /* ขอนไม้: ท่อนหนานอนราบ ปลายตัดเห็นวงปี · มีโพรงด้านหน้า */
    const bm = barkMat('#4e3a2a', '#7d5e43', seed, 2);
    body.push(add(limb([[-.62, .26, 0], [-.2, .28, .02], [.2, .27, -.01], [.62, .25, 0]], .27, .25, seed, .12), bm));
    grp.add(cap(null, [-.64, .26, 0], [-1, 0, 0], .265, ringsMat), cap(null, [.64, .25, 0], [1, 0, 0], .245, ringsMat));
    const hole = new THREE.Mesh(new THREE.CircleGeometry(.09, 20), new THREE.MeshBasicMaterial({ color: '#1c130c' })); hole.position.set(.2, .3, .262); hole.scale.set(1.3, .8, 1); hole.rotation.x = -.15; grp.add(hole);
  } else if (kind === 'drift') {   /* ไม้ลอยน้ำ/รากไม้: ทรงบิด สีเทาเงิน ผิวเรียบ */
    const bm = barkMat('#8b8378', '#c9c1b2', seed, 2); bm.bumpScale = 1.2;
    body.push(add(limb([[-.7, .06, .15], [-.35, .1, .05], [-.05, .22, -.1], [.1, .5, -.05], [.05, .8, .08], [-.12, 1.0, .1]], .09, .035, seed, .35), bm));
    body.push(add(limb([[-.08, .26, -.08], [.3, .38, -.12], [.55, .62, -.02], [.72, .7, .12]], .05, .02, seed + 2, .3), bm));
    body.push(add(limb([[-.4, .08, .07], [-.5, .16, -.25], [-.38, .3, -.42]], .045, .02, seed + 4, .3), bm));
    body.push(add(limb([[.02, .56, -.04], [-.25, .66, -.12], [-.42, .78, -.06]], .035, .016, seed + 6, .3), bm));
  } else if (kind === 'slate') {   /* หินแผ่น: แผ่นบางซ้อน 3 ชั้น เห็นชั้นหิน */
    const r = dice(seed);
    for (let i = 0; i < 3; i++) { const w = .62 - i * .14, d = .46 - i * .1, h = .07 + r() * .03, g = new THREE.BoxGeometry(w * 2, h, d * 2, 40, 4, 30), p = g.attributes.position, v = new THREE.Vector3(), cl = [], cc = new THREE.Color();
      for (let k = 0; k < p.count; k++) { v.fromBufferAttribute(p, k); const e = 1 + .14 * (fbm(v.x * 2 + i * 9, v.z * 2, i, 3) - .5);
        const ex = Math.abs(v.x) > w * .99 || Math.abs(v.z) > d * .99; v.x *= e; v.z *= e; v.y += .025 * fbm(v.x * 4, v.z * 4 + i, 1, 2) + (ex ? -.01 : 0); p.setXYZ(k, v.x, v.y, v.z);
        cc.set(Math.abs(v.y) < h * .3 ? '#3c4247' : '#5a6268').lerp(C('#8c949a'), fbm(v.x * 5, v.y * 30, v.z * 5, 3) * .7); cl.push(cc.r, cc.g, cc.b) }
      g.setAttribute('color', new THREE.Float32BufferAttribute(cl, 3)); g.computeVertexNormals();
      const m = add(g, new THREE.MeshPhysicalMaterial({ vertexColors: true, roughness: .8 })); m.position.set((r() - .5) * .18 + i * .06, .045 + i * .085, (r() - .5) * .12 - i * .03); m.rotation.y = (r() - .5) * .7; body.push(m) }
  } else if (kind === 'pillar') {   /* หินทรงสูง: ยอดเขาจิ๋ว ร่องแนวตั้ง เส้นแร่ขาว */
    const g = new THREE.CylinderGeometry(1, 1, 1, 64, 60), p = g.attributes.position, v = new THREE.Vector3(), cl = [], cc = new THREE.Color();
    for (let k = 0; k < p.count; k++) { v.fromBufferAttribute(p, k); const t = v.y + .5, ang = Math.atan2(v.z, v.x), taper = .26 * (1 - t * .62) * (1 + .3 * (fbm(Math.cos(ang) * 2 + seed, t * 3, Math.sin(ang) * 2, 4) - .5)) * (1 + .12 * Math.sin(ang * 7 + t * 3));
      const rr = Math.hypot(v.x, v.z) > .01 ? taper : 0, y = t * 1.05 * (1 + .1 * Math.sin(ang * 2 + seed)) + (t > .99 ? .04 * fbm(v.x * 9, 1, v.z * 9, 2) : 0);
      p.setXYZ(k, Math.cos(ang) * rr * (1 + .12 * Math.cos(ang)), y, Math.sin(ang) * rr * .85);
      cc.set('#7d807c').lerp(C('#c9c8bf'), fbm(ang * 2, t * 8, seed, 3) * 1.1); if (Math.abs(Math.sin(t * 9 + ang * 1.5 + fbm(ang, t * 3, 2, 2) * 3)) < .05) cc.set('#ddd8cc'); cl.push(cc.r, cc.g, cc.b) }
    g.setAttribute('color', new THREE.Float32BufferAttribute(cl, 3)); g.computeVertexNormals();
    body.push(add(g, new THREE.MeshPhysicalMaterial({ vertexColors: true, roughness: .85 })));
  } else if (['house', 'bridge', 'stupa', 'toro', 'torii', 'sekito', 'hokora', 'taiko'].includes(kind)) {   /* ปูนปั้น: ผิวหยาบมือปั้น สีเทา คราบน้ำ/ดินด้านล่าง · ?aged=0 = ปูนใหม่ สีสว่าง ไม่มีคราบ */
    const aged = !fresh, CM = cementMat(seed, aged), add2 = (geo, x, y, z, ry = 0) => { const m = add(cement(geo, seed + body.length, aged), CM); m.position.set(x, y, z); m.rotation.y = ry; body.push(m); return m };
    const dark = new THREE.MeshPhysicalMaterial({ color: '#1f1b17', roughness: 1 }), hole = (w, h, x, y, z) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, .02), dark); m.position.set(x, y, z); grp.add(m) };
    if (kind === 'house') {   /* บ้านจิ๋ว: ฐานยก · ผนัง · หลังคาจั่วยื่น · ประตู หน้าต่าง */
      add2(new THREE.BoxGeometry(.86, .08, .62, 16, 2, 12), 0, .04, 0);
      add2(new THREE.BoxGeometry(.66, .42, .44, 16, 10, 12), 0, .29, 0);
      const sh = new THREE.Shape([new THREE.Vector2(-.46, 0), new THREE.Vector2(.46, 0), new THREE.Vector2(0, .3)]), rg = new THREE.ExtrudeGeometry(sh, { depth: .6, bevelEnabled: false, steps: 8 }); rg.translate(0, 0, -.3);
      add2(rg, 0, .49, 0);
      add2(new THREE.BoxGeometry(.12, .1, .5, 4, 3, 10), 0, .82, 0);   /* สันหลังคา */
      hole(.13, .22, -.12, .19, .225); hole(.12, .11, .16, .32, .225);
      add2(new THREE.BoxGeometry(.3, .04, .14, 8, 1, 4), -.12, .02, .36);   /* บันไดหน้าบ้าน */
    } else if (kind === 'bridge') {   /* สะพานโค้ง: ช่องโค้งครึ่งวงกลม · ราวสะพาน */
      const sh = new THREE.Shape(); sh.moveTo(-.7, 0); sh.lineTo(-.7, .18); sh.quadraticCurveTo(0, .52, .7, .18); sh.lineTo(.7, 0); sh.lineTo(.36, 0); sh.absarc(0, 0, .36, 0, Math.PI, false); sh.lineTo(-.7, 0);
      const g = new THREE.ExtrudeGeometry(sh, { depth: .34, bevelEnabled: true, bevelSize: .015, bevelThickness: .015, bevelSegments: 2, curveSegments: 24, steps: 6 }); g.translate(0, 0, -.17);
      add2(g, 0, 0, 0);
      for (const z of [-.15, .15]) for (let i = 0; i <= 6; i++) { const x = -.6 + i * .2, t = (x + .7) / 1.4, y = .18 + .68 * t * (1 - t) + .015; add2(new THREE.BoxGeometry(.04, .1, .04, 2, 3, 2), x, y + .05, z) }
    } else if (kind === 'toro') {   /* ตะเกียงหินญี่ปุ่น (แบบคาสุงะ): ฐาน 6 เหลี่ยม · เสา · แท่น · ช่องไฟ · หลังคาร่ม · ยอดเม็ดแก้ว */
      const hex = (r0, r1, h, y) => add2(new THREE.CylinderGeometry(r1, r0, h, 6, 3), 0, y + h / 2, 0);
      hex(.17, .15, .06, 0); hex(.07, .09, .04, .06); add2(new THREE.CylinderGeometry(.05, .055, .3, 16, 8), 0, .25, 0); hex(.1, .15, .07, .4);
      hex(.1, .1, .15, .47); for (const a of [0, Math.PI]) { const m = new THREE.Mesh(new THREE.BoxGeometry(.07, .08, .02), dark); m.position.set(Math.sin(a) * .088, .55, Math.cos(a) * .088); m.rotation.y = a; grp.add(m) }
      add2(new THREE.ConeGeometry(.23, .11, 6, 3), 0, .675, 0); add2(new THREE.CylinderGeometry(.215, .23, .025, 6, 1), 0, .615, 0);
      add2(new THREE.SphereGeometry(.035, 16, 12), 0, .75, 0); add2(new THREE.ConeGeometry(.022, .05, 12), 0, .795, 0);
    } else if (kind === 'torii') {   /* โทริอิหิน: เสา 2 ต้นเอียงเข้านิด · คานบนแอ่นปลายงอน (คาซากิ) · คานล่าง (นูกิ) · ฐานหิน */
      for (const x of [-.27, .27]) { const m = add2(new THREE.CylinderGeometry(.032, .04, .62, 16, 10), x, .33, 0); m.rotation.z = x * .08; add2(new THREE.CylinderGeometry(.06, .065, .04, 16), x, .02, 0) }
      const sh = new THREE.Shape(); sh.moveTo(-.48, .05); sh.quadraticCurveTo(0, -.01, .48, .05); sh.lineTo(.47, .1); sh.quadraticCurveTo(0, .04, -.47, .1); sh.lineTo(-.48, .05);
      const kg = new THREE.ExtrudeGeometry(sh, { depth: .08, bevelEnabled: false, steps: 2, curveSegments: 16 }); kg.translate(0, 0, -.04); add2(kg, 0, .6, 0);
      add2(new THREE.BoxGeometry(.74, .05, .06, 12, 2, 2), 0, .63, 0); add2(new THREE.BoxGeometry(.72, .04, .045, 12, 2, 2), 0, .49, 0); add2(new THREE.BoxGeometry(.04, .1, .04, 2, 3, 2), 0, .56, 0);
    } else if (kind === 'sekito') {   /* เจดีย์หินญี่ปุ่น 5 ชั้น: ฐาน · ตัวเรือน · หลังคาปิรามิดแบน 5 ชั้น · ยอดวงแหวน */
      add2(new THREE.BoxGeometry(.3, .07, .3, 6, 2, 6), 0, .035, 0); add2(new THREE.BoxGeometry(.2, .14, .2, 4, 3, 4), 0, .14, 0); let y = .21;
      for (let i = 0; i < 5; i++) { const w = .3 - i * .035, rf = new THREE.ConeGeometry(w * .75, .07, 4, 2); rf.rotateY(Math.PI / 4); add2(rf, 0, y + .035, 0); add2(new THREE.BoxGeometry(w * 1.04, .02, w * 1.04, 4, 1, 4), 0, y + .01, 0);
        y += .07; if (i < 4) { add2(new THREE.BoxGeometry(.14 - i * .015, .05, .14 - i * .015, 3, 2, 3), 0, y + .02, 0); y += .045 } }
      add2(new THREE.CylinderGeometry(.015, .02, .14, 12, 6), 0, y + .07, 0); for (let k = 0; k < 4; k++) add2(new THREE.TorusGeometry(.024 - k * .003, .006, 6, 16).rotateX(Math.PI / 2), 0, y + .03 + k * .025, 0); add2(new THREE.SphereGeometry(.022, 12, 8), 0, y + .15, 0);
    } else if (kind === 'hokora') {   /* ศาลเจ้าจิ๋ว: ฐานหิน 2 ชั้น · ตัวศาล · ประตูมืด · หลังคาจั่วยื่น */
      add2(new THREE.BoxGeometry(.5, .07, .4, 10, 2, 8), 0, .035, 0); add2(new THREE.BoxGeometry(.4, .05, .32, 8, 2, 6), 0, .095, 0);
      add2(new THREE.BoxGeometry(.26, .22, .2, 8, 6, 6), 0, .23, 0); hole(.12, .14, 0, .2, .101);
      const sh = new THREE.Shape([new THREE.Vector2(-.24, 0), new THREE.Vector2(.24, 0), new THREE.Vector2(0, .14)]), rg = new THREE.ExtrudeGeometry(sh, { depth: .34, bevelEnabled: false, steps: 6 }); rg.translate(0, 0, -.17); add2(rg, 0, .34, 0);
      add2(new THREE.BoxGeometry(.05, .03, .38, 2, 1, 8), 0, .485, 0);
    } else if (kind === 'taiko') {   /* สะพานโค้งญี่ปุ่น (ไทโกะบาชิ): พื้นสะพานหนาโค้งสูง · ฐานหินสองฝั่ง · ราวเตี้ยต่อเนื่อง · เสาหัวสะพานมียอดเม็ด */
      const arc = t => { const x = -.72 + 1.44 * t; return [x, Math.sqrt(.81 - x * x) - .54] }, top = t => { const [x, y] = arc(t); return [x, y + .1] };
      const sh = new THREE.Shape(); sh.moveTo(...arc(0)); for (let i = 1; i <= 40; i++) sh.lineTo(...arc(i / 40)); for (let i = 40; i >= 0; i--) sh.lineTo(...top(i / 40)); sh.lineTo(...arc(0));
      const g = new THREE.ExtrudeGeometry(sh, { depth: .3, bevelEnabled: false, steps: 4 }); g.translate(0, 0, -.15); add2(g, 0, 0, 0);
      for (const x of [-.74, .74]) add2(new THREE.BoxGeometry(.18, .12, .42, 4, 2, 6), x, .06, 0);   /* ฐานหินรับปลายสะพาน */
      for (const z of [-.13, .13]) {
        const pts = []; for (let i = 0; i <= 30; i++) { const [x, y] = top(.04 + .92 * i / 30); pts.push(new THREE.Vector3(x, y + .085, z)) }
        add2(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 60, .014, 6, false), 0, 0, 0);
        for (let i = 0; i <= 6; i++) { const t = .04 + .92 * i / 6, [x, y] = top(t), end = i === 0 || i === 6; add2(new THREE.BoxGeometry(end ? .045 : .03, end ? .14 : .1, end ? .045 : .03, 1, 2, 1), x, y + (end ? .07 : .045), z); if (end) add2(new THREE.SphereGeometry(.025, 10, 8), x, y + .16, z) } }
    } else {   /* เจดีย์: ฐานเขียง 3 ชั้น · องค์ระฆัง · บัลลังก์ · ปล้องไฉน · ปลี */
      add2(new THREE.BoxGeometry(.62, .1, .62, 12, 2, 12), 0, .05, 0); add2(new THREE.BoxGeometry(.48, .09, .48, 10, 2, 10), 0, .145, 0); add2(new THREE.BoxGeometry(.36, .08, .36, 8, 2, 8), 0, .23, 0);
      const bell = [[0, 0], [.17, 0], [.18, .04], [.17, .12], [.15, .2], [.11, .27], [.06, .3], [0, .31]].map(([x, y]) => new THREE.Vector2(x, y)); add2(new THREE.LatheGeometry(bell, 32), 0, .27, 0);
      add2(new THREE.BoxGeometry(.13, .06, .13, 3, 2, 3), 0, .6, 0);
      const spire = [[0, 0], [.05, 0], [.045, .04], [.05, .05], [.04, .09], [.045, .1], [.035, .14], [.038, .15], [.025, .2], [.012, .27], [0, .3]].map(([x, y]) => new THREE.Vector2(x, y)); add2(new THREE.LatheGeometry(spire, 20), 0, .63, 0);
    }
  }
  return { grp, body };
}

/* ขนาดในเกม (ต้นแบบวาดใหญ่กว่า) · สูงประมาณ (ใช้กับด้านโดนแดด) */
export const PROP_SIZE = { branch: .62, log: .85, drift: .72, slate: .7, pillar: .78, toro: .95, torii: .9, sekito: .95, hokora: 1, taiko: .85 };
const PROP_H = { branch: .5, log: .52, drift: 1, slate: .3, pillar: 1.05, toro: .8, torii: .7, sekito: 1.1, hokora: .5, taiko: .5 };   // ความสูงก่อนย่อ
export function makeRealProp({ seed = 3, kind = 'branch', species = 'hypnum', fresh = false } = {}) {   /* fresh = ปูนใหม่ (สีสว่าง ยังไม่มีคราบ) */
  const SPC = SPECIES[species] || SPECIES.hypnum, sc = PROP_SIZE[kind] || .7, { grp, body } = build(kind, seed, fresh);
  grp.scale.setScalar(sc); grp.updateMatrixWorld(true);
  /* โรยจุดตามพื้นที่ผิว (พิกัดของ grp ก่อนย่อ) · ด้านบนก่อน แล้วลามตามร่องชื้น */
  const r = dice(seed * 31 + 7), tris = [], a = new THREE.Vector3(), b = new THREE.Vector3(), c = new THREE.Vector3(), nn = new THREE.Vector3(), minUp = kind === 'pillar' ? -.05 : .05, scaleSz = ['house', 'bridge', 'stupa', 'toro', 'torii', 'sekito', 'hokora', 'taiko'].includes(kind) ? .45 : .6; let tot = 0;
  for (const m of body) { m.updateMatrix(); const g = m.geometry.index ? m.geometry.toNonIndexed() : m.geometry, p = g.attributes.position;
    for (let i = 0; i < p.count; i += 3) { a.fromBufferAttribute(p, i).applyMatrix4(m.matrix); b.fromBufferAttribute(p, i + 1).applyMatrix4(m.matrix); c.fromBufferAttribute(p, i + 2).applyMatrix4(m.matrix);
      nn.subVectors(b, a).cross(c.clone().sub(a)); const ar = nn.length() / 2; nn.normalize(); if (nn.y < minUp || ar <= 0 || Math.min(a.y, b.y, c.y) < .015) continue;
      tot += ar; tris.push({ a: a.clone(), b: b.clone(), c: c.clone(), n: nn.clone(), acc: tot }) } }
  const n = Math.min(14000, Math.round(tot * 20000)), SP = [];
  for (let k = 0; k < n && tris.length; k++) { const x = r() * tot; let lo = 0, hi = tris.length - 1; while (lo < hi) { const md = (lo + hi) >> 1; if (tris[md].acc < x) lo = md + 1; else hi = md }
    const t = tris[lo]; let u = r(), v = r(); if (u + v > 1) { u = 1 - u; v = 1 - v }
    const pos = t.a.clone().addScaledVector(t.b.clone().sub(t.a), u).addScaledVector(t.c.clone().sub(t.a), v);
    SP.push({ pos, nrm: t.n, order: -t.n.y * .6 - 1.4 * fbm(pos.x * 3 + seed, pos.y * 3, pos.z * 3, 3) + .05 * r(), a: r(), b: r(), c: r(), e: r() }) }
  SP.sort((p, q) => p.order - q.order);
  /* ชั้นมอสอยู่ใน grp (ถูกย่อด้วย sc) → กิ่งมอสขยายกลับให้ขนาดเท่ามอสบนหิน */
  const set = mossLayer(grp, SP, { seed, SPC, h: PROP_H[kind], sz: scaleSz / sc });
  const group = new THREE.Group(); group.add(grp); return { group, set, kind };
}
