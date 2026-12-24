// อบรูปร่างสัตว์: node tools/beast.mjs (แก้ src/beast-shape.js แล้วต้องรันใหม่) · ดูตัวที่ tools/beast.html
import { writeFileSync } from 'fs';
import { build, pack, WOLF } from '../src/beast-shape.js';
const g = build(WOLF), o = pack(g); writeFileSync(new URL('../assets/wolf.bin', import.meta.url), o); console.log(g.pos.length / 3, 'จุด', g.idx.length / 3, 'หน้า', Math.round(o.length / 1024), 'KB');
