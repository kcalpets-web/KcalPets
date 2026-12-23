// จำลองเล่นทั้งบท: node tools/test/sim.js [รอบ] · คนเล่น 2 แบบ: มั่ว / ใช้เป็น
require('../../js/story.js');require('../../js/battle.js');const{ST,BT}=globalThis,R=Math.random,N=+process.argv[2]||4000;
const pick=a=>a[Math.floor(R()*a.length)],SELF=['taunt','bloom'];
function hero(b,s,smart){const u=BT.cur(b),I=x=>b.u.indexOf(x);
 if(!smart){if(R()<.15){const m=BT.moves(b,u);if(m.length)BT.move(b,...pick(m))}const a=!u.cd&&R()<.35?BT.SK[u.cls].id:'atk';if(SELF.includes(a))return BT.act(b,a);if(R()<.1)return BT.act(b,'def');const hurt=BT.live(b,0).filter(x=>x.hp<x.mx*.5);if(s.items.potion&&hurt.length&&R()<.3)return BT.item(b,s,'potion',I(pick(hurt)));return BT.act(b,a,I(pick(BT.targets(b,u,a))))}
 if(b.mark!=null&&u.c==b.mark){const m=BT.moves(b,u).filter(p=>p[1]!=b.mark).sort((a,c)=>Math.abs(a[0]-u.r)-Math.abs(c[0]-u.r))[0];if(m)BT.move(b,...m)}
 const team=BT.live(b,0),sk=BT.SK[u.cls].id;
 if(sk=='bloom'&&!u.cd&&(team.reduce((n,x)=>n+Math.min(7,x.mx-x.hp),0)>=12||team.some(x=>x.slp)))return BT.act(b,'bloom');
 const weak=b.u.filter(x=>x.side==0&&x.hp<x.mx*.35).sort((a,c)=>a.hp-c.hp)[0];if(weak&&s.items.potion)return BT.item(b,s,'potion',I(weak));
 if(sk=='taunt'&&!u.cd)return BT.act(b,'taunt');
 if(s.items.bomb){const t=BT.live(b,1).find(t=>BT.area(b,t,'bomb').length>1);if(t)return BT.item(b,s,'bomb',I(t))}
 const val=(a,t)=>BT.area(b,t,a).reduce((v,x)=>{const d=(u.dmg[0]*(u.dmg[1]+1)/2+u.dmg[2])*(a=='back'?2:1);return v+BT.hitPct(b,u,x)/100*Math.min(d,x.hp+2)*(d>=x.hp?1.5:1)*(x.boss?1.3:1)},0);
 let best=null;for(const a of['atk',...(u.cd||SELF.includes(sk)?[]:[sk])])for(const t of BT.targets(b,u,a)){const v=val(a,t);if(!best||v>best[0])best=[v,a,t]}
 return BT.act(b,best[1],I(best[2]))}
function fight(set,s,smart){const b=BT.create(set,s);let n=0;while(!b.over){if(++n>900)throw Error('ค้าง '+set);BT.cur(b).side?BT.ai(b):hero(b,s,smart)}return b}
for(const smart of[0,1]){const w={},end={};let cl=0,al=0,coin=0;for(let i=0;i<N;i++){const s=ST.fresh();while(!ST.S[s.scene].end){const sc=ST.S[s.scene];
  if(sc.shop){coin+=s.coin;const list=smart?['reno','news','raft','potion','icari']:ST.SHOP.map(x=>x.id).sort(()=>R()-.5);for(const id of list)ST.buy(ST.SHOP.find(x=>x.id==id),s);ST.leave(s);continue}
  const P=c=>c.dc?ST.chance(ST.dcOf(c,s),ST.HEROES[c.h].st[c.s])/100:1,cs=sc.ch.filter(c=>ST.open(c,s));for(const c of cs)if(!s.team.includes(c.h))throw Error('ไม่อยู่ในทีม '+s.scene+c.h);let c=pick(cs);
  const val=c=>{const f=c.ok.fx||{};return P(c)*((f.clue?2:0)+(f.ally?2.5:0)+(f.item?1:0)+(f.coin?.8:0)+(f.heal?.8:0)+(f.flag?1:0))};if(smart&&R()<.7)c=cs.slice().sort((a,b)=>val(b)-val(a))[0];
  let ok=R()<P(c);if(!ok&&s.items.luck&&(smart||R()<.5)){s.items.luck--;ok=R()<P(c)}ST.apply(s,(ok?c.ok:c.no).fx);
  if(sc.battle){const W=w[sc.battle]??=[0,0,0,0];for(let k=0;;k++){const q=JSON.parse(JSON.stringify(s)),b=fight(sc.battle,q,smart);W[0]++;W[2]+=b.round;if(!k&&b.over=='win')W[3]++;if(b.over=='win'||k>30){W[1]++;for(const x of b.u)if(!x.side)s.hp[x.k]=Math.max(x.hp,Math.ceil(x.mx*.3));s.items=q.items;s.coin+=sc.win||0;break}
    for(const k of s.team)s.hp[k]=ST.HEROES[k].hp;s.items.potion=Math.max(2,s.items.potion)}}ST.leave(s)}
  end[s.scene]=(end[s.scene]||0)+1;cl+=s.clues.length;al+=s.allies.length}
 console.log(smart?'ใช้เป็น':'มั่ว',Object.entries(w).map(([k,v])=>`${k} ชนะ ${(v[1]/v[0]*100).toFixed(0)}% (ครั้งแรก ${(v[3]/N*100).toFixed(0)}%) รอบ ${(v[2]/v[0]).toFixed(1)}`).join(' · '),Object.entries(end).sort().map(([k,v])=>k+' '+(v/N*100).toFixed(0)+'%').join(' '),`เบาะแส ${(cl/N).toFixed(1)} พันธมิตร ${(al/N).toFixed(1)} เงินตอนถึงร้าน ${(coin/N).toFixed(0)}`)}
