// หน้าจอโหมด 4 คน (เครื่องเดียว ส่งต่อกัน) · เซฟ 'pinquest_party_v1' · กติกาอยู่ใน party.js
let RUN=0;const CANCEL={},PKEY='pinquest_party_v1';
const esc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const CKEY='pinquest_camp_v1',pcol=q=>G&&isCamp(G)?TEAMS[q.team][1]:G&&G.mode==='team'||!G&&setup.mode==='team'?['#e8324f','#1f6fd6'][q.i%2]:['#e8324f','#1f6fd6','#1d8f78','#8a4bd6'][q.i];
const pno=q=>`<span class="pn" style="background:${pcol(q)}">${q.i+1}</span>`,pname=q=>`${pno(q)} ${esc(q.name)}`;
const portrait=q=>`<div class="face">${hero(q)}</div>`;
const loadParty=()=>{try{const g=JSON.parse(localStorage.getItem(PKEY));if(!g||g.v!==2)return null;g.players.forEach(migrate);return g}catch{return null}},hasParty=()=>{const g=loadParty();return!!g&&!g.over};
const pw=async ms=>{const r=RUN;await wait(S&&S.bot?ms*(G&&isCamp(G)?.5:.65):ms);if(r!==RUN)throw CANCEL};
const flow=f=>(...a)=>{(async()=>f(...a))().catch(e=>{if(e!==CANCEL)throw e})};
const MODES={ffa:['ไม่มีทีม สู้กันได้','ใครดีใครได้ ล้มมอนสเตอร์แล้วดวลกันต่อ'],peace:['ไม่มีทีม สู้กันไม่ได้','ช่วยกันตีมอนสเตอร์ แข่งกันที่คะแนน'],team:['ทีม 2 ต่อ 2','คนที่ 1, 3 เจอกับ 2, 4 รวมคะแนนทีม']};
let setup={mode:'ffa',list:[['war',0],['pri',10],['thf',3],['mag',6]].map(([c,k],i)=>({i,name:'ผู้เล่น '+(i+1),cls:c,look:{c:k},bot:i>0}))};
// ---- ตั้งค่า ----
function party(){edit=-1;$('hud').innerHTML='';$('modal').innerHTML='';$('scr').innerHTML=`<div class="setup"><div class="page"><div class="row sb"><button data-a="title">กลับ</button><h2>เล่น 4 คน</h2><span></span></div><div class="mode">${Object.entries(MODES).map(([k,m])=>`<button data-a="pmode" data-k="${k}" class="${setup.mode===k?'on':''}">${m[0]}<small>${m[1]}</small></button>`).join('')}</div>
 ${setup.list.map((q,i)=>`<div class="pl">${portrait(q)}<div>${pno(q)} <small>${CLASSES[q.cls].n}</small><input id="pname-${i}" data-n="${i}" maxlength="10" value="${esc(q.name)}" aria-label="ชื่อผู้เล่น ${i+1}" autocomplete="off"></div><button data-a="pedit" data-n="${i}">แต่ง</button><button data-a="pbot" data-n="${i}" class="${q.bot?'':'yel2'}">${q.bot?'บอท':'คน'}</button></div>`).join('')}
 <p class="ctr"><small>จบเมื่อล้มบอส หรือครบ ${PARTY.rounds} รอบ คะแนนมากสุดชนะ</small></p><button class="go wide" data-a="pstart">เริ่มเกม</button></div></div>`}
document.addEventListener('input',e=>{if(e.target.id.startsWith('pname-'))setup.list[+e.target.dataset.n].name=e.target.value.trim()||'ผู้เล่น '+(+e.target.dataset.n+1)});
// ---- แถบคะแนนและป้ายศึก ----
const cloudIc='<svg viewBox="0 0 24 18" class="cl" aria-label="จุดปีศาจที่เหลือ"><path d="M6 16a5 5 0 0 1-.5-10A7 7 0 0 1 19 7.5 4.4 4.4 0 0 1 18.5 16Z" fill="#b06bff"/></svg>';
const chips=()=>`<div class="chips"><span>${isCamp(G)?G.bossPin!=null?'บอส!':cloudIc+G.dark.length:G.round+'/'+PARTY.rounds}</span>${G.players.map(q=>`<button data-a="pscore" class="${q===S?'now':''}" aria-label="คะแนน ${esc(q.name)}">${pno(q)}${isCamp(G)?'Lv'+q.lv:score(q)}</button>`).join('')}</div>`;
function drawFights(){$('fights').innerHTML=G?Object.keys(G.fights).map(p=>`<g transform="translate(${PINS[p][0]} ${PINS[p][1]+50})"><g class="war"><rect x="-44" y="-17" width="88" height="34" rx="12"/><text y="8" text-anchor="middle">ต่อสู้</text></g></g>`).join(''):''}
const row=(q,extra,v)=>`<div class="rank">${pno(q)}${portrait(q)}<div><h3>${esc(q.name)}</h3><small>${extra}</small></div><b>${v}</b></div>`;
const teams=()=>G.mode==='team'?`<div class="row">${[0,1].map(t=>`<b class="grow ctr" style="background:${['#e8324f','#1f6fd6'][t]};color:#fff;border-radius:12px;padding:8px">ทีม${['แดง','น้ำเงิน'][t]} ${teamScore(G,t)}</b>`).join('')}</div>`:'';
const pscore=()=>isCamp(G)?campScore():sheet(`<h2>คะแนน รอบ ${G.round}/${PARTY.rounds}</h2>${teams()}${ranking(G).map(q=>row(q,`เลเวล ${q.lv} · เลือด ${q.hp}/${maxHp(q)}`,score(q))).join('')}<small>มอนสเตอร์ 10-30 และบอส ${PARTY.ptsBoss} แบ่งตามดาเมจ · ล้มผู้เล่น +${PARTY.ptsPvp} · เลเวลละ ${PARTY.ptsLv} · แพ้ −${PARTY.ptsDown} · เลือดบอสเหลือ ${G.bossHp}</small><button class="go" data-a="close">กลับ</button>`);
// ---- รอบการเล่น ----
const pTurn=flow(async()=>{RUN++;S=G.players[G.cur];document.body.classList.add('pt');if(G.over)return isCamp(G)?campOver():pOver();face=S.roll||0;say='';$('scr').innerHTML='';showMap();if(G.stage==='land')return pLand();
 if(isCamp(G)&&!G.met)return campMeet();if(isCamp(G)&&G.announce)return campBoss();
 if(!S.bot&&isCamp(G)&&humans1()){toast('ตาของ '+S.name);return pReady()}
 if(!S.bot)return sheet(`<div class="ctr"><p>รอบ ${isCamp(G)?G.round:G.round+'/'+PARTY.rounds}</p><h2>ตาของ ${pname(S)}</h2></div><div class="doll">${hero(S)}</div>${myFight(G,S)?'<p class="ctr">คุณยังติดศึกอยู่ที่จุดนี้</p>':''}<button class="go wide" data-a="pready">พร้อมแล้ว</button>`);
 busy=true;hud();toast('ตาของ '+S.name);await pw(650);botPrep(S);token();let f=myFight(G,S);if(f&&!f.mon&&!botDuels(G,S))f=null;if(f)return pFight();
 const n0=spin7();await spinWalk(n0,900);await pw(1);face=n0;if(!n0){const h=restZero(S);store();hud();toast(S.name+' ได้ 0 '+(h?'พักฟื้นเลือด +'+h:'อยู่ที่เดิม'));await pw(1000);return pEnd()}const path=botPlan(G,S,face);for(let i=2;i<=path.length;i++){plan=path.slice(0,i);hud();fit(plan);await pw(170)}await pw(350);busy=false;walk(true)});
function pReady(){$('modal').innerHTML='';const f=myFight(G,S);if(f&&f.mon)return pFight();if(f)return sheet(`<div class="ctr"><h2>คู่แข่งอยู่ตรงหน้า!</h2><p>${rivals(G,f,S.i).map(i=>`${pname(G.players[i])} เลือด ${G.players[i].hp}`).join('<br>')}</p></div><button class="go wide" data-a="pduel">สู้ต่อ</button><button class="wide" data-a="pflee">หมุนวงล้อเดินหนี</button>`);if(S.roll)startPlan();else hud()}
const pLand=flow(async()=>{const k=arrive(G);hud();if(k==='fight')return pFight();if(k==='shop'){if(!S.bot)return shop();const g=botShop(S);token();toast(S.name+': '+(g.join(', ')||'แวะดูของในร้าน'));await pw(1500);return pEnd()}
 if(k==='dig'){if(!S.bot){S.ev='dig';return landed()}const g=dig(S);if(g.item)S.own.push(g.item);botPrep(S);token();toast(S.name+' ขุดเจอ '+(g.item?ITEMS[g.item].n:g.gold?g.gold+' เหรียญ':g.potion?'ยาฟื้นเลือด':'ความว่างเปล่า'));await pw(1500);return pEnd()}
 toast(k==='sealed'?'เมฆดำปิดปราสาทอยู่ เคลียร์จุดปีศาจให้ครบก่อน':k==='clear'?'ทางโล่ง ไม่เจอมอนสเตอร์':k==='dug'?'จุดนี้เพิ่งขุดไป ยังไม่มีของ':isCamp(G)?G.homes&&G.homes[S.pos]!=null?'จุดเกิดทีม'+TEAMS[G.homes[S.pos]][0]+' เขตปลอดภัย':'กลับมาที่จุดเริ่ม':'กลับมาที่เรือ');await pw(1000);pEnd()});
function pEnd(){if(!G)return;S.ev=null;plan=null;busy=false;nextTurn(G);store();pTurn()}
// ---- ฉากต่อสู้ ----
let answer=null;const ask=()=>new Promise(r=>answer=r);
const pz4=()=>{const f=myFight(G,S);return f&&f.mon&&(!isCamp(G)||S.pos===MAP.boss)?zoneNow(f.mon):PINS[S.pos][3]},allies=f=>{const a=f.in.filter(i=>i!==S.i);return a.length?`<p class="ctr"><small>ร่วมศึก: ${a.map(i=>pname(G.players[i])).join(' ')}</small></p>`:''};
const askAct=async(q,ph,d,boss)=>{let i;do i=await ask();while(!canAct(q,ph,i,boss));return i};
const pFight=flow(async()=>{busy=true;const f=myFight(G,S);if(!f)return pEnd();if(!S.bot)hush();if(!f.mon)return quickOK(f)?quickDuel(f):pDuel(f);if(quickOK(f))return quickMon(f);const b=f.mon,m=MON[b.id],nm=esc(S.name),base=()=>({party:1,z:pz4(),L:sideS(S,pname(S)),R:sideM(b)}),first=goesFirst(S,foeFighter(b));
 scn({...base(),blue:!first,title:`${first?nm:m.n} เร็วกว่า ได้บุกก่อน`,sub:`<span>${m.hint}</span>`,acts:allies(f)});await pw(S.bot?700:1100);
 for(const ph of first?['atk','def']:['def','atk']){const at=ph==='atk',B=base(),t=at?`${nm} บุก เลือกท่าโจมตี`:`${m.n}บุก เลือกท่ารับ`;
  scn({...B,blue:!at,title:t,sub:`<span>${S.bot?nm+' กำลังเลือก':m.hint}</span>`,acts:S.bot?'':actBtns(S,foeFighter(b),at,'phand',m.boss)});if(S.bot)await pw(700);
  const i=S.bot?botHand(S,b,ph):await askAct(S,ph,0,m.boss),r=strikeMon(G,f,S,ph,i),dead=b.hp<=0;
  await clash({...B,blue:!at,title:at?nm+' บุก':m.n+'บุก',res:tell(r,at?nm:m.n,at?m.n:nm)},r,at,picks(r,at,{S,f:B.L.f},{f:B.R.f}),{L:sideS(S,pname(S)),R:sideM(b)},pw);
  if(r.wake)toast(m.n+'ฟื้นเลือด '+r.wake+' และเปลี่ยนนิสัย');
  if(r.fled)return pMsg(`${nm} หนีพ้นแล้ว`,'ออกจากศึก อยู่ที่จุดเดิม ตาหน้าเดินต่อได้');if(dead)return pWon(monDown(G,f,S),f);
  if(S.hp<=0){playerDown(G,S);return pMsg(`${nm} แพ้${m.n}`,isCamp(G)?'กลับไปจุดเริ่มต้น เลือดเต็ม เลเวลและของยังอยู่ครบ':`กลับไปที่เรือ เลือดเต็ม · คะแนน −${PARTY.ptsDown}`)}}
 scn({...base(),title:'จบเทิร์น',sub:'<span>ศึกยังไม่จบ จะสู้ต่อในตาหน้า</span>'});await pw(900);pEnd()});
// ดวลผู้เล่น: เลือกท่าบุกและท่ารับในคราวเดียว จะได้ส่งเครื่องแค่ครั้งเดียว
let two=null;const pTwo=()=>{const q=G.players[two.q],d=fighter(G.players[two.d]),part=k=>actBtns(q,d,k==='atk',k==='atk'?'pta':'ptd',0).replace(new RegExp(`data-n="${two[k]}"`),'$& class="on"');
 $('hud').innerHTML='';$('modal').innerHTML='';$('scr').innerHTML=`<div class="setup"><div class="page two"><h2 class="ctr">${pname(q)} เลือก 2 ท่า</h2><p class="ctr">อย่าให้คู่แข่งเห็นหน้าจอ</p>${cmpHTML(fighter(q),d)}<h3>ตอนบุก</h3>${part('atk')}<h3>ตอนรับ</h3>${part('def')}<button class="go wide" data-a="ptok" ${two.atk==null||two.def==null?'disabled':''}>ยืนยัน</button></div></div>`};
const choose2=async(q,d)=>{hush();if(q.bot)return{atk:botHand(q,null,'atk',d),def:botHand(q,null,'def',d)};two={q:q.i,d:d.i};pTwo();return ask()};
const pass=async q=>{$('scr').innerHTML='<div class="setup"></div>';sheet(`<div class="ctr"><h2>ส่งเครื่องให้ ${pname(q)}</h2><p>เลือกท่าดวลโดยไม่ให้อีกฝ่ายเห็น</p></div><button class="go wide" data-a="phand" data-n="0">รับเครื่องแล้ว</button>`);await ask()};
async function pDuel(f){const rs=rivals(G,f,S.i).map(i=>G.players[i]).sort((a,b)=>a.hp-b.hp);let q=rs[0];if(!S.bot&&rs.length>1){sheet(`<h2 class="ctr">เลือกคู่ต่อสู้</h2>${rs.map((x,i)=>`<button data-a="phand" data-n="${i}">${pname(x)} เลือด ${x.hp}/${maxHp(x)}</button>`).join('')}`);q=rs[await ask()]}
 const base=()=>({party:1,z:pz4(),L:sideS(S,pname(S)),R:sideS(q,pname(q))}),mine=goesFirst(S,fighter(q)),n1=esc(S.name),n2=esc(q.name);scn({...base(),blue:!mine,title:`${n1} ดวลกับ ${n2}`,sub:`<span>${mine?n1:n2} เร็วกว่า ได้บุกก่อน</span>`});await pw(1200);
 if(S.bot&&!q.bot&&!humans1())await pass(q);const c1=await choose2(S,q);if(!S.bot&&!q.bot)await pass(q);const c2=await choose2(q,S);
 for(const my of[mine,!mine]){const A=my?S:q,D=my?q:S,B=base(),r=strikePlayer(G,A,(my?c1:c2).atk,D,(my?c2:c1).def),nA=esc(A.name),nD=esc(D.name);
  await clash({...B,blue:!my,title:nA+' บุก',res:tell(r,nA,nD)},r,my,picks(r,my,{S,f:B.L.f},{S:q,f:B.R.f}),{L:sideS(S,pname(S)),R:sideS(q,pname(q))},pw);
  if(r.fled)return pMsg(`${nD} หนีพ้นแล้ว`,'ออกจากศึก อยู่ที่จุดเดิม');
  for(const[l,w]of[[D,A],[A,D]])if(l.hp<=0){const g=playerDown(G,l,w).gold;return pMsg(`${esc(w.name)} ชนะ ${esc(l.name)}!`,isCamp(G)?`ได้ ${coin}${g} · ${esc(l.name)} กลับไปจุดเริ่มต้น`:`คะแนน +${PARTY.ptsPvp} ได้ ${coin}${g} · ${esc(l.name)} กลับไปที่เรือ คะแนน −${PARTY.ptsDown}`)}}
 scn({...base(),title:'จบเทิร์น',sub:'<span>ยังไม่มีใครล้ม</span>'});await pw(900);pEnd()}
const humans1=()=>G.players.filter(q=>!q.bot).length===1;
async function pMsg(h,t){$('scr').innerHTML='';busy=false;token();hud();store();beep(300,.5,'sawtooth',60);sheet(`<div class="ctr"><h2>${h}</h2><p>${t}</p></div>${S.bot?'':'<button class="go wide" data-a="pend">จบเทิร์น</button>'}`);if(S.bot){await pw(3000);pEnd()}}
async function pWon(w,f){$('scr').innerHTML='';busy=false;if(S.bot)botPrep(S);token();follow(false);hud();store();beep(520,.4,'triangle',1040);const duel=G.fights[S.pos]===f;
 sheet(`<div class="ctr"><h2>ล้ม${MON[w.id].n}ได้!</h2>${w.dark?`<p><b class="hi">เคลียร์จุดปีศาจแล้ว ${G.dark.length?'เหลืออีก '+G.dark.length+' จุด':'ครบทุกจุด!'}</b></p>`:''}</div>${w.out.sort((a,b)=>b.pts-a.pts).map(e=>row(G.players[e.i],`${coin}+${e.gold} · ประสบการณ์ +${e.xp}${e.lv?` · <b style="color:var(--blue)">เลเวล ${G.players[e.i].lv}!</b>`:''}`,isCamp(G)?e.pts?'+'+e.pts:'':'+'+e.pts)).join('')}${S.bot?'':boxHTML(w.box,'pend')}${duel&&!G.over?'<p class="ctr"><b>มอนสเตอร์หมดแล้ว ตาต่อไปผู้เล่นดวลกันได้!</b></p>':''}${S.bot?'':`${S.ap||canPath(S)?`<button class="go wide" data-a="pgrow">${canPath(S)?'เลื่อนขั้นอาชีพ':`อัพค่าพลัง ${S.ap} แต้ม`}</button>`:''}<button class="${S.ap||canPath(S)?'':'go '}wide" data-a="pend">จบเทิร์น</button>`}`);if(S.bot){await pw(3200);pEnd()}}
function pOver(){busy=false;$('toast').classList.remove('on');store();$('hud').innerHTML='';$('modal').innerHTML='';const R=ranking(G),t0=teamScore(G,0),t1=teamScore(G,1),head=G.mode==='team'?(t0===t1?'เสมอกัน!':`ทีม${t0>t1?'แดง':'น้ำเงิน'}ชนะ!`):score(R[0])===score(R[1])?'คะแนนเสมอกัน!':esc(R[0].name)+' ชนะ!';
 $('scr').innerHTML=`<div class="setup"><div class="page"><div class="ctr"><p>${G.over==='boss'?`ล้มยักษ์ได้ในรอบที่ ${G.round}`:`ครบ ${PARTY.rounds} รอบ ยักษ์ยังอยู่`}</p><h1>${head}</h1></div>${teams()}${R.map(q=>row(q,`เลเวล ${q.lv} · ปิดฉาก ${q.kills} · แพ้ ${q.deaths}`,score(q))).join('')}<button class="go wide" data-a="pagain">เล่นอีกครั้ง</button><button class="wide" data-a="title">กลับหน้าแรก</button></div></div>`}
const begin=()=>{edit=-1;G=newParty(setup.mode,setup.list);store();pTurn()};
Object.assign(ACT,{party,pmode:d=>{setup.mode=d.k;party()},pbot:d=>{const q=setup.list[d.n];q.bot=!q.bot;party()},pedit:d=>{edit=+d.n;look={...setup.list[edit].look};cls=setup.list[edit].cls;make()},pdone:()=>{Object.assign(setup.list[edit],{look:{c:look.c==null?CLASSES[cls].col:look.c},cls});party()},pstart:begin,
 pagain:()=>{setup={mode:G.mode,list:G.players.map(({i,name,cls,look,bot})=>({i,name,cls,look,bot}))};begin()},pcont:()=>{const g=loadParty();if(g){G=g;pTurn()}},pready:pReady,pduel:()=>{$('modal').innerHTML='';pFight()},pflee:()=>{leaveDuel(G,S);$('modal').innerHTML='';hud();if(S.roll)startPlan();else roll()},
 pend:()=>pEnd(),pscore,phand:d=>{const a=answer;answer=null;if(a)a(+d.n)},pta:d=>{if(!canAct(G.players[two.q],'atk',+d.n))return;two.atk=+d.n;pTwo()},ptd:d=>{two.def=+d.n;pTwo()},ptok:()=>{if(two.atk==null||two.def==null)return;const a=answer;answer=null;if(a)a({...two})}});
// ---- เนื้อเรื่อง 4 คนบนแผนที่ 3D (เซฟ 'pinquest_camp_v1') ----
const hush=()=>$('toast').classList.remove('on');
const loadCamp=()=>{const g=peek(CKEY);if(!g||g.v!==2||g.mode!=='camp'||!CITY3[g.map])return null;g.players.forEach(migrate);return g};
const campMap=async(k,t)=>{load3(t);try{await W3.load(k)}catch(e){console.warn(e);toast('เปิดแผนที่ 3D ไม่ได้ ตรวจอินเทอร์เน็ตแล้วลองใหม่');title();return false}useMap(k);W3.uy=0;return true};
async function campNew(list){G=null;if(!await campMap('lt3'))return;G=newCamp(list,'lt3');S=G.players[0];store();pTurn()}
async function campGo(g){if(!await campMap(g.map))return;G=g;S=G.players[G.cur];if(!G.dark&&!G.over)seedDark(G);G.dark=G.dark||[];G.score=G.score||[0,0,0,0];BOSS=-1;pTurn()}
async function campNext(k){const g=G;G=null;S=null;if(!await campMap(k,'เดินทางไป'+CITIES[CITY3[k].city].n))return;G=g;enterCity(G,k);G.met=0;S=G.players[0];store();pTurn()}
const teamTag=t=>`<b class="ttag" style="--c:${TEAMS[t][1]}">ทีม${TEAMS[t][0]}</b>`,oneTeam=()=>G.players.every(q=>q.team===G.players[0].team);
const byTeam=f=>TEAMS.map((_,t)=>{const a=G.players.filter(q=>q.team===t);return a.length?`<div class="tgrp">${teamTag(t)}${a.map(f).join('')}</div>`:''}).join('');
// เปิดตัวทั้ง 4 คน (คอมที่สุ่มไว้รู้ตอนนี้)
function campMeet(){busy=true;hush();sheet(`<div class="ctr"><h2>${MAP.city.n}</h2><p>${oneTeam()?'ทุกคนอยู่ทีมเดียวกัน ช่วยกันเคลียร์เมือง':'ทีมที่คะแนนมากสุดชนะเมืองนี้'}</p></div><div class="meet">${G.players.map(q=>`<div style="--c:${pcol(q)}">${hero(q)}<b>${pno(q)}${esc(q.name)}</b><small>${clsName(q)}${q.bot?' · Computer':''}</small></div>`).join('')}</div><p class="ctr"><small>เมฆดำคลุมปราสาทไว้ กำจัดจุดปีศาจให้ครบ ${CAMP.dark} จุด แล้วบุกเข้าปราสาทไปสู้กับ${MON[MAP.mon].n} ล้มได้รับเงินรางวัลและไปเมืองถัดไป${G.homes?' · แต่ละทีมเกิดคนละจุด แพ้จะกลับมาที่นั่น':''}</small></p><button class="go wide" data-a="campmet">เริ่มเดิน</button>`)}
// ปราสาทเปิดหลังเคลียร์จุดปีศาจครบ: พากล้องไปดู
function campBoss(){busy=true;hush();hud();const p=PINS[G.bossPin];setCam(p[0],p[1]+150,.85);beep(70,1.3,'sawtooth',45);sheet(`<div class="ctr"><h2>ปราสาทเปิดแล้ว!</h2><p>กำจัดจุดปีศาจครบทุกจุด บุกเข้าปราสาทไปสู้กับ${MON[MAP.mon].n}ได้เลย</p></div><button class="go wide" data-a="campseen">ไปกันเลย</button>`)}
const scoreRows=()=>teamsOf(G).map(t=>`<div class="tgrp"><div class="row sb">${teamTag(t)}<b class="tsc">${G.score[t]} คะแนน</b></div>${G.players.filter(q=>q.team===t).map(q=>row(q,G.over?`ล้มศัตรู ${q.kills} · แพ้ ${q.deaths}`:`${clsName(q)} · เลือด ${q.hp}/${maxHp(q)}`,'Lv'+q.lv)).join('')}${G.over?`<p class="prize">เงินรางวัลคนละ ${coin}${CAMP.prize[teamsOf(G).indexOf(t)]}</p>`:''}</div>`).join('');
const winsRow=()=>oneTeam()?'':`<p class="ctr">เมืองที่ชนะแล้ว: ${TEAMS.map((t,i)=>G.players.some(q=>q.team===i)?t[0]+' '+G.wins[i]:'').filter(Boolean).join(' · ')}</p>`;
const campScore=()=>sheet(`<h2>${MAP.city.n} รอบ ${G.round}</h2><p>${G.bossPin!=null?`เลือด${MON[MAP.mon].n}เหลือ ${G.bossHp}/${bossMax(G)}`:`จุดปีศาจเหลือ ${G.dark.length} จาก ${CAMP.dark} จุด`}</p>${scoreRows()}<p class="ctr"><small>จุดปีศาจ ${CAMP.pts[0]} คะแนน บอส ${CAMP.pts[1]} คะแนน แบ่งตามดาเมจที่ทำ</small></p>${winsRow()}<button class="go" data-a="close">กลับ</button>`);
function campOver(){busy=false;hush();store();W3.sync([]);$('hud').innerHTML=$('scr').innerHTML='';const c=nextCity(),one=oneTeam();sheet(`<div class="ctr"><h2>${one?'ผ่านเมืองแล้ว!':`ทีม${TEAMS[G.winTeam][0]}ชนะ!`}</h2><p>${MAP.win} ในรอบที่ ${G.round}${MAP.city.after?'<br>'+MAP.city.after:''}</p></div>${scoreRows()}${winsRow()}${c.map?`<button class="go wide" data-a="campnext">เดินทางไป${c.n}ด้วยกัน</button>`:`<p class="ctr">เส้นทางไป${c.n}เปิดแล้ว เมืองนี้กำลังสร้าง</p><button class="go wide" data-a="campagain">เล่น${MAP.city.n}อีกครั้ง</button>`}<button class="wide" data-a="title">กลับหน้าแรก</button>`)}
// ศึกที่มีแต่คอม (ไม่ใช่บอส): คิดผลทันที ไม่ให้ผู้เล่นนั่งรอ
const quickOK=f=>isCamp(G)&&S.bot&&f.in.every(i=>G.players[i].bot)&&!(f.mon&&MON[f.mon.id].boss);
async function quickEnd(t){busy=true;token();hud();store();toast(t);await pw(2200);pEnd()}
function quickMon(f){const b=f.mon,m=MON[b.id],n=S.name;for(const ph of goesFirst(S,foeFighter(b))?['atk','def']:['def','atk']){const r=strikeMon(G,f,S,ph,botHand(S,b,ph));if(r.fled)return quickEnd(n+' หนี'+m.n+'พ้นแล้ว');if(b.hp<=0){const lv=S.lv,dk=monDown(G,f,S).dark;const up=S.lv>lv;for(const q of G.players)if(q.bot)botPrep(q);return quickEnd(`${n} ${dk?'เคลียร์จุดปีศาจ':`ล้ม${m.n}ได้`}${up?' เลเวล '+S.lv:''}`)}if(S.hp<=0){playerDown(G,S);return quickEnd(`${n} แพ้${m.n} กลับจุดเริ่มต้น`)}}return quickEnd(`${n} กำลังสู้กับ${m.n} เลือดเหลือ ${b.hp}`)}
function quickDuel(f){const q=rivals(G,f,S.i).map(i=>G.players[i]).sort((a,b)=>a.hp-b.hp)[0];for(const[A,D]of goesFirst(S,fighter(q))?[[S,q],[q,S]]:[[q,S],[S,q]]){const r=strikePlayer(G,A,botHand(A,null,'atk',D),D,botHand(D,null,'def',A));if(r.fled)return quickEnd(D.name+' หนีพ้นแล้ว');for(const[l,w]of[[D,A],[A,D]])if(l.hp<=0){playerDown(G,l,w);return quickEnd(`${w.name} ชนะ ${l.name}!`)}}return quickEnd(`${S.name} ดวลกับ ${q.name} ยังไม่มีใครล้ม`)}
Object.assign(ACT,{campgo:()=>campGo(loadCamp()),campmet:()=>{G.met=1;store();$('modal').innerHTML='';busy=false;pTurn()},campseen:()=>{G.announce=0;store();$('modal').innerHTML='';busy=false;pTurn()},campnext:()=>campNext(nextCity().map),campagain:()=>campNext(G.map)});
// ---- บูต ----
useMap('isle');
const boot=d=>{S=d&&migrate(d.S)||loadSolo();if(S&&S.map==='earth')useMap('earth');if(S){cls=S.cls;look={...S.look}}follow(false);if(d&&d.G&&d.G.v===2){if(d.G.mode==='camp'){campGo(d.G)}else{G=d.G;pTurn()}}else if(d&&migrate(d.S))ACT.cont();else title()};
const hot=window.claude&&window.claude.hot;if(hot&&hot.snapshot)hot.snapshot(()=>G?{G}:S?{S}:{});if(hot&&hot.ready)hot.ready(boot);else boot(hot&&hot.data);
window.__pq={get S(){return S},get G(){return G},get plan(){return plan},get busy(){return busy},set(f){f(S);store();token();hud()}};
