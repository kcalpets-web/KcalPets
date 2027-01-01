# ชุดประจำถิ่น 7 เมือง (v0.34 · exec จาก gear.py) · slot top<รหัส>: cap ไลท์ทาวน์ · isl วาเนญ่า · for ลูโทเนีย · des ทาร์ · fur วาดู · min ทูได · sea นาคาคูคู
mat('capred',(.22,.012,.018),.75,0,1.6,.4,.3,150);mat('islc',(.02,.26,.25),.8,0,1.5,.45,.6,120);mat('leafs',(.05,.20,.035),.55,0,1.8,.45,.3,60);mat('leafd',(.022,.095,.022),.6,0,1.8,.45,.3,60);mat('pet1',(.85,.16,.09),.5,0,1.2,.6,.15,60);mat('pet2',(.90,.55,.10),.5,0,1.2,.6,.15,60)
mat('huntg',(.055,.095,.035),.9,0,1.6,.45,.5,140);mat('sandc',(.62,.44,.23),.9,0,1.4,.45,.5,150);mat('sande',(.02,.25,.28),.8,0,1.5,.45,.4,150);mat('turq',(.02,.45,.42),.25,0,1.3,.6,.1,30)
mat('coat',(.17,.075,.03),.9,0,1.7,.4,.7,90);mat('furw',(.72,.68,.60),.95,0,1.25,.45,1.0,55);mat('sack',(.28,.235,.17),.95,0,1.5,.45,.7,130);mat('rope',(.46,.32,.15),.9,0,1.6,.4,.9,90);mat('lampg',(1,.45,.06),em=2.2)
mat('navy',(.010,.030,.115),.8,0,1.8,.4,.3,150);mat('swhite',(.66,.64,.58),.85,0,1.25,.5,.3,150);mat('scarf',(.50,.025,.02),.8,0,1.5,.45,.35,140)
def localv(n):
    kx,ky,sx,sz,pr={**dict(war=(1.13,1.27,.25,1.41,1.12),mag=(1.02,1.10,.205,1.375,1.0),thf=(1.05,1.16,.205,1.385,.98),pri=(1.03,1.10,.205,1.375,1.0)),**TOPP}[W];tag('body');fk=fo=0
    if _G:fk,fo,sx,sz,pr=FTK[W];kx=(.112*fk+fo)/.155;ky=(.146*fk+fo)/.152
    bod=(lambda P:ftor(P,fk)-fo) if _G else (lambda P:U(.05,ell(P,(0,0,1.30),(.205*kx,.152*ky,.19)),ell(P,(0,0,1.09),(.162*kx,.132*ky,.14))))
    ct=lambda P:np.maximum(np.maximum(bod(P),(P[...,2]-1.468+.55*np.exp(-(P[...,0]/.075)**2)*.09)),1.0-P[...,2]);lo,hi=V(-.34,-.29,.95),V(.34,.27,1.55)
    bnd=lambda f,m,g=.007,r=.005:sculpt(lambda P:np.maximum(ct(P)-g,f(P)),lo,hi,m,r)
    def front(x,z):   # ผิวหน้าของชุดที่จุด x,z
        ys=np.linspace(-.27,0,136);P=np.stack([np.full(136,x),ys,np.full(136,min(z,1.44))],-1);d=bod(P);i=np.argmax(d<0);return float(ys[i]) if (d<0).any() else -.14*ky
    def skirt(m,e,L,n=5,fl=1.0,a=78):
        for i in range(n):
            a0=-a+i*2*a/n;robe([(1.03,.165*kx,.140*ky,0,0),(1.03-L,.215*kx*fl,.190*ky*fl,0,0)],m,3,.004,a0,a0+2*a/n-2,0,nv=8,nu=10,th=.012)
            if e:robe([(1.050-L,.212*kx*fl,.187*ky*fl,0,0),(1.03-L,.217*kx*fl,.192*ky*fl,0,0)],e,3,.004,a0,a0+2*a/n-2,0,nv=3,nu=10,th=.018)
    W_=sx+.065*pr;Y_=.170*ky
    def cape(m,e,z1,a0=0,a1=360,folds=9,amp=.014,g=1.0,eh=.022):   # ผ้าคลุมไหล่
        T=[(1.49,.100,.095,0,.01),(1.445,W_*.78,Y_*.80,0,.005),(1.36,W_*1.06*g,Y_*1.14*g,0,0),(z1,W_*1.16*g,Y_*1.28*g,0,.005)];robe(T,m,folds,amp,a0,a1,.4,nu=200,top=.1,hem=.008)
        if e:robe([(z1+eh,W_*1.155*g+.003,Y_*1.27*g+.003,0,.005),(z1-.004,W_*1.17*g+.003,Y_*1.29*g+.003,0,.005)],e,folds,amp,a0,a1,.4,nu=200,nv=3,top=1,hem=.004)
    def ball(p,r,m,sq=(1,1,1)):p=V(*p);sculpt(lambda P:ell(P,p,tuple(r*s for s in sq)),p-r*1.3,p+r*1.3,m,.0035)
    fz=lambda P:.010*np.sin(P[...,0]*95+1)*np.sin(P[...,1]*90)*np.sin(P[...,2]*85+2)+.007*np.sin(P[...,0]*170)*np.sin(P[...,2]*160+P[...,1]*120)
    def furring(z,rx,ry,t,tilt=0,a=None):
        def f(P):q=P-V(0,.005,z);q2=q[...,2]-tilt*q[...,1];r=np.hypot(q[...,0]/rx,q[...,1]/ry);return np.hypot((r-1)*min(rx,ry),q2)-t-fz(P)
        sculpt(f,V(-rx-.09,-ry-.09,z-.13),V(rx+.09,ry+.09,z+.13),'furw',.005)
    if n=='cap':   # ชุดเมืองหลวง: เสื้อทางการแดงเข้มขลิบทอง บ่าทอง ตราดวงอาทิตย์
        sculpt(ct,lo,hi,'capred',.006);bnd(lambda P:np.abs(np.abs(P[...,0])-.052-.10*(P[...,2]-1.02))-.007,'gold',.008);bnd(lambda P:np.abs(P[...,2]-1.025)-.020,'gold',.009)
        bnd(lambda P:np.maximum(np.abs(P[...,0])-.046-.10*(P[...,2]-1.02),-.2),'swhite',.004)
        for i in range(4):z=1.10+.07*i;ball((0,front(0,z)-.006,z),.014,'gold')
        for s in S_:
            sh=V(s*(sx+.004),0,sz+.035);rr=V(.118,.118,.055)*pr;sculpt(lambda P:np.maximum(ell(loc(P,sh,(0,s*20,0)),(0,0,0),rr),-loc(P,sh,(0,s*20,0))[...,2]-.005),sh-.2,sh+.2,'gold',.005)
            for i in range(11):
                a=math.pi*(-.12+1.24*i/10);q=sh+rot(0,s*20,0)@V(s*.112*pr*math.sin(a),-.112*pr*math.cos(a),-.004);tube([q,q+V(s*.006,0,-.055)],[.010,.007],'gold',8,sub=0)
        skirt('capred','gold',.19);sun((0,front(0,1.385)-.012,1.385),.045,'gold',(-8,0,0),.010)
    if n=='isl':   # ชาวเกาะ: ผ้าทอสีทะเล พวงมาลัยดอกไม้ กระโปรงใบไม้
        sculpt(ct,lo,hi,'islc',.006);bnd(lambda P:np.abs(((P[...,2]-1.02)/.085)%1-.5)*.085-.006+.010*np.abs(((P[...,0]/.06)%1)-.5),'swhite',.004);bnd(lambda P:np.abs(P[...,2]-1.025)-.018,'rope',.010)
        for r_,(L,m) in enumerate(((.20,'leafd'),(.14,'leafs'))):
            for i in range(17):
                a=math.radians(-100+i*200/16+(6 if r_ else 0));R1=(.170*kx+.006*r_,.146*ky+.006*r_);R2=(.235*kx,.215*ky);d=V(math.sin(a),-math.cos(a),0);t_=V(math.cos(a),math.sin(a),0)
                sheet(lambda u,v:V(d[0]*(R1[0]+(R2[0]-R1[0])*v),d[1]*(R1[1]+(R2[1]-R1[1])*v),1.035-L*v)+t_*(u-.5)*.056*(math.sin(math.pi*min(.985,.22+.78*v)))**.7+d*.008*(1-abs(2*u-1)),5,8,m,.005,False,1)
        for i in range(19):
            a=i*2*math.pi/19;dn=max(0,math.cos(a));p=V(.145*pr*math.sin(a)*1.05,0,1.445-.105*dn**1.3);p[1]=(front(p[0],p[2])-.026) if dn>.15 else .03-.125*math.cos(a)*.8;c='pet1' if i%2 else 'pet2'
            for j in range(5):b=j*1.2566+i;ball(p+V(.018*math.cos(b),-.004,.018*math.sin(b)),.0155,c,(1,.7,1))
            ball(p+V(0,-.012,0),.008,'swhite')
    if n=='for':   # พรานป่า: เสื้อเขียว ผ้าคลุมใบไม้ซ้อน สายหนังพาดอก
        sculpt(ct,lo,hi,'huntg',.006);bnd(lambda P:np.abs((P[...,0]*.62+(P[...,2]-1.24)*.78))-.020,'leather',.012);bnd(lambda P:np.abs(P[...,2]-1.03)-.024,'leather2',.010);p=V(0,front(0,1.03)-.012,1.03);sculpt(lambda P:tor(loc(P,p,(90,0,0)),.024,.006),p-.05,p+.05,'gold',.004)
        cape('leafd',None,1.27,20,340,8,.010,.97)
        for r_ in range(3):
            z=(1.40,1.345,1.285)[r_];g=(.86,1.04,1.13)[r_]
            for i in range(20):
                a=math.radians(24+i*312/19+(8 if r_%2 else 0))
                if a>math.radians(338):continue
                d=V(math.sin(a),-math.cos(a),0);t_=V(math.cos(a),math.sin(a),0);o=V(d[0]*W_*g,d[1]*Y_*1.10*g,z);sheet(lambda u,v:o+d*(.014+.020*v)+V(0,0,-.098*v+.02)+t_*(u-.5)*.068*math.sin(math.pi*min(.985,.15+.85*v))**.75+d*.010*(1-abs(2*u-1)),5,7,('leafs','leafd')[(i+r_)%2],.005,False,1)
        p=V(0,front(0,1.43)-.03,1.43);[sheet(lambda u,v:p+V(s*(.008+.075*v),.0+.010*v,.012*v)+V(0,0,(u-.5)*.046*math.sin(math.pi*min(.985,.15+.85*v))),5,7,'leafs',.006,False,1) for s in S_];ball(p+V(0,-.006,0),.017,'woodb');skirt('huntg','leather',.17,5)
    if n=='des':   # ผ้าคลุมทะเลทราย: ผ้าทรายพันคอใหญ่ คลุมไหล่ยาว ขลิบน้ำเงินเขียว
        sculpt(ct,lo,hi,'sandc',.006);bnd(lambda P:np.abs(P[...,2]-1.045)-.036+.006*np.sin(P[...,0]*40+P[...,2]*90),'sande',.014);skirt('sandc','sande',.21,3,1.05)
        cape('sandc','sande',1.15,26,388,8,.020,1.02,.040);robe([(1.235,W_*1.150+.004,Y_*1.265+.004,0,.005),(1.222,W_*1.153+.004,Y_*1.27+.004,0,.005)],'sande',8,.020,26,388,.4,nu=200,nv=3,top=1,hem=.004)
        for i,(z,R1,t) in enumerate(((1.425,1.0,.040),(1.465,.84,.036),(1.50,.72,.028))):sculpt(lambda P:(lambda q:np.hypot((np.hypot(q[...,0]/(.155*R1*pr),q[...,1]/(.140*R1))-1)*.14*R1,q[...,2]+.22*q[...,1]*-1+.010*np.sin(np.arctan2(q[...,0],q[...,1])*3+i*2))-t-.004*np.sin(np.arctan2(q[...,0],q[...,1])*9+q[...,2]*70))(P-V(0,.0,z)),V(-.26,-.25,z-.12),V(.26,.25,z+.12),'sandc' if i!=1 else 'sande',.005)
        p=V(.0,front(0,1.045)-.020,1.045);ball(p,.030,'gold',(1,.5,1));ball(p+V(0,-.012,0),.019,'turq',(1,.6,1))
    if n=='fur':   # ขนกันหนาว: เสื้อหนังกลับ ปกและชายขนขาวฟู กระดุมกระดูก
        sculpt(lambda P:ct(P)-.012,lo,hi,'coat',.006);skirt('coat',None,.17,3,1.08,100);furring(.875,.232*kx,.206*ky,.040);cape('coat',None,1.285,14,346,6,.008,1.0);furring(1.275,W_*1.165,Y_*1.30,.040);furring(1.455,.130*pr,.122,.050,-.35)
        bnd(lambda P:np.abs(P[...,2]-1.035)-.022,'leather2',.022);p=V(0,front(0,1.035)-.034,1.035);ball(p,.030,'silver',(1,.45,1))
        for z in(1.13,1.20):y=front(0,z)-.020;tube([(-.036,y,z),(.036,y,z+.006)],[.010,.010],'bone',10)
    if n=='min':   # คนเหมือง: เสื้อกระสอบ เอี๊ยมหนัง เชือกพาด ตะเกียงที่เอว
        sculpt(ct,lo,hi,'sack',.006);bnd(lambda P:np.maximum(np.abs(P[...,0])-.105+.25*np.maximum(P[...,2]-1.20,0),P[...,2]-1.36),'leather',.012);[bnd(lambda P:np.maximum(np.abs(P[...,0]-s*(.082+.15*(P[...,2]-1.34)))-.016,1.33-P[...,2]),'leather2',.014) for s in S_]
        for s in S_:ball((s*.080,front(s*.08,1.34)-.014,1.34),.013,'gold',(1,.6,1))
        bnd(lambda P:np.maximum(np.maximum(np.abs(P[...,0])-.050,np.abs(P[...,2]-1.20)-.040),-.2),'leather2',.019);skirt('leather','leather2',.20,1,1.0,46);bnd(lambda P:np.abs(P[...,2]-1.035)-.024,'leather2',.018)
        sh=V(-sx,0,sz+.03);[sculpt(lambda P:np.maximum(np.abs(ell(loc(P,sh+V(-.022*i,0,-.055*i),(0,-24,0)),(0,0,0),V(.118,.122,.088)*pr*.98))-.007,-(loc(P,sh+V(-.022*i,0,-.055*i),(0,-24,0))[...,2]+.014)),sh-.25,sh+.2,'dsteel',.006) for i in(0,1)]
        for j in range(3):
            pts=[]
            for i in range(25):t=i/24;x=(sx*.95)*(1-2*t)*.92;z=1.455-.34*t-.021*j+.0;pts.append(V(x,front(x,z)-.020-.004*(j==1),z))
            tube(pts,.0115,'rope',10)
        o=V(.150*kx,-.155*ky,.955);tag('fix',tuple(o),1.1);sculpt(lambda P:np.maximum(np.hypot(P[...,0]-o[0],P[...,1]-o[1])-.026,np.abs(P[...,2]-o[2])-.036),o-.06,o+.06,'lampg',.004)
        for z,r_ in((.044,.036),(-.044,.038)):sculpt(lambda P:np.maximum(np.hypot(P[...,0]-o[0],P[...,1]-o[1])-r_,np.abs(P[...,2]-o[2]-z)-.009),o-.08,o+.08,'dsteel',.004)
        for i in range(4):a=i*1.571+.4;q=o+V(.033*math.cos(a),.033*math.sin(a),0);tube([q+V(0,0,-.042),q+V(0,0,.042)],.004,'dsteel',8,sub=0)
        sculpt(lambda P:tor(loc(P,o+V(0,0,.070),(90,0,0)),.022,.005),o-.1,o+.12,'dsteel',.004);tag('body')
    if n=='sea':   # ชาวเรือ: เสื้อลายขวาง เสื้อคลุมน้ำเงินปกกว้าง ผ้าพันคอแดง เชือกคาดเอว
        sculpt(ct,lo,hi,'swhite',.006);bnd(lambda P:np.abs(((P[...,2]-1.02)/.062)%1-.5)*.062-.0135,'navy',.004);bnd(lambda P:.062+.20*np.maximum(P[...,2]-1.12,0)-np.abs(P[...,0]),'navy',.014);bnd(lambda P:np.abs(np.abs(P[...,0])-.066-.20*np.maximum(P[...,2]-1.12,0))-.006,'gold',.017)
        for s in S_:
            for i in range(3):z=1.12+.075*i;x=s*(.094+.20*max(z-1.12,0));ball((x,front(x,z)-.018,z),.012,'gold')
            a0,a1=(18,100) if s>0 else(260,342);robe([(1.03,.172*kx,.147*ky,0,0),(.82,.235*kx,.212*ky,0,0)],'navy',4,.006,a0,a1,0,nv=10,nu=40,th=.014);robe([(.842,.231*kx+.002,.208*ky+.002,0,0),(.82,.237*kx+.002,.214*ky+.002,0,0)],'gold',4,.006,a0,a1,0,nv=3,nu=40,th=.016)
        cape('navy','swhite',1.315,30,330,5,.005,.98,.016)
        for j in(-.014,.014):bnd(lambda P:np.hypot(np.minimum(ct(P)+.0,.05)-.010,P[...,2]-1.035-j)-.014,'rope',.05)
        p=V(.055,front(.055,1.03)-.030,1.03);ball(p,.026,'rope');[tube([p,p+V(.010+.012*i,-.006,-.06),p+V(.006+.03*i,-.004,-.13-.02*i)],[.011,.010,.013],'rope',10) for i in(0,1)]
        sculpt(lambda P:(lambda q:np.hypot((np.hypot(q[...,0]/(.120*pr),q[...,1]/.115)-1)*.115,q[...,2]+.30*-q[...,1])-.026)(P-V(0,0,1.465)),V(-.2,-.2,1.36),V(.2,.2,1.57),'scarf',.005);p=V(0,front(0,1.41)-.030,1.415);ball(p,.024,'scarf')
        for s in S_:sheet(lambda u,v:p+V(s*(.008+.050*v)+(u-.5)*(.020+.055*v),-.010-.006*v,-.105*v),6,8,'scarf',.008,False,1)
    tag('body')
LOCALS=('cap','isl','for','des','fur','min','sea')
