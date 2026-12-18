/* ===== a126 · 🎣 คันเบ็ด 3 ขั้น (บรอมตี) (m80)
   crod ทองแดง (แท่งทองแดง 3 + เส้นใย 2) → irod เหล็ก (แท่งเหล็ก 3 · บรอมเก็บ crod) → xrod คริสตัล (แท่งทอง 2 + คริสตัล 1 · เก็บ irod)
   ขั้น rodT(): คริสตัล 4 · เหล็ก 3 · ทองแดง 2 · เดิม 1
   ผล: รอปลากินสั้นลง (×1/.75/.6/.5) · เอ็นตึงช้าลง (×1/.85/.7/.6) · ดึงขึ้นเร็วขึ้น (×1/1.1/1.2/1.3) · ใช้แรงน้อยลง (×1/.9/.8/.7)
       เหล็กขึ้นไปเจอปลาหายากบ่อยขึ้น (สุ่มใหม่จากปลา p≤20: เหล็ก 25% · คริสตัล 35%) · คริสตัลได้ปลาเพิ่มอีกตัว 25% ===== */
{
const G=window.__g113,CT=G.CT,RC=G.RC,COST=G.COST;
const T=(b,B,r,tip)=>["........k","......kk"+tip,".....k"+b+"s.","....k"+b+"k.s","...k"+b+"k..s","..k"+b+"k...s",".k"+B+r+"k..ks",".kkk...kr","........k"];
const RODS={crod:['คันเบ็ดทองแดง','Copper rod',T('o','O','O','O'),'ปลากินเบ็ดเร็วขึ้น เอ็นขาดยากขึ้น','Fish bite sooner · the line snaps less'],
  irod:['คันเบ็ดเหล็ก','Iron rod',T('S','k','k','s'),'ดึงขึ้นเร็วขึ้น เอ็นทนกว่าเดิม · เจอปลาหายากบ่อยขึ้น','Reels in faster · a tougher line · rare fish bite more often'],
  xrod:['คันเบ็ดคริสตัล','Crystal rod',T('u','U','U','c'),'ดีที่สุด · ปลาหายากบ่อยที่สุด · บางทีได้ปลา 2 ตัว','The best rod · rare fish most often · sometimes two fish at once']};
for(const k in RODS){const a=RODS[k];ITEM[k]={id:k,th:a[0],en:a[1],cat:'keep',art:a[2],hint:[a[3],a[4]]};const sp=spr(a[2],{});ISP[k]=sp;MSP[k]=sp;CT[k]=a}
const seen=(...ks)=>ks.some(k=>(S.found&&S.found[k])||inv(k));
const rodT=()=>hasTool('xrod')?4:hasTool('irod')?3:hasTool('crod')?2:1;
const R3=[['crod',{cubar:3,fiber:2},null,()=>found('rod')&&rodT()===1],
  ['irod',{febar:3},'crod',()=>rodT()===2&&seen('feore','febar')],
  ['xrod',{aubar:2,crystal:1},'irod',()=>rodT()===3&&seen('auore','aubar','crystal')]];
for(const r of R3){if(!RC.some(x=>x[0]===r[0])){RC.push(r);COST[r[0]]=r[1]}}
const K=a=>a[rodT()-1];
/* ปลาหายาก (เหล็กขึ้นไป) */
{const sf=startFish;startFish=function(wx,wy,water){const r=sf.apply(this,arguments);try{FISH._w=0;const t=rodT();
  if(FISH.st==='cast'&&t>=3&&Math.random()<(t>=4?.35:.25)){const night=light().phase==='night';
    const pool=FISHES.filter(f=>(f.w===water||(water==='marsh'&&f.w==='pond'))&&(!f.night||night)&&f.p<=20);if(pool.length)FISH.fish=pickW(pool.map(f=>[f,f.p]))}}catch(e){}return r}}
/* รอสั้นลง · เอ็นตึงช้าลง · ดึงเร็วขึ้น · คริสตัลได้ปลาเพิ่ม */
{const ft=fishTick;fishTick=function(dt){const st0=FISH.st,ten0=FISH.ten||0,pull0=FISH.pull||0,f0=FISH.fish;const r=ft.apply(this,arguments);
  try{const t=rodT();if(t<2&&!(st0==='reel'&&FISH.st==='idle'))return r;
    if(FISH.st==='wait'&&!FISH._w){FISH._w=1;FISH.t*=K([1,.75,.6,.5])}
    if(st0==='reel'&&FISH.st==='reel'){const dT=FISH.ten-ten0,dP=FISH.pull-pull0;if(dT>0)FISH.ten=ten0+dT*K([1,.85,.7,.6]);if(dP>0)FISH.pull=pull0+dP*K([1,1.1,1.2,1.3])}
    if(st0==='reel'&&FISH.st==='idle'&&pull0+.0001>=0&&FISH.pull>=1&&t>=4&&f0&&Math.random()<.25){setTimeout(()=>{try{gain(f0.id,P.x+6,P.y-14);toast(L('ได้อีกตัว!','Another one!'),1400)}catch(e){}},350)}}catch(e){}return r}}
/* ใช้แรงน้อยลง */
try{const EN=window.__g111.EN,et=EN.tool;EN.tool=g=>g==='rod'?K([1,.9,.8,.7]):et(g)}catch(e){}
window.__g126={RODS,rodT,R3};
}
