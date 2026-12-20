// ทดสอบ m103 (a150): เควสทำได้ครบ — เสื้อกันหนาวทำด้วยมือ · เบอร์รีป่าเห็ด · อินทผลัมทะเลทราย · กระดาษแผนที่ก่อนระฆัง · เวลาสร้างตรง
// NODE_PATH=$(npm root -g) node garden/test/questfix.js [th|en] [โฟลเดอร์ภาพ]
const {chromium}=require('playwright'),path=require('path'),fs=require('fs');
const lang=process.argv[2]||'th',out=process.argv[3]||'/tmp/gqf';fs.mkdirSync(out,{recursive:true});
const URL='file://'+path.resolve(__dirname,'../v2/index.html');
let fail=0;const ok=(c,m)=>{console.log((c?'  ok   ':'  FAIL ')+m);if(!c)fail++};
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:390,height:844},hasTouch:true});
const errs=[];p.on('pageerror',e=>errs.push(e.message));const E=(f,a)=>p.evaluate(f,a),W=ms=>p.waitForTimeout(ms);
const on=()=>E(()=>document.getElementById('dlg').classList.contains('on'));
const closeAll=async n=>{for(let k=0;k<(n||8);k++){if(await on()){await p.click('#dlg.on .acts button:last-child');await W(250)}else await W(120)}};
const thai=s=>/[\u0E00-\u0E7F]/.test(s);
await p.goto(URL);await W(1500);
await p.click(`[data-nl="${lang}"]`);await W(300);await p.click('[data-nv="next"]');await W(400);await p.fill('#pname','Mo');await p.click('[data-nv="go"]');
await E(()=>__g72.introEnd());await W(1200);await W(2500);
await p.click('#prnd');await W(600);await p.click('#pdone');await W(400);await p.click('#dlg.on .acts button:last-child');await W(2500);await closeAll(4);
// 1) เสื้อกันหนาว
ok(await E(()=>__g150.MAT.t_wcoat.at)==='hand','เสื้อกันหนาวขนแกะ ทำด้วยมือ');
// 2–3) ของประจำเกาะ
for(const [isl,id,n] of [['shroom','berry',3],['desert','dates',2]]){
  await E(i=>{const S=__g2.S;S.dayBy=S.dayBy||{};delete S.dayBy[i];S.visited=S.visited||{};S.visited[i]=1;S.q=null;__g81.land(i)},isl);await W(2500);await closeAll(4);
  const r=await E(([i,id])=>{const M=__g2,L=(M.S.dropsBy[i]||[]).filter(d=>d.id===id);return {n:L.length,scn:__g81.SCN,ok:L.every(d=>!M.OBJ[d.x+d.y*M.MW])}},[isl,id]);
  ok(r.scn===isl&&r.n>=n&&r.ok,`${isl}: ${id} ${r.n} ลูก บนช่องว่าง`);
  await p.screenshot({path:`${out}/${lang}-${isl}.png`});
}
// 4) ลำดับกระดาษปริศนา
const ids=await E(()=>__g150.PUZZLES.map(p=>p.id));ok(ids[ids.length-1]==='pz_bells'&&ids[0]!=='pz_bells','pz_bells อยู่ท้าย: '+ids.join(','));
// 5) เวลาสร้าง
const d=await E(()=>({s:__g150.dur('sail',0),c:__g150.dur('comp',0),se:__g150.dur('sail',1),g:__g150.GUIDE.brickh,h:__g150.GUIDE.house2}));
ok(/7/.test(d.s)&&/วัน/.test(d.s)&&/6/.test(d.c)&&/day/.test(d.se),'เรือใบ '+d.s+' · เข็มทิศ '+d.c+' · '+d.se);
ok(!/8 ชม|12 ชม|8 h|12 h/.test(JSON.stringify([d.g,d.h]))&&/6/.test(d.g[0])&&/7/.test(d.h[1]),'คู่มือบ้าน: '+d.g[0].slice(-12)+' / '+d.h[1].slice(-10));
ok(!errs.length,'ไม่มี error '+errs.slice(0,2).join(' / '));
await b.close();console.log(fail?`FAIL ${fail}`:'ผ่านทั้งหมด');process.exit(fail?1:0)})();
