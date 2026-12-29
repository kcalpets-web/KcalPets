// node tools/sim-party.js — บอท 4 คนเล่นจนจบ ทุกโหมด
const fs=require('fs'),p=require('path'),vm=require('vm'),A=require('assert');
vm.runInThisContext(['data','island','earth','maps','rules','party'].map(f=>fs.readFileSync(p.join(__dirname,'../js/'+f+'.js'),'utf8')).join('\n')+`
;useMap('isle');globalThis.X={newParty,arrive,strikeMon,strikePlayer,monDown,playerDown,nextTurn,myFight,rivals,hostile,score,ranking,teamScore,botPrep,botPlan,botShop,botHand,leaveDuel,botDuels,canDig,dig,rnd,pick,PINS,PARTY,START,maxHp,teamScore}`);const X=globalThis.X;
function fightTurn(G,S,st){const f=X.myFight(G,S);if(f.mon){const first=Math.random()<.5?['atk','def']:['def','atk'];st.f++;for(const ph of first){X.strikeMon(G,f,S,ph,X.botHand(S,f.mon,ph));if(f.mon.hp<=0){X.monDown(G,f,S);st.k++;return}if(S.hp<=0){X.playerDown(G,S);st.d++;return}}}
 else{const t=X.rivals(G,f,S.i).map(i=>G.players[i]).sort((a,b)=>a.hp-b.hp)[0];A(t);A(X.hostile(G,S.i,t.i));st.p++;for(const[a,b]of Math.random()<.5?[[S,t],[t,S]]:[[t,S],[S,t]]){X.strikePlayer(a,X.botHand(a,null,'atk'),b,X.botHand(b,null,'def'));if(b.hp<=0){X.playerDown(G,b,a);st.pk++;return}}}}
for(const mode of['ffa','peace','team']){const N=400,st={f:0,k:0,d:0,p:0,pk:0,boss:0,r:0,lv:0,turns:0,join:0},win=[0,0,0,0],sc=[],gap=[],near=[];
 for(let g=0;g<N;g++){const G=X.newParty(mode,[0,1,2,3].map(i=>({look:{h:0,b:0,l:0},cls:['war','arc','mag','war'][(i+g)%4],name:'p'+i,bot:1})));let n=0;
  while(!G.over){A(n++<200);const S=G.players[G.cur];st.turns++;X.botPrep(S);let f0=X.myFight(G,S);if(f0&&!f0.mon&&!X.botDuels(G,S)){X.leaveDuel(G,S);f0=null}if(!f0){const pa=X.botPlan(G,S,1+X.rnd(6));S.turn++;S.pos=pa[pa.length-1];const had=G.fights[S.pos],k=X.arrive(G);if(k==='fight'&&had)st.join++;if(k==='dig'){const o=X.dig(S);if(o.item)S.own.push(o.item)}if(k==='shop')X.botShop(S)}
   if(X.myFight(G,S))fightTurn(G,S,st);
   for(const k in G.fights){const f=G.fights[k];A(f.in.length);A(f.in.every(i=>G.players[i].pos===+k));A(f.mon||f.in.some(i=>X.rivals(G,f,i).length),'ศึกค้าง');if(mode==='peace')A(f.mon)}for(const q of G.players)A(q.hp>0&&q.gold>=0);X.nextTurn(G)}
  st.boss+=G.over==='boss';st.r+=G.round;const R=X.ranking(G);win[R[0].i]++;sc.push(X.score(R[0]));gap.push(X.score(R[0])-X.score(R[3]));st.lv+=G.players.reduce((t,q)=>t+q.lv,0)/4}
 if(mode==='peace')A.equal(st.p,0);const a=k=>(st[k]/N).toFixed(1),m=v=>Math.round(v.reduce((x,y)=>x+y,0)/N);
 console.log(mode,'ล้มบอส%',(st.boss/N*100).toFixed(0),'รอบ',a('r'),'ตารวม',a('turns'),'เลเวล',a('lv'),'ฆ่ามอน',a('k'),'เข้าร่วมศึก',a('join'),'ดวลกัน',a('p'),'(ชนะ',a('pk')+')','ตาย',a('d'),'ที่1',m(sc),'ห่างที่4',m(gap),'ชนะตามลำดับ',win.map(x=>Math.round(x/N*100)).join('/'))}
