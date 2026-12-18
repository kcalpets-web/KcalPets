
/* ===== a143 ของขวัญตามบุคลิก (m95) · แต่ละคนพูดไม่เหมือนกันตอนได้ของโปรด (l) / ของทั่วไป (o) · ให้ของซ้ำกับครั้งก่อน = ประโยคตามนิสัย (AG) · {i} = ชื่อของ ===== */
{
const GR={
 d1:{l:[['ฮึ! {i}… รู้ใจข้าดีนี่ ไม่เลวเลย ขอบใจ','Hmph! {i}… you know me well. Not bad at all. Thanks.'],['{i}! นี่แหละของดี เอาไว้กินหลังตีเหล็กเสร็จ','{i}! Now that’s proper stuff. I’ll have it after a day at the anvil.']],
     o:[['อืม {i} เหรอ… เก็บไว้ก่อนก็ได้','Hm, {i}… I suppose I’ll keep it.'],['ไม่ต้องลำบากหรอก แต่ก็… ขอบใจ','You needn’t have bothered. But… thanks.']]},
 tb:{l:[['{i}! เจ้าเลือกเป็นนี่ ดีกว่าที่พี่บรอมเลือกอีก','{i}! You’ve got a good eye. Better than Brom’s picks.'],['ของแบบนี้แหละที่ช่างไม้ชอบ ขอบใจมาก','This is just what a carpenter likes. Many thanks.']],
     o:[['{i}… เอาไว้ทำอะไรสักอย่างได้มั้ง','{i}… I’ll find a use for it, maybe.'],['ได้ ๆ วางไว้ตรงนั้นแหละ ขอบใจ','Fine, fine. Set it down there. Thanks.']]},
 gr:{l:[['{i}… หนักแน่นดี เหมือนหินชั้นเยี่ยม ข้าชอบ','{i}… solid, like a fine block of stone. I like it.'],['ไม่ค่อยมีใครให้ของถูกใจข้าแบบนี้ ขอบใจ','Not many folk get me right like this. Thank you.']],
     o:[['อืม {i} ก็ได้','Hm. {i}. All right.'],['ข้าไม่ได้ต้องการอะไร แต่ก็รับไว้','I didn’t need anything, but I’ll take it.']]},
 gc:{l:[['ฮ้า! {i}! สมัยออกทะเลข้าฝันถึงของแบบนี้ทุกคืน','Ha! {i}! Back at sea I dreamed of this every night.'],['เจ้าลูกเรือคนนี้รู้ใจกัปตันดีนี่ ขอบใจ','This sailor knows the captain well. Thank you.']],
     o:[['{i} งั้นเหรอ… เก็บไว้ในห้องเก็บของเรือก็แล้วกัน','{i}, eh… I’ll stow it in the hold.'],['ขอบใจ เจ้าลูกเรือ','Thanks, sailor.']]},
 my:{l:[['โอ้… {i} ทำให้นึกถึงฤดูใบไม้ผลิเมื่อนานมาแล้ว ขอบใจนะ','Oh… {i} reminds me of a spring long ago. Thank you, dear.'],['ใจดีจริง ๆ เลย จะค่อย ๆ เก็บไว้อย่างดี','How very kind. I’ll keep it ever so carefully.']],
     o:[['{i} หรือ ขอบใจนะ ช้า ๆ ไม่ต้องรีบนะ','{i}? Thank you. No need to hurry, dear.'],['ของจากเธอ อะไรก็น่ารักทั้งนั้น','Anything from you is lovely.']]},
 mr:{l:[['{i}! ดีต่อใจยิ่งกว่ายาทุกขวดเลย','{i}! Better for the heart than any medicine.'],['ขอบใจนะ วันนี้หมอเห็ดยิ้มทั้งวันแน่','Thank you. This mushroom doctor will smile all day.']],
     o:[['{i} ขอบใจนะ อย่าลืมพักผ่อนด้วยล่ะ','{i}, thank you. Don’t forget to rest, too.'],['น้ำใจของเธอทำให้อบอุ่นดีนะ','Your kindness is warming.']]},
 lm:{l:[['{i}! สวยจนแสงของฉันสว่างขึ้นเลย','{i}! It makes my light glow brighter!'],['เธอนี่เหมือนพิกซี่เลย ใจดีจัง','You’re just like Pixie. So kind.']],
     o:[['{i} ขอบใจนะ จะวางไว้ใกล้โคม','{i}, thank you. I’ll keep it by my lantern.'],['ระยิบระยับนิด ๆ ดีจัง','A little sparkly. How nice.']]},
 ew:{l:[['{i}… รากของข้าสั่นด้วยความยินดี','{i}… my roots tremble with joy.'],['ในพันปี มีไม่กี่ครั้งที่ข้าได้ของถูกใจเช่นนี้','In a thousand years, few gifts have pleased me so.']],
     o:[['{i}… ขอบใจ เด็กน้อย','{i}… thank you, little one.'],['ใบไม้ของข้าไหวเบา ๆ ด้วยความขอบคุณ','My leaves rustle softly in thanks.']]},
 hz:{l:[['ว้าย! {i}! ของโปรดเลย จะซ่อนไว้ในโพรงที่ลับที่สุด!','Eek! {i}! My favourite! It’s going in my most secret hollow!'],['เธอรู้ได้ไงเนี่ย! เก่งที่สุดเลย!','How did you know?! You’re the best!']],
     o:[['{i}! ขอบใจนะ จะเอาไปไว้ไหนดีน้า','{i}! Thanks! Now where shall I hide it…'],['ของขวัญ! เย้! อะไรก็ชอบหมดแหละ','A present! Yay! I like everything!']]},
 gl:{l:[['{i}! ข้าจะบินโชว์ให้ทั้งหาดดูเลย!','{i}! I’m flying it round the whole beach to show off!'],['พัสดุที่ดีที่สุดในชีวิตบุรุษไปรษณีย์ของข้าเลย!','Best parcel of my whole postal career!']],
     o:[['{i}! ขอบใจ ๆ รับพัสดุเรียบร้อย!','{i}! Thanks, thanks! Parcel received!'],['เซ็นรับแล้ว! ฮ่า ๆ ขอบใจนะ','Signed and delivered! Ha! Thanks!']]},
 pc:{l:[['{i}!! เดี๋ยวจะไปเล่าให้ทั้งเมืองฟังเลยว่าเธอให้อะไร!','{i}!! I’m telling the whole town what you gave me!'],['ข่าวดีประจำวัน: เพอร์ซี่ได้ของโปรด!','Today’s headline: Percy gets his favourite thing!']],
     o:[['{i}! ขอบใจนะ นี่ถือเป็นข่าวเล็ก ๆ ได้เลย','{i}! Thanks! That’s worth a little news item.'],['ของขวัญจากเธอ ข่าวนี้ต้องกระจาย!','A gift from you? That news must spread!']]},
 sf:{l:[['{i}! ของดีแบบนี้ขายได้ราคาเลยนะ แต่ไม่ขายหรอก เก็บเอง!','{i}! I could sell this for a fortune… but no, I’m keeping it!'],['พ่อค้าตาถึงอย่างฉันยังต้องยอม ของดีจริง!','Even a sharp-eyed trader like me is impressed!']],
     o:[['{i} เหรอ ขอบใจนะ เผื่อมีคนอยากแลก','{i}? Thanks! Someone might want to trade for it.'],['ได้ของฟรี! วันนี้วันโชคดี!','Something for free! Lucky day!']]},
 hp:{l:[['อ… {i}! ข-ขอบใจนะ เดี๋ยวจะแต่งเพลงให้','Oh… {i}! Th-thank you. I’ll write you a song.'],['ของโปรดเลย… ใจเต้นเป็นจังหวะกลองเลยตอนนี้','My favourite… my heart’s beating like a drum.']],
     o:[['{i}… ขอบใจนะ','{i}… thank you.'],['อ๊ะ ให้ฉันเหรอ… ข-ขอบใจ','Oh, for me…? Th-thanks.']]},
 fr:{l:[['…{i}! (หางกระดิกไม่หยุด) ข-ขอบใจ','…{i}! (tail won’t stop wagging) Th-thanks.'],['…จะเก็บไว้ในโพรงหิมะ อย่างดีเลย','…I’ll keep it safe in my snow den.']],
     o:[['…{i} …ขอบใจ','…{i}. …thanks.'],['(แอบมองจากหลังหาง) …ขอบใจนะ','(peeks out from behind its tail) …thank you.']]},
 bl:{l:[['ปู๊ด! {i}! (พ่นน้ำเป็นรูปหัวใจ)','Pfoo! {i}! (blows a heart-shaped spout)'],['จะเอาไปให้แม่ดูด้วย! ขอบใจนะ','I’ll show my mum! Thank you!']],
     o:[['{i}… ขอบใจนะ (ว่ายวนรอบเรือ)','{i}… thanks. (swims a circle round the boat)'],['ให้ฉันเหรอ… ดีใจจัง','For me…? That makes me happy.']]},
 gn:{l:[['{i}! พ-พี่ ๆ ไม่เคยรู้ด้วยซ้ำว่าฉันชอบ…','{i}! M-my brothers never even knew I liked this…'],['จะเป่าแก้วรูปนี้ไว้ระลึกถึงเลย','I’ll blow a glass one to remember it by.']],
     o:[['{i}… ขอบใจนะ','{i}… thank you.'],['อ-อา ให้ฉันเหรอ ขอบใจ','Oh — for me? Thanks.']]},
 ht:{l:[['ฮู้… {i} ตรงตามที่ข้าจดไว้ในบันทึกพอดี ขอบใจ','Hoo… {i}, exactly as noted in my journal. Thank you.'],['ของขวัญที่เลือกอย่างรอบคอบ ข้าซาบซึ้ง','A thoughtfully chosen gift. I’m touched.']],
     o:[['{i} ข้าจะบันทึกไว้ในสมุดของขวัญ','{i}. I shall record it in my ledger of gifts.'],['ขอบใจ ความรู้ใหม่อีกหนึ่งอย่าง','Thank you. One more thing learned.']]},
 sg:{l:[['{i}… นี่จะกลายเป็นตำนานบทใหม่ของข้า','{i}… this shall become a new tale of mine.'],['นานแล้วที่ไม่มีใครเข้าใจข้าเช่นนี้','It has been long since anyone understood me so.']],
     o:[['{i}… ทุกของขวัญมีเรื่องเล่าของมัน','{i}… every gift has its own story.'],['ข้าขอบใจ ผู้เดินทาง','I thank you, traveller.']]},
 pl:{l:[['{i}! สว่างเหมือนดาวเหนือคืนฟ้าใสเลย','{i}! Bright as the North Star on a clear night.'],['ดวงดาวคงบอกเธอว่าฉันชอบอะไรสินะ','The stars must have told you what I like.']],
     o:[['{i} ขอบใจ คืนนี้จะนั่งดูดาวไปด้วยกอดไปด้วย','{i}, thank you. I’ll hold it while I watch the stars tonight.'],['ของขวัญเล็ก ๆ ก็อบอุ่นเหมือนดาวดวงเล็ก','Small gifts are warm, like small stars.']]},
 tk:{l:[['ตรวจพบ: {i}! ความสุข 100%! ติ๊ด ๆ!','DETECTED: {i}! HAPPINESS 100%! Beep beep!'],['ฟันเฟืองในอกหมุนเร็วผิดปกติ… นี่คือ "ดีใจ" สินะ','My chest gears are spinning oddly fast… so this is “glad”.']],
     o:[['รับ {i} แล้ว บันทึกลงหน่วยความจำ ติ๊ด','{i} RECEIVED. SAVED TO MEMORY. Beep.'],['ของขวัญ… คำนวณแล้ว = ขอบใจ','Gift… calculated result = thank you.']]},
 ms:{l:[['{i}… หึ ไพ่บอกแล้วว่าเธอจะเอามาให้','{i}… heh. The cards said you’d bring this.'],['เธอนี่รู้ทางแมวดีนะ (คลอเคลียขาเบา ๆ)','You know the way of cats. (brushes against your leg)']],
     o:[['{i} งั้นเหรอ… ก็ไม่เลวนะ','{i}, hm? …Not bad.'],['เมี้ยว ขอบใจ (หางกระดิกนิดหนึ่ง)','Mrow. Thanks. (tail flicks once)']]},
 hm:{l:[['{i}!!! ชิ้นเอกของคอลเลกชันข้าเลย!','{i}!!! The jewel of my collection!'],['ต้องหาที่วางดี ๆ ในกระดองสักมุม…','Must find a fine spot for it in my shell…']],
     o:[['{i}… เพิ่มเข้าคอลเลกชันหมายเลข 482','{i}… added to the collection, item No. 482.'],['ขอบใจ ทุกชิ้นมีค่าสำหรับนักสะสม','Thanks. To a collector, every piece counts.']]}
};
const TONE={d1:'grumpy',gr:'grumpy',gc:'grumpy',tb:'grumpy',my:'gentle',ew:'gentle',mr:'gentle',lm:'gentle',hz:'cheer',gl:'cheer',pc:'cheer',sf:'cheer',hp:'shy',fr:'shy',bl:'shy',gn:'shy',ht:'wise',sg:'wise',pl:'wise',tk:'odd',ms:'odd',hm:'odd'};
const AG={grumpy:['{i} อีกแล้วเหรอ… ก็ได้ ๆ','{i} again? …Fine, fine.'],gentle:['{i} อีกแล้ว คงชอบมากเลยสินะ ขอบใจนะ','{i} again — you must think I love it. Thank you.'],cheer:['{i} อีกแล้ว! ไม่เป็นไร ยิ่งเยอะยิ่งดี!','{i} again! That’s fine, the more the merrier!'],
  shy:['อ… {i} อีกแล้ว… ข-ขอบใจนะ','Oh… {i} again… th-thanks.'],wise:['{i} อีกครั้ง… ความสม่ำเสมอก็เป็นคุณธรรม','{i} once more… constancy is a virtue.'],odd:['{i} ซ้ำ! ตรวจพบรูปแบบ… น่าสนใจ','{i} AGAIN! A pattern detected… intriguing.']};
const G0=[['"นี่มัน… ของโปรดข้าเลย! ขอบใจมาก ๆ นะ"','"Why, this is my favourite! Thank you so much!"'],['"โอ้ ให้ข้าเหรอ? ขอบใจนะ"','"Oh, for me? Thank you."']];
let GID=null,GK=null,GLV=0;
const fill=(p,k)=>`"${L(...p).replace(/\{i\}/g,hrName(k))}"`;
function lineFor(id,k,lv,prev){const R=GR[id];if(!R)return null;
  if(prev===k){const a=AG[TONE[id]||'gentle'];return fill(a,k)}
  const L0=lv?R.l:R.o,p=L0[(dayIdx()+(k||'').length)%L0.length];return fill(p,k)}
{const hg=hrGift;hrGift=function(id){GID=id;GK=null;return hg.apply(this,arguments)}}
{const a0=addInv;addInv=function(id,n){if(GID&&n===-1&&!GK)GK=id;return a0.apply(this,arguments)}}
{const d0=dialog;dialog=function(html,acts){try{if(GID&&GK&&typeof html==='string'){const id=GID,k=GK,N=NPCH[id];
    const gen=[0,1].map(j=>[L(...G0[j]),j===0]).find(([s])=>html.indexOf(s)>=0);
    if(gen&&N){const s=hrS(id),prev=s.lg;const ln=lineFor(id,k,gen[1],prev);if(ln)html=html.replace(gen[0],ln);s.lg=k;GID=null;GK=null;
      let ex='';if(gen[1]&&!known(id,k)){know(id,k);ex=`<p><small>${L(`รู้แล้ว! ${hrName(k)}เป็นของโปรดของ${hrNm(id)}`,`Now you know: ${hrNm(id)} loves ${hrName(k)}`)}</small></p>`}
      html=html.replace('<div class="found"><img ',`<div class="found ${gen[1]?'gr-j':'gr-n'}">${gen[1]?[0,1,2,3,4].map(j=>`<i class="grh" style="--d:${j*.18}s;--x:${(j%2?1:-1)*(8+j*6)}px;background-image:url(${bigURL(HRS.full,2)})"></i>`).join(''):''}<img `);
      if(ex)html=html.replace('</p></div>','</p>'+ex+'</div>')}}}catch(e){}return d0.apply(this,arguments.length?[html,acts]:arguments)}}
window.__g143={GR,AG,lineFor,known,know,ids:()=>Object.keys(GR)};
// ===== ของโปรดที่รู้แล้ว (ซ่อนหัวใจจนกว่าจะรู้: ให้แล้วถูกใจ หรือได้ยินข่าว) =====
const G6=()=>window.__g136;
const KN=id=>{const m=G6().mem(id);return m.kn=m.kn||{}};
function known(id,k){try{return !!KN(id)[k]}catch(e){return true}}
function know(id,k){try{const N=NPCH[id];if(N&&N.like&&N.like.includes(k)){KN(id)[k]=1;save()}}catch(e){}}
window.__knowLike=know;
{const hg=hrGift;hrGift=function(id){const r=hg.apply(this,arguments);try{const g=document.querySelector('#dlg .ggrid');if(!g||!NPCH[id])return r;const N=NPCH[id],ord=Object.keys(S.inv||{});
    const it=[...g.querySelectorAll('[data-gk]')];
    for(const e of it){const k=e.dataset.gk;if(!known(id,k)){const h=e.querySelector('img.lv');if(h)h.remove()}}
    const rk=k=>(N.like.includes(k)&&known(id,k))?0:1;
    it.sort((a,b)=>rk(a.dataset.gk)-rk(b.dataset.gk)||ord.indexOf(a.dataset.gk)-ord.indexOf(b.dataset.gk)).forEach(e=>g.appendChild(e));
    const n=document.querySelector('#dlg .hsm');if(n)n.textContent=L(`หัวใจแดง = ของโปรดที่รู้แล้ว · ยังไม่รู้? ลองให้ดู หรือฟังข่าวจากเพื่อน ๆ`,`Red heart = a favourite you’ve found out · Not sure? Try a gift, or listen to gossip`)}catch(e){}return r}}
// ===== NPC ทักก่อน: เปิดหน้าคุย = ได้คุย (♥+2 วันละครั้ง) + ตอบได้ 1 ครั้ง =====
{const ho=hrOpen;hrOpen=function(id){const s=hrS(id),di=dayIdx();const r=ho.apply(this,arguments);
  try{const N=NPCH[id],G=G6();if(!dlgOpen||!N||!G)return r;const el=document.querySelector('#dlg [data-hr="talk"]');if(!el)return r;
    const m=G.mem(id),tn=G.TONE[id]||'cheer';
    if(s.t!==di){s.t=di;hrAdd(id,HR_TALK);m.rd=-1;save()}
    if(m.spd!==di){const op=G.opener(id);m.sp=op[tn];m.spd=di;save()}
    const bar=document.querySelector('#dlg .hbar i');if(bar)bar.style.width=Math.round(100*Math.min(HR_NEED,s.p||0)/HR_NEED)+'%';
    const b=document.querySelector('#dlg .found b');if(b&&m.sp)b.insertAdjacentHTML('afterend',`<p class="say">${L(...m.sp)}</p>`);
    const gi=document.querySelector('#dlg [data-hr="gift"] img');if(gi&&!known(id,N.like[0])){const k1=N.like.find(k=>known(id,k));gi.src=k1?hrIcon(k1):bigURL(HRS.full,3)}
    if(m.rd===di){el.classList.add('dn');return r}
    const ch=G.choices(id);
    el.outerHTML=ch.map((c,i)=>`<div class="hact go cvc" data-cv="${i}"><div><b>${c[1]}</b></div></div>`).join('');
    $('dlg').querySelectorAll('[data-cv]').forEach(row=>row.onclick=()=>{const c=ch[+row.dataset.cv],k=c[0],fav=k===G.FAV[id];
      m.rd=di;m.lt=k;if(fav)hrAdd(id,1);save();sfx(fav?'found':'pop');
      if(fav)for(let j=0;j<6;j++)part('spark',P.x+(Math.random()-.5)*20,P.y-18,{vy:-16,life:.7});
      let body;if(k==='gossip'){const f=c[2],F=NPCH[f];body=G.gossip(id,f);try{if(F.like&&F.like.length)know(f,F.like[hh(dayIdx()+f.charCodeAt(0))%F.like.length])}catch(e){}}
      else body=L(...G.R[k][tn]);
      dlgX();setTimeout(()=>dialog(`<div class="found"><img src="${bigURL(N.img(),5)}" alt=""><b>${hrNm(id)}</b><p>${body}</p>${fav?`<p><small>${L(...G.R.fav)}</small></p>`:''}</div>`,[[t('ok'),'y',()=>hrOpen(id)]]),120)})}catch(e){}return r}}
{const st=document.createElement('style');st.textContent=`.found .say{margin:4px 8px 0;padding:6px 10px;background:#fff8e8;border:2px solid #e9d3a8;border-radius:10px;font-size:13px;line-height:1.35}
.found.gr-j,.found.gr-n{position:relative}.found.gr-j>img{animation:grj .36s steps(3) 0s 4}.found.gr-n>img{animation:grn .4s steps(2) 0s 2}
@keyframes grj{0%,100%{transform:translateY(0)}50%{transform:translateY(-12px)}}@keyframes grn{0%,100%{transform:translateY(0)}50%{transform:translateY(4px)}}
.grh{position:absolute;left:50%;top:60px;width:14px;height:14px;margin-left:calc(var(--x) - 7px);background-size:100% 100%;image-rendering:pixelated;opacity:0;animation:grh 1.5s steps(8) var(--d) forwards;pointer-events:none}
@keyframes grh{0%{opacity:1;transform:translateY(0)}80%{opacity:1}100%{opacity:0;transform:translateY(-56px)}}`;document.head.appendChild(st)}

}
