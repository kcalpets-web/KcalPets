
/* ===== a132 · ☰ เมนูรวม (m87): ปุ่ม ☰ เปิดหน้าที่ใช้ล่าสุด (S.msec) · แถบหัวข้อล่างสุดของแผ่น (.mxB) สลับได้ทันที
   หัวข้อ = ปุ่มเดิมใน #bbar (เรียก onclick ของปุ่มนั้น) · จุดแดงคัดลอกจากปุ่มเดิม ===== */
{
const MSEC=[['bag','bag',['กระเป๋า','Bag']],['craftb','gbook',['สร้าง','Build']],['book','book',['สมุด','Journal']],['questb','quest',['เควส','Quests']],
  ['friendb','friends',['เพื่อน','Friends']],['calb','cal',['ปฏิทิน','Calendar']],['setb','settings',['ตั้งค่า','Settings']]];
const SK={};MSEC.forEach(m=>SK[m[1]]=m[0]);
function secGo(id){const b=$(id);if(!b||!b.onclick)return;S.msec=id;try{mOpen(false)}catch(e){}b.onclick();fromMenu=0}
const menuB=$('menub');
menuB.onclick=e=>{if(e)e.stopPropagation();try{audioInit();sfx('tap')}catch(_){}const id=S.msec&&$(S.msec)?S.msec:'bag';secGo(id)};
function secBar(){const sh=$('sheet');let bar=sh.querySelector('.mxB');const sec=SK[sheetKind];
  if(!sec){if(bar){bar.remove();sh.classList.remove('mxb')}return}
  if(!bar){bar=document.createElement('div');bar.className='mxB';sh.appendChild(bar);sh.classList.add('mxb')}
  bar.innerHTML=MSEC.filter(m=>$(m[0])).map(([id,k,lb])=>{const im=$(id).querySelector('img');return `<button class="${id===sec?'on':''}" data-msec="${id}"><img src="${im?im.src:''}" alt=""><span>${L(...lb)}</span>${dotOn(id)?'<i class="mdot"></i>':''}</button>`}).join('')}
const dotOn=id=>{const d=$(id).querySelector('.dot');if(!d)return false;if(d.classList.contains('on'))return true;const cs=d.style.display;return cs==='block'||cs==='inline-block'};
{const rs=refreshSheet;refreshSheet=function(){const r=rs.apply(this,arguments);try{secBar()}catch(e){}return r}}
{const cs=closeSheet;closeSheet=function(){const r=cs.apply(this,arguments);try{secBar()}catch(e){}return r}}
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('[data-msec]');if(!b)return;e.stopPropagation();const id=b.dataset.msec;if(SK[sheetKind]===id)return;
  try{sfx('tap')}catch(_){}secGo(id)},true);
{const st=document.createElement('style');st.textContent=`
#sheet .mxB{position:absolute;left:0;right:0;bottom:0;display:flex;gap:3px;padding:6px 6px calc(env(safe-area-inset-bottom) + 8px);background:#f6e9d2;border-top:2px solid rgba(74,52,40,.25);z-index:2}
#sheet .mxB button{position:relative;flex:1 1 0;min-width:0;display:flex;flex-direction:column;align-items:center;gap:1px;border:2px solid #4a3428;border-radius:10px;background:#fff8ef;padding:3px 1px 2px;font:700 10px/1.15 inherit;color:#4a3428;box-shadow:0 2px 0 #4a3428;white-space:nowrap;overflow:hidden}
#sheet .mxB button:active{transform:translateY(2px);box-shadow:0 0 0 #4a3428}
#sheet .mxB button img{width:24px;height:24px;object-fit:contain;image-rendering:pixelated}
#sheet .mxB button.on{background:#ffd75e}
#sheet .mxB .mdot{position:absolute;top:2px;right:3px;width:8px;height:8px;border-radius:50%;background:#ef5b63;box-shadow:0 0 0 2px #fff8ef}
#sheet.mxb .sh-body{padding-bottom:calc(env(safe-area-inset-bottom) + 76px)}
#app.mopen #bbar{display:none!important}
#app.land #sheet .mxB{padding:4px 6px calc(env(safe-area-inset-bottom) + 5px)}#app.land #sheet .mxB button{flex-direction:row;justify-content:center;gap:4px;padding:2px}#app.land #sheet .mxB button img{width:20px;height:20px}#app.land #sheet.mxb .sh-body{padding-bottom:calc(env(safe-area-inset-bottom) + 46px)}`;document.head.appendChild(st)}
window.__g132={MSEC,secGo,secBar,get kind(){return sheetKind}};
}
