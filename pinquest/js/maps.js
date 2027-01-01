// แผนที่ทั้งหมด · useMap(ชื่อ) สลับแผนที่ที่กำลังเล่น · เขต 0–5 เกาะ · 6 ขึ้นไป เอิร์ทแลน
const ZONE_NAME=['ทุ่งหญ้า','ป่าสน','ทะเลทราย','ป่าเห็ด','แดนหิมะ','ชายหาด','ไลท์ทาวน์','สุสาน','','ห้องหัวใจแห่งแสง','ลูโทเนีย','วาดู','ทาร์','ทูได','นาคาคูคู','วาเนญ่า','สะพานวาเนญ่า','ปราสาทวาเนญ่า','ป่าลูโทเนีย','ทุ่งลูโทเนีย','ป่าลึกลูโทเนีย','ลานต้นไม้ยักษ์','พระราชวังนาคาคูคู','ทุ่งหิมะวาดู','น้ำแข็งวาดู','เชิงเขาวาดู','ปราสาทวาดู','ทะเลทรายทาร์','ตลาดทาร์','เมืองทาร์','ปราสาททาร์'];
// ชื่อบนแผนที่ [x,y,ชื่อ]
const LABELS=[[4300,8310,'ไลท์ทาวน์'],[4860,5090,'ลูโทเนีย'],[4330,3010,'วาดู'],[7420,3650,'ทาร์'],[6930,12330,'ทูได'],[2010,12200,'นาคาคูคู'],[1060,7720,'วาเนญ่า']];
const isleImg=()=>`<div class="tiles">${[0,1,2,3].map(i=>`<img src="img/isle-${i}.webp" alt="" draggable="false">`).join('')}</div>`;
const MAPS={
 isle:{...ISLE,pins:ISLE_PINS,mon:'yak',sea:'#2493c4',labels:[],bg:isleImg,goal:'เดินทางจากเรือไปปราสาทเหนือสุดของเกาะแล้วล้มยักษ์',win:'ล้มยักษ์เฝ้าประตูได้'},
 // tile = ภาพแผ่นละกี่หน่วย โหลดเฉพาะแผ่นที่มองเห็น (ดู drawTiles ใน ui.js)
 earth:{...EARTH,start:EARTH.pins.findIndex(p=>p[2]==='s'),boss:EARTH.pins.findIndex(p=>p[2]==='b'),dark:1,tile:1075,mon:'mare',bossZone:9,sea:'#0d1420',labels:LABELS,bg:()=>'<img class="base" src="img/earth/base.webp" alt="" draggable="false"><div id="tl"></div>',goal:'เริ่มที่ประตูเมืองไลท์ทาวน์ เดินได้ทั่วเอิร์ทแลนทั้งเจ็ดอาณาจักร เก็บเลเวลให้พร้อม แล้วเข้าปราสาทไลท์ทาวน์ไปล้มไนท์แมร์',win:'ล้มไนท์แมร์ได้'}};
let MK,DRAWN,MAP,START,BOSS,ROADS,PINS,NEAR,DIST;
// quiet = สลับเฉพาะกติกา ไม่วาด (คิดตาของบอทที่อยู่คนละเมือง) · offView = กติกากับภาพบนจอเป็นคนละเมือง
const offView=()=>MK!==DRAWN;
function useMap(k,quiet){if(MAP!==MAPS[k])setMap(k);if(!quiet&&DRAWN!==k&&typeof document!=='undefined'){DRAWN=k;drawMap();if(W3.show)W3.show(!!MAP.d3)}}
function setMap(k){MK=k;MAP=MAPS[k];({start:START,boss:BOSS,roads:ROADS,pins:PINS}=MAP);
 NEAR=PINS.map(()=>[]);for(const[a,b]of ROADS){NEAR[a].push(b);NEAR[b].push(a)}
 DIST=PINS.map(()=>99);DIST[BOSS]=0;const q=[BOSS];while(q.length){const x=q.shift();for(const y of NEAR[x])if(DIST[y]===99){DIST[y]=DIST[x]+1;q.push(y)}}}
