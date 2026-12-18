/* ===== a124 · เกาะในทะเล = โครงสร้างจริงของเกาะย่อ 1/2 (previewMask ทยอยสร้างทีละเกาะ) · ระหว่างรอใช้รูปสำรองที่มีจุดเด่น (m78) ===== */
{
const H=(a,b)=>((a*73856093)^(b*19349663)^(a*b*83492791))>>>0,RN=(u,v,s)=>(H(u+s*31,v+s*17)%1000)/1000;
Object.assign(window.__obm,{g:19,r:37,k:2,q:14,f:55,L:45,s:16});Object.assign(window.__obc,{19:'g',37:'r',45:'L'});
window.__fbMask=function(id){const z=ISZ[id];if(!z||!window.__lb[id])return null;const cw=z[0]>>1,ch=z[1]>>1,b=window.__lb[id],cx=(b[0]+b[2])/4,cy=(b[1]+b[3])/4,rx=(b[2]-b[0])/4+.5,ry=(b[3]-b[1])/4+.5,sd=id.length*7+id.charCodeAt(0);
  const lmU=Math.round(cx)-1,lmV=Math.round(cy-ry*.15);let o='';
  for(let v=0;v<ch;v++)for(let u=0;u<cw;u++){const a=Math.atan2(v-cy,u-cx),d=Math.hypot((u+.5-cx)/rx,(v+.5-cy)/ry)-.07*Math.sin(a*3+sd)-.05*Math.sin(a*5+sd*1.7)-.03*Math.sin(a*9+sd*.3),r=RN(u,v,sd);
    if(d>=1){o+='0';continue}const edge=id==='shore'?.45:id==='desert'?.95:.8;if(d>=edge){o+='1';continue}
    if(u===lmU&&v===lmV&&(id==='shroom'||id==='ruins')){o+=id==='shroom'?'g':'l';continue}
    let c='2';
    if(id==='marsh'){const p=Math.sin(u*.7+sd)*Math.sin(v*.62+sd*.5)+.35*Math.sin(u*.23+v*.31);c=p>.42&&d<.75?'3':r<.12?'w':r<.17?'q':'2'}
    else if(id==='shroom')c=r<.2?'p':r<.27?'t':r<.31?'g':'2';
    else if(id==='desert'){const od=Math.hypot(u-cx-1,v-cy+1);c=od<1.6?'3':od<3.2?(r<.45?'m':'2'):r<.07?'c':r<.1?'k':r<.12?'s':'1'}
    else if(id==='shore')c=r<.07?'m':r<.1?'t':'2';
    else if(id==='ruins')c=r<.08?'l':r<.14?'r':r<.19?'t':r<.22?'s':'2';
    else if(id==='light')c=r<.13?'p':r<.19?'k':'2';
    else if(id==='fly')c=r<.22?'t':r<.27?'f':'2';
    else if(id==='north')c=r<.14?'p':r<.18?'k':'2';
    else c=r<.1?'t':'2';
    o+=c}
  return o};
/* สีพื้นของแต่ละเกาะเมื่อมองจากทะเล */
const P=(g,gl,gd,e,e2,dc)=>({W:{g:hex(g),gl:hex(gl),gd:hex(gd),edge:hex(e),edge2:hex(e2)},D:dc});
const PAL={north:{W:WC_SNOW,D:['#dde9f2','#ffffff','#cbdcea','#b8cde0','#ffffff']}};
{const pr=paintRegion;paintRegion=function(a,b,c,d){pr(a,b,c,d);if(GEN!=='sea')return;
  for(const I of ISLES){const Q=PAL[I.id];if(!Q||!window.__wo[I.id])continue;const x0=Math.max(a,I.cx-I.rx-3),y0=Math.max(b,I.cy-I.ry-3),x1=Math.min(c,I.cx+I.rx+3),y1=Math.min(d,I.cy+I.ry+3);if(x0>x1||y0>y1)continue;
    const kw={},kd=GDC.slice();for(const k in Q.W){kw[k]=WC[k];WC[k]=Q.W[k]}for(let i=0;i<5;i++)GDC[i]=Q.D[i];
    try{pr(x0,y0,x1,y1)}finally{Object.assign(WC,kw);for(let i=0;i<5;i++)GDC[i]=kd[i]}}}}
window.__g124={PAL,isles:()=>ISLES};
}
/* จำหน้าตาเกาะทุกครั้งที่ขึ้น/ออกจากเกาะ (เดิมจำเฉพาะหลังเกาะเชื่อมกัน) → ทะเลวาดเกาะตามของจริง */
{const sk=sceneHook12;sceneHook12=function(id){const r=sk.apply(this,arguments);try{if(id&&id!=='sea'&&id!=='mine')setTimeout(()=>{try{if(SCN===id&&MAP)window.__mgMask(id)}catch(e){}},50)}catch(e){}return r}}
{const us=useScene;useScene=function(id){try{if(SCN&&SCN!=='sea'&&SCN!=='mine'&&id==='sea'&&MAP)window.__mgMask(SCN)}catch(e){}return us.apply(this,arguments)}}
/* ทยอยสร้างแผนที่ย่อจากเกาะจริง เกาะละครั้ง (เก็บใน S.smk) */
setInterval(()=>{try{if(!S||!S.look||S.creating||!window.__previewMask)return;if((typeof CUT!=='undefined'&&CUT.on)||(typeof INTRO!=='undefined'&&INTRO.on)||(typeof fading!=='undefined'&&fading))return;
  const ids=['home','marsh','shore','shroom','desert','ruins','light','fly','north'];for(const id of ids){if(S.smk&&S.smk[id])continue;if(id===SCN){window.__mgMask(id);return}window.__previewMask(id);return}}catch(e){}},600);
