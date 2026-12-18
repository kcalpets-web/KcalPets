/* ===== a144 หินวาร์ป (m96) · หินเกาะ O114 1 ก้อนต่อเกาะ (ใกล้ท่าเรือ) หลับ → แตะปลุก · หินแม่ที่บ้าน O115 (สร้างจากสมุด k_wstone · วางได้ 1 ก้อน) · แตะหินแม่ = เลือกเกาะที่ปลุกแล้ววาร์ปไป · แตะหินเกาะที่ตื่น = วาร์ปกลับบ้าน ===== */
{
const ART={"isl_off":["....kkkkkk....","...kmssssSk...","..kmsskkssSk..","..ksskddkssk..",".kmskd..dkSk..",".kssk....kSSk.",".kssk....kSSk.",".kmsk....kSSk.",".kssk....kSSk.",".kssSk..kSSdk.",".ksSdSkkSdSdk.",".kgsSddSdSSGk.",".kglsSSSSdGGk.","kkkkkkkkkkkkkk","kSdSSdSSSdSSdk",".kkkkkkkkkkkk."],"isl_on":["..y.kkkkkk..c.","...kmssssSk...","c.kmsskkssSk..","..ksskCCkssk..",".kmskCccCkSk.y",".ksskcwwckSSk.","yksskwppwkSSk.",".kmskwppwkSSk.",".ksskcwwckSSk.",".kssSkcCkSSdk.",".ksSdSkkSdSdkc",".kgsSddSdSSGk.",".kglsSSSSdGGk.","kkkkkkkkkkkkkk","kSdSScdcSdSSdk",".kkkkkkkkkkkk."],"home":["........kk........",".......kvVk.......","......kvwvVk......","....kkkkvVkkkk....","...kmssskkssssk...","..kmsskCccCkssSk..","..ksskcppppckSSk..",".kmskcpccccpckSSk.",".kssCpcwwwwcpCkSk.",".kssCpcwppwcpCkSk.",".kssCpcwppwcpCkSk.",".kssCpcwwwwcpCkSk.",".kmskcpccccpckSdk.","..ksSkcppppckSdk..","..kmsSkCccCkSSdk..","...kssSSkkSSSdk...","..kkkkkkkkkkkkkk..","..kmmsmmsmmsmmSk..",".kkkkkkkkkkkkkkkk.",".kmsmmsmmsmmsmmSk.","kkkkkkkkkkkkkkkkkk","kpkgPkSSSSSSSkgpkk",".kkkkkkkkkkkkkkkk."]};
const WP={k:'#3a3040',w:'#fff8ef',g:'#6cc36b',G:'#3f8f4a',l:'#a6e07a',s:'#c9c2b6',S:'#8a8378',d:'#615a55',m:'#e3ddd2',c:'#8fe3ff',C:'#3fa8d8',p:'#ffb0dc',P:'#d46aa8',y:'#ffe680',v:'#b99cf0',V:'#7d5fc4'};
const WS={off:spr(ART.isl_off,WP),on:spr(ART.isl_on,WP),home:spr(ART.home,WP)};
const O_WISL=114,O_WHOME=115,ID='k_wstone',T='wstone';
const WISL=['marsh','shore','shroom','desert','ruins','light','fly','north'];
BLOCK[O_WISL]=1;BLOCK[O_WHOME]=1;MCOL[O_WISL]='#8fe3ff';MCOL[O_WHOME]='#b99cf0';
const wpS=()=>{S.wp=S.wp||{};const w=S.wp;w.pos=w.pos||{};w.on=w.on||{};return w};
const anyOn=()=>{try{return WISL.some(k=>wpS().on[k])}catch(e){return false}};
// หินแม่: สูตรในสมุดสร้าง (โผล่หลังปลุกหินเกาะก้อนแรก) · มีได้ 1 ก้อน
const th='หินวาร์ปแม่',en='Home warp stone',need={pebble:10,wood:4},use=['วางที่เกาะบ้าน · แตะแล้วเลือกเกาะที่ปลุกหินไว้ วาร์ปไปได้ทันที','Place it on your home isle · tap to warp to any island whose stone you woke'];
KIT[ID]={t:T,n:1,th,en,need,use};KITT[T]=ID;KITO[O_WHOME]=T;
if(!RECIPES.some(r=>r.id===ID)){const r={id:ID,th,en,at:'hand',cc:'deco',cat:'kit',need,use,kit:1};Object.defineProperty(r,'hide',{get:()=>!anyOn(),configurable:true});RECIPES.push(r);MAT[ID]=r}
MSP[ID]=WS.home;SP['t_'+T]=WS.home;
if(!TOOLS.some(x=>x.id===T))TOOLS.splice(TOOLS.findIndex(t2=>t2.id==='erase'),0,{id:T,th,en,need:ID});TOOLC[T]='#b99cf0';
const homeIdx=()=>{const c=SCX.home;if(!c||!c.OBJ)return -1;return c.OBJ.indexOf(O_WHOME)};
{const a9=applyTool;applyTool=function(tool,x,y,st){if(tool!==T)return a9.apply(this,arguments);
  if(!PM.place||SCN!=='home'||!inb(x,y)||kitN(tool)<1)return false;const i=x+y*MW;if(st.has(i))return false;
  if(OBJ.indexOf(O_WHOME)>=0){toast(L('หินแม่มีได้ก้อนเดียว','You can only have one home warp stone'),1800);return false}
  const m=MAP[i],o=OBJ[i];if(m===SEA||m===WATER||(o&&!GRASSO(o)&&o!==O_DECK)||isFace(x,y))return false;st.set(i,[MAP[i],HGT[i],OBJ[i]]);OBJ[i]=O_WHOME;
  S.kit[tool]--;const kd=st.kd||(st.kd={});kd[tool]=(kd[tool]||0)-1;return true}}
{const se=strokeEnd;strokeEnd=function(c){const tool=PM.tool,st=PM.stroke;se.apply(this,arguments);if(PM.place&&tool===T&&st&&st.kd&&st.kd[tool])toast(L('วางหินแม่แล้ว! แตะเพื่อวาร์ปไปเกาะที่ปลุกหินไว้','Home stone placed! Tap it to warp to islands with an awake stone'),2600)}}
// ตำแหน่งหินเกาะ: ใช้จุดเดิมของต้นไม้วิญญาณถ้ามี ไม่งั้นหาจุดว่าง 3×3 ห่างท่า 3–9 ก้าว
function spot(id){const w=wpS(),p=w.pos[id];if(p&&inb(p[0],p[1]))return p;
  try{const q=S.spirit&&S.spirit.pos&&S.spirit.pos[id];if(q&&inb(q[0],q[1])){const j=q[0]+q[1]*MW;if(!OBJ[j]||GRASSO(OBJ[j])){w.pos[id]=[q[0],q[1]];save();return w.pos[id]}}}catch(e){}
  if(!LAND)return null;const sx=Math.floor(LAND[0]/TS),sy=Math.floor(LAND[1]/TS);let best=null;
  try{const {D,list}=bfs(sx,sy);for(const i of list){if(D[i]<3||D[i]>9)continue;const x=i%MW,y=(i/MW)|0;let ok=1;
    for(let b=y-1;b<=y+1&&ok;b++)for(let a=x-1;a<=x+1;a++){if(!inb(a,b)){ok=0;break}const j=a+b*MW,m=MAP[j];
      if((m!==GRASS&&m!==SAND)||(OBJ[j]&&!GRASSO(OBJ[j]))||isFace(a,b)||HGT[j]!==HGT[i]){ok=0;break}}
    if(ok&&(!best||Math.abs(D[i]-5)<Math.abs(best[2]-5)))best=[x,y,D[i]]}}catch(e){}
  if(!best)return null;w.pos[id]=[best[0],best[1]];save();return w.pos[id]}
function place(){if(!S||!OBJ||!WISL.includes(SCN))return;if(OBJ.indexOf(O_WISL)>=0)return;const p=spot(SCN);if(!p)return;OBJ[p[0]+p[1]*MW]=O_WISL;try{markDirty(p[0],p[1])}catch(e){}}
{const us=useScene;useScene=function(id){const r=us.apply(this,arguments);try{place()}catch(e){}return r}}
setInterval(()=>{try{place()}catch(e){}},2000);
// วาด
const T2=()=>performance.now()/1000;
function sparks(X,Y,n,R){for(let k=0;k<n;k++){const a=k/n*6.283+T2()*1.6,q=(T2()*.7+k*.31)%1;g.fillStyle=k%2?'rgba(143,227,255,'+(1-q).toFixed(2)+')':'rgba(255,176,220,'+(1-q).toFixed(2)+')';g.fillRect(Math.round(X+Math.cos(a)*R),Math.round(Y-q*10+Math.sin(a)*R*.4),1,1)}}
{const d11=drawObj11;drawObj11=function(x,y,o,list,Lt){if(o!==O_WISL&&o!==O_WHOME)return d11.apply(this,arguments);const X=x*TS+8,Y=y*TS;
  if(o===O_WHOME){list.push([Y+12,()=>{castShadow(X,Y+14,16,3,Lt);ds(WS.home,X,Y+15);sparks(X,Y+15-WS.home.height/2,8,8)}]);return}
  const on=!!wpS().on[SCN];list.push([Y+12,()=>{castShadow(X,Y+14,13,3,Lt);ds(on?WS.on:WS.off,X,Y+15);if(on)sparks(X,Y+8,6,7)}])}}
// วาร์ป
function fx(){sfx('found');for(let k=0;k<16;k++)part('spark',P.x+(Math.random()-.5)*26,P.y-6-Math.random()*20,{vy:-24-Math.random()*16,vx:(Math.random()-.5)*16,life:.8})}
function warpTo(id){if(id===SCN)return;fx();dlgX();S.wpN=(S.wpN||0)+1;save();
  setTimeout(()=>goScene(id,()=>{let p=null;if(id==='home'){const i=OBJ.indexOf(O_WHOME);if(i>=0)p=[i%MW,(i/MW)|0]}else p=wpS().pos[id];
    if(p){P.x=p[0]*TS+8;P.y=(p[1]+1)*TS+10}else{P.x=LAND[0];P.y=LAND[1]}P.dir='d';S.boatAt=id;
    setTimeout(()=>{fx();toast(id==='home'?L('วาร์ปกลับบ้านแล้ว · เรือตามมาด้วย','Warped home · your boat came too'):L(`วาร์ปมา${nm(ISLE[id])}แล้ว · เรือตามมาด้วย`,`Warped to ${nm(ISLE[id])} · your boat came too`),2400)},500)}),450)}
const face=()=>`<img src="${bigURL(WS.home,4)}" alt="">`;
function homeDlg(){const w=wpS();sfx('pop');
  const rows=WISL.filter(k=>ISLE[k]).map(k=>{const ok=!!w.on[k];return `<div class="hact ${ok?'go':'dn'}" data-wp="${k}"><img src="${bigURL(ok?WS.on:WS.off,2)}" alt=""><div><b>${ok?nm(ISLE[k]):'???'}</b><small>${ok?L('แตะเพื่อวาร์ปไป','Tap to warp there'):L('ยังไม่ได้ปลุกหินที่เกาะนี้','This isle’s stone is still asleep')}</small></div></div>`}).join('');
  dialog(`<div class="found">${face()}<b>${L('หินวาร์ปแม่','Home warp stone')}</b><small>${L('ไปเกาะไหนดี? (ปลุกหินที่เกาะนั้นก่อน · ฝนตกก็วาร์ปได้)','Where to? (wake that isle’s stone first · works in the rain too)')}</small></div><div class="hacts">${rows}</div>`,[[L('ปิด','Close'),'y',null]]);
  $('dlg').querySelectorAll('[data-wp]').forEach(el=>el.onclick=()=>{const k=el.dataset.wp;if(!w.on[k])return;warpTo(k)})}
function islDlg(){const w=wpS(),id=SCN;sfx('tap');
  if(!w.on[id]){w.on[id]=1;save();fx();
    dialog(`<div class="found"><img src="${bigURL(WS.on,5)}" alt=""><b>${L('หินวาร์ปตื่นแล้ว!','The warp stone woke up!')}</b><p>${L('วงแหวนส่องแสงระยิบระยับ… ตอนนี้วาร์ปมาเกาะนี้ได้แล้ว','The ring sparkles… you can warp to this isle now')}</p><p><small>${homeIdx()>=0?L('แตะหินแม่ที่บ้านเพื่อวาร์ปมา · แตะหินนี้เพื่อวาร์ปกลับบ้าน','Tap the home stone to come here · tap this stone to warp home'):L('สร้าง "หินวาร์ปแม่" จากสมุดสร้างไปวางที่บ้าน แล้วจะวาร์ปไปมาได้','Build a "Home warp stone" from the build book and place it at home to start warping')}</small></p></div>`,[[t('ok'),'y',null]]);return}
  if(homeIdx()<0){dialog(`<div class="found"><img src="${bigURL(WS.on,5)}" alt=""><b>${L('หินวาร์ป','Warp stone')}</b><p>${L('ยังไม่มีหินแม่ที่บ้าน · สร้างจากสมุดสร้างก่อนนะ','No home stone yet · build one from the build book first')}</p></div>`,[[t('ok'),'y',null]]);return}
  dialog(`<div class="found"><img src="${bigURL(WS.on,5)}" alt=""><b>${L('หินวาร์ป','Warp stone')}</b><p>${L('วาร์ปกลับบ้านไหม? เรือจะตามไปด้วย','Warp home? Your boat comes along')}</p></div>`,[[L('ไว้ก่อน','Later'),'w',null],[L('วาร์ปกลับบ้าน','Warp home'),'y',()=>warpTo('home')]])}
PZACT.wpHome=()=>homeDlg();PZACT.wpIsl=()=>islDlg();
{const gt=gatherTap;gatherTap=function(tx,ty){if(!PM.on)for(const [x,y] of [[tx,ty],[tx,ty+1]]){if(!inb(x,y))continue;const o=obj(x,y);
    if(o===O_WHOME&&SCN==='home'){if(pzGo(x,y,{k:'pz',f:'wpHome'}))homeDlg();return true}
    if(o===O_WISL&&WISL.includes(SCN)){if(pzGo(x,y,{k:'pz',f:'wpIsl'}))islDlg();return true}}
  return gt.apply(this,arguments)}}
// ทักครั้งแรกเมื่อขึ้นเกาะที่มีหินหลับ
setInterval(()=>{try{if(!S||S.wpTip||!WISL.includes(SCN)||dlgOpen||CUT.on)return;const p=wpS().pos[SCN];if(!p||wpS().on[SCN])return;
  if(Math.hypot(p[0]*TS+8-P.x,p[1]*TS+8-P.y)<TS*6){S.wpTip=1;save();toast(L('มีหินวงแหวนแปลก ๆ อยู่ใกล้ ๆ… ลองแตะดูสิ','There’s a strange ring stone nearby… try tapping it'),3600)}}catch(e){}},1500);
window.__g144={scn:()=>SCN,at:()=>{const p=wpS().pos[SCN];return p&&OBJ[p[0]+p[1]*MW]},rec:()=>RECIPES.find(r=>r.id===ID),WS,O_WISL,O_WHOME,WISL,wpS,spot,place,warpTo,homeDlg,islDlg,homeIdx,put:(dx,dy)=>{const x=Math.round(P.x/TS)+dx,y=Math.round(P.y/TS)+dy;OBJ[x+y*MW]=O_WHOME;return [x,y]}};
}
