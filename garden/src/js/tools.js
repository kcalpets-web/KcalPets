/* ===== a113 · 🔨 หลอมแร่ + ตีเครื่องมือ 3 ขั้น (บรอม) + บัวรดน้ำ + ตะเกียง
   หลอม (ทันที): แร่ 3 + ถ่านหิน 1 → แท่ง 1 · ทองแดง cuore→cubar · เหล็ก feore→febar · ทอง auore→aubar
   ตี (บรอมเก็บไว้ 1 วันเกม · S.forge={id,base,end} · ของเดิม base เป็น 0 ระหว่างตี):
     ทองแดง caxe/cpick/csick/cshov แท่งทองแดง 5 · เหล็ก iaxe… แท่งเหล็ก 5 (ต้องมีของทองแดง · ของเหล็กคือชุดเดียวกับเควสบรอม ได้ของ 2 เท่า)
     คริสตัล xaxe… ทอง 3 + คริสตัล 2 (ต้องมีของเหล็ก · คืนธงเหล็กให้ จึงยังได้ 2 เท่า · ลุ้นได้ซ้ำอีกรอบ 25%)
     บัว ccan (แถว 3 · น้ำ 10) → ican (3×3 · 20) → xcan (3×3 · 30) · ตะเกียง lamp1 → lamp2 → lamp3 (รัศมีแสงในเหมือง 100/125/150)
   ขั้น: tier(tool) = คริสตัล 4 · เหล็ก 3 · ทองแดง 2 · พื้นฐาน 1 → เวลาทำงาน ×0.85^(ขั้น-1) (พลังงานลดตามเวลา จึงลดด้วย)
   เคียว: ขั้น 2 = 3 ช่องเป็นแถว (ตั้งฉากกับทิศที่หัน) · ขั้น 3+ = 3×3 ===== */
{
const CU={axe:'caxe',pick:'cpick',sickle:'csick',shovel:'cshov'},XT={axe:'xaxe',pick:'xpick',sickle:'xsick',shovel:'xshov'};
const rc=m=>a=>a.map(r=>r.replace(/[sSw]/g,c=>m[c])),cuArt=rc({s:'o',S:'O',w:'h'}),xArt=rc({s:'u',S:'U',w:'c'});
const CAN=["..........kk","...kkkkk.kok","..kooooOkk.k",".kooooooOk.k","kkoohoooOkk.","kokooooooOk.","k.kooooooOk.","...kOOOOOk..","....kkkkk..."];
const canArt=m=>CAN.map(r=>r.replace(/[oOh]/g,c=>m[c]));
const LAMP=m=>["...kkk...","..k...k..","..kkkkk..",".kSSSSSk.",".kSyhySk.",".kSyyySk.",".kSyyySk.",".kSSSSSk.","..kkkkk.."].map(r=>r.replace(/S/g,m));
const CT={caxe:['ขวานทองแดง','Copper axe',cuArt(MA88.iaxe),'ตัดไม้เร็วขึ้น เหนื่อยน้อยลง','Chops faster and tires you less'],
  cpick:['อีเตอร์ทองแดง','Copper pickaxe',cuArt(MA88.ipick),'ทุบหินเร็วขึ้น · เปิดเหมืองชั้น 41 ขึ้นไป','Breaks rock faster · opens mine floor 41 and below'],
  csick:['เคียวทองแดง','Copper sickle',cuArt(MA88.isick),'เกี่ยวได้ทีละ 3 ช่องเป็นแถว','Reaps 3 tiles in a row'],
  cshov:['พลั่วทองแดง','Copper shovel',cuArt(MA88.ishov),'ขุดเร็วขึ้น เหนื่อยน้อยลง','Digs faster and tires you less'],
  xaxe:['ขวานคริสตัล','Crystal axe',xArt(MA88.iaxe),'เร็วที่สุด ได้ไม้ 2 เท่า บางทีได้เพิ่มอีกรอบ','Fastest · double wood, sometimes a bonus round'],
  xpick:['อีเตอร์คริสตัล','Crystal pickaxe',xArt(MA88.ipick),'เร็วที่สุด ได้หิน 2 เท่า บางทีได้เพิ่มอีกรอบ','Fastest · double stone, sometimes a bonus round'],
  xsick:['เคียวคริสตัล','Crystal sickle',xArt(MA88.isick),'เกี่ยว 3×3 เร็วที่สุด บางทีได้เพิ่มอีกรอบ','Reaps 3×3, fastest · sometimes a bonus round'],
  xshov:['พลั่วคริสตัล','Crystal shovel',xArt(MA88.ishov),'เร็วที่สุด ได้ของ 2 เท่า บางทีได้เพิ่มอีกรอบ','Fastest · double finds, sometimes a bonus round'],
  ccan:['บัวรดน้ำทองแดง','Copper watering can',canArt({o:'o',O:'O',h:'h'}),'รดน้ำทีละ 3 ช่องเป็นแถว · ใส่น้ำได้ 10 ครั้ง เติมเองเมื่อยืนใกล้บ่อหรือลำธาร','Waters 3 tiles in a row · holds 10 pours, refills when you stand by a pond or stream'],
  ican:['บัวรดน้ำเหล็ก','Iron watering can',canArt({o:'s',O:'S',h:'w'}),'รดน้ำทีละ 3×3 · ใส่น้ำได้ 20 ครั้ง','Waters a 3×3 square · holds 20 pours'],
  xcan:['บัวรดน้ำคริสตัล','Crystal watering can',canArt({o:'u',O:'U',h:'c'}),'รดน้ำทีละ 3×3 · ใส่น้ำได้ 30 ครั้ง','Waters a 3×3 square · holds 30 pours'],
  lamp1:['ตะเกียงทองแดง','Copper lantern',LAMP('O'),'ส่องทางในเหมืองได้กว้างขึ้น','Lights a wider circle in the mine'],
  lamp2:['ตะเกียงเหล็ก','Iron lantern',LAMP('S'),'แสงกว้างกว่าเดิม เห็นแร่ไกลขึ้น','A brighter circle · spot ore from farther away'],
  lamp3:['ตะเกียงคริสตัล','Crystal lantern',LAMP('U'),'แสงกว้างที่สุด แม้ชั้นลึกสุดก็สว่าง','The widest light · bright even at the bottom']};
for(const k in CT){const a=CT[k];ITEM[k]={id:k,th:a[0],en:a[1],cat:'keep',art:a[2],hint:[a[3],a[4]]};const sp=spr(a[2],{});ISP[k]=sp;MSP[k]=sp}
const tier=tool=>hasTool(XT[tool])?4:hasTool(IRON[tool])?3:hasTool(CU[tool])?2:1;
const CANS=[['xcan',30,1],['ican',20,1],['ccan',10,0]],can=()=>CANS.find(c=>hasTool(c[0]))||null;
// เวลาทำงานสั้นลงตามขั้น
{const sw=startWork;startWork=function(a){sw(a);try{if(P.work){const tl=GTOOL[a.g];if(tl){const tr=tier(tl);if(tr>1)P.work.t*=Math.pow(.85,tr-1)}}}catch(e){}}}
// คริสตัล: ลุ้นได้ของซ้ำอีกรอบ 25%
{const dg=doGather;doGather=function(w){const tl=GTOOL[w.g];if(!tl||tier(tl)<4||Math.random()>=.25)return dg(w);const b=Object.assign({},S.inv||{});dg(w);let n=0;
  try{for(const k in S.inv||{}){const d=(S.inv[k]||0)-(b[k]||0);if(d>0){gainMat(k,d);n++}}if(n)for(let i=0;i<6;i++)part('spark',w.x*TS+8,w.y*TS+6,{vx:(Math.random()-.5)*60,vy:-30-Math.random()*40,g:80,life:.5})}catch(e){}}}
// เคียว 3 ช่อง / 3×3
{const dg=doGather;doGather=function(w){dg(w);try{if((w.g!=='reap'&&w.g!=='cut')||SCN==='mine')return;const tr=tier('sickle');if(tr<2)return;
  const v=P.dir==='l'||P.dir==='r',cells=tr>=3?[[-1,-1],[0,-1],[1,-1],[-1,0],[1,0],[-1,1],[0,1],[1,1]]:v?[[0,-1],[0,1]]:[[-1,0],[1,0]];
  for(const [a,b] of cells){const x=w.x+a,y=w.y+b;if(!inb(x,y))continue;const oo=OBJ[x+y*MW];if(oo&&gatherKind(oo)===w.g)dg({x,y,g:w.g,t:0,h:0})}}catch(e){}}}
// หลอม / ตี (บรอม = d1)
const fg=()=>S.forge||null,fgDone=()=>fg()&&NOW()>=fg().end,seen=(...ks)=>ks.some(k=>(S.found&&S.found[k])||inv(k));
const SM=[['cuore','cubar',['แร่ทองแดง','copper ore'],['แท่งทองแดง','copper bar']],['feore','febar',['แร่เหล็ก','iron ore'],['แท่งเหล็ก','iron bar']],['auore','aubar',['แร่ทอง','gold ore'],['แท่งทอง','gold bar']]];
function smeltDlg(){const rows=SM.filter(s=>seen(s[0],s[1]));
  dialog(`<div class="found"><small>${L('บรอม · หลอมแร่','Brom · smelting')}</small><b>${L('แร่ 3 + ถ่านหิน 1 = แท่ง 1','3 ore + 1 coal = 1 bar')}</b><p>${L(`ถ่านหิน ${inv('coal')}`,`Coal: ${inv('coal')}`)}</p><div class="plist">${rows.map(([o,b,on,bn])=>{const n=Math.min(Math.floor(inv(o)/3),inv('coal'));
    return `<div class="prow"><img src="${bigURL(MSP[b],2)}" alt=""><div style="flex:1;min-width:0;line-height:1.25"><b style="display:block">${L(bn[0],bn[1][0].toUpperCase()+bn[1].slice(1))}</b><small>${L(`${on[0]} ${inv(o)} · ได้ ${n}`,`${inv(o)} ${on[1]} · makes ${n}`)}</small></div>${n?`<button class="btn w" data-sm="${o}:1">1</button><button class="btn y" data-sm="${o}:${n}">${L(`หลอม ${n}`,`Smelt ${n}`)}</button>`:''}</div>`}).join('')}</div></div>`,[[t('back'),'w',null]]);
  document.querySelectorAll('#dlg [data-sm]').forEach(e=>e.onclick=()=>{const [o,n]=e.dataset.sm.split(':');dlgX();smelt(+n,o)})}
function smelt(n,ore){const s=SM.find(x=>x[0]===(ore||'cuore'));n=Math.min(n,Math.floor(inv(s[0])/3),inv('coal'));if(n<1)return;addInv(s[0],-3*n);addInv('coal',-n);gainMat(s[1],n);S.found=S.found||{};S.found[s[1]]=1;sfx('found');
  toast(L(`"ร้อนดีนัก!" · ได้${s[3][0]} ${n}`,`"Nice and hot!" · ${n} ${s[3][1]}${n>1?'s':''}`),2000);save()}
// สูตรตี: [id, ของที่ต้องใช้, ของเดิมที่บรอมเก็บไว้ (null = ไม่เก็บ), เงื่อนไขให้เห็น]
const TL=['axe','pick','sickle','shovel'];
const RC=[].concat(TL.map(k=>[CU[k],{cubar:5},k,()=>hasTool(k)&&tier(k)===1]),
  [['ccan',{cubar:3},null,()=>!can()],['lamp1',{cubar:2,resin:1},null,()=>!hasTool('lamp1')]],
  TL.map(k=>[IRON[k],{febar:5},CU[k],()=>tier(k)===2&&seen('feore','febar')]),
  [['ican',{febar:3},'ccan',()=>can()&&can()[0]==='ccan'&&seen('feore','febar')],['lamp2',{febar:2},null,()=>hasTool('lamp1')&&!hasTool('lamp2')&&seen('feore','febar')]],
  TL.map(k=>[XT[k],{aubar:3,crystal:2},IRON[k],()=>tier(k)===3&&seen('auore','aubar','crystal')]),
  [['xcan',{aubar:2,crystal:1},'ican',()=>can()&&can()[0]==='ican'&&seen('auore','aubar','crystal')],['lamp3',{crystal:2,gem:1},null,()=>hasTool('lamp2')&&!hasTool('lamp3')&&seen('crystal','gem')]]);
const COST={};for(const r of RC)COST[r[0]]=r[1];
const okC=c=>Object.keys(c).every(k=>inv(k)>=c[k]),cTxt=c=>Object.keys(c).map(k=>`${nm(MAT[k]||ITEM[k])} ${inv(k)}/${c[k]}`).join(' · ');
function forgeDlg(){const f=fg();
  if(f){if(fgDone()){S.tools=S.tools||{};S.tools[f.id]=1;if(f.base)S.tools[f.base]=1;delete S.forge;S.found=S.found||{};S.found[f.id]=1;const cn=CANS.find(c=>c[0]===f.id);if(cn)S.can={n:cn[1]};save();sfx('found');
      return dialog(`<div class="found"><small>${L('บรอมตีเสร็จแล้ว!','Brom finished it!')}</small><img src="${bigURL(ISP[f.id],6)}" alt=""><b>${nm(ITEM[f.id])}</b><p>${L(...(ITEM[f.id].hint||["",""]))}</p></div>`,[[t('ok'),'y',null]])}
    const h=Math.max(1,Math.ceil((f.end-NOW())/36e5));return dialog(`<div class="found"><img src="${bigURL(ISP[f.id],5)}" alt=""><b>${L(`บรอมกำลังตี${ITEM[f.id].th}`,`Brom is forging your ${ITEM[f.id].en.toLowerCase()}`)}</b><p>${L(`"อีกราว ${h} ชั่วโมง กลับมารับนะ"`,`"About ${h} more hour${h>1?'s':''}, come back then"`)}</p></div>`,[[t('ok'),'y',null]])}
  const list=RC.filter(r=>!hasTool(r[0])&&r[3]());
  if(!list.length)return dialog(`<div class="found"><b>${L('"ตอนนี้ยังไม่มีอะไรให้ตีเพิ่ม"','"Nothing more I can make for you right now"')}</b><p>${L('ลงเหมืองให้ลึกขึ้น แล้วเอาแร่ใหม่มาหลอม','Go deeper in the mine and bring new ore to smelt')}</p></div>`,[[t('ok'),'y',null]]);
  dialog(`<div class="found"><small>${L('บรอม · ตีเครื่องมือ','Brom · the forge')}</small><p>${L('บรอมเก็บของเดิมไว้ตี 1 วัน แล้วกลับมารับ','Brom keeps your old tool for a day while he works')}</p><div class="plist">${list.map(([id,c])=>`<div class="prow"><img src="${bigURL(ISP[id],2)}" alt=""><div style="flex:1;min-width:0;line-height:1.25"><b style="display:block">${nm(ITEM[id])}</b><small>${cTxt(c)}</small></div><button class="btn ${okC(c)?'y':'w'}" data-fgt="${id}">${L('ตี','Forge')}</button></div>`).join('')}</div></div>`,[[t('back'),'w',null]]);
  document.querySelectorAll('#dlg [data-fgt]').forEach(b=>b.onclick=()=>{const r=RC.find(x=>x[0]===b.dataset.fgt),[id,c,base]=r;if(!okC(c)){toast(L('ของยังไม่พอ','Not enough materials'),1600);return}
    for(const k in c)addInv(k,-c[k]);S.tools=S.tools||{};S.forge={id,base,end:NOW()+DAYMS};if(base)S.tools[base]=0;save();dlgX();sfx('chop');
    toast(L(`ฝาก${base?nm(MAT[base]||ITEM[base]):'งาน'}ไว้กับบรอมแล้ว · พรุ่งนี้มารับ${ITEM[id].th}`,`Left with Brom · pick up your ${ITEM[id].en.toLowerCase()} tomorrow`),2600)})}
{const ho=hrOpen;hrOpen=function(id){const r=ho.apply(this,arguments);try{if(id!=='d1'||!dlgOpen)return r;if(!seen('cuore','cubar')&&!S.forge)return r;
  const acts=document.querySelectorAll('#dlg .hact'),last=acts[acts.length-1];if(!last)return r;const f=fg(),bar=seen('auore','aubar')?'aubar':seen('feore','febar')?'febar':'cubar';
  last.insertAdjacentHTML('afterend',`<div class="hact go" data-h113="smelt"><img src="${bigURL(MSP[bar],3)}" alt=""><div><b>${L('หลอมแร่','Smelt ore')}</b><small>${L('แร่ 3 + ถ่านหิน 1 = แท่ง 1','3 ore + 1 coal = 1 bar')}</small></div></div><div class="hact go" data-h113="forge"><img src="${bigURL(ISP[f?f.id:bar==='aubar'?'xpick':bar==='febar'?'ipick':'cpick'],3)}" alt=""><div><b>${f?(fgDone()?L('รับเครื่องมือ','Pick up your tool'):L('กำลังตีอยู่','Being forged')):L('ตีเครื่องมือ','Forge tools')}</b><small>${f?nm(ITEM[f.id]):L('ทำงานเร็วขึ้น เหนื่อยน้อยลง','Work faster, tire less')}</small></div></div>`);
  document.querySelectorAll('#dlg [data-h113]').forEach(el=>el.onclick=()=>{const k=el.dataset.h113;dlgX();setTimeout(()=>k==='smelt'?smeltDlg():forgeDlg(),120)})}catch(e){}return r}}
// บัวรดน้ำ: ทองแดง = แถว 3 · เหล็ก/คริสตัล = 3×3
{const st=soilTap;soilTap=function(x,y){const c=(S.crops||{})[x+y*MW],dry=c&&!c.dead&&!c.w&&c.st<3;const r=st.apply(this,arguments);
  try{const cn=can();if(!dry||!cn||!(c&&c.w))return r;S.can=S.can||{n:cn[1]};if(S.can.n>cn[1])S.can.n=cn[1];if(S.can.n<=0){if(!S.can.tip){S.can.tip=1;toast(L('บัวรดน้ำหมดน้ำ · ไปยืนใกล้บ่อหรือลำธารเพื่อเติม','Your can is empty · stand by a pond or stream to refill'),2600)}return r}
    const v=P.dir==='l'||P.dir==='r',cells=cn[2]?[[-1,-1],[0,-1],[1,-1],[-1,0],[1,0],[-1,1],[0,1],[1,1]]:v?[[0,-1],[0,1]]:[[-1,0],[1,0]];let n=0;
    for(const [a,b] of cells){const j=x+a+(y+b)*MW,cc=S.crops[j];if(inb(x+a,y+b)&&cc&&!cc.dead&&!cc.w&&cc.st<3){cc.w=1;n++;for(let k=0;k<3;k++)part('drop',(x+a)*TS+4+Math.random()*8,(y+b)*TS+2,{vy:30,vx:0,g:60,life:.35})}}
    S.can.n--;if(n&&window.__g111)__g111.use(100/12*.5*.4*n);save()}catch(e){}return r}}
setInterval(()=>{try{const cn=S&&can();if(!cn||!S.can||S.can.n>=cn[1]||SCN==='sea'||SCN==='mine')return;const tx=Math.floor(P.x/TS),ty=Math.floor(P.y/TS);let near=false;
  for(let b=-1;b<=1&&!near;b++)for(let a=-1;a<=1;a++)if(inb(tx+a,ty+b)&&MAP[tx+a+(ty+b)*MW]===WATER){near=true;break}
  if(!near&&SCN==='home'&&S.jar&&Math.hypot(S.jar.x-tx,S.jar.y-ty)<2)near=true;if(near){S.can.n=cn[1];S.can.tip=0;save();sfx('water');toast(L('เติมน้ำในบัวรดน้ำแล้ว','Watering can refilled'),1400)}}catch(e){}},700);
// กระเป๋า: บอกเครื่องมือที่ตีแล้ว + น้ำในบัว
{const bh=bagHTML;bagHTML=function(){let h=bh();try{if(bagTab==='mat'){const own=Object.keys(CT).filter(k=>hasTool(k)),cn=can();if(own.length)h+=`<div class="note">${L('ของจากเตาบรอม','From Brom’s forge')}: ${own.map(k=>nm(ITEM[k])+(cn&&k===cn[0]?` (${L('น้ำ','water')} ${Math.min(cn[1],(S.can||{n:cn[1]}).n)}/${cn[1]})`:'')).join(' · ')}</div>`;
  if(S.forge)h+=`<div class="note">${L(`บรอมกำลังตี${ITEM[S.forge.id].th}`,`Brom is forging your ${ITEM[S.forge.id].en.toLowerCase()}`)}</div>`}}catch(e){}return h}}
window.__g113={ho:id=>hrOpen(id),cols:k=>{const c=ISP[k],d=c.getContext("2d").getImageData(0,0,c.width,c.height).data,s=new Set();for(let i=0;i<d.length;i+=4)if(d[i+3])s.add(d[i]+","+d[i+1]+","+d[i+2]);return [...s]},tier,smeltDlg,forgeDlg,smelt,CU,XT,COST,RC,can,CT,isp:k=>ISP[k]};
}
/* ===== a114 · ☕ เติมแรงเพิ่ม + แนะนำเหมือง
   ชาสมุนไพร: แตะการ์ดชาในกระเป๋า (วัตถุดิบ) → ดื่ม = แรงเต็มทันที · วันละ 1 ครั้ง (S.teaEn = dayIdx) · ใช้ชา 1
   ของสดกินได้: แตะการ์ดในกระเป๋า (อาหาร·ยา → ของสด) · แรง +8 (ผลไม้ +12 · น้ำผึ้ง +15) · ปลาดิบ/ไข่ดิบกินไม่ได้
   จุดพัก: ยืนห่างกองไฟ ม้านั่ง หรือเต็นท์ไม่เกิน 2 ช่อง → ฟื้นแรงเร็ว ×2 (EN.rest)
   แกรนิต: แถว "เหมืองของปู่" (เล่าเรื่องครั้งแรก) · มีตะเกียงเก่าของปู่ → ให้ดู ได้ของขวัญ (S.grLamp) · ตะเกียงยังอยู่กับเธอ
   พิกซี่: ครั้งแรกบนเกาะทรายที่มีอีเตอร์แต่ยังไม่เคยลงเหมือง → บอกว่ามีเหมืองเก่าอยู่ที่หน้าผา (S.mineHint) ===== */
{
const G=window.__g111,EN=G.EN;
const SNK={berry:12,strawberry:12,coconut:12,dates:12,honey:15},NOSNK=/fish|egg|mackerel|crab|shrimp|squid|clam|eel|salmon|tuna|carp|perch|cod|trout|bass/;
const snackEn=k=>SNK[k]||8,canSnack=k=>EDIBLE.has(k)&&inv(k)>0&&!FOODS.some(f=>f.id===k)&&!MEDS.some(m=>m.id===k)&&!(ITEM[k]&&ITEM[k].cat==='fish')&&!NOSNK.test(k)&&!(typeof FISHES!=='undefined'&&FISHES.some(f=>f.id===k));
function addEn(e){const mx=G.enMax(),f=Math.min(e,mx-EN.v);EN.v+=f;EN.b=Math.min(100,EN.b+e-f);S.enB=Math.round(EN.b*10)/10;EN.tired=false;EN.ate=performance.now();EN.t=0}
function snack(k){if(!canSnack(k))return;const e=snackEn(k);addInv(k,-1);addEn(e);sfx('pop');toast(L(`กิน${nm(ITEM[k]||MAT[k])} · แรง +${e}`,`Ate ${nm(ITEM[k]||MAT[k])} · energy +${e}`),1600);save();refreshSheet()}
const teaOK=()=>S.teaEn!==dayIdx();
function drinkTea(){if(inv('tea')<1)return;if(!teaOK()){toast(L('วันนี้ดื่มชาไปแล้ว · พรุ่งนี้ค่อยดื่มอีกนะ','You already had tea today · try again tomorrow'),2000);return}
  addInv('tea',-1);S.teaEn=dayIdx();EN.v=Math.max(EN.v,G.enMax());EN.tired=false;EN.ate=performance.now();EN.t=0;sfx('found');toast(L('ดื่มชาสมุนไพร · สดชื่น แรงเต็มหลอด!','Herbal tea · refreshed, full energy!'),2000);save();refreshSheet()}
document.addEventListener('click',e=>{try{if(sheetKind!=='bag')return;const c=e.target.closest&&e.target.closest('#shbody .card');if(!c||c.classList.contains('fc'))return;const src=(c.querySelector('img:not(.fav)')||{}).src;if(!src)return;
  if(bagTab==='mat'&&inv('tea')>0&&src===bigURL(MSP.tea,4)){sfx('tap');
    return dialog(`<div class="found"><img src="${bigURL(MSP.tea,6)}" alt=""><b>${nm(MAT.tea)}</b><p>${teaOK()?L('ดื่มแล้วแรงเต็มหลอดทันที · วันละ 1 ถ้วย','Drink for full energy right away · one cup a day'):L('วันนี้ดื่มไปแล้ว · พรุ่งนี้ค่อยดื่มอีกนะ','You had a cup today · come back tomorrow')}</p></div>`,[[L('ยังก่อน','Not now'),'w',null]].concat(teaOK()?[[L('ดื่ม','Drink'),'y',drinkTea]]:[]))}
  if(bagTab!=='eat')return;const k=Object.keys(S.inv||{}).find(k=>canSnack(k)&&iconOf(k,4)===src);if(!k)return;sfx('tap');
  dialog(`<div class="found"><img src="${iconOf(k,6)}" alt=""><b>${nm(ITEM[k]||MAT[k])}</b><p>${L(`กินสด ๆ แรงเพิ่ม ${snackEn(k)} · ทำเป็นอาหารจะได้แรงมากกว่า`,`Eat it fresh for +${snackEn(k)} energy · cooked dishes give more`)}</p></div>`,[[L('ยังก่อน','Not now'),'w',null],[L('กิน','Eat'),'y',()=>snack(k)]])}catch(er){}});
{const bh=bagHTML;bagHTML=function(){let h=bh();try{if(bagTab==='mat'&&inv('tea')>0)h+=`<div class="note">${L('แตะชาสมุนไพรเพื่อดื่ม เติมแรงเต็มหลอด (วันละครั้ง)','Tap herbal tea to drink it for full energy (once a day)')}</div>`;
  if(bagTab==='eat'&&Object.keys(S.inv||{}).some(canSnack))h=h.replace(/(<div class="note" style="margin-top:10px">)/,`$1${L('ของสดบางอย่างแตะกินได้','Some fresh things can be eaten as a snack')} · `)}catch(e){}return h}}
// จุดพัก
const RESTO=new Set([O_FIRE,O_BENCH,O_TENT]);let rc=0,rv=1;
EN.rest=()=>{const n=performance.now();if(n-rc<500)return rv;rc=n;rv=1;try{if(SCN==='mine'||SCN==='sea')return rv;const tx=Math.floor(P.x/TS),ty=Math.floor(P.y/TS);
  for(let b=-2;b<=2;b++)for(let a=-2;a<=2;a++)if(inb(tx+a,ty+b)&&RESTO.has(OBJ[tx+a+(ty+b)*MW]))return rv=2}catch(e){}return rv};
// แกรนิต
const STORY=[['ปู่ของฉันขุดเหมืองนั้นมาทั้งชีวิต · ลึกลงไป 120 ชั้น','My grandpa dug that mine his whole life · 120 floors down'],
  ['ชั้นบน ๆ มีทองแดง · ลึกลงไปมีเหล็ก · ก้นเหมืองมีทอง คริสตัล และอัญมณี','Copper up top · iron further down · gold, crystal and gems at the very bottom'],
  ['ข้างล่างมืดมาก ตะเกียงดี ๆ ช่วยได้เยอะ · อีเตอร์ก็ต้องแข็งพอ ให้บรอมตีให้นะ','It gets very dark down there, a good lantern helps a lot · your pickaxe has to be strong enough too, ask Brom'],
  ['ปู่เคยบอกว่าทิ้งของสำคัญไว้ที่ก้นเหมือง · ฉันไม่เคยลงไปถึงสักที','Grandpa said he left something dear at the very bottom · I never made it that far']];
function grStory(){S.grMine=1;save();let i=0;const nx=()=>{const s=STORY[i++];if(!s)return;dialog(`<div class="found"><small>${L('แกรนิต','Granite')}</small><img src="${bigURL(MSP.cuore||ISP.cuore,4)}" alt=""><p>"${L(...s)}"</p></div>`,[[i<STORY.length?L('ต่อไป ›','Next ›'):t('ok'),'y',nx]])};nx()}
function grLamp(){S.grLamp=1;addInv('gem',2);addInv('aubar',3);S.found=S.found||{};S.found.gem=1;S.found.aubar=1;save();sfx('found');
  dialog(`<div class="found"><small>${L('แกรนิต','Granite')}</small><img src="${bigURL(ISP.gplamp,6)}" alt=""><b>${L('"…ตะเกียงของปู่"','"…Grandpa’s lantern"')}</b><p>${L('"ปู่ถือมันลงไปทุกวัน · ขอบใจนะที่พามันกลับขึ้นมา · เก็บไว้เถอะ ปู่คงอยากให้มันส่องทางให้เธอต่อ" · แกรนิตให้อัญมณี 2 และแท่งทอง 3','"Grandpa carried it down every day · thank you for bringing it back up · keep it, he’d want it to light your way" · Granite gives you 2 gems and 3 gold bars')}</p></div>`,[[t('ok'),'y',null]])}
{const ho=hrOpen;hrOpen=function(id){const r=ho.apply(this,arguments);try{if(id!=='gr'||!dlgOpen)return r;const lamp=inv('gplamp')>0&&!S.grLamp;if(!lamp&&S.grMine)return r;
  const acts=document.querySelectorAll('#dlg .hact'),last=acts[acts.length-1];if(!last)return r;
  last.insertAdjacentHTML('afterend',`<div class="hact go" data-h114="${lamp?'lamp':'story'}"><img src="${lamp?bigURL(ISP.gplamp,3):bigURL(MSP.cuore,3)}" alt=""><div><b>${lamp?L('ให้แกรนิตดูตะเกียงเก่า','Show Granite the old lantern'):L('ถามเรื่องเหมืองเก่า','Ask about the old mine')}</b><small>${lamp?L('เจอที่ก้นเหมือง','Found at the bottom of the mine'):L('เหมืองของปู่แกรนิตบนเกาะทราย','Granite’s grandpa’s mine on Dune Isle')}</small></div></div>`);
  document.querySelector('#dlg [data-h114]').onclick=()=>{dlgX();setTimeout(lamp?grLamp:grStory,120)}}catch(e){}return r}}
// พิกซี่บอกทาง
setInterval(()=>{try{if(!S||S.mineHint||SCN!=='desert'||dlgOpen||CUT.on||!hasTool('pick')||(S.mine&&S.mine.deep)||typeof pxMet!=='function'||!pxMet())return;S.mineHint=1;save();
  pxSay([L('เธอมีอีเตอร์แล้วนี่! · ที่หน้าผาบนเกาะนี้มีเหมืองเก่าของปู่แกรนิตอยู่นะ','You have a pickaxe now! · there’s an old mine in the cliff on this island, it was Granite’s grandpa’s'),
    L('ข้างในมีแร่ทองแดงกับถ่านหิน · เอาไปให้บรอมหลอมเป็นแท่งได้ · อย่าลืมกินข้าวก่อนลงไปนะ เหนื่อยง่าย','There’s copper ore and coal inside · Brom can smelt it into bars · eat something first, digging is tiring')])}catch(e){}},1500);
window.__g114={snack,canSnack,drinkTea,grStory,grLamp,rest:()=>EN.rest(),RESTO};
}
