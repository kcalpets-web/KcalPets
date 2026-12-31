// node tools/sim.js [isle|earth|lt3|van3|lut3] (van3 lut3 = ต่อจากตัวที่จบเมืองก่อนหน้าแล้ว) — บอทเล่นทั้งด่านหลายรอบ แล้วรายงานสมดุล
const fs=require('fs'),p=require('path'),vm=require('vm');
vm.runInThisContext(['data','island','earth','maps','rules',...(/3$/.test(process.argv[2])?['lt3-data','van3-data','lut3-data','pins3','world3d']:[])].map(f=>fs.readFileSync(p.join(__dirname,'../js/'+f+'.js'),'utf8')).join('\n')+`
;if(/3$/.test(process.argv[2]))for(const k in CITY3)city3Map(k);useMap(process.argv[2]||'isle');globalThis.G={useMap,restZero,buyBrew,useBrew,forge,buyOre,plusOf,loseFight,spinStep,get MAP(){return MAP},get START(){return START},get BOSS(){return BOSS},get PINS(){return PINS},get NEAR(){return NEAR},ZONE_MON,meets,MON,CLASSES,SK,STAT,RANK,newGame,maxHp,statOf,spend,choosePath,startFight,playAct,winFight,loseFight,dig,canDig,reach,rollItem,buyItem,pick,rnd,botPrep,botVsMon,resolve,blow,fighter,monStat,equip,needXp}`);
const A=require('assert');function D0(){const s=new Set([G.START]),q=[G.START];while(q.length)for(const n of G.NEAR[q.pop()])if(!s.has(n)){s.add(n);q.push(n)}return s.size===G.PINS.length}
A(D0());
// กติกา: แต้มอัพตรงตามที่ผู้ออกแบบกำหนด · กันถูกแบบเบากว่ากันผิดแบบ · สวนกลับ · สกิลรอ 3 ครั้ง · สายเปลี่ยนไม่ได้
{const S=G.newGame({h:0,b:0,l:0},'war');S.showA=S.showD=null;A.deepEqual(G.SK.map(k=>G.statOf(S,k)),[100,10,10,10,10]);S.ap=10;A(!G.spend(S,{at:11}));A(G.spend(S,{hp:3,at:3,df:1,mg:1,sp:2}));A.deepEqual(G.SK.map(k=>G.statOf(S,k)),[130,16,12,12,12]);A.equal(S.ap,0);A.equal(S.hp,130);
 S.lv=2;A.deepEqual(G.SK.map(k=>G.statOf(S,k)),[140,18,14,12,12]);A(!G.choosePath(S,'kni'));S.lv=10;A(!G.choosePath(S,'wiz'));A(G.choosePath(S,'kni'));A(!G.choosePath(S,'spe'));const a=G.fighter(S),d=G.fighter(G.newGame({h:0,b:0,l:0},'mag'));
 A(G.blow(a,d,0,0).dmg<G.blow(a,d,0,1).dmg);A(G.blow(a,d,1,1).dmg<G.blow(a,d,1,0).dmg);A(G.blow(a,d,2,2).back>0&&!G.blow(a,d,2,2).dmg);A(!G.blow(a,d,0,2).back&&G.blow(a,d,2,0).dmg>0&&!G.blow(a,d,2,0).right);
 // จับคู่ 1 ต่อ 1 (v0.31): สกิลทุกท่ากันด้วยเวท · ป้องกันเท่ากับหรือสูงกว่าโจมตี = 0 · กันผิดคู่โดนเสมอ
 for(const x of[3,4,5])if(a.sks[x-3]){A(G.blow(a,d,x,1).right&&!G.blow(a,d,x,0).right)}{const w={...d,df:9999,mg:9999,fs:d.fs};A.equal(G.resolve(a,w,0,0).dmg,0);A.equal(G.resolve(a,w,1,1).dmg,0);A(G.resolve(a,w,0,1).dmg>=1)}G.resolve(a,d,3,0);A.equal(S.fs.cd,2);A.equal(G.resolve(a,d,4,0).x,4);A.equal(G.resolve(a,d,5,0).x,0);S.fs.cd=2;for(let i=0;i<2;i++)A.equal(G.resolve(a,d,3,0).x,0);A.equal(G.resolve(a,d,3,0).x,3);
 let c=0;const e=G.fighter(G.newGame({h:0,b:0,l:0},'pri'));for(let i=0;i<4000;i++)c+=G.resolve(e,d,2,0).crit;A(Math.abs(c/4000-.4)<.05,'คริ '+c/4000)}
for(let i=0;i<G.PINS.length;i++)for(let n=1;n<7;n++)if(i!==G.BOSS)A(Object.keys(G.reach(i,n)).length,'ติดที่หมุด '+i);
// ยา แร่ ตีบวก
{const S=G.newGame({c:0},'war');S.gold=500;const at=G.statOf(S,'at');A(G.buyBrew(S,'at')&&G.useBrew(S,'at'));A(!G.useBrew(S,'at'));A.equal(G.fighter(S).at,Math.round(at*1.3));A(!G.forge(S,S.showA));for(let i=0;i<15;i++)A(G.buyOre(S));for(let n=1;n<=5;n++){A(G.forge(S,S.showA));A.equal(G.plusOf(S,S.showA),n)}A.equal(S.ore,0);S.ore=99;A(!G.forge(S,S.showA));A.equal(G.statOf(S,'at'),at+5);G.loseFight(S);A(!S.buff);S.it=0;A(G.buyBrew(S,'run')&&G.useBrew(S,'run'));A.equal(G.spinStep(S)[1],3);A.equal(G.spinStep(S)[1],0)}
let D;const far=()=>{D=G.PINS.map(()=>99);D[G.BOSS]=0;for(let k=0;k<90;k++)G.PINS.forEach((_,i)=>G.NEAR[i].forEach(j=>D[i]=Math.min(D[i],D[j]+1)))};far();
const gear=G.botPrep,hand=(S,smart)=>{const at=S.bt.phase==='atk';if(smart)return G.botVsMon(S,S.bt,S.bt.phase);return at?G.rnd(S.fs.cd?3:4):G.rnd(3)};
function run(cls,smart,S=G.newGame({h:0,b:0,l:0},cls)){let fights=0,rounds=0,boss=0,first=null;gear(S);
 while(S.turn<400){const n7=G.rnd(7);if(!n7){G.restZero(S);continue}S.turn++;gear(S);const r=G.reach(S.pos,n7),ks=Object.keys(r).map(Number);
  const grind=S.lv<(G.MAP.city?G.MAP.city.bl:G.MON[G.MAP.mon].lv);S.pos=ks.sort((x,y)=>(D[x]-(G.PINS[x][2]!=='m'?3:0)+(grind&&x===G.BOSS?99:0))-(D[y]-(G.PINS[y][2]!=='m'?3:0)+(grind&&y===G.BOSS?99:0)))[0];
  const t=G.PINS[S.pos][2];if(t==='d'&&G.canDig(S,S.pos)){const o=G.dig(S);if(o.item)S.own.push(o.item);gear(S)}
  if(t==='h'){if(S.hp<G.maxHp(S)*.6&&S.gold>=15){S.gold-=15;S.hp=G.maxHp(S)}for(let i=0;i<3;i++){const x=G.rollItem(S);if(x)G.buyItem(S,x)}gear(S)}
  if(t==='m'&&G.meets()||t==='b'){S.bt=G.startFight(S,t==='b'?G.MAP.mon:G.pick(G.ZONE_MON[G.PINS[S.pos][3]]),G.PINS[S.pos][3]);fights++;if(t==='b')boss++;let k=0;
   while(S.bt.hp>0&&S.hp>0&&k++<500){G.playAct(S,hand(S,smart));rounds++}if(k>=500)throw'ยืด';
   if(S.hp<=0){if(t==='b'&&first===null)first=0;G.loseFight(S)}else{const o=G.winFight(S);if(o.item)S.own.push(o.item);gear(S);if(t==='b'){if(first===null)first=1;return{S,fights,rounds,boss,first,ok:1}}}}}
 return{S,fights,rounds,boss,first,ok:0}}
for(const smart of process.argv[3]?[+process.argv[3]]:[0,1])for(const c in G.CLASSES){const N=process.argv[2]==="lut3"?120:300;let prev=[];const C3=['lt3','van3','lut3'],ci=C3.indexOf(process.argv[2]);for(let k=0;k<ci;k++){G.useMap(C3[k]);far();if(prev.length)for(const s of prev){s.pos=G.START;s.hp=G.maxHp(s)}prev=Array.from({length:N},(_,i)=>Object.assign(run(c,smart,prev[i]).S,{turn:0,deaths:0,dug:{},hp:0}))}if(ci>0){G.useMap(C3[ci]);far();for(const s of prev){s.pos=G.START;s.hp=G.maxHp(s)}}
 const R=Array.from({length:N},(_,i)=>run(c,smart,prev[i])),av=f=>(R.reduce((t,x)=>t+f(x),0)/N).toFixed(1);
 console.log(smart?'อ่านนิสัย':'กดมั่ว  ',c,'จบ%',av(x=>x.ok*100),'ทอย',av(x=>x.S.turn),'สู้',av(x=>x.fights),'ท่า/ศึก',av(x=>x.rounds/x.fights),'ตาย',av(x=>x.S.deaths),'เลเวล',av(x=>x.S.lv),'ชนะบอสครั้งแรก%',av(x=>(x.first||0)*100))}
