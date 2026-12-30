ร่างแผนที่ไลท์ทาวน์แบบสมจริง (Blender/Cycles) ยังไม่ใส่ในเกม
1. `pip install bpy` (ทดสอบกับ 5.3.1 บน Python 3.13)
2. ผิววัสดุ CC0 จาก Poly Haven ใส่ใน `tex/<ชื่อ>_{diff,rough}.jpg` (1k): castle_wall_slates roof_slates_02 cobblestone_floor_08 forrest_ground_01 rock_wall_08 plastered_stone_wall · https://dl.polyhaven.org/file/ph-assets/Textures/jpg/1k/<ชื่อ>/<ชื่อ>_diff_1k.jpg
3. `python city.py <กว้าง> <samples> <ไฟล์ออก ไม่มีนามสกุล>` แล้ว `python comp.py <ไฟล์> 1` (หมอก ฝน หมุด)

## เอิร์ทแลนทั้งแผ่นดิน (ผู้ออกแบบเลือก: ผืนเดียวต่อกัน · โทนจริงจัง มืด แบบหนังสือ)
`python world.py <กว้าง> <samples> <ไฟล์ออก> [x,y,กว้างโลก,สัดส่วนสูง]` (ค่าท้าย = ภาพซูม เช่น `10.6,31,17,1.15`) แล้ว `python comp.py <ไฟล์> .4 w`
ใช้โค้ดเมืองไลท์ทาวน์จาก city.py · ตำแหน่งอาณาจักรยึด `finalwar/img/map.webp` · หมุดที่ฉายลงภาพอยู่ใน `<ไฟล์>.json`

## ลงเกม
`TILES=1 python world.py 860 16 <โฟลเดอร์>` (96 แผ่น ราว 1 ชม. รันซ้ำได้ ข้ามแผ่นที่มีแล้ว · ต้องลบแผ่นเดิมเมื่อแก้ world.py) แล้ว `python3 pack.py <โฟลเดอร์>` (ต้องมี Pillow) ได้ `img/earth/` และ `js/earth.js`
ดูโครงหมุดอย่างเดียว: samples = 0
