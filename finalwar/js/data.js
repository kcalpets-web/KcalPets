// Final War — game data (numbers live in docs/SPEC.md; keep both in step)
(function () {
  'use strict';
  const FW = window.FW = window.FW || {};
  FW.VER = '0.1';

  // ---- classes (stats are ★1) · rng/aspd: cells / attacks per second · mv: seconds per cell
  FW.CLASSES = {
    knight:    { cost: 1, hp: 600,  atk: 50,  aspd: 0.8,  rng: 1, arm: 0.20, mv: 0.6 },
    archer:    { cost: 1, hp: 450,  atk: 70,  aspd: 0.75, rng: 4, arm: 0.00, mv: 0.6 },
    defender:  { cost: 2, hp: 1400, atk: 50,  aspd: 0.6,  rng: 1, arm: 0.35, mv: 0.8 },
    berserker: { cost: 2, hp: 850,  atk: 60,  aspd: 0.8,  rng: 1, arm: 0.10, mv: 0.6 },
    mage:      { cost: 3, hp: 650,  atk: 130, aspd: 0.5,  rng: 3, arm: 0.00, mv: 0.6 },
    assassin:  { cost: 3, hp: 700,  atk: 110, aspd: 1.0,  rng: 1, arm: 0.05, mv: 0.4 },
  };
  FW.CLASS_IDS = ['knight', 'archer', 'defender', 'berserker', 'mage', 'assassin'];
  FW.CLASS_NAME = { knight: 'Knight', archer: 'Archer', defender: 'Defender', berserker: 'Berserker', mage: 'Mage', assassin: 'Assassin' };

  // counter cycle: attacker → classes it beats (+25%)
  FW.BEATS = {
    assassin: ['archer', 'mage'],
    archer: ['berserker', 'knight'], mage: ['berserker', 'knight'],
    berserker: ['defender'], knight: ['defender'],
    defender: ['assassin'],
  };
  FW.COUNTER_MULT = 1.25;

  // ---- races · each race has 4 classes (24 units)
  FW.RACES = {
    human:  { th: 'มนุษย์', en: 'Human',  classes: ['knight', 'archer', 'mage', 'defender'] },
    elf:    { th: 'เอลฟ์', en: 'Elf',     classes: ['knight', 'archer', 'mage', 'assassin'] },
    orc:    { th: 'ออร์ค', en: 'Orc',     classes: ['knight', 'defender', 'berserker', 'assassin'] },
    undead: { th: 'อันเดด', en: 'Undead', classes: ['knight', 'mage', 'berserker', 'assassin'] },
    beast:  { th: 'บีสต์', en: 'Beast',   classes: ['archer', 'defender', 'berserker', 'assassin'] },
    goblin: { th: 'ก็อบลิน', en: 'Goblin', classes: ['archer', 'mage', 'defender', 'berserker'] },
  };
  FW.RACE_IDS = ['human', 'elf', 'orc', 'undead', 'beast', 'goblin'];

  FW.UNITS = [];               // 'race:class'
  FW.RACE_IDS.forEach(r => FW.RACES[r].classes.forEach(c => FW.UNITS.push(r + ':' + c)));

  // ---- traits (2 / 4 on board · a merged unit counts once)
  FW.TRAIT_T = [2, 4];
  FW.TRAITS = {
    knight:    { v: [0.15, 0.35], th: 'เกราะ +{v}% (Knight)', en: 'Armor +{v}% (Knights)' },
    archer:    { v: [0.20, 0.50], th: 'ความเร็วตี +{v}% (Archer)', en: 'Attack speed +{v}% (Archers)' },
    defender:  { v: [0.10, 0.20], th: 'เกราะ +{v}% ทั้งทีม', en: 'Armor +{v}% (whole team)' },
    berserker: { v: [0.15, 0.30], th: 'ดูดเลือด {v}% (Berserker)', en: 'Lifesteal {v}% (Berserkers)' },
    mage:      { v: [0.20, 0.50], th: 'ดาเมจเวทย์ +{v}% (Mage)', en: 'Magic damage +{v}% (Mages)' },
    assassin:  { v: [0.20, 0.40], th: 'คริ {v}% ×2 (Assassin)', en: 'Crit {v}% ×2 (Assassins)' },
    human:  { v: [0.10, 0.25], th: 'ATK +{v}% (มนุษย์)', en: 'ATK +{v}% (Humans)' },
    elf:    { v: [0.15, 0.30], th: 'หลบหลีก {v}% (เอลฟ์)', en: 'Dodge {v}% (Elves)' },
    orc:    { v: [0.15, 0.30], th: 'HP +{v}% (ออร์ค)', en: 'HP +{v}% (Orcs)' },
    undead: { v: [0.10, 0.25], th: 'เกราะศัตรู −{v}%', en: 'Enemy armor −{v}%' },
    beast:  { v: [0.02, 0.04], th: 'ฟื้น HP {v}%/วิ (บีสต์)', en: 'Regen {v}% HP/s (Beasts)' },
    goblin: { v: [1, 1], th: ['ชนะรอบ +1 เหรียญ', 'Reroll 1 เหรียญเสมอ'], en: ['Win a round +1 coin', 'Reroll always 1 coin'] },
  };

  FW.STAR_MULT = [0, 1, 1.8, 3.2];
  FW.POOL_N = { 1: 20, 2: 15, 3: 10 };

  // ---- player progression
  FW.MAX_LV = 8;
  FW.EXP_NEXT = [0, 4, 8, 16, 32, 64, 128, 256];   // index = current level
  FW.EXP_PER_ROUND = 4;
  FW.EXP_MIN_BUY = 2;
  FW.BASE_INCOME = 5;
  FW.WIN_BONUS = 1;
  FW.STREAK_BONUS = 2;          // win/loss streak of 2+
  FW.INTEREST_STEP = 10;
  FW.INTEREST_MAX = 5;
  FW.REROLL = [1, 2];           // first reroll each round, then always
  FW.START_GOLD = 5;
  FW.START_HP = 100;
  FW.PLAYERS = 8;
  FW.SHOP_SLOTS = 5;
  FW.BENCH = 8;
  FW.BOARD = 8;
  FW.PLACE_ROWS = [5, 6, 7];    // rows a player may place on (0 = top)
  FW.FIGHT_TIME = 30;           // seconds

  // shop odds by player level → [1🪙, 2🪙, 3🪙] (%)  · proposal, see SPEC
  FW.ODDS = [null,
    [100, 0, 0], [80, 20, 0], [65, 30, 5], [55, 35, 10],
    [45, 38, 17], [35, 40, 25], [28, 40, 32], [20, 40, 40]];

  FW.AI_NAMES = ['Brakka', 'Sylwen', 'Mortis', 'Fenrok', 'Grizzle', 'Aldric', 'Vexa', 'Torvin', 'Nyra', 'Krull'];
})();
