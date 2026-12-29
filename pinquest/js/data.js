// ข้อมูลเกมทั้งหมด: แก้ตัวเลขที่นี่ แล้วรัน node tools/sim.js เพื่อดูสมดุล
const VER='0.7';
const HANDS=['✊🏻','✌🏻','✋🏻'];
const RAR={c:{n:'ธรรมดา',col:'#7b8194',price:20},r:{n:'หายาก',col:'#1f6fd6',price:45},l:{n:'ตำนาน',col:'#c27c00',price:90}};
const PARTS={h:['เด็กผมตั้ง','แมว','กบ'],b:['ตัวกลม','ตัวใหญ่','เสื้อคลุม'],l:['ขาบูต','ขานก','ขาขนปุย']};
// kind: a = ท่าโจมตี, d = ท่าป้องกัน, hat/top/leg = ชุด (atk/def บวกทุกท่า)
const ITEMS={
 fistA:{n:'มือเปล่า',kind:'a',pow:10,rar:'c'},
 fistD:{n:'มือเปล่า',kind:'d',pow:5,rar:'c'},
 sword1:{n:'ดาบไม้',kind:'a',pow:14,rar:'c',art:'sword'},
 bow1:{n:'ธนู',kind:'a',pow:15,rar:'c',art:'bow'},
 staff1:{n:'คทาไม้',kind:'a',pow:14,rar:'c',art:'staff'},
 sword2:{n:'ดาบเหล็ก',kind:'a',pow:20,rar:'r',art:'sword'},
 staff2:{n:'คทาน้ำแข็ง',kind:'a',pow:21,rar:'r',art:'staff'},
 sword3:{n:'ดาบเพลิง',kind:'a',pow:28,rar:'l',art:'sword'},
 bow3:{n:'ธนูจันทรา',kind:'a',pow:27,rar:'l',art:'bow'},
 shield1:{n:'โล่ไม้',kind:'d',pow:8,rar:'c',art:'shield'},
 shield2:{n:'โล่เหล็ก',kind:'d',pow:11,rar:'r',art:'shield'},
 ward2:{n:'โล่เวทมนตร์',kind:'d',pow:12,rar:'r',art:'ward'},
 shield3:{n:'โล่สุริยะ',kind:'d',pow:17,rar:'l',art:'shield'},
 hat1:{n:'หมวกฟาง',kind:'hat',def:1,rar:'c'},hat2:{n:'หมวกเหล็ก',kind:'hat',def:3,rar:'r'},hat3:{n:'มงกุฎเขาทอง',kind:'hat',atk:5,rar:'l'},
 top1:{n:'เสื้อหนัง',kind:'top',def:2,rar:'c'},top2:{n:'เกราะเหล็ก',kind:'top',def:4,rar:'r'},top3:{n:'เกราะมังกร',kind:'top',def:6,rar:'l'},
 leg1:{n:'รองเท้าผ้า',kind:'leg',def:1,rar:'c'},leg2:{n:'สนับแข้งเหล็ก',kind:'leg',atk:3,rar:'r'},leg3:{n:'รองเท้าปีก',kind:'leg',atk:5,rar:'l'},
};
const LOOT=Object.keys(ITEMS).filter(k=>!k.startsWith('fist'));
const CLASSES={
 war:{n:'นักรบ',hp:70,def:2,start:'sword1',art:'sword',d:'เลือด 70 · ป้องกันทุกท่า +2',atkN:['ฟันกวาด','ฟันผ่าหิน','คลื่นดาบ'],defN:['ตั้งการ์ด','กำแพงเหล็ก','ใจภูผา']},
 arc:{n:'นักธนู',hp:62,win:6,start:'bow1',art:'bow',d:'เลือด 62 · เป่ายิ้งฉุบชนะ ดาเมจ +6',atkN:['ยิงคู่','ศรทะลวง','ฝนธนู'],defN:['ก้าวหลบ','เงาลวง','ลมพยุง']},
 mag:{n:'นักเวท',hp:62,draw:7,start:'staff1',art:'staff',d:'เลือด 62 · เสมอ ดาเมจ +7',atkN:['ลูกไฟ','สายฟ้า','ดาวตก'],defN:['ม่านน้ำ','ผลึกแก้ว','โล่ดวงดาว']},
};
const POW={a:[18,24,31],d:[9,13,18]};
for(const c in CLASSES)for(let i=0;i<3;i++){
 ITEMS[c+'_a'+i]={n:CLASSES[c].atkN[i],kind:'a',pow:POW.a[i],rar:'crl'[i],art:CLASSES[c].art,skill:1};
 ITEMS[c+'_d'+i]={n:CLASSES[c].defN[i],kind:'d',pow:POW.d[i],rar:'crl'[i],art:'ward',skill:1};
}
const BODY=[{n:'อึดขึ้น',d:'เลือดสูงสุด +15',hp:15},{n:'หายใจลึก',d:'ชนะแล้วฟื้นเลือด 8',regen:8},{n:'ร่างเหล็ก',d:'เลือดสูงสุด +25',hp:25}];
// ลำดับตัวเลขคือ ✊🏻 ✌🏻 ✋🏻 · wA/wD = โอกาสออกแต่ละท่าตอนบุก/รับ
const MON={
 mush:{n:'เห็ดหนาม',hp:40,atk:[16,11,12],def:[7,5,5],wA:[5,2,3],wD:[5,3,2],xp:14,gold:[6,11],hint:'ชอบกำหมัด ✊🏻 ทั้งบุกและรับ'},
 wolf:{n:'หมาป่าหิน',hp:44,atk:[13,19,13],def:[8,6,5],wA:[2,6,2],wD:[4,3,3],xp:22,gold:[10,17],hint:'กัดด้วย ✌🏻 เป็นประจำ'},
 lamp:{n:'ผีตะเกียง',hp:46,atk:[16,16,23],def:[6,7,10],wA:[3,2,5],wD:[2,3,5],xp:24,gold:[12,20],hint:'กาง ✋🏻 บ่อย ทั้งบุกและรับ'},
 crab:{n:'ปูก้ามไฟ',hp:28,atk:[8,13,8],def:[5,3,3],wA:[2,6,2],wD:[5,2,3],xp:12,gold:[6,11],hint:'หนีบด้วย ✌🏻 แต่หดก้ามกัน ✊🏻'},
 scare:{n:'หุ่นไล่กาคลั่ง',hp:32,atk:[8,8,12],def:[3,3,5],wA:[2,3,5],wD:[2,3,5],xp:14,gold:[7,12],hint:'กางแขน ✋🏻 ทั้งบุกและรับ'},
 mummy:{n:'มัมมี่ทราย',hp:52,atk:[22,17,20],def:[7,10,7],wA:[5,1,4],wD:[2,6,2],xp:26,gold:[14,22],hint:'บุก ✊🏻 หรือ ✋🏻 รับ ✌🏻'},
 yeti:{n:'เยติ',hp:62,atk:[28,22,24],def:[11,9,10],wA:[6,2,2],wD:[2,3,5],xp:32,gold:[16,24],hint:'ทุบ ✊🏻 แรงมาก ตั้งรับด้วย ✋🏻'},
 thug:{n:'ลูกน้องฮัลล์',hp:34,atk:[13,9,9],def:[5,4,3],wA:[5,2,3],wD:[5,2,3],xp:15,gold:[8,13],hint:'ชอบกำหมัด ✊🏻 ทั้งบุกและรับ'},
 bandit:{n:'โจรคลุมหน้า',hp:36,atk:[10,15,10],def:[4,6,4],wA:[2,6,2],wD:[2,3,5],xp:18,gold:[10,16],hint:'แทงด้วย ✌🏻 แล้วกาง ✋🏻 ตั้งรับ'},
 shade:{n:'เงาอัศวินดำ',boss:1,hp:180,atk:[33,38,33],def:[13,12,14],wA:[2,5,3],wD:[5,2,3],wA2:[5,2,3],wD2:[2,3,5],xp:80,gold:[60,60],hint:'บุก ✌🏻 รับ ✊🏻 แต่พอเลือดเหลือครึ่ง จะเปลี่ยนนิสัย'},
 yak:{n:'ยักษ์เฝ้าประตู',boss:1,hp:200,atk:[38,32,35],def:[14,12,13],wA:[5,2,3],wD:[3,2,5],wA2:[2,5,3],wD2:[5,3,2],xp:80,gold:[60,60],hint:'บุก ✊🏻 รับ ✋🏻 แต่พอเลือดเหลือครึ่ง จะเปลี่ยนนิสัย'},
};
// มอนสเตอร์ตามเขต (0 ทุ่ง 1 ป่าสน 2 ทะเลทราย 3 ป่าเห็ด 4 หิมะ 5 ชายหาด) ซ้ำ = เจอบ่อยขึ้น
const ZONE_MON=[['scare','scare','wolf'],['wolf','wolf','lamp'],['mummy','mummy','lamp'],['mush','mush','lamp'],['yeti','yeti','wolf'],['crab'],
 // เอิร์ทแลน (6 ไลท์ทาวน์ 7 สุสาน 9 ห้องบอส 10 ลูโทเนีย 11 วาดู 12 ทาร์ 13 ทูได 14 นาคาคูคู 15 วาเนญ่า): นอกไลท์ทาวน์ใช้มอนสเตอร์เดิมไปก่อน รอผู้ออกแบบกำหนด
 ['thug','thug','bandit'],['bandit','lamp'],['lamp'],['lamp'],['wolf','mush'],['yeti','wolf'],['mummy'],['wolf','bandit'],['crab','lamp'],['crab','scare']];
