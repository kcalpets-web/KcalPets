// เควสประจำตัวหัวหน้ากิลด์ (v0.38 · Story เล่นคนเดียวเท่านั้น) · เนื้อหาอิงหนังสือ ร่างรอผู้ออกแบบตรวจ · เอวากับซูซูไม่มีในหนังสือ รอผู้ออกแบบเล่า
// คนละ 3 เควสแล้วสู้บอสของเมืองนั้น · s คำพูด t สิ่งที่ต้องทำ need จำนวน · on(e) นับจากเหตุการณ์ใน qHit · st(G) นับจากสถานะเกม (ทำไปก่อนแล้วก็นับ ไม่ค้าง)
// k เมืองที่ต้องไป (ไม่ใส่ = เมืองไหนก็ได้) · pin หมุดที่ลูกศรชี้ (ไม่ใส่ = เดินหาแถวนั้น)
const headOwn=k=>G=>+!!(townOf(G,k)||{}).own,headDark=G=>G.map===taleMap&&G.dark.length?G.dark[0]:null,headBoss=G=>G.bossPin;
const HEADQ={
 lt3:{end:'ขอบคุณมากครับ! เพื่อนของผมรอดเพราะคุณเลย',q:[
  {s:'ป้าเรน่าวานให้ผมไปซื้ออาหารทะเลที่ท่าเรือราฟท์ ช่วยล่วงหน้าไปดูทางให้หน่อยได้ไหมครับ',t:'เดินทางไปชายแดน',need:1,k:'bor3',on:e=>e.town==='bor3'},            // ส.124–125
  {s:'มีเงาของบางอย่างโผล่มาตอนกลางคืน ผมต้องกันมันให้ห่างจากเพื่อนๆ ครับ',t:'ล้มมอนสเตอร์ตอนกลางคืน',need:2,k:'bor3',at:'ชายแดน ตอนกลางคืน',on:e=>e.mon&&e.nt},     // ส.129–132
  {s:'นิ๊วส์กับอิคาริหายไป ช่วยถามคนระหว่างทางให้ทีครับ',t:'พบคนระหว่างทาง',need:2,at:'เมืองไหนก็ได้',on:e=>e.npc}]},                                                       // ส.136
 tu:{end:'เรื่องทั้งหมดเป็นฝีมือของปีศาจจริงๆ ข้าจะรีบไปกราบทูลกษัตริย์อูไน',q:[
  {s:'ชายแดนไม่ชอบมาพากล ช่วยกวาดล้างทางให้คนของข้าออกสืบได้สะดวกที',t:'ล้มมอนสเตอร์แถวชายแดน',need:3,k:'bor3',on:e=>e.mon&&e.map==='bor3'},                          // ส.86
  {s:'กษัตริย์อูไนสั่งให้ข้าสืบว่านาคาคูคูได้สิ่งใดไป อย่าให้ข้าต้องทำให้พระองค์ผิดหวัง',t:'หาเบาะแสฝั่งทูไดให้ครบ',need:5,k:'bor3',at:'จุดเบาะแส',st:G=>G.clue,pin:headDark},   // ส.86–87
  {s:'มีสาส์นมาจากไลท์ทาวน์ องค์ราชาอาร์เดี่ยนอยากทราบสาเหตุของศึกครั้งนี้ ช่วยนำเรื่องไปแจ้งที',t:'เดินทางไปไลท์ทาวน์',need:1,k:'lt3',on:e=>e.town==='lt3'},            // ส.87
  {s:'เบาะแสทั้งหมดชี้ไปที่พระราชวังนาคาคูคู',t:'ล้มไนท์แมร์',need:1,k:'bor3',boss:'mare',at:'พระราชวังนาคาคูคู',lv:15,st:headOwn('bor3'),pin:G=>G.bossPin??headDark(G)}]},
 na:{end:'นาคาคูคูเป็นหนี้เจ้า ข้าจะไม่ลืมเรื่องนี้เลย',q:[
  {s:'ทหารยามของข้าหายไปทีละคนตอนสี่ทุ่ม คืนนี้ช่วยเฝ้ายามแทนที',t:'ล้มมอนสเตอร์ตอนกลางคืน',need:2,k:'bor3',at:'ชายแดน ตอนกลางคืน',on:e=>e.mon&&e.nt},                   // ส.87
  {s:'คนหายไปโดยไม่ทิ้งรอยเท้าไว้เลย ช่วยถามคนแถวนี้ให้ข้าที',t:'พบคนระหว่างทาง',need:2,at:'เมืองไหนก็ได้',on:e=>e.npc},                                                   // ส.89
  {s:'ต้องรู้ให้ได้ว่าอะไรอยู่เบื้องหลังเรื่องนี้',t:'หาเบาะแสให้ครบทุกชิ้น',need:10,k:'bor3',at:'จุดเบาะแส',st:G=>G.clue,pin:headDark},                                      // ส.95
  {s:'มีบางอย่างบินโฉบอยู่ในพระราชวังของข้า',t:'ล้มไนท์แมร์',need:1,k:'bor3',boss:'mare',at:'พระราชวังนาคาคูคู',lv:15,st:headOwn('bor3'),pin:G=>G.bossPin??headDark(G)}]},      // ส.98
 lut3:{end:'ผืนป่ากลับมาสงบแล้ว ขอบคุณเจ้ามาก',q:[
  {s:'ผืนป่านี้ศักดิ์สิทธิ์มากนะ ช่วยไล่สัตว์ร้ายออกไปที',t:'ล้มมอนสเตอร์ในลูโทเนีย',need:3,k:'lut3',on:e=>e.mon&&e.map==='lut3'},                                         // ส.75
  {s:'เดเวี่ยนฝันร้ายซ้ำๆ ข้าเป็นห่วงเขา ช่วยไปดูเขาที่ไลท์ทาวน์ให้ที',t:'เดินทางไปไลท์ทาวน์',need:1,k:'lt3',on:e=>e.town==='lt3'},                                         // ส.75, 78
  {s:'ฝันร้ายมาพร้อมความมืด ข้าอยากให้ป่าปลอดภัยในยามค่ำคืน',t:'ล้มมอนสเตอร์ในลูโทเนียตอนกลางคืน',need:2,k:'lut3',at:'ลูโทเนีย ตอนกลางคืน',on:e=>e.mon&&e.nt&&e.map==='lut3'},
  {s:'ราชินีถูกไนท์แมร์ควบคุม ช่วยปลดปล่อยนางที',t:'ล้มราชินีลูโทเนีย',need:1,k:'lut3',boss:'queen',lv:0,st:headOwn('lut3'),pin:headBoss}]},
 tar3:{end:'ฝีมือเยี่ยมมาก! ทะเลทรายไม่ได้เห็นนักสู้แบบนี้มานานแล้ว',q:[
  {s:'ทะเลทรายนี้โหดร้าย ทั้งอากาศและสัตว์ร้ายประจำถิ่น ลองพิสูจน์ตัวเองดูก่อน',t:'ล้มมอนสเตอร์ในทาร์',need:3,k:'tar3',on:e=>e.mon&&e.map==='tar3'},                        // ส.73
  {s:'นักดาบที่เก่งจริงต้องชนะโดยไม่เจ็บหนัก',t:'ชนะมอนสเตอร์โดยเลือดเหลือเกินครึ่ง',need:3,k:'tar3',on:e=>e.mon&&e.hi},
  {s:'แมงป่องคือสัญลักษณ์ของอาณาจักรทาร์ รู้จักมันให้ดีก่อนจะไปพบราชาของมัน',t:'ล่าแมงป่อง',need:2,k:'tar3',m:'scorp',on:e=>e.id==='scorp'},                                // ส.73
  {s:'แมงป่องยักษ์คูทาคา ราชาแห่งทะเลทราย รอเจ้าอยู่',t:'ล้มราชาแมงป่อง',need:1,k:'tar3',boss:'sking',lv:0,st:headOwn('tar3'),pin:headBoss}]}};                             // ส.73
// รางวัลต่อเควส [เงิน, ส่วนของ EXP ที่ใช้อัพเลเวล] คูณตามเลเวล · เควสสุดท้ายแถมอุปกรณ์ตำนาน
const HPAY=[[90,.25],[120,.3],[150,.35],[250,.6]];
const headAt=(G,p)=>G.map===taleMap?PINS[p][3]===13?'tu':'na':G.map,headTown=h=>h==='tu'||h==='na'?taleMap:h,headPlace=h=>h==='tu'?'ทูได':h==='na'?'นาคาคูคู':cityN(h);
// S.hq[h]={n เควสที่เท่าไร, c นับได้, s รับแล้ว}
const headOf=(S,h)=>(S.hq&&S.hq[h])||{n:0,c:0,s:0},headNow=(S,h)=>HEADQ[h]&&HEADQ[h].q[headOf(S,h).n]||null;
const headCnt=(G,S,h)=>{const q=headNow(S,h);return q?Math.min(q.need,q.st?q.st(G):headOf(S,h).c):0},headDone=(G,S,h)=>{const q=headNow(S,h);return!!q&&!!headOf(S,h).s&&headCnt(G,S,h)>=q.need};
function headTake(S,h){if(!headNow(S,h)||headOf(S,h).s)return false;S.hq={...S.hq,[h]:{...headOf(S,h),c:0,s:1}};return true}
function headHit(S,e){for(const h in S.hq){const o=S.hq[h],q=headNow(S,h);if(q&&o.s&&q.on&&o.c<q.need&&q.on(e))o.c++}}
const headGold=(S,n)=>Math.round(HPAY[n][0]*(1+.05*(S.lv-1))),headXp=(S,n)=>Math.round(needXp(S.lv)*HPAY[n][1]),headLast=(S,h)=>headOf(S,h).n===HEADQ[h].q.length-1;
function headPay(G,S,h){if(!headDone(G,S,h))return null;const o=S.hq[h],n=o.n,last=headLast(S,h),r={t:headNow(S,h).t,gold:headGold(S,n),xp:headXp(S,n),last};S.gold+=r.gold;if(last){const i=rollItem(S,'boss')||rollItem(S,'');if(i)S.own.push(r.item=i)}S.hq[h]={n:n+1,c:0,s:0};r.lv=gainXp(S,r.xp);return r}
// เป้าหมายใน Story: เควสที่รับไว้ทุกคน + หัวหน้ากิลด์เมืองที่อยู่ที่ยังไม่ได้คุย
function headGoals(G,S){const L=[],g='เควสหัวหน้ากิลด์',lvs=k=>`${cityOf(k).min}–${cityOf(k).max}`,toQ=h=>()=>nearPin(S,i=>PINS[i][2]==='q'&&headAt(G,i)===h);
 for(const h in HEADQ){const q=headNow(S,h),o=headOf(S,h),k=headTown(h),N=GUILDER[h][0];if(!q)continue;const rw=`เงิน ${headGold(S,o.n)} และ EXP${headLast(S,h)?' พร้อมอุปกรณ์ตำนาน':''}`,id='head-'+h;
  if(!o.s){if(k===G.map)L.push({id,g,t:'คุยกับ'+N,k,at:'กิลด์'+headPlace(h),lv:lvs(k),rw:'รับเควส',p:toQ(h)})}
  else if(headDone(G,S,h))L.push({id,on:1,ok:1,g,t:`กลับไปหา${N}`,k,at:'กิลด์'+headPlace(h),lv:lvs(k),rw,p:toQ(h)});
  else L.push({id,on:1,g,t:q.t,c:headCnt(G,S,h),need:q.need,m:q.boss||q.m,k:q.k||null,at:`${N} · ${q.at||(q.boss?'ปราสาท':'')+cityN(q.k)}`,lv:q.boss?q.lv||cityOf(q.k).bl:lvs(q.k||G.map),rw,p:()=>q.pin?q.pin(G):q.m&&!ZONE_MON[PINS[S.pos][3]].includes(q.m)?nearPin(S,i=>PINS[i][2]==='m'&&ZONE_MON[PINS[i][3]].includes(q.m)):null})}
 return L}
