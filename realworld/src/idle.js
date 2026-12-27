// นิสัยตอนยืนนิ่ง (ดูจากลูกจิ้งจอกจริง): นั่ง เกาหู หาว เหยียดตัว สะบัดขน เอียงหัวฟัง เชิดจมูกดมลม · ก้มงับหลังพุ่งจับหนู · คืนค่าน้ำหนัก 0-1 ให้ pose() ใน beast.js
// ทุกท่าเลิกได้ทันทีเมื่อผู้เล่นขยับ (free = false) น้ำหนักไหลกลับเองจึงไม่กระตุก
const cl = v => Math.min(1, Math.max(0, v)), ss = v => (v = cl(v), v * v * (3 - 2 * v)), env = (t, T, a, b) => ss(t / a) * ss((T - t) / b);
const LEN = { scratch: 3.2, yawn: 2.1, bow: 2.6, shake: 1.15, tilt: 4.2, wind: 5.6, grab: 1.7, lick: 4.6 };
export function makeIdle(R = Math.random) {
  const o = { sit: 0, sc: 0, jaw: 0, bow: 0, hr: 0, sr: 0, st: 0, shut: 0, ears: 0, up: 0, lk: 0, lw: 0, grab: 0, act: '', down: false }; let v = 0, still = 0, next = 4 + R() * 3, at = 0, up = 0, last = '', fade = 1;
  const go = k => { o.act = last = k; at = 0; fade = 1; };
  o.play = k => { if (k === 'sit') { o.down = true; up = 1e9; next = 1e9; } else if (k === 'stand') o.down = false; else { if (k === 'scratch') o.down = true; go(k); next = 1e9; } };
  o.grabbed = got => { go('grab'); o.got = got; next = still + 4 + R() * 3; }; // เพิ่งหัวปักลงหญ้า
  o.lame = 0; o.lick = 0; o.low = o.lo = 0; // เศร้า/กลัว (คัตซีนสั่ง): หูลู่ หัวตก
  o.tick = (dt, free, wet) => { o.lo += (o.low - o.lo) * (1 - Math.exp(-dt * 2.6));
    if (o.act === 'grab' && at < .45) { still = 0; } else if (!free) { still = 0; next = 4 + R() * 3; o.down = false; fade = Math.max(0, fade - dt * 4.5); if (!fade) o.act = ''; } else {
      still += dt; if (o.down && (up -= dt) < 0 && !o.act) { o.down = false; next = still + 1.2; if (R() < .6) last = 'sat'; }
      if (!o.act && wet && still > .35) go('shake'); // เพิ่งขึ้นจากน้ำ สะบัดขนก่อน
      else if (!o.act && still > next) { next = still + 3.5 + R() * 5; const r = R(); if (o.lame > .3 && last !== 'lick') { go('lick'); return; }
        if (!o.down) { if (last === 'sat') go('bow'); else if (r < .62) { o.down = true; up = 16 + R() * 18; } else go(r < .74 ? 'bow' : r < .82 ? 'shake' : r < .92 ? 'tilt' : 'wind'); }
        else { const k = r < .28 ? 'scratch' : r < .52 ? 'wind' : r < .78 ? 'tilt' : 'yawn'; if (k !== last) { go(k); up = Math.max(up, 7); } } } }
    // นั่ง: สปริงหนืด ลุกเร็วกว่านั่ง
    const k = o.down ? 34 : free ? 55 : 90, n = dt > .025 ? 2 : 1, h = Math.min(dt, .05) / n; for (let i = 0; i < n; i++) { v += (((o.down ? 1 : 0) - o.sit) * k - v * 2 * Math.sqrt(k) * .92) * h; o.sit += v * h; }
    if (o.act === 'scratch' && o.sit < .85 && fade === 1) at = 0; else at += dt; const T = LEN[o.act] || 1, a = o.act, E = (x, y) => env(at, T, x, y) * fade; if (a && at > T) { o.act = ''; }
    o.sc = a === 'scratch' ? E(.45, .45) : 0; o.st = at * 6.2832 * 6.2; // เกา 6 ครั้งต่อวินาที เป็นชุด ๆ
    o.rub = o.sc > .95 ? ss(Math.sin(at * 2.6) * 2 + 1.4) : 0;
    o.jaw = a === 'yawn' ? E(.75, .45) : a === 'bow' ? env(at - .9, 1.2, .5, .4) * .7 * fade : 0; o.bow = a === 'bow' ? E(.7, .6) : 0;
    const s = a === 'shake' ? E(.18, .4) : 0, w = at * 6.2832 * 5.6; const tl = a === 'tilt' ? E(.35, .5) : 0, wd = a === 'wind' ? E(.9, .8) : 0, gb = o.grab = a === 'grab' ? E(.10, .55) : 0, ch = o.got ? gb * ss((at - .35) / .2) * ss((1.2 - at) / .2) : 0;
    /* ฟัง: เอียงซ้าย ค้าง แล้วพลิกขวา · ดมลม: เชิดจมูก กวาดหาช้า ๆ · งับ: ส่ายหัวสั้น ๆ */ o.hr = s * Math.sin(w) * .55 + tl * .62 * Math.tanh(Math.sin(at * 1.75 + .5) * 5) + ch * Math.sin(at * 42) * .22;
    o.up = -tl * .42 + wd * (.62 + .05 * Math.sin(at * 15) * ss(Math.sin(at * 2.2) * 3)) - gb * 1.15; o.lw = Math.max(tl * .6, wd, gb); o.lk = wd * .75 * Math.sin((at - .9) * 1.35) + tl * .12 * Math.sin(at * 1.75); o.sr = s * Math.sin(w - 1.1) * .17; o.sh = s; o.tail = s * Math.sin(w - 2.4) * .3;
    /* เลียขาหน้าที่เจ็บ: ก้มหัวไปข้างขวา ลากลิ้นเป็นจังหวะ */ const lk = o.lick = a === 'lick' ? E(.8, .7) : 0; o.up -= lk * (1.42 - 1.02 * (o.lie || 0) + .10 * Math.sin(at * 9)); o.lw = Math.max(o.lw, lk); o.lk -= lk * (.50 + .25 * (o.lie || 0) + .05 * Math.sin(at * 9)); o.hr -= lk * .2; o.jaw = Math.max(o.jaw, lk * (.10 + .08 * Math.sin(at * 9)));
    o.shut = Math.max(lk > .8 && Math.sin(at * 1.3) > .2 ? 1 : 0, o.jaw > .45 ? 1 : 0, o.sc > .5 ? 1 : 0, s > .3 ? 1 : 0, wd > .6 ? 1 : 0, gb > .5 && at < .3 ? 1 : 0); o.ears = Math.max(o.jaw, s, o.sc * .7, o.lo * 1.1); o.up -= o.lo * .42; o.done = a === 'shake' && at > .6; };
  return o; }
