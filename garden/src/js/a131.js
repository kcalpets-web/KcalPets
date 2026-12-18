
/* ===== a131 · 📖 สมุดสะสม (m86): หมวดแร่และอัญมณี · แสตมป์ 25/50/75/100% (กดรับของขวัญในสมุด) · ครบหมวด = ถ้วยรางวัล (ของวาง O 164–169)
   · แท็บ "ตามเกาะ" · ป้าย "ใหม่" บนของที่ยังไม่ได้เปิดดู · S.col={sn:{id:1},st:{k:tier},cl:{k:{tier:1}}} ===== */
{
const A131={
 crop:["..hy....yY.",".hyyY..yyYa",".hyyYyyyYYa","..yYYyyYYa.","....yYYa...","...hhyyyY..","..hhyyyyYa.",".hhyyyyyYYa",".hyyyyyyYYa",".yyyyyyyYYa","..yyyyyYYa.","...aYYYaa..",".....aa...."],
 fish:["..........yY","....hhh..yYa","..hhyyyyhyYa",".hyeyyyyyyY.","Oyyyyyyyyya.",".yyyyyyyYYa.","..aYYYYYa.Ya","....aYa....a",".....Ya.....",".....Ya.....","....aYYa...."],
 find:["....hhhy....","..hhyhyyhY..",".hyhyyhyyYY.","hyyhyyhyyYYa","hyyhyyhyyYYa","yyyhyyhyyYaa",".yyhyyhyYYa.","..yyyyyYYa..","...ayYYaa...","....yYYa....","....yYYa....","...aYYYYa..."],
 animal:["....hyy.....","...hyyyy....","...yeyyy....","..Oyyyyy....","...yyyyyY...","...hyyyyYY..","..hyyhhyYYa.","..yyyhyyYYaa","..yyyyyyYa..","...yyyyYa...","....aYYa....","....a..a....","...aaa.aaa.."],
 clue:["..hhhhhhhh..",".hyyyyyyyyY.",".aYYYYYYYYa.","..hyyyyyyY..","..hyaaaayY..","..hyyyyyyY..","..hyaaayyY..","..hyyyrrYY..","..hyyrrrrY..","..hyyrRrrY..",".hyyyyrrYYY.",".aYYYYYYYYa.","..aaaaaaaa.."],
 req:["..hh...hh..",".hyyh.hyyY.","hyhyyhyyyYa","hyyyyyyyyYa","hyyyyyyyyYa",".yyyyyyyYa.","..yyyyyYa..","...yyyYa...","....yYa....",".....a....."],
 ore:[".....w......","....wuU.....","..c.wuU.....",".cuUwuUU.c..",".cuUwuUU.uU.",".cuUwuuUwuU.",".cuUwuuUwuU.",".cuUwuuUwuU.","hyyyyyyyyyYa",".yyyyyyyYYa."],
 base:["..bbbbbbbbbb..","..bbbppppbbb..","..BBBppppBBB..","..BBBBBBBBBB..","bbbbbbbbbbbbbb","BBBBBBBBBBBBBB"]
};
const TRC={crop:'#6cc36b',fish:'#79cff2',find:'#ffa6c4',animal:'#f59a3c',clue:'#e9dcff',ore:'#b48ae6',req:'#ef5b63'};
const GOLD={h:'#fff4c2',y:'#ffd75e',Y:'#d9a536',a:'#9a6e22',e:'#4a3428',O:'#c96f22',r:'#ef5b63',R:'#b33845',w:'#ffffff',c:'#c9b6ff',u:'#9a7ae0',U:'#6a4cb0'};
function trophySpr(k){const f=outlineSpr(A131[k],GOLD),b=outlineSpr(A131.base,{b:'#a8744c',B:'#6e4a32',p:TRC[k]}),W=Math.max(f.width,b.width),c=mk(W,f.height+b.height-1),x=c.getContext('2d');
  x.drawImage(b,(W-b.width)>>1,f.height-1);x.drawImage(f,(W-f.width)>>1,0);return c}
const STC=[null,['#e0915a','#a85e2e'],['#e4e8f0','#9aa1b0'],['#ffd75e','#c9962e'],['#ffd75e','#c9962e']];
function stampSpr(tier,icon){const N=26,c=mk(N,N),x=c.getContext('2d');
  if(!tier){x.fillStyle='rgba(74,52,40,.35)';for(let i=0;i<N;i+=2){x.fillRect(i,0,1,1);x.fillRect(i,N-1,1,1);x.fillRect(0,i,1,1);x.fillRect(N-1,i,1,1)}
    if(icon){x.globalAlpha=.25;x.drawImage(icon,(N-icon.width)>>1,(N-icon.height)>>1)}return c}
  const [Lc,D]=STC[tier];x.fillStyle=Lc;x.fillRect(1,1,N-2,N-2);
  for(let i=1;i<N-1;i+=3){x.clearRect(i+1,0,1,1);x.clearRect(i+1,N-1,1,1);x.clearRect(0,i+1,1,1);x.clearRect(N-1,i+1,1,1)}
  x.fillStyle=Lc;for(let i=2;i<N-2;i++){if(i%3===2)continue;x.fillRect(i,0,1,1);x.fillRect(i,N-1,1,1);x.fillRect(0,i,1,1);x.fillRect(N-1,i,1,1)}
  x.fillStyle=D;x.fillRect(3,3,N-6,1);x.fillRect(3,N-4,N-6,1);x.fillRect(3,3,1,N-6);x.fillRect(N-4,3,1,N-6);
  x.fillStyle='#fff8ef';x.fillRect(4,4,N-8,N-8);
  if(icon)x.drawImage(icon,(N-icon.width)>>1,(N-icon.height)>>1);
  if(tier===4){const R=['#ef5b63','#f59a3c','#6cc36b','#79cff2','#b48ae6'];for(let i=0;i<N-6;i++){x.fillStyle=R[i%5];x.fillRect(3+i,3,1,1);x.fillRect(3+i,N-4,1,1)}}
  return c}

// ---- หมวดแร่และอัญมณี ----
const ORE=[['coal',['ขุดได้ในเหมืองทุกชั้น','Found on every mine floor']],['cuore',['เหมืองชั้น 1–40','Mine floors 1–40']],['feore',['เหมืองชั้น 41–80','Mine floors 41–80']],['auore',['เหมืองชั้น 81–120','Mine floors 81–120']],
  ['crystal',['ผลึกในเหมืองชั้นลึก','Crystals deep in the mine']],['gem',['หายากมาก · เหมืองชั้นลึก หรือน้องขุดเจอ','Very rare · deep in the mine, or dug up by your pet']],
  ['cubar',['หลอมแร่ทองแดงในเตาหลอม','Smelt copper ore']],['febar',['หลอมแร่เหล็กในเตาหลอม','Smelt iron ore']],['aubar',['หลอมแร่ทองในเตาหลอม','Smelt gold ore']],
  ['jbrooch',['ทำเครื่องประดับจากแท่งทองแดง','Make jewelry from copper bars']],['jring',['ทำเครื่องประดับจากแท่งเหล็ก','Make jewelry from iron bars']],['jneck',['ทำเครื่องประดับจากแท่งทอง','Make jewelry from gold bars']]].filter(o=>MAT[o[0]]&&MSP[o[0]]);
const ORES=ORE.map(o=>o[0]),OREH={};ORE.forEach(o=>OREH[o[0]]=o[1]);
const CK=['crop','fish','find','animal','clue','ore','req'];
const CS={crop:['ผัก','Crop'],fish:['ปลา','Fish'],find:['ของเก็บ','Finds'],animal:['สัตว์','Animal'],clue:['เบาะแส','Clue'],ore:['แร่','Ore'],req:['คำขอ','Request']};
const CN={crop:['ผัก','Crops'],fish:['ปลา','Fish'],find:['ของที่เก็บได้','Finds'],animal:['สัตว์','Animals'],clue:['เบาะแส','Clues'],ore:['แร่และอัญมณี','Ores & gems'],req:['คำขอจากเพื่อน','Friend requests']};
const RQN=3,rqBy=id=>(S.rq&&S.rq.by&&S.rq.by[id])||0;
const ids=k=>k==='req'?Object.keys(NPCH):k==='ore'?ORES:(k==='crop'?CROPS:k==='fish'?FISHES:k==='find'?FINDS:k==='animal'?ANIMALS:CLUES).map(o=>o.id);
const has=id=>found(id);
const cnt=k=>{const a=ids(k);return [a.filter(k==='req'?(id=>rqBy(id)>=RQN):has).length,a.length]};
const tierOf=k=>{const [n,t]=cnt(k);if(!t)return 0;return n>=t?4:Math.min(3,Math.floor(n/t*4))};
const REW=[null,{fert:3},{gem:1},{gem:2}];

// ---- ถ้วยรางวัล (ของวาง) ----
const O_TR0=164,TRO={},TRS={};
CK.forEach((k,i)=>{const o=k==='req'?108:O_TR0+i,t='tr_'+k,id='k_'+t,th='ถ้วยรางวัล'+CN[k][0],en=CN[k][1]+' trophy';TRS[t]=trophySpr(k);TRO[t]=o;
  KIT[id]={t,n:1,th,en,need:{},use:[`ได้จากการสะสม${CN[k][0]}ครบทุกอย่างในสมุด`,`Earned by collecting every ${CN[k][1].toLowerCase()} in your journal`]};KITT[t]=id;KITO[o]=t;BLOCK[o]=1;
  MAT[id]=Object.assign(MAT[id]||{},{id,th,en,cat:'kit',kit:1});MSP[id]=TRS[t];SP['t_'+t]=TRS[t];
  if(!TOOLS.some(x=>x.id===t))TOOLS.splice(TOOLS.findIndex(t2=>t2.id==='erase'),0,{id:t,th:'ถ้วย'+CS[k][0],en:CS[k][1]+' cup',need:id});TOOLC[t]='#ffd75e';MCOL[o]='#ffd75e'});
{const a9=applyTool;applyTool=function(tool,x,y,st){if(!TRO[tool])return a9.apply(this,arguments);
  if(!PM.place||!inb(x,y)||kitN(tool)<1)return false;const i=x+y*MW;if(st.has(i))return false;const m=MAP[i],o=OBJ[i];
  if(m===SEA||m===WATER||(o&&!GRASSO(o)&&o!==O_DECK)||isFace(x,y))return false;st.set(i,[MAP[i],HGT[i],OBJ[i]]);OBJ[i]=TRO[tool];
  S.kit[tool]--;const kd=st.kd||(st.kd={});kd[tool]=(kd[tool]||0)-1;return true}}
{const d11=drawObj11;drawObj11=function(x,y,o,list,Lt){if((o<O_TR0||o>O_TR0+5)&&o!==108)return d11.apply(this,arguments);const X=x*TS+8,Y=y*TS,s=TRS[KITO[o]];
  list.push([Y+12,()=>{castShadow(X,Y+14,s.width-2,3,Lt);ds(s,X,Y+15);if(Math.sin(T*1.7+x*3+y)>.96){g.fillStyle='rgba(255,255,255,.9)';g.fillRect(X-2+((x*7)%5),Y+15-s.height+3,1,1)}}])}}

{const se=strokeEnd;strokeEnd=function(c){const tool=PM.tool,st=PM.stroke;se.apply(this,arguments);if(PM.place&&TRO[tool]&&st&&st.kd&&st.kd[tool])toast(L('วางถ้วยรางวัลแล้ว!','Trophy placed!'),1800)}}
// ---- สถานะ ----
function col(){if(!S.col){S.col={sn:{},st:{},cl:{}};if(S.found)for(const id in S.found)S.col.sn[id]=1;
    for(const id of ORES)if(inv(id)>0){S.found=S.found||{};S.found[id]=1;S.col.sn[id]=1}
    for(const k of CK)S.col.st[k]=tierOf(k)}
  return S.col}
let busy=0;
function colCheck(){if(busy||!S||!S.look)return;busy=1;try{const C=col();
  for(const k of CK){const t=tierOf(k);if(t>(C.st[k]||0)){C.st[k]=t;sfx('pop');
    toast(t===4?L(`สะสม${CN[k][0]}ครบแล้ว! ไปรับถ้วยรางวัลในสมุด`,`${CN[k][1]} complete! Collect your trophy in the journal`):L(`ได้แสตมป์ใหม่ในสมุด · ${CN[k][0]}`,`New stamp in your journal · ${CN[k][1]}`),2600)}}}finally{busy=0}}
{const s0=save;save=function(){colCheck();return s0.apply(this,arguments)}}
{const a0=addInv;addInv=function(id,n){a0.apply(this,arguments);if(n>0&&OREH[id]&&!(S.found&&S.found[id])){S.found=S.found||{};S.found[id]=1}}}
function claim(k,t){const C=col();C.cl[k]=C.cl[k]||{};if(C.cl[k][t]||(C.st[k]||0)<t)return;C.cl[k][t]=1;sfx('ok');
  if(t===4){const tt='tr_'+k;S.kit=S.kit||{};S.kit[tt]=(S.kit[tt]||0)+1;S.found=S.found||{};S.found['k_'+tt]=1;$('ptools').dataset.built='';
    dialog(`<div class="letter"><img src="${bigURL(TRS[tt],5)}" alt=""><b>${L('ถ้วยรางวัล'+CN[k][0],CN[k][1]+' trophy')}</b><p>${L('สะสมครบทุกอย่างแล้ว! เปิดโหมดวางของ แล้ววางถ้วยโชว์บนเกาะได้เลย','You collected them all! Open place mode and show it off on your island')}</p></div>`,[[t2('ok'),'w',null],[L('วางเลย','Place it'),'y',()=>placeMode(tt)]])}
  else{const r=REW[t];for(const m in r)gainMat(m,r[m],P.x,P.y);toast(L('ได้รับ ','Got ')+Object.keys(r).map(m=>nm(MAT[m])+' ×'+r[m]).join(L(' · ',', ')),2200)}
  save();refreshSheet()}
const t2=k=>t(k);

// ---- ภาพแสตมป์ ----
const ICN={crop:()=>ISP.carrot,fish:()=>ISP.mackerel,find:()=>ISP.shell,animal:()=>ISP.frog,clue:()=>ISP.note1,ore:()=>MSP.gem,req:()=>HRS.full};
const SU={};const stURL=(k,t)=>SU[k+t]||(SU[k+t]=bigURL(stampSpr(t,ICN[k]()),3));
function stampRow(k){const C=col(),[n,tot]=cnt(k),st=C.st[k]||0,cl=C.cl[k]||{};let h=`<div class="cst">`;
  for(let t=1;t<=4;t++){const got=st>=t,can=got&&!cl[t];
    h+=`<div class="${can?'can':''}"><img src="${stURL(k,got?t:0)}" alt="">${can?`<button class="btn y" data-cst="${k}:${t}">${L('รับ','Claim')}</button>`:`<small>${t*25}%</small>`}</div>`}
  return h+`<div class="cstn"><small>${st>=4?L('ครบแล้ว!','Complete!'):L(`อีก ${Math.ceil(tot*(st+1)/4)-n} อย่างได้แสตมป์ถัดไป`,`${Math.ceil(tot*(st+1)/4)-n} more for the next stamp`)}</small></div></div>`}
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('[data-cst]');if(!b)return;e.stopPropagation();const [k,t]=b.dataset.cst.split(':');claim(k,+t)},true);

// ---- ป้าย "ใหม่" ----
const NEWNOW=new Set();
const isNew=id=>has(id)&&!col().sn[id];
function badge(h,list){let j=0;return h.replace(/<div class="card ([^"]*)">/g,(a,c)=>{const o=list[j++];if(!o)return a;const id=o.id||o;
  if(isNew(id))NEWNOW.add(id);if(NEWNOW.has(id)){col().sn[id]=1;return `<div class="card ${c}"><i class="nwb">${L('ใหม่','New')}</i>`}return a})}
const canAny=()=>{const C=col();return CK.some(k=>{const st=C.st[k]||0,cl=C.cl[k]||{};for(let t=1;t<=st;t++)if(!cl[t])return true;return false})};
const tabNew=k=>k==='rew'?canAny():k==='isle'||k==='req'?false:ids(k).some(isNew);

// ---- หน้าแร่ / ตามเกาะ ----
function oreHTML(){let h=`<div class="note">${L('แร่ อัญมณี และของจากเหมือง','Ores, gems and mine treasures')}</div><div class="cards">`;
  for(const id of ORES){const f=has(id);h+=`<div class="card ${f?'':'un'}"><img src="${f?bigURL(MSP[id],4):matSil(id,4)}" alt=""><b>${f?nm(MAT[id]):'???'}</b><small>${f?L('มีอยู่ ','Have ')+'× '+inv(id):L(...OREH[id])}</small></div>`}
  return h+'</div>'}
const ICN2=id=>{try{return iconOf(id,4)}catch(e){return bigURL(MSP[id],4)}};
function isleHTML(){let h=`<div class="note">${L('ของที่ค้นพบได้บนแต่ละเกาะ','What you can discover on each island')}</div>`;
  for(const I of ISLES){const its=isleItems(I.id);if(!its.length)continue;const been=I.id==='home'||(S.visited&&S.visited[I.id]),n=its.filter(o=>has(o.id)).length;
    h+=`<div class="ish"><b>${been?nm(I):'???'}</b><small>${been?`${n} / ${its.length}${n===its.length?' ✓':''}`:L('ยังไม่เคยไป','Not visited yet')}</small></div>`;
    if(!been)continue;h+=`<div class="cards isc">`;
    for(const o of its){const f=has(o.id);h+=`<div class="card ${f?'':'un'}"><img src="${f?ICN2(o.id):silURL(o.id,4)}" alt=""><b>${f?nm(o):'???'}</b>${f||!o.hint?'':`<small>${L(...o.hint)}</small>`}</div>`}
    h+='</div>'}
  return h}

function rewHTML(){let h=`<div class="note">${L('สะสมครบ 25 / 50 / 75 / 100% ของแต่ละหมวด ได้แสตมป์และของขวัญ · ครบหมวด = ถ้วยรางวัล','Reach 25 / 50 / 75 / 100% of a page for a stamp and a gift · complete a page for a trophy')}</div>`;
  for(const k of CK){const [n,tot]=cnt(k);h+=`<div class="rwr"><div class="rwh"><img src="${tabIc(k)}" alt=""><b>${L(...CN[k])}</b><small>${n} / ${tot}</small></div>${stampRow(k)}</div>`}
  return h}
function reqHTML(){const [n,tot]=cnt('req');let h=`<div class="note">${L(`ช่วยเพื่อนแต่ละคนครบ ${RQN} ครั้ง = เก็บได้ 1 ช่อง · ${n} / ${tot}`,`Help each friend ${RQN} times to fill their card · ${n} / ${tot}`)}</div><div class="cards">`;
  for(const id of ids('req')){const N=NPCH[id];let met=false;try{met=id==='d1'?!!dwS('d1').met:!!hrS(id).met}catch(e){}const c=Math.min(RQN,rqBy(id));
    h+=`<div class="card ${met?'':'un'}"><img src="${met?bigURL(N.img(),3):icon('qm',3)}" alt=""><b>${met?hrNm(id):'???'}</b><small>${met?(c>=RQN?'✓ ':'')+c+' / '+RQN:L('ยังไม่รู้จัก','Not met yet')}</small></div>`}
  return h+'</div>'}
// ---- ต่อเข้าสมุด ----
const XT=()=>`<button class="btn ${bookTab==='ore'?'y':'w'}" data-tab="ore">${L('แร่','Ores')}</button><button class="btn ${bookTab==='isle'?'y':'w'}" data-tab="isle">${L('ตามเกาะ','Islands')}</button><button class="btn ${bookTab==='req'?'y':'w'}" data-tab="req">${L('คำขอ','Requests')}</button><button class="btn ${bookTab==='rew'?'y':'w'}" data-tab="rew">${L('รางวัล','Rewards')}</button>`;
const addTabs=h=>h.replace(/(<div class="tabs">[\s\S]*?)(<\/div>)/,(a,b,c)=>b+XT()+c);
const LST={crop:()=>CROPS,fish:()=>FISHES,find:()=>FINDS,animal:()=>ANIMALS};
{const l0=logHTML;logHTML=function(){if(bookTab==='ore'||bookTab==='isle'||bookTab==='rew'||bookTab==='req'){const k=bookTab;bookTab='crop';let h=l0();bookTab=k;
    h=h.replace(/<div class="tabs">[\s\S]*$/,m=>m.match(/<div class="tabs">[\s\S]*?<\/div>/)[0].replace(/btn y" data-tab="crop"/,'btn w" data-tab="crop"'));
    return addTabs(h)+(k==='ore'?`<div class="note">${cnt('ore').join(' / ')}</div>`+oreHTML():k==='rew'?rewHTML():k==='req'?reqHTML():isleHTML())}
  let h=addTabs(l0());
  if(LST[bookTab])h=badge(h,LST[bookTab]());return h}}
{const f0=logHTMLf;logHTMLf=function(){return addTabs(f0())}}
{const b0=bookHTML;bookHTML=function(){let h=b0();if(bookMode!=='log')return h;
  if(bookTab==='ore')h=badge(h,ORES);
  return h.replace(/data-tab="([a-z]+)"/g,(a,k)=>tabNew(k)&&k!==bookTab?a+' data-nd="1"':a)}}
{const ti=tabIc;tabIc=function(k){if(k==='ore')return bigURL(MSP.gem,2);if(k==='rew')return bigURL(TRS.tr_crop,2);if(k==='req')return bigURL(HRS.full,2);if(k==='isle'){try{return iconOf('fullmap',2)}catch(e){return icon('qm',2)}}return ti.apply(this,arguments)}}
{const st=document.createElement('style');st.textContent=`.cst{display:flex;gap:6px;align-items:flex-start;margin:6px 0 8px;flex-wrap:wrap}.cst>div{display:flex;flex-direction:column;align-items:center;font-size:11px;gap:2px}
.cst img{width:52px;height:52px;image-rendering:pixelated}.cst .btn{padding:2px 8px;font-size:12px;min-height:0}.cst>div>small,.cst>div>.btn{height:22px;line-height:18px;display:flex;align-items:center}
@keyframes cstb{0%,100%{transform:translateY(0)}50%{transform:translateY(-3px)}}.cstn{flex-basis:100%;flex-direction:row!important;align-items:baseline!important;gap:8px!important;margin-left:2px}.cstn small{opacity:.8}
.card{position:relative}.nwb{position:absolute;top:2px;right:2px;background:#ef5b63;color:#fff;font-size:10px;line-height:14px;border-radius:7px;padding:0 5px;font-style:normal;z-index:1}
[data-nd]{position:relative}[data-nd]::after{content:'';position:absolute;top:3px;right:3px;width:8px;height:8px;border-radius:50%;background:#ef5b63;box-shadow:0 0 0 2px #fff8ef}
.rwr{background:#fff8ef;border:2px solid rgba(74,52,40,.15);border-radius:12px;padding:6px 8px 2px;margin:6px 0}.rwh{display:flex;align-items:center;gap:6px}.rwh img{width:24px;height:24px;image-rendering:pixelated}.rwh small{margin-left:auto;font-weight:700}.rwr .cst{margin:4px 0}.rwr .cst img{width:52px;height:52px}.ish{display:flex;justify-content:space-between;align-items:baseline;margin:10px 2px 4px;border-bottom:2px dashed rgba(74,52,40,.2);padding-bottom:2px}.isc .card small{font-size:10px}`;document.head.appendChild(st)}

window.__g131={icsz:()=>Object.fromEntries(CK.map(k=>[k,ICN[k]().width+'x'+ICN[k]().height])),pm:id=>placeMode(id),A131,trophySpr,stampSpr,ORES,CK,cnt,tierOf,col,colCheck,claim,TRO,TRS,stampRow,isNew,NEWNOW,oreHTML,isleHTML};
}
