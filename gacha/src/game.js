/* ตู้ไข่จิ๋ว — กติกาและหน้าจอ */
const TASKS = {
  water: { t: 'ดื่มน้ำ 1 แก้ว', by: 'การดื่มน้ำ', pet: 'bear', say: 'จิบด้วยกันนะ' },
  walk: { t: 'เดิน 10 นาที', by: 'การเดิน', pet: 'rabbit', say: 'ออกไปดูฟ้ากัน' },
  eyes: { t: 'พักสายตา 1 นาที', by: 'การพักสายตา', pet: 'mochi', say: 'มองไกล ๆ สักพัก' },
  tidy: { t: 'เก็บของ 1 มุม', by: 'การเก็บของ', pet: 'pig', say: 'มุมเดียวก็พอแล้ว' },
  sleep: { t: 'เมื่อคืนนอนตรงเวลา', by: 'การนอนตรงเวลา', pet: 'duck', say: 'หลับสบายไหม' },
  breathe: { t: 'หายใจลึก ๆ 5 ครั้ง', by: 'การหายใจลึก ๆ', pet: 'fox', say: 'ช้า ๆ ไม่ต้องรีบ' },
};
const taskOf = k => Object.keys(TASKS).find(t => TASKS[t].pet === k);
const RATE = [70, 22, 7, 1], PITY = 10, DUP = [1, 2, 4, 8], COST = [5, 10, 20, 40], LV = [5, 15], DAYCAP = 5;
const TRY = location.hash === '#try', KEY = TRY ? 'gachabox_try' : 'gachabox_save';
const $ = s => document.querySelector(s);
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const wait = ms => new Promise(r => setTimeout(r, calm ? Math.min(ms, 150) : ms));

/* ---------- เซฟ ---------- */
const FRESH = () => ({ v: 1, sel: null, log: {}, coins: [], pets: {}, care: {}, pity: 0, stars: 0, spins: 0, mute: false });
let S = FRESH();
try { const o = JSON.parse(localStorage.getItem(KEY)); if (o && o.v === 1) S = { ...S, ...o }; } catch (e) { /* เซฟอ่านไม่ได้ = เริ่มใหม่ */ }
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { /* เล่นต่อได้แต่ไม่จำ */ } };
const day = (off = 0) => { const d = new Date(); d.setDate(d.getDate() + off); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); };
const MON = ['ม.ค.', 'ก.พ.', 'มี.ค.', 'เม.ย.', 'พ.ค.', 'มิ.ย.', 'ก.ค.', 'ส.ค.', 'ก.ย.', 'ต.ค.', 'พ.ย.', 'ธ.ค.'];
const nice = d => { const [, m, n] = d.split('-').map(Number); return n + ' ' + MON[m - 1]; };
const today = () => S.log[day()] || { ids: [], all: false };
const lvOf = k => LV.filter(n => (S.care[taskOf(k)] || 0) >= n).length;
const from = t => t === 'gift' ? 'ของขวัญวันแรก' : t === 'all' ? 'การทำครบทุกข้อ' : t === 'star' ? 'การแลกดาว' : TASKS[t].by;

/* ---------- กติกา ---------- */
function toggleTask(id) {
  const d = day(), L = S.log[d] || (S.log[d] = { ids: [], all: false });
  const drop = t => { const i = S.coins.findIndex(c => c.t === t && c.d === d); if (i >= 0) S.coins.splice(i, 1); return i >= 0; };
  if (L.ids.includes(id)) { /* กดผิด: ยกเลิกได้ถ้ายังไม่ใช้เหรียญนั้น */
    if (!drop(id)) return { ok: false, msg: 'ใช้เหรียญของข้อนี้หมุนไปแล้ว' };
    L.ids = L.ids.filter(x => x !== id); S.care[id]--; if (L.all && drop('all')) L.all = false;
    save(); return { ok: true, undo: true };
  }
  if (L.ids.length >= DAYCAP) return { ok: false, msg: 'วันนี้ครบ 5 ข้อแล้ว พักได้เลย' };
  const before = lvOf(TASKS[id].pet);
  L.ids.push(id); S.care[id] = (S.care[id] || 0) + 1; S.coins.push({ t: id, d });
  let all = false; if (!L.all && S.sel.every(x => L.ids.includes(x))) { L.all = all = true; S.coins.push({ t: 'all', d }); }
  save(); return { ok: true, all, dress: lvOf(TASKS[id].pet) > before && S.pets[TASKS[id].pet] ? TASKS[id].pet : null };
}
function rollTier(pity, rnd = Math.random) {
  const w = pity >= PITY - 1 ? [0, 0, RATE[2], RATE[3]] : RATE;
  let r = rnd() * w.reduce((a, b) => a + b); for (let i = 0; i < 4; i++) { if ((r -= w[i]) < 0) return i; } return 3;
}
const gain = (k, c) => { const n = !S.pets[k]; if (n) S.pets[k] = { n: 1, d: day(), t: c, fresh: 1 }; else S.pets[k].n++; return n; };
function pull() { /* บันทึกผลทันที ปิดเกมกลางแอนิเมชันก็ไม่หาย */
  const c = S.coins.shift(); if (!c) return null;
  const r = rollTier(S.pity); S.pity = r >= 2 ? 0 : S.pity + 1; S.spins++;
  const pool = Object.keys(PETS).filter(k => PETS[k].r === r), k = pool[Math.floor(Math.random() * pool.length)];
  const fresh = gain(k, c.t); if (!fresh) S.stars += DUP[r];
  save(); return { k, r, fresh, stars: fresh ? 0 : DUP[r], c };
}

/* ---------- เสียง (สังเคราะห์ ไม่มีไฟล์) ---------- */
let AC; const tone = (f, t = 0, d = .12, type = 'sine', v = .16, to) => {
  if (S.mute) return; try {
    AC = AC || new (window.AudioContext || window.webkitAudioContext)(); if (AC.state === 'suspended') AC.resume();
    const o = AC.createOscillator(), g = AC.createGain(), a = AC.currentTime + t; o.type = type; o.frequency.setValueAtTime(f, a); if (to) o.frequency.exponentialRampToValueAtTime(to, a + d);
    g.gain.setValueAtTime(v, a); g.gain.exponentialRampToValueAtTime(.001, a + d); o.connect(g).connect(AC.destination); o.start(a); o.stop(a + d);
  } catch (e) { /* ไม่มีเสียงก็เล่นได้ */ }
};
const sfx = {
  coin: () => { tone(988, 0, .08, 'square', .05); tone(1319, .08, .25, 'square', .05); },
  crank: () => [0, .13, .26, .42, .56, .7].forEach(t => tone(170, t, .05, 'square', .07, 90)),
  drop: () => { tone(420, 0, .16, 'sine', .2, 150); tone(300, .17, .1, 'sine', .14, 140); },
  tick: () => { tone(660, 0, .09); tone(880, .08, .16); },
  wob: n => tone(300 + n * 90, 0, .1, 'triangle', .16, 420 + n * 110),
  open: r => [523, 659, 784, 1047, 1319, 1568].slice(0, 3 + r).forEach((f, i) => tone(f, i * .09, .35, 'triangle', .14)),
  hi: () => tone(700, 0, .14, 'sine', .14, 1100),
};

/* ---------- หน้าจอ ---------- */
let tab = 'machine', busy = false;
const svgPet = (k, lv = lvOf(k), cls = '') => `<svg viewBox="-4 -8 208 200" class="${cls}" aria-hidden="true"><g>${dressed(k, lv)}</g></svg>`;
const rarTag = r => `<span class="tag r${r}">${RAR[r][0]}</span>`;
function drawScene() {
  const own = Object.keys(S.pets), show = Object.keys(PETS).filter(k => PETS[k].r < 3 || S.pets[k]);
  const order = [...show].sort((a, b) => 'pdmbfr'.indexOf(a[0]) - 'pdmbfr'.indexOf(b[0]));
  $('#scene').innerHTML = sceneSvg(order, own.slice(-2).map(k => ({ k, lv: lvOf(k) }))); mood('open');
}
const mood = m => $('#scene').dataset.mood = m;
function hud() {
  $('#nc').textContent = S.coins.length; $('#ns').textContent = S.stars;
  $('#snd').setAttribute('aria-pressed', !S.mute); $('#snd').setAttribute('aria-label', S.mute ? 'เปิดเสียง' : 'ปิดเสียง');
  $('#pbar i').style.width = S.pity / PITY * 100 + '%';
  $('#pbar span').textContent = S.pity >= PITY - 1 ? 'ครั้งนี้ได้พิเศษขึ้นไปแน่นอน' : `อีก ${PITY - S.pity} ครั้ง ได้พิเศษแน่นอน`;
  const b = $('#spin'), n = S.coins.length; b.classList.toggle('go', !n);
  b.innerHTML = n ? `<b>หมุน</b><small>ใช้ 1 จาก ${n} เหรียญ</small>` : '<b>ไปรับเหรียญ</b><small>ทำภารกิจ 1 ข้อ ได้ 1 เหรียญ</small>';
  const left = S.sel ? S.sel.filter(x => !today().ids.includes(x)).length : 0; $('#dot').hidden = !left; $('#dot').textContent = left;
  $('#dotb').hidden = !Object.values(S.pets).some(p => p.fresh);
}
function drawTasks() {
  const L = today(), list = [...S.sel, ...L.ids.filter(x => !S.sel.includes(x))], done = S.sel.filter(x => L.ids.includes(x)).length;
  $('#week').innerHTML = [-6, -5, -4, -3, -2, -1, 0].map(o => { const d = day(o), n = (S.log[d] || { ids: [] }).ids.length; return `<li><svg viewBox="-24 -24 48 48" role="img" aria-label="${nice(d)} ทำ ${n} ข้อ" class="${n ? '' : 'nil'}">${capsule(20, n ? RCOL[Math.min(3, Math.floor((n - 1) / 1.4))] : 'g')}</svg>${o ? new Date(d + 'T12:00').toLocaleDateString('th-TH', { weekday: 'narrow' }) : 'วันนี้'}</li>`; }).join('');
  $('#sum').innerHTML = L.all ? 'ครบแล้ว เก่งมาก วันนี้พักได้เลย' : `ทำแล้ว ${done} จาก ${S.sel.length} ข้อ<br>ทำครบได้เพิ่มอีก 1 เหรียญ`;
  $('#list').innerHTML = list.map(id => {
    const t = TASKS[id], own = S.pets[t.pet], on = L.ids.includes(id);
    return `<li><button class="task ${on ? 'on' : ''}" data-id="${id}" aria-pressed="${on}">${ticon(id)}<span><b>${t.t}</b><small>${own ? PETS[t.pet].th + ': ' + (on ? 'เย้ ทำแล้ว' : t.say) : 'ยังไม่เจอน้องข้อนี้'}</small></span><svg viewBox="-4 -8 208 200" class="mini ${own ? '' : 'sil'}" aria-hidden="true">${dressed(t.pet, own ? lvOf(t.pet) : 0)}</svg><i class="chk"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 13l5 5L19 7"/></svg></i></button></li>`;
  }).join('');
}
function drawBook() {
  const n = Object.keys(S.pets).length; $('#bsum').textContent = `เจอแล้ว ${n} จาก ${Object.keys(PETS).length} ตัว`;
  $('#grid').innerHTML = Object.keys(PETS).map(k => { const p = PETS[k], o = S.pets[k]; return `<li><button class="card ${o ? 'c-' + k : 'lock'}" data-k="${k}">${o && o.fresh ? '<em>ใหม่</em>' : ''}${svgPet(k, o ? lvOf(k) : 0, o ? '' : 'sil')}<b>${o ? p.th : 'ยังไม่เจอ'}</b>${rarTag(p.r)}</button></li>`; }).join('');
}
function go(t) {
  tab = t; $('#toast').classList.remove('on'); for (const s of document.querySelectorAll('main>section')) s.hidden = s.id !== t;
  for (const b of document.querySelectorAll('nav button')) b.setAttribute('aria-current', b.dataset.t === t ? 'page' : 'false');
  if (t === 'machine') drawScene(); if (t === 'tasks') drawTasks(); if (t === 'book') drawBook(); hud();
}
let tt; const toast = m => { const e = $('#toast'); e.textContent = m; e.classList.add('on'); clearTimeout(tt); tt = setTimeout(() => e.classList.remove('on'), 2600); };
const sheet = $('#sheet');
function openSheet(h, lock) { $('#body').innerHTML = h; $('#close').hidden = !!lock; sheet.dataset.lock = lock ? 1 : ''; if (!sheet.open) sheet.showModal(); sheet.scrollTop = 0; }
sheet.addEventListener('cancel', e => { if (sheet.dataset.lock) e.preventDefault(); });
sheet.addEventListener('click', e => { if (e.target === sheet && !sheet.dataset.lock) sheet.close(); });
$('#close').onclick = () => sheet.close();

function chooser() {
  const first = !S.sel, pick = new Set(S.sel || ['water', 'eyes', 'walk']);
  openSheet(`<h2>${first ? 'อยากดูแลตัวเองเรื่องไหน' : 'เลือกภารกิจ'}</h2><p>เลือก 3 ถึง 5 ข้อที่ทำไหวทุกวัน เปลี่ยนทีหลังได้</p><ul class="pick">${Object.keys(TASKS).map(id => `<li><button data-id="${id}">${ticon(id)}<b>${TASKS[id].t}</b></button></li>`).join('')}</ul>${first ? '<p>ทำ 1 ข้อได้ 1 เหรียญ เอาไปหมุนตู้รับน้องขนม วันไหนไม่ไหวก็พักได้ น้องไม่หายไปไหน</p>' : ''}<button class="main" id="ok"></button>`, first);
  const up = () => { for (const b of document.querySelectorAll('.pick button')) b.setAttribute('aria-pressed', pick.has(b.dataset.id)); const ok = $('#ok'), n = pick.size; ok.disabled = n < 3 || n > 5; ok.innerHTML = n < 3 ? `<b>เลือกอีก ${3 - n} ข้อ</b>` : n > 5 ? '<b>เลือกได้ไม่เกิน 5 ข้อ</b>' : first ? '<b>เริ่มเลย</b><small>รับ 3 เหรียญแรกฟรี</small>' : '<b>บันทึก</b>'; };
  up(); $('.pick').onclick = e => { const b = e.target.closest('button'); if (!b) return; const i = b.dataset.id; pick.has(i) ? pick.delete(i) : pick.add(i); up(); };
  $('#ok').onclick = () => { S.sel = Object.keys(TASKS).filter(x => pick.has(x)); if (first) { for (let i = 0; i < (TRY ? 30 : 3); i++) S.coins.push({ t: 'gift', d: day() }); sfx.coin(); } save(); sheet.close(); go(first ? 'machine' : 'tasks'); };
}
function rates() {
  openSheet(`<h2>โอกาสที่จะได้</h2><table>${RAR.map((r, i) => `<tr><td>${rarTag(i)}</td><td>${RATE[i]}%</td><td>ซ้ำได้ ${DUP[i]} ดาว</td></tr>`).join('')}</table><p>ถ้าไม่ได้พิเศษหรือลับ 9 ครั้งติดกัน ครั้งที่ 10 ได้แน่นอน (พิเศษ 87.5% ลับ 12.5%)</p><p>ดาวใช้แลกน้องที่ยังไม่เจอได้ในสมุดสะสม</p>`);
}
function detail(k) {
  const p = PETS[k], o = S.pets[k], t = taskOf(k), n = S.care[t] || 0;
  if (!o) {
    openSheet(`<div class="big">${svgPet(k, 0, 'sil')}</div><h2>ยังไม่เจอน้องตัวนี้</h2><p>${rarTag(p.r)}</p><p>หมุนตู้เพื่อลุ้น หรือใช้ดาวแลกได้เลย ตอนนี้มี ${S.stars} ดาว</p><button class="main" id="buy" ${S.stars < COST[p.r] ? 'disabled' : ''}><b>แลก ${COST[p.r]} ดาว</b></button>`);
    $('#buy').onclick = () => { if (S.stars < COST[p.r] || S.pets[k]) return; S.stars -= COST[p.r]; gain(k, 'star'); save(); sheet.close(); hud(); drawBook(); reveal({ k, r: p.r, fresh: true, c: { t: 'star' } }); }; return;
  }
  delete o.fresh; save(); const nx = LV.find(v => n < v);
  openSheet(`<div class="big c-${k}"><button id="poke" aria-label="แตะ${p.th}">${svgPet(k)}</button></div><h2>${p.th}</h2><p>${rarTag(p.r)} ${p.note}</p><p>เจอกันวันที่ ${nice(o.d)} จาก${from(o.t)}${o.n > 1 ? ' หมุนเจอ ' + o.n + ' ครั้ง' : ''}</p><div class="fr"><b>ความสนิท</b><div class="bar"><i style="width:${nx ? n / nx * 100 : 100}%"></i></div><small>${TASKS[t].t} มาแล้ว ${n} ครั้ง ${nx ? `อีก ${nx - n} ครั้ง น้องจะได้${nx === LV[0] ? 'โบว์' : 'ดอกไม้'}` : 'สนิทกันสุด ๆ แล้ว'}</small></div>`);
  $('#poke').onclick = e => { sfx.hi(); boing(e.currentTarget); }; hud(); if (tab === 'book') drawBook();
}
const boing = e => { if (!calm && e.animate) e.animate([{ transform: 'scale(1)' }, { transform: 'scale(1.16,.82)' }, { transform: 'scale(.9,1.14)' }, { transform: 'scale(1.05,.96)' }, { transform: 'scale(1)' }], { duration: 480, easing: 'ease-out' }); };

/* ---------- หมุน ---------- */
const rv = $('#reveal'); let onTap = null;
async function spin() {
  if (busy) return; if (!S.coins.length) return go('tasks');
  busy = true; $('#spin').disabled = true; const w = pull(), sc = $('#scene'); $('#nc').textContent = S.coins.length;
  sc.classList.add('s1'); sfx.coin(); await wait(520);
  mood('squint'); sc.classList.add('s2'); sfx.crank(); await wait(980);
  if (w.r >= 2) { mood('star'); sfx.hi(); await wait(520); } else mood('happy');
  $('#drop').innerHTML = capsule(31, RCOL[w.r]); sc.classList.add('s3'); sfx.drop(); await wait(720);
  sc.classList.remove('s1', 's2', 's3'); await reveal(w);
  busy = false; $('#spin').disabled = false; go('machine');
}
function reveal(w) {
  return new Promise(done => {
    const p = PETS[w.k], key = RCOL[w.r]; let n = 0, opened = false;
    rv.className = 'r' + w.r; rv.innerHTML = `<div class="rays"></div><div class="stage"><svg viewBox="-110 -130 220 250" id="cap" aria-hidden="true"><g class="bt">${capsule(84, key, '', 'bottom')}</g><g class="tp">${capsule(84, key, '', 'top')}</g></svg><div class="hero">${svgPet(w.k)}</div></div><div class="info"><p id="hint">แตะแคปซูล 3 ครั้ง</p></div><button id="tap" aria-label="แตะเปิดแคปซูล"></button>`;
    if (!rv.open) rv.showModal();
    $('#tap').onclick = async () => {
      if (opened) return; n++; sfx.wob(n); const c = $('#cap');
      if (c.animate && !calm) { const a = 5 + n * 5; c.animate([{ transform: 'rotate(0)' }, { transform: `rotate(${-a}deg) scale(1.05)` }, { transform: `rotate(${a}deg) scale(1.05)` }, { transform: 'rotate(0)' }], { duration: 260 }); }
      if (n < 3) { $('#hint').textContent = n === 1 ? 'อีกนิด' : 'จะเปิดแล้ว'; return; }
      opened = true; await wait(200); rv.classList.add('open'); sfx.open(w.r); $('#tap').remove();
      rv.querySelector('.info').innerHTML = `<h2>${p.th}</h2><p>${rarTag(w.r)} ${w.fresh ? '<b>น้องใหม่</b>' : `<b>เจอกันอีกแล้ว ได้ ${w.stars} ดาว</b>`}</p><p>${w.c.t === 'star' ? 'มาจากดาวที่สะสมไว้' : 'มาจาก' + from(w.c.t)}</p><button class="main" id="keep"><b>${w.fresh ? 'พาเข้าสมุด' : 'รับดาว'}</b></button>`;
      $('#keep').onclick = () => { rv.close(); }; $('#keep').focus({ preventScroll: true });
    };
    rv.onclose = () => { rv.innerHTML = ''; hud(); if (tab === 'book') drawBook(); done(); };
  });
}
rv.addEventListener('cancel', e => { if (!rv.classList.contains('open')) e.preventDefault(); });

/* ---------- ปุ่ม ---------- */
$('nav').onclick = e => { const b = e.target.closest('button'); if (b && !busy) go(b.dataset.t); };
$('#spin').onclick = spin; $('#rate').onclick = rates; $('#edit').onclick = chooser;
$('#snd').onclick = () => { S.mute = !S.mute; save(); hud(); sfx.tick(); };
$('#scene').onclick = e => { const f = e.target.closest('.pal'); if (f) { sfx.hi(); return boing(f); } if (e.target.closest('.machine')) spin(); };
$('#list').onclick = e => {
  const b = e.target.closest('.task'); if (!b) return; const r = toggleTask(b.dataset.id); if (!r.ok) return toast(r.msg);
  drawTasks(); hud(); if (r.undo) return toast('ยกเลิกแล้ว'); sfx.tick(); if (r.all) setTimeout(sfx.coin, 220);
  const m = $(`[data-id="${b.dataset.id}"] .mini`); if (m) boing(m);
  toast(r.dress ? `${PETS[r.dress].th}ได้${lvOf(r.dress) === 1 ? 'โบว์' : 'ดอกไม้'}ใหม่` : r.all ? 'ครบทุกข้อ ได้ 2 เหรียญ' : 'เก่งมาก ได้ 1 เหรียญ');
};
$('#grid').onclick = e => { const b = e.target.closest('.card'); if (b) detail(b.dataset.k); };
let shown = day(); document.addEventListener('visibilitychange', () => { if (!document.hidden && !busy && S.sel && shown !== day()) { shown = day(); go(tab); } });
go('machine'); if (!S.sel) chooser();
window.__gacha = { get S() { return S; }, pull, rollTier, toggleTask, go };
