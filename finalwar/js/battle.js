// กติกาต่อสู้ล้วนๆ ไม่มีหน้าจอ · สถานะเป็น JSON เซฟได้ · ทุกคำสั่งคืนรายการเหตุการณ์ให้หน้าจอเล่น
// สนาม 3×3 ต่อฝั่ง: r 0 หน้า 1 กลาง 2 หลัง · c 0–2
(function(g){'use strict';
const BEATS={assassin:['archer','mage'],archer:['berserker','knight'],mage:['berserker','knight'],berserker:['defender'],knight:['defender'],defender:['assassin']};
const FOES={
 shadewolf:{art:'shadewolf',n:['หมาป่าเงา','Shade wolf'],cls:'assassin',hp:13,ac:11,atk:3,dmg:[1,6,1],rng:'melee',q:3},
 alpha:{art:'alpha',n:['จ่าฝูงเงา','Shade alpha'],cls:'berserker',hp:30,ac:12,atk:5,dmg:[1,8,2],rng:'melee',q:2},
 moth:{art:'moth',n:['ผีเสื้อกินฝัน','Dream moth'],cls:'mage',hp:12,ac:12,atk:3,dmg:[1,6,0],rng:'any',q:2,dust:1},
 hollow:{art:'hollow',n:['เกราะเปล่า','Hollow armour'],cls:'knight',hp:16,ac:13,atk:4,dmg:[1,6,2],rng:'melee',q:0},
 brute:{art:'brute',n:['ขุนเกราะเปล่า','Hollow brute'],cls:'berserker',hp:30,ac:12,atk:5,dmg:[1,10,2],rng:'melee',q:0},
 nightmare:{art:'nightmare',n:['ไนท์แมร์','Nightmare'],cls:'mage',hp:104,ac:14,atk:6,dmg:[1,10,3],rng:'any',q:3,boss:1}};
const SETS={
 forest:{bg:'forest',u:[['alpha',0,1],['shadewolf',0,2],['moth',2,1]]},
 street:{bg:'street',u:[['hollow',0,1],['hollow',0,2],['brute',1,0],['moth',2,1]]},
 boss:{bg:'dream',u:[['nightmare',0,1],['moth',2,0]]}};
// ท่าประจำอาชีพ: pierce ทะลุทั้งแนวตั้ง · bloom รักษาทั้งทีม+ปลุก · back ข้ามแถว x2 · taunt ล่อเป้า
const SK={archer:{id:'pierce',cd:3},mage:{id:'bloom',cd:4},assassin:{id:'back',cd:3},defender:{id:'taunt',cd:3}};
const ri=(R,n)=>1+Math.floor(R()*n);
const roll=(R,d,x=1)=>{let s=d[2];for(let i=0;i<d[0]*x;i++)s+=ri(R,d[1]);return s};
const live=(b,s)=>b.u.filter(x=>x.side==s&&x.hp>0);
const front=(b,s)=>Math.min(...live(b,s).map(x=>x.r));
const cur=b=>b.u[b.order[b.t]];
const at=(b,s,r,c)=>b.u.find(x=>x.side==s&&x.r==r&&x.c==c&&(x.hp>0||x.side==0));
function create(set,s,R=Math.random){const H=g.ST.HEROES,b={set,bg:SETS[set].bg,u:[],order:[],t:0,round:1,moved:0,mark:null,bt:0,summoned:0,over:null};
 for(const k of s.team){const h=H[k],up=s.up[k]?1:0;b.u.push({k,side:0,art:k,n:h.n,cls:h.cls,r:s.pos[k][0],c:s.pos[k][1],hp:s.hp[k],mx:h.hp,ac:h.ac,atk:h.atk+up,dmg:[h.dmg[0],h.dmg[1],h.dmg[2]+2*up],rng:h.rng,q:h.st.q,cd:0,def:0,taunt:0,slp:0})}
 let us=SETS[set].u.slice();const f=x=>s.flags.includes(x);
 if(set=='forest'&&f('scare'))us=us.filter((x,i)=>i!=1);if(set=='street'&&f('smash'))us=us.filter((x,i)=>i!=1);
 us.forEach(x=>addFoe(b,...x));
 for(const x of b.u)if(x.side){if(x.k=='alpha'&&f('hitwolf'))x.hp-=9;if(set=='street'&&f('weak'))x.hp-=5;if(x.boss){if(f('stab'))x.hp-=12;x.hp-=4*s.allies.length}}
 const ini=b.u.map(x=>ri(R,20)+x.q*2+(x.side?0:2)+R()/2);b.order=b.u.map((_,i)=>i).sort((a,c)=>ini[c]-ini[a]);return b}
function addFoe(b,k,r,c){const f=FOES[k];b.u.push({k,side:1,art:f.art,n:f.n,cls:f.cls,r,c,hp:f.hp,mx:f.hp,ac:f.ac,atk:f.atk,dmg:f.dmg,rng:f.rng,q:f.q,boss:f.boss,dust:f.dust,cd:0,def:0,taunt:0,slp:0})}
// ตัวเลขโบนัสทอย
function mods(b,u,t){const m=[['atk',u.atk]];if((BEATS[u.cls]||[]).includes(t.cls))m.push(['beat',2]);if(u.rng=='melee'&&u.r>front(b,u.side))m.push(['rear',-3]);return m}
const acOf=t=>t.ac+(t.def?4:0)+(t.taunt?2:0);
const sum=m=>m.reduce((a,x)=>a+x[1],0);
const hitPct=(b,u,t)=>g.ST.chance(acOf(t),sum(mods(b,u,t)));
function targets(b,u,act){const E=live(b,1-u.side),f=front(b,1-u.side);
 if(act=='atk')return u.rng=='any'?E:E.filter(x=>x.r==f);if(act=='back'||act=='pierce')return E;return[]}
const area=(b,t,act)=>act=='bomb'?live(b,t.side).filter(x=>x.r==t.r&&Math.abs(x.c-t.c)<=1):act=='pierce'?live(b,t.side).filter(x=>x.c==t.c).sort((a,c)=>a.r-c.r):[t];
function hurt(b,t,n,ev){n=Math.max(1,n);t.hp=Math.max(0,t.hp-n);t.slp=0;ev.push({e:'dmg',t:b.u.indexOf(t),n,hp:t.hp});if(!t.hp){t.def=t.taunt=0;ev.push({e:'down',t:b.u.indexOf(t)})}
 if(t.boss&&t.hp>0&&t.hp<=t.mx/2&&!b.summoned){b.summoned=1;const sp=[[1,0],[1,2],[0,0],[0,2],[1,1],[2,0],[2,2]].filter(p=>!live(b,1).some(x=>x.r==p[0]&&x.c==p[1])).slice(0,2),ids=[];for(const p of sp){addFoe(b,'hollow',...p);const i=b.u.length-1;b.u[i].hp=b.u[i].mx=12;ids.push(i);b.order.push(i)}ev.push({e:'summon',ids})}}
// พี่น้องอยู่ครบ: นิวส์กับอิคาริตีแรงขึ้น 1
const sib=(b,u)=>(u.k=='news'||u.k=='icari')&&live(b,0).filter(x=>x.k=='news'||x.k=='icari').length==2;
const doze=(b,t,ev)=>{if(t.hp>0&&!t.def&&!t.taunt){t.slp=1;ev.push({e:'slp',t:b.u.indexOf(t)})}};
function strike(b,u,t,act,R){const ev=[],ts=area(b,t,act),d=ri(R,20),hits=[];for(const x of ts){const m=mods(b,u,x),tot=d+sum(m),need=acOf(x);hits.push({t:b.u.indexOf(x),m,tot,need,ok:d==20||(d!=1&&tot>=need)})}
 ev.push({e:'roll',u:b.u.indexOf(u),d,act,hits});
 for(const h of hits){const x=b.u[h.t];if(!h.ok){ev.push({e:'miss',t:h.t});continue}let n=roll(R,u.dmg,d==20?2:1);if(sib(b,u))n+=1;if(act=='back')n*=2;hurt(b,x,n,ev);if(u.dust&&d>=16)doze(b,x,ev)}return ev}
function act(b,a,ti,R=Math.random){const u=cur(b),t=b.u[ti];let ev=[];
 if(a=='def'){u.def=1;ev.push({e:'def',t:b.u.indexOf(u)})}
 else if(a=='taunt'){u.taunt=1;u.cd=SK[u.cls].cd;ev.push({e:'taunt',t:b.u.indexOf(u)})}
 else if(a=='bloom'){u.cd=SK[u.cls].cd;const n=roll(R,[1,6,4]);ev.push({e:'bloom',t:b.u.indexOf(u)});for(const x of live(b,0)){x.slp=0;x.hp=Math.min(x.mx,x.hp+n);ev.push({e:'heal',t:b.u.indexOf(x),n,hp:x.hp})}}
 else{ev=strike(b,u,t,a,R);if(a!='atk')u.cd=SK[u.cls].cd}
 return end(b,ev)}
function item(b,s,k,ti,R=Math.random){const t=b.u[ti],ev=[];s.items[k]--;
 if(k=='potion'){const up=!t.hp;t.hp=Math.min(t.mx,t.hp+12);t.slp=0;ev.push({e:'heal',t:ti,n:12,hp:t.hp,up})}
 else{ev.push({e:'bomb',t:ti});const k=cur(b).k=='raft'?5:2;for(const x of area(b,t,'bomb'))hurt(b,x,roll(R,[2,6,k]),ev)}
 return end(b,ev)}
const moves=(b,u)=>{const o=[];if(b.moved)return o;for(let r=0;r<3;r++)for(let c=0;c<3;c++)if(Math.max(Math.abs(r-u.r),Math.abs(c-u.c))==1&&!at(b,u.side,r,c))o.push([r,c]);return o};
function move(b,r,c){const u=cur(b);u.r=r;u.c=c;b.moved=1;return[{e:'move',u:b.u.indexOf(u),r,c}]}
function check(b){if(!live(b,1).length||b.u.some(x=>x.boss&&x.hp<=0))b.over='win';else if(!live(b,0).length)b.over='lose'}
function end(b,ev){check(b);if(b.over){ev.push({e:'over',r:b.over});return ev}
 for(;;){b.t++;if(b.t>=b.order.length){b.t=0;b.round++}const x=cur(b);if(x.hp<=0)continue;if(!x.slp)break;x.slp=0;if(x.cd)x.cd--;ev.push({e:'skip',t:b.u.indexOf(x)})}
 const u=cur(b);b.moved=0;u.def=u.taunt=0;if(u.cd)u.cd--;ev.push({e:'turn'});return ev}
// ศัตรูคิดเอง
function ai(b,R=Math.random){const u=cur(b);let ev=[];
 if(u.boss){b.bt++;if(b.mark!=null){const c=b.mark;b.mark=null;ev.push({e:'breath',c});for(const x of live(b,0).filter(x=>x.c==c)){hurt(b,x,Math.ceil(roll(R,[3,6,1])/(x.def||x.taunt?2:1)),ev);doze(b,x,ev)}return end(b,ev)}
  if(b.bt%3==2){const n=[0,1,2].map(c=>live(b,0).filter(x=>x.c==c).length+R()*.5);b.mark=n.indexOf(Math.max(...n));ev.push({e:'mark',c:b.mark});return end(b,ev)}}
 if(u.rng=='melee'&&u.r>front(b,1)){const m=moves(b,u).filter(p=>p[0]<u.r).sort((a,c)=>Math.abs(a[1]-1)-Math.abs(c[1]-1))[0];if(m)ev=move(b,...m)}
 let T=targets(b,u,'atk');const tn=live(b,0).find(x=>x.taunt);let t;
 if(tn)t=tn;else{T=T.map(x=>[x,(1-x.hp/x.mx)*1.2+hitPct(b,u,x)/100+R()*1.3]).sort((a,c)=>c[1]-a[1]);t=T[0][0]}
 return end(b,ev.concat(strike(b,u,t,'atk',R)))}
g.BT={BEATS,FOES,SETS,SK,create,live,front,cur,at,mods,acOf,hitPct,targets,area,act,item,moves,move,ai,sib};
})(typeof window!='undefined'?window:globalThis);
