// Final War — game rules: pool, shop, economy, levels, merges, rounds (no DOM)
(function () {
  'use strict';
  const FW = window.FW;

  // ---------- RNG (mulberry32, state kept in the save)
  FW.rand = function (G) {
    let t = (G.rs = (G.rs + 0x6D2B79F5) | 0);
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  FW.pick = (G, arr) => arr[Math.floor(FW.rand(G) * arr.length)];
  FW.shuffle = function (G, arr) {
    for (let i = arr.length - 1; i > 0; i--) { const j = Math.floor(FW.rand(G) * (i + 1)); [arr[i], arr[j]] = [arr[j], arr[i]]; }
    return arr;
  };

  FW.cls = u => u.split(':')[1];
  FW.race = u => u.split(':')[0];
  FW.cost = u => FW.CLASSES[FW.cls(u)].cost;
  FW.copies = st => Math.pow(3, st - 1);          // ★1 units inside a unit
  FW.sellValue = unit => FW.cost(unit.u) * FW.copies(unit.st);

  let uidN = 0;
  function mkUnit(G, u) { G.uid = (G.uid || 0) + 1; return { id: 'u' + G.uid + '_' + (uidN++), u: u, st: 1 }; }

  // ---------- new game
  FW.newGame = function (seed, humanName) {
    const G = { v: FW.VER, rs: seed | 0 || 1, seed: seed | 0, round: 0, phase: 'prep', pool: {}, players: [], uid: 0, ranks: [], log: [] };
    FW.UNITS.forEach(u => { G.pool[u] = FW.POOL_N[FW.cost(u)]; });
    const names = FW.shuffle(G, FW.AI_NAMES.slice());
    for (let i = 0; i < FW.PLAYERS; i++) {
      G.players.push({
        id: i, human: i === 0, name: i === 0 ? (humanName || 'You') : names[i - 1],
        hp: FW.START_HP, gold: 0, lv: 1, exp: 0, streak: 0, lastWin: null,
        shop: new Array(FW.SHOP_SLOTS).fill(null), rerolls: 0,
        bench: new Array(FW.BENCH).fill(null), board: {}, alive: true, place: 0,
        lastOpp: -1, income: null, auto: false,
        plan: null,
      });
    }
    FW.startPrep(G);
    return G;
  };

  // ---------- board helpers
  FW.key = (r, c) => r + ',' + c;
  FW.boardUnits = P => Object.keys(P.board).map(k => P.board[k]);
  FW.boardCount = P => Object.keys(P.board).length;
  FW.allUnits = P => FW.boardUnits(P).concat(P.bench.filter(Boolean));
  FW.benchFree = P => P.bench.indexOf(null);
  FW.canPlaceRow = r => FW.PLACE_ROWS.indexOf(r) >= 0;

  // ---------- traits on board
  FW.traitCounts = function (P) {
    const n = {};
    FW.boardUnits(P).forEach(un => { const c = FW.cls(un.u), r = FW.race(un.u); n[c] = (n[c] || 0) + 1; n[r] = (n[r] || 0) + 1; });
    return n;
  };
  // tier 0 = off · 1 = (2) · 2 = (4)
  FW.traitTiers = function (P) {
    const n = FW.traitCounts(P), t = {};
    Object.keys(FW.TRAITS).forEach(k => { const v = n[k] || 0; t[k] = v >= FW.TRAIT_T[1] ? 2 : v >= FW.TRAIT_T[0] ? 1 : 0; });
    return { n: n, t: t };
  };
  FW.traitVal = (tiers, k) => tiers.t[k] ? FW.TRAITS[k].v[tiers.t[k] - 1] : 0;

  // ---------- shop
  function returnShop(G, P) {
    P.shop.forEach(u => { if (u) G.pool[u]++; });
    P.shop.fill(null);
  }
  function rollOne(G, P) {
    const odds = FW.ODDS[P.lv];
    let x = FW.rand(G) * 100, tier = 1;
    if (x >= odds[0]) tier = x < odds[0] + odds[1] ? 2 : 3;
    for (let tryTier = tier; tryTier >= 1; tryTier--) {
      const cand = FW.UNITS.filter(u => FW.cost(u) === tryTier && G.pool[u] > 0);
      const tot = cand.reduce((s, u) => s + G.pool[u], 0);
      if (!tot) continue;
      let y = FW.rand(G) * tot;
      for (const u of cand) { y -= G.pool[u]; if (y < 0) { G.pool[u]--; return u; } }
    }
    return null;
  }
  FW.rollShop = function (G, P) {
    returnShop(G, P);
    for (let i = 0; i < FW.SHOP_SLOTS; i++) P.shop[i] = rollOne(G, P);
  };
  FW.rerollCost = function (P) {
    const tiers = FW.traitTiers(P);
    if (tiers.t.goblin === 2) return FW.REROLL[0];
    return P.rerolls === 0 ? FW.REROLL[0] : FW.REROLL[1];
  };
  FW.reroll = function (G, P) {
    const c = FW.rerollCost(P);
    if (P.gold < c) return false;
    P.gold -= c; P.rerolls++;
    FW.rollShop(G, P);
    return true;
  };

  // would buying this unit complete a merge (so it fits with a full bench)?
  function mergesOnBuy(P, u) {
    return FW.allUnits(P).filter(x => x.u === u && x.st === 1).length >= 2;
  }
  FW.canBuy = function (P, i) {
    const u = P.shop[i];
    if (!u || P.gold < FW.cost(u)) return false;
    return FW.benchFree(P) >= 0 || mergesOnBuy(P, u);
  };
  FW.buy = function (G, P, i) {
    if (!FW.canBuy(P, i)) return null;
    const u = P.shop[i];
    P.gold -= FW.cost(u); P.shop[i] = null;
    const un = mkUnit(G, u);
    const f = FW.benchFree(P);
    if (f >= 0) P.bench[f] = un;
    else P._limbo = un;            // merge will absorb it
    const merged = FW.merge(P);
    return { unit: un, merged: merged };
  };

  // 3 × same unit (race+class) & same ★ → ★+1 · repeats (★1×3 → ★2, then ★2×3 → ★3)
  FW.merge = function (P) {
    const made = [];
    for (let loop = 0; loop < 6; loop++) {
      const all = [];
      Object.keys(P.board).forEach(k => all.push({ un: P.board[k], at: { k: k } }));
      P.bench.forEach((un, i) => { if (un) all.push({ un: un, at: { b: i } }); });
      if (P._limbo) all.push({ un: P._limbo, at: { limbo: 1 } });
      const groups = {};
      all.forEach(e => { if (e.un.st < 3) { const g = e.un.u + '#' + e.un.st; (groups[g] = groups[g] || []).push(e); } });
      const g = Object.keys(groups).find(k => groups[k].length >= 3);
      if (!g) break;
      const list = groups[g];
      list.sort((a, b) => (a.at.k ? 0 : a.at.b !== undefined ? 1 : 2) - (b.at.k ? 0 : b.at.b !== undefined ? 1 : 2));
      const keep = list[0];
      list.slice(1, 3).forEach(e => remove(P, e.at));
      if (keep.at.limbo) { const f = FW.benchFree(P); P._limbo = null; P.bench[f] = keep.un; }
      keep.un.st++;
      made.push(keep.un);
    }
    delete P._limbo;
    return made;
  };
  function remove(P, at) {
    if (at.k) delete P.board[at.k];
    else if (at.b !== undefined) P.bench[at.b] = null;
    else if (at.limbo) P._limbo = null;
  }

  FW.sell = function (G, P, at) {
    const un = at.k ? P.board[at.k] : P.bench[at.b];
    if (!un) return 0;
    remove(P, at);
    G.pool[un.u] += FW.copies(un.st);
    const v = FW.sellValue(un);
    P.gold += v;
    return v;
  };

  // move between bench (b:i) and board (k:'r,c') · swaps when occupied
  FW.move = function (P, from, to) {
    const get = at => at.k ? P.board[at.k] : P.bench[at.b];
    const set = (at, un) => { if (at.k) { if (un) P.board[at.k] = un; else delete P.board[at.k]; } else P.bench[at.b] = un || null; };
    if (to.k) { const r = +to.k.split(',')[0]; if (!FW.canPlaceRow(r)) return false; }
    const a = get(from), b = get(to);
    if (!a) return false;
    if (from.k === to.k && from.b === to.b) return false;
    // bench → empty board cell needs a free slot
    if (!from.k && to.k && !b && FW.boardCount(P) >= P.lv) return 'full';
    set(from, b); set(to, a);
    return true;
  };

  // ---------- levels
  FW.expNeed = P => P.lv >= FW.MAX_LV ? 0 : FW.EXP_NEXT[P.lv];
  FW.addExp = function (P, n) {
    if (P.lv >= FW.MAX_LV) return;
    P.exp += n;
    while (P.lv < FW.MAX_LV && P.exp >= FW.EXP_NEXT[P.lv]) { P.exp -= FW.EXP_NEXT[P.lv]; P.lv++; }
    if (P.lv >= FW.MAX_LV) P.exp = 0;
  };
  FW.buyExp = function (P, n) {
    n = Math.max(FW.EXP_MIN_BUY, n | 0);
    if (P.lv >= FW.MAX_LV || P.gold < n) return false;
    P.gold -= n; FW.addExp(P, n);
    return true;
  };
  // coins to reach next level (≥ minimum purchase)
  FW.expToNext = P => P.lv >= FW.MAX_LV ? 0 : Math.max(FW.EXP_MIN_BUY, FW.EXP_NEXT[P.lv] - P.exp);

  // ---------- round flow
  FW.income = function (P) {
    const interest = Math.min(FW.INTEREST_MAX, Math.floor(P.gold / FW.INTEREST_STEP));
    const win = P.lastWin === true ? FW.WIN_BONUS : 0;
    const streak = Math.abs(P.streak) >= 2 ? FW.STREAK_BONUS : 0;
    const gob = P.lastWin === true && P.lastGoblin ? 1 : 0;
    return { base: FW.BASE_INCOME, interest: interest, win: win, streak: streak, goblin: gob, total: FW.BASE_INCOME + interest + win + streak + gob };
  };

  FW.startPrep = function (G) {
    G.round++;
    G.phase = 'prep';
    G.players.forEach(P => {
      if (!P.alive) return;
      if (G.round === 1) { P.gold = FW.START_GOLD; P.income = null; }
      else {
        P.income = FW.income(P);
        P.gold += P.income.total;
        FW.addExp(P, FW.EXP_PER_ROUND);
      }
      P.rerolls = 0;
      FW.rollShop(G, P);
    });
    G.players.forEach(P => { if (P.alive && (!P.human || P.auto)) FW.aiTurn(G, P); });
    G.pairs = FW.pairings(G);
  };

  // pairings for this round · odd count → last one meets a ghost copy (ghost takes no damage)
  FW.pairings = function (G) {
    const alive = G.players.filter(P => P.alive).map(P => P.id);
    let best = null;
    for (let t = 0; t < 12; t++) {
      const s = FW.shuffle(G, alive.slice());
      let bad = 0;
      for (let i = 0; i + 1 < s.length; i += 2) if (G.players[s[i]].lastOpp === s[i + 1]) bad++;
      if (!best || bad < best.bad) best = { s: s, bad: bad };
      if (!bad) break;
    }
    const s = best.s, pairs = [];
    for (let i = 0; i + 1 < s.length; i += 2) pairs.push(s[i + 1] === 0 ? [0, s[i]] : [s[i], s[i + 1]]);   // the human is always side a
    if (s.length % 2) {
      const lone = s[s.length - 1];
      const others = alive.filter(id => id !== lone);
      pairs.push([lone, others.length ? 'ghost:' + FW.pick(G, others) : null]);
    }
    return pairs;
  };

  // clone the parts of a player a battle needs
  FW.snapshot = function (P) {
    const board = {};
    Object.keys(P.board).forEach(k => { board[k] = { id: P.board[k].id, u: P.board[k].u, st: P.board[k].st }; });
    return { id: P.id, name: P.name, board: board, tiers: FW.traitTiers(P) };
  };

  // apply one finished match · res.winner: 0 = a, 1 = b, -1 = draw · res.survivors: stars left for winner
  FW.applyResult = function (G, aId, bId, res) {
    const ghost = typeof bId === 'string';
    const A = G.players[aId], B = ghost ? null : G.players[bId];
    const dmg = 2 + res.stars;
    const set = (P, won, opp) => {
      if (!P) return;
      P.lastOpp = opp;
      if (won === null) { P.lastWin = null; P.streak = 0; return; }
      P.lastWin = won;
      P.streak = won ? (P.streak > 0 ? P.streak + 1 : 1) : (P.streak < 0 ? P.streak - 1 : -1);
      P.lastGoblin = won && FW.traitTiers(P).t.goblin >= 1;
      if (!won) { P.hp -= dmg; P.lastDmg = dmg; } else P.lastDmg = 0;
    };
    if (res.winner === -1) { set(A, null, bId); set(B, null, aId); }
    else { set(A, res.winner === 0, bId); set(B, res.winner === 1, aId); }
  };

  // after all matches: eliminate, rank, game over?
  FW.endRound = function (G) {
    const out = G.players.filter(P => P.alive && P.hp <= 0);
    // lower HP is eliminated first (worse place)
    out.sort((a, b) => a.hp - b.hp);
    out.forEach(P => {
      const left = G.players.filter(x => x.alive).length;
      P.alive = false; P.place = left; P.hp = 0;
      FW.allUnits(P).forEach(un => { G.pool[un.u] += FW.copies(un.st); });
      P.board = {}; P.bench.fill(null);
      returnShop(G, P);
    });
    const alive = G.players.filter(P => P.alive);
    if (alive.length <= 1) {
      if (alive[0]) alive[0].place = 1;
      G.phase = 'over';
      return true;
    }
    if (!G.players[0].alive) { G.phase = 'over'; return true; }
    return false;
  };

  // pool sanity: every unit is somewhere exactly once (tests)
  FW.poolTotal = function (G) {
    const n = {};
    FW.UNITS.forEach(u => { n[u] = G.pool[u]; });
    G.players.forEach(P => {
      P.shop.forEach(u => { if (u) n[u]++; });
      FW.allUnits(P).forEach(un => { n[un.u] += FW.copies(un.st); });
    });
    return n;
  };
})();

// ---------- one whole round headless (pairs → battles → results) · `given` = results already played on screen
(function () {
  'use strict';
  const FW = window.FW;
  FW.matchSnaps = function (G, a, b) {
    const sa = FW.snapshot(G.players[a]);
    const sb = typeof b === 'string' ? FW.snapshot(G.players[+b.split(':')[1]]) : FW.snapshot(G.players[b]);
    if (typeof b === 'string') sb.ghost = true;
    return [sa, sb];
  };
  FW.playRound = function (G, pairs, given) {
    given = given || {};
    const out = [];
    pairs.forEach((p, i) => {
      const [a, b] = p;
      let res;
      if (b === null) res = { winner: 0, stars: 0 };
      else if (given[i]) res = given[i];
      else { const s = FW.matchSnaps(G, a, b); res = FW.runBattle(s[0], s[1], (G.round * 977 + i * 131 + G.seed) | 0); }
      FW.applyResult(G, a, b, res);
      out.push({ a: a, b: b, res: res });
    });
    G.lastRound = out;
    const over = FW.endRound(G);
    return over;
  };
})();
