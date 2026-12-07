// Final War — auto battle on the 8×8 board (no DOM) · same code runs headless and on screen
(function () {
  'use strict';
  const FW = window.FW;
  const N = 8, DT = 0.1;
  const cheb = (a, b) => Math.max(Math.abs(a.r - b.r), Math.abs(a.c - b.c));
  const eucl = (r1, c1, r2, c2) => (r1 - r2) * (r1 - r2) + (c1 - c2) * (c1 - c2);

  function Battle(snapA, snapB, seed) {
    this.rs = seed | 0 || 7;
    this.t = 0; this.done = false; this.winner = -1; this.stars = 0;
    this.units = []; this.events = []; this.pending = []; this.started = false;
    this.snaps = [snapA, snapB];
    this.shred = [FW.traitVal(snapB.tiers, 'undead'), FW.traitVal(snapA.tiers, 'undead')];
    [snapA, snapB].forEach((s, side) => {
      Object.keys(s.board).forEach(k => {
        let [r, c] = k.split(',').map(Number);
        if (side === 1) { r = N - 1 - r; c = N - 1 - c; }
        this.units.push(this.mk(s.board[k], side, r, c, s.tiers));
      });
    });
    this.units.forEach(u => { u.cd = 0.25 + this.rand() * 0.3; });
  }
  FW.Battle = Battle;

  Battle.prototype.rand = function () {
    let t = (this.rs = (this.rs + 0x6D2B79F5) | 0);
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };

  Battle.prototype.mk = function (un, side, r, c, tiers) {
    const cls = FW.cls(un.u), race = FW.race(un.u), B = FW.CLASSES[cls], m = FW.STAR_MULT[un.st];
    const tv = k => FW.traitVal(tiers, k);
    const hp = Math.round(B.hp * m * (1 + (race === 'orc' ? tv('orc') : 0)));
    return {
      id: un.id, u: un.u, cls: cls, race: race, st: un.st, side: side,
      r: r, c: c, fr: r, fc: c, mvT: 0, moving: false,
      hp: hp, max: hp,
      atk: B.atk * m * (1 + (race === 'human' ? tv('human') : 0)),
      aspd: B.aspd * (1 + (cls === 'archer' ? tv('archer') : 0)),
      rng: B.rng, mv: B.mv,
      arm: B.arm + (cls === 'knight' ? tv('knight') : 0) + tv('defender'),
      ls: cls === 'berserker' ? tv('berserker') : 0,
      mag: cls === 'mage' ? 1 + tv('mage') : 1,
      crit: cls === 'assassin' ? tv('assassin') : 0,
      dodge: race === 'elf' ? tv('elf') : 0,
      regen: race === 'beast' ? tv('beast') : 0,
      cd: 0, kite: 0, first: cls === 'assassin', alive: true, tgt: null, face: side === 0 ? 1 : -1,
      atkT: -9, hitT: -9,
    };
  };

  Battle.prototype.at = function (r, c) { return this.units.find(u => u.alive && u.r === r && u.c === c); };
  Battle.prototype.free = function (r, c) { return r >= 0 && r < N && c >= 0 && c < N && !this.at(r, c); };
  Battle.prototype.foes = function (u) { return this.units.filter(x => x.alive && x.side !== u.side); };
  Battle.prototype.ev = function (e) { e.t = this.t; this.events.push(e); };

  Battle.prototype.pickTarget = function (u) {
    const foes = this.foes(u);
    if (!foes.length) return null;
    const taunt = foes.filter(f => f.cls === 'defender' && cheb(u, f) <= 2);
    const list = taunt.length ? taunt : foes;
    if (!taunt.length && u.tgt) {
      const cur = foes.find(f => f.id === u.tgt);
      if (cur && cheb(u, cur) <= u.rng) return cur;
    }
    let best = null, bd = 1e9;
    list.forEach(f => {
      const d = cheb(u, f) * 100 + eucl(u.r, u.c, f.r, f.c) + f.hp / f.max * 0.5;
      if (d < bd) { bd = d; best = f; }
    });
    return best;
  };

  Battle.prototype.stepTo = function (u, r, c) {
    u.fr = u.r; u.fc = u.c; u.r = r; u.c = c; u.moving = true; u.mvT = 0;
    if (c !== u.fc) u.face = c > u.fc ? 1 : -1;
  };

  Battle.prototype.moveToward = function (u, t) {
    let best = null, bd = cheb(u, t) * 100 + eucl(u.r, u.c, t.r, t.c);
    for (let dr = -1; dr <= 1; dr++) for (let dc = -1; dc <= 1; dc++) {
      if (!dr && !dc) continue;
      const r = u.r + dr, c = u.c + dc;
      if (!this.free(r, c)) continue;
      const d = Math.max(Math.abs(r - t.r), Math.abs(c - t.c)) * 100 + eucl(r, c, t.r, t.c) + (dr && dc ? 0.3 : 0);
      if (d < bd) { bd = d; best = [r, c]; }
    }
    if (best) this.stepTo(u, best[0], best[1]);
  };

  // archer: step away when an enemy is adjacent
  Battle.prototype.kite = function (u) {
    const foes = this.foes(u);
    const near = d => Math.min.apply(null, foes.map(f => Math.max(Math.abs(f.r - d[0]), Math.abs(f.c - d[1]))));
    const now = near([u.r, u.c]);
    let best = null, bd = now;
    for (let dr = -1; dr <= 1; dr++) for (let dc = -1; dc <= 1; dc++) {
      const r = u.r + dr, c = u.c + dc;
      if ((!dr && !dc) || !this.free(r, c)) continue;
      const d = near([r, c]);
      if (d > bd) { bd = d; best = [r, c]; }
    }
    if (best) { this.stepTo(u, best[0], best[1]); u.kite = 4; return true; }
    return false;
  };

  // assassin: leap behind the enemy back line at the start
  Battle.prototype.leap = function (u) {
    const foes = this.foes(u);
    if (!foes.length) return;
    const back = foes.slice().sort((a, b) => (u.side === 0 ? a.r - b.r : b.r - a.r) || Math.abs(a.c - u.c) - Math.abs(b.c - u.c));
    for (const f of back) {
      const behind = u.side === 0 ? -1 : 1;
      const opts = [[f.r + behind, f.c], [f.r + behind, f.c - 1], [f.r + behind, f.c + 1], [f.r, f.c - 1], [f.r, f.c + 1], [f.r - behind, f.c]];
      const o = opts.find(p => this.free(p[0], p[1]));
      if (o) {
        this.ev({ k: 'leap', id: u.id, fr: u.r, fc: u.c, r: o[0], c: o[1] });
        u.r = u.fr = o[0]; u.c = u.fc = o[1]; u.tgt = f.id; u.face = f.c >= u.c ? 1 : -1;
        return;
      }
    }
  };

  Battle.prototype.damage = function (a, d, raw, magic, crit) {
    if (!d.alive) return 0;
    if (d.dodge && this.rand() < d.dodge) { this.ev({ k: 'miss', id: d.id }); return 0; }
    let amt = raw;
    if (!magic) amt *= 1 - Math.max(0, Math.min(0.8, d.arm - this.shred[d.side]));
    amt = Math.max(1, Math.round(amt));
    d.hp -= amt; d.hitT = this.t;
    this.ev({ k: 'hit', id: d.id, amt: amt, crit: crit, mag: magic });
    if (a.ls && a.alive) { a.hp = Math.min(a.max, a.hp + amt * a.ls); }
    if (d.hp <= 0) { d.hp = 0; d.alive = false; this.ev({ k: 'die', id: d.id }); }
    return amt;
  };

  Battle.prototype.attack = function (u, t) {
    let raw = u.atk;
    if (u.cls === 'berserker') raw *= 1 + Math.min(1, 1 - u.hp / u.max);
    if ((FW.BEATS[u.cls] || []).indexOf(t.cls) >= 0) raw *= FW.COUNTER_MULT;
    let crit = false;
    if (u.first) { raw *= 2; crit = true; u.first = false; }
    else if (u.crit && this.rand() < u.crit) { raw *= 2; crit = true; }
    u.atkT = this.t; u.face = t.c > u.c ? 1 : t.c < u.c ? -1 : u.face;
    const ranged = u.rng > 1;
    this.ev({ k: 'atk', id: u.id, tid: t.id, ranged: ranged, cls: u.cls });
    if (u.cls === 'mage') {
      const fly = 0.15 + cheb(u, t) * 0.07;
      this.pending.push({ t: this.t + fly, fn: () => {
        const tr = t.r, tc = t.c;
        this.ev({ k: 'blast', r: tr, c: tc, side: u.side });
        this.foes(u).filter(f => Math.abs(f.r - tr) <= 1 && Math.abs(f.c - tc) <= 1).forEach(f => this.damage(u, f, raw * u.mag, true, crit));
      } });
      this.ev({ k: 'proj', id: u.id, tid: t.id, kind: 'orb', dur: fly });
    } else if (ranged) {
      const fly = 0.1 + cheb(u, t) * 0.06;
      this.pending.push({ t: this.t + fly, fn: () => this.damage(u, t, raw, false, crit) });
      this.ev({ k: 'proj', id: u.id, tid: t.id, kind: 'arrow', dur: fly });
    } else this.damage(u, t, raw, false, crit);
  };

  Battle.prototype.step = function () {
    if (this.done) return;
    if (!this.started) {
      this.started = true;
      this.units.filter(u => u.cls === 'assassin').forEach(u => this.leap(u));
    }
    this.t += DT;
    // projectiles land
    this.pending = this.pending.filter(p => { if (p.t <= this.t) { p.fn(); return false; } return true; });
    const order = this.units.filter(u => u.alive);
    for (let i = order.length - 1; i > 0; i--) { const j = Math.floor(this.rand() * (i + 1)); const x = order[i]; order[i] = order[j]; order[j] = x; }
    for (const u of order) {
      if (!u.alive) continue;
      if (u.regen) u.hp = Math.min(u.max, u.hp + u.max * u.regen * DT);
      u.cd -= DT; u.kite -= DT;
      if (u.moving) { u.mvT += DT; if (u.mvT >= u.mv) { u.moving = false; u.fr = u.r; u.fc = u.c; } else continue; }
      const t = this.pickTarget(u);
      if (!t) continue;
      u.tgt = t.id;
      const d = cheb(u, t);
      if (u.cls === 'archer' && d <= 1 && u.kite <= 0 && this.kite(u)) continue;
      if (d <= u.rng) { if (u.cd <= 0) { this.attack(u, t); u.cd = 1 / u.aspd; } }
      else this.moveToward(u, t);
    }
    this.check();
  };

  Battle.prototype.check = function () {
    const a = this.units.some(u => u.alive && u.side === 0), b = this.units.some(u => u.alive && u.side === 1);
    if (a && b && this.t < FW.FIGHT_TIME) return;
    this.done = true;
    if (a && !b) this.winner = 0;
    else if (b && !a) this.winner = 1;
    else if (!a && !b) this.winner = -1;
    else {   // time up → higher remaining HP %
      const pct = s => { const us = this.units.filter(u => u.side === s); return us.reduce((x, u) => x + Math.max(0, u.hp), 0) / us.reduce((x, u) => x + u.max, 0); };
      const pa = pct(0), pb = pct(1);
      this.winner = Math.abs(pa - pb) < 1e-6 ? -1 : pa > pb ? 0 : 1;
      this.timeout = true;
    }
    this.stars = this.winner < 0 ? 0 : this.units.filter(u => u.alive && u.side === this.winner).reduce((s, u) => s + u.st, 0);
    this.ev({ k: 'end', winner: this.winner });
  };

  // empty board vs board etc. handled by check() on the first step
  FW.runBattle = function (snapA, snapB, seed) {
    const b = new Battle(snapA, snapB, seed);
    let guard = 0;
    while (!b.done && guard++ < 1000) b.step();
    return { winner: b.winner, stars: b.stars, t: b.t, timeout: !!b.timeout };
  };
  FW.BATTLE_DT = DT;
})();
