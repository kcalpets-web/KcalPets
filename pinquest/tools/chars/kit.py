# ชุดปั้นตัวละคร: รูปทรง SDF → ผิวเรียบ (marching cubes) + ผ้าแบบพาราเมตริก + วัสดุ · หน่วยเมตร ตัวหันไป -Y
import bpy,math,numpy as np
from skimage.measure import marching_cubes
from mathutils import Vector
bpy.ops.wm.read_factory_settings(use_empty=True);sc=bpy.context.scene
V=lambda *a:np.array(a,float)
def seg(P,a,b,ra,rb=None):
    rb=ra if rb is None else rb;a,b=V(*a),V(*b);d=b-a;t=np.clip(((P-a)@d)/(d@d),0,1);return np.linalg.norm(P-a-t[...,None]*d,axis=-1)-(ra+(rb-ra)*t)
def ell(P,c,r):
    r=V(*r);q=(P-V(*c));k0=np.linalg.norm(q/r,axis=-1);k1=np.linalg.norm(q/(r*r),axis=-1);return k0*(k0-1)/np.maximum(k1,1e-6)
def rot(ax,ay,az):
    cx,sx,cy,sy,cz,sz=[f(math.radians(v)) for v in(ax,ay,az) for f in(math.cos,math.sin)]
    return np.array([[cz,-sz,0],[sz,cz,0],[0,0,1]])@np.array([[cy,0,sy],[0,1,0],[-sy,0,cy]])@np.array([[1,0,0],[0,cx,-sx],[0,sx,cx]])
loc=lambda P,c,r=(0,0,0):(P-V(*c))@rot(*r)
def box(P,h,r=.01):
    q=np.abs(P)-(V(*h)-r);return np.linalg.norm(np.maximum(q,0),axis=-1)+np.minimum(q.max(-1),0)-r
def tor(P,R,r,sq=(1,1,1)):
    q=P/V(*sq);return np.hypot(np.hypot(q[...,0],q[...,1])-R,q[...,2])-r
def U(k,*d):
    a=d[0]
    for b in d[1:]:
        h=np.clip(.5+.5*(b-a)/k,0,1) if k else 0;a=(b*(1-h)+a*h-k*h*(1-h)) if k else np.minimum(a,b)
    return a
def cut(a,b,k=.01):return -U(k,-a,b)
mats={};TAGS={}
def mat(n,c,rough=.6,metal=0,edge=1.0,cav=.55,bump=.15,scale=60,em=None,sheen=0,c2=None):
    m=bpy.data.materials.new(n);m.use_nodes=True;N=m.node_tree.nodes;L=m.node_tree.links;b=N['Principled BSDF'];mats[n]=m
    if em:b.inputs['Base Color'].default_value=(*c,1);b.inputs['Emission Color'].default_value=(*c,1);b.inputs['Emission Strength'].default_value=em;return m
    g=N.new('ShaderNodeNewGeometry');r=N.new('ShaderNodeValToRGB');e=r.color_ramp.elements;e[0].position=.44;e[0].color=[v*cav for v in c]+[1];e[1].position=.56;e[1].color=[min(1,v+(edge-1)*.5*(v+.12)) for v in c]+[1];q=r.color_ramp.elements.new(.5);q.color=[*c,1];L.new(g.outputs['Pointiness'],r.inputs[0])
    t=N.new('ShaderNodeTexNoise');t.inputs['Scale'].default_value=7;t.inputs['Detail'].default_value=8;tc=N.new('ShaderNodeTexCoord');L.new(tc.outputs['Object'],t.inputs['Vector'])
    mx=N.new('ShaderNodeMix');mx.data_type='RGBA';mx.blend_type='MULTIPLY';mx.inputs[0].default_value=.55;k=N.new('ShaderNodeValToRGB');k.color_ramp.elements[0].position=.3;k.color_ramp.elements[0].color=(.45,.42,.4,1);k.color_ramp.elements[1].position=.62;L.new(t.outputs[0],k.inputs[0]);L.new(r.outputs[0],mx.inputs[6]);L.new(k.outputs[0],mx.inputs[7]);L.new(mx.outputs[2],b.inputs['Base Color'])
    ro=N.new('ShaderNodeMapRange');ro.inputs[3].default_value=min(1,rough+.18);ro.inputs[4].default_value=max(.05,rough-.12);L.new(t.outputs[0],ro.inputs[0]);L.new(ro.outputs[0],b.inputs['Roughness']);b.inputs['Metallic'].default_value=metal
    if sheen:b.inputs['Sheen Weight'].default_value=sheen;b.inputs['Sheen Roughness'].default_value=.4
    f=N.new('ShaderNodeTexNoise');f.inputs['Scale'].default_value=scale;f.inputs['Detail'].default_value=4;L.new(tc.outputs['Object'],f.inputs['Vector']);p=N.new('ShaderNodeBump');p.inputs['Strength'].default_value=bump;p.inputs['Distance'].default_value=.006;L.new(f.outputs[0],p.inputs['Height']);L.new(p.outputs[0],b.inputs['Normal']);return m
GRP=[];TAG=['body'];SLOT=['b']
def slot(s):SLOT[0]=s
def tag(*t):TAG[:]=t
def add(me,m):
    o=bpy.data.objects.new(me.name,me);sc.collection.objects.link(o);me.materials.append(mats[m]);me.polygons.foreach_set('use_smooth',np.ones(len(me.polygons),bool));GRP.append(o);o['t']=0;o['sl']=SLOT[0];TAGS[o.name]=tuple(TAG);return o
def sculpt(f,lo,hi,m,res=.007):
    ax=[np.arange(a,b+res,res) for a,b in zip(lo,hi)];P=np.stack(np.meshgrid(*ax,indexing='ij'),-1);d=f(P)
    if d.min()>=0 or d.max()<=0:print('ว่าง',m,lo);return
    d=np.pad(d,1,constant_values=.05);v,t,_,_=marching_cubes(d,0);v=(v-1)*res+V(*lo);me=bpy.data.meshes.new('s');me.from_pydata(v.tolist(),[],t[:,::-1].tolist());return add(me,m)
def sheet(fn,nu,nv,m,th=.008,closed=False,sub=1):
    """fn(u,v)->xyz · u,v 0–1 · ผ้า/แผ่นโลหะบาง"""
    pts=[fn(i/(nu if closed else nu-1),j/(nv-1)) for j in range(nv) for i in range(nu)];F=[(j*nu+i,j*nu+(i+1)%nu,(j+1)*nu+(i+1)%nu,(j+1)*nu+i) for j in range(nv-1) for i in range(nu if closed else nu-1)]
    me=bpy.data.meshes.new('c');me.from_pydata([tuple(map(float,p)) for p in pts],[],F);o=add(me,m)
    if th:s=o.modifiers.new('t','SOLIDIFY');s.thickness=th;s.offset=0
    if sub:s=o.modifiers.new('s','SUBSURF');s.levels=s.render_levels=sub
    return o
def tube(path,rad,m,n=20,flat=1,cap=True,sub=1):
    P=[Vector(p) for p in path];R=[];up=Vector((0,0,1));V_=[]
    for i,p in enumerate(P):
        t=(P[min(i+1,len(P)-1)]-P[max(i-1,0)]).normalized();s=t.cross(up if abs(t.z)<.95 else Vector((0,1,0))).normalized();w=s.cross(t);r=rad[i] if hasattr(rad,'__len__') else rad
        V_+=[tuple(p+s*r*math.cos(a)+w*r*flat*math.sin(a)) for a in [k*2*math.pi/n for k in range(n)]]
    F=[(j*n+i,j*n+(i+1)%n,(j+1)*n+(i+1)%n,(j+1)*n+i) for j in range(len(P)-1) for i in range(n)]
    if cap:F+=[tuple(range(n))[::-1],tuple(range((len(P)-1)*n,len(P)*n))]
    me=bpy.data.meshes.new('t');me.from_pydata(V_,[],F);o=add(me,m)
    if sub:s=o.modifiers.new('s','SUBSURF');s.levels=s.render_levels=sub
    return o
interp=lambda z,T:[float(np.interp(z,[t[0] for t in T],[t[k] for t in T])) for k in range(1,len(T[0]))]
def robe(T,m,folds=11,amp=.03,a0=0,a1=360,phase=0,nv=44,nu=200,th=.009,top=0,hem=0,tw=0):
    """T=[(z,rx,ry,cx,cy)…] จากบนลงล่าง · รอยพับลึกขึ้นเมื่อลงล่าง"""
    full=a1-a0>=360;zs=[t[0] for t in T];TT=sorted(T)
    def fn(u,v):
        z=zs[0]+(zs[-1]-zs[0])*v;rx,ry,cx,cy=interp(z,TT);a=math.radians(a0+(a1-a0)*u)
        k=v**1.3;w=folds*a+phase+tw*v;f=(math.sin(w)+.45*math.sin(w*1.7+1.3+v*2)*(0 if full else 1)+.3*math.sin(2*w+.8+v*2.5))*amp*(top+(1-top)*k)
        return cx+(rx+f)*math.sin(a),cy-(ry+f)*math.cos(a),z+hem*k*math.sin(3*a+phase)
    return sheet(fn,nu,nv,m,th,full,0)
def face(m='skin',beard=0,z=0,eye=True):
    def f(P):
        P=P-V(0,0,z);q=P.copy();q[...,0]=np.abs(q[...,0])
        d=U(.05,ell(P,(0,.012,1.70),(.098,.115,.115)),ell(P,(0,-.012,1.625),(.072,.088,.085)));d=U(.02,d,ell(P,(0,-.086,1.572),(.032,.026,.024)));d=U(.025,d,ell(q,(.05,-.07,1.645),(.028,.026,.02)))
        d=U(.014,d,seg(P,(0,-.108,1.70),(0,-.134,1.652),.011,.017));d=U(.01,d,ell(q,(.015,-.118,1.648),(.011,.012,.009)));d=cut(d,ell(q,(.041,-.121,1.692),(.03,.022,.016)),.018);d=U(.028,d,seg(q,(.014,-.108,1.717),(.062,-.090,1.722),.010,.006))
        d=U(.01,d,ell(P,(0,-.107,1.612),(.026,.012,.0075)));d=U(.008,d,ell(P,(0,-.104,1.597),(.021,.013,.0085)));d=U(.03,d,seg(P,(0,.02,1.6),(0,.02,1.45),.058,.066))
        x=(q[...,0]-.041)/.021;lid=ell(q,(.041,-.091,1.692),(.0225,.0205,.0185));gap=np.abs(P[...,2]-1.6905+.0015*x)-.0062*np.clip(1-x*x,0,1);return U(.004,d,np.maximum(lid,-gap))
    sculpt(f,(-.13,-.17,1.44+z),(.13,.15,1.84+z),m,.0045)
    if eye:
        for s in(-1,1):
            sculpt(lambda P:ell(P,(s*.041,-.091,1.692+z),(.0185,.0175,.0145)),(s*.041-.03,-.12,1.66+z),(s*.041+.03,-.06,1.72+z),'eyew',.003);sculpt(lambda P:ell(P,(s*.040,-.1055,1.6905+z),(.0072,.0045,.0085)),(s*.04-.02,-.12,1.67+z),(s*.04+.02,-.09,1.71+z),'iris',.002)
def brows():
    for s in(-1,1):tube([(s*.017,-.124,1.7155),(s*.04,-.119,1.722),(s*.066,-.099,1.7165)],[.004,.0062,.002],'hair',8,.7)
def hand(c,ax,m,r=.036):
    """กำมือรอบด้าม: ax ทิศด้าม"""
    a=V(*ax);a/=np.linalg.norm(a);c=V(*c);n=np.cross(a,V(0,1,0));n/=np.linalg.norm(n);w=np.cross(a,n)
    def f(P):
        d=ell(P,c+w*.03,(.036,.036,.04))
        for i in range(4):
            p=c+a*(.036-.024*i);d=U(.007,d,seg(P,p+w*.024-n*.026,p-w*.026-n*.02,.0135),seg(P,p-w*.026-n*.02,p-w*.02+n*.022,.0125))
        return U(.008,d,seg(P,c+a*.045+w*.02+n*.026,c+a*.05-w*.02+n*.005,.0135))
    k=tuple(TAG);tag('fix',c,1.35);sculpt(f,c-.09,c+.09,m,.0045);tag(*k)
# ---- สัดส่วนมินิ: หัวใหญ่ ตัวเตี้ย ---- body ย่อตามความสูง · head ขยายจากคอ · fix ขยายรอบจุดที่ถือ · staff ไม้เท้าตั้งพื้น
ZM=([0,.12,.5,.93,1.05,1.45,1.6],[0,.115,.27,.44,.535,.80,.88]);XY=1.14;HK=1.72;HZ=.775
def mz(p):p=np.array(p,float);return np.stack([p[...,0]*XY,p[...,1]*XY,np.interp(p[...,2],*ZM)],-1)
def mini():
    dg=bpy.context.evaluated_depsgraph_get()
    for o in list(GRP):
        t=TAGS[o.name];me=bpy.data.meshes.new_from_object(o.evaluated_get(dg));o.modifiers.clear();o.data=me;v=np.empty(len(me.vertices)*3);me.vertices.foreach_get('co',v);v=v.reshape(-1,3)
        if t[0]=='body':v=mz(v)
        elif t[0]=='head':v=(v-V(0,0,1.5))*HK+V(0,0,HZ)
        elif t[0]=='wing':v=v*V(1.16,1,1.06)
        elif t[0]=='fix':v=mz(V(*t[1]))+(v-V(*t[1]))*t[2]
        elif t[0]=='staff':
            c=V(*t[1]);q=mz(c);d=v-c;v=np.where(d[:,2:]<0,np.stack([q[0]+d[:,0]*1.25,q[1]+d[:,1]*1.25,v[:,2]*q[2]/c[2]],-1),np.stack([q[0]+d[:,0]*1.25*t[2],q[1]+d[:,1]*1.25*t[2],q[2]+d[:,2]*t[2]],-1))
        me.vertices.foreach_set('co',v.ravel());me.update()
def pedestal():
    tag('base')
    tube([(0,0,-.13),(0,0,-.11),(0,0,-.03),(0,0,-.012),(0,0,-.012)],[.5,.53,.53,.5,.44],'gold',72,sub=0);tube([(0,0,-.05),(0,0,-.004),(0,0,0)],[.46,.46,.45],'stone',72,sub=0)
def pal():
    mat('steel',(.42,.45,.5),.32,1,2.2,.3,.12,40);mat('dsteel',(.13,.14,.16),.4,1,2.4,.4,.15,40);mat('gold',(.72,.44,.13),.32,1,1.8,.3,.12,40);mat('blade',(.62,.66,.72),.2,1,1.8,.7,.03,20)
    mat('red',(.27,.018,.02),.8,0,1.6,.4,.35,170,sheen=.12);mat('blue',(.010,.018,.075),.8,0,1.8,.4,.35,170,sheen=.12);mat('blue2',(.018,.034,.125),.75,0,1.7,.4,.35,170,sheen=.12);mat('ivory',(.50,.44,.34),.85,0,1.2,.45,.3,170,sheen=.1);mat('ivory2',(.38,.31,.21),.85,0,1.2,.45,.3,170)
    mat('green',(.03,.058,.042),.85,0,2,.4,.35,170,sheen=.12);mat('black',(.018,.018,.022),.7,0,2.6,.5,.3,120);mat('leather',(.12,.052,.024),.55,0,2,.35,.4,90);mat('leather2',(.055,.032,.022),.55,0,2.2,.4,.4,90);mat('wood',(.10,.05,.024),.6,0,2,.35,.5,30)
    s=mat('skin',(.60,.33,.22),.5,0,1.1,.6,.06,150);b=s.node_tree.nodes['Principled BSDF'];b.inputs['Subsurface Weight'].default_value=.12;b.inputs['Subsurface Radius'].default_value=(.02,.008,.004)
    mat('hair',(.03,.02,.016),.5,0,2,.4,.6,60);mat('eyew',(  .52,.5,.47),.25,0,1,1,0);mat('iris',(.03,.016,.01),.15,0,1,1,0);mat('stone',(.2,.19,.18),.9,0,1.3,.5,.5,25);mat('dark',(.004,.004,.005),.9,0,1,1,0)
    mat('mask',(.07,.075,.085),.85,0,1.8,.45,.35,170);mat('veil',(.40,.33,.23),.9,0,1.2,.5,.3,170)
    mat('crys',(.08,.35,1),em=1.7);mat('holy',(1,.5,.12),em=1.8);mat('paper',(.6,.5,.35),.9)
