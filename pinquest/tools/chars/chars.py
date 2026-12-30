# ตัวละคร 4 อาชีพ · python chars.py <war|mag|thf|pri> <ไฟล์ออก.png> <samples> [กว้าง]
import sys,os;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from kit import *
W,OUTF,SPP=sys.argv[1],sys.argv[2],int(sys.argv[3]);WD=int(sys.argv[4]) if len(sys.argv)>4 else 600
pal();S_=(-1,1)
def arm(sh,el,ha,m,r=(.062,.052,.038)):sculpt(lambda P:U(.03,seg(P,sh,el,r[0],r[1]),seg(P,el,ha,r[1],r[2])),np.minimum(np.minimum(sh,el),ha)-.1,np.maximum(np.maximum(sh,el),ha)+.1,m)
def leg(h,k,a,m,r=(.098,.07,.05)):sculpt(lambda P:U(.04,seg(P,h,k,r[0],r[1]),seg(P,k,a,r[1],r[2]),ell(P,(np.array(k)*.45+np.array(a)*.55)+V(0,.03,.06),(.062,.062,.13))),np.minimum(h,a)-.14,np.maximum(h,a)+.14,m)
def boot(a,yaw,m,top=.3,kn=None):
    a=V(*a);kv=(V(*kn)-a)@rot(0,0,yaw)*(top/(V(*kn)-a)[2]) if kn is not None else V(0,0,top)
    def f(P):
        q=(P-a)@rot(0,0,yaw);d=U(.04,seg(q,kv,(0,.0,.04),.076,.058),ell(q,(0,-.075,.04-a[2]),(.052,.12,.055)),ell(q,(0,.02,.045-a[2]),(.047,.06,.06)));return np.maximum(d,-(q[...,2]+a[2]-.004)) if 1 else d
    sculpt(f,(a[0]-.25,a[1]-.3,0),(a[0]+.2,a[1]+.2,a[2]+top+.1),m)
def sleeve(sh,el,ha,m,r0=.075,r1=.15,drop=.1):
    p=[V(*sh)*(1-t)+V(*el)*t for t in(0,.35,.7)]+[V(*el)*(1-t)+V(*ha)*t for t in(0,.3,.6,.85,1)];n=len(p);R=[r0,r0*.95,r0*.95,r0,r0+(r1-r0)*.35,r0+(r1-r0)*.7,r1*.95,r1]
    d=(p[-1]-p[-3]);d/=np.linalg.norm(d);s=np.cross(d,V(0,0,1));s/=np.linalg.norm(s);w=np.cross(s,d)
    def fn(u,v):
        i=v*(n-1);j=min(n-2,int(i));f=i-j;c=p[j]*(1-f)+p[j+1]*f;r=R[j]*(1-f)+R[j+1]*f;a=u*2*math.pi;k=max(0,(v-.45)/.55);fo=1+.10*k*math.sin(5*a+1)+.03*math.sin(3*a+v*14);dn=max(0,-math.sin(a))*drop*k**1.6*2
        return c+s*r*fo*math.cos(a)*(1-.2*k)+w*(r*fo*math.sin(a)-dn)
    sheet(fn,72,30,m,.009,True,1)
def belt(z,rx,ry,m='leather',h=.028,cx=0,cy=0,buckle='gold',tilt=0):
    sheet(lambda u,v:(cx+(rx+.004*math.sin(v*3.14))*math.sin(u*6.2832),cy-(ry)*math.cos(u*6.2832),z+(v-.5)*2*h+tilt*math.sin(u*6.2832)),80,5,m,.014,True,1)
    if buckle:sculpt(lambda P:cut(box(loc(P,(cx,cy-ry-.012,z)),(.04,.012,h+.014),.008),box(loc(P,(cx,cy-ry-.012,z)),(.024,.05,h-.004),.004),.004),(cx-.07,cy-ry-.05,z-.07),(cx+.07,cy-ry+.03,z+.07),buckle,.004)
def sun(c,r,m,axis=(0,0,0),t=.012):
    def f(P):
        q=loc(P,c,axis);a=np.arctan2(q[...,2],q[...,0]);rr=np.hypot(q[...,0],q[...,2]);R=r*(.72+.28*np.abs(np.cos(a*4))**3);d=np.maximum((rr-R)*.6,np.abs(q[...,1])-t);d=cut(d,np.hypot(rr-r*.5,q[...,1]+t)-r*.05,.004);return d
    sculpt(f,V(*c)-r*1.15-.02,V(*c)+r*1.15+.02,m,.004 if r<.12 else .006)
def sword(h,d,L=.86,w=.036,g='gold',pom=True):
    h,d=V(*h),V(*d);d=d/np.linalg.norm(d);x=np.cross(d,V(0,1,0));x/=np.linalg.norm(x);y=np.cross(d,x);T=np.stack([x,y,d],1);Q=lambda P:(P-h)@T
    def bl(P):
        q=Q(P);z=q[...,2];wd=w*np.clip((.09+L-z)/.13,0,1)**.7*(1-.18*np.clip(z/L,0,1));e=np.abs(q[...,0])/np.maximum(wd,1e-4);th=.0125*(1-.86*np.clip(e,0,1));th=th-.005*np.clip((.3-e)/.12,0,1)*np.clip((L*.72-z)/.05,0,1);return np.maximum(np.maximum((np.abs(q[...,0])-wd)*.8,(np.abs(q[...,1])-th)*.7),np.maximum(.08-z,z-.09-L))
    e=h+d*(L+.12);sculpt(bl,np.minimum(h,e)-.06,np.maximum(h,e)+.06,'blade',.0045)
    def hi(P):
        q=Q(P);qx=q.copy();qx[...,0]=np.abs(q[...,0]);k=w/.036;return U(.008,seg(qx,(0,0,.085),(.085*k,0,.085),.015),seg(qx,(.085*k,0,.085),(.12*k,0,.11),.015,.021),ell(q,(0,0,.088),(.03,.022,.026)),ell(q,(0,0,-.10),(.026,.024,.028)))
    sculpt(hi,h-.18,h+.18,g,.0045);sculpt(lambda P:seg(Q(P),(0,0,-.09),(0,0,.08),.0155)+.0015*np.sin(Q(P)[...,2]*330),h-.13,h+.13,'leather',.0045)
# ---------------- นักรบ: เกราะเหล็ก ผ้าคลุมแดง ดาบกับโล่ตราดวงอาทิตย์ ----------------
if W=='war':
    for s,k,a in((-1,(-.135,-.05,.5),(-.16,-.03,.09)),(1,(.15,.0,.5),(.19,.05,.09))):
        h=(s*.095,0,.93);leg(h,k,a,'dsteel');k=V(*k);a_=V(*a);h_=V(*h)
        sculpt(lambda P:np.maximum(U(.02,seg(P,h_*.72+k*.28,k+V(0,0,.05),.112,.088)),-(seg(P,h_,k,.094,.07))),np.minimum(h_,k)-.15,np.maximum(h_,k)+.13,'steel')
        sculpt(lambda P:U(.016,ell(P,k+V(0,-.018,0),(.082,.078,.075)),ell(P,k+V(s*.065,-.0,0),(.03,.055,.05)))+.0,k-.16,k+.16,'steel')
        sculpt(lambda P:U(.02,seg(P,k+V(0,0,-.075),a_+V(0,0,.05),.078,.066),seg(P,k+V(0,-.07,-.07),a_+V(0,-.052,.1),.018,.014)),np.minimum(k,a_)-.13,np.maximum(k,a_)+.1,'steel')
        boot(a,s*16,'steel',.02)
    # ลำตัว เกราะอก สันกลาง
    def tor_(P):
        q=P.copy();q[...,0]=np.abs(q[...,0]);d=U(.05,ell(P,(0,0,1.3),(.205,.15,.19)),ell(P,(0,0,1.10),(.155,.12,.14)));d=U(.06,d,ell(P,(0,-.06,1.30),(.16,.112,.13)));return U(.02,d,seg(P,(0,-.15,1.38),(0,-.125,1.08),.008))
    sculpt(tor_,(-.27,-.22,.94),(.27,.2,1.52),'steel')
    sculpt(lambda P:np.abs(tor_(P)-.004)-.006+np.maximum(0,np.abs(P[...,2]-1.445+.9*P[...,0]**2)-.012),(-.27,-.24,1.3),(.27,.2,1.5),'gold',.005);sun((0,-.172,1.315),.062,'gold',(-6,0,0))
    for i in range(4):
        z=1.03-i*.05;r=.172+i*.016;sheet(lambda u,v:((r+.02*v+.0)*math.sin(u*6.2832),-(r*.86+.02*v)*math.cos(u*6.2832),z-.062*v+.018*abs(math.sin(u*6.2832))**2),90,4,'steel',.01,True,1)
    belt(1.045,.178,.15,'leather',.024)
    robe([(.86,.236,.215,0,0),(.8,.245,.228,0,0),(.46,.25,.26,0,0)],'red',9,.02,-26,26,.6,nu=60);robe([(1.03,.18,.155,0,0),(.8,.21,.2,0,0),(.46,.23,.25,0,0)],'red',9,.02,150,210,.6,nu=60)
    # แขน ไหล่ซ้อน 3 ชั้น
    A={-1:((-.25,0,1.41),(-.37,.0,1.17),(-.41,-.2,1.03)),1:((.25,0,1.41),(.36,-.02,1.17),(.27,-.26,1.12))}
    for s in S_:
        sh,el,ha=map(lambda v:V(*v),A[s]);arm(sh,el,ha,'dsteel')
        for i in range(3):
            c=sh+V(s*(.012+.022*i),0,.035-.055*i);rr=(.118-.010*i,.122-.008*i,.092-.006*i);sculpt(lambda P:np.maximum(np.abs(ell(loc(P,c,(0,s*24,0)),(0,0,0),rr))-.0055,-(loc(P,c,(0,s*24,0))[...,2]+.012)),c-.16,c+.16,'steel',.006)
            sculpt(lambda P:np.hypot(ell(loc(P,c,(0,s*24,0)),(0,0,0),rr),loc(P,c,(0,s*24,0))[...,2]+.012)-.0085,c-.16,c+.16,'gold' if i==0 else 'dsteel',.005)
        sculpt(lambda P:U(.015,ell(P,el,(.07,.07,.07)),ell(P,el+V(s*.045,.02,0),(.03,.05,.045))),el-.13,el+.13,'steel');m=el*.72+ha*.28;sculpt(lambda P:U(.01,seg(P,m,ha*.8+el*.2,.066,.052),tor(loc(P,ha*.8+el*.2),.001,.05)),np.minimum(m,ha)-.1,np.maximum(m,ha)+.1,'steel')
    hand(A[-1][2],(-.30,-.34,.92),'dsteel');tag('fix',A[-1][2],.86);sword(A[-1][2],(-.27,-.2,.95),.68,.058)
    # โล่ทรงหยดน้ำ
    c=(.30,-.335,1.04);ax=(4,0,10);tag('fix',c,.92)
    def shp(q,g=0):x=np.abs(q[...,0]);z=q[...,2];w=np.where(z>0,.225-.12*np.maximum(z-.12,0)**1,.225*np.sqrt(np.clip(1-(np.minimum(z,0)/.46)**2,0,1)))-g;return np.maximum(x-w,np.maximum(z-.24+.35*x*x*2+g,-z-.46+g))
    bend=lambda q:q[...,1]-q[...,0]**2*1.5-(q[...,2])**2*.22
    sculpt(lambda P:(lambda q:np.maximum(shp(q)*.6,np.abs(bend(q))-.012))(loc(P,c,ax)),V(*c)-V(.3,.12,.52),V(*c)+V(.3,.2,.32),'red',.006);sculpt(lambda P:(lambda q:np.hypot(np.maximum(np.abs(shp(q,.012))-.012,0)*.6,np.maximum(np.abs(bend(q))-.014,0))-.007)(loc(P,c,ax)),V(*c)-V(.3,.12,.52),V(*c)+V(.3,.2,.32),'steel',.005);sun(V(*c)+V(.0,-.008,.0),.13,'gold',ax,.018)
    # ผ้าคลุม
    tag('body')
    robe([(1.45,.23,.13,0,.03),(1.2,.27,.2,0,.05),(.7,.34,.3,0,.08),(.12,.43,.42,0,.1)],'red',10,.034,98,262,.4,nu=150,top=.25,hem=.012);tube([(-.24,-.06,1.475),(-.1,-.125,1.475),(0,-.14,1.465),(.1,-.125,1.475),(.24,-.06,1.475)],.01,'gold',10)
    sculpt(lambda P:U(.02,seg(P,(0,.01,1.40),(0,.01,1.56),.105,.088),tor(loc(P,(0,.01,1.47)),.10,.012)),(-.15,-.14,1.36),(.15,.16,1.62),'dsteel')
    # หมวกเหล็กปิดหน้า ช่องมองรูปตัว T พู่แดง
    tag('head')
    def hel(P):
        q=P.copy();q[...,0]=np.abs(q[...,0]);d=U(.03,ell(P,(0,.01,1.705),(.122,.142,.135)),ell(P,(0,-.01,1.62),(.112,.125,.10)));d=U(.02,d,seg(P,(0,-.128,1.75),(0,-.142,1.56),.012,.012));d=np.maximum(d,1.525+.35*np.abs(P[...,1]+.0)*0-P[...,2]);return d
    slit=lambda P:np.minimum(box(loc(np.abs(P*V(1,0,0))+P*V(0,1,1),(.045,-.13,1.695),(0,-8,0)),(.043,.08,.0125),.004),box(loc(P,(0,-.13,1.62)),(.008,.08,.062),.003))
    sculpt(lambda P:cut(np.abs(hel(P))-.0065,slit(P),.003),(-.16,-.19,1.5),(.16,.2,1.88),'steel',.0045);sculpt(lambda P:hel(P)+.012,(-.16,-.19,1.5),(.16,.2,1.88),'dark',.007)
    sculpt(lambda P:np.abs(hel(P)-.004)-.006+np.maximum(0,np.abs(P[...,2]-1.742+.15*P[...,1])-.010),(-.17,-.2,1.66),(.17,.2,1.82),'gold',.0045);sculpt(lambda P:tor(loc(P,(0,.0,1.53)),.118,.017,(1,1.1,1)),(-.17,-.2,1.49),(.17,.2,1.57),'steel',.006)
    for k in range(9):
        t=k/8;x=(k%3-1)*.012;tube([(x,-.09+.02*k*.6,1.835),(x,-.06+.03*k,1.92-.004*k),(x,.06+.028*k,1.92-.015*k),(x*2,.17+.02*k,1.80-.03*k),(x*3,.22+.012*k,1.66-.03*k)],[.018,.036,.042,.034,.006],'red',10)
# ---------------- นักเวทย์: เสื้อคลุมน้ำเงิน หมวกปีกกว้าง ไม้เท้าผลึก ----------------
if W=='mag':
    tag('head');sculpt(lambda P:ell(P,(0,.02,1.67),(.105,.115,.14)),(-.13,-.12,1.5),(.13,.16,1.84),'dark',.007);tag('body')
    robe([(1.42,.15,.115,0,0),(1.2,.17,.14,0,0),(1.03,.15,.125,0,0),(.7,.235,.215,0,.01),(.02,.345,.32,0,.02)],'blue',12,.034,phase=.3,nu=240,hem=.01)
    robe([(1.03,.158,.133,0,0),(.7,.247,.228,0,.01),(.04,.363,.338,0,.02)],'blue2',12,.034,24,336,.3,nu=220,hem=.012);robe([(1.03,.16,.136,0,0),(.7,.253,.235,0,.01),(.06,.362,.338,0,.02)],'gold',12,.034,20,24,.3,nu=5,th=.006);robe([(1.03,.16,.136,0,0),(.7,.253,.235,0,.01),(.06,.362,.338,0,.02)],'gold',12,.034,336,340,.3,nu=5,th=.006)
    belt(1.035,.165,.14,'leather',.026);tube([(.05,-.145,1.02),(.075,-.17,.9),(.07,-.2,.76)],[.012,.012,.016],'leather',8);tube([(.03,-.145,1.02),(.02,-.175,.88)],[.012,.015],'leather',8)
    A={-1:((-.19,0,1.38),(-.33,-.02,1.15),(-.395,-.24,1.16)),1:((.19,0,1.38),(.31,-.03,1.13),(.27,-.30,1.22))}
    for s in S_:sh,el,ha=A[s];arm(sh,el,ha,'blue',(.06,.05,.03));sleeve(sh,el,tuple(V(*ha)*.93+V(*el)*.07),'blue2',.072,.115,.13)
    # ผ้าคลุมไหล่กับปกสูง
    robe([(1.475,.085,.085,0,.01),(1.43,.185,.13,0,0),(1.33,.275,.19,0,0),(1.2,.315,.225,0,.01)],'blue',10,.02,16,344,.9,nu=200,top=.1,hem=.012);robe([(1.212,.322,.232,0,.01),(1.19,.326,.236,0,.01)],'gold',10,.02,16,344,.9,nu=200,nv=3,top=1,hem=.012,th=.012)
    tag('head');robe([(1.655,.150,.142,0,.015),(1.58,.128,.122,0,.015),(1.47,.108,.10,0,.01)],'blue2',6,.004,9,351,0,nu=120,nv=16,top=1);robe([(1.664,.153,.145,0,.015),(1.645,.149,.141,0,.015)],'gold',6,.004,9,351,0,nu=120,nv=3,th=.012,top=1)
    tag('fix',(0,-.118,1.40),1.4);sculpt(lambda P:ell(P,(0,-.118,1.44),(.026,.014,.03)),(-.05,-.15,1.39),(.05,-.09,1.49),'crys',.003);sculpt(lambda P:tor(loc(P,(0,-.114,1.44),(90,0,0)),.03,.0065,(1,1.15,1)),(-.06,-.15,1.38),(.06,-.08,1.5),'gold',.003)
    # หมวก
    tag('head');h0=len(GRP)
    def brim(u,v):a=u*6.2832;r=.112+.178*v;return(r*math.sin(a),.012-r*1.0*math.cos(a),1.775+.012*v+.035*v*v*math.cos(2*a+.6)+.025*v*math.sin(a+.8)-.035*v*v*(math.cos(a)>0)*math.cos(a))
    sheet(brim,96,12,'blue',.012,True,1)
    H=[(0,.012,1.76),(0,.012,1.83),(.005,.02,1.91),(.018,.035,1.965),(.045,.06,2.0),(.085,.09,2.015),(.125,.115,1.995)];tube(H,[.124,.116,.095,.072,.05,.029,.006],'blue',28);belt(1.80,.124,.124,'leather',.02,0,.012)
    for o in GRP[h0:]:o.location.z=0;o.data.transform(__import__('mathutils').Matrix.Translation((0,0,-.075)))
    # ไม้เท้า + มือยกเรียกแสง
    x,y=-.40,-.262;tag('staff',(x,y,1.16),.98);tube([(x+.02,y+.02,.02),(x,y,.4),(x+.012,y,.8),(x,y,1.16),(x-.012,y,1.5),(x,y,1.80)],[.016,.019,.018,.02,.019,.024],'wood',14);hand((x,y,1.16),(0,0,1),'skin')
    for k in range(4):
        a=k*math.pi/2+.4;tube([(x,y,1.77),(x+.05*math.cos(a),y+.05*math.sin(a),1.83),(x+.075*math.cos(a),y+.075*math.sin(a),1.92),(x+.05*math.cos(a+.3),y+.05*math.sin(a+.3),2.01),(x+.018*math.cos(a+.6),y+.018*math.sin(a+.6),2.06)],[.018,.017,.014,.011,.004],'wood',10)
    sculpt(lambda P:(np.abs((P-V(x,y,1.92))@rot(0,0,20))@V(1,1,.45)-.052)*.6,(x-.08,y-.08,1.78),(x+.08,y+.08,2.06),'crys',.005);tube([(x,y,1.72),(x,y,1.76)],[.03,.03],'gold',20)
    c=V(.275,-.325,1.235);tag('fix',c,1.25);sculpt(lambda P:U(.012,ell(P,c,(.036,.045,.02)),*[seg(P,c+V(.026-.017*i,-.03,0),c+V(.036-.024*i,-.088+.006*abs(i-1),.022),.0105,.008) for i in range(4)],seg(P,c+V(-.03,-.005,0),c+V(-.062,-.035,.03),.012,.009)),c-.13,c+.13,'skin',.0045)
    for r,p in((.042,(0,-.03,.12)),(.015,(.08,-.02,.17)),(.012,(-.07,-.04,.2)),(.009,(.03,-.01,.24))):sculpt(lambda P:np.linalg.norm(P-c-V(*p),axis=-1)-r,c+V(*p)-r*1.4,c+V(*p)+r*1.4,'crys',.006 if r>.02 else .003)
    tag('body')
    for s in S_:boot((s*.12,-.2,.05),s*10,'leather2',.04)
# ---------------- ขโมย: ฮู้ดเขียวดำ หน้ากาก มีดคู่ ----------------
if W=='thf':
    tag('head');sculpt(lambda P:ell(P,(0,.02,1.67),(.105,.115,.14)),(-.13,-.12,1.5),(.13,.16,1.84),'dark',.007);tag('body')
    L={-1:((-.09,.0,.90),(-.17,-.12,.50),(-.21,-.02,.09)),1:((.09,0,.90),(.20,-.02,.49),(.27,.15,.09))}
    for s in S_:
        h,k,a=L[s];leg(h,k,a,'black',(.095,.066,.05));boot(a,s*22,'leather2',.32,k);a,k=V(*a),V(*k)
        for t in(.35,.62,.86):c=a+V(0,0,.05)+(k-a)*t*.8;sculpt(lambda P:tor(loc(P,c,(8*s,6,0)),.074-.008*(t<.5),.011,(1,1,1)),c-.11,c+.11,'leather',.005)
        sculpt(lambda P:np.abs(ell(P,k+V(0,-.02,0),(.078,.075,.09)))-.007+np.maximum(0,P[...,1]-k[1]),k-.13,k+.13,'leather',.006)
    def tr(P):return U(.05,ell(P,(0,-.02,1.27),(.18,.13,.19)),ell(P,(0,0,1.06),(.135,.108,.15)),ell(P,(0,.01,.92),(.155,.125,.10)))
    sculpt(tr,(-.25,-.2,.78),(.25,.18,1.5),'black');sculpt(lambda P:np.maximum(np.abs(tr(P)-.008)-.008,np.maximum(np.maximum(P[...,2]-1.40,1.0-P[...,2]),.0-np.abs(P[...,0])*0-1)),(-.25,-.22,.96),(.25,.2,1.44),'leather2',.006)
    for i in range(5):sculpt(lambda P:np.abs(tr(P)-.018)-.005+np.maximum(0,np.abs(P[...,2]-1.10-.055*i-.25*np.abs(P[...,0]))-.007),(-.24,-.22,1.0),(.24,.2,1.5),'leather',.005)
    # ชายเสื้อ สายสะพาย มีดขว้าง กระเป๋า
    robe([(1.02,.15,.125,0,0),(.86,.185,.165,0,0),(.62,.25,.235,0,.01)],'green',10,.022,28,150,.2,nu=110,hem=.03);robe([(1.02,.15,.125,0,0),(.86,.185,.165,0,0),(.62,.25,.235,0,.01)],'green',10,.022,210,332,.2,nu=110,hem=.03)
    belt(1.0,.162,.137,'leather',.026,buckle='gold');belt(.95,.178,.152,'leather',.018,buckle=None,tilt=.03)
    for u,sz in((62,.045),(100,.036),(-58,.04)):a=math.radians(u);c=V(.19*math.sin(a),-.165*math.cos(a),.925);sculpt(lambda P:U(.006,box(loc(P,c,(0,0,-u if 0 else u)),(sz,.032,sz),.014),box(loc(P,c+V(0,0,sz*.5),(0,0,u)),(sz+.004,.037,sz*.55),.012)),c-.09,c+.09,'leather',.005)
    b=[(-.17,-.07,1.41),(-.10,-.15,1.33),(0,-.172,1.23),(.09,-.15,1.12),(.15,-.09,1.03)];tube(b,.02,'leather',12,.45)
    for i in range(4):t=.2+i*.2;p=V(*[np.interp(t,[0,.25,.5,.75,1],[q[k] for q in b]) for k in range(3)])+V(0,-.018,0);sculpt(lambda P:seg(P,p+V(.012,0,.04),p-V(.012,0,.035),.007,.006),p-.07,p+.07,'steel',.004)
    A={-1:((-.20,-.01,1.39),(-.36,.03,1.19),(-.38,-.20,1.06)),1:((.20,-.01,1.39),(.34,-.06,1.17),(.18,-.29,1.27))}
    for s,d in((-1,(-.30,-.86,.36)),(1,(-.75,-.35,.50))):
        sh,el,ha=A[s];arm(sh,el,ha,'black',(.062,.05,.036));e,h=V(*el),V(*ha);sculpt(lambda P:seg(P,e*.75+h*.25,e*.1+h*.9,.062,.046),np.minimum(e,h)-.08,np.maximum(e,h)+.08,'leather')
        for t in(.4,.62,.82):c=e+(h-e)*t;sculpt(lambda P:np.maximum(np.abs(seg(P,e*.75+h*.25,e*.1+h*.9,.066,.05))-.006,np.abs((P-c)@((h-e)/np.linalg.norm(h-e)))-.009),c-.09,c+.09,'dsteel',.005)
        c=V(*sh)+V(s*.012,0,.012);sculpt(lambda P:np.maximum(np.abs(ell(loc(P,c,(0,s*26,0)),(0,0,0),(.09,.095,.085)))-.007,-(loc(P,c,(0,s*26,0))[...,2]+.02)),c-.13,c+.13,'leather',.006);hand(ha,d,'black');tag('fix',ha,1.15);sword(ha,d,.33,.034,'dsteel');tag('body')
    # ฮู้ด ผ้าปิดปาก ผ้าคลุมสั้น
    tag('head')
    def hood(P):
        o=U(.05,ell(P,(0,.02,1.70),(.142,.158,.158)),ell(P,(0,.02,1.6),(.142,.145,.12)),seg(P,(0,.10,1.80),(0,.21,1.77),.06,.018));o=U(.03,o,seg(P,(0,-.05,1.83),(0,-.135,1.79),.05,.035));i=U(.04,ell(P,(0,-.02,1.672),(.118,.17,.112)),ell(P,(0,-.12,1.66),(.09,.16,.135)));return np.maximum(cut(o,i,.012),1.5-P[...,2])
    sculpt(lambda P:hood(P)+.0035*np.sin(P[...,2]*70+9*np.abs(P[...,0])*7+P[...,1]*30),(-.2,-.24,1.48),(.2,.27,1.92),'green',.006)
    sculpt(lambda P:np.maximum(U(.03,ell(P,(0,-.008,1.625),(.104,.128,.10)),ell(P,(0,-.10,1.653),(.036,.057,.042)),ell(P,(0,-.035,1.572),(.075,.10,.062)))+.0022*np.sin(P[...,2]*150+P[...,0]*25),(P[...,2]-1.676+.12*np.abs(P[...,0]))*.9),(-.13,-.18,1.5),(.13,.14,1.72),'mask',.004)
    tag('body');robe([(1.55,.12,.115,0,.01),(1.48,.165,.135,0,0),(1.40,.225,.165,0,0),(1.27,.265,.20,0,0)],'green',9,.018,nu=200,top=.35,hem=.02,phase=.7);robe([(1.44,.21,.13,0,.03),(1.1,.26,.21,0,.07),(.55,.36,.36,0,.12)],'green',9,.034,108,252,.2,nu=130,top=.2,hem=.05)
    sculpt(lambda P:U(.006,ell(P,(.05,-.158,1.455),(.024,.012,.024))),(0,-.19,1.41),(.1,-.12,1.5),'gold',.004)
# ---------------- นักบวช: ผ้าคลุมขาวทอง ไม้เท้าดวงอาทิตย์ คัมภีร์ ----------------
if W=='pri':
    tag('head');sculpt(lambda P:ell(P,(0,.02,1.67),(.105,.115,.14)),(-.13,-.12,1.5),(.13,.16,1.84),'dark',.007);tag('body')
    robe([(1.43,.15,.115,0,0),(1.2,.172,.142,0,0),(1.03,.152,.127,0,0),(.7,.225,.205,0,.005),(.02,.345,.33,0,.02)],'ivory',11,.028,phase=1,nu=240,hem=.008);robe([(.075,.342,.327,0,.02),(.02,.352,.337,0,.02)],'gold',11,.028,phase=1,nu=240,nv=4,top=1,th=.012)
    belt(1.035,.166,.142,'gold',.02,buckle=None)
    for s in S_:   # แถบผ้าคล้องคอ
        def st(u,v):z=1.44-1.16*v;x=s*(.075+.0*v+(u-.5)*.085);r=interp(z,[(0,.36),(.28,.31),(.7,.262),(1.03,.24),(1.2,.237),(1.34,.205),(1.44,.148)])[0];return(x*(1+.25*v),-math.sqrt(max(.0001,r*r-x*x*.7))-.012-.012*v*math.sin(u*3.14),z)
        sheet(st,8,50,'red',.01);sheet(lambda u,v:tuple(V(*st(.04+u*.08,v))+V(0,-.007,0)),3,50,'gold',.004);sheet(lambda u,v:tuple(V(*st(.88+u*.08,v))+V(0,-.007,0)),3,50,'gold',.004);sheet(lambda u,v:tuple(V(*st(u,.95+.05*v))+V(0,-.007,0)),8,3,'gold',.006)
        p=V(*st(.5,.82))+V(0,-.012,0);tag('fix',tuple(p),1.3);sun(p,.032,'gold',(-8,0,0),.006);tag('body')
    A={-1:((-.19,0,1.38),(-.31,-.0,1.15),(-.33,-.23,1.17)),1:((.19,0,1.38),(.30,-.03,1.13),(.17,-.27,1.13))}
    for s in S_:sh,el,ha=A[s];arm(sh,el,ha,'ivory2',(.06,.05,.03));sleeve(sh,el,tuple(V(*ha)*.93+V(*el)*.07),'ivory',.072,.105,.12)
    robe([(1.5,.10,.095,0,.01),(1.44,.185,.13,0,0),(1.34,.268,.185,0,0),(1.22,.30,.215,0,.005)],'ivory',9,.014,14,346,.4,nu=200,top=.1,hem=.008);robe([(1.235,.304,.219,0,.005),(1.205,.31,.225,0,.005)],'gold',9,.014,14,346,.4,nu=200,nv=3,top=1,hem=.008,th=.012)
    # ฮู้ดขาวขอบทอง ผ้าปิดหน้าปักดวงอาทิตย์
    tag('head');sculpt(lambda P:ell(P,(0,-.005,1.665),(.112,.118,.15))+.0016*np.sin(P[...,0]*90+3*P[...,2]),(-.14,-.15,1.49),(.14,.14,1.84),'veil',.005);sun((0,-.124,1.675),.045,'gold',(-4,0,0),.006)
    ho=lambda P:np.maximum(U(.05,ell(P,(0,.025,1.71),(.142,.155,.162)),ell(P,(0,.025,1.6),(.135,.14,.12)),seg(P,(0,.08,1.82),(0,.16,1.78),.06,.025)),1.49-P[...,2]);hi=lambda P:U(.04,ell(P,(0,-.02,1.70),(.112,.175,.13)),ell(P,(0,-.13,1.66),(.094,.17,.15)))
    sculpt(lambda P:cut(ho(P),hi(P),.012)+.002*np.sin(P[...,2]*60+P[...,1]*40),(-.2,-.2,1.47),(.2,.25,1.92),'ivory',.006);sculpt(lambda P:np.hypot(ho(P),hi(P))-.0115,(-.2,-.2,1.47),(.2,.25,1.92),'gold',.005)
    tag('fix',(0,-.15,1.36),1.35);sun((0,-.15,1.36),.04,'gold',(-14,0,0),.008)
    x,y=-.335,-.255;tag('staff',(x,y,1.17),.98);tube([(x,y,.02),(x,y,.9),(x,y,1.74)],[.015,.017,.017],'gold',14);tube([(x,y,1.0),(x,y,1.33)],[.021,.021],'leather',14);hand((x,y,1.17),(0,0,1),'skin')
    c=(x,y,1.92);sculpt(lambda P:tor(loc(P,c,(90,0,0)),.125,.0135),V(*c)-.17,V(*c)+.17,'gold',.005);sun(c,.105,'gold',(0,0,0),.012);sculpt(lambda P:ell(P,V(*c)+V(0,-.012,0),(.036,.026,.036)),V(*c)-.06,V(*c)+.06,'holy',.004)
    for k in range(12):
        a=k*math.pi/6
        if abs(math.sin(a)+1)<.2:continue
        d=V(math.cos(a),0,math.sin(a));L_=.075 if k%3==0 else .042;tube([V(*c)+d*.13,V(*c)+d*(.13+L_)],[.013,.002],'gold',10,sub=0)
    tube([(x,y,1.72),(x,y,1.75),(x,y,1.79)],[.02,.036,.02],'gold',18)
    # คัมภีร์
    c=V(.15,-.315,1.15);r=(18,0,14);tag('fix',c,.95);sculpt(lambda P:box(loc(P,c,r),(.098,.030,.128),.007),c-.18,c+.18,'leather',.005);sculpt(lambda P:box(loc(P,c+V(.006,0,0),r),(.099,.022,.12),.003),c-.18,c+.18,'paper',.005)
    for u in(-1,1):
        for w in(-1,1):p=c+rot(*r)@V(u*.082,0,w*.112);sculpt(lambda P:box(loc(P,p,r),(.021,.034,.021),.005),p-.06,p+.06,'gold',.004)
    sun(c+rot(*r)@V(0,-.032,0),.048,'gold',r,.007);h=c+V(.0,.0,-.12);sculpt(lambda P:U(.008,*[seg(P,h+V(-.05+.026*i,.025,-.005),h+V(-.052+.026*i,-.04,.03),.0125,.0105) for i in range(4)],ell(P,h+V(0,.035,-.01),(.06,.04,.022))),h-.12,h+.12,'skin',.0045)
    tag('body')
    for s in S_:boot((s*.10,-.2,.05),s*10,'leather2',.04)
mini();pedestal()
# ---------------- ฉากถ่าย ----------------
def area(p,t,e,c,s):l=bpy.data.lights.new('a','AREA');l.energy=e;l.color=c;l.size=s;o=bpy.data.objects.new('a',l);o.location=p;o.rotation_euler=(Vector(t)-Vector(p)).to_track_quat('-Z','Y').to_euler();sc.collection.objects.link(o)
area((-2.2,-3.2,3.2),(0,0,1.1),185,(1,.84,.66),1.3);area((2.8,-2.2,1.6),(0,0,1),36,(.5,.64,1),2.4);area((1.9,2.6,2.8),(0,0,1.2),330,(.45,.62,1),1.2);area((-2.4,2.2,2.2),(0,0,1.2),170,(1,.6,.3),1.0)
if W in('mag','pri'):
    for p,e,c in(((-.45,-.45,1.33),5,(.15,.45,1)),((.3,-.5,.85),4,(.2,.5,1))) if W=='mag' else(((-.4,-.45,1.36),2.5,(1,.6,.2)),):l=bpy.data.lights.new('p','POINT');l.energy=e;l.color=c;l.shadow_soft_size=.05;o=bpy.data.objects.new('p',l);o.location=p;sc.collection.objects.link(o)
w=bpy.data.worlds.new('w');sc.world=w;w.use_nodes=True;w.node_tree.nodes['Background'].inputs[0].default_value=(.05,.06,.09,1);w.node_tree.nodes['Background'].inputs[1].default_value=.8
cam=bpy.data.cameras.new('c');co=bpy.data.objects.new('c',cam);sc.collection.objects.link(co);sc.camera=co;cam.lens=97;co.location=(.55,-5.6,1.75);co.rotation_euler=(Vector((0,0,.73))-co.location).to_track_quat('-Z','Y').to_euler()
r=sc.render;r.engine='CYCLES';sc.cycles.samples=SPP;sc.cycles.use_denoising=True;sc.cycles.max_bounces=5;r.resolution_x=WD;r.resolution_y=int(WD*4/3);r.film_transparent=True;sc.view_settings.view_transform='AgX';sc.view_settings.look='AgX - Medium High Contrast';sc.view_settings.exposure=.5;r.image_settings.file_format='PNG';r.image_settings.color_mode='RGBA';r.filepath=os.path.abspath(OUTF);r.use_persistent_data=True
# ---- 12 สีชุด: OUTF มี %d = เรนเดอร์ทุกสี (COLS='0,3' เลือกบางสี) ลำดับตรงกับ COLORS ใน js/data.js
COL=[(.27,.018,.02),(.40,.10,.010),(.46,.27,.025),(.028,.125,.032),(.008,.115,.11),(.05,.20,.42),(.012,.026,.125),(.085,.018,.19),(.42,.075,.16),(.115,.05,.022),(.50,.44,.34),(.020,.020,.025)]
MAIN={'war':(('red',1),),'mag':(('blue',.75),('blue2',1.35)),'thf':(('green',.62),),'pri':(('ivory',1),('ivory2',.72),('veil',.8))}[W]
def recol(n,c):
    e=next(x for x in mats[n].node_tree.nodes if x.type=='VALTORGB' and len(x.color_ramp.elements)==3).color_ramp.elements;e[0].color=[v*.42 for v in c]+[1];e[1].color=[*c,1];e[2].color=[min(1,v+.35*(v+.06)) for v in c]+[1]
if '%d' in OUTF:
    for i in map(int,os.environ.get('COLS','0,1,2,3,4,5,6,7,8,9,10,11').split(',')):
        for n,k in MAIN:recol(n,[v*k for v in COL[i]])
        if W=='pri':recol('red',COL[0] if i==10 else (.50,.44,.34))
        r.filepath=os.path.abspath(OUTF%i);bpy.ops.render.render(write_still=True);print('ok',W,i,flush=True)
    sys.exit()
bpy.ops.render.render(write_still=True);print('ok',W,sum(len(o.data.polygons) for o in GRP))
