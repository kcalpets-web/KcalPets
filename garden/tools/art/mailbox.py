PAL={'k':'#4a3428','w':'#fff8ef','g':'#6cc36b','G':'#3f8f4a','l':'#a6e07a','b':'#a8744c','B':'#6e4a32','n':'#d9a86c','r':'#ef5b63','R':'#b33845','o':'#f59a3c','O':'#c96f22','y':'#ffd75e','Y':'#e0a92e','p':'#ffa6c4','P':'#e06c96','c':'#79cff2','C':'#3d86c6','s':'#c9c2b6','S':'#8a8378','m':'#fde9c9','e':'#2b2230','h':'#fff4c2'}
A={}
# A: ตู้ไม้ทาแดง ธงเหลือง (ธงยก = มีของ)
A['a_up']=[
"..............ky.",
"..............kyk",
"...kkkkkkkkk..kyYk",
"..krrwrrrrrrk.kyk",
".krrrrrrrrrrRkk..",
".krrrrrrrrrrRkk..",
"kkkkkkkkkkkkkRk..",
"kmwmmmmmmmmkRkk..",
"kmkkkkkkkkmkRk...",
"kmkeeeeeekmkRk...",
"kmkeyeeeekmkRk...",
"kmkkkkkkkkmkRk...",
"kRRRRRRRRRRRRk...",
"kkkkkkkkkkkkkk...",
".....kbBk........",
".....kbBk........",
".....kbBk........",
".....kbBk........",
".....kbBk........",
"...g.kbBk.g......",
"..kgkbbbBBkGk....",
"...kkkkkkkkk.....",
]
A['a_dn']=[r.replace('y','.').replace('Y','.') if i<4 else r for i,r in enumerate(A['a_up'])]
A['a_dn'][4]=".krrrrrrrrrrRk..."
A['a_dn'][5]=".krrrrrrrrrrRk..."
A['a_dn'][6]="kkkkkkkkkkkkkRk.."
A['a_dn'][7]="kmwmmmmmmmmkRkkkk"
A['a_dn'][8]="kmkkkkkkkkmkRkyyk"
A['a_dn'][9]="kmkeeeeeekmkRkkkk"
for i in range(4):A['a_dn'][i]=A['a_dn'][i][:13]+'....'
# B: ตู้ฟ้าหลังคาโค้ง + นกนางนวลเกาะ (กัลลี)
A['b_up']=[
"....kk...........",
"...kwwk..........",
"..kwewkkk........",
"...kwwwwwk.......",
"....kkSkk........",
"...kkkkkkkkk..ky.",
"..kccwccccccck.kyk",
".kcccccccccccCkyYk",
"kccccccccccccCkyk.",
"kkkkkkkkkkkkkCkk..",
"kCwCCCCCCCCCkCk...",
"kCkkkkkkkkkCkCk...",
"kCkeeeeeeekCkCk...",
"kCkkkkkkkkkCkCk...",
"kCCCCCCCCCCCCCk...",
"kkkkkkkkkkkkkkk...",
".....kSsk.........",
".....kSsk.........",
".....kSsk.........",
".....kSsk.........",
"...g.kSsk.g.......",
"..kgkSSssskGk.....",
"...kkkkkkkkk......",
]
for k,v in A.items():
  w=max(len(r) for r in v);A[k]=[r.ljust(w,'.') for r in v]
import json;json.dump(A,open('mbox.json','w'))
from PIL import Image
S=6;names=['a_up','a_dn','b_up']
W=sum(len(A[n][0])+10 for n in names)+10;H=max(len(A[n]) for n in names)+8
im=Image.new('RGB',(W*S,H*S),'#5aa35a');x0=10
for n in names:
  v=A[n];y0=H-3-len(v)
  for y,r in enumerate(v):
    for x,ch in enumerate(r):
      if ch!='.':im.paste(PAL[ch],((x0+x)*S,(y0+y)*S,(x0+x+1)*S,(y0+y+1)*S))
  x0+=len(v[0])+10
im.save('mbox.png')
