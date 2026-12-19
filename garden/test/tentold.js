// ทดสอบ m100 (a147): เต็นท์เก่าหลังสร้างเกาะ · ปัดฝุ่น → นอนได้ · เควสเต็นท์ผ่าน
// NODE_PATH=$(npm root -g) node garden/test/tentold.js [th|en] [โฟลเดอร์ภาพ]
const {chromium}=require('playwright'),path=require('path'),fs=require('fs');
const lang=process.argv[2]||'th',out=process.argv[3]||'/tmp/gtent';fs.mkdirSync(out,{recursive:true});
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
ok(await E(()=>!__g2.S.tentOld),'ระหว่างสร้างเกาะยังไม่มีเต็นท์เก่า');
await p.click('#prnd');await W(600);await p.click('#pdone');await W(400);await p.click('#dlg.on .acts button:last-child');await W(2500);
const t=await E(()=>__g2.S.tentOld);ok(!!t,'หลังสร้างเกาะ มีเต็นท์เก่า '+JSON.stringify(t));
if(!t){await b.close();console.log('FAIL');process.exit(1)}
ok(await E(t=>__g2.OBJ[t.x+t.y*__g2.MW]===25&&__g2.OBJ[t.x+1+t.y*__g2.MW]===30,t),'เต็นท์ 2×1 อยู่บนแผนที่');
ok(await E(()=>!((__g2.S.done||{}).tent>0)),'ยังไม่นับว่ามีเต็นท์');
const d0=await E(()=>{const S=__g2.S,P=__g2.P;return Math.hypot(S.tentOld.x*16+16-__g147.spawn()[0],S.tentOld.y*16-__g147.spawn()[1])/16});ok(d0<12,'ใกล้จุดเกิด ('+d0.toFixed(1)+' ช่อง)');
await E(()=>__g72.PZACT.pxmeet());await W(1600);await closeAll(6);
// ไปถึงข้อเต็นท์
await E(()=>{const c=__g73.QCH[0];__g2.S.q={c:0,i:c.q.findIndex(q=>q.id==='tent')}});await W(1500);
const qt=await E(()=>__g73.qCur().t);ok(/ปัดฝุ่น|Dust off/.test(lang==='th'?qt[0]:qt[1]),'เควส: '+(lang==='th'?qt[0]:qt[1]));
for(let k=0;k<3;k++){if(await E(()=>document.getElementById('shade').classList.contains('on'))){await p.keyboard.press('Escape');await W(400)}}await closeAll(3);
await E(t=>{__g2.P.x=t.x*16+16;__g2.P.y=(t.y+3)*16+8},t);await W(500);await p.screenshot({path:out+'/tent-old-'+lang+'.png'});
// แตะเต็นท์ → ปัดฝุ่น
await E(t=>__g2.tapWorld(t.x*16+16,t.y*16+4),t);
let dn=false;for(let k=0;k<60&&!dn;k++){await W(250);dn=await E(()=>!!(__g2.S.tentOld&&__g2.S.tentOld.done))}
ok(dn,'แตะแล้วปัดฝุ่นเสร็จ');ok(await E(()=>(__g2.S.done||{}).tent===1),'นับเป็นเต็นท์ 1 หลัง');
await W(1500);const q2=await E(()=>__g73.qCur().id);ok(q2!=='tent','เควสเต็นท์ผ่านแล้ว → '+q2);
await closeAll(4);for(let k=0;k<3;k++){if(await E(()=>document.getElementById('shade').classList.contains('on'))){await p.keyboard.press('Escape');await W(400)}}await W(800);await p.screenshot({path:out+'/tent-clean-'+lang+'.png'});
// แตะอีกครั้ง = ถามนอน
await E(t=>__g2.tapWorld(t.x*16+16,t.y*16+4),t);let dd='';for(let k=0;k<30&&!dd;k++){await W(250);dd=await dlg()}
ok(/นอน|Sleep/.test(dd),'แตะเต็นท์ที่สะอาดแล้ว = ถามนอน: '+dd.slice(0,60));if(lang==='en')ok(!thai(dd),'โหมดอังกฤษไม่มีไทย');
await closeAll(3);
// วางครั้งเดียว
await E(()=>__g147.put());ok(await E(()=>{let n=0;for(const o of __g2.OBJ)if(o===25)n++;return n})===1,'ไม่วางซ้ำ');
// เซฟเก่า: บทหลังเต็นท์ ไม่ได้เต็นท์เก่า
ok(await E(()=>{const S=__g2.S,o=S.tentOld,d=S.done.tent;S.tentOld=null;S.done.tent=0;S.q={c:1,i:0};const w=__g147.want();S.tentOld=o;S.done.tent=d;return w===false}),'ผู้เล่นที่เลยบท 0 แล้วไม่ได้เต็นท์เก่า');
ok(!errs.length,'ไม่มี error '+errs.slice(0,2).join(' / '));
await b.close();console.log(fail?`FAIL ${fail}`:'ผ่านทั้งหมด');process.exit(fail?1:0)})();
