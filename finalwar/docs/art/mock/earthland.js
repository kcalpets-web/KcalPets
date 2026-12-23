// ภาพตัวอย่างบทที่ 1 ใหม่ (โลกเอิร์ทแลน): ทีม 4 คน + แผนที่ · ใช้ร่วมกับ tools/art/kit.js + scenes.js + cast.js + map.js
const TEAM=[['news','นิวส์','ยิงธนู','#a8742c'],['icari','อิคาริ','เวทป่า รักษา','#4c8a52'],['raft','ราฟท์','ลอบโจมตี ระเบิด','#4d4460'],['reno','เรโน่','แนวหน้า คุ้มกัน','#8d2f2a']];
const paperBg=`<defs><filter id="gl" x="-150%" y="-150%" width="400%" height="400%"><feGaussianBlur stdDeviation="5"/></filter></defs><rect width="390" height="844" fill="#efe0be"/><rect width="390" height="844" filter="url(#paper)" opacity=".55"/>`;
const head=(t,l,r)=>inked(box(11,13,42,36,'#faf1d8',{dbl:1})+l+(r?box(337,11,42,38,'#faf1d8',{dbl:1})+r:''))+T(195,43,t,23,{f:'ch',b:700,a:'middle'});
const BACK=L('M37 21L26 31L37 41',2.8),BOOK=P('M345 23C350 20 355 21 358 24C361 21 366 20 371 23V39C366 36 361 37 358 40C355 37 350 36 345 39Z','#b8433a',1.5)+L('M358 24V40',1.2);
function teamMock(){GH=440;seed=33;
 const scene=sky(['#34305f',0],['#8a4a72',.38],['#e88a4e',.66],['#fbd07a',1])+glow(286,250,130,'#ffd27a',.9,.9)+
 // เงาไนท์แมร์ในเมฆ
 `<g filter="url(#gl)" opacity=".8"><path d="M200 128C160 60 90 36 -10 50C40 76 50 96 60 130C90 116 110 124 128 150C150 140 176 146 186 164H214C224 146 250 140 272 150C290 124 310 116 340 130C350 96 360 76 410 50C310 36 240 60 200 128Z" fill="#1c1636"/><path d="M168 150C160 110 176 96 172 66C186 84 188 60 200 40C212 60 214 84 228 66C224 96 240 110 232 150Z" fill="#1c1636"/></g>`+
 `<ellipse cx="188" cy="112" rx="20" ry="9" fill="#ff7a3a" opacity=".6" filter="url(#gl)"/><ellipse cx="212" cy="112" rx="20" ry="9" fill="#ff7a3a" opacity=".6" filter="url(#gl)"/>`+`<path d="M180 108L195 115L183 116Z M220 108L205 115L217 116Z" fill="#ffc04a"/>`+
 wc(F('M-20 262L40 214L96 250L150 206L210 254L280 220L340 250L410 212V460H-20Z','#7d4a70',.75))+
 castle(286,250,1.15,{c:'#6a4a5c',nofire:1,f:'#d9a441'})+inked(P('M206 252C230 240 260 252 286 246S350 238 372 254L380 330L198 330Z','#5b5a52',2)+S('M206 252L198 330H260C240 300 236 270 240 250Z')+falls(250,252,15,72)+falls(318,250,20,76)+L('M222 270l10 8M292 276l12 6M352 272l8 10M284 306l10-4',1.2))+
 `<g filter="url(#ink)">${[[388,330,1.3,'#2c4a44'],[352,326,.8,'#3a5c4c'],[180,322,.95,'#3a5c4c'],[214,328,.7,'#446a52']].map(q=>pine(...q)).join('')}</g>`+
 wc(F('M-20 322C60 296 150 306 230 316S350 306 410 318V460H-20Z','#4f7a4e'))+bigtree(66,340,1.32)+wc(F('M-20 358C90 336 260 340 410 352V460H-20Z','#3c6447'))+grass(0,390,346,436,80,'#1b3428','#a8c46a')+
 inked([[24,372],[120,350],[372,366],[206,346]].map(q=>P(`M${q[0]-3} ${q[1]}v-8h6v8Z`,'#f3e6c8',1.2)+P(`M${q[0]-10} ${q[1]-7}q10-15 20 0Z`,'#c9493a',1.4)).join(''))+
 [[110,214],[150,262],[36,300],[238,300],[330,180],[180,196],[90,330],[300,336]].map(q=>`<circle cx="${q[0]}" cy="${q[1]}" r="7" fill="#fff0a0" opacity=".5" filter="url(#gl)"/>`+D(q[0],q[1],1.8,'#fff6c8')).join('')+
 who([['icari',142,372,.9],['news',50,410,.94],['raft',222,412,.92],['reno',306,402,.98]]);
 const torn='M10 62C60 56 110 66 170 59S300 64 380 58C384 160 376 280 382 484C300 492 240 480 170 488S60 482 9 487C14 380 6 200 10 62Z';
 const cards=TEAM.map((t,i)=>{const x=11+(i%2)*187,y=558+(i>>1)*111;return inked(box(x,y,180,102,'#faf1d8',{dbl:1}))+`<clipPath id="k${i}"><rect x="${x+7}" y="${y+7}" width="62" height="88"/></clipPath><g clip-path="url(#k${i})">${inked(`<rect x="${x+7}" y="${y+8}" width="62" height="86" fill="${t[3]}" opacity=".35"/>`)}${inked(at(x+36,y+121,.88,CH[t[0]]()))}</g>`+T(x+78,y+42,t[1],20,{b:600})+T(x+78,y+66,t[2],13.5,{c:t[3],b:600})}).join('');
 return paperBg+head('เมืองที่ไม่ยอมตื่น',BACK,BOOK)+`<clipPath id="tc"><path d="${torn}"/></clipPath><g clip-path="url(#tc)"><g transform="translate(0 52)">${scene}</g></g>`+inked(L(torn,2))+
 T(20,519,'ชาวเมืองลูโทเนียร์หลับไป แล้วไม่ตื่นอีกเลย',15.5)+T(20,544,'“มีบางอย่างกำลังกินความฝันของพวกเขา”',16,{b:600,c:'#8d2f2a'})+cards+inked(box(12,784,366,48,'#2f6b52',{dbl:1,w:2.2}))+T(195,816,'เริ่มบทที่ 1',21,{b:600,a:'middle',c:'#fff3d2'})}
function mapMock(){
 const route=`<path d="M244 312C252 330 250 346 238 364" fill="none" stroke="#8d2f2a" stroke-width="3.4" stroke-dasharray="7 6" stroke-linecap="round"/>`;
 const pin=(x,y,c)=>`<circle cx="${x}" cy="${y-14}" r="22" fill="#ffe08a" opacity=".8" filter="url(#gl)"/>`+inked(P(`M${x} ${y}C${x-20} ${y-22} ${x-12} ${y-38} ${x} ${y-38}S${x+20} ${y-22} ${x} ${y}Z`,c,2.2)+C(x,y-25,5.5,'#fff3d2',1.6));
 return paperBg+head('แผนที่เอิร์ทแลน',BACK,BOOK)+mapArt().g+route+pin(240,206,'#c9493a')+
 inked(box(12,662,366,168,'#faf1d8',{dbl:1,w:2.2})+box(24,676,96,78,'#6f9a5c',{r:5}))+`<clipPath id="mt"><rect x="26" y="678" width="92" height="74"/></clipPath><g clip-path="url(#mt)">${bigtree(72,756,.42)}</g>`+
 T(132,696,'บทที่ 1',14,{c:'#8d2f2a',b:600})+T(132,723,'เมืองที่ไม่ยอมตื่น',20,{b:600})+T(132,748,'Luthonia · เมืองแห่งป่า',14)+
 inked(box(24,768,342,48,'#2f6b52',{dbl:1,w:2.2}))+T(195,800,'ออกเดินทาง',21,{b:600,a:'middle',c:'#fff3d2'})}
