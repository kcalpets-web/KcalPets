/* ===== a98 · จัด HUD ให้โล่ง: แผนที่ใหญ่ขึ้น · ที่/เวลาใต้แผนที่ · ภารกิจพับได้ · ปุ่มเมนูมุมขวาล่าง ===== */
{const st=document.createElement('style');st.textContent=`#stpill{display:none!important}
#mm{width:106px;height:106px}#mm .ring{width:106px;height:106px}#mm .lb{display:none}#mm .nn{top:-4px}#mm .mn{left:0;top:4px}
#hudr{position:absolute;right:calc(env(safe-area-inset-right) + 10px);top:calc(env(safe-area-inset-top) + 128px);z-index:3;display:flex;flex-direction:column;align-items:flex-end;gap:6px;pointer-events:none}
#hudr>*{pointer-events:auto}
#mmlb{position:absolute;z-index:4;display:flex;align-items:center;gap:4px;background:#fff8ef;border:3px solid var(--ink);border-radius:14px;box-shadow:0 2px 0 var(--ink);font:inherit;font-size:14px;font-weight:800;color:var(--ink);padding:1px 12px;white-space:nowrap;max-width:200px;line-height:22px;cursor:pointer}
#mmlb img{display:none}#mmlb span{overflow:hidden;text-overflow:ellipsis}#mmlb .tm{font-variant-numeric:tabular-nums;flex:none}#mmlb .sep{opacity:.5;flex:none}
#app.painting #mmlb{display:none}
#qtog{display:none;align-items:center;gap:4px;background:#fff8ef;border:2.5px solid var(--ink);border-radius:11px;box-shadow:0 2px 0 var(--ink);font:inherit;font-size:13px;font-weight:800;color:var(--ink);padding:2px 8px 2px 4px;line-height:20px;cursor:pointer}
#qtog.on{display:flex}#qtog img{width:20px;height:20px;image-rendering:pixelated}#qtog i{font-style:normal;font-size:11px;opacity:.7}
#app #wish{left:auto;right:calc(env(safe-area-inset-right) + 10px);top:var(--wtop,calc(env(safe-area-inset-top) + 190px))}
#app.qhide #wish{display:none!important}#qtog,#qtog.on{display:none!important}#bbar #questb.y{background:#ffe9a8}
#app #wish.pxq>b,#app #wish>b{cursor:pointer}
#bbar{left:auto;right:calc(env(safe-area-inset-right) + 10px);transform:none;bottom:calc(env(safe-area-inset-bottom) + 82px);flex-direction:column-reverse;gap:8px;display:none}
#app.mopen #bbar{display:flex}#bbar button{width:74px;height:58px}
#app.land #bbar{top:auto;transform:none;bottom:calc(env(safe-area-inset-bottom) + 10px);right:calc(env(safe-area-inset-right) + 82px);flex-direction:row-reverse}#app.land #bbar button{width:70px;height:62px}#app.land.mopen #tip{visibility:hidden}
#menub{position:absolute;right:calc(env(safe-area-inset-right) + 10px);bottom:calc(env(safe-area-inset-bottom) + 10px);z-index:3;width:64px;height:62px;border:3px solid var(--ink);border-radius:18px;background:var(--card);box-shadow:0 3px 0 var(--ink);display:flex;flex-direction:column;align-items:center;justify-content:center;gap:1px;font:inherit;font-weight:700;font-size:12px;color:var(--ink);padding:0}
#menub img{width:30px;height:30px;image-rendering:pixelated}#menub:active{transform:translateY(2px);box-shadow:0 1px 0 var(--ink)}
#app.mopen #menub{background:#ffe9a8}
#app.cutting #menub{opacity:.35;pointer-events:none}#app.painting #menub,#app.painting #hudr{display:none}
#tip{right:calc(env(safe-area-inset-right) + 84px);left:calc(env(safe-area-inset-left) + 10px);bottom:calc(env(safe-area-inset-bottom) + 12px)}
#dockb,#fishui{bottom:calc(env(safe-area-inset-bottom) + 12px)}#pinbar{bottom:calc(env(safe-area-inset-bottom) + 10px);left:calc(env(safe-area-inset-left) + 10px);transform:none;max-width:calc(100% - 100px)}
#pxt{bottom:calc(env(safe-area-inset-bottom) + 76px)}#app.mopen #pxt{display:none}#app.pinon #pxt{bottom:calc(env(safe-area-inset-bottom) + 112px)}
#app.pinon #tip,#app.pinon #fishui{bottom:calc(env(safe-area-inset-bottom) + 50px)}#app.pinon #dockb{bottom:calc(env(safe-area-inset-bottom) + 52px)}`;document.head.appendChild(st)}
const MENUSP=spr(["kkkkkkkkkkk","kwwwwwwwwwk","kkkkkkkkkkk","...........","kkkkkkkkkkk","kwwwwwwwwwk","kkkkkkkkkkk","...........","kkkkkkkkkkk","kwwwwwwwwwk","kkkkkkkkkkk"]);
const hudR=document.createElement('div');hudR.id='hudr';hudR.innerHTML='<button id="qtog" aria-label="quest"><img alt=""><b></b><i>▾</i></button>';
$('app').appendChild(hudR);
const mmLb=document.createElement('button');mmLb.id='mmlb';mmLb.setAttribute('aria-label','time');mmLb.innerHTML='<img alt=""><span class="zn"></span><span class="sep">·</span><span class="tm"></span>';$('app').appendChild(mmLb);
const menuB=document.createElement('button');menuB.id='menub';menuB.setAttribute('aria-label','menu');menuB.innerHTML=`<img src="${bigURL(MENUSP,3)}" alt=""><span class="ml"></span><i class="dot"></i>`;$('app').appendChild(menuB);
const mOpen=o=>{$('app').classList.toggle('mopen',o)};
menuB.onclick=e=>{e.stopPropagation();try{audioInit();sfx('tap')}catch(_){}mOpen(!$('app').classList.contains('mopen'))};
$('bbar').addEventListener('click',()=>setTimeout(()=>mOpen(false),0));
$('mmlb').onclick=()=>$('stpill').click();
$('qtog').onclick=()=>{};
// เควสอยู่ในเมนู: ปุ่ม "เควส" เปิด/ปิดการ์ด (S.qShow) · แตะการ์ด = ปิด · จุดแดงเมื่อเควสเปลี่ยนตั้งแต่เปิดดูครั้งล่าสุด
const QSP=spr(["..kkkkkkkk.",".kmmmmmmmmk","kmkkkkkkkmk","kmmmmmmmmmk","kmkkkkkkmmk","kmmmmmmmmmk","kmkkkkkkkmk","kmmmmmmmmmk","kmmmmmkkkmk","kmmmmmmmmk.",".kkkkkkkk.."]);
const questB=document.createElement('button');questB.id='questb';questB.setAttribute('aria-label','quest');questB.innerHTML=`<img src="${bigURL(QSP,3)}" alt=""><span></span><i class="dot"></i>`;
$('bbar').insertBefore(questB,$('bbar').firstChild);
const qKey=()=>{const w=$('wish');if(!w||!w.classList.contains('on'))return '';const b=w.querySelector('.wi div div');return (b?b.textContent:'')};
questB.onclick=()=>{try{audioInit();sfx('tap')}catch(_){}S.qShow=S.qShow?0:1;if(S.qShow)S.qSeen=qKey();hudTick()};
$('wish').addEventListener('click',e=>{if(e.target.closest&&e.target.closest('.qbk,[data-dqg],[data-dqs]'))return;e.stopPropagation();try{sfx('tap')}catch(_){}S.qShow=0;S.qSeen=qKey();hudTick()},true);
document.addEventListener('pointerdown',e=>{if($('app').classList.contains('mopen')&&!e.target.closest('#bbar,#menub'))mOpen(false)},true);
function hudTick(){const app=$('app');if(!app)return;
  const lb=$('mmlb');lb.querySelector('.zn').textContent=$('zone').textContent;lb.querySelector('.tm').textContent=$('clock').textContent;
  const iz=$('i-zone').src;if(lb._i!==iz){lb._i=iz;lb.querySelector('img').src=iz}
  const mm=$('mm'),vis=mm&&mm.style.visibility!=='hidden'&&getComputedStyle(mm).display!=='none';
  hudR.style.visibility=vis?'':'hidden';lb.style.visibility=vis?'':'hidden';
  if(vis){const r=mm.getBoundingClientRect(),ar=app.getBoundingClientRect(),mn=mm.classList.contains('min'),lw=lb.offsetWidth,lh=lb.offsetHeight;
    let x=r.left+r.width/2-lw/2-ar.left;x=Math.max(6,Math.min(ar.width-lw-6,x));const y=r.bottom-ar.top-(mn?-4:Math.round(lh*.55));
    const L2=Math.round(x)+'px',T2=Math.round(y)+'px';if(lb.style.left!==L2)lb.style.left=L2;if(lb.style.top!==T2)lb.style.top=T2;
    const t=Math.round(y+lh+6)+'px';if(hudR.style.top!==t)hudR.style.top=t}
  const w=$('wish'),q=$('qtog'),has=w.classList.contains('on')&&getComputedStyle(w).visibility!=='hidden';q.classList.toggle('on',false);
  if(has){const sp=[...w.querySelectorAll(':scope>b>span')].find(s=>!s.classList.contains('qn')&&!s.classList.contains('qbk'));const n=sp?sp.textContent:'';const b=q.querySelector('b');if(b.textContent!==n)b.textContent=n;
    if(!q._i){q._i=1;q.querySelector('img').src=icon('book',2)}}
  const hide=!(S&&S.qShow);app.classList.toggle('qhide',hide&&vis);
  {questB.style.display=has||(S&&S.qShow)?'':'none';questB.querySelector('span').textContent=L('เควส','Quests');questB.classList.toggle('y',!hide);
    const k=has?qKey():'';if(S&&S.qShow&&k)S.qSeen=k;questB.querySelector('.dot').classList.toggle('on',!!k&&hide&&k!==(S&&S.qSeen))}
  if(vis){const hr=hudR.getBoundingClientRect(),ar=app.getBoundingClientRect(),wt=Math.round(hr.bottom-ar.top+6)+'px';if(app.style.getPropertyValue('--wtop')!==wt)app.style.setProperty('--wtop',wt)}
  menuB.querySelector('.ml').textContent=L('เมนู','Menu');
  const bb=$('bbar'),nd=!!bb.querySelector('.dot.on'),bn=!!bb.querySelector('.bounce');
  menuB.querySelector('.dot').classList.toggle('on',nd&&!app.classList.contains('mopen'));menuB.classList.toggle('bounce',bn&&!app.classList.contains('mopen'))}
setInterval(hudTick,250);
window.__g98={hudTick,mOpen};
/* ===== a99 · ตั้งค่าแบบแท็บข้าง (ทั่วไป · คำแนะนำ · เกม) · เอาการเปลี่ยนหน้าตา/ชื่อออก · ตู้ชุดย้ายไปแท็บ "ชุด" ในกระเป๋า ===== */
let setTab=0;
{const r9=refreshSheet;refreshSheet=function(){r9.apply(this,arguments);const b=$('shbody');if(!b)return;
  if(sheetKind==='settings'&&!b.querySelector('.sbk')){const k=[...b.children];
    const drop=k.filter(e=>e.querySelector&&(e.querySelector('[data-ward],[data-look],[data-rename]')||e.classList.contains('hhd')));
    const hi=k.findIndex(e=>e.classList.contains('hhd')),ha=k.findIndex(e=>e.classList.contains('hall'));
    const gen=k.slice(0,hi<0?3:hi).filter(e=>!drop.includes(e)),hin=hi<0?[]:k.slice(hi,ha+1).filter(e=>!drop.includes(e)),gam=k.slice(ha+1).filter(e=>!drop.includes(e));
    const lg=document.createElement('div');lg.className='newslog';try{lg.innerHTML=newsLogHTML()}catch(_){}
    const G=[['gear',L('ทั่วไป','General'),gen],['bulb',L('คำแนะนำ','Hints'),hin],['star',L('เกม','Game'),gam],['book',L('อัปเดต','Updates'),[lg]]];if(setTab>3)setTab=0;
    const wrap=document.createElement('div');wrap.className='sbk';const tabs=document.createElement('div');tabs.className='stabs';const main=document.createElement('div');main.className='smain';
    G.forEach(([ic,nm2,els],i)=>{const bt=document.createElement('button');bt.className='btn '+(i===setTab?'y':'w');bt.dataset.stab=i;bt.innerHTML=`<img src="${icon(ic,2)}" alt=""><span>${nm2}</span>`;tabs.appendChild(bt);
      if(i===setTab)els.forEach(e=>main.appendChild(e))});
    b.innerHTML='';wrap.append(tabs,main);b.appendChild(wrap)}
  if(sheetKind==='ward'){const r=b.querySelector('[data-look]');if(r)(r.closest('.row')||r).remove()}
  if(sheetKind==='bag'){const t=b.querySelector('.stabs');if(t&&!t.querySelector('[data-ward]')){const bt=document.createElement('button');bt.className='btn w';bt.dataset.ward='1';bt.innerHTML=`<img src="${kidIcon()}" alt="" style="height:24px;width:auto"><span>${L('ชุด','Outfits')}</span>`;t.appendChild(bt)}}};}
document.addEventListener('click',e=>{const bt=e.target.closest&&e.target.closest('[data-stab]');if(!bt)return;e.stopPropagation();try{sfx('tap')}catch(_){}setTab=+bt.dataset.stab;refreshSheet()},true);
window.__g99={get setTab(){return setTab}};
/* ===== a100 · ฉากบลูกลางทะเล: เธอนั่งเรือ · บลูว่ายข้าง ๆ · แม่วาฬโผล่อยู่ไกลด้านหลัง (ไม่บังบลู) ===== */
{const p8=npProp8;npProp8=function(s,b,R,big,glow,ox,gy,t,W,oy){p8.apply(this,arguments);const p=s.p;if(typeof p!=='string'||p.indexOf('bs_')!==0)return;
  const K=KID.d0||KID.s0,bl=NPCI.bl,bob=Math.sin(t*2)*2;
  const waves=(y,n)=>{R(0,y,W,400,'#1c3a66');for(let i=0;i<n;i++){const x=((i*37+t*14)%(W+20))-10;R(x,y+3+i%4*6+Math.sin(t*2+i),14,2,'#4f7ab8')}};
  const boat=cx=>{const y=gy-2+bob;if(K)big(K,cx-K.width*1.5,y-K.height*3+14,3);R(cx-30,y,60,3,'#4a3428');R(cx-28,y+3,56,7,'#a8744c');R(cx-24,y+10,48,4,'#6e4a32');R(cx-30,y,60,1,'#c99a6a')};
  const blue=(x,k,dy)=>{if(!bl)return;const y=gy-bl.height*k*.62+(dy||0)+Math.sin(t*2.4)*2;big(bl,x,y,k);return y};
  if(p==='bs_mom'&&bl){const k=5,mx=ox-14,my=gy-bl.height*k*.8+Math.sin(t*.9)*2;glow(ox+40,gy-30,100,.22,'200,230,255');big(bl,mx,my,k)}
  if(p==='bs_ride'){if(bl){const k=4.4,x=W/2-bl.width*k/2,y=gy-bl.height*k*.8+bob;big(bl,x,y,k);if(K){const kh=Math.ceil(K.height*.62);b.drawImage(K,0,0,K.width,kh,Math.round(W/2-K.width*1.5+4),Math.round(y-kh*3+bl.height*k*.22),K.width*3,kh*3)}}
    waves(gy+8,10);for(let i=0;i<6;i++)R(((i*53+t*60)%(W+40))-20,gy+6+(i%2)*4,10,2,'#79cff2');return}
  waves(gy+3,10);
  const mom=p==='bs_mom',by=blue(mom?ox+50:ox+8,mom?2.4:3,6);boat(mom?ox+132:ox+116);
  if(p==='bs_mom')for(let i=0;i<3;i++){const a=(t*.5+i/3)%1;b.globalAlpha=(1-a)*.8;R(ox+20+i*8,gy-70-a*30,3,3,'#cfeefa');b.globalAlpha=1}
  if(p==='bs_notes')for(let i=0;i<3;i++){const a=(t*.5+i/3)%1,x=ox+30+i*10+Math.sin(t*2+i)*4,y=(by||gy-30)-14-a*40;b.globalAlpha=1-a;R(x,y,2,6,'#fff8ef');R(x-2,y+5,4,3,'#fff8ef');R(x+2,y,3,2,'#fff8ef');b.globalAlpha=1}
  if(p==='bs_pearl'&&__g96.SP96.blpearl){const sp=__g96.SP96.blpearl,y=60+Math.sin(t*1.5)*2;big(sp,W/2-sp.width*3,y,6);glow(W/2,y+26,36,.3,'255,244,194')}
  if(p==='bs_heart'){const sx=ox+8+(bl?bl.width*1.5:20);for(let i=0;i<4;i++)R(sx-2+i*2-3,(by||gy-30)-8-i*6,3,6,'#cfeefa');
    if(t>1)for(let i=0;i<3;i++){const a=(t*.6+i/3)%1;b.globalAlpha=1-a;b.drawImage(HRS.full,Math.round(sx-6+i*6),Math.round((by||gy-30)-40-a*30));b.globalAlpha=1}}
}}
__g96.SC96.mom=mkSc('bl','f',[['moon','','bs_sea','เรือลอยกลางทะเลไกล พระจันทร์เต็มดวง บลูร้องเพลงเรียกแม่','Far out at sea under a full moon, Blue sang for its mother'],['moon','','bs_notes','ไกลออกไป… มีเสียงเพลงตอบกลับมา ทุ้มและอบอุ่น','Far away… a song answered, deep and warm'],['moon','','bs_mom','วาฬตัวใหญ่โผล่ขึ้นกลางทะเลไกลออกไป บลูว่ายไปซุกข้างแม่','A great whale rose far out at sea, and Blue swam to nestle at her side'],['dawn','','bs_heart','บลูว่ายวนรอบเธอสามรอบ… "จะกลับมาเยี่ยมที่ทุ่นนะ"','Blue circled you three times… as if to say "I’ll still visit the buoy"']]);
__g88.HSC8.bl=mkSc('bl','8',[['dawn','','bs_sea','เช้าตรู่ เธอพายเรือออกไปข้างทุ่น บลูโผล่ขึ้นมาทักทาย','At dawn you rowed out by the buoy, and Blue surfaced to say hello'],['dawn','','bs_ride','เธอขี่หลังบลู ว่ายเลียบหมู่เกาะทั้งเก้า','You rode on Blue’s back, swimming along all nine isles'],['day','','bs_pearl','บลูดำลงไปลึก แล้วคาบไข่มุกสีฟ้ามาให้','Blue dove deep and came back with a blue pearl for you'],['day','','bs_heart','บลูพ่นน้ำขึ้นฟ้าเป็นรูปหัวใจ','Blue blew a spout shaped like a heart']]);
/* ===== a101 · เอาสวิตช์ "สิ่งที่อยากทำ (แบบเต็ม)" ออก (ใช้ปุ่มพับภารกิจใต้แผนที่แทน) ===== */
{const i=HINTK.indexOf('wish');if(i>=0)HINTK.splice(i,1)}
setInterval(()=>{if(S&&S.wishMin){S.wishMin=false;try{wishUI()}catch(_){}}},1000);
/* ===== a102 · บ้านของ NPC อยู่บนเกาะของ NPC เอง (ไม่ย้ายมาเกาะบ้าน) · ไซต์ขึ้นข้าง ๆ เจ้าของบ้านเอง · เต็นท์คนแคระอยู่บึงบัว · เซฟเก่าย้ายให้อัตโนมัติ ===== */
{
const NHW={forge:'d1',dtent:'d1',pavil:'my',lstage:'hp',wshop:'tb',tpool:'hm',ptower:'gl',mclinic:'mr',hzhome:'hz',htlib:'ht',grshop:'gr',sftent:'sf',sgperch:'sg',
  tkshop:'tk',mshouse:'ms',pccote:'pc',gccabin:'gc',blbuoy:'bl',lmlamp:'lm',ewsap:'ew',gnshop:'gn',plobs:'pl',frden:'fr'};
const NHB={};for(const id in NHW){if(!MAT[id])continue;const w=NHW[id];NHB[id]={who:w,isl:w==='d1'?'marsh':NPCD[w].isl}}
const NEED_SEA={tpool:1,blbuoy:1},NEED_WATER={lstage:1};
const nhR=id=>(S.nh=S.nh||{})[id];
const whoNm=b=>hrNm(b.who);
// ---- หาที่ว่างข้าง ๆ NPC บนเกาะที่อยู่ตอนนี้ ----
function nhCenter(b){try{if(b.who==='d1'){const p=dwS('d1').pos;if(p)return p}
  if(b.who==='ew'&&EXTRA.elder)return [EXTRA.elder[0]+1,EXTRA.elder[1]+1];
  if(b.who==='bl'&&S.nppL&&S.nppL.bl)return S.nppL.bl;
  const p=(S.npp&&S.npp[b.who])||npPos(b.who);if(p)return p}catch(e){}
  const st=LAND||[P.x,P.y];return [Math.floor(st[0]/TS),Math.floor(st[1]/TS)]}
function nhSpot(id){const b=NHB[id],r0=MAT[id],fw=(r0.foot||[2,1])[0],c=nhCenter(b);if(!c)return null;
  const av=new Set(),mark=(x,y,m)=>{for(let j=-m;j<=m;j++)for(let i=-m;i<=m;i++)av.add((x+i)+','+(y+j))};
  for(const k in NPCD)if(NPCD[k].isl===SCN&&S.npp&&S.npp[k])mark(S.npp[k][0],S.npp[k][1],1);
  try{const p=dwS('d1').pos;if(p&&SCN==='marsh'){mark(p[0],p[1],1);mark(p[0]+1,p[1],1)}}catch(e){}
  for(const k in S.nh||{}){const r=S.nh[k];if(k!==id&&r.x!=null&&NHB[k]&&NHB[k].isl===SCN)for(let i=0;i<2;i++)mark(r.x+i,r.y,1)}
  let D=null;try{const st=LAND||[P.x,P.y];D=bfs(Math.floor(st[0]/TS),Math.floor(st[1]/TS)).D}catch(e){}
  const sea2=(x,y)=>[[1,0],[-1,0],[0,1],[0,-1]].some(([a,q])=>inb(x+a,y+q)&&MAP[x+a+(y+q)*MW]===SEA),
        wat2=(x,y)=>[[1,0],[-1,0],[0,1],[0,-1]].some(([a,q])=>inb(x+a,y+q)&&MAP[x+a+(y+q)*MW]===WATER);
  const free=(a,q)=>{const j=a+q*MW;return !OBJ[j]||GRASSO(OBJ[j])};
  const ok=(x,y,strict)=>{const h0=HGT[x+y*MW];let reach=false,nb=false;
    for(let i=0;i<fw;i++){const a=x+i;if(!inb(a,y)||!inb(a,y-1)||!inb(a,y+1))return false;const j=a+y*MW,m=MAP[j];
      if(m===SEA||m===WATER||!free(a,y)||isFace(a,y)||HGT[j]!==h0||av.has(a+','+y))return false;
      if(!free(a,y-1))return false;
      const jb=a+(y+1)*MW;if(D&&D[jb]>=0)reach=true;if(!D)reach=true;
      if(strict&&NEED_SEA[id]&&sea2(a,y))nb=true;if(strict&&NEED_WATER[id]&&wat2(a,y))nb=true}
    if(!reach)return false;if(strict&&(NEED_SEA[id]||NEED_WATER[id])&&!nb)return false;return true};
  for(const strict of [true,false]){const RMAX=strict&&(NEED_SEA[id]||NEED_WATER[id])?40:16;
    for(let r=2;r<=RMAX;r++){let best=null;
      for(let y=c[1]-r;y<=c[1]+r;y++)for(let x=c[0]-r;x<=c[0]+r;x++){if(Math.max(Math.abs(x-c[0]),Math.abs(y-c[1]))!==r)continue;if(!inb(x,y)||!ok(x,y,strict))continue;
        const d=Math.hypot(x+.5-c[0],y-c[1]);if(!best||d<best[2])best=[x,y,d]}
      if(best)return [best[0],best[1]]}}
  return null}
// ---- ประทับอาคาร/ไซต์ลงแผนที่ของเกาะ (เกาะอื่นสร้างใหม่ทุกครั้งที่โหลด) ----
function nhStamp(ko){if(!S||!S.nh||SCN==='home'||SCN==='sea')return;let ch=0;
  for(const id in S.nh){const r=S.nh[id],b=NHB[id];if(!b||b.isl!==SCN)continue;
    if(r.x==null){if(ko)continue;const p=nhSpot(id);if(!p)continue;r.x=p[0];r.y=p[1];save()}
    const o=MAT[id].o;if(obj(r.x,r.y)===o)continue;
    for(const [a,q] of footTiles(MAT[id],r.x,r.y)){if(!inb(a,q))continue;OBJ[a+q*MW]=O_FOOT;markDirty(a,q)}OBJ[r.x+r.y*MW]=o;markDirty(r.x,r.y);ch++}
  return ch}
{const h0=sceneHook12;sceneHook12=function(id){h0(id);setTimeout(()=>{try{nhStamp()}catch(e){}},90)}}
const nhAt=(x,y)=>{if(SCN==='home'||!S||!S.nh)return null;const id=BLD_O[obj(x,y)];if(!id||!NHB[id])return null;const r=S.nh[id];return r&&!r.fin&&r.x===x&&r.y===y?{id,r}:null};
// ---- วาดไซต์บนเกาะ ----
{const d0=drawObj11;drawObj11=function(x,y,o,list,Lt){const f=BLD_O[o]&&nhAt(x,y);if(f){const r=f.r;
    return drawSite(x,y,o,list,Lt,r.end?{id:f.id,end:r.end,dur:r.dur}:{id:f.id,need:r.need,got:r.got||{}})}
  return d0(x,y,o,list,Lt)}}
// ---- หน้าต่างใส่ของ (หน้าตาเดียวกับไซต์บนเกาะบ้าน) ----
function nhDlg(id){const r=nhR(id);if(!r||r.fin)return;const b=NHB[id],R=MAT[id];
  if(r.end){sfx('tap');toast(L(`กำลังสร้าง${R.th}… อีก ${fmtG(r.end-NOW())}`,`Building the ${R.en.toLowerCase()}… ${fmtG(r.end-NOW())} left`),2800);return}
  const can=Object.keys(r.need).some(m=>(r.got[m]||0)<r.need[m]&&invG(m)>0);sfx('pop');
  const rows=Object.keys(r.need).map(m=>{const got=r.got[m]||0,nd=r.need[m],hv=invG(m),full=got>=nd;return `<div class="mt ${full?'':'short'}"><img src="${seenG(m)?iconG(m,3):matSil(m,3)}" alt=""><div><b>${seenG(m)?nmOf(m):'???'} <span>${got}/${nd}</span></b><small>${full?L('ครบแล้ว','Done'):hv>0?L(`ในกระเป๋ามี ${hv}`,`${hv} in your bag`):L(...srcOf2(m))}</small></div></div>`}).join('');
  dialog(`<div class="found sitedlg"><small>${L('ไซต์ก่อสร้าง','Building site')} · ${sceneName(b.isl)}</small><img src="${bigURL(MSP[id],MSP[id].width>30?2:4)}" alt=""><b>${nm(R)}</b><p>${L(`บ้านของ${whoNm(b)} · ใส่ของให้ครบ แล้วจะเริ่มสร้าง · ใช้เวลา ${durTxt0(id,0)}`,`${whoNm(b)}’s home · add all the materials to start building · takes ${durTxt0(id,1)}`)}</p><div class="mats">${rows}</div></div>`,
    [[L('ยังก่อน','Not yet'),'w',null],[S.pin===id?L('เลิกปักหมุด','Unpin'):L('ปักหมุด','Pin'),'w',()=>{pinSet(S.pin===id?null:id)}],[L('ใส่ของ','Add'),can?'y':'w',()=>{if(can)nhAdd(id)}]])}
function nhAdd(id){const r=nhR(id);if(!r||r.fin||r.end)return;let n=0;
  for(const m in r.need){const want=r.need[m]-(r.got[m]||0),put=Math.min(want,invG(m));if(put>0){useG(m,put);r.got[m]=(r.got[m]||0)+put;n+=put}}
  if(!n)return;sfx('chop');for(let i=0;i<8;i++)part('puff',r.x*TS+8+(Math.random()-.5)*20,r.y*TS+8,{vy:-10,vx:(Math.random()-.5)*20,life:.6,c:'#c99a64'});
  let a=0,bb=0;for(const m in r.need){a+=Math.min(r.need[m],r.got[m]||0);bb+=r.need[m]}
  if(a>=bb){r.dur=BUILDT[id]||2*864e5;r.end=NOW()+r.dur;delete r.need;delete r.got;if(S.pin===id)S.pin=null;sfx('found');
    setTimeout(()=>toast(L(`ของครบแล้ว! เริ่มสร้าง${MAT[id].th} · เสร็จในอีก ${fmtG(r.dur)}`,`All set! Building the ${MAT[id].en.toLowerCase()} · ready in ${fmtG(r.dur)}`),3400),60)}
  else toast(L(`ใส่ของแล้ว ${a}/${bb} · ยังขาดอีก ${bb-a} ชิ้น`,`Added · ${a}/${bb} · ${bb-a} more to go`),2800);
  save();hud()}
{const g0=gatherTap;gatherTap=function(tx,ty){if(SCN!=='home'&&SCN!=='sea'&&S.nh)for(const [x,y] of [[tx,ty],[tx,ty+1],[tx,ty+2]]){if(!inb(x,y))continue;const o=obj(x,y),an=BLD_O[o]?[x,y]:o===O_FOOT?anchorOf(x,y):null;const f=an&&nhAt(an[0],an[1]);
    if(f){sfx('tap');nhDlg(f.id);return true}}
  return g0(tx,ty)}}
// ---- เริ่มสร้างจากสมุดสร้าง: ต้องอยู่บนเกาะของเจ้าของบ้าน ----
{const ss=startSite;startSite=function(id){const b=NHB[id];if(!b)return ss(id);
  if(!chainOK(id))return;const r=nhR(id),R=MAT[id],isl=sceneName(b.isl);
  if(r&&r.fin){toast(L(`${R.th}สร้างเสร็จแล้วที่${isl}`,`The ${R.en.toLowerCase()} is already built at ${isl}`),2600);return}
  if(r){if(SCN===b.isl&&r.x!=null){closeSheet();setTimeout(()=>nhDlg(id),150)}else toast(L(`ไซต์${R.th}อยู่ที่${isl} ข้าง ๆ ${whoNm(b)}`,`The ${R.en.toLowerCase()} site is at ${isl}, next to ${whoNm(b)}`),3000);return}
  try{const g2=gbState(MAT[id]);if(g2&&g2.lock)return}catch(e){}
  if(SCN!==b.isl){toast(L(`ไปเริ่มสร้างที่${isl} ข้าง ๆ ${whoNm(b)} · บ้านของเขาอยู่ที่นั่น`,`Go to ${isl} and start it next to ${whoNm(b)} · their home belongs there`),3400);return}
  const p=nhSpot(id);if(!p){toast(L('ไม่มีที่ว่างพอแถวนี้','There’s no room nearby'),2400);return}
  S.nh[id]={x:p[0],y:p[1],need:Object.assign({},R.need),got:{}};S.found=S.found||{};S.found[id]=1;save();nhStamp();closeSheet();sfx('found');
  for(let i=0;i<10;i++)part('puff',p[0]*TS+16+(Math.random()-.5)*24,p[1]*TS+8,{vy:-12,vx:(Math.random()-.5)*20,life:.7,c:'#c99a64'});
  setTimeout(()=>toast(L(`ไซต์${R.th}ขึ้นข้าง ๆ ${whoNm(b)}แล้ว · แตะไซต์เพื่อใส่ของ`,`The ${R.en.toLowerCase()} site is up next to ${whoNm(b)} · tap it to add materials`),3400),120)}}
{const sb=siteBtn;siteBtn=function(r){if(NHB[r.id]&&nhR(r.id))return '';return sb(r)}}
{const pf=pfTxt;pfTxt=function(r,pl){const b=NHB[r.id];if(!b)return pf(r,pl);const q=nhR(r.id),isl=sceneName(b.isl);
  if(q&&q.fin)return L(`สร้างแล้ว · ${isl}`,`Built · ${isl}`);
  if(q)return q.end?L(`กำลังสร้างที่${isl} · อีก ${fmtG(q.end-NOW())}`,`Building at ${isl} · ${fmtG(q.end-NOW())} left`):L(`ไซต์อยู่ที่${isl} · รอใส่ของ`,`Site at ${isl} · needs materials`);
  return L(`สร้างที่${isl} ข้าง ๆ ${whoNm(b)}`,`Build it at ${isl}, next to ${whoNm(b)}`)}}
// ไม่ให้วางบ้าน NPC บนเกาะบ้านด้วยแปรง
{const pa=placeAt;placeAt=function(id,x,y,st){if(NHB[id]&&SCN==='home')return false;return pa(id,x,y,st)}}
for(let i=TOOLS.length-1;i>=0;i--)if(NHB[TOOLS[i].id])TOOLS.splice(i,1);
// เต็นท์คนแคระ: นับไซต์บนบึงบัวด้วย
{const gs=gbState;gbState=function(r){if(r&&r.id==='dtent'){const q=S&&S.nh&&S.nh.dtent;if(q&&!q.fin)return {lock:L(`ไซต์อยู่ที่${sceneName('marsh')}`,`The site is at ${sceneName('marsh')}`)}}return gs(r)}}
// ---- สร้างเสร็จ ----
setInterval(()=>{try{if(!S||!S.nh)return;for(const id in S.nh){const r=S.nh[id];if(r.fin||!r.end||r.end>NOW())continue;
    r.fin=1;delete r.end;delete r.dur;S.done=S.done||{};S.done[id]=(S.done[id]||0)+1;save();const b=NHB[id];
    if(SCN===b.isl){sfx('found');for(let i=0;i<14;i++)part('spark',r.x*TS+16+(Math.random()-.5)*30,r.y*TS-Math.random()*24,{vy:-20-Math.random()*20,vx:(Math.random()-.5)*24,life:.8})}
    toast(L(`${MAT[id].th}ที่${sceneName(b.isl)}สร้างเสร็จแล้ว!`,`The ${MAT[id].en.toLowerCase()} at ${sceneName(b.isl)} is built!`),3600);
    if(id==='dtent')try{dwMoveIn()}catch(e){}}
  if(SCN!=='home'&&SCN!=='sea')nhStamp()}catch(e){}},1000);
// ---- ข้อความแนะนำ / ที่อยู่ ----
for(const id in NHB){const b=NHB[id],w=b.who,nmT=()=>w==='d1'?L('บรอม','Brom'):hrNm(w);
  GUIDE[id]=NEED_SEA[id]?['เริ่มสร้างตอนอยู่บนเกาะของเขา · ไซต์ขึ้นริมทะเลข้าง ๆ เขาเอง · แตะไซต์เพื่อใส่ของ','Start it on their island · the site appears by the sea beside them · tap it to add materials']
    :NEED_WATER[id]?['เริ่มสร้างตอนอยู่ที่บึงบัว · ไซต์ขึ้นริมน้ำข้าง ๆ ฮอปเปอร์ · แตะไซต์เพื่อใส่ของ','Start it at Lotus Marsh · the site appears by the water beside Hopper · tap it to add materials']
    :['เริ่มสร้างตอนอยู่บนเกาะของเจ้าของบ้าน · ไซต์ขึ้นข้าง ๆ เขาเอง · แตะไซต์เพื่อใส่ของ','Start it on their island · the site appears beside them · tap it to add materials'];
  if(w==='d1')continue;
  const R=MAT[id];NPCH[w].where=()=>{const s=hrS(w),isl=sceneName(b.isl);if(!s.home||(w==='gl'&&typeof __g89!=='undefined'&&__g89.glAway&&__g89.glAway()))return isl;
    return L(`${R.th}${w==='lm'?' (กลางคืน)':''} · ${isl}`,`the ${R.en.toLowerCase()}${w==='lm'?' (at night)':''} · ${isl}`)}}
if(NPCH.d1)NPCH.d1.where=()=>dwS('d1').home?L(`เต็นท์คนแคระ · ${sceneName('marsh')}`,`the dwarf tent · ${sceneName('marsh')}`):sceneName('marsh');
// ---- เซฟเก่า: บ้าน NPC ที่สร้างไว้บนเกาะบ้าน → ย้ายไปตั้งบนเกาะของเจ้าของ ----
function nhMig(){if(!S||!S.look)return;S.nh=S.nh||{};
  if(!S.nhMigA){for(const id in NHB){let sk=null;for(const k in S.sites||{})if(S.sites[k].id===id){if(!sk&&!S.sites[k].raze)sk=k;else delete S.sites[k]}
      const site=sk&&S.sites[sk];
      if(!S.nh[id]){if(S.done&&S.done[id]>0)S.nh[id]={fin:1};
        else if(site)S.nh[id]=site.need?{need:Object.assign({},site.need),got:Object.assign({},site.got||{})}:{end:site.wait?NOW()+(site.dur||BUILDT[id]):site.end,dur:site.dur||BUILDT[id]};
        else if((S.made&&S.made[id]>0)||(S.pend&&S.pend[id]>0))S.nh[id]={need:Object.assign({},MAT[id].need),got:{}}}
      if(sk)delete S.sites[sk];if(S.made)S.made[id]=0;if(S.pend)S.pend[id]=0;if(S.bpause)delete S.bpause[id];if(S.pin===id&&S.nh[id]&&S.nh[id].fin)S.pin=null}
    S.nhMigA=1;save()}
  for(const id in NHB)if(!S.nh[id]&&S.done&&S.done[id]>0){S.nh[id]={fin:1};save()}
  if(!S.nhMigB&&SCN==='home'){let n=0;for(const id in NHB){const o=MAT[id].o;for(let i=0;i<MW*MH;i++)if(OBJ[i]===o){const x=i%MW,y=(i/MW)|0;
        for(const [a,q] of footTiles(MAT[id],x,y))if(inb(a,q)&&(OBJ[a+q*MW]===O_FOOT||OBJ[a+q*MW]===o)){OBJ[a+q*MW]=0;markDirty(a,q)}n++}}
    if(n)try{saveMap()}catch(e){}S.nhMigB=1;save();
    if(n)setTimeout(()=>toast(L('บ้านของเพื่อน ๆ ย้ายไปตั้งบนเกาะของแต่ละคนแล้ว · แวะไปหาได้ตามเกาะต่าง ๆ','Your friends’ homes now stand on their own islands · visit them across the isles'),4200),1500)}}
setInterval(()=>{try{nhMig()}catch(e){}},1200);
// เกาะข้าง ๆ ที่มองเห็นข้ามรอยต่อ (เกาะเชื่อมกันแล้ว): ประทับบ้านลงแผนที่ที่โหลดไว้ด้วย
setInterval(()=>{try{if(!S||!S.nh||typeof __g91==='undefined')return;for(const id in SCX){if(id===SCN||id==='home'||id==='sea')continue;if(Object.values(NHB).some(b=>b.isl===id))__g91.withScene(id,()=>nhStamp(true))}}catch(e){}},2000);
window.__g102={NHB,nhSpot,nhStamp,nhDlg,nhAdd,nhMig,nhAt,start:id=>startSite(id),get M(){return {MAP,OBJ,MW,MH}}};
}
/* ===== a103 · กดเมนูแล้วจอไม่ขยับ: ระยะเผื่อขอบล่างของกล้องคิดจากปุ่มเมนู (มีตลอด) ไม่ใช่แถบปุ่มที่เปิด/ปิด ===== */
camPad=function(){try{const r=$('stage').getBoundingClientRect(),mb=$('menub').getBoundingClientRect(),hd=$('hud').getBoundingClientRect();
  const b=mb.height?Math.max(0,r.bottom-mb.top)+8:0,t=hd.height?Math.max(0,hd.bottom-r.top)+4:0;return [Math.round(Math.min(VH*.35,t/SCALE)),Math.round(Math.min(VH*.35,b/SCALE))]}catch(e){return [0,0]}};
/* ===== a104 · ไซต์บนเกาะที่กำลังสร้าง ดูออกว่ายังไม่เสร็จ (ป้ายค้อน + เวลาที่เหลือ) · เควสเต็นท์คนแคระบอกสถานะไซต์ ===== */
{const d0=drawObj11;drawObj11=function(x,y,o,list,Lt){const r0=d0(x,y,o,list,Lt);const f=BLD_O[o]&&__g102.nhAt(x,y);
  if(f&&f.r.end){const id=f.id,fw=MAT[id].foot[0]*TS,cx=x*TS+fw/2,Y=y*TS+14,left=f.r.end-NOW(),p=Math.min(1,Math.max(0,1-left/f.r.dur));
    list.push([Y+.5,()=>{const bob=Math.round(Math.sin(T*2.4+x)*1.5),by=Y-Math.round(OS[id].height*.9)-24+bob;
      g.fillStyle='#4a3428';g.fillRect(cx-9,by-1,18,15);g.fillStyle='#fff8ef';g.fillRect(cx-8,by,16,13);ds(SP.hammer,cx,by+12);g.fillStyle='#4a3428';g.fillRect(cx-2,by+14,4,2);g.fillRect(cx-1,by+16,2,1);
      const tx=fmtG(left);g.font='bold 7px sans-serif';const w=Math.ceil(g.measureText(tx).width)+6;g.fillStyle='#4a3428';g.fillRect(Math.round(cx-w/2)-1,by-12,w+2,10);g.fillStyle='#7cc46c';g.fillRect(Math.round(cx-w/2),by-11,Math.round(w*p),8);g.fillStyle='#fff8ef';g.fillRect(Math.round(cx-w/2)+Math.round(w*p),by-11,w-Math.round(w*p),8);
      g.fillStyle='#4a3428';g.textAlign='center';g.textBaseline='middle';g.fillText(tx,cx,by-7);g.textAlign='left';g.textBaseline='alphabetic'}])}
  return r0}}
try{for(const c of __g73.QCH)for(const q of c.q)if(q.id==='dtent'){const s0=q.s;q.s=()=>{const r=S&&S.nh&&S.nh.dtent;
    if(r&&r.end)return [`กำลังสร้างอยู่ข้างบรอม · เสร็จในอีก ${fmtG(r.end-NOW())}`,`Being built next to Brom · ready in ${fmtG(r.end-NOW())}`];
    if(r&&r.need){let a=0,b=0;for(const m in r.need){a+=Math.min(r.need[m],(r.got||{})[m]||0);b+=r.need[m]}return [`ไซต์อยู่ข้างบรอม · แตะไซต์ใส่ของ (${a}/${b})`,`The site is next to Brom · tap it to add materials (${a}/${b})`]}
    const v=typeof s0==='function'?s0():s0;return [v[0]+' · ที่บึงบัว ข้างบรอม',v[1]+' · at Lotus Marsh, next to Brom']}}}catch(e){}
/* ===== a105 · หน้าต่าง "มีอะไรใหม่" แสดงเฉพาะของใหม่ตั้งแต่ครั้งก่อน · บันทึกอัปเดตทั้งหมดอยู่ในตั้งค่า แท็บ "อัปเดต" ===== */
newsIcon=function(k){try{if(MSP[k])return bigURL(MSP[k],MSP[k].width>30?1:2);if(SP[k])return icon(k,3)}catch(e){}return icon('star',3)};
const newsRow=([ic,t])=>`<div style="display:flex;gap:8px;align-items:center;margin:6px 0"><img src="${newsIcon(ic)}" alt="" style="width:28px;height:28px;object-fit:contain;image-rendering:pixelated;flex:none"><span style="font-size:14px;line-height:1.3">${L(t[0],t[1])}</span></div>`;
function newsFresh(){const top=S.newsTop;let n=top?NEWS.findIndex(e=>e[1][0]===top):-1;
  if(n<0){const m63=NEWS.findIndex(e=>e[1][0]==='กดปุ่มเมนูแล้วจอไม่ขยับอีกแล้ว');n=m63>0&&m63<=4?m63:1}
  return NEWS.slice(0,Math.max(1,n))}
newsDlg=function(){const F=newsFresh();S.newsTop=NEWS[0][1][0];try{save()}catch(e){}
  dialog(`<div class="found"><small>${L('อัปเดตใหม่','What\'s new')} · v${VER}</small><b>${L('มีอะไรใหม่','What\'s new')}</b></div><div style="text-align:left;margin:6px 0">${F.map(newsRow).join('')}</div><p style="font-size:12px;opacity:.7;margin:4px 0 0">${L('อัปเดตก่อน ๆ ดูได้ที่ ตั้งค่า → อัปเดต','Earlier updates: Settings → Updates')}</p>`,[[L('เยี่ยม!','Nice!'),'y']])};
function newsLogHTML(){return `<div class="hhd" style="margin:0 0 6px"><b>${L('บันทึกอัปเดต','Update log')}</b> <small>v${VER}</small></div><div style="text-align:left">${NEWS.map(newsRow).join('')}</div>`}
// ผู้เล่นใหม่ / เห็นแล้วโดยไม่มีหน้าต่าง: จำว่าอ่านถึงไหน
setTimeout(()=>{try{if(S&&S.look&&S.verSeen===VER&&!S.newsTop){S.newsTop=NEWS[0][1][0];save()}}catch(e){}},6000);
try{__g48.newsDlg=newsDlg}catch(e){}
/* a106 ปฏิทิน (เดือนละ 28 วัน · เดือนละฤดู) · วันเกิดเพื่อน · หน้าเพื่อน (m67) */
{
const CAL_BD={my:[0,3],hz:[0,7],hp:[0,11],lm:[0,18],ew:[0,24],pc:[0,26],bl:[1,4],hm:[1,9],gl:[1,13],gc:[1,19],tb:[1,23],sf:[1,27],mr:[2,5],ht:[2,10],gr:[2,16],sg:[2,21],tk:[2,25],d1:[3,2],gn:[3,8],fr:[3,12],pl:[3,20],ms:[3,26]};
const SEAS=[['sp','ใบไม้ผลิ','Spring'],['su','หน้าร้อน','Summer'],['au','ใบไม้ร่วง','Autumn'],['wi','หน้าหนาว','Winter']];
const CP=Object.assign({},PAL,{k:'#4a3428',w:'#fff8ef',c:'#79cff2',C:'#3d86c6',g:'#6cc36b',G:'#3f8f4a'});
const SSP={sp:spr(["...kk....","..kppk...",".kpwPpkk.","kppkkppPk",".kkyyk.k.","kppkkpPk.",".kpPpk...","..kk.gk..","....kGk.."],CP),
 su:spr(["....y....",".y.kkk.y.","..kyyyk..",".kyyyykk.","ykyywyykY",".kyyyyYk.","..kyyYk..",".Y.kkk.Y.","....Y...."],CP),
 au:spr([".....kk..","...kkook.","..koooOk.",".kooOoOk.","kooOoOk..","koOoOk...","kOOOk....","kkkk.....","k........"],CP),
 wi:spr(["....k....","..k.c.k..","...kck...","kccc.ccck","...kck...","..k.c.k..","....k....","....c...."],CP)};
const CAKE=spr(["....y....","...kYk...","...krk...",".kkkkkkk.","kpwpwpwpk","kppppppPk","kmmmmmmnk","kmmmmmmnk",".kkkkkkk."],CP);
const CHK=spr(["kkkkkkkkkk","kwwwwwwwgk","kwwwwwwggk","kwwwwwggwk","kgwwwggwwk","kggwggwwwk","kwgggwwwwk","kwwgwwwwwk","kwwwwwwwwk","kkkkkkkkkk"],Object.assign({},CP,{g:'#3f8f4a',w:'#cdeec0'}));
const BOX=spr(["kkkkkkkkkk","kwwwwwwwwk","kwwwwwwwwk","kwwwwwwwwk","kwwwwwwwwk","kwwwwwwwwk","kwwwwwwwwk","kwwwwwwwwk","kwwwwwwwwk","kkkkkkkkkk"],Object.assign({},CP,{k:'#c9b48e',w:'#fffaf0'}));
const BDL={d1:['ฮ่า! ยังจำวันเกิดคนแคระแก่ ๆ อย่างข้าได้อีก ขอบใจนะ','Ha! You remembered an old dwarf’s birthday. Thank you!'],
 my:['วันเกิดฉันเหรอจ๊ะ… อายุเยอะจนลืมนับไปแล้ว ขอบใจนะหนู','My birthday, dear? I stopped counting long ago. Thank you.'],
 hp:['วันเกิดผม! เดี๋ยวคืนนี้แต่งเพลงให้เลยครับ','My birthday! I’ll write you a song tonight!'],
 tb:['วันเกิดข้า? บรอมยังลืมทุกปีเลย ขอบใจ','My birthday? Even Brom forgets every year. Thanks.'],
 hm:['ของขวัญวันเกิด! จะเก็บไว้ในกระดองอย่างดีเลย','A birthday gift! I’ll keep it safe in my shell.'],
 gl:['วันเกิดฉัน! ปกติฉันเป็นคนส่งของ วันนี้ได้รับบ้าง','My birthday! I usually deliver gifts, today I got one.'],
 mr:['ขอบใจที่จำวันเกิดได้ ของขวัญดีกว่ายาทุกขวดเลย','Thank you for remembering. Better than any medicine.'],
 hz:['วันเกิดฉัน! เดี๋ยวจะไปซ่อนไว้ในรังเลย','My birthday! I’m hiding this in my nest right away!'],
 ht:['บันทึกไว้แล้ว: วันนี้มีคนจำวันเกิดฉันได้ ฮูก','Noted: today someone remembered my birthday. Hoo.'],
 gr:['วันเกิดข้า… ขอบใจ ข้าจะจำไว้เหมือนสลักบนหิน','My birthday… thank you. I’ll remember it like a carving in stone.'],
 sf:['ของขวัญวันเกิด? อันนี้ไม่ขาย เก็บไว้เองเลย!','A birthday gift? This one’s not for sale. I’m keeping it!'],
 sg:['ในนิทานทุกเรื่อง วันเกิดมีเพื่อนจำได้คือวันที่ดีที่สุด','In every tale, a birthday a friend remembers is the best day.'],
 tk:['วันผลิตของผม! ระบบความสุขทำงานเต็มที่เลย','My build day! Happiness systems at full power!'],
 ms:['หืม… จำวันเกิดฉันได้ด้วยเหรอ ก็… ขอบใจ','Hmm… you remembered my birthday? Well… thanks.'],
 pc:['วันเกิดผม! จะบินไปบอกทุกเกาะเลยครับ','My birthday! I’ll fly and tell every island!'],
 gc:['วันเกิดตาแก่ทะเลอย่างข้า… ขอบใจนะ เจ้าตัวเล็ก','A birthday for an old sea dog… thank you, little one.'],
 bl:['วันเกิดบลู! บลูจะพ่นน้ำให้ดูสามรอบเลย!','Blue’s birthday! Blue will spout three times for you!'],
 lm:['วันเกิดฉัน! ปีกฉันเรืองแสงกว่าเดิมอีกนะ','My birthday! Look, my wings are glowing brighter!'],
 ew:['พันปีแล้ว… แต่ปีนี้มีเพื่อนจำได้ ใบไม้ข้าไหวเลย','A thousand years… yet this year a friend remembered. My leaves are trembling.'],
 gn:['วันเกิดผม! เดี๋ยวเป่าแก้วรูปดาวให้นะครับ','My birthday! I’ll blow you a little glass star!'],
 pl:['วันเกิดฉัน! คืนนี้จะดูดาวให้นานกว่าเดิม','My birthday! I’ll watch the stars a little longer tonight.'],
 fr:['…จำวันเกิดฉันได้เหรอ… ขอบคุณนะ','…You remembered my birthday… thank you.']};
const ISLO=['marsh','shore','shroom','desert','ruins','light','fly','north'];
function calNow(){const n=Math.max(0,dayNo()-1);return {y:Math.floor(n/112)+1,m:Math.floor(n/28)%4,d:n%28+1}}
function bdIs(id,c){c=c||calNow();const b=CAL_BD[id];return !!b&&b[0]===c.m&&b[1]===c.d}
function bdMet(id){try{if(id==='d1')return !!__g64.dwS('d1').met;return !!(S.hr&&S.hr[id]&&S.hr[id].met)}catch(e){return false}}
const nmN=id=>L(NPCH[id].th,NPCH[id].en),isl=id=>NPCH[id].isl||'marsh';
// ของขวัญวันเกิด: หัวใจ 2 เท่า · ประโยคพิเศษ
let BDG=null;
{const h0=hrAdd;hrAdd=function(id,n){try{const s=hrS(id),di=dayIdx();if(s.g===di&&s.gB!==di){s.gB=di;if(bdIs(id)){n*=2;BDG=id}}}catch(e){}return h0(id,n)}}
{const d0=dialog;dialog=function(html,acts){try{if(BDG&&NPCH[BDG]&&typeof html==='string'&&html.indexOf('</p>')>0&&html.indexOf(nmN(BDG))>=0){const id=BDG;BDG=null;
  html=html.replace('</p>',`</p><p class="bdl"><img src="${bigURL(CAKE,2)}" alt=""> "${L(...BDL[id])}"</p><p class="bdl2">${L('ของขวัญวันเกิด หัวใจ 2 เท่า!','Birthday gift: double hearts!')}</p>`)}}catch(e){}return d0(html,acts)}}
// หน้าต่างคุยกับเพื่อน: บอกวันเกิด
{const o0=hrOpen;hrOpen=function(id){const r=o0.apply(this,arguments);try{if(bdIs(id)){const f=$('dlg').querySelector('.found');if(f&&!f.querySelector('.bdban')){const d=document.createElement('div');d.className='bdban';
  d.innerHTML=`<img src="${bigURL(CAKE,2)}" alt=""><span>${L(`วันนี้วันเกิด${nmN(id)}! ของขวัญวันนี้ได้หัวใจ 2 เท่า`,`It’s ${nmN(id)}’s birthday! Gifts today count double`)}</span>`;f.appendChild(d)}}}catch(e){}return r}}
// เค้กลอยข้างเพื่อนที่วันนี้วันเกิด (ยังไม่ได้ให้ของ)
window.bdMk=function(id,x,y){try{if(!bdIs(id)||!bdMet(id))return;const s=hrS(id);if(s.g===dayIdx())return;ds(CAKE,x+10,y-1+Math.round(Math.sin(T*3+1)*1.5))}catch(e){}};
{const d=drawObj11;drawObj11=function(x,y,o,list,Lt){const r=d(x,y,o,list,Lt);try{if(o===O_DTENT&&SCN!=='sea'&&bdIs('d1')&&__g64.dwS('d1').home&&hrS('d1').g!==dayIdx()){const X=x*TS+26,Y=y*TS-13;list.push([y*TS+15.1,()=>ds(CAKE,X,Y+Math.round(Math.sin(T*3+1)*1.5))])}}catch(e){}return r}}
// แจ้งตอนเริ่มวัน
setInterval(()=>{try{if(!S||!S.isleLocked||!S.look||dlgOpen)return;const di=dayIdx();if(S.bdSeen===di)return;S.bdSeen=di;const ids=Object.keys(CAL_BD).filter(id=>bdIs(id)&&bdMet(id));
  if(ids.length){toast(L(`วันนี้วันเกิด${ids.map(nmN).join(' · ')}!`,`It’s ${ids.map(nmN).join(' & ')}’s birthday today!`),3600);save()}}catch(e){}},3000);
// ---- หน้าปฏิทิน ----
let CALM=null;
function calHTML(){const c=calNow(),m=c.m,se=SEAS[c.m];
  let g='';for(let d=1;d<=28;d++){const who=Object.keys(CAL_BD).find(k=>CAL_BD[k][0]===m&&CAL_BD[k][1]===d);const td=m===c.m&&d===c.d,past=m===c.m&&d<c.d;
    g+=`<div class="d${past?' past':''}${td?' today':''}"${who?` data-calw="${who}"`:''}>${d}${who?`<img class="f${bdMet(who)?'':' un'}" src="${bigURL(NPCI[who]||NPCH[who].img(),2)}" alt=""><img class="c" src="${bigURL(CAKE,2)}" alt="">`:''}</div>`}
  const left=28-c.d+1,nx=SEAS[(c.m+1)%4];
  const td=Object.keys(CAL_BD).filter(id=>bdIs(id,c)&&bdMet(id));
  let nxt=null;for(let k=1;k<=112&&!nxt;k++){const n=dayNo()-1+k,cc={m:Math.floor(n/28)%4,d:n%28+1};const id=Object.keys(CAL_BD).find(i=>bdIs(i,cc)&&bdMet(i));if(id)nxt=[id,k]}
  const wk=L(['จ','อ','พ','พฤ','ศ','ส','อา'],['Mo','Tu','We','Th','Fr','Sa','Su']);
  return `<div class="cal-h"><img src="${bigURL(SSP[se[0]],4)}" alt=""><div><b>${L(`${se[1]} · วันที่ ${c.d}`,`${se[2]} · Day ${c.d}`)}</b><small>${L(`ปีที่ ${c.y} · อีก ${left} วันถึง${nx[1]}`,`Year ${c.y} · ${left} day${left>1?'s':''} until ${nx[2]}`)}</small></div></div>
  <div class="cal-wk">${wk.map(x=>`<span>${x}</span>`).join('')}</div><div class="cal-g">${g}</div>
  <div class="cal-sec"><img src="${bigURL(CAKE,2)}" alt="">${L('วันเกิด','Birthdays')}</div>`+
  (td.length?td.map(id=>`<div class="bd"><img src="${bigURL(NPCI[id]||NPCH[id].img(),3)}" alt=""><div><b>${L(`วันนี้วันเกิด${nmN(id)}!`,`It’s ${nmN(id)}’s birthday!`)}</b><br>${hrS(id).g===dayIdx()?L('ให้ของขวัญแล้ว','Gift given'):L('ให้ของขวัญวันนี้ได้หัวใจ 2 เท่า','Gifts today count double')}</div></div>`).join(''):'')+
  (nxt?`<div class="cal-nx">${L(`วันเกิดถัดไป: ${nmN(nxt[0])} · อีก ${nxt[1]} วัน`,`Next birthday: ${nmN(nxt[0])} · in ${nxt[1]} day${nxt[1]>1?'s':''}`)}</div>`:`<div class="cal-nx">${L('รู้จักเพื่อนแล้วจะเห็นวันเกิดของเขา','Meet friends to see their birthdays')}</div>`)}
// ---- หน้าเพื่อน ----
function frHTML(){const di=dayIdx(),ids=Object.keys(NPCH),met=ids.filter(bdMet),tk=met.filter(id=>hrS(id).t===di).length,gf=met.filter(id=>hrS(id).g===di).length;
  const HF=bigURL(HRS.full,2),HP=bigURL(HRS.part,2),HN=bigURL(HRS.none,2),CK=bigURL(CHK,2),BX=bigURL(BOX,2);
  const row=id=>{const s=hrS(id),m=bdMet(id),bd=m&&bdIs(id);
    const hr=Array.from({length:10},(_,i)=>`<img src="${i<s.h?HF:(i===s.h&&s.p>0)?HP:HN}" alt="">`).join('');
    return `<div class="frw${m?'':' un'}" data-frw="${id}"><img class="fc" src="${bigURL(NPCI[id]||NPCH[id].img(),3)}" alt=""><div class="nm"><b>${m?nmN(id):'???'}</b>${m?`<small>${s.h}/10</small>`:`<small>${L('ยังไม่รู้จัก','Not met yet')}</small>`}${bd?`<img class="ck" src="${bigURL(CAKE,2)}" alt="">`:''}<div class="hr">${m?hr:''}</div></div>`+
      (m?`<img class="bx" src="${s.t===di?CK:BX}" alt=""><img class="bx" src="${s.g===di?CK:BX}" alt="">`:'<span></span><span></span>')+`</div>`};
  return `<div class="frh"><span>${L(`รู้จักแล้ว ${met.length}/${ids.length}`,`Met ${met.length}/${ids.length}`)}</span><b>${L('คุย','Chat')}<small>${tk}/${met.length}</small></b><b>${L('ของขวัญ','Gift')}<small>${gf}/${met.length}</small></b></div>`+
    ISLO.map(k=>{const l=ids.filter(id=>isl(id)===k);if(!l.length)return '';return `<div class="fr-isl">${sceneName(k)}</div>`+l.map(row).join('')}).join('')}
{const st=document.createElement('style');st.textContent=`
.cal-h{display:flex;align-items:center;gap:8px;margin:2px 0 8px}.cal-h img{width:36px;height:36px;image-rendering:pixelated}.cal-h b{font-size:17px}.cal-h small{display:block;opacity:.7;font-size:12px}
.cal-tabs{display:flex;gap:4px;margin-bottom:8px}.cal-tabs button{flex:1;font:inherit;color:var(--ink);background:none;padding:4px 0;border:2px solid #c9b48e;border-radius:10px;font-size:12px;display:flex;align-items:center;justify-content:center;gap:3px;white-space:nowrap}.cal-tabs button.on{background:#fff0c9;border-color:var(--ink);font-weight:800}.cal-tabs img{width:16px;height:16px;image-rendering:pixelated}
.cal-wk{display:grid;grid-template-columns:repeat(7,1fr);gap:3px;font-size:11px;text-align:center;opacity:.6;margin-bottom:2px}
.cal-g{display:grid;grid-template-columns:repeat(7,1fr);gap:3px}.cal-g .d{position:relative;aspect-ratio:1/1.05;background:#fffaf0;border:2px solid #e3d3b5;border-radius:8px;font-size:11px;padding:1px 3px;color:#7a6650;overflow:hidden}
.cal-g .d.past{opacity:.5}.cal-g .d.today{border-color:#e0a92e;background:#fff2c4;box-shadow:0 0 0 2px #ffd75e inset;color:var(--ink);font-weight:800}
.cal-g .d img{position:absolute;image-rendering:pixelated}.cal-g .d img.f{height:68%;width:auto;right:1px;bottom:1px}.cal-g .d img.f.un{filter:brightness(0) opacity(.3)}.cal-g .d img.c{width:16px;height:16px;left:1px;bottom:1px}
.cal-sec{margin:12px 0 6px;font-weight:800;font-size:14px;display:flex;align-items:center;gap:6px}.cal-sec img{width:20px;height:20px;image-rendering:pixelated}
.bd{display:flex;align-items:center;gap:8px;background:#ffe7ee;border:2px solid #e06c96;border-radius:12px;padding:6px 8px;font-size:13px;margin-bottom:6px}.bd img{width:40px;height:40px;object-fit:contain;image-rendering:pixelated}
.cal-nx{font-size:13px;opacity:.8;padding:4px 2px}
.frh{position:sticky;top:0;z-index:1;background:var(--bg);display:grid;grid-template-columns:1fr 54px 54px;align-items:end;gap:4px;padding:2px 0 6px;border-bottom:2px solid #e3d3b5}.frh span{font-size:12px;opacity:.75}.frh b{font-size:12px;text-align:center;line-height:1.15;white-space:nowrap}.frh b small{display:block;font-weight:400;opacity:.7;font-size:11px}
.fr-isl{margin:10px 0 0;font-size:12px;font-weight:800;opacity:.65}
.frw{display:grid;grid-template-columns:40px 1fr 54px 54px;gap:4px;align-items:center;padding:5px 0;border-bottom:1px dashed #e3d3b5}.frw .fc{width:38px;height:38px;object-fit:contain;image-rendering:pixelated}
.frw .nm{min-width:0}.frw .nm b{font-size:14px}.frw .nm small{opacity:.6;font-size:11px;margin-left:5px}.frw .nm .ck{width:14px;height:14px;image-rendering:pixelated;margin-left:4px;vertical-align:-1px}
.frw .hr{display:flex;gap:1px;margin-top:2px}.frw .hr img{width:13px;height:12px;image-rendering:pixelated}
.frw .bx{width:22px;height:22px;image-rendering:pixelated;justify-self:center}.frw.un .fc{filter:brightness(0) opacity(.3)}.frw.un .nm{opacity:.55}
#dlg .bdban{display:flex;align-items:center;gap:6px;background:#ffe7ee;border:2px solid #e06c96;border-radius:10px;padding:5px 8px;margin-top:8px;font-size:13px;text-align:left}#dlg .bdban img,#dlg .bdl img{width:18px;height:18px;image-rendering:pixelated;vertical-align:-3px}
#dlg p.bdl{margin:4px 0 2px}#dlg p.bdl2{margin:0 0 10px;font-size:13px;color:#b33845;font-weight:800}`;document.head.appendChild(st)}
{const rs=refreshSheet;refreshSheet=function(){if(sheetKind==='cal'||sheetKind==='friends'){$('backb').textContent=t('back');
  if(sheetKind==='cal'){$('shtitle').textContent=L('ปฏิทิน','Calendar');$('shicon').src=bigURL(SSP[SEAS[calNow().m][0]],3);$('shbody').innerHTML=calHTML()}
  else{$('shtitle').textContent=L('เพื่อน','Friends');$('shicon').src=bigURL(HRS.full,3);$('shbody').innerHTML=frHTML()}return}
  return rs.apply(this,arguments)}}
$('shbody').addEventListener('click',e=>{const m=e.target.closest('[data-calm]');if(m&&sheetKind==='cal'){CALM=+m.dataset.calm;sfx('tap');refreshSheet();return}
  const w=e.target.closest('[data-calw],[data-frw]');if(w){const id=w.dataset.calw||w.dataset.frw;if(!NPCH[id])return;const c=CAL_BD[id];
    toast(bdMet(id)?L(`${nmN(id)} · ${sceneName(isl(id))} · วันเกิด ${SEAS[c[0]][1]} ${c[1]}`,`${nmN(id)} · ${sceneName(isl(id))} · Birthday: ${SEAS[c[0]][2]} ${c[1]}`):L('ยังไม่รู้จักกัน','Not met yet'),2600)}});
// ปุ่มในเมนู
{const bb=$('bbar');const mk=(id,ic,lab,k)=>{const b=document.createElement('button');b.id=id;b.setAttribute('aria-label',k);b.innerHTML=`<img alt=""><span></span><i class="dot"></i>`;b.onclick=()=>{audioInit();CALM=null;openSheet(k)};bb.appendChild(b);return b};
  const bf=mk('friendb',null,null,'friends'),bc=mk('calb',null,null,'cal');
  const upd=()=>{try{bf.querySelector('img').src=bigURL(HRS.full,3);bf.querySelector('span').textContent=L('เพื่อน','Friends');
    bc.querySelector('img').src=bigURL(SSP[SEAS[calNow().m][0]],3);bc.querySelector('span').textContent=L('ปฏิทิน','Calendar');
    const di=dayIdx(),bd=Object.keys(CAL_BD).some(id=>bdIs(id)&&bdMet(id)&&hrS(id).g!==di);bf.querySelector('.dot').classList.toggle('on',bd)}catch(e){}};
  upd();setInterval(upd,2000)}
window.__g106={open:id=>hrOpen(id),CAL_BD,calNow,bdIs,calHTML,frHTML,SEAS};
}
/* a107 ภาพละเอียดขึ้น · hook ทดสอบ */
window.__OS=OS;
// เรือนยอดไม้ทั้งต้น: แสงรวมบนซ้าย มืดล่างขวา · ช่องเงาระหว่างใบ · ประกายใบ
function shadeCanopy(c,seed,skipBot){try{const w=c.width,h=c.height,b=c.getContext('2d'),im=b.getImageData(0,0,w,h),d=im.data,A=(x,y)=>x>=0&&y>=0&&x<w&&y<h&&d[(x+y*w)*4+3]>0;
  let x0=w,x1=0,y0=h,y1=0;for(let y=0;y<h-(skipBot||0);y++)for(let x=0;x<w;x++)if(A(x,y)){x0=Math.min(x0,x);x1=Math.max(x1,x);y0=Math.min(y0,y);y1=Math.max(y1,y)}
  const cx=(x0+x1)/2,cy=(y0+y1)/2,cw=Math.max(1,x1-x0),ch=Math.max(1,y1-y0);
  for(let y=0;y<h-(skipBot||0);y++)for(let x=0;x<w;x++){if(!A(x,y))continue;if(!A(x-1,y)||!A(x+1,y)||!A(x,y-1)||!A(x,y+1))continue;const o=(x+y*w)*4;
    let f=1+(-(x-cx)/cw*.6-(y-cy)/ch*.95)*.36;const n=vn(x+seed*31,y,2.4,seed);const ty=(y-y0)/ch,tx=(x-x0)/cw;
    if(n<.2&&ty>.25)f*=.8;else if(n>.8&&ty<.55&&tx<.6&&dth(x,y)>.4)f*=1.14;
    const lum=(d[o]*.3+d[o+1]*.59+d[o+2]*.11);if(lum<60)continue;
    d[o]=Math.min(255,d[o]*f);d[o+1]=Math.min(255,d[o+1]*f);d[o+2]=Math.min(255,d[o+2]*f*(f<1?1.04:1))}
  b.putImageData(im,0,0)}catch(e){}return c}
{const b9=buildObjs9;buildObjs9=function(){b9();try{OS.trees.forEach((c,i)=>shadeCanopy(c,i+3));OS.pines.forEach((c,i)=>shadeCanopy(c,i+7,12))}catch(e){}}}
window.__g107={shadeCanopy};
// ===== เวทมนตร์: ของประดับเรืองแสงบนหญ้า + ละอองแสง + ประกายดาว =====
{
const MP=Object.assign({},PAL,{c:'#7fe6ee',C:'#3fb8c8',i:'#e6ffff',v:'#b48ae6',V:'#7350b0',x:'#e6d4ff',a:'#9fd8ff',t:'#7ff0e6',s:'#8a8378',S:'#5e5850',z:'#b9b2a6',Z:'#a39c90',e:'#e8e0d0'});
const MDEC={
 mush:{s:spr(["..ccc......",".cCiCc..cc.","..kek..cCic","..kek...kek","..........."],MP),col:'#7fe6ee',r:7},
 moon:{s:spr(["..a..",".aia.","a.i.a",".aga.","..G.."],Object.assign({},MP,{i:'#ffffff',g:'#ffe48a'})),col:'#c9f0ff',r:6},
 crys:{s:spr(["...x...","..xVv..","..vVv.x",".xvVvvV","xvvVvVv",".vVvVv."],MP),col:'#c9a2ff',r:9},
 rune:{s:spr(["..ZZZ..",".ZzzzZ.","ZzztzzS","ZzttzzS","ZzztzzS","ZzzzzzS","ZztztzS","ZzzzzzS","SSSSSSS"],MP),col:'#7ff0e6',r:8}};
const RATE={shroom:{mush:.09,moon:.006,crys:.002,rune:.003},fly:{mush:.015,moon:.08,crys:.003,rune:.003},north:{mush:.002,moon:.01,crys:.02,rune:.004},ruins:{mush:.008,moon:.01,crys:.006,rune:.02},
 desert:{mush:0,moon:.004,crys:.008,rune:.006},def:{mush:.012,moon:.014,crys:.003,rune:.003}};
function mdecAt(i){const t=MAP[i];if(t!==GRASS)return null;const R=RATE[GEN]||RATE.def,r=(hh(i*977+4441)%10000)/10000;let acc=0;for(const k in R){acc+=R[k];if(r<acc)return k}return null}
const td0=tileDecor;tileDecor=function(b,x,y){td0.apply(this,arguments);try{const i=x+y*MW,k=mdecAt(i);if(!k||OBJ[i])return;const D=MDEC[k],ox=hh(i*13)%5,oy=hh(i*29)%4;b.drawImage(D.s,x*TS+3+ox,y*TS+14-D.s.height-oy+2)}catch(e){}};
// แสงเรือง: สไปรต์วงแสงแบบจุดสลับ (ไม่เบลอ)
const GC={};function glowSpr(r,col){const k=r+col;if(GC[k])return GC[k];const n=r*2+1,c=mk(n,n),b=c.getContext('2d'),rgb=hex(col);
  for(let y=0;y<n;y++)for(let x=0;x<n;x++){const d=Math.hypot(x-r,y-r)/r;let a=d<.3?.55:d<.62?.3:d<1?.13:0;if(d>.25&&d<.35&&dth(x,y)>.5)a=.3;if(d>.57&&d<.67&&dth(x,y)>.5)a=.13;if(d>.92&&dth(x,y)>.5)a=0;if(!a)continue;b.fillStyle=`rgba(${rgb[0]},${rgb[1]},${rgb[2]},${a})`;b.fillRect(x,y,1,1)}
  return GC[k]=c}
let ML={k:'',t:0,L:[]};
function mList(){const key=SCN+':'+MW+':'+GEN;if(ML.k===key&&T-ML.t<2)return ML.L;const L=[];for(let i=0;i<MW*MH;i++){const k=mdecAt(i);if(k&&!OBJ[i])L.push([i%MW,(i/MW)|0,k])}ML={k:key,t:T,L};return L}
window.__mg=function(Lt,cxp,cyp){if(SCN==='sea'||SCN==='mine')return;const night=Lt.dark>.3,nd=Math.min(1,Lt.dark*1.4);
  // แสงของประดับ
  const L=mList();g.save();g.globalCompositeOperation='lighter';
  for(const [x,y,k] of L){const X=x*TS+8,Y=y*TS+9;if(X<cxp-20||X>cxp+VW+20||Y<cyp-20||Y>cyp+VH+20)continue;const D=MDEC[k],p=.8+.2*Math.sin(T*2+x*1.3+y);
    g.globalAlpha=(.18+.82*nd)*p;const s=glowSpr(Math.round(D.r*(night?1.25:.9)),D.col);g.drawImage(s,Math.round(X-s.width/2),Math.round(Y-s.height/2))}
  g.restore();
  // ชีวิตในน้ำ: ประกาย · วงน้ำ · เงาปลา (บ่อ)
  {const tx0=Math.max(0,(cxp>>4)-1),tx1=Math.min(MW-1,((cxp+VW)>>4)+1),ty0=Math.max(0,(cyp>>4)-1),ty1=Math.min(MH-1,((cyp+VH)>>4)+1);
   for(let y=ty0;y<=ty1;y++)for(let x=tx0;x<=tx1;x++){const i=x+y*MW,m=MAP[i];if(m!==WATER&&m!==SEA)continue;if(OBJ[i])continue;const h=hh(i*911+7),X=x*TS,Y=y*TS;
     const per=6+(h%7)*.6,q=((T+(h%100)/13)%per)/per;
     if(h%4===1&&q<.16&&(m===WATER||DEPTH[i]>1)){const sx=X+(h%13)+1,sy=Y+((h>>4)%12)+2;g.fillStyle=`rgba(235,250,255,${(.45*Math.sin(q/.16*3.1416)).toFixed(2)})`;g.fillRect(sx,sy,2,1)}
     if(m===WATER&&h%5===0){const per2=4+(h%3),q2=((T+(h%50)/13)%per2)/per2;if(q2<.5){const r=1+q2*12,cx0=X+8,cy0=Y+8;g.fillStyle=`rgba(200,236,250,${(.5*(1-q2*2)).toFixed(2)})`;
       for(let a=0;a<16;a++){const t=a/16*6.283;g.fillRect(Math.round(cx0+Math.cos(t)*r),Math.round(cy0+Math.sin(t)*r*.5),1,1)}}}
     if(m===WATER&&h%11===3){const ph=T*.35+(h%100),fx=X+8+Math.sin(ph)*10,fy=Y+8+Math.sin(ph*1.7)*4,dir=Math.cos(ph)>0?1:-1;g.fillStyle='rgba(16,42,68,.22)';g.fillRect(Math.round(fx-3),Math.round(fy),7,2);g.fillRect(Math.round(fx-2),Math.round(fy-1),5,1);g.fillRect(Math.round(fx-dir*5),Math.round(fy),1,2)}}}
  // ละอองแสงลอยขึ้น
  const n=Math.round(VW*VH/(night?1600:3600)),CL=['255,244,194','201,246,255','230,212,255'];
  for(let k=0;k<n;k++){const r1=(hh(k*7907+3)%1000)/1000,r2=(hh(k*6151+9)%1000)/1000,sp=2+r2*3,ph=r1*6.28;
    const x=Math.round(cxp+((r1*(VW+20)+Math.sin(T*.9+ph)*5)%(VW+20)+VW+20)%(VW+20)-10),y=Math.round(cyp+(((r2*(VH+20)-T*sp)%(VH+20))+VH+20)%(VH+20)-10);
    const a=.5+.5*Math.sin(T*.7+ph);if(a<.15)continue;const c=CL[k%3];g.fillStyle=`rgba(${c},${(a*(night?.7:.45)).toFixed(2)})`;g.fillRect(x,y,1,1);
    if(night&&a>.8){g.fillStyle=`rgba(${c},${(a*.18).toFixed(2)})`;g.fillRect(x-1,y,1,1);g.fillRect(x+1,y,1,1);g.fillRect(x,y-1,1,1);g.fillRect(x,y+1,1,1)}}
  // ประกายรูปดาว
  for(let k=0;k<1;k++){const per=9,q=((T+k*1.9)%per)/per;if(q>.06)continue;const cyc=Math.floor((T+k*1.9)/per),x=Math.round(cxp+(hh(cyc*31+k*7)%1000)/1000*VW),y=Math.round(cyp+(hh(cyc*17+k*3)%1000)/1000*VH),a=.8*(1-Math.abs(q-.03)/.03);
    g.fillStyle=`rgba(255,255,255,${a.toFixed(2)})`;g.fillRect(x,y,1,1);g.fillStyle=`rgba(255,255,255,${(a*.7).toFixed(2)})`;g.fillRect(x-1,y,1,1);g.fillRect(x+1,y,1,1);g.fillRect(x,y-1,1,1);g.fillRect(x,y+1,1,1);
    if(a>.6){g.fillStyle=`rgba(255,255,255,${(a*.35).toFixed(2)})`;g.fillRect(x-2,y,1,1);g.fillRect(x+2,y,1,1);g.fillRect(x,y-2,1,1);g.fillRect(x,y+2,1,1)}}};
window.__g107.MDEC=MDEC;window.__g107.mList=mList;
}

// ===== a108 แสงเงาทั้งเกม: ตึก บ้าน ของประดับ (แสงจากซ้ายบน · เงาขวา · เงาโคน · ผิวสัมผัส) =====
{
function shadeObj(c,seed,o){o=o||{};try{const w=c.width,h=c.height,b=c.getContext('2d'),im=b.getImageData(0,0,w,h),d=im.data,A=(x,y)=>x>=0&&y>=0&&x<w&&y<h&&d[(x+y*w)*4+3]>200;
 let x0=w,x1=0,y0=h,y1=0;for(let y=0;y<h;y++)for(let x=0;x<w;x++)if(A(x,y)){x0=Math.min(x0,x);x1=Math.max(x1,x);y0=Math.min(y0,y);y1=Math.max(y1,y)}
 const cx=(x0+x1)/2,cw=Math.max(1,x1-x0),ch=Math.max(1,y1-y0),src=new Uint8ClampedArray(d);
 const L=(x,y)=>{const q=(x+y*w)*4;return src[q]*.3+src[q+1]*.59+src[q+2]*.11};
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){if(!A(x,y))continue;const q=(x+y*w)*4,lum=L(x,y);if(lum<55)continue;
  const edge=!A(x-1,y)||!A(x+1,y)||!A(x,y-1)||!A(x,y+1);if(edge)continue;
  const tx=(x-cx)/cw,ty=(y-y0)/ch;let f=1-tx*.34-(ty-.5)*.22*(o.v??1);if(tx>.18&&dth(x,y)<(tx-.18)*3)f*=.92;
  // ขอบที่ติดเส้นเข้ม = เงาด้านใน (ขวา/ล่าง) · ไฮไลต์ (ซ้าย/บน)
  const dk=(xx,yy)=>A(xx,yy)&&L(xx,yy)<lum*.6;
  if(dk(x+1,y)||dk(x,y+1))f*=.84;else if((dk(x-1,y)||dk(x,y-1))&&!dk(x+1,y))f*=1.13;
  // พื้นผิว: noise เล็ก ๆ แบบ dither
  const n=vn(x+seed*37,y+seed*11,2.2,seed|0);if(n<.25&&dth(x,y)>.45)f*=.93;else if(n>.78&&dth(x,y)>.55)f*=1.06;
  // เงาโคนพื้น
  if(!o.noAO&&ty>.82)f*=ty>.9?.86:(dth(x,y)>.5?.9:1);
  d[q]=Math.min(255,src[q]*f);d[q+1]=Math.min(255,src[q+1]*f);d[q+2]=Math.min(255,src[q+2]*f*(f<1?1.05:1))}
 b.putImageData(im,0,0)}catch(e){}return c}
const SKIP=/^(trees|pines|glow|spirit)/;
function shadeAll(){try{window.__g108&&__g108.winAll&&__g108.winAll();let i=0;const one=(k,c)=>{i++;if(!c||!c.getContext||c._sh||!c.width||SKIP.test(k))return;c._sh=1;shadeObj(c,i)};
  for(const k in OS){const v=OS[k];if(Array.isArray(v))v.forEach((c,j)=>Array.isArray(c)?c.forEach(d=>one(k,d)):one(k,c));else if(v&&v.getContext)one(k,v);
   else if(v&&typeof v==='object')for(const j in v){const c=v[j];Array.isArray(c)?c.forEach(d=>one(k,d)):one(k,c)}}}catch(e){}}
setTimeout(shadeAll,0);setInterval(shadeAll,2000);
window.__g108={shadeObj,shadeAll};
}
// ===== a108 พื้นหินเมืองร้าง: ผิวหิน + มอสตามขอบ =====
{const t11=tileDecor11;tileDecor11=function(b,x,y,i,t,X,Y,R){const r=t11.apply(this,arguments);
  if(r&&GEN==='ruins'&&t===PATH){try{const im=b.getImageData(X,Y,16,16),d=im.data;
    for(let py=0;py<16;py++)for(let px=0;px<16;px++){const o=(px+py*16)*4,wx=X+px,wy=Y+py,lum=d[o]*.3+d[o+1]*.59+d[o+2]*.11;if(lum<150||d[o+1]>d[o]+15)continue;
      const n=vn(wx,wy,3,21),m=vn(wx,wy,7,22);let f=1;
      if(n<.3&&dth(wx,wy)>.4)f=.9;else if(n>.75&&dth(wx,wy)>.5)f=1.05;
      if(m>.68&&dth(wx,wy)<(m-.68)*4){d[o]=111;d[o+1]=168;d[o+2]=94;continue}
      d[o]=Math.min(255,d[o]*f);d[o+1]=Math.min(255,d[o+1]*f);d[o+2]=Math.min(255,d[o+2]*f*1.02)}
    b.putImageData(im,X,Y)}catch(e){}}return r}}
// ===== a108 หน้าต่างบ้านทุกหลังสว่างตอนกลางคืน (หาหน้าต่างจากสีกระจกในสไปรต์อัตโนมัติ) =====
{
const BLDK=/^(coop|house2|wshop|ptower|mclinic|hzhome|htlib|grshop|sftent|sgperch|tkshop|mshouse|gccabin|gnshop|plobs|frden|pccote)$/;
function winMask(c){try{const w=c.width,h=c.height,d=c.getContext('2d').getImageData(0,0,w,h).data,G=new Uint8Array(w*h);
  for(let i=0;i<w*h;i++){const r=d[i*4],gg=d[i*4+1],b=d[i*4+2],a=d[i*4+3];if(a<200)continue;const lum=r*.3+gg*.59+b*.11;
    if((b>r+30&&b>150&&lum>140)||(r>235&&gg>185&&b<120&&r-b>130))G[i]=1}
  const seen=new Uint8Array(w*h),wins=[],m=mk(w,h),mb=m.getContext('2d');mb.fillStyle='#ffd98a';
  for(let i=0;i<w*h;i++){if(!G[i]||seen[i])continue;const st=[i],px=[];seen[i]=1;let x0=w,x1=0,y0=h,y1=0;
    while(st.length){const j=st.pop(),x=j%w,y=(j/w)|0;px.push(j);x0=Math.min(x0,x);x1=Math.max(x1,x);y0=Math.min(y0,y);y1=Math.max(y1,y);
      for(const k of [j-1,j+1,j-w,j+w]){if(k<0||k>=w*h||seen[k]||!G[k])continue;if((k===j-1||k===j+1)&&((k/w)|0)!==y)continue;seen[k]=1;st.push(k)}}
    const bw=x1-x0+1,bh=y1-y0+1;if(px.length<3||px.length>64||bw>10||bh>10||y0<h*.15||px.length<bw*bh*.6)continue;{let dk=0,tot=0;const inC=new Set(px);for(const j of px){const x=j%w,y=(j/w)|0;for(const [xx,yy] of [[x-1,y],[x+1,y],[x,y-1],[x,y+1]]){if(xx<0||yy<0||xx>=w||yy>=h)continue;const k=xx+yy*w;if(inC.has(k))continue;tot++;const q=k*4;if(d[q+3]>200&&d[q]*.3+d[q+1]*.59+d[q+2]*.11<125)dk++}}if(!tot||dk/tot<.5)continue}
    for(const j of px)mb.fillRect(j%w,(j/w)|0,1,1);const cx=(x0+x1+1)/2,cy=(y0+y1+1)/2;if(!wins.some(q=>Math.abs(q[0]-cx)<9&&Math.abs(q[1]-cy)<9))wins.push([cx,cy])}
  if(!wins.length)return null;return {m,wins}}catch(e){return null}}
function winAll(){for(const k in OS){if(!BLDK.test(k))continue;const c=OS[k];if(!c||!c.getContext||c._wm!==undefined)continue;c._wm=winMask(c)}}
// ต้องหาหน้าต่างก่อนลงเงา
const sa=window.__g108.shadeAll;window.__g108.winAll=winAll;
const REC=[];let recT=-1;const CP=CanvasRenderingContext2D.prototype,di0=CP.drawImage;
CP.drawImage=function(img,a,b,c,d){di0.apply(this,arguments);if(img&&img._wm&&this===g&&arguments.length<=5&&REC.length<120){const tr=g.getTransform();REC.push([img,a,b,c||img.width,d||img.height,tr.e,tr.f,T])}};
const dg0=drawGlows;drawGlows=function(Lt,x0,x1,y0,y1){dg0.apply(this,arguments);try{if(Lt.dark<=.05){REC.length=0;return}const a=Math.min(1,Lt.dark*1.4),tr=g.getTransform();
  for(const [img,x,y,w,h,e,f,t] of REC){if(t!==T)continue;const W=img._wm,sx=w/img.width,sy=h/img.height,ox=x+(e-tr.e),oy=y+(f-tr.f);
    g.globalAlpha=.5+.45*a;g.drawImage(W.m,ox,oy,w,h);g.globalCompositeOperation='lighter';g.globalAlpha=a*.55;
    for(const [cx,cy] of W.wins)g.drawImage(OS.glow,ox+cx*sx-26,oy+cy*sy-24,52,52);g.globalCompositeOperation='source-over';g.globalAlpha=1}}catch(e){}REC.length=0};
setTimeout(winAll,0);setInterval(winAll,2000);
}
// ===== a109 ฟาร์มกับหน้าผา: รั้วไม้มีลายไม้/เงา · บันไดหิน · ผิวหน้าผา + มอส · ดินรดน้ำเป็นประกาย =====
{
const WD=['#4a3428','#9a6a44','#c9925f','#e0b080','#f0cc9a','#7d5236'];
const FR=(c,x,y,w,h)=>{g.fillStyle=c;g.fillRect(x,y,w,h)};
drawFence=function(x,y){const cx=x*TS+7,by=y*TS+13,F=(a,b)=>obj(a,b)===O_FENCE;
  FR('rgba(36,60,36,.25)',cx-1,by,6,2);
  if(F(x,y+1)){FR(WD[0],cx-1,by-6,4,16);FR(WD[2],cx,by-6,2,16);FR(WD[3],cx,by-6,1,16);FR(WD[1],cx+1,by-2,1,12)}
  if(F(x+1,y)){for(const ry of[by-9,by-5]){FR(WD[0],cx+1,ry,16,4);FR(WD[2],cx+1,ry+1,16,2);FR(WD[3],cx+1,ry+1,16,1);FR(WD[1],cx+1,ry+2,16,1);
      for(let k=2;k<16;k+=5){const q=hh(x*31+ry*7+k)%3;if(q===0)FR(WD[5],cx+1+k,ry+1,2,1);else if(q===1)FR(WD[4],cx+1+k,ry+2,1,1)}}
    FR('rgba(36,60,36,.2)',cx+2,by+1,16,2)}
  FR(WD[0],cx-1,by-13,4,14);FR(WD[2],cx,by-12,2,12);FR(WD[3],cx,by-12,1,11);FR(WD[1],cx+1,by-8,1,8);
  FR(WD[4],cx,by-13,2,1);FR(WD[5],cx,by-3,2,1);if(hh(x*13+y*7)%3===0)FR(WD[5],cx,by-9,1,1)};
const ST=['#4a3428','#6f685e','#8a8378','#a49d90','#c8c1b4','#e6e1d8'];
drawStair=function(x,y){const sl=obj(x-1,y)===O_STAIR&&hgt(x-1,y)===hgt(x,y),sr=obj(x+1,y)===O_STAIR&&hgt(x+1,y)===hgt(x,y);
  const X0=x*TS,L=sl?X0:X0+1,R=sr?X0+TS:X0+15,top=y*TS+3,bot=y*TS+TS+13+faceX(x,y),il=sl?L:L+1,ir=sr?R:R-1;
  FR(ST[0],L,top,R-L,bot-top+1);FR(ST[1],il,top,ir-il,bot-top);
  let s=0;for(let yy=top;yy<bot-1;yy+=4,s++){FR(ST[5],il,yy,ir-il,1);FR(ST[4],il,yy+1,ir-il,1);FR(ST[3],il,yy+2,ir-il,1);FR(ST[2],il,yy+3,ir-il,1);
    for(let xx=il;xx<ir;xx++){const h=hh(xx*7+yy*13+s);if(h%9===0)FR(ST[3],xx,yy+1,1,1);else if(h%13===0)FR('#7fae64',xx,yy+(h&1?1:2),1,1)}
    if(!sl)FR('rgba(0,0,0,.18)',il,yy,1,4);if(!sr)FR('rgba(0,0,0,.28)',ir-1,yy,1,4)}
  FR('rgba(30,46,30,.32)',L,bot+1,R-L,2)};
// ผิวหน้าผา: ลายหิน dither · มอสตามบน · หญ้าย้อยจากขอบ · เงาโคนเข้มขึ้น
const dc0=drawCliff;drawCliff=function(b,x,y){dc0(b,x,y);try{if(!hgt(x,y)||!isFace(x,y))return;const X=x*TS,Y=y*TS,top=Y+5,bot=Y+TS+13+faceX(x,y),H=bot-top+1;if(H<3)return;
  const im=b.getImageData(X,top,TS,H),d=im.data,SN=GEN==='north',DS=GEN==='desert'||GEN==='shore',MOSS=SN?[226,238,246]:DS?[205,190,120]:[104,160,84],MOS2=SN?[250,252,255]:DS?[226,210,140]:[132,190,98];
  for(let yy=0;yy<H;yy++)for(let xx=0;xx<TS;xx++){const o=(xx+yy*TS)*4,wx=X+xx,wy=top+yy,lum=d[o]*.3+d[o+1]*.59+d[o+2]*.11;if(lum<70)continue;
    const n=vn(wx,wy,3,41);let f=1;if(n<.3&&dth(wx,wy)>.4)f=.88;else if(n>.74&&dth(wx,wy)>.55)f=1.07;
    const m=vn(wx,wy,3,42)*.75+(1-yy/H)*.5-.4;if(yy<H*.38&&m>.44){const M=m>.6?MOS2:MOSS,t=m>.52?.7:.45;d[o]=d[o]+(M[0]-d[o])*t;d[o+1]=d[o+1]+(M[1]-d[o+1])*t;d[o+2]=d[o+2]+(M[2]-d[o+2])*t;continue}
    d[o]=Math.min(255,d[o]*f);d[o+1]=Math.min(255,d[o+1]*f);d[o+2]=Math.min(255,d[o+2]*f)}
  // หญ้าย้อยจากขอบบน
  for(let xx=1;xx<TS-1;xx++){const h=hh(X+xx*17+y*3);if(h%5)continue;const len=1+h%3;for(let k=0;k<len;k++){const o=(xx+k*TS)*4;if(o>=d.length)break;const M=k?MOSS:MOS2;d[o]=M[0];d[o+1]=M[1];d[o+2]=M[2]}}
  b.putImageData(im,X,top)}catch(e){}};
// ดินที่รดน้ำแล้ว: ประกายน้ำเล็ก ๆ
const dcr0=drawCrops;drawCrops=function(){dcr0.apply(this,arguments);try{if(SCN!=='home')return;for(const k in S.crops||{}){const c=S.crops[k];if(!c.w||c.dead)continue;const i=+k,X=(i%MW)*TS,Y=((i/MW)|0)*TS;if(!inView(X,Y,16))continue;
  for(let q=0;q<3;q++){const h=hh(i*7+q*131),px=X+2+h%12,py=Y+2+(h>>4)%12,tw=Math.sin(T*2+h)>.3;if(!tw)continue;FR('rgba(200,230,255,.55)',px,py,1,1)}}}catch(e){}};
}
// ===== a110 ตัวละคร สัตว์ ผัก: แสงขอบใน (rim) — ซ้ายบนสว่าง ขวาล่างเงา =====
{
function shadeSmall(c){try{const w=c.width,h=c.height;if(w<4||h<4)return;const b=c.getContext('2d'),im=b.getImageData(0,0,w,h),d=im.data,src=new Uint8ClampedArray(d);
  const A=(x,y)=>x>=0&&y>=0&&x<w&&y<h&&src[(x+y*w)*4+3]>200,L=(x,y)=>{const q=(x+y*w)*4;return src[q]*.3+src[q+1]*.59+src[q+2]*.11};
  const ol=(x,y,dx,dy,lum)=>!A(x+dx,y+dy)||(L(x+dx,y+dy)<Math.min(90,lum*.55)&&!A(x+2*dx,y+2*dy));
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){if(!A(x,y))continue;const q=(x+y*w)*4,lum=L(x,y);if(lum<90)continue;
    let f=1;if(ol(x,y,1,0,lum)||ol(x,y,0,1,lum))f=.84;else if(ol(x,y,-1,0,lum)||ol(x,y,0,-1,lum))f=lum>215?1:1.1;if(f===1)continue;
    d[q]=Math.min(255,src[q]*f);d[q+1]=Math.min(255,src[q+1]*f);d[q+2]=Math.min(255,src[q+2]*f*(f<1?1.06:1))}
  b.putImageData(im,0,0)}catch(e){}}
const POOLS=()=>[KID,PETS,NPCI,NPA,ASP,FSP,DWS,ISP];
function walk(v,fn,dep){if(!v||dep>3)return;if(v.getContext){fn(v);return}if(Array.isArray(v)){v.forEach(x=>walk(x,fn,dep+1));return}if(typeof v==='object')for(const k in v)walk(v[k],fn,dep+1)}
function shadeChars(){try{for(const P of POOLS())walk(P,c=>{if(c._sh||!c.width)return;c._sh=1;shadeSmall(c)},0)}catch(e){}}
setTimeout(shadeChars,0);setInterval(shadeChars,1500);
// ผัก: ใบมีเงาด้านขวา/ล่าง + เส้นใบสว่าง
const dcr1=drawCrops;drawCrops=function(){dcr1.apply(this,arguments);try{if(SCN!=='home')return;for(const k in S.crops||{}){const c=S.crops[k];if(c.dead)continue;const i=+k,X=(i%MW)*TS,Y=((i/MW)|0)*TS;if(!inView(X,Y,16))continue;
  const sw=Math.sin(T*1.4+i)>.6?1:0;
  if(c.st===1){g.fillStyle='#3f8f4a';g.fillRect(X+6+sw,Y+7,1,1);g.fillRect(X+9+sw,Y+6,1,1)}
  else if(c.st===2){g.fillStyle='#2f7a3e';g.fillRect(X+11,Y+6,1,6);g.fillRect(X+5,Y+11,7,1);g.fillRect(X+12+sw,Y+5,1,2);g.fillStyle='#c8f09a';g.fillRect(X+7,Y+6,1,3);g.fillRect(X+5+sw,Y+4,1,1)}}}catch(e){}};
window.__g110={shadeSmall,shadeChars};
}
/* ===== a111 · ⚡ พลังงาน: หลอดวงกลมเหนือหัว · ลดตามเวลาที่ทำงาน · หยุดเกิน 1.5 วิ ฟื้นอัตราเดียวกัน · หมด = เหนื่อย (เดินช้า ทำงานไม่ได้จนเต็ม)
   อัตรา 100%=หมดใน 12 วิ · ขวาน/ขุดหิน 1 · ขุดดิน .8 · ดึงปลา .7 · รดน้ำ/เกี่ยว .5 · มือ .3 · ถือเบ็ดรอ .15
   เกาะที่เคยไป +20%/เกาะ (สูงสุด 3 · a117 แทนต้นไม้วิญญาณ) · อาหารให้พลังสำรองสีเหลือง (ใช้ก่อน) · S.enB เก็บพลังสำรอง · EN.mul(g)/EN.tool(g) ไว้ให้เหมือง/อัปเกรดรอบหน้า ===== */
{
const EN={v:100,b:0,tired:false,t:0,ate:0,mul:()=>1,tool:()=>1,rest:()=>1},RATE=100/12,DELAY=1.5;
const WT=g=>({chop:1,mine:1,rubble:1,dig:.8,bones:.8,cut:.5,reap:.5,shovel:.8}[g]||(/^w31(dig|deep)/.test(g)?.8:/^w31stump/.test(g)?1:.3));
const FOODEN={f_fish:40,f_soup:50,f_mush:35,f_treat:20,f_salad:50,f_pie:70,f_pudding:60,f_datebar:60,f_stew:100,f_burnt:5};
const foodEn=id=>FOODEN[id]||(()=>{const f=MAT[id];let n=0;if(f&&f.need)for(const k in f.need)n+=f.need[k];return Math.min(100,Math.max(25,n*18))})();
const enMax=()=>{let n=0;try{n=Math.min(3,Object.keys(S.visited||{}).filter(k=>S.visited[k]&&!['home','sea','mine'].includes(k)).length)}catch(e){}return 100*(1+.2*n)};
const off=()=>SCN==='sea'||CUT.on||!S||!S.pet;
const penK=()=>{try{return S&&S.pen!=null&&S.pen===dawnIdx()?3:1}catch(e){return 1}};
function use(d){if(d<=0)return;d*=penK();const bb=Math.min(EN.b,d);EN.b-=bb;EN.v-=d-bb;EN.t=performance.now();if(S)S.enB=Math.round(EN.b*10)/10;
  if(EN.v<=0){EN.v=0;EN.tired=true;tipOnce();toast(L('เหนื่อยแล้ว! พักสักครู่ให้หลอดเต็มก่อนนะ','Worn out! Rest until your energy is full'),2600);return true}return false}
function tipOnce(){if(S.enTip)return;S.enTip=1;save();setTimeout(()=>toast(L('วงกลมเหนือหัวคือแรงของเธอ · ทำงานแล้วลด หยุดพักแล้วเพิ่ม · อาหารช่วยเติมแรงได้','The ring over your head is your energy · it drops as you work and refills when you rest · food tops it up'),4200),2700)}
const tiredMsg=()=>toast(L('ยังเหนื่อยอยู่… รอหลอดเต็มก่อนนะ','Still tired… wait until your energy is full'),1600);
// ลดตามเวลา
const sw0=startWork;startWork=function(a){if(EN.tired&&!off()){tiredMsg();P.act=null;return}sw0(a)};
const sf0=startFish;startFish=function(){if(EN.tired&&!off()){tiredMsg();return}return sf0.apply(this,arguments)};
const pu0=playerUpdate;playerUpdate=function(dt){pu0(EN.tired&&!off()?dt*.45:dt)};
// รดน้ำ: นับช่องที่เปียกเพิ่ม · ช่องละ ~0.4 วิ ที่อัตรา .5
const wN=()=>{let n=0;for(const k in S.crops||{}){const c=S.crops[k];if(c&&c.w)n++}return n};
const st0=soilTap;soilTap=function(x,y){const c=(S.crops||{})[x+y*MW];if(EN.tired&&c&&!c.dead&&!c.w&&c.st<3){tiredMsg();return}
  const a=wN(),r=st0.apply(this,arguments),d=wN()-a;if(d>0)use(RATE*.5*.4*d*EN.tool('water'));return r};
let last=performance.now();
function tick(){const n=performance.now(),dt=Math.min(.25,(n-last)/1000);last=n;if(!S)return;const mx=enMax();if(EN.v>mx)EN.v=mx;if(off())return;
  if(P.work){if(use(RATE*WT(P.work.g)*EN.mul(P.work.g)*EN.tool(P.work.g)*dt)){P.work=null;P.act=null}}
  else if(FISH.st!=='idle'){const reel=FISH.st==='reel';use(RATE*(reel?.7:.15)*EN.tool('rod')*dt)}/* m102: หมดแรงระหว่างดึงปลา ปลาไม่หลุด · ตกครั้งต่อไปต้องพักก่อน (startFish) */
  else if(n-EN.t>DELAY*1000&&EN.v<mx){EN.v=Math.min(mx,EN.v+RATE*EN.rest()*dt);if(EN.tired&&EN.v>=mx){EN.tired=false;toast(L('หายเหนื่อยแล้ว!','Rested!'),1400)}}}
setInterval(tick,50);
// กินอาหาร (กระเป๋า → อาหาร·ยา → แตะการ์ดอาหาร)
function eat(id){if(inv(id)<1)return;const e=foodEn(id),mx=enMax(),f=Math.min(e,mx-EN.v);addInv(id,-1);EN.v+=f;EN.b=Math.min(100,EN.b+e-f);S.enB=Math.round(EN.b*10)/10;EN.tired=false;EN.ate=performance.now();EN.t=0;
  sfx('pop');toast(L(`กิน${MAT[id].th} · แรง +${e}`,`Ate ${MAT[id].en} · energy +${e}`),1800);save();refreshSheet()}
const bh0=bagHTML;bagHTML=function(){let h=bh0();if(bagTab==='eat'&&FOODS.some(f=>inv(f.id)>0))h=h.replace(/(<div class="note" style="margin-top:10px">)/,`$1${L('แตะอาหารเพื่อกิน เติมแรง','Tap a dish to eat it for energy')} · `);return h};
document.addEventListener('click',e=>{const c=e.target.closest&&e.target.closest('#shbody .card.fc');if(!c||sheetKind!=='bag')return;const src=(c.querySelector('img:not(.fav)')||{}).src;
  const f=FOODS.find(f=>inv(f.id)>0&&bigURL(MSP[f.id],4)===src);if(!f)return;sfx('tap');
  dialog(`<div class="found"><img src="${bigURL(MSP[f.id],6)}" alt=""><b>${nm(f)}</b><p>${L(`กินแล้วแรงเพิ่ม ${foodEn(f.id)} · ส่วนที่เกินหลอดเก็บเป็นแรงสำรองสีเหลือง`,`Eat for +${foodEn(f.id)} energy · anything over the top is kept as yellow reserve`)}</p></div>`,
    [[L('ยังก่อน','Not now'),'w',null],[L('กิน','Eat'),'y',()=>eat(f.id)]])});
// หลอดวงกลม 11×11 เหนือหัว · ขึ้นเฉพาะตอนทำงาน/ฟื้น/เพิ่งกิน · เต็มแล้วค่อย ๆ จาง
let shown=0;const RC={};
function ringSpr(fr,col,bon){const k=Math.round(fr*40)+col+bon;if(RC[k])return RC[k];const c=mk(11,11),b=c.getContext('2d'),R=(cl,x,y)=>{b.fillStyle=cl;b.fillRect(x,y,1,1)};
  for(let y=0;y<11;y++)for(let x=0;x<11;x++){const dx=x-5,dy=y-5,d=Math.hypot(dx,dy);if(d>5.4||d<2.6)continue;let a=Math.atan2(dx,-dy)/(Math.PI*2);if(a<0)a+=1;
    if(d>4.5||d<3.3){R('#4a3428',x,y);continue}R(a<=fr?(bon&&a<=bon?'#ffd75e':col):'#3a332c',x,y)}
  return RC[k]=c}
const mg0=window.__mg;window.__mg=function(Lt,cxp,cyp){if(mg0)mg0(Lt,cxp,cyp);try{if(off()){shown=0;return}
  const mx=enMax(),fishing=FISH.st!=='idle',active=P.work||fishing||EN.tired||EN.v<mx-.5||performance.now()-EN.ate<2500;shown=active?1:Math.max(0,shown-.04);if(!shown)return;
  const fr=EN.v/mx,col=EN.tired?'#e8a040':penK()>1?'#b48ae6':fr<.25?'#ef6a5c':'#9ad03a',bon=EN.b>0?Math.round(Math.min(1,EN.b/mx)*20)/20:0;
  const s=ringSpr(fr,col,bon),x=Math.round(P.x)-5,y=Math.round(P.y)-29+(EN.tired?Math.round(Math.sin(T*6)):0);
  g.globalAlpha=shown;g.drawImage(s,x,y);
  if(EN.tired){const k=(T*1.5)%1,yy=y+5+Math.round(k*6);g.globalAlpha=shown*(1-k);g.fillStyle='#79cff2';g.fillRect(x+12,yy+1,2,3);g.fillRect(x+13,yy,1,1);g.fillStyle='#3d86c6';g.fillRect(x+13,yy+3,1,1)}
  g.globalAlpha=1}catch(e){g.globalAlpha=1}};
// โหลดเซฟ: คืนพลังสำรอง
setTimeout(function rs(){if(!S){setTimeout(rs,500);return}EN.b=+S.enB||0},600);
window.__g111={EN,enMax,penK,eat,foodEn,tick,use,get P(){return P},get FISH(){return FISH},sw:a=>startWork(a),add:(k,n)=>addInv(k,n),inv:k=>inv(k),soil:(x,y)=>soilTap(x,y),get S(){return S},get MW(){return MW},get MAP(){return MAP},SOIL};
}
