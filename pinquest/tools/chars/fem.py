# ชิ้นส่วนตัวผู้หญิง (exec จาก chars.py เมื่อ G=f): ปอยผม เปีย ลำตัว · ผู้ออกแบบสั่งปิดหน้าทุกตัว แยกเพศด้วยผม รูปร่าง และชุด
# สีผมตามสายอาชีพเดิม เลื่อนขั้นแล้วผมสีเดิม: นักรบ=บลอนด์ โจร=ส้มแดง นักเวท=น้ำตาล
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
def braid(path,r,turns=5,m='hairf',k=70,tie='gold'):
    p=np.array(path,float);t=np.linspace(0,1,len(p));u=np.linspace(0,1,k);q=np.stack([np.interp(u,t,p[:,j]) for j in range(3)],-1)
    for _ in range(12):q[1:-1]=(q[:-2]+2*q[1:-1]+q[2:])/4
    T=np.gradient(q,axis=0);T/=np.linalg.norm(T,axis=1)[:,None];A=np.cross(T,V(0,1,0));A/=np.linalg.norm(A,axis=1)[:,None];B=np.cross(A,T);R=r*(1-.35*u)
    for i in range(3):
        w=u*turns*2*np.pi+i*2.0944;tube(q+A*(R*.62*np.sin(w))[:,None]+B*(R*.42*np.sin(2*w))[:,None],R*.60,m,12)
    e=q[-1];d=T[-1];tube([e-d*r*.35,e+d*r*.35],r*.62,tie,14);horn([e,e+d*r*1.3,e+d*r*2.6],[r*.45,r*.62,r*.05],m)
def ftor(P,k=1.0,kb=1.0,z=0):
    """ลำตัวผู้หญิง: อก เอว สะโพก"""
    P=P-V(0,0,z);return U(.05,ell(np.abs(P*V(1,0,0))+P*V(0,1,1),(.055*k,-.080*k,1.305),(.066*kb,.058*kb,.062*kb)),ell(P,(0,-.005,1.32),(.155*k,.108*k,.16)),ell(P,(0,0,1.10),(.100*k,.086*k,.15)),ell(P,(0,.01,.93),(.150*k,.120*k,.10)))
def backhair(L=1.16,r=.046,x=.07,out=.225,n=8,wave=.014,z=1.60,y=.11,sides=S_):
    """ผมยาวปล่อยด้านหลัง (ผู้ออกแบบสั่ง: ไม่พาดมาข้างหน้า) เห็นโผล่ข้างคอกับหลังบ่า"""
    for s in sides:
        m=lambda t:z+(L-z)*t
        lock([(s*x,y,z),(s*(x+(out-x)*.45),y+.045,m(.18)),(s*(x+(out-x)*.80),y+.065,m(.45)),(s*(out-.012),y+.070,m(.75)),(s*(out+.015),y+.075,L)],r,n=n,wave=wave,seed=4+s,k=32)
        lock([(s*x*.4,y+.03,z),(s*out*.45,y+.09,m(.25)),(s*out*.62,y+.10,m(.6)),(s*out*.58,y+.10,m(.95))],r*1.1,n=n,wave=wave,seed=8+s,k=28)
def wings(x,y,z,k=1.0,m='white',n=5,tip='gold'):
    """ปีกขนนกข้างหมวก กางขึ้นไปด้านหลัง"""
    for s in S_:
        for i in range(n):
            a=math.radians(10+17*i);L=(.205-.030*i)*k;d=V(s*.42,math.sin(a)*.80,math.cos(a));d/=np.linalg.norm(d);o=V(s*x,y+.006*i,z-.010*i);c=o+d*L*.52
            e1=np.cross(d,V(0,-1,0)+V(s*.35,0,0));e1/=np.linalg.norm(e1);e2=np.cross(d,e1);M=np.stack([e1,e2,d],-1)
            sculpt(lambda P:(lambda q:ell(q,(0,0,0),(.024*k,.0085,L*.56))+.0012*np.sin(q[...,2]*160+np.abs(q[...,0])*120))((P-c)@M),c-L*.7,c+L*.7,m,.0042)
        o=V(s*(x+.004),y,z);sculpt(lambda P:ell(P,o,(.018,.038,.038)),o-.05,o+.05,tip,.004)
