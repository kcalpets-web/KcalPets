import os,sys,re
D=os.path.dirname(os.path.abspath(__file__));src=open(D+'/city.py').read()
import numpy as np,math
# ผังล่าสุด (ผู้ออกแบบวงแก้ 30 ธ.ค. 2026): เหมือน world.py ทุกเมือง ย้ายเฉพาะลูโทเนียไปใต้ทาร์ ฝั่งตะวันออกของแม่น้ำ
# ---------- world terrain ----------
def px(x,y):return((x-392)/705*84,(600-y)/1170*126/.766)
GX0,GX1,GY0,GY1,ST=-48,48,-98,112,.2
xs=np.arange(GX0,GX1+.01,ST);ys=np.arange(GY0,GY1+.01,ST);XX,YY=np.meshgrid(xs,ys)
rg=np.random.default_rng(5)
def noise(c,sd=0):
    r=np.random.default_rng(100+sd);n=int((GX1-GX0)/c)+4;m=int((GY1-GY0)/c)+4;g=r.random((m,n));u=(XX-GX0)/c;v=(YY-GY0)/c;i=u.astype(int);j=v.astype(int);f=u-i;k=v-j;f=f*f*(3-2*f);k=k*k*(3-2*k)
    return g[j,i]*(1-f)*(1-k)+g[j,i+1]*f*(1-k)+g[j+1,i]*(1-f)*k+g[j+1,i+1]*f*k
def fbm(c,o=5,sd=0):return sum(noise(c/2**i,sd+i)*.5**i for i in range(o))/sum(.5**i for i in range(o))
def ridge(c,o=6,sd=0):
    t=0;w=1
    for i in range(o):n=1-np.abs(noise(c/2**i,sd+i)*2-1);n=n*n;t=t+n*w*.5**i;w=np.clip(n*1.4,0,1)
    return t/1.6
sst=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1))
def dline(p):
    d=np.full(XX.shape,1e9)
    for a,b in zip(p,p[1:]):
        dx,dy=b[0]-a[0],b[1]-a[1];t=np.clip(((XX-a[0])*dx+(YY-a[1])*dy)/(dx*dx+dy*dy),0,1);d=np.minimum(d,np.hypot(XX-a[0]-t*dx,YY-a[1]-t*dy))
    return d
def smooth(p,n=8):
    o=[]
    for i in range(len(p)-1):
        a,b,c,d=[np.array(p[max(0,min(len(p)-1,k))],float) for k in(i-1,i,i+1,i+2)]
        for j in range(n):t=j/n;o.append(tuple(.5*(2*b+(c-a)*t+(2*a-5*b+4*c-d)*t*t+(3*b-a-3*c+d)*t**3)))
    return o+[tuple(p[-1])]
W1=(fbm(9,4,20)-.5)*7;W2=(fbm(3,3,30)-.5)*2.2
cst=[(240,-300),(240,15),(240,150),(270,270),(318,360),(300,460),(262,540),(255,660),(296,760),(350,850),(385,930),(440,1010),(448,1100),(452,1600)]
cp=[px(*c) for c in cst][::-1];coast=np.interp(YY,[c[1] for c in cp],[c[0] for c in cp])
land=XX-coast+W1*.35+W2                       # >0 = land
IS=[(80,330,28,1),(172,308,33,1),(246,336,22,0),(104,406,24,0),(220,411,30,1),(248,486,22,0),(66,497,19,0),(145,482,54,2),(92,577,30,1),(187,562,24,0),(244,573,20,0),(160,638,34,1),(228,646,22,0),(73,659,20,1)]
isl=np.full(XX.shape,-9.)
for x,y,r,k in IS:
    a,b=px(x,y);R=r/705*84*1.12;isl=np.maximum(isl,R-np.hypot(XX-a,(YY-b)*.9)+W2*.45)
na,nb=px(200,1040);nk=11.5-np.hypot((XX-na)*.78,(YY-nb))+W1*.4+W2
SD=np.maximum(np.maximum(land,isl),nk)
RIV=smooth([px(*p) for p in[(500,375),(520,455),(556,520),(570,610),(560,700),(520,790),(492,860),(440,925),(380,955)]])
dr=dline(RIV)+W2*.25
LK=px(500,372)
M_w=sst(0,7,YY-px(0,172)[1]+W1)*sst(0,6,land-1)*(1-sst(px(520,0)[0],px(575,0)[0],XX+W1*.6))
tx,ty=px(610,925);M_t=np.clip(1.25-np.hypot((XX-tx)/16,(YY-ty)/12.5)+W1*.05,0,1);M_t=sst(0,.8,M_t);M_t=np.maximum(M_t,sst(px(690,0)[0],px(745,0)[0],XX)*sst(0,14,px(0,800)[1]-YY+W1*2)*.8)
snow=(1-sst(-3,5,px(0,275)[1]-YY+W1))*(1-sst(px(505,0)[0],px(565,0)[0],XX+W1))
desert=sst(-3,4,XX-np.interp(YY,[px(0,540)[1],px(0,430)[1],px(0,300)[1],px(0,60)[1]],[px(740,0)[0],px(610,0)[0],px(545,0)[0],px(500,0)[0]])+W1*.7)*(1-snow)
desert*=sst(px(0,560)[1],px(0,500)[1],YY)
brown=sst(-4,4,px(0,800)[1]-YY+W1)*sst(px(440,0)[0],px(500,0)[0],XX+W1*.5)
lx,ly=px(480,410);forest=1-sst(.75,1.15,np.minimum(np.hypot((XX-lx)/15,(YY-ly)/19),np.hypot((XX-px(655,0)[0])/13,(YY-px(0,660)[1])/18))+W1*.03)
Hh=.35+.9*fbm(7,5,40)*sst(0,6,SD)+ .5*sst(0,14,land)
RGw=ridge(7,8,50);RGt=ridge(6,8,60);PK=np.zeros(XX.shape)
def peak(x,y,h,r,rgx):
    global PK
    a,b=px(x,y);q=np.clip(1-np.hypot(XX-a+W2*.9,YY-b+W1*.25)/r,0,1);PK=np.maximum(PK,h*q**1.15*(.55+.75*rgx))
for x,y,h,r in[(268,172,6.5,3.8),(298,150,10,5),(338,160,8,4.4),(372,132,13,5.6),(412,152,9.5,4.8),(450,138,12.5,5.4),(488,160,8.5,4.6),(518,176,6,3.8),(275,95,9,5),(318,82,12,5.6),(395,70,14,6),(440,85,10,5),(495,88,11.5,5.4),(355,25,11,5.4),(470,28,12,5.6),(285,30,9,5)]:peak(x,y,h,r,RGw)
for x,y,h,r in[(545,952,7,4.4),(578,915,11,5.4),(622,890,14.5,6.4),(655,945,9,5),(690,900,13.5,6),(735,930,11,5.6),(640,985,6,4),(700,985,8,4.8),(742,1010,9.5,5.2),(735,1085,8,5),(745,1150,9,5.4),(735,840,8,5)]:peak(x,y,h,r,RGt)
Hh+=PK*sst(0,5,land)
dun=np.abs(((XX*.55+YY*.28+fbm(8,3,70)*7)%2)-1);Hh+=desert*dun*(.25+.6*fbm(12,2,75))
Hh=np.where(SD>0,Hh*sst(-.2,2.2,SD)+.05,-.05-.9*sst(0,2.5,-SD))
# river
rw=.8+.35*sst(px(0,600)[1],px(0,930)[1]*1.,YY)*0+.5*sst(-20,-60,YY)*0
Hh=np.where(SD>-1,np.minimum(Hh,-.35+np.clip(dr-rw,0,99)*.75+M_t*np.clip(dr-3,0,5)*2),Hh)
ld=np.hypot((XX-LK[0])/2.6,(YY-LK[1])/1.6);Hh=np.minimum(Hh,-.4+np.clip(ld-1,0,9)*2.2)
# city sites: cx,cy,rx,ry
CITY=dict(lt=(*px(388,640),10.9,9.6),lu=(*px(655,650),7,6.4),wa=(*px(385,232),6.6,5.6),ta=(*px(655,265),7.4,6.4),tu=(*px(610,1075),7,5.8),nk=(na,nb-.3,6.6,5.6))
CITY['lt']=(px(388,640)[0],px(0,640)[1],10.9,9.6)
BASE={}
def flatten(cx,cy,rx,ry,z,shape=0):
    global Hh
    d=np.hypot((XX-cx)/rx,(YY-cy)/ry);w=1-sst(1.03,1.45,d);Hh=Hh*(1-w)+(z+shape)*w
for k,(cx,cy,rx,ry) in CITY.items():
    z=.75;sh=0
    if k=='lt':
        x,y=XX-cx,YY-cy;q=np.hypot(x/3.5,(y-5.4)/2.7);sh=1.0*sst(-7,5,y)+.05*np.sin(x*1.3+y*.7)+.04*np.sin(y*1.9-x*.5)+1.5*(1-sst(.72,1.12,q));flatten(cx,cy+1.3,rx*1.04,ry*1.04,z,sh)
    else:
        x,y=XX-cx,YY-cy;q=np.hypot(x/2.3,(y-ry*.42)/1.9);sh=.5*sst(-ry,ry,y)+(0 if k=='lu' else 1.0)*(1-sst(.75,1.15,q));flatten(cx,cy,rx,ry,z,sh)
    BASE[k]=z
q=np.hypot((XX-CITY['lu'][0])/CITY['lu'][2],(YY-CITY['lu'][1])/CITY['lu'][3]);Hh=np.where((q>1.04)&(q<1.6)&(XX<CITY['lu'][0]-3),np.minimum(Hh,np.minimum(-.35+np.clip(dr-rw,0,99)*.75,-.4+np.clip(ld-1,0,9)*2.2)),Hh)
def GH(x,y):
    u=(x-GX0)/ST;v=(y-GY0)/ST;i=int(max(0,min(len(xs)-2,u)));j=int(max(0,min(len(ys)-2,v)));f=u-i;g=v-j
    return float(Hh[j,i]*(1-f)*(1-g)+Hh[j,i+1]*f*(1-g)+Hh[j+1,i]*(1-f)*g+Hh[j+1,i+1]*f*g)
def S(A,x,y):return float(A[int(max(0,min(len(ys)-1,(y-GY0)/ST))),int(max(0,min(len(xs)-1,(x-GX0)/ST)))])
OFF=[CITY['lt'][0],CITY['lt'][1],0.]
# ---------- load Light Town city code with offsets ----------
a,b=src.index('# terrain'),src.index('# roads strips');src=src[:a]+src[b:]
a,b=src.index('def H(x,y):'),src.index('def wallr');src=src[:a]+'def H(x,y):return GH(x+OFF[0],y+OFF[1])-OFF[2]\n'+src[b:]
src=src.replace("o.location=loc;","o.location=(loc[0]+OFF[0],loc[1]+OFF[1],loc[2]+OFF[2]);").replace("LT.append((x,y,z,e,c,r))","LT.append((x+OFF[0],y+OFF[1],z+OFF[2],e,c,r))")
src=src.replace("o.location=(0,CY-.52,cz+1.62)","o.location=(OFF[0],OFF[1]+CY-.52,OFF[2]+cz+1.62)")
src=src.replace("SEG+=[((0,2.35),(0,3.2)),((0,-8.5),(0,-14))]","SEG+=[((0,2.35),(0,3.2))]+GSEG").replace("strip([(0,-8.4-i*.4) for i in range(16)],.32,'cob',.02);","")
# gates: break wall at GATES angles
GW=[(-10.35,-1.2),(10.3,.2),(7.2,8.6)]
def _w(x,y):k=1/((abs(x/10.9)**2.4+abs((y-1.3)/9.6)**2.4)**(1/2.4));return x*k,1.3+(y-1.3)*k
GW=[_w(*g) for g in GW];GP=[33,34,None]
GSEG=[];EDG=[]
src=src.replace('if r[0]<53 and r[1]<53]','if r[0]<55 and r[1]<55 and 53 not in r]')
src=src.replace("    if abs(mx)<.55 and my<0:continue\n","    if abs(mx)<.55 and my<0 or any(math.hypot(mx-g[0],my-g[1])<.42 for g in GW):continue\n")
src=src.replace("b.ob('wall')\n","""for g in GW:
    an=math.atan2((g[1]-1.3)/9.6**2,g[0]/10.9**2);z=H(*g)
    for s in(-1,1):tower(b,g[0]-math.sin(an)*s*.62,g[1]+math.cos(an)*s*.62,z,.34,1.3,.8,lit=1)
    b.box((g[0],g[1],z+.62),(.4,.9,.4),'stone',an);lamp(g[0]+math.cos(an)*.4,g[1]+math.sin(an)*.4-.1,z+.5,10)
b.ob('wall')
""",1)
a=src.index("for i in range(5200)") if "for i in range(5200)" in src else src.index("for i in range(9000)");b=src.index("for i in range(900):");src=src[:a]+src[b:]
a=src.index("fb=B()\nfor x,y,z,e,c,r in LT");src=src[:a]
# connect inner pins to gates
src=src.replace("# curved roads","""for g in GW:
    i=min(range(1,53),key=lambda i:math.hypot(P[i][0]-g[0],P[i][1]-g[1]));GSEG.append(((P[i][0],P[i][1]),g));P.append([g[0],g[1],'m']);GL.append((i,len(P)-1))
# curved roads""")
GL=[];exec(compile(src.replace("sys.argv[3]","sys.argv[3]"),'city','exec'))
for s in GSEG:strip([(s[0][0]+(s[1][0]-s[0][0])*t/8,s[0][1]+(s[1][1]-s[0][1])*t/8) for t in range(12)],.27,'cob',.045)
PINS=[[p[0]+OFF[0],p[1]+OFF[1],p[2]] for p in P];ZN=[7 if p[0]>7.6 and p[1]>2.3 and p[1]<7.6 else 6 for p in P];EDG+=[list(e) for e in ROADS]+[list(e) for e in GL];PINS[0][2]='m';PINS[53][2]='b';PINS[len(P)-1][2]='s'
LTC=OFF[:]
# ---------- extra materials ----------
def tr(name,c,rg_=.9):M[name]=flat(name,c,rg_);MK.append(name)
M['snowr']=mat('snowr','roof_slates_02',1.5,(1.0,1.1,1.25),1.5,.2,.6,.12,.1);M['ice']=mat('ice','castle_wall_slates',.7,(.78,.9,1.05),1.4,.4,.7,.08,.3);M['teal']=mat('teal','roof_slates_02',1.2,(.2,.62,.6),1.0,.7,.9,.15,1)
M['sand']=mat('sand','plastered_stone_wall',.8,(1.0,.7,.45),1.5,0,.7,.2,.9);M['redr']=mat('redr','roof_slates_02',1.2,(.95,.28,.16),1.0,.4,.9,.15,1.2);M['bark']=mat('bark','rock_wall_08',.6,(.42,.28,.18),.8,.2,1,0,.6);M['brst']=mat('brst','castle_wall_slates',.8,(.85,.66,.5),1.0,.3,.8,.12,.7)
MK+=['snowr','ice','teal','sand','redr','bark','brst'];tr('leaf1',(.022,.06,.024));tr('leaf2',(.035,.085,.03));tr('sf',(.9,.5,.03));tr('grn',(.05,.09,.03));tr('snow',(.75,.8,.9));tr('palm',(.05,.075,.02))
# ---------- generic town ----------
ZK=dict(lu=10,wa=11,ta=12,tu=13,nk=14)
def gtown(key,wm,rm,cw,cr,nring,style,wall=True,castle=True,gates=(),lampc=(1,.45,.16)):
    global SEG
    cx,cy,rx,ry=CITY[key];OFF[:]=[cx,cy,0];ky=ry*.42 if castle else 0
    nodes=[];ed=[];rings=[(.36,6),(.68,10)]
    pl=(0,-ry*.16);nodes.append(pl)
    ids=[]
    for q,(f,n) in enumerate(rings):
        r=[]
        for i in range(n):
            a=-math.pi/2+i*2*math.pi/n;x,y=pl[0]+math.cos(a)*rx*f*1.05,pl[1]*(1-f)+math.sin(a)*ry*f*1.08
            if castle and math.hypot(x/2.5,(y-ky)/2.1)<1.12:r.append(None);continue
            nodes.append((x+U(-.25,.25),y+U(-.2,.2)));r.append(len(nodes)-1)
        ids.append(r)
        for i in range(n):
            if r[i] and r[(i+1)%n]:ed.append((r[i],r[(i+1)%n]))
    for i in ids[0]:
        if i and i%2==0 or i==ids[0][0]:ed.append((0,i))
    for i in ids[1]:
        if i:
            j=min([k for k in ids[0] if k],key=lambda k:math.hypot(nodes[k][0]-nodes[i][0],nodes[k][1]-nodes[i][1]))
            if R()<.7 or i==ids[1][0]:ed.append((j,i))
    if castle:nodes.append((0,ky-2.35));g=len(nodes)-1;ed.append((min(range(g),key=lambda k:math.hypot(nodes[k][0],nodes[k][1]-ky+2.35)),g))
    gp=[]
    for gx,gy in gates:
        k=1/math.hypot(gx/rx,gy/ry);gx*=k;gy*=k;i=min(range(len(nodes)),key=lambda k:math.hypot(nodes[k][0]-gx,nodes[k][1]-gy));nodes.append((gx,gy));ed.append((i,len(nodes)-1));gp.append((gx,gy))
    SEG=[(nodes[a],nodes[b]) for a,b in ed]
    for a,b in SEG:strip([(a[0]+(b[0]-a[0])*t/8,a[1]+(b[1]-a[1])*t/8) for t in range(9)],.24,'cob',.045)
    disc(*pl,.8,'cob',.05);us=[]
    hs=[]
    for w,d,h,l,ch in[(.6,.42,.36,3,1),(.5,.4,.5,3,1),(.7,.44,.42,2,1),(.46,.38,.32,2,0),(.62,.4,.54,4,1)]:
        if style=='flat':
            b=B();b.box((0,0,-.4),(w,d,h+.4),wm);b.box((0,0,h),(w+.03,d+.03,.05),wm);b.box((0,0,h+.05),(w-.05,d-.05,.004),'wood')
            if ch:b.box((w*.2,0,h),(w*.45,d*.8,h*.6),wm)
            for i in(-.3,0,.3):b.box((i*w,-d/2,h*.45),(.06,.016,.09),'win' if R()<l*.2 else 'dark')
            hs.append((w,d,h,b.mesh('hf')))
        else:
            me=house(w,d,h,.85,l,1 if style=='stone' else 0,bool(ch));mp={'roof':rm,'plaster':wm,'stone':wm}
            for po in me.polygons:
                nm=MK[po.material_index]
                if nm in mp:po.material_index=MK.index(mp[nm])
            hs.append((w,d,h,me))
    n=0
    for it in range(9000):
        x,y=U(-rx,rx),U(-ry,ry);e=math.hypot(x/rx,y/ry)
        if e>.9:continue
        w,d,h,me=hs[int(R()*5)];r=max(w,d)/2*.92;q=rd(x,y)
        if q[0]<r+.18 or q[0]>1.0 and it<5000 or any(rd(x,y+(h+.2)*COT*k)[0]<.1 for k in(.5,1)):continue
        if castle and math.hypot(x/2.45,(y-ky)/2.1)<1.05 or math.hypot(x-pl[0],y-pl[1])<.8+r or (key=='lu' and math.hypot(x,y-2.2)<2.4):continue
        if any((x-a)**2+(y-b)**2<(r+c)**2*.74 for a,b,c in us):continue
        rz=q[1]
        if math.cos(rz)<0:rz+=math.pi
        inst(me,(x,y,H(x,y)),rz+U(-.08,.08),U(.88,1.1));us.append((x,y,r));n+=1
    b=B();q=170
    if wall:
        L=0;tw=0
        for i in range(q):
            t0,t1=i*2*math.pi/q,(i+1)*2*math.pi/q;a=(math.cos(t0)*rx,math.sin(t0)*ry);c=(math.cos(t1)*rx,math.sin(t1)*ry);mx,my=(a[0]+c[0])/2,(a[1]+c[1])/2;l=math.hypot(c[0]-a[0],c[1]-a[1]);an=math.atan2(c[1]-a[1],c[0]-a[0])
            if any(math.hypot(mx-g[0],my-g[1])<.45 for g in gp):continue
            z=H(mx,my);b.box((mx,my,z-1.2),(l*1.04,.28,1.85),cw,an);crenel(b,mx,my,z+.65,l,.28,an,cw);L+=l
            if L>3:L=0;tower(b,mx,my,z,.32,1.0,.7 if tw%2 else None,cw,cr,14,1);tw+=1
        for g in gp:
            an=math.atan2(g[1]/ry**2,g[0]/rx**2);z=H(*g)
            for s in(-1,1):tower(b,g[0]-math.sin(an)*s*.62,g[1]+math.cos(an)*s*.62,z,.34,1.3,.85,cw,cr,14,1)
            b.box((g[0],g[1],z+.62),(.4,.9,.4),cw,an);lamp(g[0]+math.cos(an)*.4,g[1]+math.sin(an)*.4-.1,z+.5,11)
    if castle:
        z=H(0,ky);f=ky-1.35
        for x0,y0,x1,y1 in[(-1.8,f,1.8,f),(-1.8,f,-1.9,ky+1.2),(1.8,f,1.9,ky+1.2),(-1.9,ky+1.2,1.9,ky+1.2)]:
            l=math.hypot(x1-x0,y1-y0);an=math.atan2(y1-y0,x1-x0);b.box(((x0+x1)/2,(y0+y1)/2,z-1.5),(l,.26,2.2),cw,an);crenel(b,(x0+x1)/2,(y0+y1)/2,z+.7,l,.3,an,cw)
        b.box((0,ky+.25,z-1),(1.6,1.1,2.8),cw);crenel(b,0,ky+.25,z+1.8,1.6,1.1,0,cw);b.box((0,ky+.35,z+1.8),(.9,.7,1.0),cw);crenel(b,0,ky+.35,z+2.8,.9,.7,0,cw)
        wins(0,ky-.3,1.4,z+.5,1.1,5,2,.7);wins(0,ky,.8,z+1.95,.7,3,2,.7)
        b.box((0,f-.14,z-1.2),(.45,.04,.8),'wood')
        for x,y,r,h,ro in[(-1.8,f,.34,1.3,.9),(1.8,f,.34,1.3,.9),(-1.9,ky+1.2,.34,1.7,1),(1.9,ky+1.2,.34,1.7,1),(-.85,ky-.3,.24,2.6,1.0),(.85,ky-.3,.24,2.6,1.0),(-.5,ky+.8,.26,3.3,1.2),(.55,ky+.7,.3,4.0,1.5)]:tower(b,x,y,z-(.3 if y==f else 0),r,h,ro,cw,cr,16,2)
        for x in(-1,1):lamp(x,ky-.85,z+.5,12);
        lamp(0,f-.5,z-.4,14);lamp(0,ky-.75,z+1.4,9);lamp(.1,ky-.1,z+2.5,8)
    b.ob('tw')
    las=[]
    b=B()
    for a,c in SEG:
        for t in(.15,.5,.85):
            x,y=a[0]+(c[0]-a[0])*t,a[1]+(c[1]-a[1])*t;an=math.atan2(c[1]-a[1],c[0]-a[0]);x-=math.sin(an)*.32;y+=math.cos(an)*.32
            if any((x-u)**2+(y-v)**2<1.7**2 for u,v in las):continue
            las.append((x,y));z=H(x,y);b.box((x,y,z),(.022,.022,.36),'wood');lamp(x,y,z+.42,U(5,9),lampc)
    b.ob('posts')
    k0=len(PINS)
    for i,(x,y) in enumerate(nodes):PINS.append([x+cx,y+cy,'h' if castle and i==g or i in(0,5) else 'd' if i in(9,13) else 'm'])
    EDG.extend([a_+k0,b_+k0] for a_,b_ in ed);ZN.extend([ZK[key]]*len(nodes))
    print(key,'houses',n);return[(x+cx,y+cy) for x,y in gp]
SEG0=SEG;LG=[(g[0]+LTC[0],g[1]+LTC[1]) for g in GW]
g_wa=gtown('wa','ice','snowr','ice','teal',2,'gable',gates=[(1.2,-5)])
g_ta=gtown('ta','sand','redr','sand','redr',2,'flat',gates=[(-7,-3.6),(0,-6)])
g_tu=gtown('tu','brst','roof','brst','roofr',2,'stone',gates=[(-7,.6),(-4,5)])
g_nk=gtown('nk','plaster','teal','pale','teal',2,'gable',gates=[(6,-1)])
g_lu=gtown('lu','plaster','roof','stone','roof',2,'gable',wall=False,castle=False,gates=[(.3,6),(-7,.4),(-.4,-6)])
# ---------- giant tree (Luthonia) ----------
cx,cy=CITY['lu'][:2];OFF[:]=[cx,cy+2.2,GH(cx,cy+2.2)]
b=B()
def limb(p,d,r,l,dep):
    n=9 if dep==3 else 6;k=14 if dep==3 else 9;q=Vector(p);d=Vector(d).normalized();ax=d.orthogonal().normalized();pr=None;jt=.05 if dep==3 else .18
    for i in range(n+1):
        ax=(ax-d*ax.dot(d)).normalized();ay=d.cross(ax);rg2=[tuple(q+(ax*math.cos(j*2*math.pi/k)+ay*math.sin(j*2*math.pi/k))*r*(1+.09*math.sin(j*3+dep)+U(-.03,.03))) for j in range(k)]
        if pr:
            for j in range(k):b.f([pr[j],pr[(j+1)%k],rg2[(j+1)%k],rg2[j]],'bark')
        pr=rg2
        if i<n:d=(d+Vector((U(-jt,jt),U(-jt,jt),U(-.02,.1)))).normalized();q=q+d*(l/n);r*=1-.5/n
    TIP.append((q,dep))
    if dep:
        m=5 if dep==3 else 4 if dep>1 else 3
        for i in range(m):a=i*2*math.pi/m+U(-.4,.4);limb(q-d*.2,(d*.95+Vector((math.cos(a),math.sin(a),.25))),r*.8,l*(.46 if dep==3 else .5),dep-1)
TIP=[];limb((0,0,-.6),(0,0,1),1.25,8.2,3)
for i in range(9):
    a=i*2*math.pi/9;p=Vector((math.cos(a)*.8,math.sin(a)*.8,.9));e=Vector((math.cos(a)*2.3,math.sin(a)*2.1,-.3))
    for j in range(5):
        t0,t1=j/5,(j+1)/5;u=p.lerp(e,t0);v=p.lerp(e,t1);u.z-=.5*math.sin(t0*math.pi);v.z-=.5*math.sin(t1*math.pi);r0,r1=.36*(1-t0*.8),.36*(1-t1*.8);n_=Vector((-math.sin(a),math.cos(a),0));up=Vector((0,0,1))
        for k in range(8):
            c,s=k*math.pi/4,(k+1)*math.pi/4;b.f([tuple(u+(n_*math.cos(c)+up*math.sin(c))*r0),tuple(u+(n_*math.cos(s)+up*math.sin(s))*r0),tuple(v+(n_*math.cos(s)+up*math.sin(s))*r1),tuple(v+(n_*math.cos(c)+up*math.sin(c))*r1)],'bark')
b.ob('gtree')
LV=[]
for s in range(3):
    b=B()
    for i in range(900):
        v=Vector((random.gauss(0,1),random.gauss(0,1),random.gauss(0,1))).normalized()*(U(.6,1)**.5);v.z*=.62;n_=(v+Vector((U(-.6,.6),U(-.6,.6),U(-.2,.9)))).normalized();x=n_.orthogonal().normalized()*.085;y=n_.cross(x).normalized()*.055;b.f([tuple(v-x),tuple(v-y),tuple(v+x),tuple(v+y)],'leaf1' if R()<.55 else 'leaf2')
    LV.append(b.mesh('leaf'))
for t,d in TIP:
    if d>1:continue
    for k in range(2):inst(random.choice(LV),tuple(t+Vector((U(-.6,.6),U(-.6,.6),U(-.2,.5)))),U(0,6),U(1.0,1.5))
for i in range(16):a=U(0,6.28);r=U(1.5,4.2);lamp(math.cos(a)*r,math.sin(a)*r*.8-.6,U(6.5,8.5),9,(1,.62,.2),.04)
lamp(0,-2.2,1.2,22);lamp(-1.6,-1.6,.8,12);lamp(1.7,-1.5,.8,12)
# ---------- world roads, bridges, pins ----------
OFF[:]=[0,0,0]
V=px(438,862);T_e=px(500,1040);BR=(px(452,1048),px(308,1046))
br=[(0+LTC[0],-8.3+LTC[1])]
ROUT=[[br[0],px(400,775),px(415,815),V],[V,px(470,880),px(520,905),px(505,960),px(515,1010),g_tu[0]],[px(515,1010),px(490,1045),BR[0]],
 [BR[1],px(280,1046),g_nk[0]],[LG[2],px(478,555),px(450,490),px(428,410),px(405,335),px(415,290),g_wa[0]],[px(428,410),px(490,392),px(545,360),px(560,320),g_ta[0]],
 [g_ta[1],px(665,390),px(648,470),px(658,545),g_lu[0]],[g_lu[1],px(575,645),px(520,640),LG[1]],[LG[0],px(275,655),px(262,650)],[g_lu[2],px(648,745),px(612,790),px(560,845),px(520,905)]]
def onland(x,y):return GH(x,y)>.02
def wstrip(p,w):
    b=B();pr=None
    for i,q in enumerate(p):
        a=p[max(0,i-1)];c=p[min(len(p)-1,i+1)];d=(Vector(c)-Vector(a)).normalized();nx,ny=-d.y,d.x;row=[]
        for k in(-1,-.5,0,.5,1):x,y=q[0]+nx*w*k,q[1]+ny*w*k;row.append((x,y,max(GH(x,y),-.02)+.06))
        if pr and all(onland(*r[:2]) for r in row):
            for k in range(4):b.f([pr[k],pr[k+1],row[k+1],row[k]],'cob')
        pr=row
    b.ob('wr')
def bridge(p,q,w=.3,arch=.35,st='stone'):
    b=B();l=math.hypot(q[0]-p[0],q[1]-p[1]);an=math.atan2(q[1]-p[1],q[0]-p[0]);n=max(5,int(l/.45))
    for i in range(n):
        t=(i+.5)/n;x,y=p[0]+(q[0]-p[0])*t,p[1]+(q[1]-p[1])*t;z=.42+arch*math.sin(math.pi*t);b.box((x,y,z),(l/n*1.05,w*2,.1),'cob' if st=='stone' else 'wood',an)
        for s in(-1,1):b.box((x-math.sin(an)*s*w,y+math.cos(an)*s*w,z+.1),(l/n*1.05,.06,.1),st,an)
        if i%3==1:b.box((x,y,-.9),(.25 if st=='stone' else .08,w*1.8,z+.9),st,an)
        if i%5==2 and l>4:lamp(x-math.sin(an)*w,y+math.cos(an)*w,z+.5,7)
    b.ob('br')
WR=[];SMP=[]
for r in ROUT:
    s=smooth(r,14);s=[(a[0]+(c_[0]-a[0])*k/m,a[1]+(c_[1]-a[1])*k/m) for a,c_ in zip(s,s[1:]) for m in[max(1,int(math.dist(a,c_)/.4))] for k in range(m)]+[s[-1]];WR.append(s);wstrip(s,.3)
    i=0
    while i<len(s):
        if not onland(*s[i]):
            j=i
            while j<len(s)-1 and not onland(*s[j]):j+=1
            if i>1 and j<len(s)-1:bridge(s[i-1],s[min(len(s)-1,j)])
            i=j
        i+=1
    SMP.append(s)
    for i in range(8,len(s)-6,13):
        if onland(*s[i]):x,y=s[i][0]+.4,s[i][1];z=GH(x,y);lamp(x,y,z+.4,6)
bridge(*BR,.42,.9)
def zone(x,y):
    if S_(snow,x,y)>.5:return 11
    if S_(desert,x,y)>.5:return 12
    if S_(brown,x,y)>.5:return 13
    if S_(nk,x,y)>-1 and x<BR[0][0]-3:return 14
    if S_(isl,x,y)>-1.2 and x<px(258,0)[0]:return 15
    if S_(forest,x,y)>.35:return 10
    return 6
def S_(A,x,y):return float(A[int(max(0,min(len(ys)-1,(y-GY0)/ST))),int(max(0,min(len(xs)-1,(x-GX0)/ST)))])
def addp(x,y,t,z=None,zn=None):
    PINS.append([x,y,t]+([z] if z is not None else []));ZN.append(zn or zone(x,y));return len(PINS)-1
def near(x,y,r=.8):
    q=[(math.hypot(p[0]-x,p[1]-y),i) for i,p in enumerate(PINS)];d_,i=min(q);return i if d_<r else None
SEQ='mmdmmmhmmd'
def chain(s,sp=2.45,z=None,cyc=[0]):
    a_=near(*s[0]);b_=near(*s[-1])
    if a_ is None:a_=addp(*s[0],'m')
    if b_ is None:b_=addp(*s[-1],'m')
    L=sum(math.dist(s[i],s[i+1]) for i in range(len(s)-1));n=max(1,round(L/sp));acc=0;k=1;pv=a_
    for i in range(len(s)-1):
        acc+=math.dist(s[i],s[i+1])
        if k<n and acc>=L/n*k:q=addp(*s[i+1],SEQ[cyc[0]%len(SEQ)],z(acc/L) if z else None);cyc[0]+=1;EDG.append([pv,q]);pv=q;k+=1
    EDG.append([pv,b_])
JN=[(V,'h'),(px(515,1010),'m'),(BR[0],'h'),(BR[1],'m'),(px(428,410),'m'),(px(520,905),'m'),(px(275,655),'h'),(px(262,650),'m')]
for j,t in JN:addp(*j,t)
for s in SMP:
    cut=sorted({0,len(s)-1}|{min(range(len(s)),key=lambda i:math.dist(s[i],j)) for j,_ in JN if min(math.dist(q,j) for q in s)<.5})
    for i,j in zip(cut,cut[1:]):
        if j-i>1:chain(s[i:j+1])
chain([(BR[0][0]+(BR[1][0]-BR[0][0])*t/40,BR[0][1]+(BR[1][1]-BR[0][1])*t/40) for t in range(41)],z=lambda t:.55+.9*math.sin(math.pi*t))
# villages
def village(cx,cy,n,rad,mts=('plaster',),pr=None):
    us=[];c=0
    for i in range(n*40):
        a=U(0,6.28);r=rad*math.sqrt(R());x,y=cx+math.cos(a)*r,cy+math.sin(a)*r*.9
        if GH(x,y)<.12 or any(math.hypot(x-u,y-v)<.62 for u,v in us) or any(math.hypot(x-q[0],y-q[1])<.6 for s in WR for q in s[::2] if abs(q[0]-x)<1):continue
        h=pr or HP[int(R()*8)][3];inst(h,(x,y,GH(x,y)),U(-.5,.5)+(0 if R()<.6 else 1.57),U(.85,1.05));us.append((x,y));c+=1
        if c%3==0:lamp(x+.1,y-.45,GH(x,y)+.35,8)
        if c>=n:break
village(*V,26,3.0);village(*px(280,640),14,2.0);village(*px(585,480),9,1.8);village(*px(330,560),8,1.8);village(*px(455,1000),9,1.6)
# Vaneya
VI=[px(x,y) for x,y,r,k in IS]
VB=[(0,1),(1,2),(0,3),(1,4),(4,2),(4,5),(3,7),(4,7),(6,7),(7,8),(7,9),(9,10),(9,11),(11,12),(8,13)]
for a,c in VB:
    p,q=VI[a],VI[c];l=math.dist(p,q);n=int(l/.15);s=[(p[0]+(q[0]-p[0])*i/n,p[1]+(q[1]-p[1])*i/n) for i in range(n+1)];w=[i for i in range(n+1) if GH(*s[i])<.12]
    wstrip(s,.2)
    if w:bridge(s[max(0,w[0]-1)],s[min(n,w[-1]+1)],.2,.3,'wood')
fl=B();VP=[]
for i,(x,y,r,k) in enumerate(IS):
    c=VI[i];R_=r/705*84
    c0=(c[0],c[1]-.6) if k==2 else c;VP.append(addp(*c0,'h' if k==2 or i in(1,8) else 'd' if k==0 else 'm',zn=15))
    if k==1:village(c[0],c[1]+.2,5 if r<32 else 8,R_*.8)
    else:lamp(c[0]+.3,c[1]-.2,GH(*c)+.5,8)
    for j in range(int(r*3.2)):
        a=U(0,6.28);q=R_*math.sqrt(R());x1,y1=c[0]+math.cos(a)*q,c[1]+math.sin(a)*q;z=GH(x1,y1)
        if z<.15:continue
        h=U(.22,.34);fl.box((x1,y1,z),(.018,.018,h),'grn');fl.cyl((x1,y1-.02,z+h),.075,.075,.02,'sf',8);fl.cyl((x1,y1-.02,z+h+.02),.035,.035,.01,'wood',6)
fl.ob('sunflowers')
for a,c in VB:
    p,q=PINS[VP[a]][:2],PINS[VP[c]][:2];chain([(p[0]+(q[0]-p[0])*i/30,p[1]+(q[1]-p[1])*i/30) for i in range(31)],2.7,lambda t:.55)
chain([px(262,650)]+[px(262-26*i/12,650+2*i/12) for i in range(1,12)]+[tuple(PINS[VP[12]][:2])],2.2,lambda t:.5)
CITY['va']=(*VI[7],4.6,4.2);sv=random.getstate()
OFF[:]=[VI[7][0],VI[7][1]+.6,0];z=H(0,0);b=B()
b.box((0,.3,z-1),(1.8,1.2,2.6),'pale');crenel(b,0,.3,z+1.6,1.8,1.2,0,'pale');wins(0,-.3,1.5,z+.4,1,5,2,.7)
for x,y,r,h,ro in[(-1.1,-.4,.32,1.5,1),(1.1,-.4,.32,1.5,1),(-.8,.9,.32,2.2,1.2),(.8,.9,.32,2.2,1.2),(0,.5,.4,3.0,1.6)]:tower(b,x,y,z,r,h,ro,'pale','gold',16,2)
b.ob('vc');lamp(0,-.9,z+.5,22);lamp(-.7,-.7,z+1.2,9);lamp(.7,-.7,z+1.2,9);OFF[:]=[0,0,0]
village(VI[7][0],VI[7][1]-1.2,12,3.2)
# harbour + boats + ferry
def boat(x,y,rz,s=1):
    b=B()
    for sg in(-1,1):b.f([(-.5,sg*.17,.18),(.35,sg*.17,.18),(.62,0,.26),(.4,0,-.08),(-.45,0,-.08)],'wood')
    b.f([(-.5,-.17,.18),(-.5,.17,.18),(-.45,0,-.08)],'wood');b.f([(-.5,-.17,.14),(.35,-.17,.14),(.62,0,.2),(.35,.17,.14),(-.5,.17,.14)],'wood');b.box((.02,0,.1),(.03,.03,1.0),'wood');b.f([(.0,-.02,.35),(.0,-.02,1.05),(-.42,-.1,.42)],'cl2');b.f([(.06,-.02,.35),(.06,-.02,.95),(.45,-.05,.4)],'cl2');b.ob('boat',(x,y,0),rz,s);lamp(x-.4,y,.4,4)
def pier(p,q):bridge(p,q,.2,-.1,'wood')
hb=px(262,650);pier(hb,px(236,652+0));fr=[px(236,652)]
for i in range(5):boat(*px(U(232,250),U(660,700)),U(0,6),U(.8,1.1))
for i in range(9):a=U(2.2,5.2);x=na+math.cos(a)*U(14.5,18);y=nb+math.sin(a)*U(11.5,14);(GH(x,y)<-.3) and boat(x,y,U(0,6),U(.9,1.3))
for s in(-1,0,1):x=na-11.5+s*1.5;y=nb-7.5-s*.2;pier((x,y),(x-1.0,y-3.2))
for i in range(5):boat(*px(U(70,230),U(700,860)),U(0,6),U(1,1.5))
# pit on Tudai side of the river
ptx,pty=px(470,950+20)
d=np.hypot((XX-ptx)/2.1,(YY-pty)/2.0)+W2*.05;Hh=np.where(d<1.35,Hh*sst(.8,1.35,d)+(-3.4+ .9*sst(0,1,d))*(1-sst(.72,1.0,d))+.9*(1-sst(.8,1.35,d))*sst(.72,1,d),Hh);q=addp(ptx+2.6,pty-.4,'d');q2=addp(ptx+1.9,pty+2.0,'m');EDG.append([q,q2]);r_=min((i for i in range(len(PINS)-2) if ZN[i]!=14),key=lambda i:math.dist(PINS[i][:2],PINS[q][:2]));EDG.append([q,r_])
PITMASK=1-sst(.95,1.3,d)
# ---------- terrain mesh ----------
ny,nx=Hh.shape;vs=np.stack([XX,YY,Hh],-1).reshape(-1,3).astype('f');i=np.arange(nx*ny).reshape(ny,nx);fa=np.stack([i[:-1,:-1],i[:-1,1:],i[1:,1:],i[1:,:-1]],-1).reshape(-1,4)
def bulk(name,v,f,ms):
    me=bpy.data.meshes.new(name);me.vertices.add(len(v));me.vertices.foreach_set('co',np.asarray(v,'f').ravel());k=f.shape[1];me.loops.add(f.size);me.loops.vertex_index if 0 else None;me.loops.foreach_set('vertex_index',f.ravel().astype('i'));me.polygons.add(len(f));me.polygons.foreach_set('loop_start',np.arange(0,f.size,k,dtype='i'));me.update(calc_edges=True)
    for m in ms:me.materials.append(M[m] if isinstance(m,str) else m)
    o=bpy.data.objects.new(name,me);col.objects.link(o);return me
gy_,gx_=np.gradient(Hh,ST);sl=np.hypot(gx_,gy_);v1=fbm(4,4,80);v2=fbm(1.2,3,90)
c=lambda *a:np.array(a,'f');cm=lambda a,b,w:a*(1-w[...,None])+b*w[...,None]
g=np.broadcast_to(c(.075,.095,.045),(ny,nx,3)).copy();g=cm(g,c(.12,.115,.055),np.clip(v1*1.6-.4,0,1));g=cm(g,c(.03,.055,.028),forest*.8);g=cm(g,c(.13,.092,.055),brown);g=cm(g,c(.36,.205,.10),desert);g=cm(g,c(.40,.46,.56),snow)
rk=sst(.9,2.3,sl+v2*1.1-.5);rc=cm(np.broadcast_to(c(.15,.14,.14),(ny,nx,3)),c(.17,.115,.075),brown);rc=cm(rc,c(.33,.17,.09),desert);g=cm(g,rc,rk*(1-.12*snow));tops=sst(7.6,9.4,Hh+v1*2.5)*(1-rk*.6);g=cm(g,c(.42,.47,.57),np.maximum(tops,0))
bch=(1-sst(.05,.42,Hh))*(Hh>-.6)*(1-snow);g=cm(g,c(.20,.17,.12),bch*.8);g=cm(g,c(.02,.012,.012),PITMASK)
g*=(.72+.56*v2)[...,None]
mt=bpy.data.materials.new('terr');mt.use_nodes=True;n=mt.node_tree.nodes;l=mt.node_tree.links;bs=n['Principled BSDF'];at=n.new('ShaderNodeVertexColor');at.layer_name='Col';ge=n.new('ShaderNodeNewGeometry');mp=n.new('ShaderNodeMapping');mp.inputs['Scale'].default_value=(.3,)*3;l.new(ge.outputs['Position'],mp.inputs[0])
tx_=n.new('ShaderNodeTexImage');tx_.image=img('rock_wall_08','diff','sRGB');tx_.projection='BOX';tx_.projection_blend=.4;l.new(mp.outputs[0],tx_.inputs[0]);bw=n.new('ShaderNodeRGBToBW');l.new(tx_.outputs[0],bw.inputs[0]);mr=n.new('ShaderNodeMapRange');mr.inputs[1].default_value=.05;mr.inputs[2].default_value=.45;mr.inputs[3].default_value=.65;mr.inputs[4].default_value=1.35;l.new(bw.outputs[0],mr.inputs[0])
mx=n.new('ShaderNodeMix');mx.data_type='RGBA';mx.blend_type='MULTIPLY';mx.inputs[0].default_value=1;l.new(at.outputs[0],mx.inputs[6]);l.new(mr.outputs[0],mx.inputs[7]);l.new(mx.outputs[2],bs.inputs['Base Color']);bs.inputs['Roughness'].default_value=.85;bp=n.new('ShaderNodeBump');bp.inputs['Distance'].default_value=.10;bp.inputs['Strength'].default_value=.9;nn=n.new('ShaderNodeTexNoise');nn.inputs['Scale'].default_value=1.3;nn.inputs['Detail'].default_value=9;nn.inputs['Roughness'].default_value=.68;l.new(ge.outputs['Position'],nn.inputs['Vector']);b2_=n.new('ShaderNodeBump');b2_.inputs['Distance'].default_value=.55;b2_.inputs['Strength'].default_value=.75;l.new(nn.outputs[0],b2_.inputs['Height']);l.new(b2_.outputs[0],bp.inputs['Normal']);l.new(bw.outputs[0],bp.inputs['Height']);l.new(bp.outputs[0],bs.inputs['Normal'])
me=bulk('terrain',vs,fa,[mt]);ca=me.color_attributes.new('Col','FLOAT_COLOR','POINT');ca.data.foreach_set('color',np.concatenate([g,np.ones((ny,nx,1))],-1).astype('f').ravel());me.polygons.foreach_set('use_smooth',np.ones(len(me.polygons),bool))
# water
wm_=bpy.data.materials.new('sea');wm_.use_nodes=True;n=wm_.node_tree.nodes;l=wm_.node_tree.links;bs=n['Principled BSDF'];bs.inputs['Base Color'].default_value=(.012,.035,.05,1);bs.inputs['Roughness'].default_value=.18;nz=n.new('ShaderNodeTexNoise');nz.inputs['Scale'].default_value=1.4;nz.inputs['Detail'].default_value=6;ge=n.new('ShaderNodeNewGeometry');l.new(ge.outputs['Position'],nz.inputs['Vector']);bp=n.new('ShaderNodeBump');bp.inputs['Distance'].default_value=.22;bp.inputs['Strength'].default_value=.7;l.new(nz.outputs[0],bp.inputs['Height']);l.new(bp.outputs[0],bs.inputs['Normal'])
hole=lambda x,y:np.hypot(x-ptx,y-pty)<3
k=2;wX=XX[::k,::k];wY=YY[::k,::k];sd=SD[::k,::k];hh=Hh[::k,::k];sh=wX.shape
f1=fbm(5,4,120)[::k,::k];f2=fbm(1.1,3,130)[::k,::k];n0=np.array([.010,.028,.042]);cc=np.broadcast_to(n0,(*sh,3))*(.45+1.3*f1[...,None]);cc=cm(cc,np.array([.03,.085,.09]),np.exp(-np.clip(-sd,0,9)/1.1)*.8);fo_=np.exp(-((np.clip(-sd,0,99)-.30-.35*f2)/.13)**2)*(f2>.38)+.6*np.exp(-((-sd-1.15-.5*f1)/.12)**2)*(f2>.5);cc=cm(cc,np.array([.42,.5,.55]),np.clip(fo_,0,1)*.75)
i=np.arange(wX.size).reshape(sh);wf=np.stack([i[:-1,:-1],i[:-1,1:],i[1:,1:],i[1:,:-1]],-1).reshape(-1,4);q=np.stack([wX,wY],-1).reshape(-1,2)[wf].mean(1);wf=wf[~(np.hypot(q[:,0]-ptx,q[:,1]-pty)<2.3)]
me=bulk('sea',np.stack([wX,wY,wX*0],-1).reshape(-1,3),wf,[wm_]);ca=me.color_attributes.new('Col','FLOAT_COLOR','POINT');ca.data.foreach_set('color',np.concatenate([cc,np.ones((*sh,1))],-1).astype('f').ravel());at=n.new('ShaderNodeVertexColor');at.layer_name='Col';l.new(at.outputs[0],bs.inputs['Base Color']);bp.inputs['Distance'].default_value=.4
# ---------- forests (merged) ----------
def cone(n,r,z0,z1):
    a=np.arange(n)*2*np.pi/n;v=np.concatenate([np.stack([np.cos(a)*r,np.sin(a)*r,a*0+z0],-1),[[0,0,z1]]]);f=np.array([[i,(i+1)%n,n] for i in range(n)]);return v,f
def proto(parts):
    V_,F_,o=[],[],0
    for v,f in parts:V_.append(v);F_.append(f+o);o+=len(v)
    return np.concatenate(V_),np.concatenate(F_)
def star(n,r,z0,z1,tw):
    a=np.arange(n)*2*np.pi/n+tw;q=np.where(np.arange(n)%2,r*.62,r);v=np.concatenate([np.stack([np.cos(a)*q,np.sin(a)*q,z0+(np.arange(n)%2)*.05],-1),[[0,0,z1]]]);return v,np.array([[i,(i+1)%n,n] for i in range(n)])
pine=proto([star(14,.37-.062*i,.08+.2*i,.42+.225*i,i*.4) for i in range(5)])
def blob():
    r=np.random.default_rng(3);v=[];t=(1+5**.5)/2
    p=np.array([[-1,t,0],[1,t,0],[-1,-t,0],[1,-t,0],[0,-1,t],[0,1,t],[0,-1,-t],[0,1,-t],[t,0,-1],[t,0,1],[-t,0,-1],[-t,0,1]],float);p/=np.linalg.norm(p[0]);f=np.array([[0,11,5],[0,5,1],[0,1,7],[0,7,10],[0,10,11],[1,5,9],[5,11,4],[11,10,2],[10,7,6],[7,1,8],[3,9,4],[3,4,2],[3,2,6],[3,6,8],[3,8,9],[4,9,5],[2,4,11],[6,2,10],[8,6,7],[9,8,1]])
    cards=[]
    for i in range(46):
        u=r.normal(size=3);u/=np.linalg.norm(u);u[2]=abs(u[2])*.9-.15;c0=u*[.40,.40,.33]+[0,0,.55];w=r.normal(size=3);e1=np.cross(u,w);e1/=np.linalg.norm(e1);e2=np.cross(u,e1)+u*.5;q=np.array([c0-e1*.1,c0-e2*.07,c0+e1*.1,c0+e2*.09]);cards.append((q,np.array([[0,1,2],[0,2,3]])))
    return proto(cards+[(p*s*.92+o,f) for s,o in[(.32,(0,0,.6)),(.24,(.22,.05,.5)),(.25,(-.2,.1,.52)),(.2,(.05,-.18,.72))]])
RP=np.array([q for s in WR for q in s]);PP=np.array([p[:2] for p in PINS])
def forest_mesh(name,pr,pts,s,mats):
    v,f=pr;N_=len(pts);a=rg.random(N_)*6.28;c_,s_=np.cos(a),np.sin(a);out=np.empty((N_,len(v),3),'f');sx=s*(.85+.3*rg.random(N_));out[...,0]=(v[:,0]*c_[:,None]-v[:,1]*s_[:,None])*sx[:,None]+pts[:,0:1];out[...,1]=(v[:,0]*s_[:,None]+v[:,1]*c_[:,None])*sx[:,None]+pts[:,1:2];out[...,2]=v[:,2]*(s*(.85+.4*rg.random(N_)))[:,None]+pts[:,2:3]-.08
    F=(f[None]+(np.arange(N_)*len(v))[:,None,None]).reshape(-1,3);me=bulk(name,out.reshape(-1,3),F,mats)
    if len(mats)>1:me.polygons.foreach_set('material_index',np.repeat(rg.integers(0,len(mats),N_),len(f)).astype('i'))
n=230000;qx=rg.uniform(GX0+1,GX1-1,n);qy=rg.uniform(GY0+1,GY1-1,n);ix=((qx-GX0)/ST).astype(int);iy=((qy-GY0)/ST).astype(int)
h=Hh[iy,ix];ok=(h>.22)&(sl[iy,ix]<1.1)&(h<4.5)&(PITMASK[iy,ix]<.02)&(dr[iy,ix]>1.0)
for k,(cx,cy,rx,ry) in CITY.items():
    if k=='va':continue
    e=np.hypot((qx-cx)/rx,(qy-cy-(1.3 if k=='lt' else 0))/ry);ok&=e>(1.07 if k!='lu' else .92)
def far(P_,r):
    o=np.ones(n,bool)
    for i in range(0,len(P_),1):o&=(np.abs(qx-P_[i,0])>r)|(qy-P_[i,1]>r)|(qy-P_[i,1]<-r-.65)
    return o
ok&=far(RP[::2],.62)&far(PP,.75)
for v,r in((V,3.1),(px(280,640),2.0),(px(585,480),1.7),(px(330,560),1.7),(px(455,1000),1.5)):ok&=np.hypot(qx-v[0],qy-v[1])>r
dens=.10+.62*sst(.47,.62,v1[iy,ix]);dens=np.maximum(dens,forest[iy,ix]*.95);dens*=(1-desert[iy,ix]);dens=np.where(brown[iy,ix]>.5,dens*.55,dens);dens*=np.where(land[iy,ix]>.6,1,np.where(nk[iy,ix]>.6,.55,.12));ok&=rg.random(n)<dens*.62
Z=np.stack([qx,qy,h],-1);sn=snow[iy,ix]>.5;fo=(forest[iy,ix]>.4);br_=rg.random(n)<np.where(fo,.6,.4)
s0=.62+.5*rg.random(n);M['tsn']=flat('tsn',(.33,.38,.45),.9)
for nm,msk,pr,ms in[('pines',ok&~sn&~br_,pine,['tree','tree2']),('snowp',ok&sn,pine,['tsn','tree']),('broad',ok&~sn&br_,blob(),['leaf1','leaf2','tree2'])]:forest_mesh(nm,pr,Z[msk],s0[msk]*(1.15 if nm=='broad' else 1),ms);print(nm,msk.sum())
# ---------- lights, sky, camera ----------
for i in range(7):lamp(ptx+math.cos(i*.9)*2.5,pty+math.sin(i*.9)*2.3,1.0,8)
lamp(ptx,pty,-1.6,60,(.75,.08,.10),.3)
fb=B()
for x,y,z,e,c_,r in LT:
    if c_[0]==1:fb.cyl((x,y,z-.03),.03,.006,.1,'fire',5)
    l=bpy.data.lights.new('l','POINT');l.energy=e*1.35*(.45 if snow[int((y-GY0)/ST),int((x-GX0)/ST)]>.5 else 1);l.color=c_;l.shadow_soft_size=r;o=bpy.data.objects.new('l',l);o.location=(x,y,z+.05);col.objects.link(o)
OFF[:]=[0,0,0];fb.ob('fires');print('lamps',len(LT))
wd=bpy.data.worlds.new('w');sc.world=wd;wd.use_nodes=True;bg=wd.node_tree.nodes['Background'];bg.inputs[0].default_value=(.10,.15,.24,1);bg.inputs[1].default_value=.8
s=bpy.data.lights.new('moon','SUN');s.energy=3.7;s.color=(.6,.74,1);s.angle=.02;o=bpy.data.objects.new('moon',s);o.rotation_euler=(math.radians(56),0,math.radians(-62));col.objects.link(o)
cam=bpy.data.cameras.new('c');cam.type='ORTHO';co=bpy.data.objects.new('c',cam);col.objects.link(co);sc.camera=co;co.rotation_euler=(math.pi/2-EL,0,0)
crop=[float(v) for v in sys.argv[4].split(',')] if len(sys.argv)>4 else [0,2,86,1.5]
co.location=Vector((crop[0],crop[1],1))+co.rotation_euler.to_matrix()@Vector((0,0,150));cam.clip_end=400;cam.ortho_scale=crop[2];cam.sensor_fit='HORIZONTAL';sc.render.resolution_x=W;sc.render.resolution_y=int(W*crop[3])
bpy.context.view_layer.update()
pj=lambda x,y,z:(lambda v:(v.x,1-v.y))(world_to_camera_view(sc,co,Vector((x,y,z))))
NB=[set() for _ in PINS]
for a_,b_ in EDG:
    if a_!=b_:NB[a_].add(b_);NB[b_].add(a_)
st=next(i for i,p in enumerate(PINS) if p[2]=='s');dd={st:0};q=[st]
while q:
    x=q.pop(0)
    for y in NB[x]:
        if y not in dd:dd[y]=dd[x]+1;q.append(y)
cl=[(i,j,round(math.dist(PINS[i][:2],PINS[j][:2]),2)) for i in range(len(PINS)) for j in range(i) if math.dist(PINS[i][:2],PINS[j][:2])<.85]
print('pins',len(PINS),'reach',len(dd),'boss',dd.get(53),'far',max(dd.values()),'tooclose',cl,'lost',[(i,[round(v,1) for v in PINS[i][:2]]) for i in range(len(PINS)) if i not in dd])
json.dump(dict(pins=[[*[round(v,5) for v in pj(p[0],p[1],p[3] if len(p)>3 else max(GH(p[0],p[1]),0)+.08)],p[2],z] for p,z in zip(PINS,ZN)],edges=sorted({tuple(sorted(e)) for e in EDG if e[0]!=e[1]})),open(OUT+'.json','w'))
if SPP==0:sys.exit()
sc.render.engine='CYCLES';cy_=sc.cycles;cy_.samples=SPP;cy_.use_denoising=True;cy_.max_bounces=3;cy_.use_light_tree=True;cy_.sample_clamp_indirect=3
sc.view_settings.view_transform='AgX';sc.view_settings.look='AgX - Medium High Contrast';sc.view_settings.exposure=.6;sc.render.image_settings.file_format='PNG';sc.render.filepath=OUT+'.png'
if os.environ.get('TILES'):   # เรนเดอร์เป็นแผ่น 8x12 มีขอบเผื่อ 48px
    TP,MG=860,48;sc.render.use_persistent_data=True;sc.render.resolution_x=sc.render.resolution_y=TP+2*MG;u=crop[2]/8;cam.ortho_scale=u*(TP+2*MG)/TP;c0=co.location.copy();up=co.rotation_euler.to_matrix()@Vector((0,1,0));os.makedirs(OUT,exist_ok=True)
    for r in range(12):
        for k in range(8):
            f_=f'{OUT}/{r}-{k}.png'
            if os.path.exists(f_):continue
            co.location=c0+Vector(((k-3.5)*u,0,0))+up*((5.5-r)*u);sc.render.filepath=f_;bpy.ops.render.render(write_still=True)
else:bpy.ops.render.render(write_still=True)
