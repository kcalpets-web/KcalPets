// สวนจิ๋ว v2 · ทดสอบหน้า "วันนี้" + สรุปก่อนนอน (a139)
// ใช้: NODE_PATH=$(npm root -g) node garden/test/today.js [th|en] [โฟลเดอร์ภาพ]
const {chromium}=require('playwright');const path=require('path'),fs=require('fs');
const LANG=process.argv[2]||'th',OUT=process.argv[3]||'/tmp/today',URL='file://'+path.resolve(__dirname,'../v2/index.html');fs.mkdirSync(OUT,{recursive:true});
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:390,height:844},deviceScaleFactor:2});
const errs=[];p.on('pageerror',e=>errs.push(e.message));const E=(f,a)=>p.evaluate(f,a),W=ms=>p.waitForTimeout(ms);
const R=[];const ok=(n,c)=>R.push((c?'✓ ':'✗ ')+n);
const on=()=>E(()=>document.getElementById('dlg').classList.contains('on'));
const closeAll=async n=>{for(let k=0;k<(n||8);k++){if(await on()){await p.click('#dlg.on .acts button:last-child');await W(250)}else await W(120)}};
const sh=()=>E(()=>document.getElementById('sheet').classList.contains('open'));
const body=()=>E(()=>document.getElementById('shbody').textContent);
const noThai=s=>LANG!=='en'||!/[\u0E00-\u0E7F]/.test(s);
await p.goto(URL);await W(1500);
await p.click(`[data-nl="${LANG}"]`);await W(300);await p.click('[data-nv="next"]');await W(400);await p.fill('#pname','Mochi');await p.click('[data-nv="go"]');await W(800);
await E(()=>__g72.introEnd());await W(1200);await p.click('#prnd');await W(600);await p.click('#pdone');await W(400);await p.click('#dlg.on .acts button:last-child');await W(2500);
await E(()=>__g72.PZACT.pxmeet());await W(1600);await closeAll(6);
// วันเกิดของใครสักคน = พรุ่งนี้
const bd=await E(()=>{const S=__g2.S;S.firstDay='old';S.kitGift=1;S.pz={};S.visited={};for(const k of ['marsh','shore','shroom','desert','ruins','light','fly','north']){S.pz[k]=1;S.visited[k]=1}S.inv=S.inv||{};S.made=S.made||{};S.flySeen=1;S.lampOn=1;
  for(const id in __g86.NPCH){if(id==='d1')continue;const s=__g86.hrS(id);s.met=1;s.h=3;s.p=0}__g2.hour=9;__g2.rain=false;
  const id=Object.keys(__g106.CAL_BD).find(i=>i!=='d1'&&__g106.CAL_BD[i][1]>2&&__g106.CAL_BD[i][1]<27&&__g86.NPCH[i]);return [id,__g106.CAL_BD[id]]});
await E(([m,d])=>{__g116.setDay(m,d-1,9);__g137.reset();__g2.hour=9},bd[1]);
// ผักแห้ง 3 ต้น สุก 1 ต้น
await E(()=>{const S=__g2.S;S.crops={};const W=__g2.MW||60;[[10,10],[11,10],[12,10]].forEach(([x,y])=>S.crops[x+y*W]={c:'turnip',d:0,w:false,dry:0});S.crops[13+10*W]={c:'turnip',d:9,w:true,dry:0};
  if(S.hrNews)S.hrNews=[];__g86.hrS('tb').p=0});
await E(()=>__g83.land('home'));await W(3000);await closeAll(4);
await E(()=>{const S=__g2.S,G=__g66,M=G.MAP,W=__g2.MW;S.crops={};[[10,10],[11,10],[12,10],[13,10]].forEach(([x,y],j)=>{M[x+y*W]=G.SOIL;S.crops[x+y*W]=j<3?{c:'turnip',d:0,w:false,dry:0}:{c:'turnip',d:9,w:true,dry:0}})});
// 1) ข่าวเช้า → หน้าวันนี้
await E(()=>{try{closeSheet()}catch(e){}__g85.spS().nd=-5});await W(3500);
ok('เช้า: หน้าวันนี้เปิดเอง',await sh()&&await E(()=>__g139.tab==='today'));
let t=await body();ok('มีคำทักเช้า',/อรุณสวัสดิ์|Good morning/.test(t));
ok('มีกลุ่มที่บ้าน + ผักดินแห้ง 3',/ดินแห้ง|need watering/.test(t)&&/3/.test(t));
ok('มีวันเกิดพรุ่งนี้',/พรุ่งนี้วันเกิด|birthday is tomorrow/.test(t));
ok('มีเควสหัวใจ',await E(()=>__g139.rows().some(r=>r.k.startsWith('hq:'))));
ok('หน้าวันนี้: ไม่มีไทยหลุด',noThai(t));
await p.screenshot({path:`${OUT}/${LANG}-1-today.png`});
// 2) แตะแถวผัก = ปักหมุด
await E(()=>{const i=__g139.TD.R.findIndex(r=>r.k==='cr:dry');document.querySelector(`[data-tdi="${i}"]`).click()});await W(500);
ok('แตะแถวผัก: ปิดแผ่น + ปักหมุด',!(await sh())&&await E(()=>(__g2.S.mpins.home||[]).length>0));
// 3) รดน้ำ → ✓
await E(()=>{for(const k in __g2.S.crops)__g2.S.crops[k].w=true});await E(()=>__g139.openToday());await W(500);t=await body();
ok('รดน้ำแล้วขึ้น ✓',/รดน้ำผักแล้ว|Watered the crops/.test(t)&&await E(()=>!!document.querySelector('.tdr.dn')));
await p.screenshot({path:`${OUT}/${LANG}-2-done.png`});
// 4) สลับแถบ
await p.click('[data-tdt="quest"]');await W(400);ok('แถบเควส: ยังมีปุ่มสลับ',await E(()=>!!document.querySelector('.tdseg')&&__g139.tab==='quest'));
await p.click('[data-tdt="today"]');await W(400);ok('กลับมาแถบวันนี้',await E(()=>__g139.tab==='today'&&!!document.querySelector('.tdg')));
await E(()=>closeSheet());await W(400);
// 5) แตะ Pixie = หน้าวันนี้
await E(()=>__g86.news(true));await W(500);ok('แตะ Pixie: เปิดหน้าวันนี้',await sh()&&!/อรุณสวัสดิ์|Good morning/.test(await body()));
await E(()=>closeSheet());await W(300);
// 6) นอน: สรุปวัน
await E(()=>__g68.tentAsk());await W(300);await p.click('#dlg.on .acts button:last-child');await W(500);
const st=await E(()=>document.getElementById('dlg').textContent);
ok('ก่อนนอนมีสรุป',/ทำไป|You did/.test(st));ok('สรุปบอกพรุ่งนี้',/พรุ่งนี้|Tomorrow/.test(st));ok('สรุป: ไม่มีไทยหลุด',noThai(st));
await p.screenshot({path:`${OUT}/${LANG}-3-sleep.png`});
const g0=await E(()=>__g2.S.gt);await p.click('#dlg.on .acts button:last-child');await W(2500);
ok('กดราตรีสวัสดิ์แล้วนอนจริง',await E(g0=>__g2.S.gt>g0+60,g0));
await W(3000);ok('ตื่นมาหน้าวันนี้เปิดเอง (เช้าใหม่)',await sh());
if(await sh()){t=await body();ok('เช้าใหม่: ไม่มีไทยหลุด',noThai(t));await p.screenshot({path:`${OUT}/${LANG}-4-morning.png`})}
ok('ไม่มี error ในหน้า'+(errs.length?' '+errs.slice(0,3).join(' | '):''),!errs.length);
R.forEach(x=>console.log(x));const bad=R.filter(x=>x[0]==='✗').length;console.log(`\n${LANG}: ${bad?bad+' ไม่ผ่าน':'ผ่าน'}`);await b.close();process.exit(bad?1:0)})().catch(e=>{console.error('CRASH',e.message);process.exit(2)});
