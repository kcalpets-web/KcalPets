/* ===== a136 · ชีวิต NPC รอบ 3 (m90): "คุย" เป็นบทสนทนา · คำทักตามเวลา/ฝน/กำลังทำอะไร/วันเกิด/เพิ่งถูกปลุก/ความจำ (บ้านที่สร้างให้ ของขวัญที่ชอบ)
   ตัวเลือกตอบ 3 ข้อ (สบายดีไหม · ถามถึงเพื่อน (ซุบซิบ: ตอนนี้ทำอะไร ชอบอะไร วันเกิด) · เรื่องงาน · ชม) · หัวข้อโปรด `FAV` = หัวใจ +1
   โทนคำพูด `TONE` 6 แบบ (grumpy gentle cheer shy wise odd) · ความจำ `S.npMem[id]={home,lk,lkd}` ===== */
{
const TONE={d1:'grumpy',gr:'grumpy',gc:'grumpy',tb:'grumpy',my:'gentle',ew:'gentle',mr:'gentle',lm:'gentle',hz:'cheer',gl:'cheer',pc:'cheer',sf:'cheer',
  hp:'shy',fr:'shy',bl:'shy',gn:'shy',ht:'wise',sg:'wise',pl:'wise',tk:'odd',ms:'odd',hm:'odd'};
const FAV={d1:'work',gr:'work',gc:'work',tb:'praise',my:'care',ew:'care',mr:'care',lm:'praise',hz:'gossip',gl:'gossip',pc:'gossip',sf:'work',
  hp:'praise',fr:'care',bl:'care',gn:'praise',ht:'work',sg:'gossip',pl:'work',tk:'praise',ms:'gossip',hm:'work'};
const PAIR={d1:'gn',gn:'d1',gr:'tb',tb:'gr',my:'hz',hz:'my',ht:'pl',pl:'ht',gl:'pc',pc:'gl',gc:'bl',bl:'gc',lm:'ew',ew:'lm',ms:'tk',tk:'ms',sf:'sg',sg:'sf',hm:'hp',hp:'hm',mr:'hz',fr:'pl'};
const T={
 morning:{grumpy:['"เช้าแล้ว งานไม่รอใครหรอก"','"Morning. Work waits for no one."'],gentle:['"อรุณสวัสดิ์ นอนหลับสบายไหม"','"Good morning. Did you sleep well?"'],cheer:['"เช้านี้อากาศดีสุด ๆ เลย!"','"What a perfect morning!"'],shy:['"อ…อรุณสวัสดิ์"','"G…good morning."'],wise:['"เช้าคือหน้าแรกของหนังสือเล่มใหม่"','"Morning is the first page of a new book."'],odd:['"ระบบ… เปิดเครื่อง… อรุณสวัสดิ์"','"System… booting… good morning."']},
 day:{grumpy:['"มาหาตอนกำลังยุ่งพอดีเลย… ว่าไง"','"You caught me mid-job… well?"'],gentle:['"แดดกำลังดี มานั่งพักก่อนสิ"','"The sun is just right. Sit and rest a moment."'],cheer:['"ว้าว มาพอดีเลย! มีเรื่องจะเล่าเยอะแยะ"','"Oh, perfect timing! I’ve got loads to tell you."'],shy:['"ม…มีอะไรให้ช่วยไหม"','"I…is there something you need?"'],wise:['"กลางวันยาว แต่ผ่านไปเร็วเสมอ"','"The day is long, yet it always passes quickly."'],odd:['"เวลาตอนนี้… เหมาะกับการคุย"','"Current time… suitable for chatting."']},
 evening:{grumpy:['"ใกล้เลิกงานแล้ว อย่ามาขอให้ทำอะไรเพิ่มล่ะ"','"Nearly done for the day. Don’t ask for extras."'],gentle:['"ฟ้าตอนเย็นสวยจังเลยนะ"','"Isn’t the evening sky lovely?"'],cheer:['"เย็นแล้ว! ไปเดินเล่นด้วยกันไหม"','"Evening already! Fancy a stroll?"'],shy:['"ต…ตอนเย็นเงียบดีนะ"','"E…evenings are nice and quiet."'],wise:['"แสงสุดท้ายของวันมักบอกอะไรบางอย่าง"','"The last light of day always says something."'],odd:['"แสงลดลง 40 เปอร์เซ็นต์… ชอบนะ"','"Light down forty percent… I like it."']},
 night:{grumpy:['"ดึกขนาดนี้ยังไม่นอนอีก"','"Still up at this hour?"'],gentle:['"ดึกแล้ว ระวังหนาวด้วยนะ"','"It’s late. Keep warm."'],cheer:['"คืนนี้ดาวเยอะมาก! เห็นไหม"','"So many stars tonight! See?"'],shy:['"ก…กลางคืนมืดจัง ดีที่มีเธอมา"','"I…it’s so dark. Glad you came."'],wise:['"กลางคืนคือเวลาที่ความคิดดังที่สุด"','"Night is when thoughts are loudest."'],odd:['"โหมดกลางคืน… เปิดใช้งาน"','"Night mode… enabled."']},
 rain:{grumpy:['"ฝนตกอีกแล้ว เครื่องมือขึ้นสนิมหมด"','"Rain again. Everything rusts."'],gentle:['"ฝนตกแบบนี้ ผักคงดีใจ"','"Rain like this makes the crops happy."'],cheer:['"ฝนตก! ไปกระโดดแอ่งน้ำกัน!"','"Rain! Let’s jump in puddles!"'],shy:['"เสียงฝนฟังแล้วสบายใจนะ"','"The sound of rain is calming."'],wise:['"ฝนล้างฝุ่น ทั้งบนดินและในใจ"','"Rain washes the dust from the ground and the heart."'],odd:['"น้ำ… ตกจากฟ้า… ต้องหาร่ม"','"Water… from the sky… need umbrella."']},
 walk:{grumpy:['"ออกมายืดเส้นนิดหน่อย หมอบอกให้เดินบ้าง"','"Just stretching my legs. Doctor’s orders."'],gentle:['"เดินช้า ๆ ก็เห็นอะไรเยอะดีนะ"','"Walk slowly and you see so much."'],cheer:['"ฉันชอบเดินเล่นที่สุดในโลก!"','"Walks are my favourite thing in the world!"'],shy:['"ม…แค่ออกมาเดินเล่นเฉย ๆ"','"J…just out for a little walk."'],wise:['"ทางเดินเดิม แต่วันนี้ไม่เหมือนเมื่อวาน"','"The same path, yet today is not yesterday."'],odd:['"กำลังสำรวจ… พื้นที่… รอบบ้าน"','"Exploring… area… around home."']},
 woke:{grumpy:['"ปลุกกันกลางดึกเลยนะ… เอาเถอะ มีอะไร"','"Waking me in the middle of the night… fine, what is it?"'],gentle:['"หาว… ไม่เป็นไรนะ ดีใจที่เธอมา"','"*yawn*… it’s alright. I’m glad you came."'],cheer:['"หือ? อ้าว เธอนี่เอง! ตื่นแล้ว ๆ"','"Huh? Oh, it’s you! I’m up, I’m up."'],shy:['"อ…อะไรเหรอ… ฝันอยู่พอดีเลย"','"W…what is it… I was dreaming."'],wise:['"ความฝันรอได้ เพื่อนรอไม่ได้"','"Dreams can wait. Friends cannot."'],odd:['"ตื่นจากโหมดประหยัดพลังงาน…"','"Waking from power-save mode…"']},
 bday:{grumpy:['"…จำวันเกิดได้ด้วยรึ ไม่ได้ซึ้งหรอกนะ (ซึ้ง)"','"…You remembered my birthday? I’m not touched. (Touched.)"'],gentle:['"วันเกิดปีนี้มีเธอด้วย อบอุ่นจังเลย"','"This birthday I have you here. How warm."'],cheer:['"วันเกิดฉันเอง! เย้!"','"It’s my birthday! Hooray!"'],shy:['"ว…วันเกิดฉัน… ขอบคุณที่มานะ"','"I…it’s my birthday… thanks for coming."'],wise:['"อีกหนึ่งปีที่ได้เรียนรู้"','"Another year of learning."'],odd:['"อายุ… บวกหนึ่ง… ยินดีด้วย ตัวฉัน"','"Age… plus one… congratulations, me."']},
 home:{grumpy:['"บ้านหลังนั้น… อยู่สบายดี ขอบใจนะ"','"That house… it’s comfortable. Thanks."'],gentle:['"ทุกเช้าตื่นมาในบ้านที่เธอสร้าง ยังยิ้มได้ทุกครั้ง"','"Every morning I wake in the home you built, and I smile."'],cheer:['"บ้านใหม่ดีที่สุดเลย! ขอบคุณนะ!"','"My new home is the best! Thank you!"'],shy:['"บ้านที่เธอสร้าง… อุ่นมากเลย"','"The home you built… it’s so warm."'],wise:['"บ้านไม่ใช่แค่หลังคา แต่คือคนที่สร้างมันให้"','"A home is not just a roof. It’s who built it."'],odd:['"บ้าน… ความพึงพอใจ 100 เปอร์เซ็นต์"','"Home… satisfaction one hundred percent."']},
 gift:{grumpy:['"ของเมื่อวาน… ใช้อยู่ทุกวันเลย"','"Yesterday’s gift… I use it every day."'],gentle:['"ของขวัญเมื่อวาน ยังวางไว้ข้างหมอนเลย"','"Yesterday’s gift is still by my pillow."'],cheer:['"ของขวัญเมื่อวานเจ๋งมาก! อวดทุกคนแล้ว"','"Yesterday’s gift was amazing! I showed everyone."'],shy:['"ข…ของเมื่อวาน ชอบมากเลย"','"Y…yesterday’s gift. I really loved it."'],wise:['"ของขวัญที่ดีที่สุดคือคนที่ตั้งใจเลือก"','"The best gift is one chosen with care."'],odd:['"ของขวัญเมื่อวาน… บันทึกในความจำถาวร"','"Yesterday’s gift… saved to permanent memory."']}};
const R={
 care:{grumpy:['"ก็เรื่อย ๆ ไม่มีอะไรน่าบ่น… มากนัก"','"Fine. Nothing to complain about… much."'],gentle:['"สบายดีนะ แค่ได้คุยกับเธอก็ดีขึ้นแล้ว"','"I’m well. Talking with you makes it better."'],cheer:['"ดีมาก! ดีที่สุด! แล้วเธอล่ะ"','"Great! The best! And you?"'],shy:['"ส…สบายดี ขอบคุณที่ถามนะ"','"I…I’m fine. Thanks for asking."'],wise:['"ใจสงบ ก็สบายดี"','"A calm heart is a well heart."'],odd:['"สถานะ… ปกติดี… ขอบคุณ"','"Status… normal… thank you."']},
 work:{grumpy:['"งานหนัก แต่ก็ชอบ อย่าไปบอกใคร"','"Hard work, but I like it. Don’t tell anyone."'],gentle:['"งานช้า ๆ แต่ทำด้วยใจนะ"','"Slow work, but done with heart."'],cheer:['"งานสนุกมาก วันนี้มีลูกค้าเยอะเลย"','"Work is so fun. Lots of visitors today."'],shy:['"ก…ก็พยายามทำให้ดีที่สุด"','"I…I try to do my best."'],wise:['"งานที่ดีคืองานที่ทำซ้ำได้ทุกวันโดยไม่เบื่อ"','"Good work is work you can do every day without tiring."'],odd:['"ประสิทธิภาพ… 87 เปอร์เซ็นต์… กำลังปรับปรุง"','"Efficiency… eighty-seven percent… improving."']},
 praise:{grumpy:['"ชมอะไรกัน… (หูแดง)"','"What’s with the compliments… (ears turn red)"'],gentle:['"ปากหวานจริงนะ ขอบใจนะ"','"Such kind words. Thank you."'],cheer:['"จริงเหรอ! วันนี้ดีที่สุดเลย!"','"Really?! Best day ever!"'],shy:['"อ…อย่าชมสิ เขินนะ"','"D…don’t. You’ll make me blush."'],wise:['"คำชมที่จริงใจ มีค่ากว่าทองคำ"','"A sincere compliment is worth more than gold."'],odd:['"ตรวจพบคำชม… ความสุข… เพิ่มขึ้น"','"Compliment detected… happiness… rising."']},
 fav:['(ดูเหมือนจะชอบคุยเรื่องนี้มาก)','(They seem to love talking about this.)']};
const G_OPEN={grumpy:['"เจ้านั่นน่ะรึ…"','"That one?…"'],gentle:['"อ๋อ ใจดีมากเลยนะคนนั้น"','"Oh, such a kind soul."'],cheer:['"มีข่าวเด็ดเลย!"','"Oh, I’ve got news!"'],shy:['"อ…ฉันได้ยินมาว่า…"','"I…I heard that…"'],wise:['"รู้จักกันมานาน…"','"I have known them long…"'],odd:['"ข้อมูลเพื่อน… กำลังโหลด…"','"Friend data… loading…"']};
const ACTX={w:['กำลังทำงานอยู่','is working right now'],k:['ออกไปเดินเล่นอยู่','is out for a walk'],s:['หลับอยู่','is asleep']};
const tone=id=>TONE[id]||'cheer';
const pick=(o,id)=>L(...o[tone(id)]);
const met=id=>{try{return id==='d1'?dwS('d1').met:hrS(id).met}catch(e){return false}};
const mem=id=>((S.npMem=S.npMem||{})[id]=S.npMem[id]||{});
function isBday(id){try{const G=__g106,c=G.calNow(),b=G.CAL_BD[id];return b&&b[0]===c.m&&b[1]===c.d}catch(e){return false}}
function opener(id){const m=mem(id),di=dayIdx(),h=hourNow();
  if(isBday(id))return T.bday;
  try{if(S.npWk&&S.npWk[id]!=null&&gameSec()-S.npWk[id]<90)return T.woke}catch(e){}
  try{if(hrS(id).home&&!m.home){m.home=1;return T.home}}catch(e){}
  if(m.lkd===di-1&&!m.lkT){m.lkT=1;return T.gift}
  try{if(rainNow())return T.rain}catch(e){}
  try{if(__g134.npAct(id)==='k'&&hash3(id))return T.walk}catch(e){}
  return h>=5&&h<11?T.morning:h<17&&h>=11?T.day:h>=17&&h<21?T.evening:T.night}
const hash3=id=>hh(dayIdx()*3+id.charCodeAt(0))%2===0;
function friendOf(id){const own=NPCD[id]?NPCD[id].isl:'marsh';const c=Object.keys(NPCH).filter(k=>k!==id&&met(k));if(!c.length)return null;
  if(PAIR[id]&&c.includes(PAIR[id])&&hh(dayIdx()+id.charCodeAt(1))%2)return PAIR[id];
  const same=c.filter(k=>NPCD[k]&&NPCD[k].isl===own);const L0=same.length?same:c;return L0[hh(dayIdx()*7+id.charCodeAt(0))%L0.length]}
function gossip(id,f){let act='w';try{act=__g134.npAct(f)}catch(e){}const N=NPCH[f],lk=N.like&&N.like.length?N.like[hh(dayIdx()+f.charCodeAt(0))%N.like.length]:null;
  let bd='';try{const b=__g106.CAL_BD[f],S0=__g106.SEAS;if(b)bd=L(` · วันเกิด ${S0[b[0]][1]} ${b[1]}`,` · birthday: ${S0[b[0]][2]} ${b[1]}`)}catch(e){}
  return `${pick(G_OPEN,id)}<br>${L(`${hrNm(f)}${ACTX[act][0]}`,`${hrNm(f)} ${ACTX[act][1]}`)}${lk?L(` · ชอบ${hrName(lk)}มาก`,` · loves ${hrName(lk)}`):''}${bd}`}
function choices(id){const f=friendOf(id),all=[['care',L('"สบายดีไหม"','"How are you?"')],['work',L('"งานช่วงนี้เป็นยังไงบ้าง"','"How’s work lately?"')],['praise',L('"วันนี้ดูดีนะ"','"You look great today!"')]];
  if(f)all.push(['gossip',L(`"ช่วงนี้${hrNm(f)}เป็นยังไงบ้าง"`,`"How’s ${hrNm(f)} doing?"`),f]);
  const drop=hh(dayIdx()*5+id.charCodeAt(0))%3;const o=all.filter((x,i)=>i!==drop||all.length<4);
  if(!o.some(x=>x[0]===FAV[id])){const fv=all.find(x=>x[0]===FAV[id]);if(fv)o[o.length-1]=fv}return o.slice(0,3)}
function convo(id){const N=NPCH[id],s=hrS(id),di=dayIdx(),op=opener(id),ch=choices(id);save();sfx('pop');
  dialog(`<div class="found"><small>${N.where()}</small><img src="${bigURL(N.img(),5)}" alt=""><b>${hrNm(id)}</b><p>${L(...op[tone(id)])}</p></div><div class="hacts">${ch.map((c,i)=>`<div class="hact go cvc" data-cv="${i}"><div><b>${c[1]}</b></div></div>`).join('')}</div>`,[[L('ไว้ก่อน','Later'),'w',()=>hrOpen(id)]]);
  $('dlg').querySelectorAll('[data-cv]').forEach(r=>r.onclick=()=>{const c=ch[+r.dataset.cv],k=c[0],fav=k===FAV[id];
    s.t=di;hrAdd(id,HR_TALK+(fav?1:0));const m=mem(id);m.lt=k;save();sfx(fav?'found':'pop');
    if(fav)for(let j=0;j<6;j++)part('spark',P.x+(Math.random()-.5)*20,P.y-18,{vy:-16,life:.7});
    const body=k==='gossip'?gossip(id,c[2]):L(...R[k][tone(id)]);dlgX();
    setTimeout(()=>dialog(`<div class="found"><img src="${bigURL(N.img(),5)}" alt=""><b>${hrNm(id)}</b><p>${body}</p>${fav?`<p><small>${L(...R.fav)}</small></p>`:''}</div>`,[[t('ok'),'y',()=>hrOpen(id)]]),120)})}
// จำของขวัญที่ชอบ
{const h0=hrAdd;hrAdd=function(id,n){const r=h0.apply(this,arguments);try{if(n===HR_LIKE){const m=mem(id);m.lkd=dayIdx();m.lkT=0}}catch(e){}return r}}
// แทนที่ปุ่ม "คุย" ในหน้าคุย
{const ho=hrOpen;hrOpen=function(id){const r=ho.apply(this,arguments);try{if(!dlgOpen||!NPCH[id])return r;const el=document.querySelector('#dlg [data-hr="talk"]');if(!el||el.classList.contains('dn'))return r;
    el.onclick=()=>{dlgX();setTimeout(()=>convo(id),120)}}catch(e){}return r}}
// บทพูดสั้นเวลาสองคนเจอกัน (ใช้ใน a134)
const BUB={grumpy:['"ฮึ่ม วันนี้ก็ยุ่งอีก"','"Hmph. Busy again today."'],gentle:['"กินข้าวหรือยัง"','"Have you eaten yet?"'],cheer:['"ได้ยินข่าวล่าสุดรึยัง!"','"Heard the latest news?!"'],shy:['"ส…สวัสดี"','"H…hi."'],wise:['"ลมเปลี่ยนทิศแล้วนะ"','"The wind has turned."'],odd:['"ทักทาย… เพื่อน"','"Greetings… friend."']};
window.__npBub=(a,b)=>`${hrNm(a)}: ${L(...BUB[tone(a)])} · ${hrNm(b)}: ${L(...BUB[tone(b)])}`;
{const st=document.createElement('style');st.textContent=`.hact.cvc{justify-content:center;text-align:center}.hact.cvc b{font-weight:700}`;document.head.appendChild(st)}
window.__g136={TONE,FAV,PAIR,opener,choices,convo,gossip,friendOf,mem,T,R};
}
