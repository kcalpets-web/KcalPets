// node tools/sim-camp.js [เกมต่อแบบ] — เนื้อเรื่อง 4 คน บอทล้วน เดินข้าม 3 เมืองจนมีเจ้าของครบ ทุกแบบทีม
const fs=require('fs'),p=require('path'),vm=require('vm'),A=require('assert'),rd=f=>fs.readFileSync(p.join(__dirname,'../js/'+f+'.js'),'utf8');
vm.runInThisContext(['data','island','earth','maps','rules','pins3','world3d','party','use'].map(rd).join('\n')+`
;globalThis.X={newCamp,autoTurn,nextTurn,swapTown,myFight,rivals,maxHp,canEnter,townOf,townsOf,ownsTown,worldRank,homeIn,hostile,TOWNS,giveUp,giveKinds,giveItems,regionOf,PINS:()=>PINS,GATE:()=>GATE,CITIES,PIN3,stepsFrom,castle:()=>MAP.boss,start:()=>START}`);
const X=globalThis.X,N=+process.argv[2]||30,byC={};
// หมุดไฟล์เล็กต้องตรงกับฉาก 3D
{const c={};vm.runInNewContext(['lt3','van3','lut3','bor3'].map(k=>rd(k+'-data')).join('\n')+';o.q={lt3:LT3,van3:VAN3,lut3:LUT3,bor3:BOR3}',{o:c,atob});for(const k in c.q)A.equal(JSON.stringify([c.q[k].pins,c.q[k].edges]),JSON.stringify([X.PIN3[k].pins,X.PIN3[k].edges]),'รัน tools/pins3.js ใหม่ '+k)}
for(const[nm,tm]of[['ทีมเดียว',[0,0,0,0]],['2ต่อ2',[0,1,0,1]],['3ต่อ1',[0,0,0,1]],['4ทีม',[0,1,2,3]]]){const R={},T={r:0,trip:0,gift:0,duel:0,hunt:0,split:0,n:0,own:[0,0,0,0]};
 for(let g=0;g<N;g++){const G=X.newCamp([0,1,2,3].map(i=>({look:{c:0},cls:['war','mag','thf'][(i+g)%3],name:'p'+i,bot:1,team:tm[i]})),'lt3');let n=0;
  {const hs=[...new Set(G.players.map(q=>q.pos))];A.equal(hs.length,new Set(tm).size);for(const a of G.players)for(const b of G.players)A((a.team===b.team)===(a.pos===b.pos))}
  while(!G.fin){A(n++<9000,'ไม่จบ '+nm+JSON.stringify([G.round,G.map,G.players.map(q=>[q.map,q.lv,q.hp]),X.TOWNS.map(k=>(X.townOf(G,k)||{}).own),G.dark,G.bossPin,G.bossHp]));const S=G.players[G.cur],m0=S.map,t0=S.team;A.equal(G.map,S.map);A.equal(X.GATE(),X.canEnter(S,X.TOWNS[X.TOWNS.indexOf(S.map)+1]));
   const say=X.autoTurn(G);A(say);A.equal(G.map,S.map);if(S.map!==m0){T.trip++;A(X.canEnter(S,S.map));A(!X.myFight(G,S)||S.pos===X.start())}if(/ประชาชน/.test(say)){T.gift++;A(X.ownsTown(G,S))}if(/ดวล|ชนะ p/.test(say))T.duel++;if(/จับได้/.test(say))T.hunt++;T.n++;T.split+=new Set(G.players.map(q=>q.map)).size>1;
   for(const w of G.news){const s=R[w.k]=R[w.k]||{c:0,r:0,lv:0,min:0,p:0};s.c++;s.r+=w.r;s.lv+=G.players[w.i].lv;s.p+=w.pay.length;s.min+=Math.min(...G.players.map(q=>q.lv));const c=G.players[w.i].cls;byC[c]=(byC[c]||0)+1;A.deepEqual(X.townOf(G,w.k).own,{t:G.players[w.i].team,i:w.i});A(X.townOf(G,w.k).bossPin==null)}G.news=[];
   for(const k in G.fights){const f=G.fights[k];A((f.in.length||f.keep&&f.mon)&&f.in.every(i=>G.players[i].pos===+k&&G.players[i].map===G.map),'ศึกข้ามเมือง');A(f.mon||f.in.some(i=>X.rivals(G,f,i).length),'ศึกค้าง')}for(const q of G.players)A(q.hp>0&&q.hp<=X.maxHp(q));if(nm==='ทีมเดียว')A.equal(T.duel,0);
   if(n%40===0){const j=JSON.parse(JSON.stringify(G));for(const k in j)G[k]=j[k]}X.nextTurn(G)}
  T.r+=G.fin;for(const k of X.TOWNS)T.own[G.players.findIndex(q=>q.team===X.townOf(G,k).own.t)]++}
 const a=v=>(v/N).toFixed(1);console.log(nm,'จบรอบ',a(T.r),'ข้ามเมือง',a(T.trip),'ของจากประชาชน',a(T.gift),'ดวล',a(T.duel),'โดนจับ',a(T.hunt),'อยู่คนละเมือง',Math.round(T.split/T.n*100)+'%','ครองเมืองตามทีม',T.own.join('/'));
 for(const k of X.TOWNS){const s=R[k];console.log('  ',k,'ล้มบอสรอบ',a(s.r),'เลเวลคนล้ม',a(s.lv),'เลเวลต่ำสุดในวง',a(s.min),'คนช่วย',a(s.p))}}
console.log('ล้มบอสตามอาชีพ',JSON.stringify(byC));

// เนื้อเรื่องใหม่: เบาะแสทีละ 1 จุด ครบ 10 → บอสที่พระราชวัง
{const L={r:0,lv:0,min:0,c10:0,trip:0,duel:0,give:0,cap:0,gap:[],last:0},hx={},zone={};
 for(let g=0;g<N;g++){const G=X.newCamp([0,1,2,3].map(i=>({look:{c:0},cls:['war','mag','thf'][(i+g)%3],name:'p'+i,bot:1,team:i})),'bor3',1);let n=0,c0=0,r0=0;A.equal(new Set(G.players.map(q=>q.pos)).size,4);
  while(!G.fin){A(n++<9000,'ไม่จบ '+JSON.stringify([G.round,G.clue,G.dark,G.bossPin,G.bossHp,G.players.map(q=>[q.map,q.lv,q.hp])]));const S=G.players[G.cur],m0=S.map;A.equal(G.map,S.map);if(G.map==='bor3'&&G.clue<10){A.equal(G.dark.length,1);A(G.bossPin==null)}if(G.map==='lt3')A(!G.dark.length&&G.bossPin==null);A.equal(G.clue,G.clues.reduce((a,b)=>a+b));
   const d0=G.dark[0],say=X.autoTurn(G);if(S.map!==m0)L.trip++;if(/ดวล|ชนะ p/.test(say))L.duel++;if(/ยอมแพ้/.test(say))L.give++;if(G.clue>c0){A.equal(G.clue,c0+1);c0=G.clue;L.gap.push(G.round-r0);r0=G.round;if(c0<10){A(G.dark[0]!==d0);const z=X.regionOf(G.dark[0]);zone[z]=(zone[z]||0)+1}else{A(!G.dark.length&&G.bossPin!=null);L.c10+=G.round;L.min+=G.players.reduce((t,q)=>t+q.lv,0)/4}}
   for(const k in G.fights){const f=G.fights[k];A(f.in.length||f.keep&&f.mon,'ศึกค้าง')}for(const q of G.players)A(q.hp>0&&q.hp<=X.maxHp(q));if(n%40===0){const j=JSON.parse(JSON.stringify(G));for(const k in j)G[k]=j[k]}X.nextTurn(G)}
  L.r+=G.fin;L.lv+=G.players[G.news[0].i].lv}
 const a=v=>(v/N).toFixed(1);console.log('Story','เบาะแสครบรอบ',a(L.c10),'เลเวลเฉลี่ยตอนครบ',a(L.min),'ล้มบอสรอบ',a(L.r),'เลเวลคนล้ม',a(L.lv),'ไปเมืองหลวง',a(L.trip),'ดวล',a(L.duel),'ยอมแพ้',a(L.give),'เบาะแสสุ่มที่',JSON.stringify(zone),'รอบต่อชิ้น',(L.gap.reduce((x,y)=>x+y,0)/L.gap.length).toFixed(1))}
