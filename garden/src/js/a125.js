/* ===== a125 · ตัดได้ทุกต้น (ยกเว้นต้นไม้ใหญ่โบราณ) · แต่ละต้นได้ของต่างกัน + มีโอกาสได้เมล็ด · เกาะบ้าน: เหลือตอ = โตใหม่ ขุดตอ/ของไม่มีตอ = ไม่งอก (m79) ===== */
{
const O_SP=56,O_GI=19,O_BA=64,O_CA=32;
RG_TREE[O_SP]=1;
/* วัตถุดิบใหม่: ลูกสนหิมะ (หน่อไผ่ใช้ชุดปลูกไผ่เดิม k_bamb) */
for(const [id,th,en,art,src] of [
  ['snowcone','ลูกสนหิมะ','Snow pinecone',["...kwk...","..kwbwk..",".kbwBwbk.",".kBbwbBk.",".kwBwBwk.",".kBbwbBk.","..kwBwk..","...kbk...","....k...."],['เกาะดาวเหนือ · ตัดสนหิมะ (ขวาน) มีโอกาสได้','North Star Isle · sometimes from chopping snowy pines (axe)']]]){
  if(MAT[id])continue;MATS.push({id,th,en,cat:'mat',art});MAT[id]=MATS[MATS.length-1];MSP[id]=spr(art);MSRC[id]=src}
/* ต้นกล้าใหม่ (ใช้ระบบต้นกล้าเดิม: ทำในสมุดสร้าง → วางที่เกาะบ้าน → ตอแตกยอด → โต) */
const G=window.__g33,KIT=G.KIT,KITT=G.KITT;
for(const [id,k] of [['k_spine',{t:'spine',n:1,sap:1,th:'ต้นกล้าสนหิมะ',en:'Snow pine sapling',need:{snowcone:1},use:['ปลูกแล้วโตเป็นต้นสนหิมะในอีกราว 3 วัน','Grows into a snowy pine in about 3 days']}]]){
  if(KIT[id])continue;KIT[id]=k;KITT[k.t]=id;const r={id,th:k.th,en:k.en,at:'hand',cc:'deco',cat:'kit',need:k.need,use:k.use,kit:1};RECIPES.push(r);MAT[id]=r;MSP[id]=SP.sapl}
OBJOF.spine=O_SP;
SP.t_spine=MSP.snowcone;
if(!TOOLS.some(t=>t.id==='spine'))TOOLS.splice(Math.max(0,TOOLS.findIndex(t2=>t2.id==='erase')),0,{id:'spine',th:'สนหิมะ',en:'Snowy pine'});
/* ตัดได้: สนหิมะ · เห็ดยักษ์ */
{const gk=gatherKind;gatherKind=function(o){if(o===O_SP||o===O_GI)return 'chop';return gk(o)}}
const getI=(id,n,X,Y)=>{for(let k=0;k<n;k++){if(ITEM[id])gain(id,X,Y);else gainMat(id,1,X,Y)}};
const ch=p=>Math.random()<p;
{const dg=doGather;doGather=function(w){const i=w.x+w.y*MW,o=OBJ[i],X=w.x*TS+8,Y=w.y*TS+8;
  if(w.g==='chop'&&o===O_GI){if(!hasTool('axe'))return dg(w);P.joy=.35;getI('mushroom',3+((Math.random()*3)|0),X,Y);removeObj(i,o);
    for(let k=0;k<8;k++)part('puff',X+(Math.random()-.5)*14,Y-6+(Math.random()-.5)*12,{vy:-8,vx:(Math.random()-.5)*20,life:.6,c:'#ef5b63'});save();return}
  const r=dg(w);if(OBJ[i]===o)return r;   // ยังไม่ได้ตัดจริง
  try{if(w.g==='chop'){if(o===O_TREE&&ch(.3))getI('acorn',1,X,Y);else if(o===O_PINE&&ch(.3))getI('pinecone',1,X,Y);
      else if(o===O_SP){gainMat('resin',1,X,Y);if(ch(.3))gainMat('snowcone',1,X,Y)}else if(o===O_PALM&&ch(.4))getI('coconut',1,X,Y);
      else if(o===O_WILLOW&&ch(.35))getI('willow',1,X,Y);else if(o===O_LOG&&ch(.3))getI('mushroom',1,X,Y)}
    else if(w.g==='bamb'&&o===O_BA&&ch(.3)){S.kit=S.kit||{};S.kit.bamb=(S.kit.bamb||0)+1;toast(L('ได้หน่อไผ่ 1 · ปลูกได้ที่เกาะบ้าน','Got a bamboo shoot · plant it at home'),1600)}}catch(e){}
  return r}}
/* งอกใหม่: เกาะอื่นสุ่ม 2–3 วัน · เกาะบ้าน: ของที่ไม่มีตอ (กระบองเพชร ไผ่ เห็ดยักษ์ ขอนไม้) ไม่งอก */
{const ro=removeObj;removeObj=function(i,o){ro(i,o);try{const c=S.cut&&S.cut[SCN]&&S.cut[SCN][i];if(!c)return;
  if(SCN==='home'){if(!RG_TREE[o]&&RG_LONG[o]){delete S.cut.home[i]}}
  else if(RG_TREE[o]||RG_LONG[o])c[0]+=(Math.random()-.5)*864e5}catch(e){}}}
/* คำใบ้หาเมล็ด: ต่อท้ายคำใบ้เดิม */
try{const H={acorn:['ต้นไม้'],pinecone:['ต้นสน','pine'],coconut:['ต้นมะพร้าว','palm'],willow:['ต้นหลิว','willow'],mushroom:['ขอนไม้/เห็ดยักษ์','log or giant mushroom']};
  H.acorn[1]='tree';
  for(const k in H){const it=ITEM[k];if(!it)continue;const h=it.hint||['',''];
    it.hint=[(h[0]?h[0]+' · ':'')+'ตัด'+H[k][0]+'มีโอกาสได้',(h[1]?h[1]+' · ':'')+'sometimes from chopping a '+H[k][1]]}
}catch(e){}
window.__g125={KIT,TOOLS,dg:(x,y,g)=>doGather({x,y,g}),set:(x,y,o)=>{OBJ[x+y*MW]=o},cut:()=>S.cut,inv:id=>inv(id)};
}
