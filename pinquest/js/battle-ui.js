// หน้าจอต่อสู้ อัพค่าพลัง และเลือกสาย (ใช้ร่วมกันทั้งเล่นคนเดียวและ 4 คน)
const AI=(b,v='0 0 100 100')=>`<svg viewBox="${v}" class="ic" aria-hidden="true">${b}</svg>`;
const ART_A={crit:AI(P('M50 4L61 32 92 20 74 47 98 62 68 66 70 96 50 74 30 96 32 66 2 62 26 47 8 20 39 32Z','#ffc21f')+P('M50 32L57 47 72 50 60 60 63 76 50 67 37 76 40 60 28 50 43 47Z','#e8324f','stroke-width="3"')),
 magic:AI(`<circle cx="50" cy="50" r="40" fill="#7a5be0" ${o}/><circle cx="50" cy="50" r="24" fill="#bfa8ff"/>`+P('M50 22L56 44 78 50 56 56 50 78 44 56 22 50 44 44Z','#fff','stroke-width="3"')),
 back:AI(L('M22 62A32 32 0 1 1 74 74',K,20)+L('M22 62A32 32 0 1 1 74 74','#ff9a2e',10)+P('M4 54L24 84 44 56Z','#ff9a2e')),
 flee:AI(P('M34 14H62V50Q84 54 90 66V80H34Z','#8a5a34')+P('M30 78H92V90H30Z','#fff')+L('M8 34H24M4 52H22M10 70H24',K,6))};
const wpnOf=S=>icon(S.showA),skIcon={war:()=>icon('sword3'),pri:()=>AI(`<circle cx="50" cy="50" r="42" fill="#ffc21f" ${o}/>`+P('M42 20H58V40H78V56H58V82H42V56H22V40H42Z','#fff')),thf:()=>icon('dagger3'),mag:()=>AI(P('M56 4L18 56H46L36 96 82 40H54L70 4Z','#7a5be0'))};
const actIcon=(S,at,i)=>at?[()=>wpnOf(S),()=>ART_A.magic,()=>ART_A.crit,()=>skIcon[S.cls]()][i]():[()=>icon(S.cls==='war'?S.showD:'shield1'),()=>icon('ward2'),()=>ART_A.back,()=>ART_A.flee][i]();
const foeIcon=(at,i)=>at?[icon('sword1'),ART_A.magic,ART_A.crit,skIcon.mag()][i]:[icon('shield1'),icon('ward2'),ART_A.back,ART_A.flee][i];
const actName=(f,at,i)=>at?i===3&&f.sk?f.sk.n:ATK[i]:DEF[i];
// ตาราง 4 ค่าเทียบกัน ฝ่ายที่สูงกว่าเป็นตัวหนา
const cmpHTML=(a,b)=>`<div class="cmp">${['at','df','mg','sp'].map(k=>`<div><span class="${a[k]>b[k]?'up':''}">${a[k]}</span><small>${STAT[k].n}</small><span class="${b[k]>a[k]?'up':''}">${b[k]}</span></div>`).join('')}</div>`;
// ปุ่มต่อสู้ 4 ปุ่ม: a ผู้กด · d อีกฝ่าย · ตัวเลขคือค่าประมาณเมื่ออีกฝ่ายกันผิดแบบถึงกันถูกแบบ
function actBtns(S,d,at,act,boss,extra=''){const a=fighter(S),rg=x=>{const v=[0,1].map(y=>Math.round(blow(a,d,x,y).dmg*(x===2?1/blow(a,d,x,y).c:1))).sort((p,q)=>p-q);return v[0]+'–'+v[1]},p=Math.round(critOf(a,d)*100),b=fleeBonus(a,d),e=fleeBonus(d,a);
 const sub=at?[rg(0),rg(1),`${p}% · ${rg(2)}`,S.fs.cd?`รออีก ${S.fs.cd} ครั้ง`:rg(3)]:['กันปกติ คริ','กันเวท','สวนโจมตีปกติ',boss?'หนีบอสไม่ได้':`ทอยเต๋า${b?' +'+b:e?` ศัตรู +${e}`:''}`];
 return `<div class="acts ${at?'':'blue'}">${[0,1,2,3].map(i=>`<button data-a="${act}" data-n="${i}" ${extra} ${canAct(S,at?'atk':'def',i,boss)?'':'disabled'}><em>${actIcon(S,at,i)}</em><span><b>${actName(a,at,i)}</b><small>${sub[i]}</small></span></button>`).join('')}</div>`}
// ข้อความสรุปผล: A ชื่อฝ่ายบุก D ชื่อฝ่ายรับ
function tell(r,A,D){const why=r.x===2&&r.miss?'คริพลาด ไม่โดน':r.counter?`${D} สวนกลับสำเร็จ!`:r.crit?'คริติคอล!':r.y===3?'หนีไม่พ้น โดนเต็มๆ':r.right?'กันถูกแบบ เบาลง':'กันผิดแบบ โดนแรง';
 if(r.fled)return`<b>${D} หนีสำเร็จ!</b><span>ทอยได้ ${r.dice[0]+r.plus[0]} ต่อ ${r.dice[1]+r.plus[1]}</span>`;
 return`<b>${why}</b><span>${r.counter?`${A} โดน ${r.back}`:`${D} โดน ${r.dmg}`}${r.heal?` · ${A} ฟื้น ${r.heal}`:''}${r.weak?` · ${D} อ่อนแรงลง`:''}${r.shielded?' · เกราะอัศวินช่วยลดครึ่ง':''}${r.dice?` · เต๋า ${r.dice[0]+r.plus[0]} ต่อ ${r.dice[1]+r.plus[1]}`:''}</span>`}
// ฉากต่อสู้: L/R = {n,lv,hp,mx,art,f} · o.pk = [ไอคอนซ้าย,ขวา] · o.dmg = [ฝ่าย,ตัวเลข]
// จัดวางตามไอเดียผู้ออกแบบ: แผ่นบนเทียบค่าพลังตรงกลาง · ตัวละครซ้ายขวา · ปุ่มท่าเป็นกากบาท (บน เวท ขวา ปกติ ซ้าย คริ/สวน ล่าง สกิล/หนี)
function scn(o){const box=(s,q)=>`<div class="who ${s}"><div class="nm2"><i>${q.lv}</i><b class="${q.n.length>10?'lg':''}">${q.n}</b></div><div class="bar"><i style="width:${pct(q.hp,q.mx)}"></i></div><small>${q.hp}/${q.mx}</small></div>`,tag=s=>`<span class="side ${s} ${(s==='l')===!o.blue?'atk':''}">${(s==='l')===!o.blue?'ฝ่ายบุก':'ฝ่ายรับ'}</span>`;$('hud').innerHTML='';$('modal').innerHTML='';
 $('scr').innerHTML=`<div class="fight ${o.party?'party':''}"><div class="arena z${o.z}">${scene(o.z)}<div class="in"><div class="vs">${box('l',o.L)}${cmpHTML(o.L.f,o.R.f)}${box('r',o.R)}</div>${tag('l')}${tag('r')}${o.pk?`<div class="clash">${o.pk.map(p=>`<span>${p[0]}<small>${p[1]}</small></span>`).join('')}</div>`:''}<div class="f l ${o.l||''}">${o.L.art}</div><div class="f r ${o.r||''}">${o.R.art}</div>${o.dmg?`<div class="dmg" style="${o.dmg[0]==='r'?'right:22%':'left:20%'}">${o.dmg[1]}</div>`:''}</div></div>
 <div class="pad"><div class="phase ${o.blue?'def':''}">${o.title}</div><div class="calc">${o.sub||''}</div>${o.acts||''}</div></div>`}
const sideS=(S,n,hp=S.hp)=>({n,lv:S.lv,hp,mx:maxHp(S),art:hero(S),f:fighter(S)}),sideM=(b,hp=b.hp)=>({n:MON[b.id].n,lv:b.lv,hp,mx:b.max,art:foe(b.id),f:foeFighter(b)});
// เล่นภาพ 1 ครั้ง · me = ฝ่ายซ้ายบุก · A,D ผู้เล่นหรือ null (มอนสเตอร์)
async function clash(base,r,me,ic,after,pause){const o={...base,pk:ic},hitL=me?r.back:r.dmg,hitR=me?r.dmg:r.back;scn({...o,sub:'<span>เปิดท่าพร้อมกัน</span>'});beep(440,.06);await pause(620);
 if(r.fled){scn({...o,sub:o.res});beep(500,.25,'triangle',900);await pause(1300);return}
 scn({...o,sub:'<span>เปิดท่าพร้อมกัน</span>',[me?'l':'r']:me?'lunL':'lunR'});await pause(170);const side=hitL?'l':hitR?'r':me?'r':'l',n=hitL||hitR;
 scn({...o,...after,sub:o.res,[side]:n?'ouch':'',dmg:[side,n?'-'+n:'พลาด']});beep(r.crit||r.counter?160:n?260:500,.18,'sawtooth',70);await pause(1350)}
const picks=(r,me,L,R)=>{const lx=me?r.x:r.y,rx=me?r.y:r.x;return[[L.S?actIcon(L.S,me,lx):foeIcon(me,lx),actName(L.f,me,lx)],[R.S?actIcon(R.S,!me,rx):foeIcon(!me,rx),actName(R.f,!me,rx)]]};
// ---- เล่นคนเดียว ----
const myName=()=>esc(S.name||'คุณ'),zoneNow=b=>b.id===MAP.mon&&MAP.bossZone||PINS[S.pos][3];
function fight(){const b=S.bt,at=b.phase==='atk',m=MON[b.id];scn({z:zoneNow(b),L:sideS(S,myName()),R:sideM(b),blue:!at,title:at?'ตาคุณบุก เลือกท่าโจมตี':'ศัตรูบุก เลือกท่ารับ',sub:`<span>${m.hint}</span>`,acts:actBtns(S,foeFighter(b),at,'act',m.boss)})}
async function act(i){const b=S.bt;if(busy||!b||!canAct(S,b.phase,i,MON[b.id].boss))return;busy=true;const at=b.phase==='atk',z=zoneNow(b),L0=sideS(S,myName()),R0=sideM(b),r=playAct(S,i);store();
 const L1=sideS(S,myName()),R1=sideM(b);await clash({z,L:L0,R:R0,blue:!at,title:at?'คุณบุก':m2(b)+'บุก',res:tell(r,at?'คุณ':m2(b),at?m2(b):'คุณ')},r,at,picks(r,at,{S,f:L0.f},{f:R0.f}),{L:L1,R:R1},wait);busy=false;
 if(r.fled){$('scr').innerHTML='';token();follow(false);hud();return toast('หนีพ้นแล้ว ทอยเต๋าเดินต่อได้')}
 if(r.heal)toast(m2(b)+'ฟื้นเลือด '+r.heal+' และเปลี่ยนนิสัย');
 if(b.hp<=0)return won();if(S.hp<=0){loseFight(S);store();beep(300,.5,'sawtooth',60);$('scr').innerHTML='';token();follow(false);hud();return sheet('<div class="ctr"><h2>แพ้แล้ว กลับไปจุดเริ่มต้น</h2><p>เลเวล เหรียญ และอุปกรณ์ยังอยู่ครบ เลือดเต็มแล้ว</p></div><button class="go wide" data-a="close">ลุกขึ้นสู้ใหม่</button>')}fight()}
const m2=b=>MON[b.id].n;
function won(){const w=winFight(S);if(w.item)S.own.push(w.item);if(w.boss){S.done=1;if(MAP.city)S.won=Math.max(S.won||0,CITIES.indexOf(MAP.city)+1)}store();beep(520,.4,'triangle',1040);$('scr').innerHTML='';token();follow(false);hud();const nx=w.boss?'victory':'close',up=S.ap>0||canPath(S);
 sheet(`<div class="ctr"><h2>ชนะแล้ว!</h2><p>${coin}+${w.gold} · ประสบการณ์ +${w.xp}</p>${w.lv?`<p><b class="hi">เลเวลอัพเป็น ${S.lv}! เลือดเต็ม</b></p>`:''}</div>${w.item?`<div class="item">${pic(w.item)}${info(w.item)}<button class="yel" data-a="wearnow" data-i="${w.item}" data-n="${up?'grow':nx}">ใส่เลย</button></div>`:''}${up?`<button class="go wide" data-a="grow">${canPath(S)?'เลื่อนขั้นอาชีพ':'อัพค่าพลัง '+S.ap+' แต้ม'}</button>`:''}<button class="${up?'':'go '}wide" data-a="${nx}">${up?'ไว้ทีหลัง':'ไปต่อ'}</button>`)}
// ---- ค่าพลัง ----
let put=zero();const left=()=>S.ap-SK.reduce((t,k)=>t+put[k],0);
let pg=false; // อัพค่าพลังหลังชนะในโหมด 4 คน: ปิดแล้วจบเทิร์น
function grow(keep){if(canPath(S))return pathPick();if(keep!==1)put=zero();const n=left(),b=CLASSES[S.cls].bon,p=pathOf(S);
 const row=k=>`<div class="st"><b>${STAT[k].n}</b><small>${STAT[k].d}</small><span>${statOf(S,k)}${put[k]?` <i>+${put[k]*STAT[k].up}</i>`:''}</span>${S.ap?`<button data-a="put" data-k="${k}" data-n="-1" aria-label="ลด ${STAT[k].n}" ${put[k]?'':'disabled'}>−</button><button data-a="put" data-k="${k}" data-n="1" aria-label="เพิ่ม ${STAT[k].n}" ${n?'':'disabled'}>+</button>`:''}</div>`;
 const sk=skillOf(S),bl=SK.filter(k=>(b[k]||0)+(p&&p.bon[k]||0)).map(k=>`${STAT[k].n} +${((b[k]||0)+(p&&p.bon[k]||0))*STAT[k].up}`).join(' · ');
 sheet(`<div class="row sb"><button data-a="gback">กลับ</button><h2>ค่าพลัง</h2><b>${S.ap?`เหลือ ${n}`:`เลเวล ${S.lv}`}</b></div>${SK.map(row).join('')}${S.ap?`<div class="row"><button class="grow" data-a="putclear" ${n<S.ap?'':'disabled'}>เริ่มแบ่งใหม่</button><button class="go grow" data-a="putok" ${n<S.ap?'':'disabled'}>ยืนยัน</button></div>`:'<small class="ctr">เลเวลอัพ 1 ครั้งได้ 10 แต้ม แบ่งลงค่าไหนก็ได้</small>'}
 <div class="note"><b>${clsName(S)}</b> ได้เพิ่มเองทุกเลเวล ${bl}<br><b>ท่าสกิล ${sk.n}</b> ${sk.d}${S.path==null?`<br>เลเวล ${RANK[0]} เลือกสายเลื่อนขั้นได้`:S.lv<RANK[1]?`<br>เลเวล ${RANK[1]} เลื่อนเป็นขั้น 3`:''}</div>`)}
function pathPick(i){const c=CLASSES[S.cls];if(i==null)return sheet(`<div class="ctr"><h2>เลื่อนขั้น ${c.n}</h2><p>เลือกได้สายเดียว เปลี่ยนทีหลังไม่ได้</p></div><div class="paths">${c.path.map((p,n)=>`<button data-a="path" data-n="${n}"><b>${p.n}</b><span>${p.d}</span><small>โบนัสเพิ่มอีกทุกเลเวล ${SK.filter(k=>p.bon[k]).map(k=>`${STAT[k].n} +${p.bon[k]*STAT[k].up}`).join(' · ')}</small><small>${c.sk.n}: ${p.sk.d||c.sk.d}</small></button>`).join('')}</div><button data-a="gback">ไว้ทีหลัง</button>`);
 sheet(`<div class="ctr"><h2>เป็น${c.path[i].n}ใช่ไหม</h2><p>เลือกแล้วเปลี่ยนสายไม่ได้</p></div><div class="row"><button class="grow" data-a="grow">กลับไปเลือก</button><button class="go grow" data-a="pathok" data-n="${i}">ยืนยัน</button></div>`)}
