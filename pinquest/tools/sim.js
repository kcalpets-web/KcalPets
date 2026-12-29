// node tools/sim.js — บอทเล่นทั้งด่านหลายรอบ แล้วรายงานสมดุล
const fs=require('fs'),p=require('path'),vm=require('vm');
vm.runInThisContext(['data','island','earth','maps','rules'].map(f=>fs.readFileSync(p.join(__dirname,'../js/'+f+'.js'),'utf8')).join('\n')+`
;useMap(process.argv[2]||'isle');globalThis.G={MAP,START,BOSS,ISLE,PINS,NEAR,ZONE_MON,MON,ITEMS,CLASSES,newGame,maxHp,power,startFight,playHand,winFight,loseFight,dig,canDig,reach,equip,moves,rollItem,buyItem,drinkPotion,hit,beats,pick,rnd}`);
const A=require('assert');function D0(){const s=new Set([G.START]),q=[G.START];while(q.length)for(const n of G.NEAR[q.pop()])if(!s.has(n)){s.add(n);q.push(n)}return s.size===G.PINS.length}
A.equal(G.hit(20,1,15,2).dmg,25);A.equal(G.hit(20,1,10,1).dmg,10);A.equal(G.hit(20,1,5,0).dmg,5);A.equal(G.hit(10,0,30,2).dmg,1);A(D0());A(G.beats(0,1)&&G.beats(1,2)&&G.beats(2,0));
for(let i=0;i<G.PINS.length;i++)for(let n=1;n<7;n++)if(i!==G.BOSS)A(Object.keys(G.reach(i,n)).length,'ติดที่หมุด '+i);
const D=G.PINS.map(()=>99);D[G.BOSS]=0;for(let k=0;k<90;k++)G.PINS.forEach((_,i)=>G.NEAR[i].forEach(j=>D[i]=Math.min(D[i],D[j]+1)));
function gear(S){for(const [k,K]of[['a','A'],['d','D']]){const b=G.moves(S,k).sort((x,y)=>G.ITEMS[y].pow-G.ITEMS[x].pow).slice(0,3);while(b.length<3)b.push(k==='a'?'fistA':'fistD');S[K]=b}
 for(const i of S.own){const it=G.ITEMS[i];if(it.kind.length>1){const c=S.wear[it.kind];if(!c||'crl'.indexOf(it.rar)>'crl'.indexOf(G.ITEMS[c].rar))S.wear[it.kind]=i}}
 while(S.sp){const k=['a','d','b'].filter(k=>S.sk[k]<3).sort((x,y)=>S.sk[x]-S.sk[y])[0];if(!k)break;S.sk[k]++;S.sp--}}
function hand(S,smart){if(!smart)return G.rnd(3);const b=S.bt,m=G.MON[b.id],low=m.wA2&&b.hp<=m.hp/2,at=b.phase==='atk',w=at?(low?m.wD2:m.wD):(low?m.wA2:m.wA);const l=b.last[b.phase];let best=0,bv=-1e9;
 for(let h=0;h<3;h++){if(l[0]===h&&l[1]===h)continue;let v=0;for(let f=0;f<3;f++)v+=w[f]*(at?G.hit(G.power(S,S.A[h]),h,m.def[f],f).dmg:-G.hit(m.atk[f],f,G.power(S,S.D[h]),h).dmg);if(v>bv){bv=v;best=h}}return best}
function run(cls,smart){const S=G.newGame({h:0,b:0,l:0},cls);let fights=0,rounds=0,boss=0,first=null;gear(S);
 while(S.turn<400){S.turn++;if(S.hp<G.maxHp(S)-35)G.drinkPotion(S);const r=G.reach(S.pos,1+G.rnd(6)),ks=Object.keys(r).map(Number);
  const grind=S.lv<6;S.pos=ks.sort((x,y)=>(D[x]-(G.PINS[x][2]!=='m'?3:0)+(grind&&x===G.BOSS?99:0))-(D[y]-(G.PINS[y][2]!=='m'?3:0)+(grind&&y===G.BOSS?99:0)))[0];
  const t=G.PINS[S.pos][2];if(t==='d'&&G.canDig(S,S.pos)){const o=G.dig(S);if(o.item)S.own.push(o.item);gear(S)}
  if(t==='h'){if(S.hp<G.maxHp(S)*.6&&S.gold>=15){S.gold-=15;S.hp=G.maxHp(S)}for(let i=0;i<3;i++){const x=G.rollItem(S);if(x)G.buyItem(S,x)}gear(S)}
  if(t==='m'||t==='b'){S.bt=G.startFight(t==='b'?G.MAP.mon:G.pick(G.ZONE_MON[G.PINS[S.pos][3]]));fights++;if(t==='b')boss++;let k=0;
   while(S.bt.hp>0&&S.hp>0&&k++<500){G.playHand(S,hand(S,smart));rounds++}if(k>=500)throw'ยืด';
   if(S.hp<=0){if(t==='b'&&first===null)first=0;G.loseFight(S)}else{const o=G.winFight(S);if(o.item)S.own.push(o.item);gear(S);if(t==='b'){if(first===null)first=1;return{S,fights,rounds,boss,first,ok:1}}}}}
 return{S,fights,rounds,boss,first,ok:0}}
for(const smart of[0,1])for(const c in G.CLASSES){const N=500,R=Array.from({length:N},()=>run(c,smart)),av=f=>(R.reduce((t,x)=>t+f(x),0)/N).toFixed(1);
 console.log(smart?'อ่านนิสัย':'กดมั่ว  ',c,'จบ%',av(x=>x.ok*100),'ทอย',av(x=>x.S.turn),'สู้',av(x=>x.fights),'ท่า/ศึก',av(x=>x.rounds/x.fights),'ตาย',av(x=>x.S.deaths),'เลเวล',av(x=>x.S.lv),'ชนะบอสครั้งแรก%',av(x=>(x.first||0)*100))}
