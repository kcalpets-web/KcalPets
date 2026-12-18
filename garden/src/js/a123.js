/* ===== a123 · แผนที่แบบภาพวาด: ต้นไม้/บ้านเป็นไอคอน ขอบน้ำ ฟองคลื่น · ใช้ทั้งแผนที่ใหญ่และมุมจอ (m76) ===== */
{
const NAT=new Set([O_TREE,O_PINE,O_PALM,O_WILLOW,O_ROCK,O_BUSH,O_FLOWER,O_FENCE,O_BRIDGE,O_STAIR,O_STONES,O_REED,O_LOG,O_MUSH,O_LOTUS,30,5,61]);
const HOUSES=new Set([27,29,77,66,45,93,99,100,101,88,95,98,105,94,92,107,90,84,75,83,106,57]);
const TENTS=new Set([25,79,96]);
const ROOF={[27]:'#c0603a',[29]:'#b04a3a',[77]:'#5a7ac8',[66]:'#d9574a',[45]:'#d9574a',[93]:'#8a6ac8',[99]:'#6a5ab0',[100]:'#e0a03a',[101]:'#3a7ab0',[88]:'#c07a3a',[95]:'#8a8a8a',[98]:'#4aa08a',[105]:'#5a9a4a',[94]:'#7a4a8a',[92]:'#e05a6a',[107]:'#7ab0d0'};
const hh=(x,y)=>((x*73856093)^(y*19349663))>>>0;
function illDraw(b,T){const px=(x,y,col)=>{b.fillStyle=col;b.fillRect(x,y,1,1)};
  const mp=(x,y)=>x<0||y<0||x>=MW||y>=MH?SEA:MAP[x+y*MW];
  const landNear=(x,y,r)=>{for(let j=-r;j<=r;j++)for(let i=-r;i<=r;i++)if(mp(x+i,y+j)!==SEA)return true;return false};
  const sea=SCN==='sea',fogd=i=>FOG&&!FOG[i];
  for(let y=0;y<MH;y++)for(let x=0;x<MW;x++){const t=mp(x,y),X=x*T,Y=y*T,h=hh(x,y),hg=HGT[x+y*MW]||0;
    if(fogd(x+y*MW)){b.fillStyle=(x+y)%2?'#efe3c8':'#e6d8b8';b.fillRect(X,Y,T,T);continue}
    let base,dk,lt;
    if(t===SEA){const sh=sea?DEPTH[x+y*MW]<=3:landNear(x,y,2);base=sh?'#5fb3e4':'#3f86c8';dk=sh?'#4c9fd6':'#3576b6';lt=sh?'#8fd0f0':'#5a9ad6'}
    else if(t===SAND){base='#efd89c';dk='#dcc184';lt='#f8e8b8'}
    else if(t===WATER){base='#4f94da';dk='#3c7cc4';lt='#8cc8f0'}
    else if(t===SOIL){base='#9a6744';dk='#7c5034';lt='#b07a50'}
    else if(t===PATH){base='#e6cf98';dk='#d2b880';lt='#f2e0b0'}
    else{base=hg>1?'#6cb652':hg?'#5fa94a':'#52a046';dk=hg>1?'#5aa448':hg?'#4e9842':'#44893a';lt=hg>1?'#86c866':hg?'#78bc5c':'#68b052'}
    b.fillStyle=base;b.fillRect(X,Y,T,T);
    for(let k=0;k<(T>4?3:2);k++){const q=hh(x*3+k,y*7+k);px(X+q%T,Y+(q>>4)%T,(q>>8)&1?dk:lt)}
    // ขอบ: ทะเลติดทราย = ฟอง · น้ำจืด/ทะเลติดพื้น = เส้นเข้ม
    if(t===SEA||t===WATER){const oc=t===SEA?'#ffffff':'#2d5f9e';
      if(mp(x,y-1)!==SEA&&mp(x,y-1)!==WATER){b.fillStyle=oc;b.fillRect(X,Y,T,1)}
      if(mp(x,y+1)!==SEA&&mp(x,y+1)!==WATER){b.fillStyle=oc;b.fillRect(X,Y+T-1,T,1)}
      if(mp(x-1,y)!==SEA&&mp(x-1,y)!==WATER){b.fillStyle=oc;b.fillRect(X,Y,1,T)}
      if(mp(x+1,y)!==SEA&&mp(x+1,y)!==WATER){b.fillStyle=oc;b.fillRect(X+T-1,Y,1,T)}}
    if(t===PATH||t===SOIL){b.fillStyle=t===PATH?'#c9ad74':'#6a4028';const g=v=>v!==t;if(g(mp(x,y-1)))b.fillRect(X,Y,T,1);if(g(mp(x,y+1)))b.fillRect(X,Y+T-1,T,1);if(g(mp(x-1,y)))b.fillRect(X,Y,1,T);if(g(mp(x+1,y)))b.fillRect(X+T-1,Y,1,T);
      if(t===SOIL){b.fillStyle='#6a4028';b.fillRect(X+1,Y+1,T-2,1);if(T>4)b.fillRect(X+1,Y+T-3,T-2,1)}}
    // หน้าผา
    if(isFace(x,y)){b.fillStyle='#8a6a44';b.fillRect(X,Y,T,T);b.fillStyle='#6a4e30';b.fillRect(X,Y+T-2,T,2);b.fillStyle='#a8865a';b.fillRect(X,Y,T,1);if(h&1){b.fillStyle='#5a4028';b.fillRect(X+(h>>3)%T,Y+2,1,2)}}
  }
  // ของ (เรียงจากบนลงล่าง ต้นไม้ทับกันได้)
  const tree=(cx,by,dark,mid,lite)=>{const o='#2a4a26';
    b.fillStyle='rgba(0,0,0,.18)';b.fillRect(cx-3,by,7,2);
    b.fillStyle='#6a4428';b.fillRect(cx,by-2,1,3);
    b.fillStyle=o;b.fillRect(cx-3,by-7,7,5);b.fillRect(cx-2,by-8,5,7);
    b.fillStyle=dark;b.fillRect(cx-2,by-7,5,4);b.fillRect(cx-1,by-7,3,5);
    b.fillStyle=mid;b.fillRect(cx-2,by-7,4,3);b.fillStyle=lite;b.fillRect(cx-1,by-7,2,1);b.fillRect(cx-2,by-6,1,1)};
  const pine=(cx,by)=>{const o='#1e3e22';b.fillStyle='rgba(0,0,0,.18)';b.fillRect(cx-3,by,6,2);b.fillStyle='#6a4428';b.fillRect(cx,by-1,1,2);
    for(let j=0;j<8;j++){const w=Math.floor(j/2)+1;b.fillStyle=o;b.fillRect(cx-w,by-9+j,2*w+1,1)}
    for(let j=1;j<7;j++){const w=Math.floor(j/2);b.fillStyle=j%2?'#2f6b3a':'#3f8a48';b.fillRect(cx-w,by-9+j,2*w+1,1)}b.fillStyle='#5fae5a';b.fillRect(cx-1,by-6,1,1)};
  const house=(cx,by,roof)=>{const o='#3d2a1e';b.fillStyle='rgba(0,0,0,.2)';b.fillRect(cx-5,by,11,2);
    b.fillStyle=o;b.fillRect(cx-5,by-5,11,6);b.fillStyle='#f3e3c3';b.fillRect(cx-4,by-4,9,4);b.fillStyle='#7a4a2a';b.fillRect(cx,by-2,2,3);b.fillStyle='#6fb6e6';b.fillRect(cx-3,by-3,2,1);b.fillRect(cx+3,by-3,1,1);
    b.fillStyle=o;b.fillRect(cx-6,by-8,13,4);b.fillRect(cx-4,by-10,9,2);b.fillStyle=roof;b.fillRect(cx-5,by-8,11,3);b.fillRect(cx-3,by-9,7,1);b.fillStyle='rgba(255,255,255,.35)';b.fillRect(cx-5,by-8,11,1)};
  const tent=(cx,by,c)=>{const o='#2a3a22';b.fillStyle='rgba(0,0,0,.2)';b.fillRect(cx-4,by,9,2);for(let j=0;j<6;j++){b.fillStyle=o;b.fillRect(cx-j-1,by-6+j,2*j+3,1)}for(let j=1;j<6;j++){b.fillStyle=c;b.fillRect(cx-j,by-6+j,2*j+1,1)}b.fillStyle='#3d2a1e';b.fillRect(cx,by-2,1,2)};
  const thing=(cx,by,c)=>{b.fillStyle='#3d2a1e';b.fillRect(cx-2,by-4,5,5);b.fillStyle=c;b.fillRect(cx-1,by-3,3,3);b.fillStyle='rgba(255,255,255,.4)';b.fillRect(cx-1,by-3,3,1)};
  const seen=new Set(),occ=new Set(),SP=T<=2?10:T<5?7:0,thin=(x,y)=>{if(!SP)return false;const k=Math.floor(x*T/SP)+','+Math.floor(y*T/SP);if(occ.has(k))return true;occ.add(k);return false};
  for(let y=0;y<MH;y++)for(let x=0;x<MW;x++){const o=OBJ[x+y*MW];if(!o||fogd(x+y*MW))continue;const X=x*T,Y=y*T,cx=X+(T>>1),by=Y+T-1,h=hh(x,y);
    if((o===O_TREE||o===O_WILLOW||o===O_PALM||o===O_PINE||o===56||o===32)&&thin(x,y))continue;
    if(o===O_TREE||o===O_WILLOW)tree(cx,by,'#5fae48','#86cc5e','#bdea8a');
    else if(o===O_PALM)tree(cx,by,'#6cb84a','#96d866','#c8f094');
    else if(o===O_PINE||o===56)pine(cx,by);
    else if(o===O_BUSH){b.fillStyle='#2a4a26';b.fillRect(X+1,Y+2,T-2,T-3);b.fillStyle='#5aa84a';b.fillRect(X+2,Y+3,T-4,T-5);b.fillStyle='#8cd068';b.fillRect(X+2,Y+3,1,1)}
    else if(o===O_ROCK||o===O_STONES){b.fillStyle='#5a5a5a';b.fillRect(X+1,Y+2,4,3);b.fillStyle='#b9b4a8';b.fillRect(X+2,Y+2,2,2)}
    else if(o===O_FLOWER){const cs=['#ff7aa8','#ffe066','#ffffff','#b48ae6'];for(let k=0;k<3;k++){const q=hh(x+k,y*3);px(X+q%T,Y+(q>>5)%T,cs[(q>>9)%4])}}
    else if(o===O_FENCE){b.fillStyle='#7a4a2a';b.fillRect(X,Y+T-3,T,1);b.fillRect(X+1,Y+T-4,1,3);b.fillRect(X+T-2,Y+T-4,1,3)}
    else if(o===O_BRIDGE){b.fillStyle='#9a6a3a';b.fillRect(X,Y+1,T,T-2);b.fillStyle='#6a4428';for(let k=0;k<T;k+=2)b.fillRect(X+k,Y+1,1,T-2)}
    else if(o===O_STAIR){b.fillStyle='#c8c0b0';b.fillRect(X+1,Y,T-2,T);b.fillStyle='#8a8478';b.fillRect(X+1,Y+2,T-2,1);b.fillRect(X+1,Y+4,T-2,1)}
    else if(o===O_REED||o===O_LOTUS){px(X+1,Y+1,'#4f9a4c');px(X+T-2,Y+T-2,'#ff9ac0')}
    else if(o===19){b.fillStyle='#3d2a1e';b.fillRect(cx-3,by-6,7,4);b.fillStyle='#dc4b55';b.fillRect(cx-2,by-5,5,2);b.fillStyle='#fff';b.fillRect(cx-1,by-5,1,1);b.fillStyle='#f1e4d4';b.fillRect(cx,by-2,1,3)}
    else if(o===32){b.fillStyle='#1f4a2a';b.fillRect(cx-1,by-7,3,8);b.fillRect(cx-3,by-5,2,3);b.fillRect(cx+2,by-6,2,3);b.fillStyle='#4f9450';b.fillRect(cx,by-6,1,6);b.fillRect(cx-2,by-4,1,1);b.fillRect(cx+2,by-5,1,1)}
    else if(!NAT.has(o)&&(BLOCK[o]||MCOL[o])){let ax=x,ay=y,r=null;try{const a=anchorOf(x,y);if(a){ax=a[0];ay=a[1];r=a[2]}}catch(e){}const k=ax+','+ay;if(seen.has(k))continue;seen.add(k);
      const fw=(r&&r.foot?r.foot[0]:1),hx=ax*T+Math.round(fw*T/2),hy=ay*T+T-1;
      if(HOUSES.has(o))house(hx,hy,ROOF[o]||'#d9574a');
      else if(TENTS.has(o))tent(hx,hy,MCOL[o]||'#6cbc4a');
      else thing(hx,hy,MCOL[o]||'#a8865a')}
  }
  return true}
window.__illDraw=(b,k)=>{try{return illDraw(b,k)}catch(e){return false}};
/* แผนที่มุมจอ: ทำภาพพื้นฐานช่องละ 5px แล้วขยาย ×2 */
const MT=5;let mSig='';const sig=()=>{let h=0;for(let i=0,n=MW*MH;i<n;i++)h=(h*31+MAP[i]*5+(OBJ[i]||0)*3+(FOG?FOG[i]:1))|0;return SCN+MW+'x'+MH+':'+h};
mmBuild=function(){const k=sig();if(k===mSig&&mmBase&&mmBase.width===MW*MT)return;mSig=k;const c=mmBase&&mmBase.width===MW*MT&&mmBase.height===MH*MT?mmBase:mk(MW*MT,MH*MT),b=c.getContext('2d');b.clearRect(0,0,c.width,c.height);
  if(!window.__illDraw(b,MT)){b.fillStyle='#4ea4d6';b.fillRect(0,0,c.width,c.height)}mmBase=c};
window.__g123={illDraw,MT,fogAll:()=>FOG&&FOG.fill(1),mmb:()=>mmBuild()};
}
