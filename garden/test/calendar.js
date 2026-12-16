// สวนจิ๋ว v2 · ทดสอบปฏิทิน วันเกิด หน้าเพื่อน (a106)
// ใช้: NODE_PATH=$(npm root -g) node garden/test/calendar.js [th|en]  · ภาพหน้าจอเก็บที่ /tmp/cal-*.png
const {chromium}=require('playwright');const path=require('path');const LANG=process.argv[2]||'th';
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:390,height:844},deviceScaleFactor:2});
const errs=[];p.on('pageerror',e=>errs.push(e.message));const E=(f,a)=>p.evaluate(f,a),W=ms=>p.waitForTimeout(ms);
const on=()=>E(()=>document.getElementById('dlg').classList.contains('on'));
const closeAll=async n=>{for(let k=0;k<(n||8);k++){if(await on()){await p.click('#dlg.on .acts button:last-child');await W(250)}else await W(120)}};
await p.goto('file://'+path.resolve(__dirname,'../v2/index.html'));await W(1500);
await p.click(`[data-nl="${LANG}"]`);await W(300);await p.click('[data-cy="hair"][data-d="1"]');await p.click('[data-nv="next"]');await W(400);await p.fill('#pname','Mochi');await p.click('[data-nv="go"]');await W(800);
await E(()=>__g72.introEnd());await W(1200);await p.click('#prnd');await W(600);await p.click('#pdone');await W(400);await p.click('#dlg.on .acts button:last-child');await W(2500);
await E(()=>__g72.PZACT.pxmeet());await W(1600);await closeAll(6);
await E(()=>{const S=__g2.S;S.isleLocked=1;S.pz={};for(const k of ['marsh','shore','shroom'])S.pz[k]=1;const d=Math.floor((new Date().getTime()-new Date().getTimezoneOffset()*6e4)/864e5);S.day0=d-10;
 const demo={d1:[6,4],my:[4,8],hp:[3,2],tb:[5,6],hm:[3,0],gl:[2,4],mr:[1,2],hz:[0,6]};for(const id in demo){const s=__g86.hrS(id);s.met=1;s.h=demo[id][0];s.p=demo[id][1]}
 __g86.hrS('d1').t=d;__g86.hrS('my').t=d;__g86.hrS('my').g=d;__g86.hrS('tb').t=d;S.inv=S.inv||{};S.inv.bluebell=2;delete S.bdSeen});
await W(3500);const toast=await E(()=>{const t=document.getElementById('toast');return t?t.textContent:''});console.log('toast:',toast);
console.log('cal',JSON.stringify(await E(()=>__g106.calNow())));
await p.click('#menub',{force:true});await W(400);await p.screenshot({path:'/tmp/cal-'+`m-${LANG}.png`});
await p.click('#friendb',{force:true});await W(600);await p.screenshot({path:'/tmp/cal-'+`f-${LANG}.png`});
await E(()=>{document.getElementById('shbody').scrollTop=9999});await W(300);await p.screenshot({path:'/tmp/cal-'+`f2-${LANG}.png`});
await p.click('#backb');await W(300);await p.click('#menub',{force:true});await W(300);await p.click('#calb',{force:true});await W(600);await p.screenshot({path:'/tmp/cal-'+`c-${LANG}.png`});
await p.click('[data-calm="3"]');await W(400);await p.screenshot({path:'/tmp/cal-'+`c4-${LANG}.png`});await p.click('#backb');await W(300);
const p0=await E(()=>__g86.hrS('hp').p);await E(()=>__g86.hrGift('hp'));await W(400);await p.click('#dlg [data-gk="bluebell"]');await W(700);
await p.screenshot({path:'/tmp/cal-'+`g-${LANG}.png`});const p1=await E(()=>__g86.hrS('hp').p);console.log('hp p',p0,'->',p1);
console.log('bdl',await E(()=>!!document.querySelector('#dlg .bdl')));await closeAll(4);
await E(()=>__g106.open('hp'));await W(400);console.log('ban',await E(()=>!!document.querySelector('#dlg .bdban')));await closeAll(4);
if(LANG==='en'){const th=await E(()=>{const r=/[฀-๿]/;return [__g106.calHTML(),__g106.frHTML()].some(h=>r.test(h.replace(/<[^>]+>/g,'')))});console.log('thai in en',th)}
const okk=toast&&p1===10&&!errs.length;console.log('errs',errs);console.log(`\n${LANG}: ${okk?'ผ่าน':'ไม่ผ่าน'}`);await b.close();process.exit(okk?0:1)})();
