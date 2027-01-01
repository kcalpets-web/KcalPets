// NODE_PATH=$(npm root -g) node party/tools/print.js <ไฟล์ออก.pdf>  — การ์ดพิมพ์ A4 ขนาด 63×88 มม. 9 ใบ/หน้า หน้า-หลังสลับกัน
const {chromium}=require('playwright'),path=require('path');
(async()=>{const b=await chromium.launch(),p=await b.newPage();p.setDefaultTimeout(10000);
 await p.goto('file://'+path.resolve(__dirname,'../index.html'));
 const n=await p.evaluate(()=>{
  const faces=[...document.querySelectorAll('#all .card')].map(e=>e.outerHTML),back=document.querySelector('#backs .card').outerHTML;
  const rule=`<div class="card rule"><h4>UNKNOWN</h4><p>เลือก 1 ใบ หงายพร้อมกัน<br>ใครหมดมือก่อนชนะ</p><dl>
   <dt>หมวดที่ซ้ำกันมากที่สุด</dt><dd>ทิ้งลงกองทิ้ง<br>(มากเท่ากัน ทิ้งได้ทุกกลุ่ม)</dd><dt>คนที่เหลือ</dt><dd>เก็บใบตัวเองคืน แล้วจั่ว 1 ใบ</dd><dt>ไม่มีใครเหมือนกัน</dt><dd>จั่วทุกคน</dd><dt>กองกลางหมด</dt><dd>สับกองทิ้งมาใช้ใหม่</dd></dl><p>แจก 3–5 คน 5 ใบ<br>6 คน 4 ใบ · 7–8 คน 3 ใบ</p></div>`;
  const all=[...faces,...Array(6).fill(rule)],pages=[];
  for(let i=0;i<all.length;i+=9)pages.push(all.slice(i,i+9),Array(9).fill(back));
  document.body.className='';document.body.innerHTML=pages.map(g=>`<section>${g.map(c=>`<div class="cell">${c}</div>`).join('')}</section>`).join('');
  const s=document.createElement('style');s.textContent=`@page{size:A4;margin:0}*{-webkit-print-color-adjust:exact;print-color-adjust:exact}html,body{height:auto;background:#fff!important}body::before{display:none}
  section{width:210mm;height:297mm;padding:16.5mm 10.5mm;display:grid;grid-template-columns:repeat(3,63mm);grid-template-rows:repeat(3,88mm);break-after:page;overflow:hidden}section:last-child{break-after:auto}
  .cell{outline:.2mm dashed #999;outline-offset:-.1mm;overflow:hidden}.cell .card{width:63mm;height:88mm;aspect-ratio:auto;border-radius:0;box-shadow:none}
  .rule{text-align:center;padding:4mm 4mm!important;font-size:8.5pt;line-height:1.35}.rule h4{margin:0 0 1mm;font-size:14pt;line-height:1.3;color:#c01f62}.rule dl{margin:2mm 0;text-align:left}.rule dt{font-weight:700}.rule dd{margin:0 0 .8mm 3mm}`;
  document.head.append(s);return faces.length});
 await p.evaluate(()=>document.fonts.ready);await p.waitForTimeout(300);
 const over=await p.evaluate(()=>[...document.querySelectorAll('.rule')].some(e=>e.scrollHeight>e.clientHeight+1));
 await p.pdf({path:process.argv[2],preferCSSPageSize:true,printBackground:true});await b.close();console.log('การ์ด',n,over?'กติกาล้น':'กติกาพอดี');process.exit(n===30&&!over?0:1)})()
