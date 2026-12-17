// สวนจิ๋ว v2 · ทดสอบตลาดนัด · ไปเยี่ยมเพื่อน · วันหยุด (a137)
// ใช้: NODE_PATH=$(npm root -g) node garden/test/npcmarket.js [th|en] [โฟลเดอร์ภาพ]
const {chromium}=require('playwright');const path=require('path'),fs=require('fs');
const LANG=process.argv[2]||'th',OUT=process.argv[3]||'/tmp/npcmarket',URL='file://'+path.resolve(__dirname,'../v2/index.html');fs.mkdirSync(OUT,{recursive:true});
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

const day=async(m,d,h)=>{await E(([m,d,h])=>{__g116.setDay(m,d,h);__g137.reset();__g2.hour=h},[m,d,h])};
// 1) ตลาดนัด
await day(0,7,10);await E(()=>__g83.land('home'));await W(3500);await closeAll(4);
ok('วันที่ 7 = วันตลาด',await E(()=>__g137.isMarket()&&__g137.mkOpen()));
const L5=await E(()=>__g137.mkList());ok('มีแขก 1–5 คน ('+L5.join(',')+')',L5.length>=1&&L5.length<=5);
await W(4000);const wk=await E(()=>Object.keys(__g134.WK));ok('แขกเดินเล่นที่เกาะบ้าน ('+wk.join(',')+')',L5.some(i=>wk.includes(i)));
const id=L5.find(i=>wk.includes(i))||L5[0];
await E(id=>{const w=__g134.WK[id];if(w){const P=__g83.P;P.x=w.x;P.y=w.y+28;P.path=[];w.hold=20}const t=document.getElementById('toast');if(t)t.style.visibility='hidden'},id);await W(1200);
await p.screenshot({path:`${OUT}/${LANG}-1-market.png`});
await E(id=>__g106.open(id),id);await W(500);ok('หน้าคุยมีแถวแลกของตลาด',await E(()=>!!document.querySelector('#dlg [data-mk]')));ok('หน้าคุย: ไม่มีไทยหลุด',await noThai());
await p.click('#dlg [data-mk]');await W(500);ok('เปิดแลกของ',await E(()=>!!document.querySelector('#dlg [data-mkx]')));ok('แลกของ: ไม่มีไทยหลุด',await noThai());
const t=await E(id=>__g137.offer(id),id);console.log('offer',JSON.stringify(t));
await E(t=>{for(const k in t[0])__g2.S.inv[k]=(__g2.S.inv[k]||0)+t[0][k]},t);
const g0=await E(t=>{const k=Object.keys(t[1])[0];return __g2.S.inv[k]||0},t);
await E(id=>__g137.mkDlg(id),id);await W(400);await p.screenshot({path:`${OUT}/${LANG}-2-swap.png`});await p.click('#dlg [data-mkx]');await W(500);
ok('แลกแล้วได้ของ',await E(([t,g0])=>{const k=Object.keys(t[1])[0];return (__g2.S.inv[k]||0)>g0},[t,g0]));
ok('แลกได้คนละครั้ง',await E(()=>!!document.querySelector('#dlg [data-mkx][disabled]')));
await closeAll(4);
// ปฏิทิน
await E(()=>{try{document.getElementById('calb').click()}catch(e){}});await W(600);
ok('ปฏิทินมีตลาดนัด',await E(()=>!!document.querySelector('.cal-mk')&&document.querySelectorAll('img.mk').length>=3));
if(LANG==='en')ok('ปฏิทิน: ไม่มีไทยหลุด',await E(()=>!/[\u0E00-\u0E7F]/.test(document.querySelector('.cal-mk').textContent)));
await E(()=>{try{closeSheet()}catch(e){}});await E(()=>{document.getElementById('shade')&&document.getElementById('shade').click()});await W(400);
// 2) ไปเยี่ยมเพื่อน
let v=null;for(let d=1;d<=27&&!v;d++){if([7,14,21].includes(d))continue;await day(0,d,18);v=await E(()=>__g137.visit())}
ok('มีวันที่ไปเยี่ยมเพื่อน',!!v);
if(v){console.log('visit',JSON.stringify(v));
  const own=await E(id=>__g87.NPCD[id].isl,v.id);await E(isl=>__g83.land(isl),own);await W(3000);await closeAll(4);
  await E(id=>{__g86.hrS(id).t=null},v.id);
  await E(id=>__g106.open(id),v.id);await W(400);ok('ที่เกาะตัวเอง: ไม่อยู่ ไม่เปิดหน้าคุย',!(await on()));
  await E(isl=>__g83.land(isl),v.isl);await W(4500);await closeAll(4);
  ok('ไปเดินเล่นที่เกาะเพื่อน',await E(id=>!!__g134.WK[id],v.id));
  await E(id=>{const w=__g134.WK[id];if(w){const P=__g83.P;P.x=w.x;P.y=w.y+28;P.path=[];w.hold=20}},v.id);await W(1200);await p.screenshot({path:`${OUT}/${LANG}-3-visit.png`});
  await E(id=>__g134.schDlg(id),v.id);await W(400);ok('ตาราง: บอกว่าไปเยี่ยมใคร',/ไปเยี่ยม|Visiting/.test(await txt()));ok('ตาราง: ไม่มีไทยหลุด',await noThai());await closeAll(3)}
// 3) วันหยุด
await day(0,10,10);const oid=await E(()=>Object.keys(__g86.NPCH).find(i=>__g134.offToday(i)&&!['hp','ms','pl'].includes(i)));
ok('มีคนหยุดวันนี้ ('+oid+')',!!oid);
if(oid){ok('วันหยุด 10 โมง = เดินเล่น',await E(i=>__g134.npAct(i)==='k',oid));await E(i=>__g134.schDlg(i),oid);await W(400);ok('ตารางบอกวันหยุด',/วันหยุด|Day off/.test(await txt()));ok('ตาราง: ไม่มีไทยหลุด',await noThai());await p.screenshot({path:`${OUT}/${LANG}-4-dayoff.png`});await closeAll(3)}
ok('ไม่มี error ในหน้า'+(errs.length?' '+errs.slice(0,3).join(' | '):''),!errs.length);
R.forEach(x=>console.log(x));const bad=R.filter(x=>x[0]==='✗').length;console.log(`\n${LANG}: ${bad?bad+' ไม่ผ่าน':'ผ่าน'}`);await b.close();process.exit(bad?1:0)})().catch(e=>{console.error('CRASH',e.message);process.exit(2)});
