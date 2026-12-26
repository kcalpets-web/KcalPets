// อบรูปร่างสัตว์: node tools/beast.mjs (แก้ src/beast-shape.js แล้วต้องรันใหม่) · ดูตัวที่ tools/beast.html?k=fox
import { writeFileSync } from 'fs';
import { build, pack, warp, WOLF, FOX, CUB, PUP, ADULT, grown } from '../src/beast-shape.js';
for (const [n, S] of [['wolf', WOLF], ['fox', FOX], ['cub', CUB], ['pup', PUP], ['adult', ADULT]]) { const g = build(S.raw || S); if (S.id === 'adult') grown(g); else if (S.raw) warp(g, S.w); const o = pack(g); writeFileSync(new URL(`../assets/${n}.bin`, import.meta.url), o); console.log(n, g.pos.length / 3, 'จุด', g.idx.length / 3, 'หน้า', Math.round(o.length / 1024), 'KB'); }
