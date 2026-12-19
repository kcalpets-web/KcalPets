/* ===== a146 คันเบ็ดไม่หายตอนสร้างเกาะ · น้องไม่ดมของระหว่างสร้างเกาะ (m99) =====
   lockIsle → spawnDaily(true) ล้างของบนพื้นโดยไม่วางคันเบ็ดวันแรกกลับมา → ผู้เล่นใหม่ติดเควสตกปลา
   แก้: หลังล็อกเกาะใหม่ วางคันเบ็ด+ขวดบนหาดใกล้จุดเกิด · กันพลาด: ถึงเควสตกปลาแล้วยังไม่มีคันเบ็ด วางให้บนหาดใกล้ตัว */
{
const has=id=>dropsHere().some(d=>d.id===id);
function beachNear(px,py){const L=[];let ok=null;try{const sx=Math.floor(SPAWN[0]/TS),sy=Math.floor(SPAWN[1]/TS);ok=new Set(bfs(sx,sy).list)}catch(e){}
  for(let y=1;y<MH-1;y++)for(let x=1;x<MW-1;x++){if(MAP[x+y*MW]!==SAND||!freeTile(x,y))continue;if(ok&&!ok.has(x+y*MW))continue;
    if(DOCK&&Math.hypot(x*TS+8-DOCK[0],y*TS+8-DOCK[1])<56)continue;/* m100: ห่างท่าเรือ แตะแล้วไม่กลายเป็นแตะเรือ */
    let sea=false;for(let j=-2;j<=2&&!sea;j++)for(let i=-2;i<=2;i++)if(at(x+i,y+j)===SEA){sea=true;break}if(sea)L.push([x,y])}
  return L.sort((a,b)=>Math.hypot(a[0]-px,a[1]-py)-Math.hypot(b[0]-px,b[1]-py))}
function rodPut(px,py){if(SCN!=='home'||!S.isleLocked||S.creating)return false;const nR=!found('rod')&&!has('rod'),nB=!found('bottle')&&!has('bottle');if(!nR&&!nB)return false;
  const L=beachNear(px,py);if(!L.length)return false;
  if(nR){const t=L.splice(Math.min(2,L.length-1),1)[0];dropsHere().push({id:'rod',x:t[0],y:t[1]})}
  if(nB&&L.length){const t=L.splice(0,1)[0];dropsHere().push({id:'bottle',x:t[0],y:t[1]})}
  try{save()}catch(e){}return nR}
{const l0=lockIsle;lockIsle=function(){const isNew=!!S.creating;const r=l0.apply(this,arguments);if(isNew)try{rodPut(SPAWN[0]/TS|0,SPAWN[1]/TS|0)}catch(e){}return r}}
setInterval(()=>{try{if(!S||SCN!=='home'||found('rod')||has('rod'))return;const q=window.__g73&&window.__g73.qCur();if(!q||q.id!=='fish')return;
  if(rodPut(P.x/TS|0,P.y/TS|0)&&!S.rodTip){S.rodTip=1;toast(L('Pixie: เห็นคันเบ็ดแวววาวอยู่ริมหาดแน่ะ!','Pixie: I see a fishing rod glinting on the beach!'),3600)}}catch(e){}},4000);
{const st0=sniffTarget;sniffTarget=function(){if(S&&S.creating)return null;return st0.apply(this,arguments)}}
/* gainMat กับของที่ไม่ใช่วัตถุดิบ (เช่น แก้วทะเลจากงานดาวตก a135) → error ตอนขึ้นข้อความ · ส่งไป gain() แทน */
{const gm0=gainMat;gainMat=function(id,n,x,y){if(!MAT[id]&&ITEM[id]){for(let k=0;k<(n||1);k++)gain(id,x,y);return}return gm0.apply(this,arguments)}}
setInterval(()=>{try{if(!S||SCN!=='home'||found('rod')||!DOCK)return;const d=dropsHere().find(q=>q.id==='rod');if(!d||Math.hypot(d.x*TS+8-DOCK[0],d.y*TS+8-DOCK[1])>=56)return;
  const L=beachNear(d.x,d.y);if(L.length){d.x=L[0][0];d.y=L[0][1];save()}}catch(e){}},3000);
window.__g146={rodPut,sniff:()=>sniffTarget(),found:id=>found(id),place:id=>placeMode(id),gainMat:(id,n)=>gainMat(id,n),dock:()=>DOCK};
}
