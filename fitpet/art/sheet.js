// NODE_PATH=$(npm root -g) node fitpet/art/sheet.js <out.png>
const {chromium}=require('playwright'),{animal,TONES}=require('./species.js');
const rows=[['rabbit','กระต่าย','#cfe9d8'],['fox','จิ้งจอก','#d9e6fa'],['cat','แมว','#fbdfd3']],W=1500,H=1230;
const st=['เบบี๋','เด็กน้อย','วัยรุ่น','โตเต็มวัย'];
const svg=rows.map(([k,n,bg],i)=>{const y=i*410;return `<rect y="${y}" width="${W}" height="410" fill="${bg}"/><path d="M0 ${y+318}Q750 ${y+296} 1500 ${y+318}V${y+410}H0Z" fill="#ffffff66"/><text x="28" y="${y+66}" font-size="36">${n}</text>`+
 st.map((t,j)=>`<g transform="translate(${[115,300,505,760][j]} ${y+340}) scale(1.2)">${animal(k,j+1,TONES[k][0])}</g><text x="${[115,300,505,760][j]}" y="${y+388}" font-size="22" text-anchor="middle">${t}</text>`).join('')+
 [1,2,3].map(j=>`<g transform="translate(${830+j*175} ${y+340}) scale(.86)">${animal(k,4,TONES[k][j],{happy:j===2})}</g>`).join('')+`<text x="1180" y="${y+388}" font-size="22" text-anchor="middle">สีอื่น</text>`}).join('');
(async()=>{const b=await chromium.launch(),p=await b.newPage({viewport:{width:W,height:H},deviceScaleFactor:2});
await p.setContent(`<link href="https://fonts.googleapis.com/css2?family=Mali:wght@700&display=swap" rel="stylesheet"><body style="margin:0"><svg width="${W}" height="${H}" font-family="Mali,Loma" font-weight="700" fill="#3d3158">${svg}</svg>`);
await p.evaluate(()=>document.fonts.ready);await p.screenshot({path:process.argv[2]});await b.close()})();
