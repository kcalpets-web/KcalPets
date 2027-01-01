# ส่งออกตัวละครเป็นโมเดลมีกระดูกสำหรับฉากต่อสู้ 3D · RIG=<ไฟล์ออก.bin> python chars.py <ร่าง> x 1 · เรียกจาก chars.py หลัง mini()
# ไฟล์: uint32 ความยาวหัว + JSON หัว + ข้อมูล (pos int16x3 · nor int8x4 · ao uint8x4 · กระดูก uint8x4 · น้ำหนัก uint8x4 · index uint16/32 ต่อวัสดุ) แกน three.js: หันไป +Z ขึ้น +Y
import json,struct
sc.render.engine='CYCLES';sc.cycles.samples=24
J={'war':dict(ar=((-.25,0,1.41),(-.37,0,1.17),(-.41,-.2,1.03)),al=((.25,0,1.41),(.36,-.02,1.17),(.27,-.26,1.12)),lr=((-.095,0,.93),(-.135,-.05,.5),(-.16,-.03,.09)),ll=((.095,0,.93),(.15,0,.5),(.19,.05,.09))),
 'mare':dict(ar=((-.27,0,1.40),(-.46,0,1.14),(-.47,-.17,.90)),al=((.27,0,1.40),(.46,-.05,1.14),(.42,-.20,1.40)),lr=((-.11,.03,.92),(-.24,-.10,.52),(-.24,.06,.13)),ll=((.11,.03,.92),(.24,-.10,.52),(.24,.06,.13)))}[W]
J={k:[mz(V(*p)) for p in v] for k,v in J.items()};HP=mz(V(0,0,.95));CH=mz(V(0,0,1.12));NK=mz(V(0,0,1.5))
BN=['hips','spine','head','armR','foreR','armL','foreL','thighR','shinR','thighL','shinL','cape1','cape2','wingR','wingL','wpnR','wpnL']
PAR={'hips':None,'spine':'hips','head':'spine','armR':'spine','foreR':'armR','armL':'spine','foreL':'armL','thighR':'hips','shinR':'thighR','thighL':'hips','shinL':'thighL','cape1':'spine','cape2':'cape1','wingR':'spine','wingL':'spine','wpnR':'foreR','wpnL':'foreL'}
PV={'hips':HP,'spine':CH,'head':NK,'armR':J['ar'][0],'foreR':J['ar'][1],'armL':J['al'][0],'foreL':J['al'][1],'thighR':J['lr'][0],'shinR':J['lr'][1],'thighL':J['ll'][0],'shinL':J['ll'][1],'cape1':mz(V(0,.12,1.40)),'cape2':mz(V(0,.3,.62)),'wingR':mz(V(-.09,.17,1.2)),'wingL':mz(V(.09,.17,1.2)),'wpnR':J['ar'][2],'wpnL':J['al'][2]}
I=BN.index
def sd(p,a,b):d=b-a;t=np.clip(((p-a)@d)/(d@d),0,1);return np.linalg.norm(p-a-t[:,None]*d,axis=1)
def chain(p,c):return np.minimum(sd(p,c[0],c[1]),sd(p,c[1],c[2]))
def bend(p,c,w=.045):   # 0 = ท่อนบน 1 = ท่อนล่าง เกลี่ยตรงข้อ
    a,b,d=c;n=(b-a)/np.linalg.norm(b-a)+(d-b)/np.linalg.norm(d-b);n/=np.linalg.norm(n);return np.clip(((p-b)@n)/(2*w)+.5,0,1)
def two(n,i,j,t):
    B=np.zeros((n,4),int);Wt=np.zeros((n,4));B[:,0]=i;B[:,1]=j;Wt[:,0]=1-t;Wt[:,1]=t;return B,Wt
def weights(o,p):
    t=TAGS[o.name];m=o.data.materials[0].name.split('.')[0];sl=o['sl'];n=len(p);c=p.mean(0);one=lambda b:two(n,I(b),0,np.zeros(n))
    if sl.startswith('sword'):return one('wpnR')
    if sl.startswith('shield'):return one('wpnL')
    if t[0]=='head' or sl=='h0':return one('head')
    if t[0]=='wing':return one('wingR' if c[0]<0 else 'wingL')
    if t[0]=='fix':
        q={k:np.linalg.norm(c-PV2) for k,PV2 in(('wpnR',J['ar'][2]),('wpnL',J['al'][2]),('shinR',J['lr'][2]),('shinL',J['ll'][2]),('spine',mz(V(0,-.19,1.27))))};return one(min(q,key=q.get))
    if m in('red','memb'):   # ผ้าคลุมหลัง / ชายผ้าหน้า
        if p[:,2].max()>NK[2]-.2 and c[1]>0:
            z=p[:,2];zt,zm,zb=PV['cape1'][2],PV['cape2'][2],z.min();f=np.clip((zt-z)/(zt-zm),0,1);g=np.clip((zm+.08-z)/(.20),0,1);B=np.zeros((n,4),int);Wt=np.zeros((n,4));B[:]=[I('spine'),I('cape1'),I('cape2'),0];Wt[:,0]=(1-f)**1.5;Wt[:,1]=(1-Wt[:,0])*(1-g);Wt[:,2]=(1-Wt[:,0])*g;return B,Wt
        return one('hips')
    da=[chain(p,J[k]).mean() for k in('ar','al','lr','ll')];k=int(np.argmin(da));tor=sd(p,HP,NK).mean()
    wide=np.ptp(p[:,0])
    if c[2]<HP[2]+.02 and (da[2]<.11 or da[3]<.11) and abs(c[0])>.03:
        s=2 if c[0]<0 else 3;cc=J[('ar','al','lr','ll')[s]];return two(n,I('thighR' if s==2 else 'thighL'),I('shinR' if s==2 else 'shinL'),bend(p,cc))
    if min(da[0],da[1])<.14 and abs(c[0])>.16 and wide<.5:
        s=0 if c[0]<0 else 1;cc=J['ar' if s==0 else 'al'];return two(n,I('armR' if s==0 else 'armL'),I('foreR' if s==0 else 'foreL'),bend(p,cc))
    return two(n,I('hips'),I('spine'),np.clip((p[:,2]-HP[2]+.02)/.10,0,1))
WG=os.environ.get('WG','1');KEEP=('b','h0','sword'+WG,'shield'+WG)   # WG = ระดับอาวุธ 1–3
for o in list(GRP):
    if o['sl'] not in KEEP:GRP.remove(o);bpy.data.objects.remove(o)
for o in GRP:
    me=o.data;ar=sum(f.area for f in me.polygons);tgt=np.clip(ar*(26000 if TAGS[o.name][0]=='head' else 15000),150,5200);n=len(me.polygons)*2
    if n>tgt:m=o.modifiers.new('d','DECIMATE');m.ratio=tgt/n
    m=o.modifiers.new('t','TRIANGULATE')
dg=bpy.context.evaluated_depsgraph_get()
for o in GRP:me=bpy.data.meshes.new_from_object(o.evaluated_get(dg));o.modifiers.clear();o.data=me
# AO อบลงจุด
bpy.ops.object.select_all(action='DESELECT')
for o in GRP:
    a=o.data.color_attributes.new('ao','FLOAT_COLOR','POINT');o.data.color_attributes.active_color=a;o.select_set(True)
bpy.context.view_layer.objects.active=GRP[0]
wd=bpy.data.worlds.new('w');sc.world=wd;wd.light_settings.distance=.35
bpy.ops.object.bake(type='AO',target='VERTEX_COLORS')
G3={};tipv=None
for o in GRP:
    me=o.data;n=len(me.vertices);p=np.empty(n*3);me.vertices.foreach_get('co',p);p=p.reshape(-1,3);nr=np.empty(n*3);me.vertices.foreach_get('normal',nr);nr=nr.reshape(-1,3);ao=np.empty(n*4);me.color_attributes['ao'].data.foreach_get('color',ao);ao=ao.reshape(-1,4)[:,0]
    f=np.empty(len(me.polygons)*3,int);me.polygons.foreach_get('vertices',f);B,Wt=weights(o,p);m=me.materials[0].name.split('.')[0]
    if o['sl']==KEEP[2]:d=np.linalg.norm(p-PV['wpnR'],axis=1);q=p[d.argmax()];tipv=q if tipv is None or np.linalg.norm(q-PV['wpnR'])>np.linalg.norm(tipv-PV['wpnR']) else tipv
    key=m+('|w' if o['sl']==KEEP[2] else '|s' if o['sl']==KEEP[3] else '');g=G3.setdefault(key,dict(p=[],n=[],a=[],b=[],w=[],f=[],c=0));g['p'].append(p);g['n'].append(nr);g['a'].append(ao);g['b'].append(B);g['w'].append(Wt);g['f'].append(f+g['c']);g['c']+=n
T3=lambda p:np.stack([p[...,0],p[...,2],-p[...,1]],-1)
def spec(n):
    m=mats[n];b=m.node_tree.nodes['Principled BSDF'];e=next((x for x in m.node_tree.nodes if x.type=='VALTORGB' and len(x.color_ramp.elements)==3),None);col=list(e.color_ramp.elements[1].color)[:3] if e else list(b.inputs['Base Color'].default_value)[:3];r=next((x for x in m.node_tree.nodes if x.type=='MAP_RANGE'),None)
    return dict(c=[round(v,4) for v in col],r=round((r.inputs[3].default_value+r.inputs[4].default_value)/2,3) if r else .5,m=b.inputs['Metallic'].default_value,e=b.inputs['Emission Strength'].default_value if not e else 0)
H=dict(bones=[dict(n=b,p=I(PAR[b]) if PAR[b] else -1,at=[round(float(v),4) for v in T3(PV[b])]) for b in BN],scale=2.0/32767,groups=[],foot=[[round(float(v),4) for v in T3(J[k][2])] for k in('lr','ll')],tip=None if tipv is None else [round(float(v),4) for v in T3(tipv)],hand=[[round(float(v),4) for v in T3(J[k][2])] for k in('ar','al')]);D_=b'';tot=0
for k,g in G3.items():
    p=T3(np.concatenate(g['p']));nr=T3(np.concatenate(g['n']));a=np.clip(np.concatenate(g['a']),0,1);B=np.concatenate(g['b']);Wt=np.concatenate(g['w']);f=np.concatenate(g['f']);Wt=Wt/Wt.sum(1,keepdims=True);wq=np.round(Wt*255).astype(int);wq[:,0]+=255-wq.sum(1);n=len(p);big=n>65535
    parts=[np.clip(np.round(p/2*32767),-32767,32767).astype('<i2'),np.concatenate([np.round(nr*127),np.zeros((n,1))],1).astype('i1'),np.stack([np.round(a*255)]*3+[np.full(n,255)],1).astype('u1'),B.astype('u1'),wq.astype('u1'),f.astype('<u4' if big else '<u2')];off=[]
    for q in parts:
        D_+=b'\0'*(-len(D_)%4);off.append(len(D_));D_+=q.tobytes()
    H['groups'].append(dict(name=k,n=n,i=len(f),big=big,off=off,**spec(k.split('|')[0])));tot+=len(f)//3
h=json.dumps(H).encode();h+=b' '*(-len(h)%4);open(os.environ['RIG'],'wb').write(struct.pack('<I',len(h))+h+D_);print('ok rig',W,'สามเหลี่ยม',tot,'ไฟล์',len(D_)//1024,'KB',[(g['name'],g['n']) for g in H['groups']])
