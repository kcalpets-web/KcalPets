# ชายแดน ทูได–นาคาคูคู 3D (ผู้ออกแบบเล่า ธ.ค. 2026 · หนังสือ ส.81–99) · ภาพร่าง: SHOT="…" RES=… SAM=… python bor3.py <โฟลเดอร์ออก>
# ลงเกม: python bor3.py <โฟลเดอร์> 48 2048 แล้ว python3 pack3.py <โฟลเดอร์> bor3 แล้ว node tools/pins3.js
# ตะวันตก = นาคาคูคู เมืองท่าริมทะเลตรงปากแม่น้ำ พระราชวังด้านเหนือ · กลาง = แม่น้ำลาเนีย มีสะพาน · ตะวันออก = ทูได ภูเขา ที่ราบริมน้ำ หลุมยักษ์
import os,sys
D=os.path.dirname(os.path.abspath(__file__));LS=open(D+'/lt3.py').read();VS=open(D+'/van3.py').read();BAKE=len(sys.argv)>2;sys.argv=[sys.argv[0],sys.argv[1],sys.argv[2] if BAKE else '0',*sys.argv[3:]]
def part(a,b,S=None):S=S or LS;i=S.index(a);return S[i:S.index(b,i)]
exec(part('import os,sys,math','# ---------- พื้นดิน'))
GX0,GX1,GY0,GY1,ST=-54,54,-50,64,.25
xs=np.arange(GX0,GX1+.01,ST);ys=np.arange(GY0,GY1+.01,ST);XX,YY=np.meshgrid(xs,ys);rg=np.random.default_rng(5);exec(cut(Q,'def noise(','W1='))
n1=(fbm(8,4,20)-.5);n2=(fbm(2.4,3,30)-.5)
RV=smooth([(6,64),(7,48),(4,36),(5.4,26),(1,16),(-1.6,6),(1.4,-4),(-1,-14),(-4,-24),(-5,-40)]);dr=dline(RV)+n2*.7
rw=2.5+3.4*sst(8,20,-YY)
coast=np.minimum(YY+20+n1*7+2.4*sst(0,8,XX)*2+1.5*np.sin(XX*.21),XX+31+n1*8+3*np.sin(YY*.13))
SD=np.minimum(dr-rw,coast)
Hh=np.where(SD>0,.48*sst(0,.7,SD)+.5*fbm(6,4,40)*sst(.5,6,SD),-.7*sst(0,1.8,-SD))
PX,PY,PRR=10.2,-4.6,3.5;KX,KY=-17,22.5;TX,TY=22,13
def lift(x,y,rx,ry,h,k=1.35):
    global Hh;d=np.hypot((XX-x)/rx,(YY-y)/ry);Hh=Hh+h*(1-sst(1,k,d))
lift(KX,KY,6.4,5,.9,1.3);RG=ridge(9,7,50)
def hill(x,y,h,r):
    global Hh
    q=np.clip(1-np.hypot(XX-x+n2*1.5*min(1,r/8),YY-y+n1*4*min(1,r/8))/r,0,1);Hh=np.maximum(Hh,np.where(SD>0,h*q**1.05*(.6+.75*RG),-9))
for a in[(34,20,17,14),(38,2,14,13),(26,30,14,11),(36,38,17,14),(20,46,14,12),(33,-13,10,10),(27,5.4,6,5),(17,24,6,5.5),(46,18,18,14),(48,-4,14,13),(15.4,33,4,3.6),(24,-10,3.4,3.4),(-28,40,8,10),(-14,48,8,10),(-36,26,6,8),(-26.5,30,3.4,4)]:hill(*a)
Hh+=np.where(Hh>1.6,(ridge(2.6,5,140)-.35)*np.clip((Hh-1.6)*.3,0,1.9),0)
# ลานปราสาททูไดบนไหล่เขา · หลุมยักษ์
def flat_(x,y,r,h):
    global Hh;w=1-sst(1,1.45,np.hypot(XX-x,YY-y)/r);Hh=Hh*(1-w)+h*w
flat_(TX,TY,3.9,2.1)
dp=np.hypot((XX-PX)*1.0,(YY-PY)*1.12)+n2*1.0;rim=np.exp(-((dp-PRR-.55)/.75)**2);Hh=Hh+1.15*rim+.7*(1-sst(PRR+.3,PRR+4,dp));Hh=np.where(dp<PRR+.4,np.minimum(Hh,.12+2.0*sst(PRR*.52,PRR+.35,dp)),Hh)
exec(part('def H(x,y):','# ---------- หมุด'))
gy_,gx_=np.gradient(Hh,ST);sl=np.hypot(gx_,gy_)
# ---------- หมุด (ร่าง: กระจายเอง ต่อเส้นแบบไม่ตัดกัน) ----------
rs=random.Random(11);BR=[(-4.9,5.2),(2.0,4.0),(1.6,28.0),(8.9,27.4)]   # ปลายสะพานใหญ่ สะพานเหนือ
FX=[(-6,38.5,'g'),*[(x,y,'m') for x,y in BR],(-16.6,15.4,'b'),(-13,-13.6,'h'),(17.4,9.6,'h'),(PX-1.2,PY+6.2,'m'),(PX+5.4,PY+1.2,'m'),(PX-1.4,PY-6,'m')]
P=list(FX)
def ok(x,y):
    j,i=int((y-GY0)/ST),int((x-GX0)/ST);w=Hh[max(0,j-4):j+5,max(0,i-4):i+5]
    return w.min()>.4 and w.max()<1.75 and sl[j,i]<.5 and math.hypot(x-PX,y-PY)>PRR+2 and math.hypot((x-KX)/6.2,(y-KY)/5)>1.12 and math.hypot(x-TX,y-TY)>4.4 and math.hypot(x+13,y+18)>2.5 and all(math.hypot(x-u,y-v)>w for u,v,w in((-18.5,-12.5,3.3),(-9.5,-9.5,3.0),(-20.5,-4,3),(11,13,2.8),(-17,9.5,2.8)))
for _ in range(60000):
    x,y=rs.uniform(-29,29),rs.uniform(-20,38)
    if ok(x,y) and all(math.hypot(x-p[0],y-p[1])>3.75 for p in P):P.append((x,y,'m'))
dry=lambda a,b:all(H(a[0]+(b[0]-a[0])*t/12,a[1]+(b[1]-a[1])*t/12)>.3 and not math.hypot(a[0]+(b[0]-a[0])*t/12-PX,a[1]+(b[1]-a[1])*t/12-PY)<PRR+1.1 for t in range(13))
E=[]
for i in range(len(P)):
    for j in range(i):
        a,b_=P[i],P[j];L=math.dist(a[:2],b_[:2])
        if L>6.6 or not dry(a,b_):continue
        c_=((a[0]+b_[0])/2,(a[1]+b_[1])/2)
        if all(math.hypot(p[0]-c_[0],p[1]-c_[1])>L/2*.97 for k,p in enumerate(P) if k not in(i,j)):E.append((j,i))
E+=[(1,2),(3,4)]
def reach(E_):
    ad={};[(ad.setdefault(a,[]).append(b_),ad.setdefault(b_,[]).append(a)) for a,b_ in E_];z={0};q=[0]
    while q:
        for v in ad.get(q.pop(),[]):
            if v not in z:z.add(v);q.append(v)
    return len(z)
full=reach(E);dg={};[dg.__setitem__(v,dg.get(v,0)+1) for e in E for v in e]
for e in sorted(E,key=lambda e:-math.dist(P[e[0]][:2],P[e[1]][:2])+rs.uniform(-1,1)):   # ตัดเส้นถี่ เหลือทางเลือก 2–4 ทางต่อหมุด
    if e in((1,2),(3,4)) or min(dg[e[0]],dg[e[1]])<3 or len(E)<len(P)*1.38:continue
    F=[x for x in E if x!=e]
    if reach(F)==full:E=F;dg[e[0]]-=1;dg[e[1]]-=1
adj={i:set() for i in range(len(P))};[(adj[a].add(b_),adj[b_].add(a)) for a,b_ in E];sn={0};q=[0]
while q:
    for v in adj[q.pop()]:
        if v not in sn:sn.add(v);q.append(v)
mp={o:k for k,o in enumerate(sorted(sn))};print('ตัดหมุดขาด',len(P)-len(sn),[tuple(round(v,1) for v in FX[i][:2]) for i in range(len(FX)) if i not in sn]);P=[P[o] for o in sorted(sn)];E=[(mp[a],mp[b_]) for a,b_ in E if a in sn and b_ in sn]
# ชนิดหมุด: h ร้าน (นาคาคูคู = ร้านปลา · ทูได = ร้านแร่) d หีบสมบัติ กระจายห่างกัน
for x,y in[(-9,18),(9,-14)]:
    k=min((i for i,p in enumerate(P) if p[2]=='m'),key=lambda i:math.dist(P[i][:2],(x,y)));P[k]=(*P[k][:2],'h')
dg={};[dg.__setitem__(v,dg.get(v,0)+1) for e in E for v in e];DG=[]
for i in sorted((i for i,p in enumerate(P) if p[2]=='m' and i not in(1,2,3,4)),key=lambda i:(dg[i]>1,rs.random())):
    if len(DG)<16 and all(math.dist(P[i][:2],P[j][:2])>8 for j in DG) and all(math.dist(P[i][:2],p[:2])>3 for p in P if p[2] in'hbg'):DG.append(i);P[i]=(*P[i][:2],'d')
print('ชนิด',{k:sum(p[2]==k for p in P) for k in'mdhbg'})
def ZN(x,y):   # 13 ทูได 14 นาคาคูคู 22 หน้าพระราชวัง
    return 22 if math.hypot(x-KX,y-KY+7)<2 else 13 if x>float(np.interp(y,[p[1] for p in RV][::-1],[p[0] for p in RV][::-1])) else 14
used=[];exec(part('def segdist(','# ---------- สีพื้น'))
print('หมุด',len(P),'เส้น',len(E),'ตะวันตก',sum(p[0]<0 for p in P),flush=True)
# ---------- สีพื้น ----------
c=lambda *a:np.array(a,'f');cm=lambda a,b,w:a*(1-w[...,None])+b*w[...,None]
ny,nx=Hh.shape;v1=fbm(5,4,80);v2=fbm(1.2,3,90);v3=fbm(.7,2,95);east=sst(-1,4,XX-np.interp(YY,RV[:,1][::-1] if hasattr(RV,'shape') else [p[1] for p in RV][::-1],RV[:,0][::-1] if hasattr(RV,'shape') else [p[0] for p in RV][::-1]))
g=np.broadcast_to(c(.105,.18,.055),(ny,nx,3)).copy();g=cm(g,c(.23,.23,.08),np.clip(v1*1.9-.55,0,1));g=cm(g,c(.17,.155,.095),east*(.45+.3*v2));g=cm(g,c(.12,.085,.05),np.clip(v2*2.2-1.2,0,.6))
g=cm(g,c(.42,.34,.22),1-sst(.34,.56,Hh));g=cm(g,c(.15,.145,.14),sst(.7,1.2,sl)*(Hh>.62));g=cm(g,c(.62,.68,.76),sst(8.5,10.5,Hh+n2*4)*(1-sst(1.6,2.8,sl)))
g=cm(g,c(.035,.022,.022),(1-sst(PRR-.2,PRR+1.5,dp))*.95);g=cm(g,c(.10,.06,.045),np.exp(-((dp-PRR-1.9)/1.3)**2)*.7*np.clip(v2*1.6,0,1))
g=cm(g,c(.26,.22,.17),(1-sst(.8,1.15,np.hypot((XX-KX)/7,(YY-KY)/5.6)+n2*.12))*.7);g*=(.62+.42*v2+.34*v3)[...,None]
exec(part("im=bpy.data.images.new('alb'",'NX0,NX1'));NX0,NX1,NY0,NY1=-32,34,-24,42
exec(part('def ter(','# ---------- ปราสาทไลท์ทาวน์'))
i=VS.index('# ---------- น้ำทะเล');exec(VS[i:VS.index('# ---------- ปราสาททอง',i)])
M['rock']=mat('rock','rock_wall_08',.5,(.62,.60,.60),1.6,.2,1,0,1);M['coal']=flat('coal',(.018,.018,.022),.5);M['ore']=flat('ore',(.10,.42,.46),.35);M['bone']=flat('bone',(.55,.50,.40),.8);M['sail']=flat('sail',(.62,.55,.42),.9);M['gem']=flat('gem',(.75,.01,.015),.15);M['fish']=flat('fish',(.30,.42,.52),.35);MK[:]=list(M)
HS=[house(w,d,h,rf,l,s) for w,d,h,rf,l,s in[(.72,.5,.42,.85,8,0),(.6,.48,.6,.9,8,0),(.8,.52,.5,.85,8,2),(.6,.46,.44,.9,7,1)]]
exec(part('def hamlet(','# ---------- ลานตลาด').replace('H(x,y)>1.9','H(x,y)>1.9 or max(H(x+u_,y+v_) for u_ in(-.5,.5) for v_ in(-.5,.5))-min(H(x+u_,y+v_) for u_ in(-.5,.5) for v_ in(-.5,.5))>.32'));exec(part('def fort(',"fort(26,63"))
# ---------- พระราชวังนาคาคูคู ----------
kz=H(KX,KY);b=B()
b.box((KX,KY,kz-.8),(8.6,5.6,1.5),'pale');crenel(b,KX,KY-2.7,kz+.7,8.6,.3,0,'pale',.2)
b.box((KX,KY+.5,kz+.6),(4.4,2.8,2.6),'pale');crenel(b,KX,KY+.5,kz+3.2,4.4,2.8,0,'pale',.2)
b.cyl((KX,KY+.6,kz+3.2),1.35,1.25,.9,'pale',24);[b.cyl((KX,KY+.6,kz+4.1+.95*math.sin(t*.26)),1.42*math.cos(t*.26),1.42*math.cos((t+1)*.26)+.01,.95*(math.sin((t+1)*.26)-math.sin(t*.26)),'teal',24) for t in range(6)];b.cyl((KX,KY+.6,kz+5.0),.08,.02,1.0,'au',8)
for s in(-1,1):
    tower(b,KX+s*4.3,KY-2.7,kz-.6,.75,3.2,1.6,'pale','teal',16,3);tower(b,KX+s*4.3,KY+2.7,kz-.6,.75,3.8,1.8,'pale','teal',16,3);tower(b,KX+s*2.3,KY-.9,kz+.4,.55,4.6,1.9,'pale','teal',14,3)
    b.box((KX+s*1.35,KY-.95,kz+1.4),(.34,.05,1.0),'win');lamp(KX+s*1.3,KY-3.4,kz+.9,55);lamp(KX+s*3.2,KY-3.3,kz+1.2,45);lamp(KX+s*2.4,KY-1.8,kz+3,45)
for t in range(7):b.box((KX,KY-2.9-t*.24,kz+.5-t*.2),(2.0,.26,.22),'pale')
b.box((KX,KY-2.86,kz+.7),(1.1,.1,1.3),'wood');b.box((KX,KY-.96,kz+2.0),(.8,.05,1.1),'ban');b.ob('palace');used.append((KX,KY,6.6))
# ---------- ท่าเรือนาคาคูคู ----------
exec(cut(Q,'def boat(','def pier('))
b=B()
def pier(x,y0,y1,w=.9):
    n=int((y0-y1)/.34)
    for i in range(n):b.box((x,y0-i*.34,.48),(w,.29,.09),'path')
    for i in range(0,n,4):
        for s in(-1,1):b.box((x+s*w*.46,y0-i*.34,-.8),(.12,.12,1.6),'bark')
    for i in(0,n//2,n-1):b.box((x+w*.46,y0-i*.34,.4),(.08,.08,.8),'bark');lamp(x+w*.46,y0-i*.34,1.28,20)
quay=[]
for x in(-22,-17.5,-13,-8.8):
    y=-10
    while H(x,y)>.42 and y>-30:y-=.2
    pier(x,y+1.0,y-6.4);quay.append((x,y));used.append((x,y+.6,1.3))
b.box((-13,quay[2][1]-6.6,.48),(3.2,.9,.1),'path')
for x,y in quay:
    for k in range(4):b.box((x+U(-1.6,1.6),y+U(.9,2.0),H(x,y+1.5)),(.34,.34,.32),'wood',U(0,1.5))
def ship(x,y,rz,s):
    q=B();pr=None
    for i in range(13):
        t=i/12;w=.62*math.sin(math.pi*min(1,.18+t*.82))**.6 if t<1 else .02;z=.55+.5*(2*t-1)**2;u=-2.1+4.2*t;row=[(u,-w,z),(u,-w*.7,-.1),(u,w*.7,-.1),(u,w,z)]
        if pr:[q.f([pr[k],pr[k+1],row[k+1],row[k]],'wood') for k in range(3)];q.f([pr[0],pr[3],row[3],row[0]],'path')
        else:q.f(row,'wood')
        pr=row
    for u,h in((-.9,2.6),(.7,3.0)):
        q.cyl((u,0,.4),.06,.04,h,'bark',7);q.box((u,0,h*.92),(.05,1.9,.05),'bark');q.f([(u+.05,-.9,h*.92),(u+.05,.9,h*.92),(u+.32,.8,h*.4),(u+.32,-.8,h*.4)],'sail')
    q.ob('ship',(x,y,0),rz,s);lamp(x,y,1.5,18)
ship(-19.8,quay[0][1]-4.6,1.5,1.25);ship(-10.8,quay[3][1]-5.2,1.62,1.35);ship(-24.8,quay[0][1]-9,.5,1.1)
for x,y in[(-15.3,-24),(-15.2,-27),(-6.6,-24),(-24,-22),(-6,-31),(-1,-17),(1.6,-30),(-30,-28),(.6,-6),(4.9,33),(-.7,9.4)]:
    if H(x,y)<-.2:boat(x,y,U(0,6),1.5)
# ตลาดปลา: แผงผ้าใบกับโต๊ะปลา
fx,fy=-13,-16.0
for k in range(6):
    x=fx-3.6+k*1.45;y=fy+(.35 if k%2 else 0)
    if abs(x-fx)<.75 and k!=3:pass
    z=H(x,y)
    for u in(-.45,.45):
        for v in(-.3,.3):b.box((x+u,y+v,z),(.06,.06,.95 if v>0 else .75),'wood')
    b.box((x,y,z+.02),(.9,.5,.34),'wood');[b.box((x+U(-.34,.34),y+U(-.16,.16),z+.36),(.24,.08,.05),'fish',U(0,3)) for _ in range(7)];b.f([(x-.6,y-.5,z+.8),(x+.6,y-.5,z+.8),(x+.6,y+.42,z+1.12),(x-.6,y+.42,z+1.12)],['cl1','cl2','cl3'][k%3]);lamp(x,y,z+.7,12)
used.append((fx,fy,4.6));b.ob('port')
hamlet(-18.5,-12.5,0,4.4,17,1.3,ex=.6);hamlet(-9.5,-9.5,0,4.2,16,1.3,ex=.6);hamlet(-20.5,-4,0,4.2,13,1.3,ex=.6);hamlet(-13,-8,0,4,8,1.3,ex=.6);hamlet(-17,9.5,0,4.6,15,1.3,ex=.6);hamlet(-8,17,1,3.4,6,1.35);hamlet(-24,6,1,3.4,6,1.3);hamlet(-9,32,0,3,5,1.3)
# ---------- ทูได: ปราการบนไหล่เขา เหมือง ค่ายริมน้ำ ----------
fort(TX,TY,1.5,'stone','roof')
hamlet(TX-5,TY-4,.8,3.8,9,1.3,ex=.6);hamlet(11,13,0,4.2,14,1.3,ex=.6);hamlet(11,22,.6,3,5,1.3)
b=B()
def mine(x,y,a):
    z=H(x,y);co_,si=math.cos(a),math.sin(a);q=lambda u,v,w:(x+u*co_-v*si,y+u*si+v*co_,z+w)
    b.box(q(0,.25,-.2),(1.1,.5,1.35),'coal',a)
    for u in(-.62,.62):b.box(q(u,0,-.2),(.2,.24,1.6),'bark',a)
    b.box(q(0,0,1.3),(1.7,.3,.22),'bark',a);lamp(*q(-.6,-.4,1.1),30);lamp(*q(0,-.2,.6),18)
    for _ in range(16):u,v=U(-1.7,1.7),U(-2.0,-.7);k=U(.12,.32);xx=q(u,v,0);b.box((xx[0],xx[1],H(xx[0],xx[1])-.05),(k,k*.8,k*.8),'coal' if R()<.55 else 'ore' if R()<.6 else 'rock',U(0,3))
    used.append((x,y,1.8))
mines=[]
for cx,cy in((20.4,4.2),(14,25.4),(24,-5.6)):
    best=None
    for _ in range(3000):
        x,y=cx+U(-4,4),cy+U(-4,4);h0,h1=H(x,y),H(x,y+1.4)
        if .5<h0<1.7 and h1-h0>.55 and segdist(x,y)>1.5 and (best is None or h1-h0>best[0]):best=(h1-h0,x,y)
    if best:mine(best[1],best[2],0);mines.append((round(best[1],1),round(best[2],1)))
# ค่ายทหารชั่วคราวริมแม่น้ำ (ส.86)
tn=0
for _ in range(3000):
    x,y=U(4,16),U(-16,-9)
    if tn>=9 or not .5<H(x,y)<1.6 or segdist(x,y)<1.3 or any(math.hypot(x-u,y-v)<max(1.4,w) for u,v,w in used):continue
    z=H(x,y);b.f([(x-.6,y-.5,z),(x+.6,y-.5,z),(x+.6,y,z+.95),(x-.6,y,z+.95)],'cl2');b.f([(x-.6,y+.5,z),(x+.6,y+.5,z),(x+.6,y,z+.95),(x-.6,y,z+.95)],'cl2');[b.f([(x+s*.6,y-.5,z),(x+s*.6,y+.5,z),(x+s*.6,y,z+.95)],'sail') for s in(-1,1)];used.append((x,y,1.3));tn+=1
    if tn%2:lamp(x-.9,y-.6,z+.4,26)
# หลุมยักษ์: กระดูก กับแสงแดงก้นหลุม
for _ in range(90):
    a=U(0,6.28);r=PRR*.72*math.sqrt(R());x,y=PX+math.cos(a)*r,PY+math.sin(a)*r*.9;z=H(x,y);k=U(.18,.5);b.box((x,y,z-.02),(k,.055,.055),'bone',U(0,3.1))
    if R()<.3:b.cyl((x+.1,y,z),.09,.06,.13,'bone',7)
used.append((PX,PY,PRR+1.2));lamp(PX,PY,.7,26,(1,.05,.03),.25)
b.ob('tudai');print('เหมือง',mines,'เต็นท์',tn)
gx,gy=-6,40.4;z=H(gx,gy);b=B()
for s in(-1,1):b.box((gx+s*.95,gy,z-.6),(.4,.4,2.9),'stone');b.cyl((gx+s*.95,gy,z+2.3),.34,0,.6,'roof',4);lamp(gx+s*.95,gy-.5,z+1.5,30)
b.box((gx,gy,z+1.8),(2.2,.32,.32),'stone');b.box((gx,gy-.19,z+1.0),(.66,.03,.78),'ban');b.ob('gate');used.append((gx,gy,1.5))
# ---------- ต้นไม้ ----------
exec(cut(Q,'def cone(','RP=np'));exec(part('def pmesh(','xa=[]'));xa=[]
for _ in range(90000):
    x,y=U(-40,46),U(-26,56);i=int((x-GX0)/ST);j=int((y-GY0)/ST);h=Hh[j,i]
    if h<.5 or sl[j,i]>.95 or h>7:continue
    ea=east[j,i];out=max(y-39,-29-x,0);pbb=.014+(.22-.10*ea)*(v1[j,i]>.6)+.09*min(1,out/5)+.05*ea*(h>1.8)
    if R()>pbb or segdist(x,y)<1.2 or any(math.hypot(x-u,y-v)<max(1.15,w) for u,v,w in used) or math.hypot(x-PX,y-PY)<PRR+4:continue
    if any((x-t[0])**2+(y-t[1])**2<.95 for t in xa[-900:]):continue
    xa.append((x,y));inst(PT[1 if R()<.15+.75*ea else 0],(x,y,h-.1),U(0,6.28),1.45+.7*R())
print('trees',len(xa),'lamps',len(LT))
if os.environ.get('PINS','1')=='1' and not BAKE:
    for k,cc in(('pr',(.62,.40,.10)),('pm',(.55,.50,.42)),('ph',(.95,.55,.08)),('pb',(.45,.02,.02)),('pd',(.03,.35,.25)),('pg',(.03,.16,.55))):M[k]=flat(k,cc,.45);MK.append(k)
    b=B()
    for x,y,t in P:z=H(x,y)+.02;b.cyl((x,y,z),.86,.86,.17,'pr',28);b.cyl((x,y,z+.17),.68,.68,.02,'p'+t,28)
    b.ob('pins')
# ---------- ไฟ ฟ้าใกล้ค่ำ ----------
fb=B()
for x,y,z,e,c_,r in LT:
    if c_[0]==1 and .3<c_[1]<.6:fb.cyl((x,y,z-.03),.05,.01,.14,'fire',5)
    l=bpy.data.lights.new('l','POINT');l.energy=e*1.6;l.color=c_;l.shadow_soft_size=r;o=bpy.data.objects.new('l',l);o.location=(x,y,z+.05);col.objects.link(o)
fb.ob('fires')
wd=bpy.data.worlds.new('w');sc.world=wd;wd.use_nodes=True;bg=wd.node_tree.nodes['Background'];bg.inputs[0].default_value=(.20,.25,.36,1);bg.inputs[1].default_value=.55
s=bpy.data.lights.new('sun','SUN');s.energy=2.7;s.color=(1,.74,.52);s.angle=.04;o=bpy.data.objects.new('sun',s);o.rotation_euler=(math.radians(56),0,math.radians(-48));col.objects.link(o);sun=o.rotation_euler.to_matrix()@Vector((0,0,1))
if BAKE:exec(part('# ---------- รวมชิ้นนิ่ง',"if os.environ.get('SHOT')").replace('o not in(TN,TF)',"o not in(TN,TF) and o.name!='sea'"))
exec(VS[VS.index("if os.environ.get('SHOT'):"):])
