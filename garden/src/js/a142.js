
/* ===== a142 ตู้ไปรษณีย์หน้าบ้าน (m94) · รู้จักกัลลีแล้วได้ตู้ 1 ใบ (ชุดวาง k_mbox · O113) · แตะตู้ = ฝากของตามคำขอ + ดูของตอบแทน · ธงยก = มีของตอบแทนที่ยังไม่ได้ดู ===== */
{
const ART={"up":["..............ky..","..............kyk.","...kkkkkkkkk..kyYk","..krrwrrrrrrk.kyk.",".krrrrrrrrrrRkk...",".krrrrrrrrrrRkk...","kkkkkkkkkkkkkRk...","kmwmmmmmmmmkRkk...","kmkkkkkkkkmkRk....","kmkeeeeeekmkRk....","kmkeyeeeekmkRk....","kmkkkkkkkkmkRk....","kRRRRRRRRRRRRk....","kkkkkkkkkkkkkk....",".....kbBk.........",".....kbBk.........",".....kbBk.........",".....kbBk.........",".....kbBk.........","...g.kbBk.g.......","..kgkbbbBBkGk.....","...kkkkkkkkk......"],"dn":[".................",".................","...kkkkkkkkk.....","..krrwrrrrrrk....",".krrrrrrrrrrRk...",".krrrrrrrrrrRk...","kkkkkkkkkkkkkRk..","kmwmmmmmmmmkRkkkk","kmkkkkkkkkmkRkyyk","kmkeeeeeekmkRkkkk","kmkeyeeeekmkRk...","kmkkkkkkkkmkRk...","kRRRRRRRRRRRRk...","kkkkkkkkkkkkkk...",".....kbBk........",".....kbBk........",".....kbBk........",".....kbBk........",".....kbBk........","...g.kbBk.g......","..kgkbbbBBkGk....","...kkkkkkkkk....."]},O_MBOX=113,MS={up:spr(ART.up,PAL),dn:spr(ART.dn,PAL)},T='mbox',ID='k_mbox';
const th='ตู้ไปรษณีย์',en='Mailbox';
KIT[ID]={t:T,n:1,th,en,need:{},use:['กัลลีฝากมาให้ · แตะตู้เพื่อฝากของตามคำขอ ของตอบแทนมาตอนเช้า','A gift from Gully · tap it to mail requested items; thanks arrive in the morning']};KITT[T]=ID;KITO[O_MBOX]=T;BLOCK[O_MBOX]=1;
MAT[ID]=Object.assign(MAT[ID]||{},{id:ID,th,en,cat:'kit',kit:1});MSP[ID]=MS.up;SP['t_'+T]=MS.up;
if(!TOOLS.some(x=>x.id===T))TOOLS.splice(TOOLS.findIndex(t2=>t2.id==='erase'),0,{id:T,th,en,need:ID});TOOLC[T]='#ef5b63';MCOL[O_MBOX]='#ef5b63';
const rq=()=>window.__g140.rqS();
const flag=()=>{try{const r=S.rq;return !!(r&&r.got&&r.got.length&&r.gotSeen!==r.d)}catch(e){return false}};
{const a9=applyTool;applyTool=function(tool,x,y,st){if(tool!==T)return a9.apply(this,arguments);
  if(!PM.place||SCN!=='home'||!inb(x,y)||kitN(tool)<1)return false;const i=x+y*MW;if(st.has(i))return false;const m=MAP[i],o=OBJ[i];
  if(m===SEA||m===WATER||(o&&!GRASSO(o)&&o!==O_DECK)||isFace(x,y))return false;st.set(i,[MAP[i],HGT[i],OBJ[i]]);OBJ[i]=O_MBOX;
  S.kit[tool]--;const kd=st.kd||(st.kd={});kd[tool]=(kd[tool]||0)-1;return true}}
{const d11=drawObj11;drawObj11=function(x,y,o,list,Lt){if(o!==O_MBOX)return d11.apply(this,arguments);const X=x*TS+8,Y=y*TS,up=flag(),s=up?MS.up:MS.dn;
  list.push([Y+12,()=>{castShadow(X,Y+14,12,3,Lt);ds(s,X,Y+15);if(up){const b=Math.round(Math.sin(T2()*4)*1.5);g.fillStyle='#ffd75e';g.fillRect(X+6,Y+15-s.height-4+b,1,1)}}])}}
const T2=()=>performance.now()/1000;
// แตะตู้
function mbOpen(){const r=rq();try{window.__g140.rqTick()}catch(e){}sfx('pop');let h='';
  if(r.got&&r.got.length&&r.gotSeen!==r.d){h+=`<div class="mbg"><b>${L('ของตอบแทนเช้านี้','This morning’s thanks')}</b>`+r.got.filter(g=>NPCH[g.id]).map(g=>`<div><img src="${bigURL(NPCH[g.id].img(),2)}" alt=""><span>${L(`${hrNm(g.id)}: ${g.tx} · ♥+2`,`${hrNm(g.id)}: ${g.tx} · ♥+2`)}</span></div>`).join('')+`</div>`;r.gotSeen=r.d;save()}
  const L0=r.L.map((x,i)=>[x,i]).filter(([x])=>NPCH[x.id]);
  h+=`<div class="hacts">`+(L0.length?L0.map(([x,i])=>{const have=Math.min(inv(x.m),x.n),ok=have>=x.n,dn=x.done||x.mail;
    return `<div class="hact ${dn?'dn':ok?'go':''}" data-mb="${i}"><img src="${bigURL(NPCH[x.id].img(),2)}" alt=""><div><b>${hrNm(x.id)} · ${nmOf(x.m)} ×${x.n}</b><small>${x.done?L('ส่งเองแล้ว','Delivered in person'):x.mail?L('ฝากแล้ว · ของตอบแทนมาพรุ่งนี้เช้า','Mailed · thanks arrive tomorrow morning'):`${nmOf(x.m)} ${have}/${x.n}`+(ok?L(' · แตะเพื่อฝากส่ง ♥+2',' · tap to mail ♥+2'):L(' · ยังไม่พอ',' · not enough yet'))}</small></div></div>`}).join(''):`<div class="hsm">${L('วันนี้ยังไม่มีคำขอ','No requests today')}</div>`)+`</div>`;
  dialog(`<div class="found"><img src="${bigURL(flag()?MS.up:MS.dn,5)}" alt=""><b>${L('ตู้ไปรษณีย์','Mailbox')}</b><small>${L('ฝากกัลลีส่งของตามคำขอ · ส่งถึงเช้าวันถัดไป','Gully delivers requested items by the next morning')}</small></div>`+h,[[L('ปิด','Close'),'y',null]]);
  $('dlg').querySelectorAll('[data-mb]').forEach(el=>el.onclick=()=>{const i=+el.dataset.mb,x=r.L[i];if(!x||x.done||x.mail)return;
    if(inv(x.m)<x.n){toast(L(`ยังมี${nmOf(x.m)}ไม่พอ (${inv(x.m)}/${x.n})`,`Not enough ${nmOf(x.m)} (${inv(x.m)}/${x.n})`),2200);return}
    window.__g140.rqMail(i);dlgX();setTimeout(mbOpen,150)})}
PZACT.mbox=()=>mbOpen();
{const gt=gatherTap;gatherTap=function(tx,ty){if(SCN==='home'&&!PM.on){for(const [x,y] of [[tx,ty],[tx,ty+1]]){if(inb(x,y)&&obj(x,y)===O_MBOX){if(pzGo(x,y,{k:'pz',f:'mbox'}))mbOpen();return true}}}return gt.apply(this,arguments)}}
// กัลลีฝากตู้มาให้ (ครั้งเดียว)
function gift(){if(S.mbGot||!S.isleLocked||S.creating||dlgOpen||CUT.on||(typeof INTRO!=='undefined'&&INTRO.on)||SCN!=='home')return;let met=false;try{met=!!hrS('gl').met}catch(e){}if(!met)return;
  S.mbGot=1;S.kit=S.kit||{};S.kit[T]=(S.kit[T]||0)+1;S.found=S.found||{};S.found[ID]=1;try{$('ptools').dataset.built=''}catch(e){}sfx('found');save();
  dialog(`<div class="letter"><img src="${bigURL(MS.dn,5)}" alt=""><b>${L('ตู้ไปรษณีย์จากกัลลี','A mailbox from Gully')}</b><p>${L('"วางไว้หน้าบ้านนะ! อยากส่งอะไรให้เพื่อน ใส่ตู้ไว้ ข้าจะบินไปส่งให้ถึงเช้าวันรุ่งขึ้นเลย"','"Put it in front of your house! Drop in anything for a friend and I’ll fly it over by the next morning."')}</p><p><small>${L('ธงยกขึ้น = มีของตอบแทนมาถึง','Flag up = thanks have arrived')}</small></p></div>`,[[L('วางเลย','Place it'),'w',()=>placeMode(T)],[t('ok'),'y',null]])}
setInterval(()=>{try{gift()}catch(e){}},3000);
{const se=strokeEnd;strokeEnd=function(c){const tool=PM.tool,st=PM.stroke;se.apply(this,arguments);if(PM.place&&tool===T&&st&&st.kd&&st.kd[tool])toast(L('วางตู้ไปรษณีย์แล้ว!','Mailbox placed!'),1800)}}
{const st=document.createElement('style');st.textContent=`.mbg{background:#fff4c2;border:2px solid rgba(74,52,40,.2);border-radius:10px;padding:6px 8px;margin:6px 0;text-align:left;font-size:13px}.mbg>div{display:flex;align-items:center;gap:6px;margin-top:4px}.mbg img{width:24px;height:24px;image-rendering:pixelated}`;document.head.appendChild(st)}
window.__g142={O_MBOX,MS,mbOpen,gift,flag,put:(dx,dy)=>{const x=Math.round(P.x/TS)+dx,y=Math.round(P.y/TS)+dy;OBJ[x+y*MW]=O_MBOX;return [x,y]}};
}
