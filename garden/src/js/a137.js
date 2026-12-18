/* ===== a137 · ชีวิต NPC รอบ 4 (m90): ตลาดนัดที่เกาะบ้าน · ไปเยี่ยมเพื่อนตอนเย็น · วันหยุดประจำสัปดาห์ (ใน a134)
   ตลาดนัด: วันที่ 7 14 21 28 (ไม่ตรงงานเทศกาล) 09–15 น. · เพื่อนที่รู้จักแล้วสูงสุด 5 คนมาเดินเที่ยวที่เกาะบ้าน · แตะคุยได้ + แลกของคนละ 1 อย่าง
   ไปเยี่ยม: วันอื่น 17–21 น. เพื่อนสนิท 1 คู่ (`__g136.PAIR`) คนหนึ่งไปเดินเล่นที่เกาะของอีกคน · ระหว่างนั้นไม่อยู่ที่เกาะตัวเอง
   ใช้ระบบเดินเล่นของ a134 ผ่าน `window.__npVis(id)` → {k:'mk'|'vs',isl,an,host} ===== */
{
const MKD=[7,14,21,28],MK0=9,MK1=15,VS0=17,VS1=21;
const okId=id=>{const d=NPCD[id];if(!d||!NPCH[id]||d.night||d.sea||d.elder||id==='d1'||id==='ht'||id==='lm'||id==='ew'||id==='bl')return false;try{return !!hrS(id).met}catch(e){return false}};
const hx=n=>{n=(n^61)^(n>>>16);n=n+(n<<3);n=n^(n>>>4);n=Math.imul(n,0x27d4eb2d);return (n^(n>>>15))>>>0};
function isMarket(){try{if(!S||!S.isleLocked||!S.px||!S.px.met)return false;const c=calNow();if(!MKD.includes(c.d))return false;
  const F=window.__g116&&window.__g116.FES.find(f=>f.m===c.m&&f.d===c.d);return !F}catch(e){return false}}
const mkOpen=()=>{const h=hourNow();return isMarket()&&h>=MK0&&h<MK1};
let MKC={k:null,L:[]};
function mkList(){const k=dayNo();if(MKC.k===k)return MKC.L;const c=Object.keys(NPCD).filter(okId);
  c.sort((a,b)=>hx(k*31+a.charCodeAt(0)*7+a.charCodeAt(1))-hx(k*31+b.charCodeAt(0)*7+b.charCodeAt(1)));return (MKC={k,L:c.slice(0,5)}).L}
let VSC={k:null,v:null};
function visit(){const k=dayNo();if(VSC.k===k)return VSC.v;let v=null;
  try{if(!isMarket()&&S&&S.isleLocked&&hx(k*13+5)%100<60){const P2=window.__g136&&window.__g136.PAIR||{};const ids=Object.keys(P2).filter(a=>okId(a)&&okId(P2[a])&&NPCD[a].isl!==NPCD[P2[a]].isl&&S.visited&&S.visited[NPCD[P2[a]].isl]);
    if(ids.length){const a=ids[hx(k*7+1)%ids.length];v={id:a,host:P2[a],isl:NPCD[P2[a]].isl}}}}catch(e){}
  return (VSC={k,v}).v}
const vsOpen=()=>{const h=hourNow();return h>=VS0&&h<VS1};
// จุดตลาด: ห่างจุดขึ้นฝั่ง 4–7 ก้าว บนพื้นเรียบ
let MSP={k:null,p:null};
function mkSpot(){const k=SCN+dayIdx();if(MSP.k===k)return MSP.p;let p=null;
  try{const sx=Math.floor(LAND[0]/TS),sy=Math.floor(LAND[1]/TS),{D,list}=bfs(sx,sy);
    for(const i of list){if(D[i]<4)continue;if(D[i]>7)break;const x=i%MW,y=(i/MW)|0;if(!obj(x,y)&&walkable(x,y)){p=[x,y];break}}
    if(!p)p=[sx,sy]}catch(e){}
  return (MSP={k,p}).p}
window.__npVis=function(id){if(!S||!S.isleLocked)return null;
  if(mkOpen()&&mkList().includes(id))return {k:'mk',isl:'home',an:SCN==='home'?mkSpot():null};
  const v=visit();if(v&&v.id===id&&vsOpen()){let an=null;if(SCN===v.isl)try{an=window.__g134.anchorOf(v.host)}catch(e){}return {k:'vs',isl:v.isl,host:v.host,an}}
  return null};
const iNm=k=>{try{return L(ISLE[k].th,ISLE[k].en)}catch(e){return k}};
window.__npVisTx=function(id){const v=window.__npVis(id);if(!v)return '';
  return v.k==='mk'?L('ไปตลาดนัดที่เกาะบ้าน','At the market on your island'):L(`ไปเยี่ยม${hrNm(v.host)}ที่${iNm(v.isl)}`,`Visiting ${hrNm(v.host)} on ${iNm(v.isl)}`)};
// แตะที่เดิมตอนไม่อยู่ = บอกว่าไปไหน
const awayHere=id=>{const v=window.__npVis(id);return v&&NPCD[id]&&NPCD[id].isl===SCN&&v.isl!==SCN?v:null};
const awayMsg=id=>{toast(L(`${hrNm(id)}ไม่อยู่ · `,`${hrNm(id)} is out · `)+window.__npVisTx(id),2600);sfx('tap')};
{const h0=hrOpen;hrOpen=function(id){try{if(awayHere(id))return awayMsg(id)}catch(e){}return h0.apply(this,arguments)}}
{const t0=npTap;npTap=function(id){try{if(awayHere(id))return awayMsg(id)}catch(e){}return t0.apply(this,arguments)}}
// ---------- แลกของที่ตลาด ----------
const MKT={marsh:[[{fiber:4},{rice:2}],[{pebble:4},{clay:2}]],shore:[[{branch:4},{shell:2}],[{fiber:4},{coral:1}]],shroom:[[{leaf:6},{resin:2}],[{branch:4},{mushroom:2}]],
  desert:[[{pebble:5},{bone:2}],[{leaf:5},{cactus:2}]],ruins:[[{wood:3},{scrap:2}],[{clay:3},{brick:2}]],light:[[{wood:3},{seaglass:1}],[{fiber:4},{rope:1}]],
  fly:[[{leaf:6},{amber:1}],[{branch:5},{eleaf:1}]],north:[[{wood:3},{lichen:1}],[{pebble:6},{icecry:1}]]};
const has=k=>!!(MAT[k]||ITEM[k]);
function offer(id){const L0=(MKT[NPCD[id].isl]||[]).filter(t=>Object.keys(t[0]).concat(Object.keys(t[1])).every(has));if(!L0.length)return [{wood:2},{plank:1}];return L0[hx(dayIdx()+id.charCodeAt(0))%L0.length]}
const tx=n=>Object.keys(n).map(k=>`${hrName(k)} ×${n[k]}`).join(' ');
const mkDone=id=>{const m=S.mkt;return !!(m&&m.d===dayIdx()&&m.i.includes(id))};
const MI=k=>{try{return hrIcon(k)}catch(e){return icon('bag',3)}};
function mkDlg(id){const t=offer(id),dn=mkDone(id),ok=Object.keys(t[0]).every(k=>inv(k)>=t[0][k]);
  dialog(`<div class="found"><small>${L('ตลาดนัดเกาะบ้าน','Island market')}</small><img src="${bigURL(NPCI[id]||NPCH[id].img(),4)}" alt=""><b>${L(`"ของจาก${iNm(NPCD[id].isl)} แลกกันไหม"`,`"Goods from ${iNm(NPCD[id].isl)}. Fancy a swap?"`)}</b></div>
    <div class="plist"><div class="prow"><img src="${MI(Object.keys(t[1])[0])}" alt=""><div style="flex:1;min-width:0;line-height:1.25"><small>${tx(t[0])}</small><br><b>→ ${tx(t[1])}</b></div><button class="btn ${dn?'n':ok?'y':'w'}" data-mkx${dn?' disabled':''}>${dn?L('แลกแล้ว','Done'):L('แลก','Swap')}</button></div></div>`,
    [[L('กลับ','Back'),'w',()=>hrOpen(id)]]);
  const b=document.querySelector('#dlg [data-mkx]');if(b)b.onclick=()=>{if(mkDone(id))return;if(!Object.keys(t[0]).every(k=>inv(k)>=t[0][k])){toast(L('ของยังไม่พอ','Not enough to swap'),1500);return}
    for(const k in t[0])addInv(k,-t[0][k]);for(const k in t[1])gainMat(k,t[1][k]);const m=(S.mkt&&S.mkt.d===dayIdx())?S.mkt:{d:dayIdx(),i:[]};m.i.push(id);S.mkt=m;
    try{hrAdd(id,1)}catch(e){}save();sfx('found');dlgX();setTimeout(()=>mkDlg(id),120)}}
{const ho=hrOpen;hrOpen=function(id){const r=ho.apply(this,arguments);try{const v=window.__npVis(id);if(!v||v.k!=='mk'||SCN!=='home'||!dlgOpen)return r;
  const acts=document.querySelectorAll('#dlg .hact'),last=acts[acts.length-1];if(!last||document.querySelector('#dlg [data-mk]'))return r;const dn=mkDone(id),t=offer(id);
  last.insertAdjacentHTML('afterend',`<div class="hact${dn?' dn':' go'}" data-mk="${id}"><img src="${MI(Object.keys(t[1])[0])}" alt=""><div><b>${dn?L('แลกของแล้ววันนี้','Swapped today'):L('แลกของตลาดนัด','Market swap')}</b><small>${tx(t[0])} → ${tx(t[1])}</small></div></div>`);
  document.querySelector('#dlg [data-mk]').onclick=()=>{if(dn){sfx('tap');return}dlgX();setTimeout(()=>mkDlg(id),120)}}catch(e){}return r}}
// ---------- ประกาศ + ปฏิทิน ----------
setInterval(()=>{try{if(!S||!S.isleLocked||!S.px||!S.px.met||SCN==='sea'||CUT.on||$('app').classList.contains('fest'))return;const k=dayIdx(),h=hourNow();
  if(isMarket()&&h>=6&&h<MK1&&S.mkN!==k){S.mkN=k;save();pxToast(L(`วันนี้มีตลาดนัดที่เกาะบ้าน ${MK0}–${MK1} น. เพื่อน ๆ จะแวะมา!`,`Market day on your island, ${MK0}:00–${MK1}:00. Friends are dropping by!`),6000)}
  else if(!isMarket()&&h>=6&&h<12&&S.mkN!==k){const c=calNow();if(MKD.includes(c.d+1)){S.mkN=k;save();pxToast(L('พรุ่งนี้มีตลาดนัดที่เกาะบ้านนะ','Market day on your island tomorrow!'),5000)}}}catch(e){}},2000);
{const rs=refreshSheet;refreshSheet=function(){rs.apply(this,arguments);try{if(sheetKind!=='cal')return;const b=$('shbody');if(!b||b.querySelector('.cal-mk'))return;let h=b.innerHTML;const im=bigURL(SP.bag,2);
  for(const d of MKD)h=h.replace(new RegExp(`(<div class="d[^"]*"(?: data-calw="[^"]*")?>)${d}(?=<)`),`$1${d}<img class="mk" src="${im}" alt="">`);
  const sec=`<div class="cal-mk"><img src="${bigURL(SP.bag,3)}" alt=""><div><b>${L('ตลาดนัดเกาะบ้าน','Island market')}</b> · ${L('วันที่ 7 14 21 28','days 7, 14, 21, 28')}<br><small>${MK0}:00–${MK1}:00 · ${L('เพื่อนที่รู้จักแวะมาเดินเล่นและแลกของ (เว้นวันเทศกาล)','friends you know drop by to swap goods (not on festival days)')}</small></div></div>`;
  h=h.replace('<div class="cal-sec">',sec+'<div class="cal-sec">');b.innerHTML=h}catch(e){}}}
{const st=document.createElement('style');st.textContent=`.cal-mk{display:flex;gap:8px;align-items:center;text-align:left;margin:6px 0;padding:6px 8px;border-radius:8px;background:#f3e6cc;font-size:12px;line-height:1.3}
.cal-mk img{width:24px;height:24px;image-rendering:pixelated}img.mk{position:absolute;right:1px;bottom:1px;width:10px;height:10px;image-rendering:pixelated}`;document.head.appendChild(st)}
window.__g137={MKD,isMarket,mkOpen,mkList,visit,mkSpot,offer,mkDlg,MKT,reset:()=>{MKC.k=null;VSC.k=null;MSP.k=null}};
}
