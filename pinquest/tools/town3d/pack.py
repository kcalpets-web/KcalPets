# python pack.py <โฟลเดอร์แผ่นจาก TILES=1 world.py> — หมอกขอบโลก+แสงฟุ้ง → img/earth/*.webp และ js/earth.js
import sys,json,os,numpy as np
from PIL import Image,ImageFilter
D=sys.argv[1].rstrip('/');R=os.path.join(os.path.dirname(os.path.abspath(__file__)),'../..');T,M=860,48;O=R+'/img/earth';os.makedirs(O,exist_ok=True)
rng=np.random.default_rng(3);GW,GH=688,1032
def noise(c):
    o=np.zeros((GH,GW),'f')
    for k in range(5):n=c*2**k;o+=np.asarray(Image.fromarray((rng.random((int(n*1.5)+2,n))*255).astype('uint8')).resize((GW,GH),3)).astype('f')/255/2**k
    return (o-o.min())/(o.max()-o.min())
y,x=np.mgrid[0:GH,0:GW];e=np.minimum(np.minimum(x,GW-x)/GW,np.minimum(y,GH-y)/GW)
fog=np.clip(1-e/.05,0,1)**1.3*np.clip(noise(5)*1.6+.1,0,1)*.95+np.clip(noise(7)-.6,0,1)*.55
FG=Image.fromarray((np.clip(fog,0,1)*255).astype('uint8'));BF=O+'/base.webp';base=Image.open(BF).convert('RGB').resize((8*172,12*172)) if os.path.exists(BF) else Image.new('RGB',(8*172,12*172));done=0
for r in range(12):
    for c in range(8):
        f=f'{D}/{r}-{c}.png'
        if not os.path.exists(f):continue
        im=Image.open(f).convert('RGB');a=np.asarray(im).astype('f')/255;hi=a*np.clip((a.max(2)-.6)/.4,0,1)[...,None];hi=Image.fromarray((hi*255).astype('uint8'))
        for s,k in((3,.45),(12,.6)):a=a+np.asarray(hi.filter(ImageFilter.GaussianBlur(s))).astype('f')/255*k*np.array([1,.72,.45],'f')
        a=a[M:-M,M:-M];m=np.asarray(FG.resize((T,T),2,box=(c*GW/8,r*GH/12,(c+1)*GW/8,(r+1)*GH/12))).astype('f')[...,None]/255
        a=a*(1-m)+np.array([.13,.16,.21],'f')*m;im=Image.fromarray((np.clip(a,0,1)*255).astype('uint8'));im.save(f'{O}/{r}-{c}.webp',quality=80,method=5);base.paste(im.resize((172,172),1),(c*172,r*172));done+=1
base.save(O+'/base.webp',quality=82,method=6)
g=json.load(open(D+'.json'));p=[[round(a*8600),round(b*12900),t,z] for a,b,t,z in g['pins']]
open(R+'/js/earth.js','w').write('// เอิร์ทแลนทั้งแผ่นดิน · ไฟล์นี้สร้างจาก tools/town3d/pack.py ห้ามแก้ตรงๆ · หมุด [x,y,ชนิด,เขต]\nconst EARTH={w:8600,h:12900,\npins:'+json.dumps(p,separators=(',',':'))+',\nroads:'+json.dumps(g['edges'],separators=(',',':'))+'};\n')
print('แผ่น',done,'รวม MB',round(sum(os.path.getsize(O+'/'+f) for f in os.listdir(O))/1e6,1))
