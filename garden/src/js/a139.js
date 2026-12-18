/* ===== a139 · D1 หน้า "วันนี้" (m91): รวมสิ่งที่ควรทำวันนี้ 4 กลุ่ม (ที่บ้าน · ภารกิจวันนี้ · เควส · เหตุการณ์)
   อยู่ในแผ่นเควส (แถบบน วันนี้/เควส) · ข่าวเช้า + แตะ Pixie = เปิดหน้านี้ · แถวที่ทำแล้วขึ้น ✓ (S.td) · ก่อนนอนสรุปวัน ===== */
{
const TD={tab:'today',R:[],morning:0};
const LL=f=>{const l=S.lang;try{S.lang='th';const a=f();S.lang='en';const b=f();return [a,b]}finally{S.lang=l}};
const td=()=>{const d=dawnIdx();if(!S.td||S.td.d!==d)S.td={d,k:{},hn:[]};S.td.hn=S.td.hn||[];return S.td};
const homeMW=()=>SCN==='home'?MW:((SCX.home&&SCX.home.MW)||MW);
const metN=id=>{try{return id==='d1'?!!dwS('d1').met:!!hrS(id).met}catch(e){return false}};
const tmr=()=>{const n=dayNo();return {m:Math.floor(n/28)%4,d:n%28+1}};
const GI={home:()=>icon('sprout',3),ask:()=>iconG('tea',3),quest:()=>icon('book',3),ev:()=>icon('dawn',3)};
const GT={home:['ที่บ้าน','At home'],ask:['คำขอ','Requests'],quest:['เควส','Quests'],ev:['เหตุการณ์','Happenings']};
const GO=['home','ask','quest','ev'];
// ---------- รายการ ----------
function rows(){const R=[],add=r=>R.push(r),now=NOW();
  // ผัก
  const C={dry:[0,null],warn:[0,null],ripe:[0,null],dead:[0,null]},W=homeMW();
  for(const k in S.crops||{}){const c=S.crops[k];if(!ITEM[c.c])continue;try{cFix(c)}catch(e){}
    const st=c.dead?'dead':c.st>=3?'ripe':!c.w?((c.dry||0)>=2?'warn':'dry'):null;if(!st)continue;C[st][0]++;if(!C[st][1])C[st][1]=[+k%W,Math.floor(+k/W)]}
  const cp=st=>C[st][1]?{pin:['home',...C[st][1]]}:null;
  if(C.warn[0])add({k:'cr:warn',g:'home',img:icon('rain',3),warn:1,tx:()=>L(`ผัก ${C.warn[0]} ต้นใกล้เหี่ยว · รดน้ำวันนี้นะ`,`${C.warn[0]} crop${C.warn[0]>1?'s are':' is'} wilting · water today`),go:cp('warn'),dn:()=>L('ช่วยผักที่ใกล้เหี่ยวไว้ได้','Saved the wilting crops')});
  if(C.dry[0])add({k:'cr:dry',g:'home',img:icon('rain',3),tx:()=>L(`ผัก ${C.dry[0]} ต้นดินแห้ง`,`${C.dry[0]} crop${C.dry[0]>1?'s need':' needs'} watering`),go:cp('dry'),dn:()=>L('รดน้ำผักแล้ว','Watered the crops')});
  if(C.ripe[0])add({k:'cr:ripe',g:'home',img:icon('sprout',3),tx:()=>L(`ผักสุก ${C.ripe[0]} ต้น เก็บได้เลย`,`${C.ripe[0]} crop${C.ripe[0]>1?'s':''} ready to pick`),go:cp('ripe'),dn:()=>L('เก็บผักแล้ว','Picked the crops')});
  if(C.dead[0])add({k:'cr:dead',g:'home',img:icon('stump',3),tx:()=>L(`ผักตาย ${C.dead[0]} ต้น แตะถอนทิ้งได้`,`${C.dead[0]} dead crop${C.dead[0]>1?'s':''} to clear`),go:cp('dead'),dn:()=>L('ถอนผักที่ตายแล้ว','Cleared the dead crops')});
  // ไซต์ก่อสร้าง
  for(const k in S.sites||{}){const s=S.sites[k];if(!s||!MAT[s.id])continue;const p=k.split(',').map(Number),go={pin:['home',p[0],p[1]]};
    if(s.need&&!s.end){const [a,b]=siteLeft(s);add({k:'st:'+k,g:'home',img:matIcon(s.id,3),tx:()=>L(`ไซต์${nm(MAT[s.id])} รอใส่ของ ${a}/${b}`,`${nm(MAT[s.id])} site needs materials ${a}/${b}`),go,dn:()=>L(`ใส่ของไซต์${nm(MAT[s.id])}ครบ`,`Supplied the ${nm(MAT[s.id]).toLowerCase()} site`)})}
    else if(s.end&&!s.wait&&s.end<=now&&!s.raze)add({k:'sd:'+k,g:'home',img:matIcon(s.id,3),tx:()=>L(`${nm(MAT[s.id])}สร้างเสร็จแล้ว!`,`The ${nm(MAT[s.id]).toLowerCase()} is finished!`),go,dn:()=>L(`สร้าง${nm(MAT[s.id])}เสร็จ`,`Built the ${nm(MAT[s.id]).toLowerCase()}`)})}
  // ผลผลิต/เตาที่พร้อมเก็บ (จากหน้ากำลังรอ · ไม่รวมผัก/ไซต์)
  {const c0=S.crops,s0=S.sites;let W2=[];try{S.crops={};S.sites={};W2=waitRows()}catch(e){}finally{S.crops=c0;S.sites=s0}
    const seen={};for(const r of W2){if(r.cls!=='ok')continue;const k='fm:'+r.name;if(seen[k])continue;seen[k]=1;
      add({k,g:'home',img:r.img,tx:()=>`${r.name} · ${r.left}`,go:{sheet:'wait'},dn:()=>L('เก็บ ','Collected ')+r.name})}}
  if(S.jar&&S.jar.x!=null)add({k:'jar',g:'home',img:iconOf('bottle',3),tx:()=>L('มีขวดโหลลอยมาที่หาด','A bottle has washed up on the beach'),go:{pin:['home',S.jar.x,S.jar.y]},dn:()=>L('เปิดขวดโหลแล้ว','Opened the bottle')});
  for(const i in S.crates||{}){const c=S.crates[i];if(!c||c.x==null||(i!=='home'&&!(S.visited&&S.visited[i])))continue;
    add({k:'cx:'+i,g:i==='home'?'home':'ev',img:icon('crate',3),tx:()=>i==='home'?L('มีกล่องเกยหาดที่เกาะบ้าน','A crate has washed up at home'):L(`มีกล่องเกยหาดที่${sceneName(i)}`,`A crate has washed up on ${sceneName(i)}`),go:{pin:[i,c.x,c.y]},dn:()=>L(`เปิดกล่องที่${sceneName(i)}`,`Opened the crate on ${sceneName(i)}`)})}
  // ภารกิจวันนี้ (ของ Pixie · ได้ชา)
  if(window.__rqRows){try{window.__rqRows(add)}catch(e){}}else
  try{if(dqOn()&&S.dq&&S.dq.day===dayIdx())S.dq.q.forEach((x,i)=>{const have=Math.min(inv(x.m),x.n);
    add({k:'dq:'+i+':'+x.m,g:'ask',img:iconG(x.m,3),ok:!!x.done,tx:()=>`${nmOf(x.m)} ${x.done?x.n:have}/${x.n}`+(x.done?'':have>=x.n?L(' · ส่งได้แล้ว!',' · ready to hand in!'):''),go:{tab:'quest'},dn:()=>L(`ส่ง${nmOf(x.m)}แล้ว (ได้ชา)`,`Handed in ${nmOf(x.m)} (got tea)`)})})}catch(e){}
  // เควส Pixie
  try{if(qActive()){const q=qCur();if(q)add({k:'pq:'+S.q.c+':'+S.q.i,g:'quest',img:q.ic(),tx:()=>'<b>Pixie</b> · '+qTx(q.t),go:{tab:'quest'},dn:()=>L('เควส: ','Quest: ')+qTx(q.t)})}}catch(e){}
  // เควสหัวใจที่ค้าง
  {const H=[];for(const id in NPCH){if(!metN(id))continue;try{const r=hrQ(id);if(r&&r.q&&r.q.t)H.push([id,r])}catch(e){}}
    H.sort((a,b)=>{try{return hrS(b[0]).h-hrS(a[0]).h}catch(e){return 0}});const more=H.length-3;
    H.slice(0,3).forEach(([id,r])=>add({k:'hq:'+id+':'+r.n,g:'quest',img:hrQIc(r.q),tx:()=>`<b>${hrNm(id)}</b> · ${L(...r.q.t)}`,go:{sheet:'friends'},dn:()=>L(`ช่วย${hrNm(id)}แล้ว`,`Helped ${hrNm(id)}`)}));
    if(more>0)add({k:'hqm',g:'quest',img:icon('heart',3),tx:()=>L(`เพื่อนอีก ${more} คนมีเควสรออยู่`,`${more} more friend${more>1?'s have':' has'} a quest for you`),go:{sheet:'friends'}})}
  // เหตุการณ์
  {const rn=rainNow();add({k:'wx',g:'ev',img:icon(rn?'rain':light().phase==='night'?'moon':'sun',3),tx:()=>rn?L('ฝนตกอยู่ ผักได้น้ำเอง แต่ทะเลคลื่นแรง','It’s raining · crops get watered, but the sea is rough'):L('ฟ้าใส เหมาะออกเรือ','Clear skies · good for sailing')})}
  for(const n of td().hn){if(!NPCH[n.id])continue;add({k:'hn:'+n.id,g:'ev',img:icon('heart',3),tx:()=>L(`${hrNm(n.id)}สนิทกับเธอมากขึ้นแล้ว! (♥${n.h})`,`${hrNm(n.id)} feels closer to you! (♥${n.h})`),go:{sheet:'friends'}})}
  try{const c=calNow(),c2=tmr();for(const id in NPCH){if(!metN(id))continue;
    if(bdIs(id,c))add({k:'bd:'+id,g:'ev',img:icon('heart',3),tx:()=>L(`วันนี้วันเกิด${hrNm(id)}! ของขวัญได้หัวใจ 2 เท่า`,`It’s ${hrNm(id)}’s birthday! Gifts count double`),go:{sheet:'cal'}});
    else if(bdIs(id,c2))add({k:'bt:'+id,g:'ev',img:icon('heart',3),tx:()=>L(`พรุ่งนี้วันเกิด${hrNm(id)}`,`${hrNm(id)}’s birthday is tomorrow`),go:{sheet:'cal'}})}}catch(e){}
  try{const G=window.__g137;if(G&&G.isMarket())add({k:'mk',g:'ev',img:icon('bag',3),tx:()=>L('วันนี้ตลาดนัดที่เกาะบ้าน 09–15 น.','Market day at home, 09–15'),go:{sheet:'cal'}});
    else if(G&&pxMet()&&G.MKD.includes(tmr().d))add({k:'mt',g:'ev',img:icon('bag',3),tx:()=>L('พรุ่งนี้มีตลาดนัดที่เกาะบ้าน','Market day at home tomorrow'),go:{sheet:'cal'}})}catch(e){}
  try{const nx=window.__g116.nextFes();if(nx&&nx.k<=1&&S.visited&&S.visited[nx.F.isl]){const F=nx.F,nmF=L(F.th,F.en),pl=L(...F.pl),tm=`${String(F.h0%24).padStart(2,'0')}:00–${String(F.h1%24).padStart(2,'0')}:00`;
    add({k:'fe',g:'ev',img:icon('star',3),tx:()=>(nx.k?L('พรุ่งนี้: ','Tomorrow: '):L('วันนี้: ','Today: '))+`<b>${nmF}</b> · ${pl} ${tm}`,go:{sheet:'cal'}})}}catch(e){}
  try{if(metN('gc')){const D=Math.floor(gameSec()/GDAY),ra=window.__g135.rainAt,n=[0,1,2,3,4,5,6,7].filter(b=>ra(D+1,b)).length;
    add({k:'fc',g:'ev',img:icon(n?'rain':'sun',3),tx:()=>L('กัปตันเกลบอกว่า ','Captain Gale says ')+(n?L(`พรุ่งนี้ฝนตก ${n*3} ชั่วโมง`,`rain for ${n*3} hours tomorrow`):L('พรุ่งนี้ฟ้าใสทั้งวัน','tomorrow will be clear'))})}}catch(e){}
  try{const off=Object.keys(NPCH).filter(id=>metN(id)&&window.__g134.offToday(id));if(off.length)add({k:'off',g:'ev',img:icon('dawn',3),tx:()=>L('วันหยุดของ ','Day off: ')+off.map(hrNm).join(', ')})}catch(e){}
  try{const h=hurtToday();if(h&&h.id&&ITEM[h.id]){const hi=ITEM[h.id].isl;if(!hi||(S.visited&&S.visited[hi]))add({k:'hu',g:'ev',img:iconOf(h.id,3),ok:!!h.done,tx:()=>L(`${nm(ITEM[h.id])}${hi?'ที่'+sceneName(hi):''}ต้องการความช่วยเหลือ`,`A ${nm(ITEM[h.id]).toLowerCase()}${hi?' on '+sceneName(hi):''} needs help`),dn:()=>L(`ช่วย${nm(ITEM[h.id])}แล้ว`,`Helped the ${nm(ITEM[h.id]).toLowerCase()}`)})}}catch(e){}
  return R}
// จดแถวที่เห็นวันนี้ → แถวที่หายไป = ทำแล้ว
function snap(){const T=td(),R=rows(),cur={};let ch=0;
  for(const r of R){cur[r.k]=1;if(r.dn&&!T.k[r.k]){T.k[r.k]={g:r.g,t:LL(r.dn)};ch=1}}
  if(S.hrNews&&S.hrNews.length){T.hn=T.hn.concat(S.hrNews);S.hrNews=[];ch=1}
  const D=[];for(const k in T.k)if(!cur[k])D.push(T.k[k]);
  for(const r of R)if(r.ok)D.push({g:r.g,t:LL(r.dn||r.tx),live:1});
  if(ch)save();return {R:rows(),D}}
const dTx=d=>d.t[S.lang==='en'?1:0];
// ---------- หน้า ----------
function seg(){return `<div class="tdseg"><button data-tdt="today" class="${TD.tab==='today'?'on':''}"><img src="${icon('dawn',2)}" alt="">${L('วันนี้','Today')}</button><button data-tdt="quest" class="${TD.tab==='quest'?'on':''}"><img src="${icon('book',2)}" alt="">${L('เควส','Quests')}</button></div>`}
function todayHTML(){const {R,D}=snap();TD.R=R.filter(r=>!r.ok);const c=calNow();let se='';try{const SE=window.__g106.SEAS[c.m];se=L(`${SE[1]} วันที่ ${c.d}`,`${SE[2]} day ${c.d}`)}catch(e){}
  let h=seg()+`<div class="tdpx"><img src="${pxFaceURL()}" alt=""><div><b>${TD.morning?L('อรุณสวัสดิ์!','Good morning!'):L('วันนี้มีอะไรบ้างนะ','What’s on today?')}</b><small>${se}</small></div></div>`;
  let any=0;for(const g of GO){const A=TD.R.map((r,i)=>[r,i]).filter(([r])=>r.g===g),B=D.filter(d=>d.g===g);if(!A.length&&!B.length)continue;any=1;
    h+=`<div class="tdg"><div class="tdh"><img src="${GI[g]()}" alt="">${L(...GT[g])}${B.length?`<i>✓ ${B.length}</i>`:''}</div>`+
      A.map(([r,i])=>`<div class="tdr${r.go?' go':''}${r.warn?' wn':''}" data-tdi="${i}"><img src="${r.img}" alt=""><span>${r.tx()}</span>${r.go?`<em>${r.go.pin?`<img src="${icon('pin',2)}" alt="">`:'›'}</em>`:''}</div>`).join('')+
      B.map(d=>`<div class="tdr dn"><span class="ck">✓</span><span>${dTx(d)}</span></div>`).join('')+`</div>`}
  if(!any)h+=`<p class="note">${L('วันนี้ว่าง ๆ ไปเดินเล่นกันเถอะ','Nothing pressing today · go explore!')}</p>`;
  return h}
function doneList(){const {D}=snap();return D}
function pinAt(isl,x,y){S.mpins=S.mpins||{};const L0=S.mpins[isl]=S.mpins[isl]||[];if(!L0.some(p=>Math.hypot(p[0]-x,p[1]-y)<2.5)){L0.push([x,y]);while(L0.length>3)L0.shift()}save();
  closeSheet();sfx('pop');toast(isl===SCN?L('ปักหมุดบนแผนที่แล้ว','Pinned on the map'):L(`ปักหมุดที่${sceneName(isl)}แล้ว`,`Pinned on ${sceneName(isl)}`),2200)}
function go(r){const g=r.go;if(!g)return;sfx('tap');
  if(g.fn)return g.fn();
  if(g.pin)return pinAt(...g.pin);
  if(g.tab){TD.tab=g.tab;return refreshSheet()}
  if(g.sheet){sheetKind=g.sheet;refreshSheet()}}
function openToday(morning){TD.tab='today';TD.morning=morning?1:0;if(sheetKind){sheetKind='quest';refreshSheet()}else openSheet('quest')}
{const rs=refreshSheet;refreshSheet=function(){if(sheetKind!=='quest')return rs.apply(this,arguments);
  if(TD.tab!=='today'){const r=rs.apply(this,arguments);try{$('shbody').insertAdjacentHTML('afterbegin',seg())}catch(e){}return r}
  $('backb').textContent=t('back');$('shtitle').textContent=L('วันนี้','Today');try{$('shicon').src=icon('dawn',3)}catch(e){}$('shbody').innerHTML=todayHTML();try{window.__g132.secBar()}catch(e){}}}
{const cs=closeSheet;closeSheet=function(){TD.morning=0;return cs.apply(this,arguments)}}
$('shbody').addEventListener('click',e=>{if(sheetKind!=='quest')return;const b=e.target.closest('[data-tdt]'),r=e.target.closest('[data-tdi]');
  if(b){e.stopPropagation();if(TD.tab!==b.dataset.tdt){TD.tab=b.dataset.tdt;sfx('tap');refreshSheet()}return}
  if(r&&TD.tab==='today'){e.stopPropagation();const x=TD.R[+r.dataset.tdi];if(x)go(x)}},true);
// ข่าวเช้า + แตะ Pixie → หน้าวันนี้
spNews=function(manual){try{spS().nd=dawnIdx();hrSum();save()}catch(e){}if(dlgOpen)return;openToday(!manual)};
// จดทุก 4 วิ (ไม่ต้องเปิดหน้าก็นับ ✓ ได้)
setInterval(()=>{try{if(S&&S.isleLocked&&!S.creating&&pxMet()&&!CUT.on)snap()}catch(e){}},4000);
// ---------- ก่อนนอน: สรุปวัน ----------
function tmrList(){const R=[];const c2=tmr();
  try{for(const id in NPCH)if(metN(id)&&bdIs(id,c2))R.push([icon('heart',3),L(`วันเกิด${hrNm(id)}`,`${hrNm(id)}’s birthday`)])}catch(e){}
  try{const G=window.__g137;if(G&&G.MKD.includes(c2.d))R.push([icon('bag',3),L('ตลาดนัดที่เกาะบ้าน','Market day at home')])}catch(e){}
  try{const nx=window.__g116.nextFes();if(nx&&nx.k===1&&S.visited&&S.visited[nx.F.isl])R.push([icon('star',3),L(nx.F.th,nx.F.en)])}catch(e){}
  try{if(metN('gc')){const D=Math.floor(gameSec()/GDAY)+(hourNow()>=6?1:0),n=[0,1,2,3,4,5,6,7].filter(b=>window.__g135.rainAt(D,b)).length;R.push([icon(n?'rain':'sun',3),n?L('ฝนตก (กัปตันเกลบอก)','Rain (says Captain Gale)'):L('ฟ้าใส (กัปตันเกลบอก)','Clear skies (says Captain Gale)')])}}catch(e){}
  return R}
function sumDlg(done){const D=doneList(),T=tmrList(),n=D.length,li=(im,t,ck)=>`<div>${ck?'<span class="ck">✓</span>':`<img src="${im}" alt="">`}<span>${t}</span></div>`;
  dialog(`<div class="pxd"><img src="${pxFaceURL()}" alt=""><div><b>Pixie</b><p>${n?L(`วันนี้ทำไป ${n} อย่าง เก่งมาก!`,`You did ${n} thing${n>1?'s':''} today. Well done!`):L('วันนี้พักผ่อนสบาย ๆ ก็ดีนะ','A slow, cosy day is nice too')}</p></div></div>`+
    `<div class="spnews tdsum">`+D.slice(0,5).map(d=>li('',dTx(d),1)).join('')+(n>5?`<div><span class="ck">+</span><span>${L(`อีก ${n-5} อย่าง`,`${n-5} more`)}</span></div>`:'')+
    (T.length?`<div class="tdtm">${L('พรุ่งนี้','Tomorrow')}</div>`+T.map(([im,t])=>li(im,t)).join(''):'')+`</div>`,
    [[L('ราตรีสวัสดิ์','Good night'),'y',done]])}
{const s0=sleepNow;sleepNow=function(){const a=arguments,me=this;if(!S||!S.isleLocked||S.creating||!pxMet())return s0.apply(me,a);sumDlg(()=>s0.apply(me,a))}}
{const st=document.createElement('style');st.textContent=`
.tdseg{display:flex;gap:6px;margin:0 0 10px}.tdseg button{flex:1;display:flex;align-items:center;justify-content:center;gap:6px;border:2px solid var(--ink);border-radius:12px;background:#fff8ef;font:inherit;font-size:14px;font-weight:800;color:var(--ink);padding:6px 4px;box-shadow:0 2px 0 var(--ink)}
.tdseg button.on{background:#ffd75e}.tdseg img{width:20px;height:20px;image-rendering:pixelated}
.tdpx{display:flex;gap:10px;align-items:center;margin:0 2px 10px}.tdpx>img{width:40px;height:40px;image-rendering:pixelated}.tdpx b{display:block;font-size:15px}.tdpx small{opacity:.7;font-size:12px}
.tdg{background:#fffdf7;border:2px solid #ecdcbf;border-radius:14px;padding:6px 8px;margin-bottom:10px}
.tdh{display:flex;align-items:center;gap:6px;font-weight:800;font-size:14px;margin:0 0 4px}.tdh img{width:22px;height:22px;image-rendering:pixelated}.tdh i{margin-left:auto;font-style:normal;font-size:12px;color:#3f8a3a}
.tdr{display:flex;align-items:center;gap:8px;padding:5px 2px;border-top:1px dashed #ecdcbf;font-size:13.5px;line-height:1.3}.tdr:first-of-type{border-top:0}
.tdr>img{width:28px;height:28px;object-fit:contain;image-rendering:pixelated;flex:none}.tdr>span{flex:1}.tdr em{font-style:normal;font-weight:800;opacity:.6;flex:none}.tdr em img{width:16px;height:16px;image-rendering:pixelated;vertical-align:middle}
.tdr.go{cursor:pointer}.tdr.go:active{background:#f6e9d2}.tdr.wn>span{color:#b04a2a;font-weight:700}
.tdr.dn{opacity:.55}.tdr.dn>span:last-child{text-decoration:line-through}
.ck{display:inline-flex;width:28px;justify-content:center;font-weight:900;color:#3f8a3a;flex:none;text-decoration:none!important}
.tdsum .ck{width:28px}.tdtm{font-weight:800;font-size:13px;margin:10px 0 2px;opacity:.75}`;document.head.appendChild(st)}
window.__g139={TD,rows,snap,todayHTML,openToday,sumDlg,tmrList,go,pinAt,doneList,get tab(){return TD.tab},set tab(v){TD.tab=v}};
}
