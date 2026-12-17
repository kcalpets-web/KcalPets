// สวนจิ๋ว v2 · ทดสอบอาชีพ NPC (a135): แถวบริการในหน้าคุย · กดแล้วได้ผลจริง · โหมดอังกฤษไม่มีไทย
// ใช้: NODE_PATH=$(npm root -g) node garden/test/npcjobs.js [th|en] [โฟลเดอร์ภาพ]
const {chromium}=require('playwright');const path=require('path'),fs=require('fs');
const LANG=process.argv[2]||'th',OUT=process.argv[3]||'/tmp/npcjobs',URL='file://'+path.resolve(__dirname,'../v2/index.html');fs.mkdirSync(OUT,{recursive:true});
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:390,height:844},deviceScaleFactor:2});
const errs=[];p.on('pageerror',e=>errs.push(e.message));const E=(f,a)=>p.evaluate(f,a),W=ms=>p.waitForTimeout(ms);
const R=[];const ok=(n,c)=>R.push((c?'✓ ':'✗ ')+n);
const on=()=>E(()=>document.getElementById('dlg').classList.contains('on'));
const closeAll=async n=>{for(let k=0;k<(n||8);k++){if(await on()){await p.click('#dlg.on .acts button:last-child');await W(250)}else await W(120)}};
const txt=()=>E(()=>document.getElementById('dlg').textContent);
await p.goto(URL);await W(1500);
await p.click(`[data-nl="${LANG}"]`);await W(300);await p.click('[data-nv="next"]');await W(400);await p.fill('#pname','Mochi');await p.click('[data-nv="go"]');await W(800);
await E(()=>__g72.introEnd());await W(1200);await p.click('#prnd');await W(600);await p.click('#pdone');await W(400);await p.click('#dlg.on .acts button:last-child');await W(2500);
await E(()=>__g72.PZACT.pxmeet());await W(1600);await closeAll(6);
await E(()=>{const S=__g2.S;S.firstDay='old';S.kitGift=1;S.pz={};S.visited={};for(const k of ['marsh','shore','shroom','desert','ruins','light','fly','north']){S.pz[k]=1;S.visited[k]=1}__g85.spS().nd=99999;S.inv=S.inv||{};S.made=S.made||{};S.flySeen=1;S.lampOn=1;
  for(const id in __g86.NPCH){if(id==='d1')continue;const s=__g86.hrS(id);s.met=1;s.h=3}__g2.hour=20;__g2.rain=false});
const nonThai=async()=>LANG!=='en'||!/[\u0E00-\u0E7F]/.test(await txt());
const open=async id=>{await closeAll(3);await E(id=>__g106.open(id),id);await W(400)};
const job=async id=>{await open(id);const has=await E(()=>!!document.querySelector('#dlg [data-job]'));if(!has)return false;await p.click('#dlg [data-job]');await W(500);return true};
const ids=['gc','ms','pc','bl','gl','sf','sg','tk','lm','pl','fr','ew'];
for(const id of ids){const h=await job(id);ok(`${id}: มีแถวบริการ + เปิดได้`,h&&await on());ok(`${id}: ไม่มีไทยหลุด`,await nonThai());await p.screenshot({path:`${OUT}/${LANG}-${id}.png`})}
await closeAll(3);
// ผลจริง
ok('ดูดวง: ได้ไพ่วันนี้',await E(()=>!!__g135.fortK()));
ok('เกาะนำโชคเป็นเกาะที่ไปแล้ว',await E(()=>!!__g135.blIsle()));
ok('ตำนานนับเรื่อง',await E(()=>__g2.S.legN===1));
// แลกของ
await E(()=>{const t=__g135.trToday()[0];for(const k in t[0])__g2.S.inv[k]=(__g2.S.inv[k]||0)+t[0][k]});
const before=await E(()=>{const t=__g135.trToday()[0],k=Object.keys(t[1])[0];return [k,__g2.S.inv[k]||0,t[1][k]]});
await E(()=>__g135.tradeDlg());await W(300);await p.click('#dlg [data-tr="0"]');await W(500);
ok('แลกของได้จริง',await E(b=>(__g2.S.inv[b[0]]||0)===b[1]+b[2],before));await closeAll(3);
// ไปรษณีย์ → ส่งของให้ฮอปเปอร์
await E(()=>{__g2.S.inv.pebble=(__g2.S.inv.pebble||0)+3;delete __g2.S.job.gl});
await E(()=>__g135.mailDlg());await W(300);await p.click('#dlg [data-ml="hp"]');await W(500);
const gk=await E(()=>!!document.querySelector('#dlg [data-gk]'));if(gk){await p.click('#dlg [data-gk]');await W(600)}
ok('ส่งของทางไปรษณีย์ (หัวใจฮอปเปอร์ขึ้น + นับว่าใช้แล้ว)',await E(()=>__g86.hrS('hp').g===__g2.S.job.gl&&__g2.S.job.gl!=null));await closeAll(4);
// ใช้แล้ววันนี้ = แถวเป็นสีจาง
await open('lm');const dn=await E(()=>{const r=document.querySelector('#dlg [data-job]');return r&&r.classList.contains('dn')});ok('ใช้แล้ว: แถวจาง',dn);await closeAll(3);
ok('ไม่มี error ในหน้า'+(errs.length?' '+errs.slice(0,3).join(' | '):''),!errs.length);
R.forEach(x=>console.log(x));const bad=R.filter(x=>x[0]==='✗').length;console.log(`\n${LANG}: ${bad?bad+' ไม่ผ่าน':'ผ่าน'}`);await b.close();process.exit(bad?1:0)})().catch(e=>{console.error('CRASH',e.message);process.exit(2)});
