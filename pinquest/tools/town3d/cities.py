# python3 cities.py <ภาพจาก world2.py 1376 24> <ออก.webp> — หมอกขอบ+แสงฟุ้งโทนเดียวกับ pack.py สำหรับหน้าเส้นทาง 7 เมือง
import sys,os,numpy as np
from PIL import Image,ImageFilter
s=open(os.path.dirname(os.path.abspath(__file__))+'/pack.py').read();rng=np.random.default_rng(3);GW,GH=688,1032
exec(s[s.index('def noise'):s.index('FG=')])
im=Image.open(sys.argv[1]).convert('RGB');a=np.asarray(im).astype('f')/255;hi=a*np.clip((a.max(2)-.6)/.4,0,1)[...,None];hi=Image.fromarray((hi*255).astype('uint8'))
for r,k in((1,.45),(3,.6)):a=a+np.asarray(hi.filter(ImageFilter.GaussianBlur(r))).astype('f')/255*k*np.array([1,.72,.45],'f')
m=np.asarray(Image.fromarray((np.clip(fog,0,1)*255).astype('uint8')).resize(im.size,2)).astype('f')[...,None]/255
a=a*(1-m)+np.array([.13,.16,.21],'f')*m;Image.fromarray((np.clip(a,0,1)*255).astype('uint8')).save(sys.argv[2],quality=84,method=6)
