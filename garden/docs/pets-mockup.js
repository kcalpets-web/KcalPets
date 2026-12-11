// ภาพตัวอย่างสัตว์เลี้ยง v0.7 · รัน: NODE_PATH=$(npm root -g) node garden/docs/pets-mockup.js → garden/docs/pets-mockup.png
const {chromium,devices}=require('playwright');const fs=require('fs');
(async()=>{const b=await chromium.launch();const c=await b.newContext({...devices['iPhone 13']});const p=await c.newPage();
const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto('file://'+require('path').resolve(__dirname,'../index.html'));await p.waitForTimeout(800);
const u=await p.evaluate(()=>{const G=window.__garden;
 // แม่แบบนั่งหน้าตรง 16×14 · a=ขนหลัก A=เงา b=ขนรอง(ปาก/อก) e=ตา n=จมูก p=ชมพู m=ลาย/หน้ากาก E=หู(ห้อย)
 function pet(o){
  const R=["..kk........kk..",".kak........kak.",".kpak......kapk.",".kaaakkkkkkaaak.","kaaaaaaaaaaaaaak","kaaeaaaaaaaaeaak","kaaabbbnnbbbaaak",".kaabbbbbbbbaak.","..kkabbbbbbakk..","...kaabbbbaak...","..kaaabbbbaaak..","..kaaabbbbaaak..","..kaakbbbbkaak..","..kkkkkkkkkkkk.."].map(r=>r.split(''));
  const put=(r,c,ch)=>{if(R[r]&&c>=0&&c<16)R[r][c]=ch};const row=(r,s)=>{R[r]=s.split('')};
  if(o.cat){row(0,"...k........k...");row(1,"..kak......kak..");row(2,".kpaak....kaapk.");row(6,"kaaaabbnbbbaaaak".slice(0,16));
    row(6,"kaaaabbpbbaaaaak");row(7,".kaaabbbbbbaaak.");put(6,0,'w');put(6,15,'w');put(7,0,'w');put(7,15,'w');put(5,0,'k');put(5,15,'k')}
  if(o.ears==='flop'){row(0,"................");row(1,"................");row(2,"....kkkkkkkk....");row(3,"..kkaaaaaaaakk..");
    row(4,".kEEkaaaaaakEEk.");row(5,"kEEEkeaaaaekEEEk");row(6,"kEEEkabnnbakEEEk");row(7,".kEkabbbbbbakEk.")}
  if(o.ears==='small'){row(0,"................");row(1,"................");row(2,"..kkkkkkkkkkkk..");put(2,2,'k');put(3,1,'k');put(3,2,'E');put(3,3,'E');put(3,12,'E');put(3,13,'E');put(3,14,'k')}
  if(o.ears==='fold'){row(0,"................");row(1,"................");row(2,"..kkkkkkkkkkkk..");row(3,".kEEaaaaaaaaEEk.")}
  if(o.ears==='big'){row(0,".kk..........kk.");row(1,"kaak........kaak");row(2,"kpaak......kaapk")}
  if(o.ears==='tiny'){row(0,"................");row(1,"................");row(2,"..kk........kk..");put(3,2,'a');put(3,13,'a')}
  if(o.cheek){for(const [r,c] of [[5,1],[5,2],[6,1],[6,2],[6,3],[5,13],[5,14],[6,12],[6,13],[6,14],[4,4],[4,11]])if(R[r][c]==='a')put(r,c,'b')}
  if(o.flat){row(6,"kaaabbbnnbbbaaak".replace('nn','pp'));put(6,7,'n');put(6,8,'n');for(const c of[1,14]){put(4,c,'b')}}
  if(o.fluff){row(0,o.ears==='flop'?"......kkkk......":R[0].join(''));if(o.ears==='flop'){row(1,".....kaaaak.....");}put(9,2,'k');put(10,1,'k');put(10,2,'a');put(11,1,'k');put(11,2,'a');put(9,13,'k');put(10,14,'k');put(10,13,'a');put(11,14,'k');put(11,13,'a')}
  if(o.mask==='pug'){for(const [r,c] of [[6,4],[6,5],[6,6],[6,9],[6,10],[6,11],[7,4],[7,5],[7,6],[7,7],[7,8],[7,9],[7,10],[7,11]])put(r,c,'m')}
  if(o.mask==='husky'){for(let c=6;c<=9;c++){put(4,c,'m');put(3,c,'m')}put(5,7,'m');put(5,8,'m');for(const c of[4,11])put(4,c,'b');for(const c of[1,2,13,14])put(5,c,'m')}
  if(o.mask==='point'){for(let r=5;r<=7;r++)for(let c=4;c<=11;c++)if(R[r][c]==='b'||R[r][c]==='a')R[r][c]='m';for(const [r,c] of [[1,2],[2,3],[1,13],[2,12],[12,4],[12,11]])put(r,c,'m');put(5,5,'a');put(5,10,'a')}
  if(o.mask==='saddle'){for(let c=4;c<=11;c++){put(9,c,c>5&&c<10?'b':'m');put(10,c,R[10][c]==='a'?'m':R[10][c])}for(let c=6;c<=9;c++)put(4,c,'b');put(3,7,'b');put(3,8,'b')}
  if(o.tabby){for(const [r,c] of [[3,6],[3,9],[4,7],[4,8],[4,5],[4,10],[10,3],[11,4],[10,12],[11,11],[5,1],[5,14]])put(r,c,'m')}
  if(o.patch){for(const [r,c] of o.patch)put(r,c,'m')}
  if(o.patch2){for(const [r,c] of o.patch2)put(r,c,'M')}
  if(o.blaze){for(let r=3;r<=5;r++){put(r,7,'b');put(r,8,'b')}}
  // tail
  if(o.tail==='curl'){put(9,13,'k');put(8,13,'k');put(8,14,'a');put(9,14,'a');put(8,15,'k');put(9,15,'k');put(10,14,'k')}
  if(o.tail==='long'){put(12,13,'a');put(12,14,'a');put(11,14,'a');put(10,15,'a');put(9,15,'k');put(11,15,'k');put(13,14,'k');put(13,15,'k');put(12,15,'k');put(10,14,'k')}
  if(o.oddEye){put(5,o.cat?3:3,'e');put(5,12,'f')}
  for(let c=0;c<16;c++){if(R[5][c]==='e'||R[5][c]==='f'){if('aAbm'.includes(R[4][c]))R[4][c]=R[5][c];R[4][c]=R[5][c];put(4,c,R[5][c])}}
  for(let c=0;c<16;c++)if(R[4][c]==='e'||R[4][c]==='f')R[4][c]='W'+'';
  return R.map(r=>r.join(''))}
 const D=[
  ['ชิบะ',{tail:'curl',cheek:1},{a:'#d9733a',b:'#fff1d6'}],
  ['คอร์กี้',{ears:'big',blaze:1},{a:'#f2b35c',b:'#fff8ef',p:'#ffc2d4'}],
  ['โกลเด้น',{ears:'flop'},{a:'#e8b45e',E:'#d09640',b:'#f8dca4'}],
  ['พุดเดิ้ล',{ears:'flop',fluff:1},{a:'#f3e6cf',E:'#e3d2b4',b:'#fff8ef'}],
  ['ปั๊ก',{ears:'small',mask:'pug'},{a:'#e8cfa2',E:'#3a2f2a',b:'#e8cfa2',m:'#3a2f2a',n:'#17121c'}],
  ['ฮัสกี้',{mask:'husky'},{a:'#8a8f98',b:'#fff8ef',m:'#5d626b',e:'#5fb7e6'}],
  ['บีเกิ้ล',{ears:'flop',mask:'saddle',blaze:1},{a:'#c98a4a',E:'#8a5a32',b:'#fff8ef',m:'#3a2f2a'}],
  ['บางแก้ว',{fluff:1,tail:'curl',patch:[[3,3],[4,2],[4,3],[3,12],[4,12],[4,13],[10,4],[10,5],[11,4]]},{a:'#fff8ef',b:'#fff8ef',m:'#9a7354',p:'#ffa6c4'}],
  ['วิเชียรมาศ',{cat:1,mask:'point',tail:'long'},{a:'#f3e6cf',b:'#f3e6cf',m:'#5a4231',e:'#5fb7e6'}],
  ['ขาวมณี',{cat:1,tail:'long',oddEye:1},{a:'#fff8ef',b:'#fff8ef',e:'#5fb7e6',f:'#e0a92e'}],
  ['ส้มลายสลิด',{cat:1,tabby:1,tail:'long'},{a:'#f2a052',b:'#fff1d6',m:'#c96f22',e:'#8fd27a'}],
  ['เปอร์เซีย',{cat:1,ears:'tiny',fluff:1,tail:'long',flat:1},{a:'#f6efe4',E:'#f6efe4',b:'#ffffff',e:'#e0a92e'}],
  ['บริติชช็อตแฮร์',{cat:1,tail:'long'},{a:'#8d96a6',b:'#a7b0bf',e:'#f59a3c'}],
  ['แมวดำ',{cat:1,tail:'long'},{a:'#3a3346',b:'#3a3346',k:'#17121c',e:'#ffd75e',p:'#e06c96',w:'#8a8378'}],
  ['สามสี',{cat:1,tail:'long',patch:[[3,3],[4,2],[4,3],[4,4],[10,3],[11,3],[10,4]],patch2:[[3,12],[4,12],[4,13],[11,12],[10,12],[11,11]]},{a:'#fff8ef',b:'#fff8ef',m:'#f2a052',M:'#3a3346',e:'#8fd27a'}],
  ['สก็อตติชโฟลด์',{cat:1,ears:'fold',tabby:1,tail:'long'},{a:'#b8b2aa',E:'#8a8378',b:'#e3ded6',m:'#8a8378',e:'#e0a92e'}]];
 const base={W:'#ffffff',a:'#c08a5c',A:'#a8744c',b:'#fff8ef',e:'#2b2230',n:'#2b2230',p:'#ffa6c4',m:'#6e4a32',E:'#a8744c',w:'#c9c2b6',f:'#2b2230',M:'#2b2230'};
 const k=8,cw=24,ch=24,cols=4,c=document.createElement('canvas');c.width=cols*cw*k;c.height=4*ch*k+80;const x=c.getContext('2d');x.imageSmoothingEnabled=false;
 x.fillStyle='#fdf3e1';x.fillRect(0,0,c.width,c.height);
 D.forEach(([name,o,pal],i)=>{const s=G.spr(pet(o),Object.assign({},base,pal));const X=(i%cols)*cw*k,Y=Math.floor(i/cols)*ch*k+(i>=8?60:20);
   x.fillStyle='#b9e39a';x.fillRect(X+k,Y,22*k,18*k);x.fillStyle='rgba(40,60,30,.25)';x.fillRect(X+6*k,Y+15*k,12*k,2*k);
   x.drawImage(s,X+4*k,Y+2*k,16*k,14*k);x.fillStyle='#4a3428';x.font='bold 30px sans-serif';x.textAlign='center';x.fillText(name,X+12*k,Y+21*k)});
 x.font='bold 44px sans-serif';x.textAlign='left';x.fillStyle='#4a3428';
 return c.toDataURL()});
fs.writeFileSync(require('path').join(__dirname,'pets-mockup.png'),Buffer.from(u.split(',')[1],'base64'));console.log(errs);await b.close()})();
