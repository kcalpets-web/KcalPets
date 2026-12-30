// กติกาล้วน ไม่มีหน้าจอ (ใช้ร่วมกับ tools/sim*.js)
const rnd=n=>Math.floor(Math.random()*n),pick=a=>a[rnd(a.length)];
const roulette=w=>{let t=Math.random()*w.reduce((a,b)=>a+b,0);for(let i=0;i<w.length;i++)if((t-=w[i])<0)return i;return w.findIndex(x=>x>0)};
const zero=()=>({hp:0,at:0,df:0,mg:0,sp:0}),fresh=()=>({cd:0,weak:0,shield:0});
function newGame(look,cls){return{v:3,look,cls,path:null,lv:1,xp:0,ap:0,al:zero(),gold:15,potion:1,own:[CLASSES[cls].start,CLASSES[cls].start2],showA:CLASSES[cls].start,showD:CLASSES[cls].start2,
 wear:{hat:null,top:null,leg:null},fs:fresh(),pos:START,dug:{},turn:0,kills:0,deaths:0,ev:null,bt:null,hp:STAT.hp.base}}
// ---- ค่าพลัง = ค่าเริ่ม + แต้มที่อัพ + โบนัสอาชีพ + ของที่ใส่ ----
const pathOf=S=>S.path==null?null:CLASSES[S.cls].path[S.path];
const rankOf=S=>S.path==null?1:S.lv>=RANK[1]?3:2;
const clsName=S=>{const p=pathOf(S);return p?p.n+(rankOf(S)>2?' ขั้น 3':''):CLASSES[S.cls].n};
const worn1=S=>[S.showA,S.showD,S.wear.hat,S.wear.top,S.wear.leg].filter(Boolean);
const plusOf=(S,i)=>S.up&&S.up[i]||0,mainOf=i=>SK.reduce((a,k)=>(ITEMS[i][k]||0)>(ITEMS[i][a]||0)?k:a,SK[0]);
const itemStat=(S,i,k)=>{const v=ITEMS[i][k]||0,n=plusOf(S,i),x=Math.round(v*n*.1);return v&&n?v+(k===mainOf(i)?Math.max(n,x):x):v};
const canForge=(S,i)=>['wpn','shd'].includes(ITEMS[i].kind)&&plusOf(S,i)<ORE.max;
function forge(S,i){const c=plusOf(S,i)+1;if(!canForge(S,i)||(S.ore||0)<c)return false;S.ore-=c;S.up=S.up||{};S.up[i]=c;return true}
const buyOre=S=>{if(S.gold<ORE.price)return false;S.gold-=ORE.price;S.ore=(S.ore||0)+1;return true};
// ยาพิเศษ: S.bag จำนวนที่พก · S.buff ผลที่รอใช้ในศึกถัดไป (ล้างเมื่อจบศึก) · S.run วงล้อเดินรอบถัดไป
const bagN=(S,k)=>S.bag&&S.bag[k]||0,brewOn=(S,k)=>!!(k==='run'?S.run:S.buff&&S.buff[k]);
function buyBrew(S,k){if(S.gold<BREW[k].price)return false;S.gold-=BREW[k].price;S.bag=S.bag||{};S.bag[k]=bagN(S,k)+1;return true}
function useBrew(S,k){if(!bagN(S,k)||brewOn(S,k))return false;S.bag[k]--;if(k==='run')S.run=1;else S.buff={...S.buff,[k]:1};return true}
const gearSum=(S,k)=>worn1(S).reduce((t,i)=>t+itemStat(S,i,k),0);
const bonus=(S,k)=>(CLASSES[S.cls].bon[k]||0)*(S.lv-1)+(S.path==null?0:(pathOf(S).bon[k]||0)*Math.max(0,S.lv-RANK[0]+1));
const statOf=(S,k)=>STAT[k].base+(S.al[k]+bonus(S,k))*STAT[k].up+gearSum(S,k);
const maxHp=S=>statOf(S,'hp');
const skillOf=S=>{const c=CLASSES[S.cls].sk,p=pathOf(S);return{...c,...(p?p.sk:{}),m:((p&&p.sk.m)||c.m)*(rankOf(S)>2?1.15:1)}};
const canPath=S=>S.path==null&&S.lv>=RANK[0];
function choosePath(S,i){if(!canPath(S)||!CLASSES[S.cls].path[i])return false;const m=maxHp(S);S.path=i;S.hp+=maxHp(S)-m;return true}
function spend(S,add){const n=SK.reduce((t,k)=>t+(add[k]||0),0);if(n<1||n>S.ap||SK.some(k=>(add[k]||0)<0))return false;const m=maxHp(S);for(const k of SK)S.al[k]+=add[k]||0;S.ap-=n;S.hp+=maxHp(S)-m;return true}
const meets=()=>Math.random()<MEET;
const needXp=lv=>28+lv*7+Math.max(0,lv-7)*22; // หลังเลเวล 7 ช้าลง ให้เมืองที่ 2 ขึ้นไปมีเวลาเก็บเลเวล
function gainXp(S,x){let n=0;S.xp+=x;while(S.xp>=needXp(S.lv)){S.xp-=needXp(S.lv);S.lv++;S.ap+=LVPTS;n++}if(n)S.hp=maxHp(S);return n}
// ---- ผู้สู้: รูปเดียวกันทั้งผู้เล่นและมอนสเตอร์ ----
const weaken=(f,w)=>w?{...f,at:Math.round(f.at*RULE.weak),mg:Math.round(f.mg*RULE.weak)}:f;
const buffed=(S,k)=>Math.round(statOf(S,k)*(S.buff&&S.buff[k==='mg'?'at':k]?BUFF:1));
const fighter=S=>weaken({hp:S.hp,at:buffed(S,'at'),df:buffed(S,'df'),mg:buffed(S,'mg'),sp:buffed(S,'sp'),sk:skillOf(S),fs:S.fs},S.fs.weak);
const monStat=(id,lv)=>{const m=MON[id],v=m.s.map((x,i)=>Math.round(x+m.g[i]*(lv-1)));return{hp:v[0],at:v[1],df:v[2],mg:v[3],sp:v[4],sk:m.sk}};
const foeFighter=b=>weaken({...monStat(b.id,b.lv),fs:b.fs},b.fs.weak);
function monLv(S,zone,id){if(MON[id].boss)return MAP.city?MAP.city.bl:MON[id].lv;const[a,b]=MAP.city?[MAP.city.min,MAP.city.max]:ZONE_LV[zone];return Math.max(a,Math.min(b,S.lv-rnd(2)))}
const newFoe=(id,lv,hpX=1)=>{const h=Math.round(monStat(id,lv).hp*hpX);return{id,lv,hp:h,max:h,last:{atk:[],def:[]},fs:fresh()}};
function startFight(S,id,zone){const b={...newFoe(id,monLv(S,zone,id)),round:1};S.fs=fresh();b.phase=fighter(S).sp>=foeFighter(b).sp?'atk':'def';return b}
// ---- ปะทะ 1 ครั้ง · x = ปุ่มบุก (0 ปกติ 1 เวท 2 คริ 3 สกิล) · y = ปุ่มรับ (0 ปกติ 1 เวท 2 สวนกลับ 3 หนีไม่พ้น) ----
const critOf=(a,d)=>Math.max(.3,Math.min(.8,.4+.6*(a.sp-d.sp)/(a.sp+d.sp)));
const kindOf=(a,x)=>x===1?'m':x===3?a.sk.k:'p';
const force=(a,d,k)=>{const A=k==='m'?a.mg:a.at+Math.max(0,a.sp-10)/2,D=k==='m'?(d.df+d.mg)/2:d.df;return RULE.k*(A*A/(A+D))**RULE.pow};
// ค่าเฉลี่ยที่คาดไว้ (บอทและปุ่มใช้ดู) ก่อนสุ่มคริและความแกว่ง
function blow(a,d,x,y){const k=kindOf(a,x),f=force(a,d,k),s=x===3?a.sk:{},c=critOf(a,d);if(y===2&&x===0)return{k,dmg:0,back:f,heal:0,c};
 const right=y===0&&k==='p'||y===1&&k==='m',g=right?(s.pierce?.8:RULE.ok):y===3?RULE.fleeLow:RULE.bad,mu=x===2?c*RULE.crit:x===0?RULE.basic:(s.m||1)*(s.crit?1+c*.5:1),dmg=f*g*mu*(d.fs&&d.fs.shield?.5:1);
 return{k,right,dmg,back:0,heal:dmg*(s.heal||0),c}}
const fleeBonus=(a,d)=>a.sp>=d.sp*2?3:a.sp>=d.sp*1.5?2:a.sp>d.sp?1:0;
// a, d ต้องมี fs อ้างถึงของจริง เพราะปะทะแล้วสถานะเปลี่ยน
function resolve(a,d,x,y){const r={x,y,dmg:0,back:0,heal:0,crit:0,miss:0};if(x===3&&(!a.sk||a.fs.cd))x=r.x=0;
 a.fs.cd=x===3?RULE.cd:Math.max(0,a.fs.cd-1);
 if(y===3){r.dice=[1+rnd(6),1+rnd(6)];r.plus=[fleeBonus(d,a),fleeBonus(a,d)];r.fled=r.dice[0]+r.plus[0]>r.dice[1]+r.plus[1];if(r.fled)return r}
 const e=blow(a,d,x,y),w=.9+Math.random()*.2,s=x===3?a.sk:{};let m=1;if(x===2){r.crit=+(Math.random()<e.c);r.miss=+!r.crit;m=r.crit/e.c}else if(s.crit){r.crit=+(Math.random()<e.c);m=(r.crit?1.5:1)/(1+e.c*.5)}
 r.kind=e.k;r.right=e.right;if(e.back){r.back=Math.max(1,Math.round(e.back*w));r.counter=1}else if(!r.miss)r.dmg=Math.max(1,Math.round(e.dmg*m*w));
 if(d.fs.shield){r.shielded=r.dmg>0;d.fs.shield=0}if(r.dmg&&s.heal)r.heal=Math.round(r.dmg*s.heal);if(s.shield)a.fs.shield=1;if(s.weak&&!d.fs.weak)d.fs.weak=r.weak=1;return r}
// ---- นิสัยมอนสเตอร์ · จับทางได้ถ้าผู้เล่นกดปุ่มเดิมซ้ำ 2 ครั้ง ----
function foeWeights(b,phase){const m=MON[b.id],low=m.wA2&&(b.healed||b.hp<=b.max/2),w=[...(phase==='atk'?(low?m.wD2:m.wD):(low?m.wA2:m.wA))];if(phase==='def'&&b.fs.cd)w[3]=0;return w}
function foeAct(b,phase,sk){const w=foeWeights(b,phase),l=b.last[phase];if(l.length>1&&l[0]===l[1]){const i=phase==='atk'?[2,1,0,sk&&sk.k==='m'?1:0][l[0]]:[1,0,2,0][l[0]];w[i]+=8}return roulette(w)}
const remember=(b,phase,i)=>b.last[phase]=[i,...b.last[phase]].slice(0,2);
const canAct=(S,phase,i,boss)=>phase==='atk'?i!==3||!S.fs.cd:i!==3||!boss;
// ผู้เล่น S แลก 1 ครั้งกับมอนสเตอร์ b · คืนผล และหักเลือดให้แล้ว
function trade(S,b,phase,i){const me=fighter(S),foe=foeFighter(b),at=phase==='atk',f=foeAct(b,phase,me.sk),r=at?resolve(me,foe,i,f):resolve(foe,me,f,i),m=maxHp(S);
 const dS=at?r.back:r.dmg,dB=at?r.dmg:r.back;S.hp=Math.max(0,S.hp-dS);b.hp=Math.max(0,b.hp-dB);if(r.heal){if(at){r.heal=Math.min(r.heal,m-S.hp);S.hp+=r.heal}else{r.heal=Math.min(r.heal,b.max-b.hp);b.hp+=r.heal}}
 remember(b,phase,i);return{...r,phase,me:at?r.x:r.y,foe:at?r.y:r.x,dS,dB}}
function playAct(S,i){const b=S.bt,p=b.phase,r=trade(S,b,p,i);if(r.fled){S.bt=S.ev=S.buff=null;return r}b.phase=p==='atk'?'def':'atk';b.round++;const h=MON[b.id].heal;if(h&&!b.healed&&b.hp>0&&b.hp<=b.max/2){b.healed=1;b.hp+=r.heal=Math.round(b.max*h)}return r}
// ---- หลังศึก ----
function rollItem(S,b,ks){const r=Math.random(),q=b==='boss'?'l':r<.52?'c':r<.88?'r':'l';const pool=LOOT.filter(i=>ITEMS[i].rar===q&&(!ks||ks.includes(ITEMS[i].kind))&&fits(S,i)&&!S.own.includes(i));return pool.length?pick(pool):null}
const lootX=S=>(pathOf(S)||{}).loot||1;
// หาร MEET: เจอน้อยลงแต่ได้ EXP ต่อตัวมากขึ้น เกมจึงยาวเท่าเดิม
const monXp=b=>Math.round(MON[b.id].xp*(1+.1*(b.lv-1))/MEET);
// ---- วงล้อ 0–6 (ผู้ออกแบบสั่ง): ใช้ทั้งเดินและสุ่มของรางวัล ทุกช่องโอกาสเท่ากัน ----
const spin7=()=>rnd(7);
// หมุนเพื่อเดิน: คืน [ช่อง, บวกเพิ่มจากยาเท้าไว] แล้วใช้ผลยาไป
function spinStep(S){const up=S.run?RUNUP:0;S.run=0;return[spin7(),up]}
// ออก 0 ตอนเดิน: อยู่ที่เดิม พักฟื้นเลือด 20% (ค่าที่เสนอ)
function restZero(S){const h=Math.min(maxHp(S)-S.hp,Math.round(maxHp(S)*.2));S.hp+=h;S.roll=0;S.turn++;return h}
// ของรางวัลตามเลข 0–6: '-' ไม่ได้อะไร · ตัวเลข = เหรียญ · p ยา · c/r/l ของสวมใส่ ธรรมดา/หายาก/ตำนาน · '' มอนทั่วไป เงินอย่างเดียว (ผู้ออกแบบสั่ง) · dark จุดปีศาจและจุดขุด · boss
const PRIZE={'':[5,20,8,12,30,10,15],dark:[16,24,'p','c','r','r','l'],boss:['l','l','l','l','l','l','l']};
// ใส่ของจริงลงวงล้อก่อนหมุน: o.s = 7 ช่อง ('-' · เหรียญ · 'p' · รหัสของ) หยุดช่องไหนได้ชิ้นนั้น · ของที่มีแล้วไม่ขึ้น มีครบทั้งระดับเป็นเหรียญ
const DUPG={c:12,r:25,l:60};
function wheelOf(S,q){const used=[];return PRIZE[q].map(k=>{if(typeof k==='number')return Math.round(k*lootX(S));if(!DUPG[k])return k;const a=LOOT.filter(i=>ITEMS[i].rar===k&&fits(S,i)&&!S.own.includes(i)),b=a.filter(i=>!used.includes(i));if(!a.length)return Math.round(DUPG[k]*lootX(S));const i=pick(b.length?b:a);used.push(i);return i})}
function prize(S,q=''){const n=spin7(),s=wheelOf(S,q),k=s[n],o={n,s};if(k==='p'){S.potion++;o.potion=1}else if(typeof k==='number')S.gold+=o.gold=k;else if(k!=='-')o.item=k;return o}
function winFight(S){const b=S.bt,m=MON[b.id],g=Math.round((m.gold[0]+rnd(m.gold[1]-m.gold[0]+1))*lootX(S)),out={gold:g,xp:monXp(b),lv:0,item:null,boss:!!m.boss};
 S.gold+=g;S.kills++;out.lv=gainXp(S,out.xp);out.box=prize(S,m.boss?'boss':'');out.item=out.box.item||null;S.bt=S.buff=null;S.ev=null;return out}
function loseFight(S){S.bt=S.buff=null;S.ev=null;S.pos=START;S.hp=maxHp(S);S.deaths++}
// จุดลับปลายทางตันในทะเลทราย: ขุดครั้งแรกได้ของตำนานแน่นอน
function dig(S){const first=S.pos===MAP.secret&&S.dug[S.pos]==null;S.dug[S.pos]=S.turn;return prize(S,first?'boss':'dark')}
const canDig=(S,p)=>S.dug[p]==null||S.turn-S.dug[p]>=6;
// เดินครบแต้ม ห้ามย้อนกลับกลางทาง · ถึงบอสหรือทางตันต้องหยุด
// g = เส้นทางไปเมืองถัดไป เดินเข้าไม่ได้จนกว่าจะเคลียร์เมืองนี้ (GATE ตั้งจาก S.won)
let GATE=false;const shut=i=>PINS[i][2]==='g'&&!GATE,ends=p=>NEAR[p].filter(q=>!shut(q)).length===1;
function reach(from,n){const out={};(function go(p,prev,path){if(path.length-1===n||(path.length>1&&(p===BOSS||ends(p)))){if(!out[p]||out[p].length>path.length)out[p]=path;return}
 for(const q of NEAR[p])if(q!==prev&&!shut(q))go(q,p,[...path,q])})(from,-1,[from]);delete out[from];return out}
// วางทางเอง: plan = หมุดที่กดไว้ เริ่มจากจุดที่ยืน · กดหมุดก่อนหน้า = ย้อน ไม่ใช่เดินกลับ
const planEnd=(plan,n)=>{const p=plan[plan.length-1];return plan.length>1&&(plan.length-1>=n||p===BOSS||ends(p))};
const planNext=(plan,n)=>planEnd(plan,n)?[]:NEAR[plan[plan.length-1]].filter(q=>q!==plan[plan.length-2]&&!shut(q));
const worn=(S,i)=>worn1(S).includes(i);
// อาวุธและของคู่มือต้องตรงอาชีพ · ชุดใส่ได้ทุกอาชีพ
const fits=(S,id)=>{const t=ITEMS[id],c=CLASSES[S.cls];return t.kind==='wpn'?t.art===c.wpn:t.kind!=='shd'||c.off.includes(t.art)};
function equip(S,id){if(!fits(S,id))return;const k=ITEMS[id].kind,m=maxHp(S);if(k==='wpn')S.showA=id;else if(k==='shd')S.showD=id;else S.wear[k]=S.wear[k]===id?null:id;S.hp=Math.max(1,Math.min(maxHp(S),S.hp+Math.max(0,maxHp(S)-m)))}
const buyItem=(S,id)=>{const p=RAR[ITEMS[id].rar].price;if(S.gold<p||S.own.includes(id))return false;S.gold-=p;S.own.push(id);return true};
function drinkPotion(S){const m=maxHp(S);if(!S.potion||S.hp>=m)return false;S.potion--;S.hp=Math.min(m,S.hp+Math.round(m*.4));return true}
// ---- บอท (ใช้ใน 4 คน และตัวจำลอง) ----
const gearVal=(S,i)=>{const b=CLASSES[S.cls].build;return SK.reduce((v,k)=>v+itemStat(S,i,k)/STAT[k].up*(.4+(b[k]||0)),0)};
function botPrep(S){if(canPath(S))choosePath(S,rnd(2));while(S.ap>=LVPTS)spend(S,CLASSES[S.cls].build);
 for(const i of S.own){if(!fits(S,i))continue;const k=ITEMS[i].kind,c=k==='wpn'?S.showA:k==='shd'?S.showD:S.wear[k];if(c!==i&&(!c||gearVal(S,i)>gearVal(S,c)))equip(S,i)}
 while(S.hp<maxHp(S)*.55&&drinkPotion(S));}
const worth=(a,d,x,y)=>{const e=blow(a,d,x,y);return e.dmg+e.heal-e.back};
// รู้นิสัยมอนสเตอร์: เลือกปุ่มที่คุ้มสุดเทียบกับโอกาสของมัน
function botVsMon(S,b,phase){const me=fighter(S),foe=foeFighter(b),w=foeWeights(b,phase),l=b.last[phase],at=phase==='atk';let best=0,bv=-1e9;for(let i=0;i<(at?4:3);i++){if(at&&i===3&&S.fs.cd||l[0]===i&&l[1]===i)continue;const v=w.reduce((t,p,j)=>p?t+p*(at?worth(me,foe,i,j):-worth(foe,me,j,i)):t,0);if(v>bv){bv=v;best=i}}return best}
// ไม่รู้ใจอีกฝ่าย: ผสมปุ่มแบบสมดุล (เล่นซ้ำในหัวแล้วสุ่มตามสัดส่วน)
function mixed(a,d,n=300){const X=a.fs.cd||!a.sk?3:4,M=[...Array(X)].map((_,x)=>[0,1,2].map(y=>worth(a,d,x,y))),u=Array(X).fill(0),v=[0,0,0],U=[...u],V=[0,0,0];let i=0,j=0;for(;n--;){U[i]++;V[j]++;for(let q=0;q<3;q++)v[q]+=M[i][q];for(let q=0;q<X;q++)u[q]+=M[q][j];i=u.indexOf(Math.max(...u));j=v.indexOf(Math.min(...v))}return[U,V]}
// เซฟก่อน v0.8 ใช้ระบบต่อสู้คนละแบบ ต้องสร้างตัวใหม่
// เซฟก่อน 0.12: ตัวละครไม่มีสีชุด และอาจถืออาวุธหรือโล่ข้ามสาย → ใช้สีเริ่มต้น และเปลี่ยนเป็นอาวุธที่ตรงสายที่ดีที่สุดที่มี
const migrate=S=>{if(!S||S.v!==3)return null;if(!S.look||S.look.c==null)S.look={c:CLASSES[S.cls].col};
 for(const[k,sl,st]of[['wpn','showA','start'],['shd','showD','start2']])if(!S[sl]||!fits(S,S[sl])){const own=S.own.filter(i=>ITEMS[i].kind===k&&fits(S,i)),d=CLASSES[S.cls][st];if(!own.length){S.own.push(d);own.push(d)}S[sl]=own.sort((a,b)=>gearVal(S,b)-gearVal(S,a))[0];S.hp=Math.min(S.hp,maxHp(S))}
 return S};

// ---- เจ้าของร้าน (ตัวละครจากหนังสือ ส.39–40): เมือง 3D สลับกันทีละร้าน · ออสก้า ปรุงยา · เอส ช่างตีเหล็ก · แผนที่เก่าเป็นร้านรวม ----
const KEEPER={oscar:{n:'ออสก้า',d:'ผู้ช่ำชองศาสตร์แห่งการปรุงยาแห่งเวทมนตร์'},s:{n:'เอส',d:'ช่างตีเหล็ก'}};
const keeperOf=p=>MAP.d3?['oscar','s'][PINS.slice(0,p).filter(q=>q[2]==='h').length%2]:null;
