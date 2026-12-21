/* ===== a153 ปลารมควันทำที่กองไฟได้ (m107) =====
   เดิมทำได้เฉพาะห้องรมควัน (เปิดบท 5) และซ่อนจากสมุดสร้าง แต่ทิมเบอร์ขอ 2 ชิ้นตั้งแต่เควสข้อ 2 (หาดทราย บท 2) → ทำไม่ได้
   ตอนนี้: กองไฟ · ปลาอะไรก็ได้ 1 + ไม้ 1 → ปลารมควัน 1 (ห้องรมควันยังรมได้ทีละ 2 ไม่ต้องใช้ไม้) */
{const f=MAT.f_smoked;if(f){delete f.hide;f.at='fire';f.need={'*fish':1,wood:1};
  f.use=['รมปลากับควันไม้บนกองไฟ · มีห้องรมควันแล้วรมได้ทีละ 2 ตัว','Smoke a fish over wood on the campfire · a smokehouse smokes 2 at a time'];
  if(!RECIPES.includes(f)){const i=RECIPES.findIndex(r=>r.id==='f_fish');RECIPES.splice(i>=0?i+1:RECIPES.length,0,f)}}
window.__g153={f};}
