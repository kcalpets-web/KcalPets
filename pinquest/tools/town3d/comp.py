import sys,json,numpy as np
from PIL import Image,ImageFilter,ImageDraw,ImageFont
f=sys.argv[1];pins=len(sys.argv)>2;K=float(sys.argv[2]) if pins else 1;WD=len(sys.argv)>3
im=Image.open(f+'.png').convert('RGB');W,H=im.size;P=json.load(open(f+'.json'));rng=np.random.default_rng(3)
a=np.asarray(im).astype(float)/255
def noise(c):
    o=np.zeros((H,W))
    for k in range(5):
        n=c*2**k;o+=np.asarray(Image.fromarray((rng.random((int(n*H/W)+2,n))*255).astype('uint8')).resize((W,H),3)).astype(float)/255/2**k
    return (o-o.min())/(o.max()-o.min())
y,x=np.mgrid[0:H,0:W];cx=np.array([p[0] for p in P]);cy=np.array([p[1] for p in P])
ex=np.abs(x/W-.5)/.5;ey=np.abs(y/H-.52)/.40;d=(ex**2.4+ey**2.4)**(1/2.4)
m=np.clip((d-.86)/.4,0,1)*np.clip(noise(4)*1.9-.45,0,1)*.8+np.clip(noise(5)-.55,0,1)*.28
if WD:
    e=np.minimum(np.minimum(x,W-x)/W,np.minimum(y,H-y)/W);m=np.clip(1-e/.10,0,1)**1.3*np.clip(noise(5)*1.6-.15,0,1)*.9+np.clip(noise(6)-.56,0,1)*.75
fog=np.array([.20,.24,.31]);a=a*(1-m[...,None])+fog*m[...,None]
b=Image.fromarray((np.clip(a,0,1)*255).astype('uint8'));br=np.asarray(b).astype(float)/255;hi=br*np.clip((br.max(2)-.6)/.4,0,1)[...,None];hi=Image.fromarray((hi*255).astype('uint8'))
for r,k in((W*.006*(.4 if WD else 1),.6),(W*.025*(.4 if WD else 1),.75)):a+=np.asarray(hi.filter(ImageFilter.GaussianBlur(r))).astype(float)/255*k*np.array([1,.72,.45])
rn=Image.new('L',(W,H));dr=ImageDraw.Draw(rn)
for i in range(0 if WD else 1500):
    u,v,l=rng.random()*W*1.1,rng.random()*H,W*(.01+.02*rng.random());dr.line((u,v,u-l*.2,v+l),fill=int(20+45*rng.random()),width=max(1,W//1200))
a+=np.asarray(rn.filter(ImageFilter.GaussianBlur(.6))).astype(float)[...,None]/255*np.array([.7,.8,1])*.6
vg=1-.45*np.clip(((x/W-.5)**2*1.8+(y/H-.5)**2*2.2)*1.7,0,1);a=np.clip(a*vg[...,None],0,1)
im=Image.fromarray((a*255).astype('uint8'));im.save(f+'-bg.png')
if pins:
    S=3;o=Image.new('RGBA',(W*S,H*S));g=ImageDraw.Draw(o);R=W*.0092*S*K
    C={'s':(120,180,235),'m':(196,38,34),'h':(236,178,72),'d':(120,170,140),'b':(160,60,210)}
    for px,py,t in P:
        X,Y=px*W*S,py*H*S;r=R*(1.25 if t!='m' else 1);
        g.ellipse((X-r*1.15,Y-r*.95,X+r*1.25,Y+r*1.35),fill=(0,0,0,130));g.ellipse((X-r,Y-r,X+r,Y+r),fill=(24,20,18,255),outline=(206,170,104,255),width=int(r*.2));q=r*.55;g.ellipse((X-q,Y-q,X+q,Y+q),fill=C[t]+(255,));q2=r*.18;g.ellipse((X-q*.5-q2,Y-q*.5-q2,X-q*.5+q2,Y-q*.5+q2),fill=(255,240,220,200))
    o=o.resize((W,H),1);im=Image.alpha_composite(im.convert('RGBA'),o).convert('RGB');im.save(f+'-pins.jpg',quality=92)
