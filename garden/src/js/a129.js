/* ===== a129 · ผักเหี่ยวเฉาก่อนตาย (m84) · ไม่รด 1 เช้า = ปกติ (มีหยดน้ำเตือน) · 2 เช้า = เหี่ยว ใบตก สีเหลือง (รดวันนี้ฟื้น) · 3 เช้า = ตาย ต้นแห้งล้มสีน้ำตาล
   เช้าวันใหม่: แจ้งจำนวนต้นที่เหี่ยว/ตาย ===== */
{
const WP={s:'#7d7a2e',l:'#c9bf4e',L:'#ece07e',d:'#5f5a24',b:'#b87a3e'};
const W1=spr(["....sss..","...s...s.",".l.s...lb","ll.s...lL","b..s....l","...s.....","..dsd...."],WP);
const W2=spr(["............",".....ss.....","..bls..slb..",".lLls..slLl.","lLl.ls.sl.lL","bl..lsssl..b","l..llsssll.d","..dllddlldd.","..dddddddd.."],WP);
const DP={B:'#e6cc8a',b:'#c49c5c',d:'#8a6a3c',s:'#d8b46c'};
const DEAD=spr(["....b.......","...bB...b...","..bBb..bBb..",".bBbbsbbBbb.","bbddddddddbb",".dddddddddd."],DP);
const wilt=c=>!c.dead&&!c.w&&c.st>0&&c.st<3&&(c.dry||0)>=2;
{const dc=drawCrops;drawCrops=function(){if(SCN!=='home'||!S.crops)return dc.apply(this,arguments);const all=S.crops,keep={},mine=[];
  for(const k in all){const c=all[k];if(c&&(c.dead||wilt(c)))mine.push(k);else keep[k]=c}
  if(!mine.length)return dc.apply(this,arguments);
  S.crops=keep;try{dc.apply(this,arguments)}finally{S.crops=all}
  for(const k of mine){const c=all[k],i=+k,X=(i%MW)*TS,Y=((i/MW)|0)*TS;if(!inView(X,Y,16))continue;
    g.fillStyle='rgba(60,40,20,.22)';g.fillRect(X+3,Y+12,10,2);
    if(c.dead){ds(DEAD,X+8,Y+13);continue}
    const sw=Math.sin(T*.9+i)>.85?1:0;ds(c.st===1?W1:W2,X+8+sw,Y+13);
    if(((T+i*.3)%2)<1.2){g.fillStyle='#79cff2';g.fillRect(X+12,Y+1,2,3);g.fillRect(X+13,Y,1,1);g.fillStyle='#3d86c6';g.fillRect(X+13,Y+3,1,1)}}}}
/* เช้าวันใหม่: บอกว่ามีต้นเหี่ยว/ตายกี่ต้น */
{const ct=cropTick;cropTick=function(){const di=dawnIdx(),fresh=S&&S.cday!==undefined&&di>S.cday;let d0=0;if(fresh)for(const k in S.crops||{})if(S.crops[k].dead)d0++;
  const r=ct.apply(this,arguments);
  if(fresh){let w=0,d1=0;for(const k in S.crops||{}){const c=S.crops[k];if(c.dead)d1++;else if(wilt(c))w++}const nd=d1-d0;
    const m=[];if(w)m.push(L(`ผักเริ่มเหี่ยวเฉา ${w} ต้น · รดน้ำวันนี้ ไม่อย่างนั้นพรุ่งนี้จะตาย`,`${w} crop${w>1?'s are':' is'} wilting · water today or ${w>1?'they':'it'} will die tomorrow`));
    if(nd>0)m.push(L(`ผักตาย ${nd} ต้น · แตะเพื่อถอนทิ้ง`,`${nd} crop${nd>1?'s':''} died · tap to clear`));
    if(m.length)setTimeout(()=>toast(m.join(' · '),4200),1500)}
  return r}}
window.__g129={W1,W2,DEAD,wilt,paint:(a,b,c,d)=>paintRegion(a,b,c,d),tick:()=>cropTick(0),di:()=>dawnIdx()};
}
