// ทดสอบ m102: หมดแรงระหว่างดึงปลา ปลาไม่หลุด · ของตกใกล้ท่าเรือแตะเก็บได้
// NODE_PATH=$(npm root -g) node garden/test/fishdock.js [th|en] [โฟลเดอร์ภาพ]
const {chromium}=require('playwright'),path=require('path'),fs=require('fs');
const lang=process.argv[2]||'th',out=process.argv[3]||'/tmp/gfd';fs.mkdirSync(out,{recursive:true});
const URL='file://'+path.resolve(__dirname,'../v2/index.html');
let fail=0;const ok=(c,m)=>{console.log((c?'  ok   ':'  FAIL ')+m);if(!c)fail++};
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:390,height:844},hasTouch:true});
const errs=[];p.on('pageerror',e=>errs.push(e.message));const E=(f,a)=>p.evaluate(f,a),W=ms=>p.waitForTimeout(ms);
const on=()=>E(()=>document.getElementById('dlg').classList.contains('on'));
const dlg=()=>E(()=>{const d=document.getElementById('dlg');return d.classList.contains('on')?d.innerText.replace(/\s+/g,' '):''});
const closeAll=async n=>{for(let k=0;k<(n||8);k++){if(await on()){await p.click('#dlg.on .acts button:last-child');await W(250)}else await W(120)}};
const thai=s=>/[\u0E00-\u0E7F]/.test(s);
await p.goto(URL);await W(1500);
await p.click(`[data-nl="${lang}"]`);await W(300);await p.click('[data-nv="next"]');await W(400);await p.fill('#pname','Mo');await p.click('[data-nv="go"]');
await E(()=>__g72.introEnd());await W(1200);
await p.click('#prnd');await W(600);await p.click('#pdone');await W(400);await p.click('#dlg.on .acts button:last-child');await W(2500);
await E(()=>__g72.PZACT.pxmeet());await W(1600);await closeAll(6);
for(let k=0;k<3;k++){if(await E(()=>document.getElementById('shade').classList.contains('on'))){await p.keyboard.press('Escape');await W(400)}}await closeAll(3);
// หมดแรงระหว่างดึงปลา
await E(()=>{const G=__g111;G.EN.v=0.05;G.EN.b=0;G.EN.tired=false;G.FISH.st='reel'});await W(800);
const f=await E(()=>({st:__g111.FISH.st,tired:__g111.EN.tired}));
ok(f.tired,'หมดแรงแล้ว');ok(f.st==='reel','ปลายังไม่หลุด (st='+f.st+')');
await E(()=>{__g111.FISH.st='idle';document.getElementById('fishui').classList.remove('on')});
// ของตกใกล้ท่าเรือ
const r=await E(()=>{const D=__g146.dock(),S=__g2.S;if(!D)return null;S.boatAt='home';const x=Math.floor(D[0]/16),y=Math.floor((D[1]-10)/16);S.drops=S.drops||[];S.drops.push({id:'pebble',x,y});
  __g2.tapWorld(x*16+8,y*16+8);const a=__g2.P.act;return {x,y,k:a&&a.k}});
ok(r&&r.k!=='boat','แตะของใกล้ท่าเรือ ไม่เปิดเรือ ('+JSON.stringify(r)+')');
ok(await E(()=>{const D=__g146.dock(),S=__g2.S;S.drops=S.drops.filter(d=>d.id!=='pebble');__g2.P.act=null;__g2.tapWorld(D[0],D[1]-4);const a=__g2.P.act;return a&&a.k==='boat'}),'แตะเรือ (ไม่มีของ) ยังไปที่เรือ');
ok(!errs.length,'ไม่มี error '+errs.slice(0,2).join(' / '));
await b.close();console.log(fail?`FAIL ${fail}`:'ผ่านทั้งหมด');process.exit(fail?1:0)})();
