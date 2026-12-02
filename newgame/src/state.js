/* Save state (localStorage) + derived stats. The player has no body: a profile, stats, equipment and the tools.
   The player has ⚡ energy (tools), not Mana. Pets have their own level / HP / Mana / Exp and grow by eating. */
import { DAY, SAVE_KEY, STARTERS, PLAYER_BASE, PLAYER_GROW, HEART, EN_STEP, PET_BASE, PET_GROW, PET_RAR_MUL, PET_LV_MAX, FORMS, ITEMS, WEAR, RAR_MUL, RAR_BONUS, KIND, OLD_ITEM, expNeed, COIN_PER_PET_H, BOAT_CAP, TEAM_MAX, BEAR, baseStat, LEVEL, BORDER, PETF, PET_EXP, gearAt, ABIL, ST, ST_NODES } from './data.js';

export let S = null;
export function fresh() {
  return {
    v: 3, created: Date.now(), profile: null,                // profile: { name, pic, sub, guest }
    story: {}, area: 'farm', shops: {},                      // story flags (intro, built, slept, howsif, fishGiven, boatFixed, town, sword, …) · where the camera is · repaired shops
    lv: 1, exp: 0, pts: 0, hp: null, en: null,               // player level · tree points (rules TBD) · current HP / ⚡ energy (null = full)
    coin: 2000, gem: 500,
    pets: STARTERS.map(p => ({ ...p, lv: 1, exp: 0, hp: null, mp: null, down: 0 })), team: STARTERS.slice(0, TEAM_MAX).map(p => p.id),
    tools: { sickle: 0, axe: 0, hammer: 0, rod: 0 }, has: { sword: false, rod: false, hoe: false },
    plots: {}, seeds: {},                                   // v1.0 farm: 'x,z' → { c: crop|null, t: planted at (ms) } · seed counts
    mats: {}, potions: { antidote: 1, mpS: 1 }, deb: {}, food: {}, fish: {},
    bag: [], eq: { sword: null, shield: null, bow: null }, clothes: { s_tank: 1, s_shorts: 1 }, wear: { head: null, body: 's_tank', legs: 's_shorts' }, wearV: 3, bagUpV: 1, arrows: 0, shrines: {}, nextItem: 1, itemV: 2,
    camps: {}, zones: {}, fog: '', bp: {}, wcamps: {}, builds: [], scrolls: {}, ride: null, spirit: { hp: 0, en: 0, free: 0 }, spiritV: 1, hpV: 1, lvV: 1, lost: [], lostF: [], ruins: {},     /* v1.2: blueprints owned · wild monster camps { seen, c: cleared, o: chest opened } */                                         // v0.9: discovered camps (warp) · visited zones · explored map cells
    time: DAY.first, ingr: {}, meals: {}, buff: null, ach: {},                // v0.6: game clock (minutes 0–1439) · cooking ingredients · cooked dishes · food buff · claimed achievements
    journal: { recipes: {}, mons: {}, gear: {}, sketch: {} },               // the notebook: discovered recipes · monsters seen/killed · gear collected · sketches drawn (images in localStorage ng_sk_<key>)
    cleared: {}, mon: null, jobs: {},                       // jobs: build/repair → finish time (ms)
    boat: { lv: 1, c: 0, t: Date.now() },                    // the vault works once the boat is repaired (story)
    cam: [-1, 0], stat: {}, quest: 0, clearCount: 0, monSeen: 0,
  };
}
/* v3.79 🛡️ the save is never lost silently: an unreadable save is kept aside (ng_save_bad_<time>) · the copy before the last write (…_prev) is tried next ·
   broken fields fall back to the defaults · unknown items are kept in S.lostItems (not deleted) · two tabs: the older one stops saving */
const PREV = SAVE_KEY + '_prev'; let NOSAVE = false, GEN = 0, warned = false;
export const saveOff = () => { NOSAVE = true };   /* the reset button: nothing writes the old game back while the page reloads */
function keepBad(raw, why) { try { localStorage.setItem('ng_save_bad_' + Date.now(), raw) } catch (e) { } try { console.warn('save kept aside:', why) } catch (e) { } }
function fromObj(o) {
  S = Object.assign(fresh(), o);
  const F = fresh();   /* a null / wrong-type field (a hand-edited or half-written save) → the default, never a crash */
  for (const k in F) { const d = F[k]; if (d && typeof d === 'object') { const v = S[k]; if (v == null || typeof v !== 'object' || Array.isArray(v) !== Array.isArray(d)) S[k] = d } }
  for (const k in F) if (typeof F[k] === 'number' && (typeof S[k] !== 'number' || !isFinite(S[k]))) S[k] = F[k];   /* v5.61 a null / NaN / text number → the default (QA: a broken dayN crashed the boot) */
  if (S.dayN < 0) S.dayN = 0; if (S.time < 0 || S.time >= 1440) S.time = ((S.time % 1440) + 1440) % 1440;
  if (!S.journal.recipes) S.journal = Object.assign(fresh().journal, S.journal);
  const lost = S.bag.filter(it => !it || !ITEMS[it.t]); if (lost.length) { S.lostItems = (S.lostItems || []).concat(lost); S.bag = S.bag.filter(it => it && ITEMS[it.t]) }   /* gear removed by an update: kept aside, not deleted */
  for (const sl in S.eq) if (S.eq[sl] != null && !S.bag.some(x => x.id === S.eq[sl])) S.eq[sl] = null;
  S.journal = Object.assign(fresh().journal, S.journal); if (o.time == null && o.story && o.story.slept) S.time = 8 * 60;
      if (S.eq && ('weapon' in S.eq || 'armor' in S.eq)) S.eq = { sword: S.eq.weapon || null, shield: S.eq.armor || null };   // v1.4 slots
      if (o.spiritV == null) S.spiritV = 0;
      if (!o.hpV) { if (typeof S.hp === 'number') S.hp = Math.round(S.hp * 5); S.hpV = 1 }   /* v5.87 1 ❤️ = 20 → 100 HP */
      if (!o.lvV) { S.lvMig = 1; S.lvV = 1 }   /* v5.88 the level comes back: main.js lvMigrate() sets level · points · unequips gear above it · rescales HP */
      for (const it of S.bag) if (it && it.br) { it.br = 0; it.d = itemStats(it).dur }   /* v5.88 (designer) no more durability: broken gear is whole again */
      if (!o.wearV) { S.wearV = 2; S.wear = S.wear || {}; let refund = 0;   /* v3.43 one outfit: legs pieces → coins · the outfit picked when you were made → a piece in the bag (worn) */
        for (const k of Object.keys(S.clothes || {})) if (WEAR[k] && WEAR[k].gone) { delete S.clothes[k]; if (k !== 'pants') refund += 150 } delete S.wear.legs; S.coin = (S.coin || 0) + refund;
        const lk = S.avatar && S.avatar.wear, it = { farmer: 'o_farmer', sailor: 'o_sailor', mage: 'o_mage', kimono: 'o_kimono', knight: 'a_knight', cape: 'o_cape', vest: 'tank', robe: 'coat' }[lk];
        if (it) { S.clothes = S.clothes || {}; S.clothes[it] = 1; if (!S.wear.body || S.wear.body === 'tunic') S.wear.body = it } if (S.avatar && lk) S.avatar.wear = 'traveler';
        S.wearMsg = refund || it ? [refund, it || ''] : null }
      if (!o.itemV) { for (const it of S.bag) { const T = ITEMS[it.t], old = OLD_ITEM[it.t], m = RAR_MUL[it.r] || 1;   // v2.0: keep old gear as strong as it was
          if (old) it.ba = Math.max(0, Math.round((T.slot === 'shield' ? old[1] : old[0]) * m) + (T.slot === 'shield' ? 0 : 8) - (T.slot === 'shield' ? T.def : T.atk));   /* +8 = the old bare-hand attack (12 → 4) */ else it.ba = it.ba || 0; it.bd = it.bd || 0; it.d = itemStats(it).dur }
        S.itemV = 2; S.needSword = !!(S.has && S.has.sword) }   // v1.4: old save → main.js gives the spirits for quests already done
    if ((S.wearV || 0) < 3) {   /* v3.87 head · body · legs: hats + face-wear share the head · every outfit you own gets its trousers · everyone gets the tank top + shorts · what you wore stays on */
    const W = S.wear || {}, C = S.clothes = S.clothes || {}; C.s_tank = 1; C.s_shorts = 1; for (const k of Object.keys(C)) if (WEAR['L_' + k]) C['L_' + k] = 1;
    const body = WEAR[W.body] ? W.body : 's_tank'; let legs = WEAR['L_' + body] ? 'L_' + body : 's_shorts'; if (S.avatar && S.avatar.bottom === 'skirt') { C.s_skirt = 1; legs = 's_skirt' }
    S.wear = { head: W.hat || W.head || null, body, legs }; S.wearV = 3 }
  if (!o.bagUpV) { S.bagUp = {}; S.bagUpV = 1 }   /* v5.89 (QA) bagUp = ป้ามัลลี's stages now: a bagUp left from before v3.72 (old upgrades, ignored since) must not give free slots */
  if (S.lastT > 1e6) { S.lastPlay = S.lastPlay || S.lastT; S.lastT = S.time }   /* v5.04.1 a save stamp once landed in lastT (the clock of the day/night cycle) and the dark cloud came every frame */
  GEN = S.gen || 0; return S }
function tryKey(k) { const raw = localStorage.getItem(k); if (!raw) return { raw: null }; let o = null; try { o = JSON.parse(raw) } catch (e) { return { raw, bad: 'json' } }
  if (!o || typeof o !== 'object' || o.v !== 3) return { raw, bad: 'version ' + (o && o.v) }; try { return { raw, S: fromObj(o) } } catch (e) { return { raw, bad: 'load ' + e.message } } }
export function load() {
  let r; try { r = tryKey(SAVE_KEY) } catch (e) { r = { bad: 'storage' } }
  if (r.S) return S;
  if (r.raw) { keepBad(r.raw, r.bad); const g = /"gen":(\d+)/.exec(r.raw); if (g) GEN = Math.max(GEN, +g[1]) }   /* the bad one is kept aside, so the next save may replace it */
  if (r.raw || r.bad) { try { const p = tryKey(PREV); if (p.S) { S.loadMsg = 'prev'; const g = r.raw && /"gen":(\d+)/.exec(r.raw); if (g) GEN = Math.max(GEN, +g[1]); return S } } catch (e) { } }   /* the copy from before the last write */
  const g0 = GEN; S = fresh(); if (r.raw) S.loadMsg = 'bad'; GEN = g0; return S;
}
export function save() { if (NOSAVE || !S) return false;
  try { const cur = localStorage.getItem(SAVE_KEY);
    if (cur) { const m = /"gen":(\d+)/.exec(cur); if (m && +m[1] > GEN) { if (!warned) { warned = true; window.dispatchEvent(new CustomEvent('ng-save', { detail: 'tab' })) } return false } localStorage.setItem(PREV, cur) }   /* another tab saved newer progress: do not write over it */
    S.gen = ++GEN; S.lastPlay = Date.now(); localStorage.setItem(SAVE_KEY, JSON.stringify(S)); return true }
  catch (e) { if (!warned) { warned = true; window.dispatchEvent(new CustomEvent('ng-save', { detail: 'full' })) } return false } }
export const bump = (k, n = 1) => { S.stat[k] = (S.stat[k] || 0) + n };

/* v2.0 an item = { id, t, r, ba (bonus atk / def), bd (bonus durability), d (durability left) } */
export function itemStats(it) { const T = ITEMS[it.t] || ITEMS.branch, sh = T.slot === 'shield', L = itemLv(it), g = gearAt(T, L);
  const m = 1 + (BORDER[it.r] || 0);   /* v5.89 the piece's own level × its border (⬜ +0 · 🟩 +10 · 🟦 +20 · 🟪 +35 · 🟨 +50%) · no +N · no ⭐ */
  return { atk: sh ? 0 : Math.round((g.atk || 0) * m), def: Math.round((g.def || 0) * m), hp: 0, dur: ((T.dur || 1) + (it.bd || 0)) * 3, lv: L } }
export const durLeft = it => itemStats(it).dur;   /* v5.88 (designer) no durability: always whole */
export const itemLv = it => (it && it.lv) || (ITEMS[it && it.t] || {}).lv || 1,   /* v5.89 each piece has its own level (new = the type's level · ⬆️ at the smith / tailor) */ lvLocked = it => !!it && !(ITEMS[it.t] || {}).tool && itemLv(it) > (S.lv || 1);   /* above your level: kept in the bag, can't be worn (tools: only their hit is locked) */
export function newItem(t, r = 'B') { const T = ITEMS[t], [A, Dr] = RAR_BONUS[r] || RAR_BONUS.B, R = ([a, b]) => a + Math.floor(Math.random() * (b - a + 1));
  const it = { id: S.nextItem++, t, r, ba: 0, bd: 0, lv: (T && T.lv) || 1 }; it.d = itemStats(it).dur; return it }   /* v5.88 the border (r) is the bonus · no rolled extra · v5.89 its own level (starts at the type's) */
/* v5.89 armour (wear) pieces: their own level + ability in S.wearX[k] = { lv, ab, lvC } (fashion: no level) */
export const wearLv = k => { const X = WEAR[k]; if (!X || !X.lv) return 0; return ((S.wearX || {})[k] || {}).lv || X.lv };
export const wearDef = k => { const X = WEAR[k]; if (!X || !X.def) return 0; return gearAt(X, wearLv(k)).def };
export const wearAb = k => ((S.wearX || {})[k] || {}).ab || null;
/* v5.89 🌈 armour abilities in effect: the shield (when a one-hander lets you hold it) + worn pieces · how many pieces carry ability k */
export function armAb(k) { let n = 0; for (const sl in S.wear || {}) { const w = S.wear[sl]; if (wearAb(w) === k && !(wearLv(w) > S.lv)) n++ }
  if (shieldOn()) { const s = S.bag.find(x => x.id === S.eq.shield); if (s && s.ab === k && !lvLocked(s)) n++ } return n }
export const armAbV = (k, f = 'k') => { const A = ABIL[k], n = armAb(k); return n && A ? Math.min(A.max || 1, n * (A[f] || 0)) : 0 };
/* the weapon in hand decides how you fight; two-handed weapons and spears put the shield on your back */
export const weaponOf = () => S.bag.find(x => x.id === S.eq.sword) || null;
export const kindOf = () => { const w = weaponOf(); return KIND[w ? ITEMS[w.t].kind : 'one'] };
export const shieldOn = () => kindOf().shield && !!S.eq.shield;
/* player = base + growth per level + equipment */
export function pStats() {
  const sp = S.spirit || { hp: 0, en: 0 }, B = baseStat(S.lv), s = { hp: B.hp + HEART * sp.hp, en: Math.round(PLAYER_BASE.en * (1 + EN_STEP * sp.en)), atk: B.atk, def: B.def };   // v5.88 base by level (same formula as monsters) + ❤️ spirits (until v5.90) + gear
  if (S.bearUntil > Date.now()) { s.atk += BEAR.buff; s.def += BEAR.buff }   /* v3.99 🐻 the bear's power */
  if (S.buff && S.buff.until > Date.now()) { s.atk += S.buff.atk || 0; s.def += S.buff.def || 0; s.hp += HEART * (S.buff.heart || 0) }   /* v2.6 💛 extra hearts while the meal lasts */
  for (const sl in S.wear || {}) { const w = S.wear[sl], W = WEAR[w]; if (W && W.def && !(wearLv(w) > S.lv)) s.def += wearDef(w) }   /* v3.43 armour · v5.89 its own level */
  for (const slot in S.eq) { if (slot === 'bow' || slot === 'shield' && !kindOf().shield) continue;   /* the bow only counts for arrows */ const it = S.bag.find(x => x.id === S.eq[slot]); if (it && !(itemLv(it) > S.lv)) { const st = itemStats(it); s.atk += st.atk; s.def += st.def } }   /* v5.88 a tool above your level hits like bare hands */
  { const h = armAbV('hardy'); if (h) s.hp += Math.round(B.hp * h) }   /* v5.89 🌈 ❤️ อึด */
  stApply(s);   /* v5.90 🌳 the skill tree: stat nodes + skills that raise ATK / DEF for a while */
  return s;
}
export function pHp() { const m = pStats().hp; if (S.hp == null || S.hp > m) S.hp = m; return S.hp }
export function pEn() { const m = pStats().en; if (S.en == null || S.en > m) S.en = m; return S.en }
/* pet = (base + growth per level) × rarity × form */
export const formOf = p => p.lv >= FORMS[2].lv ? 2 : p.lv >= FORMS[1].lv ? 1 : 0;
export function petStats(p) {   /* v5.88 (designer) the player's formula × 0.7 × rarity × form */
  const L = p.lv - 1, k = (PET_RAR_MUL[p.rar] || 1) * FORMS[formOf(p)].mul, r = v => Math.round(v * k), B = baseStat(p.lv), q = v => Math.round(v * k * PETF.k);
  return { hp: q(B.hp), mp: r(PET_BASE.mp + PET_GROW.mp * L), atk: q(B.atk), def: q(B.def) };
}
export function petHp(p) { const m = petStats(p).hp; if (p.hp == null || p.hp > m) p.hp = m; return p.hp }
export function petMp(p) { const m = petStats(p).mp; if (p.mp == null || p.mp > m) p.mp = m; return p.mp }

export function gainPlayerExp(n) { let up = 0; if (S.lv >= LEVEL.max) { S.exp = 0; return 0 } S.exp += Math.max(0, Math.round(n));   /* v5.88 +3 points a level · full ❤️ and ⚡ */
  while (S.lv < LEVEL.max && S.exp >= expNeed(S.lv)) { S.exp -= expNeed(S.lv); S.lv++; S.pts = (S.pts || 0) + LEVEL.pts; up++ } if (S.lv >= LEVEL.max) S.exp = 0; if (up) { S.hp = null; S.en = null; S.tired = false; pHp(); pEn() } return up }
export const petNeed = lv => Math.max(1, Math.round(expNeed(lv) * PET_EXP.need));
export const petCap = () => Math.min(PET_LV_MAX, PETF.max, S.lv || 1);
/* v5.91 (plan: เลเวลน้องไม่เกินผู้เล่น) a pet above your level waits at your level · its old level is kept in p.bank and comes back as you level up (never lost) */
export function petClamp(p) { const cap = petCap(); if (!(p.lv > cap)) return false; p.bank = Math.max(p.bank || 0, p.lv); p.lv = cap; p.exp = 0; p.hp = null; p.mp = null; return true }
export function petUnbank(p) { if (!(p.bank > p.lv)) { if (p.bank != null && p.bank <= p.lv) delete p.bank; return 0 } const cap = petCap(), lv0 = p.lv; p.lv = Math.max(p.lv, Math.min(p.bank, cap)); if (p.lv >= p.bank) delete p.bank; if (p.lv !== lv0) { p.hp = null; p.mp = null } return p.lv - lv0 }
/* returns { up: levels gained, evolved: true if the form changed } */
export function gainPetExp(p, n) {
  const f0 = formOf(p), cap = petCap(); let up = petUnbank(p); if (p.lv >= PET_LV_MAX) return { up, evolved: formOf(p) !== f0 };
  p.exp += n; while (p.lv < cap && p.exp >= petNeed(p.lv)) { p.exp -= petNeed(p.lv); p.lv++; up++ }   /* v5.88 never above the player: the Exp waits (up to one level's worth) */
  if (p.lv >= cap) p.exp = Math.min(p.exp, petNeed(p.lv) - 1); if (p.lv >= PET_LV_MAX) p.exp = 0; if (up) { p.hp = null; p.mp = null }
  return { up, evolved: formOf(p) !== f0 };
}

/* boat vault: every pet on the farm makes COIN_PER_PET_H an hour, even offline · stops at the cap · time only moves forward */
export function boatTick() {
  const B = S.boat, now = Date.now(); if (now < B.t) return B.c; if (!S.story.boatFixed) { B.t = now; return B.c }
  const h = (now - B.t) / 3600e3; B.t = now;
  B.c = Math.min(BOAT_CAP(B.lv), B.c + S.pets.length * COIN_PER_PET_H * h); return B.c;
}

/* ================= v5.90 🌳 skill tree state · S.st = { v, r: { nodeId: rank }, bonus, freeReset } · S.stB = timed skill buffs (Date.now() ms) ================= */
export const ST_BY = Object.fromEntries(ST_NODES.map(n => [n.id, n]));
export const stR = id => ((S && S.st && S.st.r) || {})[id] || 0;
export function stSum(kind) { let n = 0; const R = (S && S.st && S.st.r) || {}; for (const id in R) { const N = ST_BY[id]; if (N && N.k === 'stat' && N.s === kind) n += R[id] } return n }
/* a skill's level: 0 · 1 · 2 · 3 (Lv3 = the a / b pick) */
export function stLv(k) { const R = (S && S.st && S.st.r) || {}; return R[k + '_sk3a'] || R[k + '_sk3b'] ? 3 : R[k + '_sk2'] ? 2 : R[k + '_sk1'] ? 1 : 0 }
export const stPick = k => stR(k + '_sk3a') ? 'a' : stR(k + '_sk3b') ? 'b' : null;
/* the numbers in effect for skill k (Lv1 → Lv2 → the Lv3 pick on top) · null = not learned */
export function stFx(k) { const L = stLv(k), F = ST.fx[k]; if (!L || !F) return null; const o = Object.assign({ lv: L }, F[1]); if (L >= 2) Object.assign(o, F[2]); const p = stPick(k); if (p) Object.assign(o, F[p], { pick: p }); return o }
export function stApply(s) { if (!S || !S.st) return s; const F = ST.statFx;
  s.hp += F.hp.hp * stSum('hp'); s.atk += F.atk.atk * stSum('atk'); s.def += F.def.def * stSum('def'); s.en += F.en.en * stSum('en');
  const B = S.stB || {}, now = Date.now(); let ap = 0, dp = 0;
  if (B.b > now) { const x = stFx('b'); if (x) { ap += x.atk; dp += x.def } }                       /* 💥 power burst */
  if (B.ta > now) { const x = stFx('ta'); if (x) dp += x.def }                                       /* 📢 taunt */
  if (B.u3 > now) { const x = stFx('u'); if (x && x.def) dp += x.def }                               /* 🌳 ✨ after a revive */
  if (B.bl && B.bl.length) { const x = stFx('bl'); if (x && x.atk) ap += x.atk * B.bl.filter(t => t > now).length }   /* 🩸 🔥 stacks */
  const g = stSum('grit'); if (g && typeof S.hp === 'number' && S.hp < s.hp * F.grit.under) dp += F.grit.grit * g;   /* 🧱 */
  if (ap) s.atk = Math.round(s.atk * (1 + ap)); if (dp) s.def = Math.round(s.def * (1 + dp)); return s }
