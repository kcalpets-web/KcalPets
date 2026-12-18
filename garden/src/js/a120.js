/* ===== a120 · กรอบเวลา + แผนที่สี่เหลี่ยม (อากาศ · วัน/วันที่ · เวลา · ไอคอนสถานที่ · สีตามฤดู · ตั้งค่ามุมแผนที่) (m73) ===== */
{
const CKD={"P": {"k": "#3d2a1e", "R": "#d9574a", "r": "#a8382f", "w": "#f3e3c3", "y": "#ffe58a", "d": "#8a5a3a", "D": "#5e3c26", "p": "#e9789e", "P": "#ffc2d6", "g": "#4f9a55", "G": "#8fcf6a", "c": "#4d8fd0", "C": "#7fb6e8", "W": "#ffffff", "s": "#e8cf96", "S": "#c9a464", "o": "#f2b431", "O": "#fff1a0", "b": "#5aa0e0", "B": "#2f6fa8", "m": "#c9a82e", "M": "#fff2a8", "e": "#8a96a8", "E": "#cfdbea", "t": "#d8d2c4", "T": "#9d968a", "f": "#c8f26a", "F": "#f6ffb0", "n": "#7a5230", "a": "#b7bec8", "A": "#6b7480", "x": "#e2a33a"}, "I": {"home": ["....kk.kk..", "...kRRkkk..", "..kRRRRkk..", ".kRRRRRRk..", "kRRRRRRRRk.", "kkkkkkkkkkk", ".kwwwwwwwk.", ".kwyykddwk.", ".kwyykddwk.", ".kwwwkddwk.", ".kkkkkkkkk."], "sea": ["...........", "...........", "..B....B...", ".BbB..BbB..", "BbCbBBbCbB.", "bCCCbbCCCb.", "bbbbbbbbbb.", "BbbBbbBbbB.", "bbBbbBbbBb.", "bbbbbbbbbb.", "..........."], "marsh": ["....p......", "...pPp.....", ".p.pPp.p...", "pPppPppPp..", ".pPPPPPp...", "ggggggggg..", ".gGGgGGg...", "..ggggg....", "...........", "...........", "..........."], "shore": ["....kkk....", "...kPWPk...", "..kPpWpPk..", ".kPpPWPpPk.", ".kpPpWpPpk.", "kPpPpWpPpPk", "kkkkkkkkkkk", "..kPPPPPk..", "...kkkkk...", "...........", "..........."], "shroom": ["...kkkkk...", "..kRRWRRk..", ".kRWRRRWRk.", "kRRRRRRRRRk", "kRWRRRWRRRk", "kkkkkkkkkkk", "...kwwwk...", "...kwwwk...", "...kwwwk...", "..kkkkkkk..", "..........."], "desert": ["....kgk....", "....kGk.k..", "..k.kGk.kgk", "kgk.kGk.kGk", "kGk.kGkkkGk", "kGkkkGGGGGk", "kGGGGGk.kkk", "kkkkkGk....", "....kGk....", "..sskGkss..", "sssssssssss"], "ruins": ["kkkkkkkkkkk", "kttttttttTk", "kkkkkkkkkkk", ".ktTk.ktTk.", ".ktTk.ktTk.", ".ktTk.ktTk.", ".ktTk.ktTk.", ".ktTk.ktTk.", "kkkkkkkkkkk", "kttttttttTk", "kkkkkkkkkkk"], "light": ["....kkk....", "...kyyyk...", "...kOOOk...", "..kkkkkkk..", "...kWRWk...", "...kRWRk...", "..kWRRWWk..", "..kRWWRRk..", "..kWRRWWk..", ".kkkkkkkkk.", "..........."], "fly": ["F.......F..", "..f...f....", "....kkk....", "..kgggggk..", ".kgGgGgGgk.", ".kgggggggk.", "..kgGgGgk..", "...kkDkk...", "....kDk....", "...kkDkk...", ".f.......F."], "north": [".....c.....", "..c..c..c..", "...cCCCc...", "..cCWWWCc..", "ccCWWWWWCcc", "..cCWWWCc..", "...cCCCc...", "..c..c..c..", ".....c.....", "...........", "..........."], "mine": ["...kkkkk...", "..kaaaaak..", ".kaAAAAAak.", "kaAkknkkAak", "kAk.knk.kAk", "k...knk...k", "....knk....", "....knk....", "....knk....", "....knk....", "....kkk...."]}, "W": {"sun": ["....o....", "..o.o.o..", "...OOO...", "ooOOOOOoo", "...OOO...", "..o.o.o..", "....o...."], "rain": ["......kkkk...", "..kkkkWWWWk..", ".kWWWkWWWWWk.", "kWWWWWWWWWWWk", "kWWWWWWWWWEEk", "kEEWWWWWEEEEk", ".kkkkkkkkkkk.", "...b...b...b.", "..b...b...b..", ".b...b...b..."], "moon": ["...mmm...", "..mMm....", ".mMm.....", ".mMm.....", ".mMm.....", "..mMm..m.", "...mmmm.."], "snow": ["......kkkk...", "..kkkkWWWWk..", ".kWWWkWWWWWk.", "kWWWWWWWWWWWk", "kWWWWWWWWWEEk", "kEEWWWWWEEEEk", ".kkkkkkkkkkk.", "..c...c...c..", ".cWc.cWc.cWc.", "..c...c...c.."]}};
const ckURL={};const ckIc=k=>{if(ckURL[k])return ckURL[k];const rows=CKD.I[k]||CKD.W[k];if(!rows)return '';const w=Math.max(...rows.map(r=>r.length)),c=document.createElement('canvas');c.width=w;c.height=rows.length;const x=c.getContext('2d');
  rows.forEach((r,y)=>[...r].forEach((ch,i)=>{const col=CKD.P[ch];if(col){x.fillStyle=col;x.fillRect(i,y,1,1)}}));return ckURL[k]=c.toDataURL()};
const SEAC=['#fde3ea','#e6f3d0','#fbe3c8','#dbeaf7'];
{const st=document.createElement('style');st.textContent=`
#mmlb{display:none!important}#mm .mn{display:none!important}
#mm{width:124px!important;height:124px!important;margin-top:50px!important;margin-right:20px!important}
#mm .ring{width:124px!important;height:124px!important;border-radius:0 0 14px 14px!important}
#mm .nn{left:50%!important;top:4px!important;transform:translateX(-50%)!important}
#setb{display:none!important}
#ck{position:absolute;z-index:4;display:flex;align-items:stretch;box-sizing:border-box;border:3px solid var(--ink);border-radius:14px 14px 0 0;overflow:hidden;color:var(--ink);pointer-events:auto}
#ck .c{display:flex;align-items:center;justify-content:center;width:32px;flex:none;border:0;background:none;padding:0}#ck .c img{width:24px;height:24px;image-rendering:pixelated}
#ck .m{display:flex;flex-direction:column;flex:1;border:0;border-left:3px solid var(--ink);border-right:3px solid var(--ink);background:none;padding:0;font:inherit;color:inherit}
#ck .m span{flex:1;display:flex;align-items:center;justify-content:center;font-weight:800;line-height:1}#ck .m .d{font-size:12px;border-bottom:2px solid var(--ink);padding:3px 0 2px}#ck .m .t{font-size:16px;padding:3px 0;font-variant-numeric:tabular-nums}
#ckg{position:absolute;z-index:5;width:32px;height:32px;border:3px solid var(--ink);border-radius:50%;background:#fff8ef;box-shadow:0 2px 0 var(--ink);display:flex;align-items:center;justify-content:center;padding:0}#ckg img{width:18px;height:18px;image-rendering:pixelated}
#ckg:active{transform:translateY(2px);box-shadow:none}`;document.head.appendChild(st)}
const ck=document.createElement('div');ck.id='ck';ck.innerHTML='<button class="c w" aria-label="weather"><img alt=""></button><button class="m" aria-label="calendar"><span class="d"></span><span class="t"></span></button><button class="c l" aria-label="place"><img alt=""></button>';$('app').appendChild(ck);
const gb=document.createElement('button');gb.id='ckg';gb.setAttribute('aria-label','settings');gb.innerHTML='<img alt="">';$('app').appendChild(gb);
gb.onclick=e=>{e.stopPropagation();try{audioInit()}catch(_){}$('gear').click()};
ck.querySelector('.m').onclick=e=>{e.stopPropagation();try{audioInit();openSheet('cal')}catch(_){}};
ck.querySelector('.l').onclick=e=>{e.stopPropagation();try{sfx('tap')}catch(_){}toast($('zone').textContent,1600)};
ck.querySelector('.w').onclick=e=>{e.stopPropagation();try{sfx('tap')}catch(_){}toast(ckWx()[1],1600)};
function ckWx(){const h=hourNow(),night=h>=19||h<6;let r=false;try{r=SCN!=='mine'&&rainNow()}catch(e){}
  if(r)return SCN==='north'?['snow',L('หิมะตก','Snowing')]:['rain',L('ฝนตก','Raining')];return night?['moon',L('กลางคืน','Night')]:['sun',L('แดดดี','Sunny')]}
const WK=()=>L(['จ','อ','พ','พฤ','ศ','ส','อา'],['MON','TUE','WED','THU','FRI','SAT','SUN']);
let ckK='';
function ckTick(){try{const mm=$('mm'),ring=mm&&mm.querySelector('.ring');const vis=!!(S&&mm&&getComputedStyle(mm).display!=='none'&&mm.style.visibility!=='hidden'&&getComputedStyle($('hud')).display!=='none'&&getComputedStyle($('hud')).visibility!=='hidden'&&!$('app').classList.contains('painting'));
  ck.style.display=gb.style.display=vis?'':'none';if(!vis)return;
  const r=ring.getBoundingClientRect(),a=$('app').getBoundingClientRect(),c=calNow(),wx=ckWx(),loc=CKD.I[SCN]?SCN:'home';
  const key=[c.m,c.d,$('clock').textContent,wx[0],loc,S.lang,Math.round(r.left),Math.round(r.top),Math.round(r.width),Math.round(r.height)].join('|');if(key===ckK)return;ckK=key;
  ck.style.background=SEAC[c.m]||SEAC[0];ck.style.width=r.width+'px';ck.style.left=Math.round(r.left-a.left)+'px';ck.style.top=Math.round(r.top-a.top-ck.offsetHeight+2)+'px';
  gb.style.left=Math.round(r.right-a.left-24)+'px';gb.style.top=Math.round(r.bottom-a.top-24)+'px';
  ck.querySelector('.d').textContent=WK()[(c.d-1)%7]+' '+c.d;ck.querySelector('.t').textContent=$('clock').textContent;
  ck.querySelector('.w img').src=ckIc(wx[0]);ck.querySelector('.l img').src=ckIc(loc);const gi=$('i-gear');if(gi&&gb.firstChild.src!==gi.src)gb.firstChild.src=gi.src}catch(e){}}
setInterval(ckTick,150);
setInterval(()=>{try{if(S&&S.mmMin){S.mmMin=false}}catch(e){}},1000);
window.__g120={ckIc,ckWx,ckTick,CKD};
}
