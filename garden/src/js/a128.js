/* ===== a128 · ความผูกพันกับน้อง (m83) · แต้มขึ้นอย่างเดียว ไม่ลด · ได้จาก ลูบหัว (วันละ 5) ป้อนอาหาร (วันละ 12) ของเล่นน้อง (ชิ้นละ 3 ต่อวัน)
   ขั้น 1 ท่าดีใจ · 2 ปลอกคอเลือกสี · 3 ไปเกาะอื่นด้วยกัน · 4 ดมหาของหายาก เกาะละ 1 ต่อวัน · 5 จุดขุดลับ (พลั่ว) + มงกุฎดอกไม้
   ของเล่นในสมุดสร้าง (หมวดตกแต่ง · วางที่เกาะบ้าน · เดินทับได้): O 160 ลูกบอล · 161 กระดูก · 162 ชาม · 163 ที่นอน (กลางคืนน้องไปนอน) ===== */
{
const BL=[0,15,45,90,150,240];
const COLS=[['#e0505a','แดง','Red'],['#4f8fd8','ฟ้า','Blue'],['#58b04c','เขียว','Green'],['#9a62d0','ม่วง','Purple'],['#f0a030','ส้ม','Orange']];
const O_PBALL=160,O_PBONE=161,O_PBOWL=162,O_PBED=163;
const BND={pend:null,go:null,hold:0,q:null,dig:null,scn:null,ht:0};
const pn=()=>S.pet.name;
function BD(){if(!S.bond)S.bond={xp:Math.min(40,((S.pats||0)/4|0)+(S.fedPet||0)*2),col:0,crown:0,sp:{}};const b=S.bond,k=dayKey();if(b.dk!==k){b.dk=k;b.dp=0;b.df=0;b.dt={}}if(!b.sp)b.sp={};return b}
function bLv(){if(!S||!S.pet)return 0;const x=BD().xp;let l=0;for(let i=1;i<BL.length;i++)if(x>=BL[i])l=i;return l}
const isle=()=>SCN!=='home'&&SCN!=='sea'&&SCN!=='mine';
window.__bondGo=()=>!!(S&&S.pet&&bLv()>=3&&SCN!=='mine');
const hearts=(l,s)=>[0,1,2,3,4].map(i=>`<img src="${icon('heart',s||2)}" alt="" style="opacity:${i<l?1:.22}">`).join('');
const LVT=[null,
  ['ท่าดีใจ','Happy jump','{n} กระโดดดีใจทุกครั้งที่ลูบหัว ป้อนอาหาร หรือเล่นด้วยกัน','{n} hops for joy whenever you pat, feed or play together'],
  ['ปลอกคอ','Collar','{n} ได้ปลอกคอแล้ว · เลือกสีได้ (แตะที่น้อง แล้วแตะแถบหัวใจ)','{n} got a collar · pick its colour (tap your pet, then the hearts)'],
  ['ไปเที่ยวด้วยกัน','Adventure buddy','{n} ขึ้นเรือไปเกาะอื่นด้วยกันได้แล้ว · ช่วยดมหาของที่ยังไม่เคยเจอ','{n} can now sail with you to other islands and sniff out new finds'],
  ['จมูกไว','Keen nose','บนเกาะอื่น {n} จะดมหาของหายากให้ เกาะละ 1 ชิ้นต่อวัน','On other islands {n} sniffs out one rare find per island each day'],
  ['นักล่าสมบัติ','Treasure hunter','{n} หาจุดขุดลับบนเกาะอื่นได้ (ใช้พลั่วขุด) · ได้มงกุฎดอกไม้ด้วย','{n} finds secret dig spots on other islands (dig with a shovel) · and earns a flower crown']];
const lvTx=l=>L(LVT[l][2],LVT[l][3]).replace('{n}',pn());

/* ---------- ภาพ: ปลอกคอ ป้าย มงกุฎ ทับบนภาพน้อง ---------- */
const CR=[[4,1,'1'],[5,0,'2'],[6,1,'3'],[7,0,'2'],[8,0,'3'],[9,1,'2'],[10,0,'3'],[11,1,'1']];
const MOD={s:{c:[[9,6],[10,6],[11,6]],t:[10,7],r:[[9,2,'1'],[10,1,'2'],[11,2,'3'],[12,1,'2'],[13,2,'1']]},
  d:{c:[[5,6],[6,6],[7,6],[8,6],[9,6],[10,6]],t:[7,7],r:CR},u:{c:[[5,5],[6,5],[7,5],[8,5],[9,5],[10,5]],t:null,r:CR}};
function modG(G,d){const b=S.bond,l=bLv(),m=MOD[d];G=G.map(r=>Array.isArray(r)?r.slice():String(r).split(''));
  if(l>=2&&b.col>=0){for(const [x,y] of m.c)if(G[y]&&G[y][x]&&G[y][x]!=='.')G[y][x]='Q';if(m.t&&G[m.t[1]])G[m.t[1]][m.t[0]]='4'}
  if(l>=5&&b.crown)for(const [x,y,c] of m.r)if(G[y])G[y][x]=c;return G}
{const bp=buildPet;buildPet=function(){bp.apply(this,arguments);try{if(!S||!S.pet||bLv()<2)return;const B=BREED[S.pet.breed]||BREEDS[0];
  const pal=Object.assign({},petPal(B),{Q:COLS[Math.max(0,S.bond.col)][0],'4':'#f5c542','1':'#58b04c','2':'#e0505a','3':'#f5d04a'});
  for(const d of['s','d','u'])for(let f=0;f<3;f++)PETS[d+f]=outlineSpr(modG(petWalkGrid(B,d,f),d),pal);
  for(let f=0;f<3;f++)PETS['l'+f]=flip(PETS['s'+f]);
  PETS.db=outlineSpr(modG(petWalkGrid(B,'d',2,1),'d'),pal);PETS.sb=outlineSpr(modG(petWalkGrid(B,'s',2,1),'s'),pal);PETS.lb=flip(PETS.sb)}catch(e){}}}

/* ---------- แต้ม · ขึ้นขั้น ---------- */
function jump(){if(bLv()<1||pet.x<0)return;pet.jmp=.75;pet.hop=0;BND.ht=1}
function bondAdd(n){if(!S||!S.pet||n<=0)return;const l0=bLv();BD().xp+=n;const l1=bLv();save();if(l1>l0)setTimeout(()=>lvUp(l1),1100)}
function lvUp(l){if(l>=2&&S.bond.col<0)S.bond.col=0;if(l>=5)S.bond.crown=1;buildPet();save();jump();sfx('found');
  for(let k=0;k<6;k++)part('heart',pet.x+(k%3-1)*7,pet.y-14,{vy:-18-k*4,vx:(k%3-1)*7,life:1.5});
  const go=()=>dialog(`<div class="found"><small>${L('ความผูกพัน','Bond')} · ${L('ขั้น','Level')} ${l}</small><div class="bhrt">${hearts(l,3)}</div><img src="${bigURL(PETS.d2,5)}" alt=""><b>${L(LVT[l][0],LVT[l][1])}</b><p>${lvTx(l)}</p></div>`,
    [[t('ok'),'y',l===2?()=>setTimeout(bondDlg,150):null]]);
  if(dlgOpen)setTimeout(go,1500);else go()}

/* ---------- หน้าความผูกพัน (แตะแถบหัวใจตอนแตะน้อง) ---------- */
function bondDlg(){const b=BD(),l=bLv(),nx=BL[l+1];
  let h=`<div class="found bnd2"><small>${L('ความผูกพันกับ','Bond with ')}${escH(pn())}</small><div class="bhrt">${hearts(l,3)}</div><img src="${bigURL(PETS.d2,5)}" alt="">
    <p>${nx?L(`อีก ${nx-b.xp} แต้มถึงขั้นถัดไป`,`${nx-b.xp} more to the next level`):L('ผูกพันเต็มที่แล้ว!','Best friends forever!')}</p>
    <p><small>${L(`วันนี้ · ลูบหัว ${b.dp}/5 · ป้อนอาหาร ${b.df}/12 · ของเล่น ${Object.keys(b.dt).length}/4`,`Today · pats ${b.dp}/5 · food ${b.df}/12 · toys ${Object.keys(b.dt).length}/4`)}</small></p>`;
  if(l>=2){h+=`<div class="bcol"><button data-bcol="-1" class="${b.col<0?'on':''}" aria-label="${L('ไม่ใส่','None')}">✕</button>${COLS.map((c,i)=>`<button data-bcol="${i}" class="${b.col===i?'on':''}" style="background:${c[0]}" aria-label="${L(c[1],c[2])}"></button>`).join('')}</div>`;
    if(l>=5)h+=`<p><button class="btn ${b.crown?'y':'w'}" data-bcrown="1">${L('มงกุฎดอกไม้','Flower crown')}: ${b.crown?L('ใส่','On'):L('ถอด','Off')}</button></p>`}
  h+=`<div class="blv">${[1,2,3,4,5].map(i=>`<div class="${i<=l?'ok':''}"><b>${i}</b><span><i>${L(LVT[i][0],LVT[i][1])}</i>${i<=l?lvTx(i):L('ยังไม่ปลดล็อก','Locked')}</span></div>`).join('')}</div>
    <p><small>${L('ทำของเล่นน้องได้ในสมุดสร้าง หมวดตกแต่ง','Make pet toys in the build book (decor)')}</small></p></div>`;
  dialog(h,[[t('back'),'w',null]])}
document.addEventListener('click',e=>{const t0=e.target.closest&&e.target.closest('[data-bcol],[data-bcrown],[data-bond]');if(!t0)return;e.stopPropagation();
  if(t0.dataset.bond){hidePetPop();bondDlg();return}
  if(t0.dataset.bcol!=null)S.bond.col=+t0.dataset.bcol;else S.bond.crown=S.bond.crown?0:1;buildPet();save();sfx('pop');bondDlg()},true);
document.head.insertAdjacentHTML('beforeend',`<style>#petpop .bnd{cursor:pointer;display:flex;align-items:center;justify-content:center;gap:1px}#petpop .bnd img{width:12px;height:11px;image-rendering:pixelated}#petpop .bnd span{margin-left:4px}
.bhrt{display:flex;justify-content:center;gap:2px;margin:2px 0 4px}.bhrt img{width:20px;height:17px;image-rendering:pixelated}
.bcol{display:flex;justify-content:center;gap:8px;margin:6px 0}.bcol button{width:30px;height:30px;border-radius:50%;border:2px solid var(--ink);font:inherit;font-weight:700;background:var(--card);padding:0}.bcol button.on{box-shadow:0 0 0 3px #ffd75e}
.blv{text-align:left;margin-top:6px}.blv div{display:flex;gap:8px;align-items:flex-start;padding:4px 0;opacity:.5;font-size:13px;line-height:1.3}.blv div.ok{opacity:1}.blv b{flex:0 0 22px;height:22px;border-radius:50%;background:#f3c6cf;display:flex;align-items:center;justify-content:center}.blv i{display:block;font-style:normal;font-weight:700}</style>`);

/* แตะน้อง: แถบหัวใจบนป๊อปอัป (ไม่มีอาหารก็ขึ้น) */
function popPos(e){const st=$('stage'),r=cv.getBoundingClientRect(),sr=st.getBoundingClientRect();let x=r.left-sr.left+(pet.x-cam.x)/VW*r.width,y=r.top-sr.top+(pet.y-16-cam.y)/VH*r.height;
  const w=e.offsetWidth,h=e.offsetHeight;x=Math.max(w/2+6,Math.min(sr.width-w/2-6,x));y=Math.max(h+6,y);e.style.left=x+'px';e.style.top=y+'px'}
{const p0=petPop;petPop=function(){p0.apply(this,arguments);try{const e=$('petpop');if(!e||!S.pet||pet.x<0)return;const ln=`<div class="tpi bnd" data-bond="1">${hearts(bLv(),1)}<span>${L('ผูกพัน','Bond')}</span></div>`;
  if(e.classList.contains('on')){if(e.classList.contains('seed')||e.querySelector('.bnd'))return;e.insertAdjacentHTML('afterbegin',ln);popPos(e)}
  else{e.innerHTML=ln;e.classList.add('on');popPos(e);clearTimeout(petPop.t);petPop.t=setTimeout(hidePetPop,4000)}}catch(er){}}}

/* ---------- ได้แต้ม: ลูบหัว · ป้อนอาหาร ---------- */
{const pp=patPet;patPet=function(){const n0=S.pats||0;const r=pp.apply(this,arguments);try{if((S.pats||0)>n0){const b=BD();if(b.dp<5){b.dp++;bondAdd(1)}if(!BND.go&&!(BND.hold>0))jump()}}catch(e){}return r}}
{const f0=feedPet;feedPet=function(fid){const had=inv(fid)>0,fav=(PETFAV[S.pet.kind]||[]).includes(fid);const r=f0.apply(this,arguments);
  try{if(had){const b=BD(),gn=Math.min(fav?6:3,12-b.df);if(gn>0){b.df+=gn;bondAdd(gn)}jump()}}catch(e){}return r}}

/* ---------- ของเล่นน้อง (สมุดสร้าง หมวดตกแต่ง) ---------- */
const ART={pball:["..kkkk..",".krrwwk.","krrrwwrk","krrwwrrk","kwwrrrRk","kwrrrRRk",".kRRRRk.","..kkkk.."],
  pbone:[".kk....kk.","kwwkkkkwwk",".kwwwwwwk.","kwwkkkkwwk",".kk....kk."],
  pbowl:["...kkkkkk...","..kOyOyyOk..",".kuuuuuuuuk.","kuwuuuuuuuUk","kUuuuuuuuuUk",".kUUUUUUUUk.","..kkkkkkkk.."],
  pbed:["..kkkkkkkkkkkk..",".kbbbbbbbbbbbbk.","kbBkkkkkkkkkkBbk","kbkppppppppppkbk","kbkpwppppppPpkbk","kbkppppppPPPpkbk","kbBkkkkkkkkkkBbk",".kBBBBBBBBBBBBk.","..kkkkkkkkkkkk.."]};
const TSP={};for(const k in ART)TSP[k]=spr(ART[k],{});
const PLAY=' · '+'เล่นด้วยกันวันละครั้งได้แต้มผูกพัน',PLAYE=' · playing once a day builds your bond';
const TOY=[['pball',O_PBALL,'ลูกบอลของน้อง','Pet ball',{fiber:3},['แตะแล้วน้องจะวิ่งมาเล่นลูกบอล','Tap it and your pet runs over to play']],
  ['pbone',O_PBONE,'กระดูกของเล่น','Chew bone',{wood:2},['แตะแล้วน้องจะมาแทะเล่น','Tap it and your pet comes for a chew']],
  ['pbowl',O_PBOWL,'ชามข้าวน้อง','Pet bowl',{clay:2},['แตะแล้วน้องจะมากินข้าว','Tap it and your pet comes to eat']],
  ['pbed',O_PBED,'ที่นอนน้อง','Pet bed',{fiber:4,wood:2},['แตะแล้วน้องจะมางีบ · กลางคืนน้องชอบมานอนตรงนี้','Tap it for a nap · your pet likes to sleep here at night']]];
const TO={};
for(const [tt,o,th,en,need,use] of TOY){const id='k_'+tt,u=[use[0]+PLAY,use[1]+PLAYE];KIT[id]={t:tt,n:1,th,en,need,use:u};KITT[tt]=id;KITO[o]=tt;TO[tt]=o;
  if(!RECIPES.some(r=>r.id===id)){const r={id,th,en,at:'hand',cc:'deco',cat:'kit',need,use:u,kit:1};RECIPES.push(r);MAT[id]=r}
  MSP[id]=TSP[tt];SP['t_'+tt]=TSP[tt];if(!TOOLS.some(x=>x.id===tt))TOOLS.splice(TOOLS.findIndex(t2=>t2.id==='erase'),0,{id:tt,th,en,need:id});TOOLC[tt]='#ffd1e0'}
MCOL[O_PBALL]='#e0505a';MCOL[O_PBONE]='#fff4dc';MCOL[O_PBOWL]='#8fb8e8';MCOL[O_PBED]='#a8744c';
{const a9=applyTool;applyTool=function(tool,x,y,st){if(!TO[tool])return a9.apply(this,arguments);
  if(!PM.place||!inb(x,y)||kitN(tool)<1)return false;const i=x+y*MW;if(st.has(i))return false;const m=MAP[i],o=OBJ[i];
  if(m===SEA||m===WATER||(o&&!GRASSO(o)&&o!==O_DECK)||isFace(x,y))return false;st.set(i,[MAP[i],HGT[i],OBJ[i]]);OBJ[i]=TO[tool];
  S.kit[tool]--;const kd=st.kd||(st.kd={});kd[tool]=(kd[tool]||0)-1;return true}}
{const d11=drawObj11;drawObj11=function(x,y,o,list,Lt){if(o<O_PBALL||o>O_PBED)return d11.apply(this,arguments);const X=x*TS+8,Y=y*TS;
  const s=TSP[KITO[o]],q=BND.q&&BND.q.x===x&&BND.q.y===y&&o===O_PBALL?Math.round(Math.abs(Math.sin(T*9))*3):0;
  list.push([o===O_PBED?Y+4:Y+10,()=>{castShadow(X,Y+13,s.width-2,3,Lt);ds(s,X,Y+14-q)}])}}
const toyAt=(x,y)=>{const o=inb(x,y)?OBJ[x+y*MW]:0;return o>=O_PBALL&&o<=O_PBED?o:0};
function toyTap(x,y){if(pet.x<0){toast(L(`${pn()} ไม่ได้อยู่ตรงนี้`,`${pn()} isn't here`),1600);return}
  const p=planAdj(x,y);if(p&&p.length){P.path=p;mark={x:x*TS+8,y:y*TS+12,a:1}}BND.pend={x,y};sfx('tap')}
function toyGo(q){const o=toyAt(q.x,q.y);if(!o||pet.x<0)return;const bed=o===O_PBED;
  let p=null;try{p=prPathTo((x,y)=>bed?(x===q.x&&y===q.y):(Math.abs(x-q.x)+Math.abs(y-q.y)===1&&walkable(x,y)),40,'near')}catch(e){}
  if(typeof PR!=='undefined'){PR.path=[];PR.act=''}BND.go={q,o,path:p||[]};pet.alert=.6;sfx(S.pet.kind==='cat'?'meow':'woof')}
function toyMove(dt){const G=BND.go;if(!G.path.length){toyArrive();return}const [tx,ty]=G.path[0];const r=prStep(tx,ty,64,dt);if(r===null){toyArrive();return}if(r)G.path.shift()}
function toyArrive(){const G=BND.go;BND.go=null;const o=G.o,q=G.q,k=KITO[o];BND.q={x:q.x,y:q.y,o};BND.hold=o===O_PBED?4.5:o===O_PBALL?2.6:2.2;BND.ph=0;pet.mode='sit';
  const X=q.x*TS+8,Y=q.y*TS+12;if(o!==O_PBED){pet.dir=Math.abs(X-pet.x)>Math.abs(Y-pet.y)?(X>pet.x?'r':'l'):(Y>pet.y?'d':'u')}else pet.dir='d';
  const b=BD(),fresh=!b.dt[k];if(o!==O_PBED)jump();
  const msg={[O_PBALL]:L(`${pn()} เล่นลูกบอลสนุกมาก!`,`${pn()} is having a ball!`),[O_PBONE]:L(`${pn()} แทะกระดูกอย่างมีความสุข`,`${pn()} happily chews the bone`),
    [O_PBOWL]:L(`${pn()} กินข้าวในชามจนเกลี้ยง`,`${pn()} licks the bowl clean`),[O_PBED]:L(`${pn()} ขดตัวงีบบนที่นอน`,`${pn()} curls up for a nap`)}[o];
  if(fresh){b.dt[k]=1;bondAdd(3);for(let i=0;i<3;i++)part('heart',pet.x+(i-1)*5,pet.y-12,{vy:-18-i*3,vx:(i-1)*5,life:1.1})}
  toast(msg+(fresh?'':L(' · วันนี้เล่นชิ้นนี้แล้ว',' · already played today')),2200)}
function holdTick(dt){const q=BND.q;BND.ph+=dt;
  if(q.o===O_PBALL&&BND.ph>.8){BND.ph=0;pet.jmp=.6;pet.dir=pet.dir==='l'?'r':'l'}
  else if((q.o===O_PBONE||q.o===O_PBOWL)&&Math.random()<dt*3)part('puff',pet.x+(pet.dir==='l'?-6:pet.dir==='r'?6:0),pet.y-3,{c:q.o===O_PBOWL?'#e8c890':'#fff4dc',vy:-6,life:.4})}
function toyEnd(){BND.q=null;BND.hold=0;pet.mode='sit';pet.t=3;if(typeof PR!=='undefined'){PR.act='';PR.path=[];PR.t=2+Math.random()*2}}
// กลางคืน: ถ้ามีที่นอน น้องไปนอนบนที่นอน
{const pk=prPick;prPick=function(){pk.apply(this,arguments);try{if(PR.act!=='nap'||(light().dark||0)<=.45)return;let bi=-1,bd=1e9;
  for(let i=0;i<MW*MH;i++)if(OBJ[i]===O_PBED){const d=Math.hypot((i%MW)*TS+8-pet.x,((i/MW)|0)*TS+12-pet.y);if(d<bd){bd=d;bi=i}}
  if(bi<0||bd<4)return;const bx=bi%MW,by=(bi/MW)|0,p=prPathTo((x,y)=>x===bx&&y===by,60,'near');if(p){PR.path=p;PR.sp=30}}catch(e){}}}
// น้องงีบบนที่นอน: z ลอย
{const df=drawFlyers;drawFlyers=function(){df.apply(this,arguments);if(!BND.q||BND.q.o!==O_PBED||pet.x<0)return;const ph=(T*.6)%1,x=Math.round(pet.x+5+ph*4),y=Math.round(pet.y-14-ph*10);
  g.globalAlpha=1-ph;g.fillStyle='#fff8ef';g.fillRect(x,y,3,1);g.fillRect(x+1,y+1,1,1);g.fillRect(x,y+2,3,1);g.globalAlpha=1}}

/* ---------- ขั้น 4–5: เกาะอื่น ดมหาของหายาก · จุดขุดลับ ---------- */
const RARE=[['resin',20],['cuore',18],['feore',14],['coral',10],['honey',10],['auore',8],['crystal',6],['gem',3]];
const DIGP=[['clay',3],['pebble',4],['cuore',2],['feore',2],['auore',1],['crystal',1],['resin',2]];
const pickW2=a=>{let s=0;for(const [,w] of a)s+=w;let r=Math.random()*s;for(const [id,w] of a){r-=w;if(r<0)return id}return a[0][0]};
function spotsMake(){if(!isle()||bLv()<4||!window.__bondGo())return;const b=BD(),k=dayKey();let s=b.sp[SCN];if(s&&s.d===k)return;s=b.sp[SCN]={d:k,L:[]};
  const sx=Math.floor(SPAWN[0]/TS),sy=Math.floor(SPAWN[1]/TS);let rs=[];try{rs=reachSet(sx,sy).filter(i=>!OBJ[i]&&(MAP[i]===GRASS||MAP[i]===SAND||MAP[i]===PATH)&&Math.hypot(i%MW-sx,((i/MW)|0)-sy)>6&&!dropsHere().some(d=>d.x+d.y*MW===i))}catch(e){}
  for(const kk of bLv()>=5?['r','g']:['r']){const c=rs.filter(i=>s.L.every(o=>Math.hypot(o.x-i%MW,o.y-((i/MW)|0))>8));if(!c.length)break;const i=c[(Math.random()*c.length)|0];s.L.push({k:kk,x:i%MW,y:(i/MW)|0,st:0})}save()}
const spotsHere=()=>{const s=S.bond&&S.bond.sp&&S.bond.sp[SCN];return s&&s.d===dayKey()?s.L:[]};
{const st0=sniffTarget;sniffTarget=function(){const r=st0.apply(this,arguments);if(r||!isle()||bLv()<4)return r;try{if(petSick())return null}catch(e){}
  const ph=hgt(Math.floor(P.x/TS),Math.floor(P.y/TS));for(const s of spotsHere()){if(s.st)continue;const x=s.x*TS+8,y=s.y*TS+12;if(Math.hypot(x-P.x,y-P.y)<140&&hgt(s.x,s.y)===ph)return {x:s.x,y:s.y,id:'_bs',bs:s}}return null}}
{const pa=petArrive;petArrive=function(){const d=pet.sniffD;if(!d||!d.bs)return pa.apply(this,arguments);pet.sniffD=null;const s=d.bs;pet.alert=2.6;pet.dir='d';sfx(S.pet.kind==='cat'?'meow':'woof');jump();
  const X=s.x*TS+8,Y=s.y*TS+8;for(let k=0;k<8;k++)part('spark',X+(Math.random()*12-6),Y+Math.random()*6,{vy:-12,life:.8});
  if(s.k==='r'){const id=pickW2(RARE);s.st=2;dropsHere().push({id,x:s.x,y:s.y,sn:1});toast(L(`${pn()} ดมเจอของหายาก!`,`${pn()} sniffed out something rare!`),2600)}
  else{s.st=1;toast(L(`${pn()} ตะกุยดินตรงนี้… มีอะไรฝังอยู่! ใช้พลั่วขุดดู`,`${pn()} is pawing at the ground… something's buried! Dig with a shovel`),3200)}save()}}
const MOUND=spr(["....kkkkk....","..kknnhnnkk..",".knhhnnnnnYk.","knnnhnnnnYYYk",".kkkkkkkkkkk."],Object.assign({},PAL,{n:'#b0865a',h:'#cfa476',Y:'#8a6440'}));
{const dd=drawDrops;drawDrops=function(){dd.apply(this,arguments);if(!isle())return;for(const s of spotsHere()){if(s.st!==1)continue;const X=s.x*TS+8,Y=s.y*TS+13;if(!inView(X,Y,16))continue;ds(MOUND,X,Y);
  g.fillStyle='#6a4a30';g.fillRect(X-5,Y-8,1,1);g.fillRect(X-3,Y-9,1,1);g.fillRect(X-4,Y-7,2,1);
  if(((T*.8+s.x*.37)%1)<.18){g.fillStyle='#fffbe8';g.fillRect(X+3,Y-9,1,1);g.fillRect(X+2,Y-8,3,1);g.fillRect(X+3,Y-7,1,1)}}}}
function digTap(s){if(!hasTool('shovel')){toast(L('ต้องมีพลั่วก่อนถึงจะขุดได้','You need a shovel to dig'),2200);return}const p=planAdj(s.x,s.y);if(p&&p.length){P.path=p;mark={x:s.x*TS+8,y:s.y*TS+12,a:1}}BND.dig=s;sfx('tap')}
function doDig(s){s.st=2;P.joy=.35;sfx('dig');const X=s.x*TS+8,Y=s.y*TS+8;for(let k=0;k<8;k++)part('sand',X+(Math.random()-.5)*12,Y,{vy:-20-Math.random()*10,vx:(Math.random()-.5)*30,life:.5});
  const got=[];const a=pickW2(DIGP);let b2=pickW2(DIGP);if(b2===a)b2='pebble'===a?'clay':'pebble';
  for(const id of [a,b2]){const n=id==='pebble'||id==='clay'?2+((Math.random()*2)|0):1;gainMat(id,n,X,Y);got.push(nm(MAT[id])+' '+n)}
  if(Math.random()<.08){gainMat('gem',1,X,Y);got.push(nm(MAT.gem)+' 1')}jump();save();
  toast(L(`ขุดเจอ: ${got.join(' · ')}`,`Dug up: ${got.join(', ')}`),2800)}
{const gt=gatherTap;gatherTap=function(tx,ty){try{if(SCN==='home'&&!PM.on){for(const [x,y] of [[tx,ty],[tx,ty+1]])if(toyAt(x,y)){toyTap(x,y);return true}}
  if(isle())for(const s of spotsHere())if(s.st===1&&s.x===tx&&(s.y===ty||s.y===ty+1)){digTap(s);return true}}catch(e){}return gt.apply(this,arguments)}}

/* ---------- ทุกเฟรม ---------- */
{const pu=petUpdate;petUpdate=function(dt){
  if(pet.jmp>0){pet.jmp-=dt;const q=1-Math.max(0,pet.jmp)/.75;pet.jy=Math.round(Math.sin(Math.min(1,q)*Math.PI)*7);if(BND.ht&&q>.4){BND.ht=0;part('heart',pet.x+7,pet.y-20,{vy:-14,life:1})}}else pet.jy=0;
  if(BND.scn!==SCN){BND.scn=SCN;BND.go=null;BND.q=null;BND.hold=0;BND.pend=null;BND.dig=null;try{if(S&&S.pet)spotsMake()}catch(e){}}
  if(BND.pend&&!P.path.length){const q=BND.pend;BND.pend=null;if(Math.hypot(q.x*TS+8-P.x,q.y*TS+12-P.y)<30)toyGo(q)}
  if(BND.dig&&!P.path.length){const s=BND.dig;BND.dig=null;if(s.st===1&&Math.hypot(s.x*TS+8-P.x,s.y*TS+12-P.y)<30)doDig(s)}
  if(BND.go&&SCN==='home'){if(pet.alert>0)pet.alert-=dt;toyMove(dt);return}
  if(BND.hold>0&&BND.q&&SCN==='home'){BND.hold-=dt;holdTick(dt);if(BND.hold<=0||Math.hypot(P.x-pet.x,P.y-pet.y)>200)toyEnd();return}
  return pu.apply(this,arguments)}}
try{if(S&&S.pet&&Object.keys(PETS).length&&bLv()>=2)buildPet()}catch(e){}
window.__g128={BL,BND,BD,bLv,bondAdd,bondDlg,lvUp,TO,TOY,spotsMake,spotsHere,toyGo,doDig,COLS,MOD,TSP,PETS,feed:f=>feedPet(f),tap:(x,y)=>gatherTap(x,y),rebuild:()=>buildPet()};
}
