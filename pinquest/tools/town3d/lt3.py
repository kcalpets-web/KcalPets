# ไลท์ทาวน์ 3D: สร้างฉาก อบแสง แล้วส่งออก · python lt3.py <โฟลเดอร์ออก> <samples> [ขนาดภาพพื้น]  (samples 0 = ส่งโครงอย่างเดียว ไม่อบ)
import os,sys,math,random,json,time,numpy as np
D=os.path.dirname(os.path.abspath(__file__));OUT=sys.argv[1];SPP=int(sys.argv[2]);TS=int(sys.argv[3]) if len(sys.argv)>3 else 2048;os.makedirs(OUT,exist_ok=True)
C=open(D+'/city.py').read();Q=open(D+'/world.py').read();T0=time.time()
def cut(s,a,b):i=s.index(a);return s[i:s.index(b,i)]
import bpy,bmesh
from mathutils import Vector,Matrix
random.seed(7);R=random.random;U=random.uniform
bpy.ops.wm.read_factory_settings(use_empty=True);sc=bpy.context.scene;col=sc.collection
exec(cut(C,'# materials','LT=[]'))
LT=[]
def lamp(x,y,z,e=9,c=(1,.45,.16),r=.08):LT.append((x,y,z,e,c,r))
exec(cut(C,'def house(','HP=['));exec(cut(C,'def crenel(',"b=B();q=300"))
M['snowr']=mat('snowr','roof_slates_02',1.5,(1.0,1.1,1.25),1.5,.2,.6,.12,.1);M['teal']=mat('teal','roof_slates_02',1.2,(.2,.62,.6),1.0,.4,.9,.15,1);M['sand']=mat('sand','plastered_stone_wall',.8,(1.0,.7,.45),1.5,0,.7,.2,.9);M['redr']=mat('redr','roof_slates_02',1.2,(.95,.28,.16),1.0,.4,.9,.15,1.2);M['bark']=mat('bark','rock_wall_08',.6,(.62,.44,.30),1.7,.2,1,0,.6)
for k,c_ in dict(path=(.40,.29,.17),leaf1=(.03,.09,.03),leaf2=(.055,.13,.04),tsn=(.45,.52,.6)).items():M[k]=flat(k,c_,.9)
MK[:]=list(M)
# ---------- พื้นดิน ----------
GX0,GX1,GY0,GY1,ST=-60,60,-44,150,.25
xs=np.arange(GX0,GX1+.01,ST);ys=np.arange(GY0,GY1+.01,ST);XX,YY=np.meshgrid(xs,ys);rg=np.random.default_rng(5)
exec(cut(Q,'def noise(','W1='))
n1=(fbm(8,4,20)-.5);n2=(fbm(2.4,3,30)-.5)
coast=np.interp(YY,[-44,-16,-4,6,14,20,30,38,46,58,75,95,150],[-20,-14,-12,-10,-9.6,-9.8,-9.8,-10.5,-10,-10,-14,-18,-24])
SD=XX-coast+n1*2.6+n2*1.3
IS=[(-13.4,18.8,2.1),(-15.4,23.5,2.3),(-13.6,28,2.1),(-18.6,31.8,2.5),(-19,44,3.4),(-26,52,3),(-22,14,2),(-25,68,4)]
for x,y,r in IS:SD=np.maximum(SD,r-np.hypot(XX-x,(YY-y)*.95)+n2*.8)
RV=smooth([(-13,3.6),(-8,3.6),(-4,4.9),(0,5),(4,5.4),(9,7.8),(15,10.5),(21,16),(23.5,24),(22,34),(18,44),(19,56),(13,68),(12,82)])
dr=dline(RV)+n2*.5;SD=np.minimum(SD,dr-1.35)
Hh=np.where(SD>0,.42*sst(0,.7,SD)+.5*fbm(6,4,40)*sst(.5,6,SD),-.6*sst(0,1.6,-SD))
def lift(x,y,rx,ry,h,k=1.35):
    global Hh;d=np.hypot((XX-x)/rx,(YY-y)/ry);Hh=Hh+h*(1-sst(1,k,d))
lift(0,22.8,4.7,4.0,.75,1.25);lift(8,56,5,4.4,.7);lift(26,63,5,4,.6)
RG=ridge(9,7,50);snow=sst(72,82,YY+n1*10-np.maximum(XX-8,0)*.5);desert=sst(18,22,XX+n1*7)*sst(50,57,YY+n1*6)*(1-snow)
def hill(x,y,h,r,k=.3):
    global Hh
    q=np.clip(1-np.hypot(XX-x+n2*1.5*min(1,r/8),YY-y+n1*4*min(1,r/8))/r,0,1);Hh=np.maximum(Hh,np.where(SD>0,h*q**1.05*(.6+.75*RG),-9))
for a in[(-14,92,15,9),(-5,99,21,11),(6,104,24,12),(17,100,19,11),(28,106,22,12),(-24,104,17,11),(38,98,17,11),(-34,114,18,12),(-9,118,25,14),(16,120,27,14),(48,112,20,14),(30,84,8,6),(44,20,10,10),(50,36,13,12),(42,46,9,9),(52,2,11,11),(46,-18,9,10),(-6.2,7.6,1.5,1.1),(-7.9,8.6,2.5,1.5),(5.6,17.2,1.2,.9),(19.5,27.3,2.8,2),(-10.6,-1.5,2.2,1.8),(12.6,-1.2,2.4,1.7),(-9.8,35,2.8,1.8),(18.6,36.5,3.2,2.3)]:hill(*a)
Hh+=np.where(Hh>1.6,(ridge(2.6,5,140)-.35)*np.clip((Hh-1.6)*.3,0,1.7),0)
Hh+=desert*np.abs(((XX*.35+YY*.2+n1*8)%2)-1)*.5
def H(x,y):
    u=(x-GX0)/ST;v=(y-GY0)/ST;i=int(max(0,min(len(xs)-2,u)));j=int(max(0,min(len(ys)-2,v)));f=u-i;g=v-j
    return float(Hh[j,i]*(1-f)*(1-g)+Hh[j,i+1]*f*(1-g)+Hh[j+1,i]*(1-f)*g+Hh[j+1,i+1]*f*g)
# ---------- หมุด (ชนิด s เริ่ม m มอน d ขุด h ร้าน b บอส g เส้นทางไปเมืองถัดไป) ----------
P=[(0,-15,'s'),(-2.6,-13,'m'),(2.4,-12.6,'d'),(-5.6,-11.4,'m'),(-8,-9,'h'),(5.4,-11,'m'),(8.2,-9,'m'),(10.6,-6.4,'d'),(.2,-9.8,'m'),(-2,-7,'m'),(-5,-5.4,'m'),(-8.2,-5.2,'d'),(1.8,-5.6,'m'),(4.9,-5,'m'),(7.8,-3.4,'h'),(-1.5,-2.4,'m'),(-5,-1.6,'m'),(1.6,1.6,'m'),(9,1.2,'m'),(1.6,8.6,'h'),(8.6,12.6,'m'),
 (-1.4,9.2,'m'),(4.6,9.8,'m'),(-4.2,11.2,'m'),(1.5,12,'m'),(5.6,13.4,'m'),(-6.2,14,'d'),(.1,15.4,'b'),(8.6,16.4,'d'),(-7.4,17.6,'m'),(-7.4,21.4,'m'),(-7.2,25.2,'h'),(-13.4,18.8,'m'),(-15.4,23.4,'d'),(-13.5,27.9,'h'),(8.8,20.2,'m'),(8.8,24,'h'),
 (12.4,18.2,'m'),(15.6,17,'d'),(18.2,20,'m'),(16.4,23.6,'d'),(12.6,23.4,'m'),(-5.6,29,'m'),(-2.4,31.2,'m'),(1.2,31.8,'h'),(4.8,31,'m'),(7.8,28.2,'m'),(12.2,28.4,'m'),(15.6,31.2,'d'),(12.6,35,'m'),(8.6,35.4,'m'),(5,34.6,'m'),(1.2,35.6,'m'),(1.4,41,'m'),(-2.4,43.4,'d'),(5,43.4,'m'),(-6,41,'m'),(-7.8,36.8,'m'),(-6.4,32.8,'d'),(9.4,40.4,'m'),(6.4,47.4,'h'),(-18.6,31.4,'g')]
E=[(0,1),(0,2),(1,3),(3,4),(2,5),(5,6),(6,7),(1,8),(2,8),(8,9),(8,12),(9,10),(10,11),(4,11),(12,13),(13,14),(7,14),(9,15),(12,15),(10,16),(15,16),(15,17),(14,18),(17,19),(18,20),(19,21),(19,22),(21,23),(21,24),(22,24),(22,25),(22,20),(20,28),(25,28),(23,26),(24,27),(26,29),(29,30),(30,31),(29,32),(32,33),(33,34),(34,31),(28,35),(35,37),(37,38),(38,39),(39,40),(40,41),(41,36),(35,36),(31,42),(42,43),(43,44),(44,45),(45,46),(46,36),(46,47),(47,48),(48,49),(49,50),(50,51),(51,45),(51,52),(44,52),(52,53),(53,54),(54,56),(56,57),(57,58),(58,42),(53,55),(55,59),(59,50),(55,60),(34,61)]
ZN=lambda x,y:7 if x>11 and 16<y<25 else 6
used=[]
def segdist(x,y):
    m=9
    for a,q in E:
        ax,ay=P[a][:2];bx,by=P[q][:2];dx,dy=bx-ax,by-ay;t=max(0,min(1,((x-ax)*dx+(y-ay)*dy)/(dx*dx+dy*dy)));m=min(m,math.hypot(x-ax-t*dx,y-ay-t*dy))
    return m
# ---------- สีพื้น ----------
c=lambda *a:np.array(a,'f');cm=lambda a,b,w:a*(1-w[...,None])+b*w[...,None]
ny,nx=Hh.shape;gy_,gx_=np.gradient(Hh,ST);sl=np.hypot(gx_,gy_);v1=fbm(5,4,80);v2=fbm(1.2,3,90);v3=fbm(.7,2,95)
g=np.broadcast_to(c(.085,.17,.05),(ny,nx,3)).copy();g=cm(g,c(.17,.21,.07),np.clip(v1*1.8-.5,0,1))
for x,y,a,b_ in[(-5.1,-8.5,1.5,1.5),(6.9,-6.7,1.3,1.4),(-1.2,-4.8,.1,.1)]:
    w=(1-sst(.9,1.05,np.maximum(np.abs(XX-x)/a,np.abs(YY-y)/b_)))*(SD>1);g=cm(g,c(.20,.13,.07),w);g=cm(g,c(.42,.34,.10),w*(np.abs(((XX-x)*1.4)%1-.5)>.22))
g=cm(g,c(.55,.36,.19),desert);g=cm(g,c(.72,.78,.88),snow);g=cm(g,c(.62,.49,.31),(1-sst(.32,.46,Hh))*(1-snow));g=cm(g,c(.17,.15,.14),sst(.75,1.3,sl)*(Hh>.62)*(1-.45*snow))
mk=1-sst(1.75,1.95,np.hypot(XX+3.1,YY-14.2)+n2*.2);g=cm(g,c(.30,.26,.22),mk);w=1-sst(.6,1.15,np.hypot((XX-15.3)/3.2,(YY-20.4)/3));g=cm(g,c(.07,.10,.06),w*.8);g*=(.62+.42*v2+.34*v3)[...,None]
im=bpy.data.images.new('alb',nx,ny,float_buffer=True);im.colorspace_settings.name='Non-Color';im.pixels.foreach_set(np.concatenate([g,np.ones((ny,nx,1))],-1).astype('f').ravel())
tm=bpy.data.materials.new('ter');tm.use_nodes=True;n=tm.node_tree.nodes;l=tm.node_tree.links;b=n['Principled BSDF'];b.inputs['Roughness'].default_value=.95;t=n.new('ShaderNodeTexImage');t.image=im;uv=n.new('ShaderNodeUVMap');uv.uv_map='A';l.new(uv.outputs[0],t.inputs[0]);l.new(t.outputs[0],b.inputs['Base Color'])
t=n.new('ShaderNodeTexNoise');t.inputs['Scale'].default_value=5;p=n.new('ShaderNodeBump');p.inputs['Strength'].default_value=.5;p.inputs['Distance'].default_value=.12;ge=n.new('ShaderNodeNewGeometry');l.new(ge.outputs['Position'],t.inputs['Vector']);l.new(t.outputs[0],p.inputs['Height']);l.new(p.outputs[0],b.inputs['Normal'])
NX0,NX1,NY0,NY1=-24,30,-28,62
def ter(name,k,near):
    X,Y,Z=XX[::k,::k],YY[::k,::k],Hh[::k,::k]-(0 if near else .12);h_,w_=X.shape;i=np.arange(h_*w_).reshape(h_,w_);f=np.stack([i[:-1,:-1],i[:-1,1:],i[1:,1:],i[1:,:-1]],-1).reshape(-1,4)
    m=np.stack([X,Y],-1).reshape(-1,2)[f];ins=((m[...,0]>=NX0-.01)&(m[...,0]<=NX1+.01)&(m[...,1]>=NY0-.01)&(m[...,1]<=NY1+.01)).all(1);f=f[ins if near else ~ins];f=f[Z.ravel()[f].max(1)>-.55]
    u=np.unique(f);r=np.zeros(h_*w_,int);r[u]=np.arange(len(u));v=np.stack([X,Y,Z],-1).reshape(-1,3)[u];f=r[f]
    me=bpy.data.meshes.new(name);me.from_pydata(v.tolist(),[],f.tolist());me.materials.append(tm);me.polygons.foreach_set('use_smooth',np.ones(len(f),bool))
    a=me.uv_layers.new(name='A');q=v[f.ravel()];a.data.foreach_set('uv',np.stack([((q[:,0]-GX0)/ST+.5)/nx,((q[:,1]-GY0)/ST+.5)/ny],-1).astype('f').ravel())
    a=me.uv_layers.new(name='L');a.data.foreach_set('uv',np.stack([(q[:,0]-NX0)/(NX1-NX0),(q[:,1]-NY0)/(NY1-NY0)],-1).astype('f').ravel());me.uv_layers.active=a
    o=bpy.data.objects.new(name,me);col.objects.link(o);return o,v,f
TN,vN,fN=ter('near',2,True);TF,vF,fF=ter('far',6,False)
# ---------- ทางเดินและสะพาน ----------
def ribbon(p,q):
    L=math.dist(p,q);n=max(4,int(L/.25));b=B();d=((q[0]-p[0])/L,(q[1]-p[1])/L);wet=[H(p[0]+(q[0]-p[0])*i/n,p[1]+(q[1]-p[1])*i/n)<.25 for i in range(n+1)];pr=None
    for i in range(n+1):
        t=i/n;x,y=p[0]+(q[0]-p[0])*t,p[1]+(q[1]-p[1])*t;row=[(x-d[1]*k,y+d[0]*k,H(x-d[1]*k,y+d[0]*k)+.07) for k in(-.3,-.1,.1,.3)]
        if pr and not wet[i]:
            for k in range(3):b.f([pr[k],pr[k+1],row[k+1],row[k]],'path')
        pr=row
    if any(wet):
        a=max(0,wet.index(True)-2);z=min(n,n-wet[::-1].index(True)+2);an=math.atan2(d[1],d[0]);m=int((z-a)*L/n/.32)
        for i in range(m+1):
            t=(a+(z-a)*i/m)/n;x,y=p[0]+(q[0]-p[0])*t,p[1]+(q[1]-p[1])*t;h=.42+.55*math.sin(math.pi*i/m);b.box((x,y,h),(.27,1.0,.09),'path',an)
            for s in(-1,1):b.box((x-math.sin(an)*s*.5,y+math.cos(an)*s*.5,h+(.28 if i%2 else 0)),(.36,.07,.08) if i%2 else (.09,.09,.42),'bark',an)
            if i%4==0:b.box((x,y,-.6),(.12,.8,h+.6),'bark',an)
        for i in(0,m):t=(a+(z-a)*i/m)/n;x,y=p[0]+(q[0]-p[0])*t-math.sin(an)*.62,p[1]+(q[1]-p[1])*t+math.cos(an)*.62;b.box((x,y,.1),(.08,.08,1.25),'wood',an);lamp(x,y,1.45,16)
    b.ob('rib')
for a,q in E:ribbon(P[a][:2],P[q][:2])
# ---------- ปราสาทไลท์ทาวน์ ----------
CX=CY=0;H0=H;H=lambda x,y:1.6
exec(cut(C,"b=B();cz=H(CX,CY)","# sun emblem"));H=H0;K=1.42;b.ob('castle',(0,23.2,H(0,22.8)-1.6*K+.05),0,K);z0=H(0,22.8)
for x,y,z,e in[(-.7,19,1.2,40),(.7,19,1.2,40),(-3,20.2,2.4,30),(3,20.2,2.4,30),(0,21.6,3.6,40),(-2.6,22,4,25),(2.6,22,4,25),(-5.4,23,1.6,30),(5.4,23,1.6,30),(-2.4,27,1.8,34),(2.4,27,1.8,34),(0,25.6,4.4,30)]:lamp(x,y,z0+z,e)
HS=[house(w,d,h,rf,l,s) for w,d,h,rf,l,s in[(.72,.5,.42,.85,8,0),(.6,.48,.6,.9,8,0),(.8,.52,.5,.85,8,2),(.6,.46,.44,.9,7,1)]]
def hamlet(cx,cy,r0,r1,n,s,ex=.95):
    k=0
    for _ in range(n*80):
        a=U(0,6.28);r=U(r0,r1);x,y=cx+math.cos(a)*r,cy+math.sin(a)*r*.9
        if H(x,y)<.4 or H(x,y)>1.9 or segdist(x,y)<ex+.35 or any(math.hypot(x-u,y-v)<max(s*.95,w) for u,v,w in used):continue
        used.append((x,y,0));inst(random.choice(HS),(x,y,H(x,y)),U(-.35,.35)+(1.57 if R()<.3 else 0),s*U(.9,1.1));k+=1
        if k%2==0:lamp(x,y-s*.55,H(x,y)+.6,14)
        if k>=n:break
# ---------- ลานตลาด สุสาน โบสถ์ ประตูเมืองเหนือ ----------
mx,my=-3.1,14.2;used.append((mx,my,2.4));mz=H(mx,my);b=B()
b.cyl((mx,my,mz),.55,.5,.28,'pale',20);b.cyl((mx,my,mz+.28),.44,.44,.01,'water',20);b.cyl((mx,my,mz),.12,.1,.7,'pale',12);b.cyl((mx,my,mz+.7),.3,.34,.08,'pale',16);b.cyl((mx,my,mz+.78),.07,.02,.4,'au',8)
for i in range(7):
    a=i*2*math.pi/7+.5;x,y=mx+math.cos(a)*1.4,my+math.sin(a)*1.35;z=H(x,y);an=a+math.pi/2;co_,si=math.cos(an),math.sin(an);q=lambda u,v,w:(x+u*co_-v*si,y+u*si+v*co_,z+w)
    for u in(-.3,.3):
        for v in(-.2,.2):b.box(q(u,v,0),(.035,.035,.6),'wood',an)
    b.box(q(0,0,.03),(.56,.34,.24),'wood',an);b.f([q(-.38,-.32,.52),q(.38,-.32,.52),q(.38,.28,.78),q(-.38,.28,.78)],['cl1','cl2','cl3'][i%3]);lamp(x,y,z+.5,12,(1,.5,.2),.05)
b.ob('market')
b=B();rs=random.Random(3)
for i in range(46):
    x,y=15.3+rs.uniform(-2.6,2.6),20.4+rs.uniform(-2.6,2.4)
    if segdist(x,y)<1.05:continue
    z=H(x,y)
    if i%3:b.box((x,y,z-.05),(.24,.08,.42),'stone',rs.uniform(-.3,.3),.85)
    else:b.box((x,y,z-.05),(.07,.07,.62),'stone');b.box((x,y,z+.32),(.3,.06,.07),'stone')
b.ob('grave');used.append((15.3,20.4,3.4));lamp(15.3,20.6,H(15.3,20.6)+1.2,34,(.45,.65,1),.2);lamp(13.9,19.4,H(14,19.4)+.9,14,(.45,.65,1),.2)
def church(x,y,s):
    b=B();b.box((0,0,-.4),(1.25,.6,1.0),'pale')
    for q in(-1,1):b.f([(-.66,q*.36,.57),(.66,q*.36,.57),(.66,0,1.12),(-.66,0,1.12)],'roof');b.f([(q*.625,-.3,.6),(q*.625,.3,.6),(q*.625,0,1.1)],'pale')
    b.box((-.72,0,-.4),(.42,.42,1.85),'pale');b.cyl((-.72,0,1.45),.31,0,1.0,'roof',8);b.box((-.72,0,2.4),(.02,.02,.2),'au');b.box((-.72,0,2.5),(.1,.02,.02),'au')
    for q in(-1,1):
        for k in(-.3,0,.3,.52):b.box((k,q*.3,.12),(.08,.02,.32),'win')
    b.box((-.72,-.21,.95),(.12,.02,.24),'win');b.box((-.72,-.21,-.05),(.16,.03,.32),'wood');b.ob('church',(x,y,H(x,y)),0,s);used.append((x,y,s*1.15));lamp(x-.9*s,y-.6*s,H(x,y)+.8,24)
church(18.6,25.8,1.7)
gx,gy=1.3,38.4;z=H(gx,gy);b=B()
for s in(-1,1):
    tower(b,gx+s*1.25,gy,z,.55,2.4,1.5,lit=2);b.box((gx+s*2.7,gy,z-1),(2.4,.4,2.2),'stone');crenel(b,gx+s*2.7,gy,z+1.2,2.4,.4,0,'stone',.14);tower(b,gx+s*4.1,gy,z-.2,.42,1.7,None,lit=1);lamp(gx+s*.8,gy-.7,z+1,24);lamp(gx+s*.8,gy+.7,z+1,24)
    used+=[(gx+s*u,gy,1.5) for u in(1.2,2.6,4)]
b.box((gx,gy,z+1.45),(1.9,.7,.7),'stone');crenel(b,gx,gy,z+2.15,1.9,.7,0,'stone',.14);b.box((gx,gy-.38,z+1.5),(.4,.03,.6),'ban');b.ob('gate')
gx,gy=-19.2,33;z=H(gx,gy);b=B()
for s in(-1,1):b.box((gx+s*.8,gy,z-.3),(.36,.36,2.3),'stone');b.cyl((gx+s*.8,gy,z+2),.3,0,.6,'roof',4);lamp(gx+s*.8,gy-.45,z+1.5,30)
b.box((gx,gy,z+1.6),(1.7,.3,.3),'stone');b.box((gx,gy-.17,z+.85),(.62,.03,.75),'ban');b.ob('dock');used.append((gx,gy,1.4))
def fort(x,y,s,wm,rm):
    b=B();T=[(-1.6,-1.2,.42,1.6,1.1),(1.6,-1.2,.42,1.6,1.1),(-1.6,1.2,.42,2.1,1.2),(1.6,1.2,.42,2.1,1.2),(0,.3,.62,3.4,1.7),(-.75,.1,.3,2.6,1.1),(.75,.1,.3,2.6,1.1)]
    for x0,y0,l,a in[(0,-1.2,3.2,0),(0,1.2,3.2,0),(-1.6,0,2.4,1.57),(1.6,0,2.4,1.57)]:b.box((x0,y0,-1),(l,.3,2.0),wm,a);crenel(b,x0,y0,1.0,l,.34,a,wm,.2)
    b.box((0,.3,-1),(1.7,1.2,2.6),wm);b.box((0,-1.37,0),(.5,.05,.7),'wood')
    for t in T:tower(b,t[0],t[1],0,t[2],t[3],t[4],wm,rm,12,2)
    b.ob('fort',(x,y,H(x,y)),0,s);used.append((x,y,2.6*s))
    for q in(-.8,.8):lamp(x+q*s,y-1.7*s,H(x,y)+1,60)
    lamp(x,y-.7*s,H(x,y)+2.2*s,50)
fort(26,63,2.0,'sand','redr');fort(-1,84,2.0,'pale','snowr');fort(-19,45,1.1,'pale','teal')
hamlet(0,23.2,4.9,6.3,20,1.3,ex=.75);hamlet(-5.3,-8.4,1.7,2.4,3,1.3);hamlet(6.8,-7.2,1.6,2.4,3,1.3);hamlet(-9,-13,0,3,4,1.4);hamlet(12,1.5,0,2.5,4,1.4);hamlet(-3.2,.8,0,1.6,3,1.35);hamlet(3.2,-9,0,1.6,2,1.3);hamlet(12.4,13.4,0,2.4,5,1.4);hamlet(3.5,33,0,.6,1,1.2);hamlet(9.8,31.8,0,2.2,5,1.4);hamlet(-2.8,36,0,2.4,5,1.4);hamlet(-19,41,1,2.4,3,1.3);hamlet(8.8,43.8,0,1.6,3,1.4);hamlet(8,53,1.5,5,7,1.5);hamlet(0,47,0,2.4,4,1.4);hamlet(-13.4,28,1,1.8,2,1.1)
# ต้นไม้ยักษ์ลูโทเนีย
n0=set(col.objects);OFF=[0,0,0];CITY=dict(lu=(0,0));GH=lambda x,y:0
exec(cut(Q,"b=B()\ndef limb(","for i in range(16):a=U").replace('1.25,8.2,3)','1.3,6.4,3)').replace('range(900)','range(240)').replace('*.085','*.17').replace('*.055','*.11'))
for o in set(col.objects)-n0:o.scale=[v*1.25 for v in o.scale];o.location=Vector((8,57.5,H(8,57.5)))+o.location*1.25
used.append((8,57.5,4))
for i in range(12):a=U(0,6.28);r=U(2,5);lamp(8+math.cos(a)*r,56+math.sin(a)*r*.7,U(8,10),30,(1,.62,.2))
# ---------- ป่า ----------
exec(cut(Q,'def cone(','RP=np'));TRE=[]
def pmesh(nm,pr,m):
    me=bpy.data.meshes.new(nm);me.from_pydata(pr[0].tolist(),[],pr[1].tolist());me.materials.append(M[m]);return me
PT=[pmesh('blob',blob(),'leaf2'),pmesh('pine',pine,'leaf1'),pmesh('spine',pine,'tsn')]
xa=[];BK=[]
for _ in range(90000):
    x,y=U(-34,42),U(-40,100);i=int((x-GX0)/ST);j=int((y-GY0)/ST);h=Hh[j,i]
    if h<.47 or sl[j,i]>.9 or h>6 or desert[j,i]>.3:continue
    out=max(-y-20,x-20,y-52,-22-x);cl=v1[j,i];pbb=.016+.42*(cl>.6)+.07*max(0,min(1,out/6))
    if R()>pbb:continue
    if segdist(x,y)<1.15 or math.hypot(x,(y-22.8)/.9)<6.5 or any(math.hypot(x-u,y-v)<max(1.25,w) for u,v,w in used):continue
    if y<50 and any(abs(x-p[0])<1.3 and -3.4<y-p[1]<.5 for p in P):continue
    if any((x-t[0])**2+(y-t[1])**2<.9 for t in xa[-900:]):continue
    k=2 if snow[j,i]>.5 else 0 if R()<(.6 if out<2 else .25) else 1;s=1.5+.7*R();rz=U(0,6.28);xa.append((x,y));o=inst(PT[k],(x,y,h-.1),rz,s);TRE.append((k,x,y,h-.1,s,rz))
print('trees',len(TRE),'pins',len(P))
# ---------- ไฟ ฟ้า ----------
fb=B()
for x,y,z,e,c_,r in LT:
    if c_[0]==1 and c_[1]<.6:fb.cyl((x,y,z-.03),.05,.01,.14,'fire',5)
    l=bpy.data.lights.new('l','POINT');l.energy=e*1.6;l.color=c_;l.shadow_soft_size=r;o=bpy.data.objects.new('l',l);o.location=(x,y,z+.05);col.objects.link(o)
fb.ob('fires')
wd=bpy.data.worlds.new('w');sc.world=wd;wd.use_nodes=True;bg=wd.node_tree.nodes['Background'];bg.inputs[0].default_value=(.16,.22,.36,1);bg.inputs[1].default_value=.34
s=bpy.data.lights.new('sun','SUN');s.energy=1.9;s.color=(.6,.74,1);s.angle=.03;o=bpy.data.objects.new('sun',s);o.rotation_euler=(math.radians(52),0,math.radians(-58));col.objects.link(o);sun=o.rotation_euler.to_matrix()@Vector((0,0,1))
# ---------- รวมชิ้นนิ่ง ซอยหน้าใหญ่ให้รับแสงละเอียด ----------
bpy.context.view_layer.update()
INAMES=('h','leaf','blob','pine','spine');isin=lambda o:o.type=='MESH' and o.data.name.split('.')[0] in INAMES
stat=[o for o in col.objects if o.type=='MESH' and not isin(o) and o not in(TN,TF)];bm=bmesh.new()
def fixn(me):   # เชื่อมจุดซ้ำแล้วหันหน้าออกนอก ไม่งั้นด้านกลับจะอบออกมาดำ
    q=bmesh.new();q.from_mesh(me);bmesh.ops.remove_doubles(q,verts=q.verts,dist=1e-4);bmesh.ops.recalc_face_normals(q,faces=q.faces);pi=MK.index('path');q.normal_update()
    for f in q.faces:
        if f.material_index==pi and len(me.materials)>1 and me.name.startswith('rib') and f.normal.z<-.5:f.normal_flip()
    q.to_mesh(me);q.free()
for me in HS:fixn(me)
for o in stat:
    me=o.data.copy();me.name=o.data.name+'_';fixn(me);me.transform(o.matrix_world);bm.from_mesh(me)
    bpy.data.objects.remove(o)
for lim in(2.6,1.3):
    e=[e for e in bm.edges if e.calc_length()>lim and e.verts[0].co.y<60];bmesh.ops.subdivide_edges(bm,edges=e,cuts=1,use_grid_fill=True)
sm=bpy.data.meshes.new('static');bm.to_mesh(sm)
for k in MK:sm.materials.append(M[k])
SO=bpy.data.objects.new('static',sm);col.objects.link(SO);print('static polys',len(sm.polygons),'t',round(time.time()-T0))
# ---------- อบแสง ----------
for o,n_ in((SO,'corner'),(TF,'corner')):
    a=o.data.color_attributes.new('Bk','FLOAT_COLOR','CORNER');o.data.color_attributes.active_color=a
li=bpy.data.images.new('lm',TS,round(TS*(NY1-NY0)/(NX1-NX0)),float_buffer=True);tn=tm.node_tree.nodes.new('ShaderNodeTexImage');tn.image=li;tm.node_tree.nodes.active=tn
if SPP:
    sc.render.engine='CYCLES';cy=sc.cycles;cy.samples=SPP;cy.max_bounces=3;cy.use_light_tree=True;cy.sample_clamp_indirect=3;cy.sample_clamp_direct=20;cy.use_denoising=True
    def bake(o,target,pf,**k):
        for q in col.objects:q.select_set(q==o)
        bpy.context.view_layer.objects.active=o;bpy.ops.object.bake(type='DIFFUSE',pass_filter=pf,target=target,**k);print('baked',o.name,round(time.time()-T0),flush=True)
    bake(TN,'IMAGE_TEXTURES',{'DIRECT','INDIRECT','COLOR'},margin=4)
    cy.samples=SPP*2;bake(TF,'VERTEX_COLORS',{'DIRECT','INDIRECT','COLOR'});bake(SO,'VERTEX_COLORS',{'DIRECT','INDIRECT'})
    q=np.empty(li.size[0]*li.size[1]*4,'f');li.pixels.foreach_get(q);np.save(OUT+'/ground.npy',q.reshape(li.size[1],li.size[0],4)[::-1,:,:3].astype('f2'))
def lay(me):
    a=me.color_attributes['Bk'];q=np.empty(len(a.data)*4,'f');a.data.foreach_get('color',q);return q.reshape(-1,4)[:,:3]
def grab(me,light=None):
    me.calc_loop_triangles();n=len(me.loop_triangles);tl=np.empty(n*3,'i');me.loop_triangles.foreach_get('loops',tl);tm_=np.empty(n,'i');me.loop_triangles.foreach_get('material_index',tm_);vi=np.empty(len(me.loops),'i');me.loops.foreach_get('vertex_index',vi);co=np.empty(len(me.vertices)*3,'f');me.vertices.foreach_get('co',co);co=co.reshape(-1,3)
    return dict(pos=co[vi[tl]],mat=tm_,**({'light':light[tl]} if light is not None else {}))
np.savez(OUT+'/static.npz',**grab(sm,lay(sm)));np.savez(OUT+'/far.npz',**grab(TF.data,lay(TF.data)))
ms={};it=[]
for o in col.objects:
    if isin(o):
        k=o.data.name
        if k not in ms:ms[k]=grab(o.data);ms[k]['names']=[m.name for m in o.data.materials]
        l=o.matrix_world.translation;e=o.matrix_world.to_euler();s=o.matrix_world.to_scale();w=np.zeros(3)
        for x,y,z,en,c_,r in LT:
            d2=(x-l[0])**2+(y-l[1])**2+(z-l[2]-.8)**2
            if d2<60:w+=np.array(c_)*en*1.6/(4*math.pi**2*max(d2,.5))
        it.append([k,*[round(v,3) for v in(*l,e.z,s.x)],*[round(float(v),3) for v in w]])
np.savez(OUT+'/protos.npz',**{f'{k}|{a}':v for k,d in ms.items() for a,v in d.items()})
np.savez_compressed(OUT+'/grid.npz',sd=SD.astype('f2'),h=Hh.astype('f2'),near=vN.astype('f4'),nearf=fN)
json.dump(dict(mk=MK,sun=list(sun),near=[NX0,NX1,NY0,NY1],grid=[GX0,GX1,GY0,GY1],inst=it,edges=E,pins=[[x,y,round(max(H(x,y),.12),3),k,ZN(x,y)] for x,y,k in P]),open(OUT+'/meta.json','w'))
if os.environ.get('SHOT'):   # ภาพตรวจ / ฉากหลังหน้าต่อสู้: SHOT="x,y,สูงจากพื้น,ก้ม,หัน[,มุมกล้อง];…" RES=กว้างxสูง SAM=samples → shot0.png …
    cam=bpy.data.cameras.new('c');co=bpy.data.objects.new('c',cam);col.objects.link(co);sc.camera=co;cam.clip_end=3000;sc.render.engine='CYCLES';sc.cycles.samples=int(os.environ.get('SAM',10));sc.cycles.use_denoising=True;sc.render.resolution_x,sc.render.resolution_y=map(int,os.environ.get('RES','600x800').split('x'));sc.view_settings.view_transform='AgX';sc.view_settings.exposure=1.2;sc.render.image_settings.file_format='PNG';sc.render.film_transparent='CLEAR' in os.environ
    for n,t in enumerate(os.environ['SHOT'].split(';')):
        v=[float(q) for q in t.split(',')];co.location=(v[0],v[1],max(H(v[0],v[1]),0)+v[2]);co.rotation_euler=(math.radians(90-v[3]),0,math.radians(v[4]));cam.angle=math.radians(v[5] if len(v)>5 else 58);sc.render.filepath=OUT+f'/shot{n}.png';bpy.ops.render.render(write_still=True)
print('done',round(time.time()-T0))
