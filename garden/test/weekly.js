// สวนจิ๋ว v2 · ทดสอบรางวัลรายสัปดาห์ + หมวดคำขอในสมุด (a141 · a131 · D3)
// ใช้: NODE_PATH=$(npm root -g) node garden/test/weekly.js [th|en] [โฟลเดอร์ภาพ]
const {chromium}=require('playwright');const path=require('path'),fs=require('fs');
const LANG=process.argv[2]||'th',OUT=process.argv[3]||'/tmp/weekly',URL='file://'+path.resolve(__dirname,'../v2/index.html');fs.mkdirSync(OUT,{recursive:true});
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

await E(()=>{const S=__g2.S;S.firstDay='old';S.kitGift=1;S.pz={};S.visited={};for(const k of ['marsh','shore','shroom','desert','ruins','light','fly','north']){S.pz[k]=1;S.visited[k]=1}S.inv=S.inv||{};S.flySeen=1;S.lampOn=1;
  S.found=S.found||{};for(const k of ['branch','pebble','leaf','fiber','wood','clay','plank','rope','charcoal','egg','resin','coral'])S.found[k]=1;
  for(const id in __g86.NPCH){if(id==='d1')continue;const s=__g86.hrS(id);s.met=1;s.h=3;s.p=0}__g2.hour=9;__g2.rain=false;if(S.done)delete S.done.ptower});
await E(()=>{__g116.setDay(2,10,9);__g137.reset();__g2.hour=9});
await E(()=>__g83.land('home'));await W(3000);await closeAll(4);

// 1) ช่วยเพื่อน 7 ครั้ง → ของแต่ง
const nx=await E(()=>__g141.nextT());
await E(()=>{try{closeSheet()}catch(e){}});
for(let k=0;k<7;k++){await E(()=>{const r=__g140.rqS();if(!r.L.some(x=>!x.done&&!x.mail))__g140.force();const i=r.L.findIndex(x=>!x.done&&!x.mail);const x=r.L[i];__g2.S.inv[x.m]=(__g2.S.inv[x.m]||0)+x.n;__g140.rqGive(i)});await W(500);await closeAll(2);
  if(k===5){await E(()=>__g139.openToday());await W(400);const t=await body();ok('หน้าวันนี้บอก 6/7 + ชื่อรางวัล',/6\/7/.test(t));ok('แถวสัปดาห์: ไม่มีไทยหลุด',noThai(t));await E(()=>closeSheet());await W(300)}}
await W(2200);
const d=await E(()=>document.getElementById('dlg').textContent);
ok('ครบ 7: ขึ้นหน้าต่างรางวัล',await on()&&/7/.test(d));ok('รางวัล: ไม่มีไทยหลุด',noThai(d));
ok('ได้ของแต่ง 1 ชิ้น',await E(t=>(__g2.S.kit||{})[t]===1,nx));
await p.screenshot({path:`${OUT}/${LANG}-1-reward.png`});await p.click('#dlg.on .acts button:first-child');await W(300);await closeAll(3);
ok('รางวัลถัดไปหมุนเป็นแบบต่อไป',await E(t=>__g141.nextT()!==t,nx));
ok('ครั้งที่ 8 ไม่ได้ซ้ำในสัปดาห์เดียว',await E(()=>{const r=__g140.rqS();__g140.force();const i=r.L.findIndex(x=>!x.done&&!x.mail);if(i<0)return true;const x=r.L[i];__g2.S.inv[x.m]=(__g2.S.inv[x.m]||0)+x.n;const w0=r.wr;__g140.rqGive(i);return r.wr===w0}));
await W(500);await closeAll(3);
// 2) สมุด: แท็บคำขอ + แถวรางวัล
await E(()=>{const r=__g140.rqS();r.by=r.by||{};const ids=Object.keys(__g86.NPCH);ids.slice(0,Math.ceil(ids.length/4)+1).forEach(id=>r.by[id]=3);__g2.save&&__g2.save()});
await E(()=>__g2.openSheet('book'));await W(300);await p.click('#shbody [data-tab="req"]');await W(400);
let t=await body();ok('สมุดมีแท็บคำขอ + การ์ดเพื่อน',/3 \/ 3/.test(t));ok('แท็บคำขอ: ไม่มีไทยหลุด',noThai(t));await p.screenshot({path:`${OUT}/${LANG}-2-book.png`});
await p.click('#shbody [data-tab="rew"]');await W(400);t=await body();
ok('หน้ารางวัลมีหมวดคำขอ',/คำขอจากเพื่อน|Friend requests/.test(t));ok('ได้แสตมป์คำขอ',await E(()=>(__g2.S.col.st.req||0)>=1));
await E(()=>document.querySelector('[data-cst="req:1"]').click());await W(400);ok('กดรับแสตมป์คำขอได้',await E(()=>!!(__g2.S.col.cl.req&&__g2.S.col.cl.req[1])));
await E(()=>closeSheet());await W(300);
// 3) ภาพในฉาก
await E(()=>{__g141.WD.forEach(([t],i)=>__g141.put(t,-4+i*2,-2));__g141.put("tr_req",4,-2)});await W(800);
await p.screenshot({path:`${OUT}/${LANG}-3-scene.png`});
await E(()=>{__g2.hour=23});await W(1500);await p.screenshot({path:`${OUT}/${LANG}-4-night.png`});
ok('ไม่มี error ในหน้า'+(errs.length?' '+errs.slice(0,3).join(' | '):''),!errs.length);
R.forEach(x=>console.log(x));const bad=R.filter(x=>x[0]==='✗').length;console.log(`\n${LANG}: ${bad?bad+' ไม่ผ่าน':'ผ่าน'}`);await b.close();process.exit(bad?1:0)})().catch(e=>{console.error('CRASH',e.message);process.exit(2)});
