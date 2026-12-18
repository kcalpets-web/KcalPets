// สวนจิ๋ว v2 · ทดสอบตู้ไปรษณีย์หน้าบ้าน (a142)
// ใช้: NODE_PATH=$(npm root -g) node garden/test/mailbox.js [th|en] [โฟลเดอร์ภาพ]
const {chromium}=require('playwright');const path=require('path'),fs=require('fs');
const LANG=process.argv[2]||'th',OUT=process.argv[3]||'/tmp/mailbox',URL='file://'+path.resolve(__dirname,'../v2/index.html');fs.mkdirSync(OUT,{recursive:true});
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
  for(const id in __g86.NPCH){if(id==='d1'||id==='gl')continue;const s=__g86.hrS(id);s.met=1;s.h=3;s.p=0}__g2.hour=9;__g2.rain=false;if(S.done)delete S.done.ptower});
await E(()=>{__g116.setDay(2,10,9);__g137.reset();__g2.hour=9});
await E(()=>__g83.land('home'));await W(3000);await closeAll(4);

// 1) ยังไม่รู้จักกัลลี = ยังฝากไม่ได้
await E(()=>__g140.force());
ok('ยังไม่รู้จักกัลลี: ไม่มีตู้',await E(()=>!__g2.S.mbGot&&!__g140.postOK()));
// 2) รู้จักกัลลี → ได้ตู้
await E(()=>{__g86.hrS('gl').met=1});await W(3800);
let d=await E(()=>document.getElementById('dlg').textContent);
ok('รู้จักกัลลีแล้วขึ้นหน้าต่างตู้',await on()&&/กัลลี|Gully/.test(d));ok('ตู้: ไม่มีไทยหลุด',noThai(d));
ok('ได้ตู้ 1 ใบ + ฝากส่งได้',await E(()=>(__g2.S.kit||{}).mbox===1&&__g140.postOK()));
await p.screenshot({path:`${OUT}/${LANG}-1-gift.png`});
await p.click('#dlg.on .acts button:first-child');await W(400);
// 3) วางตู้ แตะตู้ แล้วฝากของ
await E(()=>__g142.put(1,-1));await W(300);
const x0=await E(()=>{const r=__g140.rqS();r.L.forEach(x=>{x.done=0;x.mail=0});const x=r.L[0];__g2.S.inv[x.m]=(__g2.S.inv[x.m]||0)+x.n;__g2.S.found[x.m]=1;return {...x,p:__g86.hrS(x.id).p||0}});
await E(()=>{const P=__g141.pos();__g61.gt(P[0]+1,P[1]-1)});await W(1500);
ok('แตะตู้: เปิดหน้าตู้',await on()&&await E(()=>!!document.querySelector('#dlg [data-mb]')));
d=await E(()=>document.getElementById('dlg').textContent);ok('หน้าตู้: ไม่มีไทยหลุด',noThai(d));
await p.screenshot({path:`${OUT}/${LANG}-2-box.png`});
await E(()=>document.querySelector('#dlg [data-mb="0"]').click());await W(600);
ok('ฝากแล้ว: ของหาย + จดไว้',await E(x=>{const r=__g140.rqS();return !!r.L[0].mail&&r.mail.length===1&&(__g2.S.inv[x.m]||0)===0},x0));
ok('หน้าตู้เปิดใหม่ แถวขึ้นว่าฝากแล้ว',await E(()=>!!document.querySelector('#dlg [data-mb="0"].dn')));
await closeAll(2);ok('ยังไม่มีธง',await E(()=>!__g142.flag()));
// 4) เช้าวันใหม่ → ธงยก → เปิดดู → ธงลง
await E(()=>__g140.force());
ok('เช้าใหม่: ธงยก + หัวใจ +2',await E(x=>__g142.flag()&&(__g86.hrS(x.id).p||0)===Math.min(10,x.p+2),x0));
await E(()=>{try{closeSheet()}catch(e){}});await closeAll(2);await W(800);await p.screenshot({path:`${OUT}/${LANG}-3-flag.png`});
await E(()=>__g142.mbOpen());await W(500);d=await E(()=>document.getElementById('dlg').textContent);
ok('หน้าตู้มีของตอบแทนเช้านี้',/ของตอบแทนเช้านี้|thanks/.test(d));ok('ของตอบแทน: ไม่มีไทยหลุด',noThai(d));
await p.screenshot({path:`${OUT}/${LANG}-4-thanks.png`});await closeAll(2);
ok('ดูแล้วธงลง',await E(()=>!__g142.flag()));
ok('ไม่มี error ในหน้า'+(errs.length?' '+errs.slice(0,3).join(' | '):''),!errs.length);
R.forEach(x=>console.log(x));const bad=R.filter(x=>x[0]==='✗').length;console.log(`\n${LANG}: ${bad?bad+' ไม่ผ่าน':'ผ่าน'}`);await b.close();process.exit(bad?1:0)})().catch(e=>{console.error('CRASH',e.message);process.exit(2)});
