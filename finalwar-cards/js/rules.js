// กติกาเกม ไม่ยุ่งกับหน้าจอ · สถานะ G เป็น JSON ล้วน · tools/sim.js ใช้ไฟล์เดียวกันนี้
const RULES = (() => {
  const D = typeof module !== 'undefined' ? require('./data.js') : { CHAR, MONSTER, BOSS, EVENT };
  const HP0 = 3, HPMAX = 5, rnd = n => Math.floor(Math.random() * n);
  const shuffle = a => { for (let i = a.length - 1; i > 0; i--) { const j = rnd(i + 1); [a[i], a[j]] = [a[j], a[i]] } return a };
  const range = n => Array.from({ length: n }, (_, i) => i);
  const evDeck = () => shuffle(D.EVENT.flatMap((e, i) => Array(e.c).fill(i)));
  const ch = id => D.CHAR[id - 1];
  // โอกาสที่เต๋า n ลูกรวมกันได้ตั้งแต่ k ขึ้นไป
  const odds = (n, k) => { let w = [1]; for (let d = 0; d < n; d++) { const v = Array(w.length + 6).fill(0); w.forEach((p, s) => { for (let f = 1; f <= 6; f++) v[s + f] += p / 6 }); w = v } return Math.min(1, w.reduce((a, p, s) => s >= k ? a + p : a, 0)) };

  function create({ goal, players }) {
    return { v: 1, goal, cur: 0, round: 1, phase: 'start', card: null, foe: null, boss: false, res: null, win: -1,
      ev: evDeck(), mo: shuffle(range(D.MONSTER.length)), bo: shuffle(range(D.BOSS.length)),
      pl: players.map(p => ({ name: p.name, bot: p.bot, hp: HP0, coins: 0, team: p.team.map(id => ({ id, st: 'ready' })) })) };
  }
  const me = G => G.pl[G.cur];
  const ready = G => me(G).team.map((c, i) => c.st === 'ready' ? i : -1).filter(i => i >= 0);
  // สิ่งที่ต้องทอยให้ผ่านตอนนี้ {n,i,t}
  const target = G => G.boss ? D.BOSS[G.foe] : G.foe !== null ? D.MONSTER[G.foe] : G.card !== null ? D.EVENT[G.card] : null;
  const base = (G, sel) => sel.reduce((a, i) => a + ch(me(G).team[i].id).s[target(G).i], 0);
  const chance = (G, sel) => sel.length ? odds(sel.length, target(G).t - base(G, sel)) : 0;

  function apply(G, fx) {
    const p = me(G), out = {};
    if (fx.coin) { const b = p.coins; p.coins = Math.max(0, b + fx.coin); out.coin = p.coins - b }
    if (fx.ready) { p.team.forEach(c => c.st = 'ready'); out.ready = 1 }
    if (fx.hp) {
      const b = p.hp; p.hp = Math.min(HPMAX, b + fx.hp); out.hp = p.hp - b;
      if (p.hp <= 0) { p.hp = HP0; out.down = 1; if (p.coins) { p.coins--; out.coin = (out.coin || 0) - 1 } }
    }
    return out;
  }
  const A = {
    draw(G) {
      if (G.phase !== 'start' || !ready(G).length) return;
      if (!G.ev.length) G.ev = evDeck();
      G.card = G.ev.pop(); const e = D.EVENT[G.card];
      if (e.k === 'now') { G.res = { now: 1, ok: (e.ok.hp || 0) >= 0, fx: apply(G, e.ok) }; G.phase = 'result' }
      else G.phase = e.k === 'fight' ? 'fight' : 'send';
    },
    monster(G) {
      if (G.phase !== 'fight') return;
      if (!G.mo.length) G.mo = shuffle(range(D.MONSTER.length));
      G.foe = G.mo.pop(); G.phase = 'send';
    },
    boss(G) {
      if (G.phase !== 'start' || me(G).coins < G.goal || !ready(G).length) return;
      G.boss = true; G.foe = G.bo.pop(); G.phase = 'send';
    },
    send(G, sel) {
      if (G.phase !== 'send') return;
      sel = [...new Set(sel)].filter(i => me(G).team[i].st === 'ready'); if (!sel.length) return;
      const T = target(G), b = base(G, sel), dice = sel.map(() => 1 + rnd(6)), total = b + dice.reduce((x, y) => x + y, 0), ok = total >= T.t;
      sel.forEach(i => me(G).team[i].st = 'used');
      let fx = {};
      if (G.boss) {
        if (ok) G.win = G.cur; else { fx = { coin: -me(G).coins }; me(G).coins = 0; G.bo.push(G.foe); shuffle(G.bo) }
      } else if (G.foe !== null) fx = apply(G, ok ? { coin: T.coin } : { hp: -1 });
      else fx = apply(G, ok ? T.ok : T.no);
      G.res = { ok, sel, base: b, dice, total, t: T.t, fx }; G.phase = 'result';
    },
    next(G) {
      if (G.phase !== 'result') return;
      if (G.win >= 0) { G.phase = 'over'; return }
      if (me(G).coins && me(G).team.some(c => c.st === 'used')) G.phase = 'refresh'; else A.end(G, 1);
    },
    refresh(G, i) {
      const p = me(G), c = p.team[i];
      if (G.phase !== 'refresh' || !p.coins || c.st !== 'used') return;
      p.coins--; c.st = 'ready';
      if (!p.coins || !p.team.some(c => c.st === 'used')) A.end(G, 1);
    },
    rest(G) { if (G.phase === 'start') A.end(G, 1) },
    end(G, force) {
      if (!force && G.phase !== 'refresh') return;
      me(G).team.forEach(c => c.st = c.st === 'used' ? 'tired' : 'ready');
      G.card = G.foe = G.res = null; G.boss = false;
      G.cur = (G.cur + 1) % G.pl.length; if (!G.cur) G.round++;
      G.phase = 'start';
    }
  };
  const subsets = a => a.reduce((o, x) => o.concat(o.map(s => [...s, x])), [[]]).filter(s => s.length);
  // บอท: คืน [คำสั่ง, ค่า]
  function bot(G) {
    const p = me(G), r = ready(G);
    if (G.phase === 'start') {
      if (!r.length) return ['rest'];
      if (p.coins >= G.goal) return r.length === 3 ? ['boss'] : ['rest'];
      return ['draw'];
    }
    if (G.phase === 'fight') return ['monster'];
    if (G.phase === 'send') {
      const o = subsets(r).map(s => ({ s, p: chance(G, s) }));
      const good = o.filter(x => x.p >= .7).sort((a, b) => a.s.length - b.s.length || b.p - a.p);
      const best = o.sort((a, b) => b.p - a.p || a.s.length - b.s.length)[0];
      if (G.boss) return ['send', r];
      return ['send', (good[0] || best).s];
    }
    if (G.phase === 'result') return ['next'];
    if (G.phase === 'refresh') {
      const next = p.team.filter(c => c.st !== 'used').length, u = p.team.findIndex(c => c.st === 'used');
      if (u >= 0 && (p.coins > G.goal || (!next && p.coins < G.goal))) return ['refresh', u];
      return ['end'];
    }
  }
  return { create, act: (G, a, x) => A[a](G, x), bot, me, ready, target, base, chance, odds, ch, HPMAX, HP0 };
})();
if (typeof module !== 'undefined') module.exports = RULES;
