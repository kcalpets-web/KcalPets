
/* ===== a133 · ⌨️ คีย์บอร์ด (m87): WASD/ลูกศร เดิน (ชนตาม canStep) · E/Space ทำงานช่องที่หันหน้า (จำลองการแตะ) · Space ค้างตอนปลากินเบ็ด
   ทะเล: บังคับเรือ · Tab เมนูรวม · Q/E สลับหัวข้อ · Esc ปิด/ย้อน · Enter ปุ่มหลัก · +/− ซูม · M แผนที่ · โหมดวาง: 1–9 Z Enter
   ไม่ทำงานตอนพิมพ์ในช่องข้อความ · ปุ่มลัดอยู่ในตั้งค่า > คำแนะนำ ===== */
{
const KD={};const MV_K={w:[0,-1],arrowup:[0,-1],s:[0,1],arrowdown:[0,1],a:[-1,0],arrowleft:[-1,0],d:[1,0],arrowright:[1,0]};
const typing=e=>{const t=e.target;return t&&(t.tagName==='INPUT'||t.tagName==='TEXTAREA'||t.isContentEditable)};
const uiBusy=()=>dlgOpen||!!sheetKind||(CUT&&CUT.on)||PM.on;
function kvec(){let x=0,y=0;for(const k in KD){const v=MV_K[k];if(v&&KD[k]){x+=v[0];y+=v[1]}}const d=Math.hypot(x,y);return d?[x/d,y/d]:null}
// ---- เดิน ----
function kstep(vx,vy,dt){const sp=62*dt,cx=Math.floor(P.x/TS),cy=Math.floor(P.y/TS);let moved=false;
  if(vx){const nx=P.x+vx*sp,px=Math.floor((nx+(vx>0?4:-4))/TS);if(px===cx||canStep(cx,cy,px,cy)){P.x=nx;moved=true}}
  const cx2=Math.floor(P.x/TS);
  if(vy){const ny=P.y+vy*sp,py=Math.floor((ny+(vy>0?2:-3))/TS);if(py===cy||canStep(cx2,cy,cx2,py)){P.y=ny;moved=true}}
  if(Math.abs(vx)>Math.abs(vy)*1.2)P.dir=vx>0?'r':'l';else if(vy)P.dir=vy>0?'d':'u';else if(vx)P.dir=vx>0?'r':'l';
  if(moved){P.anim+=dt;const l=trail[trail.length-1];if(!l||Math.hypot(l[0]-P.x,l[1]-P.y)>2){trail.push([P.x,P.y]);if(trail.length>60)trail.shift()}}
  return moved}
{const pu=playerUpdate;playerUpdate=function(dt){const v=kvec();
  if(v&&SCN==='sea'&&!uiBusy()){SAIL.hold=true;SAIL.tx=P.x+v[0]*120;SAIL.ty=P.y+v[1]*120;KD._sail=1}
  else if(KD._sail&&!v){SAIL.hold=false;KD._sail=0}
  let m=false;if(v&&SCN!=='sea'&&!P.work&&!uiBusy()&&(!FISH||FISH.st==='idle')){P.path=[];P.act=null;mark=null;m=kstep(v[0],v[1],dt)}
  const r=pu.apply(this,arguments);if(m)P.idle=0;return r}}
// ---- ทำงาน: จำลองการแตะช่องตรงหน้า ----
const DIRV={u:[0,-1],d:[0,1],l:[-1,0],r:[1,0]};
function tapAt(wx,wy){const r=cv.getBoundingClientRect(),k=r.width/VW,X=r.left+(wx-cam.x)*k,Y=r.top+(wy-cam.y)*k;
  const o={clientX:X,clientY:Y,pointerId:777,isPrimary:true,bubbles:true,cancelable:true,button:0,pointerType:'mouse'};
  cv.dispatchEvent(new PointerEvent('pointerdown',o));cv.dispatchEvent(new PointerEvent('pointerup',o));cv.dispatchEvent(new MouseEvent('click',o))}
function interest(x,y){if(!inb(x,y))return 0;const o=OBJ[x+y*MW];if(o&&!GRASSO(o))return 3;if(dropsHere().some(d=>d.x===x&&d.y===y))return 3;const m=at(x,y);if(m===SOIL)return 2;if(m===WATER||m===SEA)return 1;return 0}
function kact(){if(SCN==='sea')return;const cx=Math.floor(P.x/TS),cy=Math.floor(P.y/TS),dv=DIRV[P.dir]||[0,1];
  let best=[cx+dv[0],cy+dv[1]],bs=interest(best[0],best[1])*2+1;
  if(bs<4)for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++){if(!dx&&!dy)continue;const s=interest(cx+dx,cy+dy)*2-(Math.abs(dx)+Math.abs(dy))*.4;if(s>bs){bs=s;best=[cx+dx,cy+dy]}}
  const [tx,ty]=best;tapAt(tx*TS+8,ty*TS+(interest(tx,ty)===3?10:9))}
// ---- ปุ่ม ----
const btn=sel=>{const b=document.querySelector(sel);if(b&&!b.disabled){b.click();return true}return false};
function secStep(d){const M=window.__g132&&__g132.MSEC;if(!M)return;const cur=M.findIndex(m=>m[1]===sheetKind);if(cur<0)return;const ids=M.filter(m=>$(m[0])).map(m=>m[0]);let i=ids.indexOf(M[cur][0]);i=(i+d+ids.length)%ids.length;try{sfx('tap')}catch(_){}__g132.secGo(ids[i])}
const inSec=()=>window.__g132&&__g132.MSEC.some(m=>m[1]===sheetKind);
addEventListener('keydown',e=>{if(typing(e)||e.ctrlKey||e.metaKey||e.altKey)return;const k=(e.key||'').toLowerCase();try{audioInit()}catch(_){}
  if(MV_K[k]){KD[k]=1;if(!dlgOpen&&!sheetKind)e.preventDefault();return}
  if(e.repeat&&k!==' ')return;
  if(k==='escape'){if(dlgOpen){btn('#dlg.on .acts button:first-child');return}if(sheetKind){closeSheet();return}if(PM.on){btn('#pdone');return}if($('app').classList.contains('mopen')){mOpen(false);return}return}
  if(k==='enter'){if(dlgOpen){e.preventDefault();btn('#dlg.on .acts button:last-child');return}if(PM.on){btn('#pdone');return}return}
  if(k==='tab'){e.preventDefault();if(dlgOpen||(CUT&&CUT.on)||PM.on)return;if(sheetKind){closeSheet();return}$('menub').onclick();return}
  if(sheetKind&&inSec()&&(k==='q'||k==='e')){secStep(k==='q'?-1:1);return}
  if(PM.on){if(k>='1'&&k<='9'){const t=document.querySelectorAll('#ptools .tb')[+k-1];if(t)t.click();return}if(k==='z'){btn('#pundo');return}}
  if(k==='+'||k==='='){setZoom(zoomI-1);return}if(k==='-'||k==='_'){setZoom(zoomI+1);return}
  if(uiBusy())return;
  if(k===' '){e.preventDefault();if(FISH&&(FISH.st==='bite'||FISH.st==='reel')){FISH.hold=true;return}if(e.repeat)return;kact();return}
  if(k==='e'){kact();return}
  if(k==='m'){btn('#mapb');return}});
addEventListener('keyup',e=>{const k=(e.key||'').toLowerCase();if(MV_K[k])KD[k]=0;if(k===' '&&FISH)FISH.hold=false});
addEventListener('blur',()=>{for(const k in KD)KD[k]=0;if(SAIL)SAIL.hold=false});
// ---- ตั้งค่า > คำแนะนำ: รายการปุ่ม (เฉพาะเครื่องที่มีเมาส์) ----
const desk=matchMedia('(hover:hover) and (pointer:fine)').matches;
const KEYS=()=>[['W A S D / ← ↑ → ↓',L('เดิน · ในทะเลบังคับเรือ','Walk · steer the boat at sea')],['E / Space',L('ทำงานกับช่องตรงหน้า (ตัด เก็บ รดน้ำ คุย ตกปลา)','Use what is in front of you (chop, pick, water, talk, fish)')],
  ['Space ค้าง',L('ดึงเบ็ดตอนปลากิน','Hold to reel in a fish')],['Tab',L('เปิด/ปิดเมนู','Open or close the menu')],['Q / E',L('สลับหัวข้อในเมนู','Switch menu pages')],
  ['Esc',L('ปิด · ย้อนกลับ','Close · go back')],['Enter',L('ปุ่มหลักในกล่องข้อความ','Main button in a dialog')],['+ / −',L('ซูม','Zoom')],['M',L('แผนที่','Map')],['1–9 · Z',L('โหมดวางของ: เลือกเครื่องมือ · ย้อน','Place mode: pick a tool · undo')]];
{const rs=refreshSheet;refreshSheet=function(){const r=rs.apply(this,arguments);try{if(!desk||sheetKind!=='settings'||!window.__g99||__g99.setTab!==1)return r;const m=document.querySelector('#shbody .smain');if(!m||m.querySelector('.kbl'))return r;
  const d=document.createElement('div');d.className='kbl';d.innerHTML=`<b>${L('ปุ่มคีย์บอร์ด','Keyboard')}</b>`+KEYS().map(([a,b])=>`<div><kbd>${a==='Space ค้าง'?L('Space ค้าง','Hold Space'):a}</kbd><span>${b}</span></div>`).join('');m.appendChild(d)}catch(e){}return r}}
{const st=document.createElement('style');st.textContent=`.kbl{background:#fff8ef;border:2px solid rgba(74,52,40,.18);border-radius:12px;padding:8px 10px;margin-top:8px;font-size:12px}
.kbl>b{display:block;margin-bottom:4px}.kbl div{display:flex;gap:8px;align-items:baseline;padding:2px 0}.kbl kbd{flex:0 0 auto;min-width:92px;font:700 11px/1.4 inherit;background:#f3e6cc;border:2px solid #4a3428;border-bottom-width:3px;border-radius:6px;padding:0 5px;text-align:center}`;document.head.appendChild(st)}
window.__g133={KD,kvec,kact,tapAt,interest,secStep};
}
