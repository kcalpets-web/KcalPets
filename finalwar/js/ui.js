// Final War — screens, input, board drawing, battle playback
(function () {
  'use strict';
  const FW = window.FW;
  const $ = id => document.getElementById(id);
  const stage = $('stage');
  const SAVE = 'fw_save_v1', SET = 'fw_set_v1';
  const BX = 8, BY = 8, CS = 44;                 // board inner offset (canvas px) · cell size
  const BOARD_L = 11, BOARD_T = 86;              // canvas position on stage

  // ---------- language
  let set = {};
  try { set = JSON.parse(localStorage.getItem(SET)) || {}; } catch (e) { set = {}; }
  set.lang = set.lang || 'th';
  const TX = {
    sub: ['วางทัพ แล้วปล่อยให้ยูนิตสู้กันเอง', 'Place your army. Let them fight.'],
    newg: ['เริ่มเกมใหม่', 'New game'], cont: ['เล่นต่อ', 'Continue'], help: ['วิธีเล่น', 'How to play'],
    round: ['รอบ', 'Round'], vs: ['คู่ต่อสู้', 'Opponent'], ghost: ['ร่างเงา', 'Ghost'],
    bench: ['สำรอง', 'Bench'], shop: ['ร้าน', 'Shop'], reroll: ['สุ่มใหม่', 'Reroll'],
    buyexp: ['+2 EXP', '+2 EXP'], lvup: ['อัปเลเวล', 'Level up'], placed: ['วาง', 'Placed'],
    manual: ['เล่นเอง', 'Manual'], auto: ['ออโต้', 'Auto'], fight: ['เริ่มสู้!', 'Fight!'],
    skip: ['ข้าม', 'Skip'], next: ['ต่อไป', 'Next'],
    win: ['ชนะ!', 'Victory!'], lose: ['แพ้', 'Defeat'], draw: ['เสมอ', 'Draw'],
    hpLost: ['เสียพลังชีวิต', 'HP lost'], income: ['รายได้รอบหน้า', 'Next income'],
    hintM: ['ลากยูนิตจากสำรองลงช่องเส้นประ · ลากไปที่ร้าน = ขาย · แตะยูนิต = ดูข้อมูล', 'Drag units from the bench onto the dashed area · drag to the shop to sell · tap a unit for info'],
    hintA: ['ออโต้: AI ซื้อและวางยูนิตให้ · กดเริ่มสู้ได้เลย', 'Auto: the AI buys and places units for you · just press Fight'],
    full: ['วางได้เท่าเลเวล', 'Board is full (= your level)'], noGold: ['เหรียญไม่พอ', 'Not enough coins'],
    benchFull: ['สำรองเต็ม', 'Bench is full'], sold: ['ขายได้', 'Sold for'], merged: ['รวมดาว!', 'Star up!'],
    sell: ['ขาย', 'Sell'], close: ['ปิด', 'Close'], stand: ['อันดับ', 'Standings'],
    over: ['จบเกม', 'Game over'], place: ['อันดับ', 'Place'], again: ['เล่นอีกครั้ง', 'Play again'], title: ['หน้าแรก', 'Title'],
    hp: ['HP', 'HP'], atk: ['ATK', 'ATK'], aspd: ['ตี/วิ', 'Hits/s'], rng: ['ระยะ', 'Range'], arm: ['เกราะ', 'Armor'], cost: ['ราคา', 'Cost'],
    beats: ['ชนะทาง', 'Strong vs'], ability: ['ความสามารถ', 'Ability'], you: ['คุณ', 'You'], out: ['ตกรอบ', 'Out'],
    placeEmpty: ['ยังไม่ได้วางยูนิต!', 'No units on the board!'], timeUp: ['หมดเวลา', 'Time up'],
    streakW: ['ชนะติด', 'Win×'], streakL: ['แพ้ติด', 'Loss×'], streak: ['ติดกัน', 'streak'], interest: ['ดอกเบี้ย', 'Interest'], base: ['พื้นฐาน', 'Base'],
    resume: ['เกมค้างอยู่ — เล่นต่อจากต้นรอบ', 'Resumed at the start of the round'],
    backQ: ['กลับหน้าแรก? (เซฟไว้แล้ว)', 'Back to title? (game is saved)'],
  };
  const L = k => (TX[k] ? TX[k][set.lang === 'en' ? 1 : 0] : k);
  const ABIL = {
    knight: ['ทนและตีพอดี', 'Sturdy all-rounder'],
    archer: ['ตีไกล · โดนประชิดจะถอย 1 ช่อง', 'Long range · steps back when an enemy is adjacent'],
    defender: ['ยั่วยุ: ศัตรูในระยะ 2 ช่องต้องตีตัวนี้', 'Taunt: enemies within 2 cells must attack it'],
    berserker: ['คลั่ง: HP ยิ่งน้อย ATK ยิ่งแรง (สูงสุด ×2)', 'Rage: the lower its HP, the harder it hits (up to ×2)'],
    mage: ['ตีโดน 3×3 ช่อง · ไม่สนเกราะ', 'Hits a 3×3 area · ignores armor'],
    assassin: ['เริ่มสู้กระโดดไปหลังแถวศัตรู · ตีแรกแรง ×2', 'Leaps behind the enemy line · first hit ×2'],
  };
  const raceName = r => FW.RACES[r][set.lang === 'en' ? 'en' : 'th'];
  const traitName = k => FW.RACES[k] ? raceName(k) : FW.CLASS_NAME[k];
  const unitName = u => (set.lang === 'en' ? FW.RACES[FW.race(u)].en : FW.RACES[FW.race(u)].th) + ' ' + FW.CLASS_NAME[FW.cls(u)];
  function traitText(k, tier) {
    const T = FW.TRAITS[k], s = T[set.lang === 'en' ? 'en' : 'th'];
    if (Array.isArray(s)) return s[tier - 1];
    const v = T.v[tier - 1];
    return s.replace('{v}', Math.round(v * 100));
  }
  function saveSet() { try { localStorage.setItem(SET, JSON.stringify(set)); } catch (e) { /* private mode */ } }

  // ---------- fit stage to the screen
  function fit() {
    const s = Math.min(window.innerWidth / 390, window.innerHeight / 844);
    stage.style.transform = 'translate(-50%,-50%) scale(' + s + ')';
    stage._s = s;
  }
  window.addEventListener('resize', fit); fit();
  function toStage(e) {
    const r = stage.getBoundingClientRect(), s = r.width / 390;
    return { x: (e.clientX - r.left) / s, y: (e.clientY - r.top) / s };
  }

  let toastT = 0;
  function toast(msg) { const t = $('toast'); t.firstChild.textContent = msg; t.style.opacity = 1; clearTimeout(toastT); toastT = setTimeout(() => { t.style.opacity = 0; }, 1300); }

  // ---------- state
  let G = null, me = null, fight = null;
  function save() { if (!G || G.phase === 'over') return; try { localStorage.setItem(SAVE, JSON.stringify(G)); } catch (e) { /* full */ } }
  function loadSave() { try { const s = JSON.parse(localStorage.getItem(SAVE)); return s && s.v === FW.VER ? s : null; } catch (e) { return null; } }

  // ---------- title
  function showTitle() {
    fight = null;
    $('title').classList.add('on'); $('game').classList.remove('on');
    ['ovInfo', 'ovStand', 'ovRes'].forEach(id => $(id).classList.remove('on'));
    $('langBtn').textContent = set.lang === 'en' ? 'TH' : 'EN';
    $('tSub').textContent = L('sub');
    $('tNew').innerHTML = FW.icon('sword', 3) + L('newg');
    $('tCont').innerHTML = L('cont');
    $('tCont').classList.toggle('off', !loadSave());
    $('tHelp').innerHTML = FW.icon('info', 3) + L('help');
    $('tVer').textContent = 'Final War v' + FW.VER;
    $('heroes').innerHTML = ['human:knight', 'elf:archer', 'orc:berserker', 'undead:mage', 'beast:assassin', 'goblin:defender']
      .map(u => '<img src="' + FW.spriteURL(u, 0) + '">').join('');
    $('helpBox').style.display = 'none';
  }
  function helpHTML() {
    const th = set.lang !== 'en';
    const tr = th ? [
      ['เป้าหมาย', 'ผู้เล่น 8 คน (คุณ + AI 7) เริ่มพลังชีวิต 100 · คนสุดท้ายที่เหลือชนะ'],
      ['หนึ่งรอบ', 'ซื้อยูนิตจากร้าน → วางลง 3 แถวล่างของกระดาน 8×8 → กดเริ่มสู้ ยูนิตเดินและตีกันเอง · แพ้เสียพลังชีวิต 2 + ดาวของยูนิตศัตรูที่รอด'],
      ['เลเวล', 'วางยูนิตได้เท่าเลเวล (สูงสุด 8) · ได้ 4 exp ต่อรอบ · ซื้อ exp ได้ 1 เหรียญ = 1 exp (ครั้งละ 2 ขึ้นไป)'],
      ['เหรียญ', 'รอบละ 5 · ชนะ +1 · ชนะหรือแพ้ติดกัน 2 รอบขึ้นไป +2 · ดอกเบี้ย +1 ต่อทุก 10 เหรียญ (สูงสุด +5) · สุ่มร้านใหม่ ครั้งแรก 1 ต่อไป 2'],
      ['รวมดาว', 'ยูนิตแบบเดียวกัน 3 ตัว = ★ ขั้นต่อไป · ★★×3 = ★★★'],
      ['กองกลาง', 'ทุกคนซื้อจากกองเดียวกัน · Knight/Archer แบบละ 20 · Defender/Berserker 15 · Mage/Assassin 10'],
      ['บัฟ', 'อาชีพหรือเผ่าเดียวกัน 2 / 4 ตัวบนกระดาน ได้บัฟ (แตะป้ายบนสุดเพื่อดู)'],
      ['แพ้ทาง', 'Assassin → Archer/Mage → Berserker/Knight → Defender → Assassin (+25%)'],
      ['ออโต้', 'ให้ AI ซื้อและวางยูนิตให้ · สลับกลับเป็นเล่นเองได้ทุกเมื่อ'],
    ] : [
      ['Goal', '8 players (you + 7 AI) start with 100 HP · last one standing wins'],
      ['A round', 'Buy units → place them on the bottom 3 rows of the 8×8 board → Fight: units move and attack on their own · the loser takes 2 + stars of surviving enemy units'],
      ['Level', 'You can field as many units as your level (max 8) · +4 exp per round · buy exp 1 coin = 1 exp (2 or more)'],
      ['Coins', '5 per round · win +1 · win/loss streak of 2+ gives +2 · interest +1 per 10 coins (max +5) · reroll: first 1, then 2'],
      ['Star up', '3 copies of the same unit = next ★ · ★★×3 = ★★★'],
      ['Shared pool', 'Everyone buys from one pool · Knight/Archer 20 each · Defender/Berserker 15 · Mage/Assassin 10'],
      ['Traits', '2 / 4 units of one class or race on the board give a bonus (tap the chips at the top)'],
      ['Counters', 'Assassin → Archer/Mage → Berserker/Knight → Defender → Assassin (+25%)'],
      ['Auto', 'The AI buys and places for you · switch back to manual any time'],
    ];
    return tr.map(r => '<h3>' + r[0] + '</h3><div>' + r[1] + '</div>').join('') +
      '<div class="px btn sbtn" style="position:relative;margin:14px auto 0;width:120px;background:#2e5a8a" data-act="helpClose">' + L('close') + '</div>';
  }

  function newGame() {
    G = FW.newGame((Date.now() % 2147483647) | 0, L('you'));
    enterGame();
  }
  function enterGame() {
    me = G.players[0];
    $('title').classList.remove('on'); $('game').classList.add('on');
    fight = null;
    save();
    render();
  }

  // ---------- rendering (DOM parts)
  function starsHTML(st) { let h = '<div class="stars">'; for (let i = 0; i < st; i++) h += '<img src="' + FW.iconURL('star', 2) + '">'; return h + '</div>'; }
  function opponent() {
    if (!G || !G.pairs) return null;
    const p = G.pairs.find(x => x[0] === 0);
    if (!p || p[1] === null) return null;
    if (typeof p[1] === 'string') return { P: G.players[+p[1].split(':')[1]], ghost: true };
    return { P: G.players[p[1]], ghost: false };
  }
  const pname = P => P.human ? L('you') : P.name;
  function rankOf(P) {
    const alive = G.players.filter(x => x.alive).sort((a, b) => b.hp - a.hp);
    const i = alive.indexOf(P);
    return i >= 0 ? i + 1 : P.place;
  }

  function render() {
    if (!G) return;
    const prep = !fight;
    // top
    $('gBack').innerHTML = '<img class="ic" src="' + FW.iconURL('back', 3) + '">';
    const o = opponent();
    if (o) {
      const hp = fight ? fight.oppHp : o.P.hp;
      $('oppBox').innerHTML = '<div class="t" style="left:6px;top:1px;font-size:13px;color:#ff9a8a">' + (o.ghost ? L('ghost') + ' · ' : L('vs') + ' · ') + esc(o.P.name) + ' <span class="n" style="color:#cfc4e8;font-size:12px">Lv.' + o.P.lv + '</span></div>' +
        '<img class="ic" style="position:absolute;left:6px;top:22px" src="' + FW.iconURL('heart', 1.5) + '">' +
        '<div style="position:absolute;left:22px;top:24px;width:140px;height:8px;background:#0c0914"><i style="position:absolute;left:1px;top:1px;bottom:1px;width:' + Math.max(0, hp) * 1.38 + 'px;background:#e0503f"></i></div>' +
        '<div class="t n" style="left:168px;top:16px;font-size:14px;color:#ff9a8a">' + hp + '</div>';
    } else $('oppBox').innerHTML = '';
    $('roundBox').innerHTML = '<div class="t" style="left:0;right:0;top:0;text-align:center;font-size:11px;color:#ffd28a">' + L('round') + '</div><div class="t n" style="left:0;right:0;top:15px;text-align:center;font-size:18px;color:#ffd28a">' + G.round + '</div>';
    $('rankBtn').innerHTML = '<div style="text-align:center;line-height:1"><img class="ic" src="' + FW.iconURL('crown', 2) + '"><div class="n" style="font-size:13px;color:#ffe27a">' + rankOf(me) + '/8</div></div>';
    // traits
    const tiers = FW.traitTiers(me);
    const keys = Object.keys(tiers.n).sort((a, b) => (tiers.t[b] - tiers.t[a]) || (tiers.n[b] - tiers.n[a]));
    $('traits').innerHTML = keys.map(k => '<div class="chip ' + (tiers.t[k] === 2 ? 'on on2' : tiers.t[k] ? 'on' : '') + '" data-trait="' + k + '"><i style="background:' + FW.TRAIT_COL[k] + '"></i>' + traitName(k) + ' <span class="n">' + tiers.n[k] + '/' + (tiers.n[k] >= 2 ? 4 : 2) + '</span></div>').join('');
    // player bar
    const need = FW.expNeed(me);
    const inc = FW.income(me);
    $('pbar').innerHTML =
      '<img class="ic" style="position:absolute;left:8px;top:7px" src="' + FW.iconURL('heart', 2) + '"><div class="t n" style="left:28px;top:1px;font-size:18px;color:#ffb0a0">' + me.hp + '</div>' +
      '<div class="px" style="left:74px;top:4px;width:54px;height:32px;background:#4a3a80"><div class="t n" style="left:0;right:0;top:3px;text-align:center;font-size:15px;color:#fff2a8">Lv.' + me.lv + '</div></div>' +
      '<div style="position:absolute;left:134px;top:8px;width:92px;height:9px;background:#0c0914"><i style="position:absolute;left:1px;top:1px;bottom:1px;width:' + (need ? 90 * me.exp / need : 90) + 'px;background:#7fd0ff"></i></div>' +
      '<div class="t n" style="left:134px;top:18px;font-size:11px;color:#d8f0ff">' + (need ? 'exp ' + me.exp + '/' + need : 'MAX') + '</div>' +
      '<div class="t" style="left:232px;top:2px;font-size:12px;color:#8ff0ff">' + L('placed') + ' <span class="n">' + FW.boardCount(me) + '/' + me.lv + '</span></div>' +
      '<img class="ic" style="position:absolute;left:290px;top:10px" src="' + FW.iconURL('coin', 2.5) + '"><div class="t n" style="left:314px;top:5px;font-size:20px;color:#ffd84a">' + me.gold + '</div>' +
      (me.streak >= 2 || me.streak <= -2 ? '<div class="t" style="left:8px;top:25px;font-size:10px;color:' + (me.streak > 0 ? '#9be08a' : '#ff9a8a') + '">' + (me.streak > 0 ? L('streakW') : L('streakL')) + Math.abs(me.streak) + '</div>' : '') +
      '<div class="t n" style="left:346px;top:24px;font-size:10px;color:#9be08a" title="interest">+' + inc.interest + '</div>';
    // bench
    $('benchLbl').textContent = L('bench');
    let bh = '';
    for (let i = 0; i < FW.BENCH; i++) {
      const un = me.bench[i];
      bh += '<div class="slot" data-b="' + i + '" style="left:' + (12 + i * 46) + 'px;top:526px">' + (un ? '<img class="u" src="' + FW.spriteURL(un.u, 0) + '">' + starsHTML(un.st) : '') + '</div>';
    }
    $('bench').innerHTML = bh;
    // shop
    const rc = FW.rerollCost(me);
    let sh = '<div class="t" style="left:10px;top:2px;font-size:15px;color:#ffd28a">' + L('shop') + '</div>' +
      '<div class="t n" style="left:60px;top:7px;font-size:11px;color:#b89a7a">' + oddsText() + '</div>' +
      '<div class="px btn sbtn ' + (prep && me.gold >= rc ? '' : 'off') + '" data-act="reroll" style="left:244px;top:-1px;width:122px;height:28px;background:#5a3a8a;font-size:12px"><img class="ic" src="' + FW.iconURL('reroll', 2) + '">' + L('reroll') + ' <img class="ic" src="' + FW.iconURL('coin', 1.5) + '"><span class="n">' + rc + '</span></div>';
    const cc = { 1: '#8a9aa8', 2: '#4aa0e0', 3: '#c070f0' };
    me.shop.forEach((u, i) => {
      const left = 5 + i * 72;
      if (!u) { sh += '<div class="card empty" style="left:' + left + 'px"><div class="in"></div></div>'; return; }
      const c = FW.cost(u);
      const have = FW.allUnits(me).filter(x => x.u === u && x.st === 1).length;
      sh += '<div class="card ' + (me.gold < c ? 'poor' : '') + '" data-shop="' + i + '" style="left:' + left + 'px"><div class="in" style="background:' + cc[c] + '"></div>' +
        '<div class="pic"><img class="u" src="' + FW.spriteURL(u, 0) + '"></div>' +
        (have >= 2 ? '<div class="mg">★★!</div>' : have === 1 ? '<div class="mg" style="background:#cfc4e8">1/3</div>' : '') +
        '<div class="nm">' + FW.CLASS_NAME[FW.cls(u)] + '</div><div class="rc">' + raceName(FW.race(u)) + '</div>' +
        '<div class="cs"><img class="ic" src="' + FW.iconURL('coin', 1.3) + '"><span class="n">' + c + '</span></div></div>';
    });
    $('shop').innerHTML = sh;
    $('shop').classList.toggle('dim', !prep);
    // actions
    const toNext = FW.expToNext(me);
    let ah = '<div class="px" style="left:8px;top:720px;width:120px;height:84px;background:#1b1424"></div>' +
      '<div class="px btn sbtn ' + (prep && me.lv < 8 && me.gold >= 2 ? '' : 'off') + '" data-act="exp2" style="left:12px;top:724px;width:112px;height:38px;background:#2e5a8a;font-size:13px"><img class="ic" src="' + FW.iconURL('up', 2) + '">' + L('buyexp') + ' <img class="ic" src="' + FW.iconURL('coin', 1.5) + '"><span class="n">2</span></div>' +
      '<div class="px btn sbtn ' + (prep && me.lv < 8 && me.gold >= toNext ? '' : 'off') + '" data-act="expLv" style="left:12px;top:762px;width:112px;height:38px;background:#25476e;font-size:12px">' + L('lvup') + ' <img class="ic" src="' + FW.iconURL('coin', 1.5) + '"><span class="n">' + (me.lv < 8 ? toNext : '-') + '</span></div>';
    ah += '<div class="px" style="left:136px;top:720px;width:118px;height:84px;background:#1b1424"></div>' +
      '<div class="px btn" data-act="manual" style="left:140px;top:724px;width:110px;height:38px;font-size:15px;background:' + (me.auto ? '#2a2238' : '#4fb05a') + ';color:' + (me.auto ? '#8a7ea8' : '#0c1a0e') + ';text-shadow:none"><img class="ic" src="' + FW.iconURL('hand', 2) + '">' + L('manual') + '</div>' +
      '<div class="px btn" data-act="auto" style="left:140px;top:762px;width:110px;height:38px;font-size:15px;background:' + (me.auto ? '#4fb05a' : '#2a2238') + ';color:' + (me.auto ? '#0c1a0e' : '#8a7ea8') + ';text-shadow:none"><img class="ic" src="' + FW.iconURL('auto', 2) + '">' + L('auto') + '</div>';
    if (prep) ah += '<div class="px btn" data-act="fight" style="left:262px;top:720px;width:120px;height:84px;background:#c2402e;font-size:22px"><img class="ic" src="' + FW.iconURL('sword', 3) + '">' + L('fight') + '</div>';
    else ah += '<div class="px btn" data-act="speed" style="left:262px;top:720px;width:120px;height:40px;background:#5a3a8a;font-size:18px"><img class="ic" src="' + FW.iconURL('speed', 2) + '"><span class="n">×' + fight.speed + '</span></div>' +
      '<div class="px btn" data-act="skip" style="left:262px;top:764px;width:120px;height:40px;background:#3a2f55;font-size:16px">' + L('skip') + '</div>';
    $('actions').innerHTML = ah;
    $('hint').textContent = me.auto ? L('hintA') : L('hintM');
  }
  function oddsText() { const o = FW.ODDS[me.lv]; return '1:' + o[0] + '% 2:' + o[1] + '% 3:' + o[2] + '%'; }
  function esc(s) { return String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c])); }

  // ---------- board canvas
  const cv = $('bcv'), cx = cv.getContext('2d');
  cx.imageSmoothingEnabled = false;
  const R = (a, b, w, h, c) => { cx.fillStyle = c; cx.fillRect(a, b, w, h); };
  let dragging = null;

  function drawGround() {
    cx.setTransform(2, 0, 0, 2, 0, 0); cx.imageSmoothingEnabled = false;
    R(0, 0, 368, 368, '#0c0914'); R(3, 3, 362, 362, '#2a2238');
    for (let r = 0; r < 8; r++) for (let c = 0; c < 8; c++) {
      const px = BX + c * CS, py = BY + r * CS, ev = (r + c) % 2;
      const top = r < 4;
      R(px, py, CS, CS, top ? (ev ? '#5a7a3a' : '#527034') : (ev ? '#6a9a44' : '#62903e'));
      R(px, py + CS - 3, CS, 3, top ? '#46622c' : '#527e33');
      if ((r * 7 + c * 3) % 5 === 0) { R(px + 8, py + 10, 2, 4, '#7fb556'); R(px + 11, py + 8, 2, 6, '#7fb556'); }
      if ((r * 5 + c) % 7 === 0) R(px + 30, py + 28, 3, 3, '#e8d98a');
    }
    cx.fillStyle = 'rgba(120,20,30,.18)'; cx.fillRect(BX, BY, CS * 8, CS * 4);
    R(BX, BY + CS * 4 - 2, CS * 8, 4, '#f3ead8');
    for (let i = 0; i < CS * 8; i += 12) R(BX + i, BY + CS * 4 - 2, 6, 4, '#b8a888');
  }
  function drawUnitAt(u, team, st, x, y, opt) {
    opt = opt || {};
    const s = FW.sprite(u, team);
    cx.globalAlpha = opt.alpha == null ? 1 : opt.alpha;
    R(x + 9, y + 37, 24, 4, 'rgba(0,0,0,.3)');
    if (opt.flip) { cx.save(); cx.translate(x + 2 + 42, y - 1); cx.scale(-1, 1); cx.drawImage(s, 0, 0, 42, 42); cx.restore(); }
    else cx.drawImage(s, x + 1, y - 1, 42, 42);
    cx.globalAlpha = 1;
    if (opt.hp != null) {
      R(x + 6, y - 4, 32, 5, '#0c0914');
      R(x + 7, y - 3, 30 * Math.max(0, opt.hp), 3, team ? '#e0503f' : '#5fd36a');
    }
    for (let i = 0; i < st; i++) drawStar(x + 22 - st * 4.5 + i * 9, y + 35);
  }
  const STAR = ['...k...', '..kyk..', 'kkyyykk', '.kyyyk.', 'kyk.kyk', 'k.....k'];
  function drawStar(x, y) { STAR.forEach((row, j) => [...row].forEach((ch, i) => { if (ch !== '.') R(x + i * 1.2, y + j * 1.2, 1.2, 1.2, FW.PAL[ch]); })); }

  function drawPrep() {
    drawGround();
    // placeable zone
    cx.strokeStyle = 'rgba(143,240,255,.85)'; cx.lineWidth = 2; cx.setLineDash([6, 4]);
    cx.strokeRect(BX + 1, BY + CS * 5 + 1, CS * 8 - 2, CS * 3 - 2); cx.setLineDash([]);
    const o = opponent();
    if (o) Object.keys(o.P.board).forEach(k => {
      const [r, c] = k.split(',').map(Number), un = o.P.board[k];
      drawUnitAt(un.u, 1, un.st, BX + (7 - c) * CS, BY + (7 - r) * CS, { alpha: o.ghost ? 0.55 : 1 });
    });
    Object.keys(me.board).forEach(k => {
      const [r, c] = k.split(',').map(Number), un = me.board[k];
      const hid = dragging && dragging.from.k === k;
      drawUnitAt(un.u, 0, un.st, BX + c * CS, BY + r * CS, { alpha: hid ? 0.25 : 1 });
    });
    if (dragging && dragging.over && dragging.over.k) {
      const [r, c] = dragging.over.k.split(',').map(Number);
      cx.strokeStyle = '#ffe27a'; cx.lineWidth = 3; cx.strokeRect(BX + c * CS + 2, BY + r * CS + 2, CS - 4, CS - 4);
    }
  }

  // ---------- battle playback
  function startFight() {
    if (fight || !G || G.phase !== 'prep') return;
    if (!FW.boardCount(me)) toast(L('placeEmpty'));
    const idx = G.pairs.findIndex(p => p[0] === 0);
    const p = G.pairs[idx];
    if (!p || p[1] === null) { finishRound({}); return; }
    const snaps = FW.matchSnaps(G, p[0], p[1]);
    const o = opponent();
    fight = { b: new FW.Battle(snaps[0], snaps[1], (G.round * 977 + idx * 131 + G.seed) | 0), idx: idx, acc: 0, speed: set.speed || 1, fx: [], ev: 0, endT: 0, dead: {}, oppHp: o ? o.P.hp : 0 };
    G.phase = 'fight';
    render();
  }
  function cellXY(r, c) { return [BX + c * CS, BY + r * CS]; }
  function unitXY(u, frac) {
    if (u.moving) {
      const t = Math.min(1, (u.mvT + frac) / u.mv);
      return [BX + (u.fc + (u.c - u.fc) * t) * CS, BY + (u.fr + (u.r - u.fr) * t) * CS];
    }
    return cellXY(u.r, u.c);
  }
  function drawFight(dt) {
    const F = fight, B = F.b;
    if (!B.done) {
      F.acc += dt * F.speed;
      let n = 0;
      while (F.acc >= FW.BATTLE_DT && !B.done && n++ < 40) { B.step(); F.acc -= FW.BATTLE_DT; }
    } else F.endT += dt;
    // events → effects
    for (; F.ev < B.events.length; F.ev++) {
      const e = B.events[F.ev], u = e.id && B.units.find(x => x.id === e.id);
      if (e.k === 'hit' && u) F.fx.push({ k: 'num', t0: e.t, x: u.c, y: u.r, txt: String(e.amt), col: e.crit ? '#ffe27a' : e.mag ? '#d0a0ff' : '#ffffff', big: e.crit });
      if (e.k === 'miss' && u) F.fx.push({ k: 'num', t0: e.t, x: u.c, y: u.r, txt: 'miss', col: '#9fffd0' });
      if (e.k === 'die' && u) F.dead[u.id] = e.t;
      if (e.k === 'proj') F.fx.push({ k: 'proj', t0: e.t, dur: e.dur, a: e.id, b: e.tid, kind: e.kind });
      if (e.k === 'blast') F.fx.push({ k: 'blast', t0: e.t, r: e.r, c: e.c });
      if (e.k === 'leap') F.fx.push({ k: 'puff', t0: e.t, r: e.fr, c: e.fc }, { k: 'puff', t0: e.t, r: e.r, c: e.c });
    }
    const now = B.t + (B.done ? 0 : F.acc), frac = B.done ? 0 : F.acc;
    drawGround();
    // units (sorted by row for depth)
    const list = B.units.filter(u => u.alive || (F.dead[u.id] != null && now - F.dead[u.id] < 0.5)).sort((a, b) => a.r - b.r);
    list.forEach(u => {
      let [x, y] = unitXY(u, frac);
      const sinceAtk = now - u.atkT;
      if (sinceAtk < 0.15 && u.rng === 1) {
        const t = B.units.find(v => v.id === u.tgt);
        if (t) { const k = Math.sin(sinceAtk / 0.15 * Math.PI) * 8; x += Math.sign(t.c - u.c) * k; y += Math.sign(t.r - u.r) * k; }
      }
      const alpha = u.alive ? 1 : Math.max(0, 1 - (now - F.dead[u.id]) / 0.5);
      drawUnitAt(u.u, u.side, u.st, x, y, { hp: u.hp / u.max, alpha: alpha, flip: u.face < 0 });
      if (now - u.hitT < 0.08 && u.alive) { cx.globalAlpha = 0.5; R(x + 8, y + 4, 28, 32, '#ffffff'); cx.globalAlpha = 1; }
    });
    // effects
    F.fx = F.fx.filter(f => {
      const age = now - f.t0;
      if (f.k === 'num') {
        if (age > 0.8) return false;
        cx.globalAlpha = Math.min(1, 1.6 - age * 2);
        cx.font = (f.big ? 'bold 15px ' : 'bold 12px ') + 'fwnum, sans-serif'; cx.textAlign = 'center';
        cx.fillStyle = '#000'; cx.fillText(f.txt, BX + f.x * CS + 23, BY + f.y * CS + 9 - age * 22);
        cx.fillStyle = f.col; cx.fillText(f.txt, BX + f.x * CS + 22, BY + f.y * CS + 8 - age * 22);
        cx.globalAlpha = 1; return true;
      }
      if (f.k === 'proj') {
        if (age > f.dur) return false;
        const a = B.units.find(v => v.id === f.a), b = B.units.find(v => v.id === f.b);
        if (!a || !b) return false;
        const [ax, ay] = unitXY(a, frac), [bx, by] = unitXY(b, frac), t = Math.max(0, age / f.dur);
        const px = ax + 22 + (bx - ax) * t, py = ay + 16 + (by - ay) * t - Math.sin(t * Math.PI) * (f.kind === 'arrow' ? 14 : 6);
        if (f.kind === 'arrow') { R(px - 3, py - 1, 6, 2, '#eef3f8'); R(px + 2, py - 2, 2, 4, '#c3ccd6'); }
        else { R(px - 4, py - 4, 8, 8, '#8a4fd1'); R(px - 2, py - 2, 4, 4, '#8ff0ff'); }
        return true;
      }
      if (f.k === 'blast') {
        if (age > 0.35) return false;
        cx.globalAlpha = 1 - age / 0.35;
        cx.strokeStyle = '#d0a0ff'; cx.lineWidth = 3;
        const g = 4 + age * 30;
        cx.strokeRect(BX + (f.c - 1) * CS + 22 - g * 1.5 + 22, BY + (f.r - 1) * CS + 22 - g * 1.5 + 22, g * 3 - 0, g * 3 - 0);
        cx.fillStyle = 'rgba(160,100,255,.18)'; cx.fillRect(BX + (f.c - 1) * CS, BY + (f.r - 1) * CS, CS * 3, CS * 3);
        cx.globalAlpha = 1; return true;
      }
      if (f.k === 'puff') {
        if (age > 0.4) return false;
        cx.globalAlpha = 1 - age / 0.4;
        for (let i = 0; i < 5; i++) { const an = i * 1.256, d = 6 + age * 40; R(BX + f.c * CS + 20 + Math.cos(an) * d, BY + f.r * CS + 20 + Math.sin(an) * d, 5, 5, '#d8d0e8'); }
        cx.globalAlpha = 1; return true;
      }
      return false;
    });
    // timer
    cx.font = 'bold 13px fwnum, sans-serif'; cx.textAlign = 'right'; cx.fillStyle = '#000';
    cx.fillText(Math.max(0, Math.ceil(FW.FIGHT_TIME - B.t)) + 's', 361, 21); cx.fillStyle = '#ffe27a'; cx.fillText(Math.max(0, Math.ceil(FW.FIGHT_TIME - B.t)) + 's', 360, 20);
    if (B.done && F.endT > 1.0 && !F.finished) { F.finished = true; finishRound({ [F.idx]: { winner: B.winner, stars: B.stars, timeout: !!B.timeout } }); }
  }

  function finishRound(given) {
    const before = {}; G.players.forEach(P => { before[P.id] = P.hp; });
    const over = FW.playRound(G, G.pairs, given);
    const myRes = G.lastRound.find(x => x.a === 0);
    showResult(myRes, before, over);
  }
  function showResult(r, before, over) {
    const ov = $('ovRes');
    const won = r && r.res.winner === 0, lost = r && r.res.winner === 1;
    const dmg = before[0] - Math.max(0, me.hp) ;
    let h = '<div class="px box" style="top:170px;background:#241c36">';
    h += '<div style="text-align:center;font-size:34px;color:' + (won ? '#ffe27a' : lost ? '#ff8a7a' : '#cfc4e8') + ';text-shadow:0 3px 0 #000">' + (won ? L('win') : lost ? L('lose') : L('draw')) + '</div>';
    if (r && r.res.timeout) h += '<div style="text-align:center;color:#b8acd0;font-size:13px">' + L('timeUp') + '</div>';
    if (lost) h += '<div class="row" style="justify-content:center;margin-top:6px;font-size:17px">' + FW.icon('heart', 2) + L('hpLost') + ' <span class="n" style="color:#ff8a7a">−' + dmg + '</span> → <span class="n">' + Math.max(0, me.hp) + '</span></div>';
    if (!over && me.alive) {
      const inc = FW.income(me);
      h += '<div style="margin-top:12px;padding:8px;background:#1b1424;font-size:14px">' + L('income') + ': ' +
        '<span class="n" style="color:#ffd84a">+' + inc.total + '</span> <span style="color:#9a8eb8;font-size:12px">(' + L('base') + ' ' + inc.base +
        (inc.win ? ' · ' + L('win').replace('!', '') + ' +' + inc.win : '') + (inc.streak ? ' · ' + L('streak') + ' +' + inc.streak : '') + (inc.goblin ? ' · ' + raceName('goblin') + ' +1' : '') + ' · ' + L('interest') + ' +' + inc.interest + ')</span></div>';
    }
    // other fights
    h += '<div style="margin-top:10px;font-size:12px;color:#b8acd0">';
    G.lastRound.forEach(m => {
      if (m.a === 0 || m.b === null) return;
      const A = G.players[m.a], Bn = typeof m.b === 'string' ? L('ghost') : pname(G.players[m.b]);
      const w = m.res.winner;
      h += '<div>' + (w === 0 ? '<b style="color:#f3ead8">' + esc(A.name) + '</b>' : esc(A.name)) + ' vs ' + (w === 1 ? '<b style="color:#f3ead8">' + esc(Bn) + '</b>' : esc(Bn)) + '</div>';
    });
    h += '</div>';
    if (over || !me.alive) {
      h += '<div style="text-align:center;margin-top:12px;font-size:22px;color:#ffe27a">' + L('over') + ' · ' + L('place') + ' <span class="n">' + me.place + '</span>/8</div>';
      h += '<div class="px btn" data-act="new" style="position:relative;margin:12px auto 0;width:200px;height:48px;background:#c2402e;font-size:18px">' + L('again') + '</div>';
      h += '<div class="px btn" data-act="title" style="position:relative;margin:8px auto 0;width:200px;height:40px;background:#3a2f55;font-size:16px">' + L('title') + '</div>';
      try { localStorage.removeItem(SAVE); } catch (e) { /* ignore */ }
    } else h += '<div class="px btn" data-act="next" style="position:relative;margin:14px auto 0;width:200px;height:50px;background:#4fb05a;font-size:20px">' + L('next') + '</div>';
    h += '</div>';
    ov.innerHTML = h; ov.classList.add('on');
  }
  function nextRound() {
    $('ovRes').classList.remove('on');
    fight = null;
    FW.startPrep(G);
    save(); render();
  }

  // ---------- overlays
  function showInfo(un, at, team) {
    const u = un.u, cls = FW.cls(u), race = FW.race(u), B = FW.CLASSES[cls], m = FW.STAR_MULT[un.st];
    const sellable = at && !fight && team === 0;
    const beats = (FW.BEATS[cls] || []).map(c => FW.CLASS_NAME[c]).join(', ');
    let h = '<div class="px box" style="top:190px;background:#241c36">' +
      '<div class="row"><img src="' + FW.spriteURL(u, team) + '" style="width:84px;height:84px;image-rendering:pixelated;background:#2a2238;border:2px solid #0c0914">' +
      '<div><div style="font-size:20px">' + unitName(u) + '</div><div style="margin-top:2px">' + Array(un.st + 1).join('<img class="ic" src="' + FW.iconURL('star', 2) + '">') + '</div>' +
      '<div style="font-size:13px;color:#ffd84a">' + L('cost') + ' ' + FW.icon('coin', 1.5) + '<span class="n">' + FW.cost(u) + '</span></div></div></div>' +
      '<div style="display:grid;grid-template-columns:1fr 1fr 1fr;gap:4px;margin-top:10px;font-size:13px">' +
      [['hp', Math.round(B.hp * m)], ['atk', Math.round(B.atk * m)], ['aspd', B.aspd], ['rng', B.rng], ['arm', Math.round(B.arm * 100) + '%'], ['cost', FW.cost(u)]]
        .map(x => '<div style="background:#1b1424;padding:4px 6px">' + L(x[0]) + ' <span class="n" style="color:#fff2a8">' + x[1] + '</span></div>').join('') + '</div>' +
      '<div style="margin-top:8px;font-size:13px">' + L('ability') + ': ' + ABIL[cls][set.lang === 'en' ? 1 : 0] + '</div>' +
      '<div style="margin-top:4px;font-size:13px;color:#b8acd0">' + L('beats') + ': ' + beats + '</div>' +
      '<div style="margin-top:6px;font-size:12px;color:#9a8eb8">' + [cls, race].map(k => '<div><i style="display:inline-block;width:9px;height:9px;background:' + FW.TRAIT_COL[k] + ';border:2px solid #0c0914"></i> ' + traitName(k) + ' (2) ' + traitText(k, 1) + ' · (4) ' + traitText(k, 2) + '</div>').join('') + '</div>' +
      '<div class="row" style="margin-top:12px;justify-content:center">' +
      (sellable ? '<div class="px btn sbtn" data-act="sell" style="position:relative;width:130px;background:#8a2a25">' + L('sell') + ' ' + FW.icon('coin', 1.5) + '<span class="n">' + FW.sellValue(un) + '</span></div>' : '') +
      '<div class="px btn sbtn" data-act="closeInfo" style="position:relative;width:110px;background:#3a2f55">' + L('close') + '</div></div></div>';
    $('ovInfo').innerHTML = h; $('ovInfo').classList.add('on');
    $('ovInfo')._at = at;
  }
  function showTrait(k) {
    const n = FW.traitCounts(me)[k] || 0;
    let h = '<div class="px box" style="top:250px;background:#241c36"><div class="row" style="font-size:20px"><i style="display:inline-block;width:14px;height:14px;background:' + FW.TRAIT_COL[k] + ';border:2px solid #0c0914"></i>' + traitName(k) + ' <span class="n">' + n + '</span></div>' +
      [1, 2].map(t => '<div style="margin-top:8px;padding:6px;background:' + (n >= FW.TRAIT_T[t - 1] ? '#3a3058' : '#1b1424') + ';color:' + (n >= FW.TRAIT_T[t - 1] ? '#fff2a8' : '#8a7ea8') + '">(' + FW.TRAIT_T[t - 1] + ') ' + traitText(k, t) + '</div>').join('');
    const members = FW.RACES[k] ? FW.RACES[k].classes.map(c => k + ':' + c) : FW.RACE_IDS.filter(r => FW.RACES[r].classes.indexOf(k) >= 0).map(r => r + ':' + k);
    h += '<div style="margin-top:8px">' + members.map(u => '<img src="' + FW.spriteURL(u, 0) + '" style="width:44px;height:44px;image-rendering:pixelated">').join('') + '</div>';
    h += '<div class="px btn sbtn" data-act="closeInfo" style="position:relative;margin:10px auto 0;width:110px;background:#3a2f55">' + L('close') + '</div></div>';
    $('ovInfo').innerHTML = h; $('ovInfo').classList.add('on'); $('ovInfo')._at = null;
  }
  function showStand() {
    const list = G.players.slice().sort((a, b) => (b.alive - a.alive) || (b.hp - a.hp) || (a.place - b.place));
    let h = '<div class="px box" style="top:90px;background:#241c36"><div style="font-size:20px;margin-bottom:6px">' + FW.icon('crown', 2) + ' ' + L('stand') + '</div>';
    list.forEach((P, i) => {
      const units = FW.boardUnits(P).sort((a, b) => FW.cost(b.u) * b.st - FW.cost(a.u) * a.st).slice(0, 8);
      h += '<div class="stand ' + (P.human ? 'me ' : '') + (P.alive ? '' : 'dead') + '"><span class="n" style="width:16px">' + (P.alive ? i + 1 : P.place) + '</span>' +
        '<div style="width:74px;overflow:hidden">' + esc(pname(P)) + '</div>' +
        (P.alive ? '<div class="hpb"><i style="width:' + P.hp * 0.68 + 'px"></i></div><span class="n" style="width:26px;font-size:12px">' + P.hp + '</span>' : '<span style="width:100px;color:#ff8a7a">' + L('out') + '</span>') +
        '<span class="n" style="font-size:11px;color:#cfc4e8">Lv' + P.lv + '</span><div style="display:flex">' + units.map(un => '<img class="mini" src="' + FW.spriteURL(un.u, P.human ? 0 : 1) + '">').join('') + '</div></div>';
    });
    h += '<div class="px btn sbtn" data-act="closeStand" style="position:relative;margin:10px auto 0;width:110px;background:#3a2f55">' + L('close') + '</div></div>';
    $('ovStand').innerHTML = h; $('ovStand').classList.add('on');
  }

  // ---------- actions
  function act(a, el) {
    if (a === 'lang') { set.lang = set.lang === 'en' ? 'th' : 'en'; saveSet(); document.documentElement.lang = set.lang; showTitle(); return; }
    if (a === 'new') { newGame(); return; }
    if (a === 'cont') { const s = loadSave(); if (s) { G = s; if (G.phase === 'fight') G.phase = 'prep'; enterGame(); } return; }
    if (a === 'help') { $('helpBox').innerHTML = helpHTML(); $('helpBox').style.display = 'block'; return; }
    if (a === 'helpClose') { $('helpBox').style.display = 'none'; return; }
    if (a === 'title') { save(); showTitle(); return; }
    if (a === 'back') { if (fight || confirm(L('backQ'))) { if (fight) return; save(); showTitle(); } return; }
    if (a === 'stand') { showStand(); return; }
    if (a === 'closeStand') { $('ovStand').classList.remove('on'); return; }
    if (a === 'closeInfo') { $('ovInfo').classList.remove('on'); return; }
    if (a === 'next') { nextRound(); return; }
    if (a === 'speed') { fight.speed = fight.speed >= 4 ? 1 : fight.speed * 2; set.speed = fight.speed; saveSet(); render(); return; }
    if (a === 'skip') { if (fight) { let g = 0; while (!fight.b.done && g++ < 1000) fight.b.step(); fight.ev = fight.b.events.length; fight.fx = []; fight.endT = 0.6; } return; }
    if (fight) return;
    if (a === 'sell') { const at = $('ovInfo')._at; if (at) { const v = FW.sell(G, me, at); toast(L('sold') + ' ' + v); } $('ovInfo').classList.remove('on'); save(); render(); return; }
    if (a === 'reroll') { if (!FW.reroll(G, me)) toast(L('noGold')); save(); render(); return; }
    if (a === 'exp2') { if (!FW.buyExp(me, 2)) toast(L('noGold')); save(); render(); return; }
    if (a === 'expLv') { if (!FW.buyExp(me, FW.expToNext(me))) toast(L('noGold')); save(); render(); return; }
    if (a === 'manual') { me.auto = false; save(); render(); return; }
    if (a === 'auto') { me.auto = true; FW.aiTurn(G, me); save(); render(); return; }
    if (a === 'fight') { startFight(); return; }
  }
  function buyShop(i) {
    if (fight) return;
    const u = me.shop[i];
    if (!u) return;
    if (me.gold < FW.cost(u)) { toast(L('noGold')); return; }
    const r = FW.buy(G, me, i);
    if (!r) { toast(L('benchFull')); return; }
    if (r.merged.length) toast(L('merged') + ' ' + unitName(r.merged[r.merged.length - 1].u) + ' ' + '★'.repeat(r.merged[r.merged.length - 1].st));
    save(); render();
  }

  // ---------- input: tap / drag
  let down = null;
  function hitBoard(p) {
    const x = p.x - BOARD_L - BX, y = p.y - BOARD_T - BY;
    if (x < 0 || y < 0 || x >= CS * 8 || y >= CS * 8) return null;
    return { r: Math.floor(y / CS), c: Math.floor(x / CS) };
  }
  function hitBench(p) {
    for (let i = 0; i < FW.BENCH; i++) { const l = 12 + i * 46; if (p.x >= l - 2 && p.x < l + 44 && p.y >= 520 && p.y < 574) return i; }
    return -1;
  }
  function dropTarget(p) {
    const h = hitBoard(p);
    if (h) return FW.canPlaceRow(h.r) ? { k: FW.key(h.r, h.c) } : null;
    const b = hitBench(p); if (b >= 0) return { b: b };
    if (p.y >= 578 && p.y < 712) return { sell: 1 };
    return null;
  }
  stage.addEventListener('pointerdown', e => {
    const el = e.target.closest('[data-act],[data-shop],[data-trait]');
    if (el) {
      down = { el: el, x: e.clientX, y: e.clientY };
      return;
    }
    if (!$('game').classList.contains('on') || !G) return;
    const p = toStage(e);
    let from = null, un = null, team = 0;
    const h = hitBoard(p);
    if (h) {
      const k = FW.key(h.r, h.c);
      if (fight) {
        const u = fight.b.units.find(x => x.alive && x.r === h.r && x.c === h.c);
        if (u) { down = { info: { u: u.u, st: u.st }, team: u.side, x: e.clientX, y: e.clientY }; }
        return;
      }
      if (me.board[k]) { from = { k: k }; un = me.board[k]; }
      else {
        const o = opponent(); const ok = FW.key(7 - h.r, 7 - h.c);
        if (o && o.P.board[ok]) { down = { info: o.P.board[ok], team: 1, x: e.clientX, y: e.clientY }; return; }
      }
    } else {
      const b = hitBench(p);
      if (b >= 0 && me.bench[b]) { from = { b: b }; un = me.bench[b]; }
    }
    if (un) { down = { from: from, un: un, x: e.clientX, y: e.clientY, p0: p }; stage.setPointerCapture && stage.setPointerCapture(e.pointerId); }
  });
  stage.addEventListener('pointermove', e => {
    if (!down || !down.un || fight) return;
    const p = toStage(e);
    if (!dragging && Math.hypot(e.clientX - down.x, e.clientY - down.y) > 6) {
      dragging = { from: down.from, un: down.un };
      const d = $('drag'); d.src = FW.spriteURL(down.un.u, 0); d.style.display = 'block';
      if (down.from.b !== undefined) { const s = document.querySelector('[data-b="' + down.from.b + '"] img.u'); if (s) s.style.opacity = 0.25; }
    }
    if (dragging) {
      const d = $('drag'); d.style.left = (p.x - 24) + 'px'; d.style.top = (p.y - 40) + 'px';
      dragging.over = dropTarget(p);
      $('shop').style.outline = dragging.over && dragging.over.sell ? '3px solid #ff8a7a' : '';
    }
  });
  function endPointer(e) {
    const d = down; down = null;
    if (!d) return;
    const moved = Math.hypot(e.clientX - d.x, e.clientY - d.y) > 6;
    if (d.el) {
      if (moved && !d.el.dataset.shop) return;
      if (e.target.closest('[data-act],[data-shop],[data-trait]') !== d.el) return;
      if (d.el.dataset.act) act(d.el.dataset.act, d.el);
      else if (d.el.dataset.shop) buyShop(+d.el.dataset.shop);
      else if (d.el.dataset.trait) showTrait(d.el.dataset.trait);
      return;
    }
    if (d.info) { if (!moved) showInfo(d.info, null, d.team); return; }
    if (dragging) {
      const t = dragging.over, from = dragging.from;
      dragging = null; $('drag').style.display = 'none'; $('shop').style.outline = '';
      if (t && t.sell) { const v = FW.sell(G, me, from); toast(L('sold') + ' ' + v); }
      else if (t) { const r = FW.move(me, from, t); if (r === 'full') toast(L('full') + ' (' + me.lv + ')'); }
      save(); render();
      return;
    }
    if (!moved && d.un) showInfo(d.un, d.from, 0);
  }
  stage.addEventListener('pointerup', endPointer);
  stage.addEventListener('pointercancel', () => { down = null; if (dragging) { dragging = null; $('drag').style.display = 'none'; render(); } });
  // overlays close on backdrop tap
  ['ovInfo', 'ovStand'].forEach(id => $(id).addEventListener('pointerup', e => { if (e.target.id === id) $(id).classList.remove('on'); }));

  // ---------- main loop
  let last = performance.now();
  function loop(now) {
    const dt = Math.min(0.05, (now - last) / 1000); last = now;
    if (G && $('game').classList.contains('on')) {
      if (fight) drawFight(dt);
      else drawPrep();
    }
    requestAnimationFrame(loop);
  }
  requestAnimationFrame(loop);

  document.documentElement.lang = set.lang;
  showTitle();
  // test hooks
  window.__fw = { get G() { return G; }, set G(v) { G = v; }, act: act, render: render, newGame: newGame, buyShop: buyShop, enterGame: enterGame, get fight() { return fight; } };
})();
