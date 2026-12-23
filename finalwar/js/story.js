// เนื้อเรื่องบทที่ 1 · ข้อความเป็นคู่ [ไทย, อังกฤษ]
// ทางเลือก: h ฮีโร่ · s ค่าที่ใช้ · dc แต้มที่ต้องได้ · ease [เบาะแส, ลด] · ok/no ผล · ไม่มี dc = ไม่ต้องทอย
// ผล fx: clue · ally · item [ชื่อ,จำนวน] · dmg [ฮีโร่|all, จำนวน] · heal · flag
(function(g){'use strict';
const HEROES={
 mage:{n:['มาริน','Marin'],cls:'mage',race:'human',col:'#3f4fa3',die:'blue',st:{p:0,q:1,i:3,c:2},hp:16,ac:11,atk:5,dmg:[1,8,2],rng:'any'},
 assassin:{n:['ซิลเวน','Sylwen'],cls:'assassin',race:'elf',col:'#2f6b52',die:'green',st:{p:1,q:5,i:2,c:1},hp:18,ac:13,atk:5,dmg:[1,6,3],rng:'melee'},
 orc:{n:['ครูล','Krull'],cls:'berserker',race:'orc',col:'#a13a2d',die:'red',st:{p:4,q:1,i:0,c:1},hp:24,ac:12,atk:4,dmg:[1,10,3],rng:'melee'},
 defender:{n:['อัลดริก','Aldric'],cls:'defender',race:'human',col:'#4d6a84',die:'steel',st:{p:3,q:0,i:1,c:3},hp:28,ac:15,atk:4,dmg:[1,6,2],rng:'melee'}};
const STAT={p:['พลัง','Might'],q:['ว่องไว','Agility'],i:['ปัญญา','Wits'],c:['บารมี','Charm']};
const RACE={human:['มนุษย์','Human'],elf:['เอลฟ์','Elf'],orc:['ออร์ค','Orc'],goblin:['ก็อบลิน','Goblin'],beast:['บีสต์','Beast'],undead:['อันเดด','Undead']};
const CLS={mage:'Mage',assassin:'Assassin',berserker:'Berserker',defender:'Defender',knight:'Knight',archer:'Archer'};
const CLUES={
 flame:['เปลวไฟมีสีเขียวซ่อนอยู่ เป็นไฟเวทของคนตาย','Green hides inside the flames: this is a dead man’s magic'],
 ledger:['เกวียนน้ำมันเข้าปราสาท มีตราราชสำนักมนุษย์อนุมัติ','Oil carts entered the castle under the human royal seal'],
 cloak:['คนสวมผ้าคลุมจ้างก็อบลินขนน้ำมัน จ่ายด้วยเหรียญใหม่ของมนุษย์','A cloaked stranger paid goblins in fresh human coin to haul oil'],
 rite:['มีคนเป็นถือแหวนตราเข้าสุสาน แล้วปลุกราชาคนตาย','Someone living, wearing a seal ring, woke the dead king'],
 letter:['จดหมายไหม้ครึ่งฉบับ เขียนว่า “จุดไฟก่อนพิธีลงนาม”','A half-burnt letter: “Light it before the treaty is signed”'],
 name:['มอร์ทิสหลุดชื่อคนจ้าง คือที่ปรึกษาแคสเซียน','Mortis let the name slip: Counsellor Cassian']};
const ALLIES={goblin:['ก็อบลิน: พิคโก คนขับเกวียน','Goblins: Picko the carter'],orc:['ออร์ค: ผู้เฒ่ากราม','Orcs: Elder Gram'],undead:['อันเดด: วิญญาณคนเฝ้าสุสาน','Undead: the gravekeeper’s ghost'],elf:['เอลฟ์: ทูตไลรา','Elves: Envoy Lyra']};
const S={
fire:{art:'fire',title:['คืนไฟไหม้','The night of fire'],text:[
 ['คืนก่อนวันลงนามสงบศึก ปราสาทหกบัลลังก์ลุกเป็นไฟ หกเผ่าอยู่ข้างในครบ','On the eve of the peace treaty, the Castle of Six Thrones is burning, with all six peoples inside.'],
 ['ก่อนฟ้าสาง ทุกเผ่าจะโทษกันเอง แล้วสงครามครั้งสุดท้ายจะเริ่ม','By dawn each will blame the others, and the final war will begin.'],
 '“ต้องรู้ให้ได้ว่าใครจุด ก่อนพระอาทิตย์ขึ้น”|“We find who lit it before the sun is up.”'],
 ch:[
 {h:'mage',s:'i',dc:11,t:['จ้องดูสีของเปลวไฟ','Study the flames'],ok:{t:['ในเปลวส้มมีสีเขียววูบอยู่ มารินหน้าซีด “นี่ไม่ใช่ไฟของคนเป็น”','Green flickers inside the orange. Marin turns pale. “No living hand made this fire.”'],fx:{clue:'flame'}},no:{t:['ควันลอยมาแสบตา มารินเห็นแค่แสงพร่าๆ และเสียเวลาไปเปล่าๆ','Smoke stings Marin’s eyes. There is only a blur, and time is lost.']}},
 {h:'defender',s:'c',dc:11,t:['เรียกคนที่วิ่งหนีมา','Call to the people fleeing'],ok:{t:['พ่อครัวปราสาทหยุดหอบ เขายัดขวดยาสองขวดใส่มืออัลดริก “ช่วยคนข้างในด้วย”','A castle cook stops, panting, and presses two potions into Aldric’s hands. “Help them.”'],fx:{item:['potion',2]}},no:{t:['ไม่มีใครหยุดฟัง คนที่วิ่งผ่านชนอัลดริกจนล้ม','Nobody stops. The crowd knocks Aldric to the ground.'],fx:{dmg:['defender',3]}}},
 {h:'orc',t:['วิ่งลงเนินไปเลย','Run straight down the hill'],ok:{t:['ครูลนำหน้าไปก่อน ทุกคนวิ่งตาม ระหว่างทางครูลเก็บขวดไฟที่ใครทำตกไว้ได้ใบหนึ่ง','Krull charges ahead and the rest follow. On the way Krull picks up a fire flask someone dropped.'],fx:{item:['flask',1]}}}],next:'road'},
road:{art:'road',title:['เกวียนคว่ำ','The broken cart'],text:[
 ['เกวียนขนถังน้ำมันคว่ำอยู่กลางทางป่า ก็อบลินตัวเล็กติดอยู่ข้างล้อ','A cart of oil barrels lies wrecked on the forest road. A small goblin is pinned beside the wheel.'],
 '“ข้าแค่คนขับ! ข้าไม่รู้ว่าเขาจะเอาไปเผา!”|“I only drive! I didn’t know they’d burn it!”'],
 ch:[
 {h:'orc',s:'p',dc:13,t:['ยกเกวียนช่วยก็อบลิน','Lift the cart off the goblin'],ok:{t:['ครูลยกเกวียนขึ้นด้วยแขนเดียว พิคโกกอดขาครูลแน่น “คนจ้างข้าสวมผ้าคลุม จ่ายเหรียญมนุษย์ใหม่เอี่ยม!”','Krull heaves the cart up. Picko hugs Krull’s leg. “The one who hired me wore a cloak and paid in shiny human coin!”'],fx:{ally:'goblin',clue:'cloak'}},no:{t:['เกวียนหล่นทับเท้าครูล ก็อบลินดิ้นหลุดแล้ววิ่งหายเข้าป่า','The cart drops on Krull’s foot. The goblin wriggles free and bolts into the trees.'],fx:{dmg:['orc',4]}}},
 {h:'assassin',s:'q',dc:12,t:['ค้นเกวียนก่อนไฟลาม','Search the cart'],ok:{t:['ซิลเวนดึงใบสั่งของออกมาทัน ตราประทับบนนั้นเป็นของราชสำนักมนุษย์ อัลดริกมองแล้วเงียบไป','Sylwen snatches out an order slip. It bears the human royal seal. Aldric looks at it and says nothing.'],fx:{clue:'ledger'}},no:{t:['ถังน้ำมันติดไฟวาบ ซิลเวนกระโดดหลบแทบไม่ทัน','A barrel flares up and Sylwen barely leaps clear.'],fx:{dmg:['assassin',4]}}},
 {h:'defender',t:['ให้ยาก็อบลิน แล้วถามดีๆ','Offer the goblin a potion'],need:'potion',ok:{t:['พิคโกดื่มยาจนหมดขวด แล้วพยักหน้า “เจ้าใจดี ข้าจะไปบอกพวกพ้องให้ช่วย”','Picko drains the bottle and nods. “You are kind. I’ll tell my kin to help you.”'],fx:{item:['potion',-1],ally:'goblin'}}},
 {h:'mage',t:['ไม่มีเวลา ไปต่อ','No time. Keep moving'],ok:{t:['เสียงร้องค่อยๆ เบาลงข้างหลัง ไม่มีใครในทีมพูดอะไร','The cries fade behind you. Nobody in the party speaks.']}}],next:'ambush'},
ambush:{art:'ambush',title:['ดวงตาในป่า','Eyes in the trees'],text:[
 ['โจรป่าโผล่ออกมาล้อมทาง หมาป่าตัวหัวหน้าแยกเขี้ยว','Bandits step out and block the road. Their wolf chief bares his teeth.'],
 '“คืนนี้ปราสาทไม่มีทหาร ทางนี้เป็นของพวกข้า”|“No soldiers tonight. This road is ours.”'],
 ch:[
 {h:'assassin',s:'q',dc:13,t:['ปามีดก่อนมันตั้งตัว','Throw a knife first'],ok:{t:['มีดของซิลเวนปักเข้าไหล่หัวหน้าโจร มันร้องลั่นก่อนการต่อสู้เริ่ม','Sylwen’s knife finds the chief’s shoulder. He howls before the fight begins.'],fx:{flag:'hitwolf'}},no:{t:['มีดปักต้นไม้ ลูกธนูสวนกลับมาเฉี่ยวแขนซิลเวน','The knife hits a tree. An arrow answers and grazes Sylwen.'],fx:{dmg:['assassin',3]}}},
 {h:'orc',s:'p',dc:14,t:['คำรามข่มขวัญ','Roar at them'],ok:{t:['เสียงคำรามสะเทือนทั้งป่า โจรตัวหนึ่งทิ้งกระบองแล้ววิ่งหนี','The roar shakes the forest. One bandit drops his club and runs.'],fx:{flag:'scare'}},no:{t:['ครูลสำลักควันไฟ พวกโจรหัวเราะกันครืน','Krull chokes on the smoke. The bandits howl with laughter.']}},
 {h:'defender',t:['ยกโล่ ตั้งแนวรับ','Raise shields'],ok:{t:['อัลดริกก้าวออกมาข้างหน้า “อยู่หลังข้า”','Aldric steps forward. “Stay behind me.”']}}],battle:'forest',next:'camp'},
camp:{art:'camp',title:['พักหายใจ','A short rest'],text:[
 ['พวกโจรแตกหนีไปหมด ทีมมีเวลาพักข้างกองไฟแค่ครู่เดียว','The bandits scatter. There is time for only a short rest by the fire.'],
 ['ปราสาทยังลุกไหม้อยู่ไกลๆ','Far off, the castle still burns.']],
 ch:[
 {h:'defender',t:['ทำแผลให้ทุกคน','Tend everyone’s wounds'],ok:{t:['อัลดริกพันแผลให้ทีละคน ครูลบ่นว่าเจ็บ แต่ก็นั่งนิ่งจนเสร็จ','Aldric binds each wound in turn. Krull grumbles but sits still to the end.'],fx:{heal:12}}},
 {h:'mage',s:'i',dc:12,t:['ต้มยาจากสมุนไพรในป่า','Brew healing herbs'],ok:{t:['หม้อยาส่งกลิ่นหอม มารินกรอกได้สองขวดพอดี ทุกคนได้จิบคนละนิด','The pot smells sweet. Marin fills two bottles, and everyone gets a sip.'],fx:{item:['potion',2],heal:4}},no:{t:['หม้อเดือดล้นจนไฟดับ เหลือแค่น้ำแกงขมๆ ให้จิบ','The pot boils over and drowns the fire. Only a bitter broth is left.'],fx:{heal:4}}},
 {h:'orc',s:'c',dc:10,t:['เล่าเรื่องตลกออร์ค','Tell an orcish joke'],ok:{t:['ไม่มีใครเข้าใจมุก แต่ทุกคนหัวเราะจนน้ำตาไหล ใจชื้นขึ้นมาก','Nobody gets the joke, yet everyone laughs until they cry. Spirits rise.'],fx:{item:['luck',1],heal:6}},no:{t:['เงียบกริบ ได้ยินแค่เสียงฟืนแตก','Silence, except for the crackling logs.'],fx:{heal:4}}}],next:'bridge'},
bridge:{art:'bridge',title:['สะพานหินดำ','Blackstone Bridge'],text:[
 ['ออร์คเฒ่านั่งขวางสะพาน ขวานพาดอยู่บนตัก ไฟจากปราสาทย้อมฟ้าเป็นสีแดง','An old orc sits across the bridge, an axe on his knees. The burning castle paints the sky red.'],
 '“ใครจุดไฟนั่น ตอบข้ามา แล้วค่อยข้าม”|“Who lit that fire? Answer me, then cross.”'],
 ch:[
 {h:'mage',s:'i',dc:14,ease:['flame',4],t:['เล่าสิ่งที่เห็นในคืนไฟไหม้','Tell him what you saw'],ok:{t:['กรามฟังจนจบแล้วลุกขึ้นช้าๆ “คนตายไม่ตื่นเอง มีคนปลุกมัน ออร์คจะรอฟังความจริงจากพวกเจ้า”','Gram hears it all, then slowly rises. “The dead do not wake alone. My people will wait for your truth.”'],fx:{ally:'orc'}},no:{t:['“เรื่องเล่าเด็ก” กรามถ่มน้ำลาย เขาให้ข้าม แต่ฟาดด้ามขวานใส่คนละที','“A child’s tale.” Gram spits. He lets you cross, with a whack of the axe handle each.'],fx:{dmg:['all',2]}}},
 {h:'orc',s:'p',dc:15,t:['ท้าประลองกำลัง','Test your strength'],ok:{t:['สองออร์คงัดข้อกันจนหินสะพานร้าว กรามหัวเราะก้อง “เลือดแท้! เผ่าข้าอยู่ข้างเจ้า”','Two orcs lock arms until the stones crack. Gram laughs. “True blood! My clan stands with you.”'],fx:{ally:'orc'}},no:{t:['กรามเหวี่ยงครูลลงไปกองกับพื้น “กลับไปกินข้าวเยอะๆ แล้วค่อยมาใหม่” แล้วเขาก็หลีกทางให้','Gram throws Krull flat. “Eat more and try again.” Then he steps aside.'],fx:{dmg:['orc',6]}}},
 {h:'assassin',s:'q',dc:13,t:['แอบปีนข้ามใต้สะพาน','Climb under the bridge'],ok:{t:['ใต้สะพานมีถุงของคนลักลอบขนของซ่อนไว้ ซิลเวนหยิบมา แล้วหย่อนเชือกรับทุกคนข้ามไป','A smuggler’s bag hangs beneath the arch. Sylwen takes it and drops a rope for the others.'],fx:{item:['flask',2]}},no:{t:['หินหลุดมือ ซิลเวนร่วงลงน้ำ กรามก้มมองแล้วส่ายหน้า ก่อนช่วยดึงขึ้นมา','A stone slips and Sylwen falls into the river. Gram shakes his head and hauls the elf out.'],fx:{dmg:['assassin',5]}}},
 {h:'orc',t:['ทักทายด้วยภาษาออร์ค','Greet him in Orcish'],race:'orc',ok:{t:['“กรุ๊ก มา ทาร์” กรามพยักหน้าแล้วขยับให้ เขาไม่ถามต่อ แต่ก็ไม่สัญญาอะไร','“Gruk ma tar.” Gram nods and moves over. He asks nothing more, and promises nothing.']}}],next:'grave'},
grave:{art:'grave',title:['คนเฝ้าสุสาน','The gravekeeper'],text:[
 ['สุสานหลังปราสาทถูกขุดเปิดหลายหลุม วิญญาณคนเฝ้าสุสานถือตะเกียงยืนรอ','Behind the castle, graves lie open. The gravekeeper’s ghost waits with a lantern.'],
 '“มีคนมาปลุกราชาของข้า ข้าห้ามไม่ทัน”|“Someone woke my king. I could not stop them.”'],
 ch:[
 {h:'defender',s:'c',dc:13,t:['ปลอบวิญญาณ แล้วถามว่าใคร','Comfort the ghost'],ok:{t:['“คนเป็น สวมแหวนตรา กลิ่นหมึกติดมือ” วิญญาณยื่นตะเกียงให้ “ข้าจะเป็นพยานให้”','“A living one. A seal ring, and ink on the hands.” The ghost lifts its lantern. “I will bear witness.”'],fx:{clue:'rite',ally:'undead'}},no:{t:['วิญญาณร้องไห้จนลมหนาวพัดกรีด แล้วจางหายไป','The ghost weeps, an icy wind cuts through you, and it fades away.'],fx:{dmg:['all',2]}}},
 {h:'mage',s:'i',dc:12,t:['อ่านวงเวทบนพื้น','Read the magic circle'],ok:{t:['วงเวทต้องใช้เลือดคนเป็นกับแหวนตราราชสำนัก มารินจดไว้ทุกเส้น','The rite needed living blood and a royal seal ring. Marin copies every line.'],fx:{clue:'rite'}},no:{t:['วงเวทยังไม่ดับดี ประกายไฟเขียวดีดใส่มือมาริน','The circle still smoulders. Green sparks bite Marin’s hand.'],fx:{dmg:['mage',4]}}},
 {h:'orc',t:['ช่วยกลบหลุมให้เรียบร้อย','Fill the graves back in'],ok:{t:['ครูลกลบดินจนมือพอง วิญญาณโค้งให้ แล้วบาดแผลของทุกคนก็หายเจ็บ','Krull shovels until both hands blister. The ghost bows, and everyone’s wounds stop aching.'],fx:{heal:12}}}],next:'gate'},
gate:{art:'gate',title:['ประตูปราสาท','The castle gate'],text:[
 ['ทหารกระดูกยืนเฝ้าประตู ข้างหลังคือไฟกับเสียงคนร้อง','Bone soldiers guard the gate. Behind them are fire and screams.'],
 ['พวกมันหันมาพร้อมกันทุกตัว','They all turn at once.']],
 ch:[
 {h:'mage',s:'i',dc:13,t:['ร่ายเวทตัดสายใยคนตาย','Cut the binding thread'],ok:{t:['เส้นแสงเขียวขาดผึง ทหารกระดูกทุกตัวเซไปพร้อมกัน','The green thread snaps and every bone soldier staggers.'],fx:{flag:'weak'}},no:{t:['เวทดีดกลับ หมวกมารินไหม้เป็นรู','The spell snaps back and burns a hole in Marin’s hat.'],fx:{dmg:['mage',3]}}},
 {h:'defender',s:'p',dc:14,t:['พุ่งชนด้วยโล่','Charge with the shield'],ok:{t:['โล่กระแทกทหารกระดูกแตกกระจายไปหนึ่งตัว','The shield smashes one bone soldier to pieces.'],fx:{flag:'smash'}},no:{t:['อัลดริกชนเสาประตูเต็มแรง เสียงดังไปทั้งปราสาท','Aldric hits the gatepost. The whole castle hears it.'],fx:{dmg:['defender',4]}}},
 {h:'assassin',t:['เข้าไปพร้อมกัน','Go in together'],ok:{t:['ทุกคนสบตากัน แล้วก้าวออกไปพร้อมกัน','You trade one look, then step out as one.']}}],battle:'gate',next:'hall'},
hall:{art:'hall',title:['โถงเพลิง','The burning hall'],text:[
 ['คานหักทับทูตเอลฟ์อยู่ใต้กองไฟ อีกฝั่งมีจดหมายปิดผนึกกำลังไหม้','A fallen beam traps the elven envoy in the fire. Across the hall, a sealed letter is burning.'],
 '“ไปทางไหนก็ได้ แค่เลือกเร็วๆ!”|“Either one! Just choose, quickly!”'],
 ch:[
 {h:'orc',s:'p',dc:13,t:['แบกคานช่วยทูตเอลฟ์','Lift the burning beam'],ok:{t:['ครูลแบกคานขึ้นทั้งที่ไฟลาม ทูตไลราคลานออกมาทัน “เอลฟ์จะไม่ลืมคืนนี้”','Krull lifts the burning beam and Envoy Lyra crawls out. “The elves will remember tonight.”'],fx:{ally:'elf'}},no:{t:['คานไถลลงมาทับแขนครูล ทูตเอลฟ์หนีออกทางหน้าต่างไปได้เอง','The beam slides onto Krull’s arm. The envoy escapes through a window alone.'],fx:{dmg:['orc',5]}}},
 {h:'assassin',s:'q',dc:14,t:['คว้าจดหมายจากกองไฟ','Snatch the letter'],ok:{t:['ซิลเวนกลิ้งผ่านเปลวไฟ คว้ามาได้ครึ่งฉบับ “จุดไฟก่อนพิธีลงนาม”','Sylwen rolls through the flames and saves half of it. “Light it before the treaty is signed.”'],fx:{clue:'letter'}},no:{t:['เหลือแค่เถ้าในมือ กับแขนเสื้อที่ไหม้','Nothing but ash in hand, and a burning sleeve.'],fx:{dmg:['assassin',5]}}},
 {h:'mage',s:'i',dc:16,t:['เรียกฝนกลางโถง','Call rain into the hall'],ok:{t:['ฝนเทลงมาจากเพดาน ไฟดับ ทูตเอลฟ์รอด และจดหมายก็ยังอยู่','Rain pours from the ceiling. The envoy lives, and the letter survives.'],fx:{ally:'elf',clue:'letter'}},no:{t:['มีแต่ไอน้ำร้อนลวกทุกคน','Only scalding steam comes, and it burns everyone.'],fx:{dmg:['all',3]}}}],next:'door'},
door:{art:'door',title:['ประตูหกตรา','The door of six seals'],text:[
 ['ประตูห้องบัลลังก์มีวงล้อหกสี สีละเผ่า หลังประตูมีเสียงหัว⁠เราะแห้งๆ','The throne room door bears a wheel of six colours, one for each people. Dry laughter comes from behind it.'],
 ['บนวงล้อสลักว่า “เปิดได้เมื่อครบหก”','The wheel reads: “Six together, or not at all.”']],
 ch:[
 {h:'mage',s:'i',dc:13,t:['หมุนวงล้อตามลำดับสนธิสัญญา','Turn it in treaty order'],ok:{t:['วงล้อดังกริ๊ก แสงหกสีไหลออกมารักษาแผลของทุกคน','The wheel clicks. Six-coloured light flows out and heals everyone.'],fx:{heal:14}},no:{t:['หนามเหล็กดีดใส่มือมาริน แต่ประตูก็แง้มออก','A needle stabs Marin’s hand, but the door creaks open.'],fx:{dmg:['mage',3],heal:4}}},
 {h:'orc',s:'p',dc:14,t:['พังประตู','Break it down'],ok:{t:['ประตูล้มโครม ข้างหลังมีตู้ยาของทหารยาม หยิบได้สองขวด','The door crashes down. Behind it is a guard’s medicine chest with two potions.'],fx:{item:['potion',2]}},no:{t:['ประตูไม่ขยับ แต่ไหล่ครูลขยับ สุดท้ายซิลเวนไขกลอนให้','The door does not move. Krull’s shoulder does. Sylwen picks the lock in the end.'],fx:{dmg:['orc',5],heal:4}}},
 {h:'defender',t:['เรียกพันธมิตรมาช่วยเปิด','Call on your allies'],allies:2,ok:{t:['มือของหลายเผ่าวางบนวงล้อพร้อมกัน ประตูเปิดออกเองอย่างนุ่มนวล','Hands of many peoples rest on the wheel together, and the door swings gently open.'],fx:{heal:14,item:['luck',1]}}},
 {h:'assassin',t:['ไขกลอนเงียบๆ','Quietly pick the lock'],ok:{t:['กลอนเปิดเงียบกริบ ทุกคนมีเวลาหายใจสั้นๆ ก่อนก้าวเข้าไป','The lock opens without a sound. There is a moment to breathe before stepping in.'],fx:{heal:6}}}],next:'throne'},
throne:{art:'throne',title:['ราชาแห่งเถ้า','The king of ash'],text:[
 ['มอร์ทิส ราชาที่ตายไปสามร้อยปี นั่งอยู่บนบัลลังก์กลาง','Mortis, three hundred years dead, sits upon the centre throne.'],
 '“ข้าถูกปลุกมาเผา ไม่ได้ถูกปลุกมาคุย”|“I was woken to burn, not to talk.”'],
 ch:[
 {h:'defender',s:'c',dc:14,ease:['rite',3],t:['ยั่วให้บอกชื่อคนจ้าง','Goad him to name names'],ok:{t:['“แคสเซียน! ไอ้มนุษย์มือเปื้อนหมึกนั่น ไม่ใช่นายข้า!” เขาชะงักเมื่อรู้ตัวว่าหลุดปาก','“Cassian! That ink-stained human is no master of mine!” He stops, knowing he has said too much.'],fx:{clue:'name'}},no:{t:['มอร์ทิสหัวเราะ คลื่นไฟเขียวซัดใส่ทุกคน','Mortis laughs, and a wave of green fire rolls over you.'],fx:{dmg:['all',2]}}},
 {h:'assassin',s:'q',dc:14,t:['อ้อมไปแทงก่อน','Slip behind and strike'],ok:{t:['มีดเสียบช่องเกราะพอดี ไฟเขียวพุ่งออกจากรอยแผล','The blade slides between the plates. Green fire spills from the wound.'],fx:{flag:'stab'}},no:{t:['ดาบใหญ่ฟาดลงมาเฉียดหัว ซิลเวนกระเด็นกลับมา','The great sword whistles past. Sylwen is thrown back.'],fx:{dmg:['assassin',4]}}},
 {h:'orc',t:['พูดพอแล้ว ลุย!','Enough talk. Attack!'],ok:{t:['ครูลกระทืบพื้นจนธงบนเพดานสั่น','Krull stamps until the banners shake.']}}],battle:'boss',next:'dawn'},
endA:{art:'endA',end:1,title:['รุ่งเช้าของหกเผ่า','Dawn of six peoples'],text:[
 ['พันธมิตรยืนยันคำพูดของพวกคุณต่อหน้าทุกเผ่า หลักฐานชี้ไปที่คนคนเดียว คือแคสเซียน ซึ่งหนีไปแล้ว','Your allies vouch for you before every people. The proof points to one man, Cassian, and he has already fled.'],
 ['ดาบทุกเล่มถูกเก็บเข้าฝัก อย่างน้อยก็วันนี้','Every sword is sheathed, for today at least.']]},
endB:{art:'endB',end:1,title:['ความจริงในเงามืด','Truth in the dark'],text:[
 ['พวกคุณรู้ความจริงแล้ว แต่ไม่มีเผ่าไหนมากพอที่จะยืนข้างคุณ ตอนเช้าประกาศจับก็ติดทั่วเมือง','You know the truth, but too few will stand beside you. By morning your faces are on every wanted poster.'],
 ['จดบันทึกหลักฐานถูกซ่อนไว้ใต้เสื้อคลุม การตามล่าแคสเซียนเพิ่งเริ่ม','The proof is hidden under a cloak. The hunt for Cassian has only begun.']]},
endC:{art:'endC',end:1,title:['กลองศึก','War drums'],text:[
 ['มอร์ทิสล้มแล้ว แต่ไม่มีใครรู้ว่าใครอยู่เบื้องหลัง หลักฐานที่มีน้อยเกินไป','Mortis has fallen, but no one can say who stood behind him. The proof is too thin.'],
 ['พอฟ้าสาง กลองศึกก็ดังจากทั้งหกทิศ','At first light, war drums sound from all six horizons.']]}
};
const ORDER=['fire','road','ambush','camp','bridge','grave','gate','hall','door','throne'];
const NEED_CLUE=2,NEED_ALLY=2;
const ending=s=>s.clues.length>=NEED_CLUE?(s.allies.length>=NEED_ALLY?'endA':'endB'):'endC';
const dcOf=(c,s)=>c.dc-(c.ease&&s.clues.includes(c.ease[0])?c.ease[1]:0);
const open=(c,s)=>(!c.need||s.items[c.need]>0)&&(!c.allies||s.allies.length>=c.allies);
const chance=(dc,m)=>Math.max(5,Math.min(95,(21-(dc-m))*5));
const fresh=()=>({v:1,scene:'fire',hp:Object.fromEntries(Object.keys(HEROES).map(k=>[k,HEROES[k].hp])),items:{potion:2,flask:1,luck:1},clues:[],allies:[],flags:[],pend:null,battle:null,pos:{orc:[0,0],defender:[0,1],assassin:[1,2],mage:[2,1]}});
function apply(s,fx){if(!fx)return;const cl=(k,n)=>s.hp[k]=Math.max(1,Math.min(HEROES[k].hp,s.hp[k]+n));
 if(fx.clue&&!s.clues.includes(fx.clue))s.clues.push(fx.clue);if(fx.ally&&!s.allies.includes(fx.ally))s.allies.push(fx.ally);if(fx.flag)s.flags.push(fx.flag);
 if(fx.item)s.items[fx.item[0]]=Math.max(0,s.items[fx.item[0]]+fx.item[1]);if(fx.heal)for(const k in s.hp)cl(k,fx.heal);if(fx.dmg)for(const k in s.hp)if(fx.dmg[0]=='all'||fx.dmg[0]==k)cl(k,-fx.dmg[1])}
g.ST={HEROES,STAT,RACE,CLS,CLUES,ALLIES,S,ORDER,ending,dcOf,open,chance,fresh,apply,NEED_CLUE,NEED_ALLY};
})(typeof window!='undefined'?window:globalThis);
