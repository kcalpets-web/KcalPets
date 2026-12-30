# วาเนญ่า 3D (เมืองที่ 2) · ภาพร่าง: SHOT="…" RES=… SAM=… python van3.py <โฟลเดอร์ออก>   ผังเกาะยึดแผนที่ Final War เดิม · ใช้ชิ้นส่วนร่วมกับ lt3.py / city.py / world.py
import os,sys
D=os.path.dirname(os.path.abspath(__file__));LS=open(D+'/lt3.py').read();BAKE=len(sys.argv)>2;sys.argv=[sys.argv[0],sys.argv[1],sys.argv[2] if BAKE else '0',*sys.argv[3:]]
def part(a,b):i=LS.index(a);return LS[i:LS.index(b,i)]
exec(part('import os,sys,math','# ---------- พื้นดิน'))
GX0,GX1,GY0,GY1,ST=-44,48,-52,58,.25
xs=np.arange(GX0,GX1+.01,ST);ys=np.arange(GY0,GY1+.01,ST);XX,YY=np.meshgrid(xs,ys);rg=np.random.default_rng(5);exec(cut(Q,'def noise(','W1='))
n1=(fbm(6,4,20)-.5);n2=(fbm(2,3,30)-.5)
K_=.172;U_=lambda x,y:((x-147)*K_,(192-y)*K_*1.08)
# เกาะ [ชื่อ, x, y, กว้าง, สูง, บ้าน] พิกัดจากแผนที่เดิม
ISL=dict(A=(80,33,31,24,4),B=(172,10,36,26,5),C=(246,37,24,21,0),D=(103,107,24,19,0),E=(219,110,33,26,4),F=(248,187,24,19,1),K=(147,192,56,41,0),G=(64,197,20,17,0),H=(91,278,33,25,5),I=(73,360,22,18,2),J=(187,263,26,22,1),L=(243,273,21,18,0),M=(158,340,35,25,5),N=(229,347,24,20,1))
BR=['AB','BC','AD','BE','CE','DK','EK','EF','KG','KH','HI','KJ','JL','JM','MN'];IC={k:(*U_(v[0],v[1]),v[2]*K_,v[3]*K_*1.05) for k,v in ISL.items()}
SD=np.full(XX.shape,-30.)
for k,(x,y,a,b_) in IC.items():SD=np.maximum(SD,(1-np.hypot((XX-x)/a,(YY-y)/b_))*min(a,b_)+n1*1.5+n2*.8)
Hh=np.where(SD>0,.46*sst(0,.6,SD)+.35*fbm(5,4,40)*sst(.5,3,SD),-.7*sst(0,2.2,-SD))
def lift(x,y,rx,ry,h,k=1.35):
    global Hh;d=np.hypot((XX-x)/rx,(YY-y)/ry);Hh=Hh+h*(1-sst(1,k,d))
kx,ky=IC['K'][:2];ky+=1.6;lift(kx,ky,4.7,3.6,.9,1.25)
RG=ridge(7,6,50)
for x,y,h,r in[(-33,20,5,4),(-36,-8,7,5),(-30,-34,4,4),(-22,48,8,6),(4,52,6,5)]:   # โขดหินไกลๆ
    q=np.clip(1-np.hypot(XX-x+n2*2,YY-y+n1*3)/r,0,1);SD=np.maximum(SD,np.where(q>0,(q-.12)*r,-30));Hh=np.maximum(Hh,np.where(q>.12,h*q*(.5+.9*RG),-9))
exec(part('def H(x,y):','# ---------- หมุด'))
# ---------- หมุด: ขอบเกาะฝั่งสะพาน + กลางเกาะ + ชานกลางสะพานยาว ----------
P=[];E=[];DK=set()
def pin(x,y,t='m'):
    for i,p in enumerate(P):
        if math.hypot(p[0]-x,p[1]-y)<1.9:return i
    P.append((x,y,t));return len(P)-1
def link(a,b):
    if a!=b and (a,b) not in E and (b,a) not in E:E.append((a,b))
NB={k:[b.replace(k,'') for b in BR if k in b] for k in IC};PORT={}
for k,(x,y,a,b_) in IC.items():
    c=None if k=='K' else pin(x,y-.1*b_,'s' if k=='N' else 'h' if k in'EHBJ' else 'd' if k in'GIFL' else 'm');ps=[]
    for q in NB[k]:
        an=math.atan2((IC[q][1]-y)/b_,(IC[q][0]-x)/a);f=.80 if k=='K' else .74;ps.append((an,q))
        PORT[k,q]=pin(x+math.cos(an)*a*f,y+math.sin(an)*b_*f) if (k=='K' or a>4.4) else c
    if c is not None:
        for _,q in ps:link(c,PORT[k,q])
    else:   # เกาะปราสาท: ทางล้อมรอบ ประตูปราสาทอยู่ด้านใต้
        g=pin(x,y-.38*b_*1.0,'b');ring=[(math.atan2(P[PORT[k,q]][1]-y,P[PORT[k,q]][0]-x),PORT[k,q]) for _,q in ps];s_=pin(x,y-.78*b_,'m');ring.append((-math.pi/2,s_));link(g,s_)
        for an in(.0,math.pi*.5):ring.append((an,pin(x+math.cos(an)*a*.86,y+math.sin(an)*b_*.84,'d' if an else 'm')))
        ring.sort();[link(ring[i][1],ring[(i+1)%len(ring)][1]) for i in range(len(ring))]
link(PORT['C','B'],pin(IC['C'][0]+IC['C'][2]*.60,IC['C'][1]+.2,'g'))   # ท่าไปเมืองถัดไป
for b in BR:
    a,c=PORT[b[0],b[1]],PORT[b[1],b[0]];L=math.dist(P[a][:2],P[c][:2]);n=max(0,round(L/4.4)-1);pr=a
    for i in range(n):t=(i+1)/(n+1);m=pin(P[a][0]*(1-t)+P[c][0]*t,P[a][1]*(1-t)+P[c][1]*t);DK.add(m) if H(*P[m][:2])<.3 else 0;link(pr,m);pr=m
    link(pr,c)
print('pins',len(P),'edges',len(E));used=[];exec(part('def segdist(','# ---------- สีพื้น'))
# ---------- สีพื้น ----------
c=lambda *a:np.array(a,'f');cm=lambda a,b,w:a*(1-w[...,None])+b*w[...,None]
ny,nx=Hh.shape;gy_,gx_=np.gradient(Hh,ST);sl=np.hypot(gx_,gy_);v1=fbm(5,4,80);v2=fbm(1.2,3,90);v3=fbm(.7,2,95)
g=np.broadcast_to(c(.10,.19,.045),(ny,nx,3)).copy();g=cm(g,c(.24,.25,.06),np.clip(v1*1.9-.5,0,1));g=cm(g,c(.72,.56,.34),1-sst(.34,.47,Hh));g=cm(g,c(.20,.17,.15),sst(.8,1.3,sl)*(Hh>.62));g*=(.62+.42*v2+.34*v3)[...,None]
exec(part("im=bpy.data.images.new('alb'",'NX0,NX1'));NX0,NX1,NY0,NY1=-24,26,-38,40
exec(part('def ter(','# ---------- ทางเดินและสะพาน'));H1=H;H=lambda x,y:max(H1(x,y),-.7);exec(part('def ribbon(','# ---------- ปราสาทไลท์ทาวน์'))
b=B()
for i in DK:
    x,y=P[i][:2];b.cyl((x,y,.42),1.02,1.02,.12,'path',14)
    for a in range(6):b.cyl((x+math.cos(a*1.047)*.9,y+math.sin(a*1.047)*.9,-.8),.07,.07,1.75 if a%2 else 1.4,'bark',6)
    lamp(x+.9*math.cos(1.047),y+.9*math.sin(1.047),1.12,14)
b.ob('deck')
# ---------- น้ำทะเล ----------
w=np.clip(-SD,0,9);sea=cm(np.broadcast_to(c(.05,.36,.36),(ny,nx,3)),c(.012,.10,.17),sst(.2,3.2,w));sea=cm(sea,c(.006,.035,.085),sst(2.5,9,w));fo=np.exp(-((w-.42+n2*.9)/.17)**2)*sst(.25,.6,v2)+.30*np.exp(-((w-1.25+n2*1.6)/.13)**2)*sst(.42,.62,v1);sea=cm(sea,c(.75,.85,.85),np.clip(fo,0,1)*(SD<0)*.75)
im=bpy.data.images.new('sea',nx,ny,float_buffer=True);im.colorspace_settings.name='Non-Color';im.pixels.foreach_set(np.concatenate([sea,np.ones((ny,nx,1))],-1).astype('f').ravel())
wm=bpy.data.materials.new('sea');wm.use_nodes=True;n=wm.node_tree.nodes;l=wm.node_tree.links;bs=n['Principled BSDF'];bs.inputs['Roughness'].default_value=.16;t=n.new('ShaderNodeTexImage');t.image=im;t.extension='EXTEND';l.new(t.outputs[0],bs.inputs['Base Color']);uv=n.new('ShaderNodeUVMap');uv.uv_map='A';l.new(uv.outputs[0],t.inputs[0])
ge=n.new('ShaderNodeNewGeometry');nz=n.new('ShaderNodeTexNoise');nz.inputs['Scale'].default_value=1.7;nz.inputs['Detail'].default_value=5;bp=n.new('ShaderNodeBump');bp.inputs['Strength'].default_value=.28;bp.inputs['Distance'].default_value=.12;l.new(ge.outputs['Position'],nz.inputs['Vector']);l.new(nz.outputs[0],bp.inputs['Height']);l.new(bp.outputs[0],bs.inputs['Normal'])
me=bpy.data.meshes.new('seap');q=400;me.from_pydata([(-q,-q,0),(q,-q,0),(q,q,0),(-q,q,0)],[],[(0,1,2,3)]);u=me.uv_layers.new(name='A');[setattr(u.data[i],'uv',((v[0]-GX0)/(GX1-GX0),(v[1]-GY0)/(GY1-GY0))) for i,v in enumerate([(-q,-q),(q,-q),(q,q),(-q,q)])];me.materials.append(wm);col.objects.link(bpy.data.objects.new('sea',me))
# ---------- ปราสาททอง ----------
M['wgold']=mat('wgold','plastered_stone_wall',.8,(1.0,.80,.46),1.9,0,.6,.2,1);MK.append('wgold');M['gold']=mat('gold2','roof_slates_02',1.3,(1.25,.70,.10),2.1,.55,.5,.12,1.5)
CX=CY=0;H0=H;H=lambda x,y:1.6
exec(cut(C,"b=B();cz=H(CX,CY)","# sun emblem").replace("PL='pale'","PL='wgold'"));H=H0;K=1.32;z0=H(kx,ky);b.ob('castle',(kx,ky+.2,z0-1.6*K+.05),0,K)
for x,y,z,e in[(-.7,-3.6,1.2,40),(.7,-3.6,1.2,40),(-3,-2.4,2.4,34),(3,-2.4,2.4,34),(0,-1.2,3.6,44),(-2.4,-.6,4,30),(2.4,-.6,4,30),(-5,0,1.6,30),(5,0,1.6,30),(0,2.4,4.4,34)]:lamp(kx+x,ky+y,z0+z,e)
used.append((kx,ky,5.2));exec(part('HS=[house(','# ---------- ลานตลาด'))
for k,v in ISL.items():
    x,y,a,b_=IC[k]
    if v[4]:hamlet(x,y,.5,a*.8,v[4],1.35,ex=.85)
hamlet(kx,ky-.8,5.6,8,8,1.2,ex=.75)
# ---------- ทานตะวัน ----------
for k_,c_ in dict(pet=(1,.60,.015),pet2=(.88,.36,.01),seed=(.07,.03,.012),stem=(.05,.14,.025)).items():M[k_]=flat(k_,c_,.75);MK.append(k_)
def flower():
    b=B();b.cyl((0,0,0),.022,.018,.92,'stem',6)
    for i,z in enumerate((.25,.42,.60)):
        a=i*2.2+.4;d=(math.cos(a),math.sin(a));p=(-d[1],d[0]);b.f([(0,0,z),(d[0]*.15+p[0]*.09,d[1]*.15+p[1]*.09,z+.07),(d[0]*.32,d[1]*.32,z+.02),(d[0]*.15-p[0]*.09,d[1]*.15-p[1]*.09,z+.07)],'stem')
    T=math.radians(28);ct,st_=math.cos(T),math.sin(T);q=lambda u,v,w:(u,-w*ct-.02+v*st_*0-(-v)*0-v*st_,.94+v*ct-w*-st_*1.0)
    q=lambda u,v,w:(u,-.03-w*ct+v*st_,.95+v*ct+w*st_)
    for r,m,o,w0 in((.30,'pet2',0,.0),(.27,'pet',.17,.02)):
        for i in range(16):a=i*math.pi/8+o;ca,sa=math.cos(a),math.sin(a);e=.045;b.f([q(ca*.10,sa*.10,w0),q(ca*.2-sa*e,sa*.2+ca*e,w0+.015),q(ca*r,sa*r,w0-.02),q(ca*.2+sa*e,sa*.2-ca*e,w0+.015)],m)
    for j,(r,w0) in enumerate(((.13,.03),(.10,.05),(.05,.058))):b.f([q(math.cos(i*math.pi/7)*r,math.sin(i*math.pi/7)*r,w0) for i in range(14)],'seed' if j!=1 else 'pet2')
    o=b.ob('sf');me=o.data;bpy.data.objects.remove(o);return me
SF=flower();sf=[]
def sow(x,y,s,rz):sf.append((x,y));inst(SF,(x,y,H(x,y)-.03),rz,s)
for k,(x,y,a,b_) in IC.items():
    for f in range(3 if k!='K' else 7):   # แปลงทานตะวันเป็นแถว
        for _ in range(60):
            an=U(0,6.28);r=U(.25,.85);cx,cy=x+math.cos(an)*a*r,y+math.sin(an)*b_*r
            if H(cx,cy)>.45 and segdist(cx,cy)>1.0 and not any(math.hypot(cx-u,cy-v)<max(1,w) for u,v,w in used):break
        else:continue
        ro=U(-.5,.5);n=0
        for i in range(-5,6):
            for j in range(-3,4):
                px,py=cx+(i*.36)*math.cos(ro)-(j*.5)*math.sin(ro)+U(-.06,.06),cy+(i*.36)*math.sin(ro)+(j*.5)*math.cos(ro)+U(-.06,.06)
                if math.hypot(i*.36,j*.5)<1.7 and .45<H(px,py)<1.7 and segdist(px,py)>.8 and not any(math.hypot(px-u,py-v)<max(.7,w*.9) for u,v,w in used):sow(px,py,U(.70,1.0),U(-.3,.3))
    for _ in range(80):   # ดอกยักษ์ประจำเกาะ
        an=U(.2,2.9);r=U(.4,.8);cx,cy=x+math.cos(an)*a*r,y+math.sin(an)*b_*r
        if H(cx,cy)>.42 and segdist(cx,cy)>1.0 and not any(math.hypot(cx-u,cy-v)<max(.9,w) for u,v,w in used):sow(cx,cy,2.9,U(-.15,.15));used.append((cx,cy,.6));break
print('sunflowers',len(sf))
# ---------- ต้นไม้ เรือ ----------
exec(cut(Q,'def cone(','RP=np'));exec(part('def pmesh(','xa=[]'));TRE=0
for k,(x,y,a,b_) in IC.items():
    for _ in range(int(a*b_*1.6)):
        an=U(0,6.28);r=U(.3,.95)**.6;cx,cy=x+math.cos(an)*a*r,y+math.sin(an)*b_*r
        if .45<H(cx,cy)<2.2 and segdist(cx,cy)>1.1 and not any(math.hypot(cx-u,cy-v)<max(1.0,w) for u,v,w in used) and not any(math.hypot(cx-u,cy-v)<.7 for u,v in sf[-4000:]):inst(PT[0 if R()<.8 else 1],(cx,cy,H(cx,cy)-.1),U(0,6.28),U(1.1,1.7));used.append((cx,cy,.9));TRE+=1
exec(cut(Q,'def boat(','def pier('))
for x,y in[(9.5,-20),(-9,-24),(14,9),(-17,8),(5,17),(-3,-13),(21,-9),(-20,-6)]:H(x,y)<-.2 and boat(x,y,U(0,6),1.5)
# ซุ้มท่าเรือมาจากไลท์ทาวน์ (ตะวันออกเฉียงใต้)
for k in'NC':
    x,y,a,b_=IC[k];b=B();gx=x+a*(.72 if k=='N' else .86);z=H(gx,y)
    for s in(-1,1):b.box((gx,y+s*.8,z-.6),(.36,.36,2.6),'stone');b.cyl((gx,y+s*.8,z+2),.3,0,.6,'roof',4);lamp(gx-.45,y+s*.8,z+1.5,30)
    b.box((gx,y,z+1.6),(.3,1.7,.3),'stone');b.box((gx-.17,y,z+.85),(.03,.62,.75),'ban');b.ob('dock')
print('trees',TRE,'lamps',len(LT))
# ---------- หมุดตัวอย่าง (ในเกมวาดด้วย three.js) ----------
if os.environ.get('PINS','1')=='1' and not BAKE:
    for k,cc,em in(('pr',(.62,.40,.10),0),('pm',(.55,.50,.42),0),('ph',(.95,.55,.08),0),('pd',(.03,.35,.25),0),('ps',(.03,.16,.55),0),('pb',(.45,.02,.02),0)):M[k]=flat(k,cc,.45);MK.append(k)
    b=B()
    for x,y,t in P:
        z=max(H(x,y),.52 if H(x,y)<.3 else 0)+.02;b.cyl((x,y,z),.86,.86,.17,'pr',28);b.cyl((x,y,z+.17),.68,.68,.02,'p'+t,28)
    b.ob('pins')
# ---------- ไฟ ฟ้าโพล้เพล้ ----------
fb=B()
for x,y,z,e,c_,r in LT:
    if c_[0]==1 and c_[1]<.6 and math.hypot(x-kx,y-ky)>5.4:fb.cyl((x,y,z-.03),.05,.01,.14,'fire',5)
    l=bpy.data.lights.new('l','POINT');l.energy=e*1.5;l.color=c_;l.shadow_soft_size=r;o=bpy.data.objects.new('l',l);o.location=(x,y,z+.05);col.objects.link(o)
fb.ob('fires')
wd=bpy.data.worlds.new('w');sc.world=wd;wd.use_nodes=True;N=wd.node_tree.nodes;L=wd.node_tree.links;bg=N['Background'];bg.inputs[1].default_value=.30
tc=N.new('ShaderNodeTexCoord');sp=N.new('ShaderNodeSeparateXYZ');L.new(tc.outputs['Generated'],sp.inputs[0]);cr=N.new('ShaderNodeValToRGB');L.new(sp.outputs[2],cr.inputs[0]);L.new(cr.outputs[0],bg.inputs[0]);e=cr.color_ramp.elements;e[0].position=0;e[0].color=(.95,.36,.13,1);e[1].position=.6;e[1].color=(.03,.06,.20,1)
for p_,c_ in((.07,(.62,.22,.17,1)),(.20,(.20,.13,.27,1))):q=e.new(p_);q.color=c_
s=bpy.data.lights.new('sun','SUN');s.energy=2.1;s.color=(1,.70,.46);s.angle=.03;o=bpy.data.objects.new('sun',s);o.rotation_euler=(math.radians(62),0,math.radians(-52));col.objects.link(o);sun=o.rotation_euler.to_matrix()@Vector((0,0,1))
# ---------- อบแสงและส่งออก (ใส่ samples): python van3.py <โฟลเดอร์> 48 แล้ว python3 pack3.py <โฟลเดอร์> van3 ----------
if BAKE:
    ZN=lambda x,y:17 if math.hypot(x-kx,y-ky)<4 else 16 if H1(x,y)<.3 else 15
    exec(part('# ---------- รวมชิ้นนิ่ง',"if os.environ.get('SHOT')").replace("INAMES=(","INAMES=('sf',").replace("o not in(TN,TF)","o not in(TN,TF) and o.name!='sea'").replace('max(H(x,y),.12)','(.54 if H1(x,y)<.3 else max(H(x,y),.12))'))
if os.environ.get('SHOT'):   # ภาพตรวจ / ฉากหลังหน้าต่อสู้: SHOT="x,y,สูงจากพื้น,ก้ม,หัน[,มุมกล้อง];…" RES=กว้างxสูง SAM=samples → shot0.png …
    cam=bpy.data.cameras.new('c');co=bpy.data.objects.new('c',cam);col.objects.link(co);sc.camera=co;cam.clip_end=3000;sc.render.engine='CYCLES';sc.cycles.samples=int(os.environ.get('SAM',10));sc.cycles.use_denoising=True;sc.render.resolution_x,sc.render.resolution_y=map(int,os.environ.get('RES','600x800').split('x'));sc.view_settings.view_transform='AgX';sc.view_settings.exposure=1.2;sc.render.image_settings.file_format='PNG';sc.render.film_transparent='CLEAR' in os.environ
    for n,t in enumerate(os.environ['SHOT'].split(';')):
        v=[float(q) for q in t.split(',')];co.location=(v[0],v[1],max(H(v[0],v[1]),0)+v[2]);co.rotation_euler=(math.radians(90-v[3]),0,math.radians(v[4]));cam.angle=math.radians(v[5] if len(v)>5 else 58);sc.render.filepath=OUT+f'/shot{n}.png';bpy.ops.render.render(write_still=True)
print('done',round(time.time()-T0))
