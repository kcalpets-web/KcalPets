// สวนจิ๋ว v2 · ทดสอบ NPC ทักก่อน + หัวใจของโปรดซ่อน + ของขวัญตามบุคลิก (a143)
// ใช้: NODE_PATH=$(npm root -g) node garden/test/npcgift.js [th|en] [โฟลเดอร์ภาพ]
const {chromium}=require('playwright');const path=require('path'),fs=require('fs');
const LANG=process.argv[2]||'th',OUT=process.argv[3]||'/tmp/npcgift',URL='file://'+path.resolve(__dirname,'../v2/index.html');fs.mkdirSync(OUT,{recursive:true});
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
const ID='mr';
const lk=await E(id=>__g86.NPCH[id].like[0],ID);
const ot=await E(([id,lk])=>{const N=__g86.NPCH[id];const c=['wood','stone','fiber','clay','sand','flint','reed'].find(k=>!N.like.includes(k));const S=__g2.S;S.inv[lk]=3;S.inv[c]=3;return c},[ID,lk]);
// 1) ทักก่อน + ได้คุยทันที
await E(id=>__g106.open(id),ID);await W(500);
ok('ทักก่อน: มีคำพูดบนหัว',await E(()=>!!document.querySelector('#dlg .found .say')));
ok('ทักก่อน: ไม่มีปุ่ม "คุย" แยก',await E(()=>!document.querySelector('#dlg [data-hr="talk"]')));
ok('ทักก่อน: ตัวเลือกตอบ 3 ข้อ',await E(()=>document.querySelectorAll('#dlg [data-cv]').length===3));
ok('ทักก่อน: ♥+2 ทันที',await E(id=>__g86.hrS(id).p===2&&__g86.hrS(id).t!=null,ID));ok('ทักก่อน: ไม่มีไทยหลุด',await noThai());
await p.screenshot({path:`${OUT}/${LANG}-1-greet.png`});
await closeAll(2);await E(id=>__g106.open(id),ID);await W(400);
ok('เปิดซ้ำ: ไม่ได้ ♥ ซ้ำ · คำพูดเดิม',await E(id=>__g86.hrS(id).p===2&&!!document.querySelector('#dlg .found .say'),ID));
const fi=await E(id=>__g136.choices(id).findIndex(c=>c[0]===__g136.FAV[id]),ID);
await p.click(`#dlg [data-cv="${Math.max(0,fi)}"]`);await W(600);
ok('ตอบหัวข้อโปรด: ♥+1',fi>=0&&await E(id=>__g86.hrS(id).p===3,ID));ok('ตอบกลับ: ไม่มีไทยหลุด',await noThai());
await closeAll(2);await E(id=>__g106.open(id),ID);await W(400);
ok('ตอบแล้ว: ตัวเลือกหาย แถวคุยแล้ววันนี้',await E(()=>document.querySelectorAll('#dlg [data-cv]').length===0&&!!document.querySelector('#dlg [data-hr="talk"].dn')));
// 2) หัวใจของโปรดซ่อน
await p.click('#dlg [data-hr="gift"]');await W(500);
ok('ยังไม่รู้: ไม่มีหัวใจแดง',await E(()=>document.querySelectorAll('#dlg .ggrid img.lv').length===0));ok('เลือกของ: ไม่มีไทยหลุด',await noThai());
await p.screenshot({path:`${OUT}/${LANG}-2-picker.png`});
await p.click(`#dlg [data-gk="${lk}"]`);await W(700);
const t1=await txt();
ok('ของโปรด: คำตอบตามบุคลิก',!/ของโปรดข้าเลย! ขอบใจมาก|Why, this is my favourite/.test(t1)&&t1.length>5);
ok('ของโปรด: กระโดด + หัวใจลอย',await E(()=>!!document.querySelector('#dlg .found.gr-j')&&document.querySelectorAll('#dlg .grh').length===5));
ok('ของโปรด: บอกว่ารู้แล้ว',/รู้แล้ว|Now you know/.test(t1));ok('ของโปรด: ไม่มีไทยหลุด',await noThai());
await W(300);await p.screenshot({path:`${OUT}/${LANG}-3-love.png`});
ok('จำได้ว่ารู้แล้ว',await E(([id,k])=>__g143.known(id,k),[ID,lk]));
await closeAll(3);
// วันถัดไป: หัวใจขึ้น + ของทั่วไป = พยักหน้า
await E(id=>{__g86.hrS(id).g=-9},ID);await E(id=>__g106.open(id),ID);await W(400);await p.click('#dlg [data-hr="gift"]');await W(500);
ok('รู้แล้ว: หัวใจแดงขึ้นที่ของโปรด',await E(k=>!!document.querySelector(`#dlg [data-gk="${k}"] img.lv`),lk));
await p.click(`#dlg [data-gk="${ot}"]`);await W(600);
ok('ของทั่วไป: พยักหน้า',await E(()=>!!document.querySelector('#dlg .found.gr-n')));ok('ของทั่วไป: คำตอบตามบุคลิก',!/Oh, for me\? Thank you\.|โอ้ ให้ข้าเหรอ\? ขอบใจนะ/.test(await txt()));
await closeAll(3);
// ข่าวลือ = รู้ของโปรด
const g=await E(()=>{const N=__g86.NPCH.hz;const k=N.like[1]||N.like[0];window.__knowLike('hz',k);return __g143.known('hz',k)});ok('ฟังข่าว: รู้ของโปรด',g);
// ทุกคนมีบทครบ 2+2 ไม่มีคำลงท้ายเพศ
ok('บทครบทุกคน',await E(()=>Object.keys(__g86.NPCH).every(id=>{const r=__g143.GR[id];return r&&r.l.length===2&&r.o.length===2})));
ok('ไม่มี ครับ/ค่ะ/จ้ะ/จ๊ะ',await E(()=>!/ครับ|ค่ะ|คะ|จ้ะ|จ๊ะ/.test(JSON.stringify(__g143.GR)+JSON.stringify(__g143.AG))));
ok('ไม่มี error',errs.length===0);if(errs.length)console.log(errs.slice(0,5).join('\n'));
console.log(R.join('\n'));await b.close();process.exit(R.some(x=>x[0]==='✗')?1:0)})();
