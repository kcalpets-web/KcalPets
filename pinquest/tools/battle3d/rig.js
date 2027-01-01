// โหลดโมเดลมีกระดูก + ท่าทาง (คีย์เฟรม + IK แขนขา) · ตัวหัน +Z ในแกนตัวเอง
const Rig=(()=>{const T=THREE,V3=(a)=>new T.Vector3(...a),Q=()=>new T.Quaternion();
const LOOK={ // ปรับสีให้สดขึ้นเฉพาะในฉากนี้ (ค่าจากโมเดลมืดเพราะทำไว้ถ่ายภาพนิ่ง)
 dsteel:{c:0x5b6b8c,r:.42,m:.75},steel:{c:0xdfe8f5,r:.28,m:.8},gold:{c:0xffc23a,r:.3,m:.8},leather:{c:0x8a4b25,r:.7},red:{c:0xe3202c,r:.8},woodb:{c:0xa8692f,r:.7},dark:{c:0x05060a,r:.9},
 hide:{c:0x3a2d52,r:.55},plate:{c:0x4d4a72,r:.34,m:.75},claw:{c:0xe9d9b8,r:.4},memb:{c:0x8f1240,r:.7},blood:{c:0xff2a2f,r:.35,m:.3,e:.35},blade:{c:0xeaf2ff,r:.18,m:.85},ember:{c:0xff5a14,r:.5,e:2.2}};
function mat(name,g,rim){const k=name.split('|')[0],l=LOOK[k]||{},c=l.c!=null?new T.Color(l.c):new T.Color(...g.c);
 const m=new T.MeshStandardMaterial({color:c,roughness:l.r??g.r,metalness:l.m??0,vertexColors:true,envMapIntensity:1,side:k==='memb'||k==='red'?T.DoubleSide:T.FrontSide});
 if(l.e){m.emissive=c.clone();m.emissiveIntensity=l.e}m.userData={u:{flash:{value:0},fc:{value:new T.Color(1,1,1)},rim:{value:new T.Color(rim)}}};
 m.onBeforeCompile=s=>{Object.assign(s.uniforms,{uFlash:m.userData.u.flash,uFc:m.userData.u.fc,uRim:m.userData.u.rim});s.fragmentShader='uniform float uFlash;uniform vec3 uFc,uRim;\n'+s.fragmentShader.replace('#include <opaque_fragment>',`float fr=pow(1.-clamp(dot(normalize(normal),normalize(vViewPosition)),0.,1.),3.);outgoingLight+=uRim*fr*.75;outgoingLight=mix(outgoingLight,uFc,uFlash);\n#include <opaque_fragment>`)};return m}
function load(b64,rim){const s=atob(b64),u=new Uint8Array(s.length);for(let i=0;i<s.length;i++)u[i]=s.charCodeAt(i);const n=new DataView(u.buffer).getUint32(0,true),H=JSON.parse(new TextDecoder().decode(u.subarray(4,4+n))),at=4+n,buf=u.buffer.slice(at);
 const bones=H.bones.map(b=>{const o=new T.Bone();o.name=b.n;return o}),at3=H.bones.map(b=>V3(b.at));H.bones.forEach((b,i)=>{bones[i].position.copy(at3[i]);if(b.p>=0){bones[i].position.sub(at3[b.p]);bones[b.p].add(bones[i])}});
 const root=new T.Group(),body=new T.Group();root.add(body);body.add(bones[0]);root.updateMatrixWorld(true);const sk=new T.Skeleton(bones);
 const mats=[];for(const g of H.groups){const q=new Int16Array(buf,g.off[0],g.n*3),p=new Float32Array(g.n*3),ao=new Uint8Array(buf,g.off[2],g.n*4),c=new Float32Array(g.n*3);for(let i=0;i<p.length;i++)p[i]=q[i]*H.scale;for(let i=0;i<g.n;i++)c[i*3]=c[i*3+1]=c[i*3+2]=.3+.7*Math.pow(ao[i*4]/255,1.2);
  const G=new T.BufferGeometry();G.setAttribute('position',new T.BufferAttribute(p,3));G.setAttribute('normal',new T.BufferAttribute(new Int8Array(buf,g.off[1],g.n*4),4,true));G.attributes.normal=(()=>{const a=new Int8Array(buf,g.off[1],g.n*4),o=new Float32Array(g.n*3);for(let i=0;i<g.n;i++)for(let k=0;k<3;k++)o[i*3+k]=a[i*4+k]/127;return new T.BufferAttribute(o,3)})();
  G.setAttribute('color',new T.BufferAttribute(c,3));G.setAttribute('skinIndex',new T.BufferAttribute(new Uint8Array(buf,g.off[3],g.n*4),4));G.setAttribute('skinWeight',new T.BufferAttribute(new Uint8Array(buf,g.off[4],g.n*4),4,true));G.setIndex(new T.BufferAttribute(g.big?new Uint32Array(buf,g.off[5],g.i):new Uint16Array(buf,g.off[5],g.i),1));
  const m=mat(g.name,g,rim),me=new T.SkinnedMesh(G,m);mats.push(m);me.castShadow=true;me.receiveShadow=true;me.frustumCulled=false;body.add(me);me.bind(sk,new T.Matrix4())}
 const B={};H.bones.forEach((b,i)=>B[b.n]=bones[i]);const P=Object.fromEntries(H.bones.map((b,i)=>[b.n,at3[i]]));return{root,body,B,P,H,mats}}
const basis=(x,n)=>{const X=x.clone().normalize(),N=n.clone().addScaledVector(X,-n.dot(X)).normalize(),Y=N.clone().cross(X);return Q().setFromRotationMatrix(new T.Matrix4().makeBasis(X,Y,N))};
// แขน/ขาสองท่อน: a,b,c จุดพัก · t เป้า · hint ทิศงอ → มุมท่อนบน/ล่างในแกนของแม่
function ik(a,b,c,t,hint){const l1=a.distanceTo(b),l2=b.distanceTo(c),d=t.clone().sub(a);let L=d.length();d.normalize();const mx=(l1+l2)*.995;if(L>mx)L=mx;const mn=Math.abs(l1-l2)+.02;if(L<mn)L=mn;
 const h=hint.clone().addScaledVector(d,-hint.dot(d)).normalize(),x=(l1*l1-l2*l2+L*L)/(2*L),y=Math.sqrt(Math.max(0,l1*l1-x*x)),e=a.clone().addScaledVector(d,x).addScaledVector(h,y),w=a.clone().addScaledVector(d,L);
 const n0=c.clone().sub(a).cross(b.clone().sub(a)),n1=d.clone().cross(h);if(n0.lengthSq()<1e-7)n0.set(1,0,0);
 const q1=basis(e.clone().sub(a),n1).multiply(basis(b.clone().sub(a),n0).invert()),q2=basis(w.clone().sub(e),n1).multiply(basis(c.clone().sub(b),n0).invert());return[q1,q2]}
const EASE={l:x=>x,o:x=>1-(1-x)**3,i:x=>x**3,io:x=>x<.5?4*x**3:1-(-2*x+2)**3/2,b:x=>1+2.4*(x-1)**3+1.4*(x-1)**2,s:x=>x*x*(3-2*x)};
const mix=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t);
class Actor{constructor(b64,o){Object.assign(this,load(b64,o.rim));Object.assign(this,o);this.t=0;this.ct=0;this.cur={...this.base};this.from=this.cur;this.clip=null;this.cape=[0,0];this.vel=0;this.px=null;this.flash=0;this.root.updateMatrixWorld(true)}
 play(n,o={}){this.from={...this.cur};this.clip=this.clips[n];this.cn=n;this.ct=0;this.sp=o.speed||1;this.hold=!!o.hold;return this.clip[this.clip.length-1][0]/this.sp}
 idle(t=.35){this.from={...this.cur};this.clip=null;this.ct=0;this.bt=t}
 sample(dt){this.t+=dt;this.ct+=dt*(this.clip?this.sp:1);const I=this.idlePose(this.t);let p;
  if(!this.clip){const k=Math.min(1,this.ct/(this.bt||.35)),e=EASE.s(k);p={};for(const f in I)p[f]=mix(this.from[f]||I[f],I[f],e)}
  else{const K=this.clip,end=K[K.length-1][0];if(this.ct>=end&&!this.hold){this.idle();return this.sample(0)}let i=0;while(i<K.length-1&&this.ct>K[i][0])i++;const b=K[i],a=i?K[i-1]:null,t0=a?a[0]:0,k=Math.min(1,Math.max(0,(this.ct-t0)/Math.max(.001,b[0]-t0))),e=EASE[b[2]||'s'](k);p={};const full=j=>{const r={...I};for(let q=0;q<=j;q++)Object.assign(r,K[q][1]);return r},A=a?full(i-1):this.from,B=full(i);for(const f in I)p[f]=mix(A[f]||I[f],B[f],e)}
  return this.cur=p}
 update(dt){const p=this.sample(dt),B=this.B,P=this.P,eu=a=>Q().setFromEuler(new T.Euler(a[0],a[1],a[2],'YXZ'));
  B.hips.position.copy(P.hips).add(V3(p.h));B.hips.quaternion.copy(eu(p.hr));B.spine.quaternion.copy(eu(p.sr));B.head.quaternion.copy(eu(p.he));
  const arm=(s,t,wd)=>{const A=P['arm'+s],F=P['fore'+s],W=P['wpn'+s],sg=s==='R'?-1:1,[q1,q2]=ik(A,F,W,V3(t),new T.Vector3(sg*.8,-.55,-.45));B['arm'+s].quaternion.copy(q1);B['fore'+s].quaternion.copy(q1.clone().invert().multiply(q2));
   const w=B['wpn'+s];if(wd&&(wd[0]||wd[1]||wd[2])){const r=this.rest[s],q=Q().setFromUnitVectors(r,V3(wd).normalize());if(wd[3])q.premultiply(Q().setFromAxisAngle(V3(wd).normalize(),wd[3]));w.quaternion.copy(q2.clone().invert().multiply(q))}else w.quaternion.identity()};
  arm('R',p.R,p.wd);arm('L',p.L,p.ld);
  const hq=B.hips.quaternion.clone().invert(),leg=(s,i,f)=>{const a=P['thigh'+s],k=P['shin'+s],c=V3(this.H.foot[i]),t=c.clone().add(V3(f)).sub(B.hips.position).applyQuaternion(hq).add(P.hips),sg=s==='R'?-1:1,[q1,q2]=ik(a,k,c,t,new T.Vector3(sg*.35,.1,1));B['thigh'+s].quaternion.copy(q1);B['shin'+s].quaternion.copy(q1.clone().invert().multiply(q2))};leg('R',0,p.fr);leg('L',1,p.fl);
  // ผ้าคลุม/ปีก ตามความเร็ว
  const x=this.root.position.x*Math.sin(this.root.rotation.y)+this.root.position.z*Math.cos(this.root.rotation.y),v=this.px==null||!dt?0:(x-this.px)/dt;this.px=x;if(dt){const k=1-Math.exp(-dt*9),tg=Math.max(-.5,Math.min(1.25,v*.28))+Math.sin(this.t*2.1)*.04+(p.cp?p.cp[0]:0);this.cape[0]+=(tg-this.cape[0])*k;this.cape[1]+=(this.cape[0]*.7+Math.sin(this.t*2.1-1)*.06-this.cape[1])*k*.7}
  B.cape1.rotation.x=this.cape[0]*.75;B.cape2.rotation.x=this.cape[1]*.7;if(p.wg){const[o,l]=p.wg;B.wingR.rotation.set(l*.3,o,l);B.wingL.rotation.set(l*.3,-o,-l)}
  this.flash=Math.max(0,this.flash-dt*9);for(const m of this.mats)m.userData.u.flash.value=this.flash*.6}
 hit(c=0xffffff){this.flash=1;for(const m of this.mats)m.userData.u.fc.value.set(c)}
 at(b,o){const v=o?V3(o):new T.Vector3();this.root.updateMatrixWorld(true);return this.B[b].localToWorld(v)}}
return{Actor,EASE,V3}})();
