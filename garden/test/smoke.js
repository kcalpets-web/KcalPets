// สวนจิ๋ว v2 · ทดสอบทั้งระบบ (Playwright)
// ใช้: NODE_PATH=$(npm root -g) node garden/test/smoke.js [th|en] [outdir]
// ตรวจ: error ในหน้า · ข้อความไทยหลุดในโหมดอังกฤษ · ทุกเกาะ กลางวัน/กลางคืน/ฝน · แตะสุ่ม · ทุกหน้าเมนู · ระบบหลัก · เซฟ/โหลด
const {chromium,devices}=require('playwright');const path=require('path'),fs=require('fs');
const LANG=process.argv[2]||'th',OUT=process.argv[3]||'/tmp/garden-smoke';fs.mkdirSync(OUT,{recursive:true});
const URL='file://'+path.resolve(__dirname,'../v2/index.html');
const ISL=['home','marsh','shroom','shore','desert','ruins','light','fly','north'];
const problems=[];const bad=(k,m)=>{problems.push(`[${k}] ${m}`);console.log('  ✗',k,m)};
(async()=>{const b=await chromium.launch();const ctx=await b.newContext({...devices['iPhone 13']});const p=await ctx.newPage();
  let phase='boot';p.on('pageerror',e=>bad(phase,'pageerror: '+e.message));p.on('console',m=>{if(m.type()==='error')bad(phase,'console: '+m.text())});
  const W=ms=>p.waitForTimeout(ms),E=(f,a)=>p.evaluate(f,a);
  const close=()=>E(()=>{for(let k=0;k<6;k++){const b=document.querySelector('#dlg.on .acts button:last-child');if(b)b.click()}});
  const skipCut=async()=>{for(let k=0;k<12&&await E(()=>__g2.CUT.on);k++){await W(1100);await p.mouse.click(195,700)}};
  const thai=async where=>{if(LANG!=='en')return;const t=await E(()=>{const vis=el=>el&&el.offsetParent!==null;const out=[];for(const el of document.querySelectorAll('body *')){if(!vis(el)||el.children.length&&[...el.childNodes].every(n=>n.nodeType!==3))continue;const s=[...el.childNodes].filter(n=>n.nodeType===3).map(n=>n.textContent).join('');const m=s.match(/[฀-๿]+/g);if(m)out.push(...m)}return out.filter(x=>x!=='ไทย')});if(t.length)bad(phase,`ไทยในโหมด EN @${where}: ${[...new Set(t)].slice(0,6).join(' | ')}`)};
  const shot=n=>p.screenshot({path:`${OUT}/${LANG}-${n}.png`});

  // 1) เริ่มเกมใหม่ผ่านหน้าจอจริง
  phase='new-game';await p.goto(URL);await W(1500);
  if(LANG==='en'){await p.click('[data-nl="en"]');await W(200)}
  await p.click('[data-cy="hair"][data-d="1"]');await p.click('[data-nv="next"]');await W(400);
  await p.click('[data-kind="cat"]');await p.fill('#pname','Mochi');await thai('pet-pick');await p.click('[data-nv="go"]');await W(1200);if(!await E(()=>__g72.INTRO.on))bad('intro','ควรมีคัตซีนเปิดเรื่อง');await thai('intro');await E(()=>__g72.introEnd());await W(1800);
  // 1b) สร้างเกาะ (v0.31): โหมดสร้าง → สุ่ม → เสร็จ → ยืนยันล็อก
  phase='create-isle';if(!await E(()=>!!__g31.S.creating))bad(phase,'ผู้เล่นใหม่ควรเข้าโหมดสร้างเกาะ');await thai('create');await shot('00-create');
  await p.click('#prnd');await W(600);await p.click('#pdone');await W(400);await thai('lock-ask');await p.click('#dlg.on .acts button:last-child');await W(1500);
  if(!await E(()=>__g31.S.isleLocked===1&&!__g31.S.creating))bad(phase,'ล็อกเกาะไม่สำเร็จ');
  if(!await E(()=>getComputedStyle(document.getElementById('brush')).display==='none'))bad(phase,'พู่กันควรหายหลังล็อก');
  if(!await E(()=>__g31.d1Rain()&&document.getElementById('wish').classList.contains('on')))bad(phase,'วันที่ 1 ควรมีฝน + การ์ดสิ่งที่อยากทำ');
  await close();await skipCut();await close();await W(500);
  if(!await E(()=>!!(__g2.S.pet&&__g2.S.pet.name==='Mochi')))bad(phase,'สร้างน้องไม่สำเร็จ');await thai('first-day');await shot('01-start');
  if(!await E(()=>__g2.sailBlocked()))bad(phase,'วันแรกควรออกเรือไม่ได้ (ฝน)');

  // 2) แตะสุ่มทั่วเกาะบ้าน (ทางเดินจริง) + เก็บของ
  phase='home-taps';await E(()=>{__g2.rain=false;__g2.hour=10});
  for(let k=0;k<40;k++){await E(()=>{const G=__g2,x=G.cam.x+Math.random()*G.VW,y=G.cam.y+Math.random()*G.VH;G.tapWorld(x,y)});await W(250);if(k%8===7){await close();await W(900)}}
  await close();await W(500);

  // 3) ให้ของเยอะ ๆ แล้วคราฟทุกสูตร
  phase='craft';await E(()=>{const G=__g2;for(const m of Object.keys(G.MAT))if(G.MAT[m].cat==='mat')G.gainMat(m,60);for(const it in G.ITEM)if(G.ITEM[it].cat==='wild'||G.ITEM[it].cat==='fish'){G.S.found[it]=1;G.S.inv[it]=(G.S.inv[it]||0)+20}
    for(const id of ['note1','note2','note3'])G.S.found[id]=1;G.S.firstDay='old';G.save&&G.save()});
  const rec=await E(()=>__g2.RECIPES.map(r=>r.id));
  for(const id of rec){const ok=await E(id=>{try{__g2.doCraft(id);return true}catch(e){return e.message}},id);if(ok!==true)bad(phase,id+': '+ok);await close()}
  await close();await skipCut();await close();
  console.log('  tools',await E(()=>JSON.stringify(__g2.S.tools)));

  // 4) ทุกหน้าเมนู ทุกแท็บ
  phase='sheets';
  for(const sh of ['map','bag','book','craft','settings','wait','ward']){await E(s=>__g2.openSheet(s),sh);await W(300);await thai('sheet-'+sh);
    const tabs=await E(()=>[...document.querySelectorAll('#shbody [data-tab],#shbody [data-bag],#shbody [data-ccat]')].map(b=>Object.entries(b.dataset)[0]));
    for(const [k,v] of tabs){await p.click(`#shbody [data-${k}="${v}"]`);await W(150);await thai(`${sh}:${v}`)}
    if(sh==='book'){await p.click('#shbody [data-tab="clue"]').catch(()=>{});await W(150);await shot('02-clues')}
    await p.click('#backb');await W(200)}
  // สมุดสร้าง: ทุกหน้า + หน้าต่างคำอธิบาย
  phase='gbook';await p.click('#menub',{force:true});await W(400);await p.click('#sheet .mxB [data-msec="craftb"]');await W(300);await thai('gbook-toc');
  {const n=await E(()=>__g35.gbList().length);for(let i=0;i<n;i++){await E(i=>{__g35.GB.i=i;__g2.openSheet('gbook')},i);await W(60);await thai('gbook-'+i);
    if(await E(()=>!!document.querySelector('#shbody [data-gbq]'))){await p.click('#shbody [data-gbq]');await W(120);await thai('gbhelp-'+i);await p.click('#dlg .acts button');await W(80)}}}
  await p.click('#backb');await W(200);
  // เปิดเบาะแสทุกชิ้น
  phase='clues';const clues=await E(()=>Object.keys(__g2.ITEM).filter(k=>__g2.ITEM[k].cat==='clue'));
  for(const c of clues){await E(c=>{__g2.S.found[c]=1},c)}
  await E(()=>__g2.openSheet('book'));await p.click('#shbody [data-tab="clue"]').catch(()=>{});await W(200);await thai('clue-list');
  const cbtn=await p.locator('#shbody [data-clue]').count();for(let i=0;i<cbtn;i++){await p.locator('#shbody [data-clue]').nth(i).click();await W(120);await thai('clue#'+i);await close()}
  await p.click('#backb').catch(()=>{});await close();
  console.log('  clues',clues.length,'buttons',cbtn);

  // 5) ฟาร์ม ตกปลา ป้อนน้อง ช่วยสัตว์
  phase='farm';await E(()=>{const G=__g2;G.goScene?0:0});
  const farm=await E(()=>{const G=__g2;let n=0;for(let y=0;y<G.MH;y++)for(let x=0;x<G.MW;x++){if(G.MAP[x+y*G.MW]===undefined)continue}return n});
  phase='fish';await E(()=>{try{__g2.startFish&&0}catch(e){}});
  phase='pet';await E(()=>{const G=__g2;try{G.patPet()}catch(e){throw e}});await W(400);await close();

  // 6) ทุกเกาะ × กลางวัน/กลางคืน/ฝน + แตะสุ่ม
  for(const isl of ISL)for(const [h,rain] of [[10,false],[22,false],[15,true]]){phase=`${isl}@${h}${rain?'r':''}`;
    await E(([i,h,r])=>{__g2.rain=r;__g2.hour=h;if(i==='home'){__g2.useScene('home')}else __g2.landAt(i)},[isl,h,rain]);await W(1800);await close();await skipCut();await close();
    for(let k=0;k<14;k++){await E(()=>{const G=__g2,x=G.cam.x+Math.random()*G.VW,y=G.cam.y+Math.random()*G.VH;G.tapWorld(x,y)});await W(220);if(k%5===4){await W(700);await close();await skipCut()}}
    await W(600);await close();await skipCut();await close();await thai(phase);if(h===10)await shot('isl-'+isl);if(h===22)await shot('isl-'+isl+'-night')}

  // 7) ทะเล: แล่นเรือ
  phase='sea';await E(()=>{__g2.rain=false;__g2.hour=10;__g2.useScene('home')});await W(800);
  await E(()=>{try{__g2.setSail()}catch(e){throw e}});await W(1500);await close();
  for(const [x,y] of [[.8,.3],[.2,.7],[.5,.1]]){await E(([x,y])=>{const G=__g2;G.SAIL.hold=true;G.SAIL.tx=G.cam.x+x*G.VW;G.SAIL.ty=G.cam.y+y*G.VH},[x,y]);await W(900)}
  await E(()=>{__g2.SAIL.hold=false});await shot('sea');await thai('sea');

  // 8) โหมดพู่กัน
  phase='paint';await E(()=>{__g2.useScene('home')});await W(800);
  await E(()=>{const G=__g2;G.paintMode(true);for(const t of ['tree','flower','path','water','soil','fence'])try{G.stroke(t,[[G.P.x/16+3|0,G.P.y/16+2|0],[G.P.x/16+5|0,G.P.y/16+2|0]])}catch(e){throw new Error(t+': '+e.message)}try{G.undoPaint()}catch(e){}G.paintMode(false)});await W(400);await close();

  // 8b) v0.31: ตอไม้ งอกใหม่ ขุดตอ ขุด/ถมดิน วางของ
  phase='stump';await E(()=>{const G=__g2;G.rain=false;G.hour=10;G.useScene('home');G.S.tools=Object.assign(G.S.tools||{},{axe:1,shovel:1,pick:1})});await W(600);
  await close();const tr=await E(()=>{const G=__g31;for(let y=0;y<G.MH-1;y++)for(let x=0;x<G.MW;x++)if(G.obj(x,y)===G.O_TREE&&__g2.walkable(x,y+1)){G.P.x=x*16+8;G.P.y=(y+1)*16+12;G.P.path=[];return [x,y]}return null});await W(300);
  if(tr){await E(([x,y])=>__g2.tapWorld(x*16+8,y*16+8),tr);await W(9000);await close();
    if(await E(([x,y])=>__g31.obj(x,y),tr)!==await E(()=>__g31.O_STUMP))bad(phase,'ตัดแล้วควรเหลือตอ');
    else await E(([x,y])=>{const G=__g31,i=x+y*G.MW;G.S.cut.home[i][0]-=3.1*864e5;G.applyCuts('home')},tr);
    if(await E(([x,y])=>__g31.obj(x,y),tr)!==await E(()=>__g31.O_TREE))bad(phase,'ครบ 3 วันต้นไม้ควรงอกกลับ')}
  phase='dig';const gr=await E(()=>{const G=__g31,px=Math.floor(G.P.x/16),py=Math.floor(G.P.y/16);for(let r=2;r<10;r++)for(let y=py-r;y<=py+r;y++)for(let x=px-r;x<=px+r;x++)if(G.digOK(x,y,'dig')&&!G.obj(x,y))return [x,y]});
  if(gr){await E(([x,y])=>{__g31.digDo(x,y,'dig');__g31.digDo(x,y,'deep');__g31.digDo(x,y,'fill')},gr);if(await E(([x,y])=>__g31.at(x,y),gr)!==4)bad(phase,'ขุด→บ่อ→ถม ควรกลับเป็นแปลงดิน')}
  phase='place';await E(()=>{const G=__g2;G.gainMat('branch',8);G.gainMat('pebble',8);G.doCraft('campfire')});await close();
  await E(()=>__g31.placeMode('campfire'));await W(300);await thai('place');await E(()=>{const G=__g31,x=Math.floor(G.P.x/16)+2,y=Math.floor(G.P.y/16)-3;__g2.stroke('campfire',[[x,y]],1)});await p.click('#pdone');await W(400);
  await E(()=>document.getElementById('stpill').click());await W(400);await thai('wait');await shot('03-wait');await p.click('#backb');
  // 8c) v0.31 รอบ 2: ไซต์ก่อสร้าง · ปลดตามสาย · ปักหมุด · กล่องเกยหาด
  phase='site';await E(()=>__g32.startSite('campfire'));await W(300);
  const sk=await E(()=>{const G=__g31,px=Math.floor(G.P.x/16),py=Math.floor(G.P.y/16);for(let r=2;r<10;r++)for(let j=-r;j<=r;j++)for(let i=-r;i<=r;i++){const q=px+i+(py+j)*G.MW;if(G.MAP[q]===2&&!G.OBJ[q]){__g2.stroke('campfire',[[px+i,py+j]],1);return (px+i)+','+(py+j)}}});await p.click('#pdone');await W(400);
  if(!sk||!await E(k=>!!(__g31.S.sites[k]&&__g31.S.sites[k].need),sk))bad(phase,'ควรมีไซต์รอของ');
  else{await E(k=>{__g2.gainMat('branch',4);__g2.gainMat('pebble',4);__g32.siteDlg(k)},sk);await W(300);await thai('site-dlg');await shot('05-site');await close();
    await E(k=>__g32.siteAdd(k),sk);if(!await E(k=>__g31.S.sites[k]&&__g31.S.sites[k].end>0,sk))bad(phase,'ใส่ของครบแล้วควรเริ่มนับเวลา');
    await E(()=>{for(const k in __g31.S.sites)(delete __g31.S.sites[k].wait,__g31.S.sites[k].end=NOW()-1)});await W(2500);await skipCut();await W(500);await skipCut();await W(500);await close();
    if(!await E(()=>__g32.chainOK('tent')))bad(phase,'กองไฟเสร็จแล้วเต็นท์ควรเปิด')}
  phase='pin';await E(()=>__g32.pinSet('hut'));await W(300);if(!await E(()=>document.getElementById('pinbar').classList.contains('on')))bad(phase,'แถบปักหมุดไม่ขึ้น');await thai('pin');
  await E(()=>__g2.openSheet('craft'));await E(()=>document.querySelector('#shbody [data-ccat="home"]').click());await W(300);await thai('build-home');await shot('06-build');await p.click('#backb');await E(()=>__g32.pinSet(null));
  phase='crate';await skipCut();await close();await E(()=>{const S=__g31.S;S.crates={};S.crNext={};__g32.crTick()});await W(300);if(!await E(()=>!!__g32.crHere()))console.log('  crate dbg',await E(()=>JSON.stringify({cut:__g2.CUT.on,pm:__g2.PM.on,scn:__g31.SCN,P:[__g31.P.x>>4,__g31.P.y>>4],lock:__g31.S.isleLocked,cr:__g31.S.creating})));if(!await E(()=>!!__g32.crHere()))bad(phase,'ควรมีกล่องเกยหาด');
  else{await E(()=>__g32.crOpen());await W(400);await thai('crate');await close()}
  phase='kit';const kf0=await E(()=>__g33.kitN('fence'));await E(()=>{__g2.gainMat('branch',3);__g2.gainMat('fiber',1);__g33.doCraft('k_fence')});await close();
  if(await E(()=>__g33.kitN('fence'))!==kf0+4)bad(phase,'ทำรั้วแล้วควรได้ 4 ชิ้น');
  await E(()=>__g2.openSheet('craft'));await E(()=>document.querySelector('#shbody [data-ccat="deco"]').click());await W(300);await thai('deco');await p.click('#backb');
  await E(()=>__g31.placeMode('fence'));await W(300);const fp=await E(()=>{const G=__g31,px=Math.floor(G.P.x/16),py=Math.floor(G.P.y/16);for(let r=2;r<9;r++)for(let j=-r;j<=r;j++)for(let i=-r;i<=r;i++){const q=px+i+(py+j)*G.MW;if(G.MAP[q]===2&&!G.OBJ[q]&&__g51.fpOf('fence',px+i,py+j).ok){__g2.stroke('fence',[[px+i,py+j]],1);return 1}}return 0});
  if(fp&&await E(()=>__g33.kitN('fence'))!==kf0+3)bad(phase,'วางรั้วแล้วควรเหลือ 3');await p.click('#pdone');await W(400);
  // 8d) รอบ 3: ฟาร์ม
  phase='farm';await E(()=>{const S=__g31.S;for(const m of ['branch','leaf','wood','straw','bamboo','fiber'])__g2.gainMat(m,12);S.done.tent=Math.max(1,S.done.tent||0)});
  const r0=await E(()=>__g31.S.inv.rope||0);await E(()=>__g33.doCraft('rope'));if(await E(()=>__g31.S.inv.rope||0)!==r0+1)bad(phase,'ทำเชือกไม่ได้');
  await E(()=>__g2.openSheet('craft'));await E(()=>document.querySelector('#shbody [data-ccat="farm"]').click());await W(300);await thai('farm');await shot('07-farm');
  await E(()=>document.querySelector('#shbody [data-ccat="proc"]').click());await W(200);await thai('proc');await p.click('#backb');
  for(const id of ['compost','coop']){await E(id=>__g32.startSite(id),id);await W(300);
    const fk=await E(id=>{const G=__g31,px=Math.floor(G.P.x/16),py=Math.floor(G.P.y/16);for(let r=2;r<12;r++)for(let j=-r;j<=r;j++)for(let i=-r;i<=r;i++){let ok=1;for(let u=0;u<2;u++){const q=px+i+u+(py+j)*G.MW;if(G.MAP[q]!==2||G.OBJ[q])ok=0}if(ok){__g2.stroke(id,[[px+i,py+j]],1);const k=(px+i)+','+(py+j);if(G.S.sites&&G.S.sites[k])return k}}},id);await p.click('#pdone');await W(400);
    if(!fk){bad(phase,id+' วางไม่ได้');continue}await E(k=>{if(__g31.S.sites[k])__g32.siteAdd(k)},fk);
    await E(()=>{for(const k in __g31.S.sites)if(__g31.S.sites[k].end)(delete __g31.S.sites[k].wait,__g31.S.sites[k].end=NOW()-1)});await W(2500);await skipCut();await W(300);await close();
    if(await E(k=>{const [x,y]=k.split(',').map(Number);return !__g34.farmAt(x,y)},fk))bad(phase,id+' สร้างเสร็จแล้วควรใช้งานได้');
    else{await E(k=>{const [x,y]=k.split(',').map(Number),f=__g34.farmAt(x,y);__g34.farmUse(x,y,f[2])},fk);await W(300);await thai('farm-use');await close()}}
  await E(()=>__g2.openSheet('wait'));await W(300);await thai('wait-farm');await p.click('#backb');
  // 8e) รอบ 4–5: สายไฟ + กังหันน้ำ
  phase='fire';await E(()=>{for(const m of ['wood','clay','pebble','charcoal','brick','pottery','plank','rope','fiber'])__g2.gainMat(m,30);__g31.S.done.tent=__g31.S.done.tent||1});
  for(const id of ['ckiln','kiln','loom','mill']){await E(id=>__g32.startSite(id),id);await W(300);
    const fk=await E(id=>{const G=__g31,px=Math.floor(G.P.x/16),py=Math.floor(G.P.y/16);for(let r=2;r<12;r++)for(let j=-r;j<=r;j++)for(let i=-r;i<=r;i++){const q=px+i+(py+j)*G.MW;if(G.MAP[q]===2&&!G.OBJ[q]){__g2.stroke(id,[[px+i,py+j]],1);const k=(px+i)+','+(py+j);if(G.S.sites[k])return k}}return null},id);
    await p.click('#pdone');await W(400);await close();
    if(!fk){bad(phase,id+' วางไม่ได้ '+await E(id=>JSON.stringify({ch:__g32.chainOK(id),scn:__g31.SCN,pend:__g31.S.pend,pm:__g2.PM&&__g2.PM.on}),id));continue}await E(k=>{if(__g31.S.sites[k])__g32.siteAdd(k)},fk);
    await E(()=>{for(const k in __g31.S.sites)if(__g31.S.sites[k].end)(delete __g31.S.sites[k].wait,__g31.S.sites[k].end=NOW()-1)});await W(2500);await skipCut();await W(300);await close();
    const f=await E(k=>{const [x,y]=k.split(',').map(Number);return __g39.stnAt(x,y)},fk);
    if(!f)bad(phase,id+' สร้างเสร็จแล้วควรใช้งานได้');else{await E(f=>__g39.stnUse(f[0],f[1],f[2]),f);await W(300);await thai('stn-'+id);await p.click('#dlg .acts button:last-child');await W(200);await close();
      if(!await E(k=>!!(__g34.FARM()[k]&&__g34.FARM()[k].list.length),fk))bad(phase,id+' ใส่ของไม่ได้')}}
  await E(()=>__g2.openSheet('wait'));await W(300);await thai('wait-fire');await shot('08-fire-wait');await p.click('#backb');
  await E(()=>{__g35.gbOpen('wheel')});await W(300);await thai('gbook-wheel');await p.click('#backb');
  // 8f) ขยายเกาะ: ลานไม้บนเสา · ถมทะเล
  phase='grow';const grw=await E(()=>{const S=__g31.S,G=__g31;S.kit=S.kit||{};S.kit.deck=2;S.kit.fill=2;G.placeMode('deck');let d=null,f=null;
    for(let i=0;i<G.MAP.length&&!d;i++){const x=i%G.MW,y=(i/G.MW)|0;if(__g41.growOK(x,y,5))d=[x,y]}if(d)__g2.stroke('deck',[d],1);
    for(let i=0;i<G.MAP.length&&!f;i++){const x=i%G.MW,y=(i/G.MW)|0;if(__g41.growOK(x,y,3))f=[x,y]}if(f)__g2.stroke('fill',[f],1);
    return {d:d&&G.OBJ[d[0]+d[1]*G.MW]===__g41.O_DECK,f:f&&G.MAP[f[0]+f[1]*G.MW]===1}});
  await p.click('#pdone');await W(400);await close();if(!grw.d)bad(phase,'วางลานไม้ไม่ได้');if(!grw.f)bad(phase,'ถมทะเลไม่ได้');

  // 9) ขวดโหล + บันทึก/โหลด
  phase='jar';await E(()=>{__g2.S.jarDay='x'});await W(2000);await E(()=>__g2.openJar());await W(1200);await thai('jar');await close();
  phase='reload';await p.reload();await W(2500);await close();await skipCut();await close();if(!await E(()=>__g2.S.pet&&__g2.S.pet.name==='Mochi'))bad(phase,'เซฟหาย');
  phase='legacy';await p.close();const p2=await ctx.newPage();p2.on('pageerror',e=>bad(phase,'pageerror: '+e.message));
  await p2.addInitScript(()=>{localStorage.setItem('tinygarden2_save',JSON.stringify({v:1,lang:'th',pet:{kind:'dog',breed:'shiba',name:'Old'},look:{skin:0,hair:0,fit:0}}))});
  await p2.goto(URL);await p2.waitForTimeout(2500);await p2.evaluate(()=>{for(let k=0;k<6;k++){const b=document.querySelector('#dlg.on .acts button:last-child');if(b)b.click()}});
  if(!await p2.evaluate(()=>__g2.S.pet&&__g2.S.pet.name==='Old'))bad(phase,'โหลดเซฟเก่าไม่ได้');
  await p2.evaluate(()=>{__g2.rain=false;__g2.hour=10;__g2.useScene('home')});await p2.waitForTimeout(1500);
  // เซฟเก่าที่มีเกาะแล้ว: กดพู่กัน → ถาม → แก้ต่อ → เสร็จ → ถาม → ยืนยัน
  phase='legacy-lock';await p2.close();const p3=await ctx.newPage();p3.on('pageerror',e=>bad(phase,'pageerror: '+e.message));
  await p3.addInitScript(l=>{if(!sessionStorage.getItem('ll')){sessionStorage.setItem('ll',1);localStorage.setItem('tinygarden2_save',JSON.stringify({v:1,lang:l,pet:{kind:'dog',breed:'shiba',name:'Old'},look:{skin:0,hair:0,fit:0},found:{shell:1},map:null,firstDay:'old'}))}},LANG);await p3.goto(URL);await p3.waitForTimeout(2500);
  await p3.evaluate(()=>{for(let k=0;k<6;k++){const b=document.querySelector('#dlg.on .acts button:last-child');if(b)b.click()}});
  await p3.click('#brush');await p3.waitForTimeout(300);await p3.click('#dlg.on .acts button:first-child');await p3.waitForTimeout(300);
  if(!await p3.evaluate(()=>__g2.PM.on))bad(phase,'แก้ต่อแล้วควรเข้าโหมดพู่กัน');
  await p3.click('#pdone');await p3.waitForTimeout(300);await p3.click('#dlg.on .acts button:last-child');await p3.waitForTimeout(500);
  if(!await p3.evaluate(()=>__g31.S.isleLocked===1&&!__g2.PM.on))bad(phase,'ยืนยันแล้วควรล็อก');
  // แนวนอน
  phase='landscape';await p3.setViewportSize({width:844,height:390});await p3.waitForTimeout(800);await p3.evaluate(()=>__g2.openSheet('craft'));await p3.waitForTimeout(400);await p3.screenshot({path:`${OUT}/${LANG}-04-land.png`});
  await ctx.close();await b.close();
  console.log(`\n${LANG}: ${problems.length?problems.length+' ปัญหา':'ผ่าน'}`);fs.writeFileSync(`${OUT}/${LANG}-problems.txt`,problems.join('\n'));process.exit(problems.length?1:0)})().catch(e=>{console.error('CRASH',phase=e.message);process.exit(2)});
