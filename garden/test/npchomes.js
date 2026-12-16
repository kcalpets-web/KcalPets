// สวนจิ๋ว v2 · ทดสอบบ้าน NPC บนเกาะของ NPC (a102–a104)
// ใช้: NODE_PATH=$(npm root -g) node garden/test/npchomes.js [th|en]
// ตรวจ: เริ่มสร้างบนเกาะบ้านไม่ได้ · ไซต์ขึ้นข้าง NPC · ใส่ของ → สร้าง → เสร็จ → NPC มีบ้าน · กลับมาเกาะเดิมบ้านยังอยู่ · เต็นท์คนแคระที่บึงบัว
//       บ้านทั้ง 23 หลังหาที่ได้ (ทุ่น/แอ่งทะเลติดทะเล) · เซฟเก่า: บ้านบนเกาะบ้านย้ายไปเกาะของเจ้าของ · error ในหน้า
const {chromium}=require('playwright');const path=require('path');
const LANG=process.argv[2]||'th',URL='file://'+path.resolve(__dirname,'../v2/index.html');
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:390,height:844}});
const errs=[];p.on('pageerror',e=>errs.push(e.message));const E=(f,a)=>p.evaluate(f,a),W=ms=>p.waitForTimeout(ms);
const R=[];const ok=(n,c)=>R.push((c?'✓ ':'✗ ')+n);
const on=()=>E(()=>document.getElementById('dlg').classList.contains('on'));
const closeAll=async n=>{for(let k=0;k<(n||8);k++){if(await on()){await p.click('#dlg.on .acts button:last-child');await W(250)}else await W(120)}};
const land=async i=>{await E(i=>__g83.land(i),i);await W(2600);await closeAll(4)};
await p.goto(URL);await W(1500);
await p.click(`[data-nl="${LANG}"]`);await W(300);await p.click('[data-cy="hair"][data-d="1"]');await p.click('[data-nv="next"]');await W(400);await p.fill('#pname','Mochi');await p.click('[data-nv="go"]');await W(800);
await E(()=>__g72.introEnd());await W(1200);await p.click('#prnd');await W(600);await p.click('#pdone');await W(400);await p.click('#dlg.on .acts button:last-child');await W(2500);
await E(()=>__g72.PZACT.pxmeet());await W(1600);await closeAll(6);
await E(()=>{const S=__g2.S;S.isleLocked=1;S.pz={};for(const k of ['marsh','shore','shroom','desert','ruins','light','fly','north'])S.pz[k]=1;__g85.spS().nd=99999;S.inv=S.inv||{};S.made=S.made||{};S.flySeen=1;S.lampOn=1;
  for(const id in __g102.NHB){const w=__g102.NHB[id].who;if(w!=='d1'){const s=__g86.hrS(w);s.met=1;s.h=9}}const d=__g64.dwS('d1');d.met=1;d.fed=1});
// 1) คลินิกเห็ด: ครบวงจร
await E(()=>__g102.start('mclinic'));await W(300);ok('ไม่เริ่มบนเกาะบ้าน',await E(()=>!(__g2.S.nh&&__g2.S.nh.mclinic)));
await land('shroom');await E(()=>__g102.start('mclinic'));await W(400);
ok('ไซต์ขึ้นข้างโมเรล',await E(()=>{const r=__g2.S.nh.mclinic,M=__g102.M;return r&&r.x!=null&&M.OBJ[r.x+r.y*M.MW]===__g2.MAT.mclinic.o}));
await E(()=>{Object.assign(__g2.S.inv,{giantcap:5,wood:20,moss:9});__g102.nhAdd('mclinic')});ok('ของครบ เริ่มนับเวลา',await E(()=>!!__g2.S.nh.mclinic.end));
await E(()=>{__g2.S.nh.mclinic.end=Date.now()-1e9});await W(3000);await closeAll(3);
ok('สร้างเสร็จ · โมเรลมีบ้าน',await E(()=>!!__g2.S.nh.mclinic.fin&&__g2.S.done.mclinic>0&&!!__g86.hrS('mr').home));
await land('home');await land('shroom');ok('กลับมาบ้านยังอยู่',await E(()=>{const r=__g2.S.nh.mclinic,M=__g102.M;return M.OBJ[r.x+r.y*M.MW]===__g2.MAT.mclinic.o}));
// 2) เต็นท์คนแคระที่บึงบัว
await land('marsh');await E(()=>{__g2.S.made.dtent=1;__g102.start('dtent')});await W(400);ok('ไซต์เต็นท์ที่บึงบัว',await E(()=>!!(__g2.S.nh.dtent&&__g2.S.nh.dtent.x!=null)));
await E(()=>{Object.assign(__g2.S.inv,{wood:20,fiber:20,straw:20});__g102.nhAdd('dtent');__g2.S.nh.dtent.end=Date.now()-1e9});await W(2500);await closeAll(3);ok('คนแคระมีบ้าน',await E(()=>!!__g64.dwS('d1').home));
// 3) ทุกหลังหาที่ได้
const by={};for(const [id,isl] of Object.entries(await E(()=>Object.fromEntries(Object.entries(__g102.NHB).map(([k,v])=>[k,v.isl])))))(by[isl]=by[isl]||[]).push(id);
const miss=[];for(const isl in by){await land(isl);for(const id of by[isl]){const r=await E(id=>{const S=__g2.S;if(!S.nh[id]){S.made[id]=1;__g102.start(id)}const r=S.nh[id];if(!r||r.x==null)return 'none';
    if(['tpool','blbuoy'].includes(id)){const M=__g102.M;if(![[0,1],[1,1],[-1,0],[2,0],[0,-1],[1,-1]].some(([a,b])=>M.MAP[r.x+a+(r.y+b)*M.MW]===__g89.SEA))return 'nosea'}return 'ok'},id);await closeAll(1);if(r!=='ok')miss.push(id+':'+r)}}
ok('บ้าน 23 หลังหาที่ได้'+(miss.length?' ('+miss.join(' ')+')':''),!miss.length);
// 4) เซฟเก่า
await land('home');
const pos=await E(()=>{const M=__g102.M,P=__g83.P,px=Math.floor(P.x/16),py=Math.floor(P.y/16);for(let r=2;r<30;r++)for(let y=py-r;y<=py+r;y++)for(let x=px-r;x<=px+r;x++)if([0,1].every(i=>M.MAP[x+i+y*M.MW]===2&&!M.OBJ[x+i+y*M.MW]))return [x,y];return null});
await E(pos=>{const S=__g2.S,M=__g102.M;M.OBJ[pos[0]+pos[1]*M.MW]=__g2.MAT.wshop.o;S.done.wshop=1;delete S.nh.wshop;delete S.nhMigA;delete S.nhMigB},pos);await W(2600);
ok('เซฟเก่า: เอาออกจากเกาะบ้าน',await E(pos=>{const M=__g102.M;return M.OBJ[pos[0]+pos[1]*M.MW]!==__g2.MAT.wshop.o&&!!__g2.S.nh.wshop.fin},pos));
await land('shore');ok('เซฟเก่า: ตั้งที่หาดทราย',await E(()=>{const r=__g2.S.nh.wshop,M=__g102.M;return r.x!=null&&M.OBJ[r.x+r.y*M.MW]===__g2.MAT.wshop.o}));
ok('ไม่มี error ในหน้า'+(errs.length?' '+errs.slice(0,3).join(' | '):''),!errs.length);
R.forEach(x=>console.log(x));const bad=R.filter(x=>x[0]==='✗').length;console.log(`\n${LANG}: ${bad?bad+' ไม่ผ่าน':'ผ่าน'}`);await b.close();process.exit(bad?1:0)})().catch(e=>{console.error('CRASH',e.message);process.exit(2)});
