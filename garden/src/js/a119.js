/* ===== a119 · กล้องตามตัวละครตลอด (ตัวละครอยู่กลางจอเสมอ) · นอกแผนที่วาดทะเลต่อ (m73) ===== */
{
const FREE=()=>!(CUT.on||PM.on||INTRO.on||SCN==='sea'||SCN==='mine');
{const c0=camTo;camTo=function(snap){if(!FREE()||!P)return c0(snap);cam.x=Math.round(P.x)-(VW>>1);cam.y=Math.round(P.y)-(VH>>1)-8}}
{const cc=clampCam;clampCam=function(){if(!FREE())return cc.apply(this,arguments)}}
// ทะเลรอบแผนที่: ตัดลายทะเลจากมุมแผนที่ (ช่องทะเลล้วน) มาปูซ้ำ
let SB={k:'',pat:null};
function seaPat(){const k=SCN+'|'+MW+'x'+MH;if(SB.k===k&&SB.pat)return SB.pat;SB.k=k;SB.pat=null;const N=4;
  const ok=(x0,y0)=>{for(let y=y0;y<y0+N;y++)for(let x=x0;x<x0+N;x++)if(!inb(x,y)||MAP[x+y*MW]!==SEA||OBJ[x+y*MW])return false;return true};
  for(const [x,y] of [[0,0],[MW-N,0],[0,MH-N],[MW-N,MH-N]])if(ok(x,y)){const c=document.createElement('canvas');c.width=c.height=N*TS;c.getContext('2d').drawImage(world,x*TS,y*TS,N*TS,N*TS,0,0,N*TS,N*TS);
    SB.pat=g.createPattern(c,'repeat');SB.ox=x*TS;SB.oy=y*TS;break}
  return SB.pat}
window.__seaBg=(cx,cy)=>{if(SCN==='mine'||SCN==='sea')return false;const p=seaPat();if(!p)return false;g.save();g.translate(-cx+SB.ox,-cy+SB.oy);g.fillStyle=p;g.fillRect(cx-SB.ox,cy-SB.oy,VW,VH);g.restore();return true};
// ขอบแผนที่: ช่องทะเล 4 แถวริมขอบค่อย ๆ กลืนเป็นลายทะเลด้านนอก (ไม่เห็นรอยต่อ)
const EA=[.8,.6,.4,.2];
window.__seaEdge=(cx,cy)=>{if(SCN==='mine'||SCN==='sea'||!FREE())return;const p=seaPat();if(!p)return;let e=null;try{e=camExt()}catch(er){}
  const x0=Math.max(0,(cx/TS|0)-1),x1=Math.min(MW-1,((cx+VW)/TS|0)+1),y0=Math.max(0,(cy/TS|0)-1),y1=Math.min(MH-1,((cy+VH)/TS|0)+1);
  if(x0>EA.length&&x1<MW-1-EA.length&&y0>EA.length&&y1<MH-1-EA.length)return;
  g.save();g.translate(-cx+SB.ox,-cy+SB.oy);g.fillStyle=p;
  for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++){const d=Math.min(e&&e.L?99:x,e&&e.R?99:MW-1-x,e&&e.T?99:y,e&&e.B?99:MH-1-y);if(d>=EA.length||MAP[x+y*MW]!==SEA)continue;
    g.globalAlpha=EA[d];g.fillRect(x*TS-SB.ox,y*TS-SB.oy,TS,TS)}
  g.restore()};
// แผนที่เปลี่ยน (วาด/ถม) → ทำลายใหม่
setInterval(()=>{SB.k=''},5000);
window.__g119={SB,FREE};
}
