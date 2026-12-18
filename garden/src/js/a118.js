/* ===== a118 · หน้าเควสเป็นแผ่นเมนูเหมือนกระเป๋า · กดกลับแล้วเมนูยังเปิด · เมนู 2 คอลัมน์ (m72) ===== */
{
// การ์ด #wish ไม่ขึ้นบนจออีก (ใช้หน้าเควสแทน)
setInterval(()=>{try{if(S&&S.qShow){S.qShow=0;hudTick()}}catch(e){}},500);
// จับ HTML ของกระดานบท (qBoard ใช้ dialog) มาใส่ในหน้าเควส
let QCAP=null;
{const d0=dialog;dialog=function(h){if(QCAP){QCAP.h=h;return}return d0.apply(this,arguments)}}
const QS={c:null,sel:null};
function boardHTML(){if(!S.q||!window.__g78)return '';QCAP={h:''};try{__g78.qBoard(QS.c,QS.sel)}catch(e){}const h=QCAP.h;QCAP=null;return h}
function curHTML(){const w=$('wish');if(!w||!w.classList.contains('on'))return '';const rows=[...w.querySelectorAll('.wi')];if(!rows.length)return '';
  const hd=w.querySelector(':scope>b'),hdt=hd?(hd.querySelector('.qn')||hd).textContent.trim():'';
  return `<div class="qsh">${hdt&&!w.classList.contains('pxq')?`<div class="qsh-h">${hdt}</div>`:''}`+rows.map(r=>{const c=r.cloneNode(true);c.querySelectorAll('.bx').forEach(x=>x.remove());const ic=c.querySelector('img.ic');const icS=ic?ic.src:'';if(ic)ic.remove();
    const btns=[...c.querySelectorAll('[data-dqg],[data-dqs]')].map(b=>{const o=b.outerHTML;b.remove();return o}).join('');
    return `<div class="qsh-r${r.classList.contains('dqd')?' dn':''}">${icS?`<img src="${icS}" alt="">`:''}<div class="qsh-t">${c.innerHTML}</div>${btns?`<div class="qsh-b">${btns}</div>`:''}</div>`}).join('')+`</div>`}
function questHTML(){const cur=curHTML(),bd=boardHTML();
  return (cur?`<div class="qsec">${L('ตอนนี้','Now')}</div>${cur}`:'')+(bd?`<div class="qsec">${L('บทนี้','This chapter')}</div><div class="qbx">${bd}</div>`:'')+
    (!cur&&!bd?`<div class="qsh-e">${L('ตอนนี้ยังไม่มีเควส','No quests right now')}</div>`:'')}
{const rs=refreshSheet;refreshSheet=function(){if(sheetKind!=='quest')return rs.apply(this,arguments);
  $('backb').textContent=t('back');$('shtitle').textContent=L('เควส','Quests');try{$('shicon').src=$('questb').querySelector('img').src}catch(e){}$('shbody').innerHTML=questHTML()}}
$('shbody').addEventListener('click',e=>{if(sheetKind!=='quest')return;const q=e.target.closest('.qs[data-q]'),a=e.target.closest('.ar[data-c]'),d=e.target.closest('[data-dqg],[data-dqs]');
  if(q){e.stopPropagation();sfx('tap');if(QS.c==null)QS.c=S.q.c;QS.sel=+q.dataset.q;refreshSheet();return}
  if(a){e.stopPropagation();sfx('tap');QS.c=(QS.c==null?S.q.c:QS.c)+ +a.dataset.c;QS.sel=null;refreshSheet();return}
  if(d){e.stopPropagation();const k=d.dataset.dqg!=null?'data-dqg':'data-dqs',w=$('wish').querySelector(`[${k}="${d.getAttribute(k)}"]`);if(w)w.click();setTimeout(()=>{if(sheetKind==='quest')refreshSheet()},120)}});
// ปุ่มเควส = เปิดหน้าเควส
$('questb').onclick=()=>{try{audioInit();sfx('tap')}catch(_){}QS.c=null;QS.sel=null;try{const b=$('wish').querySelector('.wi div div');S.qSeen=b?b.textContent:''}catch(e){}openSheet('quest');try{hudTick()}catch(e){}};
// เปิดจากเมนู → กดกลับ/แตะนอกแผ่น แล้วเมนูยังเปิดอยู่
let fromMenu=0,bkT=0;
$('bbar').addEventListener('click',e=>{if(e.target.closest('button'))fromMenu=1},true);
['backb','shade'].forEach(id=>$(id)&&$(id).addEventListener('pointerdown',e=>{if(id==='shade'&&e.target!==$('shade'))return;bkT=Date.now()},true));
{const cs=closeSheet;closeSheet=function(){const r=cs.apply(this,arguments);if(fromMenu){const back=Date.now()-bkT<900;fromMenu=0;
  if(back&&!dlgOpen&&!(typeof PM!=='undefined'&&PM.on)&&!CUT.on)setTimeout(()=>{if(!sheetKind&&!dlgOpen)mOpen(true)},30)}return r}}
// เมนู 2 คอลัมน์ (แนวตั้ง) · ปุ่มเควสอยู่เหนือปุ่มเมนู
const ORD={setb:1,calb:2,friendb:3,book:4,bag:5,craftb:6,questb:7};for(const id in ORD){const b=$(id);if(b)b.style.order=ORD[id]}
{const st=document.createElement('style');st.textContent=`
#app.mopen:not(.land) #bbar{display:grid!important;grid-template-columns:repeat(2,52px);direction:rtl;gap:6px;align-content:end}
#app:not(.land) #bbar>button{direction:ltr}
.qsec{font-weight:800;font-size:14px;margin:4px 2px 6px;opacity:.75}
.qsh{display:flex;flex-direction:column;gap:6px;margin-bottom:12px}
.qsh-h{font-weight:800;font-size:14px;margin:0 2px}
.qsh-r{display:flex;align-items:center;gap:10px;background:#fffdf7;border:2px solid #ecdcbf;border-radius:14px;padding:8px 10px}
.qsh-r.dn{opacity:.55}.qsh-r>img{width:32px;height:32px;image-rendering:pixelated;flex:none}
.qsh-t{flex:1;font-size:14px;font-weight:700;line-height:1.3}.qsh-t small{display:block;font-weight:400;font-size:12px;opacity:.75}
.qsh-b{display:flex;flex-direction:column;gap:4px;flex:none}.qsh-b button{border:2px solid var(--ink);border-radius:9px;background:#fff8ef;font:inherit;font-size:12px;font-weight:700;padding:2px 8px;color:var(--ink)}
.qbx{background:#fffdf7;border:2px solid #ecdcbf;border-radius:14px;padding:8px}
.qsh-e{text-align:center;opacity:.7;padding:30px 0}`;document.head.appendChild(st)}
window.__g118={questHTML,QS};
}
