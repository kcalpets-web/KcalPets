// ก่อนเริ่มเกม (ผู้ออกแบบสั่ง v0.27): เริ่มเกม → โหมด Story / 2vs2 → ทีละคนจนครบ 4: ผู้เล่น/บอท → อาชีพกับชื่อ → ยืนยันแล้วค่อยเลือกสี
// สี = ทีม เลือกครั้งเดียว · Story ห้ามซ้ำ (คนละฝ่าย) · 2vs2 มี 2 สี สีละ 2 คน สีเดียวกันคู่กัน · บอทได้สีที่เหลือตอนครบทุกคน
// q.team = ลำดับใน TEAMS · [ชื่อ, สีป้าย, สีชุดใน COLORS] · 4 สีแรกห้ามสลับ (เซฟเก่าใช้เลขนี้)
const TEAMS=[['แดง','#c8323c',0],['น้ำเงิน','#2f6fd0',6],['เขียว','#2f9a56',3],['ม่วง','#8a4fc4',7],['ส้ม','#d9701f',1],['ฟ้า','#2f94c4',5],['ชมพู','#d0528a',8],['น้ำตาล','#80553a',9]];
let LB=null;
const lhead=h=>`<div class="ptop"><button data-a="lback">กลับ</button><h2>${h}</h2><span></span></div>`,lwho=()=>'ผู้เล่นคนที่ '+(LB.list.length+1);
const lpage=h=>{$('hud').innerHTML=$('modal').innerHTML='';$('scr').innerHTML=`<div class="title pk"><div class="page">${h}</div></div>`;$('scr').scrollTop=0};
const lcols=()=>LB.mode==='duo'?[0,1]:TEAMS.map((_,i)=>i),lused=t=>LB.list.filter(q=>q.team===t).length,lcap=()=>LB.mode==='duo'?2:1;
function lobby(){LB={mode:null,at:'mode',list:[]};lshow()}
const lpair=(...a)=>`<div class="ln">${a.map(q=>`<div>${hero(q)}</div>`).join('')}</div>`;
function lshow(){edit=-1;const A=LB.at;
 if(A==='mode')return lpage(`${lhead('เลือกโหมด')}<button class="two2" data-a="lmode" data-k="tale">${lpair({cls:'war'})}<b>Story</b></button><button class="two2 duo" data-a="lmode" data-k="duo">${lpair({cls:'war',look:{c:0}},{cls:'thf',look:{c:0}})}${lpair({cls:'mag',look:{c:6}},{cls:'war',look:{c:6}})}<b>2vs2</b></button>`);
 if(A==='kind')return lpage(`${lhead(lwho())}<button class="two2" data-a="lkind" data-n="0">${lpair({cls:'war'},{cls:'mag'})}<b>ผู้เล่น</b></button><button class="two2" data-a="lkind" data-n="1"><span class="q">?</span><b>บอท</b></button>`);
 if(A==='color')return lpage(`${lhead('เลือกสี')}<div class="lpv">${hero({cls,look:{c:LB.team==null?CLASSES[cls].col:TEAMS[LB.team][2]}})}</div><h3>${esc(myNm.trim()||lwho())}</h3><div class="tm8 ${LB.mode==='duo'?'d2':''}">${lcols().map(t=>{const n=lused(t),full=n>=lcap();return`<button data-a="lteam" data-n="${t}" class="${t===LB.team?'y':''}" ${full?'disabled':''} aria-pressed="${t===LB.team}" style="--c:${TEAMS[t][1]}">${TEAMS[t][0]}${full?'<small>เลือกแล้ว</small>':n?`<small>คู่กับ ${esc(LB.list.find(q=>q.team===t).name)}</small>`:''}</button>`}).join('')}</div><button class="go wide" data-a="lnext" ${LB.team==null?'disabled':''}>${LB.list.length<3?'ต่อไป':'เริ่มเกม'}</button>`);
 edit=-4;lmake()}
function lmake(){const y=$('scr').scrollTop;$('hud').innerHTML=$('modal').innerHTML='';$('scr').innerHTML=`<div class="make night lob" style="min-height:100%"><div class="page">${lhead(lwho())}<div class="stage">${hero({cls,look:{c:null}})}</div><input class="name" id="myname" maxlength="10" value="${esc(myNm)}" placeholder="ตั้งชื่อตัวละคร" aria-label="ชื่อตัวละคร" autocomplete="off"><h3>อาชีพ</h3><div class="cls">${STARTS.map(k=>[k,CLASSES[k]]).map(([k,c])=>`<button class="${cls===k?'on':''}" data-a="cls" data-k="${k}">${skIcon[k]()}${c.n}</button>`).join('')}</div><p class="ctr">${CLASSES[cls].d}</p><button class="go wide" data-a="lok">ยืนยัน</button></div></div>`;$('scr').scrollTop=y}
const ladd=q=>{LB.list.push(q);LB.team=null;myNm='';if(LB.list.length<4){LB.at='kind';return lshow()}
 // บอทรับสีที่เหลือแบบสุ่ม
 for(const b of LB.list)if(b.team==null){b.team=pick(lcols().filter(t=>lused(t)<lcap()));b.look={c:TEAMS[b.team][2]}}ACT.story()};
Object.assign(ACT,{lobby,lmode:d=>{LB.mode=d.k;LB.at='kind';lshow()},lkind:d=>{if(+d.n)return ladd({name:'บอท '+(LB.list.length+1),typed:'',cls:pick(STARTS),look:{c:0},bot:true,team:null});cls='war';look={c:null};myNm='';LB.team=null;LB.at='make';lshow()},
 lok:()=>{edit=-1;LB.at='color';lshow()},lteam:d=>{if(lused(+d.n)<lcap()){LB.team=+d.n;lshow()}},
 lback:()=>{const A=LB.at;if(A==='mode'){LB=null;return title()}if(A==='color')LB.at='make';else if(A==='make')LB.at='kind';else{const q=LB.list.pop();if(!q)LB.at='mode';else if(!q.bot){LB.at='color';LB.team=q.team;cls=q.cls;myNm=q.typed}}lshow()},
 lnext:()=>{if(LB.team==null)return;const nm=myNm.trim();ladd({name:nm||'ผู้เล่น '+(LB.list.length+1),typed:nm,cls,look:{c:TEAMS[LB.team][2]},bot:false,team:LB.team})},
 // ปุ่มเริ่มเกมหน้าแรก: ไม่มีเซฟ = ไปเลย · มีเซฟ = ถามก่อน
 go:()=>{const c=loadCamp(),s=peek3();if(!c&&!s)return lobby();$('modal').innerHTML=`<div class="sheet dks" role="dialog" aria-modal="true"><h2 class="ctr">เริ่มเกม</h2>${c?`<button class="go wide" data-a="campgo">เล่นต่อที่${cityOf(c.map).n} รอบ ${c.round}</button>`:''}${s?`<button class="${c?'':'go '}wide" data-a="try3">เล่นคนเดียวต่อ (เซฟเดิม)</button>`:''}<button class="wide" data-a="lobby">เริ่มใหม่ 4 คน</button>${c?'<p class="ctr"><small>เกม 4 คนที่ค้างไว้จะหายเมื่อเริ่มเกมใหม่สำเร็จ</small></p>':''}<button class="wide" data-a="close0">กลับ</button></div>`},
 close0:()=>{$('modal').innerHTML=''}});
