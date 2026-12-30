import bpy,bmesh,json,math,random,sys,os
from mathutils import Vector,Matrix
from bpy_extras.object_utils import world_to_camera_view
D=os.path.dirname(os.path.abspath(__file__));W=int(sys.argv[1]);SPP=int(sys.argv[2]);OUT=sys.argv[3]
random.seed(7);R=random.random;U=random.uniform
bpy.ops.wm.read_factory_settings(use_empty=True);sc=bpy.context.scene;col=sc.collection
T=json.load(open(D+'/town.json'));N=55
P=[[-(p[0]-1130)/100,(p[1]-1200)/100,p[2]] for p in T['pins'][:N]]
for p in P[1:]:
    w=(abs(p[0]/10.9)**2.4+abs((p[1]-1.3)/9.6)**2.4)**(1/2.4)
    if w>.9:p[0]*=.9/w;p[1]=1.3+(p[1]-1.3)*.9/w
P[53][:2]=[0,2.35]
P[21][:2]=[0,-.6]
ROADS=[r for r in T['roads'] if r[0]<53 and r[1]<53]+[[29,53],[30,53]]
ss=lambda a,b,x:(lambda t:t*t*(3-2*t))(max(0,min(1,(x-a)/(b-a))))
CX,CY=0,5.4
def H(x,y):
    h=1.0*ss(-7,5,y)+.05*math.sin(x*1.3+y*.7)+.04*math.sin(y*1.9-x*.5)
    d=math.hypot((x-CX)/3.5,(y-CY)/2.7);h+=1.5*(1-ss(.72,1.12,d))
    return h
def wallr(x,y): return (abs(x/10.9)**2.4+abs((y-1.3)/9.6)**2.4)**(1/2.4)
def segd(px,py,a,b):
    ax,ay=a;bx,by=b;dx,dy=bx-ax,by-ay;t=max(0,min(1,((px-ax)*dx+(py-ay)*dy)/(dx*dx+dy*dy+1e-9)));return math.hypot(px-ax-t*dx,py-ay-t*dy),math.atan2(dy,dx)
# curved roads
CUR=[]
for i,(a,b) in enumerate(ROADS):
    A,B=Vector(P[a][:2]),Vector(P[b][:2]);d=B-A;n=Vector((-d.y,d.x));k=[.1,-.12,.06,-.05,.14][i%5]
    C=(A+B)/2+n*k;CUR.append([((1-t)**2*A+2*t*(1-t)*C+t*t*B) for t in [j/12 for j in range(13)]])
SEG=[((c[j].x,c[j].y),(c[j+1].x,c[j+1].y)) for c in CUR for j in range(12)]
SEG+=[((0,2.35),(0,3.2)),((0,-8.5),(0,-20))]
def rd(x,y):
    b=(99,0)
    for s in SEG:
        if abs(s[0][0]-x)<2.5 and abs(s[0][1]-y)<2.5 or abs(s[0][1]-s[1][1])>2:
            q=segd(x,y,*s)
            if q[0]<b[0]:b=q
    return b
# materials
def img(n,m,cs):
    i=bpy.data.images.load(f'{D}/tex/{n}_{m}.jpg',check_existing=True);i.colorspace_settings.name=cs;return i
def mat(name,tex,scale,tint=(1,1,1),bri=1,wet=0,bump=.6,varr=.25,sat=1):
    m=bpy.data.materials.new(name);m.use_nodes=True;n=m.node_tree.nodes;l=m.node_tree.links;b=n['Principled BSDF']
    g=n.new('ShaderNodeNewGeometry');mp=n.new('ShaderNodeMapping');mp.inputs['Scale'].default_value=(scale,)*3;l.new(g.outputs['Position'],mp.inputs[0])
    def t(k,cs):
        x=n.new('ShaderNodeTexImage');x.image=img(tex,k,cs);x.projection='BOX';x.projection_blend=.3;l.new(mp.outputs[0],x.inputs[0]);return x
    c=t('diff','sRGB');hs=n.new('ShaderNodeHueSaturation');hs.inputs['Saturation'].default_value=sat;hs.inputs['Value'].default_value=bri;l.new(c.outputs[0],hs.inputs['Color'])
    mx=n.new('ShaderNodeMix');mx.data_type='RGBA';mx.blend_type='MULTIPLY';mx.inputs[0].default_value=1;l.new(hs.outputs[0],mx.inputs[6]);mx.inputs[7].default_value=(*tint,1)
    oi=n.new('ShaderNodeObjectInfo');ra=n.new('ShaderNodeMapRange');ra.inputs[3].default_value=1-varr;ra.inputs[4].default_value=1+varr;l.new(oi.outputs['Random'],ra.inputs[0])
    m2=n.new('ShaderNodeMix');m2.data_type='RGBA';m2.blend_type='MULTIPLY';m2.inputs[0].default_value=1;l.new(mx.outputs[2],m2.inputs[6]);l.new(ra.outputs[0],m2.inputs[7]);l.new(m2.outputs[2],b.inputs['Base Color'])
    r=t('rough','Non-Color');rr=n.new('ShaderNodeMapRange');rr.inputs[3].default_value=.45-.35*wet;rr.inputs[4].default_value=1-.5*wet;l.new(r.outputs[0],rr.inputs[0]);l.new(rr.outputs[0],b.inputs['Roughness'])
    bp=n.new('ShaderNodeBump');bp.inputs['Strength'].default_value=bump;bp.inputs['Distance'].default_value=.03;l.new(c.outputs[0],bp.inputs['Height']);l.new(bp.outputs[0],b.inputs['Normal']);return m
def flat(name,c,r=.6,me=0,em=0):
    m=bpy.data.materials.new(name);m.use_nodes=True;b=m.node_tree.nodes['Principled BSDF'];b.inputs['Base Color'].default_value=(*c,1);b.inputs['Roughness'].default_value=r;b.inputs['Metallic'].default_value=me
    if em:b.inputs['Emission Color'].default_value=(*c,1);b.inputs['Emission Strength'].default_value=em
    return m
M=dict(stone=mat('stone','castle_wall_slates',.9,(.95,.93,.9),1.0,.35,.8,.12,.5),pale=mat('pale','castle_wall_slates',.7,(1,.95,.86),1.75,.3,.7,.06,.45),plaster=mat('plaster','plastered_stone_wall',1.3,(.9,.82,.72),.85,.2,.6,.35,.7),
 roof=mat('roof','roof_slates_02',1.5,(.55,.5,.52),.75,.75,1,.45,.7),roofr=mat('roofr','roof_slates_02',1.5,(.75,.42,.33),.75,.7,1,.35,.9),gold=mat('gold','roof_slates_02',1.2,(1,.68,.25),1.15,.8,.9,.06,1),
 cob=mat('cob','cobblestone_floor_08',.75,(.95,.88,.8),.95,.85,1,0,.6),ground=mat('ground','forrest_ground_01',.4,(.45,.5,.42),.5,.45,1,0,.6),rock=mat('rock','rock_wall_08',.35,(.7,.7,.72),.8,.5,1,0,.4),
 wood=flat('wood',(.035,.022,.014)),dark=flat('dark',(.01,.01,.012),.4),win=flat('win',(1,.42,.12),.5,0,9),fire=flat('fire',(1,.33,.06),.5,0,60),tree=flat('tree',(.03,.05,.04),.9),tree2=flat('tree2',(.045,.055,.035),.9),
 ban=flat('ban',(.16,.012,.015),.8),au=flat('au',(.9,.55,.12),.3,1),water=flat('water',(.02,.04,.05),.05),cl1=flat('cl1',(.25,.03,.03),.8),cl2=flat('cl2',(.3,.25,.16),.8),cl3=flat('cl3',(.04,.09,.12),.8))
MK=list(M)
class B:
    def __init__(s):s.bm=bmesh.new()
    def f(s,vs,m):
        try:q=s.bm.faces.new([s.bm.verts.new(v) for v in vs]);q.material_index=MK.index(m)
        except ValueError:pass
    def box(s,c,d,m,rot=0,top=None):
        x,y,z=d[0]/2,d[1]/2,d[2];t=top if top is not None else 1;cs,sn=math.cos(rot),math.sin(rot)
        v=[(c[0]+a*cs-b*sn,c[1]+a*sn+b*cs,c[2]+e) for a,b,e in[(-x,-y,0),(x,-y,0),(x,y,0),(-x,y,0),(-x*t,-y*t,z),(x*t,-y*t,z),(x*t,y*t,z),(-x*t,y*t,z)]]
        for q in((0,1,5,4),(1,2,6,5),(2,3,7,6),(3,0,4,7),(4,5,6,7),(3,2,1,0)):s.f([v[i] for i in q],m)
    def cyl(s,c,r0,r1,h,m,n=16,cap=True):
        p=[(math.cos(i*2*math.pi/n),math.sin(i*2*math.pi/n)) for i in range(n)]
        for i in range(n):
            a,b=p[i],p[(i+1)%n];lo=[(c[0]+a[0]*r0,c[1]+a[1]*r0,c[2]),(c[0]+b[0]*r0,c[1]+b[1]*r0,c[2])]
            s.f(lo+([(c[0]+b[0]*r1,c[1]+b[1]*r1,c[2]+h),(c[0]+a[0]*r1,c[1]+a[1]*r1,c[2]+h)] if r1>.001 else [(c[0],c[1],c[2]+h)]),m)
        if cap and r1>.001:s.f([(c[0]+a*r1,c[1]+b*r1,c[2]+h) for a,b in p],m)
    def ob(s,name,loc=(0,0,0),rz=0,sc_=1):
        me=bpy.data.meshes.new(name);bmesh.ops.recalc_face_normals(s.bm,faces=s.bm.faces);s.bm.to_mesh(me)
        for k in MK:me.materials.append(M[k])
        return inst(me,loc,rz,sc_)
    def mesh(s,name):
        me=bpy.data.meshes.new(name);bmesh.ops.recalc_face_normals(s.bm,faces=s.bm.faces);s.bm.to_mesh(me)
        for k in MK:me.materials.append(M[k])
        return me
def inst(me,loc,rz=0,s=1):
    o=bpy.data.objects.new(me.name,me);o.location=loc;o.rotation_euler=(0,0,rz);o.scale=(s,)*3 if not isinstance(s,tuple) else s;col.objects.link(o);return o
LT=[]
def lamp(x,y,z,e=9,c=(1,.45,.16),r=.05):LT.append((x,y,z,e,c,r))
# terrain
b=B();n=230;S=44
vs=[[b.bm.verts.new((x,y,H(x,y)-(0 if wallr(x,y)<1.02 else .25))) for x in[-S/2+S*i/n for i in range(n+1)]] for y in[-18+S*j/n for j in range(n+1)]]
for j in range(n):
    for i in range(n):
        q=b.bm.faces.new((vs[j][i],vs[j][i+1],vs[j+1][i+1],vs[j+1][i]));c=q.calc_center_median();q.smooth=True
        sl=q.normal.z if q.normal.length else 1;q.normal_update();q.material_index=MK.index('rock' if q.normal.z<.8 else 'ground')
b.ob('ter')
# roads strips
def strip(pts,w,m,dz):
    b=B();pr=None
    for i,p in enumerate(pts):
        a=pts[max(0,i-1)];c=pts[min(len(pts)-1,i+1)];d=(Vector(c)-Vector(a)).normalized();nx,ny=-d.y,d.x;row=[(p[0]+nx*w*k,p[1]+ny*w*k,H(p[0]+nx*w*k,p[1]+ny*w*k)+dz) for k in(-1,-.5,0,.5,1)]
        if pr:
            for k in range(4):b.f([pr[k],pr[k+1],row[k+1],row[k]],m)
        pr=row
    b.ob('road')
for i,c in enumerate(CUR):strip([(p.x,p.y) for p in c],.27,'cob',.035+i*.0002)
strip([(0,-8.4-i*.4) for i in range(28)],.32,'cob',.02);strip([(0,2.2+i*.12) for i in range(12)],.4,'cob',.05)
def disc(x,y,r,m,dz):
    b=B();q=24
    for k in range(4):
        for i in range(q):
            a,c=i*2*math.pi/q,(i+1)*2*math.pi/q;f=lambda a,rr:(x+math.cos(a)*rr,y+math.sin(a)*rr,H(x+math.cos(a)*rr,y+math.sin(a)*rr)+dz);b.f([f(a,r*k/4),f(a,r*(k+1)/4),f(c,r*(k+1)/4),f(c,r*k/4)] if k else [f(a,r/4),f(c,r/4),f(0,0)],m)
    b.ob('disc')
MKT=(0,-1.95);disc(*MKT,1.15,'cob',.05);disc(0,2.5,.7,'cob',.055)
# house prototypes
def house(w,d,h,rf,lit,style,ch=True):
    b=B();wm='stone' if style==1 else 'plaster'
    b.box((0,0,-.4),(w,d,h+.4),wm);r=rf*d;ov=.045
    y=d/2+ov;x=w/2+ov;z=h-.03;rm='roofr' if style==2 else 'roof';t=.03
    for s in(-1,1):
        b.f([(-x,s*y,z-.03),(x,s*y,z-.03),(x,0,h+r),(-x,0,h+r)],rm);b.f([(-x,s*y,z-.03-t),(x,s*y,z-.03-t),(x,s*y,z-.03),(-x,s*y,z-.03)],'wood')
        b.f([(s*w/2,-d/2,h),(s*w/2,d/2,h),(s*w/2,0,h+r*.97)],wm)
        for k in(-1,1):
            b.f([(s*x,k*y,z-.05),(s*x,0,h+r-.02),(s*x,0,h+r-.06),(s*x,k*y,z-.09)],'wood')
    if style!=1:
        for sx in(-1,1):
            for sy in(-1,1):b.box((sx*w/2,sy*d/2,-.1),(.03,.03,h+.1),'wood')
        for sy in(-1,1):
            b.box((0,sy*d/2,h*.5),(w,.022,.025),'wood')
            for k in(-.25,.25):b.box((k*w,sy*d/2,h*.5),(.02,.022,h*.5),'wood')
        for sx in(-1,1):b.box((sx*w/2,0,h*.5),(.022,d,.025),'wood');b.box((sx*w/2,0,h),(.022,.022,r*.9),'wood')
    q=0
    for lv in range(1,3 if h>.42 else 2):
        zz=h*(.68 if lv==2 else (.25 if h>.42 else .5))
        for sy in(-1,1):
            for k in(-.36,0,.36):
                if sy<0 and lv==1 and k==0:b.box((0,sy*d/2,-.05),(.085,.02,.21),'wood');continue
                q+=1;b.box((k*w,sy*d/2,zz),(.055,.016,.075),'win' if (q*7+lit*5)%9<lit else 'dark')
        for sx in(-1,1):q+=1;b.box((sx*w/2,d*.22,zz),(.016,.05,.075),'win' if (q*5+lit*3)%9<lit else 'dark')
    if ch:b.box((w*.28,d*.14,h),(.07,.07,r+.1),'stone')
    return b.mesh('h')
HP=[(w,d,h,house(w,d,h,rf,l,st)) for w,d,h,rf,l,st in[(.62,.42,.34,.75,2,0),(.5,.4,.5,.85,3,0),(.72,.44,.46,.8,2,0),(.46,.36,.3,.8,1,1),(.6,.4,.36,.8,3,2),(.52,.42,.54,.9,2,2),(.8,.46,.36,.75,1,1),(.44,.38,.44,.95,0,0),(.66,.4,.5,.8,0,2)]]
EL=math.radians(50);COT=1/math.tan(EL)
used=[];PINR=[(p[0],p[1]) for p in P]
def free(x,y,r,h=0,gap=.3):
    if rd(x,y)[0]<r+gap:return False
    for k in(.5,1):
        if h and rd(x,y+h*COT*k)[0]<.12:return False
    if math.hypot((x-CX)/3.55,(y-CY)/2.9)<1.05:return False
    if math.hypot(x-MKT[0],y-MKT[1])<1.15+r:return False
    return all((x-a)**2+(y-b)**2>(r+c)**2*.72 for a,b,c in used)
def big(x,y,r):used.append((x,y,r))
# landmarks
def church(x,y,rz):
    b=B();b.box((0,0,-.4),(1.25,.6,1.0),'pale')
    for s in(-1,1):b.f([(-.66,s*.36,.57),(.66,s*.36,.57),(.66,0,1.12),(-.66,0,1.12)],'roof');b.f([(s*.625,-.3,.6),(s*.625,.3,.6),(s*.625,0,1.1)],'pale')
    b.box((-.72,0,-.4),(.42,.42,1.85),'pale');b.cyl((-.72,0,1.45),.31,0,1.0,'roof',4+4)
    b.box((-.72,0,2.4),(.02,.02,.2),'au');b.box((-.72,0,2.5),(.1,.02,.02),'au')
    for s in(-1,1):
        for k in(-.3,0,.3,.52):b.box((k,s*.3,.12),(.08,.02,.32),'win')
    b.box((-.72,-.21,.95),(.12,.02,.24),'win');b.box((-.72,-.21,-.05),(.16,.03,.32),'wood');b.ob('church',(x,y,H(x,y)),rz)
church(-7.35,-3.95+.2,0);big(-7.35,-3.8,.8);lamp(-8.1,-4.35,H(-8,-4.3)+.5,14)
def bar(x,y,rz,name):
    me=house(1.15,.72,.62,.7,8,0 if name else 2);inst(me,(x,y,H(x,y)),rz);big(x,y,.72);lamp(x+.3,y-.6,H(x,y)+.35,22);lamp(x-.35,y-.6,H(x,y)+.35,12)
bar(3.05,-7.55,0,0);bar(-5.55,3.55,0,1)
# market
b=B()
for r0,h,z in((.34,.16,0),(.16,.42,0)):b.cyl((0,0,z-.2),r0,r0*.95,h+.2,'pale',20)
b.cyl((0,0,.165),.29,.29,.004,'water',20);b.cyl((0,0,.42),.2,.22,.05,'pale',16);b.cyl((0,0,.46),.05,.03,.35,'au',8);b.ob('fount',(*MKT,H(*MKT)+.05))
used.append((*MKT,.6))
for i in range(13):
    a=i*2*math.pi/13+.2;r=.86;x,y=MKT[0]+math.cos(a)*r,MKT[1]+math.sin(a)*r
    if rd(x,y)[0]<.28:continue
    b=B();c=['cl1','cl2','cl3'][i%3]
    for sx in(-1,1):
        for sy in(-1,1):b.box((sx*.15,sy*.1,0),(.015,.015,.27),'wood')
    b.box((0,0,.02),(.28,.16,.1),'wood');b.f([(-.19,-.15,.24),(.19,-.15,.24),(.19,.13,.36),(-.19,.13,.36)],c);b.ob('st',(x,y,H(x,y)+.05),a+math.pi/2);lamp(x,y-.05,H(x,y)+.25,3.2,(1,.5,.2),.02)
# cemetery: original (250,1700) -> right side
GX,GY=8.75,4.6
b=B()
for i in range(70):
    x,y=GX+U(-.95,.95),GY+U(-2.1,1.9)
    if rd(x,y)[0]<.4 or wallr(x,y)>.93:continue
    z=H(x,y)
    if i%3:b.box((x,y,z-.05),(.09,.03,.18),'stone',U(-.2,.2),.85)
    else:b.box((x,y,z-.05),(.025,.025,.27),'stone');b.box((x,y,z+.12),(.12,.025,.03),'stone')
b.ob('grave');used.append((GX,GY-1.2,1));used.append((GX,GY,1));used.append((GX,GY+1.2,1))
lamp(GX-.2,GY,H(GX,GY)+.4,5,(.45,.65,1))
# city wall
def crenel(b,x,y,z,w,d,rot,m='stone',s=.11):
    n=max(2,int(w/(s*1.9)))
    for i in range(n):
        t=(i+.5)/n*w-w/2
        for k in(-1,1):
            b.box((x+math.cos(rot)*t-math.sin(rot)*k*(d/2-.03),y+math.sin(rot)*t+math.cos(rot)*k*(d/2-.03),z),(s,.06,.1),m,rot)
def tower(b,x,y,z,r,h,roof=None,m='stone',rm='roof',n=16,lit=1):
    b.cyl((x,y,z-1),r*1.08,r,h+1,m,n);b.cyl((x,y,z+h),r,r*1.2,.1,m,n);b.cyl((x,y,z+h+.1),r*1.2,r*1.2,.1,m,n)
    q=max(8,int(r*2*math.pi/.17))
    for i in range(q):
        a=i*2*math.pi/q;b.box((x+math.cos(a)*r*1.14,y+math.sin(a)*r*1.14,z+h+.2),(.07,.08,.1),m,a)
    if roof:b.cyl((x,y,z+h+.2),r*.98,r*.98,.16,m,n);b.cyl((x,y,z+h+.34),r*1.18,0,roof,rm,n);b.box((x,y,z+h+.3+roof),(.018,.018,.22),'au')
    for k in range(lit):
        a=-math.pi/2+U(-.7,.7);zz=z+h*(.45+.4*k/max(1,lit));b.box((x+math.cos(a)*r*1.0,y+math.sin(a)*r*1.0,zz),(.03,.05,.13),'win',a)
b=B();q=300;pts=[]
for i in range(q):
    a=-math.pi/2+i*2*math.pi/q;c,s=math.cos(a),math.sin(a);k=1/((abs(c/10.9)**2.4+abs(s/9.6)**2.4)**(1/2.4));pts.append((c*k,1.3+s*k))
L=0;tw=0
for i in range(q):
    a,c=pts[i],pts[(i+1)%q];mx,my=(a[0]+c[0])/2,(a[1]+c[1])/2;l=math.hypot(c[0]-a[0],c[1]-a[1]);an=math.atan2(c[1]-a[1],c[0]-a[0])
    if abs(mx)<.55 and my<0:continue
    z=H(mx,my);b.box((mx,my,z-1),(l*1.03,.3,1.72),'stone',an);crenel(b,mx,my,z+.72,l,.3,an)
    L+=l
    if L>3.1:L=0;tower(b,mx,my,z,.33,1.1,.75 if tw%2 else None,lit=1);tw+=1;(tw%2==0) and lamp(mx*.96,1.3+(my-1.3)*.96,z+.9,7)
gy=-8.3;z=H(0,gy)
for s in(-1,1):tower(b,s*.78,gy,z,.42,1.5,.95,lit=2);lamp(s*.36,gy-.42,z+.5,12);lamp(s*.36,gy+.42,z+.5,12)
b.box((0,gy,z+.62),(1.2,.5,.55),'stone');crenel(b,0,gy,z+1.17,1.2,.5,0)
for s in(-1,1):b.box((s*.42,gy,z-.5),(.3,.5,1.15),'stone')
b.box((0,gy,z+.4),(.6,.06,.25),'wood');b.box((0,gy-.27,z+.68),(.26,.02,.42),'ban');b.cyl((0,gy-.29,z+.86),.07,.07,.02,'au',12)
b.ob('wall')
# castle
b=B();cz=H(CX,CY);PL='pale'
def keep(x,y,w,d,h,roof=None,z0=cz,cr=.12):
    b.box((x,y,z0-1.6),(w,d,h+1.6),PL);b.box((x,y,z0+h),(w+.12,d+.12,.09),PL);crenel(b,x,y,z0+h+.09,w+.12,d+.12,0,PL,cr);crenel(b,x,y,z0+h+.09,d+.12,w+.12,math.pi/2,PL,cr)
    if roof:
        b.box((x,y,z0+h),(w*.8,d*.8,.22),PL);X,Y,Z=w*.44,d*.44,z0+h+.2
        for s in(-1,1):b.f([(x-X,y+s*Y,Z),(x+X,y+s*Y,Z),(x+X*.6,y,Z+roof),(x-X*.6,y,Z+roof)],'gold');b.f([(x+s*X,y-Y,Z),(x+s*X,y+Y,Z),(x+s*X*.6,y,Z+roof)],'gold')
def wins(x,y,w,z,h,nx,nz,p=.55,s=(.06,.14)):
    for i in range(nx):
        for j in range(nz):
            xx=x+((i+.5)/nx-.5)*w;zz=z+(j+.5)*h/nz;b.box((xx,y,zz),(s[0],.03,s[1]),'win' if R()<p else 'dark')
fy=CY-2.0
# curtain
for (x0,y0,x1,y1) in[(-2.7,fy,-.55,fy),(.55,fy,2.7,fy),(-2.7,fy,-2.95,CY+1.6),(2.7,fy,2.95,CY+1.6),(-2.95,CY+1.6,2.95,CY+1.6)]:
    l=math.hypot(x1-x0,y1-y0);an=math.atan2(y1-y0,x1-x0);mx,my=(x0+x1)/2,(y0+y1)/2;b.box((mx,my,cz-1.8),(l,.3,2.75),PL,an);crenel(b,mx,my,cz+.95,l,.36,an,PL)
wins(-1.65,fy-.15,1.7,cz+.25,.4,5,1,.5);wins(1.65,fy-.15,1.7,cz+.25,.4,5,1,.5)
for x,y,r,h,ro in[(-2.75,fy,.46,1.6,1.1),(2.75,fy,.46,1.6,1.1),(-2.95,CY+1.6,.44,2.0,1.2),(2.95,CY+1.6,.44,2.0,1.2),(-.72,fy-.12,.38,1.75,1.05),(.72,fy-.12,.38,1.75,1.05)]:tower(b,x,y,cz-.4 if y<CY else cz,r,h+.4 if y<CY else h,ro,PL,'gold',18,2)
b.box((0,fy,cz-1.8),(1.2,.4,3.1),PL);crenel(b,0,fy,cz+1.3,1.2,.44,0,PL)
b.box((0,fy-.205,cz-1.55),(.5,.03,.85),'wood');b.cyl((0,fy-.2,cz-.7),.25,.25,.001,'wood')
keep(0,CY+.35,2.5,1.7,2.3,None);wins(0,CY-.5,2.2,cz+1.05,1.1,8,2,.6)
keep(0,CY+.55,1.35,1.1,3.7,.8);wins(0,CY,1.1,cz+2.6,.95,4,2,.7)
keep(-1.75,CY+.2,.9,1.2,1.7,.55);keep(1.75,CY+.2,.9,1.2,1.7,.55);wins(-1.75,CY-.4,.7,cz+.9,.7,3,1,.7);wins(1.75,CY-.4,.7,cz+.9,.7,3,1,.7)
for x,y,r,h,ro in[(-1.25,CY-.5,.32,3.1,1.25),(1.25,CY-.5,.32,3.1,1.25),(-1.25,CY+1.2,.34,3.7,1.35),(1.25,CY+1.2,.34,3.7,1.35),(-.68,CY,.2,4.35,.95),(.68,CY,.2,4.35,.95),(0,CY+1.0,.42,5.3,1.9)]:tower(b,x,y,cz,r,h,ro,PL,'gold',18,3)
# sun emblem + banners
b2=B()
b2.cyl((0,0,0),.2,.2,.04,'au',24)
for i in range(16):
    a=i*2*math.pi/16;c,s=math.cos(a),math.sin(a);l=.36 if i%2 else .3;b2.f([(c*.22-s*.035,s*.22+c*.035,.02),(c*.22+s*.035,s*.22-c*.035,.02),(c*l,s*l,.02)],'au')
o=b2.ob('sun',(0,CY-.03-.02,cz+3.0+.35));o.rotation_euler=(math.pi/2,0,0);o.location=(0,CY-.52,cz+1.62)
for x in(-2.1,-1.2,1.2,2.1):b.box((x,fy-.17,cz-.1),(.2,.02,.75),'ban');b.cyl((x,fy-.185,cz+.35),.055,.055,.01,'au',10)
b.ob('castle')
for x in(-.42,.42):lamp(x,fy-.75,cz-1.0,12)
for x in(-2,-1,1,2):lamp(x,CY-1.35,cz+.5,11)
lamp(0,CY-.95,cz+1.5,13);lamp(-1.9,CY-.7,cz+2.1,9);lamp(1.9,CY-.7,cz+2.1,9);lamp(0,CY-.35,cz+2.9,8)
# fill houses along roads then blocks
cnt=0
for it in range(26000):
    x,y=U(-10.4,10.4),U(-7.7,10.3)
    if wallr(x,y)>.945:continue
    i=int(R()*len(HP));w,d,h,me=HP[i];r=max(w,d)/2*.92
    dist,an=rd(x,y)
    if it<16000 and dist>.85:continue
    if not free(x,y,r,h+.25,.2):continue
    rz=an if dist<1.6 else U(0,3.14)
    if math.cos(rz)<0:rz+=math.pi
    s=U(.88,1.12);inst(me,(x,y,H(x,y)),rz+U(-.06,.06),(s,s,s*U(.9,1.2)));used.append((x,y,r));cnt+=1
print('houses',cnt)
# trees
TR=[]
for k in range(4):
    b=B();b.box((0,0,-.1),(.05,.05,.3),'wood')
    for j in range(6):
        t=j/6;r=.3*(1-t)+.03;b.cyl((U(-.02,.02),U(-.02,.02),.12+t*.95),r,r*.25,.27,'tree' if k%2 else 'tree2',9,False)
    TR.append(b.mesh('tr'))
tc=0
for i in range(9000):
    x,y=U(-15,15),U(-17,24);w=wallr(x,y)
    if w<1.05 or abs(x)<.75 and y<0:continue
    if R()<.12:continue
    s=U(.7,1.5);inst(random.choice(TR),(x,y,H(x,y)-.25),U(0,6),(s,s,s*U(.9,1.3)))
for i in range(900):
    x,y=U(-10,10),U(-7.6,10)
    if wallr(x,y)<.94 and free(x,y,.12,.3,.2):s=U(.3,.6);inst(random.choice(TR),(x,y,H(x,y)),U(0,6),s);used.append((x,y,.12))
# street torches
last=[]
b=B()
for s in SEG:
    for t in(.0,.5):
        x=s[0][0]+(s[1][0]-s[0][0])*t;y=s[0][1]+(s[1][1]-s[0][1])*t
        an=math.atan2(s[1][1]-s[0][1],s[1][0]-s[0][0]);x-=math.sin(an)*.34;y+=math.cos(an)*.34
        if y<-8.6 or any((x-a)**2+(y-c)**2<1.5**2 for a,c in last) or rd(x,y)[0]<.25:continue
        last.append((x,y));z=H(x,y);b.box((x,y,z),(.022,.022,.36),'wood');lamp(x,y,z+.42,U(5,9))
b.ob('posts')
fb=B()
for x,y,z,e,c,r in LT:
    if c[0]==1:fb.cyl((x,y,z-.03),.022,.004,.08,'fire',6)
    l=bpy.data.lights.new('l','POINT');l.energy=e*.8;l.color=c;l.shadow_soft_size=r;o=bpy.data.objects.new('l',l);o.location=(x,y,z+.05);col.objects.link(o)
fb.ob('fires');print('lamps',len(LT))
# sky + moon
wd=bpy.data.worlds.new('w');sc.world=wd;wd.use_nodes=True;bg=wd.node_tree.nodes['Background'];bg.inputs[0].default_value=(.10,.15,.24,1);bg.inputs[1].default_value=1.0
s=bpy.data.lights.new('moon','SUN');s.energy=4.0;s.color=(.55,.7,1);s.angle=.03;o=bpy.data.objects.new('moon',s);o.rotation_euler=(math.radians(56),0,math.radians(-62));col.objects.link(o)
# camera ortho
cam=bpy.data.cameras.new('c');cam.type='ORTHO';co=bpy.data.objects.new('c',cam);col.objects.link(co);sc.camera=co
co.rotation_euler=(math.pi/2-EL,0,0);tgt=Vector((0,2.0,1));co.location=tgt+co.rotation_euler.to_matrix()@Vector((0,0,40));cam.clip_end=120
HH=int(W*1.2);cam.ortho_scale=22.6
sc.render.resolution_x=W;sc.render.resolution_y=HH;cam.sensor_fit='HORIZONTAL'
bpy.context.view_layer.update()
json.dump([[*(lambda v:(v.x,1-v.y))(world_to_camera_view(sc,co,Vector((p[0],p[1],H(p[0],p[1])+.05)))),p[2]] for p in P],open(OUT+'.json','w'))
sc.render.engine='CYCLES';cy=sc.cycles;cy.samples=SPP;cy.use_denoising=True;cy.max_bounces=4;cy.use_light_tree=True;cy.sample_clamp_indirect=3;sc.render.threads_mode='AUTO'
sc.view_settings.view_transform='AgX';sc.view_settings.look='AgX - Medium High Contrast';sc.view_settings.exposure=.6
sc.render.image_settings.file_format='PNG';sc.render.filepath=OUT+'.png'
bpy.ops.render.render(write_still=True)
