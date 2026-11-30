# 🐺 หมาป่า — ข้อเสนอข้อมูลเกม (ยังไม่ได้ใส่ใน src/)

ภาพหน้าจอ: `ui.png` (สร้างจาก `ui.html` ด้วย `shoot-ui.js`) · ไอคอน `icon-grey|snow|shadow|desert|ember.png` (256×256 พื้นหลังใส)
โมเดล: `wolf.js` `buildWolf(g,{cols,scale})` + `wolf-skins.js` `skinWolf(g,key)` + `wolf-motion.js` (`wolfMotion` ต่อจาก `poseQ`)

## 1. เทียบตัวเลข (1 ❤️ = 100 HP · โดนมอนสเตอร์กัด = (ATK ±10% − DEF×0.6) × 5)

| ตัว | Lv | HP | ATK | DEF | กัดผู้เล่น (DEF 0) | ที่มา |
|---|---|---|---|---|---|---|
| 🐗 หมูป่า | 3 | 44 | 7 | 2 | 35 HP | สัตว์ |
| 🐻 หมีป่า | 8 | 160 | 18 | 5 | 90 HP | สัตว์ดุ (เดี่ยว) |
| 🌋 ภูตลาวา | 7 | 95 | 13 | 5 | 65 HP | มอนสเตอร์วัลคาร่า |
| 🟡 สไลม์ทราย | 8 | 100 | 14 | 5 | 70 HP | มอนสเตอร์อัสราห์ |
| 🧊 อสูรน้ำแข็ง | 10 | 165 | 18 | 10 | 90 HP | มอนสเตอร์ฟรอสต์เฮล์ม |
| 🧟 ผีดิบ | 11 | 145 | 18 | 7 | 90 HP | เดดการ์ |
| **🐺 หมาป่า (เทา)** | **7** | **110** | **14** | **4** | **≈70 HP (0.7 ❤️)** | |
| **🐺 หมาป่าทราย** | **8** | **120** | **15** | **4** | **≈75 HP** | |
| **🐺 หมาป่าเถ้าถ่าน** | **8** | **125** | **15** | **5** | **≈75 HP + 🔥 ไหม้** | |
| **🐺 หมาป่าหิมะ** | **10** | **150** | **18** | **6** | **≈90 HP** | |
| **🐺 หมาป่าเงา** | **12** | **170** | **21** | **7** | **≈105 HP (กลางคืน ×1.2 ≈ 126)** | |

หมาป่ามาเป็นฝูง 2–3 ตัว → ตัวเดียวอ่อนกว่าหมี (HP/ATK ต่ำกว่า) แต่รวมทั้งฝูงอันตรายกว่า

## 2. `D.MON` (data.js · วางต่อจาก `bear`)

```js
  wolf:       { animal: 1, charge: 1, angry: 1, pack: [2, 3], legs: 1, flee: 0, run: 5.2, name: '🐺 หมาป่า', lv: 7, hp: 110, atk: 14, def: 4, exp: 45, coin: [0, 0], mat: { hide: 1, wolfFur: 1 }, ingr: ['meat', 1, 2], loot: [], tier: 'animal' },   // 🐺 ทุ่ง/ป่าทั่วไป · เข้าใกล้แล้วกัด (แบบหมี) · จับด้วย 🕸️ ได้
  wolfDesert: { base: 'wolf', skin: 'desert', animal: 1, charge: 1, angry: 1, pack: [2, 3], legs: 1, flee: 0, run: 5.8, name: '🐺 หมาป่าทราย', lv: 8, hp: 120, atk: 15, def: 4, exp: 50, coin: [0, 0], mat: { hide: 1, wolfFur: 1 }, ingr: ['meat', 1, 2], loot: [], tier: 'animal' },   // 🏜️ อัสราห์ · วิ่งเร็วสุด
  wolfEmber:  { base: 'wolf', skin: 'ember', animal: 1, charge: 1, angry: 1, pack: [2, 2], legs: 1, flee: 0, run: 5.2, name: '🐺 หมาป่าเถ้าถ่าน', lv: 8, hp: 125, atk: 15, def: 5, exp: 52, coin: [0, 0], mat: { hide: 1, coal: 1 }, ingr: ['meat', 1, 2], loot: [], tier: 'animal' },   // 🌋 วัลคาร่า · กัดติดไฟ (MON_DEBUFF)
  wolfSnow:   { base: 'wolf', skin: 'snow', animal: 1, charge: 1, angry: 1, pack: [2, 3], legs: 1, flee: 0, run: 5.4, name: '🐺 หมาป่าหิมะ', lv: 10, hp: 150, atk: 18, def: 6, exp: 66, coin: [0, 0], mat: { hide: 1, wolfFur: 2 }, ingr: ['meat', 1, 2], loot: [], tier: 'animal' },   // ❄️ ฟรอสต์เฮล์ม · ลูกฝูงของฮาวล์
  wolfShadow: { base: 'wolf', skin: 'shadow', animal: 1, charge: 1, angry: 1, pack: [3, 3], night: 1, legs: 1, flee: 0, run: 5.6, name: '🐺 หมาป่าเงา', lv: 12, hp: 170, atk: 21, def: 7, exp: 90, coin: [0, 0], mat: { hide: 1, wolfFur: 1 }, ingr: ['meat', 1], loot: [], tier: 'animal' },   // 🌙 กลางคืน · ใต้เมฆทมิฬ (ลูมิเนีย/เดดการ์) · หายตอนเช้า
```
- ต้องเพิ่มในโค้ด: `ANIMALS.wolf` (main.js แบบ `WILDQ`: `buildWolf(g,{cols:WOLF_SKINS[T.skin||'grey']}); skinWolf(g,skin)`) · ใน `monQuad` ใช้ `poseQ(R, wolfBase(clip), t); wolfMotion(R, st, t, dt)` · `T.skin` เลือกสีขน · `T.pack` = เกิดเป็นกลุ่ม (ยังไม่มีในเกม — `spawnAnimals` วางเพิ่ม n−1 ตัวรอบตัวแรก ~2 ม.)
- `D.MATS.wolfFur = ['🐺', 'ขนหมาป่า', 40]` (ราคาเท่าหนังสัตว์ · ใช้ทำชุดหมาป่าหิมะ/เควสอินกา)
- `D.MON_DEBUFF.wolfEmber = ['burn', .2]` · `D.MEAT_HEART` ใช้ `meat` เดิม (ไม่ต้องเพิ่มเนื้อใหม่)
- `PET_ICO.wolf = '🐺'` (และ wolfSnow/… ถ้าจับได้ทุกสี)

## 3. ที่เกิด (`ANIMALS` spawn · `K_ANIMALS`)

```js
export const ANIMAL_SPAWN = { night: ['deer', 'boar', 'boar', 'bear', 'wolfShadow'], low: [...เดิม], woods: ['deer', 'boar', 'rabbit', 'boar', 'bear', 'wolf'], water: [...เดิม] };
export const K_ANIMALS = { p: .55, ..., frosthelm: ['penguin', 'reindeer', 'penguin', 'wolfSnow'], asrah: ['camel', 'fox', 'fox', 'wolfDesert'], valkara: ['goat', 'fireLizard', 'wolfEmber'], ... };
```
- หมาป่าเงา: เฉพาะกลางคืน (`T.night`) และใต้เมฆทมิฬ (`darkCloud`) ทุกที่ · เช้าแล้วถอยหายไปในหมอก
- ทุกตัวเป็น `tier: 'animal'` → ไม่มีธาตุ ไม่เข้าแคมป์มอนสเตอร์ · ขึ้นในแท็บ 🐾 สัตว์ ของสมุดบันทึก

## 4. จับเป็นน้อง (`CATCH`)

```js
  wolf: { el: '⚡', diff: 1.45, ability: 'howl' },   // 🐺 ยากกว่าเหยี่ยว (1.3) ง่ายกว่าหมี (1.55)
```
- สกิล `SKILLS.wolf = { icon: '🐺', name: 'หอนข่มขวัญ (มอนสเตอร์รอบตัว 10 ม. ⚔️ −30% · 20 วิ)', cd: () => D.WOLF.cd }` · `D.WOLF = { r: 10, atkMul: .7, ms: 20000, cd: 180000 }` · ใส่ใน `SK_WHEEL` แบบหมี
- ข้อเสนอ: จับได้ทุกสี → น้องเก็บสีขนไว้ (`p.coat = 'snow'`) · kind เดียว `wolf` (CATCH แค่ตัวเดียว) · ฮาวล์จับไม่ได้
- ทางเลือกง่ายกว่า: จับได้เฉพาะหมาป่าเทา

## 5. ฮาวล์ (`mbWolf`) — เปลี่ยนร่างจากอสูรหินเป็นหมาป่าหิมะ

```js
  mbWolf: { base: 'wolf', skin: 'snow', legs: 1, mini: 1, scale: 2, howl: 1, tagH: 3.4, name: '🐺 ฮาวล์ จ่าฝูงน้ำแข็ง', lv: 18, hp: 1300, atk: 32, def: 16, exp: 560, coin: [2200, 3200], mat: { ore: 5, wolfFur: 6 }, loot: ['crystalBlade', 'knightBow'], tier: 'boss' },
```
- ลบ `tint: '#e8f4ff'` (tint ผสมสี 60% จะทำให้ขนหิมะซีด) · ใช้ `skin: 'snow'` + ตาเรืองของ `skinWolf`
- ตัวเลขเดิมคงไว้: กัด (32 − DEF×0.6)×5 ≈ 160 HP = 1.6 ❤️ · ทนพอๆ กับมินิบอส Lv18 ตัวอื่น
- **ฉากเปิดตัว**: ครั้งแรกที่ `M.alert` ขึ้น → `M.clip = 'howl'`, `M.clipT0 = now` (ท่าหอน `WOLF_PER.howl` 2.5 วิ · ระหว่างนั้นไม่โจมตี) · หลอด `#boss` ขึ้น · toast `🐺 อาอู้ววว…!` · `sfx('howl')` (ต้องเพิ่มใน audio.js) → เรียก `wolfSnow` 2 ตัว
- หอนครั้งที่ 2 ตอน HP ≤ 50% → เรียกอีก 2 ตัว (ลูกฝูงไม่ให้ exp เต็ม: exp ×0.5 กันฟาร์ม)
- ตอนนี้ `mbWolf` ยังไม่ถูกใช้ที่ไหน (`D.MINIB.frosthelm` = `iceGiant`) → เสนอให้วางเป็น "มินิบอสเสริม" ในป่าสนฟรอสต์เฮล์ม หรือผูกกับเควสบียอร์น

## 6. สมุดบันทึก + ภารกิจวาดภาพ

- `jList('animal')` จะได้ 5 ช่องใหม่อัตโนมัติ (wolf, wolfDesert, wolfEmber, wolfSnow, wolfShadow) → รางวัลภารกิจวาด `JREW` ขยับตามจำนวน
- ข้อเสนอการแสดง: หน้ารายละเอียด (แตะช่อง) แสดง 5 สีพร้อมที่อยู่ (ภาพ `ui.png` ข้อ 3) · คำใบ้ `jHint` ของแต่ละสี:
  - wolf: 'ล่าเป็นฝูงในทุ่ง/ป่าทั่วไป' · wolfSnow: 'ป่าสนหิมะ ❄️ ฟรอสต์เฮล์ม' · wolfShadow: 'ออกมาตอนกลางคืน · ใต้เมฆทมิฬ' · wolfDesert: 'เนินทราย 🏜️ อัสราห์' · wolfEmber: 'ลาวาเย็น 🌋 วัลคาร่า'
- `ANIMAL_HINT.wolf = { npc: 'bjorn', k: 'frosthelm', when: 'หมาป่ามาเป็นฝูง · ล่อตัวเดียวออกมาก่อน แล้วโยน 🕸️ ตาข่าย', say: 'ฝูงหมาป่าอยู่ทาง{dir}ของเมือง ราว {m} เมตร · ได้ยินเสียงหอนทุกคืน' }`
- เควสวาด (quests.js · ต้องเพิ่มฟิลด์ `key` ให้ `t:'draw'` ตรวจว่าวาดตัวนั้นจริง — ตอนนี้ `kqDrew` นับภาพอะไรก็ได้ในอาณาจักร):
  - `fhW7: { t: 'draw', key: 'wolfSnow', text: 'วาดภาพหมาป่าหิมะให้อินกา', done: 'ขนสวยแบบนี้แหละที่ข้าอยากได้! รับหมวกไปเถอะ', reward: { coin: 900, wear: 'h_wolfhood' } }`
  - รางวัลพิเศษ "วาดหมาป่าครบ 5 สี" → 🪙 1500 + 💎 10 + ปลอกคอหมาป่าให้น้อง (ACC)

## คำถามสำหรับผู้ออกแบบ
1. จับหมาป่าได้ทุกสี หรือเฉพาะสีเทา?
2. สกิลน้องหมาป่า: "หอนข่มขวัญ" (ลด ⚔️ ศัตรู) หรืออยากเป็นขี่ได้แบบหมา/แมว?
3. ฮาวล์: วางเป็นมินิบอสเสริมในฟรอสต์เฮล์ม หรือแทนที่ยักษ์น้ำแข็งใน MINIB?
4. หมาป่าเงา: ใช้เป็นสัตว์ (ไม่มีธาตุ) หรือย้ายไปเป็นมอนสเตอร์เมฆทมิฬ?
