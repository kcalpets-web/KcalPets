// ก่อนเริ่มเกม: ถามทีละคนจนครบ 4 (ผู้ออกแบบกำหนด) · เลือก Player/Computer → Player เลือกตัวละคร ตั้งชื่อ สีทีม · Computer สุ่มทันที ไม่บอกว่าได้ตัวอะไร
// ครบแล้ว → คัตซีน → เริ่มที่ไลท์ทาวน์ (campNew ใน party-ui.js) · สีทีมเดียวกัน = ทีมเดียวกัน
const TEAMS=[['แดง','#c8323c'],['น้ำเงิน','#2f6fd0'],['เขียว','#2f9a56'],['ม่วง','#8a4fc4']];
let LB=null;
const steps=()=>`<div class="stp" aria-hidden="true">${[0,1,2,3].map(i=>`<i class="${i<LB.i?'d':i===LB.i?'n':''}" style="--t:${i<LB.i?TEAMS[LB.list[i].team][1]:''}">${i+1}</i>`).join('')}</div>`;
const teamPick=()=>`<h3>สีทีม</h3><div class="tm4">${TEAMS.map((t,i)=>`<button data-a="lteam" data-n="${i}" class="${i===LB.team?'y':''}" aria-pressed="${i===LB.team}" style="--c:${t[1]}">${t[0]}</button>`).join('')}</div>`;
const lnextBtn=()=>`<button class="go wide" data-a="lnext">${LB.i<3?'ต่อไป: คนที่ '+(LB.i+2):'เริ่มเกม'}</button>`;
const lhead=(r='<span></span>')=>`<div class="ptop"><button data-a="lback">กลับ</button><h2>ผู้เล่นคนที่ ${LB.i+1}</h2>${r}</div>${steps()}`;
const lpage=h=>{$('hud').innerHTML=$('modal').innerHTML='';$('scr').innerHTML=`<div class="title pk"><div class="page">${h}</div></div>`;$('scr').scrollTop=0};
function lobby(){LB={i:0,at:'kind',team:0,list:[]};lshow()}
function lshow(){edit=-1;if(LB.at==='kind')return lpage(`${lhead()}<button class="two2" data-a="lkind" data-n="0"><div class="ln">${['war','mag'].map(c=>`<div>${hero({cls:c})}</div>`).join('')}</div><b>Player</b></button><button class="two2" data-a="lkind" data-n="1"><span class="q">?</span><b>Computer</b></button>`);
 if(LB.at==='com')return lpage(`${lhead()}<div class="two2 big1"><span class="q">?</span><b>Computer</b></div><p>สุ่มตัวละครแล้ว รู้ว่าเป็นใครเมื่อเริ่มเกม</p>${teamPick()}${lnextBtn()}`);
 edit=-4;lmake()}
function lmake(){const y=$('scr').scrollTop;$('hud').innerHTML=$('modal').innerHTML='';$('scr').innerHTML=`<div class="make night lob" style="min-height:100%"><div class="page">${lhead('<button data-a="rand">สุ่ม</button>')}<div class="stage">${hero({cls,look})}</div><input class="name" id="myname" maxlength="10" value="${esc(myNm)}" placeholder="ตั้งชื่อตัวละคร" aria-label="ชื่อตัวละคร" autocomplete="off"><h3>อาชีพ</h3><div class="cls">${Object.entries(CLASSES).map(([k,c])=>`<button class="${cls===k?'on':''}" data-a="cls" data-k="${k}">${skIcon[k]()}${c.n}</button>`).join('')}</div><p class="ctr">${CLASSES[cls].d}</p><h3>สีชุด</h3>${dyes({cls,look})}${teamPick()}${lnextBtn()}</div></div>`;$('scr').scrollTop=y}
const lset=bot=>{LB.at=bot?'com':'make';if(bot){cls=pick(Object.keys(CLASSES));look={c:rnd(COLORS.length)};myNm=''}else{cls='war';look={c:null};myNm=''}};
Object.assign(ACT,{lobby,lkind:d=>{lset(+d.n);lshow()},lteam:d=>{LB.team=+d.n;lshow()},
 lback:()=>{if(LB.at!=='kind'){LB.at='kind';return lshow()}if(!LB.i){LB=null;return title()}LB.i--;const q=LB.list.pop();LB.at=q.bot?'com':'make';LB.team=q.team;cls=q.cls;look={...q.look};myNm=q.typed;lshow()},
 lnext:()=>{const bot=LB.at==='com',nm=myNm.trim();LB.list.push({name:bot?'คอม '+(LB.i+1):nm||'ผู้เล่น '+(LB.i+1),typed:nm,cls,look:{c:look.c==null?CLASSES[cls].col:look.c},bot,team:LB.team});myNm='';edit=-1;if(LB.i<3){LB.i++;LB.at='kind';return lshow()}ACT.story()},
 // ปุ่มเริ่มเกมหน้าแรก: ไม่มีเซฟ = ไปเลย · มีเซฟ = ถามก่อน
 go:()=>{const c=loadCamp(),s=peek3();if(!c&&!s)return lobby();$('modal').innerHTML=`<div class="sheet dks" role="dialog" aria-modal="true"><h2 class="ctr">เริ่มเกม</h2>${c?`<button class="go wide" data-a="campgo">เล่นต่อที่${CITIES[CITY3[c.map].city].n} รอบ ${c.round}</button>`:''}${s?`<button class="${c?'':'go '}wide" data-a="try3">เล่นคนเดียวต่อ (เซฟเดิม)</button>`:''}<button class="wide" data-a="lobby">เริ่มใหม่ 4 คน</button>${c?'<p class="ctr"><small>เกม 4 คนที่ค้างไว้จะหายเมื่อเริ่มเกมใหม่สำเร็จ</small></p>':''}<button class="wide" data-a="close0">กลับ</button></div>`},
 close0:()=>{$('modal').innerHTML=''}});
