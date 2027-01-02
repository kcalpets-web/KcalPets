// NODE_PATH=$(npm root -g) node party/tools/test.js <outdir>  — กติกา · จำลอง · เล่นจริงผ่านหน้าจอ · ภาพหน้าจอ
const {chromium}=require('playwright'),path=require('path'),fs=require('fs');
const out=process.argv[2]||'/tmp/party';fs.mkdirSync(out,{recursive:true});
(async()=>{
 const b=await chromium.launch(),errs=[];let bad=0;
 const ok=(n,v)=>{console.log(v?'ok  ':'FAIL',n);if(!v)bad++};
 const page=async(w,h)=>{const c=await b.newContext({viewport:{width:w,height:h}});const p=await c.newPage();p.setDefaultTimeout(5000);p.on('pageerror',e=>errs.push(e.message));await p.goto('file://'+path.resolve(__dirname,'../index.html'));await p.evaluate(()=>document.fonts.ready);return p};
 const p=await page(390,844);
 const r=await p.evaluate(()=>{
  const {resolve,botPick,ART,DEAL,shuffle,autoCats}=__party,o={n:[0,1,2,3,4,5,6,7,8].map(c=>ART.filter(a=>a.c===c).length)};
  const t=a=>{const x=resolve(a);return x.win.join('')+'|'+x.odd.join('')};
  o.c=[['3-1',[0,1,2,10],'1|012'],['ทุกคนเหมือน',[0,1,2,3],'|0123'],['2-2',[0,1,10,11],'|0123'],['2-1-1',[0,1,10,20],'12|01'],['3คน 1-1-1',[0,10,20],'012|'],['3คน 2-1',[0,1,20],'2|01'],['5คน 3-2',[0,1,2,10,11],'|01234'],['5คน 2-2-1',[0,1,10,11,20],'2|0123'],['6คน 2-2-2',[0,1,10,11,20,21],'|012345']].map(([n,a,w])=>[n,t(a),w]);
  // กองกลางหมด → สับกองทิ้ง · หมดทั้งสองกอง → ไม่จั่ว ไม่พัง
  const G={p:[{h:[0]},{h:[1,2]},{h:[10]}],deck:[],disc:[]},g=settle(G,[0,1,10]);o.re=g.filter(x=>x===10).length===1&&g[2]===null&&!G.p[2].h.length&&!G.deck.length&&!G.disc.length;
  const E={p:[{h:[0,11]},{h:[1]},{h:[2]}],deck:[],disc:[]};o.aw=true;o.titles={};for(let n=3;n<=8;n++)for(let g=0;g<150;g++){const {settle,tally,newStats,awards}=__party,d=shuffle([...Array(autoCats(n)*10).keys()]),G={disc:[],p:Array.from({length:n},(_,i)=>({n:'ค'+i,h:d.splice(0,DEAL)})),deck:d,st:newStats(n)};let k=0;while(k++<300){const pl=G.p.map(p=>botPick(p.h)),x=resolve(pl),had=G.p.map(p=>p.h.length),got=settle(G,pl);tally(G.st,pl,x,got);G.p.forEach((p,i)=>{if(p.h.length===1&&had[i]>1)G.st.one[i]++});if(G.p.some(p=>!p.h.length))break}
   const A=awards(G,G.p.map((_,i)=>i).filter(i=>!G.p[i].h.length));A.forEach(a=>o.titles[a[0].startsWith('แฟนคลับ')?'แฟนคลับ':a[0]]=(o.titles[a[0].startsWith('แฟนคลับ')?'แฟนคลับ':a[0]]||0)+1);if(A.length!==n||A.some(a=>!a||!a[0]||typeof a[1]!=='string'||/NaN|undefined/.test(a.join()))||![0,2].includes(A.filter(a=>a[0]==='คู่แท้').length))o.aw=false}
  o.dry=settle(E,[0,1,2]).every(x=>x===null)&&E.p[0].h.length===2&&E.p[1].h.length===1;
  o.c.push(['5คน 5 หมวดไม่ซ้ำ',t([0,10,20,30,40]),'01234|'],['5คน 2-1-1-1',t([30,31,0,10,40]),'014|01']);o.uniq=new Set(ART.map(a=>a.n)).size===90;o.plan=[3,4,5,6,7,8].map(n=>autoCats(n)+'x'+DEAL).join();
  o.sim={};o.keep=true;for(let n=3;n<=8;n++){const L=[];let solo=0,win=0;for(let g=0;g<1500;g++){const N=autoCats(n)*10,d=shuffle([...Array(N).keys()]),G={disc:[],p:Array.from({length:n},()=>({h:d.splice(0,DEAL)})),deck:d};let k=0;
   while(k<2000){k++;settle(G,G.p.map(p=>botPick(p.h)));if(new Set([...G.deck,...G.disc,...G.p.flatMap(p=>p.h)]).size!==N||G.deck.length+G.disc.length+G.p.reduce((a,p)=>a+p.h.length,0)!==N)o.keep=false;if(G.p.some(p=>!p.h.length))break}
   L.push(k);const w=G.p.filter(p=>!p.h.length).length;win+=w;solo+=w===1}
   L.sort((a,b)=>a-b);o.sim[n]={med:L[750],p95:L[1425],max:L[1499],solo:Math.round(solo/15)+'%',win:+(win/1500).toFixed(1)}}
  return o});
 ok('9 หมวด อย่างละ 10 ชื่อไม่ซ้ำ',r.n.join()==='10,10,10,10,10,10,10,10,10'&&r.uniq);ok('จำนวนหมวด/แจก '+r.plan,r.plan==='5x5,6x5,7x5,8x5,9x5,9x5');
 for(const[n,a,w]of r.c)ok(n+' '+a,a===w);ok('สับกองทิ้งใหม่',r.re);ok('หมดทั้งสองกองไม่พัง',r.dry);ok('การ์ดครบตลอดเกม',r.keep);ok('ทุกคนได้ฉายา '+JSON.stringify(r.titles),r.aw);
 console.log('จำนวนตา (บอทล้วน)',JSON.stringify(r.sim));
 const fit=async(q,n)=>ok(n+' ไม่ล้นข้าง',await q.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
 const shot=(q,n)=>q.screenshot({path:`${out}/${n}.png`});
 await shot(p,'1-home');await fit(p,'home');
 await p.click('[data-open=cards]');await p.setViewportSize({width:640,height:3850});await shot(p,'2-cards');await p.setViewportSize({width:390,height:844});await p.click('#cards [data-close]');
 const play=async(q,tag)=>{let shots=0;await q.evaluate(()=>{__party.speed=.5});await q.click('#start');
  for(let k=0;k<4000;k++){
   const [pass,t]=await q.evaluate(()=>[!document.getElementById('pass').hidden,document.getElementById('act').textContent]); // อ่านพร้อมกัน กันสถานะเปลี่ยนคั่นกลาง
   if(pass){if(!shots)await shot(q,tag+'-pass');await q.click('#pgo');continue}
   if(t==='เล่นอีกรอบ'){await q.waitForTimeout(1900);await fit(q,tag+' end');ok(tag+' ชื่อยาวกับฉายายาวสุดไม่ล้น',await q.evaluate(()=>{const e=document.querySelector('.aw'),i=e.querySelector('i'),b=e.querySelector('b'),o=[i.textContent,b.textContent];i.textContent='กกกกกกกกกกกกกก';b.textContent='แฟนคลับเรขาคณิต';const r=e.scrollWidth<=e.clientWidth+1&&b.scrollWidth<=b.clientWidth+1&&i.getBoundingClientRect().right<=b.getBoundingClientRect().left&&i.clientWidth>40;[i.textContent,b.textContent]=o;return r}));ok(tag+' ฉายาครบทุกคน ไม่โดนตัด',await q.evaluate(()=>{const a=[...document.querySelectorAll('.aw')];return a.length===__party.S.p.length&&a.every(e=>[...e.querySelectorAll('b,small')].every(x=>x.scrollWidth<=x.clientWidth+1)&&e.scrollWidth<=e.clientWidth+1)&&a.at(-1).getBoundingClientRect().bottom<=document.getElementById('act').getBoundingClientRect().top+1}));await shot(q,tag+'-end');const tot=await q.evaluate(()=>[__party.S.r,__party.S.p.map(x=>x.h.length)]);console.log(tag,JSON.stringify(tot));return ok(tag+' จบเกม',tot[1].includes(0)&&await q.evaluate(()=>{const S=__party.S;return S.deck.length+S.disc.length+S.p.reduce((a,p)=>a+p.h.length,0)===S.cats.length*10&&S.cats.length===__party.autoCats(S.p.length)}))}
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
  ok((tag||plan)+' ปุ่มแจกไม่ตกจอ',await z.evaluate(()=>document.getElementById('start').getBoundingClientRect().bottom<=innerHeight));
  const t=await z.evaluate(()=>JSON.parse(localStorage.samecat_seats));
  ok((tag||'')+' ครบ '+plan+' สีไม่ซ้ำ',t.map(x=>x.bot?'B':'P').join('')===plan&&new Set(t.map(x=>x.col)).size===t.length);return t};
 {const z=await page(390,844);await z.click('#enter');await z.click('[data-total="3"]');for(let i=0;i<3;i++){await z.click('[data-kind="0"]');await z.click('#mok')}await z.click('#start');await z.click('#pgo');const c=z.locator('#hand button').first(),pass=()=>z.evaluate(()=>!document.getElementById('pass').hidden);
  await c.evaluate(e=>{e.click();e.click()});ok('3 คน ชื่อไม่โดนตัด',await z.evaluate(()=>[...document.querySelectorAll('.who span')].every(e=>e.scrollWidth<=e.clientWidth+1)));ok('นิ้วเบิ้ลไม่ลงการ์ด',!await pass());await fit(z,'ปุ่มลง');await shot(z,'10-tap');await z.waitForTimeout(350);await c.click({position:{x:12,y:40}});ok('แตะซ้ำลงการ์ด',await pass())}
 const q=await page(360,640),q5=await page(360,640),q4=await page(390,744);
 const [,t8]=await Promise.all([pick(p,'PBBB'),pick(q,'PPPBPBBP','7-small'),pick(q5,'BPBBB'),pick(q4,'PPPP','8-phone')]);
 // แก้จากหน้ารวมพล: สลับสี · ถอยทีละขั้น · เอาออก · เพิ่ม
 const seat=z=>z.evaluate(()=>JSON.parse(localStorage.samecat_seats));
 const tog=async a=>{await q.click('#pickcat');for(const k of a)await q.click(`#cats [data-cat="${k}"]`)},shut=()=>q.click('#catbox [data-close]');
 await tog([0,1,3,4]);await shot(q,'9-cats');await q.click('#cats [data-cat="2"]');ok('8 คน เหลืออย่างน้อย 5 หมวด',await q.evaluate(()=>JSON.parse(localStorage.samecat_off).join()==='0,1,3,4'&&document.getElementById('cattip').textContent.includes('อย่างน้อย 5')));await shut();
 {const z=await page(360,640);await z.evaluate(()=>{localStorage.samecat_deal=3;localStorage.samecat_off='[3,4,5,6,7,8]';localStorage.samecat_seats=JSON.stringify(Array.from({length:8},(_,i)=>({n:'ค'+i,bot:i>0,col:i})))});await z.reload();await z.click('#enter');await z.click('#start');ok('8 คน 5 ใบ หมวดน้อยสุด แจกครบ',await z.evaluate(()=>__party.S.cats.length===5&&__party.S.p.every(p=>p.h.length===5)&&__party.S.deck.length===10))}
 await tog([0,1,3,4]);await shut();
 await q.click('[data-man="0"]');await q.click(`[data-hue="${t8[1].col}"]`);await q.click('#mok');const t9=await seat(q);ok('สลับสีกับเพื่อน',t9[0].col===t8[1].col&&t9[1].col===t8[0].col);
 await q.click('[data-man="7"]');await q.click('#sredo');ok('เอาออก',(await seat(q)).length===7);await q.click('#more');await q.click('#sback');ok('ถอยจากเพิ่ม',(await seat(q)).length===7);await q.click('#more');await q.click('[data-kind="0"]');await q.click('#mok');ok('เพิ่มคน',(await seat(q)).length===8);
 const z=await page(390,744);await z.click('#enter');await z.click('[data-total="3"]');await z.click('[data-kind="0"]');await z.fill('#nm','เอ');await z.click('#mok');await z.click('#sback');ok('ย้อนกลับไปแก้คนก่อนหน้า',await z.inputValue('#nm')==='เอ');await z.click('#mok');await z.click('[data-kind="1"]');await z.click('#sback');ok('ย้อนข้ามบอท',await z.textContent('#stitle')==='ผู้เล่นคนที่ 2');
 // เซฟรุ่นก่อน (ไม่มีสี/ตัวละคร) ต้องเปิดได้
 await z.evaluate(()=>{localStorage.samecat_seats=JSON.stringify([1,2,3].map(i=>({n:'เก่า'+i,bot:false})));localStorage.samecat_game=JSON.stringify({r:2,last:-1,p:[1,2,3].map(i=>({n:'เก่า'+i,bot:false,h:[i,i+10]}))})});await z.reload();await z.click('#enter');ok('รายชื่อเก่ายังอยู่',(await z.textContent('#line')).includes('เก่า3'));await z.click('#sback');await z.click('#resume');ok('เซฟเก่าเล่นต่อได้',(await z.textContent('#pname'))==='เก่า1');
 await Promise.all([p,q,q4].map(z=>z.click('#sback')));
 /* เหรียญ */
 {const z=await page(360,640),G=(h1,h2,h3,bot)=>({r:3,gain:2,cats:[0,1,2,3,4],p:[{n:'เอ',col:0,bot:false,h:h1},{n:'บี',col:1,bot,h:h2},{n:'ซี',col:2,bot,h:h3}],deck:[30,31,40],disc:[5]});
  const go=async g=>{await z.evaluate(g=>{localStorage.samecat_game=JSON.stringify(g)},g);await z.reload();await z.evaluate(()=>__party.speed=.1);await z.click('#resume');for(const p of g.p)if(!p.bot){if(!g.p[1].bot)await z.click('#pgo');await z.locator('#hand button').first().click({position:{x:12,y:40}});await z.click('#act')}if(!g.p[1].bot)await z.click('#act')},C=()=>z.evaluate(()=>__party.purse.c);
  await go(G([0],[10,11],[20,21],true));await z.waitForSelector('.aw');ok('เหรียญ ชนะ 3 คน = 1+30',await C()===31);ok('เหรียญ โชว์ยอดทั้งเกม',(await z.textContent('#msg')).includes('+33'));await shot(z,'9-coins');
  await go(G([0,1],[10],[20,21],true));await z.waitForSelector('.aw');ok('เหรียญ บอทชนะได้แค่ที่ทิ้ง',await C()===32);
  await go(G([0,1],[2,3],[20,21],false));await z.waitForFunction(()=>document.getElementById('act').textContent==='ตาต่อไป');ok('เหรียญ เครื่องเดียวนับทุกคนที่ได้ทิ้ง',await C()===33);
  await z.click('#quit');ok('หน้าแรก เหรียญไม่ทับโลโก้ และพอดีจอ',await z.evaluate(()=>{const h=document.querySelector('#home h1').getBoundingClientRect();return [...document.querySelectorAll('#home>.wal,#home>.snd')].every(e=>e.getBoundingClientRect().bottom<=h.top+2)&&!document.getElementById('resume').hidden&&document.documentElement.scrollHeight<=innerHeight+1}));ok('เหรียญ หน้าแรก',(await z.textContent('#home .wal')).trim()==='33');await shot(z,'9-home');await z.click('#skin');await z.click('#backs [data-v="4"]');ok('เหรียญไม่พอ บอกว่าขาด',(await z.textContent('#cmsg')).includes('อีก 7 ')&&!await z.isVisible('#ask'));
  await z.evaluate(()=>{localStorage.samecat_coins=JSON.stringify({c:250,own:[]})});await z.reload();await z.click('#skin');await shot(z,'9-shop');await z.click('#mats [data-v="4"]');await shot(z,'9-ask');await z.click('#ask button:has-text("ยังก่อน")');ok('ยังก่อน ไม่เสียเหรียญ',await C()===250);
  await z.click('#mats [data-v="4"]');await z.click('#ask button:has-text("แลกเลย")');ok('แลกแล้วใส่เลย',await C()===200&&await z.evaluate(()=>document.body.className)==='m4');await z.reload();ok('ลายที่ซื้ออยู่หลังเปิดใหม่',await C()===200&&await z.evaluate(()=>document.body.className)==='m4');
  await z.click('#skin');await z.click('#mats [data-v="0"]');await z.click('#mats [data-v="4"]');ok('ใส่ซ้ำไม่เสียเหรียญ',await C()===200&&!await z.isVisible('#ask'));
  await z.evaluate(()=>{localStorage.samecat_skin='{"mat":5,"back":7}';localStorage.samecat_coins='{"c":"x","own":5}'});await z.reload();ok('ของที่ไม่มี/เซฟเสีย กลับเป็นของฟรี',await C()===0&&await z.evaluate(()=>document.body.className)==='m0');await z.context().close()}
 const skin=async(z,m,b)=>{await z.click('#skin');await z.click(`#mats [data-v="${m}"]`);await z.click(`#backs [data-v="${b}"]`);await shot(z,'8-skins'+m);await z.click('#skins [data-close]');ok('สกิน '+m,await z.evaluate(()=>document.body.className)==='m'+m)};
 await Promise.all([skin(p,1,1),skin(q,2,2),skin(q4,3,3)]);await q4.reload();ok('จำสกินหลังเปิดใหม่',await q4.evaluate(()=>document.body.className)==='m3');
 await Promise.all([p,q,q4].map(z=>z.click('#enter')));
 await Promise.all([play(p,'3-solo4'),play(q,'4-pass8'),play(q5,'5-solo5'),play(q4,'6-pass4')]);
 // เสียง: ไม่เงียบ ไม่แตก · เรียกครบตามจังหวะ · ปิดเสียงแล้วจำ
 const snd=await p.evaluate(async()=>{const o={};for(const k in __party.SFX){const a=new OfflineAudioContext(1,44100*3,44100);__party.SFX[k](a,0);const d=(await a.startRendering()).getChannelData(0);let m=0,end=0;d.forEach((v,i)=>{v=Math.abs(v);if(v>m)m=v;if(v>.004)end=i});o[k]=[+m.toFixed(2),+(end/44100).toFixed(2)]}return o});
 console.log('เสียง [ดังสุด, วินาที]',JSON.stringify(snd));ok('ระดับเสียง',Object.values(snd).every(([m,d])=>m>.05&&m<.95&&d<2.5));
 const seq=await p.evaluate(()=>__party.played.join(' ')+' | '+__party.audio);ok('เสียงตามจังหวะ',/pop slap t3 t2 t1 flip (wah|wahlong|yay)/.test(seq)&&/win \| running$/.test(seq));
 await p.click('#quit');await p.click('#home [data-snd]');await p.reload();ok('จำปิดเสียง',await p.getAttribute('#home [data-snd]','aria-label')==='เปิดเสียง');
 ok('ไม่มี error '+errs.join(),!errs.length);await b.close();process.exit(bad?1:0)})();
