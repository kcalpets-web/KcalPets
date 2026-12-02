/* 💰 economy probe, one stage: ปลายเกม · เดดการ์ (v5.91 QA: econ split per stage · runner = econ-run.cjs · same checks: no page errors · loot + fight times → outDir/econ.json)
   NODE_PATH=$(npm root -g) node newgame/tools/test/econ-dg.js outDir   (~5–13 min) */
const PORT = 8953; process.env.PORT = String(PORT); process.env.STAGE = 'dgR1';
require('./econ-run.cjs');
