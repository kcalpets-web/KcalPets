
/* ===== a140 D2: คำขอจากเพื่อน (m92) · วันละ 3 ข้อ · ส่งเองที่หน้าคุย ♥+4 · ฝากกัลลี (หอไปรษณีย์) ♥+2 พรุ่งนี้เช้า · Pixie ขอ 1 ข้อ (ชา) ===== */
{
const RQ_N=3,RQ_DAYS=2;
const rqMet=id=>{try{return id==='d1'?!!dwS('d1').met:!!hrS(id).met}catch(e){return false}};
const rqOn=()=>{try{return dqOn()}catch(e){return false}};
const isFound=k=>!!(S.found&&S.found[k]);
const okItem=k=>{const I=ITEM[k],M=MAT[k];if(!I&&!M)return false;if(I&&/^(keep|clue|recipe|animal)$/.test(I.cat))return false;if(M&&M.cc&&!['food','proc'].includes(M.cc)&&M.cat!=='mat'&&M.cat!=='proc')return false;try{return !!matIcon(k,2)}catch(e){return false}};
const BASIC=['branch','pebble','leaf','fiber','wood','clay','straw','bamboo','dirt','resin','coral','cactus','bone','brick','scrap'];
const MID=['plank','rope','charcoal','pottery','cloth','flour','egg','milk','honey','wool','f_smoked'];
const HARD=['cubar','febar','aubar','crystal','gem','amber','seaglass','icecry','wcloth','supply'];
function rqS(){S.rq=S.rq||{d:-1,L:[],mail:[],got:[],wk:{w:-1,n:0},last:[]};const r=S.rq;r.L=r.L||[];r.mail=r.mail||[];r.got=r.got||[];r.wk=r.wk||{w:-1,n:0};r.last=r.last||[];return r}
const wkNo=()=>Math.floor((Math.max(1,dayNo())-1)/7);
function poolFor(id,tier){const isl=(NPCD[id]&&NPCD[id].isl)||'home',lean=(CR_LEAN[isl]||[]);
  let P=tier===0?[...new Set([...lean,...BASIC])]:tier===1?MID.slice():HARD.slice();
  if(tier===0){for(const c of CROPS)if(isFound(c.id))P.push(c.id)}
  if(tier===1){for(const f of (typeof FOODS!=='undefined'?FOODS:[]))if(S.cooked&&S.cooked[f.id])P.push(f.id)}
  P=P.filter(k=>isFound(k)&&okItem(k));const like=((NPCH[id]&&NPCH[id].like)||[]).filter(k=>P.includes(k));
  return {P,like}}
function rqMake(id,tier,skip){for(let t=tier;t>=0;t--){const {P,like}=poolFor(id,t),pool=P.filter(k=>!skip.includes(k));if(!pool.length)continue;
    const lk=like.filter(k=>!skip.includes(k)),m=lk.length&&Math.random()<.5?lk[(Math.random()*lk.length)|0]:pool[(Math.random()*pool.length)|0];
    const food=MAT[m]&&MAT[m].cc==='food',n=t===0?(food||CROPS.some(c=>c.id===m)?2:2+((Math.random()*3)|0)):t===1?(food?1:1+((Math.random()*2)|0)):1+((Math.random()*2)|0);
    return {id,m,n,t,d0:dawnIdx()}}
  return null}
function rqTick(){if(!rqOn())return false;const r=rqS(),d=dawnIdx();if(r.d===d)return true;
  // ส่งทางไปรษณีย์เมื่อวาน → ได้รางวัลเช้านี้
  r.got=[];for(const x of r.mail){try{hrAdd(x.id,2);const rw=rqReward(x);r.got.push({id:x.id,m:x.m,tx:rw})}catch(e){}}r.mail=[];
  const yest=r.L.map(x=>x.id);r.last=yest;
  r.L=r.L.filter(x=>!x.done&&!x.mail&&d<=x.d0+RQ_DAYS-1);
  const ids=Object.keys(NPCH).filter(id=>rqMet(id)&&!r.L.some(x=>x.id===id)&&!yest.includes(id));
  const ids2=Object.keys(NPCH).filter(id=>rqMet(id)&&!r.L.some(x=>x.id===id)&&!ids.includes(id));
  const hardOK=(()=>{try{return chDone(3)||!S.q}catch(e){return false}})();
  for(let k=0;r.L.length<RQ_N&&k<20;k++){const src=ids.length?ids:ids2;if(!src.length)break;const id=src.splice((Math.random()*src.length)|0,1)[0];
    const slot=r.L.length,tier=slot===0?0:slot===1?(Math.random()<.5?1:0):(hardOK&&Math.random()<.5?2:1);
    const q=rqMake(id,tier,r.L.map(x=>x.m));if(q)r.L.push(q)}
  r.d=d;save();return true}
// รางวัล (คืนข้อความ)
function rqReward(x){const t=x.t||0;
  if(t===0){const isl=(NPCD[x.id]&&NPCD[x.id].isl)||'home',lean=CR_LEAN[isl]||['wood'],m=lean[(Math.random()*lean.length)|0],n=2+((Math.random()*2)|0);gainMat(m,n);return `${nmOf(m)} ×${n}`}
  if(t===1){const sd=CROPS.filter(c=>!c.from&&!hasSeed(c.id)),r=Math.random();
    if(sd.length&&r<.25){const c=sd[(Math.random()*sd.length)|0];S.seeds=S.seeds||{};S.seeds[c.id]=1;S.found=S.found||{};return L(`เมล็ด${nm(c)}`,`${nm(c)} seeds`)}
    if(r<.6){gainMat('fert',2);return `${nmOf('fert')} ×2`}gainMat('tea',1);return `${nmOf('tea')} ×1`}
  gainMat('gem',1);gainMat('tea',1);return `${nmOf('gem')} ×1 · ${nmOf('tea')} ×1`}
const rwHint=t=>t===0?L('วัตถุดิบจากเกาะของเพื่อน','Materials from their island'):t===1?L('ปุ๋ย ชา หรือเมล็ดใหม่','Fertilizer, tea or new seeds'):L('อัญมณี + ชา','A gem + tea');
const stars=t=>'★'.repeat(t+1);
const postOK=()=>{try{return !!S.mbGot||!!(S.done&&S.done.ptower>0)||!!hrS('gl').home}catch(e){return false}};
function wkAdd(id){const r=rqS(),w=wkNo();if(r.wk.w!==w)r.wk={w,n:0};r.wk.n++;r.by=r.by||{};if(id)r.by[id]=(r.by[id]||0)+1;
  if(r.wk.n>=7&&!r.wk.got){r.wk.got=1;try{window.__wkReward&&setTimeout(window.__wkReward,1600)}catch(e){}}}
function spark(){try{for(let k=0;k<10;k++)part('spark',P.x+(Math.random()-.5)*30,P.y-14-Math.random()*16,{vy:-20-Math.random()*20,vx:(Math.random()-.5)*20,life:.7})}catch(e){}}
// ส่งเอง
function rqGive(i){const r=rqS(),x=r.L[i];if(!x||x.done||x.mail)return false;if(inv(x.m)<x.n){toast(L(`ยังมี${nmOf(x.m)}ไม่พอ (${inv(x.m)}/${x.n})`,`Not enough ${nmOf(x.m)} (${inv(x.m)}/${x.n})`),2200);return false}
  addInv(x.m,-x.n);x.done=1;hrAdd(x.id,HR_QUEST);const rw=rqReward(x);x.rw=rw;wkAdd(x.id);sfx('found');spark();save();
  setTimeout(()=>dialog(`<div class="found"><img src="${bigURL(NPCH[x.id].img(),6)}" alt=""><b>${hrNm(x.id)}</b><p>${L('"ได้แล้ว! ขอบใจมากนะ นี่ของตอบแทน"','"You brought it! Thank you so much. This is for you."')}</p><p><small>♥ +${HR_QUEST} · ${L('ได้','Got')} ${rw}</small></p></div>`,[[t('ok'),'y',null]]),120);return true}
// ฝากกัลลี
function rqMail(i){const r=rqS(),x=r.L[i];if(!x||x.done||x.mail||!postOK())return false;if(inv(x.m)<x.n)return false;
  addInv(x.m,-x.n);x.mail=1;r.mail.push({id:x.id,m:x.m,n:x.n,t:x.t});wkAdd(x.id);sfx('pop');save();
  toast(L(`ฝากกัลลีส่งให้${hrNm(x.id)}แล้ว · ของตอบแทนมาพรุ่งนี้เช้า`,`Gully will deliver it to ${hrNm(x.id)} · thanks arrive tomorrow morning`),3200);return true}
// หน้ารายละเอียด (จากหน้าวันนี้)
function rqDlg(i){const r=rqS(),x=r.L[i];if(!x)return;const N=NPCH[x.id],have=Math.min(inv(x.m),x.n),ok=have>=x.n,isl=(NPCD[x.id]&&NPCD[x.id].isl)||'home';
  let where='';try{where=sceneName(isl)}catch(e){}
  const st=x.done?L('ส่งแล้ว','Delivered'):x.mail?L('ฝากกัลลีแล้ว · ของตอบแทนมาพรุ่งนี้เช้า','Sent with Gully · thanks arrive tomorrow morning'):'';
  const B=[];
  if(!x.done&&!x.mail&&ok&&postOK())B.push([L('ฝากกัลลี (♥+2)','Send with Gully (♥+2)'),'n',()=>{rqMail(i);setTimeout(()=>{if(sheetKind)refreshSheet()},60)}]);
  B.push([L('ปิด','Close'),'y',null]);
  dialog(`<div class="found"><small>${L('คำขอ','Request')} · ${stars(x.t)}</small><img src="${bigURL(N.img(),6)}" alt=""><b>${hrNm(x.id)}</b><p>${L(`อยากได้${nmOf(x.m)} ${x.n} ชิ้น`,`Would love ${x.n} × ${nmOf(x.m)}`)}</p></div>`+
    `<div class="rqd"><div><img src="${iconG(x.m,3)}" alt=""><span>${nmOf(x.m)} <b>${x.done||x.mail?x.n:have}/${x.n}</b></span></div>`+
    `<div><img src="${icon('heart',3)}" alt=""><span>${L(`ส่งเองที่${where||'เกาะของเพื่อน'} ♥+4`,`Bring it to ${where||'their island'} ♥+4`)}<br><small>${L('หรือฝากกัลลีทางตู้ไปรษณีย์ ♥+2','or send it with Gully by mail ♥+2')}</small></span></div>`+
    `<div><img src="${icon('star',3)}" alt=""><span>${L('รางวัล: ','Reward: ')+rwHint(x.t)}</span></div>`+
    (st?`<div class="rqok">${st}</div>`:!postOK()?`<small class="rqh">${L('รู้จักกัลลีที่หาดทรายก่อน แล้วจะได้ตู้ไปรษณีย์ไว้ฝากส่ง','Meet Gully on the beach isle to get a mailbox for sending things')}</small>`:!ok?`<small class="rqh">${L('ของยังไม่พอ','Not enough yet')}</small>`:'')+`</div>`,B)}
// แถวในหน้าวันนี้ (a139 เรียก)
window.__rqRows=function(add){if(!rqTick())return;const r=rqS();
  r.L.forEach((x,i)=>{if(!NPCH[x.id])return;const have=Math.min(inv(x.m),x.n);
    add({k:'rq:'+x.id+':'+x.m+':'+x.d0,g:'ask',img:bigURL(NPCH[x.id].img(),2),ok:!!(x.done||x.mail),
      tx:()=>`<b>${hrNm(x.id)}</b> · ${nmOf(x.m)} ${x.done||x.mail?x.n:have}/${x.n} <i class="rqs">${stars(x.t)}</i>`+(x.done?'':x.mail?L(' · ฝากกัลลีแล้ว',' · sent with Gully'):have>=x.n?L(' · ส่งได้แล้ว!',' · ready!'):''),
      go:{fn:()=>rqDlg(i)},dn:()=>L(`ส่ง${nmOf(x.m)}ให้${hrNm(x.id)}`,`Brought ${nmOf(x.m)} to ${hrNm(x.id)}`)})});
  // Pixie (ภารกิจรายวันเดิม · 1 ข้อ · ได้ชา)
  try{if(S.dq&&S.dq.day===dayIdx())S.dq.q.forEach((x,i)=>{const have=Math.min(inv(x.m),x.n);
    add({k:'dq:'+i+':'+x.m,g:'ask',img:pxFaceURL(),ok:!!x.done,tx:()=>`<b>Pixie</b> · ${nmOf(x.m)} ${x.done?x.n:have}/${x.n}`+(x.done?'':have>=x.n?L(' · แตะเพื่อให้!',' · tap to give!'):''),
      go:{fn:()=>{if(x.done)return;if(inv(x.m)<x.n){toast(L(`Pixie อยากได้${nmOf(x.m)} ${x.n} ชิ้น · ได้ชาสมุนไพร`,`Pixie would love ${x.n} × ${nmOf(x.m)} · gives herbal tea`),2400);return}window.__g61.dqGive(i);setTimeout(()=>{if(sheetKind)refreshSheet()},80)}},
      dn:()=>L(`ให้${nmOf(x.m)} Pixie (ได้ชา)`,`Gave Pixie ${nmOf(x.m)} (tea)`)})})}catch(e){}
  // ของตอบแทนทางไปรษณีย์
  for(const g of r.got){if(!NPCH[g.id])continue;add({k:'rg:'+g.id+':'+g.m,g:'ev',img:icon('heart',3),tx:()=>L(`${hrNm(g.id)}ได้รับของแล้ว ฝากของตอบแทนมา: ${g.tx} (♥+2)`,`${hrNm(g.id)} got your parcel and sent back: ${g.tx} (♥+2)`)})}
  // นับรายสัปดาห์
  try{const w=wkNo(),n=r.wk.w===w?r.wk.n:0;const got=r.wk.w===w&&r.wk.got,nx=window.__wkNext&&window.__wkNext();if(r.L.length||n)add({k:'rw',g:'ask',img:got||!nx?icon('star',3):nx.img,tx:()=>got?L(`สัปดาห์นี้ช่วยเพื่อนครบ 7 ครั้งแล้ว! ได้รางวัลแล้ว`,`7 requests done this week! Reward received`):L(`สัปดาห์นี้ช่วยเพื่อน ${n}/7 ครั้ง · ครบ 7 ได้ของแต่ง`,`Requests this week: ${n}/7 · reach 7 for a decoration`)+(nx?`: <b>${nx.nm}</b>`:'')})}catch(e){}};
// Pixie ขอวันละ 1 ข้อ (ทับ dqTick)
dqTick=function(){if(!dqOn())return false;const d=dayIdx();let q=S.dq;
  if(!q||q.day!==d){q=S.dq=q||{day:d,q:[]};q.q=q.q.filter(x=>!x.done).slice(0,1);if(!q.q.length)q.q.push(dqNew([]));q.day=d;save()}return true};
// หน้าคุย: แถวคำขอ
{const ho=hrOpen;hrOpen=function(id){const rr=ho.apply(this,arguments);try{if(!dlgOpen||!rqOn())return rr;rqTick();const r=rqS(),i=r.L.findIndex(x=>x.id===id);if(i<0)return rr;const x=r.L[i];
    const acts=document.querySelectorAll('#dlg .hact'),last=acts[acts.length-1];if(!last)return rr;const have=Math.min(inv(x.m),x.n),ok=have>=x.n,dn=x.done||x.mail;
    last.insertAdjacentHTML('afterend',`<div class="hact ${dn?'dn':ok?'go':''}" data-rq="${i}"><img src="${iconG(x.m,3)}" alt=""><div><b>${dn?(x.done?L('ส่งของที่ขอแล้ว','Request delivered'):L('ฝากกัลลีส่งมาแล้ว','Sent with Gully')):L('คำขอ: ','Request: ')+nmOf(x.m)+' ×'+x.n} ${stars(x.t)}</b><small>${dn?'':`${nmOf(x.m)} ${have}/${x.n}`+(ok?L(' · แตะเพื่อให้ ♥+4',' · tap to give ♥+4'):L(' · ยังไม่พอ',' · not enough yet'))}</small></div></div>`);
    const el=document.querySelector('#dlg [data-rq]');el.onclick=()=>{if(dn)return;if(!ok){toast(L(`ยังมี${nmOf(x.m)}ไม่พอ (${inv(x.m)}/${x.n})`,`Not enough ${nmOf(x.m)} (${inv(x.m)}/${x.n})`),2200);return}dlgX();setTimeout(()=>rqGive(i),100)}}catch(e){}return rr}}
setInterval(()=>{try{if(S&&S.isleLocked&&!S.creating)rqTick()}catch(e){}},5000);
{const st=document.createElement('style');st.textContent=`.rqd{display:flex;flex-direction:column;gap:6px;margin:8px 4px 2px;text-align:left}.rqd>div{display:flex;align-items:center;gap:8px;font-size:13px}.rqd img{width:26px;height:26px;object-fit:contain;image-rendering:pixelated}.rqd small{opacity:.75}.rqd .rqok{justify-content:center;font-weight:800;color:#3d8a3a}.rqh{display:block;text-align:center;opacity:.8;font-size:12px}.rqs{font-style:normal;color:#e0a020;font-size:11px;letter-spacing:-1px}`;document.head.appendChild(st)}
window.__g140={rqDlgI:i=>rqDlg(i),rqS,rqTick,rqMake,rqGive,rqMail,rqDlg,rqReward,poolFor,postOK,wkNo,force:()=>{rqS().d=-1;return rqTick()}};
}
