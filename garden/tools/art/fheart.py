# หัวใจแห่งแฟรี่ 8 ดวง + ดวงรวม · python3 fheart.py → fheart.png / fheart.json
from PIL import Image, ImageDraw, ImageFont
import json
# หัวใจ 21×19 · o ขอบ · d เงา · m กลาง · l สว่าง · w ไฮไลต์
HEART = [
"....ooooo...ooooo....",
"...ommmmmo.ommmmmo...",
"..omlllmmmommmmmmmo..",
".omlwwllmmmmmmmmmmdo.",
".omlwllmmmmmmmmmmmdo.",
"omllllmmmmmmmmmmmmmdo"[:21],
"omllmmmmmmmmmmmmmmddo"[:21],
"ommmmmmmmmmmmmmmmmddo",
"ommmmmmmmmmmmmmmmmddo",
".ommmmmmmmmmmmmmmddo.",
"..ommmmmmmmmmmmmddo..",
"...ommmmmmmmmmmddo...",
"....ommmmmmmmmddo....",
".....ommmmmmmddo.....",
"......ommmmmddo......",
".......ommmddo.......",
"........ommdo........",
".........odo.........",
"..........o..........",
]
# ลายเล็ก 7×6 ตรงกลาง · e = สีลาย · f = สีลายอ่อน
EMB = {
 'lotus':  ["...e...","..efe..",".eefee.","eefffee",".eeeee.","......."],
 'shell':  ["..eee..",".efefe.","efefefe","efefefe",".eeeee.","..e.e.."],
 'shroom': [".eeeee.","efefefe","eeeeeee","..fff..","..fff..","......."],
 'sun':    ["e..e..e",".eeeee.",".efffe.","eefffee",".eeeee.","e..e..e"],
 'gear':   ["..e.e..",".eeeee.","eef.fee",".ef.fe.","eeeeeee","..e.e.."],
 'flame':  ["...e...","..ee...","..efe..",".effee.",".effe..","..ee..."],
 'fly':    [".f...f.","ff.e.ff",".feeef.","..eee..","..efe..","...e..."],
 'star':   ["...e...","...e...","eeefeee",".eefee.",".e.e.e.","e.....e"],
}
SETS = [ # id ชื่อไทย ชื่ออังกฤษ ลาย ขอบ เงา กลาง สว่าง ไฮไลต์ ลาย ลายอ่อน
 ('marsh','บึงบัว','Lotus Marsh','lotus','#2c4a2e','#3f8a4a','#6cc06a','#a8e690','#effbe0','#f28ab0','#ffe0ec'),
 ('shore','หาดทราย','Sandy Shore','shell','#1f3a5a','#2f78b8','#4fb0e6','#9ad8f6','#eafaff','#fff1d6','#f2b48a'),
 ('shroom','ป่าเห็ด','Mushroom Wood','shroom','#4a1f3a','#9a3058','#d8506e','#f08aa0','#ffe6ec','#fff4e6','#e8c8a0'),
 ('desert','ทะเลทราย','Dune Isle','sun','#5a3a14','#c07a1e','#eab23a','#f8dc7a','#fffbe6','#fff4c0','#c0601e'),
 ('ruins','เมืองร้าง','Old Town','gear','#3a3048','#6a5a8a','#9a8ac0','#c8bce6','#f4f0ff','#e8c070','#7a5a2a'),
 ('light','ประภาคาร','Lighthouse','flame','#5a2414','#c0482a','#f07a3a','#ffb070','#fff0e0','#ffe26a','#fff8d0'),
 ('fly','เกาะหิ่งห้อย','Firefly Isle','fly','#1a2448','#2e4a8a','#4a6ab8','#8aa6e0','#eef2ff','#f6f06a','#fffbc0'),
 ('north','ดาวเหนือ','North Star','star','#1e4a5a','#3a9ab0','#6ad0e6','#b0f0fa','#f4ffff','#ffffff','#d0e6ff'),
]
def heart(c, emb):
  o,d,m,l,w,e,f = c
  P={'o':o,'d':d,'m':m,'l':l,'w':w}
  im=Image.new('RGBA',(21,19),(0,0,0,0)); px=im.load()
  for y,row in enumerate(HEART):
    for x,ch in enumerate(row):
      if ch in P: px[x,y]=Image.new('RGB',(1,1),P[ch]).getpixel((0,0))+(255,)
  if emb:
    E={'e':e,'f':f}
    for y,row in enumerate(EMB[emb]):
      for x,ch in enumerate(row):
        if ch in E: px[7+x,5+y]=Image.new('RGB',(1,1),E[ch]).getpixel((0,0))+(255,)
  return im
def rainbow():
  im=heart(('#3a2a5a','#000','#000','#000','#fff','#fff','#fff'),None); px=im.load()
  cols=['#f2708a','#f6a050','#f6dc5a','#7ad07a','#5ab8e6','#8a7ae6','#d07ae6']
  from PIL import ImageColor
  for y in range(19):
    for x in range(21):
      ch=HEART[y][x]
      if ch in 'dml':
        k=cols[min(6,(x+y)//6)]; r,g,b=ImageColor.getrgb(k)
        t={'d':.72,'m':1,'l':1.18}[ch]; px[x,y]=(min(255,int(r*t)),min(255,int(g*t)),min(255,int(b*t)),255)
  for x,y in [(10,7),(9,8),(11,8),(10,9),(10,6),(10,10),(8,8),(12,8)]: px[x,y]=(255,255,255,255)
  return im
S=6
out=Image.new('RGBA',(4*150+20,3*150+40),'#fff8ef'); dr=ImageDraw.Draw(out)
try: fn=ImageFont.truetype('/usr/share/fonts/opentype/tlwg/Loma.otf',14)
except Exception: fn=ImageFont.load_default()
J={}
for i,s in enumerate(SETS):
  im=heart(s[4:],s[3]); J[s[0]]=[s[1],s[2]]
  X=20+(i%4)*150; Y=20+(i//4)*150
  out.paste(im.resize((21*S,19*S),Image.NEAREST),(X,Y),im.resize((21*S,19*S),Image.NEAREST))
  dr.text((X,Y+19*S+2),s[1],fill='#4a3428',font=fn)
im=rainbow(); X=20; Y=20+2*150+10
out.paste(im.resize((21*S,19*S),Image.NEAREST),(X,Y),im.resize((21*S,19*S),Image.NEAREST))
dr.text((X,Y+19*S+2),'ครบ 8 ดวง · หัวใจแห่งแฟรี่',fill='#4a3428',font=fn)
# ขนาดจริงในเกม
for i,s in enumerate(SETS):
  im=heart(s[4:],s[3]); out.paste(im.resize((42,38),Image.NEAREST),(180+i*52,Y+30),im.resize((42,38),Image.NEAREST))
dr.text((180,Y+80),'ขนาดในเกม (×2)',fill='#4a3428',font=fn)
out.save('fheart.png'); json.dump(J,open('fheart.json','w'),ensure_ascii=False)
