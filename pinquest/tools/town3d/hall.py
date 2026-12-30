# ฉากหลังห้องบอสในปราสาทไลท์ทาวน์ · python hall.py <ออก.png> <samples> [กว้างxสูง]
import os,sys,math,random
D=os.path.dirname(os.path.abspath(__file__));OUT=os.path.abspath(sys.argv[1]);SPP=int(sys.argv[2]);RX,RY=map(int,(sys.argv[3] if len(sys.argv)>3 else '1000x800').split('x'))
sys.argv=['x'];sys.path.insert(0,os.path.join(D,'../chars'))
from kit import *
random.seed(3)
def m_(n,c,rough,sc_,brick=None):
    m=mat(n,c,rough,0,1.4,.6,.5,sc_)
    if brick:
        N=m.node_tree.nodes;L=m.node_tree.links;b=N['Principled BSDF'];t=N.new('ShaderNodeTexBrick');t.inputs['Scale'].default_value=1;t.inputs['Brick Width'].default_value=brick[0];t.inputs['Row Height'].default_value=brick[1];t.inputs['Mortar Size'].default_value=.018;t.inputs['Color1'].default_value=(*c,1);t.inputs['Color2'].default_value=(*[v*.62 for v in c],1);t.inputs['Mortar'].default_value=(*[v*.22 for v in c],1)
        tc=N.new('ShaderNodeTexCoord');mp=N.new('ShaderNodeMapping');mp.inputs['Rotation'].default_value=brick[2];L.new(tc.outputs['Object'],mp.inputs['Vector']);L.new(mp.outputs[0],t.inputs['Vector']);mx=N.new('ShaderNodeMix');mx.data_type='RGBA';mx.blend_type='MULTIPLY';mx.inputs[0].default_value=.6;old=b.inputs['Base Color'].links[0].from_socket;L.new(t.outputs[0],mx.inputs[6]);g=N.new('ShaderNodeTexNoise');g.inputs['Scale'].default_value=1.3;g.inputs['Detail'].default_value=8;L.new(tc.outputs['Object'],g.inputs['Vector']);L.new(g.outputs[0],mx.inputs[7]);L.new(mx.outputs[2],b.inputs['Base Color'])
        bp=N.new('ShaderNodeBump');bp.inputs['Strength'].default_value=.7;bp.inputs['Distance'].default_value=.03;L.new(t.outputs[1],bp.inputs['Height']);bp.invert=True;L.new(b.inputs['Normal'].links[0].from_socket,bp.inputs['Normal']);L.new(bp.outputs[0],b.inputs['Normal'])
pal();h=math.pi/2
m_('wall',(.30,.27,.24),.9,14,(.9,.42,(h,0,0)));m_('side',(.30,.27,.24),.9,14,(.9,.42,(h,0,h)));m_('floor',(.26,.23,.21),.45,10,(1.2,1.2,(0,0,0)));m_('col',(.36,.32,.28),.8,12);mat('carpet',(.20,.012,.016),.9,0,1.3,.5,.4,90);mat('glass',(.16,.34,.85),em=2.2);mat('glassr',(1,.10,.06),em=1.6);mat('glassg',(1,.62,.16),em=2);mat('flame',(1,.42,.08),em=28)
def bx(c,s,m):
    x,y,z=[v/2 for v in s];v=[(c[0]+a*x,c[1]+b*y,c[2]+d*z) for a in(-1,1) for b in(-1,1) for d in(-1,1)];me=bpy.data.meshes.new('b');me.from_pydata(v,[],[(0,1,3,2),(4,6,7,5),(0,4,5,1),(2,3,7,6),(0,2,6,4),(1,5,7,3)]);o=add(me,m);me.polygons.foreach_set('use_smooth',[False]*6);b=o.modifiers.new('b','BEVEL');b.width=.03;b.segments=2;return o
def lathe(x,y,prof,m,n=28,sq=False):tube([(x,y,z) for z,_ in prof],[r for _,r in prof],m,n,sub=0)
bx((0,4,-.1),(16,22,.2),'floor');sheet(lambda u,v:((u-.5)*2.6,-5+v*15.5,.012+.004*math.sin(v*40)),6,60,'carpet',.02);
for s in(-1,1):sheet(lambda u,v:(s*(1.2+u*.08),-5+v*15.5,.028),3,60,'gold',.01)
# ผนังหลัง + หน้าต่างโค้งสูง 3 บาน
def win(x,w,b,t,y):
    r=w/2;P_=[(x-r,b),(x-r,t)]+[(x-r*math.cos(a),t+r*1.5*math.sin(a)) for a in [k*math.pi/16 for k in range(1,16)]]+[(x+r,t),(x+r,b)]
    tube([(p[0],y,p[1]) for p in P_]+[(x-r,y,b)],.10,'col',10,sub=0,cap=False);me=bpy.data.meshes.new('g');me.from_pydata([(p[0],y+.05,p[1]) for p in P_],[],[tuple(range(len(P_)))]);add(me,'glass')
    for k in range(1,3):q=x-r+w*k/3;tube([(q,y,b),(q,y,t+r*1.35)],.035,'dsteel',8,sub=0)
    for k in range(1,int((t-b)/.55)+2):z=b+k*.55;tube([(x-r,y,z),(x+r,y,z)],.022,'dsteel',8,sub=0)
    for i in range(3):
        for k in range(int((t-b)/.55)+1):
            if random.random()<.42:me=bpy.data.meshes.new('g');z=b+k*.55;q=x-r+w*i/3;me.from_pydata([(q+.05,y+.03,z+.05),(q+w/3-.05,y+.03,z+.05),(q+w/3-.05,y+.03,z+.5),(q+.05,y+.03,z+.5)],[],[(0,1,2,3)]);add(me,random.choice(['glassr','glassg','glassg']))
bx((0,11,4.5),(16,.6,9.4),'wall');win(0,2.0,2.3,5.3,10.62);win(-3.3,1.3,2.5,4.6,10.62);win(3.3,1.3,2.5,4.6,10.62)
for s in(-1,1):
    bx((s*6.3,3,4.5),(.6,16,9.4),'side')
    for k in range(4):
        y=1.2+k*3.0;x=s*4.0;bx((x,y,.18),(1.15,1.15,.36),'col');lathe(x,y,[(.36,.5),(.5,.5),(.56,.42),(.7,.40),(4.6,.36),(4.7,.42),(4.85,.44),(5.1,.6)],'col');bx((x,y,5.25),(1.3,1.3,.3),'col')
        tube([(x,y+.0,5.3)]+[(x-s*4.0*(1-math.cos(a)),y,5.3+2.3*math.sin(a)) for a in [j*math.pi/20 for j in range(1,11)]],.2,'col',12,sub=0)
        if k<3:tube([(x,y+1.5-1.5*math.cos(a),5.3+1.3*math.sin(a)) for a in [j*math.pi/12 for j in range(13)]],.18,'col',12,sub=0)
        # คบไฟกับธงแดงตราดวงอาทิตย์
        q=(x-s*.52,y-.28,2.7);tube([(x-s*.36,y-.2,2.35),(q[0],q[1],2.45),q],[.03,.03,.09],'dsteel',10,sub=0);sculpt(lambda P:ell(P,(q[0],q[1],q[2]+.16),(.06,.06,.16)),V(*q)-.1,V(*q)+V(.1,.1,.4),'flame',.012);l=bpy.data.lights.new('t','POINT');l.energy=95;l.color=(1,.42,.14);l.shadow_soft_size=.12;o=bpy.data.objects.new('t',l);o.location=(q[0]-s*.12,q[1]-.12,q[2]+.25);sc.collection.objects.link(o)
        if k<3:sheet(lambda u,v:(s*5.92-s*.05*math.sin(u*9),y+.95+u*1.1,4.4-v*2.6+(.35*abs(u-.5)*2 if v>.98 else 0)),16,20,'red',.02);tube([(s*5.85,y+.85,4.42),(s*5.85,y+2.15,4.42)],.04,'gold',10,sub=0)
# แท่นบัลลังก์
for i in range(3):bx((0,9.4+i*.3,.1+i*.2),(5.4-i*.8,2.6-i*.5,.2),'col')
bx((0,10,1.0),(1.1,.8,.8),'dsteel');bx((0,10.35,1.9),(1.2,.16,2.2),'dsteel');bx((0,10.24,1.9),(.86,.06,1.7),'carpet')
for s in(-1,1):bx((s*.55,9.95,1.35),(.14,.8,.7),'gold');tube([(s*.6,10.35,2.9),(s*.6,10.35,3.3)],[.09,.01],'gold',12,sub=0)
sun_=(0,10.22,2.45);sculpt(lambda P:np.hypot(np.hypot(P[...,0],P[...,2]-2.45)-.2,P[...,1]-10.2)-.03,(-.3,10.1,2.15),(.3,10.3,2.75),'gold',.012)
def area(p,t,e,c,s):l=bpy.data.lights.new('a','AREA');l.energy=e;l.color=c;l.size=s;o=bpy.data.objects.new('a',l);o.location=p;o.rotation_euler=(Vector(t)-Vector(p)).to_track_quat('-Z','Y').to_euler();sc.collection.objects.link(o)
area((0,10.3,5),(0,2,0),500,(.35,.55,1),3);area((0,-3.5,5),(0,5,0),120,(1,.6,.4),3)
w=bpy.data.worlds.new('w');sc.world=w;w.use_nodes=True;w.node_tree.nodes['Background'].inputs[0].default_value=(.02,.025,.05,1);w.node_tree.nodes['Background'].inputs[1].default_value=1
cam=bpy.data.cameras.new('c');co=bpy.data.objects.new('c',cam);sc.collection.objects.link(co);sc.camera=co;cam.angle=math.radians(62);co.location=(0,-4.2,2.1);co.rotation_euler=(Vector((0,6,2.5))-co.location).to_track_quat('-Z','Y').to_euler()
r=sc.render;r.engine='CYCLES';sc.cycles.samples=SPP;sc.cycles.use_denoising=True;sc.cycles.max_bounces=4;sc.cycles.sample_clamp_indirect=4;r.resolution_x=RX;r.resolution_y=RY;sc.view_settings.view_transform='AgX';sc.view_settings.look='AgX - Medium High Contrast';sc.view_settings.exposure=.4;r.image_settings.file_format='PNG';r.filepath=OUT;bpy.ops.render.render(write_still=True);print('ok hall')
