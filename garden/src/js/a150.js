/* ===== a150 ตรวจเควสครบ 9 บท (m103) =====
   1) เสื้อกันหนาวขนแกะ at:'bench' แต่โต๊ะช่างถูกเอาออกนานแล้ว (ทุกสูตร bench→hand) → ทำไม่ได้ ไปเกาะดาวเหนือไม่ได้ → ทำด้วยมือ
   2) พายเบอร์รี (บท 3): เบอร์รีเกิดแค่เกาะบ้าน ~0.7 ลูก/วัน → ป่าเห็ดมีเบอร์รีข้างพุ่มไม้วันละ 3
   3) อินทผลัม (บท 4): ได้วันละ 1 แต่เควสต้อง 2 → ทะเลทรายมีเพิ่มใต้ปาล์มวันละ 2
   4) ขวดโหลบท 7: กระดาษระฆัง (pz_bells) มาก่อนกระดาษแผนที่ → เลื่อนไปท้ายคิว
   5) คู่มือบ้านอิฐ/บ้านสองชั้นบอกเวลาเก่า (8/12 ชม.) → ใช้เวลาจริง */
{
// 1) เสื้อกันหนาว
if(MAT.t_wcoat&&MAT.t_wcoat.at==='bench')MAT.t_wcoat.at='hand';
// 2–3) ของกินประจำเกาะ เกิดทุกวันข้างพุ่มไม้/ใต้ปาล์ม
const DAILY={shroom:['berry',3,o=>o===O_BUSH,()=>true],desert:['dates',2,o=>o===O_PALM,(x,y)=>at(x,y)===GRASS]};
{const si=spawnIsle;spawnIsle=function(){const b0=S&&S.dropsBy&&S.dropsBy[SCN];const r=si.apply(this,arguments);
  try{const out=S.dropsBy&&S.dropsBy[SCN],d=DAILY[SCN];if(d&&out&&out!==b0){const [id,n,isO,okT]=d,sx=Math.floor(SPAWN[0]/TS),sy=Math.floor(SPAWN[1]/TS),c=[];
    for(const i of reachSet(sx,sy)){if(OBJ[i])continue;const x=i%MW,y=(i/MW)|0;if(!okT(x,y)||out.some(q=>q.x===x&&q.y===y))continue;
      if([[0,1],[1,0],[-1,0],[0,-1]].some(([a,b])=>inb(x+a,y+b)&&isO(OBJ[x+a+(y+b)*MW])))c.push([x,y])}
    for(let k=0;k<n&&c.length;k++){const [x,y]=c.splice((Math.random()*c.length)|0,1)[0];out.push({id,x,y})}save()}}catch(e){}return r}}
// 4) กระดาษแผนที่มาก่อนกระดาษระฆัง
{const i=PUZZLES.findIndex(p=>p.id==='pz_bells');if(i>=0)PUZZLES.push(PUZZLES.splice(i,1)[0])}
// 5) คู่มือบ้าน: เวลาจริง
setTimeout(()=>{try{GUIDE.brickh=[`เปิดหน้านี้แล้วกด "อัปเกรดบ้าน" · นั่งร้านขึ้นรอบกระท่อม ใส่ของให้ครบแล้วรอ ${durTxt0('brickh',0)}`,`Open this page and tap "Upgrade house" · scaffolding goes up around the hut · add materials, then wait ${durTxt0('brickh',1)}`];
  GUIDE.house2=[`กด "อัปเกรดบ้าน" จากบ้านอิฐ · ใช้ผ้าจากกี่ทอผ้าและดินเผาจากเตาเผาดิน · รอ ${durTxt0('house2',0)}`,`Tap "Upgrade house" from the brick house · needs cloth from the loom and clayware from the kiln · ${durTxt0('house2',1)}`]}catch(e){}},1600);
window.__g150={DAILY,GUIDE,PUZZLES,MAT,dur:durTxt0};
}
