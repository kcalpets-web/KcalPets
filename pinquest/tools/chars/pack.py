# แปลงภาพชั้นจาก chars.py เป็น webp ลงเกม: python3 pack.py <โฟลเดอร์ที่มี war mag thf pri>
import sys,os,glob
from PIL import Image
D=os.path.dirname(os.path.abspath(__file__))+'/../../img/ch/';n=b=0
for w in('war','mag','thf','pri'):
    os.makedirs(D+w,exist_ok=True)
    for f in sorted(glob.glob(f'{sys.argv[1]}/{w}/*.png')):
        a=Image.open(f).convert('RGBA')
        if a.getbbox() is None:print('ว่าง',f)
        o=D+w+'/'+os.path.basename(f)[:-4]+'.webp';a.save(o,quality=86,method=6,alpha_quality=92);n+=1;b+=os.path.getsize(o)
print(n,'ภาพ',b//1024,'KB')
