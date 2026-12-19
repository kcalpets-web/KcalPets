from PIL import Image,ImageDraw
import random,colorsys
random.seed(7)
im=Image.open('tent.png').convert('RGBA');W,H=im.size;px=im.load()
out=Image.new('RGBA',(W,H+2),(0,0,0,0));o=out.load()
for y in range(H):
  for x in range(W):
    r,g,b,a=px[x,y]
    if a==0: continue
    h,s,v=colorsys.rgb_to_hsv(r/255,g/255,b/255)
    if 0.2<h<0.45 and s>0.25:  # ใบไม้เขียว → ใบแห้งเหลืองหม่น
      h=0.10+(h-0.3)*0.25; s=min(1,s*0.75); v=v*0.85
    elif h<0.15 and s>0.3: # ไม้ → ซีด
      s*=0.6; v*=0.85
    r,g,b=[int(c*255) for c in colorsys.hsv_to_rgb(h,s,v)]
    # ฝุ่นทับ
    r=int(r*0.88+150*0.12);g=int(g*0.88+140*0.12);b=int(b*0.88+125*0.12)
    o[x,y+2]=(r,g,b,a)
d=ImageDraw.Draw(out)
# รูขาดบนผ้าใบ
for (x,y) in [(11,15),(12,15),(22,14),(23,13),(19,9)]:
  if o[x,y+2][3]: o[x,y+2]=(58,44,30,255)
# ฝุ่นจุด ๆ
for _ in range(22):
  x=random.randrange(W);y=random.randrange(H)
  if o[x,y+2][3] and random.random()<.8: o[x,y+2]=(206,196,176,255)
# ใยแมงมุมมุมขวาบน
web=(236,236,240,200)
for (x,y) in [(20,6),(21,7),(22,8),(21,9),(20,8),(22,6),(23,7),(19,7)]:
  o[x,y]=web
# ใบไม้แห้งร่วงที่ฐาน
for (x,y,c) in [(4,H+1,(176,128,64,255)),(6,H,(150,104,52,255)),(28,H+1,(176,128,64,255)),(30,H,(196,150,80,255)),(15,H+1,(150,104,52,255))]:
  o[x,y]=c
out.save('tent_old.png')
def show(img,bg,name):
  c=Image.new('RGBA',(img.width+8,img.height+6),bg);c.alpha_composite(img,(4,3 if img.height==H else 1));c.resize((c.width*8,c.height*8),Image.NEAREST).save(name)
bg=(124,190,96,255)
show(im,bg,'a.png');show(out,bg,'b.png')
A=Image.open('a.png');B=Image.open('b.png');C=Image.new('RGBA',(A.width+B.width+40,max(A.height,B.height)),(255,255,255,255));C.paste(B,(0,0));C.paste(A,(B.width+40,0));C.save('compare.png')
