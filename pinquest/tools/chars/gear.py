# ของที่สวม 4 อาชีพ (exec จาก chars.py) · ชิ้นหนึ่ง = slot(รหัสใน ITEMS) เรนเดอร์แยกชั้น แล้วเกมซ้อนภาพตามที่ใส่จริง
# slot พิเศษ: b ตัว+ฐาน · t0 ผ้าคลุมไหล่เดิม (หายเมื่อใส่ชุดตัว) · h0 หมวก/พู่เดิม (หายเมื่อใส่หมวก)
mat('woodb',(.27,.135,.05),.7,0,1.7,.4,.8,30);mat('flame',(1,.07,.002),em=.42);mat('hot',(1,.33,.02),em=1.0);mat('moon',(.08,.18,1),em=.6);mat('silver',(.68,.71,.78),.16,1,1.6,.6,.03,20);mat('ice',(.05,.34,1),em=.75);mat('frost',(.42,.58,.70),.2,.2,1.5,.6,.2,30)
mat('straw',(.52,.33,.10),.9,0,1.5,.45,1.0,110);mat('scale',(.17,.016,.014),.32,.35,2.6,.3,.25,60);mat('bone',(.50,.41,.28),.5,0,1.4,.45,.2,40);mat('cloth',(.33,.23,.13),.95,0,1.4,.45,.6,150);mat('feather',(.66,.63,.56),.7,0,1.2,.5,.3,60);mat('crim',(.27,.018,.02),.6,0,1.6,.4,.3,120);mat('cloudy',(.30,.32,.37),.12,0,1,1,.02,8);mat('sea',(.008,.13,.30),.05,.1,1,1,.02,8);mat('sunem',(1,.30,.01),em=.7);mat('violet',(.22,.015,1),em=.55);mat('white',(.62,.58,.48),.7,0,1.2,.5,.2,120)
def swordv(h,d,k):
    if k==1:sword(h,d,.60,.052,'woodb',bm='woodb')
    if k==2:sword(h,d,.68,.058)
    if k==3:
        sword(h,d,.68,.056,'gold',bm='flame');D=V(*d);D=D/np.linalg.norm(D);X=np.cross(D,V(0,1,0));X/=np.linalg.norm(X)
        for i in range(7):
            s=1 if i%2 else -1;q=V(*h)+D*(.20+.075*i)+X*s*.045;horn([q,q+X*s*.030+D*.045,q+X*s*.024+D*.10,q+X*s*.036+D*.145],[.022,.019,.011,.001],'flame')
        sculpt(lambda P:seg(P,V(*h)+D*.16+V(0,-.012,0),V(*h)+D*.64+V(0,-.012,0),.013,.004),np.minimum(V(*h),V(*h)+D*.8)-.05,np.maximum(V(*h),V(*h)+D*.8)+.05,'hot',.004)
def daggerv(h,d,k):
    if k==1:sword(h,d,.33,.034,'dsteel')
    if k==2:sword(h,d,.40,.036,'gold',bm='silver');D=V(*d)/np.linalg.norm(V(*d));sculpt(lambda P:np.linalg.norm(P-V(*h)-D*.088+V(0,.026,0),axis=-1)-.014,V(*h)-.15,V(*h)+.15,'ice',.004)
    if k==3:
        sword(h,d,.10,.024,'gold',bm='silver');D=V(*d);D=D/np.linalg.norm(D);X=np.cross(D,V(0,1,0));X/=np.linalg.norm(X);X=X if X[2]>0 else -X;Y=np.cross(D,X);c=V(*h)+D*.25
        def cr(P):q=np.stack([(P-c)@X,(P-c)@D,(P-c)@Y],-1);r1=np.hypot(q[...,0]-.02,q[...,1])-.150;r2=np.hypot(q[...,0]+.062,q[...,1]-.016)-.136;return np.maximum(np.maximum(r1,-r2),np.abs(q[...,2])-.010)
        sculpt(cr,c-.25,c+.25,'silver',.0045);sculpt(lambda P:np.maximum(cr(P)-.006,-(np.hypot((P-c)@X-.02,(P-c)@D)-.138)),c-.25,c+.25,'moon',.0045)
def staffv(x,y,k,L=1.80):
    c=V(x,y,L+.12)
    if k==1:   # ไม้คดปลายม้วน
        tube([(x+.02,y+.02,.02),(x,y,.4),(x+.012,y,.8),(x,y,1.16),(x-.012,y,1.5),(x,y,L-.05)],[.016,.019,.018,.02,.019,.024],'wood',14);cu=[c+V(.085*math.sin(a)*(1-t*.55),0,-.02-.095*math.cos(a)*(1-t*.55)) for t in np.linspace(0,1,24) for a in[t*7.6]];tube([V(x,y,L-.12),V(x-.01,y,L-.05)]+cu[1:],[.024,.026]+list(np.linspace(.026,.008,23)),'wood',12);tube([(x,y,L-.10),(x,y,L-.03)],[.028,.028],'leather',16)
    if k==2:   # ผลึกน้ำแข็งในกรงเล็บเงิน
        tube([(x,y,.02),(x,y,.9),(x,y,L-.05)],[.015,.018,.018],'frost',14);tube([(x,y,L-.10),(x,y,L-.06),(x,y,L-.02)],[.022,.040,.022],'silver',20)
        for i in range(4):a=i*math.pi/2+.4;d=V(math.cos(a),math.sin(a),0);tube([V(x,y,L-.03),V(x,y,L+.03)+d*.06,V(x,y,L+.11)+d*.085,V(x,y,L+.19)+d*.055],[.018,.017,.013,.003],'silver',10)
        for q,r_,h in((V(0,0,.02),.055,.45),(V(.055,-.01,-.03),.026,.42),(V(-.05,-.015,-.02),.024,.45)):p=c+q;sculpt(lambda P:(np.abs((P-p)@rot(0,(q[0])*260,20))@V(1,1,h)-r_)*.6,p-.17,p+.17,'ice',.005)
    if k==3:   # ดาวทองในวงแหวน
        tube([(x,y,.02),(x,y,.9),(x,y,L-.05)],[.016,.018,.018],'gold',14);tube([(x,y,L-.10),(x,y,L-.06),(x,y,L-.02)],[.022,.042,.022],'gold',18);sculpt(lambda P:tor(loc(P,c,(90,0,0)),.125,.0135),c-.17,c+.17,'gold',.005)
        def st(P):q=P-c;a=np.arctan2(q[...,0],q[...,2]);r=np.hypot(q[...,0],q[...,2]);m=np.abs(((a/(2*math.pi/5)+.5)%1)-.5)*2;return np.maximum((r-(.112-.064*m**.8))*.6,np.abs(q[...,1])-.030*np.clip(1-r/.14,.15,1))
        sculpt(st,c-.14,c+.14,'sunem',.004)
        for i in range(8):a=i*math.pi/4+.39;d=V(math.cos(a),0,math.sin(a));math.sin(a)>-.9 and tube([c+d*.13,c+d*(.20 if i%2 else .18)],[.013,.002],'gold',10,sub=0)
def shieldv(k):
    c=(.30,-.335,1.04);ax=(4,0,10);tag('fix',c,.92);lo,hi=V(*c)-V(.3,.14,.52),V(*c)+V(.3,.2,.32)
    if k=='ward2':   # โล่เวท: แผ่นผลึกกลม วงเวทเงิน
        q=lambda P:loc(P,c,ax);bd=lambda q:q[...,1]-(q[...,0]**2+q[...,2]**2)*.9;rr=lambda q:np.hypot(q[...,0],q[...,2]);sculpt(lambda P:(lambda q:np.maximum(rr(q)-.262,np.abs(bd(q))-.010))(q(P)),lo,hi,'sea',.006)
        for R_,m,t in((.265,'silver',.017),(.185,'moon',.006),(.075,'moon',.006)):sculpt(lambda P:(lambda q:np.hypot(rr(q)-R_,bd(q)+.008)-t)(q(P)),lo,hi,m,.005)
        def st(P):q_=q(P);a=np.arctan2(q_[...,0],q_[...,2]);r=rr(q_);m=np.abs(((a/(2*math.pi/5)+.5)%1)-.5)*2;return np.maximum((r-(.165-.100*m**.85))*.6,np.abs(bd(q_)+.012)-.007)
        sculpt(st,lo,hi,'moon',.005);tag('body');return
    def shp(q,g=0):x=np.abs(q[...,0]);z=q[...,2];w=np.where(z>0,.225-.12*np.maximum(z-.12,0)**1,.225*np.sqrt(np.clip(1-(np.minimum(z,0)/.46)**2,0,1)))-g;return np.maximum(x-w,np.maximum(z-.24+.35*x*x*2+g,-z-.46+g))
    bend=lambda q:q[...,1]-q[...,0]**2*1.5-(q[...,2])**2*.22;f,r=(('woodb','dsteel'),('steel','dsteel'),('crim','gold'))[k-1]
    gr=(lambda q:.007*(np.abs(((q[...,0]/.075)%1)-.5)<.07)) if k==1 else (lambda q:0)
    sculpt(lambda P:(lambda q:np.maximum(shp(q)*.6,np.abs(bend(q))-.012+gr(q)))(loc(P,c,ax)),lo,hi,f,.006 if k>1 else .005);sculpt(lambda P:(lambda q:np.hypot(np.maximum(np.abs(shp(q,.012))-.012,0)*.6,np.maximum(np.abs(bend(q))-.014,0))-.007)(loc(P,c,ax)),lo,hi,r,.005)
    if k==1:sculpt(lambda P:ell(loc(P,c,ax),(0,-.01,0),(.060,.050,.060)),lo,hi,'dsteel',.005);[sculpt(lambda P:(lambda q:np.maximum(np.maximum(shp(q,.004)*.6,np.abs(bend(q)+.010)-.008),np.abs(q[...,2]-z)-.020))(loc(P,c,ax)),lo,hi,'dsteel',.005) for z in(.12,-.15)]
    if k==2:sculpt(lambda P:(lambda q:np.maximum(np.maximum(shp(q,.004)*.6,np.abs(bend(q)+.012)-.010),np.minimum(np.abs(q[...,0]),np.abs(q[...,2]-.04))-.022))(loc(P,c,ax)),lo,hi,'dsteel',.005);sculpt(lambda P:ell(loc(P,c,ax),(0,-.02,.04),(.055,.040,.055)),lo,hi,'gold',.005)
    if k==3:sun(V(*c)+V(.0,-.008,.0),.17,'gold',ax,.020);sculpt(lambda P:ell(loc(P,c,ax),(0,-.022,0),(.050,.022,.050)),lo,hi,'sunem',.004)
    tag('body')
def tomev(k):
    c=V(.15,-.315,1.15);r=(18,0,14);tag('fix',c,.95);f,t=(('leather','dsteel'),('white','gold'),('crim','gold'))[k-1]
    sculpt(lambda P:box(loc(P,c,r),(.098,.030,.128),.007),c-.18,c+.18,f,.005);sculpt(lambda P:box(loc(P,c+V(.006,0,0),r),(.099,.022,.12),.003),c-.18,c+.18,'paper',.005)
    for u in(-1,1):
        for w in(-1,1):p=c+rot(*r)@V(u*.082,0,w*.112);sculpt(lambda P:box(loc(P,p,r),(.021,.034,.021),.005),p-.06,p+.06,t,.004)
    p=c+rot(*r)@V(0,-.032,0)
    if k==1:sculpt(lambda P:tor(loc(P,p,(108,0,14)),.040,.007),p-.07,p+.07,t,.004)
    if k==2:sun(p,.050,'gold',r,.007);sculpt(lambda P:ell(loc(P,p,r),(0,-.008,0),(.020,.010,.020)),p-.05,p+.05,'holy',.003)
    if k==3:
        sun(p,.082,'gold',r,.009);sculpt(lambda P:ell(loc(P,p,r),(0,-.012,0),(.030,.014,.030)),p-.05,p+.05,'sunem',.003)
        for i in range(3):q=c+V(-.06+.07*i,-.03,.20+.035*(i%2));sculpt(lambda P:np.linalg.norm(P-q,axis=-1)-.011,q-.02,q+.02,'sunem',.003)
    tag('body')
def orbv(k):
    c=V(.275,-.325,1.235);tag('fix',c,1.25);p=c+V(0,-.03,.115);R_=(.050,.056,.062)[k-1];sculpt(lambda P:np.linalg.norm(P-p,axis=-1)-R_,p-.09,p+.09,('cloudy','sea','sunem')[k-1],.005)
    if k==2:
        for a in(25,-35):sculpt(lambda P:tor(loc(P,p,(a,a*.8,0)),.082,.0045),p-.11,p+.11,'silver',.004)
        for q in(V(.10,0,.06),V(-.09,-.02,.09)):sculpt(lambda P:np.linalg.norm(P-p-q,axis=-1)-.012,p+q-.02,p+q+.02,'ice',.003)
    if k==3:
        for i in range(10):a=i*math.pi/5;d=V(math.cos(a),0,math.sin(a));tube([p+d*.082,p+d*(.135 if i%2 else .115)],[.012,.001],'gold',8,sub=0)
        sculpt(lambda P:tor(loc(P,p,(90,0,0)),.080,.007),p-.11,p+.11,'gold',.004)
    tag('body')
def beltv(k):
    b=[(-.17,-.09,1.41),(-.10,-.17,1.33),(0,-.195,1.23),(.09,-.17,1.12),(.15,-.11,1.03)];tube(b,(.020,.024,.024)[k-1],('leather','leather2','black')[k-1],12,.45)
    n=(3,5,5)[k-1]
    for i in range(n):
        t=.14+i*.72/(n-1);p=V(*[np.interp(t,[0,.25,.5,.75,1],[q[j] for q in b]) for j in range(3)])+V(0,-.020,0);l=(.040,.058,.066)[k-1];sculpt(lambda P:np.maximum(np.abs((P-p)@V(.94,0,-.34))-(.011+.003*k)*np.clip((((P-p)@V(-.34,0,-.94))*-1+l)/.05,0,1),np.maximum(np.abs(P[...,1]-p[1])-.006,np.abs((P-p)@V(-.34,0,-.94))-l)),p-.09,p+.09,('dsteel','silver','violet')[k-1],.0035);q=p+V(-.34,0,-.94)*-l;sculpt(lambda P:seg(P,q,q+V(.34,0,.94)*.03,.009),q-.05,q+.06,('leather','gold','gold')[k-1],.004)
    if k>1:q=V(0,-.170,1.0);sculpt(lambda P:ell(P,q,(.050,.022,.040)),q-.07,q+.07,'gold',.004);sculpt(lambda P:ell(P,q+V(0,-.018,0),(.022,.012,.022)),q-.05,q+.05,'ice' if k==2 else 'violet',.003)
# ---- หมวก: [สูงขอบ, กว้าง, ลึก, กลาง y, ยอด] ตามหัวแต่ละอาชีพ ----
KD=dict(kni='war',spe='war',ass='thf',tre='thf',alc='mag',wiz='mag',cle='pri').get(W,W)   # ตระกูลของชิ้นอุปกรณ์
_G=os.environ.get('G','m')=='f'
HATP=dict(spe=(1.762,.122,.152,.010,1.850),kni=(1.790,.137,.147,.008,1.868),ass=(1.790,.142,.176,.004,1.892),tre=(1.752,.124,.134,.012,1.845),alc=(1.778,.130,.146,.012,1.862),cle=(1.790,.144,.160,.028,1.890),wiz=(1.752,.122,.132,.012,1.845))
if _G:HATP.update(war=(1.752,.120,.148,.008,1.865),kni=(1.790,.124,.142,.008,1.868),ass=(1.778,.132,.148,.018,1.868),tre=(1.752,.128,.138,.016,1.850),cle=(1.785,.140,.154,.022,1.872),wiz=(1.752,.132,.142,.018,1.850))
# ตัว: [กว้าง, ลึก, x ไหล่, z ไหล่, ขนาดเกราะไหล่]
TOPP=dict(kni=(1.25,1.36,.27,1.41,1.38),spe=(.96,1.02,.205,1.40,1.05),ass=(.90,.99,.18,1.39,.90),tre=(1.10,1.20,.215,1.39,1.02),alc=(1.06,1.22,.19,1.38,.98),cle=(1.02,1.14,.195,1.40,1.10),wiz=(.94,1.02,.17,1.38,.92))
FTK=dict(war=(1.0,.022,.25,1.41,.98),kni=(1.04,.034,.27,1.41,1.10),spe=(1.0,.022,.205,1.40,1.05),thf=(1.0,.026,.20,1.385,.86),ass=(.92,.020,.18,1.39,.82),tre=(1.04,.034,.215,1.39,.92),mag=(1.0,.030,.19,1.375,.88),alc=(1.0,.040,.19,1.38,.90),cle=(1.0,.030,.19,1.40,1.0),wiz=(.96,.026,.17,1.38,.86))   # หญิง: [สเกลลำตัว, หนา, ไหล่…]
def hatv(k):
    z,rx,ry,cy,tp={**dict(war=(1.752,.134,.154,.008,1.865),mag=(1.700,.124,.132,.012,1.835),thf=(1.790,.150,.186,.004,1.900),pri=(1.790,.146,.162,.028,1.895)),**HATP}[W];tag('head');A2=2*math.pi
    dome=lambda g,p,z0,z1:lambda u,v:(rx*g*max(.002,math.cos(v*math.pi/2))**p*math.sin(u*A2),cy-ry*g*max(.002,math.cos(v*math.pi/2))**p*math.cos(u*A2),z0+(z1-z0)*math.sin(v*math.pi/2))
    if k==1:
        def br(u,v):a=u*A2;r=1+v*1.02;return(rx*r*math.sin(a),cy-ry*r*math.cos(a),z+.010-.040*v*v+.014*v*math.sin(3*a+1)+.0035*math.sin(v*44))
        sheet(br,120,40,'straw',.010,True,0);dm=dome(1.05,.42,z,tp+.045)
        sheet(lambda u,v:tuple(V(*dm(u,v))*V(1,1,1)+V(0,0,.0)),96,24,'straw',.010,True,0);sheet(lambda u,v:(rx*1.075*math.sin(u*A2),cy-ry*1.075*math.cos(u*A2),z+.010+.034*v),80,4,'crim',.010,True,1)
        for i in range(3):a=2.0+i*.16;q=V(rx*1.1*math.sin(a),cy-ry*1.1*math.cos(a),z+.03);tube([q,q+V(.03,.01+.02*i,.05),q+V(.05,.02+.03*i,.085)],[.004,.004,.002],'straw',6,sub=0)
    if k==2:
        dm=dome(1.09,.55,z-.012,tp+.020);sheet(dm,96,28,'steel',.012,True,0);sheet(lambda u,v:(rx*1.115*math.sin(u*A2),cy-ry*1.115*math.cos(u*A2),z-.026+.036*v),90,4,'dsteel',.014,True,1)
        tube([V(0,cy-ry*1.12*math.cos(t),z+.0+(tp+.032-z)*math.sin(t)) for t in np.linspace(.12,math.pi-.12,18)],.013,'gold',12)
        for i in range(16):a=i*A2/16;q=V(rx*1.15*math.sin(a),cy-ry*1.15*math.cos(a),z-.008);sculpt(lambda P:np.linalg.norm(P-q,axis=-1)-.0075,q-.012,q+.012,'gold',.003)
        for s in S_:sheet(lambda u,v:(s*(rx*1.10-.012*v),cy-.030+(u-.5)*.085*(1-.45*v),z-.02-.115*v),6,8,'steel',.010,False,1)
        sheet(lambda u,v:((u-.5)*.034*(1-.3*v),cy-ry*1.13-.004,z-.0-.095*v),5,8,'dsteel',.010,False,1)
    if k==3:
        def cr(u,v):a=u*A2;t=abs(((u*6)%1)*2-1);h=.035+.075*t**1.6;g=1.10+.12*v;return(rx*g*math.sin(a),cy-ry*g*math.cos(a),z-.018+h*v)
        sheet(cr,144,8,'gold',.012,True,0)
        for zz in(-.018,.014):sheet(lambda u,v:(rx*1.125*math.sin(u*A2),cy-ry*1.125*math.cos(u*A2),z+zz-.005+.010*v),90,3,'gold',.018,True,1)
        q=V(0,cy-ry*1.16,z+.018);sculpt(lambda P:ell(P,q,(.022,.016,.028)),q-.05,q+.05,'sunem',.003)
        for s in S_:
            o=V(s*rx*1.10,cy,z+.005);pts=[o,o+V(s*.070,-.010,.015),o+V(s*.115,-.030,.075),o+V(s*.100,-.055,.150),o+V(s*.060,-.070,.195)];tube(pts,[.036,.034,.027,.016,.002],'gold',16)
            for t in(.5,1.1,1.7):i=int(t);f=t-i;p=pts[i]*(1-f)+pts[i+1]*f;sculpt(lambda P:np.linalg.norm(P-p,axis=-1)-(.040-.006*t),p-.05,p+.05,'gold',.004)
            for a in(.8,1.6):p=V(s*rx*1.14*math.sin(a),cy-ry*1.14*math.cos(a),z+.010);sculpt(lambda P:np.linalg.norm(P-p,axis=-1)-.012,p-.02,p+.02,'crim',.003)
    tag('body')
# ---- ตัว ----
def topv(k):
    kx,ky,sx,sz,pr={**dict(war=(1.13,1.27,.25,1.41,1.12),mag=(1.02,1.10,.205,1.375,1.0),thf=(1.05,1.16,.205,1.385,.98),pri=(1.03,1.10,.205,1.375,1.0)),**TOPP}[W];tag('body')
    if _G:fk,fo,sx,sz,pr=FTK[W];kx=(.112*fk+fo)/.155;ky=(.146*fk+fo)/.152
    bod=(lambda P:ftor(P,fk)-fo) if _G else (lambda P:U(.05,ell(P,(0,0,1.30),(.205*kx,.152*ky,.19)),ell(P,(0,0,1.09),(.162*kx,.132*ky,.14))))
    ct=lambda P:np.maximum(np.maximum(bod(P),(P[...,2]-1.468+.55*np.exp(-(P[...,0]/.075)**2)*.09)),1.0-P[...,2]);lo,hi=(-.32,-.27,.95),(.32,.25,1.55)
    bnd=lambda f,m,g=.007,r=.005:sculpt(lambda P:np.maximum(ct(P)-g,f(P)),lo,hi,m,r)
    def pad(m,e,n,g=1):
        for s in S_:
            sh=V(s*sx,0,sz)
            for i in range(n):
                c=sh+V(s*(.012+.026*i),0,.035-.058*i);rr=V(.118-.010*i,.122-.008*i,.092-.006*i)*pr*g;R_=(0,s*24,0);sculpt(lambda P:np.maximum(np.abs(ell(loc(P,c,R_),(0,0,0),rr))-.007,-(loc(P,c,R_)[...,2]+.014)),c-.2,c+.2,m,.006);sculpt(lambda P:np.hypot(ell(loc(P,c,R_),(0,0,0),rr),loc(P,c,R_)[...,2]+.014)-.010,c-.2,c+.2,e,.005)
    def skirt(m,e,n,L):
        for i in range(n):
            a0=-78+i*156/n;robe([(1.03,.165*kx,.140*ky,0,0),(1.03-L,.215*kx,.190*ky,0,0)],m,3,.002,a0,a0+156/n-3,0,nv=8,nu=10,th=.012);robe([(1.045-L,.213*kx,.188*ky,0,0),(1.03-L,.217*kx,.192*ky,0,0)],e,3,.002,a0,a0+156/n-3,0,nv=3,nu=10,th=.016)
    if k==1:
        sculpt(ct,lo,hi,'leather',.006);bnd(lambda P:np.abs(P[...,2]-1.025)-.022,'leather2');bnd(lambda P:np.abs(np.abs(P[...,0])-.030)-.006,'leather2')
        for i in range(5):z=1.09+.065*i;y=-.152*ky*1.0-.004;[tube([(-s*.036,y+.012 if i in(0,4) else y,z),(s*.036,y+.012 if i in(0,4) else y,z+.045)],[.007,.007],'straw',8) for s in S_]
        pad('leather','leather2',1,.98);skirt('leather','leather2',6,.13)
    if k==2:
        sculpt(lambda P:U(.02,ct(P),seg(P,(0,-.150*ky,1.40),(0,-.135*ky,1.06),.012)),lo,hi,'steel',.006);bnd(lambda P:np.abs(P[...,2]-1.022)-.016,'gold',.009);bnd(lambda P:np.abs(P[...,2]-1.415+.7*P[...,0]**2-0)-.011,'gold',.008);bnd(lambda P:np.abs(P[...,2]-1.17-.5*np.abs(P[...,0]))-.008,'dsteel',.008)
        pad('steel','gold',3 if KD=='war' else 2,1.03);skirt('steel','gold',5,.16);sun((0,-.160*ky,1.315),.060,'gold',(-6,0,0))
    if k==3:
        def sc_(P):a=np.arctan2(P[...,0],-P[...,1])*7.5;r=P[...,2]*22;i=np.floor(r);f=r-i;u=np.abs(((a+.5*(i%2))%1)-.5)*2;return .016*np.clip((1-f)-(1-np.sqrt(np.clip(1-u*u,0,1)))*.8,0,1)
        sculpt(lambda P:ct(P)-sc_(P)*.95,lo,hi,'scale',.005);bnd(lambda P:np.abs(P[...,2]-1.022)-.016,'gold',.018);bnd(lambda P:np.abs(P[...,2]-1.43+.7*P[...,0]**2)-.011,'gold',.014)
        pad('scale','gold',2,1.10);skirt('scale','gold',5,.17);p=V(0,-.170*ky-.01,1.315);sculpt(lambda P:ell(P,p,(.036,.022,.046)),p-.07,p+.07,'flame',.004);sculpt(lambda P:tor(loc(P,p,(90,0,0)),.042,.010,(1,1.25,1)),p-.09,p+.09,'gold',.004)
        for s in S_:
            for i in range(3):o=V(s*(sx+.030+.050*i),-.02+.03*i,sz+.110-.040*i);horn([o,o+V(s*.028,0,.055),o+V(s*.070,.015,.115-.022*i)],[.026,.019,.002],'bone')
    tag('body')
# ---- ขา ----
def legv(k):
    F=dict(war=(((-.16,-.03,.09),(-.135,-.05,.5)),((.19,.05,.09),(.15,.0,.5))),thf=(((-.21,-.02,.09),(-.17,-.12,.50)),((.27,.15,.09),(.20,-.02,.49))),
      kni=(((-.18,-.01,.09),(-.155,-.04,.5)),((.18,-.01,.09),(.155,-.04,.5))),spe=(((-.19,-.05,.09),(-.145,-.07,.51)),((.20,.07,.09),(.135,.0,.5))),ass=(((-.27,-.05,.09),(-.23,-.17,.54)),((.41,.14,.09),(.25,-.03,.47))),
      tre=(((-.18,-.05,.09),(-.15,-.09,.5)),((.21,.08,.09),(.15,.0,.5))),alc=(((-.14,-.08,.09),(-.12,-.05,.5)),((.14,.02,.09),(.12,-.05,.5)))).get(W);yw=dict(war=16,thf=22,kni=18,spe=18,ass=26,tre=20,alc=16).get(W,10)
    for n_,s in enumerate(S_):
        a,kn=F[n_] if F else ((s*.135,-.335,.055),None);a_=V(*a);m=('cloth','steel','white')[k-1];tag('body');
        if F:boot(a,s*yw,m,.30,kn,g=.020 if KD=='war' else .014)
        else:sculpt(lambda P:(lambda q:np.maximum(U(.03,ell(q,(0,-.03,0),(.066,.135,.058)),ell(q,(0,.05,.03),(.060,.07,.062))),-q[...,2]-.045))(loc(P,a_,(0,0,s*yw))),a_-V(.16,.24,.06),a_+V(.16,.2,.14),m,.005)
        if F:
            k_=V(*kn);ax_=k_-a_;L=np.linalg.norm(ax_);ax_=ax_/L;ring=lambda t,r,w,mm:sculpt(lambda P:np.maximum(np.abs(seg(P,a_+ax_*L*(t-.08),a_+ax_*L*(t+.08),r))-.010,np.abs((P-a_-ax_*L*t)@ax_)-w),a_+ax_*L*t-.17,a_+ax_*L*t+.17,mm,.005)
            if k==1:[ring(t,.086 if KD=='war' else .082,.012,'straw') for t in(.28,.42,.56,.70)]
            if k==2:
                sculpt(lambda P:np.maximum(U(.02,seg(P,a_+ax_*L*.18,a_+ax_*L*.82,.086,.096),seg(P,a_+ax_*L*.2+V(0,-.082,0),a_+ax_*L*.85+V(0,-.092,0),.016)),0*P[...,0]-1),np.minimum(a_,k_)-.17,np.maximum(a_,k_)+.15,'steel',.006);[ring(t,.098,.010,'gold') for t in(.22,.80)];sculpt(lambda P:U(.02,ell(P,k_+V(0,-.03,.0),(.100,.092,.095)),seg(P,k_+V(0,-.09,.02),k_+V(0,-.125,.10),.030,.006)),k_-.2,k_+.2,'steel',.006)
            if k==3:ring(.72,.094,.026,'gold');ring(.20,.084,.012,'gold')
        else:
            if k==2:[sculpt(lambda P:np.maximum(np.abs(ell(loc(P,a_+V(0,-.03-.045*i,-.0),(0,0,s*yw)),(0,0,0),(.074-.006*i,.074,.074-.010*i)))-.006,-P[...,2]+.004),a_-V(.12,.28,.06),a_+V(.12,.12,.12),'gold' if i==0 else 'steel',.005) for i in range(3)]
            if k==3:sculpt(lambda P:tor(loc(P,a_+V(0,.02,.045),(12,0,0)),.060,.013),a_-.11,a_+.13,'gold',.005)
        if k==3:   # ปีกสองข้าง
            o=(a_+ax_*L*.52+V(s*.085,.01,0)) if F else V(s*.205,-.345,.095);tag('fix',tuple(o),1.0 if F else .72)
            for i in range(5):
                an=math.radians(8+19*i);l=(.17,.215,.235,.215,.165)[i];d=V(s*math.cos(an),.10,math.sin(an));w_=V(-s*math.sin(an),0,math.cos(an))
                sheet(lambda u,v:o+d*l*v+w_*(u-.5)*2*.029*math.sin(math.pi*min(.999,v*.88+.10))**.6+V(0,-.012+.004*i-.012*math.sin(math.pi*v),0),7,14,'feather',.007,False,1)
            sculpt(lambda P:ell(P,o+V(0,-.012,.01),(.030,.022,.034)),o-.06,o+.06,'gold',.004)
    tag('body')
exec(open(os.path.dirname(os.path.abspath(__file__))+'/local.py').read())
def gear(kind):   # เรียกท้ายแต่ละอาชีพ
    for i in(1,2,3):slot(f'hat{i}');hatv(i);slot(f'top{i}');topv(i);W in('war','thf','kni','spe','ass','tre','alc') and(slot(f'leg{i}'),legv(i))
    for n in LOCALS:slot('top'+n);localv(n)
    slot('b')
