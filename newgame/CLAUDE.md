# KEALEE — คู่มือสำหรับ Claude Code

RPG ดินปั้น 3D (three.js) มือถือแนวตั้ง · ภาษาไทย · **ไม่เกี่ยวกับสุขภาพ** · ผู้ออกแบบ: Pasakorn
**เริ่มงาน: อ่าน `docs/DEV-NOTES.md` และ `docs/WORKLOG.md` ก่อน** (ระบบอยู่ไหน · งานค้าง · วิธีปล่อย · ประหยัด token) · สเปก: `docs/SPEC.md` (อ่านก่อนเริ่มงานทุกครั้ง) · ภาพตัวอย่าง: `docs/art/`
งานของเกมนี้แก้ได้เฉพาะไฟล์ใน `newgame/` (ข้อยกเว้นเดียว: `sw.js` ที่รากข้าม path `/newgame` แล้ว)

> ⚠️ **เตือนผู้ออกแบบ (2 ธ.ค. 2026):** v5.88–v5.91 (เลเวล · อุปกรณ์ · ต้นไม้สกิล · น้องผจญภัย+ขี่น้อง · กำแพงเมฆ) เสร็จ+ทดสอบผ่านบนกิ่ง `claude/modest-darwin-498ov6` แต่**ยังไม่ขึ้นเว็บ** · ผู้ออกแบบสั่งพักโครงการ (ไปทำเกม idle ใหม่) และขอให้เตือนภายหลัง → เริ่มงานครั้งหน้า ถามผู้ออกแบบก่อนว่าจะปล่อยไหม · ขั้นตอนปล่อย + บันทึกแต่ละเวอร์ชันอยู่ใน `docs/v588-notes.md` … `docs/v591-notes.md` และ `docs/release-check-v588-591.md`

## กฎการทำงาน
1. **ตอบเป็นภาษาไทยเสมอ** (ทุกข้อความถึงผู้ออกแบบ: สรุปงาน รายงานผลทดสอบ คำถาม แจ้งความคืบหน้า) สั้น ตรง อ่านบนมือถือ · ชื่อไฟล์/โค้ด/คำสั่งคงเดิมได้ · งานใหญ่/กำกวม สรุปแผนแล้วรอยืนยัน
   · จบงานแต่ละเวอร์ชัน บันทึกลง `docs/WORKLOG.md` (แบบฟอร์มอยู่ในไฟล์)
2. งานภาพส่งภาพให้ดูก่อน · หน้าตาเป้าหมาย "สวยระดับเป็นสุข" (`docs/art/mock-5-home-polish.png`)
3. ไม่มีปุ่มเงินจริง · ภาพจากที่อื่นใช้เป็นแนวทางเท่านั้น
4. ตัวเลขที่ปรับได้อยู่ใน `src/data.js` ที่เดียว
5. **ทุกเวอร์ชัน**: อัป `APP_VER` ใน `src/data.js` แล้วรัน `python3 newgame/tools/make-version.py "สิ่งใหม่ 1" "สิ่งใหม่ 2"` (เขียน `version.json` → ผู้เล่นเห็นแถบ 🔄 แตะอัปเดต + หน้า 🆕 มีอะไรใหม่) · เพิ่มไฟล์ .js ใหม่ต้องรันสคริปต์นี้ใหม่ด้วย
6. **เอกสาร "ความจริงล่าสุด" ต้องอัปเดตเสมอ** (ผู้ออกแบบขอ 24 พ.ย. 2026): เรื่องที่ตกลง/เปลี่ยนแล้ว เขียนลงไฟล์ทันที · ก่อนแก้ไฟล์เดิม คัดลอกฉบับเก่าไป `docs/backup/ชื่อ-YYYYMMDD.md` (ถ้าวันเดียวกันแก้หลายครั้ง เติม `-2` `-3`) · ไฟล์หลัก: `docs/CONTROLS.md` (ปุ่ม/อุปกรณ์ที่เป็นจริงในเกมตอนนี้ — ตรวจจากโค้ด อย่าตอบจากความจำ) · `docs/plan-*.md` (ข้อตกลงที่ยังไม่ได้ทำ) · ทำแล้ว → ย้ายเข้า CONTROLS.md + บันทึก WORKLOG

## โครงสร้าง (ES modules ไม่ต้อง build — GitHub Pages เสิร์ฟตรง)
```
index.html        HUD + CSS · โหลด src/main.js · icon-*.png + manifest.webmanifest (ไอคอนแอป)
lib/              three.module.min.js (r170) · pp/ = postprocessing ของ three r170 (ใช้เฉพาะฉากเปิด)
src/quests.js     v2.8 คน + เควสของ 7 อาณาจักร (ข้อมูลล้วน)
src/data.js       ตัวเลขทั้งหมด: ของที่เคลียร์ อุปกรณ์ มอนสเตอร์ ดรอป ไอเทม เรือ ร้าน เควส
src/state.js      เซฟ (localStorage `ng_save_v3` · `S.story` ธงเนื้อเรื่อง · `S.area` farm/town · `S.shops`) · ค่าพลัง · Exp · เรือคลังเงิน
src/world.js      **โลกเปิด v0.9**: `walkWorld`/`groundH`/`waterAt`/`zoneOf`/`GATE`/`CAMPS`/`buildWild` (ทุ่งริมธาร 9–35 · เนินผาสูง 57–79) · เกาะ (x≈0) · เมือง `buildTown` (x≈46) · ป่าตะวันออก `buildForest` (x≈92 แคมป์ก็อบลิน กรง) · เกาะเขตกลาง: พื้น ทะเล ของประดับ (รวม mesh) · ของที่เคลียร์ได้ · จุดแตะ (pick)
src/clay.js       ชุดปั้นดิน: น้อง มอนสเตอร์ ของในฉาก อุปกรณ์ · Q.seg = ความละเอียดก้อนดิน
src/life.js       ลม (WMAT: ใบไม้สีเขียวไหว) · คลื่น (addWaves) · นกนางนวล · TIME = เวลาของ shader
src/audio.js      เสียงสังเคราะห์ Web Audio: mood('day'|'night'|'town'|…) · sfx('chop'|'coin'|…) · เริ่มหลังแตะครั้งแรก
src/ui.js         ป๊อปอัป (ปุ่มกลับมาก่อน) · toast · ตัวเลขลอย
src/cutscene.js   `film()` เล่นหนังสั้น: playIntro · playPetRescue (เลือกหมา/แมว) · playFlashback (ซีเปีย) (เล่นเองตามเวลา · bloom/เงา/เกรนเฉพาะช่วงนี้ แล้วคืนค่าเดิมให้ renderer · ฉากของตัวเอง · `playIntro(R)` → ชื่อผู้เล่น · hook `window.__cut`)
src/main.js       ลูปเกม: เนื้อเรื่อง (QUESTS ใน data.js: flag/stat/check) เมือง (world.js `buildTown`, x≈46) เดิน เคลียร์ มอนสเตอร์ ต่อสู้ ดรอป กระเป๋า เรือ บ้าน ร้าน อุปกรณ์ เควส
tools/art/        ห้องทดลองภาพ: mock.html · storyboard.html · cast.html (ตัวละคร) · icon.html (ไอคอนเกม) + shoot-*.js
tools/test/play.js  เล่นเนื้อเรื่องอัตโนมัติตั้งแต่ฉากเปิดจนจบบทที่ 2 (~10 นาที) + ภาพหน้าจอ · ล้มถ้ามี error
```
- **ผู้เล่น (v0.7)**: มีตัวละคร `PL` (`playerLook(S.avatar)` · `me()` = ตำแหน่ง · `walkTo`/`placeMe` · แตะพื้น = เดิน · แตะของ = เดินไปแล้ว `useThing`) · HP + ⚡ พลังงาน (`pEn`, `spendEn` · อุปกรณ์ใช้พลังงาน ดาบไม่ใช้) · อุปกรณ์อยู่ในปุ่ม 🧰 เดียว (`#tBox` / `#tTray`) · ลากบนที่ว่าง = เลื่อนกล้องเสมอ (แม้ถืออุปกรณ์ · `stroke.lock` / `fits` · ไหลต่อ `camV`) · สองนิ้ว = เลื่อน+ซูม · แตะ = น้อง/เรือ/บ้าน/ประตู · ถืออุปกรณ์ = ลากผ่านของ (`strokeTo` → `pickForTool` เลือกของที่ตรงอุปกรณ์ก่อน) · ⚔️ ลากผ่านมอนสเตอร์ = ฟัน · 🎣 แตะน้ำ = ตกปลา (`castAt` / `fishTick`) · สองนิ้ว = ซูม
- **การควบคุม (v0.8)**: `OPT` (localStorage `ng_ctrl` pad|touch · `ng_hud` z|f) · pad: `#stick` · A = `actA` (แตะ) / วงล้อ `openWheel` (ค้าง) · B = กลับ/`guard` · `#bAuto` → `autoTick` · ⚡ แบบ Zelda: `spendEn` · `spendRun` · `S.tired` · `S.enB` · มอนสเตอร์ `M.alert` 0/1/2/3
- **โลกเปิด (v0.9)**: `S.area` = โซนจากตำแหน่ง (`enterZone`) · `travel(area, after, at)` = วาร์ปแบบจาง · `goPath` เดินตามถนน · ผู้เล่นว่ายน้ำ/ปีน (`okMe` · `envTick`) · มอนสเตอร์/น้องเดินเฉพาะบก (`walkLand`) · แผนที่ `mapTick`/`openMap` (`S.fog`)
- **กล้อง (v0.9.5)**: `camTP()` (localStorage `ng_cam`, ค่าเริ่มต้น tp) · `CAM.yaw` = ทิศที่กล้องมอง · จอย map ตามกล้องใน `walkTick` · ลากจอ = หมุนกล้อง · `SKY` โดมท้องฟ้า · play.js ตั้ง `ng_cam=top` เพื่อให้ swipe เดิมใช้ได้ แล้วทดสอบ tp แยกตอนท้าย
- **ปลูกผัก (v1.0)**: `S.plots` ('x,z' → {c, t}) · `S.seeds` · `tillable`/`till`/`plant`/`harvest`/`plotAction` · `plotView` สร้างดิน+ต้นตามระยะ (`cropStage`) · ลากจอบ/เคียว = `strokeFarm` · ข้อมูล `CROPS` ใน data.js
- **โลกใหญ่ (v1.1)**: `world.js` `WORLD` · `coreDist` (0 = แกนกลางที่ทำมือ) · `wildH`/`coastX`/`fbm` · `buildChunk`/`dropChunk` (main: `chunkTick`/`setNear` · `CHUNKS`) · `buildFarLand` · zone นอกแกนกลาง = `wild` · แผนที่ `worldMap` (4 ม./px) + `fogCv` (1 px = 8 ม.)
- **โลกเปิด (v1.2)**: ไม่มีล็อกเนื้อเรื่อง · สัตว์ป่า = มอนสเตอร์ `T.animal` (ลูปมอนสเตอร์ สาขา `AN`: หนี `T.flee`/`T.run` · `T.charge` = หมูป่าสู้กลับ) เกิดต่อ chunk ใน `spawnAnimals` · แคมป์มอนสเตอร์ `WC` (`campProps`/`campSpawn`/`campKill`/`wcampTick`/`openChest` · `S.wcamps` {seen,c,o}) · แบบแปลน `S.bp` + `D.BLUEPRINTS` (`bpCard`) · เนื้อเรื่องนับ kill ด้วย `sk(kind)` (`S.stat.story_*`) · ทดสอบ `tools/test/world.js` (~3 นาที)
- **ก่อสร้าง (v1.3)**: `S.builds` · `enterBuild`/`canBuild`/`placeBuild`/`bView`/`buildDone`/`openBuilt`/`demolish` · โมเดล `BUILDS` ใน clay.js (ดูภาพ `tools/art/builds.html`) · ข้อมูล `D.BLUEPRINTS` (t, w, d, solid, water) · เรือแพ `RIDE` + `sailable`/`wetAt` · ม้วน `SCR`/`pickScroll` (`S.scrolls`) · ทดสอบ `tools/test/build.js`
- **หัวใจ + ✨ (v1.4)**: ไม่มีเลเวลผู้เล่น · `pStats` = ฐาน + `S.spirit` + อุปกรณ์ (`S.eq.sword/shield`) · `SPIRIT_QUESTS` ใน data.js · น้องไม่มี HP/MP (สกิลคูลดาวน์ `e.skT`/`e.spT` · `petSpecial`) · กระเป๋าแท็บ `openBag(tab)` · ทดสอบ `tools/test/spirit.js`
- **v1.4.x–1.5**: `src/vfx.js` (VF.slash/burst/ring/beam/orb/rise) · ล็อกเป้า `LOCK`/`lockTick` · debuff `S.deb` + `D.DEBUFF`/`addDeb`/`debTick` · จับน้อง `CATCHING`/`startCatch` · ขี่วาฬ `RIDE.whale` · ร่อน `GLIDE` · ทดสอบ `tools/test/pets.js`
- **ฟื้นเมือง (v1.6)**: `RV` (ซากเมือง 5 แห่ง) · `S.ruins` {seen, met, done[3], fin} · `openRuin`/`ruinDone`/`ruinView`/`ruinTick` · `lifePct()` · ทดสอบ `tools/test/towns.js`
- **เมฆปริศนา (v1.7)**: `CLOUD` (world.js) · `SKYCLOUD` · `goStorm`/`backFromStorm`/`loading` · บอส `bossTick` (`M.T.boss` ข้ามลูปมอนสเตอร์ปกติ) · `stormHit`/`stormLose`/`stormWin` · ทดสอบ `tools/test/storm.js`
- **ภาพ (v1.8)**: ฉากรก `src/lush.js` (`lushPlace`/`lushKind`) · คนมีข้อต่อ `humanAnim` (ใช้เมื่อ rig มี hipL) · ของในมือ `gearView` · ภาพฉากเทียบ `tools/test/shots.js` · ท่าทาง `tools/test/anim.js`
- **อาวุธ (v2.0)**: `D.ITEMS` (slot sword/shield · kind one/two/spear · atk/def · dur · tier) · `D.KIND` · ของในกระเป๋า `{id,t,r,ba,bd,d}` สร้างด้วย `newItem` (state.js) · `weaponOf`/`kindOf`/`shieldOn` · สึก/แตก `wearItem` · โมเดล `src/weapons.js` + `itemMesh` · ดูโมเดล `tools/art/weapons.html` · ทดสอบ `tools/test/weapons.js` · ท่าพร้อมสู้ `P.ready` · มือซ้ายจับด้ามอาวุธสองมือ/หอก `gripTick` (IK) · คมดาบหันไปข้างหน้า (gearView rotation.y) · ปุ่ม (v2.1): A โจมตี (ค้าง 3 วิ ออโต้) · B ป้องกัน · X กระโดด (ค้าง 3 วิ ย่อตัว `CROUCH` · ลอบโจมตี ×2 `D.SNEAK`) · Y ธนู (`AIM` · `aimStart`/`aimEnd`/`shoot`/`arrowsTick` · ไจโร `gyroAsk`) · 🏠 `#bHome` = กระเป๋า · 🧰 `#bTools` = วงล้อ · โหมดปุ่ม (v2.1.3) `S.mode` fight/farm `setMode` · ฟาร์ม: `farmA` พลั่ว `farmB` เบ็ด `farmX` อีเต้อ `crayonDraw` วาดภาพสีไม้ (Y) · ตกปลา FPS `aimStart('rod')`/`castPoint` · ไม่มีปุ่ม 🧰 แล้ว (🔨 อยู่ใน 🏠) · v2.2 ⛩️ ศาล `SH`/`openShrine`/`fixShrine` · จุดวาป `WARPS()`/`warpTo`/`warpCard` · คราฟ `D.CRAFT`/`openCraft` · ทดสอบ `tools/test/warp.js` · v2.3 ผู้เล่นเป็นจิบิไวนิล `src/vinyl.js` (`vinyl`/`vinylFrom`/`VLOOK`/`VBACK` · ต้นแบบ Blender `tools/art/blender/hero.py`+`creator.py`) · ทดสอบ `tools/test/modes.js` · ทดสอบ `tools/test/bow.js` · อุปกรณ์อยู่บนหลัง หยิบเมื่อใช้ `inHand()` / `drawT` / `D.SHEATHE` · v2.4 ไอคอนบอกให้กด A `CTX`/`ctxTick` (🪓⛏️✋🫳🏃🏊) · ผลไม้ `fruitOn`/`pickFruit` · วิ่ง `RUNON` · กรอบขุด `TILLM`/`tillTick` · v2.4.1 ของแข็ง `addSol`/`delSol`/`solHit` (world.js) · เขตปลอดภัย `safeAt`/`safeHere` · `coreEdge` · ⚠️ คลาส `.fl` = ป้ายลอย ห้ามใช้ชื่อซ้ำ · v2.4.2 วงพลังงาน `stamTick` · v2.5 🪂 `startPara`/`GLIDE.para`/`liftAt` · แผนที่ `mapZ` · วาด `openFrame`/`finishDrawing` · อัลบั้ม `ALB`/`openAlbum` · `S.playS` · v2.5.1 ฝึกซ้อม `TUT`/`tutEv` · ขอบโลก rim+`FALLS` · v2.6 ชุด `D.WEAR`/`openWear`/`wornLook` · อากาศ `climate`/`climateTick`/`faint` · บัพ `buffOn` · ดรอปบนพื้น `dropPut`/`dropIngr` · ล่า `huntTick` · หม้อ `S.potReady` · v2.7 อาณาจักร `KINGDOMS`/`kingdomAt` · `D.K_MONS` · มินิบอส `D.MINIB` · หีบ `CHESTS` · โน้ต `NOTES` · วงจร `cycleTick`/`darkCloud` · v2.8 เควส `src/quests.js` (`KQ`/`KQUEST`/`MAIN_Q`) · `talkNpc`/`qAccept`/`qTurnIn`/`restoreKingdom`/`memoryFx` · `capCloud`/`towerDoor` · v2.9 ไวนิลทั้งเกม: `hairPiece`/`beardPiece`/`glasses`/`faceAt` (vinyl.js) · `rbox` (clay.js) · `npcHat`/`npcLook` · `remnant`/`regrowD`/`o.inst` (ต้นไม้ instanced ตัดได้) · `twinkle` · `idleReg` · `critterTick` · ดูภาพ `tools/art/npc-cast.html` `vinyl.html#1z` · สีพื้น `grassCol` (ทุก mesh พื้นต้องใช้ ไม่งั้นเห็นรอยต่อ) · v3.0 โกเลม: `D.GOLEMS`/`D.GOLEM` · `golemNear`→`golemWake` (กองหิน = ร่างเดียวกัน `pileLay`)→`golemTick` (สนามวงหิน · ทุบพื้นแล้วมึน `stunG` · `golemDmg` เกราะ/แกน) · `MONS.golemGiant` (clay.js) · แร่ `veinOf`/`ORE_BY` (world.js) · 🍖💤 `needsTick`/`D.NEEDS` · ทดสอบ `tools/test/golem.js` · v3.1: `paintMap` (generator · `mapHi` ×2.4) · ตกปลา `fishCam`/`FROD`/`D.REEL2` · อากาศ `wxAt`/`WXS`/`wxTick`/`D.WX` · `timeIcon`/`dayBar` · `D.ARROWX` (`arrowFx`/`arwT`/`#bArw`) · `FARC` (ซ่อนแผ่นดินไกลใต้ chunk) · `D.UPHILL` · ทดสอบ `tools/test/weather.js` · v3.2: ลานฝึก `TRAIN`/`trainH` (world.js) · `goTrain`/`backTrain`/`trainTick`/`TRP` · ม้า `HORSE`/`mountHorse`/`dismount`/`horseTick`/`ANIMALS.horse` · ยืนบนหิน `solTop` (sol มี `top`) · ทดสอบ `tools/test/train.js`
- น้อง: `PA` (id → actor) โหมด wander / fight / down · ท่าเดิน `rigOf` + `animate` อ่าน `userData.role` (armL/armR/footL/footR) · ร่าง = `formOf` + `ACC.collar/crown`
- ล็อกอิน: Google Identity Services ใช้ Client ID เดียวกับ Luthonia (`data.js`) · ปุ่มขึ้นเฉพาะบน github.io · เก็บแค่ชื่อ รูป sub · เซฟ `ng_save_v3` ในเครื่อง
- โหมดกราฟิก: `localStorage.ng_gfx = 'eco'` (ไม่มีเงา · ความละเอียดต่ำ) · ตอนนี้ ~210 draw call · ~0.4–0.5 ล้านสามเหลี่ยม
- hook ทดสอบ: `window.__ng` (S, W, M, startClear, target, useSkill, openBag … info())

## สกิล (`.claude/skills/` ใช้เฉพาะงาน newgame)
game-feel · audio-design · camera-systems · performance-optimization · game-ui-ux · save-systems · dialogue-systems · rpg · threejs-scene-setup · threejs-materials-lighting (จาก awesome-gamedev-agent-skills, Apache-2.0 · สกิล three.js เขียนสำหรับ r187 เกมใช้ r170)

## ทดสอบ
```bash
NODE_PATH=$(npm root -g) node newgame/tools/test/play.js /tmp/ng   # ~5 นาที (Chromium จำลอง GPU ช้า: ~4 fps ปกติ)
for f in newgame/src/*.js; do cp $f /tmp/x.mjs; node --check /tmp/x.mjs; done
```
เล่นบนเครื่อง: `python3 -m http.server 8765` ที่ราก repo → http://localhost:8765/newgame/
