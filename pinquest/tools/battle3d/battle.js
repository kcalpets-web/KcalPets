(()=>{const T=THREE,$=s=>document.querySelector(s),V3=Rig.V3,E=Rig.EASE,MAN=location.hash==='#man',el=(h)=>{const d=document.createElement('div');d.innerHTML=h;return d.firstElementChild};
const st=Stage.build($('#c')),{R,sc,cam}=st,F=Stage.FX(st);
const P=new Rig.Actor(RIG_war,WAR),M=new Rig.Actor(RIG_mare,MARE);WAR.make(P);MARE.make(M);sc.add(P.root,M.root);M.root.scale.setScalar(1.16);
const X0=1.7,HOME={p:-X0,m:X0},YAW={p:1.12,m:-1.05},who=k=>k==='p'?P:M,oth=k=>k==='p'?'m':'p',sgn=k=>k==='p'?1:-1,tall=()=>innerWidth<innerHeight;
P.k='p';M.k='m';P.col='#58c8ff';M.col='#c34bff';
const place=()=>{for(const k of['p','m']){const a=who(k);a.root.position.set(HOME[k],0,0);a.root.rotation.set(0,YAW[k],0)}};place();
// ---------- เวลาในเกม ----------
let now=0,ts=1,shake=0,stop=0;const Ts=[],tw=[];let skip=false;
const wait=t=>new Promise(r=>Ts.push([now+t,r])),tween=(d,f,e='s')=>new Promise(r=>{tw.push({t0:now,d,f,e:E[e],r})});
// ---------- กล้อง ----------
let shot=null,shT=0,cp=new T.Vector3(0,1.4,8),ct=new T.Vector3(0,.8,0),cf=30,mixT=0,mixD=0,p0=new T.Vector3,t0=new T.Vector3,f0=30;
const SH={ // คืน [ตำแหน่ง, จุดมอง, มุมกว้าง]
 both:(t)=>{const w=tall()?0:Math.sin(t*.35)*.35;if(tall())return[[0,1.5,7.1],[0,.75,0],64];return[[w,1.12,7.0],[0,.66,0],26.5]},
 solo:(t,k)=>{const s=sgn(k),x=HOME[k],b=k==='m'?1.2:1,u=Math.max(0,who(k).B.hips.position.y-who(k).P.hips.y-.05)*.8;return[[x+s*(1.55-.1*Math.sin(t*.5)),1.0+.05*Math.sin(t*.4)+u,4.9*b],[x+s*.04,.54*b+u,0],30]},
 close:(t,k)=>{const s=sgn(k),x=HOME[k],b=k==='m'?1.14:1;const d=(tall()?3.0:2.5)-Math.min(.5,t*.55);return[[x+s*d*.72,.72*b,d*.82*b],[x,.84*b,0],32]},
 low:(t,k)=>{const s=sgn(k),x=HOME[k],b=k==='m'?1.15:1;return[[x+s*1.9,.28,(tall()?3.7:2.9)*b-t*.3],[x-s*.05,.8*b,0],34]},
 chase:(t,k)=>{const a=who(k).root.position.x,s=sgn(k);return[[a-s*1.5,.95,3.3],[a+s*.5,.62,0],38]},
 hit:(t,k)=>{const s=sgn(k),x=HOME[k]+(who(k).root.position.x-HOME[k])*.85,b=k==='m'?1.14:1;return tall()?[[x+s*1.25,.8,4.0*b-t*.25],[x+s*.2,.6*b,0],34]:[[x+s*1.15,.72,3.6*b-t*.25],[x+s*.5,.62*b,0],34]},
 face:(t,k)=>{const s=sgn(k),x=HOME[k],h=k==='m'?1.16:1;const d=1.75-Math.min(.45,t*.3);return[[x+s*d*.85,1.0*h,d*.75],[x+s*.05,(tall()?1.08:1.0)*h,0],tall()?42:36]},
 sweep:(t)=>{const a=-.9+t*.38;return[[Math.sin(a)*6.4,1.9-t*.25,Math.cos(a)*6.4],[0,.7,0],tall()?66:34]}};
function go(n,k,bl=0){shot=[n,k];shT=0;mixT=0;mixD=bl;p0.copy(cp);t0.copy(ct);f0=cf}
function camTick(dt){if(!shot)return;shT+=dt;mixT+=dt;const[a,b,f]=SH[shot[0]](shT,shot[1]),p=V3(a),q=V3(b);let fv=f;if(mixD&&mixT<mixD){const e=E.io(mixT/mixD);p.lerpVectors(p0,p,e);q.lerpVectors(t0,q,e);fv=f0+(f-f0)*e}cp.copy(p);ct.copy(q);cf=fv;cam.position.copy(p);if(shake>.002){const s=shake*.16;cam.position.x+=Math.sin(now*91)*s;cam.position.y+=Math.cos(now*77)*s;shake*=Math.exp(-dt*9)}cam.fov=fv;cam.lookAt(q);if(shake>.002)cam.rotateZ(Math.sin(now*63)*shake*.02);cam.updateProjectionMatrix();st.sky.position.copy(cam.position)}
// ---------- เสียงสังเคราะห์ ----------
let ac,mute=false;const snd=(k)=>{if(mute||!ac||MAN)return;const t=ac.currentTime,o=(f0,f1,d,v,ty='triangle',dl=0)=>{const a=ac.createOscillator(),g=ac.createGain();a.type=ty;a.frequency.setValueAtTime(f0,t+dl);a.frequency.exponentialRampToValueAtTime(Math.max(20,f1),t+dl+d);g.gain.setValueAtTime(v,t+dl);g.gain.exponentialRampToValueAtTime(.001,t+dl+d);a.connect(g).connect(ac.destination);a.start(t+dl);a.stop(t+dl+d)},n=(d,v,f,q=1,ty='bandpass',f2=f)=>{const b=ac.createBuffer(1,ac.sampleRate*d,ac.sampleRate),x=b.getChannelData(0);for(let i=0;i<x.length;i++)x[i]=Math.random()*2-1;const s=ac.createBufferSource(),l=ac.createBiquadFilter(),g=ac.createGain();s.buffer=b;l.type=ty;l.Q.value=q;l.frequency.setValueAtTime(f,t);l.frequency.exponentialRampToValueAtTime(f2,t+d);g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.001,t+d);s.connect(l).connect(g).connect(ac.destination);s.start(t)};
 ({tap(){o(520,780,.08,.12)},swing(){n(.22,.5,900,1.2,'bandpass',3400)},hit(){n(.2,.8,500,.7,'lowpass',90);o(170,45,.24,.55,'square')},big(){n(.5,1,900,.6,'lowpass',60);o(130,30,.5,.7,'square');o(900,120,.18,.2,'sawtooth')},clang(){o(1900,1500,.35,.16,'square');o(2870,2400,.28,.12);n(.08,.5,4000)},magic(){o(330,990,.5,.14,'sine');o(495,1485,.55,.1,'sine',.06);o(660,1980,.6,.08,'sine',.12)},roar(){o(130,52,.9,.4,'sawtooth');n(.9,.45,420,.8,'lowpass',110)},vs(){n(.35,.9,1600,.5,'lowpass',80);o(220,55,.45,.6,'square')},card(){n(.09,.35,2600,1)},win(){[523,659,784,1047].forEach((f,i)=>o(f,f,.3,.16,'triangle',i*.12))},lose(){[392,330,262,196].forEach((f,i)=>o(f,f*.98,.4,.16,'triangle',i*.2))}}[k]||(()=>{}))()};
// ---------- กติกาจริงของเกม ----------
const ATKN=['โจมตี','เวท','โจมตีคริ'],DEFN=['ป้องกัน','ป้องกันเวท','สวนกลับ'];let S,b;
function fresh0(){S=newGame({h:0,b:0,l:0,c:1},'war');S.lv=DEMO.lv;S.ap=(DEMO.lv-1)*4;spend(S,DEMO.put);S.wpn='sword2';for(const i of['sword2','shield2'])if(!S.own.includes(i))S.own.push(i);try{equip(S,'sword2');equip(S,'shield2')}catch(e){}S.hp=maxHp(S);S.fs=fresh();b=S.bt=newFoe('mare',DEMO.foe,DEMO.hpX);b.round=1}
const DEMO=window.DEMO={lv:15,put:{hp:18,at:18,df:14,mg:4,sp:2},foe:10,hpX:.8};
const nm={p:'นักรบ',m:'ไนท์แมร์'},fi=()=>({p:fighter(S),m:foeFighter(b)}),hp=()=>({p:[S.hp,maxHp(S)],m:[Math.max(0,b.hp),b.max]}),skn=k=>fi()[k].sks[0].n;
const rg=(a,d,x)=>{const v=[0,1].map(y=>Math.round(blow(a,d,x,y).dmg*(x===2?1/blow(a,d,x,y).c:1))).sort((p,q)=>p-q);return v[0]===v[1]?v[0]:v[0]+'–'+v[1]};
// ---------- หน้าจอ ----------
const IC={a0:'<path d="M20 4l-9 9-3-1-2 2 3 1-5 5 2 2 5-5 1 3 2-2-1-3 9-9V4z"/>',a1:'<path d="M12 2l2.6 6.6L21 11l-6.4 2.4L12 20l-2.6-6.6L3 11l6.4-2.4zM19 15l1 2.5 2.5 1-2.5 1L19 22l-1-2.5-2.5-1 2.5-1z"/>',a2:'<path d="M12 1l2.3 6.2L20 4l-2.400 6.100L24 12l-6.400 1.900L20 20l-5.700-3.200L12 23l-2.300-6.200L4 20l2.400-6.100L0 12l6.400-1.900L4 4l5.700 3.200z"/>',a3:'<path d="M13 1c1 5 6 7 6 13a7 7 0 0 1-14 0c0-3 2-5 3-7 0 2 1 3 2 3 2-2 1-6 3-9z"/>',d0:'<path d="M12 2l8 3v7c0 5-4 8-8 10-4-2-8-5-8-10V5z"/>',d1:'<path d="M12 2l8 3v7c0 5-4 8-8 10-4-2-8-5-8-10V5z"/><path fill="var(--bg)" d="M12 6l1.500 4 4 1.500-4 1.500L12 17l-1.500-4-4-1.500 4-1.500z"/>',d2:'<path d="M4 9l6-6v4h4c5 0 7 4 6 9-1-3-3-4-6-4h-4v4z"/><path d="M12 22l-3-4h6z" opacity=".7"/>'};
const svg=k=>`<svg viewBox="0 0 24 24" aria-hidden="true">${IC[k]}</svg>`;
const bar=k=>{const[h,m]=hp()[k],e=$('#b-'+k),w=h/m*100;e.querySelector('.fill').style.width=w+'%';e.querySelector('.lag').style.width=w+'%';e.querySelector('.num').textContent=`${h} / ${m}`;e.classList.toggle('low',w<30)};
function stats(){const f=fi();$('#stats').innerHTML=['at','df','mg','sp'].map(k=>`<i><b>${Math.round(f.p[k])}</b><em>${k.toUpperCase()}</em><b>${Math.round(f.m[k])}</b></i>`).join('');for(const k of['p','m'])$('#b-'+k+' .lv').innerHTML='<small>Lv</small>'+(k==='p'?S.lv:b.lv)}
const pop=(t,c='',d=1.1)=>{const e=el(`<div class="pop ${c}"><span>${t}</span></div>`);$('#fx').append(e);wait(d).then(()=>e.remove())};
const plate=(k,t,kind)=>{const e=el(`<div class="plate ${k} ${kind}"><b>${t}</b></div>`);$('#fx').append(e);wait(1.05).then(()=>e.remove())};
function num(k,v,c=''){const p=who(k).at('head',[0,.35,0]).project(cam),e=el(`<div class="num3 ${c}" style="left:${Math.min(84,Math.max(16,(p.x*.5+.5)*100))}%;top:${Math.min(70,Math.max(tall()?29:44,(-p.y*.5+.5)*100))}%">${(typeof v==='number'?String(v).split(''):[v]).map((x,i)=>`<i style="animation-delay:${i*.04}s">${x}</i>`).join('')}</div>`);$('#fx').append(e);wait(1.2).then(()=>e.remove())}
const flash=(c='#fff',d=.16)=>{const e=el(`<div class="flash" style="opacity:.55;background:${c}"></div>`);$('#fx').append(e);tween(d,t=>e.style.opacity=.55*(1-t),'l').then(()=>e.remove())};
const lines=(d=.7,c='')=>{const e=el(`<div class="lines ${c}"></div>`);$('#fx').append(e);wait(d).then(()=>e.remove())};
const ask=(h,cls)=>new Promise(r=>{const u=$('#ui');u.className=cls||'';u.innerHTML=h;u.querySelectorAll('[data-v]').forEach(q=>q.onclick=()=>{if(q.disabled||u.dataset.l)return;u.dataset.l=1;snd('tap');q.classList.add('sel');u.classList.add('out');wait(.22).then(()=>{u.innerHTML='';u.className='';delete u.dataset.l;r(+q.dataset.v)})})});
const menu=(at)=>{const f=fi(),A=[0,1,2,3].map(i=>{const w=at&&i===3?skWait(S.fs,3):0,n=at?i===3?skn('p'):ATKN[i]:DEFN[i],s=at?i===2?`โอกาส ${Math.round(critOf(f.p,f.m)*100)}% · ${rg(f.p,f.m,2)}`:w?`รออีก ${w} เทิร์น`:rg(f.p,f.m,i):['กันโจมตีปกติ','กันเวทและสกิล','สวนโจมตีคริ'][i];return!at&&i>2?'':`<button data-v="${i}" class="k${at?'a':'d'}${i}" ${w?'disabled':''}><span class="ic">${svg((at?'a':'d')+i)}</span><span class="tx"><b>${n}</b><small>${s}</small></span></button>`}).join('');
 return ask(`<div class="ttl ${at?'atk':'def'}">${at?'เลือกท่าโจมตี':'เลือกท่ารับ'}</div><div class="acts ${at?'':'three'}">${A}</div>`,'menu')};
// ---------- ท่าต่อสู้ ----------
const tipOf=(a)=>()=>a===P?[a.at('wpnR',[-.03,.1,.03]),a.at('wpnR',[a.H.tip[0]-a.H.bones.find(q=>q.n==='wpnR').at[0],a.H.tip[1]-a.H.bones.find(q=>q.n==='wpnR').at[1],a.H.tip[2]-a.H.bones.find(q=>q.n==='wpnR').at[2]])]:[a.at('wpnL',[0,0,.06]),a.at('wpnL',[.03,.0,.36])];
const mid=(k,y=.72)=>new T.Vector3(HOME[k]+sgn(k)*.18,y*(k==='m'?1.14:1),.12);
const move=(a,x,d,e='i')=>{const s=a.root.position.x;return tween(d,t=>a.root.position.x=s+(x-s)*t,e)},turn=(a,y,d)=>{const s=a.root.rotation.y;return tween(d,t=>a.root.rotation.y=s+(y-s)*t)};
const hitstop=t=>{stop=t};
async function swing(k,x,r){ // k ฝ่ายบุก x ท่า r ผล
 const A=who(k),d=oth(k),D=who(d),s=sgn(k),V=tall(),gy=r.y,nmx=x===3?skn(k):ATKN[x],near=HOME[d]-s*(k==='m'?1.22:.98),mag=x===1||(x===3&&k==='m'),bl=k==='p'?.96:.94;
 if(V)go('solo',k,.25);else go(x===0?'both':'low',k,.3);plate(k,nmx,'atk');
 const guardPose=()=>{D.play(['guard','ward','stance'][gy],{hold:true});if(gy===1&&!r.miss)F.dome(HOME[d],0,'#58c8ff',1.15)};
 if(mag){const nt=x===3;if(nt||V)await wait(.12);A.play(nt?'night':'cast',{hold:true});snd(nt?'roar':'magic');const hand=()=>k==='p'?tipOf(A)()[1]:A.at('wpnR').lerp(A.at('wpnL'),.5).add(new T.Vector3(s*.1,nt?.35:.05,0));F.magic(HOME[k],0,A.col,nt?2.6:1.9,1.15);F.charge(hand,A.col,.9,nt?1.3:.9);if(nt)lines(.9,'dark');go('low',k,.5);await wait(.95);
  A.play('throw',{hold:true});snd('swing');await wait(.1);const a=hand(),tg=mid(d);
  if(nt){flash('#3a0a55',.3);go(V?'hit':'both',d,V?0:.25);guardPose();F.magic(HOME[d],0,'#ff3b7a',2.4,1);await wait(.42);F.column(HOME[d],0,'#d23bff',.8)}
  else{if(V){F.orb(a,a.clone().add(new T.Vector3(s*2.2,.1,0)),A.col,.22,null);await wait(.2);go('hit',d);guardPose();const from=tg.clone().add(new T.Vector3(s*-2.1,.1,.1));F.orb(from,tg,A.col,.3,null);await wait(.3)}else{go('both',null,.25);guardPose();F.orb(a,tg,A.col,.42,null);await wait(.42)}}
 }else{
  if(x===3){lines(.8);F.magic(HOME[k],0,'#ffcf3a',2.2,.9);F.charge(()=>tipOf(A)()[1],'#ffcf3a',.55,1)}
  A.play(x===3?'ready':'wind',{hold:true});await wait(x===3?.62:.36);turn(A,s*Math.PI/2*bl,.12);
  const jump=x===2;
  if(x===3&&k==='p'){A.play('spin',{hold:true});F.arc(tipOf(A),'#ffb52e',.62,46);snd('swing');wait(.25).then(()=>snd('swing'));const m=move(A,near,.55,'io');if(V){await wait(.3);go('hit',d);guardPose()}else{go('hit',d,.35);guardPose()}await m;await wait(.21)}
  else if(jump){await wait(.05);A.play('jump',{hold:true});F.dust(HOME[k],0,6);const m=(async()=>{await wait(.18);await move(A,near,.42,'s')})();if(V){await wait(.42);go('hit',d);guardPose()}else{go('chase',k,.25);await wait(.34);go('hit',d,.2);guardPose()}await m;A.play('smash',{hold:true});F.arc(tipOf(A),'#ff5a4a',.2,26);snd('swing');await wait(.085)}
  else{A.play('run',{hold:true});F.dust(HOME[k],0,7,-s);snd('swing');const m=move(A,near,.34,'i');if(V){await wait(.2);go('hit',d);guardPose()}else{guardPose();go('hit',d,.4)}await m;A.play('slash',{hold:true});F.arc(tipOf(A),k==='p'?'#8fe0ff':'#ff5fa8',.2,26);snd('swing');await wait(.085)}}
 return{A,D,near,mag}}
async function trade3(x,k){ // ใช้ trade() ของเกมจริง
 const at=k==='p',r=trade(S,b,at?'atk':'def',x),d=oth(k),s=sgn(k);b.phase=at?'def':'atk';b.round++;const q={x:r.x,y:r.y,miss:r.miss,dmg:at?r.dB:r.dS,back:at?r.dS:r.dB};
 plateD(d,DEFN[q.y]);const c=await swing(k,q.x,q),{A,D,mag}=c;
 if(q.miss&&!r.counter){D.play('block');F.ring(mid(d),'#ffffff',1.1);await wait(.55);pop('คริพลาด!','blue')}
 else if(r.counter){snd('clang');F.burst(mid(d).add(new T.Vector3(s*-.35,.05,.1)),'#fff',.7);F.sparks(mid(d).add(new T.Vector3(s*-.35,0,.1)),'#ffe28a',18,4);hitstop(.12);shake=.7;await wait(.16);pop('สวนกลับ!','gold');if(tall())go('hit',k,.14);D.play(d==='p'?'slash':'slash',{speed:.95});F.arc(tipOf(D),'#ffd23a',.24,26);await wait(.1);snd('big');const p=c.A.root.position.clone();p.y=.8;p.z=.15;F.burst(p,'#ff8a2a',1.2);F.sparks(p,'#ffd23a',24,4.4);A.flash=1;A.play('hurt');hitstop(.1);shake=1.5;bar(k);num(k,q.back,'big');move(A,A.root.position.x-s*.4,.3,'o');await wait(.6)}
 else if(q.dmg<=0||r.right&&q.dmg<=0){D.play('block');snd('clang');F.ring(mid(d),'#8fe0ff',1.5);F.sparks(mid(d),'#bfeaff',14,3);shake=.5;num(d,'กันได้หมด','miss');await wait(.6)}
 else{const pw=Math.min(1,q.dmg/hp()[d][1]*3.2),big=r.crit||q.x===3,pt=mid(d);if(r.right){D.play('block');snd('clang');F.ring(pt,'#8fe0ff',1.5)}else{D.play('hurt');D.flash=1}snd(big?'big':'hit');F.burst(pt,mag?A.col:big?'#ff7a1f':'#ffd23a',(r.right?.65:.9)+(big?.5:0));F.sparks(pt,mag?A.col:'#ffe08a',r.right?12:big?34:20,big?5:3.6);if(big){F.ring(pt,'#fff',2.2,.45);flash('#fff',.14);F.dust(HOME[d],0,10,0,1.3)}hitstop(big?.13:.08);shake=(r.right?.5:1)+(big?.9:0);bar(d);num(d,q.dmg,big?'big':'');const back=s*(r.right?.12:.3+.25*pw);move(D,HOME[d]+back,.16,'o');if(r.crit)pop('คริติคอล!','red');else if(r.right)pop(mag?'กันเวทได้!':'กันได้!','blue');F.dust(HOME[d]+back*.5,0,5,s);await wait(.26);move(A,A.root.position.x-s*.55,.3,'o');await wait(big?.6:.38)}
 const dead=S.hp<=0?'p':b.hp<=0?'m':null;if(dead)return finish(dead);
 // กลับที่เดิม
 if(tall())await wait(.1);for(const z of['p','m']){const a=who(z);a.idle(.3);move(a,HOME[z],.32,'io');turn(a,YAW[z],.32)}go(tall()?'solo':'both',k==='p'?'m':'p',tall()?0:.4);await wait(.38);place();return true}
const plateD=(d,t)=>wait(tall()?.75:.35).then(()=>plate(d,t,'def'));
async function finish(d){const w=oth(d),D=who(d),W=who(w);ts=.35;D.play('die',{hold:true});snd('big');shake=1.4;go('hit',d,.15);await wait(.5);ts=1;if(d==='m'){for(let i=0;i<5;i++)wait(.25+i*.18).then(()=>F.sparks(D.at('spine'),i%2?'#c34bff':'#ff4a7a',16,2.4,-1.5))}await wait(1.15);W.idle(.1);W.root.position.x=HOME[w];W.root.rotation.y=YAW[w]*.55;$('#hud').classList.add('off');go('low',w);W.play('win',{hold:true});if(w==='p'){snd('win');F.magic(HOME.p,0,'#ffd23a',2.4,2);wait(.4).then(()=>{F.sparks(P.at('wpnR',[0,.5,0]),'#ffd23a',30,3.4);lines(.5)})}else{snd('roar');snd('lose')}
 await wait(.55);const e=el(`<div class="end ${w}"><b>${w==='p'?'ชนะ!':'พ่ายแพ้'}</b></div>`);$('#fx').append(e);await wait(1.1);await ask(`<button class="again" data-v="1">สู้อีกครั้ง</button>`,'single');e.remove();return false}
// ---------- ลำดับฉาก ----------
async function intro(){$('#hud').classList.add('off');place();P.idle(.01);M.idle(.01);go('sweep',null);await wait(1.5);go('face','m');await wait(.25);M.play('ready',{hold:true});snd('roar');await wait(.45);shake=1.1;lines(.7,'dark');F.sparks(M.at('spine'),'#ff4a7a',18,3,2);await wait(.85);go('low','p');P.play('ready');snd('swing');await wait(.34);F.burst(P.at('wpnR',[0,.5,0]),'#bfeaff',.4);await wait(.7);M.idle(.2);
 go('both',null);const e=el(`<div class="vs"><div class="vp"><b>${nm.p}</b><small>Lv.${S.lv}</small></div><div class="vm"><b>${nm.m}</b><small>Lv.${b.lv}</small></div><svg viewBox="0 0 200 200"><path d="M100 2l16 44 36-30-8 46 50-8-34 36 38 20-46 8 22 42-44-20-4 52-26-42-30 40 0-50-46 16 26-40-48-14 44-18-30-40 46 12-4-48 30 36z" fill="#e8324f" stroke="#2a1f3d" stroke-width="7" stroke-linejoin="round"/><path d="M100 32l10 30 24-18-4 32 34-4-24 24 26 14-32 6 14 28-30-14-2 34-18-28-20 26 0-34-30 10 18-26-32-10 30-12-20-26 30 8-2-32 20 24z" fill="#ffc21f"/><text x="100" y="126" text-anchor="middle">VS</text></svg></div>`);$('#fx').append(e);snd('vs');shake=1;await wait(1.25);e.classList.add('bye');await wait(.25);e.remove();$('#hud').classList.remove('off');
 const f=rnd(2);const c=await ask(`<div class="ttl">เลือกการ์ด 1 ใบ</div><div class="cards">${[0,1].map(i=>`<button data-v="${i}" aria-label="การ์ดใบที่ ${i+1}"><span class="in"><i class="bk"></i><i class="fr ${i===f?'atk':'def'}">${svg(i===f?'a0':'d0')}<b>${i===f?'โจมตี':'ป้องกัน'}</b></i></span></button>`).join('')}</div>`,'pickc');snd('card');const at=c===f;pop(at?'เริ่มด้วยการโจมตี':'เริ่มด้วยการป้องกัน',at?'red':'blue',1);await wait(.9);return at}
async function game(){for(;;){fresh0();stats();bar('p');bar('m');let at=await intro();b.phase=at?'atk':'def';for(;;){const k=at?'p':'m';go(tall()?'solo':'both',k,tall()?0:.35);place();$('#turn').textContent=`เทิร์นของ${nm[k]}`;$('#turn').className=k;$('#stats').className='on';const x=await menu(at);$('#turn').className=$('#stats').className='';if(!await trade3(x,k))break;at=!at}}}
// ---------- วนวาด ----------
function size(){const w=innerWidth,h=innerHeight;R.setPixelRatio(MAN?(window.DPR||1):Math.min(devicePixelRatio||1,2));R.setSize(w,h,false);cam.aspect=w/h;cam.updateProjectionMatrix()}addEventListener('resize',size);size();
function tick(rdt){const dt=rdt*ts;now+=rdt;for(let i=Ts.length-1;i>=0;i--)if(Ts[i][0]<=now){const r=Ts[i][1];Ts.splice(i,1);r()}
 for(let i=tw.length-1;i>=0;i--){const w=tw[i];if(w&&now>=w.t0){const k=Math.min(1,(now-w.t0)/w.d);w.f(w.e(k));if(k>=1){tw.splice(tw.indexOf(w),1);w.r()}}}
 const ad=stop>0?dt*.04:dt;stop-=rdt;P.update(ad);M.update(ad);F.tick(ad);camTick(rdt)}
let lt=0,slow=0;const loop=t=>{const d=Math.min(.05,(t-lt)/1000||.016);lt=t;tick(d);R.render(sc,cam);requestAnimationFrame(loop)};
$('#snd').onclick=()=>{mute=!mute;$('#snd').classList.toggle('m',mute);$('#snd').setAttribute('aria-pressed',mute)};addEventListener('pointerdown',()=>{if(!ac)try{ac=new(window.AudioContext||webkitAudioContext)()}catch(e){}if(ac&&ac.state==='suspended')ac.resume()});
window.B3={tick,render:()=>R.render(sc,cam),P,M,go,F,place,get S(){return S},get b(){return b},info:()=>R.info.render,swing,wait,nowT:()=>now};
$('#load').remove();game();if(!MAN)requestAnimationFrame(loop);else tick(0)})();
