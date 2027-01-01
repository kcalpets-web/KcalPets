# สัตว์ป่าลูโทเนีย: หมาป่า หมูป่า หมี · เรียกจาก chars.py (wolf|boar|bear) · ตัวหันไป -Y แล้วบิดเข้าหากล้อง
rn=np.random.default_rng(11);tag('base')
PALS=dict(wolf=((.075,.080,.095),(.21,.215,.235),(.030,.031,.038)),boar=((.085,.050,.030),(.17,.105,.058),(.028,.018,.013)),bear=((.070,.036,.018),(.145,.078,.036),(.026,.014,.009)),
  iwolf=((.42,.55,.68),(.78,.85,.90),(.16,.27,.42)),pbear=((.60,.58,.52),(.86,.85,.80),(.36,.36,.36)),jackal=((.34,.20,.085),(.56,.38,.19),(.035,.022,.016)))[W]
B0=W;W=dict(iwolf='wolf',pbear='bear',jackal='wolf').get(W,W)   # สัตว์วาดู ทาร์ ใช้โครงเดิม เปลี่ยนสีและเติมของ (ท้ายไฟล์)
mat('skn',PALS[0],.9,0,1.4,.45,.8,50);mat('nose',(.012,.010,.011),.25,0,2,.6,.2,60);mat('claw',(.055,.045,.038),.3,0,2,.5,.1,30);mat('tusk',(.62,.52,.36),.35,0,1.4,.5,.1,30);mat('gum',(.16,.022,.024),.4,0,1.2,.6,.1,60);mat('ear',(.085,.040,.034),.8,0,1.2,.6,.3,60);mat('eyeg',(1,.42,.05) if W!='boar' else (1,.16,.03),em=2.6)
if B0 in('iwolf','pbear'):mat('eyeg',(.08,.55,1),em=3.2)
for i,c in enumerate(PALS):mat(f'f{i}',c,.72,0,1,1,0,sheen=.25)
def horn(p,r,m):tube(p,r,m,12)
def fur(o,n,L,flow,w=.007,lift=.35,ok=None,mix=(.5,.3,.2),dark=None):
    me=o.data;k=len(me.polygons);ce=np.empty(k*3);me.polygons.foreach_get('center',ce);no=np.empty(k*3);me.polygons.foreach_get('normal',no);ar=np.empty(k);me.polygons.foreach_get('area',ar);ce=ce.reshape(-1,3);no=no.reshape(-1,3)
    s=rn.choice(k,n,p=ar/ar.sum());P=ce[s]+rn.normal(size=(n,3))*.003;N=no[s];fl=np.array([flow(p) for p in P]) if callable(flow) else np.tile(V(*flow),(n,1));m=np.ones(n,bool) if ok is None else np.array([ok(p) for p in P]);P,N,fl=P[m],N[m],fl[m];n=len(P)
    fl=fl-N*(fl*N).sum(1)[:,None];fl/=np.linalg.norm(fl,axis=1)[:,None]+1e-6;fl+=rn.normal(size=(n,3))*.22;d=fl+N*lift;d/=np.linalg.norm(d,axis=1)[:,None];sd=np.cross(d,N);sd/=np.linalg.norm(sd,axis=1)[:,None]+1e-6;l=(L if not callable(L) else np.array([L(p) for p in P]))*rn.uniform(.6,1.25,n);l=np.broadcast_to(l,(n,))[:,None]
    a=P-N*.004;b=a+d*l*.5+N*l*.03;t=a+(d+V(0,0,-.18)-N*.12)*l;q=np.stack([a-sd*w,a+sd*w,b+sd*w*.75,b-sd*w*.75,t],1);c=rn.choice(3,n,p=mix)
    if dark is not None:z=np.array([dark(p) for p in P]);u=rn.random(n);c=np.where(u<z,2,np.where(u<-z,1,c))
    for i in range(3):
        g=q[c==i];h=len(g)
        if h:
            f=[];[f.extend(((j,j+1,j+2,j+3),(j+3,j+2,j+4))) for j in range(0,h*5,5)];me=bpy.data.meshes.new('fur');me.from_pydata(g.reshape(-1,3).tolist(),[],f);add(me,f'f{i}')
def eyes(c,s_,r,tilt):
    for s in S_:q=V(s*c[0],c[1],c[2]);sculpt(lambda P:ell(loc(P,q,(0,s*tilt,s*-24)),(0,0,0),r),q-.06,q+.06,'eyeg',.0035)
def paw(p,r,yaw=0,cl=.05,m='skn',z0=0):
    p=V(*p);o=sculpt(lambda P:np.maximum(U(.02,*[ell(loc(P,p,(0,0,yaw)),(x*r,-r*.55,-r*.12),(r*.33,r*.6,r*.42)) for x in(-.55,0,.55)],ell(P,p+V(0,.1*r,0),(r*.85,r*.8,r*.6))),z0-P[...,2]),p-r*1.8,p+r*1.8,m,.006)
    for x in(-.55,0,.55):q=p+V(*(rot(0,0,yaw)@V(x*r,-r*1.05,-r*.1)));e=V(*(rot(0,0,yaw)@V(0,-1,0)));horn([q,q+e*cl*.6+V(0,0,.008),q+e*cl+V(0,0,-.03)],[.014,.010,.002],'claw')
    return o
def mouth(H,L,w,z,n=4):   # ปากอ้าเห็นเขี้ยว
    for s in S_:
        for i in range(n):q=H+V(s*w*(.55+.45*i/n),-L+.035*i,z);k=.050 if i==0 else .022;horn([q,q+V(0,-.004,-k*.6),q+V(0,.004,-k)],[.0105 if i==0 else .008,.007,.001],'tusk')
if W=='wolf':
    H=V(0,-.40,1.00)
    bd=lambda P:U(.10,ell(P,(0,-.13,.67),(.185,.22,.225)),ell(P,(0,.12,.68),(.145,.24,.165)),ell(P,(0,.30,.67),(.155,.15,.175)),seg(P,(0,-.16,.78),(0,-.33,.97),.17,.13))
    B=sculpt(bd,(-.35,-.65,.35),(.35,.6,1.25),'skn',.011)
    hd=lambda P:U(.045,ell(P,H+V(0,.02,.03),(.165,.165,.135)),seg(P,H+V(0,-.10,-.01),H+V(0,-.30,-.035),.085,.052),ell(np.stack([np.abs(P[...,0]),P[...,1],P[...,2]],-1),H+V(.085,-.03,-.03),(.085,.10,.085)))
    HD=sculpt(hd,H-V(.3,.45,.25),H+V(.3,.3,.3),'skn',.007);J=sculpt(lambda P:seg(P,H+V(0,-.05,-.085),H+V(0,-.245,-.125),.062,.034),H-V(.15,.35,.25),H+V(.15,.1,.05),'skn',.007);sculpt(lambda P:seg(P,H+V(0,-.08,-.070),H+V(0,-.25,-.090),.050,.030),H-V(.15,.35,.2),H+V(.15,.1,.05),'gum',.006)
    sculpt(lambda P:ell(P,H+V(0,-.345,-.012),(.036,.026,.026)),H+V(-.06,-.4,-.06),H+V(.06,-.3,.05),'nose',.004);eyes(H+V(.075,-.125,.045),1,(.030,.015,.011),-24);mouth(H,.315,.045,-.065)
    for s in S_:
        e=H+V(s*.105,.03,.12);sheet(lambda u,v:e+V(s*.02*v+(u-.5)*.13*(1-v)**.8,.02*v-.045*math.sin(u*math.pi)*(1-v)*-1,.215*v),9,9,'f2',.012);sheet(lambda u,v:e+V(s*.02*v+(u-.5)*.085*(1-v)**.8,-.012+.02*v+.03*math.sin(u*math.pi)*(1-v),.02+.165*v),7,7,'ear',.004)
        tube([H+V(s*.028,-.175,.055),H+V(s*.075,-.140,.076),H+V(s*.13,-.075,.095)],[.012,.020,.010],'f2',10)
    Ls=[]
    for s in S_:
        dy=-.05*s;F=V(s*.135,-.24+dy,.045);sh=V(s*.12,-.14,.60);kn=V(s*.140,-.17+dy*.6,.32);Ls.append(sculpt(lambda P:U(.03,seg(P,sh,kn,.090,.052),seg(P,kn,F+V(0,.03,.03),.050,.040)),(s*.135-.2,-.5,0),(s*.135+.2,.15,.75),'skn',.008));Ls.append(paw(F,.068))
        dy=.06*s;F=V(s*.145,.34+dy,.045);hp=V(s*.11,.27,.62);kn=V(s*.155,.20+dy*.4,.38);hk=V(s*.145,.41+dy,.24);Ls.append(sculpt(lambda P:U(.03,seg(P,hp,kn,.125,.070),seg(P,kn,hk,.062,.038),seg(P,hk,F+V(0,.02,.02),.038,.038)),(s*.14-.22,-.05,0),(s*.14+.22,.65,.85),'skn',.008));Ls.append(paw(F,.064))
    tp=[V(0,.40,.74),V(.04,.55,.78),V(.10,.68,.72),V(.14,.76,.60)];T=sculpt(lambda P:U(.03,*[seg(P,tp[i],tp[i+1],r,r2) for i,(r,r2) in enumerate(((.045,.085),(.085,.080),(.080,.025)))]),(-.15,.3,.45),(.32,.9,.95),'skn',.009)
    bk=lambda p:.75 if p[2]>.80+.12*(p[1]<-.1) else -.75 if p[2]<.60 else .12
    fur(B,15000,lambda p:.10 if p[1]<-.12 else .062,lambda p:V(0,1,-.55-.9*(p[1]<-.2)),.0075,.40,dark=bk);fur(B,2600,.15,(0,1,-.6),.009,.75,lambda p:p[1]<-.12 and p[2]>.72,dark=lambda p:.5)
    fur(HD,7500,lambda p:.030 if p[1]<-.55 else .060,lambda p:V(p[0]*2.2,1,.10),.0052,.24,lambda p:p[1]>-.70 and not(abs(abs(p[0])-.075)<.034 and abs(p[2]-1.045)<.022 and p[1]<-.48),dark=lambda p:.65 if p[2]>1.06 else -.8 if p[2]<.97 else .1);fur(HD,1500,.12,lambda p:V(p[0]*5,.8,-.7),.008,.5,lambda p:abs(p[0])>.11 and p[2]<1.05,dark=lambda p:-.6);fur(J,900,.035,(0,1,-.4),.005,.2,dark=lambda p:-.8)
    for o in Ls:fur(o,2300,.042,(0,.4,-1),.0055,.22,dark=lambda p:-.45)
    fur(T,4200,.13,(.35,1,-.45),.008,.55,dark=lambda p:.7 if p[1]>.66 else .1);TW=-38
if W=='boar':
    H=V(0,-.38,.66)
    bd=lambda P:U(.10,ell(P,(0,-.10,.66),(.255,.27,.285)),ell(P,(0,.20,.60),(.225,.25,.235)),ell(P,(0,-.06,.86),(.13,.20,.10)),ell(P,(0,-.28,.66),(.20,.16,.21)))
    B=sculpt(bd,(-.4,-.6,.25),(.4,.6,1.1),'skn',.011)
    hd=lambda P:U(.05,ell(P,H+V(0,.0,.02),(.185,.17,.175)),seg(P,H+V(0,-.10,-.03),H+V(0,-.32,-.085),.125,.080),ell(np.stack([np.abs(P[...,0]),P[...,1],P[...,2]],-1),H+V(.10,-.08,-.06),(.085,.11,.095)))
    HD=sculpt(hd,H-V(.32,.5,.32),H+V(.32,.3,.32),'skn',.007);mat('sn',(.20,.075,.060),.45,0,1.5,.5,.3,60)
    sculpt(lambda P:cut(cut(ell(P,H+V(0,-.405,-.088),(.090,.030,.070)),ell(np.stack([np.abs(P[...,0]),P[...,1],P[...,2]],-1),H+V(.034,-.435,-.085),(.016,.03,.022)),.008),ell(P,H+V(0,-.47,-.088),(.06,.037,.042)),.012),H+V(-.12,-.46,-.19),H+V(.12,-.35,.02),'sn',.004);eyes(H+V(.108,-.165,.062),1,(.024,.014,.0125),-28)
    for s in S_:
        q=H+V(s*.090,-.27,-.135);horn([q,q+V(s*.070,-.045,-.010),q+V(s*.115,-.075,.060),q+V(s*.105,-.080,.150),q+V(s*.070,-.060,.205)],[.030,.032,.026,.016,.002],'tusk');q=H+V(s*.080,-.33,-.115);horn([q,q+V(s*.045,-.030,.015),q+V(s*.055,-.045,.070)],[.018,.015,.002],'tusk')
        e=H+V(s*.135,.02,.135);sheet(lambda u,v:e+V(s*(.085*v+(u-.5)*.12*(1-v)**.7),-.03*v+.03*math.sin(u*math.pi)*(1-v),.165*v),9,9,'f0',.014);sheet(lambda u,v:e+V(s*(.080*v+(u-.5)*.08*(1-v)**.7),-.018-.03*v+.02*math.sin(u*math.pi)*(1-v),.02+.12*v),7,7,'ear',.004)
        tube([H+V(s*.045,-.205,.075),H+V(s*.105,-.170,.100),H+V(s*.165,-.10,.115)],[.014,.024,.010],'f2',10)
    Ls=[]
    for s in S_:
        for y,d,z in((-.17,-.045*s,.46),(.27,.045*s,.46)):
            F=V(s*.160,y+d,.03);sh=V(s*.145,y,z);kn=V(s*.165,y+d*.6-(.02 if y<0 else -.04),.24);Ls.append(sculpt(lambda P:U(.03,seg(P,sh,kn,.120,.058),seg(P,kn,F+V(0,.01,.05),.054,.042)),(s*.16-.22,y-.25,.05),(s*.16+.22,y+.25,.65),'skn',.008))
            for q in(-1,1):sculpt(lambda P:np.maximum(ell(loc(P,F+V(q*.024,-.018,.018),(0,0,q*6)),(0,0,0),(.027,.052,.052)),.002-P[...,2]),F+V(-.09,-.1,-.06),F+V(.09,.08,.1),'claw',.004)
    tube([V(0,.43,.68),V(.02,.50,.70),V(.06,.53,.64),V(.05,.54,.56)],[.018,.013,.010,.008],'skn',10)
    fur(B,15000,.060,(0,1,-.5),.0062,.26,dark=lambda p:.65 if p[2]>.86 else -.35 if p[2]<.52 else .15);fur(B,42000,lambda p:.21-.22*max(0,p[1]),(0,1,.3),.0085,1.5,lambda p:abs(p[0])<.045 and p[2]>.8,dark=lambda p:.8);fur(HD,7500,lambda p:.028 if p[1]<-.55 else .05,lambda p:V(p[0]*2,1,.1),.005,.22,lambda p:p[1]>-.72 and not(abs(abs(p[0])-.108)<.030 and abs(p[2]-.722)<.022 and p[1]<-.48),dark=lambda p:.5 if p[2]>.74 else -.3);fur(HD,1100,.10,lambda p:V(p[0]*4,.8,-.8),.007,.5,lambda p:abs(p[0])>.12 and p[2]<.66 and p[1]>-.5,dark=lambda p:-.6)
    for o in Ls:fur(o,1900,.040,(0,.3,-1),.0055,.2,dark=lambda p:.5 if p[2]<.22 else 0)
    TW=-36
if W=='bear':   # ยืนสองขา กางกรงเล็บ
    H=V(0,-.20,1.29)
    bd=lambda P:U(.12,ell(P,(0,.03,.50),(.275,.245,.27)),ell(P,(0,.0,.82),(.255,.215,.25)),ell(P,(0,-.02,1.04),(.225,.18,.14)),seg(P,(0,-.02,1.05),(0,-.11,1.22),.17,.13))
    B=sculpt(bd,(-.45,-.4,.15),(.45,.45,1.45),'skn',.012)
    hd=lambda P:U(.045,ell(P,H+V(0,.02,.03),(.190,.175,.160)),ell(P,H+V(0,-.15,-.035),(.095,.12,.080)),ell(np.stack([np.abs(P[...,0]),P[...,1],P[...,2]],-1),H+V(.10,-.03,-.05),(.085,.10,.085)))
    HD=sculpt(hd,H-V(.32,.4,.28),H+V(.32,.3,.32),'skn',.007);J=sculpt(lambda P:ell(P,H+V(0,-.120,-.172),(.074,.105,.040)),H-V(.15,.3,.25),H+V(.15,.1,.0),'skn',.007);sculpt(lambda P:ell(P,H+V(0,-.12,-.125),(.066,.115,.050)),H-V(.15,.3,.2),H+V(.15,.1,0),'gum',.006)
    sculpt(lambda P:ell(P,H+V(0,-.272,.005),(.042,.028,.030)),H+V(-.08,-.33,-.05),H+V(.08,-.22,.06),'nose',.004);eyes(H+V(.080,-.140,.060),1,(.023,.013,.0125),-22);mouth(H,.250,.058,-.088,3)
    for s in S_:q=H+V(s*.040,-.195,-.155);horn([q,q+V(0,-.004,.025),q+V(0,.002,.042)],[.010,.007,.001],'tusk')
    Ls=[]
    for s in S_:
        e=H+V(s*.145,.04,.145);Ls.append(sculpt(lambda P:cut(ell(loc(P,e,(0,s*28,0)),(0,0,0),(.068,.034,.066)),ell(loc(P,e+V(0,-.04,0),(0,s*28,0)),(0,0,0),(.040,.026,.040)),.01),e-.1,e+.1,'skn',.006))
        tube([H+V(s*.035,-.165,.080),H+V(s*.080,-.150,.096),H+V(s*.135,-.095,.105)],[.013,.022,.010],'f2',10)
        up=s<0;sh=V(s*.215,-.02,1.02);el=V(s*.385,-.10,.94 if not up else 1.00);h=V(s*.42,-.32,1.02) if not up else V(s*.44,-.25,1.27);Ls.append(sculpt(lambda P:U(.04,seg(P,sh,el,.150,.128),seg(P,el,h,.128,.098)),np.minimum(np.minimum(sh,el),h)-.18,np.maximum(np.maximum(sh,el),h)+.18,'skn',.009))
        D_=(h-el)/np.linalg.norm(h-el);n_=np.cross(D_,V(s,0,0));n_/=np.linalg.norm(n_);sd=np.cross(D_,n_);c=h+D_*.05;Ls.append(sculpt(lambda P:U(.03,ell(P,c,(.112,.10,.108)),*[seg(P,c+sd*x*.055,c+sd*x*.066+D_*.065,.030,.026) for x in(-1,-.33,.33,1)]),c-.17,c+.17,'skn',.007))
        g=V(0,-1,-.35);g/=np.linalg.norm(g)
        for x in(-1,-.33,.33,1):q=c+sd*x*.068+D_*.085;horn([q,q+D_*.035+g*.030,q+D_*.045+g*.080,q+D_*.02+g*.115],[.017,.015,.010,.0015],'claw')
        F=V(s*.190,-.10,.06);hp=V(s*.165,.02,.44);kn=V(s*.215,-.10,.27);Ls.append(sculpt(lambda P:U(.05,seg(P,hp,kn,.150,.110),seg(P,kn,F+V(0,.06,.03),.105,.085)),(s*.2-.26,-.35,.02),(s*.2+.26,.25,.65),'skn',.009));Ls.append(paw(F,.095,s*8,.06))
    bl=lambda p:-.7 if (p[1]<-.12 and p[2]<.98 and abs(p[0])<.17) else .45 if p[2]>1.0 else .1
    fur(B,17000,lambda p:.085 if p[2]<.95 else .11,lambda p:V(p[0]*.6,.1,-1),.0078,.36,dark=bl);fur(HD,7500,lambda p:.024 if p[1]<-.32 else .055,lambda p:V(p[0]*2.2,1,.1),.0055,.26,lambda p:not(abs(abs(p[0])-.08)<.030 and abs(p[2]-1.350)<.022 and p[1]<-.30) and p[1]>-.46,dark=lambda p:-.75 if p[1]<-.32 else .35);fur(HD,1500,.095,lambda p:V(p[0]*4,.6,-1),.008,.5,lambda p:abs(p[0])>.12 and p[2]<1.32,dark=lambda p:.2);fur(J,500,.025,(0,1,-.4),.005,.2,dark=lambda p:-.6)
    for i,o in enumerate(Ls):fur(o,900 if i%5==0 else 3300,.03 if i%5==0 else .065,(0,.2,-1),.007,.30,ok=lambda p:p[2]>.05,dark=lambda p:.45)
    TW=-14
if B0 in('iwolf','pbear'):   # ผลึกน้ำแข็งงอกบนหลังและไหล่
    mat('icec',(.16,.52,.86),.08,.1,1.9,.55,.05,20);n_=mats['icec'].node_tree.nodes['Principled BSDF'];n_.inputs['Transmission Weight'].default_value=.35;n_.inputs['Emission Color'].default_value=(.05,.35,1,1);n_.inputs['Emission Strength'].default_value=.35
    def ic(p,d,L,r):
        p,d=V(*p),V(*d);d/=np.linalg.norm(d);x=np.cross(d,V(0,1,.1));x/=np.linalg.norm(x);T_=np.stack([x,np.cross(d,x),d],1)
        def f(P):q=(P-p)@T_;a=np.arctan2(q[...,1],q[...,0]);h=np.hypot(q[...,0],q[...,1])*np.cos(((a/(math.pi/3)+.5)%1-.5)*math.pi/3);z=q[...,2];return np.maximum((h-r*np.where(z<L*.62,.80+.2*z/(L*.62),np.maximum(1-(z-L*.62)/(L*.38),0)))*.8,-z-.04)
        sculpt(f,np.minimum(p,p+d*L)-r*1.3-.04,np.maximum(p,p+d*L)+r*1.3,'icec',.0055)
    if B0=='iwolf':
        for p,d,L,r in(((0,-.20,.86),(0,.25,1),.34,.050),((.085,-.12,.84),(.5,.3,1),.25,.040),((-.085,-.12,.84),(-.5,.3,1),.27,.040),((0,-.03,.84),(.05,.45,1),.28,.044),((.05,.10,.80),(.3,.55,1),.20,.034),((-.05,.12,.80),(-.3,.55,1),.22,.034),((0,.24,.80),(0,.7,1),.17,.030)):ic(p,d,L,r)
        for s in S_:ic((s*.17,-.30,.90),(s*1,-.1,.55),.15,.028)
    else:
        for s in S_:
            for p,d,L,r in(((s*.20,.03,1.12),(s*.55,.25,1),.31,.055),((s*.28,.02,1.07),(s*1,.2,.7),.24,.046),((s*.14,.10,1.14),(s*.25,.6,1),.27,.044),((s*.24,-.07,1.10),(s*.9,-.35,.8),.16,.032)):ic(p,d,L,r)
if B0=='jackal':   # หมาจิ้งจอกทะเลทราย: หูใหญ่ ปลอกคอทอง
    mat('gold2',(.72,.44,.13),.32,1,1.8,.3,.12,40)
    for s in S_:e=H+V(s*.095,.03,.10);sheet(lambda u,v:e+V(s*.085*v+(u-.5)*.21*math.sin(math.pi*min(.98,.28+.72*v)),.02*v-.030*math.sin(u*math.pi),.30*v),11,14,'f2',.013);sheet(lambda u,v:e+V(s*.083*v+(u-.5)*.145*math.sin(math.pi*min(.98,.28+.72*v)),-.016+.02*v-.016*math.sin(u*math.pi),.02+.24*v),9,10,'ear',.004)
    c=V(0,-.245,.855);sculpt(lambda P:tor(loc(P,c,(48,0,0)),.178,.034),c-.3,c+.3,'gold2',.006)
for o in GRP:o.rotation_euler=(0,0,math.radians(TW))
