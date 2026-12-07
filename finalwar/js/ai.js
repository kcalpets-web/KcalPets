// Final War — AI: buys, levels, rerolls and places units (7 rivals + the player's auto mode)
(function () {
  'use strict';
  const FW = window.FW;
  const COLS = [3, 4, 2, 5, 1, 6, 0, 7];
  const FRONT = { knight: 1, defender: 1, berserker: 1 };

  function favourite(P) {
    const n = {};
    FW.allUnits(P).forEach(un => { const r = FW.race(un.u); n[r] = (n[r] || 0) + FW.copies(un.st); });
    let best = P.plan, bv = best ? (n[best] || 0) + 1 : -1;
    Object.keys(n).forEach(r => { if (n[r] > bv) { bv = n[r]; best = r; } });
    return best;
  }

  function score(P, u) {
    let s = FW.cost(u) * 2;
    const same = FW.allUnits(P).filter(x => x.u === u);
    s += same.filter(x => x.st === 1).length * 8 + same.filter(x => x.st === 2).length * 3;
    if (FW.race(u) === P.plan) s += 5;
    const cls = FW.cls(u);
    if (FW.boardUnits(P).some(x => FW.cls(x.u) === cls)) s += 2;
    return s;
  }

  function reserve(G, P) {
    if (P.hp <= 35 || G.round < 4) return 0;
    return Math.min(30, (G.round - 2) * 5);
  }

  function makeRoom(G, P) {
    if (FW.benchFree(P) >= 0) return true;
    // sell the weakest bench unit that has no pair
    const cand = P.bench.map((un, i) => ({ un: un, i: i })).filter(e => e.un)
      .filter(e => FW.allUnits(P).filter(x => x.u === e.un.u && x.st === e.un.st).length < 2)
      .sort((a, b) => FW.sellValue(a.un) - FW.sellValue(b.un));
    if (!cand.length) return false;
    FW.sell(G, P, { b: cand[0].i });
    return true;
  }

  function buyPass(G, P, keep) {
    let bought = 0;
    for (let guard = 0; guard < 10; guard++) {
      let best = -1, bs = -1;
      P.shop.forEach((u, i) => {
        if (!u) return;
        const sc = score(P, u);
        const need = FW.allUnits(P).length < P.lv + 1;
        const ok = P.gold - FW.cost(u) >= keep || sc >= 14 || need;
        if (ok && P.gold >= FW.cost(u) && sc > bs && (sc >= 6 || need)) { bs = sc; best = i; }
      });
      if (best < 0) break;
      if (!FW.canBuy(P, best) && !makeRoom(G, P)) break;
      if (!FW.buy(G, P, best)) break;
      bought++;
    }
    return bought;
  }

  FW.aiTurn = function (G, P) {
    P.plan = favourite(P) || FW.pick(G, FW.RACE_IDS);
    const keep = reserve(G, P);
    buyPass(G, P, keep);
    // level up when there is spare gold
    for (let g = 0; g < 4 && P.lv < FW.MAX_LV && G.round >= 2; g++) {
      const need = FW.expToNext(P);
      const spare = P.gold - keep;
      const want = need <= spare && (need <= 16 || P.gold >= 50 || P.hp < 40);
      if (!want) break;
      FW.buyExp(P, need);
    }
    // roll for upgrades once the economy is set
    for (let g = 0; g < 4; g++) {
      if (G.round < 5 || P.gold - keep < FW.rerollCost(P) + 3) break;
      FW.reroll(G, P);
      buyPass(G, P, keep);
    }
    buyPass(G, P, keep);
    FW.aiPlace(P);
  };

  // best `lv` units on the board: tanks front, assassins middle, ranged back
  FW.aiPlace = function (P) {
    const all = FW.allUnits(P);
    const plan = P.plan;
    const power = un => FW.cost(un.u) * Math.pow(2.6, un.st - 1) + (FW.race(un.u) === plan ? 0.8 : 0);
    all.sort((a, b) => power(b) - power(a));
    const on = all.slice(0, P.lv), off = all.slice(P.lv);
    P.board = {}; P.bench.fill(null);
    const rowOf = un => { const c = FW.cls(un.u); return FRONT[c] ? 5 : c === 'assassin' ? 6 : 7; };
    const used = {};
    on.forEach(un => {
      let row = rowOf(un), placed = false;
      for (const rr of [row, row === 5 ? 6 : row === 7 ? 6 : 5, row === 7 ? 5 : 7]) {
        const col = COLS.find(c => !used[FW.key(rr, c)]);
        if (col !== undefined) { used[FW.key(rr, col)] = 1; P.board[FW.key(rr, col)] = un; placed = true; break; }
      }
      if (!placed) off.push(un);
    });
    off.forEach((un, i) => { if (i < FW.BENCH) P.bench[i] = un; });
  };
})();
