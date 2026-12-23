// เนื้อเรื่องบทที่ 1 "เมืองที่ไม่ยอมตื่น" (โลกเอิร์ทแลน) · ข้อความเป็นคู่ [ไทย, อังกฤษ] หรือ 'ไทย|อังกฤษ' = คำพูด
// ทางเลือก: h ฮีโร่ · s ค่าที่ใช้ · dc แต้มที่ต้องได้ · ease [เบาะแส, ลด] · ok/no ผล · ไม่มี dc = ไม่ต้องทอย
// ผล fx: clue · ally · coin · item [ชื่อ,จำนวน] · dmg [ฮีโร่|all, จำนวน] · heal · flag (ใช้แค่การต่อสู้ถัดไป)
// ฉาก: join คนเข้าทีมหลังจบฉาก · battle/win ต่อสู้และเหรียญรางวัล · shop ร้านค้า · map [จาก,ถึง] เปิดแผนที่ก่อนเข้าฉาก
(function(g){'use strict';
const HEROES={
 news:{n:['นิวส์','News'],cls:'archer',col:'#2f6b52',die:'green',st:{p:2,q:4,i:1,c:2},hp:21,ac:12,atk:5,dmg:[1,8,2],rng:'any'},
 icari:{n:['อิคาริ','Icari'],cls:'mage',col:'#3f4fa3',die:'blue',st:{p:0,q:2,i:4,c:3},hp:17,ac:12,atk:5,dmg:[1,6,2],rng:'any'},
 raft:{n:['ราฟท์','Raft'],cls:'assassin',col:'#57506a',die:'steel',st:{p:1,q:5,i:2,c:1},hp:19,ac:13,atk:5,dmg:[1,6,3],rng:'melee'},
 reno:{n:['เรโน่','Reno'],cls:'defender',col:'#a13a2d',die:'red',st:{p:4,q:0,i:1,c:3},hp:30,ac:15,atk:5,dmg:[1,8,2],rng:'melee'}};
const STAT={p:['พลัง','Might'],q:['ว่องไว','Agility'],i:['ปัญญา','Wits'],c:['บารมี','Charm']};
const CLS={mage:'Mage',assassin:'Assassin',berserker:'Berserker',defender:'Defender',knight:'Knight',archer:'Archer'};
const CLUES={
 wisp:['ควันม่วงลอยออกจากคนที่หลับ มีบางอย่างดูดชีวิตเขาทีละนิด','Violet smoke rises from the sleepers. Something is drinking their lives.'],
 old:['ป่าจำมันได้ มันชื่อไนท์แมร์','The forest knows its name: Nightmare'],
 spread:['ที่นาคาคูคูก็มีคนหลับไม่ตื่น มันไปมาแล้วหลายเมือง','People sleep in Nakakuku too. It has visited many towns.'],
 dream:['ไนท์แมร์แพ้ได้แค่ในความฝัน','Nightmare can be beaten only inside a dream'],
 crown:['คนหลับทุกคนถูกถามคำเดียวกันในฝัน “มงกุฎอยู่ที่ไหน”','Every sleeper hears the same question: “Where is the crown?”'],
 crest:['เกราะเปล่ามีตรามงกุฎดำ ไม่ใช่ตราของอาณาจักรไหน','The empty armour bears a black crown, the crest of no kingdom'],
 king:['ไนท์คิงส่งไนท์แมร์มา เขาตามหามงกุฎแห่งราชา','The Knight King sent Nightmare. He seeks the King’s crown.']};
const ALLIES={forest:['ป่าศักดิ์สิทธิ์แห่งลูโทเนียร์','The sacred forest of Luthonia'],mirage:['มิราจ ผู้ส่งสารของผู้สร้าง','Mirage, the Creator’s messenger'],town:['คนไลท์ทาวน์ที่ยังตื่นอยู่','The people of Light Town still awake'],smith:['เอสกับออสก้า','S and Oscar'],dreamers:['คนที่ติดอยู่ในความฝัน','The people trapped in the dream']};
const INAME={potion:['ยา','Potion'],bomb:['ระเบิด','Bomb'],luck:['นาฬิกาย้อนเวลา','Hourglass']};
const SHOP=[
 {id:'potion',who:'oscar',item:'potion',cost:12,t:['ยา','Potion'],d:['ฟื้น 12','Heals 12']},
 {id:'luck',who:'oscar',item:'luck',cost:18,t:['นาฬิกาย้อน','Hourglass'],d:['ทอยใหม่ได้ 1 ครั้ง','One reroll']},
 {id:'bomb',who:'smith',item:'bomb',cost:12,t:['ระเบิด','Bomb'],d:['โดน 3 ตัวติดกัน','Hits 3 in a row']},
 {id:'news',who:'smith',up:'news',cost:25,t:['หัวธนูเหล็ก','Iron arrows']},
 {id:'icari',who:'oscar',up:'icari',cost:25,t:['สร้อยใบไม้','Leaf charm']},
 {id:'raft',who:'smith',up:'raft',cost:25,t:['มีดคู่ใหม่','New knives']},
 {id:'reno',who:'smith',up:'reno',cost:25,t:['ลับดาบดำ','Honed blade']}];
// แผนที่: x,y จุดกลาง · pin ปลายหมุด (พิกัดเดียวกับ tools/art/map.js)
const PLACES={
 luthonia:{x:240,y:250,pin:[240,212],n:['ลูโทเนียร์','Luthonia'],d:['เมืองในป่า ใต้ต้นไม้ใหญ่ บ้านของนิวส์กับอิคาริ','The forest city beneath the great tree, home of News and Icari']},
 light:{x:196,y:385,pin:[198,326],n:['ไลท์ทาวน์','Light Town'],d:['เมืองหลวงกลางแผ่นดิน ใช้ดวงอาทิตย์เป็นตราเมือง','The capital at the heart of the land. Its crest is the sun.']},
 wadu:{x:196,y:145,n:['วาดู','Wadu'],d:['ดินแดนหิมะทางเหนือ','The snow country of the north']},
 tar:{x:326,y:178,n:['ทาร์','Tar'],d:['ทะเลทรายสุดขอบตะวันออก','The desert at the eastern edge']},
 vaneya:{x:84,y:310,n:['วาเนยา','Vaneya'],d:['หมู่เกาะเล็กๆ ต่อกันด้วยสะพาน มีทานตะวันทุกเกาะ','Many small isles joined by bridges, with sunflowers on every one']},
 nakakuku:{x:104,y:575,n:['นาคาคูคู','Nakakuku'],d:['เกาะประมงที่มีมังกรทะเล มีสะพานเชื่อมแผ่นดินใหญ่ บ้านของราฟท์','A fishing isle with a sea dragon and a bridge to the mainland. Raft’s home.']},
 tudai:{x:312,y:570,n:['ทูได','Tudai'],d:['ดินแดนภูเขาสูงทางใต้','The high mountains of the south']}};
const S={
sleep:{art:'sleep',map:[0,'luthonia'],title:['เช้าที่ไม่มีใครตื่น','The morning no one woke'],text:[
 ['เช้านี้ลูโทเนียร์เงียบผิดปกติ คนหลับอยู่เกือบทุกบ้าน ปลุกเท่าไหร่ก็ไม่ตื่น','Luthonia is too quiet this morning. In almost every house people lie asleep, and nothing wakes them.'],
 '“พี่นิวส์ มีบางอย่างกำลังกินชีวิตพวกเขา”|“News, something is eating their lives.”'],
 ch:[
 {h:'icari',s:'i',dc:11,t:['ฟังลมหายใจคนหลับ','Listen to a sleeper'],ok:{t:['ควันม่วงเส้นบางๆ ลอยออกจากหน้าผากคนหลับ อิคาริเอื้อมมือแตะ แล้วหนาวไปถึงกระดูก','A thin thread of violet smoke rises from the sleeper’s brow. Icari touches it and feels cold to the bone.'],fx:{clue:'wisp'}},no:{t:['อิคาริก้มลงใกล้เกินไป เผลอหลับไปวูบหนึ่ง นิวส์ต้องเขย่าตัวแรงๆ','Icari leans too close and nods off for a moment. News has to shake her awake.'],fx:{dmg:['icari',3]}}},
 {h:'news',s:'c',dc:11,t:['เคาะประตูทีละบ้าน','Knock on every door'],ok:{t:['ยายขายยาท้ายซอยยังตื่นอยู่คนเดียว เธอยัดขวดยาใส่มือนิวส์สองขวด “ไปหาคนช่วยที่ไลท์ทาวน์นะ”','Only the old herb seller is awake. She presses two potions into News’s hands. “Find help in Light Town.”'],fx:{item:['potion',2]}},no:{t:['เคาะจนมือแดง ไม่มีประตูไหนเปิดเลย','News knocks until both hands are red. Not one door opens.'],fx:{dmg:['news',2]}}},
 {h:'news',t:['เก็บของออกเดินทางเลย','Pack and go'],ok:{t:['นิวส์หยิบเงินเก็บหลังร้านเหล้าของที่บ้าน แล้วเขียนโน้ตทิ้งไว้ว่า “เดี๋ยวกลับมาปลุก”','News takes the savings from behind the family bar and leaves a note: “Back soon to wake you.”'],fx:{coin:15}}}],next:'root'},
root:{art:'root',title:['รากไม้ใหญ่','The great root'],text:[
 ['ป่าศักดิ์สิทธิ์เคยคืนชีวิตให้อิคาริ วันนี้ใบไม้ร่วงทั้งป่า รากมีเถาสีดำพันอยู่','The sacred forest once gave Icari her life back. Today its leaves are falling, and black vines choke its roots.'],
 '“มันเจ็บ… ป่ากำลังฝันร้าย”|“It hurts… The forest is having a bad dream.”'],
 ch:[
 {h:'icari',s:'c',dc:12,t:['วางมือบนราก แล้วถามป่า','Ask the forest'],ok:{t:['เสียงใบไม้รวมกันเป็นชื่อเดียว “ไนท์แมร์” แล้วแสงอุ่นๆ ก็ไหลเข้ามือของอิคาริ','The leaves whisper one name together: “Nightmare.” Warm light flows into Icari’s hands.'],fx:{clue:'old',ally:'forest'}},no:{t:['ฝันร้ายของป่าไหลย้อนเข้ามา อิคาริทรุดลงกับพื้น','The forest’s bad dream floods back, and Icari falls to her knees.'],fx:{dmg:['icari',4]}}},
 {h:'news',s:'q',dc:12,t:['ปีนขึ้นไปตัดเถาดำ','Climb and cut the vines'],ok:{t:['เถาดำขาดแล้วสลายเป็นควัน ป่าขยับกิ่งลงมารับนิวส์ ในมือมียางไม้รักษาแผลหนึ่งขวด','The vines snap and turn to smoke. A branch lowers News gently down with a bottle of healing sap.'],fx:{ally:'forest',item:['potion',1]}},no:{t:['เถาดำมีหนาม นิวส์ลื่นตกลงมาทั้งที่กำมีดอยู่','The vines have thorns. News slips and falls, knife in hand.'],fx:{dmg:['news',4]}}},
 {h:'icari',t:['เก็บดอกไม้ที่ยังบานอยู่','Pick the last flowers'],ok:{t:['อิคาริเก็บดอกไม้ที่เหลืออยู่มาต้มเป็นยาได้หนึ่งขวด แล้วกระซิบขอบคุณต้นไม้','Icari brews the last flowers into one potion and whispers thanks to the tree.'],fx:{item:['potion',1]}}}],next:'edge'},
edge:{art:'edge',join:'raft',title:['เกวียนระเบิด','A cart of bombs'],text:[
 ['ที่ชายป่า คนสวมผ้าคลุมลากเกวียนระเบิดมาคนเดียว เขาชื่อราฟท์ ข้ามสะพานมาจากนาคาคูคู','At the forest edge a hooded stranger drags a cart of bombs. This is Raft, who crossed the bridge from Nakakuku.'],
 '“ของลุงเอส อย่าเอาไฟเข้าใกล้ล่ะ”|“These are for old S. Keep fire away.”'],
 ch:[
 {h:'icari',s:'i',dc:13,t:['ถามเรื่องคนที่นาคาคูคู','Ask about Nakakuku'],ok:{t:['ราฟท์เงียบไปพักหนึ่ง “ชาวประมงหลับไปครึ่งท่าแล้ว ข้าเลยรีบมาหาลุง” ทั้งสามคนตกลงไปด้วยกัน','Raft goes quiet. “Half the pier is asleep. That’s why I’m hurrying to him.” The three agree to travel together.'],fx:{clue:'spread'}},no:{t:['“ถามมากจัง” ราฟท์ดึงผ้าคลุมลงต่ำ แต่ก็ยอมให้เดินตามไปด้วย','“You ask a lot.” Raft pulls the hood low, but lets you walk along.']}},
 {h:'news',s:'p',dc:12,t:['ช่วยเข็นเกวียนขึ้นเนิน','Push the cart uphill'],ok:{t:['ล้อเกวียนข้ามรากไม้ไปได้พอดี ราฟท์โยนระเบิดให้สองลูก “ค่าแรง ไปด้วยกันไหมล่ะ”','The wheel clears the root. Raft tosses over two bombs. “Your wages. Coming with me?”'],fx:{item:['bomb',2]}},no:{t:['เกวียนไถลลงมาทับเท้านิวส์ ราฟท์หัวเราะจนต้องนั่งพัก แล้วชวนไปด้วยกัน','The cart rolls back over News’s foot. Raft laughs until he has to sit, then invites you along.'],fx:{dmg:['news',3]}}},
 {h:'news',t:['แบ่งขนมให้ครึ่งหนึ่ง','Share your lunch'],ok:{t:['ราฟท์กินหมดในสองคำ แล้วยื่นเหรียญให้ถุงเล็กๆ “ไม่ชอบติดหนี้ใคร ไปกันเถอะ”','Raft finishes it in two bites and hands over a small purse. “I hate owing people. Let’s go.”'],fx:{coin:10}}}],next:'wolves'},
wolves:{art:'wolves',title:['เงาที่มีเขี้ยว','Shadows with teeth'],text:[
 ['พอแดดหมด เงาไม้ก็ลุกขึ้นมาเป็นหมาป่า ตาสีถ่านแดงล้อมเกวียนไว้ทุกด้าน','When the light goes, the tree shadows stand up as wolves. Ember eyes ring the cart.'],
 '“มันไม่ได้มาล่า มันมากันไม่ให้เราไปถึงเมือง”|“They aren’t hunting. They want to keep us from the town.”'],
 ch:[
 {h:'news',s:'q',dc:14,t:['ยิงตัวหัวหน้าก่อน','Shoot the alpha first'],ok:{t:['ลูกธนูปักกลางอกหมาป่าตัวใหญ่ ควันม่วงพุ่งออกจากแผล','The arrow sinks into the great wolf’s chest, and violet smoke bursts out.'],fx:{flag:'hitwolf'}},no:{t:['ลูกธนูทะลุเงาไปเฉยๆ แล้วเงาตัวหนึ่งก็งับแขนนิวส์','The arrow passes through empty shadow. Another shadow bites News’s arm.'],fx:{dmg:['news',3]}}},
 {h:'raft',s:'q',dc:14,t:['กลิ้งระเบิดเข้าฝูง','Roll a bomb at them'],ok:{t:['แสงวาบเดียว หมาป่าเงาหายไปหนึ่งตัว ราฟท์ยักไหล่ “ลุงเอสทำของดี”','One flash and one wolf is gone. Raft shrugs. “Old S makes good stuff.”'],fx:{flag:'scare'}},no:{t:['สายชนวนสั้นกว่าที่คิด ผ้าคลุมของราฟท์ไหม้เป็นรู','The fuse is shorter than expected. It burns a hole in Raft’s cloak.'],fx:{dmg:['raft',3]}}},
 {h:'icari',t:['จุดแสงให้ทุกคนมองเห็น','Light the way'],ok:{t:['ดอกไม้ในมืออิคาริสว่างขึ้น แผลเล็กๆ ของทุกคนปิดลงก่อนการต่อสู้จะเริ่ม','The flower in Icari’s hand glows, and small wounds close before the fight begins.'],fx:{heal:6}}}],battle:'forest',win:20,next:'camp'},
camp:{art:'camp',title:['คนที่เดินออกจากสายฟ้า','Out of the lightning'],text:[
 ['ฟ้าผ่าลงข้างกองไฟ คนสวมหน้ากากดำเดินออกมาจากแสง เขาคือมิราจ ผู้ส่งสารของผู้สร้าง','Lightning strikes beside the campfire, and a masked figure steps out: Mirage, messenger of the Creator.'],
 '“ข้าเห็นคืนนี้มาหลายครั้งแล้ว บางครั้งพวกเจ้าก็รอด”|“I have seen this night many times. Sometimes you live.”'],
 ch:[
 {h:'icari',s:'c',dc:13,t:['ถามว่าครั้งที่แพ้ แพ้เพราะอะไร','Ask why we lost'],ok:{t:['“เพราะสู้มันตอนตื่น ไนท์แมร์แพ้ได้แค่ในฝัน” มิราจก้มหัวให้อิคาริ “ครั้งนี้ข้าจะช่วย”','“You fought it awake. Nightmare loses only in dreams.” Mirage bows to Icari. “This time I will help.”'],fx:{clue:'dream',ally:'mirage'}},no:{t:['“ถ้าบอก มันจะไม่เกิดขึ้น” มิราจยิ้มแล้วนั่งผิงไฟเงียบๆ ทุกคนได้พัก','“If I tell you, it will not happen.” Mirage sits by the fire in silence, and everyone rests.'],fx:{heal:6}}},
 {h:'raft',s:'q',dc:14,t:['ฉกนาฬิกาทรายที่เอว','Lift the hourglass'],ok:{t:['ราฟท์ฉกมาได้สองอัน มิราจไม่หันมาด้วยซ้ำ “ข้ารู้ว่าเจ้าจะเอาไป เลยพกมาเผื่อ”','Raft lifts two. Mirage doesn’t even turn around. “I knew you would, so I brought spares.”'],fx:{item:['luck',2]}},no:{t:['ไฟฟ้าช็อตจนผมราฟท์ตั้ง มิราจหัวเราะเบาๆ','A shock makes Raft’s hair stand up. Mirage laughs softly.'],fx:{dmg:['raft',4],heal:4}}},
 {h:'news',t:['นั่งพัก ทำแผลให้กัน','Rest and mend'],ok:{t:['นิวส์พันแผลให้ทุกคน มิราจเติมฟืนให้ แล้วหายไปพร้อมฟ้าแลบ','News binds everyone’s wounds. Mirage adds a log to the fire and vanishes with the lightning.'],fx:{heal:14}}}],next:'bar'},
bar:{art:'bar',map:['luthonia','light'],join:'reno',title:['ร้านเหล้าชายเมือง','The bar at the edge'],text:[
 ['ร้านเหล้าชายเมืองไลท์ทาวน์ยังเปิดไฟ เรโน่ อดีตทหาร ยืนเฝ้าพ่อที่หลับอยู่บนเคาน์เตอร์','A bar at the edge of Light Town still has its lamps lit. Reno, once a soldier, guards a father asleep on the counter.'],
 '“พ่อข้าหลับมาสามวันแล้ว ใครรู้วิธีปลุก พูดมา”|“Three days asleep. If you can wake him, speak.”'],
 ch:[
 {h:'icari',s:'i',dc:15,ease:['wisp',4],t:['ฟังเสียงละเมอของพ่อเรโน่','Listen to him mumble'],ok:{t:['“มงกุฎ… ข้าไม่รู้ว่ามงกุฎอยู่ที่ไหน” เรโน่กำด้ามดาบแน่น “ใครถามพ่อข้า ข้าไปด้วย”','“The crown… I don’t know where it is.” Reno grips the sword. “Whoever is asking him, I’m coming.”'],fx:{clue:'crown'}},no:{t:['ควันม่วงสะบัดใส่หน้าอิคาริ เรโน่ดึงเธอออกมาทัน “พอแล้ว ข้าไปด้วย”','The smoke lashes at Icari. Reno pulls her clear. “Enough. I’m coming with you.”'],fx:{dmg:['icari',4]}}},
 {h:'news',s:'c',dc:12,t:['คุยแบบลูกเจ้าของร้านเหล้า','Talk bar to bar'],ok:{t:['นิวส์ช่วยเช็ดแก้วไปคุยไป เรโน่ยิ้มเป็นครั้งแรก แล้วเคาะระฆังเรียกลูกค้าเก่ามาช่วยกันเฝ้าเมือง','News dries glasses while they talk. Reno smiles at last and rings the bell to call old regulars to guard the town.'],fx:{ally:'town'}},no:{t:['นิวส์ทำแก้วแตกไปสามใบ เรโน่ถอนหายใจ “ไปช่วยพ่อข้าก่อน แล้วค่อยคิดเงิน”','News breaks three glasses. Reno sighs. “Help my father first. We’ll settle the bill later.”']}},
 {h:'raft',t:['บอกว่ากำลังไปหาเอส','Say you’re off to see S'],ok:{t:['“เอสช่างตีเหล็กน่ะเหรอ” เรโน่คว้าโล่กับยาหลังเคาน์เตอร์ “ข้ารู้ทางลัด”','“S the blacksmith?” Reno grabs a shield and a potion from behind the counter. “I know a short cut.”'],fx:{item:['potion',1]}}}],next:'street'},
street:{art:'street',title:['เกราะที่ไม่มีคน','Armour with no one inside'],text:[
 ['เที่ยงคืน ชุดเกราะเปล่าเดินเรียงแถวกลางถนน ข้างในมีแต่ควันม่วง','At midnight, empty armour marches down the street. There is only violet smoke inside.'],
 ['บ้านไหนมันเดินผ่าน ไฟในบ้านนั้นก็ดับ','Where it passes, the lamps go out.']],
 ch:[
 {h:'raft',s:'q',dc:14,t:['ย่องไปดูตราบนอกเกราะ','Sneak a look at the crest'],ok:{t:['ตรามงกุฎสีดำ เรโน่ส่ายหน้า “ข้ารบมาทุกชายแดน ไม่เคยเห็นตรานี้”','A black crown. Reno frowns. “I’ve fought on many borders and never seen that crest.”'],fx:{clue:'crest'}},no:{t:['หมวกเกราะหันมา 180 องศา ราฟท์โดนฟาดกระเด็น','The helmet turns all the way round, and Raft is knocked flying.'],fx:{dmg:['raft',4]}}},
 {h:'reno',s:'p',dc:14,t:['พุ่งชนด้วยโล่','Charge with the shield'],ok:{t:['เกราะตัวหน้าแตกเป็นชิ้น ควันม่วงลอยหายไป','The first suit bursts apart and its smoke drifts away.'],fx:{flag:'smash'}},no:{t:['เรโน่ชนเต็มแรง แต่ข้างในว่างเปล่า เลยถลาไปชนกำแพง','Reno hits it hard, but it is hollow, and the wall behind is not.'],fx:{dmg:['reno',4]}}},
 {h:'icari',s:'i',dc:14,t:['เป่าควันในเกราะให้จาง','Thin the smoke'],ok:{t:['ลมจากปีกอิคาริพัดผ่านช่องเกราะ พวกมันเซไปทั้งแถว','Wind from Icari’s wings blows through the plates, and the whole line staggers.'],fx:{flag:'weak'}},no:{t:['ควันย้อนกลับมา อิคาริไอจนตาแดง','The smoke blows back, and Icari coughs until her eyes are red.'],fx:{dmg:['icari',3]}}},
 {h:'news',t:['เข้าไปพร้อมกัน','Go in together'],ok:{t:['สี่คนสบตากัน แล้วก้าวออกไปกลางถนนพร้อมกัน','Four people trade one look and step into the street together.']}}],battle:'street',win:30,next:'shop'},
shop:{art:'shop',shop:1,title:['ร้านของเอสกับออสก้า','S and Oscar’s shop'],text:[
 ['เอส ช่างตีเหล็กที่เลี้ยงราฟท์มา ตีอาวุธให้ทีม ส่วนออสก้าขายยากับของแปลก','S, the blacksmith who raised Raft, works on your weapons. Oscar sells potions and odd things.']],ch:[],next:'brew'},
brew:{art:'brew',title:['ยาเข้าฝัน','The dream potion'],text:[
 ['ออสก้าต้มยาที่ทำให้หลับทั้งที่ยังรู้ตัว ดื่มแล้วจะเข้าไปในฝันที่ไนท์แมร์ซ่อนอยู่ได้','Oscar brews a potion that brings sleep with open eyes. It leads into the dream where Nightmare hides.'],
 '“ใครสักคนต้องใส่ของรักลงไป ยาถึงจะพากลับบ้านได้”|“Someone must add a treasure, or it won’t bring you home.”'],
 ch:[
 {h:'reno',s:'c',dc:13,t:['ขอให้เอสช่วยเฝ้าร่าง','Ask S to stand guard'],ok:{t:['เอสวางค้อนลง ลากเก้าอี้มาขวางประตู “นอนไปเถอะ ใครเข้ามาข้าทุบเอง” ออสก้าหยิบไม้กวาดมายืนข้างๆ','S drags a chair across the door. “Sleep. I’ll flatten anyone who comes in.” Oscar stands by with a broom.'],fx:{ally:'smith'}},no:{t:['เอสหลับคาขวดเหล้าไปแล้ว ออสก้ายักไหล่ “เขาเป็นแบบนี้แหละ”','S is already asleep over a bottle. Oscar shrugs. “That’s how he is.”'],fx:{heal:4}}},
 {h:'raft',s:'q',dc:13,t:['แอบเติมยาใส่ขวดเพิ่ม','Fill a few extra bottles'],ok:{t:['ออสก้าทำเป็นมองไม่เห็น ราฟท์ได้ยาติดมือมาสองขวด','Oscar pretends not to see. Raft comes away with two potions.'],fx:{item:['potion',2]}},no:{t:['ยาหกใส่มือราฟท์ แสบจนน้ำตาไหล เอสหัวเราะลั่นร้าน','It spills on Raft’s hand and stings to tears. S roars with laughter.'],fx:{dmg:['raft',3]}}},
 {h:'icari',s:'i',dc:12,t:['คนยาตามจังหวะใบไม้','Stir like rustling leaves'],ok:{t:['ยาเปลี่ยนเป็นสีดอกไม้ ทุกคนจิบแล้วแผลหายไปเกือบหมด','The potion turns the colour of flowers. One sip, and most wounds are gone.'],fx:{heal:16}},no:{t:['ยาเดือดปุดใส่หน้า แต่อย่างน้อยก็ดื่มได้','It bubbles over in Icari’s face, but at least it can be drunk.'],fx:{dmg:['icari',2],heal:6}}},
 {h:'news',t:['ใส่ริบบิ้นเก่าของน้อง','Add an old ribbon'],ok:{t:['ริบบิ้นที่นิวส์เก็บไว้ตั้งแต่วันที่อิคาริจากไปละลายลงในหม้อ ออสก้ายื่นนาฬิกาทรายให้เงียบๆ','The ribbon News kept from the day Icari died melts into the pot. Quietly, Oscar hands over an hourglass.'],fx:{item:['luck',1],heal:6}}}],next:'dream'},
dream:{art:'dream',title:['ข้างในความฝัน','Inside the dream'],text:[
 ['ที่นี่ปราสาทห้อยกลับหัว เกาะทุกเกาะที่ลอยอยู่คือความฝันของคนหนึ่งคน','Here a castle hangs upside down. Every floating isle is one person’s dream.'],
 '“นั่นบ้านเรา… แต่ไม่มีประตู”|“That’s our house… but it has no door.”'],
 ch:[
 {h:'news',s:'q',dc:14,t:['ยิงเชือกไปช่วยคนที่ติดอยู่','Shoot them a rope'],ok:{t:['คนลูโทเนียร์ไต่เชือกข้ามมาทีละคน พวกเขายังจำนิวส์ได้ “บอกมาเลยว่าให้ช่วยอะไร”','One by one the people of Luthonia climb across. They know News. “Tell us how to help.”'],fx:{ally:'dreamers'}},no:{t:['เชือกกลายเป็นงูแล้วรัดแขนนิวส์ ที่นี่ไม่มีอะไรเป็นอย่างที่เห็น','The rope becomes a snake and squeezes News’s arm. Nothing here is what it seems.'],fx:{dmg:['news',4]}}},
 {h:'icari',s:'i',dc:14,t:['ฟังความฝันทุกเกาะพร้อมกัน','Listen to every dream'],ok:{t:['ทุกฝันมีเสียงเดียวกันถามซ้ำๆ “มงกุฎแห่งราชาอยู่ที่ไหน”','In every dream one voice asks the same thing: “Where is the King’s crown?”'],fx:{clue:'crown'}},no:{t:['เสียงฝันร้ายเป็นร้อยดังพร้อมกัน ทุกคนต้องปิดหู','A hundred nightmares shout at once. Everyone covers their ears.'],fx:{dmg:['all',2]}}},
 {h:'reno',t:['เดินนำ แล้วไม่มองลงไป','Lead on, don’t look down'],ok:{t:['เรโน่ก้าวไปบนเมฆเหมือนเดินบนถนน คนอื่นก้าวตามจนหายกลัว','Reno walks on cloud as if it were road. The others follow until the fear is gone.'],fx:{heal:8}}}],next:'doors'},
doors:{art:'doors',title:['ประตูสี่บาน','Four doors'],text:[
 ['ประตูสี่บาน สำหรับคนสี่คน หลังแต่ละบานคือฝันร้ายของเจ้าของ เงาบนฟ้ากำลังมองอยู่','Four doors for four people. Behind each waits its owner’s worst dream. The shadow above is watching.'],
 ['เปิดแค่บานเดียวก็ผ่านไปได้','One open door is enough to pass.']],
 ch:[
 {h:'news',s:'c',dc:13,t:['เปิดประตูของนิวส์','Open News’s door'],ok:{t:['ข้างในคือวันที่อิคาริหยุดหายใจ นิวส์จับมือน้องที่ยืนอยู่ตรงนี้ แล้วฝันร้ายก็แตกเป็นแสง','Inside is the day Icari stopped breathing. News takes the hand of the sister standing here, and the nightmare breaks into light.'],fx:{heal:16}},no:{t:['นิวส์ก้าวไม่ออก อิคาริต้องเป็นคนดึงพี่ออกมา','News cannot move. Icari has to pull her brother out.'],fx:{dmg:['news',4]}}},
 {h:'raft',s:'q',dc:14,t:['เปิดประตูของราฟท์','Open Raft’s door'],ok:{t:['เด็กคนหนึ่งนั่งรออยู่ที่ท่าเรือ ราฟท์นั่งลงข้างๆ “เดี๋ยวลุงก็มา” เด็กยิ้มแล้วยื่นระเบิดให้สองลูก','A child waits alone on a pier. Raft sits down too. “The old man is coming.” The child smiles and hands over two bombs.'],fx:{item:['bomb',2]}},no:{t:['น้ำทะเลทะลักออกมาจากประตู ซัดราฟท์กระแทกพื้น','The sea bursts through the door and slams Raft to the ground.'],fx:{dmg:['raft',4]}}},
 {h:'reno',s:'p',dc:14,t:['เปิดประตูของเรโน่','Open Reno’s door'],ok:{t:['หิมะที่ชายแดนวาดู กับเพื่อนทหารที่ไม่ได้กลับบ้าน เรโน่ทำความเคารพ พวกเขายื่นยาให้สองขวด','Snow on the Wadu border, and comrades who never came home. Reno salutes them. They hand over two potions.'],fx:{item:['potion',2]}},no:{t:['ลูกธนูในฝันก็เจ็บเหมือนของจริง','Arrows in a dream hurt just as much.'],fx:{dmg:['reno',5]}}},
 {h:'icari',t:['ให้ทุกคนช่วยกันเปิดทุกบาน','Open them all together'],allies:3,ok:{t:['มือหลายสิบมือผลักประตูพร้อมกัน ฝันร้ายทั้งสี่กลายเป็นแค่ความทรงจำ','Dozens of hands push at once, and four nightmares become only memories.'],fx:{heal:20,item:['luck',1]}}}],next:'lair'},
lair:{art:'lair',title:['ไนท์แมร์','Nightmare'],text:[
 ['ผู้กัดกินชีวิตยามหลับใหลนั่งอยู่กลางความฝันของทุกคน ปีกของมันบังฟ้าทั้งผืน','The devourer of sleeping lives sits at the centre of everyone’s dream. Its wings cover the sky.'],
 '“หลับเถอะ ตื่นไปก็ไม่มีอะไรรออยู่”|“Sleep. Nothing waits for you when you wake.”'],
 ch:[
 {h:'reno',s:'c',dc:16,ease:['crest',4],t:['ถามว่าใครส่งมันมา','Demand who sent it'],ok:{t:['“ไนท์คิงจะได้มงกุฎแห่งราชา แล้วพวกเจ้าทุกคนจะคุกเข่า” มันพูดด้วยความภูมิใจ','“The Knight King will have the King’s crown, and all of you will kneel,” it says with pride.'],fx:{clue:'king'}},no:{t:['มันหัวเราะ คลื่นความง่วงซัดใส่ทุกคน','It laughs, and a wave of drowsiness rolls over you.'],fx:{dmg:['all',2]}}},
 {h:'raft',s:'q',dc:14,t:['ย่องไปแทงปีก','Creep up and stab a wing'],ok:{t:['มีดของราฟท์กรีดปีกขาดเป็นทาง ควันม่วงทะลักออกมา','Raft’s knife tears through a wing, and violet smoke pours out.'],fx:{flag:'stab'}},no:{t:['ปีกสะบัดกลับ ราฟท์กระเด็นไปไกล','The wing whips back and throws Raft far away.'],fx:{dmg:['raft',4]}}},
 {h:'icari',s:'i',dc:16,ease:['old',4],t:['เรียกชื่อที่ป่าบอกมา','Speak the forest’s word'],ok:{t:['รากไม้แทงทะลุพื้นความฝันขึ้นมารัดขามันไว้ ไนท์แมร์คำรามด้วยความเจ็บ','Roots burst through the floor of the dream and bind its legs. Nightmare howls in pain.'],fx:{flag:'stab'}},no:{t:['เสียงของอิคาริหายไปในความมืด','Icari’s voice is swallowed by the dark.'],fx:{dmg:['icari',3]}}},
 {h:'news',t:['ง้างธนู พอแล้วไม่ต้องคุย','Draw. Enough talk.'],ok:{t:['“มีสิ” นิวส์ตอบ “ร้านต้องเปิดตอนเช้า”','“Something does wait,” says News. “The bar opens in the morning.”']}}],battle:'boss',next:'dawn'},
endA:{art:'endA',end:1,title:['เช้าวันใหม่','A new morning'],text:[
 ['ไนท์แมร์สลายเป็นควันหนีไป คนลูโทเนียร์กับไลท์ทาวน์ตื่นขึ้นพร้อมกัน พ่อของเรโน่ถามหาข้าวเช้าเป็นอย่างแรก','Nightmare flees as smoke, and both towns wake together. The first thing Reno’s father asks for is breakfast.'],
 ['หลักฐานทุกชิ้นชี้ไปที่ไนท์คิง เขาตามหามงกุฎแห่งราชา และทีมนี้จะไปให้ถึงก่อน','Every clue points to the Knight King and the King’s crown. This party means to reach it first.']]},
endB:{art:'endB',end:1,title:['คนที่ยังไม่ตื่น','Those still asleep'],text:[
 ['ไนท์แมร์หนีไปแล้ว และทีมรู้ว่าไนท์คิงตามหามงกุฎ แต่คนช่วยปลุกมีน้อยเกินไป อีกครึ่งเมืองยังหลับอยู่','Nightmare has fled, and you know the Knight King seeks a crown. But too few came to help, and half the town still sleeps.'],
 ['คืนนี้ทั้งสี่คนผลัดกันเฝ้าใต้แสงจันทร์','Tonight the four take turns keeping watch beneath the moon.']]},
endC:{art:'endC',end:1,title:['เงาเหนือเมือง','A shadow over the town'],text:[
 ['คนเริ่มตื่นทีละบ้าน แต่ไม่มีใครตอบได้ว่าใครส่งไนท์แมร์มา หลักฐานที่มีน้อยเกินไป','House by house people wake, but no one can say who sent Nightmare. The clues are too few.'],
 ['เงาปีกยังลอยอยู่เหนือไลท์ทาวน์ ครั้งหน้ามันอาจไม่มาตัวเดียว','The winged shadow still hangs over Light Town. Next time it may not come alone.']]}
};
const ORDER=['sleep','root','edge','wolves','camp','bar','street','shop','brew','dream','doors','lair'],ENDS=['endA','endB','endC'];
const NEED_CLUE=3,NEED_ALLY=2;
// จะรู้ว่าใครอยู่เบื้องหลังได้ ต้องมีเบาะแสพอ
const ending=s=>s.clues.length>=NEED_CLUE?(s.allies.length>=NEED_ALLY?'endA':'endB'):'endC';
const dcOf=(c,s)=>c.dc-(c.ease&&s.clues.includes(c.ease[0])?c.ease[1]:0);
const open=(c,s)=>!c.allies||s.allies.length>=c.allies;
const chance=(dc,m)=>Math.max(5,Math.min(95,(21-(dc-m))*5));
const fresh=()=>({v:2,scene:'sleep',trav:1,team:['news','icari'],hp:Object.fromEntries(Object.keys(HEROES).map(k=>[k,HEROES[k].hp])),items:{potion:2,bomb:1,luck:1},coin:10,up:{},clues:[],allies:[],flags:[],pend:null,battle:null,pos:{reno:[0,1],raft:[0,2],news:[1,0],icari:[2,1]}});
function apply(s,fx){if(!fx)return;const cl=(k,n)=>s.hp[k]=Math.max(1,Math.min(HEROES[k].hp,s.hp[k]+n));
 if(fx.clue&&!s.clues.includes(fx.clue))s.clues.push(fx.clue);if(fx.ally&&!s.allies.includes(fx.ally))s.allies.push(fx.ally);if(fx.flag)s.flags.push(fx.flag);if(fx.coin)s.coin+=fx.coin;
 if(fx.item)s.items[fx.item[0]]=Math.max(0,s.items[fx.item[0]]+fx.item[1]);if(fx.heal)for(const k of s.team)cl(k,fx.heal);if(fx.dmg)for(const k of s.team)if(fx.dmg[0]=='all'||fx.dmg[0]==k)cl(k,-fx.dmg[1])}
const canBuy=(q,s)=>s.coin>=q.cost&&!(q.up&&s.up[q.up]);
function buy(q,s){if(!canBuy(q,s))return false;s.coin-=q.cost;if(q.item)s.items[q.item]++;else s.up[q.up]=1;return true}
// ออกจากฉาก → ฉากถัดไป (คนเข้าทีม แผนที่ ตอนจบ)
function leave(s){const c=S[s.scene];if(c.join&&!s.team.includes(c.join))s.team.push(c.join);s.flags=[];s.scene=c.next=='dawn'?ending(s):c.next;if(S[s.scene].map)s.trav=1}
g.ST={HEROES,STAT,CLS,CLUES,ALLIES,INAME,SHOP,PLACES,S,ORDER,ENDS,ending,dcOf,open,chance,fresh,apply,canBuy,buy,leave,NEED_CLUE,NEED_ALLY};
})(typeof window!='undefined'?window:globalThis);
