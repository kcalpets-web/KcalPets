// โหมดออนไลน์ด้วยหลายเครื่องจำลอง + เซิร์ฟเวอร์จับคู่ในเครื่อง (ไม่แตะ PeerJS จริง)
// npm i --prefix /tmp/peer peer && PEER=/tmp/peer/node_modules/peer NODE_PATH=$(npm root -g) node party/tools/online.js [โฟลเดอร์ภาพ]
const {chromium}=require('playwright'),{PeerServer}=require(process.env.PEER),http=require('http'),fs=require('fs'),path=require('path'),O=process.argv[2];
const M={html:'text/html',js:'text/javascript',woff2:'font/woff2',png:'image/png'},root=path.resolve(__dirname,'..');
let bad=0;const ok=(n,v)=>{console.log(v?'ok  ':'FAIL',n);if(!v)bad++};
(async()=>{
 const web=http.createServer((q,r)=>fs.readFile(path.join(root,q.url.split('?')[0].replace(/\/$/,'/index.html')),(e,d)=>{r.writeHead(e?404:200,{'content-type':M[q.url.split('?')[0].split('.').pop()]||'text/html'});r.end(d)})).listen(0);
 let port;await new Promise(y=>PeerServer({port:0,host:'127.0.0.1',path:'/'},s=>{port=s.address().port;y()}));
 const U=`http://localhost:${web.address().port}/`,b=await chromium.launch({args:['--disable-features=WebRtcHideLocalIpsWithMdns']}),errs=[];
 const mk=async(name,w=390,h=744)=>{const c=await b.newContext({viewport:{width:w,height:h},serviceWorkers:'block'});await c.grantPermissions(['clipboard-read','clipboard-write'],{origin:U.slice(0,-1)});
  await c.addInitScript(p=>{window.__PEER={host:'127.0.0.1',port:p,path:'/',secure:false,config:{iceServers:[]}}},port);const p=await c.newPage();p.nm=name;p.setDefaultTimeout(15000);p.on('pageerror',e=>errs.push(name+' '+e.message));return p};
 const fast=(p,v=.12)=>p.evaluate(v=>__party.speed=v,v),shot=(p,n)=>O&&p.screenshot({path:`${O}/${n}.png`}),act=p=>p.textContent('#act');
 const fit=async(p,n)=>{const d=await p.evaluate(()=>[document.documentElement.scrollWidth-innerWidth,document.documentElement.scrollHeight-innerHeight]);ok(`${n} พอดีจอ ${d}`,d[0]<=0&&d[1]<=1)};
 const host=async(p,v)=>{await p.goto(U);if(v)await fast(p,v);await p.click('#nhost');await p.fill('#rname',p.nm);await p.click('#ngo');await p.waitForSelector('#rid');return p.textContent('#rid')};
 const join=async(p,room,v)=>{await p.goto(U+'?room='+room);if(v)await fast(p,v);await p.fill('#rname',p.nm);await p.click('#ngo');await p.waitForSelector('#rid')};
 const myTurn=p=>p.waitForFunction(()=>document.getElementById('act').textContent==='เลือกการ์ด 1 ใบ',null,{timeout:20000});
 const wear=(p,k)=>p.addInitScript(k=>{localStorage.samecat_coins=JSON.stringify({c:0,own:['back'+k]});localStorage.samecat_skin=JSON.stringify({mat:0,back:k})},k),bks=p=>p.evaluate(()=>__party.S.p.map(x=>x.bk).join());
 const play=async p=>{const L=p.locator('#hand button'),k=await L.count();await L.nth(Math.random()*k|0).click({position:{x:12,y:40}});await p.click('#act')};
 const names=(p,n)=>p.waitForFunction(n=>document.querySelectorAll('[data-mem]').length===n,n);
 const toast=(p,t)=>p.waitForFunction(t=>!document.getElementById('toast').hidden&&document.getElementById('toast').textContent.includes(t),t,{timeout:20000}).then(()=>true,()=>false);
 /* A: 3 คน กติกา ความลับ เล่นจนจบ เริ่มใหม่ */
 const A=async()=>{const [h,x,y]=await Promise.all(['เอ','บี','บี'].map(n=>mk(n))),T='A ';await wear(h,8);await wear(x,10);await wear(y,9);
  const room=await host(h,.12);ok(T+'รหัส 4 ตัว '+room,/^[A-Z0-9]{4}$/.test(room));ok(T+'คนเดียวเริ่มไม่ได้',await h.isDisabled('#nstart'));
  await h.click('#ncopy');ok(T+'ลิงก์เชิญ',(await h.evaluate(()=>navigator.clipboard.readText()))===U+'?room='+room);
  await join(x,room,.12);await names(h,2);ok(T+'2 คนบอกว่าเติมบอท',(await h.textContent('#sbody')).includes('เติมบอท'));
  await join(y,room,.12);await Promise.all([h,x,y].map(p=>names(p,3)));ok(T+'ชื่อซ้ำเติมเลข',(await h.textContent('#line')).includes('บี 2'));
  const col=await x.evaluate(()=>__party.NET.col);await x.click('[data-mem="1"]');await h.waitForFunction(c=>__party.NET.M[1].col!==c,col);ok(T+'เปลี่ยนสีได้',true);
  await fit(h,T+'ล็อบบี้');await shot(h,'on-lobby');
  ok(T+'เวอร์ชันตรงกัน ไม่เตือน',(await Promise.all([h,x,y].map(p=>p.locator('.oldv').count()))).every(v=>!v));
  await h.evaluate(()=>{const N=__party.NET;N.M[1].ver=0;N.M[2].c.send({t:'pong'})});await x.click('[data-mem="1"]');await Promise.all([h,x,y].map(p=>p.waitForSelector('.oldv')));
  const ov=await Promise.all([h,x,y].map(p=>p.textContent('.oldv')));ok(T+'เตือนเครื่องเก่า '+ov[0],ov[0].startsWith('บี ใช้เวอร์ชันเก่า')&&ov[1].startsWith('เกมในเครื่องนี้')&&ov[2]===ov[0]);await fit(h,T+'ล็อบบี้มีคำเตือน');await shot(h,'on-oldv');await h.setViewportSize({width:360,height:640});await fit(h,T+'คำเตือนจอเล็ก');await shot(h,'on-oldv-s');await h.setViewportSize({width:390,height:744});
  ok(T+'โฮสต์เก่า/แขกเก่า',await h.evaluate(()=>{const f=__party.oldVer,V=__party.VER,a=(n,ver)=>({n,on:true,ver});return f({me:1,list:[a('ก'),a('ข'),a('ค')]}).startsWith('ก ใช้')&&f({me:0,list:[a('ก',V),a('ข',V+1)]}).startsWith('เกมในเครื่องนี้')&&!f({me:0,list:[a('ก',V),{n:'b',bot:true,on:true,ver:0}]})}));
  await h.evaluate(()=>{__party.NET.M[1].ver=__party.VER});await h.click('#nstart');await Promise.all([h,x,y].map(myTurn));
  /* ความลับ: เครื่องเพื่อนต้องไม่มีไพ่คนอื่นเลย */
  const leak=await x.evaluate(()=>__party.S.p.every((p,i)=>i===__party.NET.me?p.h.length===5&&p.h.every(c=>c>=0):p.h.every(c=>c===-1))&&__party.S.deck.every(c=>c===-1)&&!__party.NET.G&&!__party.NET.P);ok(T+'ไม่เห็นไพ่เพื่อน',leak);
  await Promise.all([h,x,y].map(p=>fast(p,.06)));const log=[];await y.exposeFunction('spy',m=>log.push(m));
  await y.evaluate(()=>{const c=__party.NET.c;c.on('data',m=>spy(JSON.stringify(m)))});
  ok(T+'เห็นหลังการ์ดของแต่ละคน',(await Promise.all([h,x,y].map(bks))).every(v=>v==='8,10,9'));
  await play(x);await h.waitForFunction(()=>document.querySelectorAll('.st').length===1&&!!document.querySelector('[data-s="1"] .an-ear'));await h.waitForFunction(()=>document.querySelectorAll('.st').length===1&&[...document.querySelectorAll('.hole .got')].filter(e=>e.textContent==='กำลังคิด').length===2);ok(T+'เห็นเลือกแล้ว/กำลังคิด',true);await fit(y,T+'กำลังเลือก');await shot(h,'on-pick');await shot(x,'on-wait');
  await y.waitForTimeout(200);const pk=await h.evaluate(()=>__party.NET.P[1]);ok(T+'ระหว่างเลือกส่งแค่สถานะ',log.length>0&&log.filter(s=>!s.includes('pong')).every(s=>!('plays'in JSON.parse(s)))&&pk>=0);
  /* โกง: ลงการ์ดที่ไม่มี / ลงซ้ำ */
  await y.evaluate(()=>{const N=__party.NET;N.c.send({t:'play',r:1,c:999});N.c.send({t:'play',r:1,c:null})});await x.evaluate(()=>__party.NET.c.send({t:'play',r:1,c:__party.S.p[__party.NET.me].h[1]}));await h.waitForTimeout(250);
  ok(T+'ไม่รับการ์ดปลอม',await h.evaluate(p=>__party.NET.P[2]==null&&__party.NET.P[1]===p,pk));
  let r=0,done=false,same=true,sum=true;while(!done&&r++<70){
   for(const p of [h,x,y])if((await act(p))==='เลือกการ์ด 1 ใบ')await play(p);
   sum=sum&&await h.evaluate(()=>{const N=__party.NET,G=N.G,a=[...G.deck,...G.disc,...G.p.flatMap(p=>p.h)];return new Set(a).size===a.length&&a.length===G.cats.length*12});
   await h.waitForFunction(()=>['เลือกการ์ด 1 ใบ','เล่นอีกรอบ'].includes(document.getElementById('act').textContent),null,{timeout:20000});done=(await act(h))==='เล่นอีกรอบ';
   if(!done){await Promise.all([x,y].map(myTurn));const v=await Promise.all([h,x,y].map(p=>p.evaluate(()=>JSON.stringify([__party.S.r,__party.S.p.map(p=>p.h.length),__party.S.deck.length,__party.S.disc.length]))));same=same&&new Set(v).size===1}}
  ok(T+`จบเกม ${r} ตา`,done);ok(T+'ทุกเครื่องตรงกันทุกตา',same);ok(T+'การ์ดครบ',sum);
  await Promise.all([x,y].map(p=>p.waitForFunction(()=>document.getElementById('act').textContent==='รอเจ้าของห้องเริ่มเกมใหม่')));
  const aw=await Promise.all([h,x,y].map(p=>p.evaluate(()=>[...document.querySelectorAll('.aw')].map(e=>e.textContent).join('|'))));ok(T+'ฉายาตรงกัน',aw[0].length>10&&new Set(aw).size===1);await x.waitForTimeout(1800);const big=await Promise.all([h,x,y].map(p=>p.evaluate(()=>{const B=document.getElementById('bigwin'),N=__party.NET,s=__party.S,won=!s.p[N.me].h.length,g=s.st.solo[N.me]+(won?5:0),k=document.getElementById('bok').getBoundingClientRect();return !B.hidden&&B.querySelectorAll('.fig').length===1&&B.querySelector('.bc').textContent==='+'+g&&B.querySelector('h2').textContent.includes('ชนะ')===won&&k.bottom<=innerHeight&&k.top>0})));ok(T+'ประกาศเต็มจอของตัวเองคนเดียว '+big,big.every(Boolean));for(const[p,n]of[[h,'h'],[x,'x'],[y,'y']])await shot(p,'on-big-'+n);await x.setViewportSize({width:360,height:640});ok(T+'ประกาศพอดีจอเล็ก',await x.evaluate(()=>{const a=document.getElementById('bok').getBoundingClientRect(),b=document.querySelector('#bigwin h2').getBoundingClientRect();return a.bottom<=innerHeight&&b.top>=0}));await shot(x,'on-big-s');await x.click('#bok');await h.click('#bok');ok(T+'กดแล้วเห็นทั้งวง',!await x.isVisible('#bigwin')&&await x.locator('.aw').count()===3);await shot(x,'on-end');
  const cn=await Promise.all([h,x,y].map(p=>p.evaluate(()=>{const N=__party.NET,s=__party.S;return __party.purse.c===s.st.solo[N.me]+(s.p[N.me].h.length?0:5)})));ok(T+'เหรียญตรงกับที่ได้ทิ้ง+ชนะ',cn.every(Boolean));
  await h.click('#act');ok(T+'แจ้งเริ่มเกมใหม่',(await Promise.all([x,y].map(p=>toast(p,'เริ่มเกมใหม่')))).every(Boolean));await myTurn(x);ok(T+'ประกาศปิดเองเมื่อเริ่มเกมใหม่',!await y.isVisible('#bigwin'));ok(T+'เกมใหม่ตาที่ 1',await x.textContent('#round')==='ตาที่ 1');
  await h.click('#quit');await h.click('#ask button:has-text("เริ่มเกมใหม่")');await myTurn(h);
  await h.click('#quit');await h.click('#ask button:has-text("ปิดห้อง")');ok(T+'แจ้งปิดห้อง',(await Promise.all([x,y].map(p=>toast(p,'ปิดห้องแล้ว')))).every(Boolean)&&await x.isVisible('#home')&&!await x.isVisible('#reroom'));
  await x.click('#enter');ok(T+'กลับไปเล่นเครื่องเดียวได้',await x.isVisible('.nums'));
  await Promise.all([h,x,y].map(p=>p.context().close()))};
 /* B: หลุด → บอทแทน → กลับมาได้มือเดิม · Host รีโหลดแล้วเปิดห้องต่อ */
 const B=async()=>{const [h,x]=await Promise.all([mk('โฮสต์'),mk('มุก')]),T='B ';const room=await host(h,.12);await join(x,room,.12);await names(h,2);await h.click('#nstart');await Promise.all([h,x].map(myTurn));
  ok(T+'2 คนได้บอทเพิ่ม',await h.evaluate(()=>__party.S.p.length===3&&__party.S.p[2].bot));const mine=await x.evaluate(()=>__party.S.p[1].h.join());
  await x.goto('about:blank');ok(T+'แจ้งคนหลุด',await toast(h,'หลุดจากห้อง'));await shot(h,'on-gone');ok(T+'บอทแทน',await toast(h,'บอทเล่นแทน มุก'));await h.waitForFunction(()=>__party.NET.P[1]!=null);
  await x.goto(U);await fast(x);ok(T+'ปุ่มกลับเข้าห้อง',(await x.textContent('#reroom')).includes(room));await x.click('#reroom');ok(T+'แจ้งกลับมา',await toast(h,'กลับมาแล้ว'));
  await x.waitForFunction(()=>!document.getElementById('game').hidden);ok(T+'ได้มือเดิม',await x.evaluate(()=>__party.S.p[1].h.join())===mine);
  await play(h);await Promise.all([h,x].map(myTurn));const st=await x.evaluate(()=>[__party.S.r,__party.S.p[1].h.join()].join('/'));
  await h.reload();await fast(h);await h.click('#reroom');ok(T+'เพื่อนต่อกลับเองหลัง Host รีโหลด',await toast(x,'กลับเข้าห้องแล้ว'));await myTurn(x);ok(T+'เกมเดิมยังอยู่',await x.evaluate(()=>[__party.S.r,__party.S.p[1].h.join()].join('/'))===st);
  await Promise.all([play(h),play(x)]);await Promise.all([h,x].map(myTurn));ok(T+'เล่นต่อได้',true);
  await x.click('#quit');await x.click('#ask button:has-text("ออกจากห้อง")');ok(T+'แจ้งคนออก',await toast(h,'มุก ออกจากห้อง'));await play(h);await myTurn(h);ok(T+'บอทเล่นแทนคนออก',true);
  await Promise.all([h,x].map(p=>p.context().close()))};
 /* C: 8 คนบนจอเล็ก ห้องเต็ม นำออก ข้ามคนคิดนาน */
 const C=async()=>{const T='C ',P=await Promise.all([...'กขคงจฉชซฌ'].map(n=>mk('เพื่อน'+n,360,640)));const room=await host(P[0],.12);await shot(P[0],'on-lobby1');
  for(const p of P.slice(1,8))await join(p,room,.12);await names(P[0],8);await fit(P[0],T+'ล็อบบี้ 8 คน');await shot(P[0],'on-lobby8');
  await P[8].goto(U+'?room='+room);await P[8].fill('#rname','เกิน');await shot(P[8],'on-join');await P[8].click('#ngo');await P[8].waitForFunction(()=>document.getElementById('nerr')?.textContent.includes('ห้องเต็ม'));ok(T+'ห้องเต็มแจ้งชัด',true);
  await P[0].click('[data-mem="7"]');await P[0].click('#ask button:has-text("นำออก")');ok(T+'คนโดนนำออกเห็นข้อความ',await P[7].waitForFunction(()=>document.body.innerText.includes('นำคุณออก')).then(()=>true,()=>false));await names(P[0],7);await P[0].waitForTimeout(900);ok(T+'นำออกแล้วไม่แจ้งว่าหลุด',!(await P[0].textContent('#toast')).includes('หลุด'));
  await P[8].click('#ngo');await names(P[0],8);await P[0].click('#nstart');const Q=[...P.slice(0,7),P[8]];await Promise.all(Q.map(myTurn));await fit(Q[3],T+'เล่น 8 คน');
  for(const p of Q.slice(0,7))await play(p);await shot(Q[0],'on-pick8');await Q[0].waitForFunction(()=>document.getElementById('act').textContent==='ลงแทนคนที่ยังคิดอยู่');await Q[0].click('#act');await Promise.all(Q.map(myTurn));ok(T+'ลงแทนคนคิดนาน',await Q[7].textContent('#round')==='ตาที่ 2');
  await Promise.all(P.map(p=>p.context().close()))};
 /* D: รหัสผิด · จังหวะจริง (ไม่เร่ง) ต้องเล่นแอนิเมชันจบก่อนขึ้นตาใหม่ · คนเข้ากลางเกมรอ */
 const D=async()=>{const T='D ',[h,x,z]=await Promise.all([mk('หนึ่ง'),mk('สอง'),mk('สาม')]);await z.goto(U);await fit(z,T+'หน้าแรก');await z.setViewportSize({width:360,height:640});await fit(z,T+'หน้าแรกจอเล็ก');await shot(z,'on-home');await z.click('#njoin');await z.click('#ngo');ok(T+'ไม่ใส่รหัส',(await z.textContent('#nerr')).includes('4 ตัว'));
  await z.fill('#rcode','zzzz');await z.fill('#rname','สาม');await z.click('#ngo');await z.waitForFunction(()=>document.getElementById('nerr')?.textContent.includes('ไม่พบห้อง'));ok(T+'รหัสผิดแจ้งชัด',true);
  const room=await host(h);await join(x,room);await names(h,2);await h.click('#nstart');await Promise.all([h,x].map(myTurn));await z.fill('#rcode',room.toLowerCase());await z.click('#ngo');await z.waitForSelector('#rid');ok(T+'เข้ากลางเกมให้รอ',(await z.textContent('#nstart')).includes('กำลังเล่นอยู่'));
  const end=p=>p.evaluate(()=>new Promise(y=>{const t=performance.now();let g=0;const f=()=>{const a=document.getElementById('act').textContent;if(a==='ตาต่อไปกำลังมา')g||=performance.now();if(a==='เลือกการ์ด 1 ใบ'&&g)return y(performance.now()-g);if(performance.now()-t>18000)return y(-1);setTimeout(f,30)};f()}));
  await play(h);const w=[end(h),end(x)];await play(x);const q=await Promise.all(w);ok(T+'เห็นผลครบก่อนตาใหม่ '+q.map(v=>v|0),q.every(v=>v>700));await shot(h,'on-r2');
  /* ต่อขาดโดยไม่ปิดหน้า */
  await x.evaluate(()=>__party.NET.peer.destroy());ok(T+'ต่อกลับเองเมื่อสายขาด',await toast(x,'กลับเข้าห้องแล้ว'));await myTurn(x);
  await Promise.all([h,x,z].map(p=>p.context().close()))};
 /* E: Host เพิ่ม/เอาบอทออก เล่นกับบอทล้วน คนจริงเข้ามาแทนบอท บอทอยู่ต่อเกมหน้า */
 const E=async()=>{const T='E ',[h,x]=await Promise.all([mk('โฮสต์',360,640),mk('เพื่อน',360,640)]);const room=await host(h,.06);await h.locator('.addb').first().click();await h.locator('.addb').first().click();await names(h,3);ok(T+'เพิ่มบอทแล้วเริ่มได้',await h.isEnabled('#nstart'));
  ok(T+'มี 8 ช่องเสมอ',await h.locator('#line .man').count()===8);await fit(h,T+'มีบอท');await shot(h,'on-bots');await h.click('[data-mem="1"]');await names(h,2);for(let n=3;n<9;n++){await h.locator('.addb').first().click();await names(h,n);await fit(h,T+n+' ที่')}ok(T+'ครบ 8 ปุ่มหาย',await h.locator('.addb').count()===0);
  ok(T+'ชื่อกับสีไม่ซ้ำ',await h.evaluate(()=>{const L=__party.NET.L.list;return new Set(L.map(a=>a.n)).size===8&&new Set(L.map(a=>a.col)).size===8}));
  await join(x,room,.06);await names(x,8);ok(T+'คนจริงแทนบอท',await h.evaluate(()=>__party.NET.M.length===2&&__party.NET.bots.length===6));ok(T+'เพื่อนไม่มีปุ่มเพิ่มบอท',await x.locator('[data-add]').count()===0&&(await x.locator('.man b',{hasText:'บอท'}).count())===6);await shot(x,'on-bots8');
  for(let n=7;n>3;n--){await h.click(`[data-mem="${n}"]`);await names(h,n)}await h.locator('.addb').first().click();await names(h,5);await h.click('#nstart');await Promise.all([h,x].map(myTurn));ok(T+'เริ่มด้วยบอทตามที่เพิ่ม',await x.evaluate(()=>__party.S.p.length===5&&__party.S.p.filter(p=>p.bot).length===3));
  await Promise.all([play(h),play(x)]);await Promise.all([h,x].map(myTurn));await h.click('#quit');await h.click('#ask button:has-text("เริ่มเกมใหม่")');await myTurn(x);ok(T+'เกมใหม่บอทอยู่ครบ',await x.evaluate(()=>__party.S.r===1&&__party.S.p.length===5));
  await x.click('#quit');await x.click('#ask button:has-text("ออกจากห้อง")');await toast(h,'ออกจากห้อง');await h.reload();await fast(h,.06);await h.click('#reroom');await myTurn(h);await play(h);await myTurn(h);ok(T+'เหลือ Host กับบอทเล่นต่อได้',true);
  await Promise.all([h,x].map(p=>p.context().close()))};
/* F: ปุ่มอารมณ์ */
 const F=async()=>{const T='F ',[h,x]=await Promise.all([mk('โฮสต์',360,640),mk('มุก',390,744)]);const room=await host(h);await join(x,room);for(let n=3;n<9;n++)await h.locator('.addb').first().click();await names(x,8);await h.click('#nstart');await Promise.all([h,x].map(myTurn));
  await h.waitForTimeout(4200);await fit(h,T+'มีปุ่มอารมณ์');ok(T+'แถบบนไม่ล้น',await h.evaluate(()=>{const t=document.querySelector('#game .top'),r=document.getElementById('round');return t.scrollWidth<=t.clientWidth&&r.getBoundingClientRect().height<30}));
  await x.click('#emob');ok(T+'กางครบ 6',await x.locator('#emos button').count()===6);await shot(x,'on-emo1');await x.click('[data-emo="4"]');await Promise.all([h,x].map(p=>p.waitForSelector('.emo[data-of="1"]',{state:'attached'})));ok(T+'เห็นทั้งสองเครื่อง',!await x.isVisible('#emos'));
  await h.click('#emob');await h.click('[data-emo="5"]');await x.waitForSelector('.emo[data-of="0"]',{state:'attached'});await h.waitForTimeout(500);await shot(h,'on-emo2');
  await h.evaluate(()=>{window.__c=0;new MutationObserver(l=>l.forEach(m=>m.addedNodes.forEach(n=>n.className==='emo'&&window.__c++))).observe(document.body,{childList:true})});await x.waitForTimeout(900);await x.evaluate(()=>{for(let i=0;i<20;i++)__party.NET.c.send({t:'emo',k:i%6});__party.NET.c.send({t:'emo',k:99})});await h.waitForTimeout(500);ok(T+'กันส่งรัว',await h.evaluate(()=>window.__c)===1);
  await h.waitForTimeout(2700);ok(T+'หายเอง',await h.locator('.emo').count()===0);
  await h.click('#quit');await h.click('#ask button:has-text("ปิดห้อง")');await h.click('#enter');await h.click('[data-total="3"]');await h.click('[data-kind="0"]');await h.click('#mok');await h.click('[data-kind="1"]');await h.click('[data-kind="1"]');await h.click('#start');await h.waitForSelector('#hand button');ok(T+'โหมดเครื่องเดียวไม่มีปุ่ม',!await h.isVisible('#emob')&&(await h.innerText('#game .top')).includes('กติกา'));
  await Promise.all([h,x].map(p=>p.context().close()))};
 const W=process.env.ONLY||'ABCDEF',R=await Promise.allSettled([...W].map(k=>({A,B,C,D,E,F})[k]()));R.forEach((r,i)=>r.status==='rejected'&&ok('ชุด '+W[i]+' ล้ม: '+String(r.reason.stack).split('\n').filter((l,k)=>k<3||/online.js/.test(l)).slice(0,6).join(' / '),false));
 ok('ไม่มี error '+errs.join(' ; '),!errs.length);await b.close();process.exit(bad?1:0)})();
