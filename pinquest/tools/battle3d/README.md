# ต้นแบบฉากต่อสู้ 3D (ยังไม่อยู่ในเกม รอผู้ออกแบบอนุมัติแบบ)
นักรบ vs ไนท์แมร์ เล่นได้จริง ใช้ `trade()` ของเกม · แนวตั้งเห็นเฉพาะฝ่ายบุกแล้วตัดไปฝ่ายรับ · แนวนอนเห็นทั้งสองฝ่าย
- โมเดล: `WG=2 RIG=war.bin python chars.py war <ที่ทิ้ง> 1` (ใน tools/chars · rig3d.py ใส่กระดูก 17 ชิ้น) แล้วห่อ base64 เป็น `war.js` (`window.RIG_war="…"`) · `mare` เหมือนกัน
- ประกอบ: โฟลเดอร์ `app/` = ไฟล์ในนี้ + war.js mare.js + lib/three.min.js + rules.js (ต่อ data island earth maps rules)
- ทดสอบ (วางไว้นอก app/): `sheet.js` ท่าทุกท่า · `seq.js` เฟรมต่อเนื่อง · `soak.js` เล่นเองจนจบ 6 ศึก
