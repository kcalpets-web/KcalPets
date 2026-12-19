/* ===== a148 ทำอาหาร: ของยังไม่ครบสูตร → บอกว่าขาดอะไร ไม่เผาทิ้ง · เควสทำปลาย่างแต่ไม่มีกิ่งไม้ → วางกิ่งไม้ใกล้ตัว (m101) =====
   playtest: กองไฟใช้กิ่งหมด → ใส่ปลาอย่างเดียว → ไหม้ ปลาหาย เควสไม่ขยับ */
{
function cookMiss(pot){let best=null;
  for(const r of cookRecipes()){const left=Object.assign({},pot),miss=[];const keys=Object.keys(r.need).sort((a,b)=>(GRP[a]?1:0)-(GRP[b]?1:0));
    for(const k of keys){let n=r.need[k];const ids=GRP[k]?GRP[k].ids():[k];for(const id of ids)while(n>0&&(left[id]||0)>0){left[id]--;n--}if(n>0)miss.push([k,n])}
    if(!miss.length||Object.values(left).some(n=>n>0))continue;const tot=miss.reduce((s,m)=>s+m[1],0);if(!best||tot<best.tot)best={r,miss,tot}}
  return best}
const mName=k=>GRP[k]?L(GRP[k].th,GRP[k].en):nm(MAT[k]||ITEM[k]||{th:k,en:k});
{const cg0=cookGo;cookGo=function(){try{if(POT.length){const pot={};POT.forEach(i=>pot[i]=(pot[i]||0)+1);
  if(!cookFit(pot)){const m=cookMiss(pot);if(m){const txt=m.miss.map(([k,n])=>mName(k)+' '+n).join(', ');cookRefresh();const e=$('cookui');
    if(e)e.insertAdjacentHTML('afterbegin',`<div class="note" data-ckmiss="1" style="color:#b0402a;font-weight:700;margin-bottom:6px">${L(`ยังขาด ${txt} สำหรับ${nm(MAT[m.r.id])}`,`Still need ${txt} for ${nm(MAT[m.r.id])}`)}</div>`);
    sfx('tap');toast(L(`ยังขาด ${txt}`,`Still need ${txt}`),2400);return}}}}catch(e){}return cg0.apply(this,arguments)}}
function branchSpot(){const px=P.x/TS|0,py=P.y/TS|0;let list=[];try{list=bfs(px,py).list}catch(e){return null}
  for(const i of list){const x=i%MW,y=(i/MW)|0,d=Math.hypot(x-px,y-py);if(d<2||d>7)continue;const m=MAP[i];if(m!==GRASS&&m!==SAND||!freeTile(x,y))continue;
    if(DOCK&&Math.hypot(x*TS+8-DOCK[0],y*TS+8-DOCK[1])<56)continue;if(dropsHere().some(q=>q.x===x&&q.y===y))continue;return [x,y]}return null}
function branchPut(){if(SCN!=='home'||!S.isleLocked||S.creating)return false;const q=window.__g73&&window.__g73.qCur();if(!q||q.id!=='cook'||(S.cooked&&S.cooked.f_fish))return false;
  if(inv('branch')>0||dropsHere().some(d=>d.id==='branch'))return false;const t=branchSpot();if(!t)return false;
  dropsHere().push({id:'branch',x:t[0],y:t[1]});try{save()}catch(e){}
  if(!S.branchTip){S.branchTip=1;toast(L('Pixie: ต้องใช้กิ่งไม้ย่างปลานะ · มีกิ่งไม้ตกอยู่ใกล้ ๆ แน่ะ!','Pixie: We need a branch to grill fish · there\'s one on the ground nearby!'),3800)}return true}
setInterval(()=>{try{if(S&&!dlgOpen&&!sheetKind&&!(CUT&&CUT.on))branchPut()}catch(e){}},3000);
window.__g148={cookMiss,branchPut,branchSpot};
}
