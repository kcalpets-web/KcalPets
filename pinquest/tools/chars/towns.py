# ชุดประจำถิ่นเต็มตัว (ผู้ออกแบบสั่ง: เปลี่ยนทั้งตัวเหมือนเปลี่ยนสาย) · exec จาก chars.py เมื่อ W=t_<เมือง> · G=f หญิง · ปิดหน้าทุกตัว · สีทีม = วัสดุ 'red'
import kit;N=W[2:]
kit.ZM=([0,.12,.5,.93,1.05,1.45,1.6,2.3],[0,.12,.30,.49,.585,.85,.93,1.36]);kit.XY=.98 if F_ else 1.10;kit.HK=1.58;kit.HZ=.825
mat('furw',(.72,.69,.62),.95,0,1.25,.45,1.0,55);mat('rope',(.46,.32,.15),.9,0,1.6,.4,.9,90);mat('linen',(.58,.54,.45),.85,0,1.25,.45,.35,150);mat('woodm',(.24,.115,.045),.6,0,2.0,.4,.5,26)
mat('leafs',(.05,.20,.035),.55,0,1.8,.45,.3,60);mat('leafd',(.020,.085,.022),.6,0,1.8,.45,.3,60);mat('hunt',(.050,.085,.032),.9,0,1.6,.45,.5,140)
mat('sandc',(.58,.41,.21),.9,0,1.4,.45,.5,150);mat('teal',(.02,.20,.22),.8,0,1.5,.45,.4,150);mat('coat',(.17,.075,.030),.9,0,1.7,.4,.7,90);mat('sack',(.28,.235,.17),.95,0,1.5,.45,.7,130)
mat('navy',(.010,.030,.115),.8,0,1.8,.4,.3,150);mat('crim',(.20,.011,.016),.75,0,1.6,.4,.3,150);mat('pet1',(.85,.16,.09),.5,0,1.2,.6,.15,60);mat('pet2',(.90,.55,.10),.5,0,1.2,.6,.15,60)
mat('lens',(.05,.35,.75),.08,.3,1.6,.6,.02,20);mat('lamp',(1,.55,.12),em=5);mat('bone',(.55,.47,.34),.5,0,1.4,.45,.2,40)
HAIR=dict(cap=(.60,.40,.17),isl=(.030,.018,.014),**{'for':(.44,.125,.028)},des=(.030,.018,.014),fur=(.55,.50,.42),min=(.17,.055,.022),sea=(.44,.125,.028),renot=(.6,.6,.6),rena=(.022,.015,.013),tori=(.3,.3,.3),bathu=(.02,.02,.02),nea=(.78,.48,.11),pedro=(.05,.022,.01))[N]
if F_:mat('hairf',HAIR,.42,0,1.8,.4,.35,70)
SX=.175 if F_ else .215
def tr(P):return ftor(P,1.0) if F_ else U(.05,ell(P,(0,0,1.30),(.205,.150,.19)),ell(P,(0,0,1.10),(.160,.130,.15)),ell(P,(0,.005,.95),(.165,.135,.10)))
LO,HI=V(-.34,-.30,.80),V(.34,.28,1.56)
top=lambda P:P[...,2]-1.465+.05*np.exp(-(P[...,0]/.075)**2)
def coatm(m,g=.008,z0=.9,f=None,r=.006):sculpt(lambda P:np.maximum(np.maximum(tr(P)-g,np.maximum(top(P),z0-P[...,2])),f(P) if f else -1),LO,HI,m,r)
def band(f,m,g=.016,w=.008):sculpt(lambda P:np.maximum(np.maximum(np.abs(tr(P)-g)-w,top(P)),f(P)),LO,HI,m,.005)
def front(x,z):ys=np.linspace(-.30,0,151);P=np.stack([np.full(151,x),ys,np.full(151,min(z,1.44))],-1);d=tr(P);return float(ys[np.argmax(d<0)]) if (d<0).any() else -.13
def ball(p,r,m,sq=(1,1,1),res=.0035):p=V(*p);sculpt(lambda P:ell(P,p,tuple(r*s for s in sq)),p-r*1.3,p+r*1.3,m,res)
rg=np.random.default_rng(5);mat('furd',(.42,.37,.30),.95,0,1,1,0,sheen=.2);mat('furl',(.80,.77,.70),.95,0,1,1,0,sheen=.3)
def tufts(P,Nn,T,L,w=.008):   # ขนเป็นเส้นแบน: จุด ผิว ทิศลู่ ความยาว
    n=len(P);d=Nn*.75+T*.75+rg.normal(size=(n,3))*.30+V(0,0,-.25);d/=np.linalg.norm(d,axis=1)[:,None];sd=np.cross(d,Nn+rg.normal(size=(n,3))*.2);sd/=np.linalg.norm(sd,axis=1)[:,None]+1e-6;l=(L*rg.uniform(.6,1.3,n))[:,None];a=P-Nn*.01;b=a+d*l*.5;t=a+d*l+V(0,0,-.25)*l*.5;q=np.stack([a-sd*w,a+sd*w,b+sd*w*.8,b-sd*w*.8,t],1);c=rg.choice(3,n,p=(.5,.32,.18))
    for k,m in enumerate(('furw','furl','furd')):
        g=q[c==k];f=[];[f.extend(((j,j+1,j+2,j+3),(j+3,j+2,j+4))) for j in range(0,len(g)*5,5)];me=bpy.data.meshes.new('fur');me.from_pydata(g.reshape(-1,3).tolist(),[],f);add(me,m)
def furring(c,rx,ry,t,ax=(0,0,0),m='furw'):
    c=V(*c);R_=max(rx,ry)+t*2;sculpt(lambda P:(lambda q:np.hypot((np.hypot(q[...,0]/rx,q[...,1]/ry)-1)*min(rx,ry),q[...,2])-t*.8)(loc(P,c,ax)),c-R_,c+R_,m,.007)
    n=int(11000*(rx+ry)*t/.04*.55);a=rg.random(n)*2*np.pi;b=rg.random(n)*2*np.pi;M=rot(*ax);o=np.stack([np.sin(a),-np.cos(a),0*a],1);nn=o*np.cos(b)[:,None]+V(0,0,1)*np.sin(b)[:,None];p=o*V(rx,ry,0)+nn*t*.8;tg_=np.stack([np.cos(a),np.sin(a),0*a],1);tufts(c+p@M.T,nn@M.T,(tg_*rg.normal(size=(n,1))*.5)@M.T,t*.95)
def furball(c,r,m='furw'):
    c=V(*c);r=V(*r);sculpt(lambda P:ell(P,c,r),c-r*1.35,c+r*1.35,m,.0055)
    if m=='furw':n=900;q=rg.normal(size=(n,3));q/=np.linalg.norm(q,axis=1)[:,None];tufts(c+q*r,q,q*0,.030,.006)
def limb(a,b,ra,rb,m,g=0):a,b=V(*a),V(*b);sculpt(lambda P:seg(P,a,b,ra,rb)-g,np.minimum(a,b)-max(ra,rb)-.04,np.maximum(a,b)+max(ra,rb)+.04,m)
def ring(a,b,t,r,w,m,h=.006):a,b=V(*a),V(*b);c=a+(b-a)*t;d=(b-a)/np.linalg.norm(b-a);sculpt(lambda P:np.maximum(np.abs(np.linalg.norm(P-c-((P-c)@d)[...,None]*d,axis=-1)-r)-h,np.abs((P-c)@d)-w),c-r-.05,c+r+.05,m,.005)
LG={-1:((-.095,0,.93),(-.145,-.05,.5),(-.175,-.03,.09)),1:((.095,0,.93),(.145,-.01,.5),(.185,.05,.09))}
def legs(m,bm,bt=.30,r=(.098,.072,.055),g=0,show=True):
    for s in S_:
        h,k,a=LG[s];show and leg(h,k,a,m,r);boot(a,s*16,bm,bt,k,g)
Arm={-1:((-SX,0,1.40),(-SX-.155,.02,1.19),(-SX-.175,-.21,1.12)),1:((SX,0,1.40),(SX+.17,-.01,1.18),(SX+.13,-.25,1.14))}
if 0 and N in('cap','sea'):Arm[1]=((SX,0,1.40),(SX+.20,.05,1.21),(SX+.035,-.13,1.03))
def arms(m,gl,r=(.066,.055,.042)):
    for s in S_:
        sh,el,ha=map(lambda v:V(*v),Arm[s]);arm(sh,el,ha,m,tuple(v*(.84 if F_ else 1) for v in r))
        hand(ha,(-.25,-.25,.93) if s<0 else (.15,-.2,.95),gl)
def cuff(m,r=.064,t0=.55,t1=.92):
    for s in S_:el,ha=V(*Arm[s][1]),V(*Arm[s][2]);limb(el+(ha-el)*t0,el+(ha-el)*t1,r*.96,r,m)
def shead():sculpt(lambda P:ell(P,(0,.012,1.665),(.108,.118,.140)),(-.14,-.14,1.5),(.14,.17,1.84),'dark',.006)
neck=lambda m='dark':sculpt(lambda P:seg(P,(0,.01,1.42),(0,.01,1.58),.085,.078),(-.13,-.12,1.32),(.13,.14,1.68),m)
def scarf(m,z=1.475,k=1.0):sculpt(lambda P:U(.02,tor(loc(P,(0,0,z),(8,0,0)),.108*k,.040,(1,1,.9)),tor(loc(P,(0,-.012,z-.045),(-6,-5,0)),.128*k,.036,(1,1,.9)))+.005*np.sin(np.arctan2(P[...,0],P[...,1])*7+P[...,2]*60),(-.24,-.24,z-.15),(.24,.24,z+.1),m,.005)
def maskcloth(m,z=1.655,up=1.70):   # ผ้าปิดปากจมูก ทรงกรวยลงคอ
    sculpt(lambda P:np.maximum(U(.03,ell(P,(0,-.005,1.630),(.122,.134,.115)),seg(P,(0,-.11,1.625),(0,-.085,1.50),.035,.02))+.003*np.sin(P[...,2]*120+P[...,0]*25),P[...,2]-up+.10*np.abs(P[...,0])),(-.16,-.2,1.47),(.16,.18,1.76),m,.0045)
def leafp(o,d,L,w,m,up=0):   # ใบไม้หนึ่งใบ d ทิศปลาย
    o,d=V(*o),V(*d);d/=np.linalg.norm(d);n=V(o[0],o[1],0);n/=np.linalg.norm(n)+1e-6;t=np.cross(n,d);t/=np.linalg.norm(t)+1e-6
    sheet(lambda u,v:o+d*L*v+t*(u-.5)*w*math.sin(math.pi*min(.985,.15+.85*v))**.75+n*(.010*(1-abs(2*u-1))+.02*v+up*v*v),5,7,m,.005,False,1)
def feather(o,d,L,w,m,bend=.3):
    o,d=V(*o),V(*d);d/=np.linalg.norm(d);t=np.cross(d,V(0,-1,0));t/=np.linalg.norm(t)+1e-6;n=np.cross(t,d);sheet(lambda u,v:o+d*L*v+n*-bend*L*v*v+t*(u-.5)*w*math.sin(math.pi*min(.985,.12+.86*v))**.6,5,14,m,.006,False,1)
def epaul(m,e,k=1):
    for s in S_:
        sh=V(s*(SX+.012),0,1.435);rr=V(.110,.115,.052)*k;sculpt(lambda P:np.maximum(ell(loc(P,sh,(0,s*20,0)),(0,0,0),rr),-loc(P,sh,(0,s*20,0))[...,2]-.005),sh-.2,sh+.2,m,.005)
        for i in range(13):a=math.pi*(-.15+1.3*i/12);q=sh+rot(0,s*20,0)@V(s*.104*k*math.sin(a),-.106*k*math.cos(a),-.004);tube([q,q+V(s*.008,0,-.062)],[.011,.007],e,8,sub=0)
def gown(m,T,f=9,a=.028,a0=0,a1=360,e=None,**k):   # กระโปรง/ชายเสื้อ + ขอบ
    robe(T,m,f,a,a0,a1,.5,nu=220 if a1-a0>180 else 110,hem=.010,**k)
    if e:z,x,y,cx,cy=T[-1];z2,x2,y2,cx2,cy2=T[-2];q=.035/(z2-z);robe([(z+.035,x+(x2-x)*q+.004,y+(y2-y)*q+.004,cx,cy),(z-.004,x+.004,y+.004,cx,cy)],e,f,a,a0,a1,.5,nu=220 if a1-a0>180 else 110,nv=3,top=1,hem=.010,th=.011)
def face_slit():pass
# ================= ไลท์ทาวน์: ทหารรักษาพระองค์ =================
if N=='cap':
    legs('linen','black',.34);coatm('crim',.010,.92)
    for s in S_:band(lambda P:np.maximum(np.abs(P[...,0]-s*(.060+.16*np.maximum(P[...,2]-1.1,0)))-.007,1.04-P[...,2]),'gold',.016,.007)
    band(lambda P:np.maximum(np.abs(P[...,0])-.055-.16*np.maximum(P[...,2]-1.1,0),1.04-P[...,2]),'linen',.012,.005)
    for i in range(5):z=1.10+.062*i;w=.045+.14*max(z-1.1,0);tube([(-w,front(w,z)-.016,z),(0,front(0,z)-.020,z),(w,front(w,z)-.016,z)],.007,'gold',8);[ball((s*w,front(w,z)-.018,z),.012,'gold') for s in S_]
    T=[(1.04,.122,.108,0,0),(.92,.185,.165,0,0),(.62,.27,.26,0,.02),(.34,.34,.34,0,.04)] if F_ else [(1.04,.172,.145,0,0),(.90,.195,.170,0,0),(.62,.245,.235,0,.02),(.40,.285,.285,0,.05)]
    if F_:gown('linen',[(1.0,.14,.125,0,0),(.9,.185,.165,0,0),(.50,.27,.27,0,0)],15,.016,top=.2,e='gold')
    gown('crim',T,7,.020,34,326,'gold',th=.012);[robe([(z,x+.005,y+.005,c,d) for z,x,y,c,d in T],'gold',7,.020,a,a+4,.5,nu=5,hem=.010,th=.012) for a in(33,323)]
    belt(1.05,.126 if F_ else .176,.114 if F_ else .150,'leather',.026);arms('crim','linen');cuff('linen',.062 if F_ else .070,.50,.70);[ring(Arm[s][1],Arm[s][2],.48,.066 if F_ else .073,.010,'gold') for s in S_];epaul('gold','gold',.86 if F_ else 1)
    # สายสะพายสีทีม + ผ้าคลุมหลัง
    band(lambda P:np.abs(P[...,0]*.66-(P[...,2]-1.25)*.75)-.030,'red',.024,.008);robe([(1.45,.20,.13,0,.03),(1.2,.27,.22,0,.07),(.7,.33,.32,0,.11),(.20,.40,.44,0,.15)],'red',9,.032,105,255,.4,nu=150,top=.2,hem=.012)
    neck();sculpt(lambda P:np.maximum(np.abs(np.hypot(P[...,0],P[...,1]-.01)-.118-.10*(P[...,2]-1.45))-.011,np.abs(P[...,2]-1.505)-.060),(-.17,-.16,1.4),(.17,.18,1.6),'crim',.005);[sculpt(lambda P:np.hypot(np.hypot(P[...,0],P[...,1]-.01)-.118-.10*(z-1.45),P[...,2]-z)-.011,(-.17,-.16,1.4),(.17,.18,1.62),'gold',.0045) for z in(1.565,)]
    tag('head');shead();maskcloth('linen',up=1.665)
    hx=lambda P:np.hypot(P[...,0]/1.0,(P[...,1]-.012)/1.06)-.128-.10*np.clip(P[...,2]-1.72,0,1);sculpt(lambda P:np.maximum(hx(P),np.maximum(1.715-P[...,2],P[...,2]-1.955)),(-.2,-.2,1.69),(.2,.2,1.98),'black',.005)
    for z,w in((1.728,.014),(1.945,.013)):sculpt(lambda P:np.maximum(np.abs(hx(P)-.004)-.008,np.abs(P[...,2]-z)-w),(-.2,-.2,z-.05),(.2,.2,z+.05),'gold',.0045)
    sheet(lambda u,v:((.135+.004*v)*math.sin((u-.5)*2.5),.012-(.136+.075*v)*math.cos((u-.5)*2.5)**.6,1.722-.030*v),24,7,'black',.010,False,1);sun((0,-.160,1.845),.066,'gold',(-6,0,0),.010)
    furball((0,-.10,2.045),(.040,.042,.095),'red')
    if F_:backhair(1.12,.046)
# ================= วาเนญ่า: ชาวเกาะ หน้ากากไม้ =================
if N=='isl':
    legs('skin','skin',.20,(.092,.070,.046))
    for s in S_:h,k,a=LG[s];[ring(k,a,t,.066,.014,'rope',.007) for t in(.35,.55)]
    sculpt(lambda P:np.maximum(tr(P),top(P)),LO,HI,'skin');z1=1.38 if F_ else 1.20;band(lambda P:np.maximum(P[...,2]-z1+.02*np.sin(P[...,0]*22),1.0-P[...,2]),'teal',.008,.008);[band(lambda P:np.abs(P[...,2]-z-.014*np.abs(((P[...,0]/.05)%1)-.5)*2)-.006,'linen',.018,.004) for z in((1.08,1.16,1.30) if F_ else(1.07,1.13))]
    arms('skin','skin',(.064,.052,.038))
    for s in S_:sh,el,ha=Arm[s];ring(sh,el,.55,.060 if F_ else .068,.016,'rope',.007);ring(el,ha,.75,.046 if F_ else .052,.018,'gold',.006);[leafp(V(*sh)+(V(*el)-V(*sh))*.55+V(s*.05*math.cos(b),-.055*math.sin(b),0),(s*.35*math.cos(b),-.3*math.sin(b),-1),.10,.045,'leafs') for b in(0,.8,1.6)]
    if F_:gown('red',[(1.0,.140,.125,0,0),(.9,.185,.165,0,0),(.5,.25,.25,0,0),(.24,.29,.30,0,.02)],11,.022,-150,158,'linen')
    else:gown('red',[(1.0,.168,.142,0,0),(.84,.20,.185,0,0),(.52,.235,.235,0,0)],9,.018,0,360,'linen')
    for r_,(L,m) in enumerate(((.34,'leafd'),(.25,'leafs'),(.16,'leafd'))):
        for i in range(24):a=i*2*math.pi/24+r_*.13;R=(.150 if F_ else .178)+.010*r_;leafp((R*math.sin(a),-R*.90*math.cos(a),1.025),(math.sin(a)*.42,-math.cos(a)*.42,-1),L,.062,m)
    sculpt(lambda P:tor(loc(P,(0,0,1.030)),.160 if F_ else .188,.018,(1,.88,1))+.004*np.sin(np.arctan2(P[...,0],P[...,1])*26+P[...,2]*90),(-.25,-.22,.99),(.25,.22,1.07),'rope',.0045)
    for i in range(22):   # พวงมาลัย
        a=i*2*math.pi/22;dn=max(0,math.cos(a));p=V(.165*math.sin(a),0,1.475-.14*dn**1.3);p[1]=front(p[0]*.9,p[2])-.030 if dn>.12 else .03-.15*math.cos(a);c='pet1' if i%2 else 'pet2'
        for j in range(5):b=j*1.2566+i;ball(p+V(.021*math.cos(b),-.004,.021*math.sin(b)),.0185,c,(1,.7,1),.004)
        ball(p+V(0,-.014,0),.010,'linen')
    neck('skin');tag('head');shead()
    # หน้ากากไม้แกะ ลายของเกมเอง: คลื่นกับดวงอาทิตย์
    def mk(P):x,y,z=P[...,0],P[...,1],P[...,2]-1.665;w=.125*np.clip(1-np.maximum(z-.02,0)**2*6-np.maximum(-z,0)**2*13,.05,1)**.6;return np.maximum(np.maximum(np.abs(x)-w,np.abs(z)-.185)*.7,np.abs(y+.155-x*x*4.2-z*z*.5)-.014)
    q_=lambda P:np.stack([np.abs(P[...,0]),P[...,1],P[...,2]],-1)
    def mm(P):q=q_(P);d=U(.012,mk(P),seg(P,(0,-.168,1.72),(0,-.190,1.635),.014,.024),seg(q,(.018,-.172,1.738),(.092,-.140,1.750),.016,.010),ell(P,(0,-.165,1.575),(.052,.020,.022)));d=cut(d,ell(q,(.052,-.155,1.700),(.030,.05,.015)),.006);return cut(d,ell(P,(0,-.19,1.575),(.036,.05,.008)),.004)
    sculpt(mm,(-.17,-.24,1.46),(.17,-.05,1.87),'woodm',.0042)
    for i in range(3):sculpt(lambda P:np.maximum(mk(P)-.004,(lambda q:np.abs(q[...,2]-1.655+.024*i+.30*(q[...,0]-.05)+.006*np.sin(q[...,0]*120))-.0055+np.maximum(.058-q[...,0],0)*3)(q_(P))),(-.16,-.2,1.52),(.16,-.06,1.72),('linen','red','linen')[i],.004)
    sun((0,-.172,1.795),.034,'pet2',(-4,0,0),.008)
    hairm='hairf' if F_ else 'hair';sculpt(lambda P:np.maximum(ell(P,(0,.026,1.700),(.124,.136,.142))+.004*np.sin(np.arctan2(P[...,0],P[...,1])*18),-P[...,1]-.075),(-.17,-.1,1.52),(.17,.2,1.88),hairm,.005)
    for i in range(11):a=math.radians(-75+15*i);o=V(.110*math.sin(a),-.055,1.765+.055*math.cos(a));feather(o,(math.sin(a)*.95,.12,math.cos(a)),(.19+.07*math.cos(a)),.058,('red','leafs','pet2')[i%3],.12)
    sculpt(lambda P:np.maximum(np.abs(ell(P,(0,.02,1.70),(.134,.148,.15)))-.010,np.abs(P[...,2]-1.778-.15*P[...,1]*-1)-.016),(-.18,-.2,1.7),(.18,.2,1.86),'rope',.005)
    if F_:backhair(1.00,.050)
# ================= ลูโทเนีย: พรานป่า =================
if N=='for':
    legs('hunt','leather',.40);coatm('hunt',.010,.92);[ring(LG[s][1],LG[s][2],t,.083,.010,'leather2',.008) for s in S_ for t in(.15,.45)]
    gown('hunt',[(1.03,.124 if F_ else .165,.110 if F_ else .138,0,0),(.9,.19,.17,0,0),(.60 if not F_ else .46,.27 if not F_ else .30,.26 if not F_ else .30,0,0)],10,.022,e='red')
    belt(1.04,.130 if F_ else .172,.116 if F_ else .148,'leather',.030);band(lambda P:np.abs((P[...,0]*.62+(P[...,2]-1.24)*.78))-.020,'leather2',.020,.008)
    arms('leather','leather2');cuff('leather2',.056 if F_ else .066,.25,.85);[ring(Arm[s][1],Arm[s][2],t,.062 if F_ else .071,.007,'gold') for s in S_ for t in(.28,.82)]
    robe([(1.46,.13,.12,0,.01),(1.38,.24,.18,0,.01),(1.1,.31,.25,0,.05),(.55,.38,.37,0,.10)],'leafd',9,.030,62,298,.4,nu=180,top=.2,hem=.03)
    for r_ in range(6):   # ผ้าคลุมใบไม้ซ้อน
        z=1.42-.135*r_;f=min(1,r_/5);rx=np.interp(z,[.55,1.1,1.38,1.46],[.385,.315,.245,.15]);ry=np.interp(z,[.55,1.1,1.38,1.46],[.375,.255,.185,.135]);cy=np.interp(z,[.55,1.1,1.4],[.10,.05,.01]);a0=34 if r_==0 else 50 if r_<3 else 66;n=15+r_
        for i in range(n):a=math.radians(a0+(360-2*a0)*i/(n-1)+(4 if r_%2 else -4));o=V(rx*math.sin(a),cy-ry*math.cos(a),z);leafp(o,(math.sin(a)*.38,-math.cos(a)*.38,-1),.175,.110,('leafs','leafd')[(i+r_)%2])
    p=V(.0,front(0,1.43)-.045,1.425);ball(p,.030,'woodm',(1,.6,1));ball(p+V(0,-.016,0),.014,'gold')
    # กระบอกลูกธนูหลังไหล่
    limb((.10,.20,1.10),(.27,.19,1.50),.055,.060,'leather');[(tube([V(.27,.19,1.5)+V(x,y,-.1),V(.335,.185,1.68)+V(x*1.3,y,.02*i)],.006,'wood',8,sub=0),[feather(V(.335,.185,1.68)+V(x*1.3,y,.02*i-.05),(.35,0,1),.085,.040,'red' if i%2 else 'linen',.0)]) for i,(x,y) in enumerate(((-.03,0),(.0,.03),(.03,0),(0,-.03)))]
    neck();scarf('red',1.465,.96);tag('head');shead()
    hd=lambda P:U(.045,ell(P,(0,.02,1.70),(.145,.155,.160)),seg(P,(0,.06,1.80),(0,.19,1.84),.075,.012),ell(P,(0,.03,1.56),(.135,.135,.08)))
    sculpt(lambda P:np.maximum(hd(P),-U(.03,ell(P,(0,-.15,1.665),(.088,.14,.108)),ell(P,(0,-.13,1.60),(.080,.12,.10)))),(-.19,-.2,1.47),(.19,.26,1.92),'hunt',.0055);sculpt(lambda P:np.maximum(np.abs(hd(P)-.003)-.010,np.abs(U(.03,ell(P,(0,-.15,1.665),(.088,.14,.108)),ell(P,(0,-.13,1.60),(.080,.12,.10))))-.010),(-.19,-.2,1.47),(.19,.1,1.9),'red',.0045);maskcloth('leafd',up=1.650)
    for s in S_:   # เขากวางบนฮู้ด
        o=V(s*.078,-.01,1.822);tube([o,o+V(s*.045,.01,.075),o+V(s*.125,.0,.135),o+V(s*.140,-.02,.235)],[.019,.016,.013,.003],'bone',12);tube([o+V(s*.045,.01,.075),o+V(s*.030,-.03,.150)],[.013,.003],'bone',10);tube([o+V(s*.110,.0,.125),o+V(s*.190,-.01,.175)],[.012,.003],'bone',10)
        for j in range(4):b=j*.9-.3;leafp(o+V(s*.02*math.cos(b),-.03,-.005),(s*math.cos(b),-.25,math.sin(b)*.6),.085,.050,('leafs','leafd')[j%2])
    if F_:backhair(1.10,.046)
# ================= ทาร์: คาราวานทะเลทราย =================
if N=='des':
    legs('linen','leather',.24,(.130,.120,.060));[ring(LG[s][1],LG[s][2],.58,.082,.022,'red',.009) for s in S_]
    for s in S_:a=V(*LG[s][2]);d=rot(0,0,s*16)@V(0,-1,0);horn([a+d*.17+V(0,0,-.05),a+d*.235+V(0,0,-.035),a+d*.255+V(0,0,.015),a+d*.225+V(0,0,.040)],[.034,.022,.013,.004],'leather')
    coatm('linen',.008,.92);T=[(1.42,.19 if not F_ else .155,.130,0,0),(1.2,.20 if not F_ else .145,.165 if not F_ else .13,0,0),(1.03,.18 if not F_ else .135,.155 if not F_ else .12,0,0),(.85,.225,.205,0,.01),(.5,.31,.30,0,.03),(.17,.385,.38,0,.05)]
    gown('sandc',T,10,.030,30,330,'teal');[robe([(z,x+.005,y+.005,c,d) for z,x,y,c,d in T],m,10,.030,a,a+w,.5,nu=6,hem=.010,th=.012) for a,w,m in((29,6,'teal'),(325,6,'teal'))]
    for z in(.40,.34):q=(.5-z)/.33;robe([(z+.008,.31+.075*q+.006,.30+.08*q+.006,0,.03+.02*q),(z-.008,.31+.075*q+.010,.30+.08*q+.010,0,.03+.02*q)],'red',10,.030*.75,30,330,.5,nu=200,nv=3,top=1,hem=.008,th=.010)
    w=(.142,.126) if F_ else(.188,.164);[belt(1.055-.038*i,w[0]+.004*i,w[1]+.004*i,'red',.024,buckle=None,tilt=.010*(i-1)) for i in range(3)]
    robe([(1.0,.05,.02,.10,-w[1]-.012),(.8,.055,.02,.125,-w[1]-.075),(.55,.07,.022,.14,-w[1]-.105)],'red',5,.008,nu=50,nv=18);p=V(.10,-w[1]-.030,1.015);ball(p,.034,'gold',(1,.5,1));ball(p+V(0,-.014,0),.020,'lens',(1,.6,1))
    for s in S_:sleeve(*Arm[s],'sandc',.068 if F_ else .080,.130,.10)
    arms('linen','leather',(.058,.048,.036))
    # ผ้าคลุมไหล่ + ผ้าพันคอหนา
    gown('sandc',[(1.49,.11,.105,0,.01),(1.42,.215,.165,0,0),(1.33,SX+.085,.215,0,0),(1.215,SX+.125,.250,0,.005)],8,.022,0,360,'teal',top=.15)
    neck();scarf('sandc',1.485,1.06);tag('head');shead();maskcloth('sandc',up=1.680)
    for i,(z,R,t,ti,m) in enumerate(((1.745,.108,.040,8,'linen'),(1.785,.112,.044,-7,'linen'),(1.828,.098,.044,10,'linen'),(1.868,.070,.042,-8,'linen'))):sculpt(lambda P:tor(loc(P,(0,.015,z),(ti*.5,ti,0)),R,t,(1,1.06,1))+.0035*np.sin(np.arctan2(P[...,0],P[...,1])*5+P[...,2]*110),(-.2,-.2,z-.08),(.2,.22,z+.08),m,.005)
    ball((0,.015,1.875),.075,'linen',(1,1,.7),.005);sculpt(lambda P:np.maximum(tor(loc(P,(0,.015,1.79),(-3,-24,0)),.112,.047,(1,1.06,1)),np.abs((loc(P,(0,.015,1.79),(-3,-24,0)))[...,2])-.013),(-.2,-.2,1.68),(.2,.22,1.9),'red',.005)
    p=V(0,-.155,1.800);ball(p,.030,'gold',(1,.5,1.15));ball(p+V(0,-.014,0),.018,'lens',(1,.6,1.15));feather(p+V(0,.01,.02),(.10,.15,1),.20,.060,'red',.25)
    robe([(1.76,.05,.018,.0,.145),(1.60,.085,.03,.0,.185),(1.30,.12,.03,.0,.23)],'linen',6,.010,nu=60,nv=24)
    if F_:backhair(1.12,.044)
# ================= วาดู: ชุดขนสัตว์กันหนาว =================
if N=='fur':
    legs('coat','leather2',.30,(.115,.092,.070),.012);[furring(V(*LG[s][2])+(V(*LG[s][1])-V(*LG[s][2]))*.66,.092,.092,.030) for s in S_]
    g=.030 if F_ else .034;coatm('coat',g,.90,r=.007);T=[(1.04,.150 if F_ else .20,.138 if F_ else .172,0,0),(.88,.225,.205,0,0),(.60,.290,.275,0,0)];gown('coat',T,6,.012)
    furring((0,0,.585),.290,.275,.042);band(lambda P:np.maximum(np.abs(P[...,0])-.030,1.0-P[...,2])-.006*np.sin(P[...,2]*90),'furw',g+.008,.016);belt(1.045,.158 if F_ else .208,.146 if F_ else .182,'leather2',.032,buckle='silv' if 'silv' in mats else 'steel')
    for s in S_:
        for z in(1.15,1.26,1.37):tube([(s*.045,front(.045,z)-g-.012,z),(s*.095,front(.095,z)-g-.008,z+.004)],[.011,.011],'bone',10)
        ring(Arm[s][0],Arm[s][1],.62,.078 if F_ else .092,.016,'red',.007)
    arms('coat','leather2',(.088,.080,.066));[furring(V(*Arm[s][1])*.28+V(*Arm[s][2])*.72,.062,.062,.030,(60,0,s*10)) for s in S_];[furball(V(*Arm[s][2])+V(0,.0,0),(.058,.060,.060),'coat') for s in S_[1:]]
    # ผ้าคลุมไหล่ขนฟู
    gown('coat',[(1.48,.12,.115,0,.01),(1.42,.22,.17,0,0),(1.28,SX+.105,.235,0,.01)],6,.010);furring((0,.008,1.275),SX+.105,.235,.046);neck();scarf('red',1.478,1.14);ribbon_=lambda s:robe([(1.44,.045,.020,s*.07,-.215),(1.28,.052,.020,s*.085,-.262),(1.10,.058,.020,s*.095,-.268)],'red',4,.006,nu=40,nv=16);ribbon_(1)
    tag('head');shead();maskcloth('red',up=1.655)
    hd=lambda P:U(.04,ell(P,(0,.025,1.695),(.150,.158,.168)),ell(P,(0,.03,1.56),(.135,.135,.08)));op=lambda P:ell(P,(0,-.155,1.68),(.100,.12,.125))
    sculpt(lambda P:np.maximum(hd(P),-op(P)),(-.19,-.2,1.47),(.19,.24,1.9),'coat',.0055);furring((0,-.095,1.685),.118,.142,.038,(90,0,0))
    for s in S_:p=V(s*.046,-.122,1.705);sculpt(lambda P:np.maximum(np.hypot(P[...,0]-p[0],P[...,2]-p[2])-.040,np.abs(P[...,1]-p[1])-.022),p-.06,p+.06,'leather2',.004);sculpt(lambda P:ell(P,p+V(0,-.020,0),(.031,.012,.031)),p-.06,p+.06,'lens',.003)
    for s in S_:furball((s*.125,.03,1.845),(.040,.030,.046),'furw')
    if F_:backhair(1.04,.046)
# ================= ทูได: คนเหมือง =================
if N=='min':
    legs('leather2','leather',.34,(.112,.088,.064),.010);[ball(V(*LG[s][2])+rot(0,0,s*16)@V(0,-.145,-.03),.062,'dsteel',(1,1,.75),.005) for s in S_];[sculpt(lambda P:np.maximum(ell(P,V(*LG[s][1])+V(0,-.055,0),(.088,.05,.100)),-1),V(*LG[s][1])-.16,V(*LG[s][1])+.13,'leather',.006) for s in S_]
    coatm('sack',.008,.90);coatm('leather2',.016,.84,lambda P:np.maximum(P[...,2]-1.06,-1));band(lambda P:np.maximum(np.abs(P[...,0])-.115,np.maximum(P[...,2]-1.345,1.03-P[...,2])),'leather2',.018,.009)
    for s in S_:band(lambda P:np.maximum(np.abs(P[...,0]-s*(.088+.12*np.maximum(P[...,2]-1.3,0)))-.019,1.32-P[...,2]),'leather',.022,.008);ball((s*.088,front(.088,1.325)-.030,1.325),.017,'gold',(1,.6,1))
    band(lambda P:np.maximum(np.abs(P[...,0])-.055,np.abs(P[...,2]-1.215)-.045),'leather',.030,.006)
    if F_:gown('leather2',[(1.03,.132,.118,0,0),(.9,.19,.17,0,0),(.52,.29,.28,0,0)],9,.020,e='leather')
    belt(1.03,.138 if F_ else .180,.126 if F_ else .156,'leather',.034)
    for x in(-.14,.15):p=V(x*(.85 if F_ else 1),-.125,.965);sculpt(lambda P:U(.01,box(P-p,(.045,.030,.050),.015),box(P-p-V(0,-.012,.032),(.048,.026,.020),.010)),p-.1,p+.1,'leather',.005);ball(p+V(0,-.040,.020),.010,'gold')
    arms('sack','leather');[ring(Arm[s][1],Arm[s][2],.18,.058 if F_ else .070,.022,'sack',.010) for s in S_]
    for j in range(4):   # เชือกพาดตัว
        pts=[]
        for i in range(29):t=i/28;x=SX*.95*(1-2*t);z=1.47-.36*t-.020*j;pts.append(V(x,front(x*.95,z)-.036-.006*(j%2),z))
        tube(pts,.0125,'rope',10)
    # อีเต้อสะพายหลัง + ตะเกียงในมือซ้าย
    tube([(.24,.20,.80),(-.20,.19,1.62)],[.020,.018],'wood',12,sub=0);e=V(-.20,.19,1.62);ax=V(.88,0,.47);tube([e-ax*.25+V(0,0,-.085),e-ax*.13+V(0,0,-.015),e,e+ax*.13+V(0,0,-.015),e+ax*.25+V(0,0,-.085)],[.004,.022,.034,.022,.004],'steel',10)
    o=V(.20 if F_ else .25,-.13,.84);tag('fix',tuple(o+V(0,0,.1)),1.0);sculpt(lambda P:np.maximum(np.hypot(P[...,0]-o[0],P[...,1]-o[1])-.040,np.abs(P[...,2]-o[2])-.050),o-.08,o+.08,'lamp',.004)
    for z,r_ in((.060,.052),(-.060,.055)):sculpt(lambda P:np.maximum(np.hypot(P[...,0]-o[0],P[...,1]-o[1])-r_,np.abs(P[...,2]-o[2]-z)-.012),o-.1,o+.1,'dsteel',.004)
    for i in range(4):a=i*1.571+.4;q=o+V(.049*math.cos(a),.049*math.sin(a),0);tube([q+V(0,0,-.058),q+V(0,0,.058)],.0055,'dsteel',8,sub=0)
    sculpt(lambda P:tor(loc(P,o+V(0,0,.110),(90,0,0)),.042,.006),o-.1,o+.18,'dsteel',.004);tag('body')
    neck();scarf('red',1.470,1.0);tag('head');shead();maskcloth('red',up=1.672);sculpt(lambda P:np.maximum(np.abs(ell(P,(0,.012,1.69),(.122,.134,.14)))-.006,np.abs(P[...,2]-1.712)-.016),(-.16,-.17,1.67),(.16,.18,1.75),'leather2',.005)
    for s in S_:p=V(s*.048,-.120,1.712);sculpt(lambda P:np.maximum(np.hypot(P[...,0]-p[0],P[...,2]-p[2])-.041,np.abs(P[...,1]-p[1])-.024),p-.06,p+.06,'gold',.004);sculpt(lambda P:ell(P,p+V(0,-.022,0),(.031,.012,.031)),p-.06,p+.06,'lens',.003)
    hc=lambda P:ell(P,(0,.015,1.755),(.158,.170,.150));sculpt(lambda P:np.maximum(hc(P),1.752-P[...,2]),(-.2,-.2,1.72),(.2,.22,1.93),'dsteel',.005);sheet(lambda u,v:((.152+.050*v)*math.sin(u*6.2832),.015-(.164+(.050+.030*max(0,math.cos(u*6.2832)))*v)*math.cos(u*6.2832),1.762-.018*v),80,5,'dsteel',.011,True,1);tube([V(0,.015-.172*math.cos(t),1.755+.152*math.sin(t)) for t in np.linspace(.35,2.9,16)],.016,'steel',12)
    p=V(0,-.165,1.830);sculpt(lambda P:(lambda q:np.maximum(np.hypot(q[...,0],q[...,2])-.046,np.abs(q[...,1])-.026))(loc(P,p,(-14,0,0))),p-.08,p+.08,'gold',.004);sculpt(lambda P:ell(P,p+V(0,-.026,.006),(.034,.014,.034)),p-.08,p+.08,'lamp',.003)
    if F_:backhair(1.10,.046)
# ================= นาคาคูคู: ชาวเรือ =================
if N=='sea':
    legs('linen','leather2',.36);[ring(LG[s][1],LG[s][2],.16,.100,.030,'leather',.010) for s in S_];coatm('linen',.006,.90);band(lambda P:np.abs(((P[...,2]-1.02)/.066)%1-.5)*.066-.0145,'navy',.010,.005)
    op=lambda P:.060+.22*np.maximum(P[...,2]-1.10,0)-np.abs(P[...,0]);coatm('navy',.022,.95,op,.0055);[band(lambda P:np.abs(P[...,0]-s*(.066+.22*np.maximum(P[...,2]-1.10,0)))-.007,'gold',.026,.007) for s in S_]
    for s in S_:
        for i in range(4):z=1.08+.078*i;x=s*(.098+.22*max(z-1.10,0));ball((x,front(x,z)-.032,z),.0145,'gold')
    w=(.132,.118) if F_ else(.178,.152)
    if F_:gown('linen',[(1.0,.14,.125,0,0),(.9,.185,.165,0,0),(.48,.28,.28,0,0)],14,.018,top=.2,e='red')
    T=[(1.05,w[0]+.006,w[1]+.006,0,0),(.9,.205,.185,0,0),(.55,.30,.29,0,.03),(.25,.37,.37,0,.06)];gown('navy',T,8,.026,38,322,'gold',th=.012);[robe([(z,x+.005,y+.005,c,d) for z,x,y,c,d in T],'gold',8,.026,a,a+4,.5,nu=5,hem=.010,th=.012) for a in(37,319)]
    [belt(1.055-.032*i,w[0]+.012+.003*i,w[1]+.012+.003*i,'red',.020,buckle=None,tilt=.010*(1-2*i)) for i in(0,1)]
    belt(1.000,w[0]+.022,w[1]+.022,'leather',.018);p=V(.13 if not F_ else .11,-w[1]-.005,.965);limb(p+V(-.02,0,.05),p+V(.05,-.02,-.10),.020,.026,'gold');limb(p+V(.05,-.02,-.10),p+V(.062,-.024,-.135),.030,.030,'leather2')
    arms('navy','leather2');cuff('navy',.066 if F_ else .076,.48,.72);[ring(Arm[s][1],Arm[s][2],t,.068 if F_ else .079,.007,'gold') for s in S_ for t in(.48,.72)];epaul('navy','gold',.84 if F_ else .98)
    # ปกกว้าง
    neck();sheet(lambda u,v:((.115+.115*v)*math.sin(.5+u*5.28),.012-(.105+.075*v)*math.cos(.5+u*5.28),1.535-.075*v+.02*v*(1-v)*4),60,8,'navy',.012,False,1);sheet(lambda u,v:((.226+.008*v)*math.sin(.5+u*5.28),.012-(.176+.008*v)*math.cos(.5+u*5.28),1.466-.014*v),60,3,'gold',.014,False,1);scarf('red',1.478,.90)
    tag('head');shead();maskcloth('red',up=1.675)
    sculpt(lambda P:np.maximum(np.abs(ell(P,(0,.014,1.70),(.124,.136,.142)))-.008,np.abs(P[...,2]-1.752)-.020),(-.16,-.17,1.7),(.16,.18,1.81),'red',.005)
    sculpt(lambda P:np.maximum(ell(P,(0,.015,1.765),(.135,.146,.135)),1.762-P[...,2]),(-.18,-.18,1.74),(.18,.2,1.93),'navy',.005)   # หมวกสามมุม
    def br(u,v):a=u*2*math.pi;c=abs(math.cos(1.5*a))**.9;r=.135+(.070+.085*c)*v**.9;up=.120*(1-.80*c)*v**1.4;return(r*math.sin(a),.015-r*1.04*math.cos(a),1.770+up)
    sheet(br,120,12,'navy',.012,True,1);sheet(lambda u,v:tuple(V(*br(u,.94+.09*v))),120,3,'gold',.018,True,1)
    p=V(.0,-.225,1.828);tag('head');feather((.115,.02,1.84),(.50,.55,.75),.28,.085,'red',.35);feather((.110,.04,1.83),(.62,.65,.45),.23,.075,'linen',.35)
    if F_:backhair(1.06,.048)
    else:tube([(0,.13,1.62),(.03,.20,1.50),(.05,.215,1.36),(.05,.21,1.26)],[.034,.040,.030,.004],'hair',14)
if N in('renot','rena','tori','bathu','nea','pedro'):exec(open(os.path.dirname(os.path.abspath(__file__))+'/npcs.py').read())
# อาวุธทุกชนิดแยกชั้น ใช้ของสายตัวเองตามที่ถือจริง · เข็มขัดมีดไม่แสดง (ชุดคลุมทับ)
ha=Arm[-1][2];D_=(-.25,-.25,.93)
tag('fix',ha,1.0);each('sword',(1,2,3),lambda k:swordv(ha,D_,k));tag('fix',ha,1.15);each('dagger',(1,2,3),lambda k:daggerv(ha,D_,k))
tag('staff',ha,.98);each('staff',(1,2,3),lambda k:staffv(ha[0],ha[1],k));tag('body');n0=len(GRP)
each('shield',(1,2,3),shieldv);slot('ward2');shieldv('ward2')
for o in GRP[n0:]:TAGS[o.name]=('fix',(.30,-.335,1.0),.78 if F_ else .86);o.data.transform(__import__('mathutils').Matrix.Translation((.05,0,0)))
def mv(c0,c1,sc_):   # ย้ายของที่ปั้นที่ c0 ไปอยู่ในมือซ้าย
    for o in GRP[n0:]:o.data.transform(__import__('mathutils').Matrix.Translation(tuple(V(*c1)-V(*c0))));TAGS[o.name]=('fix',tuple(c1),sc_)
hl=V(*Arm[1][2]);n0=len(GRP);each('tome',(1,2,3),tomev);mv((.15,-.315,1.15),hl+V(0,-.045,.05),.95);n0=len(GRP);each('orb',(1,2,3),orbv);mv((.275,-.325,1.235),hl+V(0,-.02,.03),1.2);slot('b');tag('body')
