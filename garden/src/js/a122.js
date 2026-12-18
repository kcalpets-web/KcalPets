/* ===== a122 · แผงเวลาเล็ก 2 แถว + แผนที่ 124×93 (แผงรวมแผนที่เกือบจัตุรัส) (m75) ===== */
{
const st=document.createElement('style');st.textContent=`
#mm{height:93px!important}#mm .ring{height:93px!important}
#ck .c{width:24px!important}#ck .c img{width:18px!important;height:18px!important}
#ck .m .d{font-size:9px!important;padding:1px 0!important;border-bottom-width:1.5px!important}
#ck{border-width:2px!important}#ck .m{border-left-width:2px!important;border-right-width:2px!important}
#mm .ring{border-width:2px!important;box-shadow:0 2px 0 var(--ink)!important}#ckg{border-width:2px!important;box-shadow:0 2px 0 var(--ink)!important}#ck .m .t{font-size:12px!important;padding:1px 0!important}`;
document.head.appendChild(st);
const CW=200,CH=150,CX=100,CY=75;mmC.height=CH;
mmDraw=function(){if(!S||!S.look||S.creating||!MAP){mmEl.style.visibility='hidden';return}mmEl.style.visibility='';
  mmEl.classList.toggle('bounce',!!(S.mapHint&&!S.mapSeen));
  const now=Date.now();if(mmBK!==SCN+MW+'x'+MH||now-mmBT>1200){mmBK=SCN+MW+'x'+MH;mmBT=now;mmBuild()}
  if(mmC.height!==CH)mmC.height=CH;
  const R=SCN==='sea'?24:10,s=CW/(2*R),px=P.x/TS,py=P.y/TS,ox=px-CX/s,oy=py-CY/s,g2=mmG;g2.imageSmoothingEnabled=false;g2.fillStyle=SCN==='sea'?'#4596cc':'#4ea4d6';g2.fillRect(0,0,CW,CH);
  g2.drawImage(mmBase,0,0,mmBase.width,mmBase.height,Math.round(-ox*s),Math.round(-oy*s),MW*s,MH*s);
  faDots(g2,s,ox,oy,5);
  const its=mpins().map((p,i)=>[p[0]+.5,p[1]+.5,PINSP[MPC[i]],0]);if(boatHere())its.push([DOCK[0]/TS,DOCK[1]/TS,BOATI,1]);
  for(const [wx,wy,sp,isB] of its){const mx=(wx-ox)*s,my=(wy-oy)*s,near=Math.hypot(wx-px,wy-py)<2.2;
    if(Math.abs(mx-CX)<CX-18&&Math.abs(my-CY)<CY-16){const k2=isB?2.4:3,bob=!isB&&near?Math.round(Math.sin(T*6)*3)-3:0;g2.drawImage(sp,Math.round(mx-sp.width*k2/2),Math.round(my-sp.height*k2+(isB?8:2)+bob),sp.width*k2,sp.height*k2);continue}
    const a=Math.atan2(my-CY,mx-CX),hx=CX-20,hy=CY-20,k=Math.min(hx/Math.abs(Math.cos(a)||1e-6),hy/Math.abs(Math.sin(a)||1e-6)),ex=CX+Math.cos(a)*k,ey=CY+Math.sin(a)*k;
    g2.save();g2.translate(ex,ey);g2.fillStyle='#fff8ef';g2.strokeStyle='#4a3428';g2.lineWidth=4;g2.beginPath();g2.arc(0,0,15,0,6.283);g2.fill();g2.stroke();
    const k2=isB?2:2.4;g2.drawImage(sp,-sp.width*k2/2,-sp.height*k2/2,sp.width*k2,sp.height*k2);g2.rotate(a);g2.fillStyle='#4a3428';g2.beginPath();g2.moveTo(24,0);g2.lineTo(16,-7);g2.lineTo(16,7);g2.fill();g2.restore()}
  g2.save();g2.translate(CX,CY+12);g2.scale(.85,.85);mapFace(g2,0,0);g2.restore()};
/* m81: แผนที่เล็กวาดตามเฟรมจอ (ทุกเฟรม) แทนทุก 120 มิลลิวินาที เดินแล้วไม่กระตุก · ตัวจับเวลาเดิมเรียก mmDraw = ขอวาดเฟรมถัดไป */
const mmReal=mmDraw;let mmLast=0,mmWant=1;mmDraw=function(){mmWant=1};
let mmPX=0,mmPY=0;(function mmLoop(t){requestAnimationFrame(mmLoop);try{if(t-mmLast<14)return;const mv=P&&(P.x!==mmPX||P.y!==mmPY);if(!mmWant&&!mv)return;mmLast=t;mmWant=0;if(P){mmPX=P.x;mmPY=P.y}mmReal()}catch(e){}})(0);
window.__g122={CW,CH,mmReal};
}
