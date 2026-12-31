// น้ำ + เงามุมอับ + หมอก/ลำแสง (คำนวณจากความลึกของภาพ) แล้วปรับโทนภาพ
import * as THREE from 'three';
const VS = 'varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}';
const LIT = /* glsl */`
precision highp float; varying vec2 vUv;
#include <packing>
uniform sampler2D tC,tD,tR,tS; uniform mat4 invVP,VP,SM; uniform vec3 cam,sun,sunCol,fogCol; uniform vec2 res; uniform float time,near,far,aoOn;
uniform mat4 V;uniform sampler2D tF,tZ;uniform vec2 fres;uniform float fogK,rain,flw;uniform vec3 tint;uniform vec4 fall;uniform float nk;
float hash(vec2 p){return fract(52.9829189*fract(dot(p,vec2(.06711056,.00583715))));}
float h3(vec2 p){p=mod(floor(p+.5),1024.);vec3 q=fract(p.xyx*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*f*(f*(f*6.-15.)+10.);return mix(mix(h3(i),h3(i+vec2(1,0)),f.x),mix(h3(i+vec2(0,1)),h3(i+vec2(1,1)),f.x),f.y);}
vec3 wpos(vec2 uv){float d=texture2D(tD,uv).x;vec4 p=invVP*vec4(vec3(uv,d)*2.-1.,1.);return p.xyz/p.w;}
float lit(vec3 p){vec4 s=SM*vec4(p,1.);s.xyz/=s.w;if(any(lessThan(s.xy,vec2(0.)))||any(greaterThan(s.xy,vec2(1.))))return .3;return step(s.z-.0015,unpackRGBAToDepth(texture2D(tS,s.xy)));}
float litSoft(vec3 p){vec4 s=SM*vec4(p,1.);s.xyz/=s.w;if(any(lessThan(s.xy,vec2(0.)))||any(greaterThan(s.xy,vec2(1.))))return .3;
  vec2 n=vec2(textureSize(tS,0)),q=s.xy*n-.5,b=floor(q),f=q-b;float o=0.; // เฉลี่ย 4x4 จุดแบบไล่น้ำหนัก กันขอบเป็นขั้น
  for(int y=-1;y<=2;y++)for(int x=-1;x<=2;x++){float w=(x==-1?1.-f.x:x==2?f.x:1.)*(y==-1?1.-f.y:y==2?f.y:1.);o+=w*step(s.z-.0015,unpackRGBAToDepth(texture2D(tS,(b+vec2(x,y)+.5)/n)));}return o/9.;}
float wh(vec2 p){ // ผิวน้ำไหลตามลำธาร (+z)
  vec2 q=p; q.x+=.25*ns(p*1.1); float t=time*flw; // flw -1 = น้ำไหลไปทาง -z (ในถ้ำ)
  return ns(q*vec2(3.2,1.7)+vec2(0.,-t*1.1))*.55+ns(q*vec2(7.5,4.2)+vec2(3.,-t*1.9))*.28+ns(q*vec2(17.,10.)+vec2(t*.5,-t*2.6))*.11+ns(q*vec2(36.,24.)-vec2(t*.6,t*3.))*.04;}
float ring(vec2 p){vec2 i=floor(p),f=fract(p)-.5;float a=h3(i),t=fract(time*1.4+a*7.);vec2 c=(vec2(h3(i+9.+floor(time*1.4+a*7.)),h3(i+31.+floor(time*1.4+a*7.)))-.5)*.5;float d=length(f-c)-t*.24;return cos(d*70.)*exp(-d*d*900.)*(1.-t);}
// คลื่นจากก้าวเดิน: xy = ความชัน, z = ความสูง (ราว -1..1)
uniform vec4 rp[14]; uniform vec3 rpc; uniform vec4 rb; uniform float rbk;
vec3 wake(vec2 p){vec3 o=vec3(0.);for(int i=0;i<14;i++){vec4 r=rp[i];if(r.w<=0.)continue;vec2 d=p-r.xy;float l=length(d)+1e-4,a=r.z,x=l-a*.48-.02,s=.035+.055*a,e=exp(-x*x/(2.*s*s))*r.w*exp(-a*1.15)*smoothstep(2.6,1.8,a)/(1.+l*.8),k=80./(1.+a*.7);if(e<.004)continue;o.z+=cos(x*k)*e;o.xy-=d/l*(sin(x*k)*k+x/(s*s)*cos(x*k))*e;}return o;}
float ao(vec2 uv,vec3 P,float jit){
  vec3 vp=(V*vec4(P,1.)).xyz; float z=-vp.z; if(z>40.)return 1.;
  vec2 px=1./res; vec3 a=wpos(uv+vec2(px.x,0.))-P,b=P-wpos(uv-vec2(px.x,0.)),c=wpos(uv+vec2(0.,px.y))-P,d=P-wpos(uv-vec2(0.,px.y));
  vec3 N=normalize(cross(dot(a,a)<dot(b,b)?a:b,dot(c,c)<dot(d,d)?c:d));
  float R=.55, sr=clamp(R/z*.9,.004,.25), o=0.;
  for(int i=0;i<AON;i++){float k=(float(i)+.5)/float(AON),th=6.2831*(float(i)*.618034*2.+jit);vec2 s=uv+vec2(cos(th)*res.y/res.x,sin(th))*sr*k;
    vec3 q=wpos(s)-P;float l=dot(q,q);o+=max(0.,dot(q,N)-.02*z*.15)/(l+.012)*step(l,R*R*2.);}
  return clamp(1.-o*1.9/float(AON),0.12,1.);}
void main(){
  vec2 uv=vUv; float jit=hash(gl_FragCoord.xy);
  vec3 P=wpos(uv); float dz=texture2D(tD,uv).x; vec3 col=texture2D(tC,uv).rgb*tint; if(dz>=.99999)col*=normalize(sunCol+fogCol*6.)*1.732;
  vec3 rd=normalize((invVP*vec4(uv*2.-1.,1.,1.)).xyz/(invVP*vec4(uv*2.-1.,1.,1.)).w-cam); float dist=length(P-cam);
  bool sky=dz>=.99999;
  // หมอกและเงามุมอับคำนวณไว้แล้วในภาพเล็ก · เลือกจุดที่ลึกใกล้เคียงกัน กันขอบเรือง
  float zc=min(min(dist,rd.y<0.?-cam.y/rd.y:1e9),75.)/75.; vec4 F4=vec4(0.); float ws=0.,ao1=0.; vec2 fp=1./fres;
  for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){vec2 u=uv+vec2(x,y)*fp; vec4 f=texture2D(tF,u); vec2 zz=texture2D(tZ,u).xy; float z2=zz.x; float k=1./(.004+abs(z2-(sky?1.:zc)))*(x==0&&y==0?2.:1.); F4+=f*k; ws+=k; ao1+=zz.y*k;}
  F4/=ws; if(!sky&&aoOn>.5)col*=ao1/ws;
  float tw=rd.y<0.?-cam.y/rd.y:1e9;
  if(tw<dist&&tw<70.){
    vec3 W=cam+rd*tw; float e=.012+tw*.004; float h0=wh(W.xz);
    vec2 rg=vec2(0.); if(rain>.01&&tw<14.){float q=.006,r0=ring(W.xz*3.5)+ring(W.xz*5.1+7.);rg=vec2(ring((W.xz+vec2(q,0.))*3.5)+ring((W.xz+vec2(q,0.))*5.1+7.)-r0,ring((W.xz+vec2(0.,q))*3.5)+ring((W.xz+vec2(0.,q))*5.1+7.)-r0)/q*.0065*rain*smoothstep(14.,5.,tw);}
    float str=.05; vec2 g=vec2(wh(W.xz+vec2(e,0.))-h0,wh(W.xz+vec2(0.,e))-h0)/e*str+rg; float wk=0.; if(rpc.z>.5&&tw<16.&&length(W.xz-rpc.xy)<3.2){vec3 k=wake(W.xz);g+=k.xy*.0042;wk=k.z;}
    float thick=(dist-tw); float shal=smoothstep(0.,.35,thick);
    vec3 n=normalize(vec3(-g.x,1.,-g.y));
    vec2 off=(V*vec4(n.x,0.,n.z,0.)).xy*.055*shal/(1.+tw*.12);
    vec2 ruv=uv+off; vec3 RP=wpos(ruv); if(RP.y>.01){ruv=uv;RP=P;}
    float path=length(RP-W); vec4 B4=texture2D(tC,ruv); vec3 bed=B4.rgb*tint;
    float ls=litSoft(W+vec3(0.,.02,0.));
    if(rbk>0.){vec2 d=RP.xz-rb.xy;bed*=1.-rbk*smoothstep(1.,.1,length(vec2(d.x*rb.w-d.y*rb.z,d.x*rb.z+d.y*rb.w-.06)/vec2(.23,.50)));} // เงาใต้ตัวเรดบนก้นลำธาร
    // ลายแสงใต้น้ำ
    float ca=abs(ns(RP.xz*5.+vec2(0.,-time*.8)+n.xz*3.)-.5)+abs(ns(RP.xz*7.3+vec2(4.,-time))-.5); ca=pow(max(0.,1.-ca*2.2),3.);
    bed*=.72+ca*.75*ls; bed*=clamp(1.+wk*(.28+.55*ls),.45,2.2); // คลื่นรวมแสงเป็นวงบนก้อนหิน
    bed*=exp(-path*vec3(1.05,.72,1.15))*vec3(1.05,1.,.86); bed+=(fogCol+sunCol*.012)*vec3(.09,.10,.055)*(1.-exp(-path*1.6));
    float ct=max(dot(-rd,n),0.); float F=.02+.98*pow(1.-ct,5.);
    vec2 rfl=vec2(uv.x,uv.y)+(V*vec4(n.x,0.,n.z,0.)).xy*vec2(.10,.22);
    vec4 R4=texture2D(tR,clamp(vec2(rfl.x,1.-rfl.y),.002,.998)); vec3 refl=R4.rgb*tint;
    float mr=clamp(R4.a-1.,0.,1.)*(1.-.85*clamp(B4.a-1.,0.,1.)); F=mix(F,max(F,mix(.56,.34,ct)/(1.+abs(wk)*1.4)),mr); refl*=1.+.3*mr; // เงาสะท้อนของเรด (alpha 2) ชัดกว่าน้ำจริง คลื่นแรงแล้วจางลง ไม่ทับขาตัวเองใต้น้ำ
    vec3 H=normalize(sun-rd); float sp=pow(max(dot(n,H),0.),420.)*9.*ls;
    vec3 wc=mix(bed,refl,F)+sunCol*sp*(.3+F);
    wc+=(fogCol*.55+sunCol*ls*.05)*max(wk-.12,0.)*.5;
    // ฟองบาง ๆ ริมหิน
    float fo=smoothstep(.10,.0,thick*max(-rd.y,.15)*2.)*smoothstep(.5,.75,ns(W.xz*vec2(16.,9.)+vec2(0.,-time*2.2)))*.35*smoothstep(.22,.55,length(W.xz-rpc.xy)); // ไม่ให้ฟองเกาะตัวเรด
    wc=mix(wc,(sunCol*ls*.18+fogCol*1.3),fo);
    if(fall.w>0.){float fd=length((W.xz-fall.xz)*vec2(.8,1.)),fr=smoothstep(9.,1.,fd);float t=ns(W.xz*3.+vec2(0.,-time*1.6))*.6+ns(W.xz*8.+vec2(time*.7,-time*2.4))*.4;wc=mix(wc,(sunCol*ls*.22+fogCol*1.9),smoothstep(.86-fr*.75,1.02-fr*.45,t)*.85);}
    col=mix(col,wc,smoothstep(0.,.02,thick)); dist=tw; P=W;
  }
  col=col*F4.a+F4.rgb;
  if(nk>0.){float nd=length((invVP*vec4(vec3(vUv,texture2D(tD,vUv).x)*2.-1.,1.)).xyz/(invVP*vec4(vec3(vUv,texture2D(tD,vUv).x)*2.-1.,1.)).w-cam),kd=mix(.20,1.,exp(-max(nd-4.5,0.)*.115));kd=mix(kd,.42,smoothstep(28.,90.,nd));col*=mix(1.,mix(kd,1.,smoothstep(.6,1.4,max(col.r,col.g))),nk);} // คืนมืดลงตามระยะ แสงตาสัตว์ยังเห็นชัด
  gl_FragColor=vec4(min(col,vec3(60.)),1.);
}`;
// หมอก: ผลลัพธ์ rgb = แสงในหมอก, a = ความโปร่ง
const FOG = LIT.slice(0, LIT.indexOf('void main')) + `
void main(){ vec2 uv=vUv; float jit=hash(gl_FragCoord.xy); vec3 P=wpos(uv); float dz=texture2D(tD,uv).x; vec4 q=invVP*vec4(uv*2.-1.,1.,1.); vec3 rd=normalize(q.xyz/q.w-cam);
  float dist=length(P-cam); bool sky=dz>=.99999; float tw=rd.y<0.?-cam.y/rd.y:1e9; if(tw<dist)dist=tw;
  // หมอก + ลำแสงจากเงาจริง
  float L=sky?mix(75.,40.,smoothstep(0.,.5,rd.y)):min(dist,75.); const int N=FOGN; float dt=L/float(N),tr=1.; vec3 ins=vec3(0.);
  float mu=dot(rd,sun); float g=.72; float ph=.06+(1.-g*g)/(12.566*pow(1.+g*g-2.*g*mu,1.5));
  for(int i=0;i<N;i++){float t=(float(i)+jit)*dt;vec3 p=cam+rd*t;
    float den=.006*exp(-max(p.y,0.)*.045)+.013*exp(-max(p.y,0.)*.9)*smoothstep(4.,22.,t); den*=(.55+.9*ns(p.xz*.16+p.y*.2))*fogK; if(fall.w>0.){vec3 q=(p-fall.xyz)/vec3(6.,5.5,6.5);den+=fall.w*exp(-dot(q,q))*(.45+1.1*ns(p.xz*.5+vec2(p.y*.4,-time*.35)));}
    float s=lit(p); vec3 sc=sunCol*s*ph*.9+fogCol; ins+=tr*den*dt*sc; tr*=exp(-den*dt);}
  if(OUTZ==1){gl_FragColor=vec4(sky?1.:min(dist,75.)/75.,sky?1.:ao(uv,P,jit),0.,1.);return;}
  gl_FragColor=vec4(min(ins,vec3(30.)),tr);
}`;
// เกลี่ยหมอกในภาพเล็ก (ไม่ข้ามขอบความลึก)
const SMOOTH = `precision highp float;varying vec2 vUv;uniform sampler2D tF,tZ;uniform vec2 fres;void main(){vec4 s=vec4(0.);float w=0.,z=texture2D(tZ,vUv).x;for(int y=-2;y<=2;y++)for(int x=-2;x<=2;x++){vec2 u=vUv+vec2(x,y)/fres;float k=1./(.01+abs(texture2D(tZ,u).x-z));s+=texture2D(tF,u)*k;w+=k;}gl_FragColor=s/w;}`;
const BLUR = `precision highp float;varying vec2 vUv;uniform sampler2D t;uniform vec2 d;uniform float th;void main(){vec3 s=vec3(0.);float w=0.;for(int i=-10;i<=10;i++){float k=exp(-float(i*i)/38.);vec3 c=texture2D(t,vUv+d*float(i)).rgb;if(th>0.){float l=max(c.r,max(c.g,c.b));c*=smoothstep(th,th*3.,l);c=min(c,vec3(8.));}s+=c*k;w+=k;}gl_FragColor=vec4(s/w,1.);}`;
const OUT = /* glsl */`precision highp float;varying vec2 vUv;uniform sampler2D tC,tB;uniform vec2 res;uniform float ex,sh,sn,dk;
vec3 agx(vec3 c){const mat3 M=mat3(.842479062253094,.0423282422610123,.0423756549057051,.0784335999999992,.878468636469772,.0784336,.0792237451477643,.0791661274605434,.879142973793104);
 c=M*c;c=clamp((log2(max(c,1e-10))+12.47393)/(4.026069+12.47393),0.,1.);vec3 x=c,x2=x*x,x4=x2*x2;
 c=15.5*x4*x2-40.14*x4*x+31.96*x4-6.868*x2*x+.4298*x2+.1191*x-.00232;
 float l=dot(c,vec3(.2126,.7152,.0722));c=pow(max(c,0.),vec3(1.36));c=mix(vec3(dot(c,vec3(.2126,.7152,.0722))),c,1.28);
 const mat3 I=mat3(1.19687900512017,-.0528968517574562,-.0529716355144438,-.0980208811401368,1.15190312990417,-.0980434501171241,-.0990297440797205,-.0989611768448433,1.15107367264116);return clamp(I*c,0.,1.);}
void main(){vec2 p=1./res;vec3 c=texture2D(tC,vUv).rgb;
 vec3 b=(texture2D(tC,vUv+vec2(p.x,0.)).rgb+texture2D(tC,vUv-vec2(p.x,0.)).rgb+texture2D(tC,vUv+vec2(0.,p.y)).rgb+texture2D(tC,vUv-vec2(0.,p.y)).rgb)*.25;
 c=max(c+clamp((c-b)*sh,-.35*c,.5*c),0.);
 c+=texture2D(tB,vUv).rgb*.16; vec2 q=vUv-.5;c*=1.-dot(q,q)*.75; float gy=dot(c,vec3(.3,.6,.1)); c=mix(c,mix(vec3(gy)*vec3(.72,.9,1.12),c,.25),sn)*(1.-sn*(.25+dot(q,q)*1.1))*(1.-dk); c=agx(c*ex);
 c+=(fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5453)-.5)*.018; gl_FragColor=vec4(c,1.);}`;
// TAA: เฉลี่ยกับเฟรมก่อน (ตามตำแหน่งจริงในโลก) กันหญ้า/ใบไม้กระพริบ · ของเก่าที่ไม่เข้ากับเพื่อนบ้านรอบจุดถูกตัดทิ้ง กันภาพซ้อน
const TAA = /* glsl */`precision highp float;varying vec2 vUv;uniform sampler2D tC,tH,tD;uniform mat4 inv,prev,meI[6],meP[6];uniform vec2 res;uniform float reset;uniform int meN;
vec3 enc(vec3 c){c/=1.+max(c.r,max(c.g,c.b));return vec3(dot(c,vec3(.25,.5,.25)),dot(c,vec3(.5,0.,-.5)),dot(c,vec3(-.25,.5,-.25)));}
vec3 dec(vec3 y){float t=y.x-y.z;vec3 c=max(vec3(t+y.y,y.x+y.z,t-y.y),0.);return c/max(1.-max(c.r,max(c.g,c.b)),.004);}
vec3 hist(vec2 uv){vec2 p=uv*res,c=floor(p-.5)+.5,f=p-c,w0=f*(-.5+f*(1.-.5*f)),w1=1.+f*f*(-2.5+1.5*f),w2=f*(.5+f*(2.-1.5*f)),w3=f*f*(-.5+.5*f),w=w1+w2,o=w2/w;
 vec2 a=(c-1.)/res,b=(c+o)/res,d=(c+2.)/res;vec4 s=vec4(0.);
 s+=vec4(enc(texture2D(tH,vec2(b.x,a.y)).rgb),1.)*w.x*w0.y;s+=vec4(enc(texture2D(tH,vec2(a.x,b.y)).rgb),1.)*w0.x*w.y;s+=vec4(enc(texture2D(tH,b).rgb),1.)*w.x*w.y;s+=vec4(enc(texture2D(tH,vec2(d.x,b.y)).rgb),1.)*w3.x*w.y;s+=vec4(enc(texture2D(tH,vec2(b.x,d.y)).rgb),1.)*w.x*w3.y;return s.rgb/s.a;}
void main(){vec2 p=1./res;vec3 c=enc(texture2D(tC,vUv).rgb),m=vec3(0.),q=vec3(0.),lo=vec3(9.),hi=vec3(-9.);float z=1.;
 for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){vec2 u=vUv+vec2(x,y)*p;vec3 s=enc(texture2D(tC,u).rgb);m+=s;q+=s*s;lo=min(lo,s);hi=max(hi,s);z=min(z,texture2D(tD,u).x);}
 m/=9.;vec3 sd=sqrt(max(q/9.-m*m,0.));vec4 w=inv*vec4(vec3(vUv,z)*2.-1.,1.);vec3 Wp=w.xyz/w.w;for(int i=0;i<6;i++){if(i>=meN)break;vec3 L=(meI[i]*vec4(Wp,1.)).xyz;if(abs(L.x)<.26&&L.y>.07&&L.y<1.12&&L.z>-.74&&L.z<(i>0?1.:.78)){Wp=(meP[i]*vec4(L,1.)).xyz;break;}} /* จุดบนตัวเรด: ย้อนตามตัวเรด ไม่ใช่ตามพื้นโลก ขนจึงไม่กระพริบตอนเดิน */ vec4 o=prev*vec4(Wp,1.);vec2 h=o.xy/o.w*.5+.5;
 if(reset>.5||o.w<=0.||any(lessThan(h,vec2(0.)))||any(greaterThan(h,vec2(1.)))){gl_FragColor=vec4(dec(c),1.);return;}
 vec3 a=max(lo,m-sd*GAM),b=min(hi,m+sd*GAM),k=(a+b)*.5,e=(b-a)*.5+1e-4,H=hist(h),d=H-k,t=abs(d/e);float l=max(t.x,max(t.y,t.z));if(l>1.)H=k+d/l;
 float mv=length((h-vUv)*res);gl_FragColor=vec4(dec(mix(H,c,mix(BLEND,FAST,clamp(mv/8.,0.,1.)))),1.);}`;
export function makePost(renderer, scene, camera, sun, opt) {
  const quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2)), qs = new THREE.Scene(), qc = new THREE.Camera(); quad.frustumCulled = false; qs.add(quad);
  const sm = (f, u, defines = {}) => new THREE.ShaderMaterial({ defines, vertexShader: VS, fragmentShader: f, uniforms: u, depthTest: false, depthWrite: false });
  const U = v => ({ value: v }), H = { type: THREE.HalfFloatType };
  let A, B, Rf, b1, b2, F, F2, Z, w, h, frame = 0;
  const lit = sm(LIT, { nk:U(0), flw:U(1), tC:U(), tD:U(), tR:U(), tS:U(), invVP:U(new THREE.Matrix4), VP:U(new THREE.Matrix4), V:U(), SM:U(), cam:U(new THREE.Vector3), sun:U(opt.sunDir), sunCol:U(opt.sunCol), fogCol:U(opt.fogCol), res:U(new THREE.Vector2), time:U(0), near:U(0), far:U(0), aoOn:U(1), tF:U(), tZ:U(), fres:U(new THREE.Vector2), fogK:U(1), rain:U(0), tint:U(new THREE.Vector3(1, 1, 1)), fall:U(new THREE.Vector4(0, 0, 0, 0)), rp:U(Array.from({ length: 14 }, () => new THREE.Vector4(0, 0, 9, 0))), rpc:U(new THREE.Vector3()), rb:U(new THREE.Vector4(0, 0, 0, 1)), rbk:U(0) }, { AON: opt.q.ao });
  const fogM = sm(FOG, lit.uniforms, { FOGN: opt.q.fog, AON: 1, OUTZ: 0 }), fogZ = sm(FOG, lit.uniforms, { FOGN: 1, OUTZ: 1, AON: opt.q.ao }), smooth = sm(SMOOTH, lit.uniforms);
  const blur = sm(BLUR, { t:U(), d:U(new THREE.Vector2), th:U(0) }), outM = sm(OUT, { tC:U(), tB:U(), res:U(new THREE.Vector2), ex:U(opt.exposure), sh:U(.9), sn:U(0), dk:U(0) });
  const taa = sm(TAA, { tC:U(), tH:U(), tD:U(), inv:U(new THREE.Matrix4), prev:U(new THREE.Matrix4), meI:U(Array.from({ length: 6 }, () => new THREE.Matrix4())), meP:U(Array.from({ length: 6 }, () => new THREE.Matrix4())), meN:U(0), res:U(new THREE.Vector2), reset:U(1) }, { GAM: '1.25', BLEND: '.1', FAST: '.5' });
  const hal = (i, b) => { let f = 1, r = 0; while (i) { f /= b; r += f * (i % b); i = Math.floor(i / b); } return r; }, J = Array.from({ length: 8 }, (_, i) => [hal(i + 1, 2) - .5, hal(i + 1, 3) - .5]), clean = new THREE.Matrix4(), cleanInv = new THREE.Matrix4(), last = new THREE.Vector3(1e9, 0, 0); let H1, H2, taaOn = true, body = null, bodies = []; const was = new Map(); const over = { on: false, scene: new THREE.Scene(), tD: U(), res: U(new THREE.Vector2(1, 1)) };
  const pass = (m, t) => { quad.material = m; renderer.setRenderTarget(t); renderer.render(qs, qc); };
  const mir = new THREE.PerspectiveCamera(), clip = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0.0);
  function size(W, Hh) { w = W; h = Hh; for (const t of [A, B, Rf, b1, b2, F, F2, Z, H1, H2]) t?.dispose(); last.x = 1e9; H1 = new THREE.WebGLRenderTarget(w = W, h = Hh, { ...H, depthBuffer: false }); H2 = H1.clone();
    A = new THREE.WebGLRenderTarget(w, h, { ...H, samples: opt.q.msaa, depthTexture: new THREE.DepthTexture(w, h, THREE.UnsignedIntType) });
    B = new THREE.WebGLRenderTarget(w, h, H); Rf = new THREE.WebGLRenderTarget(Math.round(w * opt.q.refl), Math.round(h * opt.q.refl), H);
    const fw = Math.round(w * opt.q.fogRes), fh = Math.round(h * opt.q.fogRes); F = new THREE.WebGLRenderTarget(fw, fh, H); F2 = F.clone(); Z = new THREE.WebGLRenderTarget(fw, fh, { ...H, minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter }); lit.uniforms.fres.value.set(fw, fh);
    b1 = new THREE.WebGLRenderTarget(w >> 2, h >> 2, H); b2 = b1.clone(); }
  function render(time) {
    camera.updateMatrixWorld();
    // กล้องสะท้อนใต้น้ำ: กลับภาพแกน y ของฉาก
    const flip = new THREE.Matrix4().makeScale(1, -1, 1);
    mir.projectionMatrix.copy(camera.projectionMatrix); mir.projectionMatrixInverse.copy(camera.projectionMatrixInverse);
    mir.matrixAutoUpdate = false; mir.matrixWorldAutoUpdate = false;
    // ภาพสะท้อน = กล้องที่ y กลับด้านสองครั้ง (ทิศสามเหลี่ยมคงเดิม) ภาพที่ได้หัวกลับ จึงอ่านด้วย 1-y
    mir.matrixWorld.copy(flip).multiply(camera.matrixWorld).multiply(flip); mir.matrixWorldInverse.copy(mir.matrixWorld).invert();
    if (opt.water?.() ?? true) { opt.beforeReflect?.(); renderer.clippingPlanes = [clip]; renderer.setRenderTarget(Rf); renderer.clear(); renderer.render(scene, mir); renderer.clippingPlanes = []; opt.afterReflect?.(); }
    // เลื่อนภาพทีละเศษพิกเซลสลับกัน 8 แบบ ให้การเฉลี่ยเก็บรายละเอียดที่เล็กกว่าพิกเซลได้
    clean.copy(camera.projectionMatrix); cleanInv.copy(camera.projectionMatrixInverse); if (taaOn) { const j = J[frame++ % 8]; camera.projectionMatrix.elements[8] += j[0] * 2 / w; camera.projectionMatrix.elements[9] += j[1] * 2 / h; camera.projectionMatrixInverse.copy(camera.projectionMatrix).invert(); }
    renderer.setRenderTarget(A); renderer.clear(); renderer.render(scene, camera);
    const u = lit.uniforms; u.tC.value = A.texture; u.tD.value = A.depthTexture; u.tR.value = Rf.texture; u.tS.value = sun.shadow.map.texture; u.SM.value = sun.shadow.matrix;
    u.VP.value.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse); u.invVP.value.copy(u.VP.value).invert(); u.V.value = camera.matrixWorldInverse; u.cam.value.setFromMatrixPosition(camera.matrixWorld); u.res.value.set(w, h); u.time.value = time;
    pass(fogM, F); pass(fogZ, Z); u.tF.value = F.texture; u.tZ.value = Z.texture; pass(smooth, F2); u.tF.value = F2.texture; pass(lit, B); camera.projectionMatrix.copy(clean); camera.projectionMatrixInverse.copy(cleanInv); let res = B;
    if (taaOn) { const t = taa.uniforms, now = u.VP.value.multiplyMatrices(clean, camera.matrixWorldInverse); t.tC.value = B.texture; t.tH.value = H1.texture; t.tD.value = A.depthTexture; t.inv.value.copy(now).invert(); t.res.value.set(w, h); { let n = 0; for (const o of [body, ...bodies]) { if (!o) continue; const q = was.get(o); if (!o.visible) { if (q) q.ok = false; continue; } if (q?.ok && n < 6) { t.meI.value[n].copy(o.matrixWorld).invert(); t.meP.value[n].copy(q.m); n++; } const w = q || { m: new THREE.Matrix4() }; w.m.copy(o.matrixWorld); w.ok = true; was.set(o, w); } t.meN.value = n; } t.reset.value = last.distanceTo(u.cam.value) > 1.5 ? 1 : 0; pass(taa, H2); t.prev.value.copy(now); last.copy(u.cam.value); [H1, H2] = [H2, H1]; res = H1; }
    blur.uniforms.t.value = res.texture; blur.uniforms.d.value.set(3 / w, 0); blur.uniforms.th.value = 1.1; pass(blur, b1);
    blur.uniforms.t.value = b1.texture; blur.uniforms.d.value.set(0, 5 / h); blur.uniforms.th.value = 0; pass(blur, b2);
    outM.uniforms.tC.value = res.texture; outM.uniforms.tB.value = b2.texture; outM.uniforms.res.value.set(w, h); pass(outM, null);
    if (over.on) { over.tD.value = A.depthTexture; over.res.value.set(w, h); const c = renderer.autoClear; renderer.autoClear = false; renderer.render(over.scene, camera); renderer.autoClear = c; } // วาดทับภาพที่เสร็จแล้ว (กลิ่น) บังด้วยความลึกเอง
  }
  return { over, size, render, lit, taa, cut() { last.x = 1e9; }, set body(o) { body = o; was.clear(); }, set bodies(l) { bodies = l; }, set taaOn(v) { taaOn = v; last.x = 1e9; }, out: outM, get w() { return w; }, get h() { return h; } };
}
