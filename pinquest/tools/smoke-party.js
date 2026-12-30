// NODE_PATH=$(npm root -g) node tools/smoke-party.js [โฟลเดอร์ภาพ] — กดเล่นโหมด 4 คนจนจบ
const {chromium}=require('playwright'),http=require('http'),fs=require('fs'),p=require('path'),root=p.join(__dirname,'..'),out=process.argv[2];if(out)fs.mkdirSync(out,{recursive:true});
const sv=http.createServer((q,r)=>fs.readFile(p.join(root,q.url.split('?')[0].replace(/\/$/,'/index.html')),(e,d)=>{r.writeHead(e?404:200,{'content-type':{html:'text/html',js:'text/javascript',css:'text/css',webp:'image/webp'}[q.url.split('?')[0].split('.').pop()]||'text/html'});r.end(d)})).listen(0);
(async()=>{const b=await chromium.launch(),bad=new Set,U=`http://127.0.0.1:${sv.address().port}/?fast`;
await Promise.all([[390,844,'ffa',4],[320,568,'team',2],[1280,800,'peace',1],[390,664,'ffa',1]].map(async([w,h,mode,hum])=>{const g=await b.newPage({viewport:{width:w,height:h}}),tag=`${w}x${h}-${mode}${hum}`,seen=new Set;g.on('pageerror',e=>bad.add(tag+' '+(e.message||e)));await g.emulateMedia({reducedMotion:'reduce'});await g.goto(U+'?lab');
 const act=s=>g.evaluate(s=>{const e=[...document.querySelectorAll(s)].filter(e=>!e.disabled);if(e.length){e[Math.floor(Math.random()*e.length)].click();return 1}},s);
 await act('[data-a=party]');await act(`[data-k=${mode}]`);for(let i=1;i<hum;i++)await g.evaluate(i=>document.querySelectorAll('[data-a=pbot]')[i].click(),i);await g.fill('#pname-0','<b>เอ&"');if(out)await g.screenshot({path:p.join(out,tag+'-setup.png')});await act('[data-a=pstart]');
 let n=0,over=0,idle=0,last='';while(n++<9000){const s=await g.evaluate(()=>{const G=__pq.G;if(!G)return{};const q=s=>document.querySelector(s),k=q('#scr h1')?'over':q('.two')?'two':q('.party')?(q('.party .acts')?'acts':q('.dmg')?'hit':'scene'):q('.sheet')?'sheet-'+(q('.sheet [data-a]')?.dataset.a||'auto'):__pq.plan?'plan':'map';
   const ov=[...document.querySelectorAll('button:not(:has(.dot)),.who,.phase,h2,.rank,.chips>*')].filter(e=>{const r=e.getBoundingClientRect();return r.width&&(r.left<-1||r.right>innerWidth+1||e.scrollWidth>e.clientWidth+2)}).map(e=>e.textContent.slice(0,24));
   return{k,over:G.over,ov,bot:__pq.S.bot,busy:__pq.busy,key:[G.round,G.cur,G.stage,k,document.body.innerText.length].join()}});
  if(s.ov&&s.ov.length)bad.add(tag+' ล้น '+s.k+': '+s.ov.join('|'));if(out&&!seen.has(s.k)){seen.add(s.k);await g.screenshot({path:p.join(out,tag+'-'+s.k+'.png')})}
  if(s.k==='over'){over=1;break}if(s.key===last){if(++idle>400){bad.add(tag+' ค้าง '+s.key);break}}else idle=0;last=s.key;
  if(n%450===449){await g.reload();await act('[data-a=pcont]');continue}
  if(Math.random()<.5&&await act('.party [data-a=skpick]')){await shot('skpick');await act('.sheet [data-a=phand]');continue}
  if(s.k==='two'){if(Math.random()<.5)await act('.two [data-a=skpick]');for(const k of['pta','ptd'])await act(`[data-a=${k}]`);await act('[data-a=ptok]');continue}if(await act('.sheet [data-a=putok]'))continue;if(await act('.sheet [data-a=put][data-n="1"]'))continue;if(await act('.sheet [data-a=pathok]')||await act('.sheet [data-a=path]'))continue;if(await act('.sheet [data-a=pgrow]'))continue;
  if(await act('.sheet [data-a=pready],.sheet [data-a=pduel],.sheet [data-a=pend],.sheet [data-a=leave],.sheet [data-a=phand],.party [data-a=phand]'))continue;
  if(!s.bot&&s.k==='plan'){if(!await act('[data-a=walk]'))await g.evaluate(()=>{const c=[...document.querySelectorAll('.pin.can')].sort((a,b)=>DIST[a.dataset.pin]-DIST[b.dataset.pin])[0];c&&c.dispatchEvent(new MouseEvent('click',{bubbles:true}))});continue}
  if(!s.bot&&s.k==='map'&&!s.busy){await act('[data-a=roll]');continue}await g.waitForTimeout(4)}
 console.log(tag,over?'จบเกม':'ไม่จบ',await g.evaluate(()=>JSON.stringify([__pq.G.over,__pq.G.round,__pq.G.players.map(score)])),[...seen].join(' '));if(!over)bad.add(tag+' ไม่จบ');
 await act('#scr [data-a=title]');if(!await g.evaluate(()=>!__pq.G&&!!document.querySelector('[data-a=party]')))bad.add(tag+' กลับหน้าแรกไม่ได้')}));
 console.log(bad.size?[...bad].slice(0,30).join('\n'):'ผ่านทั้งหมด');await b.close();sv.close();process.exit(+!!bad.size)})();
