// ทดสอบ m104 (a151): เควสกลินท์ข้อ 2 ใช้เสื้อในตู้ชุด · ของเควสเกิดเพิ่มบนเกาะ · รายการชาไม่มีไซต์ที่รอคิว
// NODE_PATH=$(npm root -g) node garden/test/npcfix.js [th|en] [โฟลเดอร์ภาพ]
const {chromium}=require('playwright'),path=require('path'),fs=require('fs');
const lang=process.argv[2]||'th',out=process.argv[3]||'/tmp/gnf';fs.mkdirSync(out,{recursive:true});
const URL='file://'+path.resolve(__dirname,'../v2/index.html');
let fail=0;const ok=(c,m)=>{console.log((c?'  ok   ':'  FAIL ')+m);if(!c)fail++};
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:390,height:844},hasTouch:true});
const errs=[];p.on('pageerror',e=>errs.push(e.message));const E=(f,a)=>p.evaluate(f,a),W=ms=>p.waitForTimeout(ms);
const on=()=>E(()=>document.getElementById('dlg').classList.contains('on'));
const closeAll=async n=>{for(let k=0;k<(n||8);k++){if(await on()){await p.click('#dlg.on .acts button:last-child');await W(250)}else await W(120)}};
await p.goto(URL);await W(1500);
await p.click(`[data-nl="${lang}"]`);await W(300);await p.click('[data-nv="next"]');await W(400);await p.fill('#pname','Mo');await p.click('[data-nv="go"]');
await E(()=>__g72.introEnd());await W(3700);
await p.click('#prnd');await W(600);await p.click('#pdone');await W(400);await p.click('#dlg.on .acts button:last-child');await W(2500);await closeAll(4);
// 1) กลินท์ข้อ 2
const q=await E(()=>{const Q=__g86.NPCH.gn.q[2],S=__g2.S;const a={need:!!(Q.need&&Q.need.t_wcoat),ok0:Q.ok(__g86.hrS('gn'),'gn')};
  S.closet=S.closet||{};S.closet.t_wcoat=1;S.wear=S.wear||{};S.wear.top='t_wcoat';a.ok1=Q.ok(__g86.hrS('gn'),'gn');a.prog=typeof Q.prog==='function'?Q.prog():'';return a});
ok(!q.need&&!q.ok0&&q.ok1,'กลินท์ข้อ 2: ไม่มีเสื้อ=ยัง · มีในตู้=ส่งได้');
await E(()=>{const S=__g2.S,s=__g86.hrS('gn');s.met=1;s.h=Math.max(s.h||0,2);s.qd=s.qd||{};for(let i=0;i<2;i++)s.qd[i]=1;delete s.qd[2];S.visited=S.visited||{};S.visited.north=1;__g81.land('north')});await W(2500);await closeAll(4);
await E(()=>__g86.hrOpen('gn'));await W(800);
const row=await E(()=>!!document.querySelector('[data-hr="q"]'));ok(row,'มีแถวเควสกลินท์');
if(row){await p.click('[data-hr="q"]');await W(900);}
const r2=await E(()=>{const S=__g2.S;return {qd:!!(__g86.hrS('gn').qd||{})[2],cl:!!(S.closet||{}).t_wcoat,wear:(S.wear||{}).top||null}});
ok(r2.qd&&!r2.cl&&!r2.wear,`ส่งแล้ว เสื้อออกจากตู้ (qd=${r2.qd} cl=${r2.cl} wear=${r2.wear})`);
await p.screenshot({path:`${out}/${lang}-glint.png`});await closeAll(6);
// 2) ของเพิ่ม
for(const isl of ['marsh','shore','shroom','desert','ruins','fly','north']){
  const r=await E(i=>{const S=__g2.S;S.dayBy=S.dayBy||{};delete S.dayBy[i];S.visited=S.visited||{};S.visited[i]=1;S.q=null;__g81.land(i);return 1},isl);await W(2300);await closeAll(4);
  const c=await E(i=>{const M=__g2,L=M.S.dropsBy[i]||[],need=__g151.MORE[i],res={};for(const [id,n] of need)res[id]=[L.filter(d=>d.id===id).length,n];
    return {bad:L.filter(d=>M.OBJ[d.x+d.y*M.MW]&&!(d.id==="moss"&&M.OBJ[d.x+d.y*M.MW]===20)).map(d=>d.id+":"+M.OBJ[d.x+d.y*M.MW]),scn:__g81.SCN,res,free:L.every(d=>!M.OBJ[d.x+d.y*M.MW]||(d.id==="moss"&&M.OBJ[d.x+d.y*M.MW]===20))}},isl);
  const good=c.scn===isl&&Object.values(c.res).every(([a,n])=>a>=n)&&c.free;
  ok(good,`${isl}: ${c.bad.join(",")} `+Object.entries(c.res).map(([k,[a,n]])=>`${k} ${a}/${n}`).join(' '));
}
// 3) รายการชา
const t=await E(()=>{const S=__g2.S;S.sites=S.sites||{};S.sites['1,1']={id:'tent',end:__g2.NOW?__g2.NOW()+1e12:Date.now()+1e12,wait:1,dur:1};
  const L=__g61.teaList();delete S.sites['1,1'];return L});
if(t)ok(!t.some(r=>/1,1/.test(r.k)),'ไซต์รอคิวไม่อยู่ในรายการชา');else console.log('  skip รายการชา (ไม่มี hook)');
ok(await E(()=>{const t=[...document.scripts].map(x=>x.textContent).join('').split('คำลงท้ายครับ/จ้ะ').join('').split('ห้ามใช้ ครับ/ค่ะ/คะ/จ้ะ').join('');return !/ครับ|จ้ะ/.test(t)}),'ไม่มีคำลงท้าย ครับ/จ้ะ ในบทพูด');
await E(()=>{const S=__g2.S;S.inv=S.inv||{};})
const pk=await E(()=>{const m=__g2.MAT?__g2.MAT.f_pancake:null;return m?m.need:null});if(pk)ok(pk.honey>=1,'แพนเค้กน้ำผึ้งใช้น้ำผึ้ง '+JSON.stringify(pk));
ok(!errs.length,'ไม่มี error '+errs.slice(0,2).join(' / '));
await b.close();console.log(fail?`FAIL ${fail}`:'ผ่านทั้งหมด');process.exit(fail?1:0)})();
