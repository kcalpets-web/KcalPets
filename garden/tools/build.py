#!/usr/bin/env python3
"""สวนจิ๋ว v2 · ต่อไฟล์ใน garden/src/ ตาม manifest.txt เป็น garden/v2/index.html
ใช้: python3 garden/tools/build.py          เขียน index.html
     python3 garden/tools/build.py --check  เทียบว่า index.html ตรงกับ src/ (exit 1 ถ้าไม่ตรง)
แก้โค้ดที่ garden/src/ เท่านั้น แล้ว build · ห้ามแก้ index.html ตรง ๆ
"""
import os,sys
R=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC=os.path.join(R,'src');OUT=os.path.join(R,'v2','index.html')
def parts():
  return [l.strip() for l in open(os.path.join(SRC,'manifest.txt'),encoding='utf-8') if l.strip() and not l.startswith('#')]
def rd(p):
  with open(p,encoding='utf-8',newline='') as f:return f.read()
def build():
  return ''.join(rd(os.path.join(SRC,p)) for p in parts())
if __name__=='__main__':
  b=build()
  if '--check' in sys.argv:
    ok=os.path.exists(OUT) and rd(OUT)==b
    print('ตรงกับ src/' if ok else 'ไม่ตรงกับ src/ — รัน build.py');sys.exit(0 if ok else 1)
  with open(OUT,'w',encoding='utf-8',newline='') as f:f.write(b)
  print('build ok',len(b.encode('utf-8')),'bytes')
