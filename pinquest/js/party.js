// กติกาโหมด 4 คน ล้วนๆ ไม่มีหน้าจอ (ใช้ร่วมกับ tools/sim-party.js และเตรียมไว้ต่อออนไลน์)
// camp = เนื้อเรื่องทีละเมืองบนแผนที่ 3D: สีทีมเดียวกันช่วยกัน ต่างสีสู้กันได้ ไม่จำกัดรอบ
// แต่ละเมือง (ผู้ออกแบบสั่ง): สุ่มจุดปีศาจ 10 จุด (G.dark) → เคลียร์หมด บุกปราสาทที่เมฆใหญ่คลุมไปสู้บอส (G.bossPin) → ล้มได้ สรุปคะแนนทีม แจกเงิน ไปเมืองถัดไปพร้อมกัน
// ffa = เดี่ยวสู้กันได้ · peace = เดี่ยวสู้กันไม่ได้ · team = 2/2 (คนที่ 1,3 กับ 2,4)
const PARTY={rounds:20,monHp:.6,monXp:1.9,bossLv:7,bossHp:{ffa:480,team:520,peace:560},ptsBoss:150,ptsPvp:40,ptsDown:15,ptsLv:10,steal:.2,duel:2};
// ค่าชั่วคราวของเนื้อเรื่อง 4 คน: mon/xp ตัวคูณเลือดและ EXP มอนสเตอร์ · boss ตัวคูณเลือดบอส
// dark จำนวนจุดปีศาจ · darkHp ตัวคูณเลือดมอนสเตอร์ที่จุดปีศาจ · pts คะแนน [จุดปีศาจ,บอส] แบ่งตามดาเมจ · prize เงินรางวัลตามอันดับรายคน
const CAMP={mon:.75,xp:2.2,boss:2.2,dark:10,darkHp:1.3,pts:[100,300],prize:[100,60,40,20]};
const MON_PTS={crab:10,scare:10,mush:15,wolf:15,lamp:20,mummy:25,yeti:30};
function newParty(mode,list){return{v:2,mode,cur:0,round:1,stage:'roll',fights:{},bossHp:PARTY.bossHp[mode],over:null,players:list.map((p,i)=>({...newGame({...p.look},p.cls),i,name:p.name,bot:!!p.bot,team:p.team??i%2,pts:0}))}}
const isCamp=G=>G.mode==='camp',bossLvOf=G=>isCamp(G)?MAP.city.bl:PARTY.bossLv,bossMax=G=>isCamp(G)?Math.round(monStat(MAP.mon,MAP.city.bl).hp*CAMP.boss):PARTY.bossHp[G.mode];
// จุดเกิด (ผู้ออกแบบสั่ง): ทีมเดียว = จุดเริ่มของเมือง · หลายทีม = สุ่มทีมละจุด ให้ห่างกัน และไกลบอสใกล้เคียงกัน · เป็นเขตปลอดภัย แพ้แล้วกลับมาที่นี่
const stepsFrom=a=>{const d=PINS.map(()=>99),q=[a];d[a]=0;while(q.length){const x=q.shift();for(const y of NEAR[x])if(d[y]===99){d[y]=d[x]+1;q.push(y)}}return d};
function pickHomes(n){const far=Math.max(...PINS.map((p,i)=>p[2]==='m'?DIST[i]:0)),c=PINS.map((_,i)=>i).filter(i=>PINS[i][2]==='m'&&DIST[i]>=far*.45),D={},d=(a,b)=>(D[a]=D[a]||stepsFrom(a))[b];let best=null,bs=-99;
 // สุ่มจุดแรก แล้วเลือกจุดถัดไปจาก 3 จุดที่ห่างทีมอื่นที่สุด ในช่วงระยะถึงบอสต่างกันไม่เกิน 2
 for(let k=0;k<40;k++){const h=[pick(c)],lo=DIST[h[0]],band=c.filter(i=>DIST[i]>=lo&&DIST[i]<=lo+2);let near=99;while(h.length<n){const o=band.filter(i=>!h.includes(i)).map(i=>[Math.min(...h.map(a=>d(a,i))),i]).sort((a,b)=>b[0]-a[0]).slice(0,3);if(!o.length)break;const[m,x]=pick(o);near=Math.min(near,m);h.push(x)}if(h.length<n)continue;const s=Math.min(near,6);if(s>bs){bs=s;best=h}}return best}
// จุดปีศาจ: หมุดธรรมดา ไม่ติดกันถ้าเลี่ยงได้ ไม่ทับจุดเกิด
const plain=(G,i)=>PINS[i][2]==='m'&&!(G.homes&&G.homes[i]!=null);
function seedDark(G){const c=PINS.map((_,i)=>i).filter(i=>plain(G,i));let h=[];for(let g=2;h.length<CAMP.dark&&g>=0;g--){const o=[...c].sort(()=>Math.random()-.5);for(const i of o)if(h.length<CAMP.dark&&!h.includes(i)&&!h.some(a=>g>1&&NEAR[a].some(b=>b===i||NEAR[b].includes(i))||g>0&&NEAR[a].includes(i)))h.push(i)}G.dark=h;G.bossPin=null;G.score=[0,0,0,0];G.announce=0;BOSS=-1}
function openCastle(G){G.bossPin=MAP.boss;G.announce=1}
// ปราสาทยังปิดด้วยเมฆดำ จนกว่าจะเคลียร์จุดปีศาจครบ
const sealed=(G,p)=>isCamp(G)&&p===MAP.boss&&G.bossPin==null&&!G.dark.includes(p);
const goalPin=(G,p)=>isCamp(G)&&(p===G.bossPin||G.dark.includes(p));
// ระยะไปเป้าหมายใกล้สุด (จุดปีศาจที่เหลือ หรือบอส)
function goalDist(G){const t=G.bossPin!=null?[G.bossPin]:G.dark,d=PINS.map(()=>99),q=[...t];t.forEach(i=>d[i]=0);while(q.length){const x=q.shift();for(const y of NEAR[x])if(d[y]===99){d[y]=d[x]+1;q.push(y)}}return d}
// ชนะเมือง (ผู้ออกแบบสั่ง v0.23): ใครล้มบอสได้ก่อนชนะ เล่นเดี่ยว = คนนั้น เล่นทีม = ทั้งทีม · คะแนนใช้จัดอันดับที่เหลือและแบ่งเงิน
const champ=(G,q)=>+(!!G.over&&G.killer!=null&&q.team===G.players[G.killer].team);
// จัดอันดับรายคน (ผู้ออกแบบสั่ง): ทีมมีผลแค่ตีกันไม่ได้ · G.score[i] คะแนนของผู้เล่น i ในเมืองนี้ · เสมอกัน คนล้มบอสมาก่อน
const campRank=G=>[...G.players].sort((a,b)=>champ(G,b)-champ(G,a)||G.score[b.i]-G.score[a.i]||(b.i===G.killer)-(a.i===G.killer));
function endCity(G,S){G.over='boss';G.killer=S.i;G.hunt=null;G.win=S.i;for(const q of G.players)if(champ(G,q))G.wins[q.i]++;campRank(G).forEach((q,n)=>{q.gold+=CAMP.prize[n];q.won=CITIES.indexOf(MAP.city)+1})}
// เซฟก่อน v0.19 เก็บคะแนนเป็นรายทีม: แบ่งเท่ากันในทีม เริ่มนับเมืองที่ชนะใหม่
function soloScore(G){if(G.solo)return;const s=G.score||[0,0,0,0],n=t=>G.players.filter(q=>q.team===t).length;G.score=G.players.map(q=>Math.round((s[q.team]||0)/n(q.team)));G.wins=[0,0,0,0];if(G.over)G.win=campRank(G)[0].i;G.solo=1}
const homeOf=q=>q.home??START;
// เริ่มเมือง: ทุกคนอยู่จุดเริ่มของเมืองนั้น เลือดเต็ม (เรียกหลัง useMap)
function enterCity(G,key){const n=CITIES.indexOf(MAP.city);const first=rnd(G.players.length);Object.assign(G,{map:key,first,cur:first,round:1,stage:'roll',fights:{},over:null,win:null,healed:0,bossHp:bossMax(G)});const T=[...new Set(G.players.map(q=>q.team))];G.homes=null;if(T.length>1){const h=pickHomes(T.length);G.homes={};T.forEach((t,i)=>G.homes[h[i]]=t)}
 for(const q of G.players){const home=G.homes?+Object.keys(G.homes).find(p=>G.homes[p]===q.team):START;Object.assign(q,{map:key,home,pos:home,dug:{},turn:0,roll:0,ev:null,won:n,want:0,wn:0,guard:0,down:0,it:0,hp:maxHp(q)})}G.hunt=null;G.skip=[];seedDark(G)}
function newCamp(list,key){const G=newParty('camp',list);G.wins=[0,0,0,0];G.solo=1;enterCity(G,key);return G}
const hostile=(G,a,b)=>a!==b&&(G.mode==='ffa'||(G.mode==='team'||isCamp(G))&&G.players[a].team!==G.players[b].team);
const score=S=>S.pts+S.lv*PARTY.ptsLv;
const addPts=(S,n)=>S.pts=Math.max(0,S.pts+n);
const myFight=(G,S)=>{const f=G.fights[S.pos];return f&&f.in.includes(S.i)?f:null};
const rivals=(G,f,i)=>f.in.filter(j=>hostile(G,i,j));
const canStop=(G,plan)=>{const p=plan[plan.length-1];return plan.length>1&&(!!G.fights[p]||goalPin(G,p)||huntPin(G,G.players[G.cur],p))};
// ---- ฉกและค่าหัว (นักล่าสมบัติ) · S.want เทิร์นค่าหัวที่เหลือ · S.guard เทิร์นที่ถูกฉกซ้ำไม่ได้ ----
const openPin=(G,p)=>!['h','d','s','g'].includes(PINS[p][2])&&!(G.homes&&G.homes[p]!=null)&&!sealed(G,p);
// มีผู้เล่นต่างทีมที่ติดค่าหัวยืนอยู่: หยุดได้แม้แต้มเหลือ
const huntPin=(G,S,p)=>(openPin(G,p)||PINS[p][2]==='h')&&G.players.some(q=>q.want&&q.pos===p&&hostile(G,S.i,q.i));
const canSteal=S=>!!(pathOf(S)||{}).loot&&!S.want,lootOf=q=>q.own.filter(i=>!starters(q).includes(i));
const stealKinds=(S,q)=>[q.gold>=5?'gold':'',S.lv>=ULT_LV&&lootOf(q).length?'item':''].filter(Boolean);
const marks=(G,S,p=S.pos)=>canSteal(S)&&openPin(G,p)?G.players.filter(q=>q.pos===p&&hostile(G,S.i,q.i)&&!q.guard&&stealKinds(S,q).length):[];
// เป่ายิ้งฉุบ 0 ค้อน 1 กรรไกร 2 กระดาษ · คืน 1 a ชนะ · 0 เสมอ · -1 แพ้
const rps=(a,b)=>a===b?0:(b-a+3)%3===1?1:-1;
// ติดค่าหัว: เข้าร้านไม่ได้ทุกร้าน และไดแลนตินออกจากปราสาทมาตามล่า (เนื้อเรื่อง)
function setWant(G,S,n){S.want=n;S.wn=1;if(isCamp(G)&&!G.hunt)G.hunt={pos:MAP.boss};return{want:n}}
// ขโมยจากร้านค้า (ผู้ออกแบบสั่ง: เฉพาะอาชีพขโมย) ชนะสุ่มได้ของในร้าน 1 อย่าง
const canRob=(G,S)=>!!G&&isCamp(G)&&S.cls==='thf'&&!S.want;
function robShop(G,S,kp,goods,win){S.ev='stole';if(!win)return setWant(G,S,WANT.shop);const k=pick(kp==='s'?['ore',...goods]:['potion',...Object.keys(BREW)]);if(k==='ore')S.ore=(S.ore||0)+1;else if(k==='potion')S.potion++;else if(k in BREW){S.bag=S.bag||{};S.bag[k]=bagN(S,k)+1}else S.own.push(k);return{got:k}}
// ไดแลนติน: เดินท้ายเทิร์นของคนที่ถูกล่า เริ่มเทิร์นถัดจากที่ติดค่าหัว · วงล้อ 2 วงรวมกัน ทางสั้นที่สุด
const hunted=(G,S)=>!!(isCamp(G)&&!G.over&&G.hunt&&S.want&&!S.wn);
function huntStep(G,S){const d=stepsFrom(S.pos),rolls=[spin7(),spin7()],path=[G.hunt.pos];for(let n=rolls[0]+rolls[1];n>0&&path[path.length-1]!==S.pos;n--)path.push(NEAR[path[path.length-1]].reduce((a,b)=>d[b]<d[a]?b:a));G.hunt.pos=path[path.length-1];return{rolls,path,left:d[G.hunt.pos]}}
// จับได้: แพ้แน่นอน ยึดเงินทั้งหมด กลับจุดเกิด รอฟื้น 2 เทิร์น
function huntCatch(G,S){const gold=S.gold,f=G.fights[S.pos];S.gold=0;S.deaths++;Object.assign(S,{want:0,wn:0,buff:null,down:WANT.down,pos:homeOf(S),hp:maxHp(S)});if(f){f.in=f.in.filter(i=>i!==S.i);settle(G,f)}return gold}
const botRob=(G,S)=>canRob(G,S)&&S.gold<15&&Math.random()<.4;
function steal(G,S,q,kind,win){q.guard=WANT.guard;S.ev='stole';if(!win)return setWant(G,S,WANT[kind]);
 if(kind==='gold'){const g=Math.ceil(q.gold*WANT.cut);q.gold-=g;S.gold+=g;return{gold:g}}
 const i=pick(lootOf(q)),k=ITEMS[i].kind,up=takeItem(q,i),still=q.own.includes(i);
 // ของที่ใส่อยู่ก็โดนฉกได้: เปลี่ยนไปใส่ชิ้นที่ดีที่สุดที่เหลือ (ของเริ่มต้นฉกไม่ได้ จึงไม่มีวันมือเปล่า)
 if(!still&&(q.showA===i||q.showD===i||q.wear[k]===i)){const b=q.own.filter(x=>ITEMS[x].kind===k&&fits(q,x)).sort((a,b)=>gearVal(q,b)-gearVal(q,a))[0]||null;if(k==='wpn')q.showA=b;else if(k==='shd')q.showD=b;else q.wear[k]=b;q.hp=Math.min(q.hp,maxHp(q))}
 // ฉกได้ชิ้นไหนได้ชิ้นนั้น ไม่เปลี่ยนเป็นเหรียญ (ผู้ออกแบบสั่ง) ผิดสายก็เก็บไว้ในกระเป๋า มีซ้ำได้
 putItem(S,i,up);return{item:i,up}}
// เพื่อนร่วมทีมที่ยกของให้ได้
const mates=(G,S)=>G&&(isCamp(G)||G.mode==='team')?G.players.filter(q=>q!==S&&!hostile(G,S.i,q.i)):[];
// บอท: ฉกเมื่อคุ้ม ไม่ฉกตอนเลือดน้อย
function botSteal(G,S){if(S.hp<maxHp(S)*.4)return null;const o=marks(G,S).flatMap(q=>stealKinds(S,q).map(k=>({q,k,v:k==='item'?40:q.gold*WANT.cut}))).sort((a,b)=>b.v-a.v)[0];return o&&o.v>=Math.max(6,S.gold*.3)&&Math.random()<.7?o:null}
// เพื่อนที่ฟื้นเลือดให้ได้ (อยู่ในศึกเดียวกัน) เมื่อใช้ท่าที่มีผลฟื้น
const healPals=(G,S,x)=>{const s=skAt(fighter(S),x),f=myFight(G,S);return s&&(s.heal||s.mend)&&f?f.in.filter(i=>i!==S.i&&!hostile(G,S.i,i)).map(i=>G.players[i]):[]};
const botHeal=(G,S,x)=>{const r=q=>q.hp/maxHp(q),q=healPals(G,S,x).sort((a,b)=>r(a)-r(b))[0];return q&&r(q)<.6&&r(q)<r(S)?q:S};
// มาถึงหมุด: จุดมอนสเตอร์/บอสเริ่มสู้ หรือเข้าร่วมศึกที่มีอยู่ · ศัตรูที่ยืนอยู่ก่อนถูกดึงเข้าศึกด้วย
function arrive(G){const S=G.players[G.cur],cp=isCamp(G),dk=cp&&G.dark.includes(S.pos),t=cp&&S.pos===G.bossPin?'b':cp&&PINS[S.pos][2]==='b'?'m':PINS[S.pos][2];const near=G.players.some(q=>q.pos===S.pos&&hostile(G,S.i,q.i)&&(q.want||S.want));if(t==='h'&&!near)return S.want?'banned':'shop';if(t==='d')return canDig(S,S.pos)?'dig':'dug';if(sealed(G,S.pos))return'sealed';if(t==='s'||G.homes&&G.homes[S.pos]!=null)return'safe';
 let f=G.fights[S.pos];if(!f&&!dk&&t!=='b'&&near)f=G.fights[S.pos]={pin:S.pos,dark:0,mon:null,dmg:{},in:[]};if(!f&&t==='m'&&!dk&&!G.players.some(q=>q!==S&&q.pos===S.pos&&hostile(G,S.i,q.i))&&!meets())return'clear';if(!f){const z=PINS[S.pos][3],id=t==='b'?MAP.mon:pick(ZONE_MON[z]),mon=newFoe(id,t==='b'?bossLvOf(G):dk?Math.min(MAP.city.max,monLv(S,z,id)+1):monLv(S,z,id),dk?CAMP.darkHp:cp?CAMP.mon:PARTY.monHp);if(t==='b'){mon.max=bossMax(G);mon.hp=G.bossHp;mon.healed=G.healed}f=G.fights[S.pos]={pin:S.pos,dark:+dk,mon,dmg:{},in:[]}}
 const join=q=>{if(!f.in.includes(q.i)){f.in.push(q.i);q.fs=fresh()}};join(S);for(const q of G.players)if(q.pos===S.pos&&hostile(G,S.i,q.i))join(q);return'fight'}
const quit=(G,f,S)=>{S.buff=null;f.in=f.in.filter(i=>i!==S.i);settle(G,f)};
// แลก 1 ครั้งกับมอนสเตอร์ · phase atk = ผู้เล่นบุก · หนีสำเร็จ = ออกจากศึก อยู่จุดเดิม
function strikeMon(G,f,S,phase,i,to){const b=f.mon,h=b.hp,r=trade(S,b,phase,i,to);if(r.poi)b.fs.by=S.i;if(b.hp<h){const w=phase==='def'&&r.tick&&b.fs.by!=null?b.fs.by:S.i;f.dmg[w]=(f.dmg[w]||0)+h-b.hp}const hl=MON[b.id].heal;if(hl&&isCamp(G)&&!b.healed&&b.hp>0&&b.hp<=b.max/2){b.healed=G.healed=1;b.hp+=r.wake=Math.round(b.max*hl)}if(MON[b.id].boss)G.bossHp=b.hp;if(r.fled)quit(G,f,S);return r}
// ผู้เล่น A บุก D · ดวลแรงกว่าปกติจะได้ไม่ยืด
function strikePlayer(G,A,x,D,y,to=A){const f=myFight(G,D),r=resolve(fighter(A),fighter(D),x,y),k=PARTY.duel;r.dmg=Math.round(r.dmg*k);r.back=Math.round(r.back*k);r.heal*=k;r.coin=0;D.hp=Math.max(0,D.hp-r.dmg);A.hp=Math.max(0,A.hp-r.back);if(A.hp){r.cost=bleed(A,r.cost);r.tick=bleed(A,(r.tick||0)*k);if(r.heal||r.mend){healOf(r,to);if(to!==A)r.toN=to.name}}if(r.fled&&f)quit(G,f,D);return r}
const goesFirst=(S,o)=>fighter(S).sp>=o.sp;
const settle=(G,f)=>{if(!f.mon&&!f.in.some(i=>rivals(G,f,i).length)||!f.in.length){for(const i of f.in)G.players[i].buff=null;delete G.fights[f.pin]}};
// ศึกกับมอนสเตอร์ต้องกดหนีให้พ้นก่อน แต่ศึกระหว่างผู้เล่นเดินหนีได้ในตาของตัวเอง
function leaveDuel(G,S){const f=myFight(G,S);if(f&&!f.mon)quit(G,f,S)}
const roundsLeft=G=>isCamp(G)?99:PARTY.rounds-G.round;
const botDuels=(G,S)=>{const t=rivals(G,myFight(G,S),S.i).map(i=>G.players[i]).sort((a,b)=>a.hp-b.hp)[0];return S.hp>=t.hp*.95&&roundsLeft(G)>1||t.hp<S.hp&&t.hp<maxHp(t)*.3};
// มอนสเตอร์ตาย: คะแนนและเหรียญแบ่งตามดาเมจ ประสบการณ์ได้เต็มทุกคนที่ช่วยตี ของตกเป็นของคนปิดฉาก
function monDown(G,f,S){const id=f.mon.id,m=MON[id],tot=Object.values(f.dmg).reduce((a,b)=>a+b,0)||1,gold=m.gold[0]+rnd(m.gold[1]-m.gold[0]+1),cp=isCamp(G),dk=f.dark&&cp,pts=cp?m.boss?CAMP.pts[1]:dk?CAMP.pts[0]:0:m.boss?PARTY.ptsBoss:MON_PTS[id],out=[];
 for(const k in f.dmg){const q=G.players[k],s=f.dmg[k]/tot,e={i:+k,pts:Math.round(pts*s),gold:Math.round(gold*s*lootX(q)),xp:Math.round(monXp(f.mon)*(isCamp(G)?CAMP.xp:PARTY.monXp))};addPts(q,e.pts);if(cp)G.score[q.i]+=e.pts;q.gold+=e.gold;e.lv=gainXp(q,e.xp);out.push(e)}
 S.kills++;const box=prize(S,m.boss?'boss':dk?'dark':''),item=box.item||null;if(item)S.own.push(item);for(const i of f.in){G.players[i].buff=null;G.players[i].fs=fresh()}f.mon=null;settle(G,f);if(dk){G.dark=G.dark.filter(p=>p!==f.pin);if(!G.dark.length)openCastle(G)}if(m.boss){if(cp)endCity(G,S);else G.over='boss'}return{id,box,dark:dk,out,item}}
// ชนะผู้เล่นได้ประสบการณ์ (ผู้ออกแบบสั่ง) เท่าล้มมอนสเตอร์เลเวลเดียวกับคนแพ้ · PVPXP ค่าชั่วคราว
const PVPXP=16,pvpXp=(G,D)=>Math.round(PVPXP*(1+.1*(D.lv-1))/MEET*(isCamp(G)?CAMP.xp:PARTY.monXp));
function playerDown(G,D,by){const f=G.fights[D.pos];let gold=0,bounty=0,xp=0,up=0;D.deaths++;D.buff=null;if(D.want){if(by)by.gold+=bounty=WANT.pay;D.want=0}if(!isCamp(G))addPts(D,-PARTY.ptsDown);if(by){gold=Math.floor(D.gold*PARTY.steal);D.gold-=gold;by.gold+=gold;by.kills++;addPts(by,PARTY.ptsPvp);up=gainXp(by,xp=pvpXp(G,D))}
 D.pos=homeOf(D);D.hp=maxHp(D);if(f){f.in=f.in.filter(i=>i!==D.i);settle(G,f)}return{gold,bounty,xp,up}}
// เนื้อเรื่อง 4 คน: สุ่มคนเริ่มใหม่ทุกเมือง (G.first) เพราะคนเดินก่อนได้คะแนนมากกว่า
function nextTurn(G){G.stage='roll';const q0=G.players[G.cur];q0.it=0;if(q0.want){if(q0.wn)q0.wn=0;else q0.want--}if(q0.guard)q0.guard--;if(G.hunt&&!G.players.some(q=>q.want))G.hunt=null;if(G.over)return;if(isCamp(G)){G.skip=[];for(;;){G.cur=(G.cur+1)%G.players.length;if(G.cur===(G.first||0))G.round++;const q=G.players[G.cur];if(!q.down)return;q.down--;G.skip.push(q.i)}}G.cur++;if(G.cur>=G.players.length){G.cur=0;G.round++;if(!isCamp(G)&&G.round>PARTY.rounds){G.round=PARTY.rounds;G.over='time'}}}
const ranking=G=>[...G.players].sort((a,b)=>score(b)-score(a));
const teamScore=(G,t)=>G.players.filter(p=>p.team===t).reduce((s,p)=>s+score(p),0);
// ---- บอท ----
function botPlan(G,S,n){const paths=Object.values(reach(S.pos,n));(function go(p,path){if(path.length>1&&(G.fights[p]||goalPin(G,p)||huntPin(G,S,p)))paths.push(path);if(path.length-1<n)for(const q of NEAR[p])if(q!==path[path.length-2])go(q,[...path,q])})(S.pos,[S.pos]);
 const left=roundsLeft(G),strong=S.lv>=(isCamp(G)?MAP.city.bl-2:6)||G.bossHp<bossMax(G)*.4,low=S.hp<maxHp(S)*.5,GD=isCamp(G)?goalDist(G):DIST,HD=S.want&&G.hunt?stepsFrom(G.hunt.pos):null,val=p=>{const e=p[p.length-1],cp=isCamp(G),t=cp&&e===G.bossPin?'b':cp&&PINS[e][2]==='b'?'m':PINS[e][2],f=G.fights[e],hunt=cp&&G.bossPin==null;let v=-GD[e]*(hunt?.9:1)*(strong||hunt||left<9?1:.45)+Math.random()*2.5;
  if(cp&&G.dark.includes(e))v+=low?-6:7;if(t==='b')v+=strong||left<3?8:-30;if(t==='d')v+=canDig(S,e)?(e===MAP.secret?5:3.5):-3;if(HD)v+=Math.min(HD[e],18)*.9;if(t==='h')v+=S.want?-3:low?6:S.gold>=20?2.5:0;if(f)v+=low?-5:f.in.some(i=>hostile(G,S.i,i))?(G.mode==='ffa'?.5:2):3;else if(t==='m'&&low)v-=2;if(huntPin(G,S,e))v+=low?-3:7;else if(!low&&marks(G,S,e).length)v+=3;return v};
 return paths.map(p=>[val(p),p]).sort((a,b)=>b[0]-a[0])[0][1]}
const GEARS=['wpn','shd'];
function botShop(S){const got=[],kp=keeperOf(S.pos);if(kp!=='s'&&S.hp<maxHp(S)*.6&&S.gold>=15){S.gold-=15;S.hp=maxHp(S);got.push('พักฟื้นเลือดเต็ม')}if(kp!=='oscar')for(let k=0;k<3;k++){const i=rollItem(S,'',kp&&GEARS);if(i&&buyItem(S,i))got.push('ซื้อ '+ITEMS[i].n)}if(kp!=='s'&&S.gold>=30&&S.potion<2){S.gold-=12;S.potion++;got.push('ซื้อยา')}botPrep(S);if(kp!=='oscar')for(const i of spare(S))if(sellItem(S,i))got.push('ขาย '+ITEMS[i].n);
 if(kp==='oscar')for(const k of['run',S.cls==='thf'?'sp':'at'])if(S.gold>=BREW[k].price+25&&!brewOn(S,k)&&!bagN(S,k)&&buyBrew(S,k)){useBrew(S,k);got.push('ซื้อ'+BREW[k].n)};
 if(kp==='s'){for(const i of[S.showA,S.showD])while(canForge(S,i)){const c=plusOf(S,i)+1;while((S.ore||0)<c&&buyOre(S));if(!forge(S,i))break;got.push(`ตี${ITEMS[i].n} +${c}`)}}return got}
const botHand=(S,b,phase,o)=>{const at=phase==='atk';if(b&&Math.random()<.75)return botVsMon(S,b,phase);const me=fighter(S),foe=b?foeFighter(b):fighter(o),m=at?mixed(me,foe):mixed(foe,me);return roulette(m[at?0:1])};
