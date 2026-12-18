/* ===== a116 · เทศกาล 4 ฤดู + ราชินีเอเลนอร์ (บึงบัว) + เวลาเข้านอน
   FES: ใบไม้ผลิ 13 ป่าเห็ด 10–16 · หน้าร้อน 20 เกาะหิ่งห้อย 20–24 · ใบไม้ร่วง 22 บึงบัว 12–16 · หน้าหนาว 28 เกาะดาวเหนือ 20–24 (เกาะบ้านไม่มีอีเวนต์)
   วันงาน: ก่อนเวลาเริ่ม เกาะงานปิด (ขึ้นฝั่ง/เดินข้ามรอยต่อไม่ได้) · ในช่วงเวลา เข้าลานงาน = FM (ซ่อนหน้าจอทั้งหมด เวลาหยุด) ทำกิจกรรมได้อิสระ
   → คุยกับราชินี "เปิดงาน" → คัตซีน (CUT.mode 'fest') → เฟด → ยืนหน้าที่พักบนเกาะบ้าน เวลา 00:00 · หัวใจทุกคนที่มา
   เข้านอน: ตี 1 / ตี 1:30 Pixie เตือน · ถึง 02:00 ยังไม่นอน = หลับคาที่ → หน้าที่พัก 06:00 หมดแรง + ทั้งวันใช้แรง ×3 (S.pen = dawnIdx · penK ใน a111)
   S.fe={q:[x,y] ที่ราชินีบนบึงบัว, pos:{เกาะ:[x,y]}, done:{ปี-k}, a:{ปี-k-กิจกรรม}, met, ad, soup}
   O 145–149 ของชั่วคราวในงาน (ไม่เซฟ · ประทับใหม่ทุกครั้ง) · O 250 โคมหิ่งห้อย · 251 เศษอุกกาบาต (ของแต่งเกาะบ้าน) ===== */
{
const SEAS2=window.__g106.SEAS;
const O_QUEEN=145,O_FBOARD=146,O_FGUEST=147,O_FPROP=148,O_FACT=149,O_FLANT=250,O_FMET=251,TMP=[O_QUEEN,O_FBOARD,O_FGUEST,O_FPROP,O_FACT];
for(const o of [...TMP,O_FLANT,O_FMET])BLOCK[o]=1;
MCOL[O_QUEEN]='#9a82ea';MCOL[O_FBOARD]='#a8744c';MCOL[O_FGUEST]='#ffa6c4';MCOL[O_FPROP]='#e0a92e';MCOL[O_FACT]='#ef5b63';MCOL[O_FLANT]='#c8ff70';MCOL[O_FMET]='#7350b0';
// ---------- ภาพ ----------
const QX={h:'#efe9f6',H:'#bdb3d2',v:'#6a52c0',V:'#9a82ea',t:'#3f9a7a',T:'#6cc8a0'};
const QR=['....k.k.k.....','...kykrkyk....','..kkYyyyYkk...','.khhhhhhhhhk..','.khhqqqqqqhk..','khhqeqqqqeqhk.','khhqpqqqqpqhk.','khhhkqQQqkhhk.','khhhhkkkkhhhk.','khhkwvvvvwkhk.',
  'kTkvvVyyVvvkTk','ktkvVvVVvVvktk','.kqkvVvVVvVkqk','..kvvVvVVvVvk.','.kvvvVvVVvVvvk','.kkkkkkkkkkkkk'];
const QR2=QR.slice();QR2[10]='qTkvvVyyVvvkTq';QR2[11]='ktkvVvVVvVvktk';QR2[12]='..kkvVvVVvVk..';
const QS=spr(QR,QX),QS2=spr(QR2,QX);
const BOARD=spr(['.kkkkkkkkkkkkkk.','kbbbbbbbbbbbbbbk','kbwwwwwwwwwwwwbk','kbwkkkkkkkkkwwbk','kbwwwwwwwwwwwwbk','kbwkkkkkkwwrwwbk','kbwwwwwwwwwwwwbk','kbwkkkkkkkkwwwbk','kbwwwwwwwwwwwwbk','kbbbbbbbbbbbbbbk','.kkkkkkkkkkkkkk.','...kB......kB...','...kB......kB...','...kB......kB...','..kkkk....kkkk..']);
const FX={a:'#ffd75e',m:'#3a3448',M:'#6a6080',z:'#c8ff70',Z:'#f4ffb0',x:'#2a4a5a',i:'#c9c2b6',I:'#8a8378',j:'#4a4a52',J:'#7a7a86'};
const ART={
  stall:spr(['..p.y.u.P.p.y.....','.pPkyYkuUkPpkyYk..','.kgk.kgk.kgk.kgk..','rrwwrrwwrrwwrrwwrr','rrwwrrwwrrwwrrwwrr','.kk............kk.','..k............k..','..k............k..','kkkkkkkkkkkkkkkkkk','knnnnnnnnnnnnnnnnk','kbbbbbbbbbbbbbbbbk','.k..............k.','.k..............k.','.k..............k.'],FX),
  fpot:spr(['.p.y.','pPyYp','.gGg.','kkkkk','kOoOk','.kOk.','.kkk.'],FX),
  jar:spr(['..kkkkk..','.k.....k.','.kkkkkkk.','.kxxxxxk.','kxzxxxzxk','kxxxZxxxk','kxxZaZxxk','kxzxZxxzk','kxxxxxxxk','.kxxzxxk.','.kkkkkkk.','..kbbbk..','.kbBbBbk.','.kkkkkkk.'],FX),
  lant:spr(['..k..','.kkk.','kyhyk','khahk','kyhyk','.kkk.','..k..','..B..','..B..','..B..','..B..','..B..','..B..','..B..','.kBk.','kkkkk'],FX),
  table:spr(['..g..w.w..G.....y...','.oOo.www.rRr..yYy..','.ooo.wWw.rrr..yyy..','..o...w..rr....y...','kkkkkkkkkkkkkkkkkkkk','knnnnnnnnnnnnnnnnnnk','kbbbbbbbbbbbbbbbbbbk','.k................k.','.k................k.','.k................k.'],FX),
  pot:spr(['....kkkkkkkkkkk....','...kYoaYoaYoaYk....','..kkkkkkkkkkkkkkk..','..kjjjjjjjjjjjjjk..','.kjJjjjjjjjjjJjjjk.','.kjjjjjjjjjjjjjjjk.','..kjjjjjjjjjjjjjk..','...kkkkkkkkkkkkk...','....rr.oao.rr......','...roarorrorao.....'],FX),
  scope:spr(['.......kk','......kik','.....kik.','....kik..','...kik...','..kIk....','.kkk.....','..k.k....','.k...k...','k.....k..'],FX),
  met:spr(['.......u......','.....kkkk.....','...kkmMmmkk.u.','..kmMummmMmk..','..kmmmmummmk..','.kmMmmummmMmk.','.kmmummmMmmmk.','..kmmmmmummk..','...kkmmmmkk...','.....kkkk.....'],FX),
  flant:spr(['..kkkkk..','.k.....k.','.kkkkkkk.','.kxxxxxk.','kxzxxxzxk','kxxxZxxxk','kxxZaZxxk','kxzxZxxzk','kxxxxxxxk','.kxxzxxk.','.kkkkkkk.','...kBk...','...kBk...','..kkBkk..','.kkkkkkk.'],FX)};
const FEI={sp:spr(['...p.p...','..pPpPp..','...pyp...','..pPpPp..','...p.p...','....g....','...gg....','....g....']),
  su:spr(['..l...l..','.lhl.lhl.','..l...l..','....l....','...lhl...','....l....']),
  au:spr(['....g....','...gk....','.ooooooo.','oOoOoOoOo','ooooooooo','oOoOoOoOo','.ooooooo.']),
  wi:spr(['........y','......yy.','.....yh..','...yy....','.yy......','y........'])};
// ---------- เทศกาล ----------
const FES=[
  {k:'sp',m:0,d:13,isl:'shroom',h0:10,h1:16,th:'เทศกาลดอกไม้บาน',en:'Blossom Festival',pl:['ลานโล่งในป่าเห็ด','the clearing in Mushroom Wood'],
    act:['ประกวดช่อดอกไม้','Bouquet contest'],cap:[['ทุกคนเอาช่อดอกไม้มาอวดกัน','Everyone shows off their bouquets'],['กลีบดอกไม้ปลิวไปทั่วป่า','Petals drift all through the wood'],['ฤดูใบไม้ผลิมาถึงแล้ว!','Spring has truly arrived!']]},
  {k:'su',m:1,d:20,isl:'fly',h0:20,h1:24,th:'คืนหิ่งห้อย',en:'Firefly Night',pl:['หน้าต้นไม้พันปี เกาะหิ่งห้อย','before the Ancient Tree on Firefly Isle'],anchor:46,
    act:['ตามจังหวะแสงหิ่งห้อย','Follow the firefly light'],cap:[['หิ่งห้อยนับร้อยกะพริบพร้อมกัน','Hundreds of fireflies blink as one'],['ทุกคนเต้นรำใต้แสงไฟ','Everyone dances beneath the lights'],['คืนฤดูร้อนที่สวยที่สุด','The loveliest summer night']]},
  {k:'au',m:2,d:22,isl:'marsh',h0:12,h1:16,th:'งานเก็บเกี่ยว',en:'Harvest Fair',pl:['ริมบ่อ บึงบัว','by the pond at Lotus Marsh'],
    act:['โชว์ผักที่ปลูกเอง','Show a home-grown vegetable'],cap:[['ทุกคนเอาผลผลิตมาวางรวมกัน','Everyone lays out their harvest'],['ซุปหม้อใหญ่หอมไปทั้งบึง','The big pot of soup smells wonderful'],['ขอบคุณผืนดินสำหรับปีนี้','Thank you, earth, for this year']]},
  {k:'wi',m:3,d:28,isl:'north',h0:20,h1:24,th:'คืนดาวตกส่งท้ายปี',en:'Starfall Night',pl:['หน้าหอดูดาว เกาะดาวเหนือ','by the observatory on North Star Isle'],anchor:57,
    act:['ส่องกล้องดูดาวตก','Watch the meteors through the telescope'],cap:[['ฝนดาวตกโปรยลงมาเต็มฟ้า','Meteors shower across the whole sky'],['ทุกคนอธิษฐานพร้อมกัน','Everyone makes a wish together'],['ลาก่อนปีเก่า สวัสดีปีใหม่','Goodbye old year, hello new year']]}];
const fe=()=>{S.fe=S.fe||{};const f=S.fe;f.pos=f.pos||{};f.done=f.done||{};f.a=f.a||{};return f};
const fNm=F=>L(F.th,F.en),fPl=F=>L(...F.pl),hh=h=>String(h%24).padStart(2,'0')+':00',fTm=F=>`${hh(F.h0)}–${hh(F.h1)}`;
const fAt=n=>{n=Math.max(0,n);return {y:Math.floor(n/112)+1,m:Math.floor(n/28)%4,d:n%28+1}};
const avail=F=>!!(S&&S.isleLocked&&S.visited&&S.visited[F.isl]);
const key=(F,y)=>(y||calNow().y)+'-'+F.k;
function today(){if(!S||!S.isleLocked)return null;const c=calNow();const F=FES.find(f=>f.m===c.m&&f.d===c.d);return F&&avail(F)?F:null}
function nextFes(){const n0=dayNo()-1;for(let k=0;k<=112;k++){const c=fAt(n0+k),F=FES.find(f=>f.m===c.m&&f.d===c.d);if(F)return {F,k,y:c.y}}return null}
const isDone=F=>!!fe().done[key(F)];
const hr=()=>hourNow();
function closedFor(id){const F=today();return F&&F.isl===id&&!isDone(F)&&hr()<F.h0?F:null}
function openNow(){const F=today();return F&&!isDone(F)&&hr()>=F.h0&&hr()<F.h1?F:null}
// ---------- จุดวางลานงาน ----------
function spotFind(F){if(!LAND)return null;const sx=Math.floor(LAND[0]/TS),sy=Math.floor(LAND[1]/TS);let D;try{D=bfs(sx,sy).D}catch(e){return null}
  let an=null;if(F&&F.anchor){for(let i=0;i<MW*MH;i++)if(OBJ[i]===F.anchor){an=[i%MW,(i/MW)|0];break}}
  const npcs=[];for(let i=0;i<MW*MH;i++)if(OBJ[i]===82)npcs.push([i%MW,(i/MW)|0]);
  const okT=(x,y,h)=>inb(x,y)&&D[x+y*MW]>=0&&(OBJ[x+y*MW]===0||GRASSO(OBJ[x+y*MW]))&&HGT[x+y*MW]===h&&MAP[x+y*MW]!==SEA&&MAP[x+y*MW]!==WATER&&!isFace(x,y);
  let best=null,bs=1e9;
  for(let pass=0;pass<3&&!best;pass++){const R=[[4,1,3],[3,1,2],[2,1,2]][pass];
    for(let i=0;i<MW*MH;i++){if(D[i]<4||D[i]>30)continue;const x=i%MW,y=(i/MW)|0,h=HGT[i];let ok=true;
      for(let b=-R[1];b<=R[2]&&ok;b++)for(let a=-R[0];a<=R[0];a++)if(!okT(x+a,y+b,h)){ok=false;break}
      if(!ok||npcs.some(n=>Math.abs(n[0]-x)<=R[0]+1&&n[1]>=y-2&&n[1]<=y+R[2]+1))continue;
      const sc=an?Math.hypot(x-an[0],y-an[1]-3)+(D[i]>26?5:0):Math.abs(D[i]-9);if(sc<bs){bs=sc;best=[x,y]}}}
  return best}
// ---------- ประทับของลงฉาก ----------
const GPOS=[[-2,2],[2,2],[-3,3],[3,3],[-1,3],[1,3]];
const FE={site:null,F:null,guests:{},meta:{},on:false,q:null,lastH:null,cutK:null};
function guestsFor(F){const ids=Object.keys(NPCH).filter(id=>id!=='bl'&&(()=>{try{return npMet(id)}catch(e){return false}})());
  const isl2=id=>NPCH[id].isl||'marsh';ids.sort((a,b)=>((isl2(b)===F.isl)-(isl2(a)===F.isl))||((hrS(b).h||0)-(hrS(a).h||0)));return ids.slice(0,GPOS.length)}
function put(x,y,o){if(!inb(x,y))return false;const i=x+y*MW;if(OBJ[i]!==0&&!GRASSO(OBJ[i]))return false;if(MAP[i]===SEA||MAP[i]===WATER||isFace(x,y))return false;OBJ[i]=o;return true}
function stamp(){if(!S||!MW)return;try{
  for(let i=0;i<MW*MH;i++)if(TMP.includes(OBJ[i]))OBJ[i]=0;FE.site=null;FE.guests={};FE.meta={};FE.q=null;
  const f=fe(),F=today(),act=F&&F.isl===SCN&&!isDone(F)&&(FE.on||(hr()>=F.h0&&hr()<F.h1));
  if(SCN==='marsh'&&S.isleLocked){if(!f.q||!inb(f.q[0],f.q[1]))f.q=spotFind(null);
    const away=F&&F.isl!=='marsh'&&!isDone(F)&&hr()<F.h1;if(f.q){const [x,y]=f.q;put(x+2,y,O_FBOARD);if(!away&&put(x,y,O_QUEEN))FE.q=[x,y]}}
  if(!act)return;let c=F.isl==='marsh'?f.q:f.pos[F.isl];if(F.isl!=='marsh'&&(!c||!inb(c[0],c[1]))){c=f.pos[F.isl]=spotFind(F)}if(!c)return;
  const [x,y]=c;FE.site=[x,y];FE.F=F;if(F.isl!=='marsh'&&put(x,y,O_QUEEN))FE.q=[x,y];
  if(put(x-4,y-1,O_FPROP))FE.meta[(x-4)+(y-1)*MW]='pole';if(put(x+4,y-1,O_FPROP))FE.meta[(x+4)+(y-1)*MW]='pole';
  if(put(x-3,y+1,O_FPROP))FE.meta[(x-3)+(y+1)*MW]={sp:'fpot',su:'lant',au:'pot',wi:'lant'}[F.k];
  if(F.k==='su'||F.k==='wi'){if(put(x+4,y+2,O_FPROP))FE.meta[(x+4)+(y+2)*MW]='lant'}
  put(x+3,y+1,O_FACT);
  guestsFor(F).forEach((id,j)=>{const [a,b]=GPOS[j];if(put(x+a,y+b,O_FGUEST))FE.guests[(x+a)+(y+b)*MW]=id})}catch(e){}}
{const h0=sceneHook12;sceneHook12=function(id){h0(id);try{stamp()}catch(e){}}}
// ---------- วาด ----------
const bob=(i,amp)=>Math.round(Math.max(0,Math.sin(T*(FE.cut?7:2.2)+i))*(amp||1));
function bunting(x0,x1,y,Lt){const cols=FE.F&&FE.F.k==='au'?['#e08a3a','#c04a2a','#ffd23e','#8a6a3a']:FE.F&&FE.F.k==='wi'?['#79cff2','#fff8ef','#b48ae6','#ffd75e']:['#ef5b63','#ffd75e','#79cff2','#ffa6c4','#b48ae6'];
  const n=Math.max(4,Math.round((x1-x0)/9));g.fillStyle='#5a3a22';
  for(let k=0;k<=n*3;k++){const u=k/(n*3);g.fillRect(Math.round(x0+(x1-x0)*u),Math.round(y+Math.sin(Math.PI*u)*6),1,1)}
  for(let k=0;k<n;k++){const u=(k+.5)/n,cx=Math.round(x0+(x1-x0)*u),cy=Math.round(y+Math.sin(Math.PI*u)*6)+1,sw=Math.round(Math.sin(T*2+k)*.6);g.fillStyle=cols[k%cols.length];
    for(let r=0;r<5;r++)g.fillRect(cx-2+Math.ceil(r/2)+sw*(r>2?1:0),cy+r,Math.max(1,5-r*2+(r?1:0)),1)}}
{const d11=drawObj11;drawObj11=function(x,y,o,list,Lt){const X=x*TS+8,Y=y*TS,i=x+y*MW;
  if(o===O_QUEEN){list.push([Y+12,()=>{castShadow(X,Y+14,12,3,Lt);const up=FE.cut||(FE.on&&Math.sin(T*.8)>.92);ds(up?QS2:QS,X,Y+15-bob(0,FE.cut?3:0))}]);return}
  if(o===O_FBOARD){list.push([Y+12,()=>{castShadow(X,Y+14,14,3,Lt);ds(BOARD,X,Y+15)}]);return}
  if(o===O_FGUEST){const id=FE.guests[i];list.push([Y+12,()=>{const im=(id&&(NPCI[id]||(NPCH[id]&&NPCH[id].img&&NPCH[id].img())))||QS;castShadow(X,Y+14,11,3,Lt);
      const s=FE.site&&x>FE.site[0]?(im._fl||(im._fl=flip(im))):im;ds(s,X,Y+15-bob(x*1.7+y,FE.cut?4:1))}]);return}
  if(o===O_FPROP){const t=FE.meta[i];list.push([Y+12,()=>{
      if(t==='pole'){castShadow(X,Y+14,5,2,Lt);g.fillStyle='#4a3428';g.fillRect(X-1,Y-21,3,36);g.fillStyle='#8a5a32';g.fillRect(X,Y-20,1,34);g.fillStyle='#ffd75e';g.fillRect(X-1,Y-23,3,2);
        if(FE.site&&x<FE.site[0])bunting(X+1,X+8*TS-1,Y-19,Lt);return}
      const s=ART[t]||ART.fpot;castShadow(X,Y+14,s.width*.7,3,Lt);ds(s,X,Y+15);
      if(t==='pot'){for(let k=0;k<3;k++){const q=((T*.6+k/3)%1);g.fillStyle=`rgba(255,255,255,${(.6*(1-q)).toFixed(2)})`;g.fillRect(Math.round(X-4+k*4+Math.sin(T*2+k)*2),Math.round(Y+2-q*16),2,2)}}
      if(t==='fpot'){for(const [a,b] of [[-12,4],[12,4]]){ds(ART.fpot,X+a,Y+15+b-4)}}}]);return}
  if(o===O_FACT){const k=FE.F&&FE.F.k;list.push([Y+12,()=>{const s=k==='sp'?ART.stall:k==='su'?ART.jar:k==='au'?ART.table:ART.scope;castShadow(X,Y+14,s.width*.7,3,Lt);ds(s,X,Y+15);
      const done=FE.F&&fe().a[key(FE.F)+'-act'];if(!done&&FE.on&&!FE.cut){const yy=Y+15-s.height-9+Math.round(Math.sin(T*3)*2);g.fillStyle='#4a3428';g.fillRect(X-2,yy,5,8);g.fillStyle='#ffd75e';g.fillRect(X-1,yy+1,3,4);g.fillRect(X-1,yy+6,3,1)}}]);return}
  if(o===O_FLANT){list.push([Y+12,()=>{castShadow(X,Y+14,8,3,Lt);ds(ART.flant,X,Y+15)}]);return}
  if(o===O_FMET){list.push([Y+12,()=>{castShadow(X,Y+14,13,3,Lt);ds(ART.met,X,Y+15);if(Math.sin(T*1.7+x)>.9){g.fillStyle='rgba(255,255,255,.9)';g.fillRect(X+2,Y+7,1,1)}}]);return}
  return d11.apply(this,arguments)}}
// แสง/บรรยากาศ: กลีบดอกไม้ หิ่งห้อย ไอซุป ดาวตก · โคม/อุกกาบาตบนเกาะบ้านเรืองแสงกลางคืน
let DL={t:-9,L:[]};
{const mg=window.__mg;window.__mg=function(Lt,cxp,cyp){if(mg)mg(Lt,cxp,cyp);try{
  if(FE.site&&FE.F&&SCN===FE.F.isl){const [sx,sy]=FE.site,X0=sx*TS+8,Y0=sy*TS,k=FE.F.k,boost=FE.cut?3:1;g.save();
    if(k==='sp'){for(let j=0;j<22*boost;j++){const q=((T*.12+j*.137)%1),x=X0-70+((j*53)%140)+Math.sin(T+j)*6,y=Y0-60+q*120;g.fillStyle=['#ffa6c4','#ffd75e','#fff8ef','#e06c96'][j%4];g.fillRect(Math.round(x),Math.round(y),2,1)}}
    if(k==='su'||k==='wi'){g.globalCompositeOperation='lighter';for(let j=0;j<4;j++){}
      for(let i=0;i<MW*MH;i++){if(OBJ[i]!==O_FPROP||FE.meta[i]!=='lant')continue;const X=(i%MW)*TS+8,Y=((i/MW)|0)*TS-2,r=26,gr=g.createRadialGradient(X,Y,0,X,Y,r);gr.addColorStop(0,'rgba(255,215,120,.45)');gr.addColorStop(1,'rgba(255,215,120,0)');g.fillStyle=gr;g.fillRect(X-r,Y-r,r*2,r*2)}
      g.globalCompositeOperation='source-over'}
    if(k==='su'){const sync=FE.cut&&Math.sin(T*3)>.3;for(let j=0;j<40*boost;j++){const x=X0-80+((j*61)%160)+Math.sin(T*.7+j)*10,y=Y0-50+((j*37)%110)+Math.cos(T*.9+j*1.3)*8,on=sync||Math.sin(T*2+j*2.1)>.2;if(!on)continue;
      g.fillStyle='rgba(200,255,120,.35)';g.fillRect(Math.round(x)-1,Math.round(y)-1,3,3);g.fillStyle='#f4ffb0';g.fillRect(Math.round(x),Math.round(y),1,1)}}
    if(k==='wi'){const n=FE.cut?6:2;for(let j=0;j<n;j++){const q=((T*(FE.cut?.9:.35)+j/n)%1),x=cxp+VW*(.2+((j*.37)%1)*.9)-q*90,y=cyp+10+((j*29)%50)+q*50;for(let t=0;t<14;t++){g.fillStyle=`rgba(255,240,200,${((1-t/14)*.9*(1-q)).toFixed(2)})`;g.fillRect(Math.round(x+t*1.8),Math.round(y-t),1,1)}}}
    if(FE.cut&&k==='au'){for(let j=0;j<10;j++){const q=((T*.5+j/10)%1);g.fillStyle=`rgba(255,255,255,${(.5*(1-q)).toFixed(2)})`;g.fillRect(Math.round(X0-48+((j*17)%24)),Math.round(Y0+10-q*40),3,3)}}
    g.restore()}
  if(SCN==='home'&&Lt.dark>.25){if(T-DL.t>1){DL={t:T,L:[]};for(let i=0;i<MW*MH;i++)if(OBJ[i]===O_FLANT||OBJ[i]===O_FMET)DL.L.push(i)}
    g.save();g.globalCompositeOperation='lighter';const a=Math.min(1,(Lt.dark-.25)*2.5);
    for(const i of DL.L){const X=(i%MW)*TS+8,Y=((i/MW)|0)*TS+4,ml=OBJ[i]===O_FMET,r=ml?22:30,gr=g.createRadialGradient(X,Y,0,X,Y,r);gr.addColorStop(0,ml?`rgba(180,138,230,${.4*a})`:`rgba(200,255,120,${.38*a})`);gr.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=gr;g.fillRect(X-r,Y-r,r*2,r*2);
      if(!ml)for(let j=0;j<4;j++){const x=X+Math.sin(T*1.3+j*2+i)*9,y=Y-6+Math.cos(T*1.1+j*1.7)*7;if(Math.sin(T*2+j*3)>0){g.fillStyle='#f4ffb0';g.fillRect(Math.round(x),Math.round(y),1,1)}}}
    g.restore()}}catch(e){try{g.restore()}catch(_){}}}}
// ---------- ของแต่งรางวัล (เกาะบ้าน) ----------
for(const [t,o,th,en,s] of [['flant',O_FLANT,'โคมหิ่งห้อย','Firefly lantern',ART.flant],['fmet',O_FMET,'เศษอุกกาบาต','Meteorite piece',ART.met]]){const id='k_'+t;
  KIT[id]={t,n:1,th,en,need:{},use:t==='flant'?['รางวัลคืนหิ่งห้อย · เรืองแสงตอนกลางคืน','Firefly Night prize · glows at night']:['รางวัลคืนดาวตก · เรืองแสงสีม่วงจาง ๆ','Starfall Night prize · glows a soft purple']};
  KITT[t]=id;KITO[o]=t;MSP[id]=s;SP['t_'+t]=s;MAT[id]=MAT[id]||{id,th,en,cat:'kit',kit:1,need:{},hide:true};TOOLS.splice(TOOLS.findIndex(t2=>t2.id==='erase'),0,{id:t,th,en,need:id});TOOLC[t]=t==='flant'?'#c8ff70':'#b48ae6'}
{const a9=applyTool;applyTool=function(tool,x,y,st){if(tool!=='flant'&&tool!=='fmet')return a9(tool,x,y,st);
  if(!PM.place||!inb(x,y)||kitN(tool)<1)return false;const i=x+y*MW;if(st.has(i))return false;const m=MAP[i],o=OBJ[i];
  if(m===SEA||m===WATER||(o&&!GRASSO(o))||isFace(x,y))return false;st.set(i,[MAP[i],HGT[i],OBJ[i]]);OBJ[i]=tool==='flant'?O_FLANT:O_FMET;
  S.kit[tool]--;const kd=st.kd||(st.kd={});kd[tool]=(kd[tool]||0)-1;return true}}
const giveKit=(t,n)=>{S.kit=S.kit||{};S.kit[t]=(S.kit[t]||0)+n;S.found=S.found||{};S.found['k_'+t]=1};
// ---------- แตะ ----------
const QURL=()=>bigURL(QS,3);
const ic=(k,z)=>{try{if(ISP[k])return iconOf(k,z);if(MSP[k])return bigURL(MSP[k],z)}catch(e){}return bigURL(FEI.sp,z)};
{const gt0=gatherTap;gatherTap=function(tx,ty){if(!PM.on)for(const [x,y] of [[tx,ty],[tx,ty+1]]){if(!inb(x,y))continue;const o=OBJ[x+y*MW];
    if(o===O_QUEEN){if(pzGo(x,y,{k:'pz',f:'feQ'}))PZACT.feQ();return true}
    if(o===O_FBOARD){if(pzGo(x,y,{k:'pz',f:'feB'}))PZACT.feB();return true}
    if(o===O_FACT){if(pzGo(x,y,{k:'pz',f:'feA'}))PZACT.feA();return true}
    if(o===O_FGUEST){const id=FE.guests[x+y*MW];FE.gt=id;if(pzGo(x,y,{k:'pz',f:'feG'}))PZACT.feG();return true}
    if(o===O_FPROP){if(FE.meta[x+y*MW]==='pot'){if(pzGo(x,y,{k:'pz',f:'feP'}))PZACT.feP()}return true}}
  return gt0(tx,ty)}}
function boardHTML(){const nx=nextFes(),c=calNow();
  return `<div class="fe-b">`+FES.map(F=>{let tag='';const n0=dayNo()-1;let k=null;for(let j=0;j<=112;j++){const cc=fAt(n0+j);if(cc.m===F.m&&cc.d===F.d){k=j;break}}
    if(!avail(F))tag=L('ยังไปเกาะนี้ไม่ได้','Island not reached yet');else if(k===0)tag=isDone(F)?L('จบแล้ว','Over'):L('วันนี้!','Today!');else if(k===1)tag=L('พรุ่งนี้','Tomorrow');else tag=L(`อีก ${k} วัน`,`in ${k} days`);
    return `<div class="fe-r${nx&&nx.F===F?' nx':''}${avail(F)?'':' un'}"><img src="${bigURL(FEI[F.k],3)}" alt=""><div><b>${fNm(F)}</b><small>${L(`${SEAS2[F.m][1]} วันที่ ${F.d} · ${fPl(F)} · ${fTm(F)}`,`${SEAS2[F.m][2]} day ${F.d} · ${fPl(F)} · ${fTm(F)}`)}</small></div><i>${tag}</i></div>`}).join('')+`</div>`}
PZACT.feB=()=>{sfx('pop');dialog(`<div class="found"><img src="${bigURL(BOARD,3)}" alt=""><b>${L('ป้ายประกาศเทศกาล','Festival notice board')}</b></div>${boardHTML()}<p><small>${L('เข้าลานงานได้ตามเวลาที่บอก · ก่อนเวลาเกาะนั้นจะปิดเตรียมงาน','Come during the listed hours · before then the island is closed to get ready')}</small></p>`,[[L('ปิด','Close'),'y',null]])};
PZACT.feQ=()=>{sfx('pop');const f=fe(),F=FE.F;
  if(FE.on&&F){dialog(`<div class="found"><img src="${QURL()}" alt=""><b>${L('ราชินีเอเลนอร์','Queen Eleanor')}</b><p>${L(`ทุกคนพร้อมแล้ว! จะเปิด${fNm(F)}เลยไหมจ๊ะ`,`Everyone is ready! Shall we open the ${fNm(F)}?`)}</p><p><small>${L('เปิดงานแล้วจะได้ดูทุกคนฉลองด้วยกัน จากนั้นกลับถึงบ้านตอนเที่ยงคืน · ทำกิจกรรมให้ครบก่อนก็ได้นะ','After the opening you’ll watch everyone celebrate, then you’ll be home at midnight · feel free to finish the activities first')}</small></p></div>`,
      [[L('ยังก่อน','Not yet'),'w',null],[L('เปิดงาน','Open the festival'),'y',()=>feCut()]]);return}
  const nx=nextFes();let t;
  if(!f.met){f.met=1;save();t=L('ยินดีที่ได้พบนะจ๊ะ ฉันชื่อเอเลนอร์ ราชินีของดินแดนนี้ ตั้งแต่แผ่นดินแตกเป็นเก้าเกาะ ฉันก็รอวันที่ทุกคนจะได้กลับมาพบกันอีก · ทุกฤดูเราจะจัดเทศกาล ดูวันและที่จัดได้ที่ป้ายประกาศข้าง ๆ นี้','So nice to meet you. I’m Eleanor, queen of this land. Ever since it broke into nine islands I’ve waited for the day everyone could meet again · each season we hold a festival, and the notice board here tells you when and where')}
  else if(nx&&avail(nx.F)&&nx.k===0&&!isDone(nx.F))t=L(`วันนี้มี${fNm(nx.F)}ที่${fPl(nx.F)} ${fTm(nx.F)} มาให้ได้นะจ๊ะ`,`The ${fNm(nx.F)} is today at ${fPl(nx.F)}, ${fTm(nx.F)}. Do come!`);
  else if(nx&&nx.k===1)t=L(`พรุ่งนี้มี${fNm(nx.F)} ที่${fPl(nx.F)} ${fTm(nx.F)} · ทุกคนตื่นเต้นกันใหญ่เลย`,`Tomorrow is the ${fNm(nx.F)} at ${fPl(nx.F)}, ${fTm(nx.F)} · everyone is so excited`);
  else if(nx)t=L(`อีก ${nx.k} วันจะถึง${fNm(nx.F)} · ฉันกำลังวางแผนอยู่เลย`,`${nx.k} days until the ${fNm(nx.F)} · I’m already planning it`);
  else t=L('สบายดีไหมจ๊ะ','How are you, dear?');
  dialog(`<div class="found"><img src="${QURL()}" alt=""><b>${L('ราชินีเอเลนอร์','Queen Eleanor')}</b><p>${t}</p></div>`,[[L('ตกลง','OK'),'y',null]])};
const GL={sp:['ช่อดอกไม้ของฉันสวยไหม?','Isn’t my bouquet pretty?'],su:['ดูสิ หิ่งห้อยกะพริบพร้อมกันเลย!','Look, the fireflies blink together!'],au:['ปีนี้ผักงามมากเลยนะ','What a fine harvest this year'],wi:['ขออธิษฐานอะไรดีนะ…','What should I wish for…']};
PZACT.feG=()=>{const id=FE.gt;if(!id||!NPCH[id]||!FE.F)return;sfx('pop');const k=key(FE.F)+'-t-'+id,f=fe();let extra='';if(!f.a[k]){f.a[k]=1;try{hrAdd(id,2)}catch(e){}save();extra=`<p><small>${L('สนิทกันมากขึ้น','You feel a little closer')}</small></p>`}
  dialog(`<div class="found"><img src="${bigURL(NPCI[id]||NPCH[id].img(),3)}" alt=""><b>${L(NPCH[id].th,NPCH[id].en)}</b><p>${L(...GL[FE.F.k])}</p>${extra}</div>`,[[L('ตกลง','OK'),'y',null]])};
// กิจกรรม
const FLW=['flower','lotus','bluebell','cflower','snowfl'];
PZACT.feA=()=>{const F=FE.F;if(!F)return;const f=fe(),ak=key(F)+'-act';sfx('pop');
  if(f.a[ak]){dialog(`<p>${L('ทำกิจกรรมนี้ไปแล้ว · ไปคุยกับเพื่อน ๆ หรือราชินีเพื่อเปิดงานได้เลย','You’ve done this one · chat with friends, or talk to the queen to open the festival')}</p>`,[[L('ตกลง','OK'),'y',null]]);return}
  if(F.k==='sp'){const ks=FLW.filter(k=>inv(k)>0);
    if(!ks.length){dialog(`<div class="found"><img src="${bigURL(ART.stall,3)}" alt=""><b>${L(...F.act)}</b><p>${L('ยังไม่มีดอกไม้ในกระเป๋าเลย · ลองเก็บดอกไม้แถวนี้ดูนะ (ยิ่งหลายชนิดยิ่งได้รางวัลดี)','You have no flowers yet · pick some around here (more kinds, better prize)')}</p></div>`,[[L('ตกลง','OK'),'y',null]]);return}
    const n=ks.length,prize=n>=4?5:n;
    dialog(`<div class="found"><img src="${bigURL(ART.stall,3)}" alt=""><b>${L(...F.act)}</b><p>${L(`ทำช่อจากดอกไม้ ${n} ชนิด (ใช้อย่างละ 1)`,`Make a bouquet of ${n} kind${n>1?'s':''} (1 of each)`)}</p><p>${ks.map(k=>`<img src="${ic(k,3)}" alt="" style="width:30px;height:30px;image-rendering:pixelated">`).join(' ')}</p><p><small>${L('ยิ่งหลายชนิดยิ่งได้รางวัลดี','More kinds, better prize')}</small></p></div>`,
      [[L('ยังก่อน','Not yet'),'w',null],[L('ส่งประกวด','Enter'),'y',()=>{for(const k of ks)addInv(k,-1);giveKit('rbf',prize);S.found.rbflow=1;f.a[ak]=1;save();sfx('found');
        dialog(`<div class="found"><small>${L(n>=4?'รางวัลชนะเลิศ!':n>=2?'รางวัลชมเชย!':'รางวัลน่ารัก!',n>=4?'First prize!':n>=2?'Honourable mention!':'Sweetest bouquet!')}</small><img src="${bigURL(SP.t_rbf,5)}" alt=""><b>${L(`ดอกไม้สีรุ้ง ×${prize}`,`Rainbow flowers ×${prize}`)}</b><p>${L('ปลูกได้ที่เกาะบ้าน (กระเป๋า → ของวางได้)','Plant them on your home island (bag → placeable)')}</p></div>`,[[L('เย้!','Yay!'),'y',null]])}]]);return}
  if(F.k==='su'){ffGame(()=>{giveKit('flant',1);f.a[ak]=1;save();sfx('found');dialog(`<div class="found"><small>${L('แสงตรงจังหวะทุกครั้ง!','Perfectly in time!')}</small><img src="${bigURL(ART.flant,5)}" alt=""><b>${L('โคมหิ่งห้อย','Firefly lantern')}</b><p>${L('วางที่เกาะบ้านได้ (กระเป๋า → ของวางได้) · เรืองแสงตอนกลางคืน','Place it on your home island (bag → placeable) · glows at night')}</p></div>`,[[L('เย้!','Yay!'),'y',null]])});return}
  if(F.k==='au'){const cs=CROPS.filter(c=>inv(c.id)>0);
    if(!cs.length){dialog(`<div class="found"><img src="${bigURL(ART.table,3)}" alt=""><b>${L(...F.act)}</b><p>${L('ยังไม่มีผักที่ปลูกเองในกระเป๋า · ปีหน้าเอามาโชว์นะ','No home-grown veg in your bag · bring some next year')}</p></div>`,[[L('ตกลง','OK'),'y',null]]);return}
    dialog(`<div class="found"><img src="${bigURL(ART.table,3)}" alt=""><b>${L(...F.act)}</b><p>${L('เลือกผัก 1 อย่างไปวางโชว์ · ยิ่งปลูกยากยิ่งได้รางวัลดี','Pick one vegetable to show · the harder to grow, the better the prize')}</p><div class="fe-veg">${cs.map(c=>`<button class="btn w" data-fev="${c.id}"><img src="${ic(c.id,3)}" alt=""><span>${nm(c)}</span></button>`).join('')}</div></div>`,[[L('ยังก่อน','Not yet'),'w',null]]);
    $('dlg').querySelectorAll('[data-fev]').forEach(b=>b.onclick=()=>{const id=b.dataset.fev,d=CDAYS[id]||4,R=d<=4?{tea:1,fert:2}:d<=7?{tea:2,honey:1}:{tea:3,gem:1};$('dlg').classList.remove('on');dlgOpen=false;$('shade').classList.remove('on');
      addInv(id,-1);for(const k in R){addInv(k,R[k]);S.found[k]=1}f.a[ak]=1;save();sfx('found');
      dialog(`<div class="found"><small>${L(d>=8?'รางวัลชนะเลิศ!':d>=5?'รางวัลที่ 2!':'รางวัลชมเชย!',d>=8?'First prize!':d>=5?'Second prize!':'Honourable mention!')}</small><img src="${ic(id,5)}" alt=""><b>${nm(CROPS.find(c=>c.id===id))}</b><p>${Object.keys(R).map(k=>`<img src="${ic(k,3)}" alt="" style="width:28px;height:28px;image-rendering:pixelated;vertical-align:middle"> ${nm(MAT[k])} ×${R[k]}`).join(' &nbsp; ')}</p></div>`,[[L('เย้!','Yay!'),'y',null]])});return}
  if(F.k==='wi'){dialog(`<div class="found"><b>${L(...F.act)}</b><img src="${meteorURL()}" alt="" style="width:240px;height:160px;image-rendering:pixelated"><p>${L('ดาวตกเต็มฟ้า! มีเศษอุกกาบาตชิ้นเล็ก ๆ ตกลงมาใกล้ ๆ หอดูดาวด้วย','Meteors everywhere! A little meteorite piece landed by the observatory')}</p></div>`,
    [[L('เก็บไว้','Keep it'),'y',()=>{giveKit('fmet',1);f.a[ak]=1;save();sfx('found');toast(L('ได้เศษอุกกาบาต · วางที่เกาะบ้านได้','Got a meteorite piece · place it on your home island'),3200)}]])}};
PZACT.feP=()=>{const F=FE.F;if(!F)return;const f=fe(),k=key(F)+'-soup';sfx('pop');
  if(f.a[k]){dialog(`<p>${L('อิ่มแล้ว! พรุ่งนี้ตื่นมาแรงเต็มแน่นอน','So full! You’ll wake up with full energy tomorrow')}</p>`,[[L('ตกลง','OK'),'y',null]]);return}
  dialog(`<div class="found"><img src="${bigURL(ART.pot,3)}" alt=""><b>${L('ซุปหม้อใหญ่','The big soup pot')}</b><p>${L('ทุกคนช่วยกันใส่ผักคนละอย่าง · กินแล้วพรุ่งนี้ตื่นมาแรงเต็ม และมีแรงสำรองเต็มหลอด','Everyone added a vegetable · eat up and tomorrow you’ll wake with full energy and a full reserve')}</p></div>`,
    [[L('ยังก่อน','Not yet'),'w',null],[L('กินซุป','Have some'),'y',()=>{f.a[k]=1;f.soup=1;save();sfx('found');toast(L('อร่อยมาก! พรุ่งนี้แรงเต็ม','Delicious! Full energy tomorrow'),2600)}]])};
// มินิเกมหิ่งห้อย: แตะตอนแสงสว่าง 3 ครั้งติด
function ffGame(win){let hits=0,raf=0,t0=performance.now(),done=false;const P0=1.3,W=.3;
  dialog(`<div class="found"><b>${L('ตามจังหวะแสงหิ่งห้อย','Follow the firefly light')}</b><p><small>${L('แตะตอนหิ่งห้อยสว่างที่สุด ให้ตรง 3 ครั้งติดกัน','Tap when the fireflies glow brightest, 3 times in a row')}</small></p><div class="ff-g" id="ffg"><i id="ffo"></i></div><div class="ff-n" id="ffn"></div></div>`,[[L('ไว้ก่อน','Later'),'w',()=>{done=true;cancelAnimationFrame(raf)}]]);
  const g2=$('ffg'),o=$('ffo'),nE=$('ffn');const ph=()=>((performance.now()-t0)/1000%P0)/P0;
  const show=()=>{nE.innerHTML=[0,1,2].map(i=>`<span class="${i<hits?'on':''}"></span>`).join('')};show();
  const loop=()=>{if(done)return;const p=ph(),b=p<W?1-p/W*.3:Math.max(.12,.7*Math.pow(1-(p-W)/(1-W),3));o.style.opacity=b.toFixed(2);o.style.transform=`scale(${(.7+b*.5).toFixed(2)})`;raf=requestAnimationFrame(loop)};loop();
  g2.onclick=()=>{if(done)return;const p=ph();if(p<W*1.15||p>.94){hits++;sfx('chime');g2.classList.add('hit');setTimeout(()=>g2.classList.remove('hit'),180)}else{hits=0;sfx('pop')}show();
    if(hits>=3){done=true;cancelAnimationFrame(raf);setTimeout(()=>{$('dlg').classList.remove('on');dlgOpen=false;$('shade').classList.remove('on');win()},350)}}}
function meteorURL(){const c=mk(120,80),b=c.getContext('2d'),gr=b.createLinearGradient(0,0,0,80);gr.addColorStop(0,'#0c1030');gr.addColorStop(1,'#2a2a60');b.fillStyle=gr;b.fillRect(0,0,120,80);
  for(let i=0;i<70;i++){b.fillStyle=i%7?'rgba(255,255,255,.7)':'#fff4c2';b.fillRect((i*47)%120,(i*29)%62,1,1)}b.fillStyle='#fff';b.fillRect(60,10,1,1);b.fillStyle='#fff4c2';b.fillRect(59,10,3,1);b.fillRect(60,9,1,3);
  for(let j=0;j<9;j++){const x=20+((j*37)%110),y=4+((j*13)%40),Ln=10+(j%3)*6;for(let t=0;t<Ln;t++){b.fillStyle=`rgba(255,240,200,${(1-t/Ln).toFixed(2)})`;b.fillRect(x-t,y+Math.round(t*.55),1,1)}}
  b.fillStyle='#1a1a2a';for(let x=0;x<120;x++){const h=6+Math.round(Math.sin(x*.08)*3+Math.sin(x*.21)*2);b.fillRect(x,80-h,1,h)}b.fillStyle='#e8eef6';for(let x=0;x<120;x++){const h=6+Math.round(Math.sin(x*.08)*3+Math.sin(x*.21)*2);b.fillRect(x,80-h,1,1)}
  return c.toDataURL()}
// ---------- โหมดงาน (ซ่อนหน้าจอ · เวลาหยุด) ----------
{const st=document.createElement('style');st.textContent=`#app.fest #hud,#app.fest #mm,#app.fest #mmlb,#app.fest #hudr,#app.fest #menub,#app.fest #bbar,#app.fest #wish,#app.fest #pinbar,#app.fest #tip,#app.fest #pxt,#app.fest #boatea,#app.fest #stpill,#app.fest #dockb{display:none!important}
.fe-b{text-align:left;margin:6px 0}.fe-r{display:flex;gap:8px;align-items:center;margin:6px 0;padding:5px 7px;border:2px solid #e8d8c0;border-radius:10px}.fe-r.nx{border-color:#e0a92e;background:#fff3cf}.fe-r.un{opacity:.5}
.fe-r img{width:27px;height:27px;image-rendering:pixelated;flex:none}.fe-r div{flex:1;min-width:0}.fe-r b{display:block;font-size:14px}.fe-r small{font-size:11.5px;opacity:.75;line-height:1.3;display:block}.fe-r i{font-style:normal;font-size:11px;font-weight:800;color:#b33845;white-space:nowrap}
.fe-veg{display:flex;flex-wrap:wrap;gap:6px;justify-content:center;margin-top:6px}.fe-veg .btn{display:flex;flex-direction:column;align-items:center;padding:4px 8px;min-width:64px}.fe-veg img{width:28px;height:28px;image-rendering:pixelated}.fe-veg span{font-size:12px}
.ff-g{width:150px;height:150px;margin:8px auto;border-radius:50%;background:radial-gradient(circle,#1b3424,#0b1a14);border:3px solid var(--ink);display:flex;align-items:center;justify-content:center;cursor:pointer;transition:box-shadow .15s}
.ff-g.hit{box-shadow:0 0 0 6px #c8ff70}.ff-g i{width:70px;height:70px;border-radius:50%;background:radial-gradient(circle,#f4ffb0 0,#c8ff70 35%,rgba(200,255,112,0) 70%);display:block}
.ff-n{display:flex;gap:6px;justify-content:center}.ff-n span{width:14px;height:14px;border-radius:50%;border:2px solid var(--ink);background:#e8e0d0}.ff-n span.on{background:#c8ff70}
.cal-g .d img.fe{position:absolute;left:50%;bottom:1px;transform:translateX(-50%);width:16px;height:16px;image-rendering:pixelated}.cal-fe{display:flex;gap:8px;align-items:center;margin:6px 0;font-size:13px;text-align:left}.cal-fe img{width:24px;height:24px;image-rendering:pixelated}`;document.head.appendChild(st)}
function setFM(on){if(FE.on===on)return;FE.on=on;$('app').classList.toggle('fest',on);
  if(on){const F=FE.F;try{if(typeof mOpen==='function')mOpen(false)}catch(e){}setTimeout(()=>toast(L(`ยินดีต้อนรับสู่${fNm(F)}! เดินเล่น ทำกิจกรรมได้ตามสบาย · พร้อมแล้วไปคุยกับราชินีเพื่อเปิดงาน`,`Welcome to the ${fNm(F)}! Wander and join in as you like · when you’re ready, talk to the queen to open it`),5200),700)}}
{const gp=gtPaused;gtPaused=function(){return FE.on||gp()}}
{const ss=setSail;setSail=function(){if(FE.on){toast(L('ยังอยู่ในงานเทศกาล · คุยกับราชินีเพื่อเปิดงานก่อนนะ','You’re still at the festival · talk to the queen to open it first'),2600);return}return ss.apply(this,arguments)}}
{const la=landAt;landAt=function(id){const F=closedFor(id);if(F){sfx('pop');toast(L(`ทุกคนกำลังเตรียม${fNm(F)} · เปิด ${hh(F.h0)}`,`Everyone is getting the ${fNm(F)} ready · opens at ${hh(F.h0)}`),3200);return}return la.apply(this,arguments)}}
let xT=0;{const xf=xfer;xfer=function(nx){const F=closedFor(nx);if(F){if(performance.now()-xT>3000){xT=performance.now();toast(L(`ทุกคนกำลังเตรียม${fNm(F)} · เปิด ${hh(F.h0)}`,`Everyone is getting the ${fNm(F)} ready · opens at ${hh(F.h0)}`),3200)}P.path=[];return false}return xf.apply(this,arguments)}}
// ---------- คัตซีน ----------
const CE=9.5;
function feCut(){const F=FE.F,q=FE.site;if(!F||!q||CUT.on)return;FE.cut=1;FE.cutK=key(F);
  CUT.mode='fest';CUT.z0=zoomI;CUT.on=true;CUT.t=0;CUT.path=null;CUT.from=[P.x,P.y];CUT.sq=[q[0]*TS+8,(q[1]+1)*TS];CUT.done=feFinish;
  P.path=[];P.act=null;mark=null;try{hidePetPop&&hidePetPop()}catch(e){}if(FISH.st!=='idle')endFish();sfx('found');
  const e=$('cut');e.innerHTML=`<div class="fl"></div><div class="cb t"><b>${fNm(F)}</b></div><div class="cb b"><span></span><small>${L('แตะเพื่อข้าม','Tap to skip')}</small></div>`;e.classList.add('on');$('app').classList.add('cutting')}
{const cc=cutCam;cutCam=function(){if(CUT.mode!=='fest')return cc();const now=performance.now(),dt=cutLast?Math.min(.1,(now-cutLast)/1000):0;cutLast=now;CUT.t+=dt;const t=CUT.t;
  const f=CUT.from,q=CUT.sq,u=Math.min(1,t/1.4),e2=u<.5?2*u*u:1-Math.pow(-2*u+2,2)/2,x=f[0]+(q[0]-f[0])*e2,y=f[1]+(q[1]-f[1])*e2;
  const cl=(v,m,view)=>m<view?Math.round((m-view)/2):Math.max(0,Math.min(m-view,v));cam.x=cl(Math.round(x-VW/2),MW*TS,VW);cam.y=cl(Math.round(y-VH/2),MH*TS,VH);
  const F=FE.F,e=$('cut'),sb=e&&e.querySelector('.b span');if(sb&&F){const ci=Math.min(2,Math.floor(Math.max(0,t-1)/2.8)),tx=L(...F.cap[ci]);if(sb.textContent!==tx)sb.textContent=tx;sb.style.opacity=t>1.2&&t<CE-.6?1:0}
  if(t>=1.3&&!CUT.flash2){CUT.flash2=1;for(let k=0;k<14;k++)part('spark',q[0]+(Math.random()-.5)*60,q[1]-10-Math.random()*30,{vy:-25-Math.random()*20,vx:(Math.random()-.5)*30,life:.9})}
  if(t>=CE-.7)$('fade').classList.add('on');
  if(t>=CE){cutLast=0;endTour()}}}
{const et=endTour;endTour=function(){if(CUT.on&&CUT.mode==='fest'){$('fade').classList.add('on');CUT.flash2=0}et()}}
function frontOfHome(){let tgt=null;const h=myHouse();if(h&&!h.s){const f=(MAT[h.id]&&MAT[h.id].foot)||[3,2];tgt=[h.x+Math.floor(f[0]/2),h.y+f[1]]}
  if(!tgt){for(let i=0;i<MW*MH;i++)if(OBJ[i]===O_TENT){tgt=[i%MW,((i/MW)|0)+1];break}}
  if(!tgt||!LAND)return LAND?[LAND[0],LAND[1]]:[P.x,P.y];const {D}=bfs(Math.floor(LAND[0]/TS),Math.floor(LAND[1]/TS));let best=null,bs=1e9;
  for(let i=0;i<MW*MH;i++){if(D[i]<0)continue;const x=i%MW,y=(i/MW)|0,d=Math.hypot(x-tgt[0],y-tgt[1])+(y<tgt[1]?3:0);if(d<bs){bs=d;best=[x,y]}}
  return best?[best[0]*TS+8,best[1]*TS+10]:[LAND[0],LAND[1]]}
function goHome(after){const fin=()=>{const p=frontOfHome();P.x=p[0];P.y=p[1];P.dir='d';P.path=[];P.act=null;try{pet.x=P.x+14;pet.y=P.y+4}catch(e){}if(after)after()};
  if(SCN==='home'){const fd=$('fade');fd.classList.add('on');setTimeout(()=>{fin();camTo(true);setTimeout(()=>fd.classList.remove('on'),400)},500);return}
  S.boatAt='home';goScene('home',fin)}
function feFinish(){const F=FE.F;if(!F)return;const f=fe();f.done[key(F)]=1;for(const id of Object.values(FE.guests))try{hrAdd(id,6)}catch(e){}
  FE.cut=0;setFM(false);save();
  goHome(()=>{const gt=gameSec();S.gt=(Math.floor(gt/GDAY)+1)*GDAY;FE.lastH=0;save();try{hud()}catch(e){}
    setTimeout(()=>{$('fade').classList.remove('on');toast(L(`${fNm(F)}จบแล้ว · ตอนนี้เที่ยงคืน อีก 2 ชั่วโมงถึงตีสอง · เข้านอนที่บ้านก่อนนะ`,`The ${fNm(F)} is over · it’s midnight, 2 hours until 2 a.m. · get to bed at home before then`),5200)},900)})}
// ---------- เข้านอน ----------
{const sn=sleepNow;sleepNow=function(){S.pen=null;const soup=fe().soup;sn.apply(this,arguments);
  setTimeout(()=>{try{const E=__g111.EN;E.tired=false;if(soup){E.v=__g111.enMax();E.b=100;S.enB=100;fe().soup=0;save();setTimeout(()=>toast(L('ซุปเมื่อวานยังอุ่นท้อง · แรงเต็มทั้งหลอดและแรงสำรอง','Last night’s soup still warms you · full energy and full reserve'),3400),1600)}}catch(e){}},700)}}
function passOut(){FE.po=1;P.work=null;P.act=null;P.path=[];try{if(FISH.st!=='idle')endFish()}catch(e){}
  const go=()=>{S.gt+=sleepSkip();try{cropTick(16)}catch(e){}S.pen=dawnIdx();fe().soup=0;try{const E=__g111.EN;E.v=0;E.b=0;S.enB=0;E.tired=true;E.t=performance.now()}catch(e){}save();try{hud()}catch(e){}FE.lastH=6;
    setTimeout(()=>{FE.po=0;dialog(`<div class="found"><img src="${pxFaceURL()}" alt=""><b>${L('หลับไปกลางทาง…','You dozed off…')}</b><p>${L('ตีสองแล้วยังไม่ได้นอน เลยหลับไปตรงนั้นเลย Pixie กับเพื่อน ๆ พากลับมาที่บ้าน','It was 2 a.m. and you never made it to bed, so you fell asleep on the spot. Pixie and friends brought you home')}</p><p><b>${L('เช้านี้หมดแรง และทั้งวันทำงานเหนื่อยกว่าปกติ 3 เท่า','This morning you’re exhausted, and all day work tires you 3 times faster')}</b></p><p><small>${L('เข้านอนที่บ้านก่อนตีสองนะ','Get to bed at home before 2 a.m.')}</small></p></div>`,[[L('ตกลง','OK'),'y',null]])},900)};
  if(SCN==='sea'){S.boatAt='home';goScene('home',()=>{const p=frontOfHome();P.x=p[0];P.y=p[1];P.dir='d';go()});return}
  goHome(go)}
// ---------- ประกาศ ----------
{const sn=spNews;spNews=function(manual){sn(manual);try{const box=$('dlg').querySelector('.spnews');if(!box)return;const nx=nextFes();if(!nx||nx.k>1||!avail(nx.F)||(nx.k===0&&isDone(nx.F)))return;
  box.insertAdjacentHTML('afterbegin',`<div><img src="${bigURL(FEI[nx.F.k],3)}" alt=""><span><b>${nx.k?L('พรุ่งนี้','Tomorrow'):L('วันนี้','Today')}: ${fNm(nx.F)}</b> · ${fPl(nx.F)} ${fTm(nx.F)}</span></div>`)}catch(e){}}}
function announce(){const f=fe(),di=dawnIdx();if(f.ad===di||hr()<6)return;f.ad=di;save();const nx=nextFes();if(!nx||nx.k>1||!avail(nx.F))return;
  setTimeout(()=>{try{pxToast(nx.k?L(`พรุ่งนี้มี${fNm(nx.F)}ที่${fPl(nx.F)} ${fTm(nx.F)} นะ!`,`Tomorrow is the ${fNm(nx.F)} at ${fPl(nx.F)}, ${fTm(nx.F)}!`):L(`วันนี้มี${fNm(nx.F)}! ${fPl(nx.F)} ${fTm(nx.F)}`,`The ${fNm(nx.F)} is today! ${fPl(nx.F)}, ${fTm(nx.F)}`),7000)}catch(e){}},2500)}
// ปฏิทิน
{const feCal=h=>{try{const c=calNow();const F=FES.find(f=>f.m===c.m);if(!F)return h;
  h=h.replace(new RegExp(`(<div class="d[^"]*"(?: data-calw="[^"]*")?>)${F.d}(?=<)`),`$1${F.d}<img class="fe" src="${bigURL(FEI[F.k],2)}" alt="">`);
  const sec=`<div class="cal-fe"><img src="${bigURL(FEI[F.k],3)}" alt=""><div><b>${fNm(F)}</b> · ${L(`วันที่ ${F.d}`,`day ${F.d}`)}<br><small>${fPl(F)} · ${fTm(F)}${avail(F)?'':L(' · ยังไปเกาะนี้ไม่ได้',' · island not reached yet')}</small></div></div>`;
  h=h.replace('<div class="cal-sec">',sec+'<div class="cal-sec">')}catch(e){}return h};
  const rs=refreshSheet;refreshSheet=function(){rs.apply(this,arguments);if(sheetKind==='cal'){const b=$('shbody');if(b&&!b.querySelector('.cal-fe'))b.innerHTML=feCal(b.innerHTML)}}}
// ---------- จังหวะ ----------
let lastStamp='';
function feTick(){if(!S||!S.isleLocked||!MW)return;try{
  const F=today(),sig=[SCN,F&&F.k,F&&isDone(F),F&&hr()>=F.h0,F&&hr()>=F.h1,FE.on,calNow().d,(()=>{const f=fe(),a=F&&F.isl!=='marsh'&&!isDone(F)&&hr()<F.h1;return a})()].join('|');
  if(sig!==lastStamp&&!CUT.on){lastStamp=sig;stamp()}
  if(F&&SCN===F.isl&&!isDone(F)&&!CUT.on&&!FE.cut){const h=hr();if(h>=F.h0&&h<F.h1&&FE.site){if(!FE.on)setFM(true)}
    else if(h<F.h0&&!FE.po&&!fading){FE.po=1;toast(L(`ทุกคนกำลังเตรียม${fNm(F)} · กลับบ้านก่อนนะ`,`Everyone is getting the ${fNm(F)} ready · head home for now`),3200);goHome(()=>{FE.po=0})}}
  if(FE.on&&(!F||SCN!==F.isl||isDone(F))&&!FE.cut)setFM(false);
  announce();
  // เข้านอน (ใช้เวลาเกมจริง ไม่ใช้ HOUR_OVERRIDE)
  if(INTRO.on||CUT.on||FE.on||FE.po||fading||gtPaused())return;
  const h=((gameSec()%GDAY)+GDAY)%GDAY/60,p=FE.lastH;FE.lastH=h;if(p==null)return;
  if(p<1&&h>=1&&h<2)pxToast(L('ดึกแล้วนะ! ถ้าถึงตีสองยังไม่นอน เธอจะหลับไปเองแล้วตื่นมาเหนื่อยมาก · กลับไปนอนที่บ้านกันเถอะ','It’s late! If you’re not in bed by 2 a.m. you’ll doze off and wake up worn out · let’s head home to sleep'),6000);
  if(p<1.5&&h>=1.5&&h<2)pxToast(L('อีกครึ่งชั่วโมงจะตีสองแล้ว!','Half an hour until 2 a.m.!'),5000);
  if(p<2&&h>=2&&h<6)passOut()}catch(e){}}
setInterval(feTick,500);
window.__g116={FES,FE,fe,today,nextFes,stamp,feTick,feCut,feFinish,passOut,closedFor,openNow,spotFind,boardHTML,frontOfHome,setFM,
  act:k=>PZACT[k](),O:{O_QUEEN,O_FBOARD,O_FGUEST,O_FPROP,O_FACT,O_FLANT,O_FMET},QS,QS2,ART,FEI,key,
  setDay:(m,d,h)=>{const gt=gameSec();S.gt=Math.floor(gt/GDAY)*GDAY+(h==null?9:h)*60;S.day0=dayIdx()-(m*28+d-1);FE.lastH=null;lastStamp=''},
  vis:()=>[typeof NPCH,typeof NPCI,typeof SEAS,typeof CDAYS,typeof CROPS,typeof O_TENT,typeof INTRO,typeof fading,typeof cutLast,typeof cam,typeof pxFaceURL,typeof iconOf,typeof mOpen,typeof dlgOpen,typeof npMet,typeof bdMet,typeof hidePetPop,typeof part,typeof zoomI]};
}
