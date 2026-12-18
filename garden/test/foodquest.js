// ทดสอบอาหาร + เควสที่เคยทำไม่ได้ (m98) · NODE_PATH=$(npm root -g) node garden/test/foodquest.js [th|en] [โฟลเดอร์]
// 1) หม้อกองไฟ: ทุกสูตร (ทุกแบบของ "ปลา/ผักอะไรก็ได้") ต้องได้อาหารตรงสูตร  2) ยาจากโมเรล: ตอนเควสคลินิก ให้ยาที่เควสยังขาดเท่านั้น
const {chromium}=require('playwright'),path=require('path'),fs=require('fs');
const lang=process.argv[2]||'th',out=process.argv[3]||'/tmp/gfq';fs.mkdirSync(out,{recursive:true});
const URL='file://'+path.resolve(__dirname,'../v2/index.html');
let fail=0;const ok=(c,m)=>{console.log((c?'  ok   ':'  FAIL ')+m);if(!c)fail++};
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:390,height:844}});
const errs=[];p.on('pageerror',e=>errs.push(e.message));const E=(f,a)=>p.evaluate(f,a),W=ms=>p.waitForTimeout(ms);
await p.goto(URL);await W(1500);
await p.click(`[data-nl="${lang}"]`);await W(300);await p.click('[data-nv="next"]');await W(400);await p.fill('#pname','Mo');await p.click('[data-nv="go"]');
await E(()=>__g72.introEnd());await W(1500);
console.log('1 หม้อกองไฟ');
const r=await E(()=>{const S=__g2.S;S.dw={d1:{met:1}};S.hr=S.hr||{};S.hr.my=Object.assign(S.hr.my||{},{qd:{3:1}});
  const FS=Object.values(Object.assign({},__g2.ITEM,__g2.MAT)).filter(m=>m&&m.w&&m.p!=null&&m.f);
  const G={'*fish':FS.map(f=>f.id),'*sea':FS.filter(f=>f.w==='sea').map(f=>f.id),'*veg':__g2.CROPS.map(c=>c.id)};const res=[];
  for(const r of __g2.RECIPES.filter(r=>r.cc==='food'&&r.at==='fire'&&!r.hide)){const ks=Object.keys(r.need);let combos=[[]];
    for(const k of ks){const nx=[];for(const c of combos)for(const o of (G[k]||[k]))nx.push(c.concat([[o,r.need[k]]]));combos=nx.slice(0,300)}
    let bad=null;for(const c of combos){const pot={};for(const [o,n] of c)pot[o]=(pot[o]||0)+n;const f=__g69.cookFit(pot);if(!f||f[0]!==r.id){bad=JSON.stringify(pot)+' → '+(f?f[0]:'ไหม้');break}}
    res.push([r.id,bad])}
  return res});
for(const [id,bad] of r)ok(!bad,id+(bad?' '+bad:''));
ok(await E(()=>__g69.cookFit({mg:2,tomato:1})[0]==='f_salad'),'ผักบุ้ง 2 + มะเขือเทศ 1 = สลัดผักบุ้ง');
ok(await E(()=>__g69.cookFit({carrot:2,tomato:1})[0]==='f_soup'),'ผักอื่น 3 อย่าง = ซุปผัก');
console.log('2 ยาจากโมเรล');
const g=await E(()=>{const S=__g2.S;S.hr.mr=Object.assign(S.hr.mr||{},{met:1,h:7,qd:{},home:1});const got={};
  for(let i=0;i<5;i++){S.mrDay=-1;__g93.mrTake();document.querySelectorAll('#dlg.on .acts button').forEach(b=>b.click())}
  for(const k of ['m_band','m_salve','m_tea','m_gel','m_poul'])got[k]=(S.inv&&S.inv[k])||0;return got});
ok(g.m_band===2&&g.m_salve===2&&g.m_tea===1&&!g.m_gel&&!g.m_poul,'5 วันได้ยาครบเควส '+JSON.stringify(g));
ok(errs.length===0,'ไม่มี error '+errs.join(' | '));
console.log(fail?`FAIL ${fail}`:'ผ่านทั้งหมด');await b.close();process.exit(fail?1:0)})();
