/* ===== a151 ตรวจเควส NPC ครบ 22 คน 218 ข้อ (m104) =====
   1) กลินท์ข้อ 2 ขอเสื้อกันหนาว แต่เสื้อเก็บในตู้ชุด (S.closet) ไม่ใช่กระเป๋า → ส่งไม่ได้
      → นับจากตู้ชุด · ส่งแล้วเสื้อออกจากตู้ (ถอดถ้าใส่อยู่) · ทำใหม่ได้ในสมุดสร้าง
   2) ของที่เควสขอเยอะแต่เกิดวันละชิ้น (หอยสังข์ ~1 ใน 8 วัน · แก้วทะเล · มอส · หินสวย · เฟือง ฯลฯ)
      → เกิดเพิ่มบนเกาะของมันทุกวัน */
{
// 1) เสื้อกันหนาวให้กลินท์
const COATS=['t_wcoat','t_parka'],hasCoat=()=>COATS.find(c=>S.closet&&S.closet[c]);
try{const q=NPCH.gn&&NPCH.gn.q[2];if(q&&q.need&&q.need.t_wcoat){delete q.need;
  q.ok=()=>!!hasCoat();
  q.prog=()=>hasCoat()?'':L('ทำเสื้อกันหนาวขนแกะในสมุดสร้าง (หมวดเสื้อผ้า) · ผ้าขนสัตว์ 2 เชือก 1','Make a wool coat in the build book (Clothes) · 2 wool cloth · 1 rope');
  q.ic=q.ic||'t_wcoat'}}catch(e){}
{const d0=npDone;npDone=function(id,Q){if(id==='gn'&&Q&&Q.n===2){const c=hasCoat();if(c){delete S.closet[c];for(const k in S.wear||{})if(S.wear[k]===c)S.wear[k]=null;try{buildKid()}catch(e){}save()}}return d0.apply(this,arguments)}}
// 2) ของเควสเกิดเพิ่มทุกวัน
const MORE={marsh:[['lotus',1],['stone',2]],shore:[['seaglass',2],['conch',1]],shroom:[['moss',2],['giantcap',1],['bluebell',1]],
  desert:[['cflower',1],['oldcoin',1],['fossil',1]],ruins:[['gear',1]],fly:[['amber',1]],north:[['meteor',1],['snowfl',1]]};
{const si=spawnIsle;spawnIsle=function(){const b0=S&&S.dropsBy&&S.dropsBy[SCN];const r=si.apply(this,arguments);
  try{const out=S.dropsBy&&S.dropsBy[SCN],L0=MORE[SCN];if(L0&&out&&out!==b0){const sx=Math.floor(SPAWN[0]/TS),sy=Math.floor(SPAWN[1]/TS);
    const sea=(x,y)=>{for(let j=-2;j<=2;j++)for(let i=-2;i<=2;i++)if(at(x+i,y+j)===SEA)return true;return false};
    const all=reachSet(sx,sy).filter(i=>!OBJ[i]&&(MAP[i]===GRASS||MAP[i]===SAND||MAP[i]===PATH)&&!out.some(d=>d.x+d.y*MW===i));
    const shore=all.filter(i=>MAP[i]===SAND&&sea(i%MW,(i/MW)|0));
    for(const [id,n] of L0)for(let k=0;k<n;k++){const pool=(id==='seaglass'||id==='conch')&&shore.length?shore:all;if(!pool.length)break;
      const i=pool.splice((Math.random()*pool.length)|0,1)[0],j=all.indexOf(i);if(j>=0)all.splice(j,1);const s2=shore.indexOf(i);if(s2>=0)shore.splice(s2,1);out.push({id,x:i%MW,y:(i/MW)|0})}save()}}catch(e){}return r}}
window.__g151={MORE,hasCoat};
}
