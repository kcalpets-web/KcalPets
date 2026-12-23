// NODE_PATH=$(npm root -g) node fitpet/test/smoke.js <outdir>  (แต่ละส่วนรันขนานกัน)
const {chromium}=require('playwright'),path=require('path'),fs=require('fs');
const out=process.argv[2]||'/tmp/fitpet';fs.mkdirSync(out,{recursive:true});
(async()=>{
 const b=await chromium.launch();let bad=0;const err=m=>{bad++;console.log('FAIL',m)},ok=(c,m)=>c||err(m);
 const open=async(w=390,h=780,hr=10)=>{const p=await(await b.newContext({viewport:{width:w,height:h},deviceScaleFactor:2})).newPage();await p.addInitScript(h=>{const D=Date.now,d=new Date(D());d.setHours(h,0,0,0);const k=d-D();Date.now=()=>D()+k},hr);p.setDefaultTimeout(5000);p.on('pageerror',e=>err(e.message));await p.goto('file://'+path.resolve(__dirname,'../index.html'));p.S=()=>p.evaluate(()=>JSON.parse(JSON.stringify(__fit.S)));p.shot=n=>p.screenshot({path:`${out}/${n}.png`});return p};
 const doneQ=async(p,i)=>{await p.click(`.q[data-i="${i}"]`);if(await p.isVisible('[data-v=claim]'))await p.click('[data-v=claim]');else{await p.click('[data-v=done]');await p.click('[data-v=done]')}await p.waitForTimeout(650)};
 const flow=async()=>{const p=await open();let s=await p.S();
  ok(s.q.map(q=>q.id).join()==='run10,walk1k,bike10','first quests');await p.shot('1-egg');
  await p.click('.q[data-i="2"]');await p.click('[data-v=done]');ok(!(await p.S()).q[2].done,'needs confirm');await p.click('[data-v=x]');
  await p.click('.q[data-i="0"]');await p.shot('2-quest');await p.click('[data-v=time]');await p.evaluate(()=>__fit.skip(6e4));let c=await p.innerText('#clock');ok(/^(9:00|8:5\d)$/.test(c),'clock '+c);
  await p.click('[data-v=time]');await p.evaluate(()=>__fit.skip(3e5));ok((await p.innerText('#clock'))===c||/8:5/.test(await p.innerText('#clock')),'pause');await p.click('[data-v=time]');
  await p.reload();await p.evaluate(()=>__fit.skip(3.6e5));ok((await p.S()).tm.at>0,'timer survives reload');await p.evaluate(()=>__fit.skip(6e5));await p.click('[data-v=claim]');await p.waitForTimeout(900);
  s=await p.S();ok(s.xp===30&&s.q[0].done,'exp');await p.shot('3-hatch');await p.click('.big[data-v=x]');ok(await p.locator('.q').count()===2,'quest gone');await p.waitForTimeout(200);await p.shot('4-baby');
  await p.click('#toast button');s=await p.S();ok(s.xp===0&&!s.q[0].done,'undo');await doneQ(p,0);await p.click('.big[data-v=x]');
  await p.click('.q[data-i="1"]');await p.click('[data-v=swap]');s=await p.S();ok(s.q[1].id!=='walk1k'&&s.sw===1,'swap');ok(await p.isDisabled('[data-v=swap]'),'one swap');await p.click('[data-v=x]');
  await doneQ(p,1);const keep=s.q[2].id;await p.evaluate(()=>__fit.skip(864e5));s=await p.S();ok(s.q.length===3&&s.q.every(q=>!q.done),'three next day');ok(s.q[2].id===keep,'unfinished stays');ok(!s.sw,'swap back');ok(new Set(s.q.map(q=>q.id)).size===3,'distinct');
  // ข้ามวันโดยตั้ง EXP ให้ใกล้ขั้นถัดไป จะได้ผ่านทุกขั้นใน 4 วัน
  for(let d=0;d<4;d++){const x0=[110,400,980,1000][d];await p.evaluate(x=>{__fit.S.xp=x;__fit.draw()},x0);for(let i=0;i<3;i++){await doneQ(p,i);if(await p.isVisible('.big[data-v=x]'))await p.click('.big[data-v=x]')}if(!d)await p.shot('5-alldone');
   ok(await p.evaluate(()=>__fit.stage())===[2,3,4,4][d],'stage day '+d);ok(await p.locator('.q').count()===0,'all gone');await p.evaluate(()=>__fit.skip(864e5));ok(await p.locator('.q').count()===3,'3 again')}
  s=await p.S();console.log('adult after quests',s.n);await p.waitForTimeout(1500);await p.shot('6-adult');await p.click('#who');await p.fill('#nm','<b>โมจิ</b>');ok(await p.locator('#who b b').count()===0,'escape');await p.fill('#nm','โมจิ');await p.shot('7-album');
  await p.click('[data-v=egg]');await p.click('[data-v=egg]');s=await p.S();ok(s.xp===0&&s.pals.length===1,'new egg');await p.click('#who');await p.waitForTimeout(350);await p.shot('8-pals')};
 const sizes=async()=>{const p=await open();await p.evaluate(()=>{const S=__fit.S;S.lang='en';S.xp=1000;__fit.draw()});
  for(const[w,h]of[[360,640],[720,900],[1280,800],[844,390]]){await p.setViewportSize({width:w,height:h});await p.waitForTimeout(100);ok(await p.evaluate(()=>{const a=document.querySelector('#pet .up').getBoundingClientRect(),h=document.querySelector('header').getBoundingClientRect(),l=document.querySelector('#panel').getBoundingClientRect();return document.documentElement.scrollWidth<=innerWidth&&l.bottom<=innerHeight+1&&a.top>=h.bottom-4}),'fit '+w);await p.shot('s-'+w)}
  for(const q of await p.evaluate(()=>__fit.Q.map(q=>q.id))){await p.evaluate(id=>{__fit.S.q[0]={id};__fit.draw()},q);await p.click('.q[data-i="0"]');ok(!/[ก-๙]/.test(await p.innerText('body')),'thai '+q);await p.click('[data-v=x]')}
  await p.click('#who');ok(!/[ก-๙]/.test((await p.innerText('body')).replace('ภาษาไทย','')),'thai album')};
 const art=async()=>{const p=await open(390,780,18);await p.evaluate(()=>{__fit.S.xp=200;__fit.draw()});await p.shot('t-dusk');await p.evaluate(()=>{__fit.S.xp=500;__fit.S.tone=2;__fit.noon(23);__fit.draw()});await p.shot('t-night');
  await p.setViewportSize({width:1200,height:800});await p.evaluate(()=>{const f=__fit;const o=document.createElement('div');document.body.append(o);o.innerHTML='<svg style="position:fixed;inset:0;z-index:99;background:#9fd6c0" viewBox="0 0 1200 800">'+[0,1,2,3,4].map(i=>`<g transform="translate(${120+i*235} 270) scale(1.15)">${f.perform('',i,f.T[0],{still:1})}</g>`).join('')+['run','walk','bike','jump','squat','stretch','dance'].map((a,i)=>`<g transform="translate(${95+i*168} 500)">${f.perform(a,2,f.T[i%4],{still:0})}</g>`).join('')+[1,2,3].map(i=>`<g transform="translate(${200+i*220} 770)">${f.perform('',4,f.T[i],{still:1,happy:i===2})}</g>`).join('')+'</svg>'});await p.shot('art')};
 await Promise.all([flow(),sizes(),art()].map(x=>x.catch(e=>err(e.message))));
 await b.close();console.log(bad?bad+' failed':'ALL OK');process.exit(bad?1:0)})();
