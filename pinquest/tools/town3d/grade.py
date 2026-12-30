# แต่งฉากหลังต่อสู้ให้เป็นกลางคืน: python3 grade.py <เข้า.png> <ออก.webp> [hall]  (เข้า = ภาพพื้นใสจาก lt3.py ที่ใช้ CLEAR=1 หรือภาพจาก hall.py)
import sys,random
from PIL import Image,ImageDraw,ImageFilter,ImageChops
a=Image.open(sys.argv[1]).convert('RGBA');W,H=a.size;random.seed(4)
if len(sys.argv)>3:o=a.convert('RGB').point(lambda v:int(v*.86))
else:
    g=Image.new('RGB',(1,H));T=[(0,(9,13,34)),(.42,(27,38,78)),(.62,(74,70,104)),(.74,(128,92,92)),(1,(128,92,92))]
    for y in range(H):
        t=y/H;i=max(k for k in range(4) if T[k][0]<=t);f=(t-T[i][0])/(T[i+1][0]-T[i][0]);g.putpixel((0,y),tuple(int(p+(q-p)*f) for p,q in zip(T[i][1],T[i+1][1])))
    o=g.resize((W,H));d=ImageDraw.Draw(o)
    for _ in range(150):x,y=random.randrange(W),int(random.random()**1.5*H*.5);c=random.randrange(120,240);r=random.random()*1.3;d.ellipse((x-r,y-r,x+r,y+r),fill=(c,c,min(255,c+15)))
    r,gg,b=a.convert('RGB').split();lum=a.convert('L');hot=lum.point(lambda v:max(0,min(255,int((v-150)*2.6))));n=Image.merge('RGB',(r.point(lambda v:int(v*.47)),gg.point(lambda v:int(v*.50)),b.point(lambda v:int(v*.68))));warm=Image.merge('L',(ImageChops.subtract(r,b),)).point(lambda v:min(255,int(v*3.2)))
    lit=Image.merge('RGB',(r.point(lambda v:int(v*.95)),gg.point(lambda v:int(v*.80)),b.point(lambda v:int(v*.62))));n=Image.composite(lit,n,warm.filter(ImageFilter.GaussianBlur(5)).point(lambda v:int(v*.8)))
    o.paste(n,(0,0),a.getchannel('A'));gl=Image.composite(lit,Image.new('RGB',(W,H)),ImageChops.multiply(hot,warm)).filter(ImageFilter.GaussianBlur(14));o=ImageChops.screen(o,gl)
o=o.filter(ImageFilter.GaussianBlur(1.2));v=Image.new('L',(W//8,H//8),0);ImageDraw.Draw(v).ellipse((-W//40,-H//30,W//8+W//40,H//8+H//50),fill=255);v=v.filter(ImageFilter.GaussianBlur(W//50)).resize((W,H));o=Image.composite(o,o.point(lambda q:int(q*.45)),v);o.save(sys.argv[2],quality=80,method=6)
