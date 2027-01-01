// "!" บนแผนที่ (ผู้ออกแบบสั่ง v0.39 · Story เล่นคนเดียว): เหลือง = มีเควสใหม่ ฟ้า = จุดที่ต้องไปทำ เขียว = กลับมารับรางวัล
// คนให้เควสอาชีพ (เรโน่ ราฟท์ ???) โผล่ตามทางเดิน เดินไปถึงแล้วเด้งขึ้นมาคุย ผู้เล่นเลือกรับหรือปฏิเสธ · G.qm={k เมือง, p หมุด} · S.qn = โผล่อีกครั้งเมื่อถึงครึ่งวันที่เท่าไร (หลังปฏิเสธ)
const qWait=S=>!!qNow(S)&&(!S.q.s||qDone(S)),qAtPin=(G,S)=>!!(G.one&&G.qm&&G.qm.k===G.map&&G.qm.p===S.pos&&qWait(S));
// โผล่ในจอที่มองเห็นก่อน (ไม่มีจอ = ตอนทดสอบ)
const qSee=i=>{if(typeof W3==='undefined'||!W3.xy||typeof innerWidth==='undefined')return false;const[x,y,f]=W3.xy(i);return f&&x>30&&x<innerWidth-30&&y>110&&y<innerHeight-240};
function qSpawn(G,S){const q=qNow(S);if(!G.one||!q){G.qm=null;return}
 // เบาะแสหมดแล้ว เควสล้มปีศาจเฝ้าเบาะแสทำไม่ได้ เปลี่ยนเป็นล้มมอนตอนกลางคืน
 if(G.clue>=CLUES&&S.q.m!=='p'&&/เบาะแส/.test(q.t)&&!qDone(S)&&QUEST[S.cls].p)S.q={...S.q,m:'p',c:0};
 if(S.q.s)delete S.q.h;else S.q.h=1;   // ยังไม่รับ = ไม่นับ
 if(!qWait(S)||S.qn&&G.round<S.qn){G.qm=null;return}S.qn=0;
 if(G.qm&&G.qm.k===G.map&&plain(G,G.qm.p)&&!G.fights[G.qm.p]&&!G.dark.includes(G.qm.p))return;
 const d=stepsFrom(S.pos),f=(G.fixes||[]).filter(f=>f.k===G.map).map(f=>f.p),ok=PINS.map((_,i)=>i).filter(i=>d[i]>0&&d[i]<99&&plain(G,i)&&!G.fights[i]&&!G.dark.includes(i)&&!f.includes(i)),near=ok.filter(i=>d[i]>1&&d[i]<7),see=ok.filter(i=>d[i]<7&&qSee(i)),p=pick(see.length?see:near.length?near:ok);G.qm=p==null?null:{k:G.map,p}}
const qTake=S=>{if(!qNow(S)||S.q.s)return false;S.q.s=1;S.q.c=0;delete S.q.h;return true},qNo=(G,S)=>{S.qn=G.round+2;G.qm=null};
// เป้าหมายที่รับไว้แล้วเท่านั้น (เนื้อเรื่องนับว่ารับแล้ว)
const goalsOn=(G,S)=>goalsOf(G,S).filter(g=>g.on);
function marksOf(G,S){const M={},w={y:1,b:0,g:2},put=(p,c,id)=>{if(p==null||p===S.pos)return;const o=M[p];if(!o||w[c]>w[o.c])M[p]={c,id:o&&o.id===S.goal?o.id:id}};
 for(const g of goalsOf(G,S)){if(!g.on&&g.k&&g.k!==G.map)continue;const away=g.k&&g.k!==G.map;put(goalPin1(G,S,g),!g.on?'y':g.ok&&!away?'g':'b',g.id)}return M}
