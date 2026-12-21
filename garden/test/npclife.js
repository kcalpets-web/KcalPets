// สวนจิ๋ว v2 · ทดสอบชีวิต NPC รอบ 1 (a134): ตารางเวลา · เดินเล่น · นอน/ปลุก · มีบ้านแล้ว · ตารางในหน้าเพื่อน
// ใช้: NODE_PATH=$(npm root -g) node garden/test/npclife.js [th|en] [โฟลเดอร์ภาพ]
const {chromium}=require('playwright');const path=require('path'),fs=require('fs');
const LANG=process.argv[2]||'th',OUT=process.argv[3]||'/tmp/npclife',URL='file://'+path.resolve(__dirname,'../v2/index.html');fs.mkdirSync(OUT,{recursive:true});
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:390,height:844},deviceScaleFactor:2});
const errs=[];p.on('pageerror',e=>errs.push(e.message));const E=(f,a)=>p.evaluate(f,a),W=ms=>p.waitForTimeout(ms);
const R=[];const ok=(n,c)=>R.push((c?'✓ ':'✗ ')+n);
const on=()=>E(()=>document.getElementById('dlg').classList.contains('on'));
const closeAll=async n=>{for(let k=0;k<(n||8);k++){if(await on()){await p.click('#dlg.on .acts button:last-child');await W(250)}else await W(120)}};
const land=async i=>{await E(i=>__g83.land(i),i);await W(2600);await closeAll(4)};
const shot=n=>p.screenshot({path:`${OUT}/${LANG}-${n}.png`});
await p.goto(URL);await W(1500);
await p.click(`[data-nl="${LANG}"]`);await W(300);await p.click('[data-nv="next"]');await W(400);await p.fill('#pname','Mochi');await p.click('[data-nv="go"]');await W(800);
await E(()=>__g72.introEnd());await W(1200);await p.click('#prnd');await W(600);await p.click('#pdone');await W(400);await p.click('#dlg.on .acts button:last-child');await W(2500);
await E(()=>__g72.PZACT.pxmeet());await W(1600);await closeAll(6);
await E(()=>{const S=__g2.S;S.firstDay='old';S.kitGift=1;S.pz={};for(const k of ['marsh','shore','shroom','desert','ruins','light','fly','north'])S.pz[k]=1;__g85.spS().nd=99999;S.inv=S.inv||{};S.made=S.made||{};S.flySeen=1;S.lampOn=1;
  for(const id in __g86.NPCH){if(id==='d1')continue;const s=__g86.hrS(id);s.met=1;s.h=3}});
await E(()=>{__g2.rain=false});
const L=__=>0;
await land('shroom');
const near=async id=>{await E(id=>{const p=__g2.S.npp[id];const P=__g83.P;P.x=p[0]*16+8;P.y=(p[1]+2)*16+8;P.path=[]},id);await W(600)};
// 1) 9 โมง ทำงาน
await E(()=>{__g2.hour=9});await W(2600);await near('mr');
ok('9 โมง โมเรลยืนที่เดิม',await E(()=>{const p=__g2.S.npp.mr;return __g134.npAct('mr')==='w'&&__g102.M.OBJ[p[0]+p[1]*__g102.M.MW]===82}));
await shot('1-work');
// 2) เที่ยง เดินเล่น
await E(()=>{__g2.hour=12});await W(5000);
ok('เที่ยง โมเรลออกไปเดินเล่น',await E(()=>__g134.npAct('mr')==='k'&&!!__g134.WK.mr));
ok('ที่ยืนเดิมว่าง',await E(()=>{const p=__g2.S.npp.mr;return __g102.M.OBJ[p[0]+p[1]*__g102.M.MW]!==82}));
const wp=new Set();for(let k=0;k<30&&wp.size<2;k++){const w=await E(()=>__g134.WK.mr?[__g134.WK.mr.x,__g134.WK.mr.y].join():'');if(w)wp.add(w);await W(1000)}
ok('เดินไปมาจริง',wp.size>1);
await shot('2-walk');
// แตะคนเดินเล่น → เปิดหน้าคุย
await E(()=>{const w=__g134.WK.mr,P=__g83.P;P.x=w.x+16;P.y=w.y;P.path=[]});await W(300);
await E(()=>{const w=__g134.WK.mr;__g133.tapAt(w.x,w.y-6)});await W(1500);
ok('แตะคนเดินเล่น = คุย',await on());await closeAll(4);
// ฝนตก = อยู่ที่เดิม
await E(()=>{__g2.rain=true});await W(1000);ok('ฝนตก ไม่เดินเล่น',await E(()=>__g134.npAct('mr')==='w'));await E(()=>{__g2.rain=false});
// 3) ดึก นอน
await E(()=>{__g2.hour=23});await W(9000);for(let k=0;k<20&&!await E(()=>__g134.npAct('mr')==='s'&&!__g134.WK.mr);k++)await W(1000);await near('mr');
ok('ห้าทุ่ม นอน',await E(()=>__g134.npAct('mr')==='s'&&!__g134.WK.mr));
ok('กลับมานอนที่เดิม',await E(()=>{const p=__g2.S.npp.mr;return __g102.M.OBJ[p[0]+p[1]*__g102.M.MW]===82}));
await shot('3-sleep');
await E(()=>__g72.PZACT.np_mr());await W(500);
ok('แตะตอนหลับ = ถามปลุก',await E(()=>/Zzz/.test(document.getElementById('dlg').textContent)));
await p.click('#dlg.on .acts button:first-child');await W(400);ok('ปล่อยให้นอน',await E(()=>__g134.npAct('mr')==='s'));
await E(()=>__g72.PZACT.np_mr());await W(500);await p.click('#dlg.on .acts button:last-child');await W(800);
ok('ปลุกแล้วคุยได้',await on()&&await E(()=>__g134.npAct('mr')==='w'));await closeAll(4);
// ฮูทยังใช้ระบบเดิม
ok('ฮูทไม่อยู่ในตาราง',await E(()=>__g134.npAct('ht')==='w'));
// 4) มีบ้านแล้ว
await E(()=>{__g2.hour=10;__g2.S.made.mclinic=1;__g102.start('mclinic');Object.assign(__g2.S.inv,{giantcap:5,wood:20,moss:9});__g102.nhAdd('mclinic');__g2.S.nh.mclinic.end=Date.now()-1e9});await W(3500);await closeAll(4);
ok('โมเรลมีบ้าน',await E(()=>!!__g86.hrS('mr').home));
const hp=await E(()=>{const r=__g2.S.nh.mclinic;return [r.x,r.y]});
await E(hp=>{const P=__g83.P;P.x=hp[0]*16+16;P.y=(hp[1]+3)*16;P.path=[]},hp);await W(800);await shot('4-home-work');
await E(()=>{__g2.hour=23;delete __g2.S.npWk});await W(1500);ok('มีบ้าน: ดึกหลับในบ้าน',await E(()=>__g134.npAct('mr')==='s'));await shot('5-home-sleep');
await E(()=>{__g2.hour=12});await W(5000);ok('มีบ้าน: เดินเล่นรอบบ้าน',await E(()=>!!__g134.WK.mr));await W(3000);await shot('6-home-walk');
// 5) หน้าเพื่อน
await E(()=>{__g2.hour=12;__g132.secGo('friendb')});await W(800);
await p.click('#shbody [data-frw="mr"]');await W(600);
ok('หน้าเพื่อน: มีตารางเวลา',await E(()=>!!document.querySelector('#dlg.on .sch .sr.on')));
await shot('7-friends');
if(LANG==='en')ok('ไม่มีไทยในหน้าต่าง',await E(()=>!/[\u0E00-\u0E7F]/.test(document.getElementById('dlg').textContent)));
await closeAll(3);
ok('ไม่มี error ในหน้า'+(errs.length?' '+errs.slice(0,3).join(' | '):''),!errs.length);
R.forEach(x=>console.log(x));const bad=R.filter(x=>x[0]==='✗').length;console.log(`\n${LANG}: ${bad?bad+' ไม่ผ่าน':'ผ่าน'}`);await b.close();process.exit(bad?1:0)})().catch(e=>{console.error('CRASH',e.message);process.exit(2)});
