// ทดสอบ m101 (a148): ของไม่ครบสูตร → บอกว่าขาด ไม่ไหม้ · เควสทำปลาย่าง ไม่มีกิ่ง → วางกิ่งให้ · เรือแล่นเองถึงบึงบัว
// NODE_PATH=$(npm root -g) node garden/test/cookfix.js [th|en] [โฟลเดอร์ภาพ]
const {chromium}=require('playwright'),path=require('path'),fs=require('fs');
const lang=process.argv[2]||'th',out=process.argv[3]||'/tmp/gcook';fs.mkdirSync(out,{recursive:true});
const URL='file://'+path.resolve(__dirname,'../v2/index.html');
let fail=0;const ok=(c,m)=>{console.log((c?'  ok   ':'  FAIL ')+m);if(!c)fail++};
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:390,height:844},hasTouch:true});
const errs=[];p.on('pageerror',e=>errs.push(e.message));const E=(f,a)=>p.evaluate(f,a),W=ms=>p.waitForTimeout(ms);
const on=()=>E(()=>document.getElementById('dlg').classList.contains('on'));
const dlg=()=>E(()=>{const d=document.getElementById('dlg');return d.classList.contains('on')?d.innerText.replace(/\s+/g,' '):''});
const closeAll=async n=>{for(let k=0;k<(n||8);k++){if(await on()){await p.click('#dlg.on .acts button:last-child');await W(250)}else await W(120)}};
const thai=s=>/[\u0E00-\u0E7F]/.test(s);
await p.goto(URL);await W(1500);
await p.click(`[data-nl="${lang}"]`);await W(300);await p.click('[data-nv="next"]');await W(400);await p.fill('#pname','Mo');await p.click('[data-nv="go"]');
await E(()=>__g72.introEnd());await W(1200);
await p.click('#prnd');await W(600);await p.click('#pdone');await W(400);await p.click('#dlg.on .acts button:last-child');await W(2500);
await E(()=>__g72.PZACT.pxmeet());await W(1600);await closeAll(6);
for(let k=0;k<3;k++){if(await E(()=>document.getElementById('shade').classList.contains('on'))){await p.keyboard.press('Escape');await W(400)}}await closeAll(3);
// ถึงเควสทำปลาย่าง · มีปลา ไม่มีกิ่ง ไม่มีกิ่งบนพื้น
await E(()=>{const S=__g2.S,c=__g73.QCH[0];S.q={c:0,i:c.q.findIndex(q=>q.id==='cook')};S.inv=S.inv||{};S.inv.branch=0;S.inv.clown=2;
  S.drops=(S.drops||[]).filter(d=>d.id!=='branch');S.branchTip=0});
let br=null;for(let k=0;k<25&&!br;k++){await W(300);await closeAll(1);if(await E(()=>document.getElementById('shade').classList.contains('on')))await p.keyboard.press('Escape');br=await E(()=>(__g2.S.drops||[]).find(d=>d.id==='branch')||null)}
ok(!!br,'ไม่มีกิ่ง → วางกิ่งไม้ให้ '+JSON.stringify(br));
const tst=await E(()=>[...document.querySelectorAll('.toast,#toast')].map(e=>e.innerText).join('|'));ok(/กิ่ง|branch/.test(tst),'Pixie บอก: '+tst.slice(0,70));
if(lang==='en')ok(!thai(tst),'โหมดอังกฤษไม่มีไทย');
await closeAll(3);
// ใส่ปลาอย่างเดียว → บอกว่าขาด ไม่ไหม้
await E(()=>__g69.cookOpen());await W(300);await p.click('[data-ckin="clown"]');await W(200);await p.click('[data-ckgo]');await W(600);
const ms=await E(()=>{const e=document.querySelector('[data-ckmiss]');return e?e.innerText:''});
ok(/กิ่งไม้ 1|Branch 1/.test(ms),'บอกว่าขาด: '+ms);if(lang==='en')ok(!thai(ms),'โหมดอังกฤษไม่มีไทย');
ok(await E(()=>!(__g2.S.inv.f_burnt>0)&&__g2.S.inv.clown===2),'ไม่ไหม้ ปลายังอยู่');
await p.screenshot({path:out+'/cook-miss-'+lang+'.png'});
// ของมั่วที่ไม่เข้าสูตรไหน → ยังไหม้ตามเดิม
await E(()=>{__g2.S.inv.leaf=(__g2.S.inv.leaf||0)+1;__g69.POT=['clown','clown','clown','clown','clown','clown','clown','clown','clown','clown'];});
ok(await E(()=>!__g148.cookMiss({clown:10})),'ใส่ปลา 10 ตัว ไม่นับว่าใกล้สูตร (ไหม้ตามเดิม)');
await closeAll(3);
// มีกิ่งแล้ว → ทำปลาย่างได้ เควสผ่าน
await E(()=>{__g2.S.inv.branch=1;__g69.cookOpen()});await W(300);await p.click('[data-ckin="clown"]');await W(200);await p.click('[data-ckin="branch"]');await W(200);await p.click('[data-ckgo]');await W(2600);
ok(await E(()=>!!(__g2.S.cooked&&__g2.S.cooked.f_fish)),'ทำปลาย่างสำเร็จ');await closeAll(3);await W(1500);
ok(await E(()=>__g73.qCur().id)!=='cook','เควสทำอาหารผ่าน');
// m107: ปลารมควันทำที่กองไฟได้ (ปลา 1 + ไม้ 1) และอยู่ในสมุดสร้าง
await closeAll(3);await E(()=>{const S=__g2.S;S.inv.clown=1;S.inv.wood=1;S.inv.f_smoked=0;__g69.cookOpen()});await W(300);
await p.click('[data-ckin="clown"]');await W(200);await p.click('[data-ckin="wood"]');await W(200);await p.click('[data-ckgo]');await W(2600);
ok(await E(()=>(__g2.S.inv.f_smoked||0)===1&&!(__g2.S.inv.f_burnt>0)),'ปลา 1 + ไม้ 1 ที่กองไฟ = ปลารมควัน');
ok(await E(()=>__g35&&__g35.gbList?__g35.gbList().some(r=>r.id==='f_smoked'):__g153.f&&!__g153.f.hide),'ปลารมควันอยู่ในสมุดสร้าง');
await closeAll(3);
// เรือแล่นเองถึงบึงบัว
await closeAll(4);await E(()=>__g2.setSail());await W(2500);ok(await E(()=>__g2.SCN)==='sea','ออกเรือ');
await E(()=>__g49.autoSail(__g2.ISLE.marsh));let nr='';for(let k=0;k<60&&nr!=='marsh';k++){await W(500);nr=await E(()=>__g2.SAIL.near&&__g2.SAIL.near.id)}
ok(nr==='marsh','แล่นถึงบึงบัว');ok(await E(()=>!__g2.SAIL.hold),'เรือไม่ค้าง');
ok(!errs.length,'ไม่มี error '+errs.slice(0,2).join(' / '));
await b.close();console.log(fail?`FAIL ${fail}`:'ผ่านทั้งหมด');process.exit(fail?1:0)})();
