// สกิลใช้งาน Curse และสถานะ (ล้วนกติกา ไม่มีหน้าจอ) · ข้อมูลอยู่ใน USES CURSE TRAIL ของ data.js · สเปก docs/CLASSES.md
// S.us ใช้สกิลไปแล้วในเทิร์นนี้ · S.uc คูลดาวน์ต่อช่องสกิล · S.slp เดินไม่ได้ · S.stn ข้ามทั้งตา · S.imm กันหลับ/สตั้นซ้ำ · S.half วงล้อครึ่งเดียว · S.gag ใช้สกิลไม่ได้ · S.pzn พิษ · S.ward เกราะ 1 ครั้ง · S.hid หายตัว · S.edge ทะลุเกราะ · S.wb ค่าหัวแบบเกวี่ไม่ออก · S.hit ข่าวที่เกิดกับเรา รอบอกตอนถึงตา
// G.traps = [{k เมือง, p หมุด, i คนวาง}]
const useKeys=S=>{const p=pathOf(S),t=topOf(S);return[...(p?p.use.map((k,i)=>[k,[RANK[0],ULT_LV][i]]):[]),...(t?[[t.use,RANK[1]]]:[])]};
const useWait=(S,x)=>(S.uc||[])[x]||0,isSteal=k=>/^steal/.test(k);
const curseN=k=>CURSE[k]?CURSE[k].n:BREW[k].n;
// ของที่ขโมยได้: สุ่มจากทุกอย่างในกระเป๋า (ผู้ออกแบบสั่ง) · full = รวมอุปกรณ์ · ของเริ่มต้นขโมยไม่ได้
// ของที่สวมอยู่ขโมยไม่ได้ (ผู้ออกแบบสั่ง v0.35)
const lootOf=q=>spare(q),grabKinds=(q,full,S)=>[HALF&&S&&q.m&&!S.m?'mis':'',q.gold>=5?'gold':'',q.potion>0?'potion':'',Object.values(q.bag||{}).some(n=>n>0)?'bag':'',q.ore>0?'ore':'',full&&lootOf(q).length?'item':'',matN(q)?'mat':''].filter(Boolean);
const cursedBy=(q,k)=>k==='poison'?q.pzn:k==='chain'?q.half:k==='gag'?q.gag:(q.buff||{})[k==='weaken'?'hx':'hd'];
// เป้าหมาย: คนต่างทีมในเมืองเดียวกัน ที่ไม่ได้รอฟื้นและไม่ได้หายตัว
const foesOf=(G,S,k)=>safeT(G)?[]:G.players.filter(q=>here(G,q)&&hostile(G,S.i,q.i)&&!q.down&&!q.hid&&(isSteal(k)?!q.guard&&grabKinds(q,k!=='steal1',S).length:k==='bounty'?!q.want:k==='hexwheel'?!q.half:k in CURSE?!cursedBy(q,k):true));
const pals=(G,S)=>G.players.filter(q=>q!==S&&here(G,q)&&q.team===S.team&&!q.down);
// สุ่มวาร์ปและกับดัก: ทางธรรมดาเท่านั้น ไม่มีจุดปีศาจ ศึก หรือคนยืนอยู่
// เขตปลอดภัยในเมืองหลวง
const safeT=G=>!!(G&&G.hf&&G.map===SAFE);
const freePins=(G,S)=>PINS.map((_,i)=>i).filter(i=>plain(G,i)&&!G.dark.includes(i)&&!G.fights[i]&&i!==S.pos&&NEAR[i].length&&!G.players.some(q=>here(G,q)&&q.pos===i));
// ยืมสกิล: สกิลใช้งานที่ปลดล็อกแล้วของผู้เล่นอื่นในเมืองนี้
const copyList=(G,S)=>G.players.filter(q=>q!==S&&here(G,q)).flatMap(q=>useKeys(q).filter(([k,l])=>q.lv>=l&&k!=='copy'&&!castNo(G,S,k)).map(([k])=>({q,k})));
// สายฟ้าของพ่อมด (แทนสกิลวาร์ปเดิม v0.33): S.zap = สัดส่วนเลือดที่ศัตรูเสียตอนเริ่มศึก ไม่ทำให้ล้ม · คืนข้อความ (f.zap ให้หน้าจอบอก)
function zapFight(G,S,f){if(!S.zap||!f)return'';const z=S.zap,cut=(o,p)=>{const d=Math.min(o.hp-1,Math.round((o.max||maxHp(o))*p));o.hp-=d;return d};let t='';if(f.mon){const b=MON[f.mon.id].boss,d=cut(f.mon,b?z>.2?.08:.05:z);f.dmg[S.i]=(f.dmg[S.i]||0)+d;if(b)G.bossHp=f.mon.hp;t=`สายฟ้าฟาด${MON[f.mon.id].n} เสียเลือด ${d}`}else{const q=rivals(G,f,S.i).map(i=>G.players[i]).sort((a,b)=>a.hp-b.hp)[0];if(!q)return'';if(!blocked(S,q,'สายฟ้า'))t=`สายฟ้าฟาด ${q.name} เสียเลือด ${cut(q,z)}`;else t=`เกราะของ ${q.name} กันสายฟ้าไว้ได้`}S.zap=0;return t}
// เหตุผลที่ใช้ไม่ได้ ('' = ใช้ได้)
function castNo(G,S,k){const t=USES[k].t;if(isSteal(k)&&S.want)return'ติดค่าหัวอยู่';if(k==='zap'&&(S.zap||0)>=.15||k==='zap2'&&S.zap===.25&&!foesOf(G,S,k).length)return'พร้อมอยู่แล้ว';if(k==='craft'&&!S.ore)return'ไม่มีแร่';if(t==='foe'&&!foesOf(G,S,k).length)return'ไม่มีเป้าหมาย';if(t==='copy'&&!copyList(G,S).length)return'ไม่มีให้ยืม';return''}
function useNo(G,S,x){const[k,l]=useKeys(S)[x];return S.lv<l?'เลเวล '+l:S.us?'ใช้ไปแล้ว':S.gag?'ถูกปิดปาก':useWait(S,x)?'รออีก '+useWait(S,x):castNo(G,S,k)}
// จ่ายค่าใช้: นับเป็นสกิลของเทิร์นนี้ และเริ่มคูลดาวน์ (+1 เพราะเทิร์นนี้นับลดตอนจบ)
function payUse(S,x){S.us=1;S.uc=S.uc||[0,0,0];S.uc[x]=USES[useKeys(S)[x][0]].cd+1}
const note=(q,t)=>{(q.hit=q.hit||[]).push(t);if(q.hit.length>6)q.hit.shift()};
// เกราะแสงกันได้ 1 ครั้ง
function blocked(S,q,n){if(!q.ward)return false;q.ward=0;note(q,`เกราะกัน${n}จาก ${S.name} ไว้ได้`);return true}
const cleanse=q=>{Object.assign(q,{slp:0,stn:0,half:0,gag:0,pzn:0});if(q.buff){delete q.buff.hx;delete q.buff.hd}};
const badOn=q=>q.slp||q.stn||q.half||q.gag||q.pzn||(q.buff&&(q.buff.hx||q.buff.hd));
const heal1=(q,p)=>{const h=Math.min(maxHp(q)-q.hp,Math.round(maxHp(q)*p));q.hp+=h;return h};
// ใช้สกิล k · o = {q เป้าหมาย, p หมุด, m เพื่อน, it ของที่ปรุง} · คืนข้อความสรุป (การขโมยใช้ grab แยก เพราะต้องเป่ายิ้งฉุบก่อน)
function cast(G,S,k,o={}){const U=USES[k],q=o.q,mt=pals(G,S);if(U.t==='foe'&&blocked(S,q,U.n))return`เกราะของ ${q.name} กันไว้ได้`;const b=S.buff=S.buff||{};
 switch(k){
 case'buff10':b.kn=.1;return'AT DF +10% ในศึกถัดไป';case'buff15':b.kn=.15;return'AT DF +15% ในศึกถัดไป';
 case'army':if(!mt.length){b.kn=.25;return'AT DF +25% ในศึกถัดไป'}for(const w of[S,...mt]){w.buff={...w.buff,kn:Math.max(.15,(w.buff||{}).kn||0)};if(w!==S)note(w,`${S.name} ปลุกทัพ AT DF +15%`)}return'ทั้งทีม AT DF +15% ในศึกถัดไป';
 case'bathe':b.el=.25;return'MG +25% ในศึกถัดไป';case'edge':S.edge=1;return'โจมตีครั้งถัดไปทะลุเกราะ';
 case'zap':S.zap=.15;return zapFight(G,S,myFight(G,S))||'ศึกถัดไปเปิดด้วยสายฟ้า';case'zap2':{let n=0;for(const w of foesOf(G,S,k)){if(blocked(S,w,U.n))continue;const d=Math.min(w.hp-1,Math.round(maxHp(w)*.15));w.hp-=d;n++;note(w,`${S.name} เรียกพายุสายฟ้า เสียเลือด ${d}`)}S.zap=.25;const t=zapFight(G,S,myFight(G,S));return(n?`ฟาดคนต่างทีม ${n} คน`:'')+(t?' '+t:' ศึกถัดไปเปิดด้วยสายฟ้า')}
 case'meteor':{const d=Math.min(q.hp-1,Math.round(maxHp(q)*TRAIL.bolt)),st=!q.imm;q.hp-=d;if(st){q.stn=1;q.imm=TRAIL.imm}note(q,`${S.name} ทิ้งอุกกาบาตใส่ เสียเลือด ${d}${st?' และสตั้น':''}`);return`${q.name} เสียเลือด ${d}${st?' และสตั้น 1 ตา':' (กันสตั้นอยู่)'}`}
 case'dispel':{const g=Object.keys(q.buff||{}).filter(x=>x!=='hx'&&x!=='hd');for(const x of g)delete q.buff[x];q.run=q.edge=0;note(q,S.name+' ล้างบัฟของคุณ');return`ล้างพลังของ ${q.name} แล้ว`}
 case'sleep':if(q.imm)return q.name+' กันหลับอยู่';q.slp=1;q.slk='หลับ';q.imm=TRAIL.imm;note(q,S.name+' โปรยผงหลับ เดินไม่ได้ 1 ตา');return q.name+' หลับ เดินไม่ได้ 1 ตา';
 case'trap':G.traps=(G.traps||[]).filter(t=>t.i!==S.i||t.g);G.traps.push({k:G.map,p:o.p,i:S.i});return'วางกับดักแล้ว ทีมอื่นมองไม่เห็น';
 case'ward':S.ward=1;return'เกราะแสงกันได้ 1 ครั้ง';case'ward2':S.ward=1;return'เกราะแสงกันได้ 1 ครั้ง และฟื้นเลือด '+heal1(S,TRAIL.heal);
 case'wardall':S.ward=1;if(!mt.length)return'เกราะแสงกันได้ 1 ครั้ง และฟื้นเลือด '+heal1(S,TRAIL.heal);for(const w of mt){w.ward=1;note(w,S.name+' กางเกราะแสงให้')}return'ทั้งทีมได้เกราะแสง';
 case'hide':S.hid=1;return'หายตัวจนถึงตาหน้า ไม่มีใครเลือกเป็นเป้าได้';
 case'bounty':q.want=2;q.wn=0;q.wb=1;note(q,S.name+' ตั้งค่าหัวคุณ 2 เทิร์น');return`${q.name} ติดค่าหัว 2 เทิร์น`;
 case'craft':S.ore--;S.bag=S.bag||{};S.bag[o.it]=bagN(S,o.it)+1;return'ปรุง'+curseN(o.it)+'ได้ 1 ขวด';
 case'hexwheel':q.half=2;note(q,S.name+' สาปวงล้อ เดินได้ครึ่งเดียว 2 ตา');return q.name+' เดินได้ครึ่งเดียว 2 ตา';
 case'calm':cleanse(S);S.imm=TRAIL.imm;return'ล้างสถานะแย่แล้ว กันหลับและสตั้น 2 ตา'}
 return''}
// ---- ขโมยผู้เล่น (ผู้ออกแบบสั่ง): เป่ายิ้งฉุบ ชนะสุ่มได้ของ แพ้ติดค่าหัว · คืน {got:[…]} หรือ {want} ----
function grab1(S,q,full,G){const c=grabKinds(q,full,S);if(!c.length)return null;const kind=pick(c);if(kind==='mis'){S.m=q.m;q.m=null;S.m.up=1;return{mis:misT(S.m)}}if(kind==='mat'){const k=pick(Object.keys(q.mats).filter(x=>q.mats[x]>0));q.mats[k]--;addMat(S,k);return{mat:k}}if(kind==='gold'){const g=Math.ceil(q.gold*(G&&G.wks&&richest(G)===q.i?PT.king:WANT.cut));q.gold-=g;S.gold+=g;return{gold:g}}if(kind==='potion'){q.potion--;S.potion++;return{potion:1}}if(kind==='ore'){q.ore--;S.ore=(S.ore||0)+1;return{ore:1}}
 if(kind==='bag'){const b=pick(Object.keys(q.bag).filter(x=>q.bag[x]>0));q.bag[b]--;S.bag=S.bag||{};S.bag[b]=bagN(S,b)+1;return{bag:b}}
 const i=pick(lootOf(q)),k=ITEMS[i].kind,up=takeItem(q,i),still=q.own.includes(i);
 // ของที่ใส่อยู่ก็โดนฉกได้: เปลี่ยนไปใส่ชิ้นที่ดีที่สุดที่เหลือ (ของเริ่มต้นฉกไม่ได้ จึงไม่มีวันมือเปล่า)
 if(!still&&(q.showA===i||q.showD===i||q.wear[k]===i)){const b=q.own.filter(x=>ITEMS[x].kind===k&&fits(q,x)).sort((a,b)=>gearVal(q,b)-gearVal(q,a))[0]||null;if(k==='wpn')q.showA=b;else if(k==='shd')q.showD=b;else q.wear[k]=b;q.hp=Math.min(q.hp,maxHp(q))}
 // ฉกได้ชิ้นไหนได้ชิ้นนั้น ไม่เปลี่ยนเป็นเหรียญ (ผู้ออกแบบสั่ง) ผิดสายก็เก็บไว้ในกระเป๋า มีซ้ำได้
 putItem(S,i,up);return{item:i,up}}
const grabN=o=>o.mis?'ใบภารกิจ':o.mat?matOf(o.mat).n:o.gold?o.gold+' เหรียญ':o.potion?'ยาฟื้นเลือด':o.ore?'แร่ 1 ก้อน':o.bag?curseN(o.bag):ITEMS[o.item].n+(o.up?' +'+o.up:'');
function grab(G,S,q,k,win){q.guard=WANT.guard;if(!win){note(q,S.name+' ขโมยคุณไม่สำเร็จ');return setWant(G,S,k==='steal1'?WANT.gold:WANT.item)}qHit(S,{rob:1});const got=[];for(let n=k==='steal3'?2:1;n--;){const x=grab1(S,q,k!=='steal1',G);if(x)got.push(x)}note(q,`${S.name} ขโมย${got.map(grabN).join(' และ ')}ไป`);return{got}}
// ---- Curse: ใช้กับคนต่างทีม นับเป็นไอเทม 1 ครั้งของเทิร์น ----
const curseNo=(G,S,k)=>S.it?'ใช้ไปแล้ว':!bagN(S,k)?'ไม่มี':k==='snare'?(safeT(G)?'เขตปลอดภัย':G.one?'ไม่มีเป้าหมาย':(G.traps||[]).filter(t=>t.g&&t.i===S.i).length>=PT.snare[2]?'วางครบแล้ว':!freePins(G,S).length?'ไม่มีที่วาง':''):!foesOf(G,S,k).length?'ไม่มีเป้าหมาย':'';
function curse(G,S,k,q){S.it=1;S.bag[k]--;if(k==='snare'){G.traps=[...(G.traps||[]),{k:G.map,p:q,i:S.i,g:1}];return'วางกับดักเงินแล้ว คนอื่นมองไม่เห็น'}const n=CURSE[k].n;if(blocked(S,q,n))return`เกราะของ ${q.name} กัน${n}ไว้ได้`;note(q,`${S.name} ใช้${n}ใส่ ${CURSE[k].d}`);if(k==='poison')q.pzn=3;else if(k==='chain')q.half=1;else if(k==='gag')q.gag=2;else q.buff={...q.buff,[k==='weaken'?'hx':'hd']:1};return`${q.name} โดน${n}`}
// ---- กับดัก: คนต่างทีมเดินถึงต้องหยุด · คืน '' | 'ward' | 'imm' | 'stop' ----
function springTrap(G,S){const t=(G.traps||[]).find(t=>t.k===G.map&&t.p===S.pos&&hostile(G,S.i,t.i));if(!t)return'';G.traps=G.traps.filter(x=>x!==t);if(S.ward){S.ward=0;return'ward'}if(t.g){const w=G.players[t.i],g=Math.min(S.gold,Math.max(PT.snare[1],Math.ceil(S.gold*PT.snare[0])));S.gold-=g;w.gold+=g;S.snr=`ติดกับดักเงินของ ${w.name} เสีย ${g} เหรียญ`;note(w,`${S.name} ติดกับดักเงิน คุณได้ ${g} เหรียญ`);return'snare'}if(S.imm)return'imm';S.slp=2;S.slk='ติดกับดัก';S.imm=TRAIL.imm+1;return'stop'}
const trapSay={ward:'เกราะแสงกันกับดักไว้ได้',imm:'หลบกับดักได้',stop:'ติดกับดัก! ต้องหยุด และตาหน้าเดินไม่ได้'};
// จบตาของ q: นับคูลดาวน์และสถานะลง 1
function trailEnd(q){q.us=0;q.uc=(q.uc||[0,0,0]).map(n=>Math.max(0,n-1));for(const k of['slp','imm','half','gag'])q[k]=Math.max(0,(q[k]||0)-1)}
// เริ่มตาของ q: พ้นหายตัว โดนพิษ · คืน true ถ้าสตั้น (ข้ามตานี้)
function trailStart(q){q.hid=0;if(q.pzn){q.pzn--;const d=bleed(q,Math.round(maxHp(q)*TRAIL.poi));note(q,'พิษทำให้เสียเลือด '+d)}if(!q.stn)return false;q.stn=0;trailEnd(q);return true}
// ---- บอท: เลือกสกิลและ Curse ก่อนเดิน · คืน {k,x,o} ----
function botPick(G,S,k){const U=USES[k],b=S.buff||{},F=U.t==='foe'?foesOf(G,S,k):[],top=[...F].sort((a,z)=>z.lv-a.lv||z.gold-a.gold)[0],low=S.hp/maxHp(S);
 if(k==='buff10'||k==='buff15'||k==='army')return b.kn?null:{};if(k==='bathe')return b.el?null:{};if(k==='zap')return{};if(k==='zap2')return{};if(k==='edge')return S.edge?null:{};if(k==='calm')return badOn(S)?{}:null;if(k==='hide')return S.lv&&foesOf(G,S,k).length?{}:null;
 if(k==='ward'||k==='wardall')return S.ward?null:{};if(k==='ward2')return S.ward&&low>.7?null:{};if(k==='dispel'){const q=F.find(q=>q.ward||Object.keys(q.buff||{}).length);return q?{q}:null}
 if(isSteal(k)){const q=[...F].sort((a,z)=>lootOf(z).length*30+z.gold-lootOf(a).length*30-a.gold)[0];return q&&low>.4&&!q.ward?{q}:null}
 if(k==='craft')return S.ore>2?{it:pick(['at','df','weaken','poison'])}:null;if(U.t==='foe')return top?{q:top}:null;
 if(k==='trap'){const e=foesOf(G,S,k)[0];if(!e)return null;const d=stepsFrom(e.pos),P=freePins(G,S).filter(i=>d[i]<5);return P.length?{p:pick(P)}:null}
 return null}
function botUse(G,S){if(!isCamp(G)||S.us||S.gag||Math.random()<.35)return null;const ks=useKeys(S);for(let x=ks.length;x--;){if(useNo(G,S,x))continue;let k=ks[x][0];if(k==='copy'){const c=copyList(G,S).filter(c=>botPick(G,S,c.k));if(!c.length)continue;k=pick(c).k}const o=botPick(G,S,k);if(o)return{x,k,o}}return null}
function botCurse(G,S){if(!isCamp(G)||S.it)return'';const k=Object.keys(CURSE).find(k=>k!=='snare'&&!curseNo(G,S,k));return k?curse(G,S,k,pick(foesOf(G,S,k))):''}
