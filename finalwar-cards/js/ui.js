// หน้าจอ · กติกาทั้งหมดอยู่ใน rules.js
{
  const $ = s => document.querySelector(s), app = $('#app'), sheet = $('#sheet'), KEY = 'fw_cards_v1';
  const ic = { coin: '<svg class="ic" viewBox="0 0 20 20" fill="currentColor"><path d="M10 1a9 9 0 100 18 9 9 0 000-18zm0 3.200l1.700 3.800 4 .4-3 2.700.9 4L10 13l-3.600 2.100.9-4-3-2.700 4-.4z"/></svg>', hp: '<svg class="ic" viewBox="0 0 20 20" fill="currentColor"><path d="M10 18C3 13 1 9.500 1 6.500 1 3.500 3.200 2 5.300 2 7.500 2 9 3.200 10 5c1-1.800 2.500-3 4.700-3C16.800 2 19 3.500 19 6.500c0 3-2 6.500-9 11.500z"/></svg>' };
  const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
  let O = { humans: 1, total: 3, goal: 3, mode: 'pick', fast: false }, G = null, view = 'home', picks = [], sel = [], rolling = false, timer = 0, askPass = false;

  // ---------- เซฟ ----------
  const dump = () => ({ O, G, view, picks, sel, askPass });
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(dump())) } catch (e) { } };
  const load = d => { if (d && d.O && (!d.G || d.G.v === 1)) ({ O, G, view, picks, sel, askPass } = d) };

  // ---------- ชิ้นส่วน ----------
  const pips = [[4], [0, 8], [0, 4, 8], [0, 2, 6, 8], [0, 2, 4, 6, 8], [0, 2, 3, 5, 6, 8]];
  const die = n => `<div class="die${rolling ? ' roll' : ''}">${[...Array(9)].map((_, i) => `<i class="${pips[n - 1].includes(i) ? 'd' : ''}"></i>`).join('')}</div>`;
  const cvar = c => `--c:${WORLD[c.w].c};--d:${WORLD[c.w].d}`;
  function card(id, { cls = '', hi = -1, attr = '' } = {}) {
    const c = CHAR[id - 1], top = [...c.s].sort((a, b) => b - a)[0];
    return `<button class="c ${cls}" style="${cvar(c)}" ${attr} aria-label="${c.n} ${STAT.map((s, i) => s + ' ' + c.s[i]).join(' ')}"><span class="im" style="background-image:url(img/${id}.webp);background-position:${c.f}% 50%"></span>${hi >= 0 ? `<span class="big">${c.s[hi]}</span>` : ''}<span class="nm">${c.n}</span><span class="st">${STAT.map((s, i) => `<span class="${(hi >= 0 ? i === hi : c.s[i] >= Math.min(top, 7)) ? 'hi' : ''}">${s} <b>${c.s[i]}</b></span>`).join('')}</span></button>`;
  }
  const btn = (t, a, cls = '', dis = false) => `<button class="btn ${cls}" data-a="${a}"${dis ? ' disabled' : ''}>${t}</button>`;
  const fxs = (fx, zero) => {
    const o = [];
    if (fx.coin) o.push(`<span class="${fx.coin < 0 ? 'bad' : ''}">${ic.coin} ${fx.coin > 0 ? '+' : '−'}${Math.abs(fx.coin)} เหรียญ</span>`);
    if (fx.hp) o.push(`<span class="${fx.hp < 0 ? 'bad' : ''}">${ic.hp} ${fx.hp > 0 ? '+' : '−'}${Math.abs(fx.hp)} HP</span>`);
    if (fx.ready) o.push('<span>ทุกตัวพร้อมสู้</span>');
    if (fx.down) o.push('<span class="bad">HP หมด ฟื้นกลับมา 3 HP</span>');
    return o.join('') || `<span>${zero}</span>`;
  };

  // ---------- หน้าเริ่ม ----------
  const seg = (k, vs) => `<div class="seg">${vs.map(([v, t]) => `<button data-o="${k}" data-v="${v}" aria-pressed="${O[k] == v}">${t}</button>`).join('')}</div>`;
  const home = () => `<div class="home"><div class="hero"><h1>Final War<small>ศึกชิงมงกุฎแห่งราชา · ตัวทดลอง</small></h1></div><div class="opts">
    <div class="opt"><span>ผู้เล่นทั้งหมด</span>${seg('total', [2, 3, 4, 5].map(n => [n, n]))}</div>
    <div class="opt"><span>เป็นคนจริง</span>${seg('humans', [1, 2, 3, 4, 5].filter(n => n <= O.total).map(n => [n, n]))}</div>
    <div class="opt"><span>เหรียญก่อนเจอบอส</span>${seg('goal', [[3, 3], [5, 5]])}</div>
    <div class="opt"><span>ตัวละคร</span>${seg('mode', [['pick', 'เลือกเอง'], ['rand', 'สุ่ม']])}</div>
    ${G && G.phase !== 'over' ? btn('เล่นเกมที่ค้างไว้', 'resume') : ''}${btn('เริ่มเกมใหม่', 'new', G && G.phase !== 'over' ? 'alt' : '')}<button class="link" data-a="rules">วิธีเล่น</button></div></div>`;
  const cname = i => O.humans === 1 ? 'คุณ' : 'ผู้เล่น ' + (i + 1);

  function pickView() {
    const h = Math.min(picks.length, O.humans) - 1, mine = picks[h], taken = picks.slice(0, h).flat();
    return `<div class="bar"><button class="menu" data-a="home" aria-label="กลับ">‹</button><h2>${cname(h)} เลือก 3 ตัว</h2><span>${mine.length}/3</span></div>
    <div class="pick">${CHAR.map(c => card(c.id, { cls: mine.includes(c.id) ? 'on' : taken.includes(c.id) || mine.length === 3 ? 'no' : '', attr: `data-pick="${c.id}" aria-pressed="${mine.includes(c.id)}"${taken.includes(c.id) ? ' disabled' : ''}` })).join('')}</div>
    <div class="foot row">${btn('สุ่มให้', 'randpick', 'alt')}${btn(h + 1 < O.humans ? 'คนต่อไป' : 'เริ่มเล่น', 'pickok', '', mine.length < 3)}</div>`;
  }
  const pool = used => CHAR.map(c => c.id).filter(i => !used.includes(i)).sort(() => Math.random() - .5);
  function begin() {
    const used = picks.flat(), teams = picks.slice();
    const rest = pool(used); while (teams.length < O.total) teams.push(rest.splice(0, 3));
    G = RULES.create({ goal: O.goal, players: teams.map((team, i) => ({ team, bot: i >= O.humans, name: i < O.humans ? cname(i) : 'บอท ' + (i - O.humans + 1) })) });
    view = 'game'; sel = []; askPass = O.humans > 1; render();
  }

  // ---------- โต๊ะเล่น ----------
  function middle() {
    const p = RULES.me(G), T = RULES.target(G), r = G.res;
    if (G.phase === 'start') {
      const n = RULES.ready(G).length, can = p.coins >= G.goal;
      return `<div class="row" style="gap:24px;min-height:0;justify-content:center"><div class="back"></div>${can ? '<div class="back b"></div>' : ''}</div><div class="say">${!n ? 'ทั้งทีมกำลังพัก' : can ? 'เหรียญครบแล้ว ท้าบอสได้' : `รอบที่ ${G.round} · ตาของ${p.name}`}<small>${!n ? 'พักเทิร์นนี้ แล้วเทิร์นหน้าทุกตัวจะพร้อม' : can ? (n < 3 ? `พร้อมสู้ ${n} ตัว จะพักให้ครบ 3 ก่อนก็ได้` : 'แพ้แล้วเสียเหรียญทั้งหมด') : `เก็บอีก ${G.goal - p.coins} เหรียญจะได้เจอบอส`}</small></div>`;
    }
    if (G.phase === 'refresh') return `<div class="say">จ่าย ${'1'} เหรียญต่อตัว<br>ให้กลับมาพร้อมสู้เทิร์นหน้า<small>แตะการ์ดที่วางนอนอยู่ หรือจบเทิร์นเพื่อเก็บเหรียญไว้</small></div>`;
    let body;
    if (r) {
      body = rolling ? '' : `<div class="out ${r.ok ? 'y' : 'n'}">${G.win >= 0 ? 'ล้มบอสสำเร็จ!' : r.now ? (r.ok ? 'โชคดี!' : 'โชคร้าย') : r.ok ? 'สำเร็จ!' : 'พลาด'}</div><div class="pay">${G.win >= 0 ? '' : fxs(r.fx, r.ok ? 'เต็มแล้ว ไม่ได้เพิ่ม' : 'ไม่เสียอะไร')}</div>`;
      if (r.dice) body = `<div class="dice">${(rolling || r.dice).map(die).join('')}</div><div class="sum">${rolling ? `${STAT[T.i]} รวม ${r.base} + เต๋า` : `${r.base} + ${r.total - r.base} = ${r.total} · เป้าหมาย ${r.t}`}</div>` + body;
      else body = `<p>${T.d}</p>` + body;
    } else if (G.phase === 'fight') body = `<p>${T.d}</p>`;
    else {
      const win = G.boss ? '<span>ชนะ = ชนะเกม</span>' : `<span>สำเร็จ ${fxs(G.foe !== null ? { coin: T.coin } : T.ok)}</span>`;
      const lose = G.boss ? '<span class="bad">แพ้ เสียเหรียญทั้งหมด</span>' : `<span class="bad">พลาด ${fxs(G.foe !== null ? { hp: -1 } : T.no, 'ไม่เสียอะไร')}</span>`;
      body = `${T.d ? `<p>${T.d}</p>` : ''}<div class="need">ใช้ ${STAT[T.i]} (${STATN[T.i]}) ให้ถึง <b>${T.t}</b></div><div class="pay">${win}${lose}</div>`;
    }
    return `<div class="ev"><div class="pic">${ART(T.a, T.g)}</div><h3>${G.boss ? 'บอส · ' : ''}${T.n}</h3>${body}</div>`;
  }
  function actions() {
    const p = RULES.me(G), n = RULES.ready(G).length;
    if (p.bot) return btn(O.fast ? 'บอทเล่นเร็ว · แตะเพื่อช้าลง' : 'บอทกำลังเล่น · แตะเพื่อเร่ง', 'fast', 'alt');
    if (rolling) return btn('กำลังทอย…', 'none', '', true);
    switch (G.phase) {
      case 'start': return !n ? btn('พักเทิร์นนี้', 'rest') : (p.coins >= G.goal ? btn('ท้าบอส', 'boss', 'boss') : '') + btn('เปิดอีเว้น', 'draw') + (n < 3 ? btn('พัก', 'rest', 'alt') : '');
      case 'fight': return btn('สุ่มมอนสเตอร์', 'monster', 'boss');
      case 'send': return btn(sel.length ? `ทอยเต๋า ${sel.length} ลูก · โอกาส ${Math.round(RULES.chance(G, sel) * 100)}%` : 'แตะเลือกตัวที่จะส่งไป 1–3 ตัว', 'send', '', !sel.length);
      case 'result': return btn('ต่อไป', 'next');
      case 'refresh': return btn('จบเทิร์น', 'end');
    }
  }
  function hint() {
    const T = RULES.target(G);
    if (G.phase !== 'send' || !sel.length) return G.phase === 'send' ? 'ส่งแล้วต้องพัก 1 เทิร์น' : '';
    const b = RULES.base(G, sel), k = T.t - b; return `${STAT[T.i]} ${b} · ${k <= sel.length ? 'ผ่านแน่นอน' : k > sel.length * 6 ? 'ยังไงก็ไม่ถึง' : `ต้องทอยได้ ${k} ขึ้นไป`}`;
  }
  function game() {
    const p = RULES.me(G), T = RULES.target(G), test = T && T.t && !(G.res && G.res.now), hide = askPass && !p.bot;
    if (hide) return `<div class="mid"><div class="say" style="font-size:24px">ส่งเครื่องให้ ${p.name}</div></div><div class="hand"><div class="act">${btn('พร้อมแล้ว', 'passok')}</div></div>`;
    return `<div class="ps">${G.pl.map((q, i) => `<div class="p ${i === G.cur ? 'now' : ''}"><div class="n">${q.name}</div><div class="v"><span class="co">${ic.coin}${q.coins}${G.pl.length < 5 ? '/' + G.goal : ''}</span><span class="hp">${ic.hp}${q.hp}</span></div><div class="mini">${q.team.map(c => `<i class="${c.st === 'ready' ? '' : 's'}" style="${cvar(CHAR[c.id - 1])}"></i>`).join('')}</div></div>`).join('')}<button class="menu" data-a="menu" aria-label="เมนู">≡</button></div>
    <div class="mid">${middle()}</div>
    <div class="hand"><div class="who"><b>ทีมของ${p.name}</b><span id="hint">${p.bot ? '' : hint()}</span></div>
    <div class="cs">${p.team.map((c, i) => card(c.id, { hi: test ? T.i : -1, cls: c.st !== 'ready' ? 'side' + (G.phase === 'refresh' && c.st === 'used' && !p.bot ? ' can' : '') : sel.includes(i) ? 'on' : '', attr: `data-c="${i}"${G.phase === 'send' ? ` aria-pressed="${sel.includes(i)}"` : ''}` })).join('')}</div>
    <div class="act">${actions()}</div></div>`;
  }
  function over() {
    const w = G.pl[G.win];
    return `<div class="end" style="background-image:url(img/${w.team[0].id}.webp);background-position:${CHAR[w.team[0].id - 1].f}% 0;background-size:auto 62%;background-repeat:no-repeat"><h1>${w.name}ได้ครองมงกุฎ</h1><p>ล้มบอสในรอบที่ ${G.round}</p><div class="cs">${w.team.map(c => card(c.id)).join('')}</div>${btn('เล่นอีกครั้ง', 'new')}${btn('หน้าแรก', 'home', 'alt')}</div>`;
  }
  function render() {
    const s = $('.pick'), y = s ? s.scrollTop : 0;
    if (view === 'game' && G.phase === 'over') app.innerHTML = over();
    else app.innerHTML = view === 'home' ? home() : view === 'pick' ? pickView() : game();
    if ($('.pick')) $('.pick').scrollTop = y;
    save(); botStep();
  }

  // ---------- เดินเกม ----------
  function act(a, x) {
    const cur = G.cur, rnd0 = G.round; RULES.act(G, a, x);
    if (a !== 'send') sel = [];
    if (G.cur !== cur || G.round !== rnd0) askPass = O.humans > 1 && !RULES.me(G).bot;
    if (a === 'send' && G.phase === 'result') return roll();
    render();
  }
  function roll() {
    sel = []; const n = G.res.dice.length; let k = calm ? 0 : O.fast && RULES.me(G).bot ? 3 : 8;
    const tick = () => {
      if (view !== 'game') { rolling = false; return }
      if (k-- > 0) { rolling = [...Array(n)].map(() => 1 + Math.floor(Math.random() * 6)); if (k === 7 || !$('.dice')) render(); else $('.dice').innerHTML = rolling.map(die).join(''); setTimeout(tick, 95) }
      else { rolling = false; render() }
    }; tick();
  }
  function botStep() {
    clearTimeout(timer);
    if (view !== 'game' || rolling || !sheet.hidden || G.phase === 'over' || !RULES.me(G).bot) return;
    const [a, x] = RULES.bot(G), f = O.fast ? .3 : 1;
    const wait = { start: 800, fight: 900, send: 1300, result: 1700, refresh: 600 }[G.phase] * f;
    timer = setTimeout(() => {
      if (a === 'send') { sel = x; render(); clearTimeout(timer); timer = setTimeout(() => act(a, x), 700 * f) } else act(a, x);
    }, wait);
  }

  const rules = () => `<h2>วิธีเล่น</h2><ol><li>เปิดการ์ดอีเว้นตาละ 1 ใบ บางใบให้ทอย บางใบให้สู้มอนสเตอร์</li><li>เลือกส่ง 1–3 ตัว ค่าพลังทุกตัวรวมกัน บวกเต๋าตัวละ 1 ลูก ให้ถึงเป้าหมาย</li><li>ตัวที่ส่งไปจะวางนอน พัก 1 เทิร์น ถ้าจ่าย 1 เหรียญต่อตัวก่อนจบเทิร์น จะพร้อมสู้ทันที</li><li>แพ้มอนสเตอร์เสีย 1 HP เริ่มที่ 3 สูงสุด 5 ถ้าหมด เสีย 1 เหรียญแล้วฟื้นมา 3 HP</li><li>เก็บเหรียญครบแล้วท้าบอสได้ ชนะบอสคือชนะเกม แพ้บอสเสียเหรียญทั้งหมด</li></ol>`;
  const openSheet = h => { sheet.innerHTML = `<div role="dialog" aria-modal="true">${h}</div>`; sheet.hidden = false; clearTimeout(timer); sheet.querySelector('button').focus() };
  const closeSheet = () => { sheet.hidden = true; if (view === 'game') botStep() };

  const DO = {
    rules: () => openSheet(rules() + `<div class="row">${btn('เข้าใจแล้ว', 'close')}</div>`),
    menu: () => openSheet(rules() + `<div class="row">${btn('เล่นต่อ', 'close')}${btn('ออกไปหน้าแรก', 'home', 'alt')}</div>`),
    close: closeSheet, home: () => { sheet.hidden = true; view = 'home'; render() }, resume: () => { view = 'game'; render() },
    new: () => { picks = [[]]; if (O.mode === 'rand') { const r = pool([]); picks = [...Array(O.humans)].map(() => r.splice(0, 3)); begin() } else { view = 'pick'; render() } },
    randpick: () => { picks[picks.length - 1] = pool(picks.slice(0, -1).flat()).slice(0, 3); render() },
    pickok: () => { if (picks.length < O.humans) { picks.push([]); render(); $('.pick').scrollTop = 0 } else begin() },
    passok: () => { askPass = false; render() }, fast: () => { O.fast = !O.fast; render() }, send: () => act('send', sel), none: () => { }
  };
  document.addEventListener('click', e => {
    if (e.target === sheet) return closeSheet();
    const b = e.target.closest('button'); if (!b || b.disabled) return; const d = b.dataset;
    if (d.o) { O[d.o] = d.o === 'mode' ? d.v : +d.v; O.humans = Math.min(O.humans, O.total); return render() }
    if (d.pick) { const m = picks[picks.length - 1], i = +d.pick; if (m.includes(i)) m.splice(m.indexOf(i), 1); else if (m.length < 3) m.push(i); return render() }
    if (d.c && view === 'game' && !RULES.me(G).bot && !rolling) {
      const i = +d.c, c = RULES.me(G).team[i];
      if (G.phase === 'send' && c.st === 'ready') { sel = sel.includes(i) ? sel.filter(x => x !== i) : [...sel, i]; b.classList.toggle('on'); b.setAttribute('aria-pressed', sel.includes(i)); $('.act').innerHTML = actions(); $('#hint').textContent = hint(); save() }
      else if (G.phase === 'refresh' && c.st === 'used') act('refresh', i);
      return;
    }
    if (!d.a) return;
    if (DO[d.a]) DO[d.a](); else if (view === 'game' && !RULES.me(G).bot && !rolling) act(d.a);
  });
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && !sheet.hidden) closeSheet() });

  const start = d => { try { load(d && d.O ? d : JSON.parse(localStorage.getItem(KEY))) } catch (e) { } if (!d || !d.O) { if (view === 'game' && G) view = 'home' } render() };
  const hot = window.claude && window.claude.hot;
  if (hot && hot.snapshot) hot.snapshot(dump);
  if (hot && hot.ready) hot.ready(start); else start(hot && hot.data);
  window.__fw = { get G() { return G }, set(g) { G = g; view = 'game'; render() } };
}
