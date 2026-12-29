// โหมดเนื้อเรื่อง (โลก Final War) · คัตซีนเปิด + เลือกผู้กล้า 1 ใน 4
// ข้อความทุกบรรทัดมาจากที่ผู้ออกแบบเล่า ห้ามแต่งเพิ่มเอง · ภาพ img/story/N.webp มาจากหนังสือของผู้ออกแบบ (ไม่อยู่ใน git)
// ฉาก: im ภาพ [เลข, จุดกึ่งกลางแนวนอน %, ชื่อ, แนวตั้ง %] · fx เอฟเฟกต์ · pl ชื่อสถานที่ · t คำบรรยาย · s เสียง
const SKEY='pinquest_story_v1';
const INTRO=[
 {im:[[1,62]],fx:'slow',pl:'ไลท์ทาวน์ แห่งเมิร์จแลน',t:'ไนท์คิงบุกมาถึงแล้ว',s:'low'},
 {im:[[2,47,'เทอรีฟาย'],[3,46,'ดูม',6],[4,50,'แฟนท่อม',22],[5,50,'เรวานอร์',46],[6,50,'ไนท์แมร์',56]],fx:'five',t:'พร้อมอัศวินปีศาจทั้งห้า',s:'five'},
 {im:[[8,62,'แอมแบส มอร์เบเกอร์']],fx:'pan',t:'พวกมันมาเพื่อชิงมงกุฎแห่งราชา จากแอมแบส ราชาแห่งโลกเมิร์จแลน นักเวทที่เก่งกาจที่สุด',s:'mag'},
 {im:[[7,50,'อาร์เดี่ยน เอการ์เดี่ยน']],fx:'slow',t:'เคียงข้างเขาคือสหายรักจากต่างแดน',s:'mag'},
 {im:[[1,55],[8,50],[7,50]],fx:'war',t:'ทั้งสองพ่ายแพ้ให้กับราชาปีศาจ',s:'hit'},
 {im:[[8,72]],fx:'spell',t:'แอมแบสใช้เวทมนตร์ต้องห้าม ส่งอาร์เดี่ยนกลับไปยังเอิร์ทแลน บ้านเกิดของเขา',s:'spell'},
 {im:[[7,50,'คิงดูเรี่ยนที่หนึ่ง']],fx:'sun',pl:'เอิร์ทแลน',t:'อาร์เดี่ยนลบความขัดแย้งของอาณาจักรทั้งเจ็ด รวมแผ่นดินเป็นหนึ่งเดียว และขึ้นครองราชย์',s:'win'},
 {gate:1,fx:'slow',pl:'ใต้ปราสาทไลท์ทาวน์ แห่งเอิร์ทแลน',t:'ที่นี่มีประตูบานหนึ่ง เชื่อมไปยังเมิร์จแลน',s:'low'}];
const HERO4=[{k:'ardiany',h:3,n:'อาร์เดียนี่',im:9,f:47},{k:'devian',h:4,n:'เดเวี่ยน',im:10,f:54},{k:'cynthia',h:5,n:'ซินเทียร่า',im:11,f:50},{k:'reno',h:6,n:'เรโน่',im:12,f:48}];
let cut=-1,cutT=0;
const loadStory=()=>{try{return JSON.parse(localStorage.getItem(SKEY))}catch{return null}};
// กันชื่อเฉพาะโดนตัดกลางคำ
const keep=t=>t.replace(/มงกุฎแห่งราชา|แอมแบส|เมิร์จแลน|เอิร์ทแลน|อาร์เดี่ยน|เวทมนตร์ต้องห้าม|อาณาจักรทั้งเจ็ด|เก่งกาจที่สุด|กลับไปยัง|ราชาแห่งโลก/g,'<span>$&</span>');
const simg=(n,f,y=50)=>`<img src="img/story/${n}.webp" alt="" draggable="false" style="object-position:${f}% ${y}%" onerror="this.remove()">`;
const SND={low:()=>beep(70,1.3,'sawtooth',45),five:()=>[0,1,2,3,4].forEach(i=>setTimeout(()=>cut===1&&beep(130-i*14,.3,'sawtooth',50),i*320)),mag:()=>beep(260,.9,'triangle',390),
 hit:()=>[0,350,700].forEach(d=>setTimeout(()=>cut===4&&beep(180,.25,'square',40),d)),spell:()=>beep(200,1.8,'sine',1400),win:()=>[392,494,587,784].forEach((f,i)=>setTimeout(()=>cut===6&&beep(f,.4,'triangle'),i*170))};
// ประตูใต้ปราสาท: วาดด้วยโค้ด
const gateSVG=()=>`<svg class="gate" viewBox="0 0 400 400" preserveAspectRatio="xMidYMid ${innerWidth>innerHeight*.66?'meet':'slice'}" aria-hidden="true"><defs><radialGradient id="gg" cy=".6"><stop stop-color="#eaf6ff"/><stop offset=".35" stop-color="#8c9cf5"/><stop offset="1" stop-color="#1c2150"/></radialGradient><radialGradient id="gf"><stop stop-color="#8c9cf5" stop-opacity=".55"/><stop offset="1" stop-color="#8c9cf5" stop-opacity="0"/></radialGradient></defs>
<path d="M-400 0H800V400H-400Z" fill="#0d0b12"/>${[...Array(9)].map((_,r)=>[...Array(16)].map((_,c)=>`<path d="M${-280+c*60+(r%2)*30} ${r*36}h56v32h-56z" fill="${['#1b1822','#1f1b27','#18151f'][(r*7+c*5)%3]}"/>`).join('')).join('')}
<circle class="glow" cx="200" cy="215" r="210" fill="url(#gf)"/><path d="M104 330V170A96 96 0 0 1 296 170V330Z" fill="#3a3140"/>${[...Array(9)].map((_,i)=>{const a=Math.PI*(i/8),x=200-Math.cos(a)*96,y=170-Math.sin(a)*96;return `<path d="M200 170L${x} ${y}" stroke="#17131d" stroke-width="3"/>`}).join('')}
<path d="M124 330V170A76 76 0 0 1 276 170V330Z" fill="url(#gg)"/><g class="swirl" fill="none" stroke="#fff" stroke-opacity=".5" stroke-width="2.5" stroke-linecap="round"><path d="M200 150a62 62 0 0 1 58 70"/><path d="M200 292a62 62 0 0 1-58-70"/><path d="M200 178a40 40 0 0 1 38 46"/><path d="M200 264a40 40 0 0 1-38-46"/></g>
<g transform="translate(200 74)" fill="#e0ac45">${[...Array(12)].map((_,i)=>`<path d="M-4 -20L0 -34L4 -20Z" transform="rotate(${i*30})"/>`).join('')}<circle r="17"/><circle r="11" fill="#b57f22"/></g>
<path d="M84 330H316L336 352H64Z" fill="#2c2632"/><path d="M64 352H336L362 376H38Z" fill="#241f2a"/><path d="M38 376H362L390 400H10Z" fill="#1c1821"/></svg>`;
function shotHTML(q){const pic=q.gate?gateSVG():q.im.map(([n,f,nm,y],i)=>`<div class="fr f${i}">${simg(n,f,y)}${nm&&q.im.length>1?`<b>${nm}</b>`:''}</div>`).join('');
 return `<div class="art ${q.fx}">${pic}${q.fx==='spell'?'<i class="orb"></i>':''}${q.fx==='war'?'<i class="flash"></i>':''}</div>`}
function scene2(){const q=INTRO[cut],nm=!q.gate&&q.im.length===1&&q.im[0][2];
 $('scr').innerHTML=`<div class="cut ${q.fx}s"><button class="tap" data-a="snext" aria-label="ไปต่อ"></button>${shotHTML(q)}<div class="cap">${q.pl?`<small>${q.pl}</small>`:''}${nm?`<h2>${nm}</h2>`:''}<p>${keep(q.t)}</p></div><div class="cdots">${INTRO.map((_,i)=>`<i class="${i<=cut?'on':''}"></i>`).join('')}</div><span class="next">แตะเพื่อไปต่อ</span><button class="skip" data-a="spick">ข้าม</button></div>`;
 cutT=Date.now();SND[q.s]();const nx=INTRO[cut+1];if(nx&&nx.im)nx.im.forEach(i=>{new Image().src=`img/story/${i[0]}.webp`})}
function spick(){cut=-1;$('hud').innerHTML=$('modal').innerHTML='';const s=loadStory();$('scr').innerHTML=`<div class="cut pick"><div class="ptop"><h2>เลือกผู้กล้าของคุณ</h2></div><div class="four">${HERO4.map(h=>`<button data-a="shero" data-k="${h.k}" class="${s&&s.hero===h.k?'on':''}">${simg(h.im,h.f)}<b>${h.n}</b></button>`).join('')}</div><button class="plain" data-a="title">กลับหน้าแรก</button></div>`}
// หน้าผู้กล้า: เลือกอาชีพแล้วเริ่มที่ประตูเมืองไลท์ทาวน์บนแผนที่เอิร์ทแลน
let sh=null;const heroLook=h=>({h:h.h,b:h.h,l:0});
function shero(k,snd=true){const h=HERO4.find(x=>x.k===k);if(!h)return spick();sh=h;try{localStorage.setItem(SKEY,JSON.stringify({v:1,hero:k}))}catch{}if(snd)beep(330,.6,'triangle',660);
 $('scr').innerHTML=`<div class="cut"><div class="art slow"><div class="fr">${simg(h.im,h.f)}</div></div><div class="hpick"><div class="hd">${hero({look:heroLook(h),wear:{}},CLASSES[cls].start,'shield1')}<h2>${h.n}</h2></div><div class="cls">${Object.entries(CLASSES).map(([c,x])=>`<button class="${cls===c?'on':''}" data-a="scls" data-k="${c}">${icon(x.start)}${x.n}</button>`).join('')}</div><p>${CLASSES[cls].d}</p><button class="go wide" data-a="sgo">เริ่มที่ไลท์ทาวน์</button><div class="row"><button class="plain grow" data-a="spick">เลือกใหม่</button><button class="plain grow" data-a="title">หน้าแรก</button></div></div></div>`}
function sgo(){if(!sh)return;useMap('earth');S=newGame(heroLook(sh),cls);S.map='earth';S.hero=sh.k;S.name=sh.n;fx={a:S.showA,d:S.showD};face=0;say='แตะปุ่มแดงเพื่อทอยเต๋า ลากหรือใช้สองนิ้วซูมแผนที่';showMap();help()}
function scont(){try{const d=JSON.parse(localStorage.getItem(TKEY));if(!d)return;useMap('earth');if(d.map!=='earth'){/* เซฟ v0.6 แผนที่ไลท์ทาวน์เดิม: เก็บตัวและของ เริ่มที่ประตูเมือง */d.map='earth';d.pos=START;d.ev=d.bt=null;d.dug={};d.roll=d.done=0}S=d;fx={a:S.showA,d:S.showD};ACT.cont()}catch{title()}}
Object.assign(ACT,{story:()=>{$('hud').innerHTML=$('modal').innerHTML='';cut=0;scene2()},snext:()=>{if(cut<0||!FAST&&Date.now()-cutT<450)return;if(++cut<INTRO.length)scene2();else spick()},spick,shero:d=>shero(d.k),scls:d=>{cls=d.k;shero(sh.k,false)},sgo,scont});
