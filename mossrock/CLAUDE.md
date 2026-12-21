# มอสบนหิน (mossrock) — คู่มือสำหรับ Claude Code

เลี้ยงมอสบนหินในโหล/ชาม/ตู้ · เหมือนจริง (ให้คนที่ไม่มีเวลาหาของจริงได้ลองเลี้ยง) · ภาษาไทย · มือถือแนวตั้ง
**เริ่มงาน: อ่าน `docs/SPEC.md`** (คำตัดสิน · ❓ ที่ค้าง · ข้อมูลการเลี้ยงจริง + แหล่ง)
งานของเกมนี้แก้ได้เฉพาะไฟล์ใน `mossrock/` (ข้อยกเว้น: `sw.js` ที่รากข้าม path `/mossrock` แล้ว)

## กฎ
1. ตอบไทย สั้น · งานใหญ่/กำกวม สรุปแผนรอยืนยัน · **งานภาพส่งภาพให้ดูก่อน**
2. กติกาต้องตรงกับของจริง · ข้อมูลใหม่ค้นก่อน แล้วจดแหล่งในสเปกข้อ 8 · ตัวเลขทั้งหมดอยู่ใน `src/sim.js`
3. ไม่มีปุ่มเงินจริง
4. ทุกเวอร์ชัน: อัป `VER` ใน `src/sim.js`

## โครงสร้าง (ES modules ไม่ต้อง build)
```
index.html        HUD + CSS · โหลด src/game.js
src/sim.js        กติกาล้วน (โหล + ตู้ S.tank + มาริโมะ S.mari · ความชื้น · เติบโต · หลับ/ตื่น · หินประจำสัปดาห์ · ชนิดมอส · จัดวาง) · เซฟ localStorage `mossrock_save_v1`
src/game.js       ฉาก three.js (โหล โต๊ะ ไอน้ำ ฝา ละออง) + หน้าจอ + การ์ด "ของจริงทำยังไง" · hook `window.__moss`
src/real.js       หิน + มอสสไตล์ ข. สมจริง: makeRealRock({seed,kind,species}).set({cover,state,spores,mold,patch})
src/props.js      วัสดุอื่น (กิ่ง ขอน ไม้ลอยน้ำ หินแผ่น หินทรงสูง): makeRealProp(...) ใช้ชั้นมอส mossLayer ของ real.js · ต้นแบบ tools/art/materials.html
src/marimo.js     มาริโมะ + โหลน้ำ (v0.8): makeMarimo({r,seed}).set({brown,pale,flat}) · makeWaterJar().setClean()
src/rock.js       หิน + มอสแบบดินปั้น (ใช้แค่ภาพเทียบเก่า)
lib/              three.module.min.js r170 (คัดลอกจาก newgame)
widget/           วิดเจ็ต iPhone (artifact "มอสบนหิน" slug 16b4c19d…) · กติกาเดียวกับ sim.js (ก๊อปตัวเลขมา · v0.2 รา/ปื้นเหลือง) · ภาพจาก art/w2/
art/w2/           ภาพโหลพื้นใส 96 ภาพ PNG ที่วิดเจ็ตใช้ (tools/art/widget-art.js) · ต้องอยู่บน main จึงใช้ได้
tools/art/        materials.html (ตู้ วัสดุ ปูนปั้น) · marimo.html · styles.html · stages.html · containers.html (หน้าทำภาพ)
tools/test/       sim.mjs (กติกา) · smoke.js (เล่นอัตโนมัติ + ภาพหน้าจอ)
docs/             SPEC.md · art/*.png
```

## ทดสอบ
```bash
node mossrock/tools/test/sim.mjs
python3 -m http.server 8765 &   # ที่ราก repo
NODE_PATH=$(npm root -g) node mossrock/tools/test/smoke.js /tmp/mr   # ~2 นาที · ภาพ game-*.png
```
เล่นบนเครื่อง: http://localhost:8765/mossrock/ · ข้ามเวลา: `__moss.skip(ชั่วโมง)` · ล้างเซฟ: `__moss.reset()`
