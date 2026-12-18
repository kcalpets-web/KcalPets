/* ===== a130 · ย้ายของที่วางแล้ว (m85) · กดค้างที่ของบนเกาะบ้าน 0.5 วิ หรือใช้เครื่องมือ "ย้าย" ในโหมดวางของ → ยกขึ้น (ผ่านยางลบเดิม = ย้อนได้ ของคืนครบ)
   → ของชิ้นใหญ่: ภาพโปร่งขึ้นที่เดิม ลากไปแล้วกด "วางตรงนี้" · ชุดวางช่องเดียว: แตะที่ใหม่ · วางแล้วกลับเป็นเครื่องมือย้าย
   ของที่เก็บสถานะ (เล้า รังผึ้ง ถังหมัก เตา ฯลฯ ใน FARM() คีย์ "x,y") ย้ายสถานะตามไปด้วย (S.mvHold[id] = คิวรอวาง) · อาคาร (สร้างด้วยช่าง/รื้อ) ย้ายไม่ได้ ===== */
{
const MV={sw:0,back:0,placed:0};
SP.t_move=outlineSpr(["......w......",".....www.....","....wwwww....","......w......","..w...w...w..",".ww...w...ww.","wwwwwwYwwwwww",".ww...w...ww.","..w...w...w..","......w......","....wwwww....",".....www.....","......w......"].map(r=>r.split('')),{w:'#ffd75e',Y:'#f0a030',k:'#4a3428'});
if(!TOOLS.some(t=>t.id==='move'))TOOLS.splice(TOOLS.findIndex(t=>t.id==='erase'),0,{id:'move',th:'ย้าย',en:'Move'});TOOLC.move='#ffd75e';
/* บ้านผู้เล่น + เรือ ย้ายไม่ได้ · อาคารอื่นที่สร้างเสร็จแล้วย้ายได้ฟรี (ไม่เป็นนั่งร้านใหม่: นับจาก S.done) */
const NOMV={tent:1,hut:1,brickh:1,house2:1,sail:1};
function isBld(id,x,y){return !!NOMV[id]}
{const ra=razeAnchor;razeAnchor=function(){if(MV.byp)return null;return ra.apply(this,arguments)}}
const inSite=(x,y)=>!!(S.sites&&S.sites[x+','+y]);
function pickOf(x,y){if(SCN!=='home'||!inb(x,y))return null;const o=obj(x,y);if(!o)return null;
  let a=null;if(o===O_FOOT)a=anchorOf(x,y);else if(PLACEO[o])a=[x,y,PLACEO[o]];
  if(a){const r=PLACEO[obj(a[0],a[1])];if(!r||!r.id||r.id==='bench')return null;if(isBld(r.id,a[0],a[1]))return {bld:1};if(inSite(a[0],a[1]))return {site:1};return {id:r.id,x:a[0],y:a[1],big:ghostTool(r.id)}}
  if(KITO[o]&&o!==O_FOOT)return {id:KITO[o],x,y,kit:1};return null}
/* เครื่องมือย้าย: ยกของขึ้น */
{const a0=applyTool;applyTool=function(tool,x,y,st){if(tool!=='move')return a0.apply(this,arguments);
  if(!PM.place||MV.sw||st.size)return false;const p=pickOf(x,y);if(!p)return false;
  if(p.site){toast(L('กำลังสร้างอยู่ · รอสร้างเสร็จก่อนแล้วค่อยย้าย','Still being built · move it once it\'s finished'),2600);return false}
  if(p.bld){toast(L('บ้านของเราย้ายไม่ได้','Your home can\'t be moved'),2200);return false}
  const k=fk(p.x,p.y),F=FARM(),d=F[k];MV.byp=1;let ok=false;try{ok=applyTool('erase',x,y,st)}finally{MV.byp=0}if(!ok)return false;
  if(d){delete F[k];S.mvHold=S.mvHold||{};(S.mvHold[p.id]=S.mvHold[p.id]||[]).push(d);st.mv={k,id:p.id,d}}
  MV.sw={id:p.id,x:p.x,y:p.y,big:p.big};sfx('pop');return true}}
/* วางของที่ยกมา: ย้ายสถานะไปที่ใหม่ */
{const a1=applyTool;applyTool=function(tool,x,y,st){const r=a1.apply(this,arguments);
  try{if(r&&PM.place&&tool!=='move'&&tool!=='erase'){const h=S.mvHold&&S.mvHold[tool];if(h&&h.length&&PLACEO[OBJ[x+y*MW]]){FARM()[fk(x,y)]=h.shift();if(!h.length)delete S.mvHold[tool]}
    if(MV.back===tool){MV.back=0;MV.placed=1}}}catch(e){}return r}}
{const se=strokeEnd;strokeEnd=function(){const r=se.apply(this,arguments);
  if(MV.sw){const s=MV.sw;MV.sw=0;MV.back=s.id;PM.tool=s.id;paintUI();if(s.big){GH={tool:s.id,x:s.x,y:s.y,drag:0}}
    setTimeout(()=>toast(s.big?L('ยกขึ้นแล้ว · ลากไปที่ใหม่ แล้วกด "วางตรงนี้"','Picked up · drag it to a new spot, then tap "Place here"'):L('ยกขึ้นแล้ว · แตะที่ใหม่เพื่อวาง','Picked up · tap a new spot to put it down'),2800),60)}
  else if(MV.placed){MV.placed=0;PM.tool='move';paintUI();try{faSpawn()}catch(e){}}return r}}
/* ย้อน: สถานะกลับที่เดิม */
{const u0=undoPaint;undoPaint=function(){const st=PM.undo[PM.undo.length-1];u0.apply(this,arguments);try{if(st&&st.mv&&PM.undo[PM.undo.length-1]!==st){const {k,id,d}=st.mv,h=S.mvHold&&S.mvHold[id];
  if(h){const i=h.indexOf(d);if(i>=0)h.splice(i,1);if(!h.length)delete S.mvHold[id]}FARM()[k]=d;MV.back=0;save()}}catch(e){}}}
/* ปุ่ม "ย้าย" แสดงเฉพาะโหมดวางของ */
{const u1=paintUI;paintUI=function(){u1.apply(this,arguments);const b=document.querySelector('#ptools .tb[data-tool="move"]');if(b)b.style.display=PM.place?'':'none'}}
/* กดค้างที่ของบนเกาะบ้าน → ยกขึ้นเลย */
{let lp=null;const clr=()=>{if(lp){clearTimeout(lp.t);lp=null}};
  cv.addEventListener('pointerdown',e=>{clr();if(PM.on||SCN!=='home'||dlgOpen||CUT.on||PT.size!==1||!S.isleLocked)return;const [wx,wy]=toWorld(e),tx=Math.floor(wx/TS),ty=Math.floor(wy/TS);
    let hit=null;for(const [x,y] of [[tx,ty],[tx,ty+1]]){let rz=null;try{rz=razeAnchor(x,y)}catch(_){}if(rz)return;const p=pickOf(x,y);if(p&&!p.bld&&!p.site){hit=[x,y];break}}if(!hit)return;
    lp={x0:e.clientX,y0:e.clientY,t:setTimeout(()=>{lp=null;if(PT.size!==1||dlgOpen||PM.on)return;P.path=[];P.act=null;P.work=null;mark=null;try{const B=window.__g128.BND;B.pend=null;B.go=null;B.q=null;B.hold=0}catch(_){}
      try{navigator.vibrate&&navigator.vibrate(15)}catch(_){}moveStart(hit[0],hit[1])},500)}});
  cv.addEventListener('pointermove',e=>{if(lp&&Math.hypot(e.clientX-lp.x0,e.clientY-lp.y0)>10)clr()});
  for(const ev of ['pointerup','pointercancel','pointerleave'])cv.addEventListener(ev,clr)}
/* กดค้างที่อาคาร → หน้ารื้อเดิม + ปุ่ม "ย้าย" */
{const rk=razeAsk;razeAsk=function(x,y){const r=rk.apply(this,arguments);try{const p=pickOf(x,y)||pickOf(x,y+1);const ac=document.querySelector('#dlg.on .acts');if(!p||p.bld||p.site||!ac||ac.querySelector('[data-mv]'))return r;
  const b=document.createElement('button');b.className='btn w';b.dataset.mv='1';b.innerHTML=`<img src="${icon('t_move',2)}" alt="" style="width:16px;height:16px;image-rendering:pixelated;vertical-align:-3px"> ${L('ย้าย','Move')}`;
  b.onclick=e=>{e.stopPropagation();dlgX();setTimeout(()=>moveStart(p.x,p.y),120)};ac.insertBefore(b,ac.lastElementChild)}catch(e){}return r}}
function moveStart(x,y){placeMode('move');if(!PM.on)return;strokeBegin(x,y);strokeEnd(false)}
window.__g130={get PM(){return PM},rz:(x,y)=>razeAsk(x,y),MV,isBld,inSite,ra:(x,y)=>razeAnchor(x,y),bt:()=>typeof BUILDT!=="undefined"&&Object.keys(BUILDT),pickOf,moveStart,apply:(t,x,y)=>{strokeBegin(x,y);strokeEnd(false)},get GH(){return GH},ghCommit:()=>ghCommit(),undo:()=>undoPaint(),done:()=>$('pdone').onclick&&$('pdone').onclick()};
}
