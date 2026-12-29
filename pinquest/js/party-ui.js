// หน้าจอโหมด 4 คน (เครื่องเดียว ส่งต่อกัน) · เซฟ 'pinquest_party_v1' · กติกาอยู่ใน party.js
let RUN=0;const CANCEL={},PKEY='pinquest_party_v1';
const esc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const pcol=q=>G&&G.mode==='team'||!G&&setup.mode==='team'?['#e8324f','#1f6fd6'][q.i%2]:['#e8324f','#1f6fd6','#1d8f78','#8a4bd6'][q.i];
const pno=q=>`<span class="pn" style="background:${pcol(q)}">${q.i+1}</span>`,pname=q=>`${pno(q)} ${esc(q.name)}`;
const portrait=q=>`<div class="face">${hero({...q,showA:null,showD:null})}</div>`;
const loadParty=()=>{try{const g=JSON.parse(localStorage.getItem(PKEY));return g&&g.v===1?g:null}catch{return null}},hasParty=()=>{const g=loadParty();return!!g&&!g.over};
const pw=async ms=>{const r=RUN;await wait(S&&S.bot?ms*.65:ms);if(r!==RUN)throw CANCEL};
const flow=f=>(...a)=>{(async()=>f(...a))().catch(e=>{if(e!==CANCEL)throw e})};
const MODES={ffa:['ไม่มีทีม สู้กันได้','ใครดีใครได้ ล้มมอนสเตอร์แล้วดวลกันต่อ'],peace:['ไม่มีทีม สู้กันไม่ได้','ช่วยกันตีมอนสเตอร์ แข่งกันที่คะแนน'],team:['ทีม 2 ต่อ 2','คนที่ 1, 3 เจอกับ 2, 4 รวมคะแนนทีม']};
let setup={mode:'ffa',list:[['war',0,0,0],['arc',1,1,2],['mag',2,2,1],['war',1,0,0]].map(([c,h,b,l],i)=>({i,name:'ผู้เล่น '+(i+1),cls:c,look:{h,b,l},bot:i>0}))};
// ---- ตั้งค่า ----
function party(){edit=-1;$('hud').innerHTML='';$('modal').innerHTML='';$('scr').innerHTML=`<div class="setup"><div class="page"><div class="row sb"><button data-a="title">กลับ</button><h2>เล่น 4 คน</h2><span></span></div><div class="mode">${Object.entries(MODES).map(([k,m])=>`<button data-a="pmode" data-k="${k}" class="${setup.mode===k?'on':''}">${m[0]}<small>${m[1]}</small></button>`).join('')}</div>
 ${setup.list.map((q,i)=>`<div class="pl">${portrait(q)}<div>${pno(q)} <small>${CLASSES[q.cls].n}</small><input id="pname-${i}" data-n="${i}" maxlength="10" value="${esc(q.name)}" aria-label="ชื่อผู้เล่น ${i+1}" autocomplete="off"></div><button data-a="pedit" data-n="${i}">แต่ง</button><button data-a="pbot" data-n="${i}" class="${q.bot?'':'yel2'}">${q.bot?'บอท':'คน'}</button></div>`).join('')}
 <p class="ctr"><small>จบเมื่อล้มบอส หรือครบ ${PARTY.rounds} รอบ คะแนนมากสุดชนะ</small></p><button class="go wide" data-a="pstart">เริ่มเกม</button></div></div>`}
document.addEventListener('input',e=>{if(e.target.id.startsWith('pname-'))setup.list[+e.target.dataset.n].name=e.target.value.trim()||'ผู้เล่น '+(+e.target.dataset.n+1)});
// ---- แถบคะแนนและป้ายศึก ----
const chips=()=>`<div class="chips"><span>${G.round}/${PARTY.rounds}</span>${G.players.map(q=>`<button data-a="pscore" class="${q===S?'now':''}" aria-label="คะแนน ${esc(q.name)}">${pno(q)}${score(q)}</button>`).join('')}</div>`;
function drawFights(){$('fights').innerHTML=G?Object.keys(G.fights).map(p=>`<g transform="translate(${PINS[p][0]} ${PINS[p][1]+50})"><g class="war"><rect x="-44" y="-17" width="88" height="34" rx="12"/><text y="8" text-anchor="middle">ต่อสู้</text></g></g>`).join(''):''}
const row=(q,extra,v)=>`<div class="rank">${pno(q)}${portrait(q)}<div><h3>${esc(q.name)}</h3><small>${extra}</small></div><b>${v}</b></div>`;
const teams=()=>G.mode==='team'?`<div class="row">${[0,1].map(t=>`<b class="grow ctr" style="background:${['#e8324f','#1f6fd6'][t]};color:#fff;border-radius:12px;padding:8px">ทีม${['แดง','น้ำเงิน'][t]} ${teamScore(G,t)}</b>`).join('')}</div>`:'';
const pscore=()=>sheet(`<h2>คะแนน รอบ ${G.round}/${PARTY.rounds}</h2>${teams()}${ranking(G).map(q=>row(q,`เลเวล ${q.lv} · เลือด ${q.hp}/${maxHp(q)}`,score(q))).join('')}<small>มอนสเตอร์ 10-30 และบอส ${PARTY.ptsBoss} แบ่งตามดาเมจ · ล้มผู้เล่น +${PARTY.ptsPvp} · เลเวลละ ${PARTY.ptsLv} · แพ้ −${PARTY.ptsDown} · เลือดบอสเหลือ ${G.bossHp}</small><button class="go" data-a="close">กลับ</button>`);
// ---- รอบการเล่น ----
const pTurn=flow(async()=>{RUN++;S=G.players[G.cur];document.body.classList.add('pt');if(G.over)return pOver();fx={};face=S.roll||0;say='';$('scr').innerHTML='';showMap();if(G.stage==='land')return pLand();
 if(!S.bot)return sheet(`<div class="ctr"><p>รอบ ${G.round}/${PARTY.rounds}</p><h2>ตาของ ${pname(S)}</h2></div><div class="doll">${hero(S)}</div>${myFight(G,S)?'<p class="ctr">คุณยังติดศึกอยู่ที่จุดนี้</p>':''}<button class="go wide" data-a="pready">พร้อมแล้ว</button>`);
 busy=true;hud();toast('ตาของ '+S.name);await pw(650);botPrep(S);token();let f=myFight(G,S);if(f&&!f.mon&&!botDuels(G,S))f=null;if(f)return pFight();
 for(let i=0;i<5;i++){face=1+rnd(6);hud(true);await pw(80)}const path=botPlan(G,S,face);for(let i=2;i<=path.length;i++){plan=path.slice(0,i);hud();fit(plan);await pw(170)}await pw(350);busy=false;walk(true)});
function pReady(){$('modal').innerHTML='';const f=myFight(G,S);if(f&&f.mon)return pFight();if(f)return sheet(`<div class="ctr"><h2>คู่แข่งอยู่ตรงหน้า!</h2><p>${rivals(G,f,S.i).map(i=>`${pname(G.players[i])} เลือด ${G.players[i].hp}`).join('<br>')}</p></div><button class="go wide" data-a="pduel">สู้ต่อ</button><button class="wide" data-a="pflee">ทอยเต๋าเดินหนี</button>`);if(S.roll)startPlan();else hud()}
const pLand=flow(async()=>{const k=arrive(G);hud();if(k==='fight')return pFight();if(k==='shop'){if(!S.bot)return shop();const g=botShop(S);token();toast(S.name+': '+(g.join(', ')||'แวะดูของในร้าน'));await pw(1500);return pEnd()}
 if(k==='dig'){if(!S.bot){S.ev='dig';return landed()}const g=dig(S);if(g.item)S.own.push(g.item);botPrep(S);token();toast(S.name+' ขุดเจอ '+(g.item?ITEMS[g.item].n:g.gold?g.gold+' เหรียญ':'ยาฟื้นเลือด'));await pw(1500);return pEnd()}
 toast(k==='dug'?'จุดนี้เพิ่งขุดไป ยังไม่มีของ':'กลับมาที่เรือ');await pw(1000);pEnd()});
function pEnd(){if(!G)return;S.ev=null;plan=null;busy=false;nextTurn(G);store();pTurn()}
// ---- ฉากต่อสู้ ----
let answer=null;const ask=()=>new Promise(r=>answer=r);
const HN=i=>`<span class="h">${HANDS[i]}</span>`,TX={win:'ฝ่ายบุกชนะ! พลัง x2',draw:'เสมอ พลังปกติ',lose:'ฝ่ายบุกแพ้ พลังเหลือครึ่ง'};
function pScene(o){const R=o.mon?MON[o.mon.id]:null,q=o.foe,z=PINS[S.pos][3],box=(side,n,hp,mx)=>`<div class="who ${side}"><b>${n}</b><div class="bar"><i style="width:${pct(hp,mx)}"></i></div><small>${hp}/${mx}</small></div>`,f=G.fights[S.pos],al=f&&o.mon?f.in.filter(i=>i!==S.i):[];
 $('hud').innerHTML='';$('modal').innerHTML='';$('scr').innerHTML=`<div class="fight party"><div class="arena z${z}">${scene(z)}<div class="in">${box('l',pname(S),o.lh??S.hp,maxHp(S))}${R?box('r',R.n,o.rh??o.mon.hp,o.mon.max):box('r',pname(q),o.rh??q.hp,maxHp(q))}
 ${o.hands?`<div class="clash"><span>${HANDS[o.hands[0]]}</span><span>${HANDS[o.hands[1]]}</span></div>`:''}<div class="f l ${o.l||''}">${hero(S,o.la,o.ld)}</div><div class="f r ${o.r||''}">${R?foe(o.mon.id):hero(q,o.ra,o.rd)}</div>${o.dmg?`<div class="dmg" style="${o.dmg[0]==='r'?'right:22%':'left:20%'}">-${o.dmg[1]}</div>`:''}</div></div>
 <div class="pad"><div class="phase ${o.blue?'def':''}">${o.title}</div><div class="calc">${o.sub||''}</div>${o.info?`<div class="foeinfo">${o.info}</div>`:''}${o.cards||(al.length?`<p class="ctr"><small>ร่วมศึก: ${al.map(i=>pname(G.players[i])).join(' ')}</small></p>`:'')}</div></div>`}
const cardsOf=(S,K2)=>`<div class="cards">${S[K2].map((id,i)=>`<button data-a="phand" data-n="${i}">${HN(i)}${icon(id)}<small>${ITEMS[id].n}</small><b>${power(S,id)}</b></button>`).join('')}</div>`;
const plain=`<div class="hands">${HANDS.map((h,i)=>`<button data-a="phand" data-n="${i}">${h}</button>`).join('')}</div>`;
const shown=id=>id.startsWith('fist')?null:id;
// แสดงการแลกหมัด 1 ครั้ง: side = ฝ่ายที่โดน · res จากกติกา
async function pClash(b,side,h,res){const o={...b,...h,sub:`<b>${TX[res.r]}</b><span>${res.raw} − ป้องกัน ${res.def}${res.plus?` + ${res.plus}`:''}${b.mon?'':` แล้ว x${PARTY.duel}`} = โดน ${res.dmg}</span>`};const now=side==='r'?{rh:o.rh0}:{lh:o.lh0};
 pScene({...o,...now});beep(440,.06);await pw(600);pScene({...o,...now,[side==='r'?'l':'r']:side==='r'?'lunL':'lunR'});await pw(170);pScene({...o,[side]:'ouch',dmg:[side,res.dmg]});beep(res.r==='win'?160:260,.18,'sawtooth',70);await pw(1150)}
const pFight=flow(async()=>{busy=true;const f=myFight(G,S);if(!f)return pEnd();if(!f.mon)return pDuel(f);const m=MON[f.mon.id],b={mon:f.mon};let first=0;
 while(!first){pScene({...b,title:'เป่ายิ้งฉุบหาฝ่ายบุกก่อน',sub:S.bot?esc(S.name)+' กำลังเลือก':'ชนะ ได้บุกก่อน แล้วค่อยรับ<br>แพ้ ต้องรับก่อน แล้วค่อยบุก',cards:S.bot?'':plain});if(S.bot)await pw(600);const h=S.bot?rnd(3):await ask(),x=rnd(3);beep(440,.06);first=beats(h,x)?1:h===x?0:-1;
  pScene({...b,hands:[h,x],title:first?first>0?'ชนะ! ได้บุกก่อน':'แพ้ ต้องตั้งรับก่อน':'เสมอ ออกใหม่',blue:first<0});await pw(1000)}
 for(const ph of first>0?['atk','def']:['def','atk']){const at=ph==='atk',t=at?`${esc(S.name)} บุก เลือกท่าโจมตี`:`${m.n}บุก เลือกท่าป้องกัน`;
  pScene({...b,blue:!at,title:t,sub:m.hint,info:`<b>${at?'ศัตรูป้องกัน':'ศัตรูโจมตี'}</b>${(at?m.def:m.atk).map((v,i)=>`<span>${HANDS[i]} ${v}</span>`).join('')}`,cards:S.bot?'':cardsOf(S,at?'A':'D')});if(S.bot)await pw(700);
  const h=S.bot?botHand(S,f.mon,ph):await ask(),lh0=S.hp,rh0=f.mon.hp,res=strikeMon(G,f,S,ph,h),w=shown(S[at?'A':'D'][h]);
  await pClash({...b,blue:!at,title:t,lh0,rh0},at?'r':'l',{hands:[res.me,res.foe],la:at?w:S.showA,ld:at?S.showD:w},res);
  if(f.mon.hp<=0)return pWon(monDown(G,f,S),f);if(S.hp<=0){const n=S.name,k=m.n;playerDown(G,S);return pMsg(`${esc(n)} แพ้${k}`,`กลับไปที่เรือ เลือดเต็ม · คะแนน −${PARTY.ptsDown}`)}}
 pScene({...b,title:'จบเทิร์น',sub:'ศึกยังไม่จบ จะสู้ต่อในตาหน้า'});await pw(900);pEnd()});
// ดวลผู้เล่น: เลือกทั้ง 3 ท่าในคราวเดียว จะได้ส่งเครื่องแค่ครั้งเดียว
let three=null;const pThree=q=>{const row=(k,t,K2)=>`<h3>${t}</h3><div class="hands">${HANDS.map((h,i)=>`<button data-a="pthree" data-k="${k}" data-n="${i}" class="${three[k]===i?'on':''}">${h}${K2?`<small>${ITEMS[q[K2][i]].n} ${power(q,q[K2][i])}</small>`:''}</button>`).join('')}</div>`;
 $('hud').innerHTML='';$('modal').innerHTML='';$('scr').innerHTML=`<div class="setup"><div class="page three"><h2 class="ctr">${pname(q)} เลือก 3 ท่า</h2><p class="ctr">อย่าให้คู่แข่งเห็นหน้าจอ</p>${row('init','หาฝ่ายบุกก่อน')}${row('atk','ตอนบุก','A')}${row('def','ตอนรับ','D')}<button class="go wide" data-a="pthreeok" ${['init','atk','def'].every(k=>three[k]!=null)?'':'disabled'}>ยืนยัน</button></div></div>`};
const choose3=async q=>{if(q.bot)return{init:rnd(3),atk:botHand(q,null,'atk'),def:botHand(q,null,'def')};three={q:q.i};pThree(q);return ask()};
const pass=async q=>{$('scr').innerHTML='<div class="setup"></div>';sheet(`<div class="ctr"><h2>ส่งเครื่องให้ ${pname(q)}</h2><p>เลือกท่าดวลโดยไม่ให้อีกฝ่ายเห็น</p></div><button class="go wide" data-a="phand" data-n="0">รับเครื่องแล้ว</button>`);await ask()};
async function pDuel(f){const rs=rivals(G,f,S.i).map(i=>G.players[i]).sort((a,b)=>a.hp-b.hp);let q=rs[0];if(!S.bot&&rs.length>1){sheet(`<h2 class="ctr">เลือกคู่ต่อสู้</h2>${rs.map((x,i)=>`<button data-a="phand" data-n="${i}">${pname(x)} เลือด ${x.hp}/${maxHp(x)}</button>`).join('')}`);q=rs[await ask()]}
 const b={foe:q};pScene({...b,title:`${esc(S.name)} ดวลกับ ${esc(q.name)}`,sub:'เลือกท่าพร้อมกันโดยไม่เห็นกัน'});await pw(900);if(S.bot&&!q.bot)await pass(q);const c1=await choose3(S);if(!S.bot&&!q.bot)await pass(q);const c2=await choose3(q);
 const tie=c1.init===c2.init,mine=tie?Math.random()<.5:beats(c1.init,c2.init);pScene({...b,hands:[c1.init,c2.init],title:`${esc((mine?S:q).name)} ได้บุกก่อน`,sub:tie?'เสมอกัน สุ่มเหรียญตัดสิน':'',blue:!mine});await pw(1300);
 for(const my of[mine,!mine]){const A=my?S:q,D=my?q:S,ca=my?c1:c2,cd=my?c2:c1,lh0=S.hp,rh0=q.hp,res=strikePlayer(A,ca.atk,D,cd.def),wa=shown(A.A[ca.atk]),wd=shown(D.D[cd.def]);
  await pClash({...b,blue:!my,title:`${esc(A.name)} บุก`,lh0,rh0},my?'r':'l',my?{hands:[ca.atk,cd.def],la:wa,ld:S.showD,ra:q.showA,rd:wd}:{hands:[cd.def,ca.atk],la:S.showA,ld:wd,ra:wa,rd:q.showD},res);
  if(D.hp<=0){const g=playerDown(G,D,A).gold;return pMsg(`${esc(A.name)} ชนะ ${esc(D.name)}!`,`คะแนน +${PARTY.ptsPvp} ได้ ${coin}${g} · ${esc(D.name)} กลับไปที่เรือ คะแนน −${PARTY.ptsDown}`)}}
 pScene({...b,title:'จบเทิร์น',sub:'ยังไม่มีใครล้ม'});await pw(900);pEnd()}
const humans=()=>G.players.some(q=>!q.bot);
async function pMsg(h,t){$('scr').innerHTML='';busy=false;token();hud();store();beep(300,.5,'sawtooth',60);sheet(`<div class="ctr"><h2>${h}</h2><p>${t}</p></div>${S.bot?'':'<button class="go wide" data-a="pend">จบเทิร์น</button>'}`);if(S.bot){await pw(3000);pEnd()}}
async function pWon(w,f){$('scr').innerHTML='';busy=false;if(S.bot)botPrep(S);token();follow(false);hud();store();beep(520,.4,'triangle',1040);const duel=G.fights[S.pos]===f;
 sheet(`<div class="ctr"><h2>ล้ม${MON[w.id].n}ได้!</h2></div>${w.out.sort((a,b)=>b.pts-a.pts).map(e=>row(G.players[e.i],`${coin}+${e.gold} · ประสบการณ์ +${e.xp}${e.lv?` · <b style="color:var(--blue)">เลเวล ${G.players[e.i].lv}!</b>`:''}`,'+'+e.pts)).join('')}${w.item?`<div class="item">${pic(w.item)}${info(w.item)}${S.bot?'':`<button class="yel" data-a="wearnow" data-i="${w.item}" data-n="pend">ใส่เลย</button>`}</div>`:''}${duel&&!G.over?'<p class="ctr"><b>มอนสเตอร์หมดแล้ว ตาต่อไปผู้เล่นดวลกันได้!</b></p>':''}${S.bot?'':'<button class="go wide" data-a="pend">จบเทิร์น</button>'}`);if(S.bot){await pw(3200);pEnd()}}
function pOver(){busy=false;$('toast').classList.remove('on');store();$('hud').innerHTML='';$('modal').innerHTML='';const R=ranking(G),t0=teamScore(G,0),t1=teamScore(G,1),head=G.mode==='team'?(t0===t1?'เสมอกัน!':`ทีม${t0>t1?'แดง':'น้ำเงิน'}ชนะ!`):score(R[0])===score(R[1])?'คะแนนเสมอกัน!':esc(R[0].name)+' ชนะ!';
 $('scr').innerHTML=`<div class="setup"><div class="page"><div class="ctr"><p>${G.over==='boss'?`ล้มยักษ์ได้ในรอบที่ ${G.round}`:`ครบ ${PARTY.rounds} รอบ ยักษ์ยังอยู่`}</p><h1>${head}</h1></div>${teams()}${R.map(q=>row(q,`เลเวล ${q.lv} · ปิดฉาก ${q.kills} · แพ้ ${q.deaths}`,score(q))).join('')}<button class="go wide" data-a="pagain">เล่นอีกครั้ง</button><button class="wide" data-a="title">กลับหน้าแรก</button></div></div>`}
const begin=()=>{edit=-1;G=newParty(setup.mode,setup.list);store();pTurn()};
Object.assign(ACT,{party,pmode:d=>{setup.mode=d.k;party()},pbot:d=>{const q=setup.list[d.n];q.bot=!q.bot;party()},pedit:d=>{edit=+d.n;look={...setup.list[edit].look};cls=setup.list[edit].cls;make()},pdone:()=>{Object.assign(setup.list[edit],{look:{...look},cls});party()},pstart:begin,
 pagain:()=>{setup={mode:G.mode,list:G.players.map(({i,name,cls,look,bot})=>({i,name,cls,look,bot}))};begin()},pcont:()=>{const g=loadParty();if(g){G=g;pTurn()}},pready:pReady,pduel:()=>{$('modal').innerHTML='';pFight()},pflee:()=>{leaveDuel(G,S);$('modal').innerHTML='';hud();if(S.roll)startPlan();else roll()},
 pend:()=>pEnd(),pscore,phand:d=>{const a=answer;answer=null;if(a)a(+d.n)},pthree:d=>{three[d.k]=+d.n;pThree(G.players[three.q])},pthreeok:()=>{const a=answer;answer=null;if(a)a({...three})}});
// ---- บูต ----
useMap('isle');
const boot=d=>{S=d&&d.S||loadSolo();if(S&&S.map==='earth')useMap('earth');if(S){if(!S.map)look={...S.look};cls=S.cls;fx={a:S.showA,d:S.showD}}follow(false);if(d&&d.G){G=d.G;pTurn()}else if(d&&d.S)ACT.cont();else title()};
const hot=window.claude&&window.claude.hot;if(hot&&hot.snapshot)hot.snapshot(()=>G?{G}:S?{S}:{});if(hot&&hot.ready)hot.ready(boot);else boot(hot&&hot.data);
window.__pq={get S(){return S},get G(){return G},get plan(){return plan},get busy(){return busy},set(f){f(S);store();token();hud()}};
