// การเดินบนแผนที่ 3D (ผู้ออกแบบสั่ง v0.29): คำนวณทุกทางจากแต้มที่มี ชี้ลูกศรทุกหมุดที่ไปตกได้
// แตะลูกศร = เลือก (โชว์เส้นทาง) · กดยืนยัน หรือแตะลูกศรเดิมซ้ำ = เดิน · ไม่มีปุ่มสี่เหลี่ยมให้ลาก (ผู้ออกแบบตัดออก)
let spot=null; // {s ผู้เล่น, d:{หมุด: ทางเดิน}, to หมุดที่เลือก}
const spotOn=()=>!!(spot&&plan&&MAP.d3&&spot.s===S&&!S.bot),spotIds=()=>Object.keys(spot.d).map(Number);
// ทุกหมุดที่ไปตกได้ → ทางที่ผ่านหมุดซ้ำน้อยที่สุด แล้วสั้นที่สุด · จุดที่หยุดก่อนแต้มหมดได้ (ศึก เบาะแส บอส) นับด้วย
function spotsOf(from,n){const d={},bad=p=>(p.length-new Set(p).size)*99+p.length;(function go(p){const e=p[p.length-1],end=planEnd(p,n);if(end||G&&canStop(G,p)){if(e!==from&&(!d[e]||bad(p)<bad(d[e])))d[e]=p;if(end)return}for(const q of planNext(p,n))go([...p,q])})([from]);return d}
function spotStart(){spot={s:S,d:spotsOf(S.pos,face),to:null};hud();spotFit();let w=$('walk');if(!w){w=document.createElement('div');w.id='walk';$('hud').after(w)}
 w.className=spotIds().length>20?'many':'';w.innerHTML=spotIds().map(i=>`<i class="arw" data-p="${i}"><svg viewBox="0 0 40 46"><path d="M13 3H27V21H38L20 43L2 21H13Z" stroke="#2a1f3d" stroke-width="4" stroke-linejoin="round"/></svg></i>`).join('');spotLay();W3.wake()}
const spotFit=()=>W3.fitAll([S.pos,...spotIds()]);
// หมุดที่ใกล้นิ้วที่สุด วัดจากตัวลูกศรก่อน แล้วค่อยตัวหมุด
const spotNear=(x,y)=>{let b=null,bd=42;const up=spotIds().length>20?21:27;for(const i of spotIds()){const q=W3.xy(i),d=Math.min(Math.hypot(q[0]-x,q[1]-up-y),Math.hypot(q[0]-x,q[1]-y)+5);if(q[2]&&d<bd){bd=d;b=i}}return b};
function spotPick(i){if(!spot.d[i]){if(i!==S.pos)toast('แต้มนี้ไปตกตรงนั้นไม่ได้ เลือกหมุดที่มีลูกศร');return}if(i===spot.to)return walk();spot.to=i;plan=spot.d[i];beep(520,.06,'triangle');hud();spotLay()}
// วางลูกศรตามกล้องทุกเฟรม
function spotLay(){const w=$('walk');if(!w)return;if(!spotOn()){w.remove();return}for(const e of w.children){const i=+e.dataset.p,q=W3.xy(i);e.style.transform=`translate(${q[0]}px,${q[1]}px)`;e.style.display=q[2]?'':'none';e.classList.toggle('pk0',i===spot.to)}}
function walkBar(){const used=plan.length-1;return`<div class="say pts wkp ${face>6?'many':''}"><b>${used?planSay():`เดินได้ ${face} แต้ม`}</b><span>${[...Array(face)].map((_,i)=>`<i class="${i<used?'':'has'}"></i>`).join('')}</span></div>${spotOn()?`<div class="bot wkb"><button class="go roll" data-a="walk" ${used?'':'disabled'}>${used?'ยืนยัน':die(face)+'แตะลูกศรที่อยากไป'}</button></div>`:''}`}
