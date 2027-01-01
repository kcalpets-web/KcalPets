# ฉากหลังต่อสู้ วาดู/ทาร์: python3 grade34.py <เข้า.png พื้นใส> <ออก.webp> vad|tar
import sys,random,numpy as np
from PIL import Image,ImageFilter
a=Image.open(sys.argv[1]).convert('RGBA');W,H=a.size;q=np.asarray(a).astype(float);A=q[...,3:]/255;c=q[...,:3];v=sys.argv[3]=='vad'
yy=np.arange(H)[:,None]*np.ones((1,W));hole=(c.max(-1)<10)&(A[...,0]>.9)&(yy>H*.72);pc=np.median(c[(yy>H*.9)&(A[...,0]>.9)&(c.max(-1)>40)&(c[...,0]>c[...,2]*(1.02 if v else 1.3))],0);c[hole]=pc   # รูตรงหมุด (เรนเดอร์ PINS=0)
T=[(0,(16,26,62)),(.35,(46,72,124)),(.62,(132,156,196))] if v else [(0,(26,24,58)),(.35,(96,58,84)),(.62,(226,142,98))]
t=np.linspace(0,1,H);sky=np.stack([np.interp(t,[x[0] for x in T],[x[1][i] for x in T]) for i in range(3)],-1)[:,None]*np.ones((1,W,1));random.seed(4)
for _ in range(110):x,y=random.randrange(1,W-1),int(random.random()**1.5*H*.34);sky[y:y+2,x:x+2]=random.randrange(130,240)
hot=np.clip((c.mean(-1,keepdims=True)-170)/60,0,1)*(c[...,:1]>c[...,2:]*1.08);k=np.array([.66,.70,.84] if v else [.80,.70,.66]);o=sky*(1-A)+(c*k*(1-hot)+c*hot)*A
r=Image.fromarray(np.clip(o,0,255).astype('uint8')).crop((int(W*.04),0,int(W*.96),int(H*.92))).resize((1100,880),3).filter(ImageFilter.GaussianBlur(1.1))
y,x=np.mgrid[0:880,0:1100];d=np.clip(1.18-.42*(((x-550)/550)**2+((y-420)/460)**2),.45,1)[...,None];Image.fromarray((np.asarray(r)*d).astype('uint8')).save(sys.argv[2],quality=84)
