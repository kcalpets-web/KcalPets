// NODE_PATH=$(npm root -g) node shot2.js  → ../mock-3-team.png · ../mock-4-map.png
const {chromium}=require('playwright'),fs=require('fs'),p=require('path'),root=p.join(__dirname,'../../..');
const ff=(n,k,w)=>['thai','latin'].map(s=>`@font-face{font-family:${n};font-weight:${w};src:url(data:font/woff2;base64,${fs.readFileSync(p.join(root,`fonts/${k}-${s}-${w}-normal.woff2`),'base64')});unicode-range:${s=='thai'?'U+0E00-0E7F,U+200B-200D,U+25CC':'U+0000-00FF,U+2000-206F'}}`).join('');
(async()=>{const b=await chromium.launch(),q=await b.newPage({viewport:{width:390,height:844},deviceScaleFactor:2});q.on('pageerror',e=>console.log('ERR',e.message));
await q.setContent(`<style>html,body{margin:0}svg{display:block}${ff('ch','charm',700)+ff('tr','trirong',400)+ff('tr','trirong',600)}</style><body>`);
await q.addScriptTag({content:[p.join(root,'tools/art/kit.js'),p.join(root,'tools/art/scenes.js'),p.join(root,'tools/art/cast.js'),p.join(root,'tools/art/map.js'),p.join(__dirname,'earthland.js')].map(f=>fs.readFileSync(f,'utf8')).join('\n')});
for(const [f,o] of [['teamMock','mock-3-team'],['mapMock','mock-4-map']]){await q.evaluate(f=>page(eval(f)()),f);await q.evaluate(()=>document.fonts.ready);await q.waitForTimeout(500);await q.screenshot({path:p.join(__dirname,'..',o+'.png')})}await b.close()})();
