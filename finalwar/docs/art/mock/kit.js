// ชุดวาดหมึก + สีน้ำสำหรับภาพตัวอย่าง (ใช้ทำภาพเท่านั้น)
const INK='#2a1a1c';
const P=(d,f,w=2)=>`<path d="${d}" fill="${f}" stroke="${INK}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"/>`;
const L=(d,w=1.6,c=INK)=>`<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"/>`;
const S=(d,c='#2b1438',o=.25)=>`<path d="${d}" fill="${c}" opacity="${o}"/>`;
const C=(x,y,r,f,w=2)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${f}" stroke="${INK}" stroke-width="${w}"/>`;
const E=(x,y,a,b,f,w=2)=>`<ellipse cx="${x}" cy="${y}" rx="${a}" ry="${b}" fill="${f}" stroke="${INK}" stroke-width="${w}"/>`;
const D=(x,y,r=2.2,c=INK)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/>`;
const hatch=(x,y,n,len=8,g=4)=>Array.from({length:n},(_,i)=>L(`M${x+i*g} ${y} l${-len*.5} ${len}`,.9)).join('');
let seed=7;const R=()=>(seed=(seed*16807)%2147483647)/2147483647;const rr=(a,b)=>a+(b-a)*R();
const DEFS=`<defs>
<filter id="ink" x="-15%" y="-15%" width="130%" height="130%" color-interpolation-filters="sRGB">
 <feTurbulence type="fractalNoise" baseFrequency=".045" numOctaves="2" seed="4" result="n"/>
 <feDisplacementMap in="SourceGraphic" in2="n" scale="3.2" xChannelSelector="R" yChannelSelector="G" result="d"/>
 <feTurbulence type="fractalNoise" baseFrequency=".03" numOctaves="4" seed="9" result="m"/>
 <feColorMatrix in="m" type="matrix" values="0 0 0 0 1  0 0 0 0 .97  0 0 0 0 .88  1.9 0 0 0 -.72" result="w"/>
 <feComposite in="w" in2="d" operator="in" result="wi"/>
 <feBlend in="wi" in2="d" mode="soft-light"/>
</filter>
<filter id="wc" x="-10%" y="-10%" width="120%" height="120%" color-interpolation-filters="sRGB">
 <feTurbulence type="fractalNoise" baseFrequency=".022" numOctaves="4" seed="12" result="n"/>
 <feDisplacementMap in="SourceGraphic" in2="n" scale="16" xChannelSelector="R" yChannelSelector="G" result="d"/>
 <feMorphology in="d" operator="erode" radius="1.2" result="e"/><feGaussianBlur in="e" stdDeviation="2.6" result="eb"/>
 <feComposite in="d" in2="eb" operator="out" result="edge"/>
 <feColorMatrix in="edge" type="matrix" values=".55 0 0 0 0 0 .5 0 0 0 0 0 .6 0 0 0 0 0 .6 0" result="ed"/>
 <feTurbulence type="fractalNoise" baseFrequency=".012 .02" numOctaves="5" seed="3" result="g"/>
 <feColorMatrix in="g" type="matrix" values="0 0 0 0 1 0 0 0 0 .95 0 0 0 0 .85 1.7 0 0 0 -.8" result="gw"/>
 <feComposite in="gw" in2="d" operator="in" result="gi"/>
 <feMerge><feMergeNode in="d"/><feMergeNode in="gi"/><feMergeNode in="ed"/></feMerge>
</filter>
<filter id="blur" x="-60%" y="-60%" width="220%" height="220%"><feGaussianBlur stdDeviation="14"/></filter><filter id="b5"><feGaussianBlur stdDeviation="5"/></filter>
<filter id="paper" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency=".7" numOctaves="3" seed="2"/><feColorMatrix type="matrix" values="0 0 0 0 .3 0 0 0 0 .2 0 0 0 0 .12 .5 0 0 0 -.17"/></filter>
</defs>`;
const at=(x,y,s,g,flip)=>`<g transform="translate(${x} ${y}) scale(${flip?-s:s} ${s}) translate(-60 -145)">${g}</g>`;
const face=(x,y,o={})=>D(x,y,2.3)+D(x+12,y,2.3)+L(`M${x-4} ${y-6} q4 -3 7 ${o.angry?2:-1} M${x+10} ${y-6+(o.angry?1:-1)} q4 -${o.angry?4:1} 6 ${o.angry?-1:1}`,1.8)+`<ellipse cx="${x-4}" cy="${y+7}" rx="4" ry="2.4" fill="#d9524a" opacity=".4"/>`+(o.mouth||L(`M${x+3} ${y+10} q4 3 7 -1`,1.5));
const CH={
mage(){const c='#3f4fa3';return P('M96 30 C97 70 96 110 94 145','#7a4c2c',3.4)+
 C(96,24,9,'#ffd76a')+L('M86 32 q10 12 20 0',2.6)+
 P('M44 78 C36 102 28 126 24 142 Q42 150 60 145 Q80 150 94 141 C92 122 84 96 78 78Z',c)+S('M44 78 C36 102 28 126 24 142 Q36 148 46 145 C46 120 48 100 52 80Z')+
 P('M56 80 C54 104 54 124 52 146 L70 146 C70 122 68 100 68 80Z','#e9d6a4',1.4)+L('M57 102 L69 102',1.4)+P('M50 98 Q62 104 76 97 L77 104 Q62 111 49 105Z','#8d3b2f')+
 P('M42 50 C32 66 36 82 42 92 C52 88 52 76 50 62Z','#a5512c')+E(62,62,21,20,'#f3c9a0')+P('M41 58 C46 44 72 40 83 54 C74 56 68 52 64 48 C58 56 48 58 41 64Z','#a5512c',1.6)+face(63,64)+
 P('M22 50 C38 38 86 36 102 46 C90 56 40 60 22 50Z',c)+P('M40 46 C44 28 48 12 32 2 C56 -2 78 18 84 43 C70 47 54 48 40 46Z',c)+P('M40 46 C54 48 70 47 84 43 L82 36 C70 40 54 41 41 39Z','#d9a441',1.6)+S('M40 38 C44 26 46 12 34 4 C50 6 56 20 55 38Z')+
 P('M72 84 C84 86 94 90 99 98 L93 109 C82 108 74 104 69 100Z',c)+C(96,102,5,'#f3c9a0',1.8)},
assassin(){const g='#2f6b52';return P('M48 86 C30 100 14 122 8 140 C22 134 28 140 36 132 C42 140 52 134 60 136 L70 90Z',g)+S('M48 86 C30 100 14 122 8 140 C18 136 24 138 30 135 C36 116 44 100 56 90Z')+
 P('M50 112 L42 143 L55 144 L62 118Z','#4a3a44')+P('M66 112 L78 143 L92 143 L78 110Z','#4a3a44')+P('M40 139 L56 139 L58 146 L38 146Z','#6b3f27')+P('M77 139 L90 138 L98 146 L77 146Z','#6b3f27')+
 P('M47 82 C44 98 46 110 48 118 Q64 124 80 116 C82 102 78 90 74 82Z','#3f8a63')+P('M46 103 Q62 110 81 102 L81 109 Q62 117 47 110Z','#6b3f27',1.6)+C(64,110,3.4,'#e4b74e',1.5)+
 P('M46 58 L12 46 L42 72Z','#f0cfa8')+L('M40 63 L24 54',1.2)+E(63,60,20,19,'#f0cfa8')+face(64,60)+P('M45 68 C56 74 74 74 83 66 C84 78 74 86 62 86 C50 85 45 78 45 68Z','#a4372f')+
 P('M42 66 C34 40 50 28 68 32 C80 34 86 46 85 56 C78 46 66 44 58 48 C50 52 48 60 50 70Z',g)+L('M52 38 C46 44 44 52 45 60',1.2)+
 P('M74 88 C86 86 94 86 100 90 L98 100 C90 100 82 102 76 102Z','#3f8a63')+C(101,94,5,'#f0cfa8',1.8)+P('M104 90 L128 76 L112 98Z','#d8e2e6')+L('M100 86 L108 102',3.2)+
 P('M46 90 C36 96 32 102 32 110 L42 114 C44 108 48 104 52 102Z','#3f8a63')+C(37,113,5,'#f0cfa8',1.8)+P('M34 117 L20 134 L42 121Z','#d8e2e6')},
orc(){const k='#7da04a';return P('M26 26 L112 118','#7a4c2c',5)+P('M14 34 C4 14 22 -2 42 8 L36 26 L30 34Z','#c3cdd0')+P('M40 16 C58 8 64 24 56 38 L42 40 L34 32Z','#c3cdd0')+L('M10 28 q2 -14 14 -20',1.2)+
 P('M38 112 L30 145 L54 145 L60 116Z','#5d3b2c')+P('M64 116 L70 145 L94 145 L84 110Z','#5d3b2c')+
 P('M28 74 C22 92 28 110 34 120 Q60 130 88 118 C94 104 96 88 90 74 C74 64 44 64 28 74Z',k)+S('M28 74 C22 92 28 110 34 120 L46 123 C40 106 38 88 42 70Z')+L('M52 90 q8 6 16 0 M60 92 V108',1.3)+
 P('M22 78 C26 62 46 60 60 66 C76 60 94 64 97 80 L88 84 L82 78 L74 88 L66 78 L58 88 L48 78 L40 88 L34 80Z','#7b5138')+
 P('M32 114 Q60 124 90 112 L90 120 L76 132 L62 124 L48 133 L33 122Z','#a13a2d')+C(61,119,5,'#e4b74e',1.6)+
 P('M52 22 C46 4 62 -2 74 4 C68 8 68 16 68 24Z','#33232b')+P('M40 50 L22 42 L40 62Z',k)+P('M40 44 C42 22 82 18 88 42 C92 58 84 74 66 74 C48 74 39 62 40 44Z',k)+face(64,46,{angry:1,mouth:L('M60 62 Q72 56 82 61',1.8)})+P('M63 61 L61 51 L69 59Z','#fff4d8',1.4)+P('M76 59 L80 50 L82 60Z','#fff4d8',1.4)+L('M50 30 l6 10 M55 28 l5 9',2.2,'#a13a2d')+
 P('M88 78 C102 82 108 94 106 106 L94 110 C92 100 88 94 82 92Z',k)+C(100,108,8,k)+P('M92 94 L107 92 L108 100 L94 103Z','#5d3b2c',1.6)+P('M30 78 C18 78 12 64 22 52 L34 58 C32 66 36 70 42 76Z',k)+C(39,41,8,k)},
defender(){const m='#a9b8c2';return P('M42 112 L38 145 L58 145 L60 114Z','#7f8f9c')+P('M62 114 L66 145 L86 145 L80 110Z','#7f8f9c')+
 P('M40 80 C28 100 26 122 24 138 L40 132 L50 90Z','#b8433a')+P('M36 80 C34 96 36 110 40 120 Q60 128 84 118 C86 102 86 90 80 78Z',m)+S('M36 80 C34 96 36 110 40 120 L50 122 C46 108 46 94 50 80Z')+P('M38 104 Q60 112 84 102 L84 109 Q60 119 39 111Z','#6b3f27',1.6)+
 E(60,58,21,20,'#e2ad80')+P('M42 62 C46 88 76 92 83 64 C76 70 70 68 66 70 C58 70 50 68 42 62Z','#c98436')+face(62,56,{mouth:L('M64 73 q5 3 9 0',1.5)})+
 P('M38 58 C34 28 80 22 84 50 L74 48 L72 44 L56 45 L50 52 L50 66 L42 68Z',m)+P('M56 28 C44 10 28 14 20 28 C30 24 34 32 44 34Z','#b8433a')+L('M60 30 V44',1.6)+
 P('M64 78 Q90 68 112 78 C114 104 106 126 88 138 C70 126 62 104 64 78Z','#b8433a',2.6)+P('M70 83 Q90 75 106 83 C107 103 101 119 88 129 C75 119 69 103 70 83Z','#ecd9a5',1.6)+P('M88 86 L93 98 L105 99 L95 106 L99 118 L88 111 L77 118 L81 106 L71 99 L83 98Z','#d9a441',1.6)},
elder(){const k='#66803f';return P('M8 136 C10 122 110 122 112 136 L108 146 L12 146Z','#857c79')+
 P('M30 128 C10 128 6 138 12 145 L46 145 L56 130Z','#5d3b2c')+P('M80 128 C106 126 112 138 106 145 L72 145 L64 130Z','#5d3b2c')+
 P('M22 78 C12 100 20 122 28 132 Q60 142 94 130 C104 116 106 94 96 76 C76 62 42 64 22 78Z',k)+S('M96 76 C106 94 104 116 94 130 L78 134 C88 112 88 92 80 70Z')+
 P('M14 82 C18 62 42 58 60 64 C80 58 102 64 106 84 L94 88 L86 80 L76 92 L66 80 L56 92 L46 80 L36 92 L28 82Z','#8f7a68')+
 P('M38 50 L18 40 L38 62Z',k)+P('M82 50 L102 40 L82 62Z',k)+P('M36 46 C36 20 84 20 84 46 C86 66 76 76 60 76 C44 76 34 66 36 46Z',k)+
 D(50,48,2.6)+D(70,48,2.6)+L('M42 42 q8 -4 13 2 M65 44 q6 -6 13 -2',3.4,'#ded6c8')+P('M54 50 Q60 46 66 50 L67 59 Q60 63 53 59Z',k,1.5)+
 P('M36 56 C40 66 50 62 60 63 C70 62 80 66 84 56 C90 82 74 104 60 112 C46 104 30 82 36 56Z','#ddd5c7')+L('M50 72 q2 14 8 26 M60 70 v30 M70 72 q-2 14 -7 24',1.1)+P('M48 66 L45 54 L54 64Z','#fff4d8',1.4)+P('M72 66 L75 54 L66 64Z','#fff4d8',1.4)+L('M70 32 l8 12',2,'#3a4a24')+
 P('M-14 122 L126 108 L127 114 L-13 129Z','#7a4c2c')+P('M106 110 C104 88 122 78 142 88 C134 100 134 122 146 134 C126 142 108 134 108 114Z','#b9c4c8')+S('M132 88 C126 104 128 122 138 134 L146 134 C134 122 134 100 142 88Z')+
 C(34,123,8.5,k)+C(86,118,8.5,k)+P('M94 88 C106 98 104 110 94 118 L84 110 C90 104 88 98 82 94Z',k)+P('M24 88 C12 98 16 114 26 122 L36 116 C30 108 32 100 38 94Z',k)},
skel(o={}){const b='#e8e0c8';const body=L('M52 112 L46 142 M70 112 L76 142',6)+L('M52 112 L46 142 M70 112 L76 142',3,b)+P('M36 140 L52 139 L53 146 L34 146Z','#4d4653')+P('M70 139 L84 139 L92 146 L70 146Z','#4d4653');
 if(o.mage)return P('M26 40 C28 80 28 112 26 145','#4a3b36',3.4)+P('M18 40 C12 22 26 22 24 8 C36 18 40 30 34 40Z','#79d6a2')+P('M42 80 C32 104 28 128 22 144 L36 138 L46 146 L60 139 L74 146 L84 138 L98 143 C92 124 86 98 78 80Z','#5c3a6c')+S('M78 80 C86 98 92 124 98 143 L84 138 C80 116 74 98 68 82Z')+
  P('M34 74 C28 38 48 24 64 26 C82 28 92 50 86 78 C72 88 46 88 34 74Z','#5c3a6c')+E(58,60,18,18,b)+E(51,60,5,6,INK,0)+E(66,60,5,6,INK,0)+D(51,61,2.2,'#7dffb8')+D(66,61,2.2,'#7dffb8')+L('M58 67 l-2 4 h4z',1.2)+L('M50 75 v5 M55 76 v5 M60 76 v5 M65 75 v5',1.3)+P('M46 86 C34 90 28 94 24 100 L30 110 C38 108 46 104 52 100Z','#5c3a6c')+C(28,104,5,b,1.8)+L('M56 100 l5 6 l5 -6 M61 106 v20',1.4,'#d9a441');
 return body+(o.big?P('M94 22 C108 14 120 26 114 40 L82 110 L74 106Z','#7a5638')+L('M104 24 l10 -6 M112 34 l10 0 M98 34 l-8 -4',3):P('M20 100 L4 40 L12 30 L20 40 L30 98Z','#aab3a8')+L('M16 104 L36 96',4)+L('M12 42 l8 40',1))+
  P('M42 82 C40 98 42 108 46 114 Q60 120 76 113 C80 102 80 92 76 82Z',o.big?'#7b4036':'#6b7480')+(o.big?L('M48 92 q12 5 24 0 M48 100 q12 5 24 0',2.4,b):L('M60 84 V114 M46 98 Q60 104 78 97',1.2))+
  E(60,58,21,20,b)+E(52,59,5.4,6.4,INK,0)+E(67,59,5.4,6.4,INK,0)+D(52,60,2.1,'#ff7a4a')+D(67,60,2.1,'#ff7a4a')+L('M59 67 l-2 4 h4z',1.3)+P('M48 74 L72 74 L70 83 L50 83Z',b,1.6)+L('M54 74 v9 M60 74 v9 M66 74 v9',1.2)+
  (o.big?P('M40 48 L22 26 L48 38Z','#cbbd98')+P('M80 48 L98 26 L72 38Z','#cbbd98')+P('M39 52 C38 28 82 28 81 52 Q60 44 39 52Z','#7b4036'):P('M38 56 C34 28 86 28 82 56 L74 50 L46 50Z','#6b7480')+P('M56 34 L60 18 L65 34Z','#6b7480')+L('M46 40 l5 7',1.2))+
  (o.big?C(84,96,6,b,1.8)+C(38,98,6,b,1.8):P('M76 82 C92 78 102 82 106 88 C106 106 98 120 88 126 C78 118 74 104 76 82Z','#7a5638',2.2)+C(91,100,5,'#8f979c',1.6)+L('M84 88 l4 6',1.2)+C(26,99,5,b,1.8))}
};
const inked=g=>`<g filter="url(#ink)">${g}</g>`;
// กรอบหมึกมือวาด
function box(x,y,w,h,fill,o={}){const j=()=>rr(-1.6,1.6),r=o.r||7,k=4;let p=[];const side=(x1,y1,x2,y2)=>{for(let i=0;i<=k;i++){const t=i/k;p.push([x1+(x2-x1)*t+j(),y1+(y2-y1)*t+j()])}};
 side(x+r,y,x+w-r,y);side(x+w,y+r,x+w,y+h-r);side(x+w-r,y+h,x+r,y+h);side(x,y+h-r,x,y+r);
 const d='M'+p.map(a=>a.map(n=>n.toFixed(1)).join(' ')).join('L')+'Z';return `<path d="${d}" fill="${fill}" stroke="${o.c||INK}" stroke-width="${o.w||1.8}" stroke-linejoin="round" opacity="${o.o||1}"/>`+(o.dbl?`<path d="${d}" transform="translate(1.6 1.4)" fill="none" stroke="${INK}" stroke-width=".8" opacity=".6"/>`:'')}
const T=(x,y,t,z,o={})=>`<text x="${x}" y="${y}" font-size="${z}" font-family="${o.f||'tr'}" font-weight="${o.b||400}" fill="${o.c||INK}" text-anchor="${o.a||'start'}" ${o.s?`stroke="${o.s}" stroke-width="${o.sw||4}" paint-order="stroke" stroke-linejoin="round"`:''}>${t}</text>`;
function d20(x,y,r,num,o={}){const v=(a,q=r)=>[x+q*Math.cos(a*Math.PI/180),y+q*Math.sin(a*Math.PI/180)];const H=[-90,-30,30,90,150,210].map(a=>v(a)),I=[-90,30,150].map(a=>v(a,r*.6));const c=o.c||'#b03a30';const f=(a,op)=>`<polygon points="${a.map(p=>p.join()).join(' ')}" fill="${c}" stroke="#2a1a1c" stroke-width="${r/22+.8}" stroke-linejoin="round"/><polygon points="${a.map(p=>p.join()).join(' ')}" fill="${op<0?'#000':'#fff'}" opacity="${Math.abs(op)}"/>`;
 return f([H[0],H[1],I[0]],.18)+f([H[0],H[5],I[0]],.3)+f([H[1],I[0],I[1]],-.08)+f([H[5],I[0],I[2]],.12)+f([H[1],H[2],I[1]],-.25)+f([H[5],H[4],I[2]],-.05)+f([H[2],H[3],I[1]],-.38)+f([H[4],H[3],I[2]],-.25)+f([H[3],I[1],I[2]],-.3)+f([I[0],I[1],I[2]],.06)+T(x,y+r*.24,num,r*.62,{b:600,a:'middle',c:'#fff3d2',s:'#4a1512',sw:r*.09})}
const heart=(x,y,s,f)=>`<path transform="translate(${x} ${y}) scale(${s})" d="M0 8C-12 0-8-9-3-8C-1-8 0-6 0-5C0-6 1-8 3-8C8-9 12 0 0 8Z" fill="${f}" stroke="${INK}" stroke-width="${1.4/s}"/>`;
const page=(g)=>{document.body.innerHTML=`<svg xmlns="http://www.w3.org/2000/svg" width="390" height="844" viewBox="0 0 390 844">${DEFS}${g}</svg>`};
