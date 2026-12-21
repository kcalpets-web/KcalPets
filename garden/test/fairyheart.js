// ทดสอบ m105 (a152): จบบท = หัวใจแห่งแฟรี่ (ไม่รวมเกาะ) · สมุดแท็บหัวใจ · ครบ 8 = ฉากจบ · เซฟที่รวมเกาะแล้วแยกกลับ
// NODE_PATH=$(npm root -g) node garden/test/fairyheart.js [th|en] [โฟลเดอร์ภาพ] [เซฟที่รวมเกาะแล้ว.json]
const {chromium}=require('playwright'),path=require('path'),fs=require('fs');
const lang=process.argv[2]||'th',out=process.argv[3]||'/tmp/gfh',mg=process.argv[4]||path.resolve(__dirname,'fixtures/merged.json');fs.mkdirSync(out,{recursive:true});
const URL='file://'+path.resolve(__dirname,'../v2/index.html');
let fail=0;const ok=(c,m)=>{console.log((c?'  ok   ':'  FAIL ')+m);if(!c)fail++};
const TH=/[\u0E00-\u0E7F]/;
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:390,height:844},hasTouch:true});
const errs=[];p.on('pageerror',e=>errs.push(e.message));const E=(f,a)=>p.evaluate(f,a),W=ms=>p.waitForTimeout(ms);
const on=()=>E(()=>document.getElementById('dlg').classList.contains('on'));
const closeAll=async n=>{for(let k=0;k<(n||8);k++){if(await on()){await p.click('#dlg.on .acts button:last-child');await W(250)}else await W(120)}};
const thaiCheck=async where=>{if(lang!=='en')return;const t=await E(()=>{const q=s=>{const e=document.querySelector(s);return e&&getComputedStyle(e).display!=='none'?e.innerText:''};return [q('#dlg.on'),q('#sheet'),q('#intro.on .itx'),q('#pxt')].join(' ').replace(/ไทย/g,'')});
  const m=t.match(/[\u0E00-\u0E7F]+/g);ok(!m,`${where}: ไม่มีไทยในโหมดอังกฤษ ${m?m.slice(0,4).join(','):''}`)};
await p.goto(URL);await W(1500);
await p.click(`[data-nl="${lang}"]`);await W(300);await p.click('[data-nv="next"]');await W(400);await p.fill('#pname','Mo');await p.click('[data-nv="go"]');
await E(()=>__g72.introEnd());await W(3700);
await p.click('#prnd');await W(600);await p.click('#pdone');await W(400);await p.click('#dlg.on .acts button:last-child');await W(2500);await closeAll(4);
// 1) จบบท 1 → คัตซีนหัวใจ ไม่รวมเกาะ
await E(()=>{const S=__g2.S;S.q={c:2,i:0,e:0}});
let saw=false,cap='';for(let t=0;t<60;t++){await W(500);if(await E(()=>__g152.FX.on)){saw=true;break}}
ok(saw,'จบบทบึงบัว → เริ่มคัตซีนหัวใจ');
if(saw){for(let t=0;t<14;t++){await W(700);const k=await E(()=>{const e=document.querySelector('#intro.on .itx');return e?e.innerText:''});if(/Fairy Heart|หัวใจแห่งแฟรี่/.test(k)){cap=k;await W(4200);await p.screenshot({path:`${out}/${lang}-heart.png`});await thaiCheck('คัตซีนหัวใจ');break}}
  ok(!!cap,'คำบรรยายหัวใจ: '+cap.slice(0,60));
  for(let t=0;t<12&&await E(()=>__g152.FX.on);t++){await E(()=>{const c=document.querySelector('#intro.on canvas');c&&c.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true}))});await p.mouse.click(195,400);await W(500)}
  await W(1500)}
const r1=await E(()=>{const S=__g2.S;return {fh:Object.keys(S.fh||{}),mg:Object.keys(S.mg||{}).filter(k=>k!=='home'),on:__g91.MG.on,fx:__g152.FX.on}});
ok(r1.fh.join()==='marsh'&&!r1.mg.length&&!r1.on&&!r1.fx,`ได้หัวใจบึงบัว ไม่รวมเกาะ (fh=${r1.fh} mg=${r1.mg})`);
await W(1500);await thaiCheck('toast หลังได้หัวใจ');await closeAll(4);
// 2) สมุดแท็บหัวใจ
const bk=await E(()=>{try{const h=__g152.book();return {fh:/data-tab="fh"/.test(h),n:(h.match(/class="card /g)||[]).length,has:/1 \/ 8/.test(h)}}catch(e){return {err:e.message}}});
ok(bk.fh&&bk.n>=8&&bk.has,`แท็บหัวใจ: ${JSON.stringify(bk)}`);
await E(()=>document.getElementById('book').click());await W(700);
const ht=await E(()=>!!document.querySelector('[data-tab="fh"]'));ok(ht,'ปุ่มแท็บหัวใจอยู่ในสมุด');
if(ht){await p.click('[data-tab="fh"]');await W(500);await p.screenshot({path:`${out}/${lang}-book.png`});await thaiCheck('สมุดหัวใจ');}
await p.click('#backb',{force:true}).catch(()=>{});await W(400);await E(()=>{const s=document.getElementById('shade');s&&s.classList.contains('on')&&s.click()});await W(400);
// 3) ครบ 8 → คัตซีนรวมหัวใจ → ฉากจบ
await E(()=>{const S=__g2.S;S.fh={};for(const k of __g152.IDS)if(k!=='north')S.fh[k]=1;S.q={c:8,i:0,e:1}});
let all=false;for(let t=0;t<60;t++){await W(500);if(await E(()=>__g152.FX.on&&__g152.ISC.some(s=>s.k==='qall'))){all=true;break}}
ok(all,'ดวงสุดท้าย → มีฉากหัวใจรวมกัน');
if(all){for(let t=0;t<40;t++){await W(500);const s=await E(()=>{const x=__g152.ISC[__g152.INTRO.i];return x&&x.k});if(s==='qall'){await W(6000);await p.screenshot({path:`${out}/${lang}-all.png`});break}}
  for(let t=0;t<20&&await E(()=>__g152.FX.on);t++){await p.mouse.click(195,400);await W(400)}}
let end=false;for(let t=0;t<40;t++){await W(500);if(await E(()=>__g152.INTRO.on&&__g152.ISC.some(s=>/^x/.test(s.k)))){end=true;break}}
ok(end&&await E(()=>__g152.allH()),'ครบ 8 ดวง → เข้าฉากจบ');
// 4) เซฟที่รวมเกาะแล้ว → แยกกลับ
if(fs.existsSync(mg)){const sv=fs.readFileSync(mg,'utf8');
  const p2=await b.newPage({viewport:{width:390,height:844},hasTouch:true});const e2=[];p2.on('pageerror',e=>e2.push(e.message));
  await p2.goto(URL);await p2.evaluate(([s,l])=>{const o=JSON.parse(s);o.lang=l;localStorage.setItem('tinygarden2_save',JSON.stringify(o))},[sv,lang]);await p2.reload();await p2.waitForTimeout(2500);
  const pre=await p2.evaluate(()=>{const S=__g2.S;return {mg:Object.keys(S.mg||{}).filter(k=>k!=='home').length,fill:__g152.homeRuns().size,scn:__g81.SCN}});
  console.log('  เซฟเดิม:',JSON.stringify(pre));
  if(pre.scn!=='home')await p2.evaluate(()=>__g81.land('home'));
  for(let k=0;k<40;k++){await p2.waitForTimeout(500);if(await p2.evaluate(()=>!!__g2.S.unmg))break;
    await p2.evaluate(()=>{const b=document.querySelector('#dlg.on .acts button:last-child');b&&b.click()})}
  await p2.waitForTimeout(1200);
  const r=await p2.evaluate(()=>{const S=__g2.S,M=__g2;let land=0,objs=0;const F=[];for(const k in (S.mgF||{}))F.push(k);
    return {unmg:S.unmg,mg:Object.keys(S.mg||{}).length,mgF:F.length,fh:Object.keys(S.fh||{}).length,dlg:document.getElementById('dlg').innerText.slice(0,200),dock:M.DOCK&&M.MAP[Math.floor(M.DOCK[0]/16)+Math.floor(M.DOCK[1]/16)*M.MW]}});
  ok(r.unmg&&!r.mg&&!r.mgF,`แยกเกาะแล้ว (mg=${r.mg} mgF=${r.mgF})`);ok(r.fh===8,`ได้หัวใจตามบทที่จบ ${r.fh}/8`);
  ok(/กลับไปอยู่ที่เดิม|back where/.test(r.dlg),'มีไดอะล็อกอธิบาย');
  await p2.screenshot({path:`${out}/${lang}-unmerge.png`});
  if(lang==='en'){const t=await p2.evaluate(()=>document.getElementById('dlg').innerText);ok(!TH.test(t),'ไดอะล็อกแยกเกาะไม่มีไทย')}
  await p2.evaluate(()=>{const b=document.querySelector('#dlg.on .acts button');b&&b.click()});await p2.waitForTimeout(500);
  // ไปเกาะอื่นแล้วกลับ: ไม่มี error · ทะเลวาดใหม่
  for(const i of ['marsh','shore','home']){await p2.evaluate(i=>__g81.land(i),i);await p2.waitForTimeout(2600);await p2.evaluate(()=>{const b=document.querySelector('#dlg.on .acts button:last-child');b&&b.click()})}
  await p2.screenshot({path:`${out}/${lang}-home-after.png`});
  const again=await p2.evaluate(()=>({mg:Object.keys(__g2.S.mg||{}).length,fx:__g152.FX.on}));ok(!again.mg,'ไม่กลับไปรวมอีก');
  ok(!e2.length,'เซฟเก่า: ไม่มี error '+e2.slice(0,2).join(' / '));await p2.close()}
else console.log('  skip เซฟที่รวมเกาะ (ไม่มีไฟล์ '+mg+')');
ok(!errs.length,'ไม่มี error '+errs.slice(0,2).join(' / '));
await b.close();console.log(fail?`FAIL ${fail}`:'ผ่านทั้งหมด');process.exit(fail?1:0)})();
