// NODE_PATH=$(npm root -g) node tools/test/smoke.js [โฟลเดอร์ภาพ] · เล่นจริงผ่านปุ่มจนจบบท + ตรวจล้นจอ + ไทยในโหมดอังกฤษ
const {chromium}=require('playwright'),http=require('http'),fs=require('fs'),p=require('path');const root=p.join(__dirname,'..','..'),out=process.argv[2];if(out)fs.mkdirSync(out,{recursive:true});
const MT={html:'text/html',js:'text/javascript',css:'text/css',webp:'image/webp',png:'image/png',woff2:'font/woff2',webmanifest:'application/json'};
const sv=http.createServer((q,r)=>{const f=p.join(root,decodeURIComponent(q.url.split('?')[0]).replace(/\/$/,'/index.html'));fs.readFile(f,(e,d)=>{r.writeHead(e?404:200,{'content-type':MT[f.split('.').pop()]||'text/plain'});r.end(d)})}).listen(0);
(async()=>{const U=`http://127.0.0.1:${sv.address().port}/`,b=await chromium.launch(),bad=[];
await Promise.all([[390,844,'th'],[375,600,'en'],[430,932,'en'],[320,568,'th'],[1280,800,'th']].map(async([w,h,lang])=>{const pg=await b.newPage({viewport:{width:w,height:h},deviceScaleFactor:1});const tag=`${w}x${h}-${lang}`;
 pg.on('pageerror',e=>bad.push(tag+' '+e.message));pg.on('console',m=>m.type()=='error'&&bad.push(tag+' '+m.text()));pg.on('response',r=>r.status()>=400&&bad.push(tag+' 404 '+r.url()));
 if(w==320)await pg.addInitScript(()=>localStorage.getItem('fw_adv_v1')||localStorage.setItem('fw_adv_v1',JSON.stringify({v:1,scene:'fire',hp:{mage:1},items:{},clues:[],allies:[]})));// เซฟบทเก่าต้องไม่ทำให้พัง
 await pg.addInitScript(l=>localStorage.getItem('fw_adv_cfg')||localStorage.setItem('fw_adv_cfg',JSON.stringify({lang:l})),lang);
 await pg.goto(U+'?fast');const seen=new Set;let n=0,done=0,lose=0,last='';
 while(n++<2000&&!done){const st=await pg.evaluate(()=>{const a=document.getElementById('app'),q=s=>[...a.querySelectorAll(s)];const ov=q('.ov').length;const k=__fw.s?(__fw.s.trav?'map-'+__fw.s.scene:__fw.s.battle?'B-'+(__fw.b&&__fw.b.set):__fw.s.scene+(__fw.s.pend?'-r':'')):'title';
   const R=a.getBoundingClientRect(),over=[];for(const e of q('button:not(.tile),h1,h2,p,.txt,.desc,.lane .l,.ch b')){const r=e.getBoundingClientRect();if(r.width&&!e.closest('.sc')&&(r.bottom>R.bottom+1||r.right>R.right+1||r.left<R.left-1||r.top<R.top-1))over.push(e.className+':'+e.textContent.slice(0,20))}
   for(const e of q('.gd .m'))if(e.scrollWidth>e.clientWidth+1)over.push('ร้านล้น '+e.textContent);for(const e of q('.ch .m,.mcap,.desc,.lane .l,.head h1,.cm'))if(e.scrollHeight>e.clientHeight+(e.matches('.ch .m')?6:3)&&e.clientHeight)over.push('ล้น '+e.className+':'+e.textContent.slice(0,30)+e.scrollHeight+'/'+e.clientHeight);
   for(const e of q('.ch b,.gd b,.gd small'))if(e.offsetHeight>26)over.push('2บรรทัด '+e.textContent);const im=a.querySelector('.art');if(im&&im.clientHeight<100)over.push('ภาพเตี้ย '+im.clientHeight);
   return{k,ov,over,txt:a.innerText,busy:__fw.busy,retry:!!a.querySelector('[data-a=retry]'),round:__fw.s&&__fw.s.battle&&__fw.s.battle.round,end:!!a.querySelector('[data-a=new2]')&&!ov}});
  if(!seen.has(st.k)){seen.add(st.k);if(out&&w!=1280)await pg.screenshot({path:p.join(out,`${tag}-${st.k}.png`)})}
  if(st.over.length)bad.push(tag+' '+st.k+' '+st.over.join('|'));if(lang=='en'&&/[฀-๿]/.test(st.txt.replace('ไทย','')))bad.push(tag+' ไทยในโหมดอังกฤษ '+st.k+' '+st.txt.match(/.*[฀-๿].*/)[0]);
  if(st.end){done=1;break}
  if(st.k=='map-sleep'&&!seen.has('แตะ')){seen.add('แตะ');await pg.click('[data-k=wadu]',{timeout:4000}).catch(()=>bad.push(tag+' แตะแผนที่ไม่ติด'));if(!/วาดู|Wadu/.test(await pg.textContent('.mcap')))bad.push(tag+' แผนที่ไม่เปลี่ยนคำอธิบาย')}
  if(st.retry)lose++;last=st.k+' รอบ '+st.round;
  // เล่นมั่วแล้วแพ้บอสซ้ำได้: เกิน 900 ขั้น ให้ศัตรูเหลือเลือด 1 (ถ้าเกมค้างจริงจะยังไม่จบอยู่ดี)
  if(n>900)await pg.evaluate(()=>{const b=__fw.s&&__fw.s.battle;if(b&&b.u&&!__fw.busy)for(const x of b.u)if(x.side&&x.hp>1)x.hp=1});
  await pg.evaluate(()=>{const v=e=>e&&!e.disabled&&e.click(),q=s=>[...document.querySelectorAll(s)];const ov=document.querySelector('.ov');if(ov)return v(ov.querySelector('[data-a=won],[data-a=retry],[data-a=close]'));const pick=a=>a[Math.floor(Math.random()*a.length)];const c=q('[data-a=pick]:not(:disabled)');if(c.length)return v(pick(c));const pl=q('[data-a=place]');if(pl.length&&Math.random()<.6)return v(pick(pl));const g=q('[data-a=buy]:not(:disabled)');if(g.length&&Math.random()<.8)return v(pick(g));const x=document.querySelector('[data-a=trav],[data-a=leave],[data-a=next],[data-a=cont],[data-a=new]');if(x)return v(x);
   const m=q('.cm:not(:disabled)');if(!m.length)return;if(Math.random()<.35)return v(pick(m));const mv=q('[data-a=mv]');if(mv.length&&Math.random()<.2)return v(pick(mv));const t=q('[data-a=tile]');if(t.length)return v(pick(t))});await pg.waitForTimeout(12);if(n%60==0){await pg.reload()}}
 console.log(tag,done?'จบบทได้':'ไม่จบ! ค้างที่ '+last,n+' ขั้น',`แพ้ ${lose} ครั้ง`,[...seen].length+' หน้า');if(!done)bad.push(tag+' ไม่จบ');await pg.close()}));
 console.log(bad.length?'พบปัญหา:\n'+[...new Set(bad)].slice(0,40).join('\n'):'ผ่านทั้งหมด');await b.close();sv.close();process.exit(+!!bad.length)})();
