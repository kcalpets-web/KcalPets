/* ===== a145 เห็ดเรืองแสงเก็บได้ (m97) · เห็ดบนพื้นเหมือง OGL=136 (ชั้น 41 ลงไป · ห้องเห็ด) เดิมเป็นแค่ของแต่ง → แตะ = เดินไปเก็บ ได้วัตถุดิบ gmush 1–2 · เกิดใหม่เมื่อกลับมาชั้นนั้น ===== */
{
const OGL=136;
const ART=["...kkkk...","..kuwuuk..",".kuwuuuUk.","kuuuuuuUUk","kkkkkkkkkk","...ksSk...","...ksSk...","..kkkkkk.."];
if(!MAT.gmush){MATS.push({id:'gmush',th:'เห็ดเรืองแสง',en:'Glow mushroom',cat:'mat',art:ART});MAT.gmush=MATS[MATS.length-1];
  MSP.gmush=spr(ART,{u:'#b8a0ff',U:'#7d5fd0'});ISP.gmush=MSP.gmush}
MSRC.gmush=['เห็ดเรืองแสงบนพื้นเหมืองเก่า ชั้น 41 ลงไป','Glowing mushrooms on Old Mine floors 41 and below'];
{const gt0=gatherTap;gatherTap=function(tx,ty){
  if(SCN==='mine')for(const [x,y] of [[tx,ty],[tx,ty+1]]){if(obj(x,y)!==OGL)continue;const p=planAdj(x,y);if(!p){toast(t('cantReach'));return true}
    P.path=p;P.act={k:'pz',f:'gmush',x,y};mark={x:x*TS+8,y:y*TS+12,a:1};sfx('tap');return true}
  return gt0(tx,ty)}}
PZACT.gmush=a=>{const i=a.x+a.y*MW;if(SCN!=='mine'||OBJ[i]!==OGL)return;const X=a.x*TS+8,Y=a.y*TS+8;OBJ[i]=0;P.joy=.35;
  gainMat('gmush',1+(Math.random()<.3?1:0),X,Y);for(let k=0;k<8;k++)part('puff',X+(Math.random()-.5)*12,Y+(Math.random()-.5)*8,{vy:-14,vx:(Math.random()-.5)*20,life:.7,c:k%2?'#b8a0ff':'#7ff0d8'});
  if(!S.gmTip){S.gmTip=1;setTimeout(()=>toast(L('เห็ดเรืองแสง! เก็บไว้เป็นของขวัญได้','A glow mushroom! Nice as a gift'),3000),900)}save()};
window.__g145={tap:(x,y)=>gatherTap(x,y),O:OGL};
}
