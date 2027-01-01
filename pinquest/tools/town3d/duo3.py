# วาดู (หิมะ) และทาร์ (ทะเลทราย) 3D · TOWN=vadu3|tar3 python duo3.py <โฟลเดอร์> [samples 2048] · ภาพร่าง: SHOT="…" RES=… SAM=… · ใช้ชิ้นส่วนร่วมกับ lt3.py van3.py
import os,sys
TOWN=os.environ.get('TOWN','vadu3');SN=TOWN=='vadu3'
D=os.path.dirname(os.path.abspath(__file__));LS=open(D+'/lt3.py').read();VS=open(D+'/van3.py').read();BAKE=len(sys.argv)>2;sys.argv=[sys.argv[0],sys.argv[1],sys.argv[2] if BAKE else '0',*sys.argv[3:]]
def part(a,b,S=None):S=S or LS;i=S.index(a);return S[i:S.index(b,i)]
exec(part('import os,sys,math','# ---------- พื้นดิน'))
GX0,GX1,GY0,GY1,ST=-56,56,-52,72,.25
xs=np.arange(GX0,GX1+.01,ST);ys=np.arange(GY0,GY1+.01,ST);XX,YY=np.meshgrid(xs,ys);rg=np.random.default_rng(12 if SN else 21);exec(cut(Q,'def noise(','W1='))
n1=(fbm(8,4,20)-.5);n2=(fbm(2.4,3,30)-.5);RG=ridge(9,7,50);CYY=23.4;TX_,TY_=0,CYY
ell=lambda x,y,a,b:1-np.hypot((XX-x)/a,(YY-y)/b)
def lift(x,y,rx,ry,h,k=1.35):
    global Hh;d=np.hypot((XX-x)/rx,(YY-y)/ry);Hh=Hh+h*(1-sst(1,k,d))
def hill(x,y,h,r):
    global Hh
    q=np.clip(1-np.hypot(XX-x+n2*1.5*min(1,r/8),YY-y+n1*4*min(1,r/8))/r,0,1);hh=h*(.78*q**.95*(.30+1.05*RG)+.12*q if SN else np.minimum(1.7*q**1.1*(.75+.4*RG),.50+.10*RG));Hh=np.maximum(Hh,np.where(SD>0,hh,-9))
if SN:
    SD=XX+27+n1*5+n2*1.5+np.maximum(-YY-10,0)*.25            # ทะเลทางตะวันตก
    LK=ell(-10,1,6.4,5.4)*5.5+n2*1.2;RV=smooth([(24,34),(14.5,28),(15.8,21),(12.4,12.6),(15.6,5),(13.2,-4),(14.6,-9.6),(21,-17),(25,-30),(24,-52)]);IC=np.maximum(LK,1.25-dline(RV)+n2*.4)   # ทะเลสาบและแม่น้ำน้ำแข็ง
    Hh=np.where(SD>0,.46*sst(0,.7,SD)+.55*fbm(6,4,40)*sst(.5,6,SD),-.6*sst(0,1.6,-SD));lift(0,CYY,4.9,4.1,.8,1.25)
    for a in[(-26,42,15,11),(-15,45,23,12),(-3,47,28,13),(9,46,24,12),(21,43,21,12),(33,38,18,12),(40,26,15,11),(42,10,13,11),(40,-8,12,11),(40,-28,11,11),(-6,62,30,16),(18,60,26,15),(-30,58,18,13),(28,20,5,4),(-20.6,15,3.4,2.6),(25.4,2,3,2.6),(6.2,-12.8,1.5,1.3),(-12.6,-19.6,2.6,2.2),(5.4,3.6,1.3,1.1),(-21,-15,2.6,2.2)]:hill(*a)
    w=sst(-.25,.35,IC)*(Hh<3);Hh=Hh*(1-w)+.47*w
else:
    OA=ell(-10.4,-2.3,4.3,3.5)*3+n2*.5;SD=np.where(OA>-3,-OA,30.)     # โอเอซิส
    du=np.abs(((XX*.16+YY*.30+n1*3.2)%2)-1);far=sst(20,34,np.hypot(XX,YY-3));Hh=np.where(SD>0,.46*sst(0,.7,SD)+.35*fbm(6,4,40)*sst(.5,4,SD)+du**1.4*(.28+2.6*far)*sst(1,5,SD)*(1-.8*sst(.1,.4,ell(0,20.5,12,10.5))),-.6*sst(0,1.4,-SD));lift(0,CYY,4.9,4.1,.8,1.25)
    for a in[(-30,46,14,10),(-16,52,18,11),(22,50,16,10),(36,40,18,12),(44,18,13,10),(40,-12,11,9),(24.5,14,5.4,3.2),(23,-16,4.6,3.2),(-22,-16,4.4,3.2),(5.4,-14.8,1.6,1.3),(-19.4,16.4,3.2,2.4),(4.6,1.2,1.1,1.0),(21,-3,2.4,1.8)]:hill(*a)
    q=Hh>1.5;Hh=np.where(q,1.5+np.floor((Hh-1.5)/1.15)*1.15+1.15*sst(.55,1,((Hh-1.5)/1.15)%1),Hh)      # ภูเขาหินชั้นๆ
if SN:Hh+=np.where(Hh>1.6,(ridge(2.6,5,140)-.35)*np.clip((Hh-1.6)*.3,0,1.7),0)
Hh=np.where(SD>2,np.maximum(Hh,.34),Hh)
exec(part('def H(x,y):','# ---------- หมุด'))
# ---------- หมุด: เขียนเป็นเส้นทาง แล้วแทรกหมุดให้ห่างราว 3.4 ----------
P=[];E=[]
def pin(x,y,t='m',r=1.75):
    for i,p in enumerate(P):
        if math.hypot(p[0]-x,p[1]-y)<r:return i
    P.append((x,y,t));return len(P)-1
def link(a,b):
    if a!=b and (a,b) not in E and (b,a) not in E:E.append((a,b))
def route(*w):
    for p in w:pin(*p,r=.3)
    for p,q in zip(w,w[1:]):
        a,c=pin(*p,r=.3),pin(*q,r=.3);n=max(0,round(math.dist(p,q)/3.4)-1);pr=a
        for i in range(n):t=(i+1)/(n+1);m=pin(p[0]*(1-t)+q[0]*t,p[1]*(1-t)+q[1]*t);link(pr,m);pr=m
        link(pr,c)
if SN:
    TY=[(0,-24,'s'),(0,19.4,'b'),(6.6,-18.4,'h'),(-17.4,7,'h'),(20.4,13.6,'h'),(-6,12,'h'),(-10,1,'d'),(-15,-12.4,'d'),(18.6,-12,'d'),(21.4,19.6,'d'),(-8.4,27,'d'),(5,31.4,'d'),(8,-7.6,'d'),(-14.4,17,'d')]
    RT=[[(0,-24),(0,-19),(-3,-14),(-2,-9),(2,-4),(1,3),(0,9),(0,15),(0,19.4)],[(-3,-14),(-9,-15.4),(-15,-12.4),(-18,-6),(-17,1),(-17.4,7),(-12,11.4),(-6,12),(0,9)],[(-17,1),(-10,1),(-4.4,-.4),(2,-4)],[(-10,1),(-10.4,-7),(-9,-15.4)],
     [(0,-19),(6.6,-18.4),(11,-13),(8,-7.6),(2,-4)],[(11,-13),(18.6,-12),(21,-6),(20,1),(18.4,8),(10.6,8),(5,7.4),(0,9)],[(20,1),(10.6,.6),(8,-7.6)],[(10.6,.6),(10.6,8)],[(18.4,8),(20.4,13.6),(15,17),(9,16),(0,15)],[(20.4,13.6),(21.4,19.6),(18.4,24.6),(12,24),(15,17)],[(-12,11.4),(-14.4,17),(-10,21),(-7,16),(-6,12)],[(-7,16),(0,15)],[(-10,21),(-8.4,27),(-2,30.6),(5,31.4),(11,29),(12,24)]]
    ZN=lambda x,y:26 if math.hypot(x,y-CYY)<5 else 25 if y>13 else 24 if x<-3.6 and -6<y<7 or x>12 else 23
else:
    TY=[(0,-24,'s'),(-23,7.6,'g'),(0,19.4,'b'),(7,-6,'h'),(-5,17.6,'h'),(-14,3.8,'h'),(16,12,'h'),(-14,-9,'d'),(8,-19,'d'),(17.6,-9,'d'),(20,6.6,'d'),(-14,22.6,'d'),(4,31.2,'d'),(-3,31.2,'m'),(5,17.6,'d'),(-4,-5.6,'d')]
    RT=[[(0,-24),(1,-18),(-2,-12),(2,-7),(0,-1),(1,6),(0,11.2),(0,15.2),(0,19.4)],[(-2,-12),(-8,-13),(-14,-9),(-17,-3),(-14,3.8),(-7.6,4),(0,-1)],[(-5.0667,2.3333),(-4,-1.8),(-4,-5.6),(2,-7)],[(-17,-3),(-20.4,3),(-23,7.6)],[(-14,3.8),(-15,10),(-12.6,16.4),(-5,17.6),(0,15.2)],[(-12.6,16.4),(-14,22.6),(-10.4,28),(-3,31.2),(4,31.2),(10.6,28),(14,22.6),(12.6,16.4),(5,17.6),(0,15.2)],
     [(1,-18),(8,-19),(14,-15),(17.6,-9),(13,-4),(7,-6),(2,-7)],[(13,-4),(17,1),(20,6.6),(16,12),(12.6,16.4)],[(13,-4),(9,2),(1,6)],[(16,12),(9,9),(1,6)],[(14,-15),(7,-12.4),(2,-7)],[(-15,10),(-7.6,9.4),(1,6)]]
    ZN=lambda x,y:30 if math.hypot(x,y-CYY)<5 else 29 if ((x/10)**2+((y-20.5)/8.4)**2<1) else 28 if x>3 else 27
for t in TY:pin(*t,r=.3)
for r in RT:route(*r)
E=sorted({(min(a,b),max(a,b)) for a,b in E});used=[];exec(part('def segdist(','# ---------- สีพื้น'))
for i,p in enumerate(P):   # ปรับพื้นใต้หมุดให้ไม่ชันเกิน
    d=np.hypot(XX-p[0],YY-p[1]);w=(1-sst(1.0,2.4,d))*(SD>.3);t=min(max(H(*p[:2]),.46),1.45);Hh=Hh*(1-w)+t*w
adj={i:[] for i in range(len(P))};[(adj[a].append(b),adj[b].append(a)) for a,b in E];s_={0};q=[0]
while q:
    for v in adj[q.pop()]:
        if v not in s_:s_.add(v);q.append(v)
print('pins',len(P),'edges',len(E),'ถึงกัน',len(s_),'เปียก',[p for p in P if H(*p[:2])<.3],'ชิด',[(P[i][:2],P[j][:2]) for i in range(len(P)) for j in range(i) if math.dist(P[i][:2],P[j][:2])<1.9],'ยาว',[(P[a][:2],P[b][:2]) for a,b in E if math.dist(P[a][:2],P[b][:2])>4.8])
# ---------- สีพื้น ----------
c=lambda *a:np.array(a,'f');cm=lambda a,b,w:a*(1-w[...,None])+b*w[...,None]
ny,nx=Hh.shape;gy_,gx_=np.gradient(Hh,ST);sl=np.hypot(gx_,gy_);v1=fbm(5,4,80);v2=fbm(1.2,3,90);v3=fbm(.7,2,95)
if SN:
    g=np.broadcast_to(c(.66,.73,.84),(ny,nx,3)).copy();g=cm(g,c(.50,.58,.72),np.clip(v1*1.9-.55,0,1));g=cm(g,c(.17,.185,.22),sst(1.25,2.3,sl+n2*1.4)*(Hh>.62)*.80);g=cm(g,c(.40,.44,.50),1-sst(.30,.44,Hh));g*=(.80+.24*v2+.16*v3)[...,None]
    ice=sst(.0,.35,IC)*(Hh<1.2);ck=np.exp(-(np.abs(fbm(3.2,3,61)-.5)/.012)**2)+.7*np.exp(-(np.abs(fbm(1.7,3,67)-.5)/.012)**2);ig=cm(np.broadcast_to(c(.13,.36,.47),(ny,nx,3)),c(.30,.55,.64),np.clip(v1*1.5-.3,0,1));ig=cm(ig,c(.80,.90,.96),np.clip(ck,0,1)*.75);ig=cm(ig,c(.70,.78,.88),np.clip(v2*2.4-1.25,0,1));g=cm(g,ig,ice)
else:
    rp=np.abs(((XX*.9+YY*1.9+n1*9+n2*4)%1.1)/.55-1);g=np.broadcast_to(c(.60,.39,.19),(ny,nx,3)).copy();g=cm(g,c(.74,.53,.29),np.clip(v1*1.9-.55,0,1));g*=(.90+.12*rp)[...,None];g=cm(g,c(.36,.165,.085),sst(.75,1.3,sl)*(Hh>.9));st_=np.abs((Hh/.38)%2-1);g=np.where(((sl>1)&(Hh>1.2))[...,None],g*(.72+.5*st_)[...,None],g)
    gr=np.exp(-(np.clip(SD,0,99)/1.5)**2)*(SD>0);g=cm(g,c(.085,.19,.045),np.clip(gr*1.25,0,1));g=cm(g,c(.30,.22,.13),1-sst(.24,.36,Hh));w=1-sst(.8,1.02,np.hypot(XX/9.6,(YY-20.5)/8)+n2*.06);g=cm(g,c(.40,.27,.16),w*.75);g*=(.74+.30*v2+.24*v3)[...,None]
    wsp=sst(17,26,-XX+n1*9);g=cm(g,c(.20,.21,.07),wsp*np.clip(v1*1.5-.1,0,1)*(Hh<1.4)*.8)      # ฝั่งตะวันตกติดป่าของไลท์ทาวน์
exec(part("im=bpy.data.images.new('alb'",'NX0,NX1'));NX0,NX1,NY0,NY1=-28,28,-30,38
if not SN:M['path'].node_tree.nodes['Principled BSDF'].inputs['Base Color'].default_value=(.34,.20,.11,1)
# แผ่นไกลเหลื่อมเข้าใต้แผ่นใกล้ 3 หน่วย กันรอยโหว่บนภูเขาชัน · ส่วนที่เหลื่อมต้องกดลงลึก ไม่งั้นบังแสงตอนอบ แผ่นใกล้เป็นรอยดำ
exec(part('def ter(','# ---------- ปราสาทไลท์ทาวน์').replace('m[...,0]>=NX0-.01','m[...,0]>=NX0-.01+OV').replace('m[...,0]<=NX1+.01','m[...,0]<=NX1+.01-OV').replace('m[...,1]>=NY0-.01','m[...,1]>=NY0-.01+OV').replace('m[...,1]<=NY1+.01','m[...,1]<=NY1+.01-OV').replace('    X,Y,Z=','    OV=0 if near else 3;X,Y,Z=',1).replace('u=np.unique(f);','''din=np.minimum(np.minimum(X-NX0,NX1-X),np.minimum(Y-NY0,NY1-Y));Z=Z if near else Z-np.where(din>.05,1.5+2*np.clip(din,0,4),0);u=np.unique(f);''',1))
# ---------- ปราสาท ----------
if not SN:M['sand']=mat('sand2','plastered_stone_wall',.8,(2.3,1.75,1.15),1.9,0,.7,.2,.9)
WM,RM=('pale','snowr') if SN else ('sand','redr')
CX=CY=0;H0=H;H=lambda x,y:1.6
exec(cut(C,"b=B();cz=H(CX,CY)","# sun emblem").replace("PL='pale'",f"PL='{WM}'").replace("'gold'",f"'{RM}'"));H=H0;K=1.5;z0=H(0,CYY);b.ob('castle',(0,CYY+.3,z0-1.6*K+.05),0,K)
for x,y,z,e in[(-.8,-4,1.2,44),(.8,-4,1.2,44),(-3.2,-2.7,2.4,34),(3.2,-2.7,2.4,34),(0,-1.3,3.8,44),(-2.7,-.8,4.2,28),(2.7,-.8,4.2,28),(-5.6,.3,1.6,30),(5.6,.3,1.6,30),(-2.4,4.4,1.8,34),(2.4,4.4,1.8,34)]:lamp(x,CYY+y,z0+z,e)
used.append((0,CYY,5.5))
# ---------- บ้าน ----------
if SN:exec(cut(C,'def house(','HP=[').replace("'roofr' if style==2 else 'roof'","'snowr'").replace("'plaster'","'bark'"))
exec(part('HS=[house(','# ---------- ลานตลาด'))
if not SN:
    for k,c_ in dict(aw1=(.55,.045,.03),aw2=(.03,.20,.28),aw3=(.70,.42,.06),palm=(.06,.17,.035),cact=(.05,.16,.06)).items():M[k]=flat(k,c_,.85);MK.append(k)
    def shouse(w,d,h,up,aw):
        b=B();b.box((0,0,-.4),(w,d,h+.4),'sand');t=.05
        for s in(-1,1):b.box((0,s*(d/2-t/2),h),(w,t,.09),'sand');b.box((s*(w/2-t/2),0,h),(t,d,.09),'sand')
        if up:b.box((w*.18,d*.1,h),(w*.5,d*.6,h*.62),'sand');b.cyl((w*.18,d*.1,h*1.62),.15,0,.14,'redr',10);b.box((w*.18,d*.1-d*.3,h*1.18),(.06,.02,.11),'win')
        b.box((-w*.1,-d/2,-.05),(.11,.025,.25),'wood')
        for k in(-.36,.22,.38):b.box((k*w,-d/2,h*.55),(.055,.02,.09),'win' if k>0 else 'dark');b.box((k*w,d/2,h*.55),(.055,.02,.09),'win' if k<0 else 'dark')
        for k in range(4):b.box(((k-1.5)*w*.24,-d/2-.02,h*.9),(.03,.08,.03),'wood')
        if aw:b.f([(-w*.34,-d/2,h*.74),(w*.14,-d/2,h*.74),(w*.14,-d/2-.24,h*.55),(-w*.34,-d/2-.24,h*.55)],aw);[b.box((x_,-d/2-.23,-.1),(.02,.02,h*.55+.1),'wood') for x_ in(-w*.33,w*.13)]
        return b.mesh('h')
    HS[:]=[shouse(.72,.56,.46,0,'aw1'),shouse(.62,.56,.58,1,0),shouse(.84,.56,.50,1,'aw2'),shouse(.60,.52,.48,0,'aw3')]
if SN:
    for a in[(0,CYY,5.7,7.6,15,1.35,.75),(3.4,-20.4,0,2.6,5,1.35),(-3.4,-18,0,2.4,4,1.35),(9.4,-17,0,2.2,3,1.35),(-19.6,8,1,2.6,4,1.35),(-4,14.6,0,2.2,4,1.3),(4.6,11.4,0,2.4,5,1.35),(22.4,12,0,2.4,4,1.35),(5,-.8,0,2,3,1.3),(-5.4,-11.6,0,2.2,4,1.3),(21,-9,0,2,3,1.3)]:hamlet(*a[:6],ex=a[6] if len(a)>6 else .9)
else:
    for a in[(-4.6,20.6,0,3.6,11,1.3,.6),(4.6,20.6,0,3.6,11,1.3,.6),(0,26.6,0,4,6,1.3,.6),(0,14.4,1,4.6,8,1.3,.6),(-3,-20,0,2.6,4,1.35),(9.8,-9,0,2.4,4,1.35),(-16,6.6,0,2.4,4,1.35),(5,3.4,1,2.6,3,1.3),(18,14,0,2.4,4,1.35),(-17,-6.4,1,2.6,3,1.35),(4.6,8.4,0,1.6,2,1.3),(-4,7,0,2,3,1.3)]:hamlet(*a[:6],ex=a[6] if len(a)>6 else .9)
# ---------- ของประจำเมือง ----------
b=B()
def torch(x,y,e=22):z=H(x,y);b.cyl((x,y,z-.1),.05,.04,1.2,'wood',6);b.cyl((x,y,z+1.05),.06,.12,.14,'stone',8);lamp(x,y,z+1.3,e)
if SN:
    for k,c_ in dict(ice=(.34,.62,.76),fur1=(.34,.20,.11),fur2=(.62,.56,.48),fur3=(.14,.13,.14)).items():M[k]=flat(k,c_,.35 if k=='ice' else .95);MK.append(k)
    def crystal(x,y,s):
        z=H(x,y)
        for i in range(6):a=U(0,6.28);r=U(0,.5)*s*(i>0);h=U(.5,1.1)*s*(1.7 if i==0 else 1);b.cyl((x+math.cos(a)*r,y+math.sin(a)*r,z-.15),.16*s,.12*s,h*.7,'ice',6);b.cyl((x+math.cos(a)*r,y+math.sin(a)*r,z-.15+h*.7),.12*s,0,h*.35,'ice',6)
        lamp(x,y-.5,z+.7*s,12,(.35,.75,1),.2);used.append((x,y,.9*s))
    for x,y,s in[(-13.4,3.6,1.3),(-7,3.8,1.0),(-12.8,-2.2,1.0),(-6.4,-2.9,1.2),(14.6,1.2,1.0),(13.4,12.4,1.1),(15.6,21,1.2),(-4.6,29.4,1.2),(8.4,28.6,1.0),(23.6,16.6,1.3),(-16,20,1.2),(16.6,-9.4,1.0),(-20.6,-2,1.1)]:
        if segdist(x,y)>.9:crystal(x,y,s)
    def rack(x,y,an):   # ราวตากขนสัตว์
        z=H(x,y);co,si=math.cos(an),math.sin(an)
        for s in(-1,1):b.box((x+co*s*.9,y+si*s*.9,z-.2),(.07,.07,1.35),'wood',an)
        b.box((x,y,z+1.05),(1.9,.06,.06),'wood',an)
        for i in range(4):
            u=(i-1.5)*.42;m=('fur1','fur2','fur3','fur1')[i];q=lambda a_,h_:(x+co*(u+a_)+si*.05,y+si*(u+a_)-co*.05,z+h_);b.f([q(-.17,1.08),q(.17,1.08),q(.19,.42),q(.06,.30),q(-.06,.30),q(-.19,.42)],m)
        used.append((x,y,1.1))
    for x,y in[(8.4,-19.8),(5,-20.6),(-19.4,5.4),(-15.4,8.6),(22.2,15.4),(18.6,15.2),(-7.6,13.6),(-4.4,10.4)]:
        if segdist(x,y)>.75:rack(x,y,U(-.3,.3))
    for x,y in[(-10.6,6.8),(-5.2,2.4),(-14.6,-1.2)]:   # หลุมตกปลาบนน้ำแข็ง
        if segdist(x,y)>.8:z=H(x,y);b.cyl((x,y,z),.42,.36,.05,'pale',14);b.cyl((x,y,z+.03),.28,.28,.03,'dark',14);b.box((x+.5,y+.1,z),(.24,.24,.24),'wood',.4);b.cyl((x+.44,y,z+.24),.015,.01,.8,'wood',5);lamp(x+.55,y-.3,z+.5,10);used.append((x,y,.9))
else:
    def stall(x,y,an,m):
        z=H(x,y);co,si=math.cos(an),math.sin(an);q=lambda u,v,w:(x+u*co-v*si,y+u*si+v*co,z+w)
        for u in(-.55,.55):
            for v in(-.38,.38):b.box(q(u,v,-.1),(.05,.05,1.15 if v>0 else .95),'wood',an)
        b.box(q(0,-.1,.05),(1.0,.5,.34),'wood',an);b.f([q(-.7,-.62,.84),q(.7,-.62,.84),q(.7,.5,1.15),q(-.7,.5,1.15)],m)
        for i in range(6):b.cyl(q(-.4+i*.16,-.1+.1*(i%2),.39),.06,.03,.10,('aw1','aw3','palm')[i%3],8)
        lamp(x,y-.2,z+.75,16,(1,.5,.2),.05);used.append((x,y,.9))
    for i,(x,y) in enumerate([(5.4,-4.2),(8.6,-4.2),(9.8,-5.4),(5.2,-7.9),(8.4,-7.8),(11,-2.2),(3.6,-4.6),(11.4,-6.6),(-15.6,2.2),(-12.4,5.4),(17.6,10.6),(-3.4,16.2),(3.4,16.2),(-6.8,19.2)]):
        if segdist(x,y)>.95:stall(x,y,U(-.3,.3),('aw1','aw2','aw3')[i%3])
    def tent(x,y,s,m):
        z=H(x,y);n=10;r=[(x+math.cos(i*math.tau/n)*s,y+math.sin(i*math.tau/n)*s) for i in range(n)]
        for i in range(n):
            j=(i+1)%n;mm=m if i%2 else 'sand'
            if i not in(7,):b.f([(*r[i],z-.1),(*r[j],z-.1),(*r[j],z+.62*s),(*r[i],z+.62*s)],mm)
            b.f([(*r[i],z+.62*s),(*r[j],z+.62*s),(x,y,z+1.5*s)],mm)
        b.box((x,y,z+1.45*s),(.03,.03,.35),'wood');b.f([(x,y,z+1.45*s+.34),(x+.34,y,z+1.45*s+.26),(x,y,z+1.45*s+.16)],m);lamp(x,y-s*1.15,z+.5,20);used.append((x,y,s*1.15))
    for x,y,s,m in[(-7.4,-8.6,1.0,'aw1'),(-15.6,-.4,.9,'aw2'),(-10.6,-6.6,.9,'aw3'),(14.4,-10,1.05,'aw1'),(11,-16.4,.95,'aw2'),(-20.4,-1,.9,'aw1')]:
        if segdist(x,y)>s+.5:tent(x,y,s,m)
    for i in range(11):   # เสาหินโบราณทางตะวันออก
        a=i*math.tau/11;x,y=17.2+math.cos(a)*2.6,4.4+math.sin(a)*2.1
        if segdist(x,y)<.9 or i==4:continue
        z=H(x,y);h=(1.9,.7,1.5,2.1,1,1.8,.5,1.9,1.2,2.0,1.6)[i];b.cyl((x,y,z-.3),.30,.30,.5,'sand',10);b.cyl((x,y,z+.2),.21,.18,h,'sand',10);h>1.4 and b.box((x,y,z+.2+h),(.52,.52,.16),'sand',a);used.append((x,y,.7))
    # กำแพงเมืองทาร์
    N_=44;pr=None
    for i in range(N_+1):
        a=i*math.tau/N_;x,y=math.cos(a)*9.9,20.5+math.sin(a)*8.3
        if pr:
            mx,my=(x+pr[0])/2,(y+pr[1])/2
            if segdist(mx,my)>1.0:
                l=math.dist((x,y),pr);an=math.atan2(y-pr[1],x-pr[0]);z=H(mx,my);b.box((mx,my,z-.8),(l+.06,.34,2.0),'sand',an);crenel(b,mx,my,z+1.2,l,.36,an,'sand',.13);used.append((mx,my,.9))
        if i%4==0 and segdist(x,y)>.95:tower(b,x,y,H(x,y)-.1,.42,1.75,.9,'sand','redr',12,1);lamp(x,y-.7,H(x,y)+1.1,16);used.append((x,y,1))
        pr=(x,y)
for i in range(0,len(P)):
    x,y=P[i][0]+U(-1,1)*.3+(1.15 if i%2 else -1.15),P[i][1]+.5
    if i%2==0 and segdist(x,y)>.6 and not any(math.hypot(x-u,y-v)<max(.5,w*.8) for u,v,w in used):torch(x,y)
b.ob('deco')
# ซุ้มทางเข้า/ออก
for gx,gy,side in([(0,-22.6,0)] if SN else [(.25,-22.6,0),(-21.8,5.6,1)]):
    z=H(gx,gy);b=B()
    for s in(-1,1):px_,py_=(gx,gy+s*1.15) if side else (gx+s*1.15,gy);b.box((px_,py_,z-.6),(.42,.42,2.7),'stone' if SN else 'sand');b.cyl((px_,py_,z+2.1),.38,0,.6,RM,4);lamp(px_+(.5 if side else 0),py_-(0 if side else .5),z+1.5,30);used.append((px_,py_,1))
    b.box((gx,gy,z+1.75),(.3,2.3,.3) if side else (2.3,.3,.3),'bark');side or b.box((gx,gy-.18,z+.95),(.62,.03,.75),'ban');b.ob('dock')
# ---------- ต้นไม้ ----------
exec(cut(Q,'def cone(','RP=np'));exec(part('def pmesh(','xa=[]'));TRE=0;xa=[];NM=''
if not SN:
    def palm():
        b=B()
        for i in range(6):b.cyl((.05*i**1.35*.5,0,i*.25),.075-.006*i,.066-.006*i,.27,'bark',7)
        tx=.05*5.6**1.35*.5
        for i in range(9):
            a=i*math.tau/9+.2;co,si=math.cos(a),math.sin(a);pv=None
            for k in range(5):
                r=k*.19;zz=1.50+.16*math.sin(k*.9)-.055*k*k*.75;wd_=(.03,.11,.12,.08,.0)[k];row=[(tx+co*r-si*wd_,si*r+co*wd_,zz-.05),(tx+co*r,si*r,zz),(tx+co*r+si*wd_,si*r-co*wd_,zz-.05)]
                if pv:
                    for j in(0,1):b.f([pv[j],pv[j+1],row[j+1],row[j]],'palm');b.f([row[j],row[j+1],pv[j+1],pv[j]],'palm')
                pv=row
        for i in range(3):b.cyl((tx+.07*math.cos(i*2.1),.07*math.sin(i*2.1),1.36),.05,.03,.08,'wood',6)
        return b.mesh('palm')
    def cactus():
        b=B();b.cyl((0,0,-.1),.10,.09,.85,'cact',8);b.cyl((0,0,.75),.09,.0,.10,'cact',8)
        for s,z,h in((-1,.34,.3),(1,.22,.36)):b.box((s*.14,0,z),(.18,.10,.10),'cact');b.cyl((s*.22,0,z),.06,.055,h,'cact',7);b.cyl((s*.22,0,z+h),.055,0,.07,'cact',7)
        return b.mesh('cact')
    PM,CT=palm(),cactus()
for _ in range(110000 if SN else 60000):
    x,y=U(-42,44),U(-36,54);i=int((x-GX0)/ST);j=int((y-GY0)/ST);h=Hh[j,i]
    if h<.42 or sl[j,i]>.95 or h>(7 if SN else 2.4) or SN and IC[j,i]>-.5:continue
    out=max(-y-22,x-24,y-34,-23-x)
    if SN:pbb=.016+.34*(v1[j,i]>.60)+.07*max(0,min(1,out/5));me_=PT[2] if R()<.86 else PT[1];s=1.5+.8*R()
    else:
        oz=SD[j,i];we=max(0,min(1,(-x-17)/8))
        if oz<2.1:pbb=.30 if y>-1.5 or x<-13 else .05;me_=PM;s=U(1.5,2.1)
        elif R()<we*.5:pbb=.10;me_=PT[0 if R()<.6 else 1];s=U(1.3,1.9)
        else:pbb=.007;me_=CT if R()<.72 else PM;s=U(1.2,1.9) if me_==CT else U(1.4,1.9)
    if R()>pbb or segdist(x,y)<1.15 or math.hypot(x,(y-CYY)/.9)<6.3 or any(math.hypot(x-u,y-v)<max(1.15,w) for u,v,w in used):continue
    if out<3 and any(abs(x-p[0])<1.3 and -3.3<y-p[1]<.5 for p in P):continue
    if any((x-t[0])**2+(y-t[1])**2<.95 for t in xa[-1500:]):continue
    xa.append((x,y));inst(me_,(x,y,h-.08),U(0,6.28),s);TRE+=1
print('trees',TRE,'lamps',len(LT))
if os.environ.get('PINS','1')=='1' and not BAKE:
    for k,cc in(('pr',(.62,.40,.10)),('pm',(.55,.50,.42)),('ph',(.95,.55,.08)),('pd',(.03,.35,.25)),('ps',(.03,.16,.55)),('pb',(.45,.02,.02)),('pg',(.3,.3,.8))):M[k]=flat(k,cc,.45);MK.append(k)
    b=B()
    for x,y,t in P:z=max(H(x,y),.52 if H(x,y)<.3 else 0)+.02;b.cyl((x,y,z),.86,.86,.12,'pr',28);b.cyl((x,y,z+.12),.68,.68,.02,'p'+t,28)
    b.ob('pins')
if not BAKE:   # น้ำในภาพร่าง (ในเกมวาดด้วย three.js)
    M['wt']=flat('wt',(.02,.20,.24) if not SN else (.02,.08,.15),.12);MK.append('wt');b=B();b.f([(-400,-400,0),(400,-400,0),(400,400,0),(-400,400,0)],'wt');b.ob('wt')
# ---------- ไฟและฟ้า ----------
fb=B()
for x,y,z,e,c_,r in LT:
    if c_[0]==1 and c_[1]<.6:fb.cyl((x,y,z-.03),.05,.01,.14,'fire',5)
    l=bpy.data.lights.new('l','POINT');l.energy=e*1.6;l.color=c_;l.shadow_soft_size=r;o=bpy.data.objects.new('l',l);o.location=(x,y,z+.05);col.objects.link(o)
fb.ob('fires')
wd=bpy.data.worlds.new('w');sc.world=wd;wd.use_nodes=True;bg=wd.node_tree.nodes['Background'];bg.inputs[0].default_value=(.15,.25,.46,1) if SN else (.36,.25,.30,1);bg.inputs[1].default_value=.40 if SN else .36
s=bpy.data.lights.new('sun','SUN');s.energy=1.35 if SN else 2.5;s.color=(.66,.80,1) if SN else (1,.68,.40);s.angle=.03;o=bpy.data.objects.new('sun',s);o.rotation_euler=(math.radians(54 if SN else 60),0,math.radians(-55 if SN else -50));col.objects.link(o);sun=o.rotation_euler.to_matrix()@Vector((0,0,1))
if BAKE:exec(part('# ---------- รวมชิ้นนิ่ง',"if os.environ.get('SHOT')").replace("INAMES=(","INAMES=('palm','cact',"))
elif not os.environ.get('SHOT'):sys.exit()
exec(VS[VS.index("if os.environ.get('SHOT'):"):])
