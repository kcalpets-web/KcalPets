/* ===== a138 · คุยแบบพิมพ์เอง (m90) — ใช้ได้เฉพาะลิงก์ claude.ai (ความสามารถ `sample`) · บน GitHub Pages ไม่มี `window.claude` → ไม่มีแถวนี้
   หน้าคุยของ NPC ที่รู้จักแล้ว มีแถว "พิมพ์คุยเอง" → พิมพ์ประโยค → Claude ตอบเป็นตัวละคร (นิสัย อาชีพ ของโปรด ตอนนี้ทำอะไร หัวใจ ภาษาเกม)
   ความจำแค่ในหน้า (6 ประโยคล่าสุดต่อคน) · ไม่ให้หัวใจ · คำตอบใส่ด้วย textContent ===== */
{
let SMP=null;
(function hook(n){try{if(window.claude&&typeof window.claude.use==='function'){window.claude.use('sample').then(s=>{SMP=s||null}).catch(()=>{});return}}catch(e){}if(n<10)setTimeout(()=>hook(n+1),1500)})(0);
const HIS={};const TON={grumpy:['ห้วน ๆ บ่นนิด ๆ แต่ใจดี','gruff and a little grumbly, but kind'],gentle:['อ่อนโยน ใจเย็น','gentle and calm'],cheer:['ร่าเริง พูดเร็ว ชอบเล่าข่าว','cheerful, chatty, loves news'],
  shy:['ขี้อาย พูดสั้น ๆ','shy, says little'],wise:['สุขุม พูดเหมือนคนแก่ที่รู้เยอะ','wise and old-fashioned'],odd:['แปลก ๆ ขี้เล่น พูดอ้อม ๆ','quirky and playful, a bit cryptic']};
const iNm=k=>{try{return L(ISLE[k].th,ISLE[k].en)}catch(e){return k}};
function who(id){const H=NPCH[id],D=NPCD[id]||{},s=(()=>{try{return id==='d1'?dwS('d1'):hrS(id)}catch(e){return {}}})();
  const tone=TON[(window.__g136&&window.__g136.TONE[id])||'gentle'],likes=(H.like||[]).slice(0,4).map(k=>{try{return hrName(k)}catch(e){return k}}).join(', ');
  let now='';try{now=window.__npVisTx&&window.__npVis(id)?window.__npVisTx(id):''}catch(e){}
  if(!now)try{const a=window.__g134.npAct(id);now=a==='s'?L('เพิ่งถูกปลุก','just woken up'):a==='k'?L('กำลังเดินเล่น','out for a walk'):L('กำลังทำงาน','at work')}catch(e){}
  return {nm:hrNm(id),role:H.role?L(...H.role):'',isl:iNm(D.isl||'marsh'),tone:L(...tone),likes,now,h:s.h||0,home:!!s.home}}
function prompt(id,msg){const w=who(id),th=!(S&&S.lang==='en'),hs=(HIS[id]||[]).map(([r,t])=>(r==='p'?(th?'ผู้เล่น: ':'Player: '):w.nm+': ')+t).join('\n');
  return (th?`คุณคือ "${w.nm}" (${w.role}) ในเกมทำสวนน่ารัก "สวนจิ๋ว" บนเกาะลอยกลางทะเลในดินแดนมหัศจรรย์ที่แตกเป็นเก้าเกาะ
บ้านเดิมของคุณอยู่ที่${w.isl} · นิสัย: ${w.tone} · ของโปรด: ${w.likes} · ตอนนี้: ${w.now} · ความสนิทกับผู้เล่น ${w.h}/10 หัวใจ${w.home?' · ผู้เล่นสร้างบ้านให้คุณแล้ว':''}
กติกา: ตอบเป็นภาษาไทย 1–3 ประโยคสั้น ๆ (ไม่เกิน 50 คำ) ในบทของตัวละคร · อบอุ่น เหมาะกับเด็ก · เรียกผู้เล่นว่า "เธอ" (ผู้เล่นไม่มีชื่อ) · ห้ามใช้ ครับ/ค่ะ/คะ/จ้ะ/จ๊ะ · ไม่พูดถึงโลกจริง แบรนด์ หรือว่าตัวเองเป็น AI · ไม่รู้ว่าใครส่งขวดโหลหรือเจ้าของรอยเท้าสามนิ้ว (ถ้าถาม ให้บอกว่าไม่รู้เหมือนกัน) · ไม่สัญญาว่าจะให้ของ · ถ้าคำถามไม่เกี่ยวกับเกาะ ให้ตอบแบบตัวละครแล้วชวนกลับมาคุยเรื่องเกาะ
ตอบเฉพาะคำพูดของ ${w.nm} ไม่ต้องใส่ชื่อนำหน้า ไม่ใส่เครื่องหมายคำพูด`
  :`You are "${w.nm}" (${w.role}) in the cozy gardening game "Tiny Garden", set on floating islands in a magical land broken into nine isles.
Your home island is ${w.isl}. Personality: ${w.tone}. Favourite things: ${w.likes}. Right now: ${w.now}. Friendship with the player: ${w.h}/10 hearts${w.home?'. The player built you a home':''}.
Rules: reply in English only, 1–3 short sentences (under 50 words), in character, warm and kid-friendly. Call the player "you" (they have no name). Never mention the real world, brands or being an AI. You don't know who sends the bottles or who left the three-toed footprints (say you wonder too). Don't promise items. If asked about something off-island, answer in character and steer back to island life.
Reply with ${w.nm}'s words only, no name prefix, no quotation marks.`)
  +(hs?`\n\n${th?'บทสนทนาก่อนหน้า':'Earlier in this chat'}:\n${hs}`:'')+`\n\n${th?'ผู้เล่นพูดว่า':'The player says'}: ${msg}`}
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
let BUSY=null;
function chatDlg(id){const w=who(id),im=NPCI[id]||NPCH[id].img();
  dialog(`<div class="found aic"><small>${L('พิมพ์คุยเอง','Free chat')}</small><img src="${bigURL(im,3)}" alt=""><b>${esc(w.nm)}</b><div class="ailog" id="ailog"></div>
    <div class="aibar"><input id="aiin" maxlength="120" autocomplete="off" placeholder="${L('พิมพ์อะไรก็ได้…','Say something…')}"><button class="btn y" id="aisend">${L('ส่ง','Send')}</button></div></div>`,
    [[L('กลับ','Back'),'w',()=>{if(BUSY)BUSY.abort();hrOpen(id)}]]);
  const log=$('ailog'),inp=$('aiin'),btn=$('aisend');
  const line=(r,t)=>{const d=document.createElement('div');d.className='ail '+r;d.textContent=t;log.appendChild(d);log.scrollTop=log.scrollHeight;return d};
  for(const [r,t] of HIS[id]||[])line(r,t);if(!(HIS[id]||[]).length)line('n',L('(คำตอบมาจาก Claude · คุยเล่นได้ ไม่มีผลกับหัวใจ)','(Replies come from Claude · just for fun, no hearts)'));
  const send=async()=>{const m=inp.value.trim().slice(0,120);if(!m||BUSY||!SMP)return;inp.value='';line('p',m);const d=line('c','…');btn.disabled=true;
    const ac=new AbortController();BUSY=ac;
    try{const r=await SMP(prompt(id,m),{cache:false,modelTier:'quick',signal:ac.signal,onText:({text})=>{d.textContent=text||'…';log.scrollTop=log.scrollHeight}});
      const t=(r&&r.text||'').trim().replace(/^["“]|["”]$/g,'')||'…';d.textContent=t;const H=HIS[id]=(HIS[id]||[]);H.push(['p',m],['c',t]);while(H.length>12)H.shift()}
    catch(e){const c=e&&e.code;if(c==='not_granted'){SMP=null;d.textContent=L('ยังไม่ได้อนุญาตให้คุยแบบพิมพ์เอง','Free chat isn’t allowed here')}
      else if(c==='rate_limited')d.textContent=L(`${w.nm}ขอพักแป๊บนึง ลองใหม่ทีหลังนะ`,`${w.nm} needs a little break. Try again later.`);
      else if(!ac.signal.aborted)d.textContent=L('…(ไม่ได้ยิน ลองพูดใหม่อีกที)','…(didn’t catch that, try again)')}
    finally{BUSY=null;if(btn.isConnected){btn.disabled=false;inp.focus()}}};
  btn.onclick=send;inp.addEventListener('keydown',e=>{e.stopPropagation();if(e.key==='Enter'){e.preventDefault();send()}});
  setTimeout(()=>{try{inp.focus()}catch(e){}},200)}
{const ho=hrOpen;hrOpen=function(id){const r=ho.apply(this,arguments);try{if(!SMP||!dlgOpen||!NPCH[id])return r;const s=id==='d1'?dwS('d1'):hrS(id);if(!s||!s.met)return r;
  const acts=document.querySelectorAll('#dlg .hact'),last=acts[acts.length-1];if(!last||document.querySelector('#dlg [data-ai]'))return r;
  last.insertAdjacentHTML('afterend',`<div class="hact go" data-ai="${id}"><img src="${icon('book',3)}" alt=""><div><b>${L('พิมพ์คุยเอง','Free chat')}</b><small>${L('พิมพ์อะไรก็ได้ แล้ว'+hrNm(id)+'จะตอบ','Type anything and '+hrNm(id)+' will answer')}</small></div></div>`);
  document.querySelector('#dlg [data-ai]').onclick=()=>{dlgX();setTimeout(()=>chatDlg(id),120)}}catch(e){}return r}}
{const st=document.createElement('style');st.textContent=`.aic{width:100%}.ailog{width:100%;max-height:34vh;min-height:90px;overflow:auto;display:flex;flex-direction:column;gap:5px;margin:6px 0;text-align:left;font-size:13px;line-height:1.35}
.ail{padding:5px 9px;border-radius:10px;max-width:86%;word-break:break-word}.ail.p{align-self:flex-end;background:#ffe3a6}.ail.c{align-self:flex-start;background:#f3e6cc}.ail.n{align-self:center;font-size:11px;opacity:.7;text-align:center}
.aibar{display:flex;gap:6px;width:100%}.aibar input{flex:1;min-width:0;font:inherit;font-size:16px;padding:6px 9px;border-radius:8px;border:2px solid #4a3428;background:#fffaf0;color:#4a3428}.aibar .btn{flex:0 0 auto}`;document.head.appendChild(st)}
window.__g138={get SMP(){return SMP},set SMP(v){SMP=v},prompt,chatDlg,who,HIS};
}
