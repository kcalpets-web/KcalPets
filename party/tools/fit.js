// NODE_PATH=$(npm root -g) node party/tools/fit.js — หน้าเล่นต้องพอดีจอ ปุ่มไม่ทับการ์ด ทุกขนาดจอ × 3–8 คน (เล่นคนเดียวและส่งเครื่อง)
const {chromium}=require('playwright'),path=require('path'),F='file://'+path.resolve(__dirname,'../index.html');(async()=>{const b=await chromium.launch();let bad=0;
await Promise.all([[360,640],[375,667],[390,664],[390,700],[390,720],[390,744],[393,780],[412,800],[430,932]].map(async([w,h])=>{const r=[];
 for(const n of [3,4,5,6,7,8])for(const solo of [true,false]){const c=await b.newContext({viewport:{width:w,height:h}}),p=await c.newPage();
  await p.addInitScript(([n,solo])=>{localStorage.samecat_game=JSON.stringify({r:12,cats:[0,1,2,3,4,5,6,7,8].slice(0,Math.min(9,n+2)),p:Array.from({length:n},(_,i)=>({n:i?'เพื่อนที่ '+i:'ชื่อยาวสิบสี่ตัว',col:i,bot:solo&&i>0,h:[0,1,2,3,4].map(k=>i*5+k)})),deck:[80,81,82],disc:[79]})},[n,solo]);
  await p.goto(F);await p.click('#resume');if(!solo)await p.click('#pgo');await p.waitForSelector('#hand button');await p.evaluate(()=>document.fonts.ready);
  const d=await p.evaluate(()=>[document.documentElement.scrollHeight-innerHeight,Math.round(document.getElementById('hand').lastChild.getBoundingClientRect().bottom-document.getElementById('act').getBoundingClientRect().top)]);if(d[0]>1||d[1]>0){bad++;r.push(`${n}${solo?'เดี่ยว':'วง'} ล้น ${d}`)}await c.close()}
 console.log(r.length?'FAIL':'ok  ',w+'x'+h,r.join(' · '))}));await b.close();process.exit(bad?1:0)})();
