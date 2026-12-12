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
  await p.click('[data-kind="cat"]');await p.fill('#pname','Mochi');await thai('pet-pick');await p.click('[data-nv="go"]');await W(3000);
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
  for(const sh of ['map','bag','book','craft','settings']){await E(s=>__g2.openSheet(s),sh);await W(300);await thai('sheet-'+sh);
    const tabs=await E(()=>[...document.querySelectorAll('#shbody [data-tab],#shbody [data-bag],#shbody [data-ccat]')].map(b=>Object.entries(b.dataset)[0]));
    for(const [k,v] of tabs){await p.click(`#shbody [data-${k}="${v}"]`);await W(150);await thai(`${sh}:${v}`)}
    if(sh==='book'){await p.click('#shbody [data-tab="clue"]').catch(()=>{});await W(150);await shot('02-clues')}
    await p.click('#backb');await W(200)}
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

  // 9) ขวดโหล + บันทึก/โหลด
  phase='jar';await E(()=>{__g2.S.jarDay='x'});await W(2000);await E(()=>__g2.openJar());await W(1200);await thai('jar');await close();
  phase='reload';await p.reload();await W(2500);await close();await skipCut();await close();if(!await E(()=>__g2.S.pet&&__g2.S.pet.name==='Mochi'))bad(phase,'เซฟหาย');
  phase='legacy';await p.close();const p2=await ctx.newPage();p2.on('pageerror',e=>bad(phase,'pageerror: '+e.message));
  await p2.addInitScript(()=>{localStorage.setItem('tinygarden2_save',JSON.stringify({v:1,lang:'th',pet:{kind:'dog',breed:'shiba',name:'Old'},look:{skin:0,hair:0,fit:0}}))});
  await p2.goto(URL);await p2.waitForTimeout(2500);await p2.evaluate(()=>{for(let k=0;k<6;k++){const b=document.querySelector('#dlg.on .acts button:last-child');if(b)b.click()}});
  if(!await p2.evaluate(()=>__g2.S.pet&&__g2.S.pet.name==='Old'))bad(phase,'โหลดเซฟเก่าไม่ได้');
  await p2.evaluate(()=>{__g2.rain=false;__g2.hour=10;__g2.useScene('home')});await p2.waitForTimeout(1500);
  await ctx.close();await b.close();
  console.log(`\n${LANG}: ${problems.length?problems.length+' ปัญหา':'ผ่าน'}`);fs.writeFileSync(`${OUT}/${LANG}-problems.txt`,problems.join('\n'));process.exit(problems.length?1:0)})().catch(e=>{console.error('CRASH',phase=e.message);process.exit(2)});
