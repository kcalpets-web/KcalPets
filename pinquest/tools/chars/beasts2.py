# สัตว์น้ำแข็งวาดู และสัตว์ทะเลทรายทาร์ (ผู้ออกแบบสั่ง) · W = mammoth walrus scorp sking cobra · exec จาก chars.py
rn=np.random.default_rng(7);tag('base');mat('ember',(1,.30,.03),em=3.4);mat('eyeb',(.08,.55,1),em=3.4);mat('tusk',(.66,.57,.42),.30,0,1.4,.5,.1,30);mat('claw',(.05,.045,.04),.3,0,2,.5,.1,30);mat('nose',(.012,.010,.011),.25,0,2,.6,.2,60);mat('gum',(.20,.025,.030),.35,0,1.2,.6,.1,60)
mat('icec',(.16,.52,.86),.08,.1,1.9,.55,.05,20);_n=mats['icec'].node_tree.nodes['Principled BSDF'];_n.inputs['Transmission Weight'].default_value=.35;_n.inputs['Emission Color'].default_value=(.05,.35,1,1);_n.inputs['Emission Strength'].default_value=.35
ax_=lambda P:np.stack([np.abs(P[...,0]),P[...,1],P[...,2]],-1)
def ic(p,d,L,r,m='icec'):
    p,d=V(*p),V(*d);d/=np.linalg.norm(d);x=np.cross(d,V(0,1,.1));x/=np.linalg.norm(x);T_=np.stack([x,np.cross(d,x),d],1)
    def f(P):q=(P-p)@T_;a=np.arctan2(q[...,1],q[...,0]);h=np.hypot(q[...,0],q[...,1])*np.cos(((a/(math.pi/3)+.5)%1-.5)*math.pi/3);z=q[...,2];return np.maximum((h-r*np.where(z<L*.62,.80+.2*z/(L*.62),np.maximum(1-(z-L*.62)/(L*.38),0)))*.8,-z-.04)
    sculpt(f,np.minimum(p,p+d*L)-r*1.3-.04,np.maximum(p,p+d*L)+r*1.3,m,.0055)
def coatfur(o,n,L,w=.008,flow=(0,.3,-1),lift=.28,ok=None,mix=(.5,.3,.2)):
    me=o.data;k=len(me.polygons);ce=np.empty(k*3);me.polygons.foreach_get('center',ce);no=np.empty(k*3);me.polygons.foreach_get('normal',no);ar=np.empty(k);me.polygons.foreach_get('area',ar);ce=ce.reshape(-1,3);no=no.reshape(-1,3);s=rn.choice(k,n,p=ar/ar.sum());P=ce[s];N=no[s]
    if ok is not None:m=ok(P);P,N=P[m],N[m]
    n=len(P);fl=np.tile(V(*flow),(n,1))-N*(N@V(*flow))[:,None]+rn.normal(size=(n,3))*.22;d=fl+N*lift;d/=np.linalg.norm(d,axis=1)[:,None];sd=np.cross(d,N);sd/=np.linalg.norm(sd,axis=1)[:,None]+1e-6;l=((L(P) if callable(L) else L)*rn.uniform(.6,1.25,n))[:,None];a=P-N*.004;b=a+d*l*.5;t=a+(d+V(0,0,-.25))*l;t[:,2]=np.maximum(t[:,2],.01);q=np.stack([a-sd*w,a+sd*w,b+sd*w*.75,b-sd*w*.75,t],1);c=rn.choice(3,n,p=mix)
    for i in range(3):g=q[c==i];f=[];[f.extend(((j,j+1,j+2,j+3),(j+3,j+2,j+4))) for j in range(0,len(g)*5,5)];me=bpy.data.meshes.new('fur');me.from_pydata(g.reshape(-1,3).tolist(),[],f);add(me,f'f{i}')
nz=lambda P,f:np.sin(P[...,0]*f)*np.sin(P[...,1]*f*1.1+2)*np.sin(P[...,2]*f*.9+1)
def ey(p,r,m,R=(0,0,0)):p=V(*p);sculpt(lambda P:ell(loc(P,p,R),(0,0,0),r),p-.07,p+.07,m,.0035)
TW=-26
if W=='mammoth':   # แมมมอธน้ำแข็ง (เสนอเป็นบอสวาดู)
    TW=-30
    for i,c in enumerate(((.085,.042,.022),(.17,.090,.048),(.035,.018,.012))):mat(f'f{i}',c,.75,0,1,1,0,sheen=.25)
    mat('skn',(.075,.045,.032),.85,0,1.5,.45,.9,40);H=V(0,-.34,1.02)
    B=sculpt(lambda P:U(.12,ell(P,(0,.18,.74),(.31,.36,.30)),ell(P,(0,-.10,.86),(.28,.26,.30)),ell(P,(0,-.05,1.08),(.17,.20,.14))),(-.45,-.5,.3),(.45,.65,1.35),'skn',.012)
    HD=sculpt(lambda P:U(.07,ell(P,H+V(0,.03,.04),(.205,.19,.21)),ell(P,H+V(0,.05,.22),(.135,.13,.12)),seg(P,H+V(0,-.10,-.02),H+V(0,-.20,-.16),.135,.105)),H-V(.35,.45,.4),H+V(.35,.35,.45),'skn',.009)
    tr_=[H+V(0,-.20,-.14),H+V(0,-.30,-.34),H+V(.02,-.31,-.56),H+V(.05,-.36,-.74),H+V(.08,-.47,-.78),H+V(.10,-.53,-.70)];_t=np.linspace(0,5,90);_q=np.stack([np.interp(_t,range(6),[p[j] for p in tr_]) for j in range(3)],-1)
    for _ in range(25):_q[1:-1]=(_q[:-2]+2*_q[1:-1]+_q[2:])/4
    tube(_q,np.interp(_t,range(6),[.112,.090,.072,.060,.050,.040])*(1+.055*np.sin(np.arange(90)*1.55)),'skn',22,sub=0)
    for s in S_:
        q=H+V(s*.125,-.17,-.16);tube([q,q+V(s*.07,-.10,-.20),q+V(s*.15,-.24,-.30),q+V(s*.17,-.38,-.20),q+V(s*.12,-.45,-.02),q+V(s*.03,-.46,.10)],[.050,.052,.047,.038,.024,.003],'tusk',18);ic(q+V(s*.17,-.38,-.20),(s*.6,-.6,.4),.10,.030)
        e=H+V(s*.19,.03,.06);sheet(lambda u,v:e+V(s*(.20*v*math.sin(.4+u*2.3)),.03+.05*v-.03*math.sin(u*3),.10-.30*u*(.25+.75*v)+.04*v),12,10,'f0',.018)
        ey(H+V(s*.150,-.115,.035),(.026,.014,.016),'eyeb',(0,s*-20,s*-40));tube([H+V(s*.08,-.175,.085),H+V(s*.15,-.135,.088),H+V(s*.20,-.06,.060)],[.016,.026,.010],'f2',10)
        for y,dy in((-.20,-.04*s),(.36,.05*s)):
            F=V(s*.195,y+dy,0);L_=sculpt(lambda P:np.maximum(U(.05,seg(P,V(s*.18,y,.62),F+V(0,0,.12),.140,.110),ell(P,F+V(0,-.02,.05),(.130,.140,.085))),.004-P[...,2]),F-V(.25,.25,.02),F+V(.25,.25,.85),'skn',.010);coatfur(L_,3200,.10,ok=lambda P:P[:,2]>.15)
            for x in(-.06,0,.06):ball_=F+V(x,-.135+abs(x)*.35,.032);sculpt(lambda P:ell(P,ball_,(.030,.022,.034)),ball_-.05,ball_+.05,'tusk',.005)
    coatfur(B,26000,lambda P:np.where(P[:,2]<.72,.26,.15),.010,lift=.22);coatfur(HD,9000,lambda P:np.where(P[:,2]>1.18,.14,.075),.007,(0,.5,-1),.25,lambda P:P[:,1]>-.52)
    for p,d,L,r in(((0,-.10,1.20),(0,.15,1),.34,.062),((.10,-.03,1.16),(.5,.3,1),.27,.050),((-.10,-.03,1.16),(-.5,.3,1),.29,.050),((0,.10,1.10),(0,.5,1),.26,.050),((.09,.20,1.02),(.4,.6,1),.20,.040),((-.09,.22,1.02),(-.4,.6,1),.21,.040),((0,.36,1.0),(0,.8,1),.18,.036)):ic(p,d,L,r)
    for s in S_:ic(H+V(s*.06,-.10,.27),(s*.35,-.2,1),.13,.028)
if W=='walrus':   # วอลรัสงาน้ำแข็ง
    TW=-24;mat('hd',(.20,.155,.15),.55,0,1.7,.45,.8,34);mat('hl',(.34,.26,.235),.6,0,1.5,.5,.5,50);mat('f0',(.55,.50,.42),.5,0,1,1,0);H=V(0,-.30,.90)
    wr=lambda P:.008*np.sin(P[...,2]*46+np.sin(P[...,0]*9)*1.5)+.005*nz(P,40)
    sculpt(lambda P:np.maximum(U(.13,ell(P,(0,-.10,.42),(.32,.28,.36)),ell(P,(0,.22,.25),(.30,.36,.24)),ell(P,(0,-.20,.72),(.235,.20,.24)),ell(P,(0,.56,.13),(.16,.22,.12)),ell(P,H,(.185,.185,.175)))+wr(P),.003-P[...,2]),(-.48,-.6,0),(.48,.9,1.2),'hd',.011)
    for s in S_:
        ell_=H+V(s*.070,-.170,-.060);sculpt(lambda P:ell(P,ell_,(.090,.075,.075)),ell_-.13,ell_+.13,'hl',.006)
        for i in range(16):q=ell_+V(s*(-.04+.10*(i%4)/3),-.065,-.03+.06*(i//4)/3);tube([q,q+V(s*.030,-.035,-.030),q+V(s*.045,-.040,-.085)],[.0035,.003,.001],'f0',6,sub=0)
        q=H+V(s*.062,-.190,-.110);tube([q,q+V(s*.012,-.035,-.17),q+V(s*.006,-.030,-.34),q+V(-s*.010,.010,-.47)],[.036,.034,.025,.002],'tusk',16);ic(q+V(s*.012,-.035,-.12),(s*.4,-.7,-.5),.10,.026)
        ey(H+V(s*.108,-.145,.055),(.022,.014,.017),'eyeb',(0,0,s*-30));tube([H+V(s*.050,-.175,.088),H+V(s*.105,-.150,.100),H+V(s*.155,-.095,.080)],[.012,.021,.008],'hd',10)
        F=V(s*.37,-.30,.03);sh=V(s*.25,-.10,.22);sculpt(lambda P:np.maximum(U(.05,seg(P,sh,F+V(-s*.05,.06,.04),.125,.070),*[seg(P,F+V(-s*.04,.03,.02),F+V(s*(.0+.045*j),-.09+.045*j,.0),.050,.030) for j in range(4)]),.002-P[...,2]),F-V(.38,.25,.03),F+V(.30,.35,.48),'hl',.008)
        for j in range(4):q=F+V(s*(.0+.045*j),-.115+.045*j,.016);horn([q,q+V(s*(.008+.010*j),-.032+.008*j,0)],[.012,.002],'claw')
        t=V(s*.05,.74,.07);sculpt(lambda P:ell(loc(P,t+V(s*.08,.08,0),(0,0,s*-40)),(0,0,0),(.07,.14,.030)),t-V(.25,.2,.06),t+V(.25,.35,.08),'hl',.008)
    ey(H+V(0,-.215,-.005),(.034,.018,.022),'nose');sculpt(lambda P:ell(P,H+V(0,-.16,-.135),(.055,.06,.030)),H+V(-.1,-.27,-.2),H+V(.1,-.05,-.05),'gum',.006)
    for p,d,L,r in(((0,.02,.80),(0,.5,1),.30,.056),((.11,.06,.72),(.55,.5,1),.24,.046),((-.11,.06,.72),(-.55,.5,1),.25,.046),((0,.20,.52),(0,.6,1),.24,.048),((.12,.30,.44),(.5,.5,1),.17,.036),((-.12,.30,.44),(-.5,.5,1),.18,.036)):ic(p,d,L,r)
if W in('scorp','sking'):   # แมงป่องทะเลทราย / ราชาแมงป่อง
    KG=W=='sking';TW=-20;k_=1.0
    mat('sh',(.030,.016,.045) if KG else (.30,.135,.040),.30,.15,2.4 if KG else 1.8,.4,.35,30);mat('sh2',(.095,.030,.11) if KG else (.50,.27,.085),.36,.1,1.9,.45,.3,36);mat('bel',(.35,.16,.20) if KG else (.66,.46,.22),.55,0,1.2,.5,.2,40);mat('ven',(.55,.06,1) if KG else (.35,.9,.08),em=2.6);mat('tk',(.72,.44,.13),.3,1,1.8,.3,.12,40);ED='tk' if KG else 'bel'
    C_=V(0,-.02,.25)
    sculpt(lambda P:U(.03,ell(P,C_,(.25,.24,.120)),ell(P,C_+V(0,-.16,.01),(.21,.14,.095)))+.005*nz(P,38),C_-V(.32,.36,.2),C_+V(.32,.3,.2),'sh',.007)
    for i in range(6):   # ปล้องหลัง
        y=.02+.085*i;r=.255-.022*i;z=.265+.016*i;sculpt(lambda P:np.maximum(ell(P,(0,y,z),(r,.085,.125-.008*i)),z-.08-P[...,2]),(-.3,y-.12,z-.16),(.3,y+.12,z+.17),'sh' if i%2 else 'sh2',.007);tube([V(r*.98*math.sin(a),y+.052,z+(.122-.008*i)*math.cos(a)) for a in np.linspace(-1.35,1.35,15)],.0085,ED,8)
        if KG:[horn([V(x*r,y,z+.10-abs(x)*.03),V(x*r*1.12,y+.03,z+.17-abs(x)*.03),V(x*r*1.2,y+.07,z+.215-abs(x)*.04)],[.026,.016,.001],'tk') for x in(-.5,0,.5)]
    # หาง
    n=7;pts=[V(0,.50,.33),V(.0,.66,.43),V(.0,.74,.62),V(0,.73,.84),V(0,.63,1.04),V(0,.46,1.18),V(0,.27,1.23)]
    if KG:pts=[p*V(1,1,1)+V(0,0,.02*i) for i,p in enumerate(pts)]
    for i in range(n-1):
        a,b=pts[i],pts[i+1];r=.108-.005*i;sculpt(lambda P:U(.02,seg(P,a,b,r*.72,r*.72),ell(P,(a+b)/2,(r,r*1.02,r*1.02)))+.004*nz(P,44),np.minimum(a,b)-.13,np.maximum(a,b)+.13,'sh' if i%2 else 'sh2',.007);d=(b-a)/np.linalg.norm(b-a);sculpt(lambda P:np.maximum(np.abs(np.linalg.norm(P-b-((P-b)@d)[...,None]*d,axis=-1)-r*.80)-.010,np.abs((P-b)@d)-.012),b-.12,b+.12,ED,.005)
        if KG:o=(a+b)/2+V(0,.07,.03) if i<4 else (a+b)/2+V(0,.02,.085);q=np.cross(d,V(1,0,0));q=q if q[1]>-.2 and i<4 or q[2]>0 else -q;horn([o,o+q*.06,o+q*.10+d*.02],[.022,.013,.001],'tk')
    e=pts[-1];sculpt(lambda P:U(.03,ell(P,e+V(0,-.08,-.01),(.095,.115,.090)),ell(P,e+V(0,.02,0),(.06,.07,.06))),e-V(.15,.25,.15),e+V(.15,.12,.13),'sh2',.006);tube([e+V(0,-.16,-.01),e+V(0,-.25,-.035),e+V(0,-.305,-.120),e+V(0,-.295,-.215)],[.055,.040,.024,.002],'tk' if KG else 'sh',14);sculpt(lambda P:ell(P,e+V(0,-.08,.040),(.055,.070,.060)),e-.2,e+.15,'ven',.005);ey(e+V(0,-.292,-.262),(.012,.012,.022),'ven')
    # หน้า ตา เขี้ยว
    h=C_+V(0,-.28,.02)
    for s in S_:
        ey(h+V(s*.060,-.005,.065),(.030,.020,.022),'ember' if not KG else 'ven',(0,0,s*-20));[ey(h+V(s*(.115+.035*j),.03+.03*j,.045-.008*j),(.013,.010,.011),'ember' if not KG else 'ven') for j in(0,1)];tube([h+V(s*.018,-.015,.100),h+V(s*.070,-.020,.104),h+V(s*.130,.015,.085)],[.010,.018,.007],'sh',10)
        tube([h+V(s*.045,.0,-.02),h+V(s*.060,-.080,-.025),h+V(s*.025,-.130,-.045)],[.038,.032,.003],'sh2',12)
        for i in range(4):   # ขาเดิน
            y=-.14+.125*i;yo=-.10+.11*i;p0=C_+V(s*.20,y,-.03);p1=C_+V(s*(.36+.012*i),y+yo*.45,.13+.01*i);p2=C_+V(s*(.47+.01*i),y+yo*.85,-.06);p3=V(s*(.50+.01*i),y+yo*1.05,.0);tube([p0,(p0+p1)/2+V(0,0,.03),p1],[.050,.052,.042],'sh',12);tube([p1,p2],[.044,.032],'sh2',12);horn([p2,(p2+p3)/2+V(s*.02,0,0),p3],[.032,.022,.004],'sh')
        # ก้าม
        g=1.42 if KG else 1.22;p0=C_+V(s*.19,-.17,.0);p1=C_+V(s*.40,-.22,.04);p2=C_+V(s*.42,-.35,.17);tube([p0,(p0+p1)/2+V(0,0,.03),p1],[.060,.066,.060],'sh',14);tube([p1,p2],[.062,.074],'sh2',14);ey(p1,(.068,.068,.068),'sh')
        D=rot(24,s*-16,0);o=p2;lk=lambda P:((P-o)@D)/g
        sculpt(lambda P:(lambda q:g*U(.03,ell(q,(0,0,.10),(.100,.075,.130)),seg(q,(s*.045,0,.18),(s*.085,-.005,.30),.052,.030),seg(q,(s*.085,-.005,.30),(s*.030,-.01,.42),.030,.003)))(lk(P))+.004*nz(P,42),o-.62*g,o+.62*g,'sh',.008);sculpt(lambda P:(lambda q:g*U(.02,seg(q,(-s*.055,0,.17),(-s*.085,-.008,.28),.040,.027),seg(q,(-s*.085,-.008,.28),(-s*.020,-.015,.385),.027,.003)))(lk(P)),o-.62*g,o+.62*g,'sh2',.007)
        for j in range(4):q=o+D@(V(s*(.052-.006*j),-.006,.215+.045*j)*g);ey(q,(.013*g,)*3,'tk' if KG else 'bel')
        if KG:
            for j in range(3):q=o+D@(V(s*.095,-.01,.03+.075*j)*g);d=D@V(s*1,-.2,.25);horn([q-d*.02,q+d*.05,q+d*.095],[.026,.016,.001],'tk')
    if KG:   # มงกุฎทองฝังพลอย
        c=C_+V(0,-.145,.115);sculpt(lambda P:np.maximum(np.abs(np.hypot(P[...,0]-c[0],P[...,1]-c[1])-.115)-.013,np.abs(P[...,2]-c[2])-.028),c-.2,c+.2,'tk',.005)
        for i in range(8):a=i*math.pi/4;p=c+V(.115*math.sin(a),-.115*math.cos(a),.02);t_=V(math.sin(a),-math.cos(a),0);L=.135 if i%2==0 else .085;tube([p,p+V(0,0,L*.5)+t_*.012,p+V(0,0,L)+t_*.030],[.030,.020,.003],'tk',10,.5);ey(p+V(0,0,L)+t_*.030,(.012,)*3,'ven');ey(p+t_*.012,(.014,.014,.017),'ven' if i%2==0 else 'ember')
if W=='cobra':   # งูเห่าทะเลทราย
    TW=-14;mat('sc',(.34,.19,.060),.42,0,1.9,.4,.6,70);mat('sc2',(.075,.035,.018),.45,0,2,.4,.5,70);mat('bl',(.66,.52,.30),.5,0,1.3,.5,.3,60)
    pa=[]
    for t in np.linspace(0,1,86):a=t*2*math.pi*2.15+1.1;r=.40-.17*t;pa.append(V(r*math.sin(a),.10+r*.86*math.cos(a),.085+.235*t**1.15))
    l=pa[-1];pa+=[l+V(-.05,-.06,.07),V(.0,.05,.50),V(.0,.05,.72),V(0,-.01,.95),V(0,-.07,1.12),V(0,-.14,1.24)];pa=np.array(pa)
    u=np.linspace(0,1,len(pa));U_=np.linspace(0,1,260);Q_=np.stack([np.interp(U_,u,pa[:,j]) for j in range(3)],-1)
    for _ in range(60):Q_[1:-1]=(Q_[:-2]+2*Q_[1:-1]+Q_[2:])/4
    R_=np.interp(U_,[0,.10,.35,.80,.93,1],[.006,.045,.088,.098,.078,.072]);R_=R_*(1+.018*np.sin(np.arange(260)*1.25));tube(Q_,R_,'sc',26,sub=0)
    for i in range(14,222,13):q=Q_[i];d=Q_[i+2]-Q_[i-2];d/=np.linalg.norm(d);r=R_[i];sculpt(lambda P:np.maximum(np.maximum(np.abs(np.linalg.norm(P-q-((P-q)@d)[...,None]*d,axis=-1)-r)-.007,np.abs((P-q)@d)-.020),q[2]-.02-P[...,2]),q-r-.05,q+r+.05,'sc2',.006)
    # แม่เบี้ย
    hw=lambda z:.235*np.sin(np.pi*np.clip((z-.66)/.60,0,1)**.80)**.75;yc=lambda z:np.interp(z,[.60,.80,.95,1.12,1.28],[.03,.01,-.01,-.07,-.13])
    sculpt(lambda P:np.maximum((np.abs(P[...,0])-hw(P[...,2])-.02)*.6,np.abs(P[...,1]-yc(P[...,2])+.9*P[...,0]**2-.0)-.026*np.clip(1-(P[...,0]/.30)**2,.2,1)),(-.34,-.32,.62),(.34,.18,1.30),'sc',.0065)
    _k=[q for q in Q_ if q[2]>.46 and abs(q[0])<.06];_k=np.array(_k);tube(_k+V(0,-.036,0),[.072*(1+.035*math.sin(i*1.9)) for i in range(len(_k))],'bl',22,sub=0)
    for s in S_:c=V(s*.140,yc(.99)-.045,.99);sculpt(lambda P:np.maximum(np.abs(np.hypot((P[...,0]-c[0])/.75,P[...,2]-c[2])-.062)-.014,np.abs(P[...,1]-yc(P[...,2])+.9*P[...,0]**2+.024)-.014),c-V(.1,.14,.11),c+V(.1,.12,.11),'sc2',.0045);ey(c+V(0,-.012,0),(.020,.012,.026),'tk' if 'tk' in mats else 'ember')
    H=V(0,-.20,1.27)
    sculpt(lambda P:U(.035,ell(P,H+V(0,.03,.01),(.115,.135,.080)),ell(P,H+V(0,-.11,-.002),(.085,.095,.050)),ell(ax_(P),H+V(.070,-.01,.045),(.045,.085,.032)))+.0022*nz(P,110),H-V(.18,.26,.12),H+V(.18,.22,.14),'sc',.0055)
    sculpt(lambda P:U(.02,ell(loc(P,H+V(0,-.07,-.120),(28,0,0)),(0,0,0),(.072,.125,.026))),H-V(.13,.28,.26),H+V(.13,.14,.0),'bl',.0055);sculpt(lambda P:ell(P,H+V(0,-.04,-.070),(.062,.105,.055)),H-V(.1,.2,.16),H+V(.1,.1,.02),'gum',.0055)
    for s in S_:
        ey(H+V(s*.088,-.085,.030),(.016,.026,.019),'ember',(0,0,s*18));q=H+V(s*.042,-.165,-.030);horn([q,q+V(0,-.012,-.050),q+V(0,.012,-.098)],[.015,.011,.001],'tusk');ey(H+V(s*.028,-.198,.010),(.008,.006,.007),'nose')
    tube([H+V(0,-.10,-.085),H+V(0,-.22,-.085),H+V(0,-.27,-.10)],[.012,.010,.009],'gum',8);[tube([H+V(0,-.265,-.099),H+V(s*.020,-.30,-.108),H+V(s*.035,-.325,-.095)],[.008,.006,.001],'gum',8) for s in S_]
K_=dict(mammoth=.93,walrus=.92,scorp=.84,sking=1.04,cobra=1.0)[W]
for o in GRP:o.rotation_euler=(0,0,math.radians(TW));o.scale=(K_,)*3
