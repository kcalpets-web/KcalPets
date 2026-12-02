/* 💰 economy probe, one stage: กลางเกม · ฟรอสต์เฮล์ม (v5.91 QA: econ split per stage · runner = econ-run.cjs · same checks: no page errors · loot + fight times → outDir/econ.json)
   NODE_PATH=$(npm root -g) node newgame/tools/test/econ-fh.js outDir   (~5–13 min) */
const PORT = 8952; process.env.PORT = String(PORT); process.env.STAGE = 'fhR1';
require('./econ-run.cjs');
