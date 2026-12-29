// กติกาล้วน ไม่มีหน้าจอ (ใช้ร่วมกับ tools/sim.js)
const rnd=n=>Math.floor(Math.random()*n),pick=a=>a[rnd(a.length)];
const beats=(a,b)=>(a+1)%3===b; // ✊ชนะ✌ · ✌ชนะ✋ · ✋ชนะ✊
const NEAR=PINS.map((_,i)=>ROADS.flatMap(([a,b])=>a===i?[b]:b===i?[a]:[]));
function newGame(look,cls){return{v:2,look,cls,lv:1,xp:0,sp:0,gold:15,potion:1,own:[CLASSES[cls].start,'shield1'],A:['fistA',CLASSES[cls].start,'fistA'],D:['fistD','shield1','fistD'],
 wear:{hat:null,top:null,leg:null},showA:CLASSES[cls].start,showD:'shield1',sk:{a:0,b:0,d:0},pos:START,dug:{},turn:0,kills:0,deaths:0,ev:null,bt:null,hp:CLASSES[cls].hp}}
const maxHp=S=>CLASSES[S.cls].hp+(S.lv-1)*7+BODY.slice(0,S.sk.b).reduce((t,x)=>t+(x.hp||0),0);
const wearSum=(S,k)=>Object.values(S.wear).reduce((t,i)=>t+(i&&ITEMS[i][k]||0),0);
const power=(S,id)=>{const it=ITEMS[id];return it.pow+(it.kind==='a'?wearSum(S,'atk')+(S.lv-1):wearSum(S,'def')+(CLASSES[S.cls].def||0))};
const needXp=lv=>18+lv*14;
function hit(atk,ha,def,hd,extra={}){const r=beats(ha,hd)?'win':ha===hd?'draw':'lose',raw=r==='win'?atk*2:r==='draw'?atk:atk/2,plus=extra[r]||0;
 return{r,raw,plus,def,dmg:Math.max(1,Math.round(raw-def+plus))}}
function startFight(id){const m=MON[id];return{id,hp:m.hp,phase:'atk',round:1,last:{atk:[],def:[]}}}
// ศัตรูออกตามนิสัย และจับทางได้ถ้าผู้เล่นออกท่าเดิมซ้ำ 2 ครั้ง
function foeHand(b,phase){const m=MON[b.id],low=m.wA2&&b.hp<=(b.max||m.hp)/2,w=[...(phase==='atk'?(low?m.wD2:m.wD):(low?m.wA2:m.wA))],l=b.last[phase];
 if(l.length>1&&l[0]===l[1])w[(l[0]+2)%3]+=6;
 let t=Math.random()*(w[0]+w[1]+w[2]);for(let i=0;i<3;i++)if((t-=w[i])<0)return i;return 2}
function playHand(S,h){const b=S.bt,m=MON[b.id],f=foeHand(b,b.phase),phase=b.phase,c=CLASSES[S.cls];
 const res=phase==='atk'?hit(power(S,S.A[h]),h,m.def[f],f,{win:c.win,draw:c.draw}):hit(m.atk[f],f,power(S,S.D[h]),h);
 if(phase==='atk')b.hp=Math.max(0,b.hp-res.dmg);else S.hp=Math.max(0,S.hp-res.dmg);
 b.last[phase]=[h,...b.last[phase]].slice(0,2);b.phase=phase==='atk'?'def':'atk';if(phase==='def')b.round++;
 return{...res,phase,me:h,foe:f}}
function rollItem(S,bonus){const r=Math.random(),q=bonus==='boss'?'l':r<.52?'c':r<.88?'r':'l';const pool=LOOT.filter(i=>ITEMS[i].rar===q&&!S.own.includes(i));return pool.length?pick(pool):null}
function winFight(S){const m=MON[S.bt.id],g=m.gold[0]+rnd(m.gold[1]-m.gold[0]+1),out={gold:g,xp:m.xp,lv:0,item:null,boss:!!m.boss};
 S.gold+=g;S.xp+=m.xp;S.kills++;while(S.xp>=needXp(S.lv)){S.xp-=needXp(S.lv);S.lv++;S.sp++;out.lv++;S.hp=maxHp(S)}
 if(S.sk.b>1)S.hp=Math.min(maxHp(S),S.hp+8);if(m.boss||Math.random()<.3)out.item=rollItem(S,m.boss?'boss':'');S.bt=null;S.ev=null;return out}
function loseFight(S){S.bt=null;S.ev=null;S.pos=START;S.hp=maxHp(S);S.deaths++}
// จุดลับปลายทางตันในทะเลทราย: ขุดครั้งแรกได้ของตำนานแน่นอน
function dig(S){const first=S.pos===ISLE.secret&&S.dug[S.pos]==null;S.dug[S.pos]=S.turn;if(first){const i=rollItem(S,'boss');if(i)return{item:i}}const r=Math.random();if(r<.55){const i=rollItem(S);if(i)return{item:i}}if(r<.8){const g=12+rnd(16);S.gold+=g;return{gold:g}}S.potion++;return{potion:1}}
const canDig=(S,p)=>S.dug[p]==null||S.turn-S.dug[p]>=6;
// เดินครบแต้ม ห้ามย้อนกลับกลางทาง · ถึงบอสหรือทางตันต้องหยุด
function reach(from,n){const out={};(function go(p,prev,path){if(path.length-1===n||(path.length>1&&(p===BOSS||NEAR[p].length===1))){if(!out[p]||out[p].length>path.length)out[p]=path;return}
 for(const q of NEAR[p])if(q!==prev)go(q,p,[...path,q])})(from,-1,[from]);delete out[from];return out}
// วางทางเอง: plan = หมุดที่กดไว้ เริ่มจากจุดที่ยืน · กดหมุดก่อนหน้า = ย้อน ไม่ใช่เดินกลับ
const planEnd=(plan,n)=>{const p=plan[plan.length-1];return plan.length>1&&(plan.length-1>=n||p===BOSS||NEAR[p].length===1)};
const planNext=(plan,n)=>planEnd(plan,n)?[]:NEAR[plan[plan.length-1]].filter(q=>q!==plan[plan.length-2]);
function equip(S,id,slot){const it=ITEMS[id];if(it.kind==='a'||it.kind==='d'){const K=it.kind==='a'?'A':'D',s=S[K];if(slot==null){slot=s.indexOf(id);if(slot<0)slot=[0,1,2].sort((x,y)=>ITEMS[s[x]].pow-ITEMS[s[y]].pow)[0]}
 const was=s.indexOf(id);if(was>=0&&was!==slot&&!id.startsWith('fist'))s[was]=s[slot];s[slot]=id;const sh='show'+K;if(!id.startsWith('fist')||!s.includes(S[sh]))S[sh]=id}
 else S.wear[it.kind]=S.wear[it.kind]===id?null:id}
const moves=(S,kind)=>[kind==='a'?'fistA':'fistD',...S.own.filter(i=>ITEMS[i].kind===kind),...[0,1,2].filter(i=>i<S.sk[kind]).map(i=>S.cls+'_'+kind+i)];
const buyItem=(S,id)=>{const p=RAR[ITEMS[id].rar].price;if(S.gold<p||S.own.includes(id))return false;S.gold-=p;S.own.push(id);return true};
function drinkPotion(S){if(!S.potion||S.hp>=maxHp(S))return false;S.potion--;S.hp=Math.min(maxHp(S),S.hp+35);return true}
// เซฟรุ่นเก่า (แผนที่ 32 หมุด): เก็บตัวละครและของไว้ แต่เริ่มที่เรือบนเกาะใหม่
function migrate(S){if(S&&S.v<2){S.v=2;S.pos=START;S.ev=S.bt=null;S.dug={};S.done=0;S.turn=0;S.kills=0;S.deaths=0;S.hp=maxHp(S)}return S}
