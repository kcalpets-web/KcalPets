/* ===== a121 · ท่ารดน้ำ (ถือบัว เอียง สายน้ำ ดินค่อย ๆ เข้ม) + แถบน้ำในบัว (m74) ===== */
{
const WP={wood:['#5a3414','#8a5a2b','#c89458'],cu:['#6e3414','#c06a30','#f4b070'],fe:['#3e4852','#8c98a4','#dbe4ea'],xt:['#4e3a8a','#9a7ad8','#e0d2ff']};
const WUP=['..ddd.....','.d...d....','dddddd...d','dHHHHd..dd','dCCCCddd..','dCCCCd....','dddddd....'];
const WTL=['..ddd......','.d...d.....','dddddd.....','dHHHHd.....','dCCCCddd...','dCCCCd..d..','.dddddd..d.','.........dd'];
const WSC=['dddd.......','dHHd.......','dCCdddddd..','.dd......dd'];
const cn=()=>{try{return __g113.can()}catch(e){return null}};
const tierOf=c=>!c?'wood':c[0]==='xcan'?'xt':c[0]==='ican'?'fe':'cu';
const capN=()=>{const c=cn();if(!c)return null;const n=S.can&&S.can.n!=null?Math.min(c[1],S.can.n):c[1];return [n,c[1]]};
// WA = ท่ารดน้ำที่กำลังเล่น · WB = แถบน้ำ
const WA={on:0,t0:0,tiles:[],tx:0,ty:0,side:1,tier:'cu',empty:0};
const WB={show:0,until:0,last:null,spark:0,bub:0};
const DUR=.62,now=()=>performance.now()/1000;
function sprW(map,x,y,pl,flip){const w=map[0].length;for(let j=0;j<map.length;j++)for(let i=0;i<w;i++){const ch=map[j][i];if(ch==='.')continue;g.fillStyle=ch==='d'?pl[0]:ch==='C'?pl[1]:pl[2];g.fillRect(flip?x+w-1-i:x+i,y+j,1,1)}}
// แตะรดน้ำ: จำว่าช่องไหนเปียกใหม่ แล้วเล่นท่า
{const st=soilTap;soilTap=function(x,y){const i=x+y*MW,c=(S.crops||{})[i],dry=c&&!c.dead&&!c.w&&c.st<3;
  const before={};if(dry)for(const k in S.crops)before[k]=!!S.crops[k].w;const c0=capN();
  const r=st.apply(this,arguments);
  try{if(dry&&SCN==='home'){const nw=[];for(const k in S.crops)if(S.crops[k].w&&!before[k])nw.push(+k);
    if(nw.length){const empty=!!(c0&&c0[0]<=0);WA.on=1;WA.t0=now();WA.tiles=nw;WA.tx=x;WA.ty=y;WA.empty=empty;WA.tier=empty?'wood':tierOf(cn());
      const cx=x*TS+8;WA.side=cx<P.x-2?-1:cx>P.x+2?1:(P.dir==='l'?-1:1);
      if(c0){WB.until=now()+2.6;if(empty){WB.bub=now()+1.6}}}}}catch(e){}return r}}
// ระหว่างท่ารด: ช่องที่เพิ่งรดยังไม่เข้มทันที วาดดินเข้มเป็นวงขยายจากจุดที่น้ำตก
{const dc=drawCrops;drawCrops=function(){if(!WA.on||SCN!=='home')return dc.apply(this,arguments);
  const u=(now()-WA.t0)/DUR,hold=[];if(u<1)for(const k of WA.tiles){const c=S.crops[k];if(c&&c.w){c.w=0;hold.push(c)}}
  try{dc.apply(this,arguments)}finally{for(const c of hold)c.w=1}
  if(u<1){const rr=Math.max(0,Math.min(1,(u-.25)/.6))*11;if(rr>0)for(const k of WA.tiles){const X=(k%MW)*TS,Y=((k/MW)|0)*TS;g.save();g.beginPath();g.rect(X+1,Y+1,14,14);g.clip();g.fillStyle='rgba(50,24,10,.28)';g.beginPath();g.arc(X+8,Y+9,rr,0,7);g.fill();g.restore()}}}}
// แถบน้ำ + ท่ารด (วาดเหนือตัวละคร)
function tank(x,y,fr,low,blink){const O='#24384f';g.fillStyle=O;g.fillRect(x,y,5,12);g.fillStyle='#dfe9ee';g.fillRect(x+1,y+1,3,10);
  const h=fr>0?Math.max(2,Math.round(fr*10)):0,c1=low?'#f2a23c':'#4fb0ee',c2=low?'#ffd890':'#a8e4ff',c3=low?'#c9741c':'#2f78bc';
  if(h>0){g.fillStyle=c1;g.fillRect(x+1,y+11-h,3,h);g.fillStyle=c2;g.fillRect(x+1,y+11-h,1,h);g.fillStyle=c3;g.fillRect(x+3,y+11-h,1,h);g.fillStyle='#fff';g.fillRect(x+1,y+11-h,3,1)}
  if(blink){g.fillStyle='#e0503c';g.fillRect(x,y,5,1);g.fillRect(x,y+11,5,1);g.fillRect(x,y,1,12);g.fillRect(x+4,y,1,12)}
  const dx=x+1,dy=y-5;g.fillStyle=O;g.fillRect(dx+1,dy,1,1);g.fillRect(dx,dy+1,3,3);g.fillStyle=low?'#f2a23c':'#4fb0ee';g.fillRect(dx+1,dy+1,1,2)}
const mg0=window.__mg;window.__mg=function(Lt,cxp,cyp){if(mg0)mg0(Lt,cxp,cyp);try{if(SCN==='sea'||SCN==='mine'||(typeof CUT!=='undefined'&&CUT.on))return;
  const x=Math.round(P.x),y=Math.round(P.y),t=now();
  if(WA.on){const u=(t-WA.t0)/DUR;if(u>=1.25||SCN!=='home'){WA.on=0}else{
    const pl=WP[WA.tier],sd=WA.side,fl=sd<0;
    if(u<.18||u>=1){const w=WUP[0].length;if(WA.tier!=='wood')sprW(WUP,fl?x-4-w+1:x+4,y-7,pl,fl)}
    else{const m=WA.tier==='wood'?WSC:WTL,w=m[0].length,sx0=fl?x-4-w+1:x+4,sy0=y-8;sprW(m,sx0,sy0,pl,fl);
      const spx=WA.tier==='wood'?10:10,spy=WA.tier==='wood'?3:7,sx=fl?sx0+w-1-spx:sx0+spx,sy=sy0+spy;
      if(WA.empty&&false){}else{const ex=WA.tx*TS+8,ey=WA.ty*TS+8,n=10,ph=Math.floor(t*20);
        for(let k=0;k<=n;k++){const v=k/n,xx=Math.round(sx+(ex-sx)*v),yy=Math.round(sy+(ey-sy)*v*v);g.fillStyle=(k+ph)%3===0?'#d6f2ff':'#4fb0ee';g.fillRect(xx,yy,1,2)}
        if(u>.3){g.fillStyle='#a8e4ff';const s=Math.floor(t*12)%2;for(const k of WA.tiles){const X=(k%MW)*TS+8,Y=((k/MW)|0)*TS+8;for(const [a,b] of s?[[-4,-3],[3,-4],[5,-1]]:[[-5,0],[0,-5],[2,-2]])g.fillRect(X+a,Y+b,1,1)}}}}}}
  // แถบน้ำ
  const cp=capN();if(!cp){WB.show=0;WB.last=null;return}
  const [n,cap]=cp;if(WB.last!=null&&n>WB.last){WB.spark=t+1.2;WB.until=t+2.2}WB.last=n;
  const want=t<WB.until||WA.on;WB.show=want?Math.min(1,WB.show+.12):Math.max(0,WB.show-.04);if(!WB.show)return;
  const fr=n/cap,low=fr<=.2,blink=n<=0?1:low&&((t*2|0)%2===0);
  g.globalAlpha=WB.show;tank(x+7,y-30,fr,low&&n>0,blink);
  if(t<WB.spark){g.fillStyle='#fff';for(const [a,b] of [[-2,-34],[13,-37],[14,-22],[3,-40]]){if(((t*6|0)+a)%2)continue;g.fillRect(x+a+7,y+b,1,3);g.fillRect(x+a+6,y+b+1,3,1)}}
  g.globalAlpha=1}catch(e){g.globalAlpha=1}};
// ฟองคำพูด "หมดน้ำ!" เหนือหัว (HTML · ตามตำแหน่งตัวละคร)
const bub=document.createElement('div');bub.id='wbub';bub.style.cssText='position:absolute;transform:translate(-50%,-100%);background:#fff8ef;border:2px solid #3a2a1a;border-radius:12px;box-shadow:0 3px 0 #3a2a1a;padding:2px 10px;font-weight:700;font-size:14px;color:#3a2a1a;z-index:3;display:none;white-space:nowrap;pointer-events:none';
setTimeout(()=>{try{($('stage')||document.body).appendChild(bub)}catch(e){document.body.appendChild(bub)}},0);
setInterval(()=>{try{const on=now()<WB.bub&&SCN==='home';if(!on){bub.style.display='none';return}const cv=$('cv'),r=cv.getBoundingClientRect(),z=r.width/VW,pr=bub.parentElement.getBoundingClientRect();
  bub.textContent=L('หมดน้ำ!','Empty!');bub.style.display='block';bub.style.left=(r.left-pr.left+(P.x-cam.x)*z)+'px';bub.style.top=(r.top-pr.top+(P.y-cam.y-42)*z)+'px'}catch(e){}},60);
window.__g121={WA,WB,capN,tierOf};
}
