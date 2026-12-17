// สวนจิ๋ว v2 · ทดสอบบทสนทนา NPC (a136) + สองคนเจอกันแล้วคุยกัน (a134)
// ใช้: NODE_PATH=$(npm root -g) node garden/test/npctalk.js [th|en] [โฟลเดอร์ภาพ]
const {chromium}=require('playwright');const path=require('path'),fs=require('fs');
const LANG=process.argv[2]||'th',OUT=process.argv[3]||'/tmp/npctalk',URL='file://'+path.resolve(__dirname,'../v2/index.html');fs.mkdirSync(OUT,{recursive:true});
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:390,height:844},deviceScaleFactor:2});
const errs=[];p.on('pageerror',e=>errs.push(e.message));const E=(f,a)=>p.evaluate(f,a),W=ms=>p.waitForTimeout(ms);
const R=[];const ok=(n,c)=>R.push((c?'✓ ':'✗ ')+n);
const on=()=>E(()=>document.getElementById('dlg').classList.contains('on'));
const closeAll=async n=>{for(let k=0;k<(n||8);k++){if(await on()){await p.click('#dlg.on .acts button:last-child');await W(250)}else await W(120)}};
const txt=()=>E(()=>document.getElementById('dlg').textContent);
const noThai=async()=>LANG!=='en'||!/[\u0E00-\u0E7F]/.test(await txt());
await p.goto(URL);await W(1500);
await p.click(`[data-nl="${LANG}"]`);await W(300);await p.click('[data-nv="next"]');await W(400);await p.fill('#pname','Mochi');await p.click('[data-nv="go"]');await W(800);
await E(()=>__g72.introEnd());await W(1200);await p.click('#prnd');await W(600);await p.click('#pdone');await W(400);await p.click('#dlg.on .acts button:last-child');await W(2500);
await E(()=>__g72.PZACT.pxmeet());await W(1600);await closeAll(6);
await E(()=>{const S=__g2.S;S.firstDay='old';S.kitGift=1;S.pz={};S.visited={};for(const k of ['marsh','shore','shroom','desert','ruins','light','fly','north']){S.pz[k]=1;S.visited[k]=1}__g85.spS().nd=99999;S.inv=S.inv||{};S.made=S.made||{};S.flySeen=1;S.lampOn=1;
  for(const id in __g86.NPCH){if(id==='d1')continue;const s=__g86.hrS(id);s.met=1;s.h=3;s.p=0}__g2.hour=9;__g2.rain=false});
await E(()=>__g83.land('shroom'));await W(2800);await closeAll(4);
// 1) คุย = บทสนทนา มีตัวเลือก
const talk=async id=>{await closeAll(3);await E(id=>__g106.open(id),id);await W(400);await p.click('#dlg [data-hr="talk"]');await W(500)};
await talk('mr');
ok('คุย: ขึ้นบทสนทนา 3 ตัวเลือก',await E(()=>document.querySelectorAll('#dlg [data-cv]').length===3));ok('คุย: ไม่มีไทยหลุด',await noThai());
await p.screenshot({path:`${OUT}/${LANG}-1-convo.png`});
// เลือกหัวข้อโปรด
const fi=await E(()=>{const ch=__g136.choices('mr');return ch.findIndex(c=>c[0]===__g136.FAV.mr)});
const p0=await E(()=>__g86.hrS('mr').p||0);
await p.click(`#dlg [data-cv="${Math.max(0,fi)}"]`);await W(600);
ok('หัวข้อโปรด: หัวใจ +3',fi>=0&&await E(p0=>(__g86.hrS('mr').p||0)-p0===3,p0));ok('ตอบกลับขึ้น',await on());ok('ตอบกลับ: ไม่มีไทยหลุด',await noThai());
await p.screenshot({path:`${OUT}/${LANG}-2-reply.png`});
await closeAll(3);ok('คุยแล้ววันนี้',await E(()=>__g86.hrS('mr').t===__g2.dayIdx?true:__g86.hrS('mr').t!=null));
// ซุบซิบ
await talk('hz');const gi=await E(()=>__g136.choices('hz').findIndex(c=>c[0]==='gossip'));
if(gi>=0){await p.click(`#dlg [data-cv="${gi}"]`);await W(600);const t=await txt();ok('ซุบซิบ: พูดถึงเพื่อนอีกคน',/·/.test(t));ok('ซุบซิบ: ไม่มีไทยหลุด',await noThai());await p.screenshot({path:`${OUT}/${LANG}-3-gossip.png`})}
else ok('ซุบซิบ (วันนี้ไม่มีตัวเลือก ข้าม)',true);
await closeAll(3);
// ความจำ: สร้างบ้านให้ → ทักขอบคุณครั้งเดียว
await E(()=>{__g86.hrS('ht').home=1});
const o1=await E(()=>__g136.opener('ht')===__g136.T.home),o2=await E(()=>__g136.opener('ht')===__g136.T.home);
ok('จำบ้านที่สร้างให้ (ทักครั้งเดียว)',o1&&!o2);await E(()=>{__g86.hrS('ht').home=0});
// ฝน
await E(()=>{__g2.rain=true});ok('ฝน: คำทักเรื่องฝน',await E(()=>{const S=__g2.S;delete S.npMem.gl;return __g136.opener('gl')===__g136.T.rain}));await E(()=>{__g2.rain=false});
// 2) สองคนเจอกันตอนเดินเล่น
await E(()=>{__g2.hour=12});await W(5000);
const hasTwo=await E(()=>!!(__g134.WK.mr&&__g134.WK.hz));ok('เที่ยง โมเรลกับเฮเซลออกมาเดินเล่น',hasTwo);
if(hasTwo){await E(()=>{const W=__g134.WK,a=W.mr,b=W.hz;a.path=[];a.hold=0;a.chat=null;b.chat=null;a.x=b.x+12;a.y=b.y;a.tx=b.tx;a.ty=b.ty;a.seek='hz';const P=__g83.P;P.x=b.x;P.y=b.y+40;P.path=[]});await W(800);
  ok('เจอกันแล้วหยุดคุยกัน',await E(()=>!!(__g134.WK.mr.chat&&__g134.WK.hz.chat)));await W(1200);await p.screenshot({path:`${OUT}/${LANG}-4-chat.png`});
  await E(()=>{const t=document.getElementById('toast');if(t)t.style.visibility='hidden';const w=__g134.WK.hz,P=__g83.P;P.x=w.x;P.y=w.y+30;P.path=[]});await W(1500);await p.screenshot({path:`${OUT}/${LANG}-5-bubble.png`})}
ok('ไม่มี error ในหน้า'+(errs.length?' '+errs.slice(0,3).join(' | '):''),!errs.length);
R.forEach(x=>console.log(x));const bad=R.filter(x=>x[0]==='✗').length;console.log(`\n${LANG}: ${bad?bad+' ไม่ผ่าน':'ผ่าน'}`);await b.close();process.exit(bad?1:0)})().catch(e=>{console.error('CRASH',e.message);process.exit(2)});
