# แปลงผลจาก lt3.py ลงเกม · python3 pack3.py <โฟลเดอร์จาก lt3.py|van3.py> [lt3|van3] → js/<ชื่อ>-data.js + img/<ชื่อ>/*.webp
import sys,os,json,base64,numpy as np
from PIL import Image,ImageFilter
I=sys.argv[1];N=sys.argv[2] if len(sys.argv)>2 else 'lt3';D=os.path.dirname(os.path.abspath(__file__));G=D+'/../..';A=G+f'/img/{N}/';os.makedirs(A,exist_ok=True)
m=json.load(open(I+'/meta.json'));MK=m['mk'];gr=np.load(I+'/grid.npz')
b=lambda a:base64.b64encode(np.ascontiguousarray(a).tobytes()).decode()
enc=lambda L,k:(np.clip(L/k,0,1)**(1/2.2)*255+.5).astype('u1')
# ผิววัสดุ: [ภาพ,สเกล,สี,สว่าง] ให้ตรงกับ mat()/flat() ใน city.py, lt3.py
TX=dict(stone=('castle_wall_slates',.9),pale=('castle_wall_slates',.7),plaster=('plastered_stone_wall',1.3),roof=('roof_slates_02',1.5),roofr=('roof_slates_02',1.5),gold=('roof_slates_02',1.2),cob=('cobblestone_floor_08',.75),ground=('rock_wall_08',.4),rock=('rock_wall_08',.35),snowr=('roof_slates_02',1.5),teal=('roof_slates_02',1.2),sand=('plastered_stone_wall',.8),sand2=('plastered_stone_wall',.8),redr=('roof_slates_02',1.2),bark=('rock_wall_08',.6),wgold=('plastered_stone_wall',.8))
def geo(pos,mat,light,names,uvs=True):
    out=[]
    for i,k in enumerate(names):
        s=np.repeat(mat==i,3)
        if not s.any():continue
        p=pos[s].reshape(-1,3,3);n=np.cross(p[:,1]-p[:,0],p[:,2]-p[:,0]);ok=np.linalg.norm(n,axis=1)>1e-7;p=p[ok];n=n[ok]/np.linalg.norm(n[ok],axis=1)[:,None]
        L=light[s].reshape(-1,3,3)[ok] if light is not None else np.zeros_like(p)
        ax=np.abs(n).argmax(1);sc=TX.get(k,(0,1))[1];uv=np.where((ax==2)[:,None,None],p[...,[0,1]],np.where((ax==1)[:,None,None],p[...,[0,2]],p[...,[1,2]]))*sc
        if k in TX and uvs:uv=uv-np.floor(uv.min(1,keepdims=True))
        rows=np.concatenate([np.round(p*400).reshape(-1,3),np.round(uv*2000).reshape(-1,2)*(k in TX),enc(L,4).reshape(-1,3),np.round(np.repeat(n,3,0)*127)],1).astype('i4')
        u,inv=np.unique(rows,axis=0,return_inverse=True);inv=inv.ravel()
        out.append(dict(m=k,n=len(u),p=u[:,:3],uv=u[:,3:5],l=u[:,5:8].astype('u1'),no=u[:,8:11].astype('i1'),i=inv))
    return out
def pack(g):
    r=[]
    for e in g:
        lo=e['p'].min(0);sp=int(max((e['p']-lo).max(),1));q=np.round((e['p']-lo)/sp*65535).astype('<u2')
        r.append(dict(m=e['m'],n=e['n'],o=[round(float(v)/400,4) for v in lo],s=sp/400,p=b(q),uv=b(np.clip(e['uv'],0,65535).astype('<u2')) if e['m'] in TX else '',l=b(e['l']),no=b(e['no']),i=b(e['i'].astype('<u2' if e['n']<65536 else '<u4'))))
    return r
st=np.load(I+'/static.npz');fa=np.load(I+'/far.npz');pr=np.load(I+'/protos.npz',allow_pickle=True)
far=fa['pos'].copy();fL=fa['light'].copy()
if N in('vadu3','tar3'):   # แถวแรกใต้แผ่นใกล้ถูกกดลงตอนอบ (duo3.py) ยกกลับ + ใช้แสงของจุดข้างนอก ไม่งั้นเห็นน้ำเป็นแถบ
    x0,x1,y0,y1=m['near'];dn=np.minimum(np.minimum(far[:,0]-x0,x1-far[:,0]),np.minimum(far[:,1]-y0,y1-far[:,1]));r=(dn>.05)&(dn<1.52);far[r,2]+=1.5+2*dn[r];ou=np.where((dn<=.05)&(dn>-3.2))[0];uu,iv=np.unique(far[r],axis=0,return_inverse=True);near=np.array([ou[np.argmin(((far[ou]-p)**2).sum(1))] for p in uu]);fL[r]=fL[near[iv.ravel()]]
fL=fL*.86+np.array([.016,.034,.020],'f4')*np.exp(-fL.max(1,keepdims=True)/.05) if N=='lut3' else fL;fl=enc(fL,1);u,inv=np.unique(np.concatenate([np.round(far*100),fl],1).astype('i4'),axis=0,return_inverse=True)
out=dict(sun=[round(v,4) for v in m['sun']],near=m['near'],grid=m['grid'],edges=m['edges'],pins=m['pins'],static=pack(geo(st['pos'],st['mat'],st['light'],MK)),far=dict(p=b(u[:,:3].astype('<i2')),l=b(u[:,3:].astype('u1')),i=b(inv.ravel().astype('<u2' if len(u)<65536 else '<u4')),w=len(u)>=65536))
nv=gr['near'];out['nearg']=dict(p=b(np.round(nv*100).astype('<i2')),f=b(gr['nearf'].astype('<u2' if len(nv)<65536 else '<u4')),w=len(nv)>=65536)
ks=sorted({i[0] for i in m['inst']});out['protos']={k:pack(geo(pr[k+'|pos'],pr[k+'|mat'],None,list(pr[k+'|names']))) for k in ks}
ins={k:[] for k in ks}
for i in m['inst']:ins[i[0]].append(i[1:])
out['inst']={k:b(np.array(v,'<f4')) for k,v in ins.items()}
open(G+f'/js/{N}-data.js','w').write('// แผนที่ 3D ทีละเมือง · สร้างจาก tools/town3d/pack3.py ห้ามแก้ตรงๆ\nconst '+N.upper()+'='+json.dumps(out,separators=(',',':'),ensure_ascii=False)+';\n')
sd=np.clip(gr['sd'][::-1].astype('f4')*20+128,0,255).astype('u1');Image.fromarray(sd).resize((sd.shape[1]*2//2,sd.shape[0])).save(A+'sea.webp',quality=90)
if os.path.exists(I+'/ground.npy'):
  gd=np.load(I+'/ground.npy').astype('f4')
  if N=='lut3':   # พื้นใต้ป่าทึบไม่ให้ดำสนิท: เติมแสงจางๆ มีลายใบไม้
    r_=np.random.default_rng(2);h_,w_=gd.shape[:2];nz=sum(np.asarray(Image.fromarray(r_.random((h_//k,w_//k)).astype('f4')).resize((w_,h_),3))*q for k,q in((48,.4),(14,.35),(5,.25)))[...,None]
    gd=gd*.86+np.array([.016,.034,.020],'f4')*(.45+1.1*nz)*np.exp(-gd.max(2,keepdims=True)/.05)
  Image.fromarray(enc(gd,1)).filter(ImageFilter.MedianFilter(7)).filter(ImageFilter.GaussianBlur(.8)).save(A+'ground.webp',quality=86,method=6)
if N=='lt3':   # ผิววัสดุใช้ร่วมกันทุกเมือง
  for t in sorted({v[0] for v in TX.values()}):Image.open(f'{D}/tex/{t}_diff.jpg').convert('RGB').resize((512,512),Image.LANCZOS).save(A+t+'.webp',quality=78,method=6)
tr=lambda g:sum(len(base64.b64decode(e['i']))//(2 if e['n']<65536 else 4)//3 for e in g)
print('data MB',round(os.path.getsize(G+f'/js/{N}-data.js')/1e6,2),'img KB',sum(os.path.getsize(A+f) for f in os.listdir(A))//1000,'tris static',tr(out['static']),'inst',sum(tr(out['protos'][k])*len(ins[k]) for k in ks),{k:(len(ins[k]),tr(out['protos'][k])) for k in ks})
