---
name: kealee-qa
description: >
  KEALEE (newgame/) release QA checklist. Use before every "ขึ้นเว็บได้" release, or when the
  designer asks to check / QA / ตรวจ the game: runs the tests for what changed, takes the 5 key
  screenshots (start · farm · town · kingdom · menu), checks UI overlap, English text leaking into
  the Thai UI, and that old or broken saves still boot. Report to the designer in Thai with the shots.
---

# KEALEE QA ก่อนขึ้นเว็บ

ตอบผู้ออกแบบเป็นภาษาไทย สั้น · ห้ามบอกว่า "ผ่าน" ถ้ายังไม่ได้รันจริง · เทสต์ล้มบนเครื่องช้า = รันซ้ำทีละตัวก่อนสรุปว่าเป็นบั๊ก

## 0. ไวยากรณ์ (ทุกครั้ง · ก่อนรันเทสต์)
- `for f in newgame/src/*.js; do node --input-type=module --check < $f >/dev/null 2>&1 || echo BAD $f; done` · `node --check` เฉยๆ ไม่พอ (v5.67: คอมเมนต์ `/*` ไม่ปิดผ่าน `node --check` แต่เกมเปิดไม่ขึ้น)
- เทสต์ที่รันพร้อมกันหลายตัวช้า → ภาพหน้าจอหมดเวลา: ตัวที่ล้มเพราะ timeout ให้รันเดี่ยวซ้ำก่อนสรุป · ห้ามแก้ไฟล์เกมระหว่างเทสต์ยาว (play.js) กำลังรัน

## 1. เทสต์ตามส่วนที่แก้ (เลือกจาก `git diff --stat origin/main -- newgame/src`)
| แก้ตรงไหน | รันเทสต์ |
|---|---|
| ต้นเกม / ฟาร์ม / บ้านหลังแรก | `play.js` `bald.js` |
| เควสหลัก / บทอาณาจักร | บทที่แก้: `navalee550` `sylvaren553` `valkara555` `asrah556` `frosthelm557` `deadgar558` `finale559` |
| บอส / ต่อสู้ | `fight.js` `storm.js` `dungeon109.js` + บทของบอสนั้น |
| ร้าน / เงิน / ตีเหล็ก | `gold.js` `col137.js` `weapons.js` |
| เมนู / UI | `menus.js` `layout4.js` |
| เสียง / ขลุ่ย | `flute.js` |
| เซฟ (`state.js`) | `qa.js` (เซฟเก่า) + `play.js` |

รันขนาน: `python3 <scratchpad>/rel.py OUTDIR 3 "a.js,b.js"` หรือทีละตัว `NODE_PATH=$(npm root -g) node newgame/tools/test/X.js OUTDIR`
⚠️ เทสต์บางตัวเขียนภาพทับ `newgame/docs/art/v559-*.png` → `git checkout -- newgame/docs/art/` ก่อน commit

## 2. QA หน้าจอ + เซฟ (ทุกครั้ง · ~6 นาที)
```bash
NODE_PATH=$(npm root -g) node newgame/tools/test/qa.js OUTDIR    # → OUTDIR/qa-report.md + qa-1..5.png
```
- ❌ = ต้องแก้ก่อนปล่อย (error · เซฟเก่าเปิดไม่ขึ้น)
- ⚠️ = เปิดภาพดูด้วยตาเอง (Read) แล้วตัดสิน: UI ซ้อนที่ตั้งใจ → เพิ่มใน `OVER_OK` · คำอังกฤษที่ตั้งใจ (ชื่อตัวละคร) → เพิ่มใน `ASCII_OK`
- ดูภาพเองทุกครั้ง: ปุ่ม/แถบทับกัน · ข้อความล้น · ภาพแตก · ตัวติดตามบอกขั้นถัดไปชัดไหม

## 3. ตรวจมือ (จากที่เคยพลาด)
- ฉากหนัง (`body.cut`): HUD ทุกชิ้นต้องซ่อน (แถบไอเทม `#qbar` เคยหลุด)
- ของใหม่ใน HUD ต้องซ่อนเมื่อมี `.ov` / `body.cut` / `body.snap`
- เควส/NPC ไม่โผล่ก่อนเวลา (คนฝากงานต้องเคยคุย `S.ntalk`)
- ไม่มีภารกิจที่รับไว้ (v5.65): `trackNow()` = null · โค้ดที่ใช้ `t.x` / `t.icon` ต้องเช็ก null (เคยทำเกมค้างตอนเปิด)
- ห้องข้างใน/ฉากแยก: ออกแล้วต้อง dispose (`freeTree`) ไม่งั้นหน่วยความจำรั่ว
- เซฟใหม่ฟิลด์ใหม่ → ใส่ค่าเริ่มต้นใน `fresh()` (state.js) · ตัวเลขต้องผ่านตัวกรองใน `fromObj`
- ไม่มีอีเมลผู้ออกแบบ: `git grep -nE '[A-Za-z0-9._%+-]+@(gmail|hotmail|yahoo|outlook)\.' HEAD -- newgame index.html sw.js` ต้องว่าง (ห้ามเขียนอีเมลจริงลงไฟล์นี้)

## 4. รายงานผู้ออกแบบ
- สรุป: เทสต์ที่รัน ผ่าน/ล้ม (ล้มเพราะอะไร) · ⚠️ ที่เหลือ · ส่งภาพ qa-*.png ที่มีปัญหา (SendUserFile) ไม่เกิน 3 ภาพ
- รอ "ขึ้นเว็บได้" แล้วค่อยทำขั้นตอนปล่อยใน `docs/DEV-NOTES.md`
