// v5.89 mock pages (loadout · bag shop · smith level / reforge / ability) — mock only, no game code
// run: NODE_PATH=$(npm root -g) node newgame/tools/art/plan/v589-mocks.js [name…] → <name>.png (390×844 @2x) in this folder
// numbers proposed here are written in v589-numbers.md (same folder)
const { chromium } = require('playwright'), fs = require('fs'), path = require('path');
const DIR = __dirname, uri = (f, t) => `data:${t};base64,` + fs.readFileSync(f).toString('base64');
const HUD = uri(path.join(DIR, 'hud-base.png'), 'image/png');
const BOW = uri(path.join(DIR, '../../../assets/icons/1f3f9.svg'), 'image/svg+xml');
const MALLEE = (fs.readFileSync(path.join(DIR, 'bagshop-mock.html'), 'utf8').match(/<svg viewBox="0 0 66 66"[\s\S]*?<\/svg>/) || [''])[0];
// the game: system emoji, only the bow is its own drawing (src/noto.js OWN)
const E = s => s === '🏹' ? `<img class="emo" src="${BOW}">` : s;
const HIDE = '🟫', CLOTH = '🧵';

const CSS = `
:root{--ink:#2a2030;--paper:#fff8ee;--soft:#f1e6d4;--mut:#7a6a58;--g:#a8adb8;--gr:#3fae5a;--bl:#3d8cf0;--pu:#a456f0;--go:#f0b020;--red:#d9443a;--grn:#3fae6a}
*{box-sizing:border-box}
body{margin:0;width:390px;height:844px;overflow:hidden;position:relative;font-family:'Noto Sans Thai',system-ui,sans-serif;color:var(--ink)}
img.emo{width:1.1em;height:1.1em;vertical-align:-.16em}
.bg{position:absolute;inset:-20px;background:url(${HUD}) 20px 20px/390px 844px;filter:blur(7px) brightness(.6)}
.hud{position:absolute;inset:0;background:url(${HUD}) 0 0/390px 844px}
.hd{position:absolute;left:14px;right:14px;top:10px;display:flex;align-items:center;gap:10px}
.back{width:44px;height:44px;border-radius:13px;border:3px solid #fffa;background:#ffffff22;display:grid;place-items:center;color:#fff;font:900 22px system-ui;flex-shrink:0}
.hd h2{margin:0;flex:1;font:900 18px 'Noto Sans Thai';color:#fff;text-shadow:0 1px 2px #0008;white-space:nowrap}
.coin{background:var(--paper);border:2px solid var(--ink);border-radius:12px;padding:1px 9px;font:900 12.5px system-ui;white-space:nowrap}
/* gamepad (as docs/art/v588-stats.png) */
.dp{position:absolute;width:48px;height:48px;border-radius:11px;background:#fff8ec;border:4px solid var(--ink);display:grid;place-items:center;font:900 20px system-ui;box-shadow:0 4px 0 #0005}
.ab{position:absolute;border-radius:50%;display:grid;place-items:center;font:900 30px system-ui;color:#fff;border:4px solid var(--ink);box-shadow:0 4px 0 #0005}
.abl{position:absolute;font:800 12px 'Noto Sans Thai';color:#fff;text-shadow:0 1px 2px #000;transform:translateX(-50%)}
/* cards */
.card{background:var(--paper);border:3px solid var(--ink);border-radius:18px;box-shadow:0 3px 0 #0004}
.it{position:relative;background:#fff;border:4px solid var(--c);border-radius:14px;text-align:center;display:flex;flex-direction:column;align-items:center;justify-content:center}
.it .ic{font-size:26px;line-height:1.1}.it .n{font:800 10.5px/1.25 'Noto Sans Thai';white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:100%;padding:0 2px}
.lv{display:inline-block;font:900 10px system-ui;background:#eef2f6;border-radius:8px;padding:0 5px;margin-top:1px;white-space:nowrap}
.lv.lk{background:#fde4e2;color:var(--red)}.lv.mx{background:#fff0c0;color:#a07000}
.ab2{position:absolute;top:-8px;right:-7px;background:#fff;border-radius:10px;border:2px solid #0002;font-size:12px;line-height:1.2;padding:0 2px}
.num{position:absolute;left:3px;top:0;font:900 10px system-ui;color:#6a5a60}
.g{--c:var(--g)}.gr{--c:var(--gr)}.bl{--c:var(--bl)}.pu{--c:var(--pu)}.go{--c:var(--go)}
.it.on{box-shadow:0 0 0 3px #ffd23f;background:#fffbe6}
.it.emp{border:3px dashed #b8a890;background:#f6efe2;color:#8a7a68}.it.emp .ic{font:900 20px system-ui}
.tag.tl{bottom:auto;top:-9px;left:-5px;transform:none;font-size:9px;padding:0 4px}
.it.sel{outline:3px solid #ffd23f;outline-offset:2px}
.it.lock{opacity:.55;filter:grayscale(.5)}
.tag{position:absolute;bottom:-9px;left:50%;transform:translateX(-50%);font:900 9.5px 'Noto Sans Thai';background:#ffd23f;border:2px solid var(--ink);border-radius:8px;padding:0 5px;white-space:nowrap}
.ch{display:inline-block;border:2px solid #9ad0a0;background:#eef9ee;border-radius:11px;padding:1px 8px;font:800 12px 'Noto Sans Thai';white-space:nowrap}
.ch.bad{border-color:#f0a8a0;background:#fdeeee;color:#a02a20}.ch.n{border-color:#d8c8b0;background:#fff}
.big{height:44px;border-radius:14px;border:3px solid var(--ink);background:var(--grn);color:#fff;font:900 16px 'Noto Sans Thai';display:grid;place-items:center;box-shadow:0 4px 0 #0004}
.big.off{background:#c9beb0;color:#fff}.big.or{background:#f08a30}
.small{font:700 11px/1.45 'Noto Sans Thai';color:var(--mut)}
/* side tabs (bag / smith) */
.tabs{position:absolute;left:10px;top:66px;width:64px;display:flex;flex-direction:column;gap:6px}
.tb{position:relative;height:50px;border-radius:13px;background:var(--paper);border:2px solid #0003;display:flex;flex-direction:column;align-items:center;justify-content:center;font:800 9.5px/1.2 'Noto Sans Thai';text-align:center}
.tb .e{font-size:17px;line-height:1.1}.tb small{font:800 9px system-ui;color:var(--mut)}
.tb.on{background:#ffd23f;border:3px solid var(--ink)}.tb.on small{color:var(--ink)}
.tb .nw{position:absolute;right:-7px;top:-6px;background:var(--red);color:#fff;font:900 8.5px 'Noto Sans Thai';border-radius:8px;padding:0 4px;border:2px solid #fff}
.main{position:absolute;left:84px;right:10px;top:66px}
.mh{display:flex;align-items:center;gap:6px;color:#fff;font:800 13px 'Noto Sans Thai';text-shadow:0 1px 2px #0008;margin-bottom:6px;white-space:nowrap}
.pill{background:var(--paper);color:var(--ink);text-shadow:none;border:2px solid var(--ink);border-radius:10px;padding:0 7px;font:900 11.5px 'Noto Sans Thai'}
`;
const PAD = `
<div class="dp" style="left:68px;top:666px">▲</div><div class="dp" style="left:16px;top:716px">◀</div><div class="dp" style="left:121px;top:716px">▶</div><div class="dp" style="left:68px;top:771px">▼</div>
<div class="ab" style="left:318px;top:692px;width:56px;height:56px;background:#3fae6a">A</div><div class="abl" style="left:346px;top:752px">เลือก</div>
<div class="ab" style="left:254px;top:762px;width:52px;height:52px;background:#7a7570;color:#cfc9c2;border-color:#4a4448;font-size:26px">B</div><div class="abl" style="left:280px;top:818px;color:#ddd">กลับ</div>`;
const page = (title, body) => `<!doctype html><html lang="th"><head><meta charset="utf-8"><title>${title}</title>
<link href="https://fonts.googleapis.com/css2?family=Noto+Sans+Thai:wght@500;600;700;800;900&display=swap" rel="stylesheet"><style>${CSS}</style></head><body>${body}</body></html>`;
// item card: [icon, name, rarity, lv text, extra]
const item = (o, w = 66, h = 74) => `<div class="it ${o.r || 'g'}${o.cls ? ' ' + o.cls : ''}" style="width:${w}px;height:${h}px">${o.num ? `<span class="num">${o.num}</span>` : ''}${o.ab ? `<span class="ab2">${o.ab}</span>` : ''}<div class="ic">${E(o.i)}</div><div class="n">${o.n}</div>${o.lv ? `<span class="lv${o.lk ? ' lk' : o.mx ? ' mx' : ''}">${o.lv}</span>` : ''}${o.tag ? `<span class="tag${o.tl ? ' tl' : ''}">${o.tag}</span>` : ''}</div>`;
const smithTabs = on => `<div class="tabs">${[['🛒', 'ซื้อ'], ['📋', 'สั่งทำ'], ['⬆️', 'อัปเลเวล', 1], ['🔥', 'หลอมใหม่', 1], ['🌈', 'ความ<br>สามารถ', 1], ['🔮', 'ใส่ธาตุ'], ['💰', 'ขาย']].map((t, i) => `<div class="tb${i === on ? ' on' : ''}"><span class="e">${t[0]}</span>${t[1]}${t[2] && i !== on ? '<span class="nw">ใหม่</span>' : ''}</div>`).join('')}</div>`;
const smithHd = `<div class="hd"><div class="back">←</div><h2>⚒️ ช่างตีเหล็ก</h2><div class="coin">🪙 18,420</div><div class="coin">💎 517</div></div>`;

const P = {};

/* 1 ── ☰ gear button → 8-slot loadout popup (in game, over the HUD) */
P['loadout-popup-mock'] = page('Loadout popup', `<div class="hud"></div>
<div style="position:absolute;inset:0;background:#0007"></div>
<div class="card" style="position:absolute;left:12px;right:12px;bottom:190px;padding:10px 10px 10px">
 <div style="display:flex;align-items:center;margin-bottom:4px"><b style="flex:1;font:900 17px 'Noto Sans Thai'">🎒 ชุดออกผจญภัย</b><span class="small" style="font-weight:800">7/8 · แตะ = ถือ/ใส่ทันที</span></div>
 <div style="display:grid;grid-template-columns:repeat(4,1fr);gap:9px;margin-top:8px;justify-items:center">
  ${[{ num: 1, i: '🗡️', n: 'ดาบอัศวิน', r: 'gr', lv: 'Lv 12', ab: '💫', cls: 'on', tag: '✋ ถืออยู่' },
     { num: 2, i: '🏹', n: 'ธนูนายพราน', r: 'bl', lv: 'Lv 12', ab: '🩸' },
     { num: 3, i: '🛡️', n: 'โล่ไม้โอ๊ก', r: 'g', lv: 'Lv 10', cls: 'on', tag: '✋ ใส่อยู่' },
     { num: 4, i: '🔱', n: 'หอกทหาร', r: 'pu', lv: 'Lv 11', ab: '💥' },
     { num: 5, i: '⚔️', n: 'ดาบใหญ่ทหาร', r: 'go', lv: 'Lv 9' },
     { num: 6, i: '⛏️', n: 'อีเต้อเหล็ก', r: 'g', lv: 'เครื่องมือ' },
     { num: 7, i: '🎣', n: 'เบ็ดไม้ไผ่', r: 'gr', lv: 'เครื่องมือ' },
     { num: 8, i: '＋', n: 'ว่าง', cls: 'emp' }].map(o => item(o, 78, 86)).join('')}
 </div>
 <div style="display:flex;gap:6px;flex-wrap:wrap;margin:14px 2px 0" class="small">ขอบ = <span>⬜ ธรรมดา</span><span style="color:#2f8a4a">🟩 ดี</span><span style="color:#2a6ac0">🟦 หายาก</span><span style="color:#8040c0">🟪 มหากาพย์</span><span style="color:#b07a00">🟨 ตำนาน</span></div>
 <div style="display:flex;align-items:center;gap:8px;margin-top:8px">
  <span class="small" style="flex:1;line-height:1.35">ใช้ได้เฉพาะ 8 ชิ้นนี้ระหว่างเล่น<br>ช่อง "＋ ว่าง" แตะ = ไปจัดชุดในกระเป๋า</span>
  <div style="height:44px;padding:0 12px;border-radius:12px;background:var(--grn);color:#fff;font:900 14px 'Noto Sans Thai';display:grid;place-items:center;border:3px solid var(--ink)">🎒 จัดชุด</div>
  <div style="height:44px;width:44px;border-radius:12px;background:#6a4428;color:#fff;font:900 18px system-ui;display:grid;place-items:center">✕</div>
 </div>
</div>
<div style="position:absolute;left:12px;top:300px;font:800 11.5px 'Noto Sans Thai';color:#2a2030;background:#ffd23f;border:2px solid var(--ink);border-radius:10px;padding:1px 8px">แตะปุ่มอุปกรณ์ใต้ ☰ (เดิม 4 ช่อง: ดาบ·ธนู·โล่·เครื่องมือ) → ชุด 8 ช่อง</div>`);

/* 2 ── bag tab "🎒 ชุดออกผจญภัย" */
const bagTabs = `<div class="tabs">${[['🎒', 'ชุด<br>ผจญภัย', '7/8', 1], ['🗡️', 'ดาบ', '14/25'], ['🏹', 'ธนู', '6/25'], ['🛡️', 'โล่', '5/25'], ['🧰', 'เครื่องมือ', '9/25'], ['👕', 'ชุดเกราะ', '41/100'], ['🪵', 'วัตถุดิบ', '96/200'], ['🍲', 'อาหาร', '22/50']].map((t, i) => `<div class="tb${i ? '' : ' on'}"${i ? '' : ' style="height:58px"'}><span class="e">${E(t[0])}</span>${t[1]}<small>${t[2]}</small>${t[3] ? '<span class="nw">ใหม่</span>' : ''}</div>`).join('')}</div>`;
P['loadout-bag-mock'] = page('Loadout bag tab', `<div class="bg"></div>
<div class="hd"><div class="back">←</div><h2>🎒 กระเป๋า</h2><div class="coin">🪙 18,420</div></div>
${bagTabs}
<div class="main">
 <div class="mh">🎒 ชุดออกผจญภัย <span class="pill">7/8</span><span style="margin-left:auto;font-size:11px">ค้างช่อง = เอาออก</span></div>
 <div class="card" style="padding:8px 6px 12px;display:grid;grid-template-columns:repeat(4,1fr);gap:7px 5px;justify-items:center">
  ${[{ num: 1, i: '🗡️', n: 'ดาบอัศวิน', r: 'gr', lv: 'Lv 12', ab: '💫' }, { num: 2, i: '🏹', n: 'ธนูนายพราน', r: 'bl', lv: 'Lv 12', ab: '🩸' }, { num: 3, i: '🛡️', n: 'โล่ไม้โอ๊ก', r: 'g', lv: 'Lv 10' }, { num: 4, i: '🔱', n: 'หอกทหาร', r: 'pu', lv: 'Lv 11', ab: '💥' },
     { num: 5, i: '⚔️', n: 'ดาบใหญ่', r: 'go', lv: 'Lv 9' }, { num: 6, i: '⛏️', n: 'อีเต้อ', r: 'g', lv: 'เครื่องมือ' }, { num: 7, i: '🎣', n: 'เบ็ด', r: 'gr', lv: 'เครื่องมือ' }, { num: 8, i: '＋', n: 'ว่าง', cls: 'emp sel', tag: 'เลือกช่องนี้' }].map(o => item(o, 64, 70)).join('')}
 </div>
 <div style="display:flex;gap:4px;margin:10px 0 7px">${['ทั้งหมด', '🗡️ ดาบ', '🏹 ธนู', '🛡️ โล่', '🧰'].map((t, i) => `<span class="ch ${i ? 'n' : ''}" style="${i ? '' : 'background:#ffd23f;border-color:var(--ink)'};font-size:11px;padding:1px 6px">${E(t)}</span>`).join('')}</div>
 <div style="display:grid;grid-template-columns:repeat(4,1fr);gap:7px 5px;justify-items:center">
  ${[{ i: '🗡️', n: 'ดาบอัศวิน', r: 'gr', lv: 'Lv 12', tag: 'ช่อง 1', tl: 1 }, { i: '🗡️', n: 'ดาบเหล็ก', r: 'bl', lv: 'Lv 8', cls: 'on' }, { i: '🗡️', n: 'ดาบราชันย์', r: 'go', lv: '🔒 Lv 46', lk: 1, cls: 'lock' }, { i: '🔪', n: 'มีดพราน', r: 'g', lv: 'Lv 5' },
     { i: '🏹', n: 'ธนูนายพราน', r: 'bl', lv: 'Lv 12', tag: 'ช่อง 2', tl: 1 }, { i: '🏹', n: 'ธนูไม้', r: 'g', lv: 'Lv 3' }, { i: '🛡️', n: 'โล่เหล็ก', r: 'gr', lv: '🔒 Lv 18', lk: 1, cls: 'lock' }, { i: '🛡️', n: 'ฝาหม้อ', r: 'g', lv: 'Lv 1' },
     { i: '🔱', n: 'หอกทหาร', r: 'pu', lv: 'Lv 11', tag: 'ช่อง 4', tl: 1 }, { i: '🪓', n: 'ขวานไม้', r: 'g', lv: 'เครื่องมือ' }, { i: '🔨', n: 'ค้อน', r: 'g', lv: 'เครื่องมือ' }, { i: '🪝', n: 'ตะขอ', r: 'gr', lv: 'เครื่องมือ' }].map(o => item(o, 64, 70)).join('')}
 </div>
</div>
<div class="card" style="position:absolute;left:84px;right:10px;top:556px;padding:7px 10px;display:flex;align-items:center;gap:8px">
 <div style="font-size:26px">🗡️</div><div style="flex:1"><b style="font:900 13px 'Noto Sans Thai'">ดาบเหล็ก <span class="lv" style="background:#e4eefc">🟦 Lv 8</span></b><div class="small" style="line-height:1.3">แตะอีกครั้ง = ใส่ช่อง 8</div></div>
 <div style="height:36px;padding:0 10px;border-radius:11px;background:var(--grn);color:#fff;border:2px solid var(--ink);font:900 13px 'Noto Sans Thai';display:grid;place-items:center">ใส่ช่อง 8</div>
</div>
<div style="position:absolute;left:84px;right:10px;top:622px;text-align:center;font:800 11px 'Noto Sans Thai';color:#ffd0c8;text-shadow:0 1px 2px #000">🔒 ของเลเวลเกิน (ตอนนี้ Lv 12) ใส่ชุดไม่ได้ · ชิ้นที่อยู่ในชุดแล้วมีป้าย "ช่อง N"</div>
${PAD}`);

/* 3 ── harbour bag shop v2: only the 4 weapon sections grow */
const STEPS = [[25, 30, '500', HIDE + '3'], [30, 35, '1,000', HIDE + '5'], [35, 40, '2,000', HIDE + '6 ' + CLOTH + '2'], [40, 45, '3,500', HIDE + '8 ' + CLOTH + '4'], [45, 50, '6,000', HIDE + '10 ' + CLOTH + '6']];
const row = (ic, nm, done, sel, bad) => { const s = STEPS[done]; return `<div style="display:flex;align-items:center;gap:8px;padding:5px 4px;height:50px;border-bottom:2px dashed #e6d8c2;${sel ? 'background:#fff4d0;border-radius:12px;outline:3px solid #ffd23f;border-bottom-color:transparent' : ''}">
 <div style="width:34px;height:34px;border-radius:10px;background:var(--soft);display:grid;place-items:center;font-size:20px">${E(ic)}</div>
 <div style="flex:1;min-width:0"><b style="display:block;font:900 13.5px 'Noto Sans Thai';white-space:nowrap">${nm} ${s[0]} → <span style="color:#2f8a4a">${s[1]}</span> <span style="display:inline-flex;gap:2px;vertical-align:1px">${[0, 1, 2, 3, 4].map(k => `<i style="width:7px;height:7px;border-radius:2px;background:${k < done ? '#3fae6a' : '#e0d2bc'}"></i>`).join('')}</span></b>
 <span class="small" style="white-space:nowrap">🪙 ${s[2]} + ${s[3]}${bad ? ' <span style="color:var(--red)">· ' + bad + '</span>' : ''}</span></div>
 <div style="min-width:54px;height:34px;border-radius:11px;border:2px solid var(--ink);font:900 12.5px 'Noto Sans Thai';display:grid;place-items:center;padding:0 7px;box-shadow:0 2px 0 #0003;${bad ? 'background:#c9beb0;color:#5a4a48' : 'background:#3fae6a;color:#fff'}">${bad ? 'ขาดผ้า' : 'ขยาย'}</div></div>` };
P['bagshop-mock2'] = page('Bag shop v2', `<div class="bg"></div>
<div class="hd"><div class="back">←</div><h2>🎒 ร้านขยายกระเป๋า</h2><div class="coin">🪙 12,480</div></div>
<div class="card" style="position:absolute;left:12px;right:12px;top:64px;display:flex;gap:9px;align-items:center;padding:5px 9px 5px 5px">
 <div style="width:58px;height:58px;border-radius:13px;overflow:hidden;flex-shrink:0"><div style="transform:scale(.88);transform-origin:0 0">${MALLEE}</div></div>
 <div><b style="font:900 14.5px 'Noto Sans Thai'">ป้ามัลลี <small style="font:700 11px 'Noto Sans Thai';color:var(--mut)">ช่างหนัง · เมืองท่า</small></b><div class="small" style="color:#5a4a48;line-height:1.4">"ช่องอาวุธเต็มแล้วเหรอจ๊ะ เอาหนังกับผ้ามา เดี๋ยวป้าเย็บเพิ่มให้ทีละ 5 ช่อง"</div></div></div>
<div class="card" style="position:absolute;left:12px;right:12px;top:142px;padding:3px 8px">
 ${row('🗡️', 'ดาบ', 0, 1)}${row('🏹', 'ธนู', 1)}${row('🛡️', 'โล่', 0)}<div style="border-bottom:0">${row('🧰', 'เครื่องมือ', 2, 0, 'มี 🧵1')}</div>
</div>
<div style="position:absolute;left:14px;right:14px;top:368px;font:700 10.5px/1.4 'Noto Sans Thai';color:#e8ddd2;text-shadow:0 1px 2px #000">หมวดอื่นคงที่ ไม่ขยาย: 👕 ชุด 100 · 🪵 วัตถุดิบ 200 · 🍲 อาหาร 50 · 🐾 น้อง 25</div>
<div class="card" style="position:absolute;left:12px;right:12px;top:400px;padding:10px 12px 12px">
 <div style="display:flex;align-items:center;gap:6px"><b style="font:900 16px 'Noto Sans Thai'">🗡️ ช่องดาบ 25 → 30</b><span class="small" style="margin-left:auto;font-weight:800">ขั้น 1/5</span></div>
 <div style="display:grid;grid-template-columns:repeat(5,1fr);gap:4px;margin:9px 0 3px">${STEPS.map((s, i) => `<i style="height:12px;border-radius:6px;border:2px solid ${i ? '#d4c2a6' : '#e0a020'};background:${i ? '#e6d8c2' : 'repeating-linear-gradient(45deg,#ffd23f 0 5px,#ffe88a 5px 10px)'}"></i>`).join('')}</div>
 <div style="display:grid;grid-template-columns:repeat(5,1fr);gap:4px;text-align:center;font:800 10px/1.35 'Noto Sans Thai';color:var(--mut)">${STEPS.map((s, i) => `<span style="${i ? '' : 'color:#a06a00'}"><b style="font:900 11.5px system-ui;color:${i ? 'var(--mut)' : '#2f8a4a'}">${s[1]}</b><br>🪙${s[2]}<br>${s[3]}</span>`).join('')}</div>
 <div style="display:flex;gap:6px;margin:9px 0 9px"><span class="ch">🪙 500 ✔</span><span class="ch">${HIDE} หนัง 3 (มี 7) ✔</span></div>
 <div class="big">🧵 ขยายเป็น 30 ช่อง</div>
</div>
${PAD}`);

/* 4 ── smith ⬆️ level up (coins 30L+3L² · ore 2+⌊L/5⌋ by band · ≤ player Lv) */
const lvCost = L => 30 * L + 3 * L * L;
P['smith-level-mock'] = page('Smith level up', `<div class="bg"></div>${smithHd}${smithTabs(2)}
<div class="main">
 <div class="mh">⬆️ อัปเลเวล <span class="pill">👤 Lv 12</span><span style="font-size:11px">อัปได้ไม่เกิน Lv ผู้เล่น</span></div>
 <div style="display:grid;grid-template-columns:repeat(4,1fr);gap:8px 5px;justify-items:center">
  ${[{ i: '🗡️', n: 'ดาบอัศวิน', r: 'gr', lv: 'Lv 11', ab: '💫', cls: 'on' }, { i: '🏹', n: 'ธนูนายพราน', r: 'bl', lv: 'Lv 12 ตัน', mx: 1 }, { i: '🔱', n: 'หอกทหาร', r: 'pu', lv: 'Lv 11', ab: '💥' }, { i: '⚔️', n: 'ดาบใหญ่', r: 'go', lv: 'Lv 9' },
     { i: '🗡️', n: 'ดาบเหล็ก', r: 'bl', lv: 'Lv 8' }, { i: '🔪', n: 'มีดพราน', r: 'g', lv: 'Lv 5' }, { i: '🏹', n: 'ธนูไม้', r: 'g', lv: 'Lv 3' }, { i: '🗡️', n: 'ดาบราชันย์', r: 'go', lv: '🔒 Lv 46', lk: 1, cls: 'lock' }].map(o => item(o, 64, 70)).join('')}
 </div>
</div>
<div class="card" style="position:absolute;left:84px;right:10px;top:262px;padding:10px 11px 12px">
 <div style="display:flex;gap:9px;align-items:center"><div class="it gr" style="width:52px;height:52px"><div class="ic" style="font-size:28px">🗡️</div><span class="ab2">💫</span></div>
  <div><b style="font:900 15px 'Noto Sans Thai'">ดาบอัศวิน</b><div class="small">🟩 ดี +10% · มือเดียว</div></div></div>
 <div style="display:flex;align-items:center;justify-content:center;gap:10px;margin:10px 0 6px;font:900 22px system-ui"><span>Lv 11</span><span style="color:#e0a020">➜</span><span style="color:#2f8a4a">Lv 12</span></div>
 <div style="background:#fff;border:2px solid #e6d8c2;border-radius:12px;padding:5px 9px;font:800 12.5px/1.55 'Noto Sans Thai'">
  <div style="display:flex"><span style="flex:1">⚔️ โจมตี</span><b>99 → <span style="color:#2f8a4a">106</span></b><span style="color:#2f8a4a;width:36px;text-align:right">+7</span></div>
  <div class="small">พื้นฐาน 30+6(L−1) = 90 → 96 · ขอบเขียว ×1.10</div></div>
 <div style="display:flex;gap:5px;flex-wrap:wrap;margin:9px 0 9px"><span class="ch">🪙 ${lvCost(11).toLocaleString()} ✔</span><span class="ch">⛓️ แร่เหล็ก 4 (มี 9) ✔</span></div>
 <div class="big">⬆️ อัปเป็น Lv 12</div>
 <div class="small" style="margin-top:7px;line-height:1.35">ถึง Lv ผู้เล่นแล้ว = ปุ่มเทา "ตัน · เลเวลผู้เล่นก่อน" · Lv 10/20/30/40 ต้องใช้ของบอส (ทะลวงขั้น)</div>
</div>
${PAD}`);

/* 5 ── smith 🔥 reforge 5 → 1 */
P['smith-reforge-mock'] = page('Smith reforge', `<div class="bg"></div>${smithHd}${smithTabs(3)}
<div class="main">
 <div class="mh">🔥 หลอมใหม่ <span class="pill">🗡️ ดาบมือเดียว 5/5</span></div>
 <div class="card" style="padding:10px 8px 12px">
  <div style="display:grid;grid-template-columns:repeat(5,1fr);gap:4px;justify-items:center">
   ${[{ i: '🗡️', n: 'ดาบเหล็ก', r: 'gr', lv: 'Lv 1' }, { i: '🗡️', n: 'ดาบทหาร', r: 'gr', lv: 'Lv 1' }, { i: '🔪', n: 'มีดพราน', r: 'g', lv: 'Lv 1' }, { i: '🗡️', n: 'ดาบอัศวิน', r: 'bl', lv: 'Lv 8 ⚠️', mx: 1 }, { i: '🗡️', n: 'ดาบโจร', r: 'gr', lv: 'Lv 1' }].map(o => item(o, 52, 66)).join('')}
  </div>
  <div class="small" style="text-align:center;margin:6px 0 2px">ขอบเฉลี่ย (🟩+🟩+⬜+🟦+🟩) ÷ 5 = 🟩</div>
  <div style="text-align:center;font:900 20px system-ui;color:#e0a020;line-height:1">⬇</div>
  <div style="display:flex;gap:9px;align-items:center;margin-top:4px">
   <div class="it" style="--c:#c9b48a;border-style:dashed;width:60px;height:64px;background:#fff6e0"><div class="ic">❓</div><span class="lv">Lv 1</span></div>
   <div style="flex:1"><b style="font:900 12.5px 'Noto Sans Thai'">หน้าตา: สุ่ม 1 ใน 5 ชิ้น</b>
    <div style="display:flex;height:16px;border-radius:8px;overflow:hidden;border:2px solid var(--ink);margin:4px 0 2px;font:900 9.5px system-ui;color:#fff;text-align:center;line-height:12px"><span style="flex:70;background:var(--gr)">🟩 70%</span><span style="flex:25;background:var(--bl)">25%</span><span style="flex:5;background:var(--pu)"></span></div>
    <div class="small" style="line-height:1.35">🟩 70 · 🟦 25 · 🟪 5% · ✨ ความสามารถติดมา 5%</div></div>
  </div>
 </div>
</div>
<div class="card" style="position:absolute;left:84px;right:10px;top:322px;padding:9px 11px 12px;border-color:var(--red);background:#fff1ee">
 <b style="font:900 13.5px 'Noto Sans Thai';color:#b02a20">⚠️ ดาบอัศวิน อัปไว้ Lv 8 จะหายไป แน่ใจไหม?</b>
 <div class="small" style="color:#6a4a48;margin:3px 0 7px">ผลลัพธ์เริ่ม Lv 1 เสมอ · คืนเหรียญที่ใช้อัปเลเวล 30%</div>
 <div style="display:flex;gap:5px;flex-wrap:wrap;margin-bottom:9px"><span class="ch">↩️ คืน 🪙 ${Math.round(0.3 * [1, 2, 3, 4, 5, 6, 7].reduce((a, L) => a + lvCost(L), 0)).toLocaleString()}</span><span class="ch bad">ค่าหลอม 🪙 300</span></div>
 <div style="display:flex;gap:7px"><div class="big off" style="flex:1;color:#4a3a38">ไม่หลอม</div><div class="big or" style="flex:1.4">🔥 หลอมเลย</div></div>
</div>
<div style="position:absolute;left:84px;right:10px;top:512px;font:700 10.5px/1.45 'Noto Sans Thai';color:#e8ddd2;text-shadow:0 1px 2px #000">ชนิดเดียวกัน ขอบอะไรก็ได้ · แตะช่อง = เลือกจากกระเป๋า · ไม่ต่ำกว่าขอบเฉลี่ย (ปัดลง) · ชิ้นที่อยู่ในชุดผจญภัยใส่ไม่ได้</div>
${PAD}`);

/* 6 ── smith 🌈 roll ability */
P['ability-roll-mock'] = page('Ability roll', `<div class="bg"></div>${smithHd}${smithTabs(4)}
<div class="main">
 <div class="mh">🌈 สุ่มความสามารถ <span class="pill">🌈 มี 3</span></div>
 <div style="display:grid;grid-template-columns:repeat(4,1fr);gap:8px 5px;justify-items:center">
  ${[{ i: '🗡️', n: 'ดาบอัศวิน', r: 'gr', lv: 'Lv 12', ab: '🩸', cls: 'on' }, { i: '🏹', n: 'ธนูนายพราน', r: 'bl', lv: 'Lv 12', ab: '💫' }, { i: '🔱', n: 'หอกทหาร', r: 'pu', lv: 'Lv 11', ab: '💥' }, { i: '🛡️', n: 'โล่ไม้โอ๊ก', r: 'g', lv: 'Lv 10', tag: 'ยังว่าง', tl: 1 }].map(o => item(o, 64, 70)).join('')}
 </div>
</div>
<div class="card" style="position:absolute;left:84px;right:10px;top:170px;padding:10px 11px 12px">
 <div style="display:flex;gap:9px;align-items:center"><div class="it gr" style="width:52px;height:52px"><div class="ic" style="font-size:28px">🗡️</div></div>
  <div><b style="font:900 15px 'Noto Sans Thai'">ดาบอัศวิน</b><div class="small">🟩 ดี · Lv 12 · กลุ่มอาวุธ</div></div></div>
 <div style="margin-top:10px;background:#f3eee6;border:2px solid #d8ccbc;border-radius:12px;padding:6px 9px;opacity:.75">
  <div class="small" style="font-weight:800">เดิม (ถูกแทนแล้ว)</div>
  <div style="font:800 13px 'Noto Sans Thai';text-decoration:line-through;color:#7a6a60">💫 ตีสตั้น <span class="lv">ธรรมดา</span></div></div>
 <div style="text-align:center;font:900 18px system-ui;color:#e0a020;line-height:1.3">⬇</div>
 <div style="background:#fffbe6;border:3px solid #ffd23f;border-radius:12px;padding:7px 9px;box-shadow:0 0 0 3px #ffd23f55">
  <div class="small" style="font-weight:800;color:#a07000">✨ ได้ใหม่!</div>
  <div style="font:900 15px 'Noto Sans Thai'">🩸 กระหายเลือด <span class="lv" style="background:#e4eefc;color:#2a6ac0">ดี</span></div>
  <div class="small" style="color:#5a4a48">ฟันโดน = ฟื้นเลือด 4% ของดาเมจ</div></div>
 <div style="display:flex;gap:5px;flex-wrap:wrap;margin:10px 0 9px"><span class="ch">🌈 หินสีรุ้ง 1 (มี 3) ✔</span></div>
 <div class="big" style="background:linear-gradient(90deg,#e8504a,#f0a030,#e8d040,#4ab868,#3d8cf0,#a456f0);text-shadow:0 1px 2px #0008">🌈 สุ่มอีกครั้ง</div>
 <div class="small" style="margin-top:7px;line-height:1.4">1 ชิ้น = 1 ความสามารถ · สุ่มใหม่ = แทนอันเดิมทันที · ไม่มีล็อก · ระดับ ธรรมดา 70 · ดี 25 · หายาก 5%</div>
</div>
<div style="position:absolute;left:84px;right:10px;top:606px;font:700 10.5px/1.4 'Noto Sans Thai';color:#e8ddd2;text-shadow:0 1px 2px #000">🌈 ได้จาก มอนสเตอร์ 0.5% · โกเลม/มินิบอส 5% · บอส 25% · ขุด/ตัด/ตกปลา 0.3% · หีบ 3%</div>
${PAD}`);

(async () => {
  const names = process.argv.slice(2).length ? process.argv.slice(2) : Object.keys(P);
  const b = await chromium.launch();
  for (const n of names) {
    const p = await b.newPage({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2 });
    await p.setContent(P[n], { waitUntil: 'networkidle' });
    await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(400);
    await p.screenshot({ path: path.join(DIR, n + '.png') }); console.log('wrote', n + '.png');
  }
  await b.close();
})();
