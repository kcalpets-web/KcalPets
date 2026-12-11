const {chromium,devices}=require('playwright');const fs=require('fs');
(async()=>{const b=await chromium.launch();const c=await b.newContext({...devices['iPhone 13']});const p=await c.newPage();
const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto('file:///home/user/KcalPets/garden/index.html');await p.waitForTimeout(800);
const u=await p.evaluate(()=>{const G=window.__garden;const W=192,H=240;const cv=document.createElement('canvas');cv.width=W;cv.height=H;const g=cv.getContext('2d');
 let seed=7;const R=()=>{seed^=seed<<13;seed^=seed>>>17;seed^=seed<<5;return ((seed>>>0)%10000)/10000};
 const f=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(x|0,y|0,w|0,h|0)};
 // ---- ground ----
 f(0,0,W,H,'#96d67e');
 for(let y=0;y<H;y+=2)for(let x=0;x<W;x+=2){const n=Math.sin(x*.07+Math.sin(y*.05)*2)+Math.sin(y*.083+x*.027);if(n>1.3)f(x,y,2,2,'#a6df8c');else if(n<-1.4)f(x,y,2,2,'#88c972')}
 for(let k=0;k<260;k++)f(R()*W,R()*H,1,R()<.4?2:1,['#7dbd68','#b8ea9e','#88c972'][k%3]);
 // ---- pond (lower right) ----
 const inPond=(x,y)=>((x-128)/52)**2+((y-196)/34)**2+0.06*Math.sin(x*.2)<1;
 for(let y=150;y<H;y++)for(let x=60;x<W;x++){if(!inPond(x,y))continue;const d=((x-128)/52)**2+((y-196)/34)**2;
   f(x,y,1,1,d>.86?'#d9b877':d>.78?'#7cc8ec':d>.45?'#5fb7e6':'#4ea4d6')}
 // foam dots
 for(let a=0;a<6.28;a+=.09){const x=128+Math.cos(a)*49,y=196+Math.sin(a)*31.5;if(R()<.6)f(x,y,R()<.5?2:1,1,'#eaf8ff')}
 // ---- cliff: ที่ราบสูงรูปทรงไม่เรียบ (ซ้ายบน) หน้าผาหินสูง 40px ----
 const FH=40,edge=x=>x>150?-99:Math.round(92+Math.sin(x*.09)*5+Math.sin(x*.23)*2+(x>120?(x-120)*.6:0));
 // พื้นบนที่ราบสว่างกว่า
 for(let x=0;x<W;x++){const e=edge(x);for(let y=0;y<e;y+=2)if(((x*37+y*91)%23)===0)f(x,y,1,1,'#b4e597')}
 g.fillStyle='rgba(255,240,180,.10)';for(let x=0;x<W;x++){const e=edge(x);if(e>0)g.fillRect(x,0,1,e)}
 const stairX0=44,stairX1=74;
 // หน้าหิน: ก้อนหินไม่เท่ากัน แสงบนซ้าย มืดลงด้านล่าง
 for(let x=0;x<W;x++){const e=edge(x);if(e<0||(x>=stairX0&&x<stairX1))continue;
   for(let y=0;y<FH;y++){const t=y/FH;f(x,e+y,1,1,t<.5?'#a8805e':t<.8?'#8f6a4d':'#6e523c')}}
 let sd=3;const RR=()=>{sd^=sd<<13;sd^=sd>>>17;sd^=sd<<5;return ((sd>>>0)%10000)/10000};
 for(let k=0;k<140;k++){const x=(RR()*W)|0;const e=edge(x);if(e<0||(x>=stairX0-4&&x<stairX1+2))continue;const w=5+(RR()*9|0),h=4+(RR()*7|0),y=e+3+(RR()*(FH-h-4)|0);
   if(edge(x+w)<0)continue;const t=(y-e)/FH;
   f(x,y,w,h,t<.45?'#b48a66':t<.75?'#9a7354':'#7a5a42');f(x,y,w,1,t<.45?'#d2ab84':'#b48a66');f(x,y,1,h,t<.45?'#c79e78':'#a8805e');f(x,y+h,w,1,'#5a4231');f(x+w,y,1,h+1,'#5a4231')}
 // ขอบหญ้าห้อยลงมา + เถาวัลย์
 for(let x=0;x<W;x++){const e=edge(x);if(e<0||(x>=stairX0&&x<stairX1))continue;f(x,e-1,1,1,'#4f8f45');f(x,e,1,2+((x*7)%4===0?2:0),'#6cb35a');if((x*13)%17===0)f(x,e,1,6+(x%5),'#4f9e46')}
 // ฐานหน้าผา: เงาเข้ม + ก้อนหินร่วง
 for(let x=0;x<W;x++){const e=edge(x);if(e<0||(x>=stairX0&&x<stairX1))continue;for(let k=0;k<12;k++){g.fillStyle=`rgba(30,60,35,${.42-k*.035})`;g.fillRect(x,e+FH+k,1,1)}}
 for(const [x,y] of [[20,136],[96,140],[130,148],[8,140]]){f(x,y,6,4,'#5a4231');f(x,y,5,3,'#9a7354');f(x,y,4,1,'#c79e78')}
 // ปลายที่ราบด้านขวา: ไหล่เขาลาดลง
 for(let y=0;y<FH;y++){const x=150+Math.round(y*.15);f(x,edge(150)+y,2,1,'#5a4231')}
 // บันไดหิน
 for(let s=0;s<6;s++){const y=edge(59)+s*7;f(stairX0,y,stairX1-stairX0,7,'#cfc6b6');f(stairX0,y,stairX1-stairX0,2,'#ece6da');f(stairX0,y+6,stairX1-stairX0,1,'#8a8378');for(let x=stairX0+6;x<stairX1;x+=9)f(x,y+2,1,4,'#a9a296')}
 for(let y=edge(stairX0);y<edge(stairX0)+FH+2;y++){f(stairX0-3,y,3,1,'#6e523c');f(stairX1,y,3,1,'#6e523c')}
 // ---- long evening shadows + trees ----
 const tree=(cx,by,s)=>{ // shadow skewed to bottom-right
   g.fillStyle='rgba(36,70,40,.30)';for(let k=0;k<16;k++){const w=Math.round(14-Math.abs(k-8)*1.2)*s;g.fillRect(cx+k*1.6-2,by-3+k*.7,w,2)}
   const can=(x,y,r,c)=>{for(let j=-r;j<=r;j++)for(let i=-r;i<=r;i++)if(i*i+j*j<=r*r+r*.8)f(x+i,y+j,1,1,c)};
   f(cx-2,by-9,5,9,'#4a3428');f(cx-1,by-9,3,9,'#8e5f3c');f(cx,by-9,1,9,'#a8744c');
   can(cx,by-19,11,'#4a3428');can(cx,by-19,10,'#3f8f4a');can(cx-2,by-21,8,'#58a956');can(cx-4,by-23,5,'#6cc36b');can(cx-5,by-25,2,'#a6e07a');
   for(let k=0;k<6;k++)f(cx-8+R()*14,by-28+R()*16,1,1,'#ffe9a8')};
 const items=[];
 // reflections in pond (tree at pond edge + kid)
 const refl=(spr,x,by,alpha)=>{g.save();g.globalAlpha=alpha;g.translate(0,by*2);g.scale(1,-1);g.drawImage(spr,Math.round(x-spr.width/2),by-spr.height);g.restore()};
 const kid=G.spr(G.kidRows('d',0,{skin:0,hair:0,fit:0}),G.lookPal({skin:0,hair:0,fit:0}));
 // tree sprite canvas for reflection
 const tc=document.createElement('canvas');tc.width=26;tc.height=34;{const gg=tc.getContext('2d');const cf=(x,y,r,c)=>{gg.fillStyle=c;for(let j=-r;j<=r;j++)for(let i=-r;i<=r;i++)if(i*i+j*j<=r*r+r*.8)gg.fillRect(x+i,y+j,1,1)};cf(13,13,11,'#3f8f4a');cf(11,11,8,'#58a956');gg.fillStyle='#8e5f3c';gg.fillRect(12,24,3,10)}
 g.save();g.beginPath();for(let y=150;y<H;y++)for(let x=60;x<W;x++)if(inPond(x,y)&&((x-128)/52)**2+((y-196)/34)**2<.8)g.rect(x,y,1,1);g.clip();
 refl(tc,170,168,.28);refl(kid,112,170,.35);
 // ripples
 g.strokeStyle='rgba(234,248,255,.75)';g.lineWidth=1;for(const [x,y,r] of [[138,205,6],[138,205,10],[100,215,4]]){g.beginPath();g.ellipse(x+.5,y+.5,r,r*.45,0,0,6.28);g.stroke()}
 // lily pads
 for(const [x,y] of [[150,214],[158,206],[96,200]]){f(x-3,y-2,7,4,'#3f8f4a');f(x-2,y-2,5,3,'#6cc36b');f(x,y-1,1,2,'#3f8f4a')}
 f(158,203,2,2,'#ffa6c4');f(159,202,1,1,'#fff8ef');
 g.restore();
 // trees on plateau & ground
 tree(26,58,1);tree(110,46,1);tree(176,96,1);tree(20,182,1);tree(172,168,1);
 // flowers + tall grass with wind
 for(let k=0;k<40;k++){const x=R()*W,y=R()*H;if(inPond(x,y)||(y>86&&y<150))continue;const c=['#fff8ef','#ffa6c4','#ffd75e','#b48ae6'][k%4];f(x,y-1,1,1,c);f(x-1,y,1,1,c);f(x+1,y,1,1,c);f(x,y+1,1,1,c);f(x,y,1,1,'#ffd75e')}
 for(let k=0;k<30;k++){const x=R()*W,y=R()*H;if(inPond(x,y)||(y>86&&y<150))continue;f(x,y-3,1,4,'#5f9e4c');f(x+2,y-2,1,3,'#5f9e4c');f(x+1,y-5,1,2,'#7cbe66');f(x+3,y-4,1,2,'#7cbe66')}
 // kid + long shadow
 g.fillStyle='rgba(36,70,40,.32)';for(let k=0;k<12;k++)g.fillRect(112-2+k*1.5,166+k*.6,5,2);
 g.drawImage(kid,106,151);
 // fireflies / light motes
 for(let k=0;k<14;k++){const x=R()*W,y=R()*H*.8;f(x,y,1,1,'rgba(255,240,170,.95)');g.fillStyle='rgba(255,220,120,.25)';g.fillRect(x-1,y-1,3,3)}
 // cloud shadow (pixel blob)
 g.fillStyle='rgba(30,60,70,.13)';for(let y=0;y<70;y+=2)for(let x=0;x<120;x+=2){const d=((x-60)/58)**2+((y-35)/30)**2+0.15*Math.sin(x*.2+y*.3);if(d<1)g.fillRect(x+70,y+10,2,2)}
 // golden-hour light
 const gr=g.createLinearGradient(0,0,W,H);gr.addColorStop(0,'rgba(255,196,110,.28)');gr.addColorStop(.6,'rgba(255,170,90,.08)');gr.addColorStop(1,'rgba(90,60,140,.18)');g.fillStyle=gr;g.fillRect(0,0,W,H);
 const vg=g.createRadialGradient(W/2,H/2,H*.35,W/2,H/2,H*.75);vg.addColorStop(0,'rgba(0,0,0,0)');vg.addColorStop(1,'rgba(40,30,60,.28)');g.fillStyle=vg;g.fillRect(0,0,W,H);
 return cv.toDataURL()});
fs.writeFileSync('mock-new.png',Buffer.from(u.split(',')[1],'base64'));console.log(errs);await b.close()})();
