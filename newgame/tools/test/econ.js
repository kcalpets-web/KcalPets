/* 💰 economy probe, one stage: ต้นเกม · นาวาลี (v5.91 QA: econ split per stage · runner = econ-run.cjs · same checks: no page errors · loot + fight times → outDir/econ.json)
   NODE_PATH=$(npm root -g) node newgame/tools/test/econ.js outDir   (~5–13 min) */
const PORT = 8871; process.env.PORT = String(PORT); process.env.STAGE = 'nv4';
require('./econ-run.cjs');
