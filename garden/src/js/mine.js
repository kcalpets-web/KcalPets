/* ===== a112 · ⛏️ เหมืองเก่า (เกาะเนินทราย) · รอบ 2: ชั้น 1–40
   ฉาก 'mine' สร้างใหม่ทุกครั้งที่ลงชั้น (SCX.mine ลบแล้วสร้าง) · ผนัง = OBJ O_CW (BLOCK) วาดลง world ผ่านห่อ paintRegion (GEN==='mine')
   หิน: O_MST หิน · O_MCU ทองแดง · O_MFE เหล็ก (ชั้น 21+) · O_MCO ถ่านหิน (ชั้นลงท้าย 2/8 · 1–3 ก้อน) · บันไดลงซ่อนใต้หิน 1 ก้อน (+ โอกาส 7% ทุกก้อน)
   O_MUP บันไดขึ้น = ออกเหมือง · O_MLIFT ลิฟต์ (ชั้น 5n · S.mine.lift = ชั้นลึกสุดที่ปลดลิฟต์) · O_MCH หีบ (ชั้น 10n · S.mine.ch[f]) · O_MDN บันไดลง
   ชั้น 40: ทางลงถล่ม (เปิดรอบหน้า) · แสง: มืด + แสงตะเกียงผนัง/ตัวละคร (วาดใน __mg ก่อนหลอดพลังงาน) · S.mine={lift,deep,ch} ===== */
{
const O_CW=120,O_MST=121,O_MCU=122,O_MFE=123,O_MCO=124,O_MDN=125,O_MUP=126,O_MLIFT=127,O_MCH=128,O_MLAMP=129,O_MCART=130,O_MENT=131,O_MBEAM=132,O_MAU=133,O_MXT=134,O_MSPG=135,O_MGLW=136,O_MLAST=136;
const ROCKS=new Set([O_MST,O_MCU,O_MFE,O_MCO,O_MAU,O_MXT]),isRock=o=>ROCKS.has(o);
for(const o of [O_CW,O_MST,O_MCU,O_MFE,O_MCO,O_MUP,O_MLIFT,O_MCH,O_MCART,O_MENT,O_MDN,O_MAU,O_MXT,O_MSPG])BLOCK[o]=1;MCOL[O_MAU]='#ffd75e';MCOL[O_MXT]='#b48ae6';MCOL[O_MSPG]='#79cff2';
MCOL[O_CW]='#2e2622';for(const o of [O_MST,O_MCU,O_MFE,O_MCO])MCOL[o]='#7a6e62';MCOL[O_MCU]='#e8873a';MCOL[O_MDN]='#1a1412';MCOL[O_MCH]='#c08a5a';
const MS=()=>{S.mine=S.mine||{};const m=S.mine;m.ch=m.ch||{};m.lift=m.lift||0;m.deep=m.deep||0;return m};
const MAXF=120;let FL=1;
const zoneOf=f=>f<=40?0:f<=80?1:2;
// ---------- สี ----------
const ZP=[{fl:[[84,68,56],[102,84,68],[120,100,80],[140,118,94]],top:[[20,16,14],[28,23,20],[38,31,26]],face:[[74,58,46],[96,78,62],[118,96,76],[142,116,90]],ln:[18,14,12]},
  {fl:[[58,62,70],[72,76,84],[88,92,100],[104,108,116]],top:[[24,26,32],[32,35,42],[42,45,54]],face:[[56,58,66],[70,74,82],[86,90,100],[102,106,116]],ln:[18,19,24]},
  {fl:[[52,44,66],[64,54,80],[78,66,96],[92,80,112]],top:[[20,16,28],[28,22,38],[38,30,50]],face:[[50,40,64],[64,52,80],[80,66,98],[96,82,116]],ln:[14,11,20]}];
const rgb=c=>`rgb(${c.map(Math.round).join(',')})`;
// ---------- วาดพื้น/ผนังลง world ----------
const isW=(x,y)=>!inb(x,y)||OBJ[x+y*MW]===O_CW;
function paintMine(tx0,ty0,tx1,ty1){const Z=ZP[zoneOf(FL)],b=WB;tx0=Math.max(0,tx0);ty0=Math.max(0,ty0);tx1=Math.min(MW-1,tx1);ty1=Math.min(MH-1,ty1);
  for(let ty=ty0;ty<=ty1;ty++)for(let tx=tx0;tx<=tx1;tx++){const w=isW(tx,ty),face=w&&!isW(tx,ty+1);
    for(let yy=0;yy<16;yy++)for(let xx=0;xx<16;xx++){const px=tx*16+xx,py=ty*16+yy;let c;
      if(!w){const n=vn(px,py,5,FL*7+3)*.7+vn(px,py,2,FL+9)*.3;let t=n*1.05-.05;
        if(isW(tx,ty-1))t-=yy<5?(5-yy)*.12:0;if(isW(tx-1,ty)&&xx<2)t-=.18;if(isW(tx+1,ty)&&xx>13)t-=.1;
        c=dpick(Z.fl,t,px,py);if(hh(px*13+py*71+FL)%97===0)c=Z.fl[3];if(hh(px*29+py*7+FL*3)%151===0)c=Z.fl[0]}
      else if(face&&yy>=3){const t=(yy-3)/13,band=Math.sin(py*.9+vn(px,py,6,FL)*4)*.5+.5;
        c=dpick(Z.face,.85-t*.55+band*.18+(vn(px,py,3,FL*5)-.5)*.3,px,py);if(yy===15)c=Z.ln;else if(yy===3)c=Z.face[3]}
      else{const n=vn(px,py,4,FL*3+1);let t=n;const ex=!isW(tx-1,ty)&&xx<1||!isW(tx+1,ty)&&xx>14||!isW(tx,ty-1)&&yy<1;c=dpick(Z.top,t,px,py);if(ex)c=Z.face[2];
        if(hh(px*5+py*37+FL)%61===0)c=Z.face[1]}
      b.fillStyle=rgb(c);b.fillRect(px,py,1,1)}}}
{const pr0=paintRegion;paintRegion=function(a,b2,c,d){if(GEN==='mine')return paintMine(a,b2,c,d);return pr0.apply(this,arguments)}}
// ---------- สไปรต์ ----------
const MSPR={};
function rockC(z,dark){const P=dark?{ln:'#1a1618',dk:'#2e2a2e',base:'#44404a',lt:'#5a5662',hi:'#767284'}:[{ln:'#241c18',dk:'#62564c',base:'#8a7c6e',lt:'#a89a8a',hi:'#cabca8'},{ln:'#1e2026',dk:'#4c5260',base:'#6a7282',lt:'#8a92a2',hi:'#aab2c0'},{ln:'#1c1626',dk:'#4a3e5e',base:'#66587e',lt:'#84769c',hi:'#a496ba'}][z];return P}
function specks(c,seed,cols,n){const b=c.getContext('2d'),w=c.width,h=c.height,d=b.getImageData(0,0,w,h).data,ok=(x,y)=>x>0&&y>0&&x<w-1&&y<h-1&&d[(x+y*w)*4+3]&&d[(x-1+y*w)*4+3]&&d[(x+1+y*w)*4+3]&&d[(x+(y-1)*w)*4+3]&&d[(x+(y+1)*w)*4+3];
  let k=0;for(let t=0;t<400&&k<n;t++){const x=1+hh(seed*31+t*7)%(w-2),y=1+hh(seed*17+t*13)%(h-2);if(!ok(x,y)||!ok(x+1,y))continue;
    b.fillStyle=cols[0];b.fillRect(x,y,2,2);b.fillStyle=cols[1];b.fillRect(x,y,1,1);b.fillStyle=cols[2];if(ok(x+1,y+2))b.fillRect(x+1,y+2,1,1);k++}return c}
function mkRocks(){for(let z=0;z<3;z++){const C=rockC(z);MSPR['st'+z]=[blob(13,10,C,3+z,.09),blob(11,8,C,5+z,.07),blob(14,10,C,8+z,.1)]}
  const ore=(k,seed,cols,dark)=>{for(let z=0;z<3;z++)MSPR[k+z]=[0,1,2].map(i=>specks(blob([13,12,14][i],[10,9,10][i],rockC(z,dark),seed+i+z*5,.09),seed+i,cols,5+i))};
  ore('cu',11,['#e8873a','#ffc27a','#2f8a74']);ore('fe',21,['#cdb9ab','#f2e6dc','#9a4a32']);ore('co',31,['#121014','#8a8aa0','#000'],1);ore('au',41,['#f2b93a','#fff4a8','#9a6a10']);
  const XP={k:'#2a1840',u:'#b48ae6',U:'#7350b0',c:'#9fe4ff',C:'#3d86c6',w:'#fff8ef',s:'#5a5070',S:'#3a3250'};
  MSPR.xt=[R(["....k.......","...kuk..k...","...kuUk.kck.","..kwuUk.kcCk","..kuuUkkwcCk",".kkuuUkkccCk","ksskuUksccCk","kssskkksccks","kSssssssskSk",".kSSSSSSSSk.","..kkkkkkkk.."],XP),R([".......k....","..k...kck...",".kuk..kwck..",".kwUk.kccCk.",".kuUkkkccCk.","kkuUkuukcCk.","ksskuUUkkkss","ksssskkssssk","kSSsssssSSSk",".kkkkkkkkkk."],XP)];
  MSPR.spg=R(["...kkkkkkkk...",".kkcccccccckk.","kccCcccwccCcck","kcCccccccccCck","kcccwcccccCcck",".kkcccccccckk.","...kkkkkkkk..."],{c:'#79cff2',C:'#3d86c6',w:'#fff8ef'});
  MSPR.glw=[R(["..kkk..",".kcwck.","kccccck",".kkkkk.","..kSk..","..kSk.."],{c:'#7ff0d8',w:'#fff8ef',S:'#c9c2b6'}),R([".kkk.....",".kcck.kk.","kcwcck..k","kkkkkkcck","..kS.kkkk","..kS..kS."],{c:'#b8a0ff',w:'#fff8ef',S:'#c9c2b6'})]}
const R=(rows,pal)=>spr(rows,pal);
const WP={a:'#3a2a1e',b:'#a8744c',B:'#6e4a32',n:'#d9a86c',d:'#140f0d',D:'#241c18',i:'#5a5662',I:'#8a8696',y:'#ffd75e',Y:'#e0a92e',h:'#fff4c2',o:'#e8873a'};
function mkMisc(){
  MSPR.dn=R(["...kkkkkkkk...",".kkDDDDDDDDkk.","kDDdddddddddDk","kDdbddddddbddk","kDdBbbbbbbBddk","kDdbddddddbddk","kDdBbbbbbbBddk",".kDbddddddbdk.","..kkkkkkkkkk.."],WP);
  MSPR.up=R(["..k......k..","..kb....bk..","..kbkkkkbk..","..kbnnnnbk..","..kbkkkkbk..","..kb....bk..","..kbkkkkbk..","..kbnnnnbk..","..kbkkkkbk..","..kb....bk..","..kbkkkkbk..","..kbnnnnbk..","..kbkkkkbk..","..kb....bk..","..kbkkkkbk..","..kbnnnnbk..","..kbkkkkbk..","..kB....Bk..",".kkB....Bkk.","............"],WP);
  MSPR.lift=R(["kkkkkkkkkkkkkkkk","kbnnnnnnnnnnnnbk","kBBBBBBBBBBBBBBk","kbk....kk....kbk","kbk....ss....kbk","kbk...kkkk...kbk","kbk..kIiiIk..kbk","kbk..kiyyik..kbk","kbk..kiyhik..kbk","kbk..kIiiIk..kbk","kbk..kkkkkk..kbk","kbkkkkkkkkkkkkbk","kbkIiIiIiIiIiIbk","kbkiddddddddiIbk","kbkIddddddddiIbk","kbkiddddddddiIbk","kbkIddddddddiIbk","kbkiddddddddiIbk","kbkIiIiIiIiIiIbk","kbkkkkkkkkkkkkbk","kBk..........kBk","kkk..........kkk"],Object.assign({s:'#c9c2b6'},WP));
  MSPR.ch=R(["..kkkkkkkkkk..",".kbnnnnnnnnbk.","kbnnbbbbbbnnbk","kIiiiiyyiiiiIk","kBbbbkYYkbbbBk","kbBbbbkkbbbBbk","kBbbbbbbbbbbBk","kbBbbbbbbbbBbk","kIiiiiiiiiiiIk",".kkkkkkkkkkkk."],WP);
  MSPR.cho=R(["..kkkkkkkkkk..",".kDDDDDDDDDDk.","kDdddddddddddk","kIiiiyyiiiiiIk","kBbyyhhyybbbBk","kbBbbbkkbbbBbk","kBbbbbbbbbbbBk","kbBbbbbbbbbBbk","kIiiiiiiiiiiIk",".kkkkkkkkkkkk."],WP);
  MSPR.lamp=R([".kk.","kyyk","kyhk","kYyk",".kk.",".BB."],WP);
  MSPR.cart=R(["kkkkkkkkkkkkkk","kIiiiiiiiiiiIk","kissssssssssik","kIiiiiiiiiiiIk","kiIiiiiiiiiIik",".kkkkkkkkkkkk.","..kIk....kIk..","...k......k..."],Object.assign({s:'#7a6c60'},WP));
  MSPR.cartO=R(["..k.kk.k......","kkokkookkkkkkk","kIiiiiiiiiiiIk","kissssssssssik","kIiiiiiiiiiiIk","kiIiiiiiiiiIik",".kkkkkkkkkkkk.","..kIk....kIk..","...k......k..."],Object.assign({s:'#7a6c60'},WP));
  MSPR.beam=R(["kkkkkkkkkkkkkkkk","knnnnnnnnnnnnnnk","kBBBBBBBBBBBBBBk","kbk..........kbk","kbk..........kbk","kbk..........kbk","kbk..........kbk","kbk..........kbk","kbk..........kbk","kBk..........kBk","kkk..........kkk"],WP);
  MSPR.ent=R(["..kkkkkkkkkkkkkkkkkkkkkk..",".knnnnnnnnnnnnnnnnnnnnnnk.","kbBBBBBBBBBBBBBBBBBBBBBBbk","kbkkkkkkkkkkkkkkkkkkkkkkbk","kbkDDDDDDDDDDDDDDDDDDDDkbk","kbkdddddddddddddddddddDkbk","kbkdDdddddddddddddddddDkbk","kbkddddddddddddddddddddkbk","kbkdDddddddddddddddddDdkbk","kbkddddddddddddddddddddkbk","kbkdDdddddddddddddddddDkbk","kbkddddddddddddddddddddkbk","kbkdddDddddddddddddddddkbk","kbkddddddddddddddddddddkbk","kbkdDdddddddddddddddddDkbk","kbkddddddddddddddddddddkbk","kbkdddddddDddddddddddddkbk","kbkddddddddddddddddddddkbk","kbkdDddddddddddddddDdddkbk","kBkdddddddddddddddddddDkBk","kBkddddddddddddddddddddkBk","kkkkkkkkkkkkkkkkkkkkkkkkkk"],WP);
  MSPR.sign=R(["kkkkkkkk","knnnnnnk","kbobbbok","knnnnnnk","kkkbbkkk","...kbk..","...kbk..","...kkk.."],WP)}
// ---------- ของใหม่ (ไอคอน) ----------
const MITEM=[
  ['cuore','แร่ทองแดง','Copper ore',["....kkkk....","..kkssSSkk..",".ksoosssSSk.","kssoOsssooSk","ksssssoossSk","kSsooSssssSk","kSsoOssoossk",".kSSsssoSSk.","..kkSSSSkk..","....kkkk...."],['เหมืองเก่า ชั้น 1–40 · หลอมเป็นแท่งทองแดงที่บรอม','Old Mine floors 1–40 · Brom smelts it into copper bars']],
  ['feore','แร่เหล็ก','Iron ore',["....kkkk....","..kkssSSkk..",".kswwsssSSk.","kssrwsssrwSk","ksssssrwssSk","kSswrSssssSk","kSsrwsswrssk",".kSSsssrSSk.","..kkSSSSkk..","....kkkk...."],['เหมืองเก่า ชั้น 21 ลงไป (มากที่ชั้น 41–80) · หลอมเป็นแท่งเหล็กที่บรอม','Old Mine floor 21 and below (most on 41–80) · Brom smelts it into iron bars']],
  ['auore','แร่ทอง','Gold ore',["....kkkk....","..kkssSSkk..",".ksyysssSSk.","kssyYsssyhSk","ksssssyyssSk","kSsyhSssssSk","kSsyYssyyssk",".kSSsssySSk.","..kkSSSSkk..","....kkkk...."],['เหมืองเก่า ชั้น 81–120 · หลอมเป็นแท่งทองที่บรอม','Old Mine floors 81–120 · Brom smelts it into gold bars']],
  ['febar','แท่งเหล็ก','Iron bar',["............","....kkkkkkk.","...kSSSSSsk.","..kswwsssSk.",".kssssssSSk.","kSSSSSSSSk..","kssssssSk...","kkkkkkkkk..."],['บรอมหลอมให้ · แร่เหล็ก 3 + ถ่านหิน 1','Smelted by Brom · 3 iron ore + 1 coal']],
  ['aubar','แท่งทอง','Gold bar',["............","....kkkkkkk.","...kYYYYYyk.","..kyhhyyyYk.",".kyyyyyyYYk.","kYYYYYYYYk..","kyyyyyyYk...","kkkkkkkkk..."],['บรอมหลอมให้ · แร่ทอง 3 + ถ่านหิน 1','Smelted by Brom · 3 gold ore + 1 coal']],
  ['crystal','คริสตัล','Crystal',["....k.......","...kuk..k...","...kuUk.kck.","..kwuUk.kcCk","..kuuUkkwcCk",".kkuuUkkccCk",".kkkkkkkkkk."],['ก้อนคริสตัลในเหมือง ชั้น 81–120','Crystal clusters on mine floors 81–120']],
  ['gem','อัญมณี','Gemstone',["...kkkkk...","..kwpppPk..",".kwpppppPk.","kpppppppPPk",".kPpppppPk.","..kPpppPk..","...kPPPk...","....kkk...."],['บางทีก็ติดมากับคริสตัลหรือแร่ทอง · ใช้ทำตะเกียงคริสตัล','Sometimes found with crystal or gold ore · used for the crystal lantern']],
  ['coal','ถ่านหิน','Coal',["...kkkk.....","..keeEek....",".keEeeeEkk..","keeeEeeeeEk.","kEeeeeEeeek.","keeEeeeeEek.",".kkeeeEeekk.","...kkkkkk..."],['เหมืองเก่า ชั้นที่ลงท้ายด้วย 2 และ 8 · ใช้หลอมแร่','Old Mine floors ending in 2 or 8 · needed to smelt ore']],
  ['cubar','แท่งทองแดง','Copper bar',["............","....kkkkkkk.","...kOOOOOok.","..kohhoooOk.",".kooooooOOk.","kOOOOOOOOk..","kooooooOk...","kkkkkkkkk..."],['บรอมหลอมให้ · แร่ทองแดง 3 + ถ่านหิน 1','Smelted by Brom · 3 copper ore + 1 coal']]];
const MPAL={s:'#8a8378',S:'#5e574e',o:'#e8873a',O:'#a8522a',r:'#a65a3a',w:'#f2e6dc',e:'#2a2630',E:'#6a6a7a',h:'#ffd2a8',y:'#f2b93a',Y:'#b8860b',u:'#b48ae6',U:'#7350b0',c:'#9fe4ff',C:'#3d86c6',p:'#ff7aa8',P:'#c0346a'};
for(const [id,th,en,art,src] of MITEM){if(MAT[id]){MSRC[id]=src;continue}MATS.push({id,th,en,cat:'mat',art});MAT[id]=MATS[MATS.length-1];MSRC[id]=src;MSP[id]=spr(art,MPAL);ISP[id]=MSP[id]}
if(!ITEM.gplamp){const art=["...kkk...","..kYYYk..",".kYkkkYk.","kYkyhykYk","kYkyyykYk","kYkyyykYk",".kYYYYYk.","..kYYYk..","...kkk..."];ITEM.gplamp={id:'gplamp',th:'ตะเกียงเก่าของปู่',en:'Grandpa’s old lantern',cat:'keep',art,hint:['เจอในหีบชั้น 120 ของเหมืองเก่า','Found in the floor 120 chest of the Old Mine']};ISP.gplamp=spr(art,{Y:'#c9a040',y:'#ffd75e',h:'#fff4c2'});MSP.gplamp=ISP.gplamp}
// ---------- สร้างชั้น ----------
const ISZM=[26,34];
function genFloor(f){const r=rng(f*7919+((Math.random()*1e6)|0)),W=MW,H=MH;let best=null;
  for(let tries=0;tries<30;tries++){OBJ.fill(O_CW);MAP.fill(PATH);const sd=f*101+tries*13+((r()*1e4)|0);
    const sx=Math.floor(W/2+(r()-.5)*6),sy=4;
    for(let y=2;y<H-2;y++)for(let x=2;x<W-2;x++){const n=vn(x*16,y*16,64+((sd%3)*16),sd)*.75+vn(x*16,y*16,28,sd+5)*.35;const edge=Math.min(x-2,y-2,W-3-x,H-3-y);if(n-(edge<2?.18:0)>.5)OBJ[x+y*W]=0}
    for(let y=sy;y<=sy+3;y++)for(let x=sx-2;x<=sx+2;x++)OBJ[x+y*W]=0;
    // เส้นทางคดเคี้ยวลงล่าง ให้เชื่อม
    let cx=sx,cy=sy+2;for(let k=0;k<200&&cy<H-4;k++){OBJ[cx+cy*W]=0;OBJ[cx+1+cy*W]=0;const d=r();if(d<.5)cy++;else if(d<.75)cx=Math.max(3,cx-1);else cx=Math.min(W-4,cx+1)}
    // เก็บเฉพาะส่วนที่ต่อกับทางเข้า
    const seen=new Uint8Array(W*H),q=[sx+(sy+1)*W];seen[q[0]]=1;for(let h=0;h<q.length;h++){const c=q[h],x=c%W,y=(c/W)|0;for(const [a,b] of [[1,0],[-1,0],[0,1],[0,-1]]){const j=x+a+(y+b)*W;if(x+a<1||y+b<1||x+a>=W-1||y+b>=H-1||seen[j]||OBJ[j]===O_CW)continue;seen[j]=1;q.push(j)}}
    for(let i=0;i<W*H;i++)if(!seen[i])OBJ[i]=O_CW;
    if(q.length>=160){best={sx,sy,fl:q};break}}
  const {sx,sy,fl}=best,fr=fl.filter(i=>{const x=i%W,y=(i/W)|0;return Math.abs(x-sx)>2||y>sy+3});
  // บันไดขึ้นติดผนังบน · ผู้เล่นยืนใต้
  OBJ[sx+(sy-1)*W]=O_MUP;EXTRA.up=[sx,sy-1];SPAWN=[sx*TS+8,(sy+1)*TS+12];
  if(f%5===0){const lx=sx+2;OBJ[lx+(sy-1)*W]=O_MLIFT;EXTRA.lift=[lx,sy-1]}
  const far=fr.slice().sort((a,b)=>{const d=i=>Math.hypot(i%W-sx,((i/W)|0)-sy);return d(b)-d(a)});
  if(f%10===0){const i=far[0];OBJ[i]=O_MCH;EXTRA.chest=[i%W,(i/W)|0]}
  const z=zoneOf(f);EXTRA.sp=(f%5&&f<MAXF&&r()<.2)?['rich','glow','spring'][Math.floor(r()*3)]:null;if(f===MAXF)EXTRA.sp='deep';
  // ตะเกียงผนัง (โซน 1) บนหน้าผนังที่มีพื้นอยู่ใต้
  EXTRA.lamps=[];if(z<2){const faces=[];for(let y=1;y<H-1;y++)for(let x=1;x<W-1;x++){const i=x+y*W;if(OBJ[i]===O_CW&&!isW(x,y+1)&&isW(x-1,y)&&isW(x+1,y))faces.push([x,y])}
    for(const [x,y] of faces)if(EXTRA.lamps.every(([a,b])=>Math.hypot(a-x,b-y)>(z?9:6))&&r()<(z?.3:.5))EXTRA.lamps.push([x,y])}
  // หิน
  const cand=fr.filter(i=>!OBJ[i]&&!(Math.abs(i%W-sx)<2&&((i/W)|0)<sy+4));for(let k=cand.length-1;k>0;k--){const j=Math.floor(r()*(k+1));[cand[k],cand[j]]=[cand[j],cand[k]]}
  const rich=EXTRA.sp==='rich'?2.4:1,nR=Math.round(cand.length*(.2+r()*.08)*(EXTRA.sp==='rich'?1.25:1)),coal=(f%10===2||f%10===8)?1+Math.floor(r()*3)+(z?1:0):0;
  for(let k=0;k<nR&&k<cand.length;k++){const i=cand[k];let o=O_MST;const v=r()/rich;
    if(k<coal)o=O_MCO;
    else if(z===0){if(v<.2+Math.min(.1,f*.004))o=O_MCU;else if(f>20&&v<.27)o=O_MFE}
    else if(z===1){if(v<.22)o=O_MFE;else if(v<.3)o=O_MCU}
    else{if(v<.14)o=O_MAU;else if(v<.2)o=O_MXT;else if(v<.26)o=O_MFE}
    OBJ[i]=o}
  // ห้องพิเศษ / เห็ดเรืองแสง / น้ำพุ
  let ci=nR+7;const putFree=o=>{while(ci<cand.length){const i=cand[ci++];if(!OBJ[i]){OBJ[i]=o;return i}}return -1};
  const ng=EXTRA.sp==='glow'?10:z===2?4:z===1?1:0;for(let k=0;k<ng;k++)putFree(O_MGLW);
  if(EXTRA.sp==='spring'||EXTRA.sp==='glow'){const i=putFree(O_MSPG);if(i>=0)EXTRA.spring=[i%W,(i/W)|0]}
  // ของตกแต่ง: รางเกวียน/คาน
  if(r()<.55){const i=cand[nR+1];if(i!=null&&!OBJ[i])OBJ[i]=O_MCART}
  EXTRA.beams=[];for(let k=0;k<3;k++){const i=cand[nR+3+k];if(i==null)break;const x=i%W,y=(i/W)|0;if(isW(x,y-1)&&!OBJ[i])EXTRA.beams.push([x,y-1])}
  // บันไดลงซ่อนใต้หินก้อนไกล ๆ
  const rocks=far.filter(i=>isRock(OBJ[i]));EXTRA.dnAt=rocks.length?rocks[Math.floor(r()*Math.min(6,rocks.length))]:far[1];EXTRA.dnShown=f>=MAXF;
  if(!rocks.length&&f<MAXF){OBJ[EXTRA.dnAt]=O_MDN;EXTRA.dnShown=true}
  BASE.set(MAP)}
// ---------- เข้าฉาก ----------
const us0=useScene;useScene=function(id){if(id!=='mine')return us0(id);
  if(SCN&&SCX[SCN]&&SCN!=='mine')Object.assign(SCX[SCN],{SPAWN,AN,FOG,DOCK,LAND});
  if(!SCX.mine||window.__mineRegen!==false){delete SCX.mine;GEN='mine';EXTRA={};alloc(ISZM[0],ISZM[1]);genFloor(FL);DOCK=null;LAND=null;paintWorld();FOG=new Uint8Array(MW*MH).fill(1);AN=[];
    SCX.mine={MW,MH,MAP,BASE,HGT,OBJ,DEPTH,COAST,world,WB,DEEPT,SPAWN,DOCK,LAND,AN,FOG,EXTRA}}
  SCN='mine';return us0('mine')};
if(!ISLE.mine)ISLE.mine=Object.assign({},ISLE.desert,{id:'mine',th:'เหมืองเก่า',en:'Old Mine'});
function goFloor(f,msg){FL=Math.max(1,Math.min(MAXF,f));const m=MS();if(FL>m.deep)m.deep=FL;if(FL%5===0&&FL>m.lift)m.lift=FL;save();
  goScene('mine',()=>{P.x=SPAWN[0];P.y=SPAWN[1];P.dir='d';const sp=EXTRA.sp,SPN={rich:['ห้องแร่! หินแร่เยอะเป็นพิเศษ','An ore room! Extra ore here'],glow:['ถ้ำเห็ดเรืองแสง มีน้ำพุให้ดื่มพัก','A glowing mushroom grotto, with a spring to rest at'],spring:['มีน้ำพุใต้ดิน ดื่มแล้วหายเหนื่อย','An underground spring, drink to feel fresh'],deep:['ก้นเหมือง · ชั้นสุดท้าย','The very bottom · last floor']};
  toast(msg||L(`เหมืองเก่า · ชั้น ${FL}`,`Old Mine · floor ${FL}`)+(sp?' · '+L(...SPN[sp]):''),2400);const z=zoneOf(FL),m=MS();m.zt=m.zt||{};if(z&&!m.zt[z]){m.zt[z]=1;save();setTimeout(()=>toast(z===1?L('ชั้นนี้มืดลง หินแข็งขึ้น · แร่เหล็กเยอะ','It gets darker and the rock is harder · lots of iron ore'):L('มืดมาก หินแข็งที่สุด · มีทอง คริสตัล และอัญมณี · ตะเกียงช่วยได้มาก','Very dark, the hardest rock · gold, crystal and gems · a lantern helps a lot'),3600),2600)}});sfx('dig')}
function leaveMine(){goScene('desert',()=>{const e=EXTRA.ment;if(e){P.x=e[0]*TS+8;P.y=(e[1]+1)*TS+12;P.dir='d'}});save()}
function liftDlg(here){const m=MS(),stops=[1];for(let f=5;f<=Math.min(MAXF,m.lift);f+=5)stops.push(f);
  dialog(`<div class="found"><img src="${bigURL(MSPR.lift,3)}" alt=""><b>${L('ลิฟต์เหมือง','Mine lift')}</b><p>${L('เลือกชั้นที่จะลงไป','Pick a floor')}</p><div class="mlift">${stops.map(f=>`<button class="btn ${f===FL&&SCN==='mine'?'y':'w'}" data-mlf="${f}">${f}</button>`).join('')}</div></div>`,
    [[t('back'),'w',null]].concat(here?[[L('ออกจากเหมือง','Leave the mine'),'y',()=>leaveMine()]]:[]));
  const d=$('dlg');d.querySelectorAll('[data-mlf]').forEach(b=>b.onclick=()=>{dlgX();goFloor(+b.dataset.mlf)})}
function enterMine(){const m=MS();if(!hasTool('pick')){toast(L('ทางเข้าเหมืองมีหินร่วงขวางอยู่ · ต้องมีอีเตอร์ก่อน','Fallen rocks block the mine · you need a pickaxe first'),2600);return}
  if(!m.open){m.open=1;save();dialog(`<div class="found"><small>${L('เหมืองเก่า','The Old Mine')}</small><img src="${bigURL(MSPR.ent,3)}" alt=""><b>${L('เหมืองของปู่แกรนิต','Granite’s grandfather’s mine')}</b><p>${L('ป้ายไม้เก่าเขียนว่า "ลึกลงไป 120 ชั้น · ลิฟต์ทุก 5 ชั้น · ระวังเหนื่อย" · แร่ดีขึ้นทุก 40 ชั้น มีหีบทุก 10 ชั้น','An old wooden sign reads "120 floors deep · a lift every 5 floors · mind you don’t tire out" · the ore gets better every 40 floors, with a chest every 10')}</p></div>`,[[L('ลงไปเลย','Go down'),'y',()=>goFloor(1)]]);return}
  if(m.lift>=5)liftDlg(false);else goFloor(1)}
// ---------- ทางเข้าที่เนินทราย ----------
{const gd0=genDesert;genDesert=function(){gd0.apply(this,arguments);try{let best=null;
  for(let y=2;y<MH-3;y++)for(let x=3;x<MW-3;x++){if(!isFace(x,y)||isFace(x,y+1)||!hgt(x,y-1))continue;if(!walkable(x,y+1)||!walkable(x-1,y+1)||!walkable(x+1,y+1))continue;if(OBJ[x+y*MW]||OBJ[x-1+y*MW]||OBJ[x+1+y*MW])continue;
    if(!isFace(x-1,y)||!isFace(x+1,y))continue;const s=Math.abs(x-MW*.34)+Math.abs(y-MH*.4)*.5;if(!best||s<best[2])best=[x,y,s]}
  if(best){const [x,y]=best;OBJ[x+y*MW]=O_MENT;EXTRA.ment=[x,y];for(const [a,b] of [[0,1],[-1,1],[1,1],[0,2]])if(inb(x+a,y+b)&&OBJ[x+a+(y+b)*MW]&&!BLOCK[OBJ[x+a+(y+b)*MW]])OBJ[x+a+(y+b)*MW]=0}}catch(e){}}}
// ---------- วาด ----------
{const d11=drawObj11;drawObj11=function(x,y,o,list,Lt){if(o<O_CW||o>O_MLAST)return d11.apply(this,arguments);if(!MSPR.dn)return;
  const X=x*TS+8,Y=y*TS;
  if(o===O_CW){if(SCN==='mine'&&EXTRA.lamps&&EXTRA.lamps.some(([a,b])=>a===x&&b===y))list.push([Y+16,()=>ds(MSPR.lamp,X,Y+12)]);if(EXTRA.beams&&EXTRA.beams.some(([a,b])=>a===x&&b===y))list.push([Y+17,()=>ds(MSPR.beam,X,Y+27)]);return}
  if(o===O_MSPG){list.push([Y+8,()=>{ds(MSPR.spg,X,Y+13);if(Math.sin(T*3+x)>.6){g.fillStyle='#fff';g.fillRect(X-3+((T*4|0)%6),Y+8,1,1)}}]);return}
  if(o===O_MGLW){const s=MSPR.glw[hh(x+y*3)%2];list.push([Y+12,()=>ds(s,X,Y+14)]);return}
  if(o===O_MXT){const s=MSPR.xt[hh(x*3+y)%2];list.push([Y+12,()=>{castShadow(X,Y+13,10,5,Lt);ds(s,X,Y+14)}]);return}
  if(isRock(o)){const k=hh(x*3+y*MW)%3,z=zoneOf(FL),s=o===O_MST?MSPR['st'+z][k]:o===O_MCU?MSPR['cu'+z][k]:o===O_MFE?MSPR['fe'+z][k]:o===O_MAU?MSPR['au'+z][k]:MSPR['co'+z][k];list.push([Y+12,()=>{castShadow(X,Y+13,s.width-2,6,Lt);ds(s,X,Y+14);if(o!==O_MST){const ph=(T*.7+hh(x*7+y*13)%100/37)%3;if(ph<.25){const a=1-Math.abs(ph-.125)*8,sx=X-3+hh(x+y*5)%6,sy=Y+5+hh(x*3+y)%4;g.globalAlpha=Math.max(0,a);g.fillStyle=o===O_MCU?'#ffd9a8':o===O_MAU?'#fff4a8':'#fff';g.fillRect(sx,sy-1,1,3);g.fillRect(sx-1,sy,3,1);g.globalAlpha=1}}}]);return}
  if(o===O_MDN){list.push([Y-4,()=>ds(MSPR.dn,X,Y+13)]);return}
  if(o===O_MUP){list.push([Y+17,()=>ds(MSPR.up,X,Y+18)]);return}
  if(o===O_MLIFT){list.push([Y+17,()=>ds(MSPR.lift,X,Y+18)]);return}
  if(o===O_MCH){const op=MS().ch[FL];list.push([Y+12,()=>{castShadow(X,Y+13,13,5,Lt);ds(op?MSPR.cho:MSPR.ch,X,Y+14)}]);return}
  if(o===O_MCART){list.push([Y+12,()=>{castShadow(X,Y+13,13,5,Lt);ds(hh(x+y*7)%2?MSPR.cart:MSPR.cartO,X,Y+14)}]);return}
  if(o===O_MENT){list.push([Y+15,()=>{ds(MSPR.ent,X,Y+24);ds(MSPR.lamp,X-16,Y+10);ds(MSPR.lamp,X+16,Y+10);ds(MSPR.sign,X+22,Y+32)}]);return}}}
// ---------- แตะ ----------
{const gk0=gatherKind;gatherKind=function(o){if(isRock(o))return 'mine';return gk0(o)}}
{const ro0=removeObj;removeObj=function(i,o){if(SCN==='mine'){OBJ[i]=0;return}return ro0(i,o)}}
{const dg0=doGather;doGather=function(w){const i=w.x+w.y*MW,o=OBJ[i];if(SCN!=='mine'||!isRock(o))return dg0(w);if(gatherKind(o)!==w.g)return;
  const X=w.x*TS+8,Y=w.y*TS+8;P.joy=.35;const dbl=hasTool('ipick')?2:1;
  if(o===O_MST){gainMat('pebble',1+(Math.random()<.4?1:0),X,Y)}else if(o===O_MCU)gainMat('cuore',(1+(Math.random()<.3?1:0))*dbl,X,Y);else if(o===O_MFE)gainMat('feore',1*dbl,X,Y);else if(o===O_MCO)gainMat('coal',(1+(Math.random()<.5?1:0))*dbl,X,Y);else if(o===O_MAU){gainMat('auore',1*dbl,X,Y);if(Math.random()<.06)gainMat('gem',1)}else if(o===O_MXT){gainMat('crystal',1+(Math.random()<.3?1:0),X,Y);if(Math.random()<.15)gainMat('gem',1)}
  for(let k=0;k<6;k++)part('puff',X+(Math.random()-.5)*12,Y+(Math.random()-.5)*8,{vy:-10,vx:(Math.random()-.5)*24,life:.5,c:'#9a8e80'});
  if(o===O_MCU&&!S.cuTip){S.cuTip=1;setTimeout(()=>toast(L('แร่ทองแดง! เอาไปให้บรอมที่บึงบัวหลอมเป็นแท่งได้ (ต้องใช้ถ่านหินด้วย)','Copper ore! Brom at Lotus Marsh can smelt it into bars (he needs coal too)'),3600),900)}
  OBJ[i]=0;EXTRA.mined=(EXTRA.mined||0)+1;if(!EXTRA.dnShown&&(i===EXTRA.dnAt||Math.random()<.04+EXTRA.mined*.012)){OBJ[i]=O_MDN;EXTRA.dnShown=true;sfx('found');toast(L('เจอทางลงชั้นถัดไป!','Found the way down!'),1600)}
  save()}}
{const gt0=gatherTap;gatherTap=function(tx,ty){
  if(SCN==='desert'&&EXTRA.ment){const [ex,ey]=EXTRA.ment;if(tx>=ex-1&&tx<=ex+1&&ty>=ey-1&&ty<=ey+1){const p=plan(ex,ey+1);if(p&&!p.far){P.path=p;P.act={k:'pz',f:'mine',w:'ent'};mark={x:ex*TS+8,y:(ey+1)*TS+12,a:1};sfx('tap')}else toast(t('cantReach'));return true}}
  if(SCN==='mine'){const cand=[[tx,ty],[tx,ty+1]];for(const [x,y] of cand){const o=obj(x,y);if(o===O_MUP||o===O_MLIFT||o===O_MCH||o===O_MDN||o===O_MSPG){const p=planAdj(x,y);if(!p){toast(t('cantReach'));return true}P.path=p;P.act={k:'pz',f:'mine',w:o,x,y};mark={x:x*TS+8,y:y*TS+12,a:1};sfx('tap');return true}}}
  return gt0(tx,ty)}}
function chestOpen(){const m=MS();if(m.ch[FL]){toast(L('หีบนี้เปิดแล้ว','Already opened'));return}m.ch[FL]=1;
  const loot={10:{cuore:8,coal:4,cubar:1},20:{cuore:10,coal:5,cubar:2},30:{feore:3,coal:6,cubar:3},40:{cubar:5,feore:5,coal:8},50:{feore:8,coal:5},60:{feore:10,coal:6,febar:1},70:{febar:2,coal:8,cubar:3},80:{febar:4,coal:10},90:{auore:6,coal:6,crystal:1},100:{auore:8,crystal:2,gem:1},110:{aubar:2,crystal:2,gem:1},120:{aubar:5,crystal:5,gem:3,gplamp:1}}[FL]||{cuore:5,coal:3};
  for(const k in loot)addInv(k,loot[k]);if(loot.gplamp)setTimeout(()=>dialog(`<div class="found"><small>${L('ก้นเหมือง','The very bottom')}</small><img src="${bigURL(ISP.gplamp,6)}" alt=""><b>${nm(ITEM.gplamp)}</b><p>${L('ตะเกียงทองเหลืองเก่า ที่ฐานสลักว่า "ถึงหลานแกรนิต" · เอาไปให้แกรนิตดูดีไหม','An old brass lantern, carved on its base: "For my grandson Granite" · maybe show Granite')}</p></div>`,[[t('ok'),'y',null]]),400);for(const k in loot){S.found=S.found||{};S.found[k]=1}save();sfx('found');
  dialog(`<div class="found"><small>${L(`หีบสมบัติ ชั้น ${FL}`,`Treasure chest · floor ${FL}`)}</small><img src="${bigURL(MSPR.cho,4)}" alt=""><p>${Object.keys(loot).map(k=>`<span class="dqr"><img src="${iconOf(k,2)}" alt="">${nm(MAT[k]||ITEM[k])} ×${loot[k]}</span>`).join(' ')}</p></div>`,[[t('ok'),'y',null]])}
PZACT.mine=a=>{if(a.w==='ent')return enterMine();
  if(a.w===O_MUP)return dialog(`<div class="found"><b>${L('ปีนขึ้นไปข้างบน?','Climb back up?')}</b><p>${L('ออกจากเหมืองกลับไปเนินทราย','Leave the mine for Dune Isle')}</p></div>`,[[L('ยังก่อน','Not now'),'w',null],[L('ขึ้นไป','Climb up'),'y',()=>leaveMine()]]);
  if(a.w===O_MLIFT)return liftDlg(true);
  if(a.w===O_MCH)return chestOpen();
  if(a.w===O_MSPG){if(EXTRA.drank){toast(L('ดื่มไปแล้ว ลองชั้นอื่นนะ','Already drank here'),1400);return}EXTRA.drank=1;try{const e=__g111.EN;e.v=__g111.enMax();e.tired=false;e.t=0}catch(e){}sfx('water');toast(L('ดื่มน้ำพุเย็น ๆ · หายเหนื่อย!','A cool drink from the spring · fully refreshed!'),2000);return}
  if(a.w===O_MDN){const tr=window.__g113?__g113.tier('pick'):1,need=FL===40?2:FL===80?3:0;
    if(need&&tr<need)return dialog(`<div class="found"><b>${L('หินข้างล่างแข็งมาก','The rock below is very hard')}</b><p>${need===2?L('ต้องใช้อีเตอร์ทองแดงขึ้นไปถึงจะลงชั้น 41 ได้ · บรอมที่บึงบัวตีให้ได้','You need a copper pickaxe or better to reach floor 41 · Brom at Lotus Marsh can forge one'):L('ต้องใช้อีเตอร์เหล็กขึ้นไปถึงจะลงชั้น 81 ได้ · บรอมที่บึงบัวตีให้ได้','You need an iron pickaxe or better to reach floor 81 · Brom at Lotus Marsh can forge one')}</p></div>`,[[t('ok'),'y',null]]);
    goFloor(FL+1)}};
{const si0=spawnIsle;spawnIsle=function(){if(SCN==='mine'){S.dropsBy=S.dropsBy||{};S.dropsBy.mine=[];return}return si0.apply(this,arguments)}}
// ---------- แสง ----------
{const l0=light;light=function(){if(SCN!=='mine')return l0();return {dark:.42,tint:'rgba(40,22,10,.12)',phase:'night',sx:0,len:2,mine:1}}}
let DK=null;
function mineDark(cxp,cyp){g.fillStyle='#120d0b';const WW=MW*TS,HH=MH*TS;if(cyp<0)g.fillRect(cxp,cyp,VW,-cyp);if(cyp+VH>HH)g.fillRect(cxp,HH,VW,cyp+VH-HH);if(cxp<0)g.fillRect(cxp,cyp,-cxp,VH);if(cxp+VW>WW)g.fillRect(WW,cyp,cxp+VW-WW,VH);if(!DK||DK.width!==VW||DK.height!==VH){DK=mk(VW,VH)}const b=DK.getContext('2d'),z=zoneOf(FL);b.globalCompositeOperation='source-over';b.clearRect(0,0,VW,VH);
  b.fillStyle=`rgba(10,6,4,${[.5,.72,.88][z]})`;b.fillRect(0,0,VW,VH);b.globalCompositeOperation='destination-out';
  const hole=(x,y,r,a)=>{const gr=b.createRadialGradient(x-cxp,y-cyp,0,x-cxp,y-cyp,r);gr.addColorStop(0,`rgba(0,0,0,${a})`);gr.addColorStop(.55,`rgba(0,0,0,${a*.7})`);gr.addColorStop(1,'rgba(0,0,0,0)');b.fillStyle=gr;b.fillRect(x-cxp-r,y-cyp-r,r*2,r*2)};
  const fl=1+Math.sin(T*7)*.03,lt=hasTool('lamp3')||inv('gplamp')?3:hasTool('lamp2')?2:hasTool('lamp1')?1:0;hole(P.x,P.y-6,(lt?[0,100,125,150][lt]:z===2?42:z===1?62:76)*fl,1);
  const x0=Math.floor(cxp/TS)-2,x1=Math.ceil((cxp+VW)/TS)+2,y0=Math.floor(cyp/TS)-2,y1=Math.ceil((cyp+VH)/TS)+2;for(let y=Math.max(0,y0);y<=Math.min(MH-1,y1);y++)for(let x=Math.max(0,x0);x<=Math.min(MW-1,x1);x++){const o=OBJ[x+y*MW];if(o===O_MXT)hole(x*TS+8,y*TS+8,22,.6);else if(o===O_MGLW)hole(x*TS+8,y*TS+10,20,.55);else if(o===O_MSPG)hole(x*TS+8,y*TS+8,26,.6)}
  for(const [x,y] of EXTRA.lamps||[])hole(x*TS+8,y*TS+14,46*(1+Math.sin(T*5+x)*.04),.95);
  if(EXTRA.up)hole(EXTRA.up[0]*TS+8,EXTRA.up[1]*TS+4,30,.8);if(EXTRA.lift)hole(EXTRA.lift[0]*TS+8,EXTRA.lift[1]*TS+6,24,.7);
  b.globalCompositeOperation='source-over';g.drawImage(DK,cxp,cyp);
  // แสงอุ่นรอบตะเกียง
  g.globalCompositeOperation='lighter';for(const [x,y] of EXTRA.lamps||[]){const X=x*TS+8,Y=y*TS+10;if(!inView(X,Y,40))continue;const gr=g.createRadialGradient(X,Y,0,X,Y,30);gr.addColorStop(0,'rgba(255,170,70,.22)');gr.addColorStop(1,'rgba(255,170,70,0)');g.fillStyle=gr;g.fillRect(X-30,Y-30,60,60)}
  g.globalCompositeOperation='source-over'}
const mg0=window.__mg;window.__mg=function(Lt,cxp,cyp){if(SCN==='mine'){try{mineDark(cxp,cyp)}catch(e){g.globalCompositeOperation='source-over'}}if(mg0)mg0(Lt,cxp,cyp)};
let MR=false;{const fr0=CanvasRenderingContext2D.prototype.fillRect;CanvasRenderingContext2D.prototype.fillRect=function(x,y,w,h){if(MR&&w===1&&h===1&&this===g&&String(this.fillStyle).indexOf('230, 255, 140')>0)return;return fr0.call(this,x,y,w,h)}}
{const r0=render;render=function(){if(SCN!=='mine')return r0.apply(this,arguments);const ro=RAIN_OVERRIDE,nb=window.__nbDraw;RAIN_OVERRIDE=false;window.__nbDraw=null;MR=true;try{return r0.apply(this,arguments)}finally{RAIN_OVERRIDE=ro;window.__nbDraw=nb;MR=false}}}
// เซฟขณะอยู่ในเหมือง → โหลดใหม่ที่หน้าเหมือง
{const eg0=enterGame;enterGame=function(){if(S&&S.scene==='mine'){S.scene='desert';S.posBy=S.posBy||{};delete S.posBy.desert;S._mineBack=1}const r=eg0.apply(this,arguments);
  if(S&&S._mineBack){delete S._mineBack;setTimeout(()=>{if(SCN==='desert'&&EXTRA.ment){P.x=EXTRA.ment[0]*TS+8;P.y=(EXTRA.ment[1]+1)*TS+12}},50)}return r}}
// สร้างสไปรต์หลังโหลด
mkRocks();mkMisc();
try{__g111.EN.mul=g=>SCN==='mine'&&g==='mine'?[1,1.3,1.6][zoneOf(FL)]:1}catch(e){}
window.__g112={MSPR,goFloor,enterMine,leaveMine,liftDlg,genFloor,get FL(){return FL},MS,O:{O_CW,O_MST,O_MCU,O_MFE,O_MCO,O_MDN,O_MUP,O_MLIFT,O_MCH,O_MENT},get EXTRA(){return EXTRA},get SCN(){return SCN},go:(x,y)=>{P.x=x;P.y=y},ob:(x,y)=>OBJ[x+y*MW],face:(x,y)=>isFace(x,y),ic:k=>bigURL(MSP[k],5),tap:(x,y)=>gatherTap(x,y),rocks:()=>{const r=[];for(let i=0;i<MW*MH;i++)if(isRock(OBJ[i]))r.push([i%MW,(i/MW)|0,OBJ[i]]);return r},get P(){return P},inv:k=>inv(k),dn:()=>{for(let i=0;i<MW*MH;i++)if(OBJ[i]===O_MDN)return [i%MW,(i/MW)|0];return null},dt:(x,y)=>{const l=[];drawObj11(x,y,OBJ[x+y*MW],l,light());return l.length}};
}
