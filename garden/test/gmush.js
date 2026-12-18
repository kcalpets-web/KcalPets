// ทดสอบเห็ดเรืองแสงในเหมือง (a145 · m97) · NODE_PATH=$(npm root -g) node garden/test/gmush.js [th|en] [โฟลเดอร์ภาพ]
const {chromium}=require('playwright'),path=require('path'),fs=require('fs');
const lang=process.argv[2]||'th',out=process.argv[3]||'/tmp/ggm';fs.mkdirSync(out,{recursive:true});
const URL='file://'+path.resolve(__dirname,'../v2/index.html');
let fail=0;const ok=(c,m)=>{console.log((c?'  ok   ':'  FAIL ')+m);if(!c)fail++};
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:390,height:844},hasTouch:true});
const errs=[];p.on('pageerror',e=>errs.push(e.message));const E=(f,a)=>p.evaluate(f,a),W=ms=>p.waitForTimeout(ms);
const on=()=>E(()=>document.getElementById('dlg').classList.contains('on'));
const closeAll=async n=>{for(let k=0;k<(n||8);k++){if(await on()){await p.click('#dlg.on .acts button:last-child');await W(250)}else await W(120)}};
await p.goto(URL);await W(1500);
await p.click(`[data-nl="${lang}"]`);await W(300);await p.click('[data-nv="next"]');await W(400);await p.fill('#pname','Mo');await p.click('[data-nv="go"]');
await E(()=>__g72.introEnd());await W(1200);await p.click('#prnd');await W(600);await p.click('#pdone');await W(400);await p.click('#dlg.on .acts button:last-child');await W(2500);
await E(()=>__g72.PZACT.pxmeet());await W(1600);await closeAll(6);
await E(()=>{const S=__g2.S;S.isleLocked=1;S.pz={marsh:1,desert:1};Object.assign(S.tools,{axe:1,pick:1,sickle:1,shovel:1,cpick:1,ipick:1});S.firstDay='old';__g2.rain=false;S.mineHint=1});
await E(()=>__g83.land('desert'));await W(2600);await closeAll(4);
await E(()=>{const e=__g112.EXTRA.ment;__g112.go(e[0]*16+8,(e[1]+4)*16+8);__g112.tap(e[0],e[1])});
for(let i=0;i<40;i++){await W(250);if(await on())break}await closeAll(3);for(let i=0;i<20;i++){await W(250);if(await E(()=>__g112.SCN)==='mine')break}await W(1200);await closeAll(3);
const find=()=>E(o=>{const r=[];for(let y=0;y<__g2.MH;y++)for(let x=0;x<__g2.MW;x++)if(__g112.ob(x,y)===o)r.push([x,y]);return r},136);
let gl=[];for(const f of [60,61,62,100,101]){await E(f=>__g112.goFloor(f),f);await W(1500);await closeAll(3);gl=await find();if(gl.length)break}
ok(gl.length>0,'มีเห็ดเรืองแสงบนพื้นเหมือง');
await E(()=>{try{closeSheet()}catch(e){}});await W(300);
let x,y;for(const g of gl.slice(0,4)){[x,y]=g;await E(([x,y])=>{__g112.go(x*16+8,(y+1)*16+10);__g2.tapWorld(x*16+8,y*16+6)},[x,y]);
for(let i=0;i<20;i++){await W(250);if(await E(([x,y])=>__g112.ob(x,y)!==136,[x,y]))break}await W(600);if(await E(([x,y])=>__g112.ob(x,y)===0,[x,y]))break;
 console.log('    (ข้าม',x,y,await E(()=>[...document.querySelectorAll('.toast,#toast')].map(e=>e.innerText).join('|')),')')}
ok(await E(([x,y])=>__g112.ob(x,y)===0,[x,y]),'แตะแล้วเห็ดหายจากพื้น');
ok(await E(()=>__g112.inv('gmush')>=1),'ได้เห็ดเรืองแสงเข้ากระเป๋า');
await p.screenshot({path:`${out}/${lang}-picked.png`});
await E(()=>{openSheet('bag')});await W(600);
const bag=await E(()=>document.getElementById('sheet').innerText);
ok(bag.includes(lang==='en'?'Glow mushroom':'เห็ดเรืองแสง')||await E(()=>!!document.querySelector('#sheet img')),'เห็นในกระเป๋า');
await p.screenshot({path:`${out}/${lang}-bag.png`});
if(lang==='en'){const t=await E(()=>document.body.innerText);ok(!/[฀-๿]/.test(t),'ไม่มีไทยหลุดโหมดอังกฤษ')}
ok(errs.length===0,'ไม่มี error '+errs.join(' | '));
console.log(fail?`FAIL ${fail}`:'ผ่านทั้งหมด');await b.close();process.exit(fail?1:0)})();
