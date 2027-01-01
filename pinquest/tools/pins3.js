// node tools/pins3.js — ดึงหมุดและทางเดินของเมือง 3D ออกมาเป็นไฟล์เล็ก js/pins3.js (คิดกติกาเมืองอื่นได้โดยไม่ต้องโหลดฉาก) · รันใหม่ทุกครั้งที่แก้ js/<เมือง>-data.js
const fs=require('fs'),p=require('path'),vm=require('vm'),js=f=>p.join(__dirname,'../js',f);
vm.runInThisContext(['lt3','van3','lut3','bor3','vadu3','tar3'].map(k=>fs.readFileSync(js(k+'-data.js'),'utf8')).join('\n')+';globalThis.Q={lt3:LT3,van3:VAN3,lut3:LUT3,bor3:BOR3,vadu3:VADU3,tar3:TAR3}');
const o={};for(const k in Q)o[k]={pins:Q[k].pins,edges:Q[k].edges};fs.writeFileSync(js('pins3.js'),'// สร้างจาก tools/pins3.js ห้ามแก้มือ\nconst PIN3='+JSON.stringify(o)+';\n');
