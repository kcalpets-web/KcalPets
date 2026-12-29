// กติกาโหมด 4 คน ล้วนๆ ไม่มีหน้าจอ (ใช้ร่วมกับ tools/sim-party.js และเตรียมไว้ต่อออนไลน์)
// ffa = เดี่ยวสู้กันได้ · peace = เดี่ยวสู้กันไม่ได้ · team = 2/2 (คนที่ 1,3 กับ 2,4)
const PARTY={rounds:20,monHp:.5,monXp:1.9,bossHp:{ffa:170,team:200,peace:240},ptsBoss:150,ptsPvp:40,ptsDown:15,ptsLv:10,steal:.2,duel:1.8};
const MON_PTS={crab:10,scare:10,mush:15,wolf:15,lamp:20,mummy:25,yeti:30};
const DIST=(()=>{const d=PINS.map(()=>99);d[BOSS]=0;const q=[BOSS];while(q.length){const x=q.shift();for(const y of NEAR[x])if(d[y]===99){d[y]=d[x]+1;q.push(y)}}return d})();
function newParty(mode,list){return{v:1,mode,cur:0,round:1,stage:'roll',fights:{},bossHp:PARTY.bossHp[mode],over:null,players:list.map((p,i)=>({...newGame({...p.look},p.cls),i,name:p.name,bot:!!p.bot,team:i%2,pts:0}))}}
const hostile=(G,a,b)=>a!==b&&(G.mode==='ffa'||G.mode==='team'&&G.players[a].team!==G.players[b].team);
const score=S=>S.pts+S.lv*PARTY.ptsLv;
const addPts=(S,n)=>S.pts=Math.max(0,S.pts+n);
const myFight=(G,S)=>{const f=G.fights[S.pos];return f&&f.in.includes(S.i)?f:null};
const rivals=(G,f,i)=>f.in.filter(j=>hostile(G,i,j));
const canStop=(G,plan)=>plan.length>1&&!!G.fights[plan[plan.length-1]];
// มาถึงหมุด: จุดมอนสเตอร์/บอสเริ่มสู้ หรือเข้าร่วมศึกที่มีอยู่ · ศัตรูที่ยืนอยู่ก่อนถูกดึงเข้าศึกด้วย
function arrive(G){const S=G.players[G.cur],t=PINS[S.pos][2];if(t==='h')return'shop';if(t==='d')return canDig(S,S.pos)?'dig':'dug';if(t==='s')return'safe';
 let f=G.fights[S.pos];if(!f){const id=t==='b'?'yak':pick(ZONE_MON[PINS[S.pos][3]]),max=t==='b'?PARTY.bossHp[G.mode]:Math.round(MON[id].hp*PARTY.monHp);f=G.fights[S.pos]={pin:S.pos,mon:{id,max,hp:t==='b'?G.bossHp:max,last:{atk:[],def:[]}},dmg:{},in:[]}}
 if(!f.in.includes(S.i))f.in.push(S.i);for(const q of G.players)if(q.pos===S.pos&&hostile(G,S.i,q.i)&&!f.in.includes(q.i))f.in.push(q.i);return'fight'}
const xtra=S=>({win:CLASSES[S.cls].win,draw:CLASSES[S.cls].draw});
// แลกหมัด 1 ครั้งกับมอนสเตอร์ · phase atk = ผู้เล่นบุก
function strikeMon(G,f,S,phase,h){const b=f.mon,m=MON[b.id],x=foeHand(b,phase),r=phase==='atk'?hit(power(S,S.A[h]),h,m.def[x],x,xtra(S)):hit(m.atk[x],x,power(S,S.D[h]),h);
 if(phase==='atk'){f.dmg[S.i]=(f.dmg[S.i]||0)+Math.min(b.hp,r.dmg);b.hp=Math.max(0,b.hp-r.dmg);if(m.boss)G.bossHp=b.hp}else S.hp=Math.max(0,S.hp-r.dmg);
 b.last[phase]=[h,...b.last[phase]].slice(0,2);return{...r,phase,me:h,foe:x}}
function strikePlayer(A,ha,D,hd){const r=hit(power(A,A.A[ha]),ha,power(D,D.D[hd]),hd,xtra(A));r.dmg=Math.round(r.dmg*PARTY.duel);D.hp=Math.max(0,D.hp-r.dmg);return{...r,ha,hd}}
function gainXp(S,x){let n=0;S.xp+=x;while(S.xp>=needXp(S.lv)){S.xp-=needXp(S.lv);S.lv++;S.sp++;n++;S.hp=maxHp(S)}return n}
const settle=(G,f)=>{if(!f.mon&&!f.in.some(i=>rivals(G,f,i).length)||!f.in.length)delete G.fights[f.pin]};
// ศึกกับมอนสเตอร์หนีไม่ได้ แต่ศึกระหว่างผู้เล่นเดินหนีได้ในตาของตัวเอง
function leaveDuel(G,S){const f=myFight(G,S);if(f&&!f.mon){f.in=f.in.filter(i=>i!==S.i);settle(G,f)}}
const botDuels=(G,S)=>{const t=rivals(G,myFight(G,S),S.i).map(i=>G.players[i]).sort((a,b)=>a.hp-b.hp)[0];return S.hp>=t.hp*.95&&PARTY.rounds-G.round>1||t.hp<S.hp&&t.hp<30};
// มอนสเตอร์ตาย: คะแนนและเหรียญแบ่งตามดาเมจ ประสบการณ์ได้เต็มทุกคนที่ช่วยตี ของตกเป็นของคนปิดฉาก
function monDown(G,f,S){const id=f.mon.id,m=MON[id],tot=Object.values(f.dmg).reduce((a,b)=>a+b,0)||1,gold=m.gold[0]+rnd(m.gold[1]-m.gold[0]+1),pts=m.boss?PARTY.ptsBoss:MON_PTS[id],out=[];
 for(const k in f.dmg){const q=G.players[k],s=f.dmg[k]/tot,e={i:+k,pts:Math.round(pts*s),gold:Math.round(gold*s),xp:Math.round(m.xp*PARTY.monXp)};addPts(q,e.pts);q.gold+=e.gold;e.lv=gainXp(q,e.xp);if(q.sk.b>1)q.hp=Math.min(maxHp(q),q.hp+8);out.push(e)}
 S.kills++;let item=null;if(m.boss||Math.random()<.35){item=rollItem(S,m.boss?'boss':'');if(item)S.own.push(item)}f.mon=null;settle(G,f);if(m.boss)G.over='boss';return{id,out,item}}
function playerDown(G,D,by){const f=G.fights[D.pos];let gold=0;D.deaths++;addPts(D,-PARTY.ptsDown);if(by){gold=Math.floor(D.gold*PARTY.steal);D.gold-=gold;by.gold+=gold;by.kills++;addPts(by,PARTY.ptsPvp)}
 D.pos=START;D.hp=maxHp(D);if(f){f.in=f.in.filter(i=>i!==D.i);settle(G,f)}return{gold}}
function nextTurn(G){G.stage='roll';if(G.over)return;G.cur++;if(G.cur>=G.players.length){G.cur=0;G.round++;if(G.round>PARTY.rounds){G.round=PARTY.rounds;G.over='time'}}}
const ranking=G=>[...G.players].sort((a,b)=>score(b)-score(a));
const teamScore=(G,t)=>G.players.filter(p=>p.team===t).reduce((s,p)=>s+score(p),0);
// ---- บอท ----
function botPrep(S){while(S.sp){const k=['a','d','b'].filter(k=>S.sk[k]<3).sort((x,y)=>S.sk[x]-S.sk[y])[0];if(!k)break;const t=S.sk[k]++;S.sp--;if(k==='b')S.hp+=BODY[t].hp||0}
 for(const[k,K]of[['a','A'],['d','D']]){const f=k==='a'?'fistA':'fistD',b=moves(S,k).sort((x,y)=>ITEMS[y].pow-ITEMS[x].pow).slice(0,3);while(b.length<3)b.push(f);if([...b].sort().join()!==[...S[K]].sort().join()){S[K]=b.sort(()=>Math.random()-.5);S['show'+K]=[...b].sort((x,y)=>ITEMS[y].pow-ITEMS[x].pow)[0]}}
 for(const i of S.own){const it=ITEMS[i];if(it.kind.length>1){const c=S.wear[it.kind];if(!c||'crl'.indexOf(it.rar)>'crl'.indexOf(ITEMS[c].rar))S.wear[it.kind]=i}}
 while(S.hp<maxHp(S)-35&&drinkPotion(S));}
function botPlan(G,S,n){const paths=Object.values(reach(S.pos,n));(function go(p,path){if(path.length>1&&G.fights[p])paths.push(path);if(path.length-1<n)for(const q of NEAR[p])if(q!==path[path.length-2])go(q,[...path,q])})(S.pos,[S.pos]);
 const left=PARTY.rounds-G.round,strong=S.lv>=5||G.bossHp<PARTY.bossHp[G.mode]*.4,low=S.hp<maxHp(S)*.5,val=p=>{const e=p[p.length-1],t=PINS[e][2],f=G.fights[e];let v=-DIST[e]*(strong||left<9?1:.45)+Math.random()*2.5;
  if(t==='b')v+=strong||left<3?8:-30;if(t==='d')v+=canDig(S,e)?(e===ISLE.secret?5:3.5):-3;if(t==='h')v+=low?6:S.gold>=20?2.5:0;if(f)v+=low?-5:f.in.some(i=>hostile(G,S.i,i))?(G.mode==='ffa'?.5:2):3;else if(t==='m'&&low)v-=2;return v};
 return paths.map(p=>[val(p),p]).sort((a,b)=>b[0]-a[0])[0][1]}
function botShop(S){const got=[];if(S.hp<maxHp(S)*.6&&S.gold>=15){S.gold-=15;S.hp=maxHp(S);got.push('พักฟื้นเลือดเต็ม')}for(let k=0;k<3;k++){const i=rollItem(S);if(i&&buyItem(S,i))got.push('ซื้อ '+ITEMS[i].n)}if(S.gold>=30&&S.potion<2){S.gold-=12;S.potion++;got.push('ซื้อยา')}botPrep(S);return got}
function botHand(S,b,phase){if(!b||Math.random()<.3){const w=[0,1,2].map(i=>power(S,S[phase==='atk'?'A':'D'][i])**1.5);let t=Math.random()*(w[0]+w[1]+w[2]);for(let i=0;i<3;i++)if((t-=w[i])<0)return i;return 2}
 const m=MON[b.id],low=m.wA2&&b.hp<=b.max/2,at=phase==='atk',w=at?(low?m.wD2:m.wD):(low?m.wA2:m.wA),l=b.last[phase];let best=0,bv=-1e9;for(let h=0;h<3;h++){if(l[0]===h&&l[1]===h)continue;let v=0;for(let x=0;x<3;x++)v+=w[x]*(at?hit(power(S,S.A[h]),h,m.def[x],x).dmg:-hit(m.atk[x],x,power(S,S.D[h]),h).dmg);if(v>bv){bv=v;best=h}}return best}
