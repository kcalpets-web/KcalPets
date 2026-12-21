/* ===== a135 · ชีวิต NPC รอบ 2 (m90): อาชีพที่ทำอะไรให้ผู้เล่นได้จริง · แถวบริการเพิ่มในหน้าคุย (ห่อ hrOpen แทรก .hact หลังแถวสุดท้าย)
   gc พยากรณ์อากาศพรุ่งนี้ · ms ดูดวงรายวัน (ไม้/หินเพิ่ม · ปลาเพิ่ม · แรงเต็ม) · pc ข่าวเกาะ · bl เกาะนำโชคตกปลา · gl ส่งของขวัญทางไปรษณีย์
   sf แลกของ 3 ข้อเสนอ/วัน · sg ฟังตำนานตอนค่ำ · tk เร่งงานก่อสร้าง 6 ชม. · lm โปรยแสงรดน้ำผักเกาะบ้าน · pl ขอพรคืนดาวตก · fr ตามรอยสัตว์
   ew อวยพรฤดูกาล (ผักเกาะบ้าน +1 วัน ฤดูละครั้ง) · ทุกบริการวันละครั้ง (`S.job[id]=dayIdx()`) ยกเว้นพยากรณ์/ข่าว ===== */
{
const ROLE={my:['เต่าแม่ค้าเมล็ดพันธุ์','The seed-selling tortoise'],hm:['ปูเสฉวนเจ้าของร้านของเก่า','The hermit crab who runs a curio shop'],gl:['นางนวลส่งจดหมาย','The mail-carrier gull'],sf:['จิ้งจอกหูยาว นักค้าขายเร่','The travelling fennec trader'],
  sg:['แร้งนักเล่าตำนาน','The legend-keeping vulture'],tk:['หุ่นกระป๋องช่างซ่อมเครื่องจักร','The tin robot machine-fixer'],ms:['แมวหมอดูไพ่','The fortune-telling cat'],pc:['นกพิราบนักข่าวประจำเกาะ','The pigeon island reporter'],
  gc:['นางนวลนายท่า ดูลมฟ้าอากาศ','The gull harbourmaster and weather watcher'],bl:['วาฬน้อยไกด์ทะเล','The little whale sea guide'],lm:['แฟรี่แสง คนจุดตะเกียง เพื่อนเก่า Pixie','Light fairy and lamplighter, Pixie’s old friend'],ew:['ต้นไม้พันปี ผู้เฒ่าแห่งฤดูกาล','The thousand-year tree, elder of the seasons'],
  pl:['แมวน้ำนักดาราศาสตร์','The astronomer seal'],fr:['จิ้งจอกขาว นักตามรอยป่าหิมะ','The white fox snow-forest tracker']};
for(const id in ROLE)if(NPCH[id])NPCH[id].role=ROLE[id];
const jobD=id=>((S.job=S.job||{})[id]===dayIdx());
const jobSet=id=>{(S.job=S.job||{})[id]=dayIdx();save()};
const IC=(k,s)=>{try{return icon(k,s||3)}catch(e){return icon('star',3)}};
const MI=k=>{try{return hrIcon(k)}catch(e){return IC('qm')}};
const hd=h=>String(h).padStart(2,'0')+':00';
const back=id=>[[L('กลับ','Back'),'w',()=>hrOpen(id)]];
const face=(id,s)=>`<img src="${bigURL(NPCI[id]||NPCH[id].img(),s||4)}" alt="">`;
const met=id=>{try{return id==='d1'?dwS('d1').met:hrS(id).met}catch(e){return false}};
const nite=()=>{const h=hourNow();return h>=19||h<5};
// ---------- พยากรณ์อากาศ (กัปตันเกล) ----------
const rainAt=(day,blk)=>hh(day*8+blk+777)%100<14;
function fcDlg(){const D=Math.floor(gameSec()/GDAY),h=Math.floor(hourNow()),row=(d,b)=>{const r=rainAt(d,b);return `<div class="fcb${r?' r':''}"><img src="${IC(r?'rain':(b<2||b>5)?'moon':'sun',2)}" alt=""><small>${hd(b*3)}</small></div>`};
  let today='';for(let b=Math.floor(h/3);b<8;b++)today+=row(D,b);let tm='';for(let b=0;b<8;b++)tm+=row(D+1,b);
  const n=[0,1,2,3,4,5,6,7].filter(b=>rainAt(D+1,b)).length;
  dialog(`<div class="found"><small>${L('พยากรณ์อากาศของกัปตัน','The Captain’s forecast')}</small>${face('gc')}<b>${n?L(`พรุ่งนี้ฝนตก ${n*3} ชั่วโมง`,`Tomorrow: rain for ${n*3} hours`):L('พรุ่งนี้ฟ้าใสทั้งวัน','Tomorrow: clear all day')}</b>
    <p>${n?L('"วันฝนผักได้น้ำเอง แต่ทะเลคลื่นแรง ถือหางเสือให้มั่นนะ"','"Rain waters the crops for you, but the sea gets rough. Hold the tiller tight."'):L('"วันดี ๆ แบบนี้ ออกเรือไปไกล ๆ ได้สบาย"','"A fine day for a long sail."')}</p>
    <div class="fch">${L('วันนี้ที่เหลือ','Rest of today')}</div><div class="fcr">${today||'—'}</div><div class="fch">${L('พรุ่งนี้','Tomorrow')}</div><div class="fcr">${tm}</div></div>`,back('gc'))}
// ---------- ดูดวง (มิสทิก) ----------
const FORT={gath:{ic:'t_tree',t:['ไพ่ต้นไม้','The Tree card'],d:['วันนี้ตัดไม้ ทุบหิน เก็บของ มีโอกาสได้เพิ่มอีกชิ้น','Today chopping, mining and gathering may give you one extra']},
  fish:{ic:'anchor',t:['ไพ่ปลาเงิน','The Silver Fish card'],d:['วันนี้ตกปลา มีโอกาสได้ปลาเพิ่มอีกตัว','Today fishing may land you an extra fish']},
  en:{ic:'sun',t:['ไพ่ดวงอาทิตย์','The Sun card'],d:['พลังเต็มเปี่ยม! แรงเต็มหลอดตอนนี้เลย','Full of energy! Your energy is full right now']}};
const fortK=()=>(S.fort&&S.fort.d===dayIdx())?S.fort.k:null;
function fortDlg(){if(jobD('ms')){const k=fortK();if(k)return dialog(`<div class="found"><small>${L('ดวงวันนี้','Today’s fortune')}</small><img src="${IC(FORT[k].ic,5)}" alt=""><b>${L(...FORT[k].t)}</b><p>${L(...FORT[k].d)}</p></div>`,back('ms'))}
  const k=['gath','fish','en'][hh(dayIdx()*13+5)%3];S.fort={d:dayIdx(),k};jobSet('ms');sfx('found');
  if(k==='en'){try{const G=__g111;G.EN.v=G.enMax();G.EN.b=Math.max(G.EN.b||0,30);G.EN.tired=false}catch(e){}}
  dialog(`<div class="found"><small>${L('มิสทิกเปิดไพ่ใบหนึ่ง…','Mystic turns over a card…')}</small><img src="${IC(FORT[k].ic,5)}" alt=""><b>${L(...FORT[k].t)}</b><p>${L(...FORT[k].d)}</p><p><small>${L('"ไพ่ไม่เคยโกหก… ส่วนใหญ่นะ"','"The cards never lie… mostly."')}</small></p></div>`,back('ms'))}
let GATH=0;
{const d0=doGather;doGather=function(){GATH++;try{return d0.apply(this,arguments)}finally{GATH--}}}
{const a0=addInv;addInv=function(id,n){const r=a0.apply(this,arguments);try{if(n>0&&S&&S.isleLocked){const it=ITEM[id],k=fortK();
    if(k==='gath'&&GATH&&MAT[id]&&!(it&&it.cat==='fish')&&Math.random()<.3){a0(id,1);toast(L(`ไพ่ต้นไม้! +1 ${hrName(id)}`,`Tree card! +1 ${hrName(id)}`),1600)}
    else if(it&&it.cat==='fish'){const bonus=(k==='fish'?.3:0)+(jobD('bl')&&blIsle()===SCN?.4:0);if(bonus&&Math.random()<bonus){a0(id,1);toast(k==='fish'?L(`ไพ่ปลาเงิน! ได้${hrName(id)}เพิ่มอีกตัว`,`Silver Fish card! An extra ${hrName(id)}`):L(`ทะเลของบลู! ได้${hrName(id)}เพิ่มอีกตัว`,`Blue’s lucky waters! An extra ${hrName(id)}`),1800)}}}}catch(e){}return r}}
// ---------- เกาะนำโชค (บลู) ----------
const ISL=['home','marsh','shore','shroom','desert','ruins','light','fly','north'];
function blIsle(){try{const v=ISL.filter(i=>i==='home'||(S.visited&&S.visited[i]));if(!v.length)return null;return v[hh(dayIdx()*5+11)%v.length]}catch(e){return null}}
function blDlg(){const i=blIsle();jobSet('bl');
  dialog(`<div class="found"><small>${L('ไกด์ทะเล','Sea guide')}</small>${face('bl')}<b>${L(`วันนี้ปลาชุมที่${sceneName(i)}!`,`Fish are thick around ${sceneName(i)} today!`)}</b><p>${L('"ฉันว่ายไปดูมาแล้ว ไปตกที่นั่นสิ ได้ปลาเพิ่มบ่อย ๆ เลย"','"I swam over to check. Fish there and you’ll often catch an extra one."')}</p></div>`,back('bl'))}
// ---------- ข่าวเกาะ (เพอร์ซี) ----------
function newsDlg(){const it=[];try{const G=__g106,c=G.calNow(),n0=c.m*28+c.d;
    const bd=Object.keys(G.CAL_BD).filter(k=>NPCH[k]&&met(k)).map(k=>{const b=G.CAL_BD[k];let d=b[0]*28+b[1]-n0;if(d<0)d+=112;return [k,d]}).filter(x=>x[1]<=7).sort((a,b)=>a[1]-b[1]);
    for(const [k,d] of bd.slice(0,2))it.push([bigURL(HRS.full,2),d===0?L(`วันนี้วันเกิด${hrNm(k)}! ของขวัญได้ใจสองเท่า`,`It’s ${hrNm(k)}’s birthday today! Gifts count double`):L(`อีก ${d} วันจะถึงวันเกิด${hrNm(k)}`,`${hrNm(k)}’s birthday is in ${d} days`)])}catch(e){}
  try{const f=__g116.nextFes();if(f&&f.k<=10)it.push([IC('star',2),f.k===0?L(`วันนี้มี${f.F.th}ที่${f.F.pl[0]}`,`${f.F.en} is today, at ${f.F.pl[1]}`):L(`อีก ${f.k} วัน ${f.F.th}`,`${f.F.en} in ${f.k} days`)])}catch(e){}
  const ms=Object.keys(NPCH).filter(k=>k!=='d1'&&met(k)&&NPCH[k].like&&NPCH[k].like.length);
  for(let j=0;j<2&&ms.length;j++){const k=ms[hh(dayIdx()*3+j*17)%ms.length],lk=NPCH[k].like[hh(dayIdx()+j)%NPCH[k].like.length];try{window.__knowLike&&__knowLike(k,lk)}catch(e){}it.push([MI(lk),L(`ได้ยินมาว่า${hrNm(k)}ชอบ${hrName(lk)}มาก`,`Word is ${hrNm(k)} adores ${hrName(lk)}`)])}
  try{const A=__g134,out=ms.filter(k=>!A.SCH||A.npAct(k)==='k'),sl=ms.filter(k=>A.npAct(k)==='s');
    if(out.length)it.push([IC('paw',2),L(`ตอนนี้${out.slice(0,3).map(hrNm).join(' ')} ออกมาเดินเล่นอยู่`,`Out for a walk right now: ${out.slice(0,3).map(hrNm).join(', ')}`)]);
    if(sl.length)it.push([IC('moon',2),L(`${sl.slice(0,3).map(hrNm).join(' ')} หลับอยู่`,`Asleep right now: ${sl.slice(0,3).map(hrNm).join(', ')}`)])}catch(e){}
  try{if(S.hurt&&!S.hurt.done&&S.hurt.isl)it.push([IC('heart',2),L(`มีสัตว์ต้องการความช่วยเหลือที่${sceneName(S.hurt.isl)}`,`An animal needs help on ${sceneName(S.hurt.isl)}`)])}catch(e){}
  if(!it.length)it.push([IC('book',2),L('วันนี้ทุกอย่างสงบดี ไม่มีข่าวใหญ่','All quiet today. No big news.')]);
  dialog(`<div class="found"><small>${L('ข่าวเกาะ ฉบับวันนี้','Island News · today’s edition')}</small>${face('pc')}<b>${L('ข่าวจากเพอร์ซี','Percy reports')}</b></div><div class="nwl">${it.map(([im,tx])=>`<div class="nwr"><img src="${im}" alt=""><span>${tx}</span></div>`).join('')}</div>`,back('pc'))}
// ---------- ไปรษณีย์ (กัลลี) ----------
function mailDlg(){const fs=Object.keys(NPCH).filter(k=>k!=='gl'&&k!=='d1'&&met(k)&&hrS(k).g!==dayIdx());
  if(!fs.length)return dialog(`<div class="found">${face('gl')}<b>${L('วันนี้ส่งให้ทุกคนครบแล้ว','Everyone has had a gift today')}</b></div>`,back('gl'));
  dialog(`<div class="found"><small>${L('ไปรษณีย์ของกัลลี · วันละ 1 ห่อ','Gully’s post · one parcel a day')}</small><b>${L('จะส่งของขวัญถึงใคร?','Who is the gift for?')}</b></div><div class="ggrid">${fs.map(k=>`<div data-ml="${k}"><img src="${bigURL(NPCI[k]||NPCH[k].img(),2)}" alt="">${hrNm(k)}</div>`).join('')}</div>`,back('gl'));
  $('dlg').querySelectorAll('[data-ml]').forEach(r=>r.onclick=()=>{const k=r.dataset.ml;dlgX();MAILTO=k;setTimeout(()=>hrGift(k),120)})}
let MAILTO=null;
{const h0=hrAdd;hrAdd=function(id){const r=h0.apply(this,arguments);try{if(MAILTO&&id===MAILTO){MAILTO=null;jobSet('gl');toast(L(`กัลลีบินไปส่งให้${hrNm(id)}แล้ว!`,`Gully flew off to deliver it to ${hrNm(id)}!`),2600)}}catch(e){}return r}}
// ---------- แลกของ (ซาฟฟี่) ----------
const TR=[[{wood:5},{plank:2}],[{pebble:6},{clay:2}],[{fiber:6},{rope:1}],[{branch:8},{resin:1}],[{leaf:8},{fert:1}],[{straw:6},{bamboo:2}],[{clay:4},{brick:2}],
  [{scrap:3},{charcoal:2}],[{bone:3},{coral:1}],[{coral:2},{seaglass:1}],[{cactus:3},{amber:1}],[{charcoal:3},{cuore:2}],[{cuore:4},{feore:2}],[{shell:4},{pebble:5}]];
const trOK=t=>Object.keys(t[0]).concat(Object.keys(t[1])).every(k=>MAT[k]||ITEM[k]);
function trToday(){const L0=TR.filter(trOK),o=[];for(let j=0;o.length<3&&j<20;j++){const t=L0[hh(dayIdx()*7+j*3)%L0.length];if(!o.includes(t))o.push(t)}return o}
const tx=n=>Object.keys(n).map(k=>`${hrName(k)} ×${n[k]}`).join(' ');
function tradeDlg(){const o=trToday(),done=(S.trd&&S.trd.d===dayIdx())?S.trd.i:[];
  dialog(`<div class="found"><small>${L('ร้านแลกของของซาฟฟี่ · เปลี่ยนทุกวัน','Saffi’s swap stall · changes daily')}</small>${face('sf')}<b>${L('"ของเหลือ ๆ เอามาแลกได้นะ"','"Got spares? Let’s swap."')}</b></div><div class="plist">${o.map((t,i)=>{const ok=Object.keys(t[0]).every(k=>inv(k)>=t[0][k]),dn=done.includes(i);
    return `<div class="prow"><img src="${MI(Object.keys(t[0])[0])}" alt=""><div style="flex:1;min-width:0;line-height:1.25"><small>${tx(t[0])}</small><br><b>→ ${tx(t[1])}</b></div><button class="btn ${dn?'n':ok?'y':'w'}" data-tr="${i}"${dn?' disabled':''}>${dn?L('แลกแล้ว','Done'):L('แลก','Swap')}</button></div>`}).join('')}</div>`,back('sf'));
  $('dlg').querySelectorAll('[data-tr]').forEach(b=>b.onclick=()=>{const i=+b.dataset.tr,t=o[i];if(done.includes(i))return;if(!Object.keys(t[0]).every(k=>inv(k)>=t[0][k])){toast(L('ของยังไม่พอ','Not enough to swap'),1500);return}
    for(const k in t[0])addInv(k,-t[0][k]);for(const k in t[1])gainMat(k,t[1][k]);S.trd={d:dayIdx(),i:done.concat([i])};save();sfx('found');dlgX();setTimeout(tradeDlg,120)})}
// ---------- ตำนาน (เซจ) ----------
const LEG=[['ต้นไม้พันปี','The Thousand-Year Tree','ว่ากันว่าต้นไม้พันปีเคยเป็นเมล็ดเล็ก ๆ ที่แฟรี่ตนแรกปลูกไว้ รากของมันยังโยงทุกเกาะไว้ใต้ทะเล แม้แผ่นดินจะแตกออกจากกันแล้วก็ตาม','They say the Thousand-Year Tree was once a tiny seed planted by the very first fairy. Its roots still link every island beneath the sea, even after the land broke apart.'],
  ['ระฆังเมืองร้าง','The Bells of the Old Town','สมัยก่อนระฆังสี่ใบตีบอกเวลาให้ทั้งดินแดน เสียงใหญ่ที่สุดคือเช้า เล็กที่สุดคือคืน วันที่ระฆังเงียบ คือวันที่เวทมนตร์เริ่มจางลง','Long ago four bells rang the hours for the whole land, the deepest at dawn, the smallest at night. The day the bells fell silent was the day the magic began to fade.'],
  ['ดาวที่ไม่ขยับ','The Star That Never Moves','ดาวเหนือเฝ้ามองดินแดนนี้มาตั้งแต่ก่อนมีเกาะ คนเดินเรือรุ่นเก่าเชื่อว่าถ้าเดินตามมันไป จะไม่มีวันหลงทาง','The North Star watched over this land before there were any islands. Old sailors believed that if you followed it, you would never be lost.'],
  ['ทะเลทรายที่เคยเป็นทะเล','The Desert That Was a Sea','ใต้ผืนทรายมีเปลือกหอยกับกระดูกปลาตัวใหญ่ ปู่ของปู่ข้าเล่าว่าที่นั่นเคยเป็นอ่าวน้ำใส จนวันหนึ่งน้ำถอยออกไปแล้วไม่กลับมาอีก','Under the sand lie shells and the bones of great fish. My grandfather’s grandfather said it was once a clear bay, until one day the water drew back and never returned.'],
  ['หิ่งห้อยกับแสงไฟ','The Fireflies and the Lamp','ตอนประภาคารยังสว่างทุกคืน หิ่งห้อยจะกะพริบตอบทุกครั้ง เหมือนสองเพื่อนเก่าส่งสัญญาณทักทายกันข้ามทะเล','When the lighthouse still shone every night, the fireflies would blink back each time, like two old friends signalling hello across the sea.'],
  ['เห็ดที่ร้องเพลง','The Singing Mushrooms','คืนที่ฝนเพิ่งหยุด ถ้าเงียบพอ เจ้าจะได้ยินเห็ดในป่าฮัมเพลงเบา ๆ ว่ากันว่าเป็นเพลงเดียวกับที่ระฆังเคยตี','On a night just after rain, if you are very quiet, you can hear the mushrooms humming. They say it is the same tune the bells once rang.'],
  ['น้ำวนทางเหนือ','The Northern Whirlpools','น้ำวนเก้าวงล้อมเกาะเหนือไว้เหมือนรั้ว ไม่ได้มีไว้กันใคร แต่มีไว้ปกป้องบางอย่าง ส่วนบางอย่างคืออะไร… ไม่มีใครรู้','Nine whirlpools ring the northern isle like a fence. Not to keep anyone out, but to keep something safe. What that something is… no one knows.'],
  ['หัวใจแห่งแฟรี่','The Fairy Hearts','นิทานเก่าบอกว่าแต่ละเกาะเก็บหัวใจแห่งแฟรี่ไว้หนึ่งดวง เมื่อเวทมนตร์กลับมา หัวใจทุกดวงจะกลับมารวมกัน เหมือนเพื่อนที่จากกันไปนานแล้วกลับมาจับมือกันอีกครั้ง','An old tale says each island keeps one Fairy Heart. When the magic returns, the hearts come together again, like friends long apart holding hands once more.']];
function legDlg(){if(!nite()){dialog(`<div class="found">${face('sg')}<b>${L('"นิทานต้องเล่าตอนค่ำ"','"Legends are for the evening."')}</b><p>${L('กลับมาหลัง 1 ทุ่มนะ','Come back after 7 pm.')}</p></div>`,back('sg'));return}
  const i=(S.legN||0)%LEG.length,g=LEG[i];S.legN=(S.legN||0)+1;jobSet('sg');try{hrAdd('sg',1)}catch(e){}sfx('found');
  dialog(`<div class="found"><small>${L(`ตำนานเรื่องที่ ${i+1}/${LEG.length}`,`Legend ${i+1}/${LEG.length}`)}</small>${face('sg')}<b>${L(g[0],g[1])}</b><p>${L(g[2],g[3])}</p></div>`,back('sg'))}
// ---------- เร่งงาน (ทิงกี้) ----------
const TK_MS=6*36e5;
function tkList(){let R=[];try{R=__g61.teaList()}catch(e){}return R}
function tkDlg(){const R=tkList();if(!R.length)return dialog(`<div class="found">${face('tk')}<b>${L('ตอนนี้ไม่มีงานก่อสร้างค้าง','Nothing is being built right now')}</b><p>${L('"มีงานเมื่อไหร่ เรียกได้เลย ปิ๊บ ปิ๊บ"','"Call me when there’s work. Beep beep."')}</p></div>`,back('tk'));
  dialog(`<div class="found"><small>${L('ทิงกี้ช่วยเร่งงาน · วันละ 1 งาน','Tinky speeds up a job · one a day')}</small>${face('tk')}<b>${L('จะให้ช่วยงานไหน?','Which job should I help with?')}</b></div><div class="plist">${R.map(r=>`<div class="prow"><img src="${r.img}" alt=""><div style="flex:1;min-width:0;line-height:1.25"><b>${r.name}</b><br><small>${leftTx(r.left)}</small></div><button class="btn y" data-tk="${r.k}">${L('เร็วขึ้น 6 ชม.','6 h sooner')}</button></div>`).join('')}</div>`,back('tk'));
  $('dlg').querySelectorAll('[data-tk]').forEach(b=>b.onclick=()=>{const k=b.dataset.tk,now=NOW();
    if(k==='sail'){if(S.sailEnd)S.sailEnd=Math.max(now,S.sailEnd-TK_MS)}else if(k==='comp'){if(S.compEnd)S.compEnd=Math.max(now,S.compEnd-TK_MS)}else{const s=S.sites&&S.sites[k];if(s&&s.end)s.end=Math.max(now,s.end-TK_MS)}
    jobSet('tk');sfx('found');dlgX();toast(L('ทิงกี้ไขน็อตกริ๊ก ๆ · งานเร็วขึ้น 6 ชั่วโมง','Tinky tightens a few bolts · 6 hours sooner'),2400)})}
// ---------- โปรยแสงรดน้ำ (ลูมา) ----------
function lmDlg(){let n=0;for(const k in S.crops||{}){const c=S.crops[k];if(c&&!c.dead&&!c.w){c.w=1;n++}}jobSet('lm');save();sfx('found');
  dialog(`<div class="found"><small>${L('คนจุดตะเกียง','Lamplighter')}</small>${face('lm')}<b>${n?L(`ลูมาโปรยแสงรดผักให้ ${n} ต้น`,`Luma’s light watered ${n} crops`):L('ผักที่บ้านได้น้ำครบแล้ว','Your crops at home are already watered')}</b><p>${L('"แสงเล็ก ๆ ของฉันลอยไปถึงเกาะบ้านเธอแล้วนะ"','"My little lights have floated all the way to your home."')}</p></div>`,back('lm'))}
// ---------- ดาวตก (โพลา) ----------
const metN=()=>hh(dawnIdx()*7+3)%100<35;
const STARF=[['ดาวที่เราเห็นบางดวง แสงของมันเดินทางมาหาเรานานกว่าอายุต้นไม้พันปีอีก','The light from some stars took longer to reach us than the Thousand-Year Tree has been alive'],['กลุ่มดาวรูปเรือใบจะขึ้นทางตะวันออกตอนปลายฤดูร้อน','The Sailboat constellation rises in the east at the end of summer'],['ดาวที่กะพริบมากคือดาวที่อยู่ใกล้ขอบฟ้า เพราะลมพัดแสงให้สั่น','Stars near the horizon twinkle more because the wind makes their light shiver']];
function plDlg(){if(!nite()){dialog(`<div class="found">${face('pl')}<b>${L('"ดาวยังไม่ขึ้นเลย"','"The stars aren’t out yet."')}</b><p>${L('กลับมาหลัง 1 ทุ่มนะ','Come back after 7 pm.')}</p></div>`,back('pl'));return}
  jobSet('pl');if(metN()){const G=['meteor','gem','crystal','amber','seaglass'].filter(k=>MAT[k]||ITEM[k]),k=G[hh(dayIdx()*11)%G.length]||'pebble';gainMat(k,1);sfx('found');
    dialog(`<div class="found"><small>${L('คืนนี้ฝนดาวตก!','A meteor shower tonight!')}</small>${face('pl')}<b>${L('อธิษฐานแล้ว…','You made a wish…')}</b><p>${L(`มีบางอย่างตกลงมาข้าง ๆ: ${hrName(k)}`,`Something lands nearby: ${hrName(k)}`)}</p></div>`,back('pl'))}
  else{const f=STARF[hh(dayIdx())%STARF.length];try{hrAdd('pl',1)}catch(e){}sfx('pop');
    dialog(`<div class="found"><small>${L('คืนนี้ไม่มีดาวตก','No meteors tonight')}</small>${face('pl')}<b>${L('รู้ไหม…','Did you know…')}</b><p>${L(...f)}</p></div>`,back('pl'))}}
// ---------- ตามรอย (ฟรอสต์) ----------
function frDlg(){jobSet('fr');const it=[];
  try{if(S.hurt&&!S.hurt.done&&S.hurt.isl)it.push([MI(S.hurt.id),L(`รอยเท้า${hrName(S.hurt.id)}เดินกะเผลก ที่${sceneName(S.hurt.isl)}`,`Limping ${hrName(S.hurt.id)} tracks on ${sceneName(S.hurt.isl)}`)])}catch(e){}
  const un=Object.keys(ITEM).filter(k=>ITEM[k].cat==='animal'&&!(S.found&&S.found[k])&&ITEM[k].isl&&(ITEM[k].isl==='home'||(S.visited&&S.visited[ITEM[k].isl])));
  for(let j=0;j<2&&un.length;j++){const k=un[hh(dayIdx()*9+j*5)%un.length];if(it.some(x=>x[2]===k))continue;const h=ITEM[k].hint;it.push([IC('paw',2),L(`รอยที่ยังไม่เคยเห็น… ที่${sceneName(ITEM[k].isl)}`+(h?` (${h[0]})`:''),`Tracks you haven’t seen yet… on ${sceneName(ITEM[k].isl)}`+(h?` (${h[1]})`:'')),k])}
  if(!it.length)it.push([IC('paw',2),L('วันนี้ไม่มีรอยแปลก ๆ เลย','No unusual tracks today')]);
  dialog(`<div class="found"><small>${L('ฟรอสต์ตามรอยมาให้','Frost followed the tracks')}</small>${face('fr')}<b>${L('"…ข้า ข้าเห็นรอยพวกนี้"','"…I, I saw these tracks."')}</b></div><div class="nwl">${it.map(([im,tx])=>`<div class="nwr"><img src="${im}" alt=""><span>${tx}</span></div>`).join('')}</div>`,back('fr'))}
// ---------- อวยพรฤดู (เอลเดอร์วูด) ----------
const seasK=()=>{try{const c=__g106.calNow();return c.y*4+c.m}catch(e){return 0}};
function ewDlg(){if(S.ewB===seasK())return dialog(`<div class="found">${face('ew',3)}<b>${L('"ฤดูนี้ข้าอวยพรให้แล้ว"','"I have blessed this season already."')}</b><p>${L('มาใหม่ฤดูหน้านะ','Come back next season.')}</p></div>`,back('ew'));
  let n=0;for(const k in S.crops||{}){const c=S.crops[k];if(c&&!c.dead&&c.c){try{cFix(c)}catch(e){}c.d=(c.d||0)+1;n++;try{c.st=cStage(c)}catch(e){}}}S.ewB=seasK();save();sfx('found');
  for(let j=0;j<10;j++)part('spark',P.x+(Math.random()-.5)*30,P.y-16-Math.random()*16,{vy:-14,life:.9});
  dialog(`<div class="found"><small>${L('พรแห่งฤดูกาล','Blessing of the season')}</small>${face('ew',3)}<b>${n?L(`ผักที่เกาะบ้าน ${n} ต้น โตขึ้น 1 วัน`,`${n} crops at home grew by a day`):L('ยังไม่มีผักที่บ้าน พรนี้เลยลอยไปกับลม','No crops at home, so the blessing drifts off on the wind')}</b><p>${L('"ใบไม้ผลิ ร้อน ร่วง หนาว… ทุกฤดูมีของขวัญของมัน"','"Spring, summer, autumn, winter… every season has its gift."')}</p></div>`,back('ew'))}
// ---------- ทะเบียนบริการ ----------
const JOB={
  gc:{ic:()=>IC('rain'),t:['ดูพยากรณ์อากาศ','Weather forecast'],s:()=>['ฝนตกพรุ่งนี้กี่โมง','When it will rain tomorrow'],go:fcDlg,any:1},
  ms:{ic:()=>IC('star'),t:['ดูดวงวันนี้','Today’s fortune'],s:()=>fortK()?['เปิดไพ่แล้ววันนี้','Card already drawn today']:['วันละ 1 ใบ','One card a day'],go:fortDlg,any:1},
  pc:{ic:()=>IC('book'),t:['อ่านข่าวเกาะ','Read the Island News'],s:()=>['วันเกิด เทศกาล ใครชอบอะไร','Birthdays, festivals, who likes what'],go:newsDlg,any:1},
  bl:{ic:()=>IC('anchor'),t:['ถามจุดตกปลา','Ask about fishing'],s:()=>jobD('bl')?[`วันนี้: ${sceneName(blIsle())}`,`Today: ${sceneName(blIsle())}`]:['เกาะที่ปลาชุมวันนี้','Where the fish are today'],go:blDlg,any:1},
  gl:{ic:()=>IC('heart'),t:['ส่งของขวัญทางไปรษณีย์','Send a gift by post'],s:()=>['ให้เพื่อนเกาะไหนก็ได้ · วันละ 1 ห่อ','To a friend on any island · one a day'],go:mailDlg},
  sf:{ic:()=>IC('bag'),t:['แลกของ','Swap goods'],s:()=>['3 ข้อเสนอ เปลี่ยนทุกวัน','3 offers, new each day'],go:tradeDlg,any:1},
  sg:{ic:()=>IC('book'),t:['ฟังตำนาน','Hear a legend'],s:()=>nite()?['คืนละ 1 เรื่อง','One tale a night']:['ตอนค่ำ (หลัง 1 ทุ่ม)','In the evening (after 7 pm)'],go:legDlg},
  tk:{ic:()=>IC('gear'),t:['ให้ช่วยเร่งงานก่อสร้าง','Speed up a build'],s:()=>['เร็วขึ้น 6 ชั่วโมง · วันละ 1 งาน','6 hours sooner · one a day'],go:tkDlg},
  lm:{ic:()=>IC('bulb'),t:['โปรยแสงรดน้ำผัก','Water crops with light'],s:()=>['ผักที่เกาะบ้านได้น้ำ · วันละครั้ง','Waters your home crops · once a day'],go:lmDlg},
  pl:{ic:()=>IC('star'),t:['ดูดาวด้วยกัน','Stargaze together'],s:()=>nite()?(metN()?['คืนนี้ดาวตก! อธิษฐานได้','Meteors tonight! Make a wish']:['คืนนี้ฟ้าเงียบ','A quiet sky tonight']):['ตอนค่ำ (หลัง 1 ทุ่ม)','In the evening (after 7 pm)'],go:plDlg},
  fr:{ic:()=>IC('paw'),t:['ให้ช่วยตามรอย','Ask for tracking'],s:()=>['สัตว์ที่ต้องการความช่วยเหลือ · สัตว์ที่ยังไม่เคยเห็น','Animals in need · animals you haven’t seen'],go:frDlg},
  ew:{ic:()=>IC('sprout'),t:['ขอพรแห่งฤดูกาล','Ask for the season’s blessing'],s:()=>S.ewB===seasK()?['ได้พรฤดูนี้แล้ว','Blessed this season']:['ผักที่บ้านโตขึ้น 1 วัน · ฤดูละครั้ง','Home crops grow a day · once a season'],go:ewDlg,any:1}};
{const ho=hrOpen;hrOpen=function(id){const r=ho.apply(this,arguments);try{const J=JOB[id];if(!J||!dlgOpen||!met(id))return r;const acts=document.querySelectorAll('#dlg .hact'),last=acts[acts.length-1];if(!last||document.querySelector('#dlg [data-job]'))return r;
    const dn=!J.any&&jobD(id);
    last.insertAdjacentHTML('afterend',`<div class="hact${dn?' dn':' go'}" data-job="${id}"><img src="${J.ic()}" alt=""><div><b>${dn?L('ใช้บริการแล้ววันนี้','Done for today'):L(...J.t)}</b><small>${L(...(dn?J.t:J.s()))}</small></div></div>`);
    document.querySelector('#dlg [data-job]').onclick=()=>{if(dn){sfx('tap');return}dlgX();setTimeout(()=>{try{J.go(id)}catch(e){console.error(e)}},120)}}catch(e){}return r}}
{const st=document.createElement('style');st.textContent=`.fch{font-size:11px;font-weight:700;margin:6px 0 2px;opacity:.8}.fcr{display:flex;gap:3px;justify-content:center;flex-wrap:wrap}
.fcb{display:flex;flex-direction:column;align-items:center;width:34px;padding:2px 0;border-radius:6px;background:#f3e6cc}.fcb.r{background:#cfe0f2}.fcb img{width:22px;height:22px;image-rendering:pixelated}.fcb small{font-size:9px}
.nwl{display:flex;flex-direction:column;gap:5px;margin:4px 0 8px}.nwr{display:flex;gap:8px;align-items:center;text-align:left;font-size:13px;line-height:1.3}.nwr img{width:22px;height:22px;image-rendering:pixelated;flex:0 0 auto}`;document.head.appendChild(st)}
window.__g135={JOB,ROLE,fortK,blIsle,trToday,LEG,metN,rainAt,fcDlg,fortDlg,newsDlg,mailDlg,tradeDlg,legDlg,tkDlg,lmDlg,plDlg,frDlg,ewDlg};
}
