/* v1.4 test: old save → ✨ spirits + coin refund + new gear slots · hearts HUD · choose ❤️ · bag tabs · pets without HP/MP (cooldown skills, special heal).
   NODE_PATH=$(npm root -g) node newgame/tools/test/spirit.js outDir   (~2 min) · fails on page errors or broken checks */
const { chromium } = require('playwright');
const { spawn } = require('child_process');
const path = require('path'), fs = require('fs');
const ROOT = path.resolve(__dirname, '../../..'), PORT = 8771, OUT = process.argv[2] || '/tmp/newgame_spirit';
fs.mkdirSync(OUT, { recursive: true });
const wait = ms => new Promise(r => setTimeout(r, ms));
(async () => {
  const srv = spawn('python3', ['-m', 'http.server', String(PORT), '--bind', '127.0.0.1'], { cwd: ROOT, stdio: 'ignore' });
  await wait(900);
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const errs = [], log = (...a) => console.log(...a);
  try {
    const pg = await b.newPage({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 1 });
    pg.setDefaultTimeout(90000); pg.on('pageerror', e => errs.push('PE ' + e.message)); pg.on('console', m => { if (m.type() === 'error' && !/accounts\.google/.test(m.text())) errs.push('CE ' + m.text()) });
    await pg.addInitScript(() => { if (sessionStorage.getItem('seeded')) return; sessionStorage.setItem('seeded', 1); localStorage.clear(); localStorage.setItem('ng_gfx', 'eco'); localStorage.setItem('ng_nozap', '1'); localStorage.setItem('ng_cam', 'tp');
      localStorage.setItem('ng_save_v3', JSON.stringify({ v: 3, profile: { name: 'ทดสอบ', guest: true }, story: { intro: 1, built: 1, slept: 1, howsif: 1, fishGiven: 1, boatFixed: 1, town: 1, sword: 1 }, quest: 7, avatar: { hair: 'pony', top: '#4a8ad8' }, has: { sword: 1, rod: 1 }, lv: 6, coin: 100, time: 600, bag: [{ id: 1, t: 'branchSword', r: 'R' }, { id: 2, t: 'barkArmor', r: 'B' }, { id: 3, t: 'stoneArmor', r: 'E' }], eq: { weapon: 1, armor: 2 }, nextItem: 4, potions: { hpS: 2, mpS: 1, antidote: 1 }, pets: [{ id: 'p1', kind: 'cat', name: 'มิว', rar: 'R', el: '💧', lv: 5, exp: 0, hp: 3, mp: 1 }], team: ['p1'], spirit: undefined })) });
    await pg.goto(`http://127.0.0.1:${PORT}/newgame/index.html`); await pg.waitForFunction(() => window.__ng, null, { timeout: 60000 }); await wait(2500);
    const E = (f, a) => pg.evaluate(f, a), N = f => E(f), shot = async n => { await pg.screenshot({ path: path.join(OUT, n + '.png') }); log('shot', n) };
    const closeAll = () => E(() => document.querySelectorAll('.ov').forEach(o => o.remove()));
    await closeAll();
    await wait(4000); await pg.waitForFunction(() => document.querySelector('.ov.pg'), null, { timeout: 12000 }).catch(() => 0); await wait(300); await closeAll();   /* the migration pops ✨ by itself ~8 s after load: let it come, then close it */
    const m0 = await N(() => { const N = window.__ng; return { sp: N.S.spirit, coin: N.S.coin, eq: N.S.eq, hearts: document.querySelectorAll('#hearts .hr').length, hp: N.S.hp, max: N.pStats().hp, bag: N.S.bag.map(b => b.id) } }); log('migrated', JSON.stringify(m0));
    if (!(m0.sp.free === 0 && m0.coin >= 850 + 150)) errs.push('old save: expected ✨ (v3.11: every quest gives one) — v5.90 turned into 🪙 150 each'); if (!(m0.coin >= 850)) errs.push('old save: no level refund'); if (!('sword' in m0.eq && 'shield' in m0.eq && !('weapon' in m0.eq) && m0.bag.includes(1) && m0.bag.includes(2))) errs.push('gear slots not migrated');   /* v5.88 gear above the migrated level waits in the bag */ if (m0.hearts !== Math.round(m0.max / 100)) errs.push(`expected ${Math.round(m0.max / 100)} hearts (1 ❤️ = 100 HP of level base + spirits), got ` + m0.hearts);
    await shot('01-hud-hearts');
    await E(() => { const N = window.__ng; N.S.spirit.free = 2; N.openSpirit(true) }); await wait(600); await shot('02-spirit'); const c0 = await N(() => window.__ng.S.coin); await pg.click('[data-sp="coin"]'); await wait(800);   /* v5.90 a new ✨ = 🪙 150 (❤️ grows in the 🌳 tree) */
    const c1 = await N(() => ({ coin: window.__ng.S.coin, free: window.__ng.S.spirit.free })); log('✨ → 🪙', JSON.stringify(c1)); if (c1.coin !== c0 + 300 || c1.free !== 0) errs.push('v5.90 ✨ ×2 should become 🪙 300');
    const h1 = await N(() => { const N = window.__ng; N.S.lv = Math.max(N.S.lv, 8); N.S.pts = Math.max(N.S.pts || 0, 21);   /* hp_t1 (lv1) → hp_t2 (🛡️ lv4 · the path) → hp_c3 (lv8) */  const m0 = N.pStats().hp; for (const id of ['hp_t1', 'hp_t1', 'hp_t1', 'hp_t2', 'hp_c3', 'hp_c3', 'hp_c3']) N.tsBuy(id); return N.pStats().hp - m0 }); log('tree ❤️', h1); if (h1 !== 90) errs.push('v5.90 ❤️ nodes in the tree should add +90 HP (got ' + h1 + ')');
    await closeAll(); await E(() => { window.__ng.S.hp = 47 }); await wait(800); await shot('03-hearts-hurt'); log('hearts html', await N(() => [...document.querySelectorAll('#hearts .hr')].map(h => h.style.getPropertyValue('--f')).join(' ')));
    for (const t of ['sword', 'shield', 'mats', 'food']) { await E(t => window.__ng.openBag(t), t); await wait(500); await shot('04-bag-' + t); await closeAll() }
    /* v1.4.1: pets leave alone what you haven't hit */
    await E(() => { const N = window.__ng, q = N.me; N.__calm = N.monSpawn('slime', q.x + 3, q.z - 2, { area: 'farm' }) }); await wait(5000);
    const calm = await N(() => { const m = window.__ng.__calm; return { hp: m.hp, max: m.T.hp, hit: !!m.hit } }); log('calm slime', JSON.stringify(calm)); if (calm.hp < calm.max) errs.push('pets attacked a monster the player had not hit');
    await E(() => { const N = window.__ng, m = N.__calm; if (N.mons.includes(m)) N.hurtMon(m, 999, 'dmg') }); await wait(500);
    /* v3.19 lock-on only while holding B (shield) */
    await E(() => { const N = window.__ng, q = N.me; N.PL.yaw = N.PL.yawT = 0; N.__foe = N.monSpawn('goblin', q.x - 3, q.z, { area: 'farm', aggro: true })   /* west: the farm fence is east of the spawn (v3.7) */; N.setGuard(true) }); await wait(2500);
    const lk = await N(() => { const N = window.__ng, m = N.__foe.A.root.position, q = N.me; let d = Math.atan2(m.x - q.x, m.z - q.z) - N.PL.yaw; d = Math.atan2(Math.sin(d), Math.cos(d)); return { lock: N.LOCK === N.__foe, off: +Math.abs(d).toFixed(2) } });
    log('lock-on', JSON.stringify(lk)); if (!lk.lock || lk.off > .5) errs.push('lock-on did not face the monster'); await shot('06b-lock'); await E(() => window.__ng.setGuard(false));
    /* v1.4.4 effects: sword arcs + sparks + boss bar */
    await E(() => { const N = window.__ng, m = N.__foe.A.root.position; N.placeMe(m.x - 1.6, m.z); N.S.en = null; N.__foe.T = Object.assign({}, N.__foe.T, { hp: 400 }); N.__foe.hp = 400 }); await wait(800);
    for (let i = 0; i < 3; i++) { await E(() => window.__ng.actA()); await wait(i === 2 ? 60 : 450) } await shot('06d-fx-slash');
    log('boss bar', await N(() => document.getElementById('boss').style.display + ' ' + document.getElementById('boss').textContent));
    await E(() => { const N = window.__ng; if (N.mons.includes(N.__foe)) N.hurtMon(N.__foe, 999, 'dmg') }); await wait(500);
    /* v1.4.3 debuffs: poison ticks ❤️ down · tap the icon = antidote · burn goes out in water */
    log('hp potions refunded', JSON.stringify(await N(() => ({ coin: window.__ng.S.coin, pot: window.__ng.S.potions }))));
    if (await N(() => window.__ng.S.potions.hpS)) errs.push('old HP potions were not removed');
    await E(() => { window.__ng.S.hp = 90; window.__ng.addDeb('poison') }); await wait(4000); await shot('06c-poison');
    const po = await N(() => ({ hp: window.__ng.S.hp, on: window.__ng.debOn('poison'), icons: document.querySelectorAll('#debs button').length })); log('poison', JSON.stringify(po)); if (!po.on || !(po.hp < 90) || !po.icons) errs.push('poison did not work');
    await E(() => document.querySelector('#debs [data-deb="poison"]').click()); await wait(500); const cured = await N(() => !window.__ng.debOn('poison')); log('antidote', cured); if (!cured) errs.push('tapping the poison icon did not cure it');
    await E(() => { const N = window.__ng; N.addDeb('burn'); N.placeMe(-6, 0) }); await wait(3000); const bo = await N(() => window.__ng.debOn('burn')); log('burn in water', bo, JSON.stringify(await N(() => window.__ng.envState())), await N(() => window.__ng.me.x)); if (bo) errs.push('water did not put the fire out');
    await E(() => window.__ng.placeMe(2, -4)); await wait(800); await closeAll();
    /* eating: animation, then ❤️ */
    await E(() => { const N = window.__ng; N.S.meals.salad = 2; N.S.hp = 50 }); await E(() => window.__ng.openBag('food')); await wait(600); await pg.click('.up2g [data-k*="salad"]'); await wait(600); await pg.click('.up2d [data-im="use"]');   /* v3.72 the slot menu: กิน · ยกเลิก */ await wait(700); await shot('07-eating'); await wait(2200);
    const ate = await N(() => ({ hp: window.__ng.S.hp, meals: window.__ng.S.meals.salad })); log('ate', JSON.stringify(ate)); if (!(ate.hp > 50 && ate.meals === 1)) errs.push('eating did not heal');
    /* drowning: energy gone in the water → sink, wash up nearby, −1 heart */
    const hp0 = await N(() => window.__ng.S.hp); await E(() => { const N = window.__ng; N.placeMe(-9, 0); N.S.en = .3; N.S.enB = 0; N.S.tired = false }); await wait(1200); await shot('08-drowning'); await wait(5000); await closeAll();
    const dr = await N(() => ({ x: window.__ng.me.x, swim: window.__ng.envState().swim, hp: window.__ng.S.hp })); log('drowned', JSON.stringify(dr), 'hp before', hp0); if (dr.swim || !(dr.hp < hp0)) errs.push('drowning did not wash the player up with −1 heart'); await shot('09-washed-up');
    /* pets: no HP/MP, skills on cooldown, the water pet gives ⚡ back (v3.97 ❤️ only from eating) */
    await E(() => { const N = window.__ng; N.S.hp = 40; const q = N.me; N.monSpawn('slime', q.x + 2.5, q.z + 1, { area: 'farm', aggro: true }) }); await wait(9000);
    await E(() => { const N = window.__ng; N.S.hp = 40; N.S.en = 10; N.S.tired = false; N.petSkill(N.S.pets.find(p => p.id === 'p1')) }); await wait(800);   /* v3.16 pets stay home: the team icon casts the skill */
    const pt = await N(() => { const N = window.__ng; return { cd: (N.PSK.p1 || 0) > Date.now(), hp: N.S.hp, en: N.S.en, petHp: N.S.pets[0].hp } }); log('pet', JSON.stringify(pt)); await shot('05-pet-fight');
    if (!pt.cd) errs.push('pet skill (heal) never cast'); if (pt.hp > 40) errs.push('v3.97 a pet must not give ❤️ back (eating only)'); if (!(pt.en > 10)) errs.push('v3.97 the water pet should give ⚡ back');
    await E(() => window.__ng.openPet ? 0 : 0); await E(() => document.querySelector('#team [data-pet]') && document.querySelector('#team [data-pet]').click()); await wait(600); await shot('06-pet-card'); await closeAll();
  } catch (e) { errs.push('X ' + e.stack) }
  await b.close(); srv.kill();
  if (errs.length) { console.log('ERRORS\n' + errs.join('\n')); process.exit(1) } console.log('no page errors');
})();
