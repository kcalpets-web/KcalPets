// ภาพทั้งหมดวาดด้วย SVG · ตัวละครอยู่ในกรอบ 200x260 จุดต่อเดียวกันทุกแบบ: คอ (100,106) เอว (100,180) เท้า y=246 มือ (38,162)/(162,162)
const K='#2a1f3d',o=`stroke="${K}" stroke-width="5" stroke-linejoin="round" stroke-linecap="round"`;
const P=(d,f,x='')=>`<path d="${d}" fill="${f}" ${o} ${x}/>`,E=(x,y,a,b,f,q=o)=>`<ellipse cx="${x}" cy="${y}" rx="${a}" ry="${b}" fill="${f}" ${q}/>`,L=(d,c,w)=>`<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
const mir=s=>s+`<g transform="translate(200 0) scale(-1 1)">${s}</g>`;
const eyes=(y=68,c=K)=>mir(`<ellipse cx="82" cy="${y}" rx="6" ry="8" fill="${c}"/><circle cx="84" cy="${y-3}" r="2.4" fill="#fff"/>`);
const SKIN=['#f6b98d','#8f97b5','#6cc04a'];
const HEAD=[
 ()=>E(100,64,46,42,SKIN[0])+P('M54 60C50 22 76 10 92 18L88 4 108 16 122 4 124 20C146 26 150 44 146 60 134 52 128 44 122 38 104 50 76 48 66 46Z','#3c2a55')+eyes()+L('M90 86Q100 94 110 86',K,4)+mir(`<circle cx="70" cy="82" r="6" fill="#ee8468"/>`),
 ()=>mir(P('M58 44L54 2 88 22Z',SKIN[1])+`<path d="M63 32L61 14 76 24Z" fill="#f29aa8"/>`)+E(100,64,46,42,SKIN[1])+`<path d="M92 23L96 40 100 23 104 40 108 23Z" fill="#59607f"/><ellipse cx="100" cy="84" rx="20" ry="14" fill="#fff"/>`+eyes(64)+P('M95 76H105L100 82Z','#f29aa8','stroke-width="3"')+L('M100 84Q94 94 88 88M100 84Q106 94 112 88',K,3.5)+mir(L('M70 80L46 76M70 86L48 90',K,3)),
 ()=>E(100,68,48,38,SKIN[2])+mir(E(66,40,17,17,SKIN[2])+`<circle cx="66" cy="40" r="10" fill="#fff"/><circle cx="68" cy="41" r="6" fill="${K}"/>`)+L('M72 80Q100 100 128 80',K,4.5)+mir(`<circle cx="68" cy="84" r="6" fill="#f0a24a"/><circle cx="95" cy="68" r="2.2" fill="${K}"/>`)];
const arm=c=>mir(L('M70 122Q44 132 40 158',K,25)+L('M70 122Q44 132 40 158',c,15));
const BODYA=[
 ()=>arm('#f2763a')+P('M100 100C140 100 152 140 148 166 144 190 56 190 52 166 48 140 60 100 100 100Z','#f2763a')+E(100,152,30,28,'#ffe0a8')+L('M100 150v4',K,5),
 ()=>arm('#d8354a')+P('M56 108Q100 96 144 108L150 134 130 186H70L50 134Z','#d8354a')+P('M84 104L100 130 116 104Z','#fff')+P('M68 164H132L130 180H70Z',K)+P('M92 162h16v20H92Z','#ffc93c','stroke-width="4"'),
 ()=>arm('#6a4bc4')+P('M76 104H124L152 206Q100 220 48 206Z','#6a4bc4')+P('M92 106H108L112 212H88Z','#ffc93c')+L('M100 126v.1M100 150v.1M100 174v.1',K,7)];
const LEGA=[
 ()=>mir(P('M72 172H100V226H72Z','#3277b8')+P('M70 214H98V246H54Q54 230 70 228Z','#7a4a2c')),
 ()=>mir(P('M66 170H100V200Q80 212 66 196Z','#f4e6c8')+L('M82 204V238M82 240L62 246M82 240L82 248M82 240L98 246',K,14)+L('M82 204V238M82 240L62 246M82 240L82 247M82 240L98 246','#ffab2e',6)),
 ()=>mir(P('M66 170H100V232L104 246H56Q50 230 64 222Z','#c98a4b')+L('M68 238v6M80 238v6','#5b3516',4)+L('M74 190l6 8M86 200l6 8','#8c5a2b',4))];
const WEAR={
 hat1:()=>P('M66 34Q70 0 100 0T134 34Z','#f3cf62')+P('M66 24Q100 34 134 24L135 35Q100 46 65 35Z','#d8354a')+P('M34 40Q100 10 166 40 100 60 34 40Z','#f3cf62')+L('M58 40Q100 24 142 40','#c79a2c',3),
 hat2:()=>P('M50 58Q44 4 100 2 156 4 150 58L136 58 130 42H70L64 58Z','#a9b8c9')+P('M94 2H106V44H94Z','#1f6fd6')+mir(`<circle cx="64" cy="36" r="4" fill="${K}"/>`),
 hat3:()=>mir(P('M58 36C30 32 24 4 38-8 40 12 54 16 70 18Z','#fff3d0'))+P('M52 46L50 14 72 28 84 4 100 24 116 4 128 28 150 14 148 46Q100 32 52 46Z','#ffc21f')+E(100,30,7,8,'#e8324f'),
 top1:()=>P('M62 106L84 102 88 184H60L52 140Z','#a5673a')+P('M138 106L116 102 112 184H140L148 140Z','#a5673a')+L('M88 126H112M88 148H112','#fff',4),
 top2:()=>mir(E(56,120,20,17,'#c3cfdb'))+P('M64 104Q100 116 136 104L146 140 136 186H64L54 140Z','#a9b8c9')+L('M100 112V184M62 146Q100 158 138 146',K,4)+P('M90 122H110V134L100 142 90 134Z','#1f6fd6','stroke-width="4"'),
 top3:()=>mir(P('M74 106L34 96 30 118 40 136 62 130Z','#ffc21f'))+P('M64 104Q100 116 136 104L148 142 138 190H62L52 142Z','#1d8f78')+L('M72 128q9 10 18 0q9 10 18 0q9 10 18 0M66 148q11 10 22 0q12 10 24 0q12 10 22 0M72 168q9 10 18 0q9 10 18 0q9 10 18 0','#7fe0b8',4)+E(100,122,9,9,'#e8324f'),
 leg1:()=>mir(P('M64 222H102V248H48Q48 230 64 230Z','#f7f3e8')+L('M72 230H96','#d8354a',5)),
 leg2:()=>mir(P('M64 190H102V248H48Q48 232 64 228Z','#a9b8c9')+E(83,198,13,11,'#1f6fd6')+L('M66 222H100',K,4)),
 leg3:()=>mir(P('M66 218C40 224 26 210 22 192 38 200 44 196 66 202Z','#fff')+P('M64 200H102V248H48Q48 230 64 228Z','#ffc21f')+L('M66 212H100','#e8324f',5))};
// ของในมือ จุดจับ = (0,0)
const TINT={c:['#d9b98a','#a5673a'],r:['#cfe2f5','#1f6fd6'],l:['#ffd84a','#e8324f']};
const HOLD={
 sword:([a,b],l)=>P('M-9-14L-10-82 0-98 10-82 9-14Z',a)+L('M0-24V-76',b,4)+P('M-22-16H22V-6H-22Z',b)+P('M-5-6H5V16H-5Z',K)+(l?P('M-10-60Q-26-74-14-92-14-80-8-80ZM10-44Q28-56 18-76 16-64 10-62Z','#ff7a2e','stroke-width="3"'):''),
 bow:([a,b])=>L('M-4-62L-4 62','#fff',3)+L('M-4-64C38-40 38 40-4 64',K,16)+L('M-4-64C38-40 38 40-4 64',b,7)+L('M-34 0H34',K,6)+P('M-34-9L-52 0-34 9Z',a,'stroke-width="4"'),
 staff:([a,b])=>L('M0 78V-54',K,15)+L('M0 78V-54','#8a5a34',6)+P('M-20-58Q-22-86 0-84 22-86 20-58L0-46Z',b)+E(0,-72,12,12,a),
 shield:([a,b])=>P('M-32-34Q0-46 32-34 36 20 0 44-36 20-32-34Z',b)+P('M-19-22Q0-30 19-22 22 12 0 28-22 12-19-22Z',a),
 ward:([a,b])=>`<circle r="42" fill="${b}" opacity=".35"/>`+`<g fill="none" stroke="${K}" stroke-width="10"><circle r="38"/></g><circle r="38" fill="none" stroke="${a}" stroke-width="4"/>`+P('M0-26L7-8 26-6 12 7 16 26 0 16-16 26-12 7-26-6-7-8Z',a,'stroke-width="4"')};
const hold=id=>{const it=ITEMS[id];return it&&it.art?HOLD[it.art](TINT[it.rar],it.rar==='l'):''};
function hero(S,a=S.showA,d=S.showD){const k=S.look,w=S.wear||{},g=i=>i?WEAR[i]():'',hands=`fill="${SKIN[k.h]}" ${o}`;
 return `<svg viewBox="-34 -24 268 280" class="chr" aria-hidden="true">${LEGA[k.l]()}${g(w.leg)}${BODYA[k.b]()}${g(w.top)}${HEAD[k.h]()}${g(w.hat)}<g class="wpn" transform="translate(38 160)"><g transform="rotate(-14)">${hold(a)}</g><circle r="12" ${hands}/></g><g class="shd" transform="translate(164 160)"><circle r="12" ${hands}/>${hold(d)}</g></svg>`}
function icon(id){const it=ITEMS[id];if(!it)return'';if(id.startsWith('fist'))return `<svg viewBox="0 0 100 100" class="ic">${P('M22 44Q22 26 36 28 40 18 50 24 60 18 66 28 80 28 78 48V66Q74 86 50 86 24 86 22 64Z','#f6b98d')+L('M36 30V48M50 28V48M65 30V48M24 58Q44 50 54 62',K,4)}</svg>`;
 if(it.art){const v={sword:'-54 -104 108 126',bow:'-70 -72 140 144',staff:'-86 -92 172 176',shield:'-52 -52 104 104',ward:'-52 -52 104 104'}[it.art];return `<svg viewBox="${v}" class="ic"><g transform="${it.art==='sword'?'translate(-14 -6) rotate(18)':''}">${hold(id)}</g></svg>`}
 return `<svg viewBox="${{hat:'20 -16 160 84',top:'22 88 156 110',leg:id==='leg1'?'38 200 124 56':'14 182 172 74'}[it.kind]}" class="ic">${WEAR[id]()}</svg>`}
const tusk=P('M78 92L74 74 88 88Z','#fff','stroke-width="4"');
const FOE={
 mush:()=>P('M66 128Q58 236 74 244H126Q142 236 134 128Z','#fbe9cf')+mir(E(76,244,18,10,'#e6b98a'))+P('M14 134C10 60 60 26 100 26S190 60 186 134Q100 158 14 134Z','#e8324f')+mir(P('M44 62L26 38 62 46ZM20 104L-8 92 24 82Z','#ffc21f'))+P('M88 28L100-4 112 28Z','#ffc21f')+E(68,88,17,13,'#fff')+E(128,72,13,11,'#fff')+E(142,112,14,10,'#fff')+mir(E(82,176,8,11,K,'')+L('M68 158L90 166',K,5))+P('M80 204Q100 192 120 204 100 222 80 204Z',K),
 wolf:()=>P('M150 210Q210 200 196 150 178 170 146 176Z','#6d7690')+P('M50 150Q100 120 152 150L166 246H128L122 212H80L74 246H36Z','#828ca8')+P('M96 142L112 162 100 180 118 200','none','stroke-width="4"')+mir(P('M50 66L36 6 88 38Z','#6d7690'))+P('M100 34C146 34 162 70 154 104L124 128 100 148 76 128 46 104C38 70 54 34 100 34Z','#9aa4bf')+P('M70 104L100 90 130 104 118 132 100 146 82 132Z','#e4e9f2')+E(100,106,11,8,K,'')+mir(P('M62 78L90 88 68 94Z','#ffd84a','stroke-width="4"')+P('M84 126L90 142 96 130Z','#fff','stroke-width="3"'))+P('M122 40L136 54 128 66 146 78','none','stroke-width="4"')+`<path d="M52 152Q74 138 92 142L80 160Z" fill="#7cb342"/>`,
 lamp:()=>`<circle cx="100" cy="126" r="98" fill="#ffd84a" opacity=".25"/>`+L('M100 34V8Q100-6 118-4',K,7)+P('M66 200Q60 250 84 226 92 264 104 226 120 262 124 224 146 244 134 200Z','#ff9a3c')+P('M60 60Q24 126 60 194H140Q176 126 140 60Z','#ff6a4d')+L('M82 62Q58 126 82 192M118 62Q142 126 118 192M100 62V72M100 180V192','#a82a3e',5)+P('M58 44H142V64H58ZM58 190H142V206H58Z',K)+mir(P('M60 106Q84 100 88 122 70 132 60 106Z','#fff6c9','stroke-width="4"')+`<circle cx="78" cy="118" r="5" fill="${K}"/>`)+P('M66 144Q100 160 134 144 128 180 100 180 72 180 66 144Z',K)+P('M88 156V174Q88 206 104 204 116 202 112 174V156Z','#f29aa8','stroke-width="4"'),
 yak:()=>mir(P('M62 196H98V246H46Q46 230 60 226Z','#ffc21f')+L('M64 176Q18 156 14 196',K,34)+L('M64 176Q18 156 14 196','#1fa37a',23)+P('M-2 186H30V200H-2Z','#ffc21f'))+P('M54 128Q100 112 146 128L158 162 144 214H56L42 162Z','#c81f45')+P('M64 128L100 172 136 128 146 140 100 192 54 140Z','#ffc21f')+E(100,160,10,11,'#38c6d9')+P('M58 200H142V216H58Z','#ffc21f')+mir(P('M44 92Q24 82 34 58L54 66Z','#1fa37a'))+P('M46 78Q46 34 100 34T154 78Q156 130 100 132 44 130 46 78Z','#1fa37a')+mir(P('M58 62Q76 52 92 68L88 76Q74 68 60 74Z',K,'stroke-width="2"')+E(76,82,12,11,'#fff')+`<circle cx="79" cy="83" r="5.5" fill="#c81f45"/>`)+P('M88 92Q100 82 112 92 108 100 100 98 92 100 88 92Z','#157a5b','stroke-width="4"')+P('M66 104Q100 98 134 104 126 124 100 124 74 124 66 104Z','#8a1430')+mir(P('M74 108L70 84 86 106Z','#fff','stroke-width="4"'))+P('M42 54Q100 22 158 54L150 36 126 26 118 4 108 0 100-46 92 0 82 4 74 26 50 36Z','#ffc21f')+E(100,18,8,9,'#e8324f')+mir(E(70,40,5,5,'#38c6d9','stroke="#2a1f3d" stroke-width="3"'))+`<g transform="translate(6 214)">${L('M0 34V-150',K,20)+L('M0 34V-150','#8a4b2a',10)+P('M-16-150Q-22-196 0-204 22-196 16-150Z','#ffc21f')}</g>`+E(8,204,17,15,'#1fa37a')};
const foe=id=>`<svg viewBox="${id==='yak'?'-34 -52 268 308':'-24 -20 248 280'}" class="chr" aria-hidden="true">${FOE[id]()}</svg>`;
// ---- แผนที่ ----
function mapSVG(){let s=19;const R=()=>(s=(s*16807)%2147483647)/2147483647;
 const tree=(x,y,k,c)=>`<g transform="translate(${x} ${y}) scale(${k})"><ellipse cx="6" cy="4" rx="30" ry="8" fill="#1d3b3a" opacity=".25"/>${P('M-6 2V-20H6V2Z','#7a4a2c')}${c?P('M0-92L30-44H18L38-14H-38L-18-44H-30Z',c):P('M0-80C28-82 40-52 30-34 38-10-38-10-30-34-40-52-28-82 0-80Z','#5fae3c')}</g>`;
 const rock=(x,y,k)=>`<g transform="translate(${x} ${y}) scale(${k})">${P('M-60 0L-24-78 0-50 20-96 64 0Z','#8576ad')}<path d="M20-96L64 0H22L8-52Z" fill="#5d4e88"/>${P('M20-96L34-66 22-72 12-62 6-66Z','#fff','stroke-width="4"')}</g>`;
 const house=(x,y,c)=>`<g transform="translate(${x} ${y})">${P('M-26 0V-32H26V0Z','#fff1d6')+P('M-36-30L0-64 36-30Z',c)+P('M-8 0V-20H8V0Z',K)}</g>`;
 const tuft=(x,y)=>L(`M${x-8} ${y-9}L${x-3} ${y}L${x} ${y-13}L${x+4} ${y}L${x+10} ${y-8}`,'#6fa23a',4),flower=(x,y,c)=>`<circle cx="${x}" cy="${y}" r="7" fill="${c}"/><circle cx="${x}" cy="${y}" r="3" fill="#fff"/>`;
 const seg=ROADS.map(([a,b])=>[PINS[a],PINS[b]]);const far=(x,y,d)=>seg.every(([a,b])=>{const vx=b[0]-a[0],vy=b[1]-a[1],t=Math.max(0,Math.min(1,((x-a[0])*vx+(y-a[1])*vy)/(vx*vx+vy*vy)));return Math.hypot(x-a[0]-t*vx,y-a[1]-t*vy)>d});
 const it=[],put=(n,y0,y1,d,gap,f)=>{for(let i=0,c=0;i<900&&c<n;i++){const x=30+R()*940,y=y0+R()*(y1-y0);if(far(x,y,d)&&it.every(q=>Math.hypot(q[0]-x,q[1]-y)>gap)){it.push([x,y,f(x,y)]);c++}}};
 for(const [x,y,c]of[[110,1610,'#e8324f'],[905,1600,'#1f6fd6'],[505,1370,'#ff9a3c'],[590,1400,'#e8324f']])it.push([x,y,house(x,y,c)]);
 put(10,110,470,88,95,(x,y)=>rock(x,y,.8+R()*.6));put(46,560,985,58,50,(x,y)=>tree(x,y,.75+R()*.4,R()<.5?'#1f7a63':'#2b9170'));put(20,1130,1690,68,66,(x,y)=>tree(x,y,.7+R()*.35));put(26,1140,1700,44,44,(x,y)=>R()<.5?tuft(x,y):flower(x,y,pick(['#fff27a','#ff8fa3'])));
 it.sort((a,b)=>a[1]-b[1]);
 const road=(c,w,da='')=>seg.map(([a,b])=>`<path d="M${a[0]} ${a[1]}L${b[0]} ${b[1]}" stroke="${c}" stroke-width="${w}" stroke-linecap="round" ${da}/>`).join('');
 const pin=(p,i)=>{const[x,y,t]=p,c={s:'#1f6fd6',m:'#e8324f',h:'#ffc21f',d:'#2fb5a0',b:K}[t],big=t==='m'?20:28;
  const g={s:P('M-8 12V-14L14-6-8 2','#fff','stroke-width="4"'),m:'',h:P('M-13 13V-2H13V13Z','#fff','stroke-width="4"')+P('M-17-2L-11-14H11L17-2Z','#e8324f','stroke-width="4"'),d:L('M-9 11L5-5',K,9)+L('M-9 11L5-5','#fff',4)+P('M0-6L8-15 15-8 8 1Z','#fff','stroke-width="4"'),b:P('M-14 8L-17-10-7-2 0-15 7-2 17-10 14 8Z','#ffc21f','stroke-width="4"')}[t];
  return `<g class="pin" data-pin="${i}" transform="translate(${x} ${y})"><circle r="52" fill="transparent"/><ellipse cx="5" cy="8" rx="${big+4}" ry="${big}" fill="${K}" opacity=".3"/><circle class="ring" r="${big+13}"/><circle r="${big+4}" fill="#fff" ${o}/><circle r="${big-3}" fill="${c}"/>${g||'<circle cx="-5" cy="-6" r="5" fill="#fff" opacity=".7"/>'}</g>`};
 return `<svg id="map" viewBox="0 0 1000 1720" width="1000" height="1720"><path fill="#a9d154" d="M0 0H1000V1720H0Z"/><path d="M0 1240Q250 1300 420 1420T1000 1330V1720H0Z" fill="#bfe066"/>
 <path d="M0 0H1000V1010Q700 960 480 1000T0 990Z" fill="#3fae7f"/><path d="M0 700Q200 760 330 700T700 730 1000 690V880Q760 820 560 870T0 860Z" fill="#54bd8b"/>
 <path d="M0 0H1000V500Q840 540 700 490T360 500 0 470Z" fill="#c9a5dd"/><path d="M0 0H1000V270Q760 330 560 250T0 300Z" fill="#a98bd0"/><path d="M0 0H1000V90Q740 170 500 80T0 120Z" fill="#8a6cc0"/>
 <path d="M-20 1010Q240 950 480 1005T1020 985V1090Q760 1120 500 1075T-20 1105Z" fill="#fff3c4"/><path d="M-20 1022Q240 962 480 1017T1020 997V1078Q760 1108 500 1063T-20 1093Z" fill="#2fb0d8"/>${L('M80 1040q20-12 40 0t40 0M250 1010q20-12 40 0t40 0M660 1040q20-12 40 0t40 0M860 1062q20-12 40 0t40 0M330 1056q16-10 32 0t32 0','#bdeefa',5)}
 ${P('M446 984L548 984 556 1100 442 1100Z','#b9743c')}${L('M448 1006H550M447 1030H551M446 1054H553M444 1078H554','#7a4a2c',5)}
 <g fill="none">${road(K,24)}${road('#fff3c4',15)}${road('#d9a441',4,'stroke-dasharray="1 15"')}</g>
 ${it.filter(q=>q[1]>PINS[31][1]-200).map(q=>q[2]).join('')}
 <g transform="translate(500 92)">${mir('').slice(0,0)}${P('M-120 20V-50H-100V-64H-84V-50H-68V-64H-52V20ZM120 20V-50H100V-64H84V-50H68V-64H52V20Z','#d9527a')+P('M-52 20V-34H52V20Z','#e8729a')+P('M-66-32L0-84 66-32Z','#ffc21f')+P('M-22 20V-10Q0-32 22-10V20Z',K)}</g>
 ${PINS.map(pin).join('')}</svg>`}

// ฉากหลังตอนต่อสู้ ยึดเส้นขอบฟ้าที่ 66% ของความสูง
function scene(z){const pine=(x,k,c)=>`<g transform="translate(${x} 330) scale(${k})">${P('M-8 4V-30H8V4Z','#5a3a28')+P('M0-170L52-96H30L68-26H-68L-30-96H-52Z',c)}</g>`,mt=(x,k,c)=>`<g transform="translate(${x} 332) scale(${k})">${P('M-120 0L-40-150 10-90 50-190 130 0Z',c)+P('M50-190L78-124 54-138 34-116 24-142Z','#fff')}</g>`,cl=(x,y)=>`<path d="M${x} ${y}q4-30 34-26 14-30 46-14 34-4 34 28 22 6 12 24H${x}q-22-2 0-12Z" fill="#fff" opacity=".85"/>`,bush=(x,k)=>`<g transform="translate(${x} 334) scale(${k})">${P('M-60 4Q-66-44-24-44 0-80 28-46 66-48 60 4Z','#5fae3c')}</g>`;
 const a=[()=>cl(70,150)+cl(390,100)+cl(-200,90)+cl(700,150)+`<path d="M-500 334V270Q-200 200 60 262T600 240T1100 260V334Z" fill="#7fc04a"/>`+bush(40,1)+bush(330,.8)+bush(570,1.1)+bush(-190,1)+bush(790,1),()=>`<path d="M-500 334V200L-400 130-300 210-200 120-90 200 0 120 90 200 180 110 290 200 380 120 480 210 590 110 700 200 800 120 1100 210V334Z" fill="#3a9d78"/>`+[-330,-180,-60,30,150,300,450,560,690,820].map((x,i)=>pine(x,[1,1.3,.9,1.2,.8,.9,.8,1.25,1,1.3][i],i%2?'#1f7a63':'#2b9170')).join(''),()=>cl(230,90)+mt(-220,1.2,'#8576ad')+mt(60,1.1,'#8576ad')+mt(300,.8,'#9a86c4')+mt(530,1.2,'#7463a0')+mt(830,1.1,'#8576ad')];
 return `<svg class="scene" viewBox="0 0 600 500" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><path d="M-900 330H1500V900H-900Z" fill="${['#a9d154','#2b8a67','#7a5cb0'][z]}"/>${a[z]()}<path d="M-900 334H1500" stroke="${K}" stroke-width="5"/><path d="M-900 420Q100 370 300 400T1500 400V900H-900Z" fill="#fff" opacity=".13"/></svg>`}
