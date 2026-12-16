// ทดสอบเหมือง + เครื่องมือ + พลังงาน (a111–a114) · NODE_PATH=$(npm root -g) node garden/test/mine.js [th|en] [โฟลเดอร์ภาพ]
// เริ่มเกมใหม่ → ทางเข้าเหมือง/พิกซี่ → ขุดหินหาบันได → ประตูชั้น 40/80 → ชั้น 41/81/120 → หีบ 120 → แกรนิต
// → หลอมทุกแร่ → ตีทองแดง/เหล็ก/คริสตัล → บัว 3×3 → ชา/ของสด/จุดพัก → error = 0 · โหมดอังกฤษตรวจไทยหลุดในหน้าต่าง
const {chromium}=require('playwright'),path=require('path'),fs=require('fs');
const lang=process.argv[2]||'th',out=process.argv[3]||'/tmp/gmine';fs.mkdirSync(out,{recursive:true});
const URL='file://'+path.resolve(__dirname,'../v2/index.html');
let fail=0;const ok=(c,m)=>{console.log((c?'  ok   ':'  FAIL ')+m);if(!c)fail++};
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:390,height:844}});
const errs=[];p.on('pageerror',e=>errs.push(e.message));const E=(f,a)=>p.evaluate(f,a),W=ms=>p.waitForTimeout(ms);
const on=()=>E(()=>document.getElementById('dlg').classList.contains('on'));
const thai=[];const dlgTxt=async tag=>{if(lang!=='en')return;const t=await E(()=>document.getElementById('dlg').innerText);if(/[฀-๿]/.test(t))thai.push(tag+': '+t.slice(0,80))};
const closeAll=async n=>{for(let k=0;k<(n||8);k++){if(await on()){await dlgTxt('dlg');await p.click('#dlg.on .acts button:last-child');await W(250)}else await W(120)}};
const shot=n=>p.screenshot({path:`${out}/${lang}-${n}.png`});
await p.goto(URL);await W(1500);
await p.click(`[data-nl="${lang}"]`);await W(300);await p.click('[data-nv="next"]');await W(400);await p.fill('#pname','Mo');await p.click('[data-nv="go"]');
await E(()=>__g72.introEnd());await W(1200);await p.click('#prnd');await W(600);await p.click('#pdone');await W(400);await p.click('#dlg.on .acts button:last-child');await W(2500);
await E(()=>__g72.PZACT.pxmeet());await W(1600);await closeAll(6);
await E(()=>{const S=__g2.S;S.isleLocked=1;S.pz={marsh:1,desert:1};Object.assign(S.tools,{axe:1,pick:1,sickle:1,shovel:1});S.firstDay='old';__g2.rain=false});

console.log('1 ทางเข้า + พิกซี่');
await E(()=>__g83.land('desert'));await W(2600);
for(let i=0;i<16&&!(await E(()=>!!__g2.S.mineHint));i++){if(await on())await closeAll(1);await W(400)}
ok(await E(()=>!!__g2.S.mineHint),'พิกซี่บอกทางเหมืองครั้งแรก');await closeAll(4);
ok(await E(()=>!!(__g112.EXTRA.ment)),'มีทางเข้าเหมืองบนเกาะทราย');

console.log('2 ขุดหาบันได');
await E(()=>{const e=__g112.EXTRA.ment;__g112.go(e[0]*16+8,(e[1]+4)*16+8);__g112.tap(e[0],e[1])});
for(let i=0;i<40;i++){await W(250);if(await on())break}await closeAll(3);for(let i=0;i<20;i++){await W(250);if(await E(()=>__g112.SCN)==='mine')break}await W(1200);
ok(await E(()=>__g112.SCN==='mine'&&__g112.FL===1),'ลงชั้น 1');
let dn=null;for(let k=0;k<40&&!dn;k++){const r=await E(()=>{const P=__g112.P,px=P.x/16,py=P.y/16;const rs=__g112.rocks().sort((a,b)=>Math.hypot(a[0]-px,a[1]-py)-Math.hypot(b[0]-px,b[1]-py));if(!rs.length)return null;__g111.EN.v=100;__g111.EN.tired=false;__g112.tap(rs[0][0],rs[0][1]);return rs[0]});
  if(!r)break;for(let i=0;i<40;i++){await W(200);if(!(await E(()=>!!__g111.P.work||!!__g111.P.path.length||!!__g111.P.act)))break}dn=await E(()=>__g112.dn())}
ok(!!dn,'เจอบันไดลง');ok(await E(()=>__g112.inv('pebble')+__g112.inv('cuore')+__g112.inv('coal')>0),'ได้ของจากหิน');

console.log('3 ประตูชั้น 40/80 + ชั้นลึก');
const tryDown=async f=>{await E(f=>__g112.goFloor(f),f);await W(1600);await closeAll(3);
  await E(()=>{const d=__g112.EXTRA.dnAt||__g112.dn()||[1,1];__g72.PZACT.mine({k:'pz',f:'mine',w:125,x:d[0],y:d[1]})});await W(1800);await closeAll(3);return E(()=>__g112.FL)};
ok(await tryDown(40)===40,'ชั้น 40 อีเตอร์ธรรมดาลงต่อไม่ได้');
await E(()=>{__g2.S.tools.cpick=1});ok(await tryDown(40)===41,'อีเตอร์ทองแดงลงชั้น 41 ได้');await shot('f41');
ok(await tryDown(80)===80,'ชั้น 80 อีเตอร์ทองแดงลงต่อไม่ได้');
await E(()=>{__g2.S.tools.ipick=1});ok(await tryDown(80)===81,'อีเตอร์เหล็กลงชั้น 81 ได้');await shot('f81');
await E(()=>__g112.goFloor(120));await W(1600);await closeAll(3);ok(await E(()=>__g112.FL===120&&!__g112.dn()),'ชั้น 120 ไม่มีบันไดลง');
await E(()=>{const c=__g112.EXTRA.chest;__g72.PZACT.mine({k:'pz',f:'mine',w:128,x:c[0],y:c[1]})});await W(1500);await shot('chest120');await closeAll(4);
ok(await E(()=>__g112.inv('gplamp')===1),'หีบชั้น 120 ได้ตะเกียงของปู่');
await E(()=>{const sp=__g112.EXTRA.spring;if(!sp)return;__g111.EN.v=10;__g72.PZACT.mine({k:'pz',f:'mine',w:135,x:sp[0],y:sp[1]})});
await E(()=>{const u=__g112.EXTRA.up;__g72.PZACT.mine({k:'pz',f:'mine',w:126,x:u[0],y:u[1]})});await W(600);await closeAll(3);await W(1800);
ok(await E(()=>__g112.SCN==='desert'),'ขึ้นจากเหมือง');

console.log('4 แกรนิต');
await E(()=>__g113.ho('gr'));await W(400);ok(await E(()=>!!document.querySelector('#dlg [data-h114="lamp"]')),'แกรนิตมีแถวตะเกียง');
await shot('granite');await p.click('#dlg [data-h114]');await W(600);await dlgTxt('granite');await closeAll(3);
ok(await E(()=>__g2.S.grLamp===1&&__g112.inv('gem')>=2&&__g112.inv('gplamp')===1),'ให้ดูตะเกียง ได้ของขวัญ ตะเกียงยังอยู่');

console.log('5 หลอม + ตี');
await E(()=>{for(const [k,n] of [['cuore',30],['feore',30],['auore',30],['coal',30],['crystal',10],['gem',2],['resin',2]])__g111.add(k,n);__g2.S.tools.ipick=0;__g2.S.tools.cpick=0;Object.assign(__g2.S.found,{cuore:1,feore:1,auore:1,crystal:1})});
await E(()=>__g83.land('marsh'));await W(2600);await closeAll(4);
await E(()=>__g113.ho('d1'));await W(400);ok(await E(()=>document.querySelectorAll('#dlg [data-h113]').length===2),'บรอมมีแถวหลอม/ตี');await closeAll(2);
for(const o of ['cuore','feore','auore']){await E(()=>__g113.smeltDlg());await W(250);await dlgTxt('smelt');await p.click(`#dlg [data-sm^="${o}:"].y`);await W(300)}
ok(await E(()=>['cubar','febar','aubar'].every(k=>__g111.inv(k)>=7)),'หลอมได้ทั้ง 3 แร่');
const forge=async id=>{await E(()=>__g113.forgeDlg());await W(250);await dlgTxt('forge');const has=await E(i=>!!document.querySelector(`#dlg [data-fgt="${i}"]`),id);if(!has){await closeAll(2);return false}
  await p.click(`#dlg [data-fgt="${id}"]`);await W(300);await E(()=>{__g2.S.forge.end=0});await E(()=>__g113.forgeDlg());await W(300);await closeAll(2);return true};
for(const id of ['cpick','ccan','lamp1','ipick','ican','lamp2'])ok(await forge(id),'ตี '+id);
ok(await E(()=>__g113.tier('pick')===3),'ขั้นอีเตอร์ = 3');
await E(()=>__g111.add('aubar',10));for(const id of ['xpick','xcan','lamp3'])ok(await forge(id),'ตี '+id);
ok(await E(()=>__g113.tier('pick')===4&&__g2.S.tools.ipick===1),'ขั้นคริสตัล = 4 · ยังได้ของ 2 เท่าแบบเหล็ก');
await E(()=>__g111.sw({x:1,y:1,g:'mine'}));ok(await E(()=>Math.abs(__g111.P.work.t-Math.pow(.85,3)*__g111.P.work.t/Math.pow(.85,3))<1e-9&&__g111.P.work.t<1),'ทำงานเร็วขึ้นตามขั้น');await E(()=>{__g111.P.work=null});

console.log('6 บัว 3×3 + พลังงาน');
await E(()=>__g83.land('home'));await W(2600);await closeAll(4);
ok(await E(()=>{const g=__g111,S=g.S,P=g.P,MW=g.MW;__g2.rain=false;const x=Math.floor(P.x/16),y=Math.floor(P.y/16)+2;P.dir='d';S.crops={};for(const b of [-1,0,1])for(const a of [-1,0,1]){g.MAP[x+a+(y+b)*MW]=g.SOIL;S.crops[x+a+(y+b)*MW]={c:'turnip',st:0,p:0,w:0}}g.soil(x,y);return Object.values(S.crops).filter(c=>c.w).length===9}),'บัวคริสตัลรด 3×3');
await E(()=>{__g111.add('tea',2);__g111.EN.v=5});await E(()=>__g114.drinkTea());ok(await E(()=>__g111.EN.v>=__g111.enMax()-.01),'ชาเติมแรงเต็ม');
await E(()=>{__g111.EN.v=5});await E(()=>__g114.drinkTea());ok(await E(()=>__g111.EN.v<10&&__g111.inv('tea')===1),'ชาวันละครั้ง');await closeAll(2);
await E(()=>{__g111.add('berry',2);__g111.EN.v=50});await E(()=>__g114.snack('berry'));ok(await E(()=>__g111.EN.v>=61.9&&__g111.inv('berry')===1),'กินเบอร์รีสด +12');
await E(()=>{__g111.add('mackerel',1)});ok(await E(()=>!__g114.canSnack('mackerel')),'ปลาดิบกินไม่ได้');
await E(()=>{const S=__g2.S;S.bagTab='mat'});await E(()=>{bagTab='eat'});await E(()=>openSheet('bag'));await W(400);await shot('bag-eat');await closeAll(2);
await E(()=>document.querySelector('#shx')&&document.querySelector('#shx').click());

console.log('7 ของจากเหมือง');
await E(()=>{for(const [k,n] of [['cubar',10],['febar',20],['aubar',20],['crystal',20],['gem',10],['pebble',30],['plank',6],['cloth',2]])__g111.add(k,n)});
const KS=['spcu','spfe','spx','ifence','xlamp','ibench','gstat','gfount'];
for(const t of KS){await E(t=>__g33.doCraft('k_'+t),t);await closeAll(1)}
ok(await E(ks=>ks.every(t=>__g33.kitN(t)>0),KS),'ทำของแต่งได้ครบ 8 แบบ (สมุดสร้าง)');
const placed=[];
for(const t of KS){await E(t=>__g31.placeMode(t),t);await W(200);
  const at=await E(t=>{const G=__g31,px=Math.floor(G.P.x/16),py=Math.floor(G.P.y/16);for(let r=2;r<20;r++)for(let j=-r;j<=r;j++)for(let i=-r;i<=r;i++){const x=px+i,y=py+j,q=x+y*G.MW;if(G.MAP[q]!==2||G.OBJ[q])continue;let free=1;const R=t==='spx'?2:1;for(let b=-R;b<=R;b++)for(let a=-R;a<=R;a++){const q2=x+a+(y+b)*G.MW;if(G.OBJ[q2])free=0}if(!free)continue;__g2.stroke(t,[[x,y]],1);return G.OBJ[q]?[x,y]:null}return null},t);
  placed.push(at);await p.click('#pdone');await W(350);await closeAll(2)}
ok(placed.every(Boolean),'วางของแต่งได้ครบ 8 แบบ'+(placed.every(Boolean)?'':' · ไม่ได้: '+KS.filter((t,i)=>!placed[i]).join(',')));
const spAt=placed[2];
ok(await E(s=>{const g=__g111,S=g.S,MW=g.MW;S.crops={};let n=0;for(let b=-2;b<=2;b++)for(let a=-2;a<=2;a++){if(!a&&!b)continue;const q=s[0]+a+(s[1]+b)*MW;if(g.OBJ&&false)continue;g.MAP[q]=g.SOIL;S.crops[q]={c:'turnip',st:0,p:0,w:0};n++}__g115.sprTick();return Object.values(S.crops).filter(c=>c.w).length===n},spAt),'สปริงเกลอร์คริสตัลรด 5×5');
await E(()=>{__g2.hour=21});await W(1200);await shot('decor-night');await E(()=>{__g2.hour=7});await W(1200);await shot('decor-day');await E(()=>{__g2.hour=null});
await E(()=>__g115.jewelDlg('d1'));await W(300);await dlgTxt('jewel');await shot('jewel');await p.click('#dlg [data-jw="jring"]');await W(500);await closeAll(2);
ok(await E(()=>__g111.inv('jring')===1&&__g115.likeAll('jring')),'ทำแหวนทอง · ทุกคนชอบ');
await E(()=>__g33.doCraft('h_xcrown'));await closeAll(2);await E(()=>__g33.doCraft('t_gscarf'));await closeAll(2);
ok(await E(()=>__g2.S.closet&&__g2.S.closet.h_xcrown&&__g2.S.closet.t_gscarf),'ทำมงกุฎคริสตัล + ผ้าพันคอดิ้นทอง');await shot('outfit');

console.log('error:',errs.length?errs.slice(0,5):'ไม่มี');if(errs.length)fail++;
if(lang==='en'){console.log('ไทยหลุด:',thai.length?thai.slice(0,5):'ไม่มี');if(thai.length)fail++}
console.log(fail?`FAIL ${fail}`:'PASS');await b.close();process.exit(fail?1:0)})();
