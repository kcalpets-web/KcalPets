// แผนที่ทั้งหมด · useMap(ชื่อ) สลับแผนที่ที่กำลังเล่น · เขตในไลท์ทาวน์บวก 6 เพื่อใช้ตาราง ZONE_MON และฉากต่อสู้ร่วมกับเกาะ
const ZONE_NAME=['ทุ่งหญ้า','ป่าสน','ทะเลทราย','ป่าเห็ด','แดนหิมะ','ชายหาด','ไลท์ทาวน์','สุสาน','ใต้ปราสาท','ห้องหัวใจแห่งแสง'];
const MAPS={
 isle:{...ISLE,pins:ISLE_PINS,img:'isle',rows:2,mon:'yak',sea:'#2493c4',labels:[],goal:'เดินทางจากเรือไปปราสาทเหนือสุดของเกาะแล้วล้มยักษ์',win:'ล้มยักษ์เฝ้าประตูได้'},
 town:{...TOWN,pins:TOWN.pins.map(p=>[p[0],p[1],p[2],p[3]+6]),img:'town',rows:3,mon:'shade',sea:'#241d33',secret:72,goal:'เดินจากประตูทิศเหนือ ผ่านเมือง ลงใต้ปราสาท ไปให้ถึงห้องหัวใจแห่งแสง',win:'ล้มเงาอัศวินดำได้',
  labels:LABELS}};
let MAP,START,BOSS,ROADS,PINS,NEAR,DIST;
function useMap(k){if(MAP===MAPS[k])return;MAP=MAPS[k];({start:START,boss:BOSS,roads:ROADS,pins:PINS}=MAP);
 NEAR=PINS.map((_,i)=>ROADS.flatMap(([a,b])=>a===i?[b]:b===i?[a]:[]));
 DIST=PINS.map(()=>99);DIST[BOSS]=0;const q=[BOSS];while(q.length){const x=q.shift();for(const y of NEAR[x])if(DIST[y]===99){DIST[y]=DIST[x]+1;q.push(y)}}
 if(typeof document!=='undefined')drawMap()}
