PAL={'k':'#3a3040','w':'#fff8ef','g':'#6cc36b','G':'#3f8f4a','l':'#a6e07a','s':'#c9c2b6','S':'#8a8378','d':'#615a55','m':'#e3ddd2',
'c':'#8fe3ff','C':'#3fa8d8','p':'#ffb0dc','P':'#d46aa8','y':'#ffe680','v':'#b99cf0','V':'#7d5fc4'}
A={}
# หินเกาะ (หลับ): แผ่นหินตั้ง มีวงแหวนกลวง มีมอส รูนสีเทา
A['isl_off']=[
"....kkkkkk....",
"...kmssssSk...",
"..kmsskkssSk..",
"..ksskddkssk..",
".kmskd..dkSk..",
".kssk....kSSk.",
".kssk....kSSk.",
".kmsk....kSSk.",
".kssk....kSSk.",
".kssSk..kSSdk.",
".ksSdSkkSdSdk.",
".kgsSddSdSSGk.",
".kglsSSSSdGGk.",
"kkkkkkkkkkkkkk",
"kSdSSdSSSdSSdk",
".kkkkkkkkkkkk.",
]
# หินเกาะ (ตื่น): รูนวงแหวนเรืองฟ้า-ชมพู ประกายรอบ
A['isl_on']=[
"..y.kkkkkk..c.",
"...kmssssSk...",
"c.kmsskkssSk..",
"..ksskCCkssk..",
".kmskCccCkSk.y",
".ksskcwwckSSk.",
"yksskwppwkSSk.",
".kmskwppwkSSk.",
".ksskcwwckSSk.",
".kssSkcCkSSdk.",
".ksSdSkkSdSdkc",
".kgsSddSdSSGk.",
".kglsSSSSdGGk.",
"kkkkkkkkkkkkkk",
"kSdSScdcSdSSdk",
".kkkkkkkkkkkk.",
]
# หินแม่ที่บ้าน: วงแหวนใหญ่บนแท่น 3 ขั้น อัญมณีม่วงด้านบน วนแสงตรงกลาง ดอกไม้ที่ฐาน
A['home']=[
"........kk........",
".......kvVk.......",
"......kvwvVk......",
"....kkkkvVkkkk....",
"...kmssskkssssk...",
"..kmsskCccCkssSk..",
"..ksskcppppckSSk..",
".kmskcpccccpckSSk.",
".kssCpcwwwwcpCkSk.",
".kssCpcwppwcpCkSk.",
".kssCpcwppwcpCkSk.",
".kssCpcwwwwcpCkSk.",
".kmskcpccccpckSdk.",
"..ksSkcppppckSdk..",
"..kmsSkCccCkSSdk..",
"...kssSSkkSSSdk...",
"..kkkkkkkkkkkkkk..",
"..kmmsmmsmmsmmSk..",
".kkkkkkkkkkkkkkkk.",
".kmsmmsmmsmmsmmSk.",
"kkkkkkkkkkkkkkkkkk",
"kpkgPkSSSSSSSkgpkk",
".kkkkkkkkkkkkkkkk.",
]
for k,v in A.items():
  w=max(len(r) for r in v);A[k]=[r.ljust(w,'.') for r in v]
import json;json.dump(A,open('warp.json','w'))
from PIL import Image
S=8;names=['isl_off','isl_on','home']
W=sum(len(A[n][0])+8 for n in names)+8;H=max(len(A[n]) for n in names)+6
im=Image.new('RGB',(W*S,H*S),'#5aa35a');x0=8
for n in names:
  v=A[n];y0=H-3-len(v)
  for y,r in enumerate(v):
    for x,ch in enumerate(r):
      if ch!='.':im.paste(PAL[ch],((x0+x)*S,(y0+y)*S,(x0+x+1)*S,(y0+y+1)*S))
  x0+=len(v[0])+8
im.save('warp.png')
