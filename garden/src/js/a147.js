/* ===== a147 เต็นท์เก่าตั้งแต่ต้นเกม · ปัดฝุ่นแทนสร้าง (m100 · ภาพ docs/tent-old-draft.png) =====
   หลังล็อกเกาะใหม่ วางเต็นท์ใบไม้ (O_TENT 2×1) ใกล้จุดเกิด ในสภาพเก่า (S.tentOld={x,y}) · แตะ → เดินไป (เส้นทางเต็นท์เดิม) → tentAsk ถูกห่อ → ปัดฝุ่น 2 วิ
   → S.tentOld.done + S.done.tent+1 (เควส/สายสร้างเดินต่อ) · เซฟเก่าที่ยังไม่มีเต็นท์และยังอยู่บท 0 ถึงข้อเต็นท์ → วางให้เหมือนกัน */
{
const TO=()=>S.tentOld&&!S.tentOld.done?S.tentOld:null;
let DS=null,DSsrc=null,DSsh=null;
function dusty(){const src=OS.tent;if(DS&&DSsrc===src&&DSsh===!!src._sh)return DS;
  const W=src.width,H=src.height,c=document.createElement('canvas');c.width=W;c.height=H+2;const b=c.getContext('2d');b.drawImage(src,0,2);
  const im=b.getImageData(0,0,W,H+2),d=im.data;let sd=7;const rnd=()=>{sd=(sd*16807)%2147483647;return sd/2147483647};
  for(let i=0;i<d.length;i+=4){if(!d[i+3])continue;let r=d[i]/255,g=d[i+1]/255,bb=d[i+2]/255;const mx=Math.max(r,g,bb),mn=Math.min(r,g,bb),v=mx,s=mx?(mx-mn)/mx:0;
    let h=0;if(mx!==mn){h=mx===r?(g-bb)/(mx-mn):mx===g?2+(bb-r)/(mx-mn):4+(r-g)/(mx-mn);h/=6;if(h<0)h+=1}
    let H2=h,S2=s,V2=v;if(h>.2&&h<.45&&s>.25){H2=.10+(h-.3)*.25;S2=Math.min(1,s*.75);V2=v*.85}else if(h<.15&&s>.3){S2=s*.6;V2=v*.85}
    const f=(n)=>{const k=(n+H2*6)%6;return V2-V2*S2*Math.max(0,Math.min(k,4-k,1))};
    d[i]=f(5)*255*.88+150*.12;d[i+1]=f(3)*255*.88+140*.12;d[i+2]=f(1)*255*.88+125*.12}
  const px=(x,y,c2)=>{if(x<0||y<0||x>=W||y>=H+2)return;const j=(y*W+x)*4;d[j]=c2[0];d[j+1]=c2[1];d[j+2]=c2[2];d[j+3]=c2[3]==null?255:c2[3]};
  const on=(x,y)=>d[(y*W+x)*4+3]>0;
  for(const [x,y] of [[11,15],[12,15],[22,14],[23,13],[19,9]])if(on(x,y+2))px(x,y+2,[58,44,30]);
  for(let k=0;k<22;k++){const x=(rnd()*W)|0,y=(rnd()*H)|0;if(on(x,y+2)&&rnd()<.8)px(x,y+2,[206,196,176])}
  for(const [x,y] of [[20,6],[21,7],[22,8],[21,9],[20,8],[22,6],[23,7],[19,7]])px(x,y,[236,236,240,200]);
  for(const [x,y,c2] of [[4,H+1,[176,128,64]],[6,H,[150,104,52]],[28,H+1,[176,128,64]],[30,H,[196,150,80]],[15,H+1,[150,104,52]]])px(x,y,c2);
  b.putImageData(im,0,0);DS=c;DSsrc=src;DSsh=!!src._sh;return c}
// หาที่วาง: ห่างจุดเกิด 3–8 ก้าว · 2 ช่องว่าง + แถวล่างเดินได้
function spot(){if(typeof bfs!=='function')return null;const sx=Math.floor(SPAWN[0]/TS),sy=Math.floor(SPAWN[1]/TS);let best=null;
  const free=(a,b,h)=>{if(!inb(a,b))return false;const j=a+b*MW,m=MAP[j];return (m===GRASS||m===SAND)&&(!OBJ[j]||GRASSO(OBJ[j]))&&!isFace(a,b)&&HGT[j]===h&&!(S.crops&&S.crops[j])&&!dropsHere().some(q=>q.x===a&&q.y===b)};
  try{const {D,list}=bfs(sx,sy);for(const i of list){if(D[i]<3||D[i]>8)continue;const x=i%MW,y=(i/MW)|0,h=HGT[i];
    if(!free(x,y,h)||!free(x+1,y,h)||!free(x,y+1,h)||!free(x+1,y+1,h)||!free(x,y-1,h)||!free(x+1,y-1,h))continue;
    if(!best||Math.abs(D[i]-5)<Math.abs(best[2]-5))best=[x,y,D[i]]}}catch(e){}
  return best}
function want(){if(SCN!=='home'||!S.isleLocked||S.creating||S.tentOld)return false;if(((S.done||{}).tent||0)>0)return false;
  for(let i=0;i<OBJ.length;i++)if(OBJ[i]===O_TENT)return false;
  if(!S.q)return false;if((S.q.c||0)>0)return false;
  try{const c0=__g73.QCH[0].q,ti=c0.findIndex(q=>q.id==='tent');if((S.q.i||0)>ti)return false}catch(e){return false}return true}
function put(){if(!want())return false;const p=spot();if(!p)return false;const [x,y]=p;
  for(const [a,b] of footTiles(MAT.tent,x,y))OBJ[a+b*MW]=O_FOOT;OBJ[x+y*MW]=O_TENT;try{markDirty(x,y);markDirty(x+1,y)}catch(e){}
  S.tentOld={x,y};try{saveMap()}catch(e){}save();return true}
{const l0=lockIsle;lockIsle=function(){const r=l0.apply(this,arguments);try{put()}catch(e){}return r}}
setInterval(()=>{try{if(S&&!CUT.on)put()}catch(e){}},3000);
// วาด
let DUST=0;
{const d11=drawObj11;drawObj11=function(x,y,o,list,Lt){const t=TO();if(o!==O_TENT||!t||t.x!==x||t.y!==y||SCN!=='home')return d11.apply(this,arguments);
  const X=x*TS+8,Y=y*TS+14;list.push([Y,()=>{castShadow(X+8,Y-1,30,14,Lt);const sp=dusty(),j=DUST>0?((Math.random()-.5)*1.6)|0:0;ds(sp,X+8+j,Y+3)}])}}
// แตะ: เส้นทางเต็นท์เดิมเรียก tentAsk เมื่อถึง → ปัดฝุ่นแทน
function nearOld(){const t=TO();if(!t)return false;return Math.hypot(P.x-(t.x*TS+16),P.y-(t.y*TS+10))<44}
function dustIt(){const t=TO();if(!t||DUST>0)return;DUST=2.2;sfx('rip');P.dir=P.x<t.x*TS+16?'r':'l';
  const iv=setInterval(()=>{DUST-=.15;const X=t.x*TS+16,Y=t.y*TS+6;for(let k=0;k<4;k++)part('puff',X+(Math.random()-.5)*30,Y+(Math.random()-.5)*18,{vy:-14,life:.7,c:Math.random()<.5?'#d8ccb0':'#bfae8c'});
    if(Math.random()<.35)sfx('rip');
    if(DUST<=0){clearInterval(iv);DUST=0;t.done=1;S.done=S.done||{};S.done.tent=(S.done.tent||0)+1;S.made=S.made||{};S.made.tent=Math.max(S.made.tent||0,1);
      for(let k=0;k<14;k++)part('spark',X+(Math.random()-.5)*34,Y+(Math.random()-.5)*20,{vy:-20,life:.9});sfx('found');try{markDirty(t.x,t.y)}catch(e){}save();
      toast(L('เต็นท์สะอาดแล้ว! · แตะเต็นท์เพื่อนอนพัก','The tent is clean! · Tap it to rest'),3400)}},150)}
{const ta=tentAsk;tentAsk=function(){if(nearOld())return dustIt();return ta.apply(this,arguments)}}
window.__g147={put,spot,want,dusty,TO,dustIt,nearOld,isDust:()=>DUST>0,spawn:()=>SPAWN};
}
