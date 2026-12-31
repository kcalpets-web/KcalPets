# ชิ้นส่วนตัวผู้หญิง (exec จาก chars.py เมื่อ G=f): หน้าเปิด ตาโต ปอยผม
mat('skinf',(.66,.40,.29),.48,0,1.05,.7,.03,150);_b=mats['skinf'].node_tree.nodes['Principled BSDF'];_b.inputs['Subsurface Weight'].default_value=.15;_b.inputs['Subsurface Radius'].default_value=(.02,.008,.004)
mat('lip',(.42,.075,.07),.4,0,1,1,0);mat('eyed',(.012,.010,.018),.12,0,1,1,0);mat('glint',(1,1,1),em=1.6)
def fsd(P):
    d=U(.045,ell(P,(0,.008,1.705),(.103,.110,.118)),ell(P,(0,-.018,1.612),(.066,.078,.070)));d=U(.012,d,seg(P,(0,-.102,1.660),(0,-.110,1.648),.006,.008));return U(.03,d,seg(P,(0,.02,1.6),(0,.02,1.44),.045,.052))
def ysurf(f,x,z):
    y=np.linspace(-.22,0,441);P=np.stack([np.full(441,x),y,np.full(441,z)],-1);return float(y[np.argmax(f(P)<0)])
def femface(iris=(.03,.14,.42)):
    mat('irf',iris,.15,0,1,1,0);sculpt(fsd,(-.13,-.16,1.42),(.13,.14,1.84),'skinf',.0042)
    for s in S_:
        x,z=s*.043,1.672;y=ysurf(fsd,x,z);c=V(x,y+.002,z);R=(0,0,s*20)
        for m,o,r in(('eyew',0,(.0235,.0065,.0262)),('irf',-.003,(.0172,.0060,.0228)),('eyed',-.0055,(.0098,.0050,.0145))):cc=c+V(-s*.002,o,-.001);sculpt(lambda P:ell(loc(P,cc,R),(0,0,0),r),cc-.036,cc+.036,m,.0018)
        g=c+V(-.006,-.0115,.009);sculpt(lambda P:np.linalg.norm(P-g,axis=-1)-.0042,g-.008,g+.008,'glint',.0014)
        L=[(a,b) for a,b in((-.023,.010),(-.011,.0245),(.006,.0285),(.022,.019),(.033,.014))];tube([(x+s*a,ysurf(fsd,x+s*a,z+b)-.004,z+b) for a,b in L],[.002,.0040,.0048,.0042,.001],'eyed',8,.8)
        L=[(-.020,.040),(.002,.047),(.026,.041)];tube([(x+s*a,ysurf(fsd,x+s*a,z+b)-.002,z+b) for a,b in L],[.0025,.0042,.0012],'hairf',8,.7)
    y=ysurf(fsd,0,1.608);sculpt(lambda P:U(.003,ell(P,(-.007,y+.001,1.6105),(.0095,.005,.0036)),ell(P,(.007,y+.001,1.6105),(.0095,.005,.0036)),ell(P,(0,y+.001,1.6060),(.0115,.005,.0040))),(-.03,y-.02,1.59),(.03,y+.02,1.625),'lip',.0014)
def lock(path,r,m='hairf',n=5,sp=.5,wave=.0,seed=0,flat=.72,k=22):
    """ปอยผมก้อนเดียวมีร่องเส้นผมบิดตามแนว ปลายเรียว + ปอยเล็กแตกออก · r รัศมีโคน"""
    p=np.array(path,float);t=np.linspace(0,1,len(p));u=np.linspace(0,1,k);q=np.stack([np.interp(u,t,p[:,j]) for j in range(3)],-1)
    for _ in range(4):q[1:-1]=(q[:-2]+2*q[1:-1]+q[2:])/4
    q=q+wave*(np.sin(u*9+seed)*np.minimum(1,u*2.5))[:,None]*V(1,.4,0)
    def one(q,r,gn,ph,tw):
        K=len(q);T=np.gradient(q,axis=0);T/=np.linalg.norm(T,axis=1)[:,None];b=V(0,1,0) if abs(T[:,1]).mean()<.8 else V(0,0,1);A=np.cross(T,b);A/=np.linalg.norm(A,axis=1)[:,None];B=np.cross(A,T)
        def fn(a,v):
            j=min(K-1,int(round(v*(K-1))));R=r*min(1,.72+v*1.6)*max(.02,1-v**3.2)**.75;an=a*2*math.pi;g=1-.15*abs(math.sin(gn*an/2+tw*v+ph))**.7;return q[j]+(A[j]*math.cos(an)+B[j]*math.sin(an)*flat)*R*g
        sheet(fn,64,K,m,0,True,0)
    one(q,r,9,seed,2.5)
    if n>3:
        for i,(sd,st) in enumerate(((1,.45),(-1,.60),(1,.72))):
            j=int(st*k);e=q[j:].copy();v=np.linspace(0,1,len(e))[:,None];e=e+V(sd,-.25,0)*(r*.55+r*.75*np.sin(v*2.2))+V(0,0,.25*r)*v;one(e,r*.42,5,seed+i,1.5)
