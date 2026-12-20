// ทดสอบ m102 (a149): เกมใหม่ ผักโตเมื่อข้ามวัน · เซฟที่ S.cday ล้ำหน้า ถูกซ่อม
// NODE_PATH=$(npm root -g) node garden/test/cropday.js [th|en] [โฟลเดอร์ภาพ]
const {chromium}=require('playwright'),path=require('path'),fs=require('fs');
const lang=process.argv[2]||'th',out=process.argv[3]||'/tmp/gcrop';fs.mkdirSync(out,{recursive:true});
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
ok(await E(()=>__g2.S.creating),'กำลังสร้างเกาะ');await W(2500);
await p.click('#prnd');await W(600);await p.click('#pdone');await W(400);await p.click('#dlg.on .acts button:last-child');await W(2500);
const c=await E(()=>({cday:__g2.S.cday,di:__g66.dawnIdx()}));ok(c.cday!==undefined&&Math.abs(c.cday-c.di)<=1,'หลังล็อกเกาะ cday ตรงวันเกม '+JSON.stringify(c));
// ปลูกข้าว 1 ช่อง รดน้ำ แล้วข้ามวัน
const g=await E(()=>{const M=__g2,P=M.P,px=P.x>>4,py=P.y>>4;for(let d=2;d<10;d++)for(let j=-d;j<=d;j++)for(let i=-d;i<=d;i++){const x=px+i,y=py+j,k=x+y*M.MW;if(M.MAP[k]===1&&!M.OBJ[k])return [x,y,k]}return null});
await E(g=>{const M=__g2;M.MAP[g[2]]=__g66.SOIL;M.S.crops=M.S.crops||{};M.S.crops[g[2]]={c:'rice',d:0,w:1,st:0}},g);
await E(()=>{__g2.S.gt+=1440;__g66.cropTick(0)});await W(300);
const r=await E(k=>__g2.S.crops[k],g[2]);ok(r&&r.d===1,'ข้ามวัน ข้าวโต 1 วัน '+JSON.stringify(r));
// เซฟเก่าที่พัง
await E(()=>{__g2.S.cday=1248400});await W(6000);
const c2=await E(()=>({cday:__g2.S.cday,di:__g66.dawnIdx()}));ok(c2.cday===c2.di,'cday ล้ำหน้าถูกซ่อม '+JSON.stringify(c2));
await E(k=>{__g2.S.crops[k].w=1;__g2.S.gt+=1440;__g66.cropTick(0)},g[2]);ok(await E(k=>__g2.S.crops[k].d,g[2])===2,'ซ่อมแล้วโตต่อ');
// เควสปลูก: ต้องข้าว 2
ok(await E(()=>{const S=__g2.S,c=__g73.QCH[0],q=c.q.find(q=>q.id==='plant');const o=S.crops;S.crops={1:{c:'turnip',d:0,w:0,st:0},2:{c:'rice',d:0,w:0,st:0}};const a=q.ok();S.crops[3]={c:'rice',d:0,w:0,st:0};const b=q.ok();S.crops=o;return !a&&b}),'เควสปลูก: ข้าว 1 ยังไม่ผ่าน · ข้าว 2 ผ่าน');
const qs=await E(()=>{const q=__g73.QCH[0].q.find(q=>q.id==='plant');return [q.t,typeof q.s==='function'?q.s():q.s]});ok(lang==='th'?/ข้าว 2/.test(qs[0][0]):/2 rice/.test(qs[0][1]),'ชื่อเควส: '+(lang==='th'?qs[0][0]:qs[0][1]));
// ข้าวไม่พอตอนเควสข้าวไข่เจียว → Pixie บอก
await closeAll(3);await E(()=>{const S=__g2.S,c=__g73.QCH[1];S.q={c:1,i:c.q.findIndex(q=>q.id==='romelet')};S.inv.rice=0;S.crops={};delete S.riceTip});
let tip='';for(let k=0;k<12&&!/ข้าว 2|2 rice/.test(tip);k++){await W(500);await closeAll(1);tip=await E(()=>[...document.querySelectorAll('.toast,#toast')].map(e=>e.innerText).join('|'))}
ok(/ข้าว 2|2 rice/.test(tip),'ข้าวไม่พอ Pixie บอก: '+tip.slice(0,80));if(lang==='en')ok(!thai(tip),'โหมดอังกฤษไม่มีไทย');
ok(!errs.length,'ไม่มี error '+errs.slice(0,2).join(' / '));
await b.close();console.log(fail?`FAIL ${fail}`:'ผ่านทั้งหมด');process.exit(fail?1:0)})();
