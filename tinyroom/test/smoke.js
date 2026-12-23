// NODE_PATH=$(npm root -g) node tinyroom/test/smoke.js <outdir> — เล่นจริงทุกห้องด้วยการแตะ/ลาก
const {chromium}=require('playwright'),path=require('path'),fs=require('fs');
const out=process.argv[2]||'/tmp/tinyroom';fs.mkdirSync(out,{recursive:true});
const URL='file://'+path.resolve(__dirname,'../index.html');
// ตำแหน่งวาง: จุดฐานของชิ้นนั้นในพิกัดห้อง
const PLAN=[
 {rugo:[200,500],bed:[116,400],lamp:[252,330],drawer:[252,384],teddy:[150,340],shelf:[70,190],books:[45,160],plant:[95,160],frame:[165,170],wardrobe:[340,380],alarm:[238,310],fairy:[110,75],slip:[230,470],cat:[180,340]},
 {sofa:[196,400],rugr:[200,500],cushion:[150,350],flamp:[40,385],ctable:[200,480],mug:[180,440],bookcase:[338,378],radio:[338,240],books:[338,300],monstera:[58,470],poster:[60,160],candle:[225,440],wclock:[325,110],basket:[330,480],cat:[230,350]},
 {stove:[182,385],kettle:[215,300],pot:[145,300],fridge:[52,385],mat:[180,440],rtable:[300,470],hang:[300,100],fruit:[285,400],stool:[205,490],shelf:[330,250],herb:[305,220],toaster:[350,220],rack:[70,150],cake:[325,400],cat:[205,440]}];
// แต่ละห้องรันขนานกันคนละ context (เซฟแยกกัน)
(async()=>{
 const b=await chromium.launch();let bad=0;const err=m=>{bad++;console.log('FAIL',m)},ok=(c,m)=>c||err(m);
 const play=async n=>{
 const p=await(await b.newContext({viewport:{width:390,height:780},deviceScaleFactor:2})).newPage();
 p.on('pageerror',e=>err(e.message));p.on('console',m=>m.type()==='error'&&!/Failed to load|ERR_/.test(m.text())&&err(m.text()));
 await p.goto(URL);await p.waitForTimeout(300);if(!n)await p.screenshot({path:out+'/0-start.png'});await p.evaluate(n=>__room.goto(n),n);
 const cl=(x,y)=>p.evaluate(([x,y])=>{const m=document.getElementById('room').getScreenCTM();return[m.a*x+m.e,m.d*y+m.f]},[x,y]);
 const dragTo=async(sx,sy,tx,ty)=>{await p.mouse.move(sx,sy);await p.mouse.down();await p.mouse.move((sx+tx)/2,(sy+ty)/2,{steps:4});await p.mouse.move(tx,ty,{steps:4});await p.mouse.up()};
 const st=f=>p.evaluate(f);
 {
  const left=await st(()=>__room.R[__room.S.room].q.length);
  for(let i=0;i<left;i++){
   await p.click('#box');const id=await p.getAttribute('.slot[data-h]','data-h');
   const h=await p.evaluate(id=>__room.I[id].h,id),s=await p.locator('.slot[data-h]').first().boundingBox();
   const[x,y]=PLAN[n][id],t=await cl(x,y-h/2);await dragTo(s.x+s.width/2,s.y+40,...t);
   ok(await p.evaluate(id=>__room.cur().it.some(a=>a.id===id),id),'place '+id);
   if(n===0&&i===5)await p.screenshot({path:out+'/0-mid.png'});
  }
  await p.waitForTimeout(500);await p.screenshot({path:`${out}/${n+1}-day.png`});
  ok(await p.evaluate(()=>__room.cur().it.every(a=>!a.p||__room.cur().it.some(b=>b.id===a.p))),'parents');
  console.log('room',n,await p.evaluate(()=>__room.cur().it.filter(a=>a.p).map(a=>a.id+'>'+a.p).join(' ')));
  await p.click('#time');await p.click('#time');await p.waitForTimeout(200);await p.screenshot({path:`${out}/${n+1}-night.png`});await p.click('#time');
  if(n===0){ // เครื่องมือ: เลือก เปลี่ยนสี กลับด้าน ย้ายพร้อมของข้างบน เก็บ ย้อนกลับ
   const get=id=>p.evaluate(id=>({...__room.cur().it.find(a=>a.id===id)}),id);
   let d=await get('drawer'),l=await get('lamp');ok(l.p==='drawer','lamp on drawer');
   let c=await cl(d.x,d.y-20);await p.mouse.click(...c);await p.screenshot({path:out+'/1-bar.png'});
   await p.click('[data-b=color]');ok((await get('drawer')).c!==d.c,'color');await p.click('[data-b=flip]');ok((await get('drawer')).f===1,'flip');
   await p.click('#undo');await p.click('#undo');ok((await get('drawer')).c===d.c,'undo');
   await dragTo(...c,...await cl(d.x-30,d.y+20));const d2=await get('drawer'),l2=await get('lamp');ok(l2.x-l.x===d2.x-d.x&&l2.y-l.y===d2.y-d.y,'children follow');
   await p.click('#undo');await p.waitForTimeout(400);
   await p.mouse.click(...c);await p.click('[data-b=put]');ok((await get('lamp')).p!=='drawer','lamp fell');ok(await p.isVisible('#box'),'tray back');
   await p.click('#undo');ok((await get('lamp')).p==='drawer','undo put');
   await p.waitForTimeout(400);const o=await get('lamp');await p.mouse.click(...await cl(o.x,o.y-40));ok((await get('lamp')).on===0,'lamp off');
   await p.reload();ok((await get('lamp')).on===0,'saved');
  }
  await p.click('#cam');await p.waitForTimeout(700);await p.screenshot({path:`${out}/${n+1}-photo.png`});
  await p.click(n<2?'[data-v=next]':'[data-v=home]');await p.waitForTimeout(200);
  if(n<2){ok(await st(()=>__room.S.room)===n+1,'next room');await p.click('#name')}
 }
 if(n===2)await p.screenshot({path:out+'/4-home.png'});
 await p.click('[data-v=lang]');await p.click('[data-v=x]');
 for(let i=0;i<3;i++){await p.evaluate(i=>__room.goto(i),i);const t=(await p.innerText('body')).replace('ภาษาไทย','');ok(!/[ก-๙]/.test(t),'thai in english '+i)}
 if(n===2)for(const[w,h]of[[360,640],[720,900],[1280,800],[844,390]]){await p.setViewportSize({width:w,height:h});await p.waitForTimeout(150);ok(await p.evaluate(()=>{const a=document.querySelector('#room #back').getBoundingClientRect(),f=document.querySelector('footer').getBoundingClientRect();return a.bottom<=innerHeight+1&&(a.bottom<=f.top+2||a.right<=f.left+2)}),'room fits '+w);ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),'overflow '+w);await p.screenshot({path:`${out}/5-${w}.png`})}
 };
 // นิ้วจริง: touch drag จากถาด
 const touch=async()=>{
 const cx=await b.newContext({viewport:{width:390,height:780},hasTouch:true,isMobile:true}),q=await cx.newPage();q.on('pageerror',e=>err(e.message));await q.goto(URL);await q.tap('#box');
 const s=await q.locator('.slot[data-h]').first().boundingBox(),k=await cx.newCDPSession(q),T=(type,x,y)=>k.send('Input.dispatchTouchEvent',{type,touchPoints:x?[{x,y}]:[]});
 await T('touchStart',s.x+40,s.y+40);for(let i=1;i<9;i++)await T('touchMove',s.x+40+i*4,s.y+40-i*25);await T('touchEnd');
 ok(await q.evaluate(()=>__room.cur().it.length===1),'touch drag');
 };
 await Promise.all([play(0),play(1),play(2),touch()]);
 await b.close();console.log(bad?bad+' failed':'ALL OK');process.exit(bad?1:0)})();
