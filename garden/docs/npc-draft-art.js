// PAL: k outline w white g/G green l lime b/B brown n tan r/R red o/O orange y/Y yellow p/P pink u/U purple c/C blue s/S grey m cream e eye h light q/Q skin
const DW0=["....kkkk....","..kkrrrrkk..",".krrrrrrrrk.",".kRRRRRRRRk.",".kqeqqqqeqk.",".kqqqppqqqk.","kooooooooook","kCoOooooOoCk","kqCooooooCqk",".kkbooOobkk.","..kbbybbbk..","..kBkkkkBk..","..kkk..kkk.."];
const NPC=[
 {isl:'🪷 บึงบัว',n:'บรอม (Brom)',r:'คนแคระช่างตีเหล็ก (มีแล้ว)',a:DW0},
 {n:'เมอร์เทิล (Myrtle)',r:'เต่าแม่ค้าแลกเมล็ด',pal:{F:'#e86a8a',H:'#b8456a',A:'#7a9a4a',D:'#56703a',E:'#b9cf7e',T:'#c99a5a'},a:[
  "....kkkkk.....","...kFFFFFk....","..kFHFFFHFk...","..kEEEEEEEk...","..kEeEEEeEk...","..kEEpEpEEk...","...kEEEEEk....",".kkAAAAAAAkk..","kAADAAAADAAk..","kADAAkkkAADAk.","kAAAkTTTTkAk..",".kAAkTnTnkk...","..kEkkTTkkEk..","..kkk.kk..kk..."]},
 {n:'ฮอปเปอร์ (Hopper)',r:'กบนักดนตรี',pal:{A:'#7cc46c',D:'#4f9f4a',E:'#f3f0d0',T:'#c99a5a',V:'#8a6440'},a:[
  "..kkk..kkk....",".kwwek.kwwek..",".kwwek.kwwek..","kAAAAAAAAAAk..","kAApAAAAApAk..","kAAkkkkkkAAk..",".kAAAAAAAAk...","..kEEEEEEkTk..",".kAkEEEEkTTVk.","kAAkEEEEkTVk..",".kkAAkkAAkk...","..kAk..kAk....",".kAAk..kAAk...",".kkk....kkk..."]},
 {isl:'🏖 หาดทราย',n:'ทิมเบอร์ (Timber)',r:'คนแคระช่างไม้ พี่ของบรอม',pal:{r:'#5fae5a',R:'#3f8f4a',o:'#8a5a34',C:'#6e4428',O:'#a8744c',b:'#3d86c6'},a:DW0,prop:'saw'},
 {n:'เฮอร์มี (Hermie)',r:'ปูเสฉวนนักสะสม',pal:{A:'#f3a4b8',D:'#d06a88',E:'#fde9c9',F:'#ef5b63',G:'#b33845'},a:[
  ".....kkkk.....","...kkEEEEk....","..kEEDDEEEk...","..kEDAAADEk...",".kEDAkkAADEk..",".kEDAAAADEEk..","..kEEDDDEEk...","...kkkkkkk....","..kFkweweFk...",".kFFkFFFFkFk..","kFGFkFFFFkGFk.",".kk.kFkkFk.kk.","...kFk..kFk...","...kk....kk..."]},
 {n:'กัลลี (Gully)',r:'นางนวลไปรษณีย์',pal:{A:'#f4f4f0',D:'#c9c2b6',F:'#3d86c6',G:'#2a5a96',T:'#c99a5a'},a:[
  "...kkkkkk.....","..kFFFFFFk....","..kGGyGGGGk...","..kAAAAAAk....","..kAeAAeAk....","..kAAkooook...","..kAAAkOOk....",".kAAAAAkk.....","kDAAAAAAkTk...","kDDAAAAAkTTk..",".kDDAAAAkTTk..","..kkAAAkkkk...","...kok.kok....","..kook.kook..."]},
 {isl:'🍄 ป่าเห็ด',n:'โมเรล (Morel)',r:'หมอยาเห็ด (คืนระบบยา)',pal:{A:'#ef5b63',D:'#b33845',E:'#7a5aa8',F:'#5a3f86',T:'#79cff2'},a:[
  "....kkkkkk....","..kkAwAAwAkk..",".kAAAAAwAAAAk.","kAwAAAAAAAwAAk","kDDDDDDDDDDDDk",".kkkqqqqqqkkk.","...kqeqqeqk...","...kqqppqqk...","..kEEkkkkEEk..",".kEEEEEEEEEk.k",".kEFEEEEEFEkTk","..kEEEEEEEkkk.","..kFFFFFFFk...","...kkk..kkk..."]},
 {n:'เฮเซล (Hazel)',r:'กระรอกพ่อค้าต้นกล้า',pal:{A:'#c9733a',D:'#8f4a22',E:'#f3d9b0',T:'#6cc36b'},a:[
  "........kkk...",".kk.kk.kAAAk..",".kAkkAkkAADAk.","..kAAAAkAAAAk.","..kAeAeAkDAAk.","..kAEpEAkAAk..","...kEEEkkAAk..","..kAAAAAAAk...",".kAkTTkAAk....",".kAkTTkAAk....","..kAAAAAk.....","..kAk.kAk.....",".kkk..kkk....."]},
 {n:'ฮูท (Hoot)',r:'นกฮูกบรรณารักษ์ (กลางคืน)',pal:{A:'#a8744c',D:'#6e4a32',E:'#f3d9b0',F:'#ef5b63',G:'#79cff2'},a:[
  ".kk......kk...",".kAkkkkkkAk...","..kAAAAAAk....",".kkkkAAkkkk...",".kGwekkewGk...",".kkkkookkkk...","..kAAOOAAk....",".kAEEEEEEAk...",".kAEkFFkEAk...",".kAEkFFkEAk...",".kDAkkkkADk...","..kkAAAAkk....","...kyk.kyk....","...kk...kk...."]},
 {isl:'🏜 ทะเลทราย',n:'แกรนิต (Granite)',r:'คนแคระช่างหิน',pal:{r:'#8a8378',R:'#5f5a52',o:'#c9c2b6',C:'#8a8378',O:'#e8e2d8',b:'#a8744c'},a:DW0,prop:'pick'},
 {n:'ซาฟฟี่ (Saffi)',r:'จิ้งจอกหูยาว พ่อค้าเร่',pal:{A:'#f0c88a',D:'#c9954e',E:'#fff4dc',F:'#7350b0',G:'#b48ae6',T:'#a8744c'},a:[
  "kk........kk..","kAk......kAk..","kApk....kpAk..",".kApkkkkpAk...",".kAAAAAAAAk...",".kAeAAAAeAk...","..kAAkkAAk....","...kEEEEk.....","..kFFFFFFkTk..",".kFGFFFFGkTTk.",".kFFFFFFFkTTk.","..kFFFFFFkkk..","..kAk..kAk....","..kk....kk...."]},
 {n:'เซจ (Sage)',r:'นักเล่าเรื่อง',pal:{A:'#5a4a5a',D:'#3a2e3a',E:'#f3c9b0',F:'#e0a92e',T:'#8a6440'},a:[
  "....kkkk......","...kEEEEk.....","..kEeEEEk.....","..kEEEkkk.....","...kEEkyyk....","..kFFFFkkk....",".kAFFFFAk.....","kAAAAAAAAk....","kDAAAAAAADkT..","kDAAAAAAADkT..",".kDAAAAADk.T..","..kkAAAkk..T..","...kyk.kyk.T..","..kyyk.kyyk..."]},
 {isl:'🏚 เมืองร้าง',n:'ทิงกี้ (Tinky)',r:'หุ่นกระป๋องเก่า (ซ่อมด้วยเฟือง)',pal:{A:'#b9c3cc',D:'#7d8a96',E:'#e8eef2',F:'#ffd75e',T:'#c96f22'},a:[
  "......k.......",".....kFk......","......k.......","...kkkkkkk....","..kAAAAAAAk...","..kAcwAcwAk...","..kAAAAAAAk...","..kAkkkkkAk...","...kkkkkkk....",".kkAAAAAAAkk..","kAkATkkTAAkAk.","kAkAAAAAAAkAk.",".k.kDDDDDk.k..","...kAk.kAk....","..kkkk.kkkk..."]},
 {n:'มิสทิก (Mystic)',r:'แมวจรเจ้าถิ่น',pal:{A:'#3a3448',D:'#26222f',F:'#b48ae6',G:'#7350b0'},a:[
  ".k.....k......","kAk...kAk.....","kAAkkkAAk.....","kAAAAAAAk.....","kAyeAAyeAk....","kAAApAAAAk....",".kAAAAAAk.....","..kFFGFk......","..kAAAAAk..kk.",".kAAAAAAAk.kAk",".kAAAAAAAk..kAk",".kAkAAAkAkkAAk.","..kk.k.kkAAk...","........kk...."]},
 {n:'เพอร์ซี่ (Percy)',r:'นกพิราบส่งข่าว',pal:{A:'#9aa6b8',D:'#6a768a',E:'#7cc4a0',F:'#fff8ef'},a:[
  "....kkkk......","...kAAAAk.....","..kAeAAAk.....","..kAAAAkook...","...kEEEkkk....","..kEEEAAk.....",".kAAAAAAAkkkk.","kAAAAAAAkFFFk.","kDAAAAAAkFkFk.",".kDDAAAAkFFFk.","..kkDDDkkkkk..","...kok.kok....","..kk......kk..."]},
 {isl:'🗼 ประภาคาร',n:'กัปตันเกล (Gale)',r:'นางนวลอดีตนักเดินเรือ',pal:{A:'#f4f4f0',D:'#c9c2b6',F:'#2a3a6a',G:'#ffd75e',T:'#a8744c'},a:[
  "..kkkkkkkk....",".kFFFFFFFFk...",".kFFFGGFFFk...","kkkkkkkkkkkk..","..kAAAAAAk....","..kAeAAAAk....","..kAAkooook...","..kAAAkOOk....",".kFFFFFFFk....","kAFGFFFGFAkk..","kDFFFFFFFkTTk.",".kDFFFFFDk.kk.","..kkAAAkk.....","...kok.kok....","..kook.kook..."]},
 {n:'บลู (Blue)',r:'วาฬน้อยกลางทะเล',pal:{A:'#5a9ad8',D:'#3d6aa8',E:'#d8ecf8',W:'#bfe6ff',X:'#79cff2'},a:[
  "..........W.W.......","...........W........","..........W.W.......","....kkkkkkkkk.......","..kkAAAAAAAAAkk.....",".kAAAAAAAAAAAAAk..kk","kAAwekAAAAAAAAAAkkAk","kAAeekAAAAAAAAAAAAAk","kEEEpEEEEEEEEEEDAAk.",".kEEEEEEEEEEEEEDkkk.","XXkkkkkkkkkkkkkkXXXX","XXXXXXXXXXXXXXXXXXXX"]},
 {isl:'✨ เกาะหิ่งห้อย',n:'ลูมา (Luma)',r:'แฟรี่แสง เพื่อนเก่า Pixie',pal:{A:'#ffe45c',D:'#e0a92e',E:'#fff4c2',W:'#c8f0ff',F:'#fff8ef'},a:[
  "W...kkkk...W..","WW.kAAAAk.WW..","WWWkAAAAAkWWW.",".WWkqeqeqkWW..","..WkqqpqqkW...","...kEEEEEk....","..kEFEEFEEk...","...kEEEEEk....","....kq.qk.....","....kk.kk....."]},
 {n:'เอลเดอร์วูด (Elderwood)',r:'ต้นไม้พันปีพูดได้ (กลางคืน)',pal:{A:'#7a5634',D:'#4e3622',E:'#a8744c',M:'#6cc36b',N:'#3f8f4a',F:'#ffd75e'},a:[
  "..MMNMMMMNMM..",".MNMMMNMMMNMM.","MMMNMMMMNMMMNM",".kAAEAAAAEAAk.",".kAEAAAAAAEAk.",".kAkkAAAAkkAk.",".kAkFkAAkFkAk.",".kAAkkAAkkAAk.",".kAAAAEEAAAAk.",".kAMMNMMNMMAk.",".kAMNMMMMNMAk.",".kAAMNMMNMAAk.","kkAAAkMMkAAAkk","kDDAAAkkAAADDk"]},
 {isl:'❄️ ดาวเหนือ',n:'กลินท์ (Glint)',r:'คนแคระช่างแก้ว (น้องคนเล็ก)',pal:{r:'#3d86c6',R:'#2a5a96',o:'#f4f4f0',C:'#c9c2b6',O:'#ffffff',b:'#79cff2'},a:DW0,prop:'glass'},
 {n:'โพลา (Pola)',r:'แมวน้ำนักดูดาว',pal:{A:'#b9c3cc',D:'#8a96a2',E:'#e8eef2',F:'#ef5b63',T:'#ffd75e'},a:[
  "...kkkkk......","..kAAAAAk.....",".kAeAAAeAk....",".kAAAkAAAk....",".kAAAppAAk....","..kFFFFFk..kk.","..kFFFFFFkkTk.",".kAAAAAAAkkTk.",".kAEEEEEAAkk..","kAAEEEEEAAAk..","kAAEEEEEAAAk..",".kkAAAAAAAkkk.","kAAkkkkkkkAAk.","kkk.......kkk."]},
 {n:'ฟรอสต์ (Frost)',r:'จิ้งจอกขาวขี้อาย',pal:{A:'#f4f6f8',D:'#c9d6e0',E:'#2b2230'},a:[
  "k.....k.......","kAk..kAk......","kpAkkApk......","kAAAAAAk......","kAeAAeAk......","kAAAkAAk......",".kAAAAk...kkk.","..kAAAAk.kAAAk",".kAAAAAAkAADk.",".kAAAAAAkADk..",".kAkAAkAkkk...","..kk.kk.k....."]},
];
window.NPC=NPC;
