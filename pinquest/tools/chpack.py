# รวมภาพตัวละครเป็นก้อนต่อร่าง สำหรับลิงก์ claude.ai (จำกัด 512 ไฟล์) · python3 tools/chpack.py <โฟลเดอร์ออก> → js/ch/<ร่าง>.js + index.html (CHP=1)
import sys,os,base64,json
R=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..');O=sys.argv[1];os.makedirs(O+'/js/ch',exist_ok=True)
for b in sorted(os.listdir(R+'/img/ch')):
    d=f'{R}/img/ch/{b}'
    if os.path.isdir(d):open(f'{O}/js/ch/{b}.js','w').write(f"CHK['{b}']="+json.dumps({f[:-5]:'data:image/webp;base64,'+base64.b64encode(open(f'{d}/{f}','rb').read()).decode() for f in sorted(os.listdir(d)) if f.endswith('.webp')})+';\n')
h=open(R+'/index.html',encoding='utf8').read();k='<script src="js/data.js">';assert h.count(k)==1
open(O+'/index.html','w',encoding='utf8').write(h.replace(k,'<script>window.CHP=1</script>'+k))
