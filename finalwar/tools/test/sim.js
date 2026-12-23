// จำลองเล่นทั้งบท: node tools/test/sim.js [รอบ] · คนเล่น 2 แบบ: มั่ว / ใช้เป็น
require('../../js/story.js');require('../../js/battle.js');const{ST,BT}=globalThis,R=Math.random,N=+process.argv[2]||4000;
const pick=a=>a[Math.floor(R()*a.length)];
function hero(b,s,smart){const u=BT.cur(b),me=b.u.indexOf(u);
 if(!smart){if(R()<.15){const m=BT.moves(b,u);if(m.length)BT.move(b,...pick(m))}const a=!u.cd&&R()<.35?BT.SK[u.cls].id:'atk';if(a=='taunt')return BT.act(b,a);if(R()<.1)return BT.act(b,'def');const hurt=BT.live(b,0).filter(x=>x.hp<x.mx*.5);if(s.items.potion&&hurt.length&&R()<.3)return BT.item(b,s,'potion',b.u.indexOf(pick(hurt)));return BT.act(b,a,b.u.indexOf(pick(BT.targets(b,u,a))))}
 const F=BT.front(b,0);
 if(b.mark!=null&&u.c==b.mark){const m=BT.moves(b,u).filter(p=>p[1]!=b.mark).sort((a,c)=>Math.abs(a[0]-u.r)-Math.abs(c[0]-u.r))[0];if(m)BT.move(b,...m)}
 const weak=b.u.filter(x=>x.side==0&&x.hp<x.mx*.35).sort((a,c)=>a.hp-c.hp)[0];if(weak&&s.items.potion)return BT.item(b,s,'potion',b.u.indexOf(weak));
 if(u.cls=='defender'&&!u.cd)return BT.act(b,'taunt');
 const val=(a,t)=>BT.area(b,t,a).reduce((v,x)=>{const d=(u.dmg[0]*(u.dmg[1]+1)/2+u.dmg[2])*(a=='back'?2:1);return v+BT.hitPct(b,u,x)/100*Math.min(d,x.hp+2)*(d>=x.hp?1.5:1)*(x.boss?1.3:1)},0);
 let best=null;for(const a of['atk',...(u.cd||u.cls=='defender'?[]:[BT.SK[u.cls].id])])for(const t of BT.targets(b,u,a)){const v=val(a,t);if(!best||v>best[0])best=[v,a,t]}
 if(s.items.flask){const t=BT.live(b,1).find(t=>BT.area(b,t,'fireball').length>1);if(t)return BT.item(b,s,'flask',b.u.indexOf(t))}
 return BT.act(b,best[1],b.u.indexOf(best[2]))}
function fight(set,s,smart){const b=BT.create(set,s);let n=0;while(!b.over){if(++n>600)throw Error('ค้าง '+set);BT.cur(b).side?BT.ai(b):hero(b,s,smart)}return b}
for(const smart of[0,1]){const w={},rd={},end={};let tries=0;for(let i=0;i<N;i++){const s=ST.fresh();for(const id of ST.ORDER){const sc=ST.S[id];s.flags=[];const cs=sc.ch.filter(c=>ST.open(c,s));let c=pick(cs);
  if(smart&&R()<.7)c=cs.slice().sort((a,b)=>val(b)-val(a))[0];function val(c){const p=c.dc?ST.chance(ST.dcOf(c,s),ST.HEROES[c.h].st[c.s])/100:1,f=c.ok.fx||{};return p*((f.clue?2:0)+(f.ally?2.5:0)+(f.item?1:0)+(f.heal?.8:0)+(f.flag?1:0))}
  const ok=!c.dc||R()*100<ST.chance(ST.dcOf(c,s),ST.HEROES[c.h].st[c.s]);ST.apply(s,(ok?c.ok:c.no).fx);
  if(sc.battle){w[sc.battle]??=[0,0,0];for(let k=0;;k++){const q=JSON.parse(JSON.stringify(s)),b=fight(sc.battle,q,smart);w[sc.battle][0]++;w[sc.battle][2]+=b.round;if(b.over=='win'||k>30){w[sc.battle][1]++;for(const x of b.u)if(!x.side)s.hp[x.k]=Math.max(x.hp,Math.ceil(x.mx*.3));s.items=q.items;break}
    for(const k in s.hp)s.hp[k]=ST.HEROES[k].hp;s.items.potion=Math.max(2,s.items.potion)}}}
  const e=ST.ending(s);end[e]=(end[e]||0)+1}
 console.log(smart?'ใช้เป็น':'มั่ว',Object.entries(w).map(([k,v])=>`${k} ชนะ ${(v[1]/v[0]*100).toFixed(0)}% รอบเฉลี่ย ${(v[2]/v[0]).toFixed(1)}`).join(' · '),Object.entries(end).map(([k,v])=>k+' '+(v/N*100).toFixed(0)+'%').join(' '))}
