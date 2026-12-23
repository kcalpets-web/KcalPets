/* ร่างกระต่าย จิ้งจอก แมว (ยังไม่อยู่ในเกม) · จุด 0,0 = พื้นระหว่างเท้า เหมือน dragon() ใน index.html
   ใช้คลาสเดียวกัน (.hop .up .tail .lL .lR .aL .aR .lid) เพื่อให้ท่าออกกำลังกายเดิมใช้ได้เลย */
const INK='#3d3158',N=v=>(+v).toFixed(1);
const e=(x,y,a,b,f)=>`<ellipse cx="${N(x)}" cy="${N(y)}" rx="${N(a)}" ry="${N(b)}" fill="${f}"/>`;
const r=(x,y,w,h,q,f)=>`<rect x="${N(x)}" y="${N(y)}" width="${N(w)}" height="${N(h)}" rx="${q}" fill="${f}"/>`;
const P=(d,f)=>`<path d="${d}" fill="${f}"/>`;
const s=(d,c,w=2)=>`<path d="${d}" fill="none" stroke="${c}" stroke-width="${N(w)}" stroke-linecap="round" stroke-linejoin="round"/>`;
const fluff=(x,y,a,b,n,f)=>{let d='';for(let i=0;i<=n;i++){const t=i/n*6.2832-1.57,X=N(x+a*Math.cos(t)),Y=N(y+b*Math.sin(t)),q=N(3.5*(a+b)/2/n);d+=i?`A${q} ${q} 0 0 1 ${X} ${Y}`:`M${X} ${Y}`}return P(d+'Z',f)};
const tuft=(x,y,a,l,f)=>`<path transform="translate(${N(x)} ${N(y)}) rotate(${a})" d="M0 0C${N(-l*.45)} ${N(-l*.2)} ${N(-l*.35)} ${N(-l*.8)} 0 ${N(-l)}C${N(l*.3)} ${N(-l*.8)} ${N(l*.45)} ${N(-l*.2)} 0 0Z" fill="${f}"/>`;
const at=(x,y,a,q,m=1)=>`<g transform="translate(${N(x)} ${N(y)}) scale(${m} 1) rotate(${a})">${q}</g>`;
/* [ตัว, เงา, สว่าง/ท้อง, สีเน้น] */
const TONES={
rabbit:[['#fbe3d6','#e6bfae','#fffaf5','#ff9fb0'],['#c9b8ec','#a894d4','#f0e9fc','#ffb3d1'],['#d8ab84','#b98960','#fff0de','#ff9f8f'],['#a5d3f3','#7bb2dc','#ecf8ff','#ffd36e']],
fox:[['#ffa866','#e88642','#fff0dc','#6b4a5e'],['#ffb0c3','#ea8aa3','#fff3f5','#a8486d'],['#9fc6f0','#739fd3','#f4faff','#4a5a9e'],['#a894e0','#836dc4','#f3eeff','#ffcf70']],
cat:[['#ffc977','#eda64c','#fff6e4','#e9854a'],['#b4b3cc','#8f8db0','#f6f5fc','#77749e'],['#f7e6d2','#dcc0a4','#fffaf4','#a87a62'],['#7d6fa3','#5f5287','#e6def8','#ffc95f']]};
const SZ=[0,{L:9,w:24,h:20,H:37},{L:14,w:27,h:27,H:38},{L:21,w:30,h:35,H:38},{L:25,w:37,h:43,H:42}];
function animal(kind,st,k,o={}){
  const [a,d,l,z]=k,{L,w,h,H}=SZ[st],by=-(L+h*.82),hy=by-h*.72-H*.6,big=st-1;
  const sock=kind==='fox'?z:d,paw=kind==='fox'?z:a,toe=kind==='fox'?'#ffffff66':l;
  const foot=kind==='rabbit'?13+big*1.6:11.5;
  const leg=m=>`<g class="${m<0?'lL':'lR'}">`+r(m*w*.5-8,-L-10,16,L+8,8,sock)+e(m*w*(kind==='rabbit'?.6:.52),-5,foot,6.8,paw)+(kind==='rabbit'?e(m*w*.6,-4,foot*.5,3.6,z):[-5,0,5].map(v=>e(m*w*.52+v,-2.5,2,2.2,toe)).join(''))+'</g>';
  const A=9+h*.42,arm=m=>`<g class="${m<0?'aL':'aR'}">`+at(m*w*.86,by-h*.42,-24*m,r(-6,-4,12,A,6,d)+e(0,A-7,6.8,6.2,paw))+'</g>';
  /* ---------- tails ---------- */
  let tail='';
  if(kind==='rabbit')tail=fluff(w*1.02,-L-7,8+big*1.6,8+big*1.6,8,l);
  if(kind==='fox'){const t=[32,44,60,78][big],one=(ang,q)=>at(w*.15,-L-6,ang,P(`M0 4C${-t*.5} ${-t*.3} ${-t*.42} ${-t*1.05} ${t*.1} ${-t*1.45}C${t*.5} ${-t*1.05} ${t*.55} ${-t*.35} 0 4Z`,q?a:d)+P(`M${-t*.27} ${-t*.92}Q${-t*.1} ${-t*.72} ${t*.06} ${-t*.94}Q${t*.22} ${-t*.74} ${t*.4} ${-t*.94}C${t*.36} ${-t*1.14} ${t*.24} ${-t*1.32} ${t*.1} ${-t*1.45}C${-t*.08} ${-t*1.3} ${-t*.2} ${-t*1.14} ${-t*.27} ${-t*.92}Z`,l));
    tail=[[[66,1]],[[48,0],[80,1]],[[-70,1],[44,0],[76,1]],[[-34,0],[34,0],[-58,1],[58,1],[-84,1],[84,1]]][big].map(v=>one(...v)).join('');}
  if(kind==='cat'){const t=[24,34,46,56][big];tail=s(`M${w*.4} ${-L-4}Q${w+t*.75} ${-L+4} ${w+t*.45} ${N(-L-t*.55)}T${w+t*.75} ${N(-L-t*1.05)}`,d,9+big*1.5)+(st===4?fluff(w+t*.75,-L-t*1.1,13,14,9,z):e(w+t*.75,-L-t*1.05,5.2+big,5.2+big,z))}
  /* ---------- ears ---------- */
  let ears='';
  if(kind==='rabbit'){const E=[34,46,58,74][big],one=(m,q,floppy)=>at(m*H*.42,hy-H*.72,floppy?86:[24,14,11,9][big],P(`M-10 8C${-E*.26-4} ${-E*.4} ${-E*.16-3} ${-E} 0 ${-E}S${E*.26+4} ${-E*.4} 10 8Z`,q)+P(`M-5 2C${-E*.12-3} ${-E*.4} ${-E*.07-2} ${-E*.82} 0 ${-E*.84}S${E*.12+3} ${-E*.4} 5 2Z`,z),m);
    ears=one(-1,a)+(st===1||st===2?at(H*.36,hy-H*.66,14,P(`M-9 8C-15 ${-E*.35} -8 ${-E*.6} 4 ${-E*.62}C${E*.4} ${-E*.66} ${E*.62} ${-E*.4} ${E*.6} ${-E*.02}C${E*.42} ${E*.1} ${E*.28} ${-E*.12} 12 4Z`,d)+P(`M${E*.16} ${-E*.46}C${E*.38} ${-E*.5} ${E*.5} ${-E*.3} ${E*.5} ${-E*.08}C${E*.38} ${-E*.02} ${E*.3} ${-E*.2} ${E*.16} ${-E*.46}Z`,z)):one(1,a))}
  if(kind==='fox'){const E=[30,34,38,44][big];ears=[-1,1].map(m=>at(m*H*.6,hy-H*.55,26,P(`M-17 8Q-14 ${-E*.6} 0 ${-E}Q14 ${-E*.6} 17 8Z`,a)+P(`M-7.500 ${-E*.6}Q-4 ${-E*.86} 0 ${-E}Q4 ${-E*.86} 7.500 ${-E*.6}Q0 ${-E*.48} -7.500 ${-E*.6}Z`,z)+P(`M-9 6Q-7 ${-E*.34} 0 ${-E*.5}Q7 ${-E*.34} 9 6Z`,l),m)).join('')}
  if(kind==='cat'){const E=[25,27,29,31][big];ears=[-1,1].map(m=>at(m*H*.62,hy-H*.56,25,P(`M-17 9Q-16 ${-E*.7} -3 ${-E}Q3 ${-E-2} 7 ${-E*.8}Q16 ${-E*.4} 17 9Z`,a)+P(`M-9 6Q-8 ${-E*.45} 0 ${-E*.68}Q8 ${-E*.45} 9 6Z`,'#ff9fae'),m)).join('')}
  /* ---------- body and face ---------- */
  const eye=m=>{const x=m*H*(kind==='rabbit'?.47:.43),y=hy+H*.12;return o.happy?s(`M${N(x-6)} ${N(y+2)}q6 -8 12 0`,INK,3):'<g class="lid">'+e(x,y,H*.145,H*.185,INK)+e(x+H*.04,y-H*.07,H*.055,H*.06,'#fff')+e(x-H*.04,y+H*.08,H*.03,H*.03,'#fff')+(kind==='fox'?s(`M${N(x+m*H*.13)} ${N(y-H*.06)}l${m*3.5} -1.5M${N(x+m*H*.145)} ${N(y+H*.03)}l${m*3.5} .5`,INK,2):'')+'</g>'};
  const my=hy+H*.42;
  const mouth=o.happy?P(`M-8 ${N(my+3)}H8Q7 ${N(my+13)} 0 ${N(my+13)}T-8 ${N(my+3)}Z`,'#a8354a')+e(0,my+10.5,4,2.4,'#ff9f9f')+(kind==='rabbit'?r(-3.5,my+3,7,4.5,1.2,'#fff'):''):(kind==='rabbit'?r(-3.2,my+5,6.4,5.6,1.6,'#fff'):'')+s(`M-6.500 ${N(my+3)}Q-3 ${N(my+7.5)} 0 ${N(my+3.5)}Q3 ${N(my+7.5)} 6.500 ${N(my+3)}`,INK,2.2);
  const nose=kind==='fox'?P(`M-5 ${N(my-5)}Q0 ${N(my-7.5)} 5 ${N(my-5)}Q3 ${N(my+1)} 0 ${N(my+1.5)}Q-3 ${N(my+1)} -5 ${N(my-5)}Z`,INK):P(`M-3.800 ${N(my-4)}Q0 ${N(my-6)} 3.800 ${N(my-4)}Q2 ${N(my)} 0 ${N(my+.5)}Q-2 ${N(my)} -3.800 ${N(my-4)}Z`,'#f0788a');
  let face='',back='',front='';
  if(kind==='rabbit'){face=e(-7,my+2,10,7.5,l)+e(7,my+2,10,7.5,l);front=[-26,0,26].map(q=>tuft(q*.22,hy-H*.74,q,11+st*2,l)).join('')}
  if(kind==='fox'){back=[-1,1].map(m=>tuft(m*H*.8,hy+H*.42,m*104,H*.62,a)+tuft(m*H*.72,hy+H*.62,m*128,H*.5,l)).join('');
    face=[-1,1].map(m=>P(`M0 ${N(hy+H*.3)}Q${N(m*H*.3)} ${N(hy+H*.02)} ${N(m*H*.98)} ${N(hy+H*.3)}Q${N(m*H*.8)} ${N(hy+H*.96)} 0 ${N(hy+H*.98)}Z`,l)).join('');front=[-30,4,34].map((q,i)=>tuft(q*.2,hy-H*.74,q,[12,17,11][i]+st*2,i===1?d:a)).join('')}
  if(kind==='cat'){const st3=(x,q)=>s(`M${N(x)} ${N(hy-H*.86)}V${N(hy-H*q)}`,z,4.5);face=st3(0,.48)+st3(-H*.24,.58)+st3(H*.24,.58)+[-1,1].map(m=>s(`M${N(m*H*1.04)} ${N(hy+H*.02)}h${N(-m*H*.2)}M${N(m*H*1.02)} ${N(hy+H*.24)}h${N(-m*H*.16)}`,z,4)).join('')+e(-7.5,my+2,10.5,8,l)+e(7.5,my+2,10.5,8,l);
    front=[-1,1].map(m=>s(`M${N(m*H*.78)} ${N(hy+H*.5)}L${N(m*H*1.32)} ${N(hy+H*.42)}M${N(m*H*.76)} ${N(hy+H*.62)}L${N(m*H*1.28)} ${N(hy+H*.7)}`,INK+'88',1.8)).join('');
    if(st>2)back=fluff(0,hy+H*.12,H*(st===4?1.5:1.24),H*(st===4?1.42:1.18),st===4?15:16,z)+(st===4?fluff(0,hy+H*.1,H*1.28,H*1.2,15,d):'')}
  const chest=kind==='cat'&&st===4?'':st>1&&kind!=='cat'?fluff(0,by-h*.52,w*(st===4?.82:.66),h*(st===4?.5:.38),10,l):'';
  return e(0,0,w*1.25,6,'#3d315830')+'<g class="hop"><g class="tail">'+tail+'</g>'+leg(-1)+leg(1)+'<g class="up">'+
    fluff(0,by,w,h,13,a)+P(`M${w*.55} ${N(by-h*.8)}Q${w*1.15} ${N(by)} ${w*.5} ${N(by+h*.86)}Q${w*.75} ${N(by)} ${w*.55} ${N(by-h*.8)}Z`,d)+e(0,by+h*.2,w*.6,h*.7,l)+
    (kind==='cat'&&st>1?[-1,1].map(m=>s(`M${N(m*w*1.02)} ${N(by+h*.3)}h${N(-m*w*.22)}M${N(m*w*.96)} ${N(by+h*.55)}h${N(-m*w*.18)}`,z,4)).join(''):'')+
    chest+arm(-1)+arm(1)+back+(kind==='cat'&&st===4?ears:ears)+fluff(0,hy,H*1.1,H*.94,17,a)+e(-H*.44,hy-H*.52,H*.22,H*.11,kind==='cat'?'#ffffff55':l+'cc')+face+
    e(-H*.72,hy+H*.42,H*.16,H*.1,'#ff8f9d88')+e(H*.72,hy+H*.42,H*.16,H*.1,'#ff8f9d88')+eye(-1)+eye(1)+nose+mouth+front+'</g></g>'}
if(typeof module!=='undefined')module.exports={animal,TONES};
