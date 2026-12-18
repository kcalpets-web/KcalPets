
/* ===== a141 D3: ของแต่งรางวัลรายสัปดาห์ (m93) · ช่วยเพื่อนครบ 7 ครั้งในสัปดาห์ (วันที่ 1–7, 8–14 …) → ของแต่ง 1 ชิ้น หมุนเวียน 4 แบบ · O 109–112 ===== */
{
const ART={"sign":[".......k.k.......","......krkrk......","......krrrk......",".......krk.......","........k........",".......kbBk......",".....kkkkkkkkkk..",".....krwrrrrrrrk.",".....kRRRRRRRRRRk",".....kRRRRRRRRRk.",".....kkkkkkkkkk..",".......kbBk......","..kkkkkkkkkk.....",".kccwccccccck....","kCCCCCCCCCCCk....",".kCCCCCCCCCCk....","..kkkkkkkkkk.....",".......kbBk......",".....kkkkkkkkk...",".....kyhyyyyyyyk.",".....kYYYYYYYYYYk",".....kYYYYYYYYYk.",".....kkkkkkkkkk..",".......kbBk......",".......kbBk......","....g.kbbBBk.g...","...kgGknbbBkGgk..","....kkkkkkkkkk..."],"arch":["......kkkkkkkkkk.......","....kkgplgGgplgGkk.....","...kgGlgPgygGlpgGlk....","..kglpGgkkkkkkkkgPlgk..",".kGgyYkk........kkgygk.",".kglgk............kGlk.","kgPpgk............kpPgk","kgGlbk............kblGk","kbnbBk............kbnBk","kgyYbk............kbyYk","kbnbBk............kbnBk","kglGbk............kbglk","kbnbBk............kbnBk","kpPgbk............kbgpk","kbnbBk............kbnBk","kbnbBk............kbnBk","kgylbk............kblyk","kbnbBk............kbnBk","kbnbBk............kbnBk","kbnbBk............kbnBk","kBBBBk............kBBBk","kkkkkk............kkkkk"],"gifts":["......kk.kk......",".....kPpkpPk.....","......kkPkk......","....kkkkPkkkk....","....kuwuPuuuk....","....kuuuPuuuk....","....kPPPPPPPk....","....kUUUPUUUk....","..kkkkkkkkkkkkk..","..kcwcccrccccck..","..kcccccrccccck..","..krrrrrrrrrrrk..","..kCCCCCrCCCCCk..","kkkkkkkkkkkkkkkkk","kyhyyyyykyyyyhyyk","kyyyyyyykyyyyyyyk","kGGGGGGGkGGGGGGGk","kyyyyyyykYYYYYYYk","kYYYYYYYkYYYYYYYk","kkkkkkkkkkkkkkkkk"],"lant":["..kk...............",".kbBkkkkkkkkkkkkk..",".kbBk...k.....k..k.",".kbBk..kRk...kYk.k.",".kbBk.krrrk.kyyYkk.",".kbBk.krwrk.kyhYk..",".kbBk.krrRk.kyyYk..",".kbBk..kRk...kYk...",".kbBk...k.....k....",".kbBk..........k...",".kbBk.........kPk..",".kbBk........kppPk.",".kbBk........kpwPk.",".kbBk........kppPk.",".kbBk.........kPk..",".kbBk..........k...",".kbBk..............",".kbBk..............",".kbBk..............",".kbBk..............",".kbBk..............","gkbBkg.............","kbbBBk.............","kkkkkk............."]};
const WD=[['wsign',109,'ป้ายบอกทางเพื่อน','Friendship signpost',1],['warch',110,'ซุ้มดอกไม้','Flower arch',0],['wgift',111,'กองกล่องของขวัญ','Gift pile',1],['wlant',112,'เสาโคมกระดาษ','Paper lantern post',1]];
const AK={wsign:'sign',warch:'arch',wgift:'gifts',wlant:'lant'},WS={},WO={},WN={};
for(const [t,o,th,en,blk] of WD){const id='k_'+t;WS[t]=spr(ART[AK[t]],PAL);WO[t]=o;WN[t]=[th,en];
  KIT[id]={t,n:1,th,en,need:{},use:['รางวัลเมื่อช่วยเพื่อนครบ 7 ครั้งในสัปดาห์','A reward for helping friends 7 times in a week']};KITT[t]=id;KITO[o]=t;if(blk)BLOCK[o]=1;
  MAT[id]=Object.assign(MAT[id]||{},{id,th,en,cat:'kit',kit:1});MSP[id]=WS[t];SP['t_'+t]=WS[t];
  if(!TOOLS.some(x=>x.id===t))TOOLS.splice(TOOLS.findIndex(t2=>t2.id==='erase'),0,{id:t,th,en,need:id});TOOLC[t]='#ffa6c4';MCOL[o]='#d9a86c'}
{const a9=applyTool;applyTool=function(tool,x,y,st){if(!WO[tool])return a9.apply(this,arguments);
  if(!PM.place||!inb(x,y)||kitN(tool)<1)return false;const i=x+y*MW;if(st.has(i))return false;const m=MAP[i],o=OBJ[i];
  if(m===SEA||m===WATER||(o&&!GRASSO(o)&&o!==O_DECK)||isFace(x,y))return false;st.set(i,[MAP[i],HGT[i],OBJ[i]]);OBJ[i]=WO[tool];
  S.kit[tool]--;const kd=st.kd||(st.kd={});kd[tool]=(kd[tool]||0)-1;return true}}
{const d11=drawObj11;drawObj11=function(x,y,o,list,Lt){if(o<109||o>112)return d11.apply(this,arguments);const t=KITO[o],s=WS[t],X=x*TS+8,Y=y*TS;
  list.push([Y+12,()=>{castShadow(X,Y+14,Math.min(18,s.width-2),3,Lt);ds(s,X,Y+15);
    if(o===112&&Lt.dark>.15){for(const [dx,dy,c] of [[3,-21,'255,120,110'],[7,-21,'255,215,94'],[7,-12,'255,166,196']]){g.fillStyle=`rgba(${c},${Math.min(.45,Lt.dark*.55)})`;g.beginPath();g.arc(X+dx,Y+15+dy,5,0,7);g.fill()}}}])}}
// รางวัลรายสัปดาห์
const nextT=()=>{const r=S.rq||{};return WD[(r.wr||0)%WD.length][0]};
window.__wkNext=()=>{try{const t=nextT();return {t,img:bigURL(WS[t],1),nm:L(...WN[t])}}catch(e){return null}};
window.__wkReward=function(){const r=S.rq;if(!r)return;const t=nextT();r.wr=(r.wr||0)+1;S.kit=S.kit||{};S.kit[t]=(S.kit[t]||0)+1;S.found=S.found||{};S.found['k_'+t]=1;try{$('ptools').dataset.built=''}catch(e){}
  sfx('found');save();const show=()=>{if(dlgOpen||CUT.on)return setTimeout(show,800);
    dialog(`<div class="letter"><img src="${bigURL(WS[t],5)}" alt=""><b>${L(...WN[t])}</b><p>${L('ช่วยเพื่อนครบ 7 ครั้งในสัปดาห์นี้แล้ว! เพื่อน ๆ ฝากของแต่งชิ้นนี้มาขอบคุณ','You helped friends 7 times this week! They sent this decoration as thanks')}</p><p><small>${L('วางได้จากโหมดวางของ (กระเป๋า › ของวางได้)','Place it from place mode (Bag › Placeable)')}</small></p></div>`,[[t2('ok'),'w',null],[L('วางเลย','Place it'),'y',()=>placeMode(t)]])};show()};
const t2=k=>t(k);
{const se=strokeEnd;strokeEnd=function(c){const tool=PM.tool,st=PM.stroke;se.apply(this,arguments);if(PM.place&&WO[tool]&&st&&st.kd&&st.kd[tool])toast(L('วางของแต่งแล้ว!','Decoration placed!'),1800)}}
window.__g141={WD,WS,WO,nextT,reward:()=>window.__wkReward(),put:(t,dx,dy)=>{const x=Math.round(P.x/TS)+dx,y=Math.round(P.y/TS)+dy,i=x+y*MW;OBJ[i]=WO[t]||__g131.TRO[t];return [x,y]},pos:()=>[Math.round(P.x/TS),Math.round(P.y/TS)]};
}
