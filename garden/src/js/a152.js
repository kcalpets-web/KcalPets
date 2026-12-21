/* ===== a152 หัวใจแห่งแฟรี่ (m105 · docs/fairy-heart-draft.png · tools/art/fheart.py) =====
   เลิกรวมเกาะ (ผู้ออกแบบ 21 ธ.ค. 2026: ของที่สร้างตามขอบเกาะบ้านโดนเกาะอื่นชิด · วาร์ปได้แล้ว)
   จบบทของเกาะ = ได้หัวใจแห่งแฟรี่ของเกาะนั้น 1 ดวง (S.fh[เกาะ]=1) · คัตซีน หนังสือ → หัวใจลอยออกมาหา Pixie
   ครบ 8 ดวง = คัตซีนหัวใจรวมเป็นดวงสีรุ้ง → ฉากจบเดิม (a92 endingStart: อยู่ต่อ/กลับบ้าน)
   เซฟที่รวมเกาะแล้ว: แยกกลับตอนอยู่เกาะบ้าน (unMerge) · ของที่วางบนแผ่นดินที่งอกมาคืนเข้ากระเป๋า · ได้หัวใจตามบทที่จบ
   จุดต่อใน a91/a92 (head.html): window.__fhPend / __fhStart / __fhAll */
{
const G9=window.__g91,CHI=G9.CHI,IDS=Object.keys(CHI).sort((a,b)=>CHI[a]-CHI[b]);
// ---- ภาพหัวใจ 21×19 (เหมือน fheart.py) ----
const HR=["....ooooo...ooooo....","...ommmmmo.ommmmmo...","..omlllmmmommmmmmmo..",".omlwwllmmmmmmmmmmdo.",".omlwllmmmmmmmmmmmdo.","omllllmmmmmmmmmmmmmdo","omllmmmmmmmmmmmmmmddo","ommmmmmmmmmmmmmmmmddo","ommmmmmmmmmmmmmmmmddo",".ommmmmmmmmmmmmmmddo.","..ommmmmmmmmmmmmddo..","...ommmmmmmmmmmddo...","....ommmmmmmmmddo....",".....ommmmmmmddo.....","......ommmmmddo......",".......ommmddo.......","........ommdo........",".........odo.........","..........o.........."];
const EMB={lotus:["...e...","..efe..",".eefee.","eefffee",".eeeee.","......."],shell:["..eee..",".efefe.","efefefe","efefefe",".eeeee.","..e.e.."],
  shroom:[".eeeee.","efefefe","eeeeeee","..fff..","..fff..","......."],sun:["e..e..e",".eeeee.",".efffe.","eefffee",".eeeee.","e..e..e"],
  gear:["..e.e..",".eeeee.","eef.fee",".ef.fe.","eeeeeee","..e.e.."],flame:["...e...","..ee...","..efe..",".effee.",".effe..","..ee..."],
  fly:[".f...f.","ff.e.ff",".feeef.","..eee..","..efe..","...e..."],star:["...e...","...e...","eeefeee",".eefee.",".e.e.e.","e.....e"]};
const FHC={marsh:['lotus','#2c4a2e','#3f8a4a','#6cc06a','#a8e690','#effbe0','#f28ab0','#ffe0ec'],shore:['shell','#1f3a5a','#2f78b8','#4fb0e6','#9ad8f6','#eafaff','#fff1d6','#f2b48a'],
  shroom:['shroom','#4a1f3a','#9a3058','#d8506e','#f08aa0','#ffe6ec','#fff4e6','#e8c8a0'],desert:['sun','#5a3a14','#c07a1e','#eab23a','#f8dc7a','#fffbe6','#fff4c0','#c0601e'],
  ruins:['gear','#3a3048','#6a5a8a','#9a8ac0','#c8bce6','#f4f0ff','#e8c070','#7a5a2a'],light:['flame','#5a2414','#c0482a','#f07a3a','#ffb070','#fff0e0','#ffe26a','#fff8d0'],
  fly:['fly','#1a2448','#2e4a8a','#4a6ab8','#8aa6e0','#eef2ff','#f6f06a','#fffbc0'],north:['star','#1e4a5a','#3a9ab0','#6ad0e6','#b0f0fa','#f4ffff','#ffffff','#d0e6ff']};
const RB=['#f2708a','#f6a050','#f6dc5a','#7ad07a','#5ab8e6','#8a7ae6','#d07ae6'];
const cv0=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c};
const shade=(hx,t)=>{const n=parseInt(hx.slice(1),16);return `rgb(${Math.min(255,((n>>16)&255)*t)|0},${Math.min(255,((n>>8)&255)*t)|0},${Math.min(255,(n&255)*t)|0})`};
function mkHeart(id,ghost){const c=cv0(21,19),b=c.getContext('2d'),P=id==='all'?null:FHC[id];
  for(let y=0;y<19;y++)for(let x=0;x<21;x++){const ch=HR[y][x];if(ch==='.')continue;let col;
    if(ghost){col=ch==='o'?'#b8a890':ch==='w'?'#f4ecdc':'#e6dcc8'}
    else if(P){col={o:P[1],d:P[2],m:P[3],l:P[4],w:P[5]}[ch]}
    else{col=ch==='o'?'#3a2a5a':ch==='w'?'#ffffff':shade(RB[Math.min(6,(x+y)/6|0)],{d:.72,m:1,l:1.18}[ch])}
    b.fillStyle=col;b.fillRect(x,y,1,1)}
  if(P&&!ghost){const E=EMB[P[0]];for(let y=0;y<6;y++)for(let x=0;x<7;x++){const ch=E[y][x];if(ch==='e'||ch==='f'){b.fillStyle=ch==='e'?P[6]:P[7];b.fillRect(7+x,5+y,1,1)}}}
  if(id==='all'&&!ghost){b.fillStyle='#fff';for(const [x,y] of [[10,7],[9,8],[11,8],[10,9],[10,6],[10,10],[8,8],[12,8]])b.fillRect(x,y,1,1)}
  if(ghost){b.fillStyle='#cfc2aa';for(let y=6;y<12;y++)for(let x=8;x<13;x++)if((x+y)%2===0&&HR[y][x]==='m')b.fillRect(x,y,1,1)}
  return c}
const HS={};const hs=(id,g)=>HS[id+(g?'_g':'')]||(HS[id+(g?'_g':'')]=mkHeart(id,g));
const hURL=(id,sc,g)=>{const k=id+(g?'_g':'')+'@'+sc;if(HS[k])return HS[k];const s=hs(id,g),c=cv0(21*sc,19*sc),b=c.getContext('2d');b.imageSmoothingEnabled=false;b.drawImage(s,0,0,21*sc,19*sc);return HS[k]=c.toDataURL()};
// ---- สถานะ ----
const chD=id=>{try{const c=CHI[id];return !!(S&&S.q)&&(S.q.c>c||(S.q.c===c&&!!S.q.e))}catch(e){return false}};
const has=id=>!!(S&&S.fh&&S.fh[id]);
const nH=()=>IDS.filter(has).length;
const allH=()=>IDS.every(has);
window.__fhAll=allH;
window.__fhPend=()=>{if(!S||!S.q)return [];return IDS.filter(id=>chD(id)&&!has(id))};
const MG=G9.MG;
const nm=id=>L(ISLE[id].th,ISLE[id].en);
// ---- คัตซีน ----
const FX={on:false,list:[],saved:null};
window.__fhStart=function(list){if(INTRO.on||MG.on||FX.on||!list||!list.length||S.mgOld)return;FX.on=true;FX.list=list.slice();
  const willAll=IDS.every(k=>has(k)||list.includes(k)),sc=[];let n=nH();
  for(const id of list){n++;sc.push({k:'gbook',id,d:5.5,c:[`บทที่ ${CHI[id]} · ${ISLE[id].th} ครบแล้ว… หนังสือเริ่มเรืองแสง`,`Chapter ${CHI[id]} · ${ISLE[id].en} is complete… the book begins to glow`]},
    {k:'qheart',id,n,d:7,c:[`หัวใจแห่งแฟรี่ของ${ISLE[id].th}ลอยออกมาจากหนังสือ… Pixie รับไว้แล้ว (${n}/8)`,`The Fairy Heart of ${ISLE[id].en} floats out of the book… Pixie catches it (${n}/8)`]})}
  if(willAll)sc.push({k:'qall',d:8.5,c:['หัวใจแห่งแฟรี่ครบทั้งแปดดวง… ทุกดวงรวมกันเป็นหนึ่งเดียว','All eight Fairy Hearts… they come together as one']});
  MG.on=true;MG.prep=[];try{INTRO.el&&(INTRO.el.querySelector('.itx').dataset.k='')}catch(e){}FX.saved=ISC.splice(0,ISC.length,...sc);
  const give=()=>{S.fh=S.fh||{};for(const id of FX.list)S.fh[id]=1;save()};
  introStart(()=>{ISC.splice(0,ISC.length,...FX.saved);try{INTRO.el.querySelector('.itx').dataset.k=''}catch(e){}give();MG.on=false;FX.on=false;try{hud()}catch(e){}
    if(allH()){setTimeout(()=>{try{endingStart()}catch(e){}},2200);return}
    const last=FX.list[FX.list.length-1];setTimeout(()=>{try{pxToast(L(`ได้หัวใจแห่งแฟรี่ของ${ISLE[last].th}แล้ว! (${nH()}/8) · ดูได้ในสมุด หน้าหัวใจ`,`We got the Fairy Heart of ${ISLE[last].en}! (${nH()}/8) · see it in the journal, Hearts page`),6500)}catch(e){}},900)})};
{const d0=introDraw;introDraw=function(){const s=ISC[INTRO.i];if(!s||!FX.on||(s.k!=='qheart'&&s.k!=='qall'))return d0.apply(this,arguments);try{fxDraw(s)}catch(e){}}}
{const s0=inSnd;inSnd=function(k){if(!FX.on||(k!=='qheart'&&k!=='qall'))return s0.apply(this,arguments);if(!AC||!S.sound)return;
  if(k==='qheart'){[784,988,1175,1568].forEach((f,i)=>tone(f,.6,'sine',.03,1.2+i*.2));[1319,1568,1976].forEach((f,i)=>tone(f,.5,'triangle',.025,4.2+i*.16))}
  else{[523,659,784,988,1175,1319,1568,1976].forEach((f,i)=>tone(f,.7,'sine',.028,.4+i*.3));[1047,1319,1568,2093].forEach((f,i)=>tone(f,1.2,'sine',.035,5.2+i*.12))}}}
const ease=p=>p<.5?2*p*p:1-Math.pow(-2*p+2,2)/2;
function fxDraw(s){const b=INTRO.c,W=INTRO.W,H=INTRO.H,t=INTRO.t,R=(x,y,w,h,c)=>{b.fillStyle=c;b.fillRect(Math.round(x),Math.round(y),Math.round(w),Math.round(h))};
  b.setTransform(1,0,0,1,0,0);b.globalAlpha=1;b.imageSmoothingEnabled=false;
  const gr=b.createLinearGradient(0,0,0,H);gr.addColorStop(0,'#1b1838');gr.addColorStop(1,'#2e2550');b.fillStyle=gr;b.fillRect(0,0,W,H);
  for(const [u,v,p] of INTRO.stars){if(Math.sin(t*2.5+p)>.4)R(u*W,v*H,1,1,'#fff6c8')}
  const spark=(x,y,r,n,sd)=>{for(let k=0;k<n;k++){const a=k*2.4+sd,ph=(t*.5+k*.137)%1,rr=r*(.3+.7*((k*.618)%1));const px=x+Math.cos(a)*rr,py=y+Math.sin(a)*rr*.8-ph*16;b.globalAlpha=Math.sin(ph*Math.PI);R(px,py,1,1,['#fff6b0','#ffd6f0','#c8f0ff','#ffffff'][k%4]);if(k%4===0){R(px-1,py,3,1,'#fffbe0');R(px,py-1,1,3,'#fffbe0')}}b.globalAlpha=1};
  const heart=(id,cx,cy,sc,a)=>{b.globalAlpha=a==null?1:a;b.drawImage(hs(id),Math.round(cx-10.5*sc),Math.round(cy-9.5*sc),21*sc,19*sc);b.globalAlpha=1};
  const cx=W>>1,cy=(H>>1)-12,big=W>=300?4:3;
  if(s.k==='qheart'){const id=s.id,bx=cx,by=Math.round(Math.min(H-58,H*.64));
    // หนังสือเปิดเรืองแสงด้านล่าง
    pxGlow(b,bx,by,46,.35+.1*Math.sin(t*3));R(bx-40,by-14,80,30,'#6b3f2a');R(bx-38,by-16,37,28,'#fff4dc');R(bx+1,by-16,37,28,'#fff4dc');R(bx-1,by-16,2,30,'#c9a26e');
    const p1=Math.min(1,Math.max(0,(t-.6)/2.2)),p2=Math.min(1,Math.max(0,(t-3.6)/1.6));
    const fx=cx+34+Math.round(Math.sin(t*1.7)*4),fy=cy-34+Math.round(Math.sin(t*3)*3);
    let hx=bx,hy=by-14-(by-14-cy)*ease(p1),sc=(1+(big-1)*ease(p1))*(1-.75*ease(p2));hx+= (fx+3-hx)*ease(p2);hy+=(fy+6-hy)*ease(p2);
    if(p1>0){pxGlow(b,hx,hy,14*sc,.55);heart(id,hx,hy,sc);if(p2<1)spark(hx,hy,12*sc,18,2)}
    // Pixie บินเข้ามา
    const pa=Math.min(1,Math.max(0,(t-2.4)/1));b.globalAlpha=pa;pxGlow(b,fx+3,fy+3,12,.6);pxBody(b,fx,fy,Math.sin(t*16)>0);b.globalAlpha=1;
    if(p2>=1){spark(fx+3,fy+3,16,16,4)}
    // แถบหัวใจ 8 ช่อง
    const n=s.n||nH(),w=18,x0=cx-Math.round(4*w),y0=14;
    IDS.forEach((k,i)=>{const got=has(k)||(k===id?p2>=1:FX.list.indexOf(k)>=0&&FX.list.indexOf(k)<FX.list.indexOf(id));const x=x0+i*w+9,y=y0+8,pop=k===id&&p2>=1?1+.4*Math.max(0,1-(t-5.2)*2):1;
      b.globalAlpha=got?1:.55;b.drawImage(hs(k,!got),Math.round(x-7*pop),Math.round(y-6.3*pop),Math.round(14*pop),Math.round(12.7*pop));b.globalAlpha=1});
    b.textAlign='center';b.font='bold 9px Mali,sans-serif';b.fillStyle='#fff6c8';b.fillText(`${p2>=1?n:n-1}/8`,cx,y0+28);b.textAlign='left'}
  else{// ครบ 8: วนรอบ แล้วรวมเป็นดวงสีรุ้ง
    const p=Math.min(1,Math.max(0,(t-1)/3.6)),r0=Math.min(W,H)*.32*(1-ease(p)),rot=t*.9+p*4;
    if(p<1){pxGlow(b,cx,cy,r0+20,.25);IDS.forEach((k,i)=>{const a=rot+i/8*Math.PI*2;heart(k,cx+Math.cos(a)*r0,cy+Math.sin(a)*r0*.85,2)})}
    const fl=t>4.6&&t<5.4?1-Math.abs(t-5)/.4:0;
    if(t>=4.6){const g2=Math.min(1,(t-4.6)/1.2);pxGlow(b,cx,cy,60+8*Math.sin(t*2),.55);heart('all',cx,cy-Math.round(Math.sin(t*2)*2),1+(big+1-1)*ease(g2));spark(cx,cy,60,40,1);
      for(let i=0;i<24;i++){const a=(t*.3+i/24)%1;b.globalAlpha=Math.sin(a*Math.PI)*.8;R((i*53+17)%W,H-a*H,1,2,RB[i%7])}b.globalAlpha=1;
      const fx=cx+44+Math.round(Math.sin(t*1.3)*6),fy=cy-48+Math.round(Math.sin(t*3)*3);pxGlow(b,fx+3,fy+3,12,.6);pxBody(b,fx,fy,Math.sin(t*16)>0)}
    if(fl>0){b.globalAlpha=fl*.9;R(0,0,W,H,'#fffbe8');b.globalAlpha=1}}
  const fi=Math.min(1,t/.6),fo=Math.min(1,Math.max(0,(s.d-t)/.5));if(fi<1){b.globalAlpha=1-fi;R(0,0,W,H,'#000');b.globalAlpha=1}if(fo<1){b.globalAlpha=1-fo;R(0,0,W,H,'#000');b.globalAlpha=1}}
// ---- สมุด: แท็บหัวใจ ----
function fhHTML(){let h=`<div class="note">${L(`หัวใจแห่งแฟรี่ ${nH()} / 8 · จบบทของเกาะ = ได้หัวใจของเกาะนั้น · ครบทุกดวงแล้วเวทมนตร์จะพอส่งเธอกลับบ้าน`,`Fairy Hearts ${nH()} / 8 · finish an island's chapter to get its heart · gather them all and there's magic enough to send you home`)}</div><div class="cards fhc">`;
  for(const id of IDS){const g=has(id);h+=`<div class="card ${g?'':'un'}"><img src="${hURL(id,3,!g)}" alt=""><b>${g?nm(id):'???'}</b><small>${L('บทที่ ','Chapter ')}${CHI[id]}${g?' · ✓':''}</small></div>`}
  h+='</div>';if(allH())h+=`<div class="fhall"><img src="${hURL('all',4)}" alt=""><b>${L('หัวใจแห่งแฟรี่','The Fairy Heart')}</b><small>${L('ครบแล้ว · แตะ Pixie ที่เกาะบ้านเพื่อเลือกกลับบ้านได้','Complete · tap Pixie on your home island to choose to go home')}</small></div>`;return h}
const BTN=()=>`<button class="btn ${bookTab==='fh'?'y':'w'}" data-tab="fh">${L('หัวใจ','Hearts')}</button>`;
const addT=h=>h.replace(/(<div class="tabs">[\s\S]*?)(<\/div>)/,(a,b,c)=>b+BTN()+c);
{const l0=logHTML;logHTML=function(){if(bookTab==='fh'){bookTab='crop';let h=l0.apply(this,arguments);bookTab='fh';
    h=h.replace(/<div class="tabs">[\s\S]*$/,m=>m.match(/<div class="tabs">[\s\S]*?<\/div>/)[0].replace(/btn y" data-tab="crop"/,'btn w" data-tab="crop"'));return addT(h)+fhHTML()}
  return addT(l0.apply(this,arguments))}}
{const f0=logHTMLf;logHTMLf=function(){return addT(f0.apply(this,arguments))}}
{const ti=tabIc;tabIc=function(k){if(k==='fh')return hURL(allH()?'all':(IDS.find(has)||'marsh'),2,!allH()&&!IDS.some(has));return ti.apply(this,arguments)}}
{const st=document.createElement('style');st.textContent=`.fhc .card img{width:63px;height:57px;image-rendering:pixelated}.fhc .card.un img{opacity:.7}
.fhall{display:flex;flex-direction:column;align-items:center;gap:2px;margin:10px 0 4px;text-align:center}.fhall img{width:84px;height:76px;image-rendering:pixelated}.fhall small{opacity:.8}`;document.head.appendChild(st)}
// ---- กระดานบท: รางวัลบทของเกาะ = หัวใจ ----
try{for(const id of IDS){const n=CHI[id];__g78.EXR[n]=__g78.EXR[n]||[];__g78.EXR[n].unshift(()=>[hURL(id,2,!has(id)),L(`หัวใจแห่งแฟรี่ของ${ISLE[id].th}`,`Fairy Heart of ${ISLE[id].en}`)])}}catch(e){}
// ---- แยกเกาะของเซฟเก่า ----
function homeRuns(){const F=new Set();for(const k in (S.mgF||{})){const rl=S.mgF[k]&&S.mgF[k].home;if(!rl)continue;for(let j=0;j<rl.length;j+=3)for(let i=rl[j];i<rl[j]+rl[j+1];i++)F.add(i)}return F}
function unMerge(){if(SCN!=='home'||!S.isleLocked)return false;const F=homeRuns();
  // ของบ้าน (บ้านผู้เล่น/เต็นท์) ที่อยู่บนแผ่นดินงอก: ช่องใต้มันยังเป็นแผ่นดินต่อ
  const keep=new Set();try{for(let y=0;y<MH;y++)for(let x=0;x<MW;x++){const i=x+y*MW,o=OBJ[i];if(!o||!PLACEO[o])continue;const r=PLACEO[o];if(!r.id||!__g130.isBld(r.id))continue;
    const ft=r.foot||[1,1];for(let a=-1;a<=ft[0];a++)for(let c=-ft[1];c<=1;c++)keep.add((x+a)+(y+c)*MW)}}catch(e){}
  for(const i of keep)F.delete(i);
  let moved=0;const back=[];
  if(F.size){PM.place=true;PM.on=true;const t0=PM.tool;
    try{for(const i of F){const x=i%MW,y=(i/MW)|0;if(!OBJ[i])continue;const p=__g130.pickOf(x,y);
        if(p&&p.id){const k=p.x+','+p.y,Fm=FARM(),d=Fm[k];PM.tool='erase';__g130.MV.byp=1;try{strokeBegin(x,y);strokeEnd(false)}finally{__g130.MV.byp=0}
          if(!OBJ[i]){moved++;back.push(p.id);if(d){delete Fm[k];S.mvHold=S.mvHold||{};(S.mvHold[p.id]=S.mvHold[p.id]||[]).push(d)}}}
        else if(p&&p.site){PM.tool='erase';__g130.MV.byp=1;try{strokeBegin(x,y);strokeEnd(false)}finally{__g130.MV.byp=0}if(!OBJ[i]){moved++;back.push('site')}}}}
    catch(e){}finally{PM.tool=t0;PM.place=false;PM.on=false;PM.undo=[]}}
  for(const i of F){const x=i%MW,y=(i/MW)|0;if(S.crops&&S.crops[i]){const c=S.crops[i];S.seeds=S.seeds||{};if(c&&c.c)S.seeds[c.c]=(S.seeds[c.c]||0)+1;delete S.crops[i]}
    if(S.trel)delete S.trel[i];if(S.cut&&S.cut.home)delete S.cut.home[i];MAP[i]=SEA;BASE[i]=SEA;HGT[i]=0;OBJ[i]=0}
  S.mgOld=null;S.mg={};S.mgF={};S.unmg=1;
  try{for(const k in SCX)if(k!=='home'&&k!==SCN)delete SCX[k]}catch(e){}
  try{if(S.smk)for(const k in S.smk)delete S.smk[k]}catch(e){}
  try{for(const id of IDS){if(S.posBy)delete S.posBy[id]}}catch(e){}
  try{paintWorld()}catch(e){}try{saveMap()}catch(e){}
  try{const a=(S.dockBy&&S.dockBy.home!=null)?S.dockBy.home:Math.atan2(DOCK[1]/TS-MH/2,DOCK[0]/TS-MW/2);dockAt(a);if(S.dockBy)S.dockBy.home=a}catch(e){}
  try{window.__mgMask&&__mgMask('home')}catch(e){}try{if(SCX.home)Object.assign(SCX.home,{MAP,BASE,HGT,OBJ,DEPTH,COAST,world,WB,DEEPT,DOCK,LAND})}catch(e){}
  try{const pi=Math.floor(P.x/TS)+Math.floor(P.y/TS)*MW;if(MAP[pi]===SEA||MAP[pi]===undefined){P.x=SPAWN[0];P.y=SPAWN[1];P.path=[]}}catch(e){}
  try{window.__g48&&__g48.fixDrops&&__g48.fixDrops()}catch(e){}try{faSpawn()}catch(e){}
  S.fh=S.fh||{};for(const id of IDS)if(chD(id))S.fh[id]=1;S.fhSeen=1;save();
  const n=nH();setTimeout(()=>{try{dialog(`<div class="found"><img src="${hURL(n>=8?'all':(IDS.filter(has).pop()||'marsh'),4,!n)}" alt="" style="width:84px;height:76px;image-rendering:pixelated"><small>Pixie</small><b>${L('เกาะต่าง ๆ กลับไปอยู่ที่เดิมแล้ว','The islands are back where they were')}</b><p>${L(`เวทมนตร์ของแต่ละเกาะไม่ได้หายไปไหน… มันกลายเป็นหัวใจแห่งแฟรี่ ตอนนี้เรามี ${n}/8 ดวง · ไปมาระหว่างเกาะด้วยหินวาร์ปหรือเรือได้เหมือนเดิม`,`Each island's magic didn't vanish… it became a Fairy Heart. We have ${n}/8 now · travel between islands by warp stone or boat as before`)}${moved?`<br><small>${L(`ของ ${moved} ชิ้นที่วางบนแผ่นดินที่งอกมา เก็บกลับเข้ากระเป๋าแล้ว (แท็บของวางได้)`,`${moved} things placed on the joined land are back in your bag (Placeable tab)`)}</small>`:''}</p></div>`,[[L('ตกลง','OK'),'y']])}catch(e){}},600);
  return true}
// เซฟที่รวมเกาะไว้: หยุดระบบรวมไว้ก่อน (S.mgOld) จนกว่าจะกลับเกาะบ้านแล้วแยก
{const need=()=>S&&S.mg&&Object.keys(S.mg).some(k=>k!=='home'&&S.mg[k]);
  setInterval(()=>{try{if(!S||!S.isleLocked)return;if(need()&&!S.mgOld)S.mgOld=1;
    if(S.mgOld&&SCN==='home'&&!INTRO.on&&!MG.on&&!CUT.on&&!fading&&!dlgOpen&&!PM.on&&!$('shade').classList.contains('on'))unMerge();
    else if(!S.mgOld&&!need()&&S.mgF&&Object.keys(S.mgF).length){S.mgF={}}}catch(e){}},1500)}
// เข้าเกาะอื่นหลังแยก: จุดที่เคยอยู่บนแผ่นดินงอก (ตอนนี้เป็นทะเล) ให้หาใหม่
{const sh=sceneHook12;sceneHook12=function(){const r=sh.apply(this,arguments);try{if(S&&S.unmg&&SCN!=='home'&&SCN!=='sea'&&SCN!=='mine'){const id=SCN,sea=(x,y)=>!inb(x,y)||MAP[x+y*MW]===SEA;
    if(S.npp)for(const k in S.npp){const p=S.npp[k];if(p&&p.isl===id&&sea(p.x,p.y))delete S.npp[k];else if(Array.isArray(p)&&NPCD[k]&&NPCD[k].isl===id&&sea(p[0],p[1]))delete S.npp[k]}
    if(S.nh)for(const k in S.nh){const h=S.nh[k];try{if(h&&h.x!=null&&__g102.NHB[k]&&__g102.NHB[k].isl===id&&sea(h.x,h.y)){delete h.x;delete h.y}}catch(e){}}
    if(S.wp&&S.wp.pos&&S.wp.pos[id]){const q=S.wp.pos[id];if(sea(q[0]!=null?q[0]:q.x,q[1]!=null?q[1]:q.y))delete S.wp.pos[id]}
    if(S.crates&&S.crates[id]&&sea(S.crates[id].x,S.crates[id].y))delete S.crates[id];
    if(S.dropsBy&&S.dropsBy[id])S.dropsBy[id]=S.dropsBy[id].filter(d=>!sea(d.x,d.y))}}catch(e){}return r}}
// ของตกที่ NPC มายืนทับ (NPC วางทีหลังของรายวัน) → ขยับไปช่องว่างข้าง ๆ
setInterval(()=>{try{if(!S||SCN==='sea'||SCN==='mine')return;const L0=dropsHere();if(!L0.length)return;const used=new Set(L0.map(d=>d.x+','+d.y));
  for(const d of L0){if(!inb(d.x,d.y)||OBJ[d.x+d.y*MW]!==O_NPC)continue;let best=null;
    for(let r=1;r<=4&&!best;r++)for(let j=-r;j<=r&&!best;j++)for(let i=-r;i<=r;i++){const x=d.x+i,y=d.y+j;if(Math.max(Math.abs(i),Math.abs(j))!==r)continue;if(inb(x,y)&&walkable(x,y)&&!OBJ[x+y*MW]&&!used.has(x+','+y)){best=[x,y];break}}
    if(best){used.delete(d.x+','+d.y);d.x=best[0];d.y=best[1];used.add(best.join(','))}}}catch(e){}},1000);
window.__g152={get ISC(){return ISC},get INTRO(){return INTRO},book:()=>{const t=bookTab;bookTab='fh';try{return logHTML()}finally{bookTab=t}},IDS,FHC,mkHeart,hURL,has,nH,allH,unMerge,homeRuns,fhHTML,FX,chD};
}
