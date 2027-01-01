// โลกเปิด (ผู้ออกแบบสั่ง v0.33): วัน/สัปดาห์ ร้านเปิดปิด บอร์ดภารกิจ เหตุการณ์ NPC คะแนนประจำสัปดาห์ สุ่มวาร์ป · ล้วนกติกา ไม่มีหน้าจอ (หน้าจออยู่ world-ui.js)
// 1 วัน = เล่นครบ 4 คน (G.round) · 1 สัปดาห์ = 7 วัน · S.wk คะแนนสัปดาห์นี้ · S.m ภารกิจที่รับอยู่ · G.bd ใบภารกิจของแต่ละบอร์ด · G.wkS สรุปสัปดาห์ที่รอแสดง
const dowOf=r=>(r-1)%7+1,weekOf=r=>Math.ceil(r/7);
const wk0=()=>({p:0,mon:0,mis:0,pvp:0,clue:0,boss:0});
// ร้านปิดสัปดาห์ละ 1 วัน ตามเลขวันใน SHUT
const shopShut=(G,p)=>isCamp(G)&&PINS[p][2]==='h'&&SHUT[keeperOf(p)]===dowOf(G.round);
const reopen=G=>dowOf(G.round)%7+1;
const shutHere=G=>[...new Set(PINS.map((p,i)=>i).filter(i=>shopShut(G,i)).map(keeperOf))];
// ---- คะแนนประจำสัปดาห์ และความคืบหน้าภารกิจ (เรียกจาก qHit ทุกเหตุการณ์) ----
const wkAdd=(S,k)=>{if(!S.wk)return;S.wk[k]++;S.wk.p+=WPTS[k]};
function worldHit(S,e){if(e.boss)wkAdd(S,'boss');else if(e.dark)wkAdd(S,'clue');else if(e.mon)wkAdd(S,'mon');if(e.pvp)wkAdd(S,'pvp');const m=S.m;if(m&&m.c<MIS[m.id].need&&MIS[m.id].on(e,m)){m.c++;m.up=1}}
function weekEnd(G){const R=[...G.players].sort((a,b)=>b.wk.p-a.wk.p||b.wk.boss-a.wk.boss||b.wk.mon-a.wk.mon||a.gold-b.gold),w=R[0],o={w:weekOf(G.round-1),r:R.map(q=>({i:q.i,...q.wk}))};
 if(w.wk.p){const i=rollItem(w,'')||rollItem(w,'boss');if(i)w.own.push(o.item=i);else w.gold+=o.gold=60}for(const q of G.players)q.wk=wk0();G.wkS=o}
const newDay=G=>{if(isCamp(G)&&G.players[0].wk&&dowOf(G.round)===1)weekEnd(G)};
// ---- บอร์ดภารกิจกลางเมือง: วันละ 3 ใบต่อบอร์ด ถือได้ทีละ 1 ใบ ----
const boardKey=(G,p)=>G.map+PINS[p][3];
const shortN=k=>k==='bor3'?'ชายแดน':cityN(k);
const misT=m=>MIS[m.id].t.replace('{to}',m.to?shortN(m.to):'').replace('{at}',m.at?shortN(m.at):'');
function mkCards(G,S){const ids=Object.keys(MIS).filter(k=>(!MIS[k].tale||G.tale)&&(!MIS[k].city||roadsOf(G.map).length)),out=[];while(out.length<3){const id=pick(ids.filter(k=>!out.some(c=>c.id===k))),M=MIS[id];out.push({id,g:Math.round(M.g*(.85+Math.random()*.3)),x:M.x||'',to:M.city?pick(roadsOf(G.map)):null,at:M.here?G.map:null,by:null})}return out}
function cardsAt(G,S,p=S.pos){G.bd=G.bd||{};const k=boardKey(G,p),b=G.bd[k];return b&&b.d===G.round?b.c:(G.bd[k]={d:G.round,c:mkCards(G,S)}).c}
const misGold=(S,c)=>Math.round(c.g*(1+.05*(S.lv-1))),misXp=(S,c)=>Math.round(needXp(S.lv)*MISXP*MIS[c.id].need**.5);
function takeMis(G,S,n){const c=cardsAt(G,S)[n];if(!c||c.by!=null||S.mt===G.round)return false;c.by=S.i;S.mt=G.round;S.m={id:c.id,c:0,g:c.g,x:c.x,to:c.to,at:c.at};return true}
const misDone=S=>!!S.m&&S.m.c>=MIS[S.m.id].need;
function payMis(S){if(!misDone(S))return null;const m=S.m,o={t:misT(m),gold:misGold(S,m),xp:misXp(S,m)};S.m=null;S.gold+=o.gold;if(m.x==='p'){S.potion++;o.potion=1}else if(m.x==='ore'){S.ore=(S.ore||0)+1;o.ore=1}else if(m.x==='i'){const i=rollItem(S,'');if(i)S.own.push(o.item=i)}wkAdd(S,'mis');o.lv=gainXp(S,o.xp);return o}
const botMis=S=>{const o=payMis(S);if(!o)return'';botPrep(S);return`${S.name} ทำภารกิจสำเร็จ ได้เงิน ${o.gold} เหรียญ${o.item?' และ'+ITEMS[o.item].n:''}`};
function botBoard(G,S){const a=cardsAt(G,S);if(S.m||S.mt===G.round)return false;const n=a.map((c,i)=>[c.by==null&&!MIS[c.id].city&&!(c.id==='pvp1'&&S.lv<5)?c.g/MIS[c.id].need:-1,i]).sort((x,y)=>y[0]-x[0])[0];return n[0]>0&&takeMis(G,S,n[1])}
// ---- เหตุการณ์ NPC บนหมุดธรรมดา · a = จำนวนเงินในเหตุการณ์ it = ของที่ขอ ----
const npcAmt=(S,b)=>Math.round(b*(1+.06*(S.lv-1))*(.8+Math.random()*.4));
function meetNpc(S){const L=Object.keys(NPCS).filter(k=>{const n=NPCS[k];return S.gold>=(n.gold||0)&&(!n.item||giveItems(S).length)}),tot=L.reduce((t,k)=>t+NPCS[k].w,0);let r=Math.random()*tot,k=L.find(k=>(r-=NPCS[k].w)<0)||L[0];const n=NPCS[k],e={k,a:n.a?npcAmt(S,n.a):0};if(n.pay)e.a=Math.min(e.a,S.gold);if(n.item)e.it=pick(giveItems(S));return e}
const itN=it=>it[0]==='gear'?ITEMS[it[1]].n:it[0]==='potion'?'ยาฟื้นเลือด 1 ขวด':it[0]==='ore'?'แร่ 1 ก้อน':curseN(it[1])+' 1 ขวด';
const itVal=it=>it[0]==='gear'?SELL[ITEMS[it[1]].rar]:12;
function dropIt(S,it){if(it[0]==='potion')S.potion--;else if(it[0]==='ore')S.ore--;else if(it[0]==='bag')S.bag[it[1]]--;else takeItem(S,it[1])}
const npcSay=e=>NPCS[e.k].t.replace('{a}',e.a+' เหรียญ').replace('{it}',e.it?itN(e.it):'');
// ผลของการเลือก · คืน {t ข้อความ, g 1 ดี -1 เสีย 0 เฉยๆ, fight เงินรางวัลถ้าชนะ, warp, item}
function npcDo(G,S,e,yes){const a=e.a,luck=Math.random()<.5,lose=n=>{n=Math.min(n,S.gold);S.gold-=n;return n};qHit(S,{npc:1});
 switch(e.k){
 case'give':S.gold+=a;return{t:`ได้เงิน ${a} เหรียญ`,g:1};
 case'doc':if(S.hp<maxHp(S)*.7)return{t:'รักษาแผลให้ ฟื้นเลือด '+heal1(S,.5),g:1};S.potion++;return{t:'ได้ยาฟื้นเลือด 1 ขวด',g:1};
 case'beg':if(!yes)return{t:'เดินผ่านไป',g:0};lose(a);if(luck){S.ore=(S.ore||0)+1;return{t:`ให้เงิน ${a} เหรียญ ได้แร่ 1 ก้อนเป็นคำขอบคุณ`,g:1}}return{t:`ให้เงิน ${a} เหรียญ ได้แค่คำขอบคุณ`,g:-1};
 case'item':{if(!yes)return{t:'ไม่ให้ แล้วเดินต่อ',g:0};dropIt(S,e.it);if(Math.random()<.65){const g=Math.round(itVal(e.it)*(2+Math.random()));S.gold+=g;return{t:`ให้${itN(e.it)} ได้เงินตอบแทน ${g} เหรียญ`,g:1}}return{t:`รับ${itN(e.it)}ไปแล้ววิ่งหนีหาย`,g:-1}}
 case'help':return yes?{t:'รับปากช่วยสู้',g:0,fight:a}:{t:'ขอผ่านไปก่อน',g:0};
 case'toll':if(!yes)return{t:'ไม่ยอมจ่าย ต้องสู้',g:0,fight:0,foe:'thug'};lose(a);return{t:`จ่ายค่าผ่านทาง ${a} เหรียญ`,g:-1};
 case'pick':return{t:`เงินหายไป ${lose(a)} เหรียญ`,g:-1};
 case'bet':if(!yes)return{t:'ไม่เล่นด้วย',g:0};if(luck){S.gold+=a;return{t:`ทายถูก ได้เงิน ${a} เหรียญ`,g:1}}return{t:`ทายผิด เสียเงิน ${lose(a)} เหรียญ`,g:-1};
 case'brew':if(!yes)return{t:'ไม่กล้าดื่ม',g:0};if(luck){const k=pick(['at','df','sp']);S.buff={...S.buff,[k]:1};return{t:`ดื่มแล้วแข็งแรงขึ้น ${BREW[k].d}`,g:1}}S.half=2;return{t:'ดื่มแล้วมึนหัว ตาหน้าเดินได้ครึ่งเดียว',g:-1};
 case'spell':S.warp=1;return{t:'ร่ายผิดบท! ตัวเริ่มลอย กำลังถูกส่งไปที่ไหนสักแห่ง',g:0,warp:1}}
 return{t:'',g:0}}
// บอทตัดสินใจ
const botNpc=(S,e)=>{const n=NPCS[e.k];return!n.yes?1:e.k==='help'?S.hp>maxHp(S)*.6:e.k==='toll'?S.hp<maxHp(S)*.7:e.k==='item'?itVal(e.it)<=20&&e.it[0]!=='gear':n.pay?S.gold>=e.a*3&&Math.random()<.6:S.hp>maxHp(S)*.5&&Math.random()<.5};
// ---- สุ่มวาร์ป (วงล้อหีบ และพ่อมดฝึกหัด): ในเมืองเดิม หรือไปโผล่เมืองอื่นเลย ----
function warpRnd(G,S){S.warp=0;const f=myFight(G,S);if(f)return null;const T=TOWNS.filter(k=>k!==S.map&&canEnter(S,k)&&cityOf(k).min<=S.lv+8),far=T.length&&Math.random()<WARPFAR;if(far)moveTown(G,S,pick(T),0);const P=freePins(G,S);if(P.length)S.pos=pick(P);S.back=null;return{far:!!far,t:far?`ไปโผล่ที่${cityN(G.map)}`:'ไปโผล่อีกที่หนึ่งในเมืองเดิม'}}
