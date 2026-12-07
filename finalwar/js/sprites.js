// Final War — pixel sprites (6 class bodies × 6 race looks × 2 teams) and pixel icons
(function () {
  'use strict';
  const FW = window.FW;
  const P = { k: '#1b1424', g: '#c3ccd6', G: '#7b8796', s: '#f2c9a0', S: '#c98f68', b: '#3d6fd1', B: '#263f88', r: '#d24a3c', R: '#8a2a25', y: '#f2c14e', Y: '#b07a1c', w: '#eef3f8', h: '#7a4a2a', d: '#3a2a20', p: '#8a4fd1', P: '#4e2a86', n: '#55b05e', N: '#2d6b3a', o: '#e0782f', x: '#3a3550', X: '#24202f', c: '#8ff0ff', m: '#a35a3a', e: '#ffffff', E: '#ffffff' };
  FW.PAL = P;

  const BODY = {
    knight: ['....kkkk....', '...kggggk...', '..kgGggGgk..', '..kgkkkkgk.k', '..kgseesgkkw', '...kgggGk.kw', '..kbbybbbk.w', '.kgbbybbbgkh', '.kskbbbbksky', '..kBbbbbBk..', '..kgk..kgk..', '..kdk..kdk..'],
    archer: ['....kkkk..h.', '...kNnnNk.hk', '..kNnnnnNkh.', '..kNseesNk.h', '..kNssssNk.h', '...kNNNNk..h', '..knnynnnk.h', '.ksknnynnkkh', '..kNnnnnNkh.', '..kNNkkNNk..', '..kmk..kmk..', '..kdk..kdk..'],
    mage: ['.....kk.....', '....kPPk....', '...kPpPPk..c', '..kPpPPPPk.k', '.kPPPPPPPPkh', '..kseessk..h', '..kpPyyPpk.h', '.kspPPPPpskh', '..kpPppPpk.h', '..kPpppppPkh', '.kPPPPPPPPk.', '..kkkkkkkk..'],
    berserker: ['..kkk..kkk..', '...kgkkgk...', '..kmmmmmmk..', '..kmeSSemk.k', '..kSsssssSkkg', '..kSmrrmSkgG', '.kSSkRRkSSkh', 'kSSkRRRRkSSk', '.kkRRrrRRkh.', '..kRRRRRRk..', '..kmk..kmk..', '..kdk..kdk..'],
    assassin: ['....kkkk....', '...kxxxxk...', '..kxXXXXxk..', '..kxkEEkxk..', '..kxXsXXxk..', '...kxxxxk...', '..kXxxxxXk..', '.kwkXrrXkwk.', '.kgkXXXXkgk.', '..kXXxxXXk..', '..kxk..kxk..', '..kXk..kXk..'],
    defender: ['...kkkkkk...', '..kYyyyyYk..', '.kYykkkkyYk.', '.kYkseeskYk.', 'kkkYyyyyYk..', 'kyYkkkkkkYk.', 'kyyYkyyykYk.', 'kyrrykyYYYk.', 'kyyYkyyykYk.', 'kyYkYYYYkk..', 'kkk.kYkYk...', '....kdkdk...'],
  };
  // berserker row 4 is 13 wide in the source art — trim to 12
  BODY.berserker[4] = '..kSsssssSkk';

  const RACE_LOOK = {
    human: { s: '#f2c9a0', S: '#c98f68', e: '#ffffff' },
    elf: { s: '#f8dcc0', S: '#d4a07c', e: '#9fffd0', ears: 'elf' },
    orc: { s: '#7cb55a', S: '#4f8a3a', e: '#ffd84a', tusk: 1 },
    undead: { s: '#b9c7b4', S: '#7f9488', e: '#ff4a4a' },
    beast: { s: '#b07a48', S: '#7a4f2a', e: '#ffd84a', ears: 'beast' },
    goblin: { s: '#a8c84a', S: '#6e8f2a', e: '#ffea70', ears: 'goblin' },
  };
  // enemy cloth recolor (red team)
  const RED = { b: '#c23a3a', B: '#7a1f22', n: '#c25a3a', N: '#7a3022', p: '#c2485a', P: '#6e2033', g: '#d6b8b8', G: '#8f6a70', y: '#e0a04e', Y: '#9a5a1c', x: '#5a3040', X: '#3a1c28' };

  // build a 14×14 colour grid for race+class+team
  function grid(cls, race, team) {
    const src = BODY[cls], look = RACE_LOOK[race];
    const g = [];
    for (let j = 0; j < 14; j++) g.push(new Array(14).fill(null));
    for (let j = 0; j < 12; j++) for (let i = 0; i < 12; i++) {
      const ch = src[j][i];
      if (!ch || ch === '.') continue;
      let col = P[ch];
      if (ch === 's' || ch === 'S' || ch === 'e' || ch === 'E') col = ch === 'E' ? look.e : look[ch];
      if (team === 1 && RED[ch]) col = RED[ch];
      g[j + 2][i + 1] = col;
    }
    // face row = first row with eyes
    let fr = -1;
    for (let j = 0; j < 12 && fr < 0; j++) if (/[eE]/.test(src[j])) fr = j + 2;
    const rowSpan = j => { let l = -1, r = -1; for (let i = 0; i < 14; i++) if (g[j][i]) { if (l < 0) l = i; r = i; } return [l, r]; };
    const put = (j, i, c) => { if (j >= 0 && j < 14 && i >= 0 && i < 14 && !g[j][i]) g[j][i] = c; };
    if (look.ears === 'elf' && fr > 0) {
      const [l, r] = rowSpan(fr);
      put(fr - 1, l - 1, P.k); put(fr, l - 1, look.s); put(fr + 1, l - 1, P.k);
      put(fr - 1, r + 1, P.k); put(fr, r + 1, look.s); put(fr + 1, r + 1, P.k);
    }
    if (look.ears === 'goblin' && fr > 0) {
      const [l, r] = rowSpan(fr);
      [[fr - 1, l - 2, P.k], [fr, l - 2, look.s], [fr, l - 1, look.s], [fr + 1, l - 1, P.k], [fr - 1, l - 1, P.k],
       [fr - 1, r + 2, P.k], [fr, r + 2, look.s], [fr, r + 1, look.s], [fr + 1, r + 1, P.k], [fr - 1, r + 1, P.k]].forEach(a => put(a[0], a[1], a[2]));
    }
    if (look.ears === 'beast') {
      let t = 0; while (t < 14 && rowSpan(t)[0] < 0) t++;
      const [l, r] = rowSpan(t);
      put(t - 1, l, P.k); put(t - 1, r, P.k); put(t - 2, l, P.k); put(t - 2, r, P.k);
      put(t - 1, l + 1, look.S); put(t - 1, r - 1, look.S);
    }
    if (look.tusk && fr > 0) {
      [...src[fr - 2]].forEach((ch, i) => { if ((ch === 'e' || ch === 'E') && g[fr + 1][i + 1]) g[fr + 1][i + 1] = '#fff6e0'; });
    }
    return g;
  }

  const cache = {};
  // returns a 14×14 canvas · draw it scaled with smoothing off
  FW.sprite = function (u, team) {
    const key = u + '|' + (team | 0);
    if (cache[key]) return cache[key];
    const cv = document.createElement('canvas'); cv.width = cv.height = 14;
    const x = cv.getContext('2d');
    const g = grid(FW.cls(u), FW.race(u), team | 0);
    for (let j = 0; j < 14; j++) for (let i = 0; i < 14; i++) if (g[j][i]) { x.fillStyle = g[j][i]; x.fillRect(i, j, 1, 1); }
    return (cache[key] = cv);
  };
  FW.spriteURL = function (u, team) {
    const key = 'url|' + u + '|' + (team | 0);
    return cache[key] || (cache[key] = FW.sprite(u, team).toDataURL());
  };

  // ---------- pixel icons (8×8 unless noted)
  const ICONS = {
    coin: ['..kkkk..', '.kyyyyk.', 'kyyeYyyk', 'kyyYyyYk', 'kyyYyyYk', 'kyyyYYyk', '.kYyyYk.', '..kkkk..'],
    heart: ['.kk..kk.', 'krrkkrrk', 'krerrrrk', 'krrrrrrk', '.krrrrk.', '..krrk..', '...kk...', '........'],
    star: ['...k....', '..kyk...', 'kkyyykk.', '.kyyyk..', 'kyk.kyk.', 'k.....k.', '........', '........'],
    sword: ['......kk', '....kwwk', '...kwwk.', '.kkwwk..', 'kyykk...', '.kyk....', 'kkyk....', '........'],
    back: ['........', '...k....', '..kk....', '.kkkkkkk', '.kkkkkkk', '..kk....', '...k....', '........'],
    reroll: ['..kkkk..', '.k....kk', 'k....kkk', 'k.......', '.......k', 'kkk....k', 'kk....k.', '..kkkk..'],
    up: ['...kk...', '..kcck..', '.kcccck.', 'kkkcckkk', '..kcck..', '..kcck..', '..kkkk..', '........'],
    crown: ['........', 'k..k..k.', 'kk.k.kk.', 'kyykyyk.', 'kyyyyyk.', 'kyryryk.', 'kkkkkkk.', '........'],
    people: ['.kk..kk.', 'kssk.ksk', 'kssk.ksk', '.kk..kk.', 'kbbkkbbk', 'kbbkkbbk', 'kbbkkbbk', '........'],
    auto: ['..kkkk..', '.kcccck.', 'kcckkcck', 'kckcckck', 'kckcckck', 'kcckkcck', '.kcccck.', '..kkkk..'],
    hand: ['...k....', '..kwk...', '..kwkkk.', '..kwwwwk', 'kkkwwwwk', 'kwkwwwwk', '.kwwwwk.', '..kkkk..'],
    skull: ['.kkkkk..', 'kwwwwwk.', 'kwkwkwk.', 'kwwwwwk.', '.kwkwk..', '.kkkkk..', '........', '........'],
    speed: ['........', 'k..k....', 'kk.kk...', 'kkkkkk..', 'kk.kk...', 'k..k....', '........', '........'],
    info: ['..kkkk..', '.kwwwwk.', 'kwwkkwwk', 'kwwwwwwk', 'kwwkkwwk', 'kwwkkwwk', '.kwwwwk.', '..kkkk..'],
  };
  FW.iconURL = function (name, sc) {
    sc = sc || 3;
    const key = 'ic|' + name + '|' + sc;
    if (cache[key]) return cache[key];
    const m = ICONS[name], cv = document.createElement('canvas');
    cv.width = m[0].length * sc; cv.height = m.length * sc;
    const x = cv.getContext('2d');
    m.forEach((row, j) => [...row].forEach((ch, i) => { if (ch !== '.') { x.fillStyle = P[ch]; x.fillRect(i * sc, j * sc, sc, sc); } }));
    return (cache[key] = cv.toDataURL());
  };
  FW.icon = (name, sc, cls) => '<img class="ic ' + (cls || '') + '" src="' + FW.iconURL(name, sc) + '" alt="">';

  // trait badge colours
  FW.TRAIT_COL = { knight: '#9aa8b8', archer: '#55b05e', defender: '#e0b040', berserker: '#d24a3c', mage: '#8a4fd1', assassin: '#5a5a7a',
    human: '#f2c9a0', elf: '#9fffd0', orc: '#7cb55a', undead: '#b9c7b4', beast: '#b07a48', goblin: '#a8c84a' };
})();
