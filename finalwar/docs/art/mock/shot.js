// NODE_PATH=$(npm root -g) node shot.js  → ../mock-1-story.png · ../mock-2-battle.png
const {chromium}=require('playwright'),p=require('path');(async()=>{const b=await chromium.launch();const q=await b.newPage({viewport:{width:390,height:844},deviceScaleFactor:2});q.on('pageerror',e=>console.log('ERR',e.message));
for(const [f,o] of [['story','mock-1-story'],['battle','mock-2-battle']]){await q.goto('file://'+p.join(__dirname,f+'.html'));await q.evaluate(()=>document.fonts.ready);await q.waitForTimeout(600);await q.screenshot({path:p.join(__dirname,'..',o+'.png')})}await b.close()})();
