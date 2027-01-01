// NODE_PATH=$(npm root -g) node party/tools/offline.js — เปิดครั้งแรกมีเน็ต แล้วปิดเน็ตต้องเล่นได้ · sw ของ Luthonia ต้องไม่เก็บหน้านี้
const {chromium}=require('playwright'),http=require('http'),fs=require('fs'),path=require('path'),root=path.resolve(__dirname,'../..');
const M={html:'text/html',js:'text/javascript',webmanifest:'application/manifest+json',woff2:'font/woff2',png:'image/png'};
const sv=http.createServer((q,r)=>fs.readFile(path.join(root,q.url.split('?')[0].replace(/\/$/,'/index.html')),(e,d)=>{r.writeHead(e?404:200,{'content-type':M[q.url.split('.').pop()]||'text/html'});r.end(d)})).listen(0,async()=>{
 const U=`http://localhost:${sv.address().port}`,b=await chromium.launch();let bad=0;const ok=(n,v)=>{console.log(v?'ok  ':'FAIL',n);if(!v)bad++};
 const c=await b.newContext({viewport:{width:390,height:744}}),p=await c.newPage();p.setDefaultTimeout(8000);
 // ผู้เล่น Luthonia ที่มี sw ของรากอยู่แล้ว
 await p.goto(U+'/manifest.webmanifest');await p.goto(U+'/party/tools/');await p.evaluate(async()=>{await navigator.serviceWorker.register('/sw.js',{scope:'/'});await navigator.serviceWorker.ready});
 await p.waitForTimeout(500);await p.goto(U+'/party/');await p.waitForTimeout(1500);
 const t=await p.evaluate(async()=>{for(const k of await caches.keys())if(k.startsWith('kpd-')){const r=await (await caches.open(k)).match('/index.html');return r?(await r.text()).includes('<title>UNKNOWN'):false}return null});
 ok('หน้าออฟไลน์ของ Luthonia ไม่โดนทับ',t===false);
 ok('แคชของเกม',(await p.evaluate(()=>caches.keys())).some(k=>k.startsWith('unknown-')));
 await c.setOffline(true);sv.close();sv.closeAllConnections();await p.goto(U+'/party/');await p.evaluate(()=>document.fonts.ready);
 ok('เปิดตอนไม่มีเน็ต',await p.title()==='UNKNOWN');ok('ฟอนต์ตอนไม่มีเน็ต',await p.evaluate(()=>[...document.fonts].filter(f=>f.status==='loaded').length>=2));
 await p.click('#enter');ok('กดเริ่มได้',await p.locator('.nums').isVisible());await b.close();process.exit(bad)});
