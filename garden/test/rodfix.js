// ทดสอบ m99 (a146): คันเบ็ดไม่หายตอนสร้างเกาะ · กันพลาดตอนเควสตกปลา · หญ้าสูงแตะครั้งเดียว · กดเสร็จโดยไม่วาง · น้องไม่ดมตอนสร้างเกาะ
// NODE_PATH=$(npm root -g) node garden/test/rodfix.js [th|en] [โฟลเดอร์ภาพ]
const {chromium}=require('playwright'),path=require('path'),fs=require('fs');
const lang=process.argv[2]||'th',out=process.argv[3]||'/tmp/grod';fs.mkdirSync(out,{recursive:true});
const URL='file://'+path.resolve(__dirname,'../v2/index.html');
let fail=0;const ok=(c,m)=>{console.log((c?'  ok   ':'  FAIL ')+m);if(!c)fail++};
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:390,height:844},hasTouch:true});
const errs=[];p.on('pageerror',e=>errs.push(e.message));const E=(f,a)=>p.evaluate(f,a),W=ms=>p.waitForTimeout(ms);
const toasts=()=>E(()=>[...document.querySelectorAll('.toast,#toast,.pxt,#pxt')].filter(e=>e.offsetParent).map(e=>e.innerText.replace(/\s+/g,' ')).join(' | '));
const thai=s=>/[\u0E00-\u0E7F]/.test(s);
await p.goto(URL);await W(1500);
await p.click(`[data-nl="${lang}"]`);await W(300);await p.click('[data-nv="next"]');await W(400);await p.fill('#pname','Mo');await p.click('[data-nv="go"]');
await E(()=>__g72.introEnd());await W(1500);
ok(await E(()=>!!__g2.S.creating),'อยู่ในหน้าสร้างเกาะ');
ok(await E(()=>__g146.sniff()===null),'ระหว่างสร้างเกาะ น้องไม่ดมของ');
await p.click('#prnd');await W(600);await p.click('#pdone');await W(400);await p.click('#dlg.on .acts button:last-child');await W(2500);
const r1=await E(()=>{const S=__g2.S,d=(S.drops||[]).find(d=>d.id==='rod');return {cr:!!S.creating,d,bot:(S.drops||[]).some(d=>d.id==='bottle'),sp:[__g2.SPAWN?__g2.SPAWN[0]/16|0:null]}});
ok(!r1.cr,'ล็อกเกาะแล้ว');ok(!!r1.d,'หลังสร้างเกาะ มีคันเบ็ดบนพื้น '+JSON.stringify(r1.d));ok(r1.bot,'มีขวดบนพื้นด้วย');
if(r1.d)ok(await E(d=>{const D=__g146.dock();return !D||Math.hypot(d.x*16+8-D[0],d.y*16+8-D[1])>=56},r1.d),'คันเบ็ดไม่ติดท่าเรือ');
// เก็บคันเบ็ดได้จริง
if(r1.d){await E(d=>__g2.tapWorld(d.x*16+8,d.y*16+6),r1.d);for(let k=0;k<60;k++){await W(300);if(await E(()=>__g146.found('rod')))break}
  ok(await E(()=>__g146.found('rod')),'เดินไปเก็บคันเบ็ดได้');await E(()=>{for(let k=0;k<6;k++){const d=document.getElementById('dlg');if(d.classList.contains('on'))d.querySelector('.acts button:last-child').click()}})}
// กันพลาด: ถึงเควสตกปลาแต่ไม่มีคันเบ็ด
await E(()=>{const S=__g2.S;if(S.got)delete S.got.rod;if(S.found)delete S.found.rod;S.drops=(S.drops||[]).filter(d=>d.id!=='rod');const c=__g73.QCH[0];S.q={c:0,i:c.q.findIndex(q=>q.id==='fish')}});
ok(await E(()=>__g73.qCur().id)==='fish','ตั้งเควสเป็นตกปลา · ไม่มีคันเบ็ด');
let got=false,tx='';for(let k=0;k<12&&!got;k++){await W(500);got=await E(()=>(__g2.S.drops||[]).some(d=>d.id==='rod'));tx=await toasts()}
ok(got,'กันพลาด: วางคันเบ็ดบนหาดให้ใหม่');ok(/Pixie/.test(tx),'มีข้อความบอก: '+tx.slice(0,80));if(lang==='en')ok(!thai(tx),'โหมดอังกฤษไม่มีไทย');
await p.screenshot({path:out+'/rod-'+lang+'.png'});
// หญ้าสูงแตะครั้งเดียว
await E(()=>{const S=__g2.S;S.q={c:0,i:0}});
const g=await E(()=>{const M=__g2,P=M.P,px=P.x/16,py=P.y/16,r=[];for(let i=0;i<M.MW*M.MH;i++)if(M.OBJ[i]===5)r.push([i%M.MW,(i/M.MW)|0]);r.sort((a,b)=>Math.hypot(b[0]-px,b[1]-py)-Math.hypot(a[0]-px,a[1]-py));return r.find(t=>Math.hypot(t[0]-px,t[1]-py)>4)||null});
if(!g)ok(true,'ไม่มีหญ้าสูงไกล ๆ (ข้าม)');else{const f0=await E(()=>(__g2.S.inv||{}).fiber||0);await E(t=>__g2.tapWorld(t[0]*16+8,t[1]*16+6),g);
  let f1=f0;for(let k=0;k<80&&f1===f0;k++){await W(300);f1=await E(()=>(__g2.S.inv||{}).fiber||0)}ok(f1>f0,'แตะหญ้าสูงไกล ๆ ครั้งเดียว ได้เส้นใย '+f0+'→'+f1)}
// กดเสร็จในโหมดวางโดยยังไม่ได้วาง
await E(()=>__g146.place('campfire'));await W(600);const sites0=await E(()=>Object.keys(__g2.S.sites||{}).length);
await p.click('#pdone');await W(700);const t2=await toasts();
ok(await E(()=>Object.keys(__g2.S.sites||{}).length)===sites0,'ไม่ได้วางอะไร');
ok(lang==='th'?/ยังไม่ได้วาง/.test(t2):/Nothing placed/.test(t2),'บอกว่ายังไม่ได้วาง: '+t2.slice(0,90));ok(!/(^| )วางแล้ว|Placed ·|^Placed/.test(t2.replace(/ยังไม่ได้วาง[^|]*/,'')),'ไม่ขึ้น "วางแล้ว"');
await E(()=>__g146.gainMat('seaglass',1));await W(300);ok(await E(()=>((__g2.S.inv||{}).seaglass||0)>=1),'ให้แก้วทะเลผ่าน gainMat ได้ ไม่ error');
ok(!errs.length,'ไม่มี error '+errs.slice(0,2).join(' / '));
await b.close();console.log(fail?`FAIL ${fail}`:'ผ่านทั้งหมด');process.exit(fail?1:0)})();
