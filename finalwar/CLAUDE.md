# Final War ภาคผจญภัย (finalwar) — คู่มือสำหรับ Claude Code
ผจญภัยเลือกทาง + ทอย d20 · คุมทีม 4 คน · โลก Final War · ภาพหนังสือนิทานวาดมือ · มือถือแนวตั้ง · ไทย/อังกฤษ · ผู้ออกแบบ: Pasakorn
งานของเกมนี้แก้เฉพาะไฟล์ใน `finalwar/` · แผนและสถานะ: `docs/PLAN.md`

## กฎ
1. ตอบไทย สั้น · งานใหญ่/กำกวม สรุปแผนรอยืนยัน · งานภาพส่งให้ดูก่อน
2. ไม่ใช้คำว่า D&D ในเกม · ไม่มีปุ่มเงินจริง · ภาพวาดด้วยโค้ดเองทั้งหมด
3. ทุกเวอร์ชัน: อัป `VER` ใน `js/ui.js` + `VERSION` ใน `sw.js` · เพิ่ม/ลบไฟล์ → แก้รายชื่อ `CORE` ใน `sw.js`
4. ข้อความเป็นคู่ [ไทย, อังกฤษ] · โหมดอังกฤษห้ามมีไทย

## ไฟล์
- `js/story.js` ฮีโร่ เบาะแส พันธมิตร 10 ฉาก 3 ตอนจบ · `js/battle.js` กติกาต่อสู้ (ไม่มีหน้าจอ) · `js/ui.js` หน้าจอ เสียง เซฟ (`fw_adv_v1`)
- `tools/art/kit.js` + `scenes.js` ภาพวาด SVG → `bake.js` อบเป็น `img/*.webp` และไอคอน (ห้ามแก้ใน img/ ตรงๆ)

## ทดสอบ (ในโฟลเดอร์ finalwar)
```bash
node tools/test/sim.js                                # สมดุล: อัตราชนะ + สัดส่วนตอนจบ
NODE_PATH=$(npm root -g) node tools/test/smoke.js     # กดเล่นจริงจนจบบท 5 ขนาดจอ · ล้นจอ · ไทยในโหมดอังกฤษ
NODE_PATH=$(npm root -g) node tools/art/bake.js [ชื่อภาพ]
```
## เว็บจริง
https://kcalpets-web.github.io/KcalPets/finalwar/ (อัปเดตจาก main) · `sw.js` ที่รากข้าม path `/finalwar` แล้ว
