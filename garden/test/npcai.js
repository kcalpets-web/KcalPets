// สวนจิ๋ว v2 · ทดสอบคุยแบบพิมพ์เอง (a138) · จำลอง window.claude (ลิงก์ claude.ai) · ไม่มี = ไม่มีแถว
// ใช้: NODE_PATH=$(npm root -g) node garden/test/npcai.js [th|en] [โฟลเดอร์ภาพ]
const {chromium}=require('playwright');const path=require('path'),fs=require('fs');
const LANG=process.argv[2]||'th',OUT=process.argv[3]||'/tmp/npcai',URL='file://'+path.resolve(__dirname,'../v2/index.html');fs.mkdirSync(OUT,{recursive:true});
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
await E(()=>__g106.open('mr'));await W(400);
ok('ไม่มี window.claude = ไม่มีแถวพิมพ์คุย',!(await E(()=>!!document.querySelector('#dlg [data-ai]'))));await closeAll(3);
// จำลอง sample
await E(()=>{window.__AIP=[];__g138.SMP=async(input,o)=>{window.__AIP.push(input);const t=document.documentElement.lang==='x'?'':(__g2.S.lang==='en'?'The mushrooms are humming today. Want to listen?':'วันนี้เห็ดร้องเพลงเบา ๆ ด้วยนะ อยากฟังไหม');if(o&&o.onText)o.onText({text:t.slice(0,5),delta:t.slice(0,5)});await new Promise(r=>setTimeout(r,300));return {text:t,truncated:false}}});
await E(()=>__g106.open('mr'));await W(400);ok('มี sample = มีแถวพิมพ์คุย',await E(()=>!!document.querySelector('#dlg [data-ai]')));ok('หน้าคุย: ไม่มีไทยหลุด',await noThai());
await p.click('#dlg [data-ai]');await W(500);ok('เปิดหน้าพิมพ์คุย',await E(()=>!!document.getElementById('aiin')));
await p.fill('#aiin',LANG==='en'?'Hi! What are you doing?':'สวัสดี ทำอะไรอยู่');await p.press('#aiin','Enter');await W(900);
ok('ได้คำตอบ',await E(()=>{const c=[...document.querySelectorAll('.ail.c')];return c.length===1&&c[0].textContent.length>8}));
ok('prompt มีชื่อ/นิสัย/คำถาม',await E(()=>{const q=window.__AIP[0];return /Morel|โมเรล/.test(q)&&/(What are you doing|ทำอะไรอยู่)/.test(q)}));
if(LANG==='en')ok('prompt ภาษาอังกฤษล้วน',await E(()=>!/[\u0E00-\u0E7F]/.test(window.__AIP[0])));
ok('หน้าพิมพ์คุย: ไม่มีไทยหลุด',await noThai());
await p.fill('#aiin','<b>x</b>');await p.click('#aisend');await W(900);ok('ข้อความผู้เล่นไม่เป็น HTML',await E(()=>!document.querySelector('.ailog b')));
ok('ส่งประวัติไปด้วย',await E(()=>/(Earlier in this chat|บทสนทนาก่อนหน้า)/.test(window.__AIP[1])));
await p.screenshot({path:`${OUT}/${LANG}-1-chat.png`});
await p.click('#dlg.on .acts button:last-child');await W(500);ok('กลับไปหน้าคุย',await E(()=>!!document.querySelector('#dlg [data-ai]')));await closeAll(3);
ok('ไม่มี error ในหน้า'+(errs.length?' '+errs.slice(0,3).join(' | '):''),!errs.length);
R.forEach(x=>console.log(x));const bad=R.filter(x=>x[0]==='✗').length;console.log(`\n${LANG}: ${bad?bad+' ไม่ผ่าน':'ผ่าน'}`);await b.close();process.exit(bad?1:0)})().catch(e=>{console.error('CRASH',e.message);process.exit(2)});
