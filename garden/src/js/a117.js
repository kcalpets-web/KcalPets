/* ===== a117 · Pixie อยู่บ้าน (น้องดมหาของที่บ้านแทน) · HUD เล็กลง (m71) ===== */
{
// น้องดมของที่ยังไม่รู้จักบนเกาะบ้าน
{const pp=prPick;prPick=function(){try{const night=(light().dark||0)>.45;if(!night&&Math.random()<.5){const d=sniffTarget();
  if(d&&!d.sn&&d.id!=='pxbush'&&d.x!=null){const p=prPathTo((x,y)=>Math.abs(x-d.x)+Math.abs(y-d.y)<=1,40,'near');if(p&&p.length){PR.path=p;PR.act='fetch';PR.sp=44;PR.fd=d;pet.alert=.8;return}}}}catch(e){}
  return pp()}}
{const pt=prTick;prTick=function(dt){const a0=PR.act;pt(dt);if(a0!=='fetch'||PR.act==='fetch')return;const d=PR.fd;PR.fd=null;
  if(!d||d.sn||Math.hypot(pet.x-(d.x*TS+8),pet.y-(d.y*TS+12))>26)return;d.sn=1;pet.alert=2.2;pet.hop=.6;pet.dir='d';
  try{sfx(S.pet.kind==='cat'?'meow':'woof')}catch(e){}for(let k=0;k<6;k++)part('spark',d.x*TS+8+(Math.random()*10-5),d.y*TS+6+Math.random()*6,{vy:-10,life:.8});
  toast(L(`${S.pet.name} เจออะไรบางอย่าง!`,`${S.pet.name} found something!`),2400)}}
// Pixie พูดสั้นลง
{const p0=pxToast;pxToast=function(t,ms){return p0(t,Math.round((ms||5200)*.75))}}
// HUD เล็กลง
{const st=document.createElement('style');st.textContent=`
#mm{width:80px;height:80px}#mm .ring{width:80px;height:80px}
#mmlb{font-size:12px;padding:0 9px;border-width:2px;border-radius:11px}
#gear{display:none!important}
#menub{width:50px;height:50px;border-radius:15px}#menub img{width:26px;height:26px}#menub .ml{display:none}
#bbar{bottom:calc(env(safe-area-inset-bottom) + 70px);gap:6px}#bbar button{width:52px;height:48px;border-radius:15px}#bbar button>span{display:none}#bbar img{width:28px;height:28px}
#app.land #bbar{right:calc(env(safe-area-inset-right) + 70px)}#app.land #bbar button{width:52px;height:48px}
#tip{right:calc(env(safe-area-inset-right) + 70px)}#app.tipdone #tip{display:none!important}
#pxt{bottom:calc(env(safe-area-inset-bottom) + 66px);width:min(78%,290px);font-size:12px;padding:4px 8px 4px 4px}#pxt img{width:24px;height:24px}
#bblab{position:absolute;z-index:6;background:#fff8ef;border:2px solid var(--ink);border-radius:10px;padding:2px 8px;font-size:12px;font-weight:800;color:var(--ink);pointer-events:none;white-space:nowrap;display:none}#bblab.on{display:block}`;document.head.appendChild(st)}
// ปุ่มตั้งค่าย้ายเข้าเมนู
const setB=document.createElement('button');setB.id='setb';setB.setAttribute('aria-label','settings');setB.innerHTML='<img alt=""><span></span>';$('bbar').appendChild(setB);
setB.onclick=()=>{try{mOpen(false)}catch(e){}$('gear').click()};
setInterval(()=>{try{const i=setB.querySelector('img'),s=$('i-gear')&&$('i-gear').src;if(s&&i.src!==s)i.src=s;setB.querySelector('span').textContent=L('ตั้งค่า','Settings')}catch(e){}},1000);
// ชื่อปุ่มขึ้นตอนกดค้าง
{const lab=document.createElement('div');lab.id='bblab';$('app').appendChild(lab);let tm=0,lp=0;
  $('bbar').addEventListener('pointerdown',e=>{const b=e.target.closest('button');if(!b)return;lp=0;clearTimeout(tm);tm=setTimeout(()=>{lp=1;const sp=b.querySelector('span');lab.textContent=sp?sp.textContent:'';
    const r=b.getBoundingClientRect(),ar=$('app').getBoundingClientRect();lab.classList.add('on');lab.style.left=Math.max(6,r.left-ar.left-lab.offsetWidth-8)+'px';lab.style.top=Math.round(r.top-ar.top+r.height/2-lab.offsetHeight/2)+'px'},450)});
  const end=()=>{clearTimeout(tm);setTimeout(()=>lab.classList.remove('on'),600)};
  ['pointerup','pointercancel','pointerleave'].forEach(k=>$('bbar').addEventListener(k,end));
  $('bbar').addEventListener('click',e=>{if(lp){lp=0;e.stopPropagation();e.preventDefault()}},true);
  $('bbar').addEventListener('contextmenu',e=>e.preventDefault())}
// แถบคำแนะนำล่าง: ขึ้นแค่ 3 ครั้ง
setInterval(()=>{try{if(!S)return;if(S.tip===0&&S.tipN)S.tipN=0;const tp=$('tip'),k=tp.dataset.k||'';if(tp.classList.contains('on')&&k&&k!==tp._k3){tp._k3=k;S.tipN=(S.tipN||0)+1;save()}
  $('app').classList.toggle('tipdone',(S.tipN||0)>3||((S.tipN||0)===3&&!tp.classList.contains('on')))}catch(e){}},700);
window.__g117={setB};
}
