// สวนจิ๋ว v2 · ทดสอบคำขอจากเพื่อน (a140 · D2)
// ใช้: NODE_PATH=$(npm root -g) node garden/test/requests.js [th|en] [โฟลเดอร์ภาพ]
const {chromium}=require('playwright');const path=require('path'),fs=require('fs');
const LANG=process.argv[2]||'th',OUT=process.argv[3]||'/tmp/requests',URL='file://'+path.resolve(__dirname,'../v2/index.html');fs.mkdirSync(OUT,{recursive:true});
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
// 1) สร้างคำขอ
const L0=await E(()=>{__g140.force();return __g140.rqS().L.map(x=>({...x}))});
ok('มีคำขอ 3 ข้อ',L0.length===3);ok('คนละคนกัน',new Set(L0.map(x=>x.id)).size===L0.length);
ok('ของที่ขอเคยเจอแล้วทุกข้อ',await E(L=>L.every(x=>__g2.S.found[x.m]),L0));
ok('Pixie ขอ 1 ข้อ',await E(()=>{__g61.dqTick();return __g2.S.dq.q.length===1}));
await E(()=>{try{closeSheet()}catch(e){}__g139.openToday()});await W(600);
let t=await body();ok('หน้าวันนี้มีกลุ่มคำขอ',/คำขอ|Requests/.test(t));
ok('แถวคำขอ 3 + Pixie 1',await E(()=>{const R=__g139.rows();return R.filter(r=>r.k.startsWith('rq:')).length===3&&R.filter(r=>r.k.startsWith('dq:')).length===1}));
ok('หน้าวันนี้: ไม่มีไทยหลุด',noThai(t));await p.screenshot({path:`${OUT}/${LANG}-1-today.png`});
// 2) ฝากส่ง: ยังไม่มีหอไปรษณีย์
await E(()=>{const x=__g140.rqS().L[1];__g2.S.inv[x.m]=(__g2.S.inv[x.m]||0)+x.n;__g2.S.found[x.m]=1;const i=__g139.TD.R.findIndex(r=>r.k.startsWith('rq:'+x.id+':'));document.querySelector(`[data-tdi="${i}"]`).click()});await W(500);
let d=await E(()=>document.getElementById('dlg').textContent);ok('หน้ารายละเอียดเปิด',await on());ok('ยังไม่มีหอ = บอกให้สร้าง',/หอไปรษณีย์ให้กัลลี|post tower to send/.test(d));
ok('ยังไม่มีปุ่มฝากส่ง',await E(()=>document.querySelectorAll('#dlg.on .acts button').length===1));ok('รายละเอียด: ไม่มีไทยหลุด',noThai(d));
await p.screenshot({path:`${OUT}/${LANG}-2-detail.png`});await closeAll(2);
// 3) มีหอแล้ว → ฝากกัลลี
const p1=await E(()=>{__g2.S.done=__g2.S.done||{};__g2.S.done.ptower=1;const x=__g140.rqS().L[1];return [x.id,__g86.hrS(x.id).p||0]});
await E(()=>__g140.rqDlg(1));await W(400);ok('มีปุ่มฝากกัลลี',await E(()=>document.querySelectorAll('#dlg.on .acts button').length===2));
await p.click('#dlg.on .acts button:first-child');await W(500);
ok('ฝากแล้ว: ของถูกหัก + จดไว้',await E(()=>{const r=__g140.rqS(),x=r.L[1];return !!x.mail&&r.mail.length===1&&(__g2.S.inv[x.m]||0)===0}));
// 4) ส่งเองที่หน้าคุย
const x0=L0[0];const h0=await E(id=>__g86.hrS(id).p||0,x0.id);
await E(x=>{__g2.S.inv[x.m]=(__g2.S.inv[x.m]||0)+x.n+1;__g2.S.found[x.m]=1},x0);
await E(()=>closeSheet());await W(300);
await E(id=>__g106.open(id),x0.id);await W(500);
ok('หน้าคุยมีแถวคำขอ',await E(()=>!!document.querySelector('#dlg [data-rq].go')));
d=await E(()=>document.getElementById('dlg').textContent);ok('หน้าคุย: ไม่มีไทยหลุด',noThai(d));
await p.screenshot({path:`${OUT}/${LANG}-3-talk.png`});
await E(()=>document.querySelector('#dlg [data-rq]').click());await W(700);
d=await E(()=>document.getElementById('dlg').textContent);
ok('ส่งแล้วได้ของตอบแทน',/ของตอบแทน|This is for you/.test(d)&&/♥ \+4/.test(d));ok('ขอบคุณ: ไม่มีไทยหลุด',noThai(d));
ok('หัวใจ +4 · เหลือของ 1',await E(([x,h0])=>{const p=__g86.hrS(x.id).p||0;return (p===Math.min(10,h0+4))&&__g2.S.inv[x.m]===1&&__g140.rqS().L[0].done===1},[x0,h0]));
await p.screenshot({path:`${OUT}/${LANG}-4-thanks.png`});await closeAll(3);
// 5) Pixie
const tea0=await E(()=>{const q=__g2.S.dq.q[0];__g2.S.inv[q.m]=(__g2.S.inv[q.m]||0)+q.n;return __g2.S.inv.tea||0});
await E(()=>{const r=__g139.rows().find(r=>r.k.startsWith('dq:'));__g139.go(r)});await W(400);
ok('ให้ Pixie แล้วได้ชา',await E(t0=>__g2.S.dq.q[0].done&&(__g2.S.inv.tea||0)===t0+1,tea0));
// 6) เช้าวันใหม่: ของตอบแทนทางไปรษณีย์ + คำขอหมดอายุ
await E(()=>{__g140.rqS().L[2].d0=-50});
await E(()=>__g140.force());
ok('ไปรษณีย์: หัวใจ +2 + มีแถวขอบคุณ',await E(([id,p])=>(__g86.hrS(id).p||0)===Math.min(10,p+2)&&__g139.rows().some(r=>r.k.startsWith('rg:'+id)),p1));
ok('คำขอเก่าที่หมดอายุหายไป · เติมใหม่ครบ 3',await E(()=>{const L=__g140.rqS().L;return L.length===3&&!L.some(x=>x.d0===-50)}));
ok('ไม่ซ้ำคนเมื่อวาน (ถ้ามีคนพอ)',await E(()=>{const r=__g140.rqS();return r.L.every(x=>!r.last.includes(x.id))}));
ok('นับรายสัปดาห์ 2',await E(()=>__g140.rqS().wk.n===2));
await E(()=>__g139.openToday());await W(600);t=await body();ok('เช้าใหม่: ไม่มีไทยหลุด',noThai(t));await p.screenshot({path:`${OUT}/${LANG}-5-next.png`});
ok('ไม่มี error ในหน้า'+(errs.length?' '+errs.slice(0,3).join(' | '):''),!errs.length);
R.forEach(x=>console.log(x));const bad=R.filter(x=>x[0]==='✗').length;console.log(`\n${LANG}: ${bad?bad+' ไม่ผ่าน':'ผ่าน'}`);await b.close();process.exit(bad?1:0)})().catch(e=>{console.error('CRASH',e.message);process.exit(2)});
