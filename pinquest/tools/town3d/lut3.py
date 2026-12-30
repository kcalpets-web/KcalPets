# ลูโทเนีย 3D (เมืองที่ 3) · ภาพร่าง: SHOT="…" RES=… SAM=… python lut3.py <โฟลเดอร์ออก>   เมืองรอบต้นไม้ยักษ์กลางป่า เริ่มจากสะพานทางตะวันตก (มาจากเมืองหลวง) · ใช้ชิ้นส่วนร่วมกับ lt3.py / van3.py / city.py / world.py
import os,sys
D=os.path.dirname(os.path.abspath(__file__));LS=open(D+'/lt3.py').read();VS=open(D+'/van3.py').read();BAKE=len(sys.argv)>2;sys.argv=[sys.argv[0],sys.argv[1],sys.argv[2] if BAKE else '0',*sys.argv[3:]]
def part(a,b,S=None):S=S or LS;i=S.index(a);return S[i:S.index(b,i)]
exec(part('import os,sys,math','# ---------- พื้นดิน'))
GX0,GX1,GY0,GY1,ST=-56,56,-52,72,.25
xs=np.arange(GX0,GX1+.01,ST);ys=np.arange(GY0,GY1+.01,ST);XX,YY=np.meshgrid(xs,ys);rg=np.random.default_rng(9);exec(cut(Q,'def noise(','W1='))
n1=(fbm(8,4,20)-.5);n2=(fbm(2.4,3,30)-.5)
# แม่น้ำใหญ่ทางตะวันตก · ลำธารจากเนินตะวันออกเฉียงเหนือ อ้อมเมืองลงแม่น้ำ · บึงหมอกในป่าลึก
RV=smooth([(-17,-52),(-21,-38),(-20.5,-24),(-17.5,-12),(-18.5,0),(-22,12),(-23,26),(-20,42),(-23,72)]);dr=dline(RV)+n2*.7
SR=smooth([(27,33),(21,28.5),(14.5,26.6),(13.2,20),(14.6,13),(12.4,6),(6,2.4),(-1,3),(-7,1),(-12,2.6),(-18.5,1.5)]);ds=dline(SR)+n2*.35
SD=np.minimum(dr-3.0,ds-.85);SD=np.minimum(SD,(np.hypot((XX-21.5)/3.4,(YY-15.5)/2.7)-1)*2.6+n2*.6)
Hh=np.where(SD>0,.44*sst(0,.7,SD)+.55*fbm(6,4,40)*sst(.5,6,SD),-.6*sst(0,1.6,-SD))
def lift(x,y,rx,ry,h,k=1.35):
    global Hh;d=np.hypot((XX-x)/rx,(YY-y)/ry);Hh=Hh+h*(1-sst(1,k,d))
TX_,TY_=1.5,19.2;lift(TX_,TY_,4.6,3.7,.8,1.25);RG=ridge(9,7,50)
def hill(x,y,h,r):
    global Hh
    q=np.clip(1-np.hypot(XX-x+n2*1.5*min(1,r/8),YY-y+n1*4*min(1,r/8))/r,0,1);Hh=np.maximum(Hh,np.where(SD>0,h*q**1.05*(.6+.75*RG),-9))
for a in[(36,40,12,11),(46,28,14,12),(30,52,13,11),(16,58,12,12),(0,62,14,13),(-10,54,9,9),(48,8,11,11),(50,-12,12,12),(44,-32,10,11),(26,-46,9,10),(8,-50,10,10),(-36,46,11,11),(-44,20,11,12),(-46,-8,12,12),(-40,-34,10,11),(27.2,21,2.6,2),(17.6,31.4,3,2.2),(-12.5,29.4,2.6,2),(8.6,-19.6,2.2,1.8),(-11.6,-13.4,2.2,1.7),(17.4,-8.4,2.6,1.9),(10,-4.4,1.6,1.2)]:hill(*a)
Hh+=np.where(Hh>1.6,(ridge(2.6,5,140)-.35)*np.clip((Hh-1.6)*.3,0,1.7),0)
exec(part('def H(x,y):','# ---------- หมุด'))
# ---------- หมุด: s เริ่ม m มอน d ขุด h ร้าน b บอส g ไปเมืองถัดไป (ทาร์ ทางเหนือ) ----------
P=[(-13.4,-15.6,'s'),(-10.6,-15.8,'m'),(-8.2,-13.6,'m'),(-8.4,-17.8,'d'),(-5.4,-16.2,'m'),(-2.6,-17.8,'h'),(-5.4,-12.2,'m'),(-8.6,-10,'m'),(-6.2,-7.6,'d'),(-2.6,-13.4,'m'),(.4,-15.4,'m'),(3.4,-16.6,'m'),(6.2,-15,'d'),(-1.4,-10,'m'),(2,-11.6,'m'),(5,-10.8,'m'),(8.4,-12.4,'m'),(11.4,-13.6,'h'),(-3.4,-6.4,'m'),(.4,-7,'m'),(3.8,-7.4,'m'),(7.6,-8,'m'),(11,-9.4,'m'),(13.8,-11,'m'),(16.6,-12.4,'d'),
 (.4,-3.6,'h'),(-2.6,-2.4,'m'),(-5.6,-3.8,'m'),(-9,-5,'m'),(-11.6,-2.8,'d'),(3.8,-3.6,'m'),(14,-7.6,'m'),(14.6,-4,'m'),(17.6,-2,'m'),(17.4,1.6,'h'),(14.8,-.4,'m'),(20.4,.4,'d'),(18.8,5,'m'),(17.4,8.4,'m'),(20.4,9.6,'m'),(23.6,8,'d'),(25.4,11.2,'m'),(26.4,15,'m'),(25.6,18.8,'m'),(22.4,20.4,'h'),(18.6,21.4,'m'),(17.2,17.6,'d'),(17,13.4,'m'),(20.4,24,'m'),(23.6,24.8,'d'),
 (.4,6,'m'),(-2.6,7.4,'m'),(3.6,7.8,'h'),(-5.6,9.4,'m'),(-8.4,7,'d'),(-7,12.6,'m'),(-3.6,11.6,'m'),(.6,10.4,'m'),(1.5,13.6,'b'),(5.4,11.4,'m'),(8.6,10,'m'),(8.4,14,'m'),(9.6,18,'h'),(9.4,22,'m'),(-6.6,16.4,'m'),(-6.4,20.4,'h'),(-10,18.4,'m'),(-13,16.4,'d'),(-11,22,'m'),(-5.6,24.2,'m'),(-2.4,26.4,'m'),(1.4,27.2,'m'),(5.4,26,'m'),(-8.6,26.2,'d'),(1.8,30.8,'m'),(5.2,32.6,'h'),(1,34.6,'m'),(-2.6,32.8,'d'),(2.6,38.4,'g')]
E=[(0,1),(1,2),(1,3),(3,4),(2,4),(4,5),(4,6),(2,6),(6,7),(7,8),(6,9),(9,10),(5,10),(10,11),(11,12),(9,13),(13,14),(10,14),(14,15),(15,16),(12,16),(16,17),(8,18),(13,18),(18,19),(13,19),(19,20),(15,20),(20,21),(21,22),(22,23),(17,23),(23,24),(19,25),(25,26),(26,27),(27,28),(28,29),(18,27),(25,30),(30,20),(23,31),(31,32),(32,33),(33,34),(34,35),(35,32),(33,36),(34,37),(37,38),(38,39),(39,40),(40,41),(41,42),(42,43),(43,44),(44,45),(45,46),(46,47),(47,38),(45,48),(48,49),(44,48),
 (25,50),(50,51),(50,52),(51,53),(53,54),(53,55),(55,56),(56,51),(56,57),(57,52),(57,58),(52,59),(57,59),(59,60),(60,61),(61,62),(62,63),(47,60),(45,62),(55,64),(64,65),(64,66),(66,67),(66,68),(68,65),(65,69),(69,70),(70,71),(71,72),(72,63),(69,73),(73,68),(71,74),(74,75),(75,76),(76,77),(77,74),(76,78)]
DK=set()   # สะพานยาว: แทรกหมุดบนชาน
for a,b in[(25,50),(45,62),(47,60)]:
    E.remove((a,b));t=.5;P.append((P[a][0]*(1-t)+P[b][0]*t,P[a][1]*(1-t)+P[b][1]*t,'m'));DK.add(len(P)-1);E+=[(a,len(P)-1),(len(P)-1,b)]
E=sorted({(min(a,b),max(a,b)) for a,b in E})
# เขต: 18 ทุ่งและทางเดินป่า (หมาป่า) 19 ทุ่งหมูป่า 20 ป่าลึก (หมี) 21 หน้าต้นไม้ยักษ์
def ZN(x,y):return 21 if math.hypot(x-TX_,y-TY_)<7 else 20 if x>13.2 and y>-6 or y>25 else 19 if y<-9 else 18
used=[];exec(part('def segdist(','# ---------- สีพื้น'))
i_=[i for i,p in enumerate(P) if not H(*p[:2])>.3];print('pins',len(P),'edges',len(E),'เปียก',[(i,*P[i][:2],round(H(*P[i][:2]),2)) for i in i_],'สูง',[i for i,p in enumerate(P) if H(*p[:2])>1.7],'ชิด',[(i,j) for i in range(len(P)) for j in range(i) if math.dist(P[i][:2],P[j][:2])<2.3])
adj={i:[] for i in range(len(P))};[(adj[a].append(b),adj[b].append(a)) for a,b in E];s_={0};q=[0]
while q:
    for v in adj[q.pop()]:
        if v not in s_:s_.add(v);q.append(v)
print('ถึงกัน',len(s_),'ยาว',[(a,b,round(math.dist(P[a][:2],P[b][:2]),1)) for a,b in E if math.dist(P[a][:2],P[b][:2])>4.6])
# ---------- สีพื้น ----------
c=lambda *a:np.array(a,'f');cm=lambda a,b,w:a*(1-w[...,None])+b*w[...,None]
ny,nx=Hh.shape;gy_,gx_=np.gradient(Hh,ST);sl=np.hypot(gx_,gy_);v1=fbm(5,4,80);v2=fbm(1.2,3,90);v3=fbm(.7,2,95)
deep=np.clip(sst(12,17,XX+n1*5)*sst(-8,-3,YY+n1*5)+sst(23,27,YY+n1*4),0,1);g=np.broadcast_to(c(.075,.155,.045),(ny,nx,3)).copy();g=cm(g,c(.20,.22,.07),np.clip(v1*1.9-.55,0,1)*(1-deep));g=cm(g,c(.050,.085,.045),deep*.8);g=cm(g,c(.10,.065,.035),np.clip(v2*2.2-1.1,0,.75)*(.35+.65*deep));g=cm(g,c(.040,.13,.040),np.clip(v3*2-1.05,0,.8)*deep)
g=cm(g,c(.34,.28,.19),1-sst(.32,.45,Hh));g=cm(g,c(.17,.16,.14),sst(.75,1.3,sl)*(Hh>.62));w=1-sst(.75,1.15,np.hypot((XX-TX_)/8.2,(YY-TY_)/6.6)+n2*.12);g=cm(g,c(.22,.17,.11),w*.6);g*=(.62+.42*v2+.34*v3)[...,None]
exec(part("im=bpy.data.images.new('alb'",'NX0,NX1'));NX0,NX1,NY0,NY1=-26,30,-26,42
exec(part('def ter(','# ---------- ปราสาทไลท์ทาวน์'))
b=B()
for i in DK:
    x,y=P[i][:2];b.cyl((x,y,.42),1.02,1.02,.12,'path',14);[b.cyl((x+math.cos(a*1.047)*.9,y+math.sin(a*1.047)*.9,-.8),.07,.07,1.6,'bark',6) for a in range(6)]
b.ob('deck')
# สะพานใหญ่ข้ามแม่น้ำ (จุดเริ่ม)
ribbon((-13.4,-15.6),(-25.5,-16.4))
HS=[house(w,d,h,rf,l,s) for w,d,h,rf,l,s in[(.72,.5,.42,.95,8,0),(.6,.48,.6,1.0,8,0),(.8,.52,.5,.95,8,2),(.6,.46,.44,1.0,7,1)]]
exec(part('def hamlet(','# ---------- ลานตลาด'))
# ---------- ต้นไม้ยักษ์ + ปราสาทไม้ในลำต้น ----------
M['moss']=flat('moss',(.05,.13,.03),.95);M['glow']=flat('glow',(.10,.55,.42),.6);M['cap']=flat('cap',(.30,.055,.035),.6);M['stem']=flat('stem',(.42,.38,.30),.8);M['vine']=flat('vine',(.028,.07,.022),.7);M['pet']=flat('pet',(.30,.10,.52),.6);MK[:]=list(M)
n0=set(col.objects);OFF=[0,0,0];CITY=dict(lu=(0,0));GH=lambda x,y:0;GK=1.55
exec(cut(Q,"b=B()\ndef limb(","for i in range(16):a=U").replace('1.25,8.2,3)','1.55,6.2,3)').replace('range(900)','range(300)').replace('*.085','*.16').replace('*.055','*.10'))
for o in set(col.objects)-n0:o.scale=[v*GK for v in o.scale];o.location=Vector((TX_,TY_+.8,H(TX_,TY_)))+o.location*GK
used.append((TX_,TY_,5.4));tz=H(TX_,TY_);b=B()
fy=TY_-2.35   # หน้าปราสาทติดลำต้น
b.box((TX_,fy+.4,tz-.6),(2.6,1.6,3.0),'pale');crenel(b,TX_,fy+.4,tz+2.4,2.6,1.6,0,'pale',.18)
b.box((TX_,fy-.42,tz-.1),(.95,.08,1.45),'wood');b.box((TX_,fy-.45,tz+1.55),(.5,.04,.62),'ban')
for s in(-1,1):
    tower(b,TX_+s*1.55,fy,tz-.3,.52,3.3,1.7,'pale','teal',14,3);tower(b,TX_+s*2.75,fy+.9,tz-.3,.42,2.4,1.4,'pale','teal',12,2);tower(b,TX_+s*1.0,fy+1.6,tz+1.8,.40,3.0,1.5,'pale','teal',12,2);b.box((TX_+s*.8,fy-.40,tz+1.0),(.2,.05,.4),'win');b.box((TX_+s*.48,fy-.52,tz-.1),(.16,.16,1.7),'bark');b.box((TX_+s*2.2,fy+.45,tz-.4),(1.4,.3,1.8),'pale',s*.65)
    lamp(TX_+s*.75,fy-.9,tz+1.2,40);lamp(TX_+s*2.1,fy-.7,tz+1.6,30);lamp(TX_+s*3.2,fy+.3,tz+3.2,26)
    for k in range(3):b.cyl((TX_+s*(1.1+k*.55),fy-1.0-.12*k,tz-.4),.10,.02,1.0+.3*k,'vine',6)
lamp(TX_,fy-1.1,tz+.8,46);lamp(TX_,fy+.2,tz+4.6,60,(.6,.30,1),.3);lamp(TX_-2.6,fy-1.6,tz+.5,30,(.55,.25,1),.2);lamp(TX_+2.6,fy-1.6,tz+.5,30,(.55,.25,1),.2)
# เถาวัลย์เงาพันหน้าปราสาท (ไนท์แมร์ครอบงำ)
for v in range(7):
    a0=U(-1,1);pr=None
    for i in range(15):
        t=i/14;x=TX_+a0*2.6+math.sin(t*5+v)*.42;y=fy-.58-.12*math.sin(t*9+v)+(.9*max(0,abs(x-TX_)-1.7) if abs(x-TX_)>1.7 else 0);z=tz-.2+t*(2.4+.8*(v%3))
        r_=.13*(1-t)+.03;row=[(x+math.cos(k*1.2566)*r_,y+math.sin(k*1.2566)*r_,z) for k in range(5)]
        if pr:[b.f([pr[k],pr[(k+1)%5],row[(k+1)%5],row[k]],'vine') for k in range(5)]
        pr=row
        if i%4==2:
            for k in range(6):a=k*1.047;b.f([(x,y-.1,z),(x+math.cos(a)*.13,y-.13,z+math.sin(a)*.13),(x+math.cos(a+.6)*.17,y-.1,z+math.sin(a+.6)*.17),(x+math.cos(a+1)*.12,y-.13,z+math.sin(a+1)*.12)],'pet')
b.ob('castle')
for i in range(14):a=U(0,6.28);r=U(2,6);lamp(TX_+math.cos(a)*r,TY_+.8+math.sin(a)*r*.7,tz+U(9,12),34,(1,.62,.2))
# ---------- บ้านในป่า ----------
hamlet(TX_,TY_,5.8,7.6,17,1.35,ex=.75);hamlet(-7.8,20,1.8,3.4,4,1.3);hamlet(9.8,18,1.6,3.0,4,1.3);hamlet(-2.6,-20.2,0,2.4,4,1.35);hamlet(12.6,-15.6,0,2.2,3,1.35);hamlet(.6,-1.4,1,2.4,2,1.25);hamlet(20,2.6,0,1.9,3,1.3);hamlet(24.6,21.8,0,2.0,2,1.3);hamlet(6.6,34,0,2,4,1.3);hamlet(4.4,6,.8,2.4,3,1.25);hamlet(-13.6,-18.6,0,1.8,2,1.3)
# ---------- วงหินโบราณในป่าลึก · ขอนไม้ เห็ดเรืองแสง หินมีมอส ----------
b=B()
for i in range(9):
    a=i*math.tau/9;x,y=21.6+math.cos(a)*2.0,28.4+math.sin(a)*1.6
    if segdist(x,y)<.9:continue
    z=H(x,y);h=U(1.1,2.1);b.box((x,y,z-.3),(.42,.3,h),'stone',a,.8);b.box((x,y,z-.3+h),(.40,.28,.06),'moss',a,.8)
used.append((21.6,28.4,2.4));lamp(21.6,28.4,H(21.6,28.4)+.7,40,(.25,.9,.75),.25);b.ob('ring')
b=B();mush=0
def shroom(x,y,k):
    z=H(x,y)
    for _ in range(4):
        u,v=x+U(-.28,.28)*k,y+U(-.28,.28)*k;h=U(.16,.42)*k;b.cyl((u,v,z-.05),.045*k,.03*k,h+.05,'stem',6);b.cyl((u,v,z+h-.02),.15*k,.05*k,.07*k,m_,9);b.cyl((u,v,z+h+.05*k),.05*k,0,.03*k,m_,9)
for _ in range(9000):
    x,y=U(-14,28),U(-20,38)
    if mush>46 or H(x,y)<.46 or H(x,y)>1.8 or not .62<segdist(x,y)<2.4 or any(math.hypot(x-p[0],y-p[1])<1.25 for p in P) or any(math.hypot(x-u,y-v)<max(.8,w) for u,v,w in used):continue
    dp=ZN(x,y)==20;m_='glow' if dp else 'cap'
    if not dp and R()<.6:continue
    shroom(x,y,1.35 if dp else 1.1);used.append((x,y,.5));mush+=1
    if dp and mush%2==0:lamp(x,y,H(x,y)+.5,9,(.2,.9,.7),.1)
lg=0
for _ in range(6000):
    x,y=U(-14,28),U(-20,38)
    if lg>20 or H(x,y)<.5 or H(x,y)>1.6 or not 1.3<segdist(x,y)<3 or any(math.hypot(x-u,y-v)<max(1.3,w) for u,v,w in used):continue
    a=U(-.7,.7);z=H(x,y);L_=U(.7,1.1);b.box((x,y,z-.05),(2*L_,.42,.40),'bark',a);b.box((x,y,z+.35),(1.7*L_,.30,.05),'moss',a);used.append((x,y,1.0));lg+=1
b.ob('deco')
# ซุ้มทางไปทาร์ และซุ้มทางเข้า
for gx,gy in((2.6,40.0),(-15.4,-15.7)):
    z=H(gx,gy);b=B();side=gx<0
    for s in(-1,1):px_,py_=(gx,gy+s*.95) if side else (gx+s*.95,gy);b.cyl((px_,py_,z-.8),.26,.20,3.0,'bark',9);b.cyl((px_,py_,z+2.2),.42,0,.5,'teal',6);lamp(px_-(.0 if side else 0),py_-(.4 if not side else s*.4),z+1.5,30);used.append((px_,py_,1))
    b.box((gx,gy,z+1.75),(.26,2.3,.26) if side else (2.3,.26,.26),'bark')
    if not side:b.box((gx,gy-.17,z+.95),(.62,.03,.75),'ban')
    b.ob('dock')
# ---------- ป่า ----------
exec(cut(Q,'def cone(','RP=np'));exec(part('def pmesh(','xa=[]'));TRE=0;xa=[]
for _ in range(110000):
    x,y=U(-40,44),U(-34,54);i=int((x-GX0)/ST);j=int((y-GY0)/ST);h=Hh[j,i]
    if h<.47 or sl[j,i]>.9 or h>6:continue
    dp=deep[j,i];out=max(-y-19,x-28,y-39,-15-x);pbb=.030+.34*(v1[j,i]>.60)+.20*dp+.05*max(0,min(1,out/5))
    if R()>pbb or segdist(x,y)<1.2 or math.hypot(x-TX_,(y-TY_)/.85)<6.4 or any(math.hypot(x-u,y-v)<max(1.15,w) for u,v,w in used):continue
    if out<3 and any(abs(x-p[0])<1.3 and -3.2<y-p[1]<.5 for p in P):continue
    if any((x-t[0])**2+(y-t[1])**2<.95 for t in xa[-1500:]):continue
    k=1 if R()<(.88 if dp>.5 else .55) else 0;s=1.55+.8*R()+(.5 if dp>.5 else 0);xa.append((x,y));inst(PT[k],(x,y,h-.1),U(0,6.28),s);TRE+=1
print('trees',TRE,'lamps',len(LT),'mush',mush,'logs',lg)
if os.environ.get('PINS','1')=='1' and not BAKE:
    for k,cc in(('pr',(.62,.40,.10)),('pm',(.55,.50,.42)),('ph',(.95,.55,.08)),('pd',(.03,.35,.25)),('ps',(.03,.16,.55)),('pb',(.45,.02,.02)),('pg',(.3,.3,.8))):M[k]=flat(k,cc,.45);MK.append(k)
    b=B()
    for x,y,t in P:z=max(H(x,y),.52 if H(x,y)<.3 else 0)+.02;b.cyl((x,y,z),.86,.86,.17,'pr',28);b.cyl((x,y,z+.17),.68,.68,.02,'p'+t,28)
    b.ob('pins')
# ---------- ไฟ ฟ้าคืนหมอก ----------
fb=B()
for x,y,z,e,c_,r in LT:
    if c_[0]==1 and c_[1]<.6:fb.cyl((x,y,z-.03),.05,.01,.14,'fire',5)
    l=bpy.data.lights.new('l','POINT');l.energy=e*1.6;l.color=c_;l.shadow_soft_size=r;o=bpy.data.objects.new('l',l);o.location=(x,y,z+.05);col.objects.link(o)
fb.ob('fires')
wd=bpy.data.worlds.new('w');sc.world=wd;wd.use_nodes=True;bg=wd.node_tree.nodes['Background'];bg.inputs[0].default_value=(.15,.27,.27,1);bg.inputs[1].default_value=.42
s=bpy.data.lights.new('sun','SUN');s.energy=2.0;s.color=(.68,.92,.84);s.angle=.04;o=bpy.data.objects.new('sun',s);o.rotation_euler=(math.radians(48),0,math.radians(-50));col.objects.link(o);sun=o.rotation_euler.to_matrix()@Vector((0,0,1))
# ---------- อบแสงและส่งออก: python lut3.py <โฟลเดอร์> 48 2048 แล้ว python3 pack3.py <โฟลเดอร์> lut3 ----------
if BAKE:exec(part('# ---------- รวมชิ้นนิ่ง',"if os.environ.get('SHOT')").replace('max(H(x,y),.12)','(.54 if H(x,y)<.3 else max(H(x,y),.12))'))
elif not os.environ.get('SHOT'):sys.exit()
exec(VS[VS.index("if os.environ.get('SHOT'):"):])
