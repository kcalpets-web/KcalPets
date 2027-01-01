// NODE_PATH=$(npm root -g) node party/tools/test.js <outdir>  — กติกา · จำลอง · เล่นจริงผ่านหน้าจอ · ภาพหน้าจอ
const {chromium}=require('playwright'),path=require('path'),fs=require('fs');
const out=process.argv[2]||'/tmp/party';fs.mkdirSync(out,{recursive:true});
(async()=>{
 const b=await chromium.launch(),errs=[];let bad=0;
 const ok=(n,v)=>{console.log(v?'ok  ':'FAIL',n);if(!v)bad++};
 const page=async(w,h)=>{const c=await b.newContext({viewport:{width:w,height:h}});const p=await c.newPage();p.setDefaultTimeout(5000);p.on('pageerror',e=>errs.push(e.message));await p.goto('file://'+path.resolve(__dirname,'../index.html'));await p.evaluate(()=>document.fonts.ready);return p};
 const p=await page(390,844);
 const r=await p.evaluate(()=>{
  const {resolve,botPick,ART,autoDeal,shuffle}=__party,o={n:[0,1,2].map(c=>ART.filter(a=>a.c===c).length)};
  const t=a=>{const x=resolve(a);return[x.type,x.take.map(k=>k.length),x.take.flat().sort((a,b)=>a-b).join()===[...a].sort((a,b)=>a-b).join()]};
  o.c31=t([0,1,2,10]);o.same=t([0,1,2,3]);o.c22=t([0,1,10,11]);o.c211=t([0,1,10,20]);o.c32=t([0,1,2,10,11]);o.c221=t([0,1,10,11,20]);o.c111=t([0,10,20]);
  o.sim={};for(let n=3;n<=8;n++){const L=[];for(let g=0;g<1500;g++){const d=shuffle(ART.map((_,i)=>i)),H=Array.from({length:n},()=>d.splice(0,autoDeal(n)));let last=-1,k=0;
   while(k<2000){k++;const pl=H.map(h=>botPick(h,last)),x=resolve(pl);H.forEach((h,i)=>{h.splice(h.indexOf(pl[i]),1);h.push(...x.take[i])});if(x.win>=0)last=x.win;if(H.some(h=>!h.length))break}L.push(k)}
   L.sort((a,b)=>a-b);o.sim[n]={med:L[750],p95:L[1425],max:L[1499]}}
  return o});
 ok('10/10/10',r.n.join()==='10,10,10');
 const eq=(n,v,t,c)=>ok(n+' '+v[1],v[0]===t&&v[2]&&(Array.isArray(c)?v[1].join()===c.join():c(v[1])));
 eq('3-1',r.c31,'major',[0,0,0,4]);eq('ทุกคนเหมือน',r.same,'same',[1,1,1,1]);eq('2-2',r.c22,'tie',[1,1,1,1]);eq('2-1-1',r.c211,'major',[0,0,2,2]);
 eq('5คน 3-2',r.c32,'major',v=>v.slice(0,3).join()==='0,0,0'&&v[3]+v[4]===5&&Math.abs(v[3]-v[4])===1);eq('5คน 2-2-1',r.c221,'tie',[1,1,1,1,1]);eq('3คน 1-1-1',r.c111,'tie',[1,1,1]);
 console.log('จำนวนตา (บอทล้วน)',JSON.stringify(r.sim));
 const fit=async(q,n)=>ok(n+' ไม่ล้นข้าง',await q.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
 const shot=(q,n)=>q.screenshot({path:`${out}/${n}.png`});
 await shot(p,'1-home');await fit(p,'home');
 await p.click('[data-open=cards]');await p.setViewportSize({width:640,height:1500});await shot(p,'2-cards');await p.setViewportSize({width:390,height:844});await p.click('#cards [data-close]');
 const play=async(q,tag)=>{let shots=0;await q.evaluate(()=>{__party.speed=.5});await q.click('#start');
  for(let k=0;k<4000;k++){
   const [pass,t]=await q.evaluate(()=>[!document.getElementById('pass').hidden,document.getElementById('act').textContent]); // อ่านพร้อมกัน กันสถานะเปลี่ยนคั่นกลาง
   if(pass){if(!shots)await shot(q,tag+'-pass');await q.click('#pgo');continue}
   if(t==='เล่นอีกรอบ'){await shot(q,tag+'-end');const tot=await q.evaluate(()=>[__party.S.r,__party.S.p.map(x=>x.h.length)]);console.log(tag,JSON.stringify(tot));return ok(tag+' จบเกม',tot[1].includes(0))}
   if(t==='เลือกการ์ด 1 ใบ'){if(!shots)ok(tag+' ปุ่มไม่ทับไพ่',await q.evaluate(()=>document.querySelector('#hand button').getBoundingClientRect().bottom<=document.getElementById('act').getBoundingClientRect().top));if(!shots)await shot(q,tag+'-pick');const c=q.locator('#hand button');await c.nth(Math.random()*await c.count()|0).click({position:{x:12,y:40}});if(!shots)await shot(q,tag+'-sel')}
   else if(t==='ดูผล'){if(!shots){shots=1;await shot(q,tag+'-show');await fit(q,tag);await q.evaluate(()=>{__party.speed=.02})}else await q.waitForTimeout(40)}
   else if(t==='ตาต่อไป'){if(shots===1){shots=2;await shot(q,tag+'-next')}await q.click('#act')}
   else if(t.startsWith('ลง')||t==='หงายพร้อมกัน')await q.click('#act');
   else await q.waitForTimeout(60);
  }ok(tag+' จบเกม',false)};
 // เลือกผู้เล่นทีละคนผ่านหน้าจอ: P = คน B = บอท
 const pick=async(z,plan,tag)=>{await z.click('#enter');await z.click(`[data-total="${plan.length}"]`);
  for(let i=0;i<plan.length;i++){if(tag&&!i){await shot(z,tag+'-kind');await fit(z,tag+' kind')}
   if(plan[i]==='B'){await z.click('[data-kind="1"]');continue}
   await z.click('[data-kind="0"]');const h=z.locator('#hues button:enabled');await h.nth(await h.count()-1).click();if(i===1)await z.fill('#nm','มายด์');
   if(tag&&i===1){await shot(z,tag+'-make');await fit(z,tag+' make');ok(tag+' หน้าเลือกพอดีจอ',await z.evaluate(()=>document.getElementById('mok').getBoundingClientRect().bottom<=innerHeight&&document.getElementById('sbody').getBoundingClientRect().bottom<=innerHeight))}
   await z.click('#mok')}
  if(tag){await shot(z,tag+'-line');await fit(z,tag+' line')}
  const t=await z.evaluate(()=>JSON.parse(localStorage.samecat_seats));
  ok((tag||'')+' ครบ '+plan+' สีไม่ซ้ำ',t.map(x=>x.bot?'B':'P').join('')===plan&&new Set(t.map(x=>x.col)).size===t.length);return t};
 const q=await page(360,640),q5=await page(360,640),q4=await page(390,744);
 const [,t8]=await Promise.all([pick(p,'PBBB'),pick(q,'PPPBPBBP','7-small'),pick(q5,'BPBBB'),pick(q4,'PPPP','8-phone')]);
 // แก้จากหน้ารวมพล: สลับสี · ถอยทีละขั้น · เอาออก · เพิ่ม
 const seat=z=>z.evaluate(()=>JSON.parse(localStorage.samecat_seats));
 await q.click('[data-man="0"]');await q.click(`[data-hue="${t8[1].col}"]`);await q.click('#mok');const t9=await seat(q);ok('สลับสีกับเพื่อน',t9[0].col===t8[1].col&&t9[1].col===t8[0].col);
 await q.click('[data-man="7"]');await q.click('#sredo');ok('เอาออก',(await seat(q)).length===7);await q.click('#more');await q.click('#sback');ok('ถอยจากเพิ่ม',(await seat(q)).length===7);await q.click('#more');await q.click('[data-kind="0"]');await q.click('#mok');ok('เพิ่มคน',(await seat(q)).length===8);
 const z=await page(390,744);await z.click('#enter');await z.click('[data-total="3"]');await z.click('[data-kind="0"]');await z.fill('#nm','เอ');await z.click('#mok');await z.click('#sback');ok('ย้อนกลับไปแก้คนก่อนหน้า',await z.inputValue('#nm')==='เอ');await z.click('#mok');await z.click('[data-kind="1"]');await z.click('#sback');ok('ย้อนข้ามบอท',await z.textContent('#stitle')==='ผู้เล่นคนที่ 2');
 // เซฟรุ่นก่อน (ไม่มีสี/ตัวละคร) ต้องเปิดได้
 await z.evaluate(()=>{localStorage.samecat_seats=JSON.stringify([1,2,3].map(i=>({n:'เก่า'+i,bot:false})));localStorage.samecat_game=JSON.stringify({r:2,last:-1,p:[1,2,3].map(i=>({n:'เก่า'+i,bot:false,h:[i,i+10]}))})});await z.reload();await z.click('#enter');ok('รายชื่อเก่ายังอยู่',(await z.textContent('#line')).includes('เก่า3'));await z.click('#sback');await z.click('#resume');ok('เซฟเก่าเล่นต่อได้',(await z.textContent('#pname'))==='เก่า1');
 await Promise.all([p,q,q4].map(z=>z.click('#sback')));
 const skin=async(z,m,b)=>{await z.click('#skin');await z.click(`#mats [data-v="${m}"]`);await z.click(`#backs [data-v="${b}"]`);await shot(z,'8-skins'+m);await z.click('#skins [data-close]');ok('สกิน '+m,await z.evaluate(()=>document.body.className)==='m'+m)};
 await Promise.all([skin(p,1,1),skin(q,2,2),skin(q4,3,3)]);await q4.reload();ok('จำสกินหลังเปิดใหม่',await q4.evaluate(()=>document.body.className)==='m3');
 await Promise.all([p,q,q4].map(z=>z.click('#enter')));
 await Promise.all([play(p,'3-solo4'),play(q,'4-pass8'),play(q5,'5-solo5'),play(q4,'6-pass4')]);
 // เสียง: ไม่เงียบ ไม่แตก · เรียกครบตามจังหวะ · ปิดเสียงแล้วจำ
 const snd=await p.evaluate(async()=>{const o={};for(const k in __party.SFX){const a=new OfflineAudioContext(1,44100*3,44100);__party.SFX[k](a,0);const d=(await a.startRendering()).getChannelData(0);let m=0,end=0;d.forEach((v,i)=>{v=Math.abs(v);if(v>m)m=v;if(v>.004)end=i});o[k]=[+m.toFixed(2),+(end/44100).toFixed(2)]}return o});
 console.log('เสียง [ดังสุด, วินาที]',JSON.stringify(snd));ok('ระดับเสียง',Object.values(snd).every(([m,d])=>m>.05&&m<.95&&d<2.5));
 const seq=await p.evaluate(()=>__party.played.join(' ')+' | '+__party.audio);ok('เสียงตามจังหวะ',/pop slap t3 t2 t1 flip (wah|wahlong|boing)/.test(seq)&&/win \| running$/.test(seq));
 await p.click('#quit');await p.click('#home [data-snd]');await p.reload();ok('จำปิดเสียง',await p.getAttribute('#home [data-snd]','aria-label')==='เปิดเสียง');
 ok('ไม่มี error '+errs.join(),!errs.length);await b.close();process.exit(bad?1:0)})();
