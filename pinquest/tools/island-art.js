// วาดภาพเกาะ (ไม่ขึ้นเกม) ใช้โดย tools/bake.js · ต้องโหลดหลัง js/data, island, rules, art
function islandSVG(){let s=77;const R=()=>(s=(s*16807)%2147483647)/2147483647,U=(x,y)=>[(x-125)*3.2,(y-845)*3.2];
 const curve=p=>{const n=p.length;let d=`M${p[0]}`;for(let i=0;i<n;i++){const a=p[(i+n-1)%n],b=p[i],c=p[(i+1)%n],e=p[(i+2)%n];d+=`C${[b[0]+(c[0]-a[0])/6,b[1]+(c[1]-a[1])/6,c[0]-(e[0]-b[0])/6,c[1]-(e[1]-b[1])/6,...c].map(v=>v.toFixed(1))}`}return d+'Z'};
 const blob=(x,y,rx,ry,n=12)=>{const[a,b]=U(x,y);return curve([...Array(n)].map((_,i)=>{const t=i/n*6.283,k=.86+R()*.28;return[a+Math.cos(t)*rx*3.2*k,b+Math.sin(t)*ry*3.2*k]}))};
 const at=(x,y,k,g)=>`<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) scale(${k.toFixed(2)})">${g}</g>`,sh=(r)=>`<ellipse cx="6" cy="3" rx="${r}" ry="${r*.28}" fill="#1c2b3a" opacity=".22"/>`;
 // --- ของประดับ ---
 const pine=c=>sh(34)+P('M-6 2V-20H6V2Z','#7a4a2c')+P('M0-100L30-50H18L40-14H-40L-18-50H-30Z',c)+`<path d="M0-88L20-54H8L24-24H2Z" fill="#fff" opacity=".13"/>`,
 snowp=sh(34)+P('M-6 2V-20H6V2Z','#7a4a2c')+P('M0-100L30-50H18L40-14H-40L-18-50H-30Z','#3f8f9c')+`<path d="M0-96L17-68 6-74-4-64-16-70Z M-24-52L22-52 12-44 0-50-12-42Z" fill="#fff"/>`,
 oak=c=>sh(34)+P('M-6 2V-22H6V2Z','#7a4a2c')+P('M0-84C28-86 42-54 32-36 40-10-40-10-32-36-42-54-28-86 0-84Z',c)+`<path d="M-20-58Q-14-74 2-74" stroke="#fff" stroke-width="6" stroke-linecap="round" fill="none" opacity=".35"/>`,
 palm=sh(30)+L('M0 0Q10-34 2-68',K,15)+L('M0 0Q10-34 2-68','#b9743c',7)+P('M2-68Q-22-98-50-74-28-76-18-62-42-58-44-34-22-54 2-64 26-52 44-32 44-58 20-64 32-78 54-72 30-98 2-68Z','#35a45c')+E(-4,-60,6,6,'#8a5a34'),
 cact=sh(22)+P('M-9 0V-62Q0-78 9-62V-36H18V-52Q25-60 32-52V-22H9V0ZM-9-18H-30V-44Q-23-52-16-44V-32H-9Z','#2f9a68')+L('M0-56V-10','#8fdcae',3),
 shroom=c=>sh(26)+P('M-10 0Q-14-24-8-34H8Q14-24 10 0Z','#fbe9cf')+P('M-38-32Q-34-76 0-76T38-32Q0-20-38-32Z',c)+E(-14,-50,6,5,'#fff','')+E(12,-58,7,5,'#fff','')+E(18,-40,4,3,'#fff',''),
 peak=(c,d,sn)=>sh(90)+P('M-90 0L-44-84-12-56 24-140 96 0Z',c)+`<path d="M24-140L96 0H34L10-70Z" fill="${d}"/>`+(sn?P('M24-140L48-94 32-102 18-86 6-98Z','#fff','stroke-width="4"'):'')+P('M-90 0L-44-84-12-56 24-140 96 0Z','none'),
 hut=(c,w='#fff1d6')=>sh(46)+P('M-34 0V-40H34V0Z',w)+P('M-46-36L-22-76H22L46-36Z',c)+P('M-9 0V-24H9V0Z',K)+P('M-27-28h11v11h-11ZM17-28h11v11h-11Z','#7fd4ee','stroke-width="4"'),
 mill=sh(44)+P('M-26 0L-17-84H17L26 0Z','#fff')+P('M-22-80Q0-116 22-80Z','#e8324f')+P('M-8 0V-24H8V0Z',K)+['25','115','205','295'].map(a=>`<g transform="translate(0 -80) rotate(${a})">${P('M-3 0V-62H16V-14H3Z','#ffe9b0','stroke-width="4"')}</g>`).join('')+E(0,-80,7,7,K),
 field=(c,d)=>P('M-74-6L-54-66H70L84-6Z',d)+L('M-46-60L-60-12M-16-60L-22-12M14-60L16-12M44-60L54-12',c,9),
 temple=sh(96)+P('M-100 0L0-128 100 0Z','#f0b64a')+`<path d="M0-128L100 0H28Z" fill="#cf8b2b"/>`+L('M-76-30H76M-52-60H52M-28-90H28',K,4)+P('M-100 0L0-128 100 0Z','none')+P('M-16 0V-28Q0-46 16-28V0Z',K),
 camp=sh(56)+P('M-52 0L0-76 52 0Z','#ff9a3c')+P('M-17 0L0-44 17 0Z',K)+L('M0-76L10-90M0-76L-10-90',K,6),
 volcano=sh(170)+P('M-180 0Q-90-60-52-190H52Q90-60 180 0Z','#6b4a72')+`<path d="M52-190Q90-60 180 0H50Q40-90 12-190Z" fill="#4c3357"/>`+P('M-52-190Q0-164 52-190L42-150Q34-112 20-146 10-60-8-132-20-116-40-150Z','#ff7a2e')+E(0,-190,52,13,'#ffc21f')+`<g fill="#fff" stroke="${K}" stroke-width="5"><circle cx="-14" cy="-228" r="24"/><circle cx="16" cy="-248" r="32"/><circle cx="50" cy="-272" r="20"/></g>`,
 castle=sh(150)+P('M-140 0V-100H-122V-118H-104V-100H-86V-118H-68V-100H-50V0ZM140 0V-100H122V-118H104V-100H86V-118H68V-100H50V0Z','#8d3f7e')+P('M-60 0V-120H60V0Z','#b9549a')+P('M-76-116L0-206 76-116Z','#ffc21f')+P('M-154-100L-95-168-36-100ZM36-100L95-168 154-100Z','#1fa37a')+L('M0-206V-240',K,6)+P('M2-240L38-228 2-214Z','#e8324f')+P('M-26 0V-40Q0-72 26-40V0Z',K)+E(-28,-88,9,11,'#ffd84a')+E(28,-88,9,11,'#ffd84a'),
 great=sh(110)+P('M-26 4Q-14-50-30-90H30Q14-50 26 4Z','#8a5a34')+P('M0-240C62-246 96-206 88-176 136-160 128-92 84-90 60-62-60-62-84-90-128-92-136-160-88-176-96-206-62-246 0-240Z','#2b9170')+P('M-14 2V-24Q0-42 14-24V2Z','#ffc93c')+L('M-54-190Q-40-214-14-214M34-140Q58-136 70-152M-80-122Q-66-108-44-114','#7fe0b8',8),
 ruin=sh(60)+P('M-56 0V-64H-34V0ZM-10 0V-40H12V0ZM34 0V-78H56V0Z','#c9c3d6')+P('M-64-78H-26V-62H-64ZM26-92H64V-76H26Z','#e9e5f2'),
 light=sh(34)+P('M-22 0L-14-104H14L22 0Z','#fff')+P('M-20-26L-17-56H17L20-26ZM-15-84L-14-104H14L15-84Z','#e8324f')+P('M-14-104V-128H14V-104Z','#ffd84a')+P('M-20-126L0-150 20-126Z','#e8324f'),
 boat=P('M-78-6H78Q66 40 40 42H-44Q-68 38-78-6Z','#b9743c')+L('M-66 12H68','#7a4a2c',5)+L('M-46-6V-150',K,9)+P('M-40-146Q26-120 30-44L-40-30Z','#fff')+P('M-46-150L-84-138-46-126Z','#e8324f'),
 rock=sh(28)+P('M-28 0L-20-28 4-38 26-22 30 0Z','#a7a0bd')+L('M-8-26L6-28','#e9e5f2',5),
 tuft=c=>L('M-10-9L-4 0L0-14L4 0L12-9',c,4),flower=c=>`<circle cy="-4" r="8" fill="${c}"/><circle cy="-4" r="3" fill="#fff"/>`,shell=P('M-9 0Q-12-14 0-16 12-14 9 0Z','#ff9fb0','stroke-width="4"');
 // --- ถนน ---
 const {pins,roads}=ISLE,sea=new Set([72,75,81,82]),inLake=new Set([61]);
 const ed=roads.map(([a,b])=>{const p=pins[a],q=pins[b],dx=q[0]-p[0],dy=q[1]-p[1],D=Math.hypot(dx,dy),o=(R()-.5)*D*.34;return{a,b,p,q,c:[(p[0]+q[0])/2-dy/D*o,(p[1]+q[1])/2+dx/D*o],wood:sea.has(a)||sea.has(b)||inLake.has(a)||inLake.has(b)}});
 const pts=ed.flatMap(e=>[...Array(13)].map((_,i)=>{const t=i/12,u=1-t;return[u*u*e.p[0]+2*u*t*e.c[0]+t*t*e.q[0],u*u*e.p[1]+2*u*t*e.c[1]+t*t*e.q[1]]}));
 const inside=(x,y,poly)=>{let c=false;for(let i=0,j=poly.length-1;i<poly.length;j=i++){const[a,b]=poly[i],[d,e]=poly[j];if((b>y)!==(e>y)&&x<(d-a)*(y-b)/(e-b)+a)c=!c}return c};
 const dRoad=(x,y)=>Math.min(...pts.map(p=>Math.hypot(p[0]-x,p[1]-y))),dCoast=isleCoast;
 const lake=U(342,1466),inL=(x,y,m)=>((x-lake[0])/(150+m))**2+((y-lake[1])/(112+m))**2<1;
 const it=[],free=(x,y,r)=>it.every(q=>Math.hypot(q.x-x,q.y-y)>q.r+r);
 const zone=isleZone,cho=a=>a[Math.floor(R()*a.length)];
 // หาที่โล่งที่สุดใกล้จุดที่อยากวาง ไม่ให้ทับถนน (g สูง h, กว้างครึ่ง r)
 const land=(u,v,r,h,k,g,span=60)=>{let best=null;const[a,b]=U(u,v);for(let i=0;i<700;i++){const x=a+(R()-.5)*span*6.4,y=b+(R()-.5)*span*6.4;if(!inside(x,y,ISLE.coast)||inL(x,y,r*k)||!free(x,y-h*k*.35,r*k*.8))continue;let c=1e9;for(const p of pts){const dx=Math.max(0,Math.abs(p[0]-x)-r*k),dy=p[1]>y?p[1]-y:p[1]<y-h*k?y-h*k-p[1]:0;c=Math.min(c,Math.hypot(dx,dy))}const sc=Math.min(c,34)*8-Math.hypot(x-a,y-b)*.35;if(!best||sc>best.sc)best={sc,x,y,c}}if(best&&best.c>14)it.push({x:best.x,y:best.y,r:r*k*1.25+12,g:at(best.x,best.y,k,g)});else console.log('วางไม่ลง',u,v,best&&best.c)};
 const boss=pins[ISLE.boss];it.push({x:boss[0]-6,y:boss[1]-44,r:110,g:at(boss[0]-6,boss[1]-42,.92,castle)});
 land(480,1030,180,280,.72,volcano,45);land(250,1140,100,130,1,temple,45);land(480,1110,135,240,.8,great,70);land(480,1390,46,80,1.05,hut('#e8324f'),55);land(560,1370,46,80,1,hut('#1f6fd6'),60);land(420,1410,46,80,1,hut('#ff9a3c'),60);land(620,1400,46,80,1,hut('#2fb5a0'),50);
 land(500,1550,44,150,1,mill,45);land(560,1490,84,70,.95,field('#ffc93c','#b9743c'),50);land(620,1560,84,70,.95,field('#7ccf4a','#a5673a'),45);land(420,1500,84,70,.8,field('#ffc93c','#b9743c'),40);land(330,1220,60,90,1,ruin,50);land(420,1200,56,92,.95,camp,50);land(690,1240,56,92,.9,camp,50);land(745,1460,34,150,1,light,40);land(330,1000,60,90,.9,ruin,40);land(330,1130,96,140,.9,peak('#8576ad','#5d4e88',1),45);land(545,1000,96,140,.9,peak('#a5b7d6','#7488b3',1),40);land(590,1130,96,140,.8,peak('#8576ad','#5d4e88',0),50);
 const kit={snow:()=>R()<.7?[snowp,30,.95]:[rock,26,1],sand:()=>R()<.6?[cact,24,1]:R()<.5?[rock,26,.9]:[palm,30,.9],marsh:()=>R()<.55?[shroom(cho(['#e8324f','#ff9a3c','#8a5bd6'])),30,.95]:[oak('#4b8f5a'),30,.9],wood:()=>[pine(R()<.5?'#1f7a63':'#2b9170'),24,1.05],farm:()=>[oak('#6fbf3c'),62,.85],grass:()=>[oak(R()<.5?'#5fae3c':'#4fa04a'),R()<.3?34:58,.95]};
 const cntr={};for(let i=0;i<9000;i++){const x=R()*ISLE.w,y=R()*ISLE.h;if(!inside(x,y,ISLE.coast)||inL(x,y,34))continue;const dc=dCoast(x,y);let z=zone(x,y);if(dc<70){if(dc<26||z!=='grass'&&z!=='farm'&&z!=='marsh'&&z!=='wood')continue;z='beach'}
  const[g,r,k]=z==='beach'?(R()<.5?[palm,30,.9]:[shell,14,1]):kit[z](),dens={farm:.05,grass:.06,beach:.18,marsh:.8,snow:.8,sand:.5,wood:1}[z];if(R()>dens||!free(x,y,r*.75))continue;
  if(dRoad(x,y)<34||dRoad(x,y-34)<34||(g!==shell&&dRoad(x,y-62*k)<30))continue;it.push({x,y,r:r*.75,g:at(x,y,k*(.88+R()*.24),g)})}
 let low='';for(let i=0;i<620;i++){const x=R()*ISLE.w,y=R()*ISLE.h;if(!inside(x,y,ISLE.coast)||dCoast(x,y)<70||dRoad(x,y)<30||inL(x,y,24)||!free(x,y,6))continue;const z=zone(x,y);low+=at(x,y,1,z==='snow'?`<ellipse rx="16" ry="5" fill="#fff"/>`:z==='sand'?L('M-14 0Q0-8 14 0','#d9a441',4):R()<.6?tuft(z==='wood'?'#2c7d55':z==='marsh'?'#4a7f58':'#6fa23a'):flower(cho(['#fff27a','#ff8fa3','#ffffff'])))}
 it.sort((a,b)=>a.y-b.y);
 const D=e=>`M${e.p}Q${e.c.map(v=>v.toFixed(1))} ${e.q}`,rd=(w,c,x='',f=e=>!e.wood)=>ed.filter(f).map(e=>`<path d="${D(e)}" stroke="${c}" stroke-width="${w}" ${x}/>`).join('');
 let waves='';for(let i=0;i<150;i++){const x=R()*ISLE.w,y=R()*ISLE.h;if(!inside(x,y,ISLE.coast)&&dCoast(x,y)>150)waves+=at(x,y,1,L('M-30 0q8-9 16 0t16 0 16 0','#5cc3e6',5))}
 const C=curve(ISLE.coast),[bx,by]=pins[ISLE.start];
 const br=(u,v,rx,ry,c)=>`<path d="${blob(u,v,rx,ry)}" fill="${c}"/>`;
 return `<svg id="map" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${ISLE.w} ${ISLE.h}" width="${ISLE.w}" height="${ISLE.h}"><defs><clipPath id="isle"><path d="${C}"/></clipPath></defs>
 <path fill="#2493c4" d="M0 0H${ISLE.w}V${ISLE.h}H0Z"/>${waves}<path d="${C}" fill="none" stroke="#2fb0d8" stroke-width="250" stroke-linejoin="round"/><path d="${C}" fill="none" stroke="#63cfe8" stroke-width="140" stroke-linejoin="round"/><path d="${C}" fill="none" stroke="#fff" stroke-width="34" stroke-linejoin="round"/>
 <g clip-path="url(#isle)"><path d="${C}" fill="#a9d154"/>${br(560,1330,130,110,'#b8dc62')+br(330,1310,70,60,'#b8dc62')+br(480,1130,175,85,'#54bd8b')+br(235,1395,75,100,'#54bd8b')+br(715,1305,85,118,'#8fbf7a')+br(700,1290,50,60,'#7aae78')+br(530,1540,150,70,'#cfe36b')+br(215,1130,90,125,'#f3cf7a')+br(230,1120,52,70,'#eabf60')+br(455,945,190,90,'#cfe0f2')+br(450,935,130,62,'#eef5fb')}
 <path d="${C}" fill="none" stroke="#ffe9ae" stroke-width="112" stroke-linejoin="round"/><path d="${C}" fill="none" stroke="#f6d88c" stroke-width="44" stroke-linejoin="round"/></g><path d="${C}" fill="none" ${o}/>
 ${`<ellipse cx="${lake[0]}" cy="${lake[1]}" rx="172" ry="134" fill="#ffe9ae"/><ellipse cx="${lake[0]}" cy="${lake[1]}" rx="150" ry="112" fill="#2fb0d8" ${o}/><ellipse cx="${lake[0]-14}" cy="${lake[1]-14}" rx="112" ry="76" fill="#63cfe8"/>`+at(lake[0]-70,lake[1]-46,1,L('M-30 0q8-9 16 0t16 0 16 0','#fff',5))+at(lake[0]+72,lake[1]+50,1,L('M-30 0q8-9 16 0t16 0 16 0','#fff',5))}
 ${low}<g fill="none" stroke-linecap="round">${rd(25,K)}${rd(16,'#fff3c4')}${rd(4,'#d9a441','stroke-dasharray="1 15"')}${rd(34,K,'stroke-linecap="butt"',e=>e.wood)}${rd(24,'#c98a4b','stroke-linecap="butt"',e=>e.wood)}${rd(24,'#7a4a2c','stroke-linecap="butt" stroke-dasharray="4 15"',e=>e.wood)}</g>
 ${at(bx-62,by+34,1.05,boat)}${it.map(q=>q.g).join('')}</svg>`}
