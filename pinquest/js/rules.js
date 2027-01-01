// กติกาล้วน ไม่มีหน้าจอ (ใช้ร่วมกับ tools/sim*.js)
const rnd=n=>Math.floor(Math.random()*n),pick=a=>a[rnd(a.length)];
const roulette=w=>{let t=Math.random()*w.reduce((a,b)=>a+b,0);for(let i=0;i<w.length;i++)if((t-=w[i])<0)return i;return w.findIndex(x=>x>0)};
const zero=()=>({hp:0,at:0,df:0,mg:0,sp:0}),fresh=()=>({cd:0,weak:0,shield:0});
function newGame(look,cls){return{v:3,look,cls,path:null,lv:1,xp:0,ap:0,al:zero(),gold:15,potion:1,own:[CLASSES[cls].start,CLASSES[cls].start2],showA:CLASSES[cls].start,showD:CLASSES[cls].start2,
 wear:{hat:null,top:null,leg:null,suit:null},fs:fresh(),pos:START,dug:{},turn:0,kills:0,deaths:0,ev:null,bt:null,hp:STAT.hp.base}}
// ---- ค่าพลัง = ค่าเริ่ม + แต้มที่อัพ + โบนัสอาชีพ + ของที่ใส่ ----
// S.path = สายขั้น 2 (คีย์ JOBS) · S.top = ขั้น 3 (คีย์ TOPS)
const pathOf=S=>S.path==null?null:JOBS[S.path],topOf=S=>S.top?TOPS[S.top]:null;
const wpnK=S=>(topOf(S)||{}).wpn||(pathOf(S)||CLASSES[S.cls]).wpn,offK=S=>(pathOf(S)||CLASSES[S.cls]).off,buildOf=S=>{const p=pathOf(S);if(!p)return CLASSES[S.cls].build;if(!p.hi)return p.build;const b={...p.build},m=(b.at||0)+(b.mg||0),k=S.al.at>=S.al.mg?'at':'mg';b.at=b.mg=0;b[k]=m;return b};
const rankOf=S=>S.path==null?1:S.top?3:2;
const clsName=S=>(topOf(S)||pathOf(S)||CLASSES[S.cls]).n;
const worn1=S=>[S.showA,S.showD,S.wear.hat,S.wear.top,S.wear.leg,S.wear.suit].filter(Boolean);
const plusOf=(S,i)=>S.up&&S.up[i]||0,mainOf=i=>SK.reduce((a,k)=>(ITEMS[i][k]||0)>(ITEMS[i][a]||0)?k:a,SK[0]);
// ชุดประจำถิ่น: อยู่ในเมืองของชุด ค่าพลังของชุดเพิ่ม (ชุดไม่มีค่า HP เลือดเต็มจึงไม่เปลี่ยนตอนข้ามเมือง)
const suitHome=(S,i)=>{const t=ITEMS[i];return!!t.town&&S.map===t.town&&(t.zone==null||(PIN3.bor3.pins[S.pos][4]===13)===(t.zone===13))};
const itemStat=(S,i,k)=>{const v=Math.round((ITEMS[i][k]||0)*(suitHome(S,i)?SUITX:1)),n=plusOf(S,i),x=Math.round(v*n*.1);return v&&n?v+(k===mainOf(i)?Math.max(n,x):x):v};
const canForge=(S,i)=>['wpn','shd'].includes(ITEMS[i].kind)&&plusOf(S,i)<ORE.max;
function forge(S,i){const c=plusOf(S,i)+1;if(!canForge(S,i)||(S.ore||0)<c)return false;S.ore-=c;S.up=S.up||{};S.up[i]=c;return true}
const buyOre=S=>{if(S.gold<ORE.price)return false;S.gold-=ORE.price;S.ore=(S.ore||0)+1;return true};
// ยาพิเศษ: S.bag จำนวนที่พก · S.buff ผลที่รอใช้ในศึกถัดไป (ล้างเมื่อจบศึก) · S.run วงล้อเดินรอบถัดไป
const bagN=(S,k)=>S.bag&&S.bag[k]||0,brewOn=(S,k)=>!!(k==='run'?S.run:S.buff&&S.buff[k]);
function buyBrew(S,k){const c=(BREW[k]||CURSE[k]).price;if(S.gold<c)return false;S.gold-=c;S.bag=S.bag||{};S.bag[k]=bagN(S,k)+1;return true}
// S.it = ใช้ยาหรือไอเทมไปแล้วในเทิร์นนี้ (ผู้ออกแบบสั่ง: เทิร์นละ 1 ครั้ง) ล้างเมื่อเดินหรือจบเทิร์น
function useBrew(S,k){if(S.it||!bagN(S,k)||brewOn(S,k))return false;S.it=1;S.bag[k]--;if(k==='run')S.run=1;else S.buff={...S.buff,[k]:1};return true}
const gearSum=(S,k)=>worn1(S).reduce((t,i)=>t+((k==='at'||k==='mg')&&(pathOf(S)||{}).hi?Math.max(itemStat(S,i,'at'),itemStat(S,i,'mg')):itemStat(S,i,k)),0);
// โบนัสอัตโนมัติ: เลเวล 1–9 ตามอาชีพเริ่มต้น · 10 ขึ้นไปตามสาย เท่ากันทุกต้นทาง (ผู้ออกแบบสั่ง)
const bonus=(S,k)=>S.path==null?(CLASSES[S.cls].bon[k]||0)*(S.lv-1):(CLASSES[S.cls].bon[k]||0)*Math.min(S.lv-1,RANK[0]-2)+(pathOf(S).bon[k]||0)*Math.max(0,S.lv-RANK[0]+1);
const statOf=(S,k)=>STAT[k].base+(S.al[k]+bonus(S,k))*STAT[k].up+gearSum(S,k);
const maxHp=S=>statOf(S,'hp');
// ท่าต่อสู้: เริ่มเกม · เลเวล 10 ตามสาย · เลเวล 15 (ULT_LV) ไม้ตาย · เลเวล 25 ขั้น 3 · ปุ่มบุกหมายเลข 3 4 5 6
const hiK=S=>statOf(S,'at')+(statOf(S,'sp')-10)/2>=statOf(S,'mg')?'p':'m';
const allSk=S=>{const p=pathOf(S),t=topOf(S);return[[CLASSES[S.cls].sk,1],...(p?[[p.sk,RANK[0]],[p.ult,ULT_LV]]:[]),...(t?[[t.sk,RANK[1]]]:[])].map(([s,l],i)=>({...s,lv:l,cd:RULE.cds[i]}))};
const skillsOf=S=>allSk(S).filter(s=>S.lv>=s.lv).map(s=>s.k==='h'?{...s,k:hiK(S)}:s);
const skAt=(f,x)=>x>2?f.sks[x-3]:null,CDK=['cd','cd2','cd3','cd4'],skWait=(fs,x)=>fs[CDK[x-3]]||0;
const tickCd=fs=>{for(const k of CDK)fs[k]=Math.max(0,(fs[k]||0)-1)};
// หลังใช้ท่าที่ต้องพัก: ตาบุกถัดไปข้าม (คืน true แล้วล้างสถานะ)
function resting(S){if(!S.fs.rest)return false;S.fs.rest=0;tickCd(S.fs);return true}
const canTop=S=>S.path!=null&&!S.top&&S.lv>=RANK[1],canPath=S=>S.path==null&&S.lv>=RANK[0]||canTop(S);
const pathOpts=S=>S.path==null?CLASSES[S.cls].path:JOBS[S.path].top,optOf=k=>JOBS[k]||TOPS[k];
// เปลี่ยนสายแล้วอาวุธเดิมใช้ไม่ได้: แลกเป็นของสายใหม่ระดับเดียวกันฟรี ตีบวกติดมาด้วย
function swapGear(S){const w=GEAR[wpnK(S)],f=GEAR[offK(S)[0]],R=['c','r','l'],up=S.up||{},nu={};const to=i=>{if(!i)return i;const t=ITEMS[i],n=['wpn','shd'].includes(t.kind)&&!fits(S,i)?(t.kind==='wpn'?w:f)[R.indexOf(t.rar)]:i;if(up[i])nu[n]=Math.max(nu[n]||0,up[i]);return n};S.own=S.own.map(to);S.showA=to(S.showA);S.showD=to(S.showD);S.up=nu}
function choosePath(S,k){if(!canPath(S)||!pathOpts(S).includes(k))return false;const m=maxHp(S);if(S.path==null)S.path=k;else S.top=k;swapGear(S);S.hp=Math.max(1,S.hp+maxHp(S)-m);return true}
function spend(S,add){const n=SK.reduce((t,k)=>t+(add[k]||0),0);if(n<1||n>S.ap||SK.some(k=>(add[k]||0)<0))return false;const m=maxHp(S);for(const k of SK)S.al[k]+=add[k]||0;S.ap-=n;S.hp+=maxHp(S)-m;return true}
const meets=()=>Math.random()<MEET;
const needXp=lv=>28+lv*7+Math.max(0,lv-7)*22; // หลังเลเวล 7 ช้าลง ให้เมืองที่ 2 ขึ้นไปมีเวลาเก็บเลเวล
function gainXp(S,x){let n=0;S.xp+=x;while(S.xp>=needXp(S.lv)){S.xp-=needXp(S.lv);S.lv++;S.ap+=LVPTS;n++}if(n)S.hp=maxHp(S);return n}
// ---- ผู้สู้: รูปเดียวกันทั้งผู้เล่นและมอนสเตอร์ ----
const cursed=(f,s)=>{const a=(s.weak?RULE.weak:1)*(s.twin?.8:1)*(s.robd?.8:1)*(s.robu?1.2:1);return{...f,at:Math.round(f.at*a),mg:Math.round(f.mg*(s.weak?RULE.weak:1)*(s.twin?.8:1)),df:Math.round(f.df*(s.sun?RULE.sun:1)*(s.twin?.8:1)*(s.wall?1.3:1))}};
// S.buff ผลในศึกถัดไป: at df sp ยา · kn อัศวิน/แม่ทัพ · el อาบธาตุ · hx hd คำสาปอ่อนแรง/เกราะร้าว
const buffed=(S,k)=>{const b=S.buff||{},m=k==='mg'?'at':k;return Math.round(statOf(S,k)*(b[m]?BUFF:1)*(k==='sp'?1:k!=='mg'?1+(b.kn||0):1+(b.el||0))*(m==='at'&&b.hx?.8:1)*(k==='df'&&b.hd?.8:1))};
const fighter=S=>cursed({hp:S.hp,max:maxHp(S),at:buffed(S,'at'),df:buffed(S,'df'),mg:buffed(S,'mg'),sp:buffed(S,'sp'),sks:skillsOf(S),fs:S.fs,gold:S.gold,want:S.want,edge:S.edge},S.fs);
const asOf=(id,lv)=>MON[id].as&&lv>=MON[id].as.lv?MON[id].as:null;
const monStat=(id,lv)=>{const m=MON[id],A=asOf(id,lv);if(A)return{hp:A.hp,at:A.at,df:A.df,mg:A.mg,sp:A.sp,sks:skillsOf({cls:A.cls,path:A.path,lv,al:zero()})};const v=m.s.map((x,i)=>Math.round(x+m.g[i]*MONG*(lv-1)));return{hp:v[0],at:v[1],df:v[2],mg:v[3],sp:v[4],sks:m.sk?[m.sk]:[]}};
const foeFighter=b=>cursed({...monStat(b.id,b.lv),hp:b.hp,max:b.max,fs:b.fs},b.fs);
function monLv(S,zone,id){if(MON[id].boss)return MAP.city?MAP.city.bl:MON[id].lv;const[a,b]=MAP.city?[MAP.city.min,MAP.city.max]:ZONE_LV[zone];return Math.max(a,Math.min(b,S.lv-rnd(2)))}
const newFoe=(id,lv,hpX=1)=>{const h=Math.round(monStat(id,lv).hp*hpX);return{id,lv,hp:h,max:h,last:{atk:[],def:[]},fs:fresh()}};
function startFight(S,id,zone){const b={...newFoe(id,monLv(S,zone,id)),round:1};S.fs=fresh();b.phase=fighter(S).sp>=foeFighter(b).sp?'atk':'def';return b}
// ---- ปะทะ 1 ครั้ง · x = ปุ่มบุก (0 ปกติ 1 เวท 2 คริ 3 4 5 สกิล) · y = ปุ่มรับ (0 ปกติ 1 เวท 2 สวนกลับ 3 ยอมแพ้) ----
const critOf=(a,d)=>Math.max(.3,Math.min(.8,.4+.6*(a.sp-d.sp)/(a.sp+d.sp)));
const force=(a,d,k)=>{const A=k==='m'?a.mg:a.at+Math.max(0,a.sp-10)/2,D=k==='m'?(d.df+d.mg)/2:d.df;return RULE.k*(A*A/(A+D))**RULE.pow};
// am = AT รวม MG ครึ่งหนึ่ง · ma = MG รวม AT ครึ่งหนึ่ง
const forceS=(a,d,k,s)=>force(s.am&&k==='p'?{...a,at:a.at+a.mg*.5}:(s.ma||s.am)&&k==='m'?{...a,mg:a.mg+a.at*.5}:a,d,k);
const kindOf=(a,x,d)=>{if(x<3)return x===1?'m':'p';const s=a.sks[x-3];return s.k==='b'?forceS(a,d,'m',s)>forceS(a,d,'p',s)?'m':'p':s.k};
// ค่าเฉลี่ยที่คาดไว้ (บอทและปุ่มใช้ดู) ก่อนสุ่มคริและความแกว่ง
// ท่ารับที่ถูกคู่ (ผู้ออกแบบสั่ง v0.31): ปกติ→ป้องกันปกติ · เวทและสกิลทุกท่า→ป้องกันเวท · คริ→สวนกลับ
const guardOf=x=>x===0?0:x===2?2:1;
// ค่าป้องกันเทียบกับค่าโจมตี · กันถูกคู่: ไม่เกินครึ่ง = โดนครึ่งเดียว แล้วลดลงเรื่อยๆ จนเท่ากันหรือสูงกว่า = ไม่โดนเลย
const defQ=(a,d,k,s)=>{const b=s.am&&k==='p'?a.at+a.mg*.5:a.at,m=(s.ma||s.am)&&k==='m'?a.mg+a.at*.5:a.mg;return k==='m'?(d.df+d.mg)/2/m:d.df/(b+Math.max(0,a.sp-10)/2)};
function blow(a,d0,x,y){const d=a.edge?{...d0,df:d0.df*.5}:d0,s=skAt(a,x)||{},k=kindOf(a,x,d),f=forceS(a,d,k,s),c=critOf(a,d);if(y===2&&x===2)return{k,dmg:0,back:f,heal:0,c};
 const right=y===guardOf(x),pc=s.pierce||a.edge,gd=q=>right?(pc?.8:RULE.ok)*Math.max(0,Math.min(1,2-2*defQ(a,d,q,s)*(pc?.5:1))):RULE.bad,fg=s.duo?(forceS(a,d,'p',s)*gd('p')+forceS(a,d,'m',s)*gd('m'))/2:f*gd(k),
  mu=x===2?c*RULE.crit:x===0?RULE.basic:(s.m||1)*(s.crit?1+c*.5:1)*(s.exec&&d.hp<d.max*s.exec?2:1)*(s.rich?1+Math.min(a.gold||0,300)/600:1)*(s.prey&&d.want?1.5:1),dmg=fg*mu*(d.fs&&d.fs.shield?.5:1);
 return{k,right,dmg,back:0,heal:dmg*(s.heal||0),c,f}}
// a, d ต้องมี fs อ้างถึงของจริง เพราะปะทะแล้วสถานะเปลี่ยน
function resolve(a,d,x,y){const r={x,y,dmg:0,back:0,heal:0,crit:0,miss:0};if(y===3){r.gave=1;return r}if(x>2&&(!skAt(a,x)||skWait(a.fs,x)))x=r.x=0;
 tickCd(a.fs);if(x>2)a.fs[CDK[x-3]]=skAt(a,x).once?99:skAt(a,x).cd||RULE.cd;
 const e=blow(a,d,x,y),w=.9+Math.random()*.2,s=skAt(a,x)||{};let m=1;if(x===2){r.crit=+(Math.random()<e.c);r.miss=+!r.crit;m=r.crit/e.c}else if(s.crit){r.crit=+(Math.random()<e.c);m=(r.crit?1.5:1)/(1+e.c*.5)}
 r.kind=e.k;r.right=e.right;if(e.back){r.back=Math.max(1,Math.round(e.back*w));r.counter=1}else if(!r.miss)r.dmg=Math.max(e.right?0:1,Math.round(e.dmg*m*w));
 if(d.fs.shield&&r.dmg){r.shielded=1;d.fs.shield--}
 // tick = พิษที่ผู้บุกโดนอยู่ · cost = เลือดที่จ่ายเพื่อใช้ท่า · ทั้งสองอย่างไม่ทำให้ล้ม
 if(a.fs.poi)r.tick=a.fs.poi;if(s.self)r.cost=Math.round(a.max*s.self);if(r.dmg&&s.heal)r.heal=Math.round(r.dmg*s.heal);if(s.mend)r.mend=s.mend;if(s.rest)a.fs.rest=r.rest=1;
 if(s.shield)a.fs.shield=r.guard=Math.max(a.fs.shield,s.shield);if(s.weak&&!d.fs.weak)d.fs.weak=r.weak=1;if(s.sun&&!d.fs.sun)d.fs.sun=r.sun=1;const rc=s.rndc?pick(['weak','sun','poi']):'';if(rc==='weak'||rc==='sun')d.fs[rc]=r[rc]=1;const po=s.poi||(rc==='poi'?.4:0);if(po)d.fs.poi=r.poi=Math.max(1,Math.round(e.f*po));
 if(s.wall)a.fs.wall=r.wall=1;if(s.twin&&!d.fs.twin)d.fs.twin=r.twin=1;if(s.rob&&!d.fs.robd){d.fs.robd=1;a.fs.robu=r.rob=1}if(s.mira)a.fs.mira=r.mira=1;if(s.loot2)a.fs.loot=1;return r}
// ปาฏิหาริย์: ล้มแล้วฟื้น 30% ครั้งเดียวต่อศึก
function rise(q){if(q.hp>0||!q.fs.mira)return 0;q.fs.mira=0;return q.hp=Math.round(maxHp(q)*.3)}
// ฟื้นเลือดให้ to (ตัวเองหรือเพื่อนร่วมทีม) แล้วบันทึกจำนวนที่ฟื้นได้จริง
function healOf(r,to){const m=maxHp(to);r.heal=Math.max(0,Math.min(Math.round(r.heal+(r.mend||0)*m),m-to.hp));to.hp+=r.heal}
const bleed=(q,n)=>{const k=Math.max(0,Math.min(n||0,q.hp-1));q.hp-=k;return k};
// ---- นิสัยมอนสเตอร์ · จับทางได้ถ้าผู้เล่นกดปุ่มเดิมซ้ำ 2 ครั้ง ----
function foeWeights(b,phase){const m=asOf(b.id,b.lv)||MON[b.id],low=m.wA2&&(b.healed||b.hp<=b.max/2),w=[...(phase==='atk'?(low?m.wD2:m.wD):(low?m.wA2:m.wA))];if(phase==='def')CDK.forEach((k,i)=>{if(b.fs[k]&&w[3+i])w[3+i]=0});return w}
function foeAct(b,phase,sk,S){if(S&&asOf(b.id,b.lv)&&Math.random()<.3){const me=fighter(S),foe=foeFighter(b);return roulette(phase==='atk'?mixed(me,foe)[1]:mixed(foe,me)[0])}const w=foeWeights(b,phase),l=b.last[phase];if(l.length>1&&l[0]===l[1]){const i=phase==='atk'?[0,1,2,1][l[0]]:[2,0,1,0][l[0]];w[i]+=8}return roulette(w)}
const remember=(b,phase,i)=>b.last[phase]=[Math.min(3,i),...b.last[phase]].slice(0,2);
const canAct=(S,phase,i,boss)=>phase==='atk'?i<3||i-3<skillsOf(S).length&&!skWait(S.fs,i):i!==3||!boss;
// ผู้เล่น S แลก 1 ครั้งกับมอนสเตอร์ b · คืนผล และหักเลือดให้แล้ว
function trade(S,b,phase,i,to=S){const me=fighter(S),foe=foeFighter(b),at=phase==='atk',f=foeAct(b,phase,me.sks[0],S),r=at?resolve(me,foe,i,f):resolve(foe,me,f,i);
 const dS=at?r.back:r.dmg,dB=at?r.dmg:r.back;S.hp=Math.max(0,S.hp-dS);b.hp=Math.max(0,b.hp-dB);if(at&&!r.gave)S.edge=0;if(b.hp)r.rise=rise(S);if(at){if(S.hp){r.cost=bleed(S,r.cost);r.tick=bleed(S,r.tick);if(r.heal||r.mend){healOf(r,to);if(to!==S)r.toN=to.name}}}else if(b.hp)r.tick=bleed(b,r.tick)
 remember(b,phase,i);return{...r,phase,me:at?r.x:r.y,foe:at?r.y:r.x,dS,dB}}
function playAct(S,i){const b=S.bt,p=b.phase,r=trade(S,b,p,i);if(r.gave){S.bt=S.ev=S.buff=null;r.lost=giveUp(S,null);stepBack(S);return r}b.phase=p==='atk'?'def':'atk';if(b.phase==='atk'&&resting(S)){b.phase='def';r.rested=1}b.round++;const h=MON[b.id].heal;if(h&&!b.healed&&b.hp>0&&b.hp<=b.max/2){b.healed=1;b.hp+=r.wake=Math.round(b.max*h)}return r}
// ---- ยอมแพ้ (ผู้ออกแบบสั่ง v0.27): จบศึกทันที ผู้ชนะเลือก "ประเภท" (เงิน/ไอเทม) เท่าที่คนแพ้มี ชิ้นไหนสุ่มให้ ----
// ของที่สวมอยู่และของเริ่มต้นไม่โดน · มอนสเตอร์เอาแค่เงิน · ใช้กติกาเดียวกันทั้งยอมแพ้และสู้จนแพ้ (v0.27.2) · คนแพ้ถอยกลับหมุดที่เพิ่งเดินมา เลือดเท่าเดิม
const GIVE={cut:.3};
const giveItems=D=>[...spare(D).map(i=>['gear',i]),...Array(D.potion).fill(['potion']),...Array(D.ore||0).fill(['ore']),...Object.keys(D.bag||{}).flatMap(k=>Array(D.bag[k]).fill(['bag',k]))];
const giveKinds=D=>[...(D.gold>0?['gold']:[]),...(giveItems(D).length?['item']:[])],giveGold=D=>Math.ceil(D.gold*GIVE.cut);
function giveUp(D,W,kind){const ks=W?giveKinds(D):giveKinds(D).filter(k=>k==='gold');if(!ks.length)return{};if(!ks.includes(kind))kind=pick(ks);if(kind==='gold'){const g=giveGold(D);D.gold-=g;if(W)W.gold+=g;return{gold:g}}
 const[t,k]=pick(giveItems(D));if(t==='potion'){D.potion--;if(W)W.potion++;return{potion:1}}if(t==='ore'){D.ore--;if(W)W.ore=(W.ore||0)+1;return{ore:1}}
 if(t==='bag'){D.bag[k]--;if(W){W.bag=W.bag||{};W.bag[k]=bagN(W,k)+1}return{bag:k}}D.own.splice(D.own.lastIndexOf(k),1);if(W)W.own.push(k);return{item:k}}
const giveSay=o=>[giveSay1(o),o.qm?'ใบภารกิจ':''].filter(Boolean).join(' และ '),giveSay1=o=>o.gold?`เงิน ${o.gold} เหรียญ`:o.item?ITEMS[o.item].n:o.potion?'ยาฟื้นเลือด 1 ขวด':o.ore?'แร่ 1 ก้อน':o.mis?'ใบภารกิจ':o.bag?(BREW[o.bag]||CURSE[o.bag]).n:'';
const stepBack=S=>{if(S.back!=null&&NEAR[S.pos].includes(S.back))S.pos=S.back;S.back=null};
// ---- หลังศึก ----
function rollItem(S,b,ks){const r=Math.random(),q=b==='boss'?'l':r<.52?'c':r<.88?'r':'l';const pool=LOOT.filter(i=>ITEMS[i].rar===q&&(!ks||ks.includes(ITEMS[i].kind))&&fits(S,i)&&!S.own.includes(i));return pool.length?pick(pool):null}
const lootX=S=>(pathOf(S)||{}).loot||1;
// หาร MEET: เจอน้อยลงแต่ได้ EXP ต่อตัวมากขึ้น เกมจึงยาวเท่าเดิม
const monXp=b=>Math.round(MON[b.id].xp*(1+.1*(b.lv-1))/MEET);
// ---- วงล้อ 0–6 (ผู้ออกแบบสั่ง): ใช้ทั้งเดินและสุ่มของรางวัล ทุกช่องโอกาสเท่ากัน ----
const spin7=()=>rnd(7);
// หมุนเพื่อเดิน: คืน [ช่อง, บวกเพิ่มจากยาเท้าไว] แล้วใช้ผลยาไป
// โดนสาปวงล้อ (S.half) เดินได้ครึ่งเดียว ปัดขึ้น · ช่องที่ 3 = แต้มที่เดินได้จริง
function spinStep(S){const up=S.run?RUNUP:0,n=spin7();S.run=0;return[n,up,S.half?Math.ceil((n+up)/2):n+up]}
// ออก 0 ตอนเดิน: อยู่ที่เดิม พักฟื้นเลือด 20% (ค่าที่เสนอ)
function restZero(S){const h=Math.min(maxHp(S)-S.hp,Math.round(maxHp(S)*.2));S.hp+=h;S.roll=S.it=0;S.turn++;return h}
const canItem=S=>!S.it&&(S.potion>0&&S.hp<maxHp(S)||Object.keys(BREW).some(k=>bagN(S,k)&&!brewOn(S,k)));
// ของรางวัลตามเลข 0–6: '-' ไม่ได้อะไร · ตัวเลข = เหรียญ · p ยา · c/r/l ของสวมใส่ ธรรมดา/หายาก/ตำนาน · '' มอนทั่วไป เงินอย่างเดียว (ผู้ออกแบบสั่ง) · dark จุดปีศาจและจุดขุด · boss
const PRIZE={'':[5,20,8,12,30,10,15],dark:[16,24,'p','c','r','r','l'],gift:[10,20,30,15,'p','ore','c'],
 // หีบในโหมด 4 คน (ผู้ออกแบบสั่ง v0.33): coin วงล้อเงิน มีช่องเสียเงิน · odd วงล้อของ มีช่องสุ่มวาร์ป ('w') · ติดลบหักได้ไม่เกินเงินที่มี
 coin:[40,-20,25,-35,60,15,-50],odd:['c','w','p','r',-20,'ore','l'],boss:['l','l','l','l','l','l','l']};
// ใส่ของจริงลงวงล้อก่อนหมุน: o.s = 7 ช่อง ('-' · เหรียญ · 'p' · รหัสของ) หยุดช่องไหนได้ชิ้นนั้น · ของที่มีแล้วไม่ขึ้น มีครบทั้งระดับเป็นเหรียญ
const DUPG={c:12,r:25,l:60};
function wheelOf(S,q){const used=[];return PRIZE[q].map(k=>{if(typeof k==='number')return k<0?k:Math.round(k*lootX(S));if(!DUPG[k])return k;const a=LOOT.filter(i=>ITEMS[i].rar===k&&fits(S,i)&&!S.own.includes(i)),b=a.filter(i=>!used.includes(i));if(!a.length)return Math.round(DUPG[k]*lootX(S));const i=pick(b.length?b:a);used.push(i);return i}).map(i=>{const u=q==='odd'&&i in ITEMS&&ITEMS[i].rar==='c'&&SUITS.find(u=>!S.own.includes(u)&&suitHome(S,u));return u&&rnd(2)?u:i})}
function prize(S,q=''){const n=spin7(),s=wheelOf(S,q),k=s[n],o={n,s};if(k==='p'){S.potion++;o.potion=1}else if(k==='ore'){S.ore=(S.ore||0)+1;o.ore=1}else if(k==='w')S.warp=o.warp=1;else if(k<0)S.gold-=o.lost=Math.min(S.gold,-k);else if(typeof k==='number')S.gold+=o.gold=k;else if(k!=='-')o.item=k;return o}
function winFight(S){const b=S.bt,m=MON[b.id],g=Math.round((m.gold[0]+rnd(m.gold[1]-m.gold[0]+1))*lootX(S)),out={gold:g,xp:monXp(b),lv:0,item:null,boss:!!m.boss};
 S.gold+=g;S.kills++;out.lv=gainXp(S,out.xp);out.box=prize(S,m.boss?'boss':'');out.item=out.box.item||null;S.bt=S.buff=null;S.ev=null;return out}
function loseFight(S){const lost=giveUp(S,null);S.bt=S.buff=null;S.ev=null;S.pos=START;S.hp=maxHp(S);S.deaths++}
// จุดลับปลายทางตันในทะเลทราย: ขุดครั้งแรกได้ของตำนานแน่นอน
function dig(S){qHit(S,{chest:1});const first=S.pos===MAP.secret&&S.dug[S.pos]==null;S.dug[S.pos]=S.turn;return prize(S,first?'boss':S.wk?rnd(2)?'coin':'odd':'dark')}
// ---- เควสตามอาชีพ · S.q={n เควสที่,c นับได้,s เห็นป้ายแล้ว,w เลือกยังไม่ส่งแร่,up เพิ่งคืบหน้า} (ไม่มี = โหมดนี้ไม่มีเควส) ----
const qList=S=>S.q&&S.q.m&&QUEST[S.cls][S.q.m]||QUEST[S.cls].q,qNow=S=>S.q&&qList(S)[S.q.n]||null,qCount=S=>{const q=qNow(S);return q?Math.min(q.need,q.ore?S.ore||0:S.q.c):0},qDone=S=>!!qNow(S)&&qCount(S)>=qNow(S).need;
function qHit(S,e){if(S.wk)worldHit(S,{map:S.map,...e});const q=qNow(S);if(!q||q.ore||S.q.c>=q.need||!q.on(e))return;S.q.c++;S.q.up=1}
const qXp=S=>Math.round(needXp(S.lv)*QPAY[S.q.n].xp);
// ของรางวัล: อาวุธหรือของคู่มือของอาชีพที่ยังไม่มีก่อน แล้วค่อยเป็นชุด · มีครบแล้วได้เงินเท่าราคาขายแทน
function qPay(S){if(!qDone(S))return null;const p=QPAY[S.q.n],q=qNow(S),o={gold:p.gold,xp:qXp(S),t:q.t};if(q.ore)S.ore-=q.need;if(p.it==='p'){S.potion++;o.potion=1}else{const a=LOOT.filter(i=>ITEMS[i].rar===p.it&&fits(S,i)&&!S.own.includes(i)),b=a.filter(i=>['wpn','shd'].includes(ITEMS[i].kind)),i=pick(b.length?b:a);if(i)S.own.push(o.item=i);else o.gold+=SELL[p.it]}
 S.gold+=o.gold;S.q={n:S.q.n+1,c:0,...(S.q.m?{m:S.q.m}:{})};o.lv=gainXp(S,o.xp);return o}
const canDig=(S,p)=>S.dug[p]==null||S.turn-S.dug[p]>=6;
// เดินครบแต้ม ห้ามย้อนกลับกลางทาง · ถึงบอสหรือทางตันต้องหยุด
// g = เส้นทางไปเมืองถัดไป เดินเข้าไม่ได้จนกว่าจะเคลียร์เมืองนี้ (GATE ตั้งจาก S.won)
// XPIN = ปากทางที่ปิดเพราะเหตุการณ์ (พายุ) เดินเข้าไม่ได้ ลูกศรไม่ชี้ คนที่ยืนอยู่เดินออกได้
let GATE=false,XPIN=new Set;const shut=i=>PINS[i][2]==='g'&&!GATE||XPIN.has(i),ends=p=>NEAR[p].filter(q=>!shut(q)).length===1;
function reach(from,n){const out={};(function go(p,prev,path){if(path.length-1===n||(path.length>1&&(p===BOSS||ends(p)))){if(!out[p]||out[p].length>path.length)out[p]=path;return}
 for(const q of NEAR[p])if(q!==prev&&!shut(q))go(q,p,[...path,q])})(from,-1,[from]);delete out[from];return out}
// วางทางเอง: plan = หมุดที่กดไว้ เริ่มจากจุดที่ยืน · กดหมุดก่อนหน้า = ย้อน ไม่ใช่เดินกลับ
const planEnd=(plan,n)=>{const p=plan[plan.length-1];return plan.length>1&&(plan.length-1>=n||p===BOSS||ends(p))};
const planNext=(plan,n)=>planEnd(plan,n)?[]:NEAR[plan[plan.length-1]].filter(q=>q!==plan[plan.length-2]&&!shut(q));
const worn=(S,i)=>worn1(S).includes(i);
// อาวุธและของคู่มือต้องตรงอาชีพ · ชุดใส่ได้ทุกอาชีพ
const fits=(S,id)=>{const t=ITEMS[id];return t.kind==='wpn'?t.art===wpnK(S):t.kind!=='shd'||offK(S).includes(t.art)};
function equip(S,id){if(!fits(S,id))return;const k=ITEMS[id].kind,m=maxHp(S);if(k==='wpn')S.showA=id;else if(k==='shd')S.showD=id;else S.wear[k]=S.wear[k]===id?null:id;S.hp=Math.max(1,Math.min(maxHp(S),S.hp+Math.max(0,maxHp(S)-m)))}
const buyItem=(S,id)=>{const p=priceOf(id);if(S.gold<p||S.own.includes(id))return false;S.gold-=p;S.own.push(id);return true};
// ของที่ไม่ได้ใส่และไม่ใช่ของเริ่มต้น: ขายหรือยกให้เพื่อนได้ (มีซ้ำสองชิ้น ชิ้นที่เหลือถือว่าว่าง)
const starters=q=>[GEAR[wpnK(q)][0],GEAR[offK(q)[0]][0]];
const spare=S=>S.own.filter((i,n)=>!starters(S).includes(i)&&(!worn(S,i)||S.own.indexOf(i)!==n));
// เอาออก 1 ชิ้น คืนระดับตีบวก · ใส่เข้า 1 ชิ้นพร้อมระดับ
function takeItem(q,i){const up=plusOf(q,i);q.own.splice(q.own.lastIndexOf(i),1);if(q.up&&!q.own.includes(i))delete q.up[i];return up}
function putItem(q,i,up){q.own.push(i);if(up>plusOf(q,i)){q.up=q.up||{};q.up[i]=up}}
function sellItem(S,i){if(!spare(S).includes(i))return 0;takeItem(S,i);const g=sellOf(i);S.gold+=g;return g}
function giveItem(S,q,i){if(q===S||!spare(S).includes(i))return false;putItem(q,i,takeItem(S,i));return true}
function drinkPotion(S){const m=maxHp(S);if(S.it||!S.potion||S.hp>=m)return false;S.it=1;S.potion--;S.hp=Math.min(m,S.hp+Math.round(m*.4));return true}
// ---- บอท (ใช้ใน 4 คน และตัวจำลอง) ----
const gearVal=(S,i)=>{const b=buildOf(S);return SK.reduce((v,k)=>v+itemStat(S,i,k)/STAT[k].up*(.4+(b[k]||0)),0)};
function botPrep(S){while(canPath(S))choosePath(S,pick(pathOpts(S)));const B=buildOf(S),bt=Object.values(B).reduce((a,b)=>a+b,0);while(S.ap>0){const n=SK.reduce((t,k)=>t+S.al[k],0)+1,k=SK.filter(k=>B[k]).sort((a,b)=>(n*B[b]/bt-S.al[b])-(n*B[a]/bt-S.al[a]))[0];if(!spend(S,{[k]:1}))break}
 for(const i of S.own){if(!fits(S,i))continue;const k=ITEMS[i].kind,c=k==='wpn'?S.showA:k==='shd'?S.showD:S.wear[k];if(c!==i&&(!c||gearVal(S,i)>gearVal(S,c)))equip(S,i)}
 if(S.hp<maxHp(S)*.55)drinkPotion(S);for(const k in BREW)useBrew(S,k)}
// มูลค่าของผลพิเศษ คิดเป็นดาเมจโดยประมาณ
const worth=(a,d,x,y)=>{const e=blow(a,d,x,y),s=skAt(a,x)||{};let v=e.dmg-e.back+Math.min(e.heal+(s.mend||0)*a.max,a.max-a.hp);if(x>2){if(s.self)v-=a.max*s.self*.7;if(s.shield)v+=force(d,a,'p')*.4*s.shield;if(s.weak&&!d.fs.weak)v+=force(d,a,'p')*.45;if(s.sun&&!d.fs.sun)v+=e.f*.5;if(s.poi&&!d.fs.poi)v+=e.f*s.poi*3;if(s.rest)v-=e.f*1.3;if(s.wall&&!a.fs.wall)v+=force(d,a,'p')*.7;if(s.twin&&!d.fs.twin)v+=force(d,a,'p')*.6+e.f*.5;if(s.rob&&!d.fs.robd)v+=force(d,a,'p')*.5+e.f*.5;if(s.mira&&!a.fs.mira)v+=a.max*.25;if(s.rndc)v+=force(d,a,'p')*.4}return v};
// รู้นิสัยมอนสเตอร์: เลือกปุ่มที่คุ้มสุดเทียบกับโอกาสของมัน
function botVsMon(S,b,phase){const me=fighter(S),foe=foeFighter(b),w=foeWeights(b,phase),l=b.last[phase],at=phase==='atk';let best=0,bv=-1e9;for(let i=0;i<(at?7:3);i++){if(at&&!canAct(S,'atk',i)||l[0]===Math.min(3,i)&&l[1]===l[0])continue;const v=w.reduce((t,p,j)=>p?t+p*(at?worth(me,foe,i,j):-worth(foe,me,j,i)):t,0);if(v>bv){bv=v;best=i}}return best}
// ไม่รู้ใจอีกฝ่าย: ผสมปุ่มแบบสมดุล (เล่นซ้ำในหัวแล้วสุ่มตามสัดส่วน)
function mixed(a,d,n=300){const on=x=>x<3||skAt(a,x)&&!skWait(a.fs,x),M=[0,1,2,3,4,5,6].map(x=>on(x)?[0,1,2].map(y=>worth(a,d,x,y)):null),u=M.map(r=>r?0:-1e9),v=[0,0,0],U=[0,0,0,0,0,0,0],V=[0,0,0];let i=0,j=0;for(;n--;){U[i]++;V[j]++;for(let q=0;q<3;q++)v[q]+=M[i][q];for(let q=0;q<7;q++)if(M[q])u[q]+=M[q][j];i=u.indexOf(Math.max(...u));j=v.indexOf(Math.min(...v))}return[U,V]}
// เซฟก่อน v0.8 ใช้ระบบต่อสู้คนละแบบ ต้องสร้างตัวใหม่
// เซฟก่อน 0.12: ตัวละครไม่มีสีชุด และอาจถืออาวุธหรือโล่ข้ามสาย → ใช้สีเริ่มต้น และเปลี่ยนเป็นอาวุธที่ตรงสายที่ดีที่สุดที่มี
// เซฟก่อน v0.26 เก็บสายเป็นเลข 0/1: แปลงเป็นอาชีพใหม่ · นักรบคลั่งไม่มีแล้ว ให้เลือกสายใหม่
const OLDP={war:['kni',null],pri:['cle','cle'],thf:['ass','tre'],mag:['wiz','alc']};
const migrate=S=>{if(!S||S.v!==3)return null;if(typeof S.path==='number')S.path=OLDP[S.cls][S.path];if(S.want&&S.wb==null)S.wb=0;if(!S.look||S.look.c==null)S.look={c:CLASSES[S.cls].col};
 for(const[k,sl,st]of[['wpn','showA','start'],['shd','showD','start2']])if(!S[sl]||!fits(S,S[sl])){const own=S.own.filter(i=>ITEMS[i].kind===k&&fits(S,i)),d=starters(S)[st==='start'?0:1];if(!own.length){S.own.push(d);own.push(d)}S[sl]=own.sort((a,b)=>gearVal(S,b)-gearVal(S,a))[0];S.hp=Math.min(S.hp,maxHp(S))}
 return S};

// ---- เจ้าของร้าน (ตัวละครจากหนังสือ ส.39–40): เมือง 3D สลับกันทีละร้าน · ออสก้า ปรุงยา · เอส ช่างตีเหล็ก · แผนที่เก่าเป็นร้านรวม ----
const KEEPER={oscar:{n:'ออสก้า',d:'ผู้ช่ำชองศาสตร์แห่งการปรุงยาแห่งเวทมนตร์'},s:{n:'เอส',d:'ช่างตีเหล็ก'},fish:{n:'ร้านปลา',d:'ปลาสดจากท่าเรือนาคาคูคู',shop:1},mine:{n:'ร้านแร่',d:'แร่จากภูเขาทูได',shop:1},sun:{n:'สวนทานตะวัน',d:'ของดีจากทุ่งดอกไม้วาเนญ่า',shop:1},herb:{n:'ร้านสมุนไพร',d:'สมุนไพรสดจากป่าลูโทเนีย',shop:1},fur:{n:'ร้านขนสัตว์',d:'ของอุ่นๆ จากแดนหิมะวาดู',shop:1},bazaar:{n:'บาซาร์',d:'ตลาดกลางทะเลทรายทาร์',shop:1},item:{n:'ร้านไอเทม',d:'ยาและของใช้นักผจญภัย',shop:1},food:{n:'ร้านอาหาร',d:'กินอิ่มแล้วเลือดเพิ่ม',shop:1},arms:{n:'ร้านอาวุธและเกราะ',d:'อาวุธ เกราะ และรับซื้อของ',shop:1}};
// คนขายประจำร้าน (ไม่มีชื่อ) ใส่ชุดประจำถิ่นของเมือง [ชื่อเรียก, อาชีพ, เพศ, สี]
const SELLER={fish:['แม่ค้าปลา','thf','f',5],mine:['พ่อค้าแร่','war','m',9],sun:['แม่ค้าสวนทานตะวัน','mag','f',2],herb:['หมอสมุนไพร','mag','f',3],fur:['แม่ค้าขนสัตว์','war','f',5],bazaar:['พ่อค้าบาซาร์','thf','m',1],item:['พ่อค้าไอเทม','mag','m',7],food:['แม่ครัว','thf','f',8],arms:['พ่อค้าอาวุธ','war','m',0]};
const SHOPSUIT={s:'su_cap',sun:'su_isl',herb:'su_for',bazaar:'su_des',fur:'su_fur',mine:'su_min',fish:'su_sea'};
const shopN=kp=>ownerOf(kp)?ownerOf(kp)[0]:(KEEPER[kp].shop?'':'ร้านของ')+KEEPER[kp].n;
// หัวหน้ากิลด์ (ผู้ออกแบบอนุมัติ): ตัวละครจากหนังสือ [ชื่อ, ภาพ, คำอธิบาย] · วาเนญ่า วาดู ยังไม่มีชื่อ ใช้ชุดประจำเมือง [ชื่อเรียก, 0, คำอธิบาย, อาชีพ, เพศ, สี]
const GUILDER={lt3:['ไดแลนติน','dilan','เด็กหนุ่มผู้มุ่งมั่นและกล้าหาญ'],lut3:['เนอา','npc-nea','องค์หญิงแห่งลูโทเนีย'],tar3:['เปรโด','npc-pedro','นักดาบผู้เก่งกาจที่สุดแห่งเมืองทาร์'],tu:['โตรี','npc-tori','ที่ปรึกษาของกษัตริย์อูไน'],na:['บาทู','npc-bathu','องค์ชายแห่งนาคาคูคู'],van3:['หัวหน้ากิลด์',0,'กิลด์วาเนญ่า','thf','m',2],vadu3:['หัวหน้ากิลด์',0,'กิลด์วาดู','war','f',5]};
const guilderOf=p=>GUILDER[G.map===taleMap?PINS[p][3]===13?'tu':'na':G.map];
// เจ้าของร้านอาหารจากหนังสือ (ผู้ออกแบบเลือก): เรโน้ต ส.15 ส.36 · เรน่า ส.124 · [ชื่อร้าน, คำอธิบาย, ชื่อคน, อาชีพ, เพศ, สี]
const OWNER={lt3:{food:['เรโน้ตบาร์','โรงสุราเล็กๆ ใกล้ประตูเมืองทิศเหนือ','เรโน้ต','war','m',9,'npc-renot']},lut3:{food:['เรน่าบาร์','ร้านอาหารและเครื่องดื่มทางเหนือของลูโทเนีย','เรน่า','thf','f',8,'npc-rena']}},ownerOf=kp=>(OWNER[MK]||{})[kp],sellOfK=kp=>{const o=ownerOf(kp);return o?[o[2],o[3],o[4],o[5]]:SELLER[kp]};
const shopSuit=(kp,p)=>kp==='arms'?SUITS.find(i=>ITEMS[i].town===MK&&(!ITEMS[i].zone||ITEMS[i].zone===PINS[p][3])):SHOPSUIT[kp];
// เมืองละร้านประจำถิ่น (ผู้ออกแบบสั่ง v0.33) · เมืองหลวงมีออสก้ากับลุงเอสสลับกัน
// ทุกเมืองมีร้านไอเทม อาหาร อาวุธและเกราะ (ผู้ออกแบบสั่ง) · ORDER = ลำดับหมุดร้านในเมืองนั้น · ชายแดนเพิ่มหมุดร้าน (addShops)
const ADDSHOP={bor3:{}},ORDER={van3:['sun','item','arms','sun'],lut3:['herb','food','arms','herb','food','arms','herb','item','herb'],tar3:['bazaar','item','arms','food'],vadu3:['fur','item','arms','food'],lt3:['oscar','s','food','s','oscar','s','food','s']},TOWNSHOP={van3:'sun',lut3:'herb',vadu3:'fur',tar3:'bazaar'},keeperIn=(k,pins,p)=>(ADDSHOP[k]||{})[p]||(ORDER[k]?ORDER[k][pins.slice(0,p).filter(q=>q[2]==='h').length%ORDER[k].length]:0)||(k==='bor3'?pins[p][3]===13?'mine':'fish':TOWNSHOP[k]||['oscar','s'][pins.slice(0,p).filter(q=>q[2]==='h').length%2]);
const keeperOf=p=>MAP.d3?keeperIn(MK,PINS,p):null;
