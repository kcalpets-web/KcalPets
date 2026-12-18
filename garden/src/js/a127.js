/* ===== a127 · 💾 เซฟปลอดภัย (m82)
   สำเนาสำรอง: ก่อนเซฟทับ ถ้าสำรองล่าสุดเก่ากว่า 10 นาที → ย้าย _bak เป็น _bak2 แล้วเก็บเซฟเดิมลง _bak ({t,s})
   เซฟหลักเสียตอนเปิดเกม → loadBak() ใน index กู้จาก _bak/_bak2 (ของเสียเก็บไว้ที่ _broken) → แจ้งผู้เล่น
   เซฟลงไม่ได้ (พื้นที่เต็ม ฯลฯ) → เตือน (ไม่เกิน 1 ครั้ง/10 นาที)
   ตั้งค่า → เกม: "สำรองเซฟเป็นไฟล์" (ดาวน์โหลด .json) · "โหลดเซฟจากไฟล์" (ตรวจ v===1 แล้วถามก่อน · เซฟปัจจุบันเก็บลง _bak)
   เริ่มใหม่ (ลบ KEY) → ลบสำรองด้วย ===== */
{
const BAK=KEY+'_bak',BAK2=KEY+'_bak2',GAP=10*60e3;S.sv=S.sv||1;
let svErr=0,svWarn=0,svLock=0;
const SP0=Storage.prototype.setItem,RM0=Storage.prototype.removeItem;
Storage.prototype.setItem=function(k,v){try{const r=SP0.call(this,k,v);if(k===KEY)svErr=0;return r}catch(e){if(k===KEY)svErr=Date.now();throw e}};
Storage.prototype.removeItem=function(k){const r=RM0.call(this,k);if(k===KEY){try{RM0.call(this,BAK);RM0.call(this,BAK2)}catch(e){}}return r};
const bakT=()=>{try{const b=JSON.parse(localStorage.getItem(BAK));return b&&b.t||0}catch(e){return 0}};
function backup(force){try{const cur=localStorage.getItem(KEY);if(!cur)return false;const t=bakT();if(!force&&Date.now()-t<GAP)return false;
  const old=localStorage.getItem(BAK);if(old)SP0.call(localStorage,BAK2,old);SP0.call(localStorage,BAK,JSON.stringify({t:Date.now(),v:VER,s:cur}));return true}catch(e){return false}}
{const s0=save;save=function(){if(svLock)return;backup(false);const r=s0.apply(this,arguments);
  if(svErr&&Date.now()-svWarn>GAP){svWarn=Date.now();try{toast(L('เซฟไม่สำเร็จ! พื้นที่ในเครื่องอาจเต็ม · ไปที่ ตั้งค่า → เกม → สำรองเซฟเป็นไฟล์','Saving failed! Your device storage may be full · go to Settings → Game → Back up save to a file'),5000)}catch(e){}}return r}}
/* แจ้งเมื่อกู้จากสำรอง */
if(window.__svRestored)setTimeout(()=>{try{const d=new Date(window.__svRestored);dialog(`<div class="found"><b>${L('กู้เซฟจากสำเนาสำรองแล้ว','Save restored from backup')}</b><p>${L(`เซฟหลักเสียหาย จึงโหลดสำเนาเมื่อ ${d.toLocaleString('th-TH')} แทน`,`Your main save was damaged, so the backup from ${d.toLocaleString('en-GB')} was loaded instead`)}</p></div>`,[[t('ok'),'y',null]])}catch(e){}},2500);
/* ส่งออก / นำเข้า */
function fname(){const d=new Date(),z=n=>String(n).padStart(2,'0');return `tinygarden-save-${d.getFullYear()}${z(d.getMonth()+1)}${z(d.getDate())}-${z(d.getHours())}${z(d.getMinutes())}.json`}
let DLS=null;(function hk(n){try{if(window.claude&&typeof window.claude.use==='function'){window.claude.use('downloads').then(d=>{DLS=d||null}).catch(()=>{});return}}catch(e){}if(n<10)setTimeout(()=>hk(n+1),1500)})(0);
function exportSave(){try{save()}catch(e){}const raw=localStorage.getItem(KEY)||JSON.stringify(S);
  if(DLS){DLS.save({filename:fname(),data:new Blob([raw],{type:'application/json'})}).then(()=>{S.svExp=Date.now();save();toast(L('บันทึกไฟล์เซฟแล้ว · เก็บไฟล์ไว้ในที่ปลอดภัย','Save file downloaded · keep it somewhere safe'),2600)})
    .catch(()=>toast(L('ยังไม่ได้บันทึกไฟล์','The file was not saved'),2000));return}
  try{const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([raw],{type:'application/json'}));a.download=fname();document.body.appendChild(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},1500);
    S.svExp=Date.now();save();toast(L('บันทึกไฟล์เซฟแล้ว · เก็บไฟล์ไว้ในที่ปลอดภัย','Save file downloaded · keep it somewhere safe'),2600)}catch(e){toast(L('บันทึกไฟล์ไม่สำเร็จ','Could not save the file'),2000)}}
function importSave(){const inp=document.createElement('input');inp.type='file';inp.accept='.json,application/json,text/plain';
  inp.onchange=()=>{const f=inp.files&&inp.files[0];if(!f)return;const rd=new FileReader();rd.onload=()=>{let s=null;try{s=JSON.parse(rd.result)}catch(e){}
    if(!s||s.v!==1||!s.look){dialog(`<p>${L('ไฟล์นี้ไม่ใช่เซฟของสวนจิ๋ว','This file is not a Tiny Garden save')}</p>`,[[t('ok'),'y',null]]);return}
    const nm=s.pet&&s.pet.name?escH(s.pet.name):'';
    dialog(`<div class="found"><b>${L('โหลดเซฟจากไฟล์?','Load this save file?')}</b><p>${L(`เกมตอนนี้จะถูกแทนด้วยเซฟในไฟล์${nm?` (น้อง ${nm})`:''} · เกมตอนนี้ถูกเก็บเป็นสำรองไว้ 1 ชุด`,`Your current game will be replaced by the one in the file${nm?` (pet: ${nm})`:''} · the current game is kept as a backup`)}</p></div>`,
      [[t('cancel'),'w',null],[L('โหลด','Load'),'pink',()=>{try{backup(true);SP0.call(localStorage,KEY,JSON.stringify(s));svLock=1;S.look=null;location.reload()}catch(e){toast(L('โหลดไม่สำเร็จ','Could not load the save'),2200)}}]])};rd.readAsText(f)};
  inp.click()}
function ago(ms){if(!ms)return L('ยังไม่เคย','never');const m=Math.round((Date.now()-ms)/60e3);if(m<1)return L('เมื่อครู่','just now');if(m<60)return L(`${m} นาทีที่แล้ว`,`${m} min ago`);const h=Math.round(m/60);if(h<48)return L(`${h} ชั่วโมงที่แล้ว`,`${h} h ago`);return L(`${Math.round(h/24)} วันที่แล้ว`,`${Math.round(h/24)} days ago`)}
{const rs=refreshSheet;refreshSheet=function(){const r=rs.apply(this,arguments);try{if(sheetKind!=='settings'||!window.__g99||window.__g99.setTab!==2)return r;const m=document.querySelector('#shbody .smain');if(!m||m.querySelector('.svrow'))return r;
  const row=document.createElement('div');row.className='row svrow';
  row.innerHTML=`<div class="tx"><b>${L('สำรองเซฟ','Save backup')}</b><small>${L(`สำรองอัตโนมัติ: ${ago(bakT())} · ไฟล์: ${ago(S.svExp)}`,`Auto backup: ${ago(bakT())} · File: ${ago(S.svExp)}`)}</small></div>`+
    `<div style="display:flex;flex-direction:column;gap:6px"><button class="btn y" data-sv="exp">${L('สำรองเป็นไฟล์','Back up to file')}</button><button class="btn w" data-sv="imp">${L('โหลดจากไฟล์','Load from file')}</button></div>`;
  const rst=m.querySelector('[data-reset]'),rr=rst&&rst.closest('.row');if(rr)m.insertBefore(row,rr);else m.appendChild(row)}catch(e){}return r}}
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('[data-sv]');if(!b)return;e.stopPropagation();try{sfx('tap')}catch(_){}b.dataset.sv==='exp'?exportSave():importSave()},true);
window.__g127={get DLS(){return DLS},set DLS(v){DLS=v},lock:()=>svLock,backup,bakT,exportSave,importSave,err:()=>svErr,BAK,BAK2};
}
