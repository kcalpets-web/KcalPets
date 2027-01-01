// ป้ายประกาศเควส (ผู้ออกแบบสั่ง v0.28): โผล่เฉพาะผู้เล่นที่ถึงตา ไม่ต้องเดินไปหา · กติกาอยู่ใน rules.js (qHit qPay) รายการอยู่ใน data.js (QUEST)
// ต้องขึ้นป้ายไหม: เควสใหม่ที่ยังไม่เห็น หรือทำครบแล้ว (แร่ที่เลือกยังไม่ส่ง ไม่ถามซ้ำ ส่งได้จากเมนู)
const qDue=S=>!(G&&G.one)&&!S.bot&&!!qNow(S)&&(!S.q.s||qDone(S)&&!S.q.w);
const qLine=S=>S.q&&S.q.up&&qNow(S)?`<p class="ctr qln">เควส: ${qNow(S).t} <b class="hi">${qCount(S)}/${qNow(S).need}</b></p>`:'';
let qNext=null;
const qSheet=(h,btn)=>sheet(`<div class="qbd"><h2>ป้ายประกาศ</h2><div class="qpp"><i></i><i></i><div class="qwho"><svg viewBox="20 90 430 540" aria-hidden="true"><image href="img/ch/npc-${S.cls}.webp" width="480" height="640"/></svg><div><small>เควส${CLASSES[S.cls].n}</small><h3>${QUEST[S.cls].n}</h3><small>ถึง ${esc(S.name)}</small></div></div>${h}</div></div>${btn}`);
const qBar=S=>`<div class="qbar"><i style="width:${qCount(S)/qNow(S).need*100}%"></i><b>${qCount(S)}/${qNow(S).need}</b></div>`;
const qGift=S=>{const p=QPAY[S.q.n];return`<p class="qrw"><small>รางวัล</small><span>${coin}${p.gold}</span><span>${p.it==='p'?flask+'ยา 1 ขวด':`<b class="q${p.it}">${p.it==='r'?'อุปกรณ์หายาก':'อุปกรณ์ตำนาน'} 1 ชิ้น</b>`}</span><span>EXP +${qXp(S)}</span></p>`};
const qText=S=>`<p class="qno">เควสที่ ${S.q.n+1} จาก ${QPAY.length}</p><p class="qt">${qNow(S).t}</p>`;
// Story เล่นคนเดียวไม่ใช้ป้ายนี้ เจอคนให้เควสตามทางเดินแทน (marks.js)
// next = ทำอะไรต่อหลังปิดป้าย
function qBoard(next){qNext=next;busy=true;hush();$('scr').innerHTML='';hud();const q=qNow(S);if(qDone(S)&&S.q.s){beep(660,.25,'triangle',990);return qSheet(`${qText(S)}${qBar(S)}${qGift(S)}`,q.ore?`<button class="go wide" data-a="qpay">ส่งแร่ ${q.need} ก้อน</button><button class="wide" data-a="qwait">ยังไม่ส่ง</button>`:'<button class="go wide" data-a="qpay">รับรางวัล</button>')}
 beep(440,.2,'triangle',660);qSheet(`${qText(S)}${qGift(S)}`,'<button class="go wide" data-a="qtake">รับเควส</button>')}
function qPaid(){const o=qPay(S);if(!o)return;beep(520,.5,'triangle',1175);token();hud();store();
 qSheet(`<p class="qno">เควสสำเร็จ!</p><p class="qt">${o.t}</p><p class="qrw"><span>${coin}+${o.gold}</span><span>EXP +${o.xp}</span>${o.potion?`<span>${flask}ยา 1 ขวด</span>`:''}</p>${o.lv?`<p class="qno"><b>เลเวลอัพเป็น ${S.lv}!</b></p>`:''}`,`${o.item?`<div class="item">${pic(o.item)}${info(o.item)}<button class="yel" data-a="wearnow" data-i="${o.item}" data-n="qok">ใส่เลย</button></div>`:''}<button class="go wide" data-a="qok">${qNow(S)?'ดูเควสถัดไป':'ไปต่อ'}</button>`)}
// เมนู › เควส
const quest=()=>{const l=qList(S),n=S.q.n;sheet(`${mhead('เควส')}<div class="qbd"><div class="qpp"><i></i><i></i><div class="qwho"><svg viewBox="20 90 430 540" aria-hidden="true"><image href="img/ch/npc-${S.cls}.webp" width="480" height="640"/></svg><div><small>เควส${CLASSES[S.cls].n}</small><h3>${QUEST[S.cls].n}</h3></div></div>${l.map((q,i)=>`<div class="qli ${i<n?'ok':i>n?'lk':''}"><b>${i<n?'✓':i+1}</b><span>${i>n?'ทำเควสก่อนหน้าให้เสร็จก่อน':i===n&&G.one&&!S.q.s?'เดินหา ! สีเหลืองตามทางเดิน':q.t}</span></div>${i===n&&!(G.one&&!S.q.s)?qBar(S)+qGift(S):''}`).join('')}</div></div>${qDone(S)&&!G.one?`<button class="go wide" data-a="qmenu">${qNow(S).ore?'ส่งแร่':'รับรางวัล'}</button>`:''}`)};
const qShut=()=>{const n=qNext;qNext=null;store();busy=false;$('modal').innerHTML='';if(n)n()};
// qok หลังรับรางวัล: มีเควสถัดไปก็ขึ้นป้ายใหม่ต่อทันที
Object.assign(ACT,{quest,qmenu:()=>qBoard(()=>hud()),qpay:qPaid,qwait:()=>{S.q.w=1;qShut()},qtake:()=>{S.q.s=1;qShut()},qok:()=>{if(qNow(S)&&!S.q.s)qBoard(qNext);else qShut()}});
