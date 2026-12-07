// node finalwar/tools/test/sim.js [games] — headless full games: rules, pool integrity, balance
const fs = require('fs'), path = require('path'), vm = require('vm');
const dir = path.join(__dirname, '../../js');
const ctx = { window: {}, console, Math, JSON };
vm.createContext(ctx);
['data.js', 'engine.js', 'battle.js', 'ai.js'].forEach(f => vm.runInContext(fs.readFileSync(path.join(dir, f), 'utf8'), ctx, { filename: f }));
const FW = ctx.window.FW;
const games = +process.argv[2] || 40;
let fail = 0;
const ok = (c, m) => { if (!c) { fail++; console.log('FAIL', m); } };
const rounds = [], lvAt = {}, winsByRace = {}, winCls = {}, durations = [];
function checkPool(G, tag) {
  const n = FW.poolTotal(G);
  for (const u of FW.UNITS) if (n[u] !== FW.POOL_N[FW.cost(u)]) { ok(false, tag + ' pool ' + u + ' ' + n[u]); return; }
  G.players.forEach(P => { ok(FW.boardCount(P) <= P.lv, tag + ' board>lv ' + P.name); ok(P.gold >= 0, tag + ' gold<0'); });
}
for (let g = 0; g < games; g++) {
  const G = FW.newGame(1000 + g * 7919, 'You');
  G.players[0].auto = true; FW.aiTurn(G, G.players[0]);
  checkPool(G, 'g' + g + 'r1');
  let over = false;
  while (!over && G.round < 80) {
    over = FW.playRound(G, G.pairs);
    checkPool(G, 'g' + g + 'r' + G.round + 'post');
    if (G.round === 15 || G.round === 25) G.players.filter(P => P.alive).forEach(P => { (lvAt[G.round] = lvAt[G.round] || []).push(P.lv); });
    if (!over) { FW.startPrep(G); checkPool(G, 'g' + g + 'r' + G.round); }
  }
  // keep simulating AIs after the human is out
  while (G.players.filter(P => P.alive).length > 1 && G.round < 80) {
    G.phase = 'prep'; FW.startPrep(G);
    FW.playRound(G, G.pairs);
  }
  rounds.push(G.round);
  const w = G.players.find(P => P.place === 1);
  if (w) { const top = FW.traitTiers(w); Object.keys(top.n).forEach(k => { if (FW.RACES[k]) winsByRace[k] = (winsByRace[k] || 0) + top.n[k]; else winCls[k] = (winCls[k] || 0) + top.n[k]; }); }
}
// battle checks
const P1 = { board: { '5,3': { id: 'a', u: 'human:knight', st: 1 } } };
const snap = (board) => ({ board, tiers: { t: {}, n: {} } });
let r = FW.runBattle(snap({ '5,3': { id: 'a', u: 'human:knight', st: 2 } }), snap({ '5,3': { id: 'b', u: 'human:knight', st: 1 } }), 3);
ok(r.winner === 0, '★2 knight beats ★1 knight');
r = FW.runBattle(snap({}), snap({ '5,3': { id: 'b', u: 'human:knight', st: 1 } }), 3);
ok(r.winner === 1 && r.stars === 1, 'empty board loses');
// 1v1 matrix (★1, same cost-tier comparison)
const cls = FW.CLASS_IDS, mat = {};
cls.forEach(a => { mat[a] = {}; cls.forEach(b => { let w = 0; for (let s = 0; s < 20; s++) { const x = FW.runBattle(snap({ '6,3': { id: 'a', u: 'human:' + a, st: 1 } }), snap({ '6,3': { id: 'b', u: 'human:' + b, st: 1 } }), s + 1); if (x.winner === 0) w++; } mat[a][b] = w * 5; }); });
const avg = a => a.reduce((s, x) => s + x, 0) / a.length;
console.log('games', games, '· rounds avg', avg(rounds).toFixed(1), 'min', Math.min(...rounds), 'max', Math.max(...rounds));
Object.keys(lvAt).forEach(k => console.log('avg level at round', k, avg(lvAt[k]).toFixed(2)));
console.log('winner board races', JSON.stringify(winsByRace));
console.log('winner board classes', JSON.stringify(winCls));
console.log('1v1 win% (row beats col, ★1, ignores race traits):');
console.log('          ' + cls.map(c => c.slice(0, 6).padStart(7)).join(''));
cls.forEach(a => console.log(a.padEnd(10) + cls.map(b => String(mat[a][b]).padStart(7)).join('')));
console.log(fail ? fail + ' FAILED' : 'ALL OK');
process.exit(fail ? 1 : 0);
