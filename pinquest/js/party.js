// กติกาโหมด 4 คน ล้วนๆ ไม่มีหน้าจอ (ใช้ร่วมกับ tools/sim-party.js และเตรียมไว้ต่อออนไลน์)
// camp = เนื้อเรื่องทีละเมืองบนแผนที่ 3D: สีทีมเดียวกันช่วยกัน ต่างสีสู้กันได้ ไม่จำกัดรอบ
// แต่ละเมือง (ผู้ออกแบบสั่ง): สุ่มจุดปีศาจ 10 จุด (G.dark) → เคลียร์หมด บุกปราสาทที่เมฆใหญ่คลุมไปสู้บอส (G.bossPin) → ใครล้มได้ครองเมือง (G.own)
// เดินข้ามเมืองได้อิสระ (v0.25): เมืองเปิดตามเลเวลของแต่ละคน · G.* = สภาพของเมือง G.map (เมืองของคนที่ถึงตา) เมืองอื่นพักไว้ใน G.towns[ชื่อ]
// ffa = เดี่ยวสู้กันได้ · peace = เดี่ยวสู้กันไม่ได้ · team = 2/2 (คนที่ 1,3 กับ 2,4)
const PARTY={rounds:20,monHp:.6,monXp:1.9,bossLv:7,bossHp:{ffa:480,team:520,peace:560},ptsBoss:150,ptsPvp:40,ptsDown:15,ptsLv:10,duel:2};
// ค่าชั่วคราวของเนื้อเรื่อง 4 คน: mon/xp ตัวคูณเลือดและ EXP มอนสเตอร์ · boss ตัวคูณเลือดบอส
// dark จำนวนจุดปีศาจ · darkHp ตัวคูณเลือดมอนสเตอร์ที่จุดปีศาจ · pts คะแนน [จุดปีศาจ,บอส] แบ่งตามดาเมจ · prize เงินรางวัลตามอันดับรายคน
const CAMP={mon:.75,xp:2.9,boss:2.2,dark:10,darkHp:1.3,pts:[100,300],prize:[100,60,40,20]};
const MON_PTS={crab:10,scare:10,mush:15,wolf:15,lamp:20,mummy:25,yeti:30};
function newParty(mode,list){return{v:2,mode,cur:0,round:1,stage:'roll',fights:{},bossHp:PARTY.bossHp[mode],over:null,players:list.map((p,i)=>({...newGame({...p.look},p.cls),i,name:p.name,bot:!!p.bot,team:p.team??i%2,pts:0}))}}
const isCamp=G=>G.mode==='camp',bossLvOf=G=>isCamp(G)?MAP.city.bl:PARTY.bossLv,bossMax=G=>isCamp(G)?Math.round(monStat(MAP.mon,MAP.city.bl).hp*((asOf(MAP.mon,MAP.city.bl)||{}).hpX||CAMP.boss)):PARTY.bossHp[G.mode];
// จุดเกิด (ผู้ออกแบบสั่ง): ทีมเดียว = จุดเริ่มของเมือง · หลายทีม = สุ่มทีมละจุด ให้ห่างกัน และไกลบอสใกล้เคียงกัน · เป็นเขตปลอดภัย แพ้แล้วกลับมาที่นี่
const stepsFrom=a=>{const d=PINS.map(()=>99),q=[a];d[a]=0;while(q.length){const x=q.shift();for(const y of NEAR[x])if(d[y]===99){d[y]=d[x]+1;q.push(y)}}return d};
function pickHomes(n){const far=Math.max(...PINS.map((p,i)=>p[2]==='m'?DIST[i]:0)),c=PINS.map((_,i)=>i).filter(i=>PINS[i][2]==='m'&&DIST[i]>=far*.45),D={},d=(a,b)=>(D[a]=D[a]||stepsFrom(a))[b];let best=null,bs=-99;
 // สุ่มจุดแรก แล้วเลือกจุดถัดไปจาก 3 จุดที่ห่างทีมอื่นที่สุด ในช่วงระยะถึงบอสต่างกันไม่เกิน 2
 for(let k=0;k<40;k++){const h=[pick(c)],lo=DIST[h[0]],band=c.filter(i=>DIST[i]>=lo&&DIST[i]<=lo+2);let near=99;while(h.length<n){const o=band.filter(i=>!h.includes(i)).map(i=>[Math.min(...h.map(a=>d(a,i))),i]).sort((a,b)=>b[0]-a[0]).slice(0,3);if(!o.length)break;const[m,x]=pick(o);near=Math.min(near,m);h.push(x)}if(h.length<n)continue;const s=Math.min(near,6);if(s>bs){bs=s;best=h}}return best}
// จุดปีศาจ: หมุดธรรมดา ไม่ติดกันถ้าเลี่ยงได้ ไม่ทับจุดเกิด
const plain=(G,i)=>PINS[i][2]==='m'&&!(G.homes&&G.homes[i]!=null);
function seedDark(G){if(G.tale){G.dark=[];G.bossPin=null;G.score=[0,0,0,0];G.announce=0;BOSS=-1;if(G.map===taleMap){if(!G.wks)seedClue(G)}else if(MAP.mon!=='mare')G.bossPin=MAP.boss;return}const c=PINS.map((_,i)=>i).filter(i=>plain(G,i));let h=[];for(let g=2;h.length<CAMP.dark&&g>=0;g--){const o=[...c].sort(()=>Math.random()-.5);for(const i of o)if(h.length<CAMP.dark&&!h.includes(i)&&!h.some(a=>g>1&&NEAR[a].some(b=>b===i||NEAR[b].includes(i))||g>0&&NEAR[a].includes(i)))h.push(i)}G.dark=h;G.bossPin=null;G.score=[0,0,0,0];G.announce=0;BOSS=-1}
// ---- เนื้อเรื่องใหม่ (ผู้ออกแบบสั่ง v0.27) G.tale: ตามหาเบาะแสทีละจุด สุ่มทั่วสองอาณาจักร ครบ CLUES → พระราชวังนาคาคูคูเปิด ----
// ชิ้นที่ 1–5 โผล่ฝั่งทูได 6–10 ฝั่งนาคาคูคู ให้ตรงกับเรื่องใน clue.js · G.clue นับรวมทุกคน · G.clues[i] คนที่ i หาได้กี่ชิ้น · G.fresh = มีจุดใหม่ที่ยังไม่ได้พากล้องไปดู · รางวัล x CLUEX เฉพาะคนปิดฉาก
const CLUES=10,CLUEX=3,taleMap='bor3';
function seedClue(G){const last=G.lastClue,c=PINS.map((_,i)=>i).filter(i=>plain(G,i)&&i!==last&&(PINS[i][3]===13)===(G.clue<CLUES/2)&&!(G.fights||{})[i]&&!G.players.some(q=>q.map===G.map&&q.pos===i)),far=last==null?c:c.filter(i=>stepsFrom(last)[i]>3),p=pick(far.length?far:c);G.dark=[p];G.lastClue=p;G.fresh=1}
const regionOf=p=>PINS[p][3]===13?'ทูได':'นาคาคูคู',bossAt=G=>G.tale?(townOf(G,taleMap)||{}).bossPin:G.bossPin,taleEnd=G=>!!(G.tale&&(townOf(G,taleMap)||{}).own);
function openCastle(G){if(G.own)return;G.bossPin=MAP.boss;G.announce=1}
// ปราสาทยังปิดด้วยเมฆดำ จนกว่าจะเคลียร์จุดปีศาจครบ
const sealed=(G,p)=>isCamp(G)&&!G.own&&p===MAP.boss&&G.bossPin==null&&!G.dark.includes(p);
const goalPin=(G,p)=>isCamp(G)&&(p===G.bossPin||G.dark.includes(p));
// ระยะไปเป้าหมายใกล้สุด (จุดปีศาจที่เหลือ หรือบอส)
function goalDist(G){const t=G.bossPin!=null?[G.bossPin]:G.dark,d=PINS.map(()=>99),q=[...t];t.forEach(i=>d[i]=0);while(q.length){const x=q.shift();for(const y of NEAR[x])if(d[y]===99){d[y]=d[x]+1;q.push(y)}}return d}
// ---- เมือง: แต่ละเมืองมีศึก จุดปีศาจ บอส คะแนน จุดเกิด และเจ้าของของตัวเอง ----
const TF=['fights','dark','bossPin','bossHp','healed','score','homes','hunt','announce','own'],OLDT=['lt3','van3','lut3'],TALE=['bor3','lt3','van3','lut3','tar3','vadu3'];
// ถนนระหว่างเมืองของ Story (ผู้ออกแบบสั่ง v0.33: ไปได้ทุกเมืองตั้งแต่แรก) ตามถนนบนแผนที่เอิร์ทแลน · s ทางออกด้านหมุดเริ่ม g ทางออกอีกด้าน
const LINK={bor3:{g:['lt3']},lt3:{s:['bor3'],g:['van3','lut3','tar3']},van3:{s:['lt3'],g:['lut3']},lut3:{s:['lt3','van3'],g:['vadu3','tar3']},vadu3:{s:['lut3'],g:[]},tar3:{s:['lut3'],g:['lt3']}};
const roadsOf=k=>[...new Set([...(LINK[k].s||[]),...LINK[k].g])],isTale=()=>TOWNS===TALE;
// เมืองแรกที่ต้องไปต่อ เพื่อไปให้ถึงเมือง b
const wayTo=(a,b)=>{const seen={[a]:0},q=[a];while(q.length){const x=q.shift();for(const y of roadsOf(x))if(seen[y]===undefined){seen[y]=seen[x]||y;if(y===b)return seen[y];q.push(y)}}return null};
// เมืองที่เปิดในเกมนี้: เนื้อเรื่องใหม่ (G.tale) = ทุกเมืองที่สร้างแล้ว · แบบเดิม = 3 เมือง
let TOWNS=OLDT;const townSet=G=>{TOWNS=G.tale?TALE:OLDT;HALF=G.hf?1:0};
const cityN=k=>cityOf(k).n,here=(G,q)=>q.map===G.map,townOf=(G,k)=>k===G.map?G:G.towns[k];
const nextTown=k=>TOWNS[TOWNS.indexOf(k)+1],prevTown=k=>TOWNS[TOWNS.indexOf(k)-1];
// เมืองเปิดตามเลเวลของผู้เล่นคนนั้น
const canEnter=(S,k)=>!!k&&(isTale()||S.lv>=cityOf(k).open);
// มอนสเตอร์เมืองนั้นเก่งเกินตัวไหม (เตือนก่อนไป)
const tooHard=(S,k)=>cityOf(k).min>S.lv+1;
const setGate=G=>{GATE=isTale()?LINK[G.map].g.length>0:canEnter(G.players[G.cur],nextTown(G.map));XPIN=new Set(isTale()?PINS.map((_,i)=>i).filter(i=>pinClosed(G,i)):[])};
// สลับกติกาไปเมือง k · ยังไม่เคยมีใครไปก็สร้างใหม่
function swapTown(G,k){townSet(G);city3Map(k);if(G.map!==k){if(G.map){const t=G.towns[G.map]={};for(const f of TF)t[f]=G[f]}G.map=k;useMap(k,1);BOSS=-1;const t=G.towns[k];if(t)for(const f of TF)G[f]=t[f];else{Object.assign(G,{fights:{},hunt:null,own:null,healed:0,bossHp:bossMax(G),homes:null});const T=[...new Set(G.players.map(q=>q.team))];if(T.length>1){const h=pickHomes(T.length);G.homes={};T.forEach((t,i)=>G.homes[h[i]]=t)}seedDark(G);G.towns[k]={}}}else{useMap(k,1);BOSS=-1}setGate(G)}
const homeIn=(G,q)=>G.homes?+Object.keys(G.homes).find(p=>G.homes[p]===q.team):START;
// ข้ามเมือง: ไปข้างหน้าโผล่ที่ทางเข้า ย้อนกลับโผล่ที่ทางออกของเมืองนั้น
// Story: ทางออกหนึ่งอาจไปได้หลายเมือง (exitsTo) · exitTo = เมืองแรก
const exitsTo=(G,p)=>{const t=PINS[p][2];if(!isCamp(G)||t!=='g'&&t!=='s')return[];if(isTale())return LINK[G.map][t]||[];const k=t==='g'?nextTown(G.map):prevTown(G.map);return k?[k]:[]},exitTo=(G,p)=>exitsTo(G,p)[0]||null;
function travelTo(G,S,k){if(!canEnter(S,k)||myFight(G,S)||closedTo(G,k))return false;const m=G.map,fwd=isTale()?(LINK[k].s||[]).includes(m):TOWNS.indexOf(k)>TOWNS.indexOf(m);return moveTown(G,S,k,fwd?0:1)}
// ย้ายผู้เล่นไปเมือง k · side 0 โผล่ที่หมุดเริ่ม 1 โผล่ที่ทางออก
function moveTown(G,S,k,side){S.dugs={...S.dugs,[G.map]:S.dug};S.map=k;if(G.hunt&&!G.players.some(q=>q.want&&!q.wb&&here(G,q)))G.hunt=null;swapTown(G,k);S.dug=S.dugs[k]||{};S.pos=side?MAP.gate:START;S.home=homeIn(G,S);S.roll=0;S.buff=S.buff||null;if(S.want&&!S.wb){S.wn=1;if(!G.hunt)G.hunt={pos:MAP.boss}}qHit(S,{town:k});return true}
// ครองเมือง (ผู้ออกแบบสั่ง v0.25): คนปิดฉากบอสได้เมือง เล่นเป็นทีมครองทั้งทีม · G.own={t ทีม, i คนปิดฉาก}
const ownsTown=(G,q,k=G.map)=>{const t=townOf(G,k);return!!(t&&t.own&&t.own.t===q.team)},townsOf=(G,q)=>TOWNS.filter(k=>ownsTown(G,q,k));
// คะแนนรวมทุกเมืองของผู้เล่น i · G.score[i] คือคะแนนในเมืองนี้
const allScore=(G,i)=>TOWNS.reduce((t,k)=>t+(((townOf(G,k)||{}).score||[])[i]||0),0);
// อันดับในเมือง: ทีมที่ได้เมืองมาก่อน แล้วเรียงคะแนน · คนที่ไม่ได้ช่วยเลยไม่ได้เงินรางวัล
const champ=(G,q)=>+(!!G.own&&q.team===G.own.t);
const campRank=G=>[...G.players].sort((a,b)=>champ(G,b)-champ(G,a)||G.score[b.i]-G.score[a.i]||(b.i===(G.own||{}).i)-(a.i===(G.own||{}).i));
// อันดับทั้งเกม: ครองเมืองมากสุดชนะ เท่ากันดูคะแนนรวม (เล่นเป็นทีมรวมทั้งทีม)
const teamAll=(G,t)=>G.players.filter(q=>q.team===t).reduce((s,q)=>s+allScore(G,q.i),0);
const worldRank=G=>[...G.players].sort((a,b)=>townsOf(G,b).length-townsOf(G,a).length||teamAll(G,b.team)-teamAll(G,a.team)||a.team-b.team||allScore(G,b.i)-allScore(G,a.i));
function endCity(G,S){G.own={t:S.team,i:S.i};G.bossPin=null;G.announce=0;const pay=[];campRank(G).filter(q=>G.score[q.i]>0||q===S).forEach((q,n)=>{q.gold+=CAMP.prize[n];pay.push([q.i,G.score[q.i],CAMP.prize[n]])});if(G.tale){if(G.map===taleMap)G.fin=G.round;(G.news=G.news||[]).push({k:G.map,i:S.i,r:G.round,pay,fin:0});return}const fin=!G.fin&&TOWNS.every(k=>(townOf(G,k)||{}).own);if(fin)G.fin=G.round;(G.news=G.news||[]).push({k:G.map,i:S.i,r:G.round,pay,fin:+fin})}
// ของจากประชาชน (ผู้ออกแบบสั่ง): เจ้าของหยุดที่ทางธรรมดาในเมืองตัวเอง มีโอกาส GIFT เจอประชาชน
const GIFT=.5;
const homeOf=q=>q.home??START;
// opt: {wks:สัปดาห์} โหมดปาร์ตี้ · {one:1} Story เล่นคนเดียว · hf 1 วันมีเช้ากับกลางคืน (week.js)
function newCamp(list,key,tale,opt){const G=newParty('camp',list),first=rnd(G.players.length);Object.assign(G,{v2:1,...(opt?{hf:1,fixes:[],brk:{},...opt}:{}),...(tale?{tale:1,clue:0,clues:[0,0,0,0]}:{}),towns:{},news:[],fin:0,skip:[],first,cur:first,map:null});swapTown(G,key);for(const q of G.players){const home=homeIn(G,q);Object.assign(q,{map:key,home,pos:home,dug:{},dugs:{},turn:0,roll:0,ev:null,want:0,wn:0,guard:0,down:0,it:0,hp:maxHp(q),wk:wk0()});if(tale)q.q={n:0,c:0,...(opt?{m:G.wks?'p':'o'}:{})}}if(G.hf)brkStart(G);return G}
// เซฟก่อน v0.25: ทุกคนอยู่เมืองเดียวกัน · เมืองที่ผ่านแล้วยกให้ทีมที่เคยชนะ
function oldCamp(G){if(G.v2)return;const k=G.map,over=G.over,now={};if(!G.dark)G.dark=[];if(!G.solo)G.score=[0,0,0,0];G.wins=G.wins||[0,0,0,0];for(const f of TF)now[f]=G[f];now.own=null;const won=[];for(const q of G.players)if(!won.some(w=>w.t===q.team))for(let n=G.wins[q.i]-(over&&G.killer!=null&&q.team===G.players[G.killer].team?1:0);n-->0;)won.push({t:q.team,i:q.i});
 Object.assign(G,{v2:1,towns:{[k]:now},news:[],fin:0,over:null,map:null});TOWNS.slice(0,TOWNS.indexOf(k)).forEach((t,i)=>{swapTown(G,t);G.own=won[i]||{t:G.players[0].team,i:0};G.dark=[]});G.stage=over?'roll':G.stage;swapTown(G,k);if(over){G.own={t:G.players[G.killer||0].team,i:G.killer||0};G.bossPin=null;G.dark=[]}for(const q of G.players){q.map=k;q.dugs={};if(q.home==null)q.home=homeIn(G,q)}}
const hostile=(G,a,b)=>a!==b&&(G.mode==='ffa'||(G.mode==='team'||isCamp(G))&&G.players[a].team!==G.players[b].team);
const score=S=>S.pts+S.lv*PARTY.ptsLv;
const addPts=(S,n)=>S.pts=Math.max(0,S.pts+n);
const myFight=(G,S)=>{const f=G.fights[S.pos];return f&&f.in.includes(S.i)?f:null};
const rivals=(G,f,i)=>f.in.filter(j=>hostile(G,i,j));
const canStop=(G,plan)=>{const p=plan[plan.length-1];return plan.length>1&&(!!G.fights[p]||goalPin(G,p)||huntPin(G,G.players[G.cur],p))};
// ---- ค่าหัว · S.want เทิร์นค่าหัวที่เหลือ · S.guard เทิร์นที่ถูกขโมยซ้ำไม่ได้ · การขโมยผู้เล่นอยู่ใน use.js ----
const openPin=(G,p)=>!(G.own&&p===MAP.boss)&&!['h','d','s','g'].includes(PINS[p][2])&&!(G.homes&&G.homes[p]!=null)&&!sealed(G,p);
// มีผู้เล่นต่างทีมที่ติดค่าหัวยืนอยู่: หยุดได้แม้แต้มเหลือ
const huntPin=(G,S,p)=>(openPin(G,p)||PINS[p][2]==='h')&&G.players.some(q=>here(G,q)&&q.want&&q.pos===p&&hostile(G,S.i,q.i));
// เป่ายิ้งฉุบ 0 ค้อน 1 กรรไกร 2 กระดาษ · คืน 1 a ชนะ · 0 เสมอ · -1 แพ้
const rps=(a,b)=>a===b?0:(b-a+3)%3===1?1:-1;
// ติดค่าหัว: เข้าร้านไม่ได้ทุกร้าน และเกวี่ออกจากปราสาทมาตามล่า (เนื้อเรื่อง)
function setWant(G,S,n){S.want=n;S.wn=1;S.wb=0;if(isCamp(G)&&!G.hunt)G.hunt={pos:MAP.boss};return{want:n}}
// ขโมยจากร้านค้า (ผู้ออกแบบสั่ง: เฉพาะอาชีพขโมย) ชนะสุ่มได้ของในร้าน 1 อย่าง
const canRob=(G,S)=>!!G&&isCamp(G)&&S.cls==='thf'&&!S.want;
function robShop(G,S,kp,goods,win){S.ev='stole';if(!win&&G.one){const g=giveGold(S);S.gold-=g;return{fine:g}}if(!win)return setWant(G,S,WANT.shop);const k=pick(kp==='fish'?['potion']:kp==='mine'?['ore']:kp==='sun'?['potion','run']:kp==='herb'?['potion','sp','df']:kp==='fur'?['potion','df']:kp==='bazaar'?['potion','at','run']:kp==='s'?['ore',...goods]:kp==='arms'?goods.length?goods:['ore']:kp==='food'?['potion']:['potion',...Object.keys(BREW),...Object.keys(CURSE)]);qHit(S,{rob:1});if(k==='ore')S.ore=(S.ore||0)+1;else if(k==='potion')S.potion++;else if(k in BREW||k in CURSE){S.bag=S.bag||{};S.bag[k]=bagN(S,k)+1}else S.own.push(k);return{got:k}}
// เกวี่: เดินท้ายเทิร์นของคนที่ถูกล่า เริ่มเทิร์นถัดจากที่ติดค่าหัว · วงล้อ 2 วงรวมกัน ทางสั้นที่สุด
const hunted=(G,S)=>!!(isCamp(G)&&here(G,S)&&G.hunt&&S.want&&!S.wb&&!S.wn);
function huntStep(G,S){const d=stepsFrom(S.pos),rolls=[spin7(),spin7()],path=[G.hunt.pos];for(let n=rolls[0]+rolls[1];n>0&&path[path.length-1]!==S.pos;n--)path.push(NEAR[path[path.length-1]].reduce((a,b)=>d[b]<d[a]?b:a));G.hunt.pos=path[path.length-1];return{rolls,path,left:d[G.hunt.pos]}}
// จับได้: แพ้แน่นอน ยึดเงินทั้งหมด กลับจุดเกิด รอฟื้น 2 เทิร์น
function huntCatch(G,S){const gold=S.gold,f=G.fights[S.pos];S.gold=0;S.deaths++;cleanse(S);Object.assign(S,{want:0,wn:0,buff:null,edge:0,down:WANT.down,pos:homeOf(S),hp:maxHp(S)});if(f){f.in=f.in.filter(i=>i!==S.i);settle(G,f)}return gold}
const botRob=(G,S)=>canRob(G,S)&&(S.gold<15||!!qNow(S)&&!qNow(S).ore&&!!qNow(S).on({rob:1}))&&Math.random()<.4;
// เพื่อนร่วมทีมที่ยกของให้ได้
const mates=(G,S)=>G&&(isCamp(G)||G.mode==='team')?G.players.filter(q=>q!==S&&here(G,q)&&!hostile(G,S.i,q.i)):[];
// เพื่อนที่ฟื้นเลือดให้ได้ (อยู่ในศึกเดียวกัน) เมื่อใช้ท่าที่มีผลฟื้น
const healPals=(G,S,x)=>{const s=skAt(fighter(S),x),f=myFight(G,S);return s&&(s.heal||s.mend)&&f?f.in.filter(i=>i!==S.i&&!hostile(G,S.i,i)).map(i=>G.players[i]):[]};
const botHeal=(G,S,x)=>{const r=q=>q.hp/maxHp(q),q=healPals(G,S,x).sort((a,b)=>r(a)-r(b))[0];return q&&r(q)<.6&&r(q)<r(S)?q:S};
// มาถึงหมุด: จุดมอนสเตอร์/บอสเริ่มสู้ หรือเข้าร่วมศึกที่มีอยู่ · ศัตรูที่ยืนอยู่ก่อนถูกดึงเข้าศึกด้วย
function arrive(G){const S=G.players[G.cur],cp=isCamp(G),dk=cp&&G.dark.includes(S.pos),t=cp&&S.pos===G.bossPin?'b':cp&&PINS[S.pos][2]==='b'||PINS[S.pos][2]!=='m'&&'qh'.includes(PINS[S.pos][2])&&(dk||G.fights[S.pos])?'m':PINS[S.pos][2];if(exitTo(G,S.pos))return PINS[S.pos][2]==='g'?'gate':'back';const near=!safeT(G)&&S.pal!==1&&G.players.some(q=>here(G,q)&&q.pos===S.pos&&hostile(G,S.i,q.i)&&!q.hid&&(S.pal===2||q.want||S.want));if(near)S.hid=0;if(t==='h'&&!near)return shopShut(G,S.pos)?'shut':S.want?'banned':'shop';if(t==='d')return canDig(S,S.pos)?'dig':'dug';if(sealed(G,S.pos))return'sealed';if(cp&&G.own&&S.pos===MAP.boss)return ownsTown(G,S)?'gift':'castle';if(t==='s'||G.homes&&G.homes[S.pos]!=null)return'safe';if(t==='q'&&!near)return'board';if(cp&&t==='m'&&!near&&fixAt(G,S.pos))return'fix';
 let f=G.fights[S.pos];if(t==='m'&&!f&&safeT(G))return Math.random()<SAFENPC?'npc':'clear';if(!f&&!dk&&t==='m'&&S.pal===1)return'clear';if(!f&&!dk&&t==='m'&&G.one){const r=Math.random();if(r>=ONE.stop[1])return'clear';if(r>=ONE.stop[0])return'npc';f=spawnFoe(G,S,t,dk)}if(!f&&!near&&cp&&t==='m'&&!dk&&ownsTown(G,S)&&Math.random()<GIFT)return'gift';if(!f&&!dk&&t!=='b'&&near)f=G.fights[S.pos]={pin:S.pos,dark:0,mon:null,dmg:{},in:[]};if(!f&&t==='m'&&!dk&&!G.players.some(q=>q!==S&&here(G,q)&&q.pos===S.pos&&!q.hid&&hostile(G,S.i,q.i))&&(cp?Math.random()<NPCP:!meets()))return cp?'npc':'clear';if(!f)f=spawnFoe(G,S,t,dk);
 joinFight(G,S,f);return'fight'}
// ปล่อยมอนสเตอร์ลงหมุดที่ยืน · id = เจาะจงตัว (นักเลงขวางทาง)
function spawnFoe(G,S,t,dk,want){const cp=isCamp(G);{const z=PINS[S.pos][3],id=t==='b'?MAP.mon:want||(G.hf&&S.m&&S.m.m&&!misDone(S)&&ZONE_MON[z].includes(S.m.m)&&Math.random()<GUILD.seek?S.m.m:pick(ZONE_MON[z])),mon=newFoe(id,t==='b'?bossLvOf(G):dk?Math.min(MAP.city.max,monLv(S,z,id)+1):monLv(S,z,id),dk?CAMP.darkHp:cp?CAMP.mon:PARTY.monHp);if(cp&&isNight(G)&&t!=='b')Object.assign(mon,newFoe(id,mon.lv+1,dk?CAMP.darkHp:CAMP.mon),{nt:1});if(t==='b'){mon.max=bossMax(G);mon.hp=G.bossHp;mon.healed=G.healed}return G.fights[S.pos]={pin:S.pos,dark:+dk,mon,dmg:{},in:[]}}}
function joinFight(G,S,f){const join=q=>{if(!f.in.includes(q.i)){f.in.push(q.i);q.fs=fresh()}};join(S);for(const q of G.players)if(here(G,q)&&q.pos===S.pos&&!q.hid&&hostile(G,S.i,q.i))join(q);f.zap=zapFight(G,S,f)}
// NPC ชวนสู้: rw = เงินรางวัลเพิ่มถ้าคนนี้ปิดฉากได้
function npcFight(G,S,r){const f=spawnFoe(G,S,'m',false,r.foe);f.rw={i:S.i,g:r.fight};joinFight(G,S,f)}
const quit=(G,f,S)=>{S.buff=null;f.in=f.in.filter(i=>i!==S.i);settle(G,f)};
// แลก 1 ครั้งกับมอนสเตอร์ · phase atk = ผู้เล่นบุก · กดยอมแพ้ (r.gave) แล้วผู้เรียกต้องเรียก surrender ต่อ
function strikeMon(G,f,S,phase,i,to){const b=f.mon,h=b.hp,r=trade(S,b,phase,i,to);if(r.poi)b.fs.by=S.i;if(b.hp<h){const w=phase==='def'&&r.tick&&b.fs.by!=null?b.fs.by:S.i;f.dmg[w]=(f.dmg[w]||0)+h-b.hp}if(b.hp<=0)f.mk=phase==='atk'&&r.kind==='m';const hl=MON[b.id].heal;if(hl&&isCamp(G)&&!b.healed&&b.hp>0&&b.hp<=b.max/2){b.healed=G.healed=1;b.hp+=r.wake=Math.round(b.max*hl)}if(MON[b.id].boss)G.bossHp=b.hp;return r}
// ผู้เล่น A บุก D · ดวลแรงกว่าปกติจะได้ไม่ยืด
function strikePlayer(G,A,x,D,y,to=A){const f=myFight(G,D),r=resolve(fighter(A),fighter(D),x,y),k=PARTY.duel;r.dmg=Math.round(r.dmg*k);r.back=Math.round(r.back*k);r.heal*=k;D.hp=Math.max(0,D.hp-r.dmg);A.hp=Math.max(0,A.hp-r.back);A.mk=D.hp<=0&&r.kind==='m';D.mk=0;if(!r.gave)A.edge=0;r.rise=rise(D)||rise(A);if(A.hp){r.cost=bleed(A,r.cost);r.tick=bleed(A,(r.tick||0)*k);if(r.heal||r.mend){healOf(r,to);if(to!==A)r.toN=to.name}}return r}
// การ์ดเปิดศึก (ผู้ออกแบบสั่ง v0.29): เจ้าของเทิร์นเลือก 1 ใน 2 ใบที่คว่ำ ทุกเทิร์นที่ยังสู้ · true = โจมตี (บุกก่อนแล้วรับ) false = ป้องกัน (รับก่อนแล้วบุก)
const drawCard=()=>rnd(2)===0;
const settle=(G,f)=>{if(!f.mon&&!f.in.some(i=>rivals(G,f,i).length)||!f.in.length&&!f.keep){for(const i of f.in)G.players[i].buff=null;delete G.fights[f.pin]}};
// ทุกศึกเดินหนีไม่ได้ รวมถึง PvP (ผู้ออกแบบสั่ง v0.29) ออกได้ทางเดียวคือกดยอมแพ้ตอนรับ
// D ยอมแพ้ให้ W (null = มอนสเตอร์ ซึ่งยังเฝ้าหมุดเดิมด้วยเลือดเท่าที่เหลือ) · คืนของที่เสีย
// แพ้ศึกผู้เล่นมีโอกาสเสียใบภารกิจ (ผู้ออกแบบสั่ง) ผู้ชนะต้องยังไม่ถือใบอยู่
const robMis=(G,D,W)=>{if(!G.hf||!W||!D.m||W.m||Math.random()>=GUILD.rob)return 0;W.m=D.m;D.m=null;W.m.up=1;note(D,W.name+' ได้ใบภารกิจของคุณไป');return 1};
function surrender(G,D,W,kind){const f=myFight(G,D),o=giveUp(D,W,kind);if(robMis(G,D,W))o.qm=1;if(W)qHit(W,{pvp:1,hi:W.hp>maxHp(W)/2});if(f){if(f.mon)f.keep=1;quit(G,f,D)}stepBack(D);return o}
// บอทผู้ชนะเลือกของที่น่าจะมีค่ากว่า
const botTake=D=>giveKinds(D).includes('gold')&&(giveGold(D)>=20||!giveItems(D).length)?'gold':'item';
const roundsLeft=G=>isCamp(G)?99:PARTY.rounds-G.round;
// มอนสเตอร์ตาย: คะแนนและเหรียญแบ่งตามดาเมจ ประสบการณ์ได้เต็มทุกคนที่ช่วยตี ของตกเป็นของคนปิดฉาก
const campXp=G=>!isCamp(G)?PARTY.monXp:CAMP.xp*(G.wks?PT.xp[G.wks]||1:1);
function monDown(G,f,S){const id=f.mon.id,m=MON[id],tot=Object.values(f.dmg).reduce((a,b)=>a+b,0)||1,gold=m.gold[0]+rnd(m.gold[1]-m.gold[0]+1),cp=isCamp(G),dk=f.dark&&cp,pts=cp?m.boss?CAMP.pts[1]:dk?CAMP.pts[0]:0:m.boss?PARTY.ptsBoss:MON_PTS[id],out=[],x3=q=>G.tale&&dk&&q===S?CLUEX:1;
 for(const k in f.dmg){const q=G.players[k],s=f.dmg[k]/tot,e={i:+k,pts:Math.round(pts*s),gold:Math.round(gold*(f.mon.nt?PT.night:1)*s*lootX(q)*(q===S&&S.fs.loot?2:1)*x3(q)),xp:Math.round(monXp(f.mon)*campXp(G)*x3(q))};if(f.rw&&q===S&&f.rw.i===S.i&&f.rw.g){e.gold+=f.rw.g;e.rw=f.rw.g}addPts(q,e.pts);if(cp)G.score[q.i]+=e.pts;q.gold+=e.gold;e.lv=gainXp(q,e.xp);out.push(e)}
 S.kills++;const mat=G.hf?dropMat(S,id):null;qHit(S,{mon:1,id,nt:cp&&isNight(G),boss:!!m.boss,dark:dk&&!m.boss,mag:f.mk,hi:S.hp>maxHp(S)/2});const box=prize(S,m.boss?'boss':dk?'dark':''),item=box.item||null;if(item)S.own.push(item);for(const i of f.in){G.players[i].buff=null;G.players[i].fs=fresh()}f.mon=null;settle(G,f);if(dk){G.dark=G.dark.filter(p=>p!==f.pin);if(G.tale){G.clue++;G.clues[S.i]++;if(G.clue<CLUES)seedClue(G);else openCastle(G)}else if(!G.dark.length)openCastle(G)}if(m.boss){if(cp)endCity(G,S);else G.over='boss'}return{id,box,dark:dk,out,item,mat}}
// ชนะผู้เล่นได้ประสบการณ์ (ผู้ออกแบบสั่ง) เท่าล้มมอนสเตอร์เลเวลเดียวกับคนแพ้ · PVPXP ค่าชั่วคราว
const PVPXP=16,pvpXp=(G,D)=>Math.round(PVPXP*(1+.1*(D.lv-1))/MEET*campXp(G));
// by = ผู้เล่นที่ชนะ (ไม่มี = แพ้มอนสเตอร์ เสียเงินอย่างเดียว) · kind = ประเภทที่ผู้ชนะเลือก · คืน lost = ของที่เสีย
function playerDown(G,D,by,kind){const lost=giveUp(D,by,kind);if(robMis(G,D,by))lost.qm=1;const f=G.fights[D.pos];let gold=0,bounty=0,xp=0,up=0;D.deaths++;D.buff=null;D.edge=0;cleanse(D);if(D.want){if(by)by.gold+=bounty=WANT.pay;D.want=D.wb=0}if(by&&G.king===D.i){by.gold+=PT.head;bounty+=PT.head}if(!isCamp(G))addPts(D,-PARTY.ptsDown);if(by){gold=lost.gold||0;if(by.fs.loot&&gold){const x=Math.min(D.gold,gold);D.gold-=x;by.gold+=x;lost.gold=gold+=x}by.kills++;qHit(by,{pvp:1,mag:by.mk,hi:by.hp>maxHp(by)/2});addPts(by,PARTY.ptsPvp);up=gainXp(by,xp=pvpXp(G,D))}
 D.pos=homeOf(D);D.hp=maxHp(D);if(f){f.in=f.in.filter(i=>i!==D.i);settle(G,f)}return{gold,bounty,xp,up,lost}}
// เนื้อเรื่อง 4 คน: สุ่มคนเริ่มใหม่ทุกเมือง (G.first) เพราะคนเดินก่อนได้คะแนนมากกว่า
function nextTurn(G){G.stage='roll';const q0=G.players[G.cur];q0.it=0;if(q0.want){if(q0.wn)q0.wn=0;else q0.want--}if(q0.guard)q0.guard--;trailEnd(q0);if(G.hunt&&!G.players.some(q=>q.want&&!q.wb&&here(G,q)))G.hunt=null;if(G.over)return;if(isCamp(G)){G.skip=[];G.skst=[];for(;;){G.cur=(G.cur+1)%G.players.length;if(G.cur===(G.first||0)){G.round++;newDay(G)}const q=G.players[G.cur];if(q.down)q.down--;else if(!trailStart(q))return swapTown(G,q.map);else G.skst.push(q.i);G.skip.push(q.i)}}G.cur++;if(G.cur>=G.players.length){G.cur=0;G.round++;if(!isCamp(G)&&G.round>PARTY.rounds){G.round=PARTY.rounds;G.over='time'}}}
const ranking=G=>[...G.players].sort((a,b)=>score(b)-score(a));
const teamScore=(G,t)=>G.players.filter(p=>p.team===t).reduce((s,p)=>s+score(p),0);
// ---- บอท ----
// เมืองนี้มีเจ้าของแล้ว: ไปเมืองที่ยังไม่มีใครครอง (เมืองก่อนหน้าหรือเมืองถัดไปที่เลเวลถึง) · คืนหมุดทางออก หรือ null = อยู่ต่อ
// เมืองที่บอทอยากไป: เรื่องเดิม = ชายแดน · ปาร์ตี้ = เมืองที่มอนสเตอร์พอดีกับเลเวล (week.js)
// บอทที่ถือภารกิจ: ทำครบแล้วกลับกิลด์ ยังไม่ครบก็ไปหมุดที่ทำได้ในเมืองนี้
const misNight=m=>m.id==='night1',misPin=(G,S)=>{const m=S.m;if(!G.hf||S.want||G.map===SAFE&&m&&!misDone(S))return null;if(!m){const q=nearPin(S,i=>PINS[i][2]==='q');return q!=null&&stepsFrom(S.pos)[q]<=12&&(S.i+dayOf(G.round))%2?q:null}if(misDone(S))return nearPin(S,i=>PINS[i][2]==='q');if(m.m)return m.at!==G.map?null:nearPin(S,i=>PINS[i][2]==='m'&&ZONE_MON[PINS[i][3]].includes(m.m));if(m.id==='chest1')return nearPin(S,i=>PINS[i][2]==='d'&&canDig(S,i));if(m.at&&m.at!==G.map||misNight(m)&&!isNight(G)&&misLeft(G,m)>2||m.to||m.id==='fix1'||m.id==='pvp1')return null;return nearPin(S,i=>plain(G,i))};
const botDest=(G,S)=>G.wks?partyTown(G,S):G.map===taleMap?null:taleMap;
function botExit(G,S){if(G.tale){const to=botDest(G,S);if(!to)return null;const k=wayTo(G.map,to);if(closedTo(G,k)&&!brkOf(G,G.map,k))return null;return(LINK[G.map].s||[]).includes(k)?MAP.start:MAP.gate}if(!G.own)return null;const free=k=>!(townOf(G,k)||{}).own,ix=TOWNS.indexOf(G.map);if(TOWNS.slice(ix+1).some(free)&&canEnter(S,TOWNS[ix+1]))return MAP.gate;if(TOWNS.slice(0,ix).some(free))return MAP.start;return null}
// คนมีเมืองว่างให้ไปแล้วจึงข้าม
const isCampMap=()=>!!MAP.d3;
const botGo=(G,S)=>botExit(G,S)===S.pos,botTo=(G,S)=>G.tale&&botGo(G,S)?wayTo(G.map,botDest(G,S)):exitTo(G,S.pos);
function botPlan(G,S,n){const paths=Object.values(reach(S.pos,n));(function go(p,path){if(path.length>1&&(G.fights[p]||goalPin(G,p)||huntPin(G,S,p)))paths.push(path);if(path.length-1<n)for(const q of NEAR[p])if(q!==path[path.length-2])go(q,[...path,q])})(S.pos,[S.pos]);
 const left=roundsLeft(G),strong=S.lv>=(isCamp(G)?MAP.city.bl-2:6)||G.bossHp<bossMax(G)*.4,low=S.hp<maxHp(S)*.5,MQ=misPin(G,S),XP=MQ==null&&isCamp(G)?botExit(G,S):null,GD=MQ!=null?stepsFrom(MQ):isCamp(G)?XP!=null?stepsFrom(XP):goalDist(G):DIST,HD=S.want&&!S.wb&&G.hunt?stepsFrom(G.hunt.pos):null,val=p=>{const e=p[p.length-1],cp=isCamp(G),t=cp&&e===G.bossPin?'b':cp&&PINS[e][2]==='b'?'m':PINS[e][2],f=G.fights[e],hunt=cp&&G.bossPin==null;let v=-GD[e]*(hunt?.9:1)*(strong||hunt||left<9?1:.45)+Math.random()*2.5;
  if(cp&&exitTo(G,e))v+=e===XP?12:-9;if(cp&&G.dark.includes(e))v+=low?-6:7;if(t==='b')v+=strong||left<3?8:-30;if(t==='d')v+=canDig(S,e)?(e===MAP.secret?5:3.5):-3;if(qOre(S)&&t==='h'&&!S.want&&!shopShut(G,e)&&keeperOf(e)==='mine')v+=9;if(HD)v+=Math.min(HD[e],18)*.9;if(t==='q')v+=G.hf?misDone(S)?14:S.m?-1:4:S.m||S.mt===dayOf(G.round)?-1:3;if(cp&&fixAt(G,e)&&S.gold>=50)v+=5;if(t==='h')v+=S.want||shopShut(G,e)?-3:low?6:S.gold>=20?2.5:0;if(f)v+=low?-5:f.in.some(i=>hostile(G,S.i,i))?(G.mode==='ffa'?.5:2):3;else if(t==='m'&&low)v-=2;if(huntPin(G,S,e))v+=low?-3:7;return v};
 return paths.map(p=>[val(p),p]).sort((a,b)=>b[0]-a[0])[0][1]}
// บอทนักเวทที่รอส่งแร่ และมีเงินพอซื้อที่ร้านแร่
const qOre=S=>{const q=qNow(S);return!!(q&&q.ore&&!qDone(S)&&S.gold>=ORE.price*(q.need-qCount(S)))};
const qBot=S=>{const o=qPay(S);if(!o)return'';botPrep(S);return`${S.name} ทำเควสสำเร็จ ได้เงิน ${o.gold} เหรียญ${o.item?' และ'+ITEMS[o.item].n:''}`};
const GEARS=['wpn','shd'],ARMOR=['wpn','shd','hat','top','leg'],stockK=kp=>kp==='arms'||kp&&HALF?ARMOR:kp&&GEARS;
function botShop(S){const got=[],kp=keeperOf(S.pos);if(kp==='mine'&&qOre(S)){while(!qDone(S)&&buyOre(S));got.push('ซื้อแร่')}if(kp!=='s'&&kp!=='mine'&&kp!=='arms'&&S.hp<maxHp(S)*.6&&S.gold>=15){S.gold-=15;S.hp=maxHp(S);got.push('พักฟื้นเลือดเต็ม')}const osc=kp==='oscar'||kp==='item';if(!osc)for(let k=0;k<3;k++){const i=['fish','mine','sun','herb','fur','bazaar','item','food'].includes(kp)?null:rollItem(S,'',stockK(kp));if(i&&buyItem(S,i))got.push('ซื้อ '+ITEMS[i].n)}if((!kp||osc||kp==='herb')&&S.gold>=30&&S.potion<2){S.gold-=12;S.potion++;got.push('ซื้อยา')}botPrep(S);sellMats(S);{const i=kp&&shopSuit(kp,S.pos);if(i&&S.wk&&S.gold>=priceOf(i)+30&&!S.own.some(x=>ITEMS[x].kind==='suit')&&buyItem(S,i)){botPrep(S);got.push('ซื้อ'+ITEMS[i].n)}}if(!kp||kp==='s'||kp==='arms')for(const i of spare(S))if(sellItem(S,i))got.push('ขาย '+ITEMS[i].n);
 if(osc&&isCampMap()&&S.gold>=60&&Object.keys(CURSE).every(k=>!bagN(S,k))){const k=pick(Object.keys(CURSE));S.gold-=CURSE[k].price;S.bag=S.bag||{};S.bag[k]=1;got.push('ซื้อ'+CURSE[k].n)}
 if(osc)for(const k of['run',S.cls==='thf'?'sp':'at'])if(S.gold>=BREW[k].price+25&&!brewOn(S,k)&&!bagN(S,k)&&buyBrew(S,k)){useBrew(S,k);got.push('ซื้อ'+BREW[k].n)};
 if(kp==='s'){for(const i of[S.showA,S.showD])while(canForge(S,i)){const c=plusOf(S,i)+1;while((S.ore||0)<c&&buyOre(S));if(!forge(S,i))break;got.push(`ตี${ITEMS[i].n} +${c}`)}}return got}
// บอทเลือดใกล้หมดอาจยอมแพ้ (ไม่ยอมแพ้บอส)
const botHand=(S,b,phase,o)=>{const at=phase==='atk';if(!at&&S.hp<maxHp(S)*.2&&!(b&&MON[b.id].boss)&&Math.random()<.15)return 3;if(b&&Math.random()<.75)return botVsMon(S,b,phase);const me=fighter(S),foe=b?foeFighter(b):fighter(o),m=at?mixed(me,foe):mixed(foe,me);return roulette(m[at?0:1])};
// ---- ตาของบอทที่ไม่มีใครดูอยู่: คิดทั้งตาในครั้งเดียว ไม่แตะหน้าจอ · คืนข้อความสรุป ----
const stockOf=(S,kp)=>{const a=[];if(!kp||kp==='s'||kp==='arms')for(let n=0;n<40&&a.length<(kp==='arms'?4:3);n++){const i=rollItem(S,'',stockK(kp));if(i&&!a.includes(i))a.push(i)}return a};
function autoFight(G,S,f){const n=S.name;if(f.mon){const b=f.mon,m=MON[b.id];for(const ph of drawCard()?['atk','def']:['def','atk']){if(ph==='atk'&&resting(S))continue;const x=botHand(S,b,ph),r=strikeMon(G,f,S,ph,x,ph==='atk'?botHeal(G,S,x):S);if(r.gave){const o=giveSay(surrender(G,S,null));return`${n} ยอมแพ้${m.n}${o?' เสีย'+o:''}`}if(b.hp<=0){const lv=S.lv,dk=monDown(G,f,S).dark,up=S.lv>lv;for(const q of G.players)if(q.bot)botPrep(q);return`${n} ${dk?G.tale?'พบเบาะแส':'เคลียร์จุดปีศาจ':`ล้ม${m.n}ได้`}${up?' เลเวล '+S.lv:''}`}if(S.hp<=0){const o=giveSay(playerDown(G,S).lost);return`${n} แพ้${m.n} กลับจุดเริ่มต้น${o?' เสีย'+o:''}`}}return`${n} กำลังสู้กับ${m.n} เลือดเหลือ ${b.hp}`}
 const q=rivals(G,f,S.i).map(i=>G.players[i]).sort((a,b)=>a.hp-b.hp)[0];for(const[A,D]of drawCard()?[[S,q],[q,S]]:[[q,S],[S,q]]){if(resting(A))continue;const x=botHand(A,null,'atk',D),r=strikePlayer(G,A,x,D,botHand(D,null,'def',A),botHeal(G,A,x));if(r.gave){const o=giveSay(surrender(G,D,A,botTake(D)));return`${D.name} ยอมแพ้ ${A.name}${o?' เสีย'+o:''}`}for(const[l,w]of[[D,A],[A,D]])if(l.hp<=0){const{bounty:bn,xp,lost}=playerDown(G,l,w,botTake(l));return`${w.name} ชนะ ${l.name}! ${giveSay(lost)?'ได้'+giveSay(lost)+' ':''}ประสบการณ์ +${xp}${bn?` ได้ค่าหัว ${bn} เหรียญ`:''}`}}return`${n} ดวลกับ ${q.name} ยังไม่มีใครล้ม`}
const digSay=o=>o.item?'ได้'+ITEMS[o.item].n:o.gold?`ได้ ${o.gold} เหรียญ`:o.lost!=null?`เสียเงิน ${o.lost} เหรียญ`:o.warp?'เจอวงเวทวาร์ป!':o.ore?'ได้แร่':o.potion?'ได้ยาฟื้นเลือด':'ว่างเปล่า';
const giftSay=(S,o)=>`${S.name} ได้${o.item?ITEMS[o.item].n:o.gold?o.gold+' เหรียญ':o.ore?'แร่':'ยาฟื้นเลือด'}จากประชาชน`;
function autoTurn(G){const S=G.players[G.cur],n=S.name;let say='',pre='',f;botPrep(S);if(G.wks)botSnare(G,S);f=myFight(G,S);
 const u=botUse(G,S);if(u){payUse(S,u.x);if(isSteal(u.k)){let w=0;while(!w)w=rps(rnd(3),rnd(3));const o=u.o.q.ward&&blocked(S,u.o.q,'การขโมย')?{got:[]}:grab(G,S,u.o.q,u.k,w>0);pre=o.want?`ขโมยพลาด ติดค่าหัว ${o.want} เทิร์น`:o.got.length?`ขโมย${o.got.map(grabN).join(' และ ')}จาก ${u.o.q.name}`:`เกราะของ ${u.o.q.name} กันไว้ได้`}else pre=`ใช้${USES[u.k].n} ${cast(G,S,u.k,u.o)}`;f=myFight(G,S)}pre=[pre,botCurse(G,S)].filter(Boolean).join(' · ');
 const go=()=>{if(f)return autoFight(G,S,f);if(S.slp)return n+' '+S.slk+' เดินไม่ได้';const sp=spinStep(S),k=sp[2];if(!k){restZero(S);return n+' พักฟื้น'}const pa=botPlan(G,S,k);S.turn++;for(const p of pa.slice(1)){S.back=S.pos;S.pos=p;if(['stop','snare'].includes(springTrap(G,S)))break}
  const mq=meetWho(G,S);if(mq){const c=botMeet(G,S,mq);if(c===1)return n+' '+autoSteal(G,S,mq);S.pal=c||1}const a=arrive(G);S.pal=0;if(a==='fix')return n+' '+botFix(G,S,fixAt(G,S.pos));if(a==='gate'||a==='back'){const to=botTo(G,S),br=to&&botGo(G,S)&&brkOf(G,G.map,to);if(br)return n+' '+botFix(G,S,br);return botGo(G,S)&&travelTo(G,S,to)?`${n} เดินทางไป${cityN(to)}`:n+' แวะทางออกเมือง'}
  if(a==='fight')return autoFight(G,S,myFight(G,S));if(a==='gift'){const o=prize(S,'gift');if(o.item)S.own.push(o.item);return giftSay(S,o)}if(a==='dig'){const o=dig(S);if(o.item)S.own.push(o.item);return n+' เปิดหีบ '+digSay(o)}if(a==='board'&&G.hf&&misDone(S)){const t=botMis(S,1);return botBoard(G,S)?t+' แล้วรับใบใหม่':t}if(a==='board')return botBoard(G,S)?`${n} รับภารกิจ ${misT(S.m)}`:n+' แวะดูบอร์ดภารกิจ';
  if(a==='npc'){const e=meetNpc(S),r=npcDo(G,S,e,botNpc(S,e));if(r.fight!=null){npcFight(G,S,r);return autoFight(G,S,myFight(G,S))}return`${n} เจอ${NPCS[e.k].n} ${r.t}`}
  if(a==='shop'){const kp=keeperOf(S.pos);if(botRob(G,S)){const o=robShop(G,S,kp,stockOf(S,kp),rnd(2)>0);return o.want?`${n} ขโมยของพลาด ติดค่าหัว ${o.want} เทิร์น`:n+' ขโมยของจากร้านได้'}botShop(S);return n+' แวะร้านค้า'}return n+' เดินต่อ'};
 say=go();S.ev=null;if(S.warp){const w=warpRnd(G,S);if(w)say+=' '+w.t}if(hunted(G,S)&&!huntStep(G,S).left){huntCatch(G,S);say=n+' ถูกเกวี่จับได้'}for(const x of[qBot(S),botMis(S)])if(x)say+=' · '+x;return pre?n+' '+pre+' · '+say:say}
