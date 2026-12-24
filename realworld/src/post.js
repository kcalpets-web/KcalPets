// น้ำ + เงามุมอับ + หมอก/ลำแสง (คำนวณจากความลึกของภาพ) แล้วปรับโทนภาพ
import * as THREE from 'three';
const VS = 'varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}';
const LIT = /* glsl */`
precision highp float; varying vec2 vUv;
#include <packing>
uniform sampler2D tC,tD,tR,tS; uniform mat4 invVP,VP,SM; uniform vec3 cam,sun,sunCol,fogCol; uniform vec2 res; uniform float time,near,far,aoOn;
uniform mat4 V;
float hash(vec2 p){return fract(52.9829189*fract(dot(p,vec2(.06711056,.00583715))));}
float h3(vec2 p){p=mod(floor(p+.5),1024.);vec3 q=fract(p.xyx*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*f*(f*(f*6.-15.)+10.);return mix(mix(h3(i),h3(i+vec2(1,0)),f.x),mix(h3(i+vec2(0,1)),h3(i+vec2(1,1)),f.x),f.y);}
vec3 wpos(vec2 uv){float d=texture2D(tD,uv).x;vec4 p=invVP*vec4(vec3(uv,d)*2.-1.,1.);return p.xyz/p.w;}
float lit(vec3 p){vec4 s=SM*vec4(p,1.);s.xyz/=s.w;if(any(lessThan(s.xy,vec2(0.)))||any(greaterThan(s.xy,vec2(1.))))return .3;return step(s.z-.0015,unpackRGBAToDepth(texture2D(tS,s.xy)));}
float litSoft(vec3 p){float s=0.;for(int i=0;i<12;i++){float a=float(i)*2.4,r=.07*sqrt((float(i)+.5)/12.);s+=lit(p+vec3(cos(a)*r,0.,sin(a)*r));}return s/12.;}
float wh(vec2 p){ // ผิวน้ำไหลตามลำธาร (+z)
  vec2 q=p; q.x+=.25*ns(p*1.1); float t=time;
  return ns(q*vec2(3.2,1.7)+vec2(0.,-t*1.1))*.55+ns(q*vec2(7.5,4.2)+vec2(3.,-t*1.9))*.28+ns(q*vec2(17.,10.)+vec2(t*.5,-t*2.6))*.11+ns(q*vec2(36.,24.)-vec2(t*.6,t*3.))*.04;}
float ao(vec2 uv,vec3 P,float jit){
  vec3 vp=(V*vec4(P,1.)).xyz; float z=-vp.z; if(z>40.)return 1.;
  vec2 px=1./res; vec3 a=wpos(uv+vec2(px.x,0.))-P,b=P-wpos(uv-vec2(px.x,0.)),c=wpos(uv+vec2(0.,px.y))-P,d=P-wpos(uv-vec2(0.,px.y));
  vec3 N=normalize(cross(dot(a,a)<dot(b,b)?a:b,dot(c,c)<dot(d,d)?c:d));
  float R=.55, sr=clamp(R/z*.9,.004,.25), o=0.;
  for(int i=0;i<18;i++){float k=(float(i)+.5)/18.,th=6.2831*(float(i)*.618034*2.+jit);vec2 s=uv+vec2(cos(th)*res.y/res.x,sin(th))*sr*k;
    vec3 q=wpos(s)-P;float l=dot(q,q);o+=max(0.,dot(q,N)-.02*z*.15)/(l+.012)*step(l,R*R*2.);}
  return clamp(1.-o*.085*1.6,0.12,1.);}
void main(){
  vec2 uv=vUv; float jit=hash(gl_FragCoord.xy);
  vec3 P=wpos(uv); float dz=texture2D(tD,uv).x; vec3 col=texture2D(tC,uv).rgb;
  vec3 rd=normalize((invVP*vec4(uv*2.-1.,1.,1.)).xyz/(invVP*vec4(uv*2.-1.,1.,1.)).w-cam); float dist=length(P-cam);
  bool sky=dz>=.99999;
  if(!sky&&aoOn>.5)col*=ao(uv,P,jit);
  float tw=rd.y<0.?-cam.y/rd.y:1e9;
  if(tw<dist&&tw<70.){
    vec3 W=cam+rd*tw; float e=.012+tw*.004; float h0=wh(W.xz);
    float str=.05; vec2 g=vec2(wh(W.xz+vec2(e,0.))-h0,wh(W.xz+vec2(0.,e))-h0)/e*str;
    float thick=(dist-tw); float shal=smoothstep(0.,.35,thick);
    vec3 n=normalize(vec3(-g.x,1.,-g.y));
    vec2 off=(V*vec4(n.x,0.,n.z,0.)).xy*.055*shal/(1.+tw*.12);
    vec2 ruv=uv+off; vec3 RP=wpos(ruv); if(RP.y>.01){ruv=uv;RP=P;}
    float path=length(RP-W); vec3 bed=texture2D(tC,ruv).rgb;
    float ls=litSoft(W+vec3(0.,.02,0.));
    // ลายแสงใต้น้ำ
    float ca=abs(ns(RP.xz*5.+vec2(0.,-time*.8)+n.xz*3.)-.5)+abs(ns(RP.xz*7.3+vec2(4.,-time))-.5); ca=pow(max(0.,1.-ca*2.2),3.);
    bed*=.72+ca*.75*ls;
    bed*=exp(-path*vec3(1.05,.72,1.15))*vec3(1.05,1.,.86); bed+=vec3(.016,.021,.011)*(1.-exp(-path*1.6));
    float ct=max(dot(-rd,n),0.); float F=.02+.98*pow(1.-ct,5.);
    vec2 rfl=vec2(uv.x,uv.y)+(V*vec4(n.x,0.,n.z,0.)).xy*vec2(.10,.22);
    vec3 refl=texture2D(tR,clamp(rfl,.002,.998)).rgb;
    vec3 H=normalize(sun-rd); float sp=pow(max(dot(n,H),0.),420.)*9.*ls;
    vec3 wc=mix(bed,refl,F)+sunCol*sp*(.3+F);
    // ฟองบาง ๆ ริมหิน
    float fo=smoothstep(.10,.0,thick*max(-rd.y,.15)*2.)*smoothstep(.5,.75,ns(W.xz*vec2(16.,9.)+vec2(0.,-time*2.2)))*.35;
    wc=mix(wc,(sunCol*ls*.18+vec3(.16,.19,.2)),fo);
    col=mix(col,wc,smoothstep(0.,.02,thick)); dist=tw; P=W;
  }
  // หมอก + ลำแสงจากเงาจริง
  float L=sky?mix(75.,40.,smoothstep(0.,.5,rd.y)):min(dist,75.); const int N=40; float dt=L/float(N),tr=1.; vec3 ins=vec3(0.);
  float mu=dot(rd,sun); float g=.72; float ph=.06+(1.-g*g)/(12.566*pow(1.+g*g-2.*g*mu,1.5));
  for(int i=0;i<N;i++){float t=(float(i)+jit)*dt;vec3 p=cam+rd*t;
    float den=.006*exp(-max(p.y,0.)*.045)+.013*exp(-max(p.y,0.)*.9)*smoothstep(4.,22.,t); den*=.55+.9*ns(p.xz*.16+p.y*.2);
    float s=lit(p); vec3 sc=sunCol*s*ph*.9+fogCol; ins+=tr*den*dt*sc; tr*=exp(-den*dt);}
  col=col*tr+ins;
  gl_FragColor=vec4(min(col,vec3(60.)),1.);
}`;
const BLUR = `precision highp float;varying vec2 vUv;uniform sampler2D t;uniform vec2 d;uniform float th;void main(){vec3 s=vec3(0.);float w=0.;for(int i=-10;i<=10;i++){float k=exp(-float(i*i)/38.);vec3 c=texture2D(t,vUv+d*float(i)).rgb;if(th>0.){float l=max(c.r,max(c.g,c.b));c*=smoothstep(th,th*3.,l);c=min(c,vec3(8.));}s+=c*k;w+=k;}gl_FragColor=vec4(s/w,1.);}`;
const OUT = /* glsl */`precision highp float;varying vec2 vUv;uniform sampler2D tC,tB;uniform vec2 res;uniform float ex;
vec3 agx(vec3 c){const mat3 M=mat3(.842479062253094,.0423282422610123,.0423756549057051,.0784335999999992,.878468636469772,.0784336,.0792237451477643,.0791661274605434,.879142973793104);
 c=M*c;c=clamp((log2(max(c,1e-10))+12.47393)/(4.026069+12.47393),0.,1.);vec3 x=c,x2=x*x,x4=x2*x2;
 c=15.5*x4*x2-40.14*x4*x+31.96*x4-6.868*x2*x+.4298*x2+.1191*x-.00232;
 float l=dot(c,vec3(.2126,.7152,.0722));c=pow(max(c,0.),vec3(1.36));c=mix(vec3(dot(c,vec3(.2126,.7152,.0722))),c,1.28);
 const mat3 I=mat3(1.19687900512017,-.0528968517574562,-.0529716355144438,-.0980208811401368,1.15190312990417,-.0980434501171241,-.0990297440797205,-.0989611768448433,1.15107367264116);return clamp(I*c,0.,1.);}
void main(){vec2 p=1./res;vec3 c=texture2D(tC,vUv).rgb;
 vec3 b=(texture2D(tC,vUv+vec2(p.x,0.)).rgb+texture2D(tC,vUv-vec2(p.x,0.)).rgb+texture2D(tC,vUv+vec2(0.,p.y)).rgb+texture2D(tC,vUv-vec2(0.,p.y)).rgb)*.25;
 c=max(c+clamp((c-b)*.25,-.1*c,.3*c),0.);
 c+=texture2D(tB,vUv).rgb*.16; vec2 q=vUv-.5;c*=1.-dot(q,q)*.75; c=agx(c*ex);
 c+=(fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5453)-.5)*.018; gl_FragColor=vec4(c,1.);}`;
export function makePost(renderer, scene, camera, sun, opt) {
  const quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2)), qs = new THREE.Scene(), qc = new THREE.Camera(); quad.frustumCulled = false; qs.add(quad);
  const sm = (f, u) => new THREE.ShaderMaterial({ vertexShader: VS, fragmentShader: f, uniforms: u, depthTest: false, depthWrite: false });
  const U = v => ({ value: v }), H = { type: THREE.HalfFloatType };
  let A, B, Rf, b1, b2, w, h;
  const lit = sm(LIT, { tC:U(), tD:U(), tR:U(), tS:U(), invVP:U(new THREE.Matrix4), VP:U(new THREE.Matrix4), V:U(), SM:U(), cam:U(new THREE.Vector3), sun:U(opt.sunDir), sunCol:U(opt.sunCol), fogCol:U(opt.fogCol), res:U(new THREE.Vector2), time:U(0), near:U(0), far:U(0), aoOn:U(1) });
  const blur = sm(BLUR, { t:U(), d:U(new THREE.Vector2), th:U(0) }), outM = sm(OUT, { tC:U(), tB:U(), res:U(new THREE.Vector2), ex:U(opt.exposure) });
  const pass = (m, t) => { quad.material = m; renderer.setRenderTarget(t); renderer.render(qs, qc); };
  const mir = new THREE.PerspectiveCamera(), clip = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0.0);
  function size(W, Hh) { w = W; h = Hh; for (const t of [A, B, Rf, b1, b2]) t?.dispose();
    A = new THREE.WebGLRenderTarget(w, h, { ...H, samples: 4, depthTexture: new THREE.DepthTexture(w, h, THREE.UnsignedIntType) });
    B = new THREE.WebGLRenderTarget(w, h, H); Rf = new THREE.WebGLRenderTarget(w >> 1, h >> 1, { ...H, samples: 2 });
    b1 = new THREE.WebGLRenderTarget(w >> 2, h >> 2, H); b2 = b1.clone(); }
  function render(time) {
    camera.updateMatrixWorld();
    // กล้องสะท้อนใต้น้ำ: กลับภาพแกน y ของฉาก
    const flip = new THREE.Matrix4().makeScale(1, -1, 1);
    mir.projectionMatrix.copy(camera.projectionMatrix); mir.projectionMatrix.elements[5] *= -1; mir.projectionMatrix.elements[9] *= -1; mir.projectionMatrixInverse.copy(mir.projectionMatrix).invert();
    mir.matrixAutoUpdate = false; mir.matrixWorldAutoUpdate = false;
    // ภาพสะท้อน = กล้องที่ y กลับด้าน (ใช้แกน y ของกล้องกลับด้วยเพื่อคงทิศสามเหลี่ยม)
    mir.matrixWorld.copy(flip).multiply(camera.matrixWorld).multiply(flip); mir.matrixWorldInverse.copy(mir.matrixWorld).invert();
    opt.beforeReflect?.(); renderer.clippingPlanes = [clip]; renderer.setRenderTarget(Rf); renderer.clear(); renderer.render(scene, mir); renderer.clippingPlanes = []; opt.afterReflect?.();
    renderer.shadowMap.autoUpdate = false;
    renderer.setRenderTarget(A); renderer.clear(); renderer.render(scene, camera);
    const u = lit.uniforms; u.tC.value = A.texture; u.tD.value = A.depthTexture; u.tR.value = Rf.texture; u.tS.value = sun.shadow.map.texture; u.SM.value = sun.shadow.matrix;
    u.VP.value.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse); u.invVP.value.copy(u.VP.value).invert(); u.V.value = camera.matrixWorldInverse; u.cam.value.setFromMatrixPosition(camera.matrixWorld); u.res.value.set(w, h); u.time.value = time;
    pass(lit, B);
    blur.uniforms.t.value = B.texture; blur.uniforms.d.value.set(3 / w, 0); blur.uniforms.th.value = 1.1; pass(blur, b1);
    blur.uniforms.t.value = b1.texture; blur.uniforms.d.value.set(0, 5 / h); blur.uniforms.th.value = 0; pass(blur, b2);
    outM.uniforms.tC.value = B.texture; outM.uniforms.tB.value = b2.texture; outM.uniforms.res.value.set(w, h); pass(outM, null);
  }
  return { size, render, lit };
}
