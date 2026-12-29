ร่างแผนที่ไลท์ทาวน์แบบสมจริง (Blender/Cycles) ยังไม่ใส่ในเกม
1. `pip install bpy` (ทดสอบกับ 5.3.1 บน Python 3.13)
2. ผิววัสดุ CC0 จาก Poly Haven ใส่ใน `tex/<ชื่อ>_{diff,rough}.jpg` (1k): castle_wall_slates roof_slates_02 cobblestone_floor_08 forrest_ground_01 rock_wall_08 plastered_stone_wall · https://dl.polyhaven.org/file/ph-assets/Textures/jpg/1k/<ชื่อ>/<ชื่อ>_diff_1k.jpg
3. `python city.py <กว้าง> <samples> <ไฟล์ออก ไม่มีนามสกุล>` แล้ว `python comp.py <ไฟล์> 1` (หมอก ฝน หมุด)
