/* ===== a134 · ชีวิต NPC รอบ 1 (m89): ตารางเวลาประจำวัน · นอน (zZ · มีบ้าน = หลับในบ้าน · ไม่มีบ้าน = ถุงนอน) · ปลุกได้ · เดินเล่นรอบบ้าน/ที่ยืน
   ตาราง `SCH` (ชั่วโมงเกม) · 'w' ทำงาน 'k' เดินเล่น 's' นอน · ฝนตก = ไม่ออกไปเดินเล่น (ยกเว้นฮอปเปอร์) · งานเทศกาล = ไม่ใช้ตาราง
   ฮูท ลูมา เอลเดอร์วูด บลู ใช้ระบบเดิม (ตื่นกลางคืน/อยู่ในทะเล) · บรอมยังไม่มีบ้าน = ตีเหล็กทั้งวันเหมือนเดิม
   ซ่อน NPC ที่วาดคู่อาคาร: ห่อ drawObj11 ชั้นนอกสุด → closure ของอาคาร/ช่อง NPC ทำงานโดยตั้ง HIDE=id → ds/readyMark/bdMk ข้ามภาพของคนนั้น ===== */
{
const NHW={forge:'d1',dtent:'d1',pavil:'my',lstage:'hp',wshop:'tb',tpool:'hm',ptower:'gl',mclinic:'mr',hzhome:'hz',htlib:'ht',grshop:'gr',sftent:'sf',sgperch:'sg',
  tkshop:'tk',mshouse:'ms',pccote:'pc',gccabin:'gc',blbuoy:'bl',lmlamp:'lm',ewsap:'ew',gnshop:'gn',plobs:'pl',frden:'fr'};
const SKIP={ht:1,lm:1,ew:1,bl:1};
const DEF=[[0,'s'],[6,'w'],[11,'k'],[13,'w'],[17,'k'],[22,'s']];
const SCH={hp:[[0,'w'],[2,'s'],[10,'k'],[13,'w'],[17,'k'],[19,'w']],gl:[[0,'s'],[4,'w'],[11,'k'],[13,'w'],[17,'k'],[21,'s']],
  ms:[[0,'w'],[6,'s'],[13,'k'],[17,'w']],pl:[[0,'w'],[7,'s'],[14,'k'],[18,'w']],fr:[[0,'s'],[6,'w'],[11,'k'],[13,'w'],[17,'k'],[21,'s']],d1:[[0,'s'],[6,'w'],[22,'s']]};
const NITE=[[0,'w'],[5,'s'],[19,'w']];
const schOf=id=>SKIP[id]?(id==='bl'?[[0,'w']]:NITE):(SCH[id]||DEF);
const homed=id=>{try{return id==='d1'?dwHome()>0:!!hrS(id).home}catch(e){return false}};
function fest(){try{return $('app').classList.contains('fest')}catch(e){return false}}
function actAt(id,h){const L0=schOf(id);let a=L0[0][1];for(const [f,k] of L0)if(h>=f)a=k;return a}
const VIS=id=>{try{return window.__npVis?window.__npVis(id):null}catch(e){return null}};
const OFFD=id=>(id.charCodeAt(0)*7+id.charCodeAt(1)*3)%7;
const offToday=id=>{try{return !SKIP[id]&&id!=='d1'&&(dayNo()-1)%7===OFFD(id)}catch(e){return false}};
function npAct(id){if(SKIP[id]||!S||fest())return 'w';if(VIS(id))return 'k';if(id==='fr'&&S.npHide)return 'w';if(id==='d1'&&!homed('d1'))return 'w';
  let a=actAt(id,hourNow());
  if(a==='w'&&offToday(id)){const h=hourNow();if(h>=8&&h<17)a='k'}
  if(a==='s'&&S.npWk&&S.npWk[id]!=null&&gameSec()-S.npWk[id]<90)a='w';
  if(a==='k'&&id!=='hp'){try{if(rainNow())a='w'}catch(e){}}
  return a}
// ---------- ซ่อนภาพ (ds/readyMark/bdMk) ----------
let HIDE=null,HTOP=null;
const npSp=(s,id)=>s===NPCI[id]||s===NPCI[id+'F']||s===HRS.part||(id==='d1'&&(s===DWS.h0||s===DWS.h1||s===DWS.sit||s===DWS.d0));
{const d0=ds;ds=function(s,x,by){if(HIDE){if(npSp(s,HIDE))return;if(!HTOP&&s)HTOP=[Math.round(x),Math.round(by)-s.height]}return d0(s,x,by)}}
{const r0=readyMark;readyMark=function(){if(HIDE)return;return r0.apply(this,arguments)}}
{const t=setInterval(()=>{if(window.bdMk&&!window.bdMk._a134){const b0=window.bdMk;window.bdMk=function(){if(HIDE)return;return b0.apply(this,arguments)};window.bdMk._a134=1}},500)}
// ---------- ภาพนอน ----------
const ZC='#fff8ef',ZK='#4a3428';
function zzz(x,y){const t=T*.6;for(let k=0;k<3;k++){const a=(t+k/3)%1,s=k===2?5:3,X=Math.round(x+2+a*8+Math.sin(a*6+k)*1.5),Y=Math.round(y-a*14);g.globalAlpha=Math.min(1,(1-a)*1.6);
  g.fillStyle=ZK;g.fillRect(X-1,Y-1,s+2,s+2);g.fillStyle=ZC;g.fillRect(X,Y,s,1);g.fillRect(X,Y+s-1,s,1);for(let i=1;i<s-1;i++)g.fillRect(X+s-1-i,Y+i,1,1);g.globalAlpha=1}}
const BED={};
function bedroll(id){if(BED[id])return BED[id];const sp=NPCI[id];const c=document.createElement('canvas');c.width=18;c.height=9;const b=c.getContext('2d');
  let hc='#c9733a';try{const d=sp.getContext('2d').getImageData(0,0,sp.width,sp.height).data,cnt={};for(let i=0;i<d.length;i+=4){if(d[i+3]<200)continue;const k=d[i]+','+d[i+1]+','+d[i+2];if(k==='74,52,40')continue;cnt[k]=(cnt[k]||0)+1}
    let best=0;for(const k in cnt)if(cnt[k]>best){best=cnt[k];hc='rgb('+k+')'}}catch(e){}
  b.fillStyle=ZK;b.fillRect(1,1,16,8);b.fillRect(0,2,18,6);
  b.fillStyle='#f3e6cc';b.fillRect(1,2,5,5);b.fillStyle='#e0cfa8';b.fillRect(1,6,5,1);           // หมอน
  b.fillStyle=hc;b.fillRect(2,2,4,4);b.fillStyle=ZK;b.fillRect(3,4,1,1);b.fillRect(5,4,1,1);       // หัว (สีหลักของตัว) หลับตา
  b.fillStyle='#6f8fc9';b.fillRect(6,2,11,6);b.fillStyle='#8fb0e0';b.fillRect(6,2,11,2);b.fillStyle='#4f6ea3';b.fillRect(6,7,11,1);
  b.fillStyle='#fff8ef';for(let i=8;i<17;i+=3)b.fillRect(i,4,1,1);                                  // ลายผ้าห่ม
  return BED[id]=c}
// ---------- ห่อ drawObj11 (ชั้นนอกสุด) ----------
{const d0=drawObj11;drawObj11=function(x,y,o,list,Lt){const n=list.length,r=d0(x,y,o,list,Lt);
  try{if(!S||!S.isleLocked||CUT.on||SCN==='sea')return r;let id=null,bld=false;
    if(o===O_NPC)id=NPA[x+','+y];else if(o===O_DWF)id='d1';else{const b=BLD_O[o];if(b&&NHW[b]&&!bSite(x,y)){id=NHW[b];bld=true}}
    if(!id||SKIP[id])return r;if(bld&&!homed(id))return r;
    const a=npAct(id);if(a==='w'&&!WK[id])return r;
    for(let i=n;i<list.length;i++){const f=list[i][1];list[i][1]=()=>{HIDE=id;HTOP=null;let top=null;try{f()}finally{top=HTOP;HIDE=null;HTOP=null}
      if(a!=='s'||WK[id])return;
      if(bld){if(top)zzz(top[0]+4,top[1]+6)}else{const X=x*TS+8,Y=y*TS+15;ds(bedroll(id),X,Y);zzz(X+2,Y-8)}}}}catch(e){}
  return r}}
// ---------- เดินเล่น ----------
const WK={},CHT={};let WKS=null,lastT=0;
function anchorOf(id){{const v=VIS(id);if(v)return v.an||null}if(homed(id)){for(const b in NHW){if(NHW[b]!==id||!S.nh||!S.nh[b])continue;const r=S.nh[b];if(r.x==null||obj(r.x,r.y)!==MAT[b].o)continue;return [r.x,r.y+1]}return null}
  const p=S.npp&&S.npp[id];return p?[p[0],p[1]]:null}
function present(id){{const v=VIS(id);if(v)return v.isl===SCN&&!!v.an}const d=NPCD[id];if(!d||d.isl!==SCN||d.night||d.sea||d.elder||SKIP[id]||id==='d1')return false;if(homed(id))return true;
  const h=d.here0||d.here;if(h&&!h())return false;return !!(S.npp&&S.npp[id])}
function near(x,y){if(walkable(x,y))return [x,y];for(let r=1;r<4;r++)for(let j=-r;j<=r;j++)for(let i=-r;i<=r;i++)if(walkable(x+i,y+j))return [x+i,y+j];return null}
function area(a){const out=[];try{const {D,list}=bfs(a[0],a[1]);for(const i of list){if(D[i]>7)break;const x=i%MW,y=(i/MW)|0;if(D[i]>=2&&!(obj(x,y)&&BLOCK[obj(x,y)]))out.push(i)}}catch(e){}return out}
function pathTo(sx,sy,tx,ty){try{const {D,PR}=bfs(sx,sy),t=tx+ty*MW;if(D[t]<0||D[t]>14)return null;const p=[];let c=t;while(c>=0&&c!==sx+sy*MW){p.push(c);c=PR[c]}return p.reverse().map(i=>[i%MW,(i/MW)|0])}catch(e){return null}}
function wkMake(id){const a0=anchorOf(id);if(!a0)return;const a=near(a0[0],a0[1]);if(!a)return;const ar=area(a);if(!ar.length)return;
  let sx=a[0],sy=a[1];if(WKS===SCN+':late'){const i=ar[(Math.random()*ar.length)|0];sx=i%MW;sy=(i/MW)|0}
  WK[id]={x:sx*TS+8,y:sy*TS+13,tx:sx,ty:sy,path:[],t:1+Math.random()*2,a,ar,dir:1,hold:0,home:0,life:0}}
function wkTick(dt){if(!S||!S.isleLocked||SCN==='sea'||SCN==='mine'||CUT.on||fest()){for(const k in WK)delete WK[k];return}
  if(WKS!==SCN&&WKS!==SCN+':late'){for(const k in WK)delete WK[k];WKS=SCN+':late';setTimeout(()=>{if(WKS===SCN+':late')WKS=SCN},4000)}
  let ch=0;
  for(const id in NPCD){if(!present(id)){if(WK[id]){delete WK[id];ch=1}continue}const a=npAct(id);
    if(a==='k'&&!WK[id]){wkMake(id);if(WK[id])ch=1}
    else if(a!=='k'&&WK[id]&&!WK[id].home){const w=WK[id];w.home=1;w.path=pathTo(w.tx,w.ty,w.a[0],w.a[1])||[];w.life=0}}
  for(const id in WK){const w=WK[id];w.life+=dt;
    if(w.chat){w.chat.t-=dt;if(w.chat.t<=0){w.chat=null;w.t=1+Math.random()*2}continue}
    if(w.hold>0){w.hold-=dt;continue}
    if(!w.path.length&&!w.home&&w.seek){const o=WK[w.seek];w.seek=null;if(o&&!o.chat&&!o.home&&Math.hypot(o.x-w.x,o.y-w.y)<30){const d=8+Math.random()*4,oid=Object.keys(WK).find(k=>WK[k]===o);
      w.chat={w:oid,t:d,a:1};o.chat={w:id,t:d,a:0};o.path=[];w.dir=o.x>w.x?1:-1;o.dir=-w.dir;
      try{const key=[id,oid].sort().join('')+dayIdx();if(Math.hypot(P.x-w.x,P.y-w.y)<90&&!(CHT[key])){CHT[key]=1;window.__npBub&&toast(window.__npBub(id,oid),3600)}}catch(e){}continue}}
    if(w.path.length){const [nx,ny]=w.path[0],X=nx*TS+8,Y=ny*TS+13,dx=X-w.x,dy=Y-w.y,dd=Math.hypot(dx,dy),sp=(id==='my'?9:16)*dt;
      if(Math.abs(dx)>.5)w.dir=dx>0?1:-1;
      if(dd<=sp){w.x=X;w.y=Y;w.tx=nx;w.ty=ny;w.path.shift()}else{w.x+=dx/dd*sp;w.y+=dy/dd*sp}continue}
    if(w.home){delete WK[id];ch=1;continue}
    w.t-=dt;if(w.t>0)continue;w.t=2+Math.random()*4;
    if(!w.home&&Math.random()<.35){const oid=Object.keys(WK).find(k=>k!==id&&!WK[k].home&&!WK[k].chat&&Math.hypot(WK[k].x-w.x,WK[k].y-w.y)<14*TS);
      if(oid){const o=WK[oid];let p=null;for(const [a,b] of [[1,0],[-1,0],[0,1],[0,-1]]){p=pathTo(w.tx,w.ty,o.tx+a,o.ty+b);if(p)break}if(p){w.path=p;w.seek=oid;o.hold=Math.max(o.hold,p.length*1.2+1);continue}}}
    const i=w.ar[(Math.random()*w.ar.length)|0];if(i==null)continue;const p=pathTo(w.tx,w.ty,i%MW,(i/MW)|0);if(p)w.path=p.slice(0,8)}
  if(ch)try{npPlace()}catch(e){}}
// npPlace: คนที่ออกไปเดินเล่นไม่ต้องยืนที่จุดเดิม
{const p0=npPlace;npPlace=function(){const sv=[];try{for(const id in WK){const d=NPCD[id];if(!d)continue;sv.push([d,d.here]);d.here0=d.here0||d.here||null;d.here=()=>false}
    return p0.apply(this,arguments)}finally{for(const [d,h] of sv)d.here=h}}}
// วาดคนเดินเล่น (เรียงลึกพร้อมสัตว์)
{const da=drawAnimals;drawAnimals=function(list){da(list);try{const now=performance.now()/1000,dt=Math.min(.1,lastT?now-lastT:0);lastT=now;wkTick(dt);
  for(const id in WK){const w=WK[id];if(!inView(w.x,w.y,30))continue;const sp=w.dir<0?(NPCI[id+'F']||(NPCI[id+'F']=flip(NPCI[id]))):NPCI[id];
    const mv=w.path.length&&w.hold<=0,bob=mv?Math.round(Math.abs(Math.sin(T*9))*1):0;
    list.push([w.y,()=>{castShadow(w.x,w.y-1,12,5,light());ds(sp,w.x,w.y+2-bob);if(w.chat){const ph=Math.floor((w.chat.t)/1.6)%2===w.chat.a;if(ph)BQ.push([id,w.chat.w,Math.round(w.x),Math.round(w.y)-sp.height+4])}else try{npMark(id,Math.round(w.x),Math.round(w.y)-sp.height-4)}catch(e){}}])}}catch(e){}}}
// ฟองคำพูด (ไอคอน) ตอนสองคนคุยกัน
const BIC=['heart','star','qm','paw','sun','book'];
const BQ=[];{const mg=window.__mg;window.__mg=function(){if(mg)mg.apply(this,arguments);try{for(const q of BQ)bubble(...q)}catch(e){}BQ.length=0}}
function bubble(a,b,x,y){const k=BIC[(a.charCodeAt(0)+b.charCodeAt(0)+Math.floor(T/3.2))%BIC.length],sp=SP[k];if(!sp)return;const w=sp.width+4,h=sp.height+4,X=x-(w>>1),Y=y-h-3;
  g.fillStyle='#4a3428';g.fillRect(X,Y-1,w,h+2);g.fillRect(X-1,Y,w+2,h);g.fillStyle='#fff8ef';g.fillRect(X,Y,w,h);g.fillStyle='#4a3428';g.fillRect(x-1,Y+h+1,3,1);g.fillRect(x,Y+h+2,1,1);
  g.drawImage(sp,X+2,Y+2)}
// แตะคนเดินเล่น
function wkHit(tx,ty){const px=tx*TS+8,py=ty*TS+8;for(const id in WK){const w=WK[id],h=(NPCI[id]?NPCI[id].height:16);if(Math.abs(px-w.x)<=12&&py<=w.y+6&&py>=w.y-h-6)return id}return null}
function wkOpen(id){const w=WK[id];if(w)w.hold=4;if(homed(id)||VIS(id))hrOpen(id);else npTap(id)}
{const g0=gatherTap;gatherTap=function(tx,ty){try{if(S&&S.isleLocked&&SCN!=='sea'&&SCN!=='home'){const id=wkHit(tx,ty);if(id){const w=WK[id];w.hold=12;w.path=[];sfx('tap');
    if(pzGo(w.tx,w.ty,{k:'pz',f:'npw_'+id},30))wkOpen(id);return true}}}catch(e){}return g0(tx,ty)}}
for(const id in NPCD)PZACT['npw_'+id]=()=>wkOpen(id);
// ---------- แตะคนที่หลับอยู่ ----------
function sleepy(id,go){sfx('tap');const im=NPCI[id]||NPCH[id].img();
  dialog(`<div class="found"><small>${L('Zzz…','Zzz…')}</small><img src="${bigURL(im,4)}" alt=""><b>${hrNm(id)}</b><p>${homed(id)?L('หลับอยู่ในบ้าน ไฟดับหมดแล้ว','Asleep at home. The lights are out.'):L('ห่มผ้าหลับปุ๋ยอยู่ข้างทาง','Tucked in and fast asleep by the path.')}</p></div>`,
    [[L('ปล่อยให้นอน','Let them sleep'),'w',null],[L('ปลุก','Wake up'),'y',()=>{(S.npWk=S.npWk||{})[id]=gameSec();save();
      toast(L(`${hrNm(id)}: "หาว… มีอะไรเหรอ"`,`${hrNm(id)}: "*yawn*… what is it?"`),2400);setTimeout(go,80)}]])}
const atIsle=id=>{try{return id==='d1'?true:NPCD[id]&&NPCD[id].isl===SCN}catch(e){return false}};
{const h0=hrOpen;hrOpen=function(id){try{if(NPCH[id]&&atIsle(id)&&npAct(id)==='s')return sleepy(id,()=>hrOpen(id))}catch(e){}return h0.apply(this,arguments)}}
{const t0=npTap;npTap=function(id){try{if(npAct(id)==='s')return sleepy(id,()=>npTap(id))}catch(e){}return t0.apply(this,arguments)}}
// ---------- ตารางในหน้าเพื่อน ----------
const ACTN={w:['ทำงาน','Working'],k:['เดินเล่นแถวบ้าน','Out for a walk'],s:['นอนหลับ','Sleeping']};
const WORKN={hp:['เล่นดนตรี','Playing music'],gl:['ส่งจดหมาย','Delivering mail'],ms:['ดูดวงให้ใคร ๆ','Reading fortunes'],pl:['ดูดาว','Stargazing'],
  ht:['เฝ้าห้องสมุด','Minding the library'],lm:['จุดแสงไฟ','Lighting lamps'],ew:['ตื่นมาคุยกับหิ่งห้อย','Awake with the fireflies'],bl:['ว่ายน้ำเล่น','Swimming about'],fr:['ตามรอยในป่าหิมะ','Tracking in the snow']};
const actName=(id,a)=>L(...(a==='w'&&WORKN[id]?WORKN[id]:ACTN[a]));
const hh=h=>String(h).padStart(2,'0')+':00';
function schHTML(id){const L0=schOf(id),rows=[];for(let i=0;i<L0.length;i++){const [f,a]=L0[i],to=i+1<L0.length?L0[i+1][0]:24;if(f===to)continue;rows.push([f,to,a])}
  if(rows.length>1&&rows[0][2]===rows[rows.length-1][2]){const l=rows.pop();rows[0]=[l[0],rows[0][1],l[2]]}
  const h=hourNow(),cur=SKIP[id]?actAt(id,h):npAct(id);
  return `<div class="sch"><p class="now"><b>${L('ตอนนี้','Now')}</b> · ${VIS(id)&&window.__npVisTx?window.__npVisTx(id):actName(id,cur)}</p>${rows.map(([f,t,a])=>{const on=f<t?(h>=f&&h<t):(h>=f||h<t);
    return `<div class="sr${on?' on':''}"><span>${hh(f)}–${hh(t%24)}</span><span>${actName(id,a)}</span></div>`}).join('')}
    ${SKIP[id]||id==='hp'?'':`<p class="nt">${L('ฝนตก: อยู่บ้าน ไม่ออกไปเดินเล่น','Rainy days: stays home instead of walking')}</p>`}${SKIP[id]||id==='d1'?'':`<p class="nt">${offToday(id)?L('วันนี้วันหยุด · ','Day off today · '):''}${L('หยุดงานทุกวันที่ '+[1,2,3,4].map(w=>OFFD(id)+1+(w-1)*7).join(', ')+' ของเดือน (08–17 น. ออกไปเที่ยวเล่น)','Day off: days '+[1,2,3,4].map(w=>OFFD(id)+1+(w-1)*7).join(', ')+' of each month (out and about 08–17)')}</p>`}</div>`}
function schDlg(id){const im=NPCI[id]||NPCH[id].img(),rl=NPCH[id].role;let wh='';try{wh=NPCH[id].where()}catch(e){}
  dialog(`<div class="found"><img src="${bigURL(im,4)}" alt=""><b>${hrNm(id)}</b>${rl?`<small>${L(...rl)}</small>`:''}${wh?`<p><small>${wh}</small></p>`:''}${schHTML(id)}</div>`,[[t('ok'),'y',null]])}
$('shbody').addEventListener('click',e=>{if(sheetKind!=='friends')return;const w=e.target.closest('[data-frw]');if(!w)return;const id=w.dataset.frw;if(!NPCH[id])return;
  try{if(!hrS(id).met&&!(id==='d1'&&dwS('d1').met))return}catch(e){return}e.stopPropagation();schDlg(id)},true);
{const st=document.createElement('style');st.textContent=`.sch{margin-top:6px;text-align:left;width:100%}.sch .now{margin:0 0 4px;text-align:center}.sch .sr{display:flex;justify-content:space-between;gap:8px;padding:3px 8px;border-radius:6px;font-size:12px}
.sch .sr.on{background:#f3e6cc;font-weight:700}.sch .nt{margin:4px 0 0;font-size:11px;opacity:.75;text-align:center}`;document.head.appendChild(st)}
window.__g134={VIS,OFFD,offToday,SCH,DEF,schOf,npAct,actAt,WK,wkTick,present,anchorOf,schDlg,homed,bedroll};
}
