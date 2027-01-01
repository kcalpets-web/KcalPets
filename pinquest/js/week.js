// โหมดปาร์ตี้ (G.wks = กี่สัปดาห์) และ Story เล่นคนเดียว (G.one) · ผู้ออกแบบสั่ง v0.35 · ล้วนกติกา ไม่มีหน้าจอ (หน้าจออยู่ week-ui.js solo-ui.js)
// เช้า/กลางคืน มูลค่ารวม สรุปสัปดาห์ เจอเพื่อน กับดักเงิน พายุปิดโซน ซ่อมทาง ซ่อมบ้าน ของจากมอนสเตอร์ งานล่า เป้าหมาย
// ---- ของจากมอนสเตอร์ · S.mats={รหัสมอน+c/r: จำนวน} ----
const matOf=k=>{const r=k.endsWith('.r'),m=MAT[k.slice(0,-2)];return{n:m[r?2:0],g:m[r?3:1],r,sh:m[4],col:m[5]}};
const addMat=(S,k,n=1)=>{S.mats=S.mats||{};S.mats[k]=(S.mats[k]||0)+n},matKeys=S=>Object.keys(S.mats||{}).filter(k=>S.mats[k]>0),matN=S=>matKeys(S).reduce((t,k)=>t+S.mats[k],0),matVal=S=>matKeys(S).reduce((t,k)=>t+S.mats[k]*matOf(k).g,0);
function dropMat(S,id){if(!MAT[id])return null;const r=Math.random(),b=MON[id].boss,k=r<(b?.35:MATP[1])?id+'.r':b||r<MATP[0]+MATP[1]?id+'.c':null;if(k)addMat(S,k);return k}
function sellMats(S){const g=matVal(S);S.gold+=g;S.mats={};return g}
// ---- มูลค่ารวม = เงินสด + ราคาขายของทุกอย่าง (ผู้ออกแบบสั่ง) ของเริ่มต้นขายไม่ได้ ไม่นับ ----
const goodsOf=S=>S.own.filter(i=>!starters(S).includes(i)).reduce((t,i)=>t+sellOf(i),0)+S.potion*6+(S.ore||0)*(ORE.price/2)+Object.keys(S.bag||{}).reduce((t,k)=>t+S.bag[k]*Math.round((BREW[k]||CURSE[k]).price/2),0)+matVal(S);
const netOf=S=>S.gold+Math.round(goodsOf(S));
const teamNet=(G,t)=>G.players.filter(q=>q.team===t).reduce((s,q)=>s+netOf(q),0);
const netRank=G=>[...G.players].sort((a,b)=>teamNet(G,b.team)-teamNet(G,a.team)||a.team-b.team||netOf(b)-netOf(a));
const richest=G=>[...G.players].sort((a,b)=>netOf(b)-netOf(a))[0].i;
// จบสัปดาห์: อันดับตามมูลค่ารวม · G.king = ที่ 1 ติดค่าหัวพิเศษในสัปดาห์ถัดไป · ครบสัปดาห์ที่เลือก = จบเกม
function weekNet(G){const w=weekOf(G.round)-1,R=netRank(G);G.wkS={w,net:1,r:R.map(q=>({i:q.i,n:netOf(q),up:netOf(q)-(q.net0??21),...q.wk}))};for(const q of G.players){q.net0=netOf(q);q.wk=wk0()}G.king=richest(G);if(w>=G.wks){G.over='week';G.king=null}}
// ---- เหตุการณ์: พายุปิดโซน 1 วัน · ทางพังต้องช่วยกันซ่อม · บ้านพังซ่อมแล้วได้รางวัล ----
const STORMS={vadu3:'พายุหิมะ',tar3:'พายุทราย'},stormAt=G=>G&&G.storm&&G.storm.d===dayOf(G.round)?G.storm.k:null;
const roadKey=(a,b)=>[a,b].sort().join('-'),brkOf=(G,a,b)=>G.brk&&G.brk[roadKey(a,b)]||null;
// ทางไปเมือง k จากเมืองที่อยู่ ปิดอยู่ไหม: คืนเหตุผล หรือ null
const closedTo=(G,k)=>!G||!G.hf?null:stormAt(G)===k?{w:'storm',t:`${STORMS[k]}เข้า${cityN(k)}`}:brkOf(G,G.map,k)?{w:'brk',t:`ทางไป${cityN(k)}พัง`}:null;
// ปากทางที่เดินเข้าไม่ได้: ทุกเมืองปลายทางติดพายุ (ทางพังยังเดินไปซ่อมได้)
const pinClosed=(G,i)=>{const e=G.hf?exitsTo(G,i):[];return e.length>0&&e.every(k=>stormAt(G)===k)};
// ขึ้นกากบาทบนปากทาง: ทุกทางไปไม่ได้ไม่ว่าเพราะอะไร
const pinCross=(G,i)=>{const e=G.hf?exitsTo(G,i):[];return e.length>0&&e.every(k=>closedTo(G,k))};
const mkFix=need=>({n:0,need,by:{}});
// เริ่มเกม (ปาร์ตี้และ Story): ทางไปเมืองใหม่ (ทาร์ วาดู) ยังพัง ต้องช่วยกันซ่อมจึงไปต่อได้
const NEWROAD=[['lt3','tar3'],['lut3','tar3'],['lut3','vadu3']];
// ทางไปเมือง b: เลี่ยงทางพังก่อน ถ้าเลี่ยงไม่ได้ก็ไปที่ทางพังเพื่อซ่อม
function wayG(G,a,b){const seen={[a]:0},q=[a];while(q.length){const x=q.shift();for(const y of roadsOf(x))if(seen[y]===undefined&&!brkOf(G,x,y)){seen[y]=seen[x]||y;if(y===b)return seen[y];q.push(y)}}return wayTo(a,b)}
// เมืองที่ยังไม่มีทางไปถึง (ทุกเส้นพัง)
const cutOff=(G,k)=>!!G.brk&&Object.keys(LINK).some(a=>brkOf(G,a,k))&&!Object.keys(LINK).some(a=>a!==k&&roadsOf(a).includes(k)&&!brkOf(G,a,k));
function brkStart(G){for(const[a,b]of NEWROAD)G.brk[roadKey(a,b)]=mkFix(FIX.road)}
const fixAt=(G,p)=>(G&&G.fixes||[]).find(f=>f.k===G.map&&f.p===p)||null;
function dayEvents(G){const d=dayOf(G.round);G.storm=d>1&&Math.random()<PT.storm?{k:pick(Object.keys(STORMS)),d}:null;
 if(G.fixes.length<2&&Math.random()<PT.house){const k=pick(G.players).map,t=townOf(G,k)||{},P=MAPS[k].pins,c=P.map((_,i)=>i).filter(i=>P[i][2]==='m'&&!(t.homes&&t.homes[i]!=null)&&!(t.dark||[]).includes(i)&&!(t.fights||{})[i]&&!G.players.some(q=>q.map===k&&q.pos===i)&&!G.fixes.some(f=>f.k===k&&f.p===i));if(c.length)G.fixes.push({...mkFix(FIX.house),k,p:pick(c)})}
 // ทุกวันจันทร์ตั้งแต่สัปดาห์ที่ 2 ทางพังเพิ่ม 1 เส้น (ไม่ใช่ทางไปชายแดน)
 if(G.wks&&d>1&&dowOf(G.round)===1){const c=[['lt3','van3'],['lt3','lut3'],['lut3','van3'],...NEWROAD].filter(([a,b])=>!brkOf(G,a,b));if(c.length){const[a,b]=pick(c);G.brk[roadKey(a,b)]=mkFix(FIX.road)}}}
// ช่วยซ่อม 1 ส่วน ด้วย 'ore' หรือ 'gold' · ครบแล้วทุกคนที่ช่วยได้เงินตามส่วนและ EXP · คืน null = จ่ายไม่ได้, {done, pay:[[i,เงิน,xp,lv]]}
const canFix=(S,w)=>w==='ore'?(S.ore||0)>0:S.gold>=FIX.cost;
function doFix(G,S,f,w){if(!canFix(S,w))return null;if(w==='ore')S.ore--;else S.gold-=FIX.cost;f.n++;qHit(S,{fix:1});f.by[S.i]=(f.by[S.i]||0)+1;if(f.n<f.need)return{done:0};
 const pay=Object.keys(f.by).map(i=>{const q=G.players[i],g=f.by[i]*FIX.pay,x=Math.round(needXp(q.lv)*FIX.xp*f.by[i]);q.gold+=g;const lv=gainXp(q,x);if(q!==S)note(q,`ที่คุณช่วยซ่อมเสร็จแล้ว ได้เงิน ${g} เหรียญ`);return[+i,g,x,lv]});
 if(f.k!=null)G.fixes=G.fixes.filter(x=>x!==f);else for(const k in G.brk)if(G.brk[k]===f)delete G.brk[k];return{done:1,pay}}
function botFix(G,S,f){let n=0,r=null;while(!(r&&r.done)&&(canFix(S,'ore')||S.gold>=FIX.cost+18)){r=doFix(G,S,f,canFix(S,'ore')?'ore':'gold');n++}return n?(f.k!=null?'ช่วยซ่อมบ้าน':'ช่วยซ่อมทาง')+(r.done?'จนเสร็จ':` ${f.n}/${f.need}`):'แวะดูที่ซ่อม แต่ยังไม่มีเงิน'}
// ---- เจอเพื่อนบนหมุดเดียวกัน (ปาร์ตี้): ท้าสู้ ขโมย หรือเดินผ่าน ----
const meetWho=(G,S)=>!G.wks||safeT(G)||G.fights[S.pos]||exitTo(G,S.pos)||PINS[S.pos][2]==='d'||PINS[S.pos][2]==='s'||G.homes&&G.homes[S.pos]!=null?null:G.players.find(q=>q!==S&&here(G,q)&&q.pos===S.pos&&!q.hid&&!q.down&&hostile(G,S.i,q.i))||null;
const canSwipe=(S,q)=>!S.want&&!q.guard&&grabKinds(q,0,S).length>0;
// กลางคืนขโมยง่ายขึ้น: เป่ายิ้งฉุบเสมอนับว่าคนขโมยชนะ
const stealRps=(G,a,b)=>{const w=rps(a,b);return!w&&isNight(G)?1:w};
const botMeet=(G,S,q)=>{const r=Math.random();return canSwipe(S,q)&&r<(isNight(G)?.55:.4)?1:S.hp>maxHp(S)*.6&&S.lv>=q.lv&&r>.72?2:0};
function autoSteal(G,S,q){let w=0;while(!w)w=stealRps(G,rnd(3),rnd(3));if(blocked(S,q,'การขโมย'))return`ขโมย ${q.name} แต่ติดเกราะ`;const o=grab(G,S,q,'steal1',w>0);S.ev='stole';return o.want?`ขโมย ${q.name} พลาด ติดค่าหัว ${o.want} เทิร์น`:o.got.length?`ขโมย${o.got.map(grabN).join(' และ ')}จาก ${q.name}`:`ขโมย ${q.name} แต่ไม่ได้อะไร`}
// บอทวางกับดักเงินดักหน้าเพื่อน
function botSnare(G,S){if(curseNo(G,S,'snare')||Math.random()<.5)return'';const e=G.players.find(q=>q!==S&&here(G,q)&&hostile(G,S.i,q.i));if(!e)return'';const d=stepsFrom(e.pos),P=freePins(G,S).filter(i=>d[i]<5);if(!P.length)return'';return curse(G,S,'snare',pick(P))}
// เมืองที่มอนสเตอร์พอดีกับเลเวล · null = อยู่เมืองนี้ต่อ
function partyTown(G,S){const safe=G.map===SAFE;if(!safe&&S.lv<=MAP.city.max)return null;const c=TOWNS.filter(k=>k!==SAFE&&cityOf(k).min<=S.lv&&(safe||cityOf(k).min>MAP.city.min)&&stormAt(G)!==k).sort((a,b)=>cityOf(b).min-cityOf(a).min)[0];return c||null}
// ---- Story: รายการเป้าหมาย {id, g กลุ่ม, t ทำอะไร, k เมือง, at ที่ไหน, lv แนะนำ, rw รางวัล, p(G) หมุดในเมืองนั้น หรือ null = หาแถวนั้น} ----
const nearPin=(S,f)=>{const d=stepsFrom(S.pos),a=PINS.map((_,i)=>i).filter(i=>i!==S.pos&&d[i]<99&&f(i)).sort((a,b)=>d[a]-d[b]);return a.length?a[0]:null};
function goalsOf(G,S){const L=[],bor=p=>PIN3.bor3.pins[p][4]===13?'ทูได':'นาคาคูคู',dk=()=>G.map===taleMap?G.dark[0]:null,lvs=k=>`${cityOf(k).min}–${cityOf(k).max}`;
 if(!taleEnd(G)){if(G.clue<CLUES){const p=(townOf(G,taleMap)||{}).dark;L.push({id:'clue',on:1,g:'เนื้อเรื่อง',t:`หาเบาะแสชิ้นที่ ${G.clue+1} จาก ${CLUES}`,k:taleMap,at:p&&p.length?bor(p[0]):'ชายแดน',lv:lvs(taleMap),rw:'เงินและ EXP 3 เท่า',p:dk})}else L.push({id:'mare',on:1,g:'เนื้อเรื่อง',t:'ล้มไนท์แมร์',k:taleMap,at:'พระราชวังนาคาคูคู',lv:15,rw:'จบเนื้อเรื่องช่วงแรก',p:()=>G.bossPin})}
 const q=qNow(S),qn=q&&QUEST[S.cls].n,qp=()=>G.qm&&G.qm.k===G.map?G.qm.p:null;if(G.one&&q&&(!S.q.s||qDone(S)))L.push({id:'quest',on:S.q.s?1:0,ok:qDone(S)?1:0,g:'เควส'+CLASSES[S.cls].n,t:S.q.s?`กลับไปหา${qn}`:`คุยกับ${qn}`,k:null,at:'ตามทางเดิน',lv:lvs(G.map),rw:`เงิน ${QPAY[S.q.n].gold}`,p:qp});else if(q){const P=QPAY[S.q.n],dark=/เบาะแส/.test(q.t),c=qCount(S);if(!(dark&&G.clue>=CLUES))L.push({id:'quest',on:1,g:'เควส'+CLASSES[S.cls].n,t:q.t,c,need:q.need,k:q.ore||dark?taleMap:/โจร/.test(q.t)?taleMap:null,at:q.ore?'ร้านแร่ ทูได':dark?'จุดเบาะแส':/โจร/.test(q.t)?'ชายแดน':'เมืองไหนก็ได้',lv:q.ore?'1–8':'ตามเมือง',rw:`เงิน ${P.gold} และ${P.it==='p'?'ยา':P.it==='r'?'อุปกรณ์หายาก':'อุปกรณ์ตำนาน'}`,
  p:()=>dark?dk():q.ore?nearPin(S,i=>PINS[i][2]==='h'&&keeperOf(i)==='mine'):/หีบ/.test(q.t)?nearPin(S,i=>PINS[i][2]==='d'&&canDig(S,i)):/ขโมย/.test(q.t)?nearPin(S,i=>PINS[i][2]==='h'&&!shopShut(G,i)):null})}
 if(G.one)L.push(...headGoals(G,S));
 // กิลด์: รับภารกิจ ทำ แล้วกลับมาส่ง
 {const m=S.m,due=m&&m.due?` · เหลือ ${misLeft(G,m)} วัน`:'',toQ=()=>nearPin(S,i=>PINS[i][2]==='q'),gold=m&&`เงิน ${misGold(S,m)}${m.x?m.x==='i'?' และไอเทมสุ่ม':m.x==='p'?' และยา':' และแร่':''}`;
  if(!m)L.push({id:'guild',g:'กิลด์',t:'รับภารกิจที่กิลด์',k:null,at:'กิลด์มีทุกเมือง',lv:lvs(G.map),rw:'เงินและ EXP',p:toQ});
  else if(misDone(S))L.push({id:'guild',on:1,ok:1,g:'กิลด์',t:'ส่งภารกิจที่กิลด์',k:null,at:'กิลด์เมืองไหนก็ได้'+due,lv:'1',rw:gold,p:toQ});
  else{const k=m.to||m.at||(G.map===SAFE&&/^(mon|hi|night)/.test(m.id)?taleMap:null),z=i=>PINS[i][2]==='m'&&ZONE_MON[PINS[i][3]].includes(m.m);L.push({id:'guild',on:1,g:'กิลด์',t:misT(m),c:m.c,need:misNeed(m),m:m.m,k,at:(k?cityN(k):'เมืองไหนก็ได้')+due,lv:lvs(k||G.map),rw:gold,p:()=>m.m?z(S.pos)?null:nearPin(S,z):m.id==='chest1'?nearPin(S,i=>PINS[i][2]==='d'&&canDig(S,i)):m.id==='fix1'?(G.fixes.find(f=>f.k===G.map)||{p:null}).p:null})}}
 for(const k of TOWNS)if(k!==taleMap&&CITY3[k].mon!=='mare'&&!(townOf(G,k)||{}).own&&k!==SAFE&&cityOf(k).bl<=S.lv+6)L.push({id:'boss-'+k,g:'บอสประจำเมือง',t:`ล้ม${MON[CITY3[k].mon].n}`,m:CITY3[k].mon,k,at:cityN(k),lv:cityOf(k).bl,rw:`เงิน ${MON[CITY3[k].mon].gold[0]+CAMP.prize[0]} ได้ครองเมือง`,p:()=>G.bossPin});
 // ทางพัง (ผู้ออกแบบสั่งให้มีใน Story): ไปซ่อมที่ปากทาง
 for(const r in G.brk||{}){const f=G.brk[r],[a,b]=r.split('-'),nw=cityOf(a).min>cityOf(b).min?a:b,fr=nw===a?b:a;if(cityOf(nw).min>S.lv+8||cutOff(G,fr))continue;L.push({id:'road-'+r,on:+!!f.by[S.i],g:'ซ่อมทาง',t:`ซ่อมทางไป${cityN(nw)}`,c:f.n,need:f.need,k:fr,at:'ทางออก'+cityN(fr),lv:lvs(fr),rw:`เปิดทาง เงิน ${f.need*FIX.pay}`,p:()=>PINS.findIndex((_,i)=>exitsTo(G,i).includes(nw))})}
 for(const f of G.fixes||[])L.push({id:'fix-'+f.k+f.p,on:+!!f.by[S.i],g:'ช่วยชาวบ้าน',t:'ซ่อมบ้าน',c:f.n,need:f.need,k:f.k,at:cityN(f.k),lv:'1',rw:`เงิน ${(f.need-f.n)*FIX.pay+(f.by[S.i]||0)*FIX.pay}`,p:()=>f.p});
 return L}
const goalNow=(G,S)=>{const L=goalsOf(G,S);return L.find(g=>g.id===S.goal)||L.find(g=>g.on)||null};
// หมุดที่ลูกศรชี้ในเมืองที่อยู่: เป้าหมายอยู่เมืองอื่น = ปากทางไปเมืองนั้น
function goalPin1(G,S,g=goalNow(G,S)){if(!g)return null;if(g.k&&g.k!==G.map){const k=wayG(G,G.map,g.k);if(!k||stormAt(G)===k)return null;const i=PINS.findIndex((_,i)=>exitsTo(G,i).includes(k));return i<0?null:i}const p=g.p();return p==null||p===S.pos?null:p}
// ทางเดินสั้นที่สุดจาก a ไป b (ไม่ผ่านปากทางที่ปิด)
function pathTo(G,a,b){if(shut(b))return null;const pv={[a]:a},q=[a];while(q.length){const x=q.shift();if(x===b){const r=[b];while(r[0]!==a)r.unshift(pv[r[0]]);return r}for(const y of NEAR[x])if(pv[y]===undefined&&!shut(y))if(y===b||!exitsTo(G,y).length){pv[y]=x;q.push(y)}}return null}
