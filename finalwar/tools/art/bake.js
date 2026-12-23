// อบภาพทั้งหมด → img/*.webp + ไอคอน · NODE_PATH=$(npm root -g) node tools/art/bake.js [ชื่อ,ชื่อ]
const {chromium}=require('playwright'),fs=require('fs'),p=require('path'),root=p.join(__dirname,'..','..');
const only=process.argv[2]&&process.argv[2].split(',');
(async()=>{const b=await chromium.launch(),pg=await b.newPage({viewport:{width:420,height:600},deviceScaleFactor:2});pg.on('pageerror',e=>console.log('ERR',e.message));
await pg.setContent(`<style>html,body{margin:0;background:transparent}svg{display:block}@font-face{font-family:tr;font-weight:600;src:url(data:font/woff2;base64,${fs.readFileSync(p.join(root,'fonts/trirong-latin-600-normal.woff2'),'base64')})}</style><p style="font:600 9px tr">1</p><body>`);
await pg.addScriptTag({content:['kit.js','scenes.js'].map(f=>fs.readFileSync(p.join(__dirname,f),'utf8')).join('\n')});await pg.evaluate(()=>document.fonts.ready);
const jobs=await pg.evaluate(()=>{const J=window.J=[],add=(n,w,h,vb,f,q)=>J.push({n,w,h,vb,f,q});
 for(const k in SC)add('s_'+k,390,k=='title'?600:330,'0 0 390 '+(k=='title'?600:330),()=>{GH=330;seed=7+k.length*31;return SC[k]()+`<rect width="390" height="600" filter="url(#paper)" opacity=".4"/>`},.8);
 for(const k in BG)add('b_'+k,390,560,'0 0 390 560',()=>{GH=560;seed=11;return BG[k]()+`<rect width="390" height="560" filter="url(#paper)" opacity=".4"/>`},.76);
 const U={mage:['mage'],assassin:['assassin'],orc:['orc'],defender:['defender'],goblin:['goblin'],gobbow:['goblin',{bow:1}],wolf:['wolf'],skel:['skel'],skelbig:['skel',{big:1}],skelmage:['skel',{mage:1}],mortis:['mortis']};
 for(const k in U)add('u_'+k,150,164,'-10 -12 150 164',()=>inked(CH[U[k][0]](U[k][1]||{})),.9);
 const bx=(n,w,h,f,o,q)=>add(n,w,h,`0 0 ${w} ${h}`,()=>{seed=n.length*13+w;return inked(box(5,5,w-10,h-10,f,o))},.9);
 bx('p_choice',372,68,'#faf1d8',{dbl:1});bx('p_big',340,340,'#faf1d8',{dbl:1,w:2.4});bx('p_sq',50,46,'#f7ecd0',{});bx('p_lane',294,52,'#faf1d8',{dbl:1,w:2.2});
 [['red','#c9493a'],['green','#2f6b52'],['blue','#5a7a94'],['gold','#a8742c']].forEach(c=>{bx('c_'+c[0],92,92,c[1],{dbl:1,w:2.2});bx('w_'+c[0],260,64,c[1],{dbl:1,w:2.4})});
 [['foe','#d9b9c0',.5],['ally','#dfe3b0',.5],['hit','#ff7d54',1,'#8d1f18',3.2],['act','#ffe08a',1,'#8a5a12',3.2],['mv','#bfe6d8',.85,'#1f6a5a',2.6],['fire','#7dffb8',.85,'#1f6a4a',3]].forEach(c=>bx('t_'+c[0],104,70,c[1],{o:c[2],c:c[3],w:c[4]||1.7,r:9}));
 [['red','#b03a30'],['blue','#3f4fa3'],['green','#2f6b52'],['gold','#a8742c'],['steel','#5a7a94'],['bone','#6a4a7c']].forEach(c=>add('d_'+c[0],96,96,'-48 -48 96 96',()=>d20(0,0,44,'',{c:c[1]}),.92));
 const I={atk:P('M16 27L34 6L36 8L20 31Z','#e4ecee',1.6)+L('M10 34L15 29M12 26L20 34',3.6),back:P('M22 4L28 22L22 28L16 22Z','#e4ecee',1.8)+L('M12 26H32M22 28V38',3.4),guard:P('M22 6Q30 11 37 9C38 24 32 33 22 38C12 33 6 24 7 9Q14 11 22 6Z','#e4ecee',1.8)+L('M22 12V31M13 19H31',1.8),bag:P('M10 16C4 30 8 38 22 38S40 30 34 16Z','#e8cf98',1.8)+L('M9 16Q22 21 35 16M15 15C14 4 30 4 29 15',2),fireball:flame(24,38,.78),sweep:P('M20 8C36 4 42 20 32 32L24 26L18 18Z','#d8e2e6',1.8)+L('M8 38L26 18',3.6)+L('M4 26Q4 10 14 6',1.8),taunt:P('M6 16L24 8V32L6 26Z','#ffd76a',1.8)+L('M30 14Q34 20 30 27M35 9Q42 20 35 32',2.4),
  potion:P('M17 6H27V14C38 20 38 38 22 38S6 20 17 14Z','#e4ecee',1.8)+P('M10 25Q22 21 34 25C34 34 30 37 22 37S10 34 10 25Z','#c9493a',1.2)+L('M15 6H29',3),flask:C(22,26,12,'#ff8a3c')+P('M18 6H26V15H18Z','#8a5a36',1.6)+flame(22,34,.36,'#ffe08a','#fff'),luck:C(22,22,15,'#d9a441')+P('M22 12L25 19L32 20L27 25L28 32L22 28L16 32L17 25L12 20L19 19Z','#fff0b8',1.4),clue:P('M10 8H34V36H10Z','#f3e6c0',1.8)+L('M15 15H29M15 21H29M15 27H23',1.6)+C(29,30,4,'#c23c30',1.3),ally:P('M12 4V40',INK,2.4)+P('M12 6Q22 10 36 6V24Q22 28 12 24Z','#b8433a',1.8),book:P('M4 10C12 7 18 8 22 12C26 8 32 7 40 10V34C32 31 26 32 22 36C18 32 12 31 4 34Z','#b8433a',1.8)+L('M22 12V36',1.5),heart:heart(22,24,1.7,'#c23c30'),backarrow:L('M28 10L14 22L28 34',4),swap:L('M8 16H34M28 9L35 16L28 23M36 29H10M16 22L9 29L16 36',3)};
 for(const k in I)add('i_'+k,44,44,'0 0 44 44',()=>inked(I[k]),.92);
 add('icon',512,512,'0 0 330 330',()=>{GH=330;seed=9;return `<g transform="translate(-45 0)">${sky(...DUSK)+glow(210,150,150,'#ffa54a',.8)+castle(210,240,1.7)+wc(F('M-20 250C80 220 300 226 410 246V350H-20Z','#2f3a58'))}</g>`+d20(165,205,98,'20')});
 return J.map(({f,...r},i)=>({...r,i}))});
let tot=0;for(const j of jobs){if(only&&!only.includes(j.n))continue;await pg.setViewportSize({width:Math.max(j.w,100),height:Math.max(j.h,100)});
 await pg.evaluate(({i,w,h,vb})=>{document.body.innerHTML=`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="${vb}">${DEFS}${J[i].f()}</svg>`},j);
 const png=await pg.screenshot({omitBackground:true,clip:{x:0,y:0,width:j.w,height:j.h}});
 const conv=(w,t,q)=>pg.evaluate(async({s,w,t,q})=>{const m=new Image;m.src='data:image/png;base64,'+s;await m.decode();const c=document.createElement('canvas');c.width=w||m.width;c.height=m.height*c.width/m.width;const x=c.getContext('2d');x.imageSmoothingQuality='high';x.drawImage(m,0,0,c.width,c.height);return c.toDataURL(t,q).split(',')[1]},{s:png.toString('base64'),w,t,q});
 if(j.n=='icon'){for(const[f,w]of[['icon-512',512],['icon-192',192],['apple-touch-icon',180]])fs.writeFileSync(p.join(root,f+'.png'),Buffer.from(await conv(w,'image/png'),'base64'));continue}
 const o=Buffer.from(await conv(0,'image/webp',j.q||.85),'base64');tot+=o.length;fs.writeFileSync(p.join(root,'img',j.n+'.webp'),o)}
console.log('KB',tot/1024|0,jobs.length);await b.close()})();
